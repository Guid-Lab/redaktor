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
  const { changes } = audit("Odbiór 9.00–17.00.", "Odbiór 9–17.");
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
