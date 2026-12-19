import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const both = (a, b) => [[a, b], [b, a]];
const modes = [true, false];

// Ten sam okres z przymiotnikiem w innym przypadku albo innej jednostce nie zmienia miary.
for (const [a, b] of [
  ["Przez ostatnie 3 lata firma rosła.", "W ciągu ostatnich 3 lat firma rosła."],
  ["Przez ostatnie trzy lata pracował w Krakowie.", "W ciągu ostatnich trzech lat pracował w Krakowie."],
  ["Przez ostatnie dwa tygodnie padało.", "W ciągu ostatnich dwóch tygodni padało."],
  ["Przez ostatnie 3 miesiące padało.", "W ciągu ostatnich 3 miesięcy padało."],
  ["Przez kolejne 3 lata firma rosła.", "W ciągu kolejnych 3 lat firma rosła."],
  ["Przez najbliższe 3 lata nic nie zmienimy.", "W ciągu najbliższych 3 lat nic nie zmienimy."],
  ["Przez pełne 3 lata firma rosła.", "W ciągu pełnych 3 lat firma rosła."],
  ["Przez ostatnie 3 lata firma rosła.", "W ciągu ostatnich 36 miesięcy firma rosła."],
  ["Przez ostatnie 2 tygodnie padało.", "W ciągu ostatnich 14 dni padało."],
  ["Po pierwszych 3 miesiącach płacisz 10 zł.", "Po pierwszych trzech miesiącach płacisz 10 zł."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`okres z przymiotnikiem bez zmiany (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), []));
}

// Inna liczba, jednostka albo przymiotnik zmienia okres.
for (const [a, b] of [
  ["Przez ostatnie 3 lata firma rosła.", "Przez ostatnie 2 lata firma rosła."],
  ["Przez ostatnie 3 lata firma rosła.", "W ciągu ostatnich 2 lat firma rosła."],
  ["Przez ostatnie dwa tygodnie padało.", "W ciągu ostatnich dwóch miesięcy padało."],
  ["Przez ostatnie 3 lata firma rosła.", "W ciągu kolejnych 3 lat firma rosła."],
  ["Przez ostatnie 3 lata firma rosła.", "W ciągu ostatnich 3 miesięcy firma rosła."],
  ["Przez ostatnie 2 tygodnie padało.", "W ciągu ostatnich 10 dni padało."],
  ["Przez pełne 3 lata firma rosła.", "W ciągu pełnych 2 lat firma rosła."],
  ["Przez pełne 3 lata firma rosła.", "Przez całe 3 lata firma rosła."],
  ["Przez ostatnie 3 lata firma rosła.", "Przez 3 lata firma rosła."],
  ["Przez pierwsze 3 miesiące nie płacisz.", "Po pierwszych 3 miesiącach nie płacisz."],
  ["Przez 3 pełne lata nie podnosimy cen.", "Po 3 pełnych latach nie podnosimy cen."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`okres z przymiotnikiem zmieniony (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), ["MIARA"]));
}
