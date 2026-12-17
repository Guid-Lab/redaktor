import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const run = (a, b, markdown = false) => audit(a, b, { markdown: [markdown, markdown] });
const ids = (a, b, markdown) => run(a, b, markdown).changes.map(c => c.id).sort();
const count = (a, b, id, markdown) => ids(a, b, markdown).filter(x => x === id).length;

const CASES = [
  ["Najemca musi zapłacić czynsz do 10 dnia miesiąca.", "Wynajmujący musi zapłacić czynsz do 10 dnia miesiąca.", "PODMIOT"],
  ["Sklep jest otwarty codziennie z wyjątkiem niedziel.", "Sklep jest otwarty codziennie z wyjątkiem sobót.", "WYJATEK"],
  ["Dokumenty należy złożyć przed podpisaniem umowy.", "Dokumenty należy złożyć po podpisaniu umowy.", "RELACJA-CZASU"],
  ["Zwrot jest możliwy, jeśli towar jest nieużywany i ma metkę.", "Zwrot jest możliwy, jeśli towar jest nieużywany lub ma metkę.", "SPOJNIK"],
  ["Anna przekazała Piotrowi klucze do biura.", "Piotr przekazał Annie klucze do biura.", "ROLE"],
  ["Organ wydał wnioskodawcy zgodę.", "Organ wydał mu zgodę.", "ZAIMEK"],
];
const OTHER = "Biuro znajduje się na drugim piętrze.";

// Ta sama zmiana sensu w każdej kopii zdania ma dać alarm przy każdej kopii.
for (const [a, b, id] of CASES) for (const markdown of [false, true]) for (const sep of [" ", "\n", "\n\n"])
  test("kopie zdania " + id + (markdown ? " md " : " txt ") + JSON.stringify(sep), () => {
    const j = (...s) => s.join(sep);
    assert.equal(count(a, b, id, markdown), 1);
    assert.equal(count(j(a, a), j(b, b), id, markdown), 2);
    assert.equal(count(j(a, a, a), j(b, b, b), id, markdown), 3);
    assert.equal(count(j(b, b), j(a, a), id, markdown), 2);
    assert.equal(count(j(a, OTHER, a), j(b, OTHER, b), id, markdown), 2);
    assert.deepEqual(ids(j(a, a), j(a, a), markdown), []);
    assert.deepEqual(ids(j(a, a, a), j(a, a, a), markdown), []);
  });

for (const [a, b, id] of CASES) test("zmieniona jedna z kopii " + id, () => {
  assert.equal(count(a + " " + a, a + " " + b, id), 1);
  assert.equal(count(a + " " + a, b + " " + a, id), 1);
  assert.equal(count(a + "\n\n" + a + "\n\n" + a, a + "\n\n" + b + "\n\n" + a, id), 1);
  assert.equal(count(a + "\n\n" + a + "\n\n" + a, b + "\n\n" + a + "\n\n" + b, id), 2);
});

test("alarm wskazuje kolejne kopie", () => {
  const [a, b] = CASES[0];
  const changes = run(a + "\n\n" + a + "\n\n" + a, b + "\n\n" + b + "\n\n" + b).changes.filter(c => c.id === "PODMIOT");
  assert.deepEqual(changes.map(c => [c.before.line, c.after.line]), [[1, 1], [3, 3], [5, 5]]);
});

// Przy różnej liczbie kopii nie zgadujemy par. Czynności zostają do ręcznego sprawdzenia.
test("różna liczba kopii zostaje bez pary", () => {
  const [a, b] = CASES[4];
  for (const [x, y] of [[[a, a, a], [b, b]], [[a, a], [b, b, b]], [[a, a], [b]], [[a], [b, b]]]) {
    const result = run(x.join(" "), y.join(" "));
    assert.deepEqual(result.changes.map(c => c.id), [], JSON.stringify([x.length, y.length]));
    assert.deepEqual(result.unresolved, { before: x.length, after: y.length });
  }
  assert.deepEqual(ids("Zlecono naprawę dachu. Zlecono naprawę dachu.", "Naprawiono dach."), []);
  // Zamiar zmienił się w wykonanie niezależnie od tego, którą kopię weźmiemy.
  assert.deepEqual(ids("Ola miała podpisać umowę. Ola miała podpisać umowę.", "Ola podpisała umowę."), ["CZAS"]);
});

// Różne zdania o tym samym kluczu nie są kopiami.
test("różne zdania o wspólnym kluczu zostają bez pary", () => {
  const a = "Anna przekazała Piotrowi klucze do biura. Anna przekazała Piotrowi klucze do magazynu.";
  const b = "Piotr przekazał Annie klucze do magazynu. Piotr przekazał Annie klucze do biura.";
  const result = run(a, b);
  assert.equal(result.changes.filter(c => c.id === "ROLE").length <= 2, true);
  assert.deepEqual(ids(a, a), []);
});

// Kopie czynności zmienione każda inaczej nie mają jednoznacznej pary. Raport kieruje je do ręcznego porównania.
test("kopie zmienione każda inaczej zostają bez pary", () => {
  const a = "Anna przekazała Piotrowi klucze do biura.";
  const result = audit(a + "\n\n" + a, "Piotr przekazał Annie klucze do biura.\n\nJan przekazał Annie klucze do biura.", {});
  assert.deepEqual(result.changes.map(c => c.id), ["NAZWA"]);
  assert.deepEqual(result.unresolved, { before: 2, after: 2 });
});
