import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const both = (a, b) => [[a, b], [b, a]];
const modes = [true, false];

// Zmiana różnicy czasu jest zmianą miary: „spóźnił się o godzinę” i „spóźnił się o minutę”.
for (const [a, b] of [
  ["Spóźnił się o godzinę.", "Spóźnił się o minutę."],
  ["Spóźniła się o godzinę, bo padało.", "Spóźniła się o minutę, bo padało."],
  ["Pociąg ma opóźnienie o godzinę.", "Pociąg ma opóźnienie o minutę."],
  ["Zegar śpieszy się o minutę.", "Zegar śpieszy się o sekundę."],
  ["Termin przesunięto o tydzień.", "Termin przesunięto o miesiąc."],
  ["Wydłużono termin płatności o miesiąc.", "Wydłużono termin płatności o tydzień."],
  ["Jest starszy o rok od brata.", "Jest starszy o miesiąc od brata."],
  ["Przyszedł o godzinę wcześniej.", "Przyszedł o minutę wcześniej."],
  ["Przyszedł godzinę wcześniej.", "Przyszedł minutę wcześniej."],
  ["Rok później wyjechał.", "Miesiąc później wyjechał."],
  ["Zostań dzień dłużej.", "Zostań tydzień dłużej."],
  ["Cofnij zegar o godzinę.", "Cofnij zegar o minutę."],
  ["Spóźnił się o godzinę.", "Spóźnił się o chwilę."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`różnica czasu zmieniona (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), ["MIARA"]));
}

// Ta sama różnica innym zapisem nie daje alarmu.
for (const [a, b] of [
  ["Spóźnił się o godzinę.", "Spóźnił się o 60 minut."],
  ["Termin przesunięto o tydzień.", "Termin przesunięto o 7 dni."],
  ["Spóźnił się o godzinę.", "Spóźnił się godzinę."],
  ["Przyszedł o godzinę wcześniej.", "Przyszedł godzinę wcześniej."],
  ["Przesunięto termin o tydzień.", "Termin przesunięto o tydzień."],
  ["W rok później wrócił do kraju.", "Rok później wrócił do kraju."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`różnica czasu bez zmiany (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), []));
}

// „O godzinę” bez czasownika zmiany i bez stopnia wyższego nie jest miarą.
for (const [a, b] of [
  ["Prosił o godzinę.", "Prosił o chwilę."],
  ["Zapytał o godzinę.", "Zapytał o datę."],
  ["Zapytał o godzinę wcześniej ustaloną.", "Zapytał o datę wcześniej ustaloną."],
  ["Latem dzień jest dłuższy.", "Latem noc jest dłuższa."],
]) {
  test(`„o” bez różnicy czasu: ${a} → ${b}`, () => assert.ok(!ids(a, b).includes("MIARA")));
}

// Tryb rozkazujący zmiękcza temat czasownika zmiany: „przesuń”, „skróć”, „spóźń”, „wyprzedź”.
const imperatives = ["Przesuń spotkanie", "Przesuńmy termin", "Przesuńcie zebranie", "Skróć przerwę",
  "Skróćmy spotkanie", "Skróćcie przerwę", "Nie spóźń się", "Wyprzedź ich"];
for (const verb of imperatives) {
  for (const [a, b] of [["o godzinę", "o 60 minut"], ["o tydzień", "o 7 dni"]].flatMap(([a, b]) => both(a, b))) {
    const x = `${verb} ${a}.`, y = `${verb} ${b}.`;
    for (const markdown of modes)
      test(`rozkaźnik, różnica bez zmiany (${markdown ? "md" : "txt"}): ${x} → ${y}`, () => assert.deepEqual(ids(x, y, markdown), []));
  }
  for (const [a, b] of [["o godzinę", "o minutę"], ["o tydzień", "o miesiąc"]].flatMap(([a, b]) => both(a, b))) {
    const x = `${verb} ${a}.`, y = `${verb} ${b}.`;
    for (const markdown of modes)
      test(`rozkaźnik, różnica zmieniona (${markdown ? "md" : "txt"}): ${x} → ${y}`, () => assert.deepEqual(ids(x, y, markdown), ["MIARA"]));
  }
}
