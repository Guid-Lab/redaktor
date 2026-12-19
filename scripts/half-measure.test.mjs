import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const both = (a, b) => [[a, b], [b, a]];
const modes = [true, false];

// „Dwa i pół roku” to „2,5 roku” i „30 miesięcy”.
for (const [a, b] of [
  ["Projekt trwał dwa i pół roku.", "Projekt trwał 2,5 roku."],
  ["Projekt trwał dwa i pół roku.", "Projekt trwał 30 miesięcy."],
  ["Projekt trwał 2 i pół roku.", "Projekt trwał 2,5 roku."],
  ["Projekt trwał 2 i pół roku.", "Projekt trwał dwa i pół roku."],
  ["Po dwóch i pół roku projekt się zakończył.", "Po 2,5 roku projekt się zakończył."],
  ["Spotkanie trwało trzy i pół godziny.", "Spotkanie trwało 3,5 godziny."],
  ["Spotkanie trwało trzy i pół godziny.", "Spotkanie trwało 210 minut."],
  ["Czekaliśmy dwie i pół godziny.", "Czekaliśmy 2,5 godziny."],
  ["Urlop trwał dwa i pół tygodnia.", "Urlop trwał 2,5 tygodnia."],
  ["Proces trwał cztery i pół miesiąca.", "Proces trwał 4,5 miesiąca."],
  ["Projekt trwał półtora roku.", "Projekt trwał 1,5 roku."],
  ["Projekt trwał półtora roku.", "Projekt trwał 18 miesięcy."],
  ["Kosztuje dwa i pół tysiąca złotych.", "Kosztuje 2500 zł."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`miara z połową bez zmiany (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), []));
}

for (const [a, b] of [
  ["Projekt trwał dwa i pół roku.", "Projekt trwał trzy lata."],
  ["Projekt trwał dwa i pół roku.", "Projekt trwał dwa lata."],
  ["Projekt trwał dwa i pół roku.", "Projekt trwał 3,5 roku."],
  ["Spotkanie trwało trzy i pół godziny.", "Spotkanie trwało trzy godziny."],
  ["Spotkanie trwało trzy i pół godziny.", "Spotkanie trwało 2,5 godziny."],
  ["Czekaliśmy dwie i pół godziny.", "Czekaliśmy dwie i pół doby."],
  ["Proces trwał cztery i pół miesiąca.", "Proces trwał 4,5 roku."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`miara z połową zmieniona (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.ok(ids(a, b, markdown).includes("MIARA")));
}
