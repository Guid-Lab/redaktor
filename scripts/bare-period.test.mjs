import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const both = (a, b) => [[a, b], [b, a]];
const modes = [true, false];

// Okres bez przyimka znaczy to samo co okres po „przez”: „czekaliśmy godzinę” i „czekaliśmy przez godzinę”.
for (const [a, b] of [
  ["Czekaliśmy przez godzinę.", "Czekaliśmy godzinę."],
  ["Trwa to przez tydzień.", "Trwa to tydzień."],
  ["Trwało to przez godzinę.", "Trwało to godzinę."],
  ["Pracował przez rok.", "Pracował rok."],
  ["Pracowali przez tydzień, potem odpoczęli.", "Pracowali tydzień, potem odpoczęli."],
  ["Czekaliśmy przez całą godzinę.", "Czekaliśmy całą godzinę."],
  ["Zostań przez minutę.", "Zostań minutę."],
  ["Jeśli czekasz przez godzinę, zadzwoń.", "Jeśli czekasz godzinę, zadzwoń."],
  ["Trwało to godzinę.", "Trwało to 60 minut."],
  ["Pacjenci czekają na lekarza godzinę.", "Na lekarza pacjenci czekają godzinę."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`okres bez przyimka bez zmiany (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), []));
}

// Zmiana samego okresu zostaje zgłoszona, także gdy wcześniej żadna strona nie miała odczytu.
for (const [a, b] of [
  ["Czekaliśmy godzinę.", "Czekaliśmy minutę."],
  ["Czekaliśmy przez godzinę.", "Czekaliśmy dobę."],
  ["Pracował rok.", "Pracował miesiąc."],
  ["Trwa to tydzień.", "Trwa to miesiąc."],
  ["Pacjenci czekają godzinę.", "Pacjenci czekają dobę."],
  ["Czekaliśmy całą godzinę.", "Czekaliśmy godzinę."],
].flatMap(([a, b]) => both(a, b))) {
  test(`zmiana okresu bez przyimka: ${a} → ${b}`, () => assert.ok(ids(a, b).includes("MIARA"), String(ids(a, b))));
}

// Godzina po przyimku, po przydawce albo w wyliczeniu nie jest czasem trwania. „Był dzień” nie podaje okresu.
// Okres z przybliżeniem („mniej więcej godzinę”) zostaje odczytany jak dotąd.
for (const [a, b] of [
  ["Trwało to mniej więcej godzinę.", "Trwało to około godziny."],
  ["Czekał prawie godzinę.", "Czekał niemal godzinę."],
  ["Sygnału nie ma, jeśli dzień, godzina i strona się zgadzają.", "Sygnału nie ma, dzień, godzina i strona się zgadzają."],
  // Po czasowniku, który nie mówi o trwaniu, godzina i dzień są dopełnieniem.
  ["Podaj godzinę.", "Podaj czas."],
  ["Wybrał dzień.", "Wybrał termin."],
  ["Zmieniła godzinę.", "Zmieniła termin."],
  ["Samo „9.00” uznaje za godzinę.", "Samo „9.00” uznaje godzinę."],
  ["Zapisz godzinę i datę.", "Zapisz czas i datę."],
  ["Był dzień.", "Było południe."],
  ["Miał dzień.", "Miał chwilę."],
  ["Spóźnił się o godzinę.", "Spóźnił się o chwilę."],
  ["Zapłacił 5 zł za godzinę.", "Zapłacił 5 zł za usługę."],
  // Wielka litera w środku zdania to tytuł albo nazwa.
  ["Czytałem Dzień.", "Czytałem Noc."],
].flatMap(([a, b]) => both(a, b))) {
  test(`brak okresu bez przyimka: ${a} → ${b}`, () => assert.ok(!ids(a, b).includes("MIARA"), String(ids(a, b))));
}
