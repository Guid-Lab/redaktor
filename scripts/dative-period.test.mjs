import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const modes = [true, false];

// Czas i kwota w celowniku liczby mnogiej to ta sama miara: „odpowiada 5 dniom” to „5 dni”, a „5 złotym” to „5 zł”.
for (const [a, b] of [
  ["Okres odpowiada 5 dniom.", "Okres to 5 dni."],
  ["Ten czas odpowiada 14 dniom roboczym.", "Ten czas to 14 dni roboczych."],
  ["Kara odpowiada 3 latom pozbawienia wolności.", "Kara to 3 lata pozbawienia wolności."],
  ["Staż odpowiada 24 miesiącom pracy.", "Staż to 24 miesiące pracy."],
  ["Urlop odpowiada dwóm tygodniom.", "Urlop to dwa tygodnie."],
  ["Wynik odpowiada 3 dobom pracy.", "Wynik to 3 doby pracy."],
  ["Czas odpowiada 4 kwadransom.", "Czas to 4 kwadranse."],
  ["Dzięki 5 latom doświadczenia znam branżę.", "Dzięki pięciu latom doświadczenia znam branżę."],
  ["Kwota odpowiada 5 złotym.", "Kwota to 5 zł."],
  ["Grzywna równa 500 złotym.", "Grzywna w wysokości 500 zł."],
  ["Opłata odpowiada 20 dolarom.", "Opłata to 20 dolarów."],
  ["Dopłata odpowiada stu złotym.", "Dopłata to 100 zł."],
  ["Wrócił z 1 złotym medalem.", "Wrócił z jednym złotym medalem."],
].flatMap(([a, b]) => [[a, b], [b, a]])) {
  for (const markdown of modes)
    test(`czas i kwota w celowniku bez zmiany (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), []));
}

// Inna liczba, jednostka albo waluta w celowniku zmienia miarę. Wcześniej część tych zmian przechodziła bez sygnału.
for (const [a, b, id] of [
  ["Okres odpowiada 5 dniom.", "Okres odpowiada 5 tygodniom.", "MIARA"],
  ["Okres odpowiada 5 dniom.", "Okres odpowiada 6 dniom.", "MIARA"],
  ["Okres odpowiada 14 dniom roboczym.", "Okres odpowiada 14 dniom kalendarzowym.", "MIARA"],
  ["Staż odpowiada 24 miesiącom.", "Staż odpowiada 24 latom.", "MIARA"],
  ["Dzięki 5 latom doświadczenia znam branżę.", "Dzięki 5 miesiącom doświadczenia znam branżę.", "MIARA"],
  ["Kwota odpowiada 5 złotym.", "Kwota odpowiada 50 złotym.", "KWOTA"],
  ["Kwota odpowiada 5 złotym.", "Kwota odpowiada 5 dolarom.", "KWOTA"],
  ["Opłata odpowiada 20 dolarom.", "Opłata odpowiada 20 euro.", "KWOTA"],
  ["Kwota odpowiada stu złotym.", "Kwota odpowiada dwustu złotym.", "KWOTA"],
].flatMap(([a, b, id]) => [[a, b, id], [b, a, id]])) {
  for (const markdown of modes)
    test(`czas i kwota w celowniku zmienione (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.ok(ids(a, b, markdown).includes(id)));
}
