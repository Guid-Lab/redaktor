import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { lint, report } from "./lint-pl.mjs";

const cli = fileURLToPath(new URL("./lint-pl.mjs", import.meta.url));
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
const hits = text => lint(text).hits;
const ids = text => hits(text).map(h => h.id);
const fixture = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");

test("pismo, pozycja obcej litery i punkt kodowy po emoji oraz CRLF", () => {
  assert.deepEqual(hits("Wstęp.\r\n🙂 prаca"), [{
    id: "MIESZANE-PISMA", line: 2, column: 5, cls: "SPRAWDŹ",
    frag: "prаca", scripts: ["Latin", "Cyrillic"], codePoint: "U+0430",
  }]);
});

for (const [script, sample] of Object.entries({
  Cyrillic: "і", Greek: "ο", Han: "数据", Hiragana: "です", Katakana: "カナ",
  Hangul: "한국", Devanagari: "भारत", Bengali: "বাংলা", Tamil: "தமிழ்",
  Arabic: "مرحبا", Hebrew: "שלום", Thai: "ไทย", Georgian: "ქართული",
})) {
  test("łacinka i " + script + " w jednym słowie", () => {
    const found = hits("test" + sample);
    assert.equal(found.length, 1);
    assert.equal(found[0].id, "MIESZANE-PISMA");
    assert.deepEqual(found[0].scripts, ["Latin", script]);
  });
}

test("japoński zapis mieszany i nazwy własne bez twardej diagnozy", () => {
  const found = hits("Kierunek 東京です i Київ.");
  assert.deepEqual(found.map(h => h.id), ["OBCE-PISMO", "OBCE-PISMO"]);
  assert.deepEqual(found[0].scripts, ["Han", "Hiragana"]);
  assert.ok(found.every(h => h.cls === "SPRAWDŹ"));
});

test("obcy fragment w cytacie i symbole nie wymagają zmiany", () => {
  assert.deepEqual(ids("„Київ”, «東京», »हिन्दी«, α + β = π, café. 👩🏽‍💻 👨‍👩‍👧‍👦"), []);
  assert.deepEqual(ids('Kliknij „Zapisz”.'), []);
  assert.deepEqual(ids("Kliknij “Zapisz”."), ["CUDZYSLOW-ang"]);
  assert.deepEqual(ids('Nazwa "東京"'), ["CUDZYSLOW-ang", "CUDZYSLOW-ang"]);
  assert.deepEqual(ids("„Київ” prаca"), ["MIESZANE-PISMA"]);
});

test("nie usuwaj łączników w piśmie arabskim i dewanagari", () => {
  for (const word of ["می\u200Cروم", "क्\u200Dष"]) {
    assert.ok(!ids(word).includes("NIEWIDOCZNY"));
  }
});

test("niewidoczne znaki w raporcie mają czytelne kody", () => {
  const text = "\uFEFFa\u200Bb\u2060c\u00ADd\uFEFFe\u202Ef\u200Dg";
  assert.deepEqual(hits(text).map(h => h.frag), ["U+200B","U+2060","U+00AD","U+FEFF","U+202E","U+200D"]);
  assert.equal(ids(text)[4], "BIDI");
  assert.doesNotMatch(report(lint(text)), /\p{Bidi_Control}/u);
});

test("NFC, pełna szerokość i uszkodzone kodowanie", () => {
  assert.deepEqual(ids("zo\u0301łty ＡＢＣ１２３ zaÅ¼Ã³Å‚Ä‡ �"), ["NFC", "PELNA-SZEROKOSC", "KODOWANIE", "KODOWANIE"]);
  assert.deepEqual(ids("Zażółć gęślą jaźń. Łódź, Málaga, Łódź."), []);
});

test("kalki z nierozdzielającymi spacjami i błędy z bazy", () => {
  assert.deepEqual(ids("W\u00A0oparciu\u202Fo badania."), ["KALKA/wata"]);
  assert.deepEqual(ids("Wziąść, poszłem, w każdym bądź razie."), ["NORMA", "NORMA", "NORMA"]);
  assert.deepEqual(ids("wziąć, poszedłem, w każdym razie."), []);
});

test("linki, e-mail, cytaty Markdown i kod nie zmieniają pozycji", () => {
  const input = [
    "~~~js", '  const a = "Warto zauważyć 東京";', "~~~~",
    "\x60\x60\x60\x60", "\x60\x60\x60", "prаca", "\x60\x60\x60\x60",
    "> wziąść 東京", "https://example.org/дані test@例子.com [link](folder/дані)",
    "\x60\x60a\x60東京\x60\x60 poszłem",
  ];
  const result = lint(input.join("\n"));
  assert.equal(result.hits.length, 1);
  assert.equal(result.hits[0].line, 10);
  assert.equal(result.hits[0].column, input.at(-1).indexOf("poszłem") + 1);
  assert.equal(result.metrics.words, 2);
});

test("skróty, kropki i cudzysłowy w zdaniach", () => {
  assert.equal(lint("Zobacz np. plik z ofertą za 45 tys. euro.").metrics.sentences, 1);
  assert.equal(lint("Spotkanie z prof. Kowalską. „Gotowe?” Tak.").metrics.sentences, 3);
  assert.equal(lint("Koszt to 10 tys. Potem zapłacisz więcej.").metrics.sentences, 2);
});

test("długie zdanie ma numer wiersza i kolumny", () => {
  const r = lint("Początek.\r\n\r\n  " + "raz ".repeat(26));
  const long = r.hits.find(h => h.id.startsWith("ZDANIE"));
  assert.deepEqual([long.line, long.column], [3, 3]);
});

test("CLI odrzuca błędne opcje i nadmiarowe źródła", () => {
  for (const args of [["--genre"], ["--typo"], ["--text","z"], ["--genre","constructor"], ["--text"]]) {
    const r = spawnSync(process.execPath, [cli, "--text", "abc", ...args]);
    assert.equal(r.status, 1);
    assert.equal(r.stdout.length, 0);
  }
});

test("scenariusze redakcyjne mają pliki i oczekiwania, zestaw wyzwalania obie klasy", () => {
  const cases = JSON.parse(fixture("evals/evals.json")).evals;
  assert.equal(new Set(cases.map(c => c.id)).size, cases.length);
  for (const c of cases) {
    assert.ok(c.prompt && c.expected_output && c.assertions.length && c.files.length);
    for (const file of c.files) assert.ok(fixture(file).trim());
  }
  const triggers = JSON.parse(fixture("evals/trigger-eval.json"));
  assert.ok(triggers.every(t => t.query && typeof t.should_trigger === "boolean"));
  assert.equal(new Set(triggers.map(t => t.should_trigger)).size, 2);
});

test("przykłady z repo na wejściu lintera", () => {
  assert.deepEqual(ids(fixture("evals/files/falszywe-alarmy.md")), []);
  assert.ok(hits(fixture("evals/files/mail-korekta.md")).some(h => h.frag === "wziąść"));
  assert.ok(!ids(fixture("evals/files/zarys-artykul.md")).includes("CUDZYSLOW-ang"));
  assert.ok(ids(fixture("evals/files/tekst-ai-audyt.md")).includes("KONTRAST-binarny"));
  assert.deepEqual(lint(fixture("evals/files/umowa-prawniczy.md"), "legal").hits, []);
});

test("cytat przez dwa wiersze i niedomknięta para", () => {
  assert.deepEqual(ids("„Текст\n東京” i prаca"), ["MIESZANE-PISMA"]);
  assert.deepEqual(ids("„Cytat bez końca.\nWziąść."), ["NIEDOMKNIETY-CUDZYSLOW", "NORMA"]);
});

test("jeden alert na cały długi fragment innego pisma", () => {
  const found = hits("𠀀".repeat(1000));
  assert.equal(found.length, 1);
  assert.equal([...found[0].frag].length, 80);
  assert.deepEqual(found[0].scripts, ["Han"]);
});

test("w tekście o pracy chroni cytat, kod, symbole i nazwy", () => {
  const found = hits(fixture("evals/files/znaki-i-norma.md"));
  assert.deepEqual(found.map(h => [h.line, h.column, h.id, h.codePoint]), [[3, 102, "MIESZANE-PISMA", "U+0430"]]);
});

test("wykrywa trzy podobne litery i pomija tekst ukraińskiego cytatu", () => {
  const found = hits("Mer napisał: «Слава Україні!» i dodał, że dziękuje. bezpіeczeństwo hasłο maјor");
  assert.deepEqual(found.map(h => [h.frag, h.codePoint]), [
    ["bezpіeczeństwo", "U+0456"], ["hasłο", "U+03BF"], ["maјor", "U+0458"],
  ]);
});

test("niemiecki i angielski cudzysłów nie zasłaniają tekstu między cytatami", () => {
  const found = hits("„Київ!“ Dalej bezpіeczeństwo. “東京”");
  assert.deepEqual(found.map(h => [h.id, h.column]), [["MIESZANE-PISMA", 19], ["CUDZYSLOW-ang", 31]]);
  assert.deepEqual(hits("„Mehr Licht!“"), []);
});

test("nie wymusza zmiany rejestru, zachowuje przykłady w cytatach", () => {
  assert.deepEqual(ids("Na przestrzeni lat ten pomysł wydaje się być trafny."), []);
  assert.deepEqual(ids("„Za wyjątkiem” i «przekonywujący». Przekonujący, przekonywający."), []);
  const found = hits("Za wyjątkiem jednego był to przekonywujący argument.");
  assert.deepEqual(found.map(h => h.frag), ["Za wyjątkiem", "przekonywujący"]);
});

test("korekta maila zachowuje pauzy i znajduje trzy miejsca do sprawdzenia", () => {
  const mail = fixture("evals/files/mail-korekta.md");
  const r = lint(mail, "doc", "korekta");
  assert.deepEqual(r.hits.map(h => [h.id, h.frag]), [
    ["NORMA", "wziąść"], ["PRZECINEK-ZE", "Myślę że"], ["BIERNIK-TE", "tą firmę"],
  ]);
  assert.deepEqual(r.byClass, { "SPRAWDŹ": 3 });
  assert.equal(lint(mail).hits.filter(h => h.id === "EM-DASH").length, 2);
  assert.deepEqual(ids("Myślę, że warto zaprosić tę firmę. Idę z tą firmą."), []);
  assert.deepEqual(ids("Wiem\u00A0że to błąd. „Tą firmę” i \`myślę że\`."), ["PRZECINEK-ZE"]);
});

test("audyt zachowuje styl, korekta go pomija, gatunek działa niezależnie", () => {
  const input = '# Bardzo Ważne\nWarto zauważyć — “test” – prаca. ' + 'tekst '.repeat(28);
  const proof = lint(input, "ui", "korekta");
  const audit = lint(input, "ui", "audyt");
  assert.deepEqual(proof.hits.map(h => h.id), ["MIESZANE-PISMA"]);
  assert.deepEqual(proof.metrics, audit.metrics);
  assert.equal(audit.byClass.TYPO, undefined);
  assert.ok(audit.hits.some(h => h.id === "OTWARCIE/ZAMKNIECIE-AI"));
  assert.ok(!lint(input, "legal", "audyt").hits.some(h => h.id === "OTWARCIE/ZAMKNIECIE-AI"));
  assert.deepEqual(lint(fixture("evals/files/falszywe-alarmy.md"), "doc", "audyt").hits, []);
  assert.throws(() => lint(input, "doc", "literówka"), /Nieznany tryb/);
});

test("kandydat do korekty jest poza kodem i cytatem także na poziomie Unicode", () => {
  const input = fixture("evals/files/znaki-i-norma.md");
  const [hit, ...rest] = lint(input, "doc", "korekta").hits;
  assert.equal(rest.length, 0);
  const lines = input.split("\n");
  const row = [...lines[hit.line - 1]];
  assert.equal(row[hit.column - 1].codePointAt(0), 0x430);
  row[hit.column - 1] = "a";
  lines[hit.line - 1] = row.join("");
  const output = lines.join("\n");
  assert.equal(output, input.replace("Moja pr\u0430ca", "Moja praca"));
  assert.equal(output.match(/\u0430/gu).length, 2);
  assert.ok(output.includes("„pr\u0430ca”") && output.includes("\x60pr\u0430ca\x60"));
});

test("CLI pokazuje pomoc i obsługuje tryb w JSON", () => {
  for (const option of ["--help", "-h"]) {
    const help = run(option);
    assert.equal(help.status, 0);
    assert.match(help.stdout, /--mode.*korekta/);
  }
  for (const args of [["--mode"], ["--mode", "--json"], ["--mode", "zły", "--text", "x"]])
    assert.equal(run(...args).status, 1);
  const result = run("--genre", "ui", "--mode", "korekta", "--text", "Myślę że — warto.", "--json");
  assert.equal(result.status, 0);
  const r = JSON.parse(result.stdout);
  assert.equal(r.mode, "korekta");
  assert.equal(r.genre, "ui");
  assert.deepEqual(r.hits.map(h => h.id), ["PRZECINEK-ZE"]);
});

test("niedomknięty blok ostrzega i nie zasłania późniejszych błędów", () => {
  for (const mark of ["\x60\x60\x60", "~~~~"]) {
    const input = "Wstęp posiada.\r\n  " + mark + "js\r\nDalej wziąść i prаca.";
    assert.deepEqual(hits(input).map(h => [h.line, h.column, h.id]), [
      [1, 7, "KALKA/wata"], [2, 3, "NIEDOMKNIETY-KOD"], [3, 7, "NORMA"], [3, 18, "MIESZANE-PISMA"],
    ]);
    assert.deepEqual(ids(input + "\n" + mark + mark), ["KALKA/wata"]);
  }
  assert.deepEqual(ids("~~~~\n~~~\nwziąść"), ["NIEDOMKNIETY-KOD", "NIEDOMKNIETY-KOD", "NORMA"]);
});

test("znak cala przed tekstem i kolejnym cytatem nie otwiera cytatu", () => {
  assert.deepEqual(ids('Ma 15" i waży kilogram.'), []);
  assert.deepEqual(ids('Film "Rok 2026"'), ["CUDZYSLOW-ang", "CUDZYSLOW-ang"]);
  const found = hits('Ma 15" i posiada dedykowany zespół."');
  assert.deepEqual(found.filter(h => h.id === "KALKA/wata").map(h => h.frag), ["posiada", "dedykowany"]);
  assert.deepEqual(lint('Ekran 15" i wziąść "prаca".', "doc", "korekta").hits.map(h => h.id), ["NORMA"]);
});

test("kod wcięty i kod łamany w akapicie zachowują pozycje poza kodem", () => {
  const text = '    "wziąść"\n\tprаca\n\nTekst `kod\nwziąść` 🙂 prаca';
  assert.deepEqual(hits(text).map(h => [h.line, h.column, h.id]), [[5, 13, "MIESZANE-PISMA"]]);
  assert.deepEqual(ids("Znak `\n\nwziąść`"), ["NORMA"]);
  assert.deepEqual(ids("Przykład\n    wziąść"), ["PODWOJNA-SPACJA", "NORMA"]);
});

test("znaki sterujące w cytatach i adresach, ochrona kodu i zwykłych słów", () => {
  const text = '„prаca\u202E” https://example.org/東京\u200B\u202E\n> wziąść\u200B\n`prаca\u202E`';
  const r = lint(text, "doc", "korekta");
  assert.deepEqual(r.hits.map(h => h.frag), ["U+202E", "U+200B", "U+202E", "U+200B"]);
  for (const h of r.hits) {
    const ch = [...text.split("\n")[h.line - 1]][h.column - 1];
    assert.equal(ch.codePointAt(0), parseInt(h.frag.slice(2), 16));
  }
  assert.doesNotMatch(report(r), /[\u200B\u202E]/u);
});

test("wszystkie spacje Zs zachowują oryginalny fragment i kolumnę", () => {
  for (const gap of " \u00A0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200A\u202F\u205F\u3000") {
    const phrase = "W" + gap + "oparciu o";
    assert.deepEqual(hits("🙂 " + phrase + " badania").map(h => [h.id, h.frag, h.column]), [["KALKA/wata", phrase, 3]]);
  }
});

test("w tekście naukowym pomija wybrane wzory, nadal sprawdza słowa", () => {
  const text = "ΔE βmax αmin cοnfig Δane";
  assert.deepEqual(lint(text, "science").hits.map(h => h.frag), ["cοnfig", "Δane"]);
  assert.equal(hits(text).length, 5);
  assert.deepEqual(ids("\uD800"), ["KODOWANIE"]);
});

test("CLI nie traktuje opcji ani pustej wartości jako tekstu", () => {
  for (const arg of ["--json", "-h", "--genre", "", "  "]) {
    const r = run("--text", arg);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Brak wartości --text/);
    assert.equal(r.stdout, "");
  }
  const ok = run("--text=--json wziąść", "--json");
  assert.equal(ok.status, 0);
  assert.equal(JSON.parse(ok.stdout).hits[0].id, "NORMA");
});

test("CLI odczytuje UTF-16 z BOM i odrzuca plik z NUL bez BOM", t => {
  const dir = mkdtempSync(join(tmpdir(), "redaktor-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "tekst.md");
  const le = Buffer.from("\uFEFF🙂 wziąść i prаca.", "utf16le");
  for (const bytes of [le, Buffer.from(le).swap16()]) {
    writeFileSync(file, bytes);
    const r = run(file, "--json");
    assert.equal(r.status, 0);
    assert.deepEqual(JSON.parse(r.stdout).hits.map(h => [h.id, h.column]), [["NORMA", 3], ["MIESZANE-PISMA", 14]]);
    assert.deepEqual(readFileSync(file), bytes);
  }
  writeFileSync(file, le.subarray(2));
  const invalid = run(file);
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /BOM/);
});

test("korekta ortografii z 2026 r. wskazuje pięć miejsc poza cytatem", () => {
  const text = fixture("evals/files/ortografia-i-cytaty.md");
  const r = lint(text, "doc", "korekta");
  assert.deepEqual(r.hits.map(h => [h.id, h.frag]), [
    ["RJP-MIESZKANIEC", "warszawianin"], ["RJP-MARKA", "forda"], ["RJP-OBIEKT", "placu"],
    ["PRZECINEK-KTORY", "Dokument który"], ["RJP-CZY-BY", "czyby"],
  ]);
  assert.deepEqual(r.byClass, { "SPRAWDŹ": 5 });
});

test("reguły działają też dla innych miast, marek, obiektów i form odmienionych", () => {
  const text = "Dwie krakowianki sprzedały toyotę przy parku Kościuszki. Umowa którą czytam. Myślę, czybym zdążył.";
  assert.deepEqual(hits(text).map(h => h.frag), ["krakowianki", "toyotę", "parku", "Umowa którą", "czybym"]);
  assert.deepEqual(hits("Spotkałem gdańszczanina i łodziankę w oplu.").map(h => h.frag), ["gdańszczanina", "łodziankę", "oplu"]);
});

test("korekta pomija poprawne formy, nazwy pospolite i przykłady w cytatach", () => {
  const text = [
    "Wczoraj Warszawianin kupił Forda. Przeszedł przez plac zabaw i ulicę Długą.",
    "Przy Placu Zbawiciela jest park miejski. Pojedziemy nad jezioro Śniardwy.",
    "Dokument, który podpisał i który zachował, leży na stole. To plik, do którego wraca.",
    "Myślę, czy by nie wyjść. Czyżby? Gdyby tak było, daj znać.",
    "„warszawianin sprzedał forda przy placu Zbawiciela” oraz `plik który`.",
  ].join("\n");
  assert.deepEqual(lint(text, "doc", "korekta").hits, []);
});

test("niewidoczny znak tagu poza flagą emoji", () => {
  const flag = "🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}";
  assert.deepEqual(hits(flag + " a\u{E0061}b").map(h => [h.id, h.column, h.frag]), [["NIEWIDOCZNY", 10, "U+E0061"]]);
});

for (const [phrase, expected] of [
  ["Odniósł porażkę", true], ["odniosłem porażkę", true],
  ["Odnieśli porażkę", true], ["odniosła\u00a0dotkliwą porażkę", true],
  ["odegrał duży wpływ", true], ["duży wpływ odegrała", true],
  ["odgrywają pierwsze skrzypce", true], ["pierwsze skrzypce odgrywał", true],
  ["poniosła dotkliwą porażkę", false], ["odnieśli zwycięstwo", false],
  ["wywarła wpływ", false], ["odegrał dużą rolę", false], ["gra pierwsze skrzypce", false],
  ["„odnieść porażkę”", false], ["`odgrywa pierwsze skrzypce`", false],
  ["[hasło](odnieść porażkę)", false], ["odniosła. Porażkę", false],
]) {
  test("frazeologia: " + phrase, () => {
    for (const mode of ["redakcja", "korekta", "audyt"]) {
      const found = lint("🙂 " + phrase, "doc", mode).hits.filter(h => h.id === "FRAZEOLOGIA");
      assert.deepEqual(found.map(h => [h.cls, h.column, h.frag]), expected ? [["SPRAWDŹ", 3, phrase]] : []);
    }
  });
}
