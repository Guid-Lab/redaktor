import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const both = (a, b) => [[a, b], [b, a]];
const modes = [true, false];

// „Przez ostatni rok” to „w ciągu ostatniego roku” i „przez ostatnie 12 miesięcy”.
for (const [a, b] of [
  ["Przez ostatni rok wiele się zmieniło.", "W ciągu ostatniego roku wiele się zmieniło."],
  ["Przez ostatni rok wiele się zmieniło.", "Przez ostatnie 12 miesięcy wiele się zmieniło."],
  ["Przez ostatni rok wiele się zmieniło.", "W ciągu ostatnich 12 miesięcy wiele się zmieniło."],
  ["Przez ostatni miesiąc pracowaliśmy zdalnie.", "W ciągu ostatniego miesiąca pracowaliśmy zdalnie."],
  ["Przez ostatni tydzień padało.", "Przez ostatnie 7 dni padało."],
  ["Przez ostatnią dobę padało.", "W ciągu ostatniej doby padało."],
  ["Przez ostatnią dobę padało.", "Przez ostatnie 24 godziny padało."],
  ["Przez ostatnią godzinę padało.", "Przez ostatnie 60 minut padało."],
  ["Przez pierwszy rok padało.", "Przez pierwsze 12 miesięcy padało."],
  ["Przez kolejny rok będziemy to sprawdzać.", "W ciągu kolejnego roku będziemy to sprawdzać."],
  ["Przez najbliższy tydzień sklep jest zamknięty.", "Przez najbliższe 7 dni sklep jest zamknięty."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`jeden okres bez zmiany (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), []));
}

for (const [a, b] of [
  ["Przez ostatni rok wiele się zmieniło.", "Przez kolejny rok wiele się zmieniło."],
  ["Przez ostatni rok wiele się zmieniło.", "Przez następny rok wiele się zmieniło."],
  ["Przez ostatni rok wiele się zmieniło.", "Przez cały rok wiele się zmieniło."],
  ["Przez ostatni rok wiele się zmieniło.", "Przez ostatni miesiąc wiele się zmieniło."],
  ["Przez ostatni rok wiele się zmieniło.", "Przez ostatnie 2 lata wiele się zmieniło."],
  ["Przez ostatnią dobę padało.", "Przez ostatni dzień padało."],
  ["Przez rok padało.", "Przez ostatni rok padało."],
  ["Przez pierwszy rok padało.", "Przez ostatni rok padało."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`jeden okres zmieniony (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.ok(ids(a, b, markdown).includes("MIARA")));
}
