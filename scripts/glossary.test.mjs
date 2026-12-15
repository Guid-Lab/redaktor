import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readGlossary, compileGlossary } from "./glossary.mjs";
import { lint, report } from "./lint-pl.mjs";
import { audit, reportAudit } from "./audit-pl.mjs";
import { htmlReport } from "./review-doc.mjs";

const path = fileURLToPath(new URL("../references/slownik-przyklad.json", import.meta.url));
const glossary = readGlossary(path);
const changes = (a, b) => audit(a, b, { glossary }).changes;
const scan = (s) => lint(s, "doc", "korekta", { glossary });
const list = (s) => scan(s).hits.filter((x) => x.id === "ZAPIS-SLOWNIKA");

for (const v of ["Panel Pro", "Panelu Pro", "Panel\u00a0Pro", "Panel  Pro", "Panel\tPro"])
  test("wspólne hasło " + v, () => {
    assert.deepEqual(changes("Otwórz Panel Pro.", "Użyj " + v + "."), []);
  });
test("pozycja po emoji i dowód", () => {
  const found = list("📥 PanelPro.")[0];
  assert.equal(found.column, 3);
  assert.equal(found.term, "Panel Pro");
  assert.match(report(scan("PanelPro")), /hasło „Panel Pro”/u);
});
test("tylko pełne słowa i najdłuższe hasła", () => {
  assert.equal(list("xPanelPro PanelPro2 _PanelPro zaloguj się").length, 0);
  assert.equal(list("zaloguj do serwisu")[0].frag, "zaloguj do");
  assert.equal(list("Panelpro").length, 0);
});
test("bez wyrażeń regularnych i normalizacja NFC", () => {
  const opts = { glossary: compileGlossary([{ term: "Łódź", avoid: ["C++", "(a+)+", "[x]"] }]) };
  assert.equal(audit("Łódź", "Łódź".normalize("NFD"), opts).changes.filter((x) => x.term).length, 0);
  assert.equal(lint("C++ (a+)+ [x] aaaaa", "doc", "audyt", opts).hits.filter((x) => x.term).length, 3);
});
test("maski adresów, kodu i cytatów", () => {
  assert.equal(list("„PanelPro” `PanelPro` [tekst](https://a.pl/PanelPro)\n> PanelPro").length, 0);
  assert.equal(list("PanelPro\nPanelPro").length, 2);
});
test("chronione powtórzenia i zapis odradzany", () => {
  const c = changes("Panel Pro i Panel Pro", "Panelu Pro i PanelPro");
  assert.deepEqual(
    c.map((x) => [x.id, x.counts]),
    [
      ["TERMIN-CHRONIONY", [2, 1]],
      ["ZAPIS-SLOWNIKA", [0, 1]],
    ],
  );
  assert.deepEqual(changes("PanelPro", "PanelPro"), []);
  assert.deepEqual(changes("zaloguj", "zaloguj się"), []);
  assert.deepEqual(changes("zaloguj się", "wejdź"), []);
});
test("sam wybór słownika nie wycisza innych reguł", () => {
  const r = audit("Panel Pro kosztuje 7 zł.", "PanelPro kosztuje 9 zł.", { glossary });
  assert.ok(r.changes.some((x) => x.id === "KWOTA"));
  assert.match(reportAudit(r), /Panel Pro/u);
  assert.equal(audit("Panel Pro", "PanelPro").changes.length, 0);
});
test("dane słownika pozostają tekstem", () => {
  const g = compileGlossary([{ term: "<script>alert(1)</script>", avoid: ["klik"] }]);
  const html = htmlReport(reportAudit(audit("ok", "klik", { glossary: g })));
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
});
for (const [i, data] of [
  [],
  [{}],
  [null],
  [{ term: "ok", regex: true }],
  [{ term: "X", forms: ["X"] }],
  [{ term: "x", protect: false }],
  [{ term: "a\nb" }],
  [{ term: " " }],
  [{ term: "abc", forms: "abc" }],
  [{ term: "abc", avoid: [1] }],
  [{ term: "a", protect: 0 }],
  [{ term: "A" }, { term: "Y", avoid: ["A"] }],
  [{ term: "A B" }, { term: "A  B" }],
  [{ term: "x".repeat(121) }],
  [{ term: "z\u202ew" }],
].entries())
  test("odrzucony słownik " + i, () => assert.throws(() => compileGlossary(data), /Słownik/u));
const invoke = (script, ...args) =>
  spawnSync(process.execPath, [fileURLToPath(new URL(script, import.meta.url)), ...args], {
    encoding: "utf8",
  });
test("opcja lintera", () => {
  const r = invoke("lint-pl.mjs", "--text", "PanelPro", "--glossary", path, "--json");
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).glossary.matches, 1);
});
test("brak pliku i podwojona opcja", () => {
  for (const tool of ["audit-pl.mjs", "lint-pl.mjs"]) {
    assert.equal(invoke(tool, "--glossary").status, 1);
    assert.equal(invoke(tool, "--glossary", path, "--glossary", path).status, 1);
  }
});
test("zamiana terminów przy tych samych wartościach", () => {
  const a = "Panel Pro kosztuje 14 zł.\nKarta Serwisowa kosztuje 8 zł.";
  const b = "Karta Serwisowa kosztuje 14 zł.\nPanel Pro kosztuje 8 zł.";
  assert.deepEqual(
    changes(a, b).map((c) => c.id),
    ["TERMIN-WARTOSC", "TERMIN-WARTOSC"],
  );
  assert.equal(
    changes(a, a.split("\n").reverse().join("\n")).filter((c) => c.id === "TERMIN-WARTOSC").length,
    0,
  );
});
test("bez przypisania wartości przy niejednoznacznym kontekście", () => {
  const a = "Panel Pro kosztuje 10 zł.\nKarta Serwisowa kosztuje 10 zł.";
  assert.deepEqual(changes(a, a.split("\n").reverse().join("\n")), []);
});
