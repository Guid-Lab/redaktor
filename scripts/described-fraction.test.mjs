import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const both = (a, b) => [[a, b], [b, a]];
const modes = [true, false];

// Przymiotnik przed ułamkiem i przed „dwa i pół” należy do miary: „ostatnie 2,5 roku” to „ostatnie 30 miesięcy”.
for (const [a, b] of [
  ["Przez ostatnie 2,5 roku pracował.", "Przez ostatnie 30 miesięcy pracował."],
  ["Przez ostatnie dwa i pół roku pracował.", "Przez ostatnie 30 miesięcy pracował."],
  ["Przez ostatnie dwa i pół roku pracował.", "Przez ostatnie 2,5 roku pracował."],
  ["Przez kolejne trzy i pół godziny czekał.", "Przez kolejne 3,5 godziny czekał."],
  ["Przez kolejne 3,5 godziny czekał.", "Przez kolejne 210 minut czekał."],
  ["Trwało to kolejne 2,5 roku.", "Trwało to kolejne 30 miesięcy."],
  ["W ciągu ostatnich 2,5 roku wzrosło.", "W ciągu ostatnich 30 miesięcy wzrosło."],
  ["Ostatnie 1,5 roku było trudne.", "Ostatnie 18 miesięcy było trudne."],
  ["Kolejne 2,5 roku minęło.", "Kolejne 30 miesięcy minęło."],
  ["Ostatnie dwa i pół roku minęło.", "Ostatnie 30 miesięcy minęło."],
  ["Przez całe 2,5 roku pracował.", "Przez całe 30 miesięcy pracował."],
  ["Przez pełne 1,5 roku pracował.", "Przez pełne 18 miesięcy pracował."],
  ["Dodatkowe 0,5 roku dostał.", "Dodatkowe 6 miesięcy dostał."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`przymiotnik przy ułamku bez zmiany (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), []));
}

for (const [a, b] of [
  ["Przez ostatnie 2,5 roku pracował.", "Przez kolejne 2,5 roku pracował."],
  ["Przez ostatnie 2,5 roku pracował.", "Przez 2,5 roku pracował."],
  ["Przez ostatnie 2,5 roku pracował.", "Przez ostatnie 3 lata pracował."],
  ["Przez ostatnie dwa i pół roku pracował.", "Przez kolejne dwa i pół roku pracował."],
  ["Przez ostatnie dwa i pół roku pracował.", "Przez dwa i pół roku pracował."],
  ["Przez ostatnie dwa i pół roku pracował.", "Przez kolejne 30 miesięcy pracował."],
  ["Przez długie 2,5 roku czekał.", "Przez krótkie 2,5 roku czekał."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`przymiotnik przy ułamku zmieniony (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.ok(ids(a, b, markdown).includes("MIARA")));
}

// Numer roku nie jest ułamkiem i nie dostaje przymiotnika: „w 1 roku studiów”.
test("numer roku zostaje numerem", () => assert.deepEqual(ids("W 1 roku studiów był.", "W 2 roku studiów był."), ["LICZBA"]));
