import { test } from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";
import { genitiveChains, MIN_NOUNS } from "./genitives.mjs";
import { compileGlossary } from "./glossary.mjs";

// Mały słownik zamiast Morfeusza: forma -> [część mowy, przypadki].
const forms = {
  przypadku: ["subst", "gen.loc"], braku: ["subst", "gen.loc"], zgody: ["subst", "gen"],
  rodzica: ["subst", "gen.acc"], dziecka: ["subst", "gen.acc"], ojca: ["subst", "gen.acc"],
  organów: ["subst", "gen"], jednostek: ["subst", "gen"], samorządu: ["subst", "gen"],
  pomocniczych: ["adj", "gen.loc.acc"], terytorialnego: ["adj", "gen.acc"], polskiego: ["adj+subst", "gen.acc"],
  wniosek: ["subst", "nom.acc"], sąd: ["subst", "nom.acc"], decyzję: ["subst", "acc"], rodzic: ["subst", "nom"],
  do: ["subst!", "gen"], od: ["subst!", "gen"], podręcznik: ["subst", "nom.acc"], nauki: ["subst", "gen"],
  języka: ["subst", "gen"], orzeka: ["fin"], wydaje: ["fin"], Urzędu: ["subst", "gen"], Miasta: ["subst", "gen"],
};
const morph = {
  get(w) {
    const entry = forms[w] ?? forms[w.toLowerCase()];
    if (!entry || entry[0] === "fin") return entry ? [{ pos: "fin", cases: [], adjCases: [] }] : [];
    const cases = entry[1].split(".");
    return entry[0].replace("!", "").split("+").map(pos => ({
      pos, name: false, cases: pos === "subst" ? cases : [], adjCases: pos === "adj" ? cases : [],
    }));
  },
  gerunds: () => undefined,
  functional: w => forms[w.toLowerCase()]?.[0] === "subst!",
  info: { version: "test", dictionary: "test", forms: 0 },
};

const found = (text, mode = "redakcja", genre = "doc", options = {}) =>
  lint(text, genre, mode, { morfeusz: morph, ...options }).hits.filter(h => h.id === "CIAG-DOPELNIACZY")
    .map(({ line, column, nouns }) => ({ line, column, nouns }));

test("Ciąg dopełniaczy: pięć rzeczowników", () => {
  const text = "W przypadku braku zgody rodzica dziecka sąd orzeka.";
  for (const mode of ["redakcja", "audyt"]) for (const genre of ["doc", "ui"])
    assert.deepEqual(found(text, mode, genre), [{ line: 1, column: 3, nouns: 5 }]);
  assert.deepEqual(found(text, "korekta"), []);
  assert.deepEqual(found(text, "redakcja", "legal"), []);
  assert.deepEqual(found(text, "redakcja", "science"), []);
});

test("Przymiotniki w dopełniaczu nie przerywają ciągu", () => {
  const text = "Wniosek organów jednostek pomocniczych jednostek samorządu terytorialnego.";
  assert.deepEqual(found(text), [{ line: 1, column: 1, nouns: 5 }]);
  assert.equal(lint(text, "doc", "redakcja", { morfeusz: morph }).hits.find(h => h.id === "CIAG-DOPELNIACZY").frag,
    "Wniosek organów jednostek pomocniczych jednostek samorządu terytorialnego");
});

test("Ciąg w drugim wierszu akapitu", () => {
  assert.deepEqual(found("Sąd orzeka.\nWniosek ojca\nrodzica dziecka trafia."), [{ line: 2, column: 1, nouns: 4 }]);
});

for (const text of [
  "Wniosek rodzica dziecka trafia do sądu.",
  "Podręcznik do nauki języka polskiego leży tu.",
  "Wniosek ojca, rodzica dziecka i braku zgody.",
  "Wniosek ojca orzeka rodzica dziecka.",
  "Wniosek Urzędu Miasta rodzica dziecka.",
  "Sąd wydaje decyzję rodzic dziecka.",
  "Napisz: „W przypadku braku zgody rodzica dziecka sąd orzeka”.",
]) {
  test("Bez ciągu dopełniaczy: " + JSON.stringify(text.slice(0, 50)), () => {
    assert.deepEqual(found(text, "audyt", "doc", { markdown: true }), []);
  });
}

test("Hasło słownika użytkownika przerywa ciąg", () => {
  const text = "W przypadku braku zgody rodzica dziecka sąd orzeka.";
  assert.deepEqual(found(text, "redakcja", "doc", { glossary: compileGlossary([{ term: "zgody" }]) }), []);
});

test("Bez Morfeusza nie ma sygnału", () => {
  assert.deepEqual(lint("W przypadku braku zgody rodzica dziecka sąd orzeka.").hits.filter(h => h.id === "CIAG-DOPELNIACZY"), []);
});

test("Próg: " + MIN_NOUNS + " rzeczowniki", () => {
  assert.deepEqual(genitiveChains("braku zgody rodzica", morph), []);
  assert.deepEqual(genitiveChains("braku zgody rodzica dziecka", morph), [{ at: 0, end: 27, nouns: MIN_NOUNS }]);
});

if (process.env.REDAKTOR_TEST_MORFEUSZ === "1") {
  const real = (text, genre = "doc") => lint(text, genre, "redakcja", { morfeusz: true }).hits
    .filter(h => h.id === "CIAG-DOPELNIACZY").map(h => [h.column, h.nouns]);
  test("Morfeusz: ciąg z art. 20 i przykład z rodzicem", () => {
    assert.deepEqual(real("Rada określa zasady tworzenia pochodzących z powszechnych wyborów kolegialnych organów jednostek pomocniczych jednostek samorządu terytorialnego."), [[46, 5]]);
    assert.deepEqual(real("W przypadku braku zgody rodzica dziecka sąd orzeka."), [[3, 5]]);
  });
  for (const text of [
    "Podręcznik do nauki języka polskiego leży na stole.",
    "Od czasu do czasu patrzył na ogród willi od zamiejskiej ulicy.",
    "Mówiono o poziomie czytelności polskich tekstów prawnych.",
    "Szanse wszystkich członków społeczeństwa są równe.",
    "Od otrzymania potwierdzenia złożenia skargi minęło dziesięć dni.",
  ]) test("Morfeusz: bez ciągu " + JSON.stringify(text.slice(0, 40)), () => assert.deepEqual(real(text), []));
}
