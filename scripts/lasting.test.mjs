import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const run = (x, y) => audit(x, y).changes;
const lasting = (x, y) => run(x, y).filter(c => c.id === "TRWALOSC");

// Zniknęło albo doszło słowo o tym, jak długo trwa stan.
for (const [a, b, before, after] of [
  ["Sklep jest tymczasowo zamknięty.", "Sklep jest zamknięty.", "Sklep jest tymczasowo zamknięty.", "Sklep jest zamknięty."],
  ["Sklep jest zamknięty.", "Sklep jest tymczasowo zamknięty.", "Sklep jest zamknięty.", "Sklep jest tymczasowo zamknięty."],
  ["Do odwołania sklep jest zamknięty.", "Sklep jest zamknięty.", "Do odwołania sklep jest zamknięty.", "Sklep jest zamknięty."],
  ["Sklep jest zamknięty na stałe.", "Sklep jest zamknięty.", "Sklep jest zamknięty na stałe.", "Sklep jest zamknięty."],
  ["Na razie nie ma opłat.", "Nie ma opłat.", "Na razie nie ma opłat.", "Nie ma opłat."],
  ["Przyznano tymczasowe pozwolenie.", "Przyznano pozwolenie.", "Przyznano tymczasowe pozwolenie.", "Przyznano pozwolenie."],
  ["Umowę zawarto na czas określony.", "Umowę zawarto.", "Umowę zawarto na czas określony.", "Umowę zawarto."],
  ["Pracownik został zatrudniony na stałe.", "Pracownik został zatrudniony.", "Pracownik został zatrudniony na stałe.", "Pracownik został zatrudniony."],
  ["Lek trwale usuwa przebarwienia.", "Lek usuwa przebarwienia.", "Lek trwale usuwa przebarwienia.", "Lek usuwa przebarwienia."],
  ["Witamy. Wjazd jest czasowo wstrzymany.", "Witamy. Wjazd jest wstrzymany.", "Wjazd jest czasowo wstrzymany.", "Wjazd jest wstrzymany."],
  ["Opłata jest pobierana do odwołania.", "Opłata jest pobierana.", "Opłata jest pobierana do odwołania.", "Opłata jest pobierana."],
]) {
  test(`trwałość stanu: ${a} → ${b}`, () => {
    const found = lasting(a, b);
    assert.equal(found.length, 1, JSON.stringify(run(a, b)));
    assert.equal(found[0].before.frag, before);
    assert.equal(found[0].after.frag, after);
  });
}

// „Tymczasowo” zamienione na „trwale” to przeciwieństwo, nie brak informacji.
test("tymczasowo i trwale jako przeciwieństwo", () => {
  const found = run("Sklep jest tymczasowo zamknięty.", "Sklep jest trwale zamknięty.");
  assert.ok(found.some(c => c.id === "PRZECIWIENSTWO"), JSON.stringify(found));
  assert.ok(!found.some(c => c.id === "TRWALOSC"));
});

// Bez alarmu: ta sama informacja innymi słowami, odwołanie od decyzji, słowo przeniesione do innego zdania.
for (const [a, b] of [
  ["Sklep jest tymczasowo zamknięty.", "Sklep jest obecnie zamknięty."],
  ["Masz prawo do odwołania.", "Masz prawo do odwołania się od decyzji."],
  ["Przysługuje Ci prawo do odwołania od decyzji.", "Przysługuje Ci prawo do odwołania się od decyzji."],
  ["Sklep jest tymczasowo zamknięty z powodu remontu.", "Z powodu remontu sklep jest tymczasowo zamknięty."],
  ["Na razie nie pobieramy opłat.", "Obecnie nie pobieramy opłat."],
  ["Sklep jest tymczasowo zamknięty.", "Tymczasowo zamknęliśmy sklep."],
  ["Termin do odwołania wynosi 14 dni.", "Na odwołanie masz 14 dni."],
  ["Do odwołania od decyzji masz 14 dni.", "Masz 14 dni na odwołanie od decyzji."],
  ["Pracownik ma umowę na stałe.", "Pracownik ma stałą umowę."],
  ["Sklep jest tymczasowo zamknięty z powodu remontu.", "Z powodu remontu sklep jest zamknięty. To stan tymczasowy."],
]) {
  test(`bez alarmu: ${a} → ${b}`, () => {
    const found = run(a, b);
    assert.ok(!found.some(c => c.id === "TRWALOSC" || c.id === "ZAKRES-NEGACJI"), JSON.stringify(found));
  });
}
