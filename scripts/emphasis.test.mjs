import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { plainEmphasis } from "./emphasis.mjs";
import { compileGlossary } from "./glossary.mjs";

const run = (a, b, glossary) => audit(a, b, { markdown: [true, true], glossary }).changes;
const ids = (a, b) => [...new Set(run(a, b).map((x) => x.id))].sort().join(",");
const name = (text) => text.replaceAll("\n", " ⏎ ");

// Ta sama treść, w jednej wersji z wyróżnieniem wewnątrz odczytywanego zwrotu.
const same = [
  ["Wpłać od **5** do **10** zł.", "Wpłać 5–10 zł."],
  ["Wpłać od _5_ do _10_ zł.", "Wpłać od 5 do 10 zł."],
  ["Wpłać ***od 5 do 10*** zł.", "Wpłać 5–10 zł."],
  ["Wpłać **od *5* do *10* zł**.", "Wpłać 5–10 zł."],
  ["Było 5 stopni **mrozu**.", "Było –5 stopni."],
  ["Było minus **5** stopni.", "Było –5 stopni."],
  ["Minus **pięć** stopni.", "-5 stopni."],
  ["Zadzwoń o **wpół do** _ósmej_.", "Zadzwoń o 7:30."],
  ["Otwarte *od 8.00 do 16.00*.", "Otwarte 8:00–16:00."],
  ["Wstęp **od 8 do 16 lat** jest płatny.", "Wstęp 8–16 lat jest płatny."],
  ["Promocja trwa _do 18 maja_.", "Promocja trwa do 18 maja."],
  ["**Wpłać od 5 do *10 zł***.", "Wpłać 5–10 zł."],
  ["***Od 5* do 10** zł.", "Od 5 do 10 zł."],
  ["__Cena _netto___ to 5 zł.", "Cena netto to 5 zł."],
  ["Klient **nie** _musi_ płacić.", "Klient nie musi płacić."],
  ["Cena **wynosi *netto*\n15** zł.", "Cena wynosi netto\n15 zł."],
  ["Wpłać **od 5\ndo 10** zł.", "Wpłać 5–10 zł."],
  ["[**Cennik**](https://example.test/_x_) od **5** do **10** zł.", "[Cennik](https://example.test/_x_) 5–10 zł."],
  ["**1.** Klient płaci 5 zł.", "1. Klient płaci 5 zł."],
  ["**–5** stopni rano.", "–5 stopni rano."],
  ["| Wstęp | **5** zł |", "| Wstęp | 5 zł |"],
  ["5 * 3 = 15, a 2 * 4 = 8.", "5 * 3 = 15, a 2 * 4 = 8."],
];
for (const [a, b] of same) test("ta sama treść mimo wyróżnienia: " + name(a), () => {
  assert.deepEqual(run(a, b), []);
  assert.deepEqual(run(b, a), []);
});

// Zmiana treści pozostaje widoczna i ma takie same sygnały jak w tekście bez wyróżnień.
const other = [
  ["Wpłać od **5** do **10** zł.", "Wpłać 5–11 zł."],
  ["Było 5 stopni **mrozu**.", "Było 5 stopni."],
  ["Było minus **5** stopni.", "Było 5 stopni."],
  ["Otwarte *od 8.00 do 16.00*.", "Otwarte 8:00–17:00."],
  ["Promocja trwa _do 18 maja_.", "Promocja trwa od 18 maja."],
  ["Klient **nie** _musi_ płacić.", "Klient musi płacić."],
  ["**Uwaga:** nie wolno palić.", "Uwaga: wolno palić."],
  ["**§ 5.** Klient zwraca towar.", "§ 6. Klient zwraca towar."],
  ["5 * 3 = 15, a 2 * 4 = 8.", "5 * 3 = 15, a 2 * 5 = 8."],
];
const bare = (text) => text.replace(/(?<! )[*_]+|[*_]+(?! )/gu, "");
for (const [a, b] of other) test("zmiana treści mimo wyróżnienia: " + a, () => {
  assert.ok(run(a, b).length && run(b, a).length);
  assert.equal(ids(a, b), ids(bare(a), b));
  assert.equal(ids(b, a), ids(b, bare(a)));
});

test("raport podaje zapis autora razem z całymi parami znaczników", () => {
  const frag = (a, b, id) => run(a, b).find((x) => x.id === id)?.before;
  assert.deepEqual(frag("🌳 Wpłać od **5** do **10** zł.", "🌳 Wpłać 5–11 zł.", "KWOTA"), { line: 1, column: 21, frag: "**10** zł" });
  assert.deepEqual(frag("Termin: **16\nkwietnia** 2027 r.", "Termin: 17 kwietnia 2027 r.", "DATA"), { line: 1, column: 9, endLine: 2, frag: "**16\nkwietnia** 2027" });
  assert.deepEqual(frag("Cena to **_15_ zł netto**.", "Cena to 16 zł netto.", "KWOTA"), { line: 1, column: 11, frag: "_15_ zł netto" });
});

test("nazwa ze słownika w znacznikach złożonych", () => {
  const glossary = compileGlossary([{ term: "Strefa próbna" }]);
  for (const text of ["Strefa ***próbna***", "***Strefa próbna***", "**Strefa *próbna***", "__*Strefa* próbna__"]) {
    assert.deepEqual(run("🌳 Strefa próbna.", "🌳 " + text + ".", glossary), [], text);
    const [change] = run("🌳 " + text + ".", "🌳 Brak.", glossary).filter((x) => x.id === "TERMIN-CHRONIONY");
    assert.deepEqual(change.before, { line: 1, column: 3, frag: text }, text);
  }
});

test("znaczniki zapisane w słowniku pozostają w tekście", () => {
  const text = "Panel **Pro** i _Panel_.";
  assert.equal(plainEmphasis(text, compileGlossary([{ term: "Panel *Pro*" }])).text, text);
  assert.equal(plainEmphasis(text, compileGlossary([{ term: "Panel Pro" }])).text, "Panel Pro i Panel.");
  assert.equal(plainEmphasis(text).text, "Panel Pro i Panel.");
});

test("zapis dosłowny zostaje bez zmian", () => {
  for (const text of ["Rabat 5*, dostawa 3*.", "Pole snake__case__name.", "Plik `**5**` i „**Tytuł**”.", "Cena *15** zł.", "Rabat 5*, cena **15***.", "Rabat* to *15***.", "Tekst _nie\n\nwymaga_ podpisu.", "Opłata **15**zł."])
    assert.equal(plainEmphasis(text).text, text);
});

test("znacznik w zwykłym tekście pozostaje treścią", () => {
  const changes = audit("Wpłać od **5** do **10** zł.", "Wpłać 5–10 zł.").changes;
  assert.ok(changes.length);
});
