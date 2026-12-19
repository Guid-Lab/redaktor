import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const both = (a, b) => [[a, b], [b, a]];
const modes = [true, false];

// „Do lat 3” to „do 3 lat”: szyk odwrotny z rejestru prawnego i urzędowego.
for (const [a, b] of [
  ["Kara do lat 3.", "Kara do 3 lat."],
  ["Grozi mu kara pozbawienia wolności do lat 5.", "Grozi mu kara pozbawienia wolności do 5 lat."],
  ["Grozi mu kara pozbawienia wolności do lat 5.", "Grozi mu kara pozbawienia wolności do pięciu lat."],
  ["Dzieci od lat 3 mogą brać udział.", "Dzieci od 3 lat mogą brać udział."],
  ["Dzieci do lat 18 płacą mniej.", "Dzieci do 18 lat płacą mniej."],
  ["Kara do lat 12 lub grzywna.", "Kara do 12 lat lub grzywna."],
  ["Bilet dla dzieci do lat 7 jest bezpłatny.", "Bilet dla dzieci do 7 lat jest bezpłatny."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`granica wieku bez zmiany (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), []));
}

for (const [a, b, expected] of [
  ["Kara do lat 3.", "Kara do lat 5.", ["MIARA"]],
  ["Kara do lat 3.", "Kara do 5 lat.", ["MIARA"]],
  ["Kara do lat 3.", "Kara do 3 miesięcy.", ["MIARA"]],
  ["Kara do lat 3.", "Kara do roku.", ["MIARA"]],
  ["Dzieci do lat 18 płacą mniej.", "Dzieci do 16 lat płacą mniej.", ["MIARA"]],
  ["Kara do lat 3.", "Kara od lat 3.", ["RELACJA-CZASU", "GRANICA"]],
].flatMap(([a, b, e]) => both(a, b).map(p => [...p, e]))) {
  for (const markdown of modes)
    test(`granica wieku zmieniona (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), expected));
}

// Dekada i zakres zostają bez odczytu, więc zmiana nadal alarmuje.
for (const [a, b] of [
  ["Wróćmy do lat 90.", "Wróćmy do 90 lat."],
  ["Pracuje tu od lat 30.", "Pracuje tu od 20 lat."],
  ["Kara od lat 2 do 12.", "Kara od 2 do 10 lat."],
  ["Dzieci od lat 3 do lat 6.", "Dzieci od 3 do 7 lat."],
  ["Kara do lat 2-3.", "Kara do 2-3 lat."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`dekada lub zakres alarmuje (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.ok(ids(a, b, markdown).includes("MIARA")));
}
