import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { audit, reportAudit } from "./audit-pl.mjs";
import { lint } from "./lint-pl.mjs";

const data = JSON.parse(readFileSync(new URL("../evals/audit.json", import.meta.url), "utf8"));
for (const [before, after, ids] of data.compare) {
  test("porównanie: " + before.replaceAll("\n", " "), () => {
    const actual = audit(before, after);
    assert.deepEqual(actual.changes.map(c => c.id), ids);
    assert.deepEqual(audit(before, before).changes, []);
    assert.deepEqual(audit(after, before).changes.map(c => c.id).sort(), [...ids].sort());
  });
}

const style = new Set(["PODWOJNE-SLOWO", "NIESPOJNY-ZAPIS", "POWTORZENIE-AKAPIT", "POWTORZONY-POCZATEK"]);
for (const [text, genre, ids] of data.style) {
  test("spójność: " + text.replaceAll("\n", " "), () => {
    for (const mode of ["audyt", "korekta", "redakcja"]) {
      const hits = lint(text, genre, mode).hits.filter(h => style.has(h.id));
      assert.ok(hits.every(h => h.cls === "STYL"));
      assert.deepEqual(hits.map(h => h.id), mode === "korekta" ? [] : ids);
    }
  });
}

test("obie lokalizacje uwzględniają Unicode i wstawienie nowego wiersza", () => {
  const r = audit("🙂 Opłata 10 zł.", "Wstęp.\r\nKoszt 12 zł.");
  assert.deepEqual(r.changes, [{
    id: "KWOTA", before: { line: 1, column: 10, frag: "10 zł" },
    after: { line: 2, column: 7, frag: "12 zł" },
  }]);
  assert.match(reportAudit(r), /1:10.*10 zł.*2:7.*12 zł/);
});

test("pełny cytat porównywany także po skróceniu w raporcie", () => {
  const long = "„" + "A".repeat(500);
  const r = audit(long + "a”", long + "b”");
  assert.equal(r.changes[0].id, "CYTAT");
  assert.ok(r.changes[0].before.frag.length <= 100);
  assert.doesNotMatch(reportAudit(audit("„a\u202Eb”", "„ab”")), /\u202E/u);
});

test("raport wskazuje oba zapisy terminu i miejsce pierwszego użycia", () => {
  const input = "E-mail jest gotowy.\n\n🙂 Odbierz mail.";
  const hit = lint(input).hits.find(h => h.id === "NIESPOJNY-ZAPIS");
  assert.deepEqual([hit.previousForm, hit.previousLine, hit.line, hit.column], ["E-mail", 1, 3, 11]);
});

test("CLI ma tryb ścisły, JSON, pomoc i rozróżnia błędy wejścia", t => {
  const dir = mkdtempSync(join(tmpdir(), "redaktor-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const cli = fileURLToPath(new URL("./audit-pl.mjs", import.meta.url));
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
  const a = join(dir, "wersja 1.md"), b = join(dir, "wersja 2.md");
  writeFileSync(a, "Opłata 100 zł.");
  writeFileSync(b, Buffer.from("\uFEFFOpłata 10 zł.", "utf16le"));
  const bytes = readFileSync(b);
  assert.equal(run("--help").status, 0);
  assert.equal(run(a, b).status, 0);
  assert.equal(run(a, a, "--strict").status, 0);
  const strict = run("--strict", a, b, "--json");
  assert.equal(strict.status, 2);
  assert.equal(JSON.parse(strict.stdout).changes[0].id, "KWOTA");
  assert.deepEqual(readFileSync(b), bytes);
  for (const args of [[a], [a, b, a], [a, b, "--bad"], [a, join(dir, "missing")]]) {
    const res = run(...args);
    assert.equal(res.status, 1);
    assert.equal(res.stdout, "");
  }
  writeFileSync(b, "");
  assert.equal(run(a, b).status, 1);
});

test("raport pokazuje cały zakres negacji i wyjaśnia ryzyko", () => {
  const result = audit("Nie wszystkie zgłoszenia rozpatrzono.", "Zgłoszeń nie rozpatrzono.");
  assert.equal(result.changes[0].before.frag, "Nie wszystkie");
  assert.equal(result.changes[0].after.frag, "nie");
  assert.match(reportAudit(result), /Czego dotyczy przeczenie/);
});

test("przy zmianie szyku skaner nadal rozpoznaje czas trwania oraz miesiąc", () => {
  const result = audit("Szkolenie potrwa trzy dni i odbędzie się w maju.", "Szkolenie odbędzie się w maju i potrwa trzy dni.");
  assert.deepEqual(result.checked, { before: 2, after: 2 });
  assert.deepEqual(result.changes, []);
});

test("pełny zapis godzin różni się od zakresu samych liczb", () => {
  const { changes } = audit("Wyniki 9.00–17.00.", "Wyniki 9–17.");
  assert.deepEqual(changes.filter(c => c.id === "GODZINA").map(c => c.before.frag), ["9.00", "17.00"]);
});

test("długie wstawki i usunięcia nie przesuwają późniejszych wartości", () => {
  const insert = Array.from({ length: 17 }, (_, i) => String(i + 100));
  const tail = ["1", "2", "3", "4"];
  for (const extra of [[], ["1000"]]) {
    const original = [...tail, ...extra].join(", ");
    const revised = [...insert, ...tail, ...(extra.length ? ["2000"] : [])].join(", ");
    const forward = audit(original, revised).changes;
    const back = audit(revised, original).changes;
    assert.equal(forward.length, insert.length + extra.length);
    assert.deepEqual(forward.filter(c => !c.before).map(c => c.after.frag), insert);
    assert.deepEqual(back.filter(c => !c.after).map(c => c.before.frag), insert);
    if (extra.length) assert.equal(forward.find(c => c.before)?.before.frag, "1000");
  }
});

test("niejednoznaczna kwota wymaga weryfikacji separatora", () => {
  const r = audit("Koszt 2.500 zł.", "Koszt 2,5 zł.");
  assert.match(reportAudit(r), /kropka w kwocie/);
  assert.doesNotMatch(reportAudit(audit("2,50 zł", "3,50 zł")), /kropka w kwocie/);
});

test("dwie podmiany na krańcach listy zachowują środek", () => {
  const r = audit("1, 2, 3, 4, 5", "9, 2, 3, 4, 1");
  assert.deepEqual(r.changes.map(c => [c.before.frag, c.after.frag]), [["1", "9"], ["5", "1"]]);
});

test("przypisanie ceny do litery, znaki spoza BMP i zwykła zamiana kolejności", () => {
  const before = "🙂 Pakiet A kosztuje 80 zł, B 90 zł.";
  const after = "Pakiet B kosztuje 80 zł, A 90 zł.";
  const result = audit(before, after);
  assert.deepEqual(result.changes, [
    { id: "CENA-POZYCJI", before: { line: 1, column: 10, frag: "A kosztuje 80 zł" },
      after: { line: 1, column: 26, frag: "A 90 zł" } },
    { id: "CENA-POZYCJI", before: { line: 1, column: 28, frag: "B 90 zł" },
      after: { line: 1, column: 8, frag: "B kosztuje 80 zł" } },
  ]);
  assert.match(reportAudit(result), /tej samej pozycji/);
  assert.deepEqual(audit(before, "B: 90 PLN\nA: 80 zł").changes, []);
});

test("zmiana ról w raporcie ma lokalizacje i zachowuje spacje autora", () => {
  const r = audit("🙂 Ewa\u00a0przekazała Markowi klucze.", "Wstęp.\nMarek przekazał Ewie klucze.");
  assert.deepEqual(r.changes, [{
    id: "ROLE", before: { line: 1, column: 3, frag: "Ewa\u00a0przekazała Markowi" },
    after: { line: 2, column: 1, frag: "Marek przekazał Ewie" },
  }]);
  assert.match(reportAudit(r), /zamieniono role/);
});

test("ograniczenie grupy i przedmiotu w obu kierunkach", () => {
  for (const word of ["Tylko", "Wyłącznie"]) {
    const a = word + " część zespołu poprawiła rysunki.";
    const b = word + " zespół poprawił część rysunków.";
    for (const pair of [[a, b], [b, a]]) {
      const result = audit(...pair);
      assert.deepEqual(result.changes.map(x => x.id), ["ZAKRES-TYLKO"]);
      assert.match(reportAudit(result), /czego jest „część”/);
    }
  }
});

test("CLI --events pokazuje przypisanie kwot do odbiorców mimo zmiany kolejności", t => {
  const dir = mkdtempSync(join(tmpdir(), "redaktor-events-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const cli = fileURLToPath(new URL("./audit-pl.mjs", import.meta.url));
  const a = join(dir, "a.txt"), b = join(dir, "b.txt");
  writeFileSync(a, "Jan płaci Oli 40 zł. Ewa płaci Adzie 20 zł.");
  writeFileSync(b, "Ewa płaci Adzie 40 zł. Jan płaci Oli 20 zł.");
  const proc = spawnSync(process.execPath, [cli, a, b, "--events", "--strict"], { encoding: "utf8" });
  assert.equal(proc.status, 2);
  const r = JSON.parse(proc.stdout);
  assert.deepEqual(r.changes.map(c => c.id), ["KWOTA", "KWOTA"]);
  assert.deepEqual(r.events.pairs.map(({ before, after }) => [before.to, after.to,
    before.markers[0].frag, after.markers[0].frag]), [["Oli", "Oli", "40 zł", "20 zł"], ["Adzie", "Adzie", "20 zł", "40 zł"]]);
});

for (const gap of ["\n", "\r\n", "\n  "]) {
  for (const [from,to] of [["A-B","A–B"], ["powiat","gminę"], ["15 zł","17 zł"]]) {
    test("prosty cudzysłów w kilku wierszach " + JSON.stringify(gap) + from, () => {
      const row = "📌 Wykaz A-B obejmuje powiat za 15 zł";
      const text = ['Zapis "Pierwszy wiersz', row, 'oraz koniec".'].join(gap);
      const changes = audit(text,text.replace(from,to)).changes;
      assert.deepEqual(changes.map(c=>[c.id,c.before.line,c.after.line]),[["CYTAT",2,2]]);
      assert.ok(changes[0].before.frag.includes(from));
      assert.ok(changes[0].after.frag.includes(to));
    });
  }
  test("błąd poza cytatem po jego zamknięciu " + JSON.stringify(gap), () => {
    const row = 'wziąść \u{1f642} tekst". Wziąść.';
    const text = 'Opis "Proszę' + gap + row;
    const column = [...(gap.split("\n")[1] + row.split("Wziąść")[0])].length + 1;
    assert.deepEqual(lint(text,"doc","korekta").hits.filter(h=>h.id==="NORMA").map(h=>[h.line,h.column]),[[2,column]]);
    assert.equal(audit(text,text.replace("Wziąść","Wziąć")).changes.length,0);
  });
}

for (const text of [
  'Ekran 17" jest duży.\nTrzeba wziąść "zapas".',
  'Opis "urwany.\nTrzeba wziąść "zapas".',
  'Opis "urwany.\nTrzeba wziąść.\n"Drugi cytat".',
  'Opis "urwany.\nTrzeba wziąść.',
  'Opis "pierwszy\n\nwziąść papier".',
  'Opis "pierwszy\n  \nwziąść papier".',
  'Opis "pierwszy\n# wziąść papier".',
  '- "pierwszy\n- wziąść papier".',
  '| "pierwszy |\n| wziąść papier" |',
  '"Urwany zapis\nwziąść monitor 15".',
  '"Urwany zapis\nwziąść papier\n> inny fragment\nkoniec".',
  '"Urwany zapis\nwziąść papier\n~~~\nkod\n~~~\nkoniec".',
]) test("nie zasłaniaj prozy " + JSON.stringify(text), () => {
  assert.equal(lint(text,"doc","korekta").hits.filter(h=>h.id==="NORMA").length,1);
});

test("znaki kierunku pisma i korekta poza cytatem", () => {
  const text = 'Opis "na\npapierze\u202E". Wziąść.';
  assert.deepEqual(lint(text,"doc","korekta").hits.map(h=>h.id).sort(),["BIDI","NORMA"]);
  assert.deepEqual(audit(text,text.replace("papierze","kartce")).changes.map(c=>c.id),["CYTAT"]);
});

for (const [part,kind] of [
  ["https://example.org/pole","ADRES"],
  ["www.example.org/pole","ADRES"],
  ["pole@example.org","ADRES"],
  ["[odnośnik](https://example.org/pole)","ADRES"],
  ["`pole`","KOD"],
]) for (const gap of ["\n","\r\n  "]) {
  test("cytat z wtrąceniem " + part + JSON.stringify(gap), () => {
    for (const pieces of [[part,"wziąść bilet"],["wziąść bilet",part],["tekst",part,"wziąść bilet"]]) {
      const text = '📚 Opis "' + pieces.join(gap) + ' na miejscu". Wziąść.';
      const hits = lint(text,"doc","korekta").hits.filter(h=>h.id==="NORMA");
      assert.deepEqual(hits.map(h=>[h.line,h.column]),[[pieces.length,
        [...text.split("\n").at(-1).split("Wziąść")[0]].length+1]]);
      const changed = audit(text,text.replace("bilet","karnet")).changes;
      assert.deepEqual(changed.map(c=>c.id),["CYTAT"]);
      const row = pieces.indexOf("wziąść bilet")+1;
      for (const [side,word] of [["before","wziąść bilet"],["after","wziąść karnet"]]) {
        const { line, endLine = line, frag } = changed[0][side];
        assert.ok(line <= row && row <= endLine && frag.includes(word));
      }
      const nested = audit(text,text.replace("pole","spis")).changes;
      assert.ok(nested.some(c=>c.id===kind));
      assert.deepEqual(audit(text,text).changes,[]);
    }
  });
}

for (const barrier of ["","> komentarz","~~~\nkod\n~~~","# Nagłówek","- wpis","| komórka |"]) {
  test("granica przy adresie w urwanym cytacie " + barrier, () => {
    const text = 'Wpis "www.example.org\n' + barrier + '\nTrzeba wziąść bilet".';
    assert.equal(lint(text,"doc","korekta").hits.filter(h=>h.id==="NORMA").length,1);
  });
}

for (const rule of ["---"," *** ","___","===","- - -","* * *","_ _ _","##"]) {
  test("prosty cudzysłów nie przechodzi przez separator " + rule, () => {
    const text = 'Opis "Adres www.example.org\n' + rule + '\nWziąść kopię".';
    assert.deepEqual(lint(text,"doc","korekta").hits.filter(h=>h.id==="NORMA").map(h=>h.line),[3]);
    assert.deepEqual(audit(text,text.replace("kopię","oryginał")).changes.map(c=>c.id),["PRZECIWIENSTWO"]);
  });
}

for (const row of ["A---B","Podział *** tekstu","Dwa -- znaki","**wyróżnienie**"]) {
  test("zachowaj cytat z interpunkcją " + row, () => {
    const text = 'Opis "Adres www.example.org\n' + row + '\nWziąść kopię".';
    assert.deepEqual(lint(text,"doc","korekta").hits.filter(h=>h.id==="NORMA"),[]);
    assert.deepEqual(audit(text,text.replace("kopię","oryginał")).changes.map(c=>c.id),["CYTAT"]);
  });
}
