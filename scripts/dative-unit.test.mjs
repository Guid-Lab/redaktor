import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const modes = [true, false];

// Jednostka w celowniku liczby mnogiej to ta sama miara: „równe 5 barom” to „5 barów”, a „3 kilogramom” to „3 kg”.
for (const [a, b] of [
  ["Ciśnienie jest większe lub równe 5 barom.", "Ciśnienie wynosi co najmniej 5 barów."],
  ["Ciśnienie wynosi 5 barów.", "Ciśnienie jest równe 5 barom."],
  ["Waga równa 5 kilogramom.", "Waga 5 kilogramów."],
  ["Masa odpowiada 3 kilogramom.", "Masa to 3 kg."],
  ["Odległość odpowiada 100 metrom.", "Odległość to 100 m."],
  ["Dystans równy 42 kilometrom.", "Dystans 42 km."],
  ["Pojemność odpowiada 2 litrom.", "Pojemność to 2 l."],
  ["Dawka odpowiada 2 tabletkom.", "Dawka to 2 tabletki."],
  ["Porcja równa 3 łyżkom cukru.", "Porcja to 3 łyżki cukru."],
  ["Moc odpowiada 5 kilowatom.", "Moc to 5 kW."],
  ["Ładunek równy 2 tonom.", "Ładunek 2 ton."],
  ["Czas równy 3 godzinom.", "Czas 3 godzin."],
  ["Przydział równy 10 sztukom.", "Przydział 10 szt."],
  ["Powierzchnia równa 20 metrom kwadratowym.", "Powierzchnia 20 m²."],
  ["Działka odpowiada 15 arom.", "Działka to 15 arów."],
].flatMap(([a, b]) => [[a, b], [b, a]])) {
  for (const markdown of modes)
    test(`jednostka w celowniku bez zmiany (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), []));
}

// Inna liczba albo inna jednostka w celowniku zmienia miarę. Wcześniej „5 barom” nie było miarą wcale.
for (const [a, b] of [
  ["Ciśnienie jest równe 5 barom.", "Ciśnienie jest równe 6 barom."],
  ["Ciśnienie jest równe 5 barom.", "Ciśnienie jest równe 5 milibarom."],
  ["Masa odpowiada 3 kilogramom.", "Masa odpowiada 3 gramom."],
  ["Masa odpowiada 3 kilogramom.", "Masa to 30 kg."],
  ["Odległość odpowiada 100 metrom.", "Odległość odpowiada 100 kilometrom."],
  ["Dawka odpowiada 2 tabletkom.", "Dawka odpowiada 2 kapsułkom."],
  ["Porcja równa 3 łyżkom cukru.", "Porcja równa 3 łyżeczkom cukru."],
  ["Czas równy 3 godzinom.", "Czas równy 3 minutom."],
].flatMap(([a, b]) => [[a, b], [b, a]])) {
  for (const markdown of modes)
    test(`jednostka w celowniku zmieniona (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.ok(ids(a, b, markdown).includes("MIARA")));
}

// Przymiotnik przed miarą w dopełniaczu dalej należy do miary: „równe 5 litrów” to nie samo „5 litrów”.
test("przymiotnik przed miarą w dopełniaczu zostaje", () => assert.ok(ids("Kup równe 5 litrów.", "Kup 5 litrów.").includes("MIARA")));
