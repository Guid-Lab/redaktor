import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { digitalHours } from "./quarters.mjs";

const run = (a, b, markdown) => audit(a, b, markdown && { markdown: [true, true] }).changes;
const ids = (a, b, markdown) => [...new Set(run(a, b, markdown).map(x => x.id))].sort().join(",");
const name = (text) => text.replaceAll("\n", " ⏎ ").replaceAll("\r", "");

const same = [
  ["Przyjdź o wpół do ósmej.", "Przyjdź o 7.30."],
  ["Przyjdź o wpół do ósmej.", "Przyjdź o siódmej trzydzieści."],
  ["Przyjdź o wpół do ósmej.", "Przyjdź o godz. 7:30."],
  ["Przyjdź o wpół do ósmej wieczorem.", "Przyjdź o 19.30."],
  ["Przyjdź o wpół do 8.", "Przyjdź o 7.30."],
  ["Przyjdź o wpół do 8 wieczorem.", "Przyjdź o 19.30."],
  ["Przyjdź wpół do ósmej.", "Przyjdź o 7.30."],
  ["Przyjdź o w pół do ósmej.", "Przyjdź o 7.30."],
  ["Spotkanie kończy się kwadrans po ósmej.", "Spotkanie kończy się o 8.15."],
  ["Pociąg odjeżdża kwadrans po ósmej wieczorem.", "Pociąg odjeżdża o 20.15."],
  ["Pociąg odjeżdża o kwadrans po ósmej.", "Pociąg odjeżdża o 8.15."],
  ["Pociąg odjeżdża za kwadrans ósma.", "Pociąg odjeżdża o 7.45."],
  ["Pociąg odjeżdża kwadrans przed ósmą.", "Pociąg odjeżdża o 7.45."],
  ["Pociąg odjeżdża za kwadrans ósma wieczorem.", "Pociąg odjeżdża o 19.45."],
  ["Pociąg odjeżdża za pięć ósma.", "Pociąg odjeżdża o 7.55."],
  ["Pociąg odjeżdża za pięć ósma wieczorem.", "Pociąg odjeżdża o 19.55."],
  ["Pociąg odjeżdża pięć po ósmej.", "Pociąg odjeżdża o 8.05."],
  ["Pociąg odjeżdża pięć minut po ósmej.", "Pociąg odjeżdża o 8.05."],
  ["Pociąg odjeżdża dziesięć po ósmej wieczorem.", "Pociąg odjeżdża o 20.10."],
  ["Sklep działa od ósmej do wpół do piątej po południu.", "Sklep działa od 8.00 do 16.30."],
  ["Sklep działa od wpół do ósmej do piątej po południu.", "Sklep działa w godz. 7.30–17.00."],
  ["Wniosek złóż do wpół do piątej po południu.", "Wniosek złóż do 16.30."],
  ["Wróć po wpół do ósmej wieczorem.", "Wróć po 19.30."],
  ["Wróć około wpół do ósmej wieczorem.", "Wróć około 19.30."],
  ["Wyjdź kwadrans po posiłku.", "Wyjdź 15 minut po posiłku."],
  ["Przyjdź za kwadrans.", "Przyjdź za 15 minut."],
  ["Autobus rusza o wpół do ósmej i o wpół do dziewiątej.", "Autobus rusza o 7.30 i 8.30."],
  ["O wpół do ósmej rusza autobus.", "Autobus rusza o 7.30."],
  ["O wpół do ósmej rusza autobus, a o wpół do dziewiątej pociąg.", "O 7.30 rusza autobus, a o 8.30 pociąg."],
  ["Weź lek dziesięć minut po pierwszej dawce.", "Weź lek 10 minut po pierwszej dawce."],
  ["Za pięć minut druga drużyna wchodzi na boisko.", "Za 5 minut druga drużyna wchodzi na boisko."],
  ["Przyjdź co najmniej kwadrans przed ósmą.", "Przyjdź co najmniej 15 minut przed ósmą."],
  ["Przyjdź najpóźniej kwadrans przed ósmą.", "Przyjdź najpóźniej o 7.45."],
  ["Przyjdź pięć minut przed ósmą.", "Przyjdź 5 minut przed 8.00."],
  ["Przyjdź pięć minut przed ósmą.", "Przyjdź 5 minut przed godz. 8."],
  ["Przyjdź 5 minut przed godziną ósmą.", "Przyjdź o 7.55."],
  ["Pociąg rusza kwadrans po północy.", "Pociąg rusza o 0.15."],
  ["Pociąg rusza kwadrans po północy.", "Pociąg rusza o 00:15."],
  ["Pociąg rusza pięć minut przed północą.", "Pociąg rusza o 23.55."],
  ["Pociąg rusza wpół do pierwszej w nocy.", "Pociąg rusza o 0.30."],
  ["Pociąg rusza o wpół do pierwszej.", "Pociąg rusza o 12.30."],
  ["Pociąg rusza o wpół do pierwszej po południu.", "Pociąg rusza o 12.30."],
  ["Pociąg rusza za pięć wpół do ósmej.", "Pociąg rusza o 7.25."],
  ["Pociąg rusza pięć po wpół do ósmej.", "Pociąg rusza o 7.35."],
  ["Spotkanie trwa od wpół do ósmej do wpół do dziewiątej wieczorem.", "Spotkanie trwa od 19.30 do 20.30."],
  ["Przyjdź między wpół do ósmej a wpół do dziewiątej.", "Przyjdź między 7.30 a 8.30."],
  ["Przyjdź między wpół do ósmej a kwadrans po ósmej wieczorem.", "Przyjdź między 19.30 a 20.15."],
  ["Lekcja zaczyna się kwadrans po ósmej, a kończy o dziewiątej.", "Lekcja zaczyna się o 8.15, a kończy o 9.00."],
  ["Jest wpół do ósmej.", "Jest 7:30."],
  ["Autobus rusza codziennie o wpół do siódmej rano.", "Autobus rusza codziennie o 6.30."],
  ["Autobus rusza w poniedziałki o wpół do siódmej.", "W poniedziałki autobus rusza o 6.30."],
  ["Autobus rusza 2 maja o wpół do siódmej.", "Autobus rusza 2 maja o 6.30."],
  ["Egzamin zaczyna się 5 czerwca, kwadrans po dziewiątej.", "Egzamin zaczyna się 5 czerwca o 9.15."],
  ["Kwadrans po trzynastej podajemy obiad.", "O 13.15 podajemy obiad."],
  ["Za dziesięć druga kończymy zajęcia.", "O 1.50 kończymy zajęcia."],
  ["Dzwonek jest za dwadzieścia dwunasta.", "Dzwonek jest o 11.40."],
  ["Dzwonek jest dwadzieścia pięć po dwunastej.", "Dzwonek jest o 12.25."],
  ["Telefon „o wpół do ósmej” nagrał Jan.", "Telefon „o wpół do ósmej” nagrał Jan."],
  ["Wpół do ósmej otwieramy bramę.", "O 7.30 otwieramy bramę."],
  ["O kwadrans po ósmej otwieramy bramę.", "O 8.15 otwieramy bramę."],
  ["Posiedzenie rozpocznie się dwadzieścia minut po dziesiątej w sali nr 3.", "Posiedzenie rozpocznie się o 10.20 w sali nr 3."],
];
const changed = [
  ["Przyjdź o wpół do ósmej.", "Przyjdź o 8.30.", "GODZINA"],
  ["Przyjdź o wpół do ósmej.", "Przyjdź o ósmej.", "GODZINA"],
  ["Przyjdź o wpół do ósmej.", "Przyjdź o wpół do dziewiątej.", "GODZINA"],
  ["Przyjdź o wpół do ósmej.", "Przyjdź do ósmej.", "GODZINA,GRANICA"],
  ["Przyjdź o wpół do ósmej.", "Przyjdź do 8.00.", "GODZINA,GRANICA"],
  ["Przyjdź o wpół do ósmej wieczorem.", "Przyjdź o 7.30.", "GODZINA"],
  ["Przyjdź o wpół do ósmej rano.", "Przyjdź o wpół do ósmej wieczorem.", "GODZINA"],
  ["Pociąg odjeżdża kwadrans po ósmej.", "Pociąg odjeżdża o 8.45.", "GODZINA"],
  ["Pociąg odjeżdża kwadrans po ósmej.", "Pociąg odjeżdża kwadrans przed ósmą.", "GODZINA"],
  ["Pociąg odjeżdża kwadrans po ósmej.", "Pociąg odjeżdża za kwadrans ósma.", "GODZINA"],
  ["Pociąg odjeżdża za pięć ósma.", "Pociąg odjeżdża pięć po ósmej.", "GODZINA"],
  ["Pociąg odjeżdża za pięć ósma.", "Pociąg odjeżdża o 8.05.", "GODZINA"],
  ["Pociąg odjeżdża za kwadrans ósma.", "Pociąg odjeżdża o 8.15.", "GODZINA"],
  ["Wniosek złóż do wpół do piątej po południu.", "Wniosek złóż od 16.30.", "GRANICA"],
  ["Wniosek złóż do wpół do piątej po południu.", "Wniosek złóż do 17.30.", "GODZINA"],
  ["Wróć po wpół do ósmej wieczorem.", "Wróć przed 19.30.", "RELACJA-CZASU"],
  ["Przerwa trwa kwadrans po ósmej godzinie pracy.", "Przerwa trwa kwadrans przed ósmą godziną pracy.", "RELACJA-CZASU"],
  ["Wyjdź kwadrans po posiłku.", "Wyjdź kwadrans przed posiłkiem.", "RELACJA-CZASU"],
  ["Przyjdź za kwadrans.", "Przyjdź w ciągu kwadransa.", "MIARA,RELACJA-CZASU"],
  ["O wpół do ósmej rusza autobus, a o wpół do dziewiątej pociąg.", "O 8.30 rusza autobus, a o 7.30 pociąg.", "GODZINA"],
  ["Weź tabletkę kwadrans po ósmej dawce.", "Weź tabletkę kwadrans po dziewiątej dawce.", "LICZBA"],
  ["Weź tabletkę pięć minut po drugiej próbie.", "Weź tabletkę pięć minut po trzeciej próbie.", "LICZBA"],
  ["Weź lek dziesięć minut po pierwszej i drugiej dawce.", "Weź lek dziesięć minut po pierwszej i trzeciej dawce.", "LICZBA"],
  ["Weź lek dziesięć minut po pierwszej dawce.", "Weź lek 15 minut po pierwszej dawce.", "MIARA"],
  ["Za pięć minut druga drużyna wchodzi na boisko.", "Za pięć minut trzecia drużyna wchodzi na boisko.", "LICZBA"],
  ["Przerwa trwa kwadrans po ósmej.", "Przerwa trwa pół godziny po ósmej.", "MIARA"],
  ["Przez kwadrans po ósmej drzwi są otwarte.", "O 8.15 drzwi są otwarte.", "GODZINA,MIARA"],
  ["Przyjdź co najmniej 15 minut przed ósmą.", "Przyjdź co najmniej 10 minut przed ósmą.", "MIARA"],
  ["Przyjdź co najmniej kwadrans przed ósmą.", "Przyjdź co najwyżej kwadrans przed ósmą.", "GRANICA"],
  ["Przyjdź co najmniej kwadrans przed ósmą.", "Przyjdź kwadrans przed ósmą.", "GODZINA,GRANICA,MIARA"],
  ["Przyjdź najpóźniej kwadrans przed ósmą.", "Przyjdź najwcześniej o 7.45.", "GRANICA"],
  ["Pociąg rusza kwadrans po północy.", "Pociąg rusza kwadrans przed północą.", "GODZINA"],
  ["Przyjdź między wpół do ósmej a wpół do dziewiątej.", "Przyjdź między 7.30 a 9.30.", "GODZINA,LICZBA"],
  ["Sklep działa od wpół do ósmej.", "Sklep działa do wpół do ósmej.", "GRANICA"],
  ["Sklep działa do wpół do ósmej.", "Sklep działa do 8.30.", "GODZINA"],
  ["Lekcja zaczyna się kwadrans po ósmej, a kończy o dziewiątej.", "Lekcja zaczyna się o 9.00, a kończy kwadrans po ósmej.", "GODZINA"],
  ["Kup pięć po 8 zł.", "Kup pięć po 9 zł.", "KWOTA"],
  ["Autobus rusza w poniedziałki o wpół do siódmej.", "Autobus rusza we wtorki o 6.30.", "TERMIN"],
  ["Anna przyszła wpół do ósmej, a Jan kwadrans po ósmej.", "Anna przyszła kwadrans po ósmej, a Jan wpół do ósmej.", "GODZINA"],
  ["Na plakacie stoi: „Początek o wpół do ósmej”.", "Na plakacie stoi: „Początek o 7.30”.", "CYTAT"],
  ["Na plakacie stoi: „Początek o wpół do ósmej”.", "Na plakacie stoi: „Początek o wpół do dziewiątej”.", "CYTAT"],
  ["Film jest dłuższy o kwadrans po ósmej scenie.", "Film jest dłuższy o kwadrans po dziewiątej scenie.", "LICZBA"],
  ["Posiedzenie rozpocznie się dwadzieścia minut po dziesiątej w sali nr 3.", "Posiedzenie rozpocznie się o 10.20 w sali nr 4.", "LICZBA"],
];

for (const [a, b] of same) test("ta sama godzina: " + a + " → " + b, () => {
  assert.equal(ids(a, b), "");
  assert.equal(ids(b, a), "");
});
for (const [a, b, signal] of changed) test("inna godzina: " + a + " → " + b, () => {
  assert.equal(ids(a, b), signal);
  assert.equal(ids(b, a), signal);
});

for (const [text, expected] of [
  ["o wpół do ósmej", "o 7:30"],
  ["o w pół do ósmej", "o 7:30"],
  ["o wpół do pierwszej", "o 12:30"],
  ["o wpół do dwudziestej pierwszej", "o 20:30"],
  ["o wpół do godziny ósmej", "o 7:30"],
  ["za pięć wpół do ósmej", "7:25"],
  ["dziesięć po wpół do ósmej", "7:40"],
  ["kwadrans po ósmej", "8:15"],
  ["piętnaście minut po ósmej", "8:15"],
  ["20 minut po 8.00", "8:20"],
  ["kwadrans przed godziną ósmą", "7:45"],
  ["za kwadrans pierwsza", "12:45"],
  ["za dwadzieścia pięć ósma", "7:35"],
  ["kwadrans po północy", "0:15"],
  ["kwadrans przed północą", "23:45"],
  ["kwadrans po ósmej wieczorem", "o 8:15 wieczorem"],
  ["rano, kwadrans po ósmej", "rano, o 8:15"],
]) test("odczyt: " + text, () => assert.equal(digitalHours(text).text, expected));

for (const text of [
  "Wyjdź kwadrans po posiłku.",
  "Weź lek kwadrans po ósmej dawce.",
  "Weź lek pięć minut po pierwszej i drugiej dawce.",
  "Wyjdź kwadrans po pierwszej z prób.",
  "Przerwa trwa kwadrans po ósmej.",
  "Przyjdź co najmniej 15 minut przed ósmą.",
  "Kup pięć po 8 zł.",
  "Za pięć minut druga drużyna wchodzi na boisko.",
  "Nagrał: „o wpół do ósmej”.",
  "Polecenie `wpół do ósmej` nic nie robi.",
  "```\nkwadrans po ósmej\n```",
  "Wpół\n\ndo ósmej.",
  "Kwadrans po\n\nósmej.",
]) test("bez zamiany: " + name(text), () => assert.equal(digitalHours(text).text, text));

for (const [a, b, signal] of [
  ["Przyjdź o wpół do\nósmej.", "Przyjdź o 7.30.", ""],
  ["Przyjdź o wpół\ndo ósmej wieczorem.", "Przyjdź o 19.30.", ""],
  ["Przyjdź kwadrans\npo ósmej.", "Przyjdź o 8.15.", ""],
  ["Przyjdź kwadrans po ósmej\nwieczorem.", "Przyjdź o 20.15.", ""],
  ["Najpierw śniadanie.\nPrzyjdź o wpół do ósmej.", "Najpierw śniadanie.\nPrzyjdź o 8.30.", "GODZINA"],
]) test("godzina w dwóch wierszach: " + name(a) + " → " + name(b), () => {
  assert.equal(ids(a, b), signal);
  assert.equal(ids(b, a), signal);
});

for (const [a, b, signal] of [
  ["**Wpół do ósmej** zaczynamy.", "**O 7.30** zaczynamy.", ""],
  ["- kwadrans po ósmej: start", "- 8:15: start", ""],
  ["## Wpół do ósmej", "## Wpół do dziewiątej", "GODZINA"],
  ["| a | b |\n|---|---|\n| start | wpół do ósmej |", "| a | b |\n|---|---|\n| start | 7:30 |", ""],
  ["| a | b |\n|---|---|\n| start | wpół do ósmej |", "| a | b |\n|---|---|\n| start | wpół do dziewiątej |", "KOMORKA-TABELI"],
]) test("godzina w Markdown: " + name(a) + " → " + name(b), () => {
  assert.equal(ids(a, b, true), signal);
  assert.equal(ids(b, a, true), signal);
});

// Każde miejsce w wyniku musi wskazywać znaki z tekstu autora, a nie z tekstu roboczego.
const slice = (text, { line, column, endLine = line, frag }) => {
  const rows = text.split(/\r?\n/).slice(line - 1, endLine).map(row => [...row]);
  rows[0] = rows[0].slice(column - 1);
  const tail = frag.split("\n").at(-1), own = rows.length === 1 ? rows[0] : rows.at(-1);
  rows[rows.length - 1] = own.slice(0, [...tail].length);
  return rows.map(row => row.join("")).join("\n");
};
const places = (value, found = [], side = "before") => {
  if (!value || typeof value !== "object") return found;
  if (typeof value.frag === "string" && typeof value.line === "number" && typeof value.column === "number") found.push([side, value]);
  for (const [key, inner] of Object.entries(value)) places(inner, found, /before/iu.test(key) ? "before" : /after|related/iu.test(key) ? "after" : side);
  return found;
};
for (const [a, b, before, after] of [
  ["Przyjdź o wpół do ósmej wieczorem.", "Przyjdź o 8.30.", "wpół do ósmej wieczorem", "8.30"],
  ["Sklep 😀 działa 😀 do wpół do ósmej.", "Sklep 😀 działa 😀 do wpół do dziewiątej.", "wpół do ósmej", "wpół do dziewiątej"],
  ["Przyjdź o wpół do\nósmej i czekaj.", "Przyjdź o wpół do\ndziewiątej i czekaj.", "wpół do\nósmej", "wpół do\ndziewiątej"],
  ["Pierwszy.\r\nPrzyjdź kwadrans po ósmej.\r\n", "Pierwszy.\r\nPrzyjdź kwadrans przed ósmą.\r\n", "kwadrans po ósmej", "kwadrans przed ósmą"],
  ["Przyjdź kwadrans po ósmej i weź 5 zł.", "Przyjdź kwadrans po ósmej i weź 6 zł.", "5 zł", "6 zł"],
]) test("miejsce godziny: " + name(a) + " → " + name(b), () => {
  const changes = run(a, b);
  assert.deepEqual(changes.map(x => [x.before.frag, x.after.frag]), [[before, after]]);
  for (const [side, value] of places(changes)) assert.equal(slice(side === "before" ? a : b, value), value.frag);
});
for (const [a, b] of changed) test("miejsca zgodne z tekstem: " + a, () => {
  for (const [side, value] of places(run(a, b))) assert.equal(slice(side === "before" ? a : b, value), value.frag);
});
test("tekst bez takiej godziny zostaje bez zmian", () => {
  const text = "Przyjdź o 7.30.\r\nWróć po roku.";
  assert.deepEqual(digitalHours(text), { text, places: null });
});
