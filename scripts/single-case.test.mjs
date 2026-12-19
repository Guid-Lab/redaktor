import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const modes = [true, false];

// „1” z jednostką w miejscowniku, narzędniku albo celowniku liczby pojedynczej to ta sama miara co w dopełniaczu:
// „po 1 dniu” to „po upływie 1 dnia”, a „po 1 kilometrze” to „po 1 km”.
for (const [a, b] of [
  ["Odpowiemy po 1 dniu.", "Odpowiemy po upływie 1 dnia."],
  ["Odpowiemy po 1 dniu.", "Odpowiemy po jednym dniu."],
  ["Decyzja zapadnie po 1 tygodniu.", "Decyzja zapadnie po upływie 1 tygodnia."],
  ["Umowa wygasa po 1 miesiącu.", "Umowa wygasa po upływie 1 miesiąca."],
  ["Wrócił z 1 rokiem opóźnienia.", "Wrócił z rocznym opóźnieniem, czyli po 1 roku."],
  ["W jednym roku zrobiliśmy wszystko.", "W ciągu jednego roku zrobiliśmy wszystko."],
  ["Po 1 kilometrze skręć w lewo.", "Po 1 km skręć w lewo."],
  ["Zostało nam po 1 metrze taśmy.", "Zostało nam po 1 m taśmy."],
  ["Przyjmuj po 1 tabletce.", "Przyjmuj po jednej tabletce."],
  ["Dodaj cukier po 1 łyżce.", "Dodaj cukier po jednej łyżce."],
  ["Wyłącz po 1 minucie.", "Wyłącz po 1 min."],
  ["Zdążyliśmy z 1 godziną zapasu.", "Zdążyliśmy z 1 h zapasu."],
  ["Plik ma po 1 gigabajcie na stronę.", "Plik ma po 1 GB na stronę."],
].flatMap(([a, b]) => [[a, b], [b, a]])) {
  for (const markdown of modes)
    test(`1 i jednostka w przypadku zależnym bez zmiany (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), []));
}

// Inna jednostka po „1” zmienia miarę. Wcześniej te zmiany przechodziły bez sygnału albo jako zwykła liczba.
for (const [a, b] of [
  ["Odpowiemy po 1 dniu.", "Odpowiemy po 1 tygodniu."],
  ["Wniosek złożono przed 1 dniem.", "Wniosek złożono przed 1 tygodniem."],
  ["Odpowiada to 1 dniowi pracy.", "Odpowiada to 1 tygodniowi pracy."],
  ["Wrócił z 1 rokiem opóźnienia.", "Wrócił z 1 miesiącem opóźnienia."],
  ["Po jednym miesiącu oceniamy wyniki.", "Po jednym tygodniu oceniamy wyniki."],
  ["Po 1 kilometrze skręć w lewo.", "Po 1 metrze skręć w lewo."],
  ["Dodaj po 1 łyżce oleju.", "Dodaj po 1 łyżeczce oleju."],
  ["Przyjmuj po 1 tabletce.", "Przyjmuj po 1 kapsułce."],
  ["Wyłącz po 1 minucie.", "Wyłącz po 1 sekundzie."],
  ["Zdążyliśmy z 1 godziną zapasu.", "Zdążyliśmy z 1 minutą zapasu."],
  ["Zapisano to na 1 gigabajcie.", "Zapisano to na 1 megabajcie."],
  ["Silnik pracuje na 1 kilowacie.", "Silnik pracuje na 1 megawacie."],
  ["Obwód działa przy 1 wolcie.", "Obwód działa przy 1 kilowolcie."],
].flatMap(([a, b]) => [[a, b], [b, a]])) {
  for (const markdown of modes)
    test(`1 i jednostka w przypadku zależnym zmienione (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.ok(ids(a, b, markdown).includes("MIARA")));
}

// „W 1 dniu”, „w 1 tygodniu ciąży” i „po 1 dniu miesiąca” to numer dnia albo tygodnia, a nie czas trwania.
for (const [a, b, expected] of [
  ["Egzamin jest w 1 dniu kursu.", "Egzamin jest w pierwszym dniu kursu.", []],
  ["Badanie w 1 tygodniu ciąży.", "Badanie w 2 tygodniu ciąży.", ["LICZBA"]],
  ["Płatność po 1 dniu miesiąca.", "Płatność po 2 dniu miesiąca.", ["LICZBA"]],
].flatMap(([a, b, expected]) => [[a, b, expected], [b, a, expected]])) {
  for (const markdown of modes)
    test(`numer okresu w przypadku zależnym (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), expected));
}
