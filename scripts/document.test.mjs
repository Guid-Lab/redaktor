import { test } from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const hits = (text, genre = "doc") => lint(text, genre, "redakcja").hits
  .filter(h => /^(?:POWTORZ|PODWOJNE)/u.test(h.id)).map(h => [h.id, h.line, h.column, h.frag]);
const START = "POWTORZONY-POCZATEK", ECHO = "POWTORZENIE-AKAPIT", TWICE = "PODWOJNE-SLOWO";

for (const text of [
  "Rysunek 1. Schemat organizacyjny urzędu\n\nRysunek 2. Schemat organizacyjny ministerstwa",
  "Rys. 3. Przebieg rekrutacji kandydatów\n\nRys. 4. Przebieg rekrutacji kandydatów rezerwowych",
  "Ryc. 1a. Przebieg rekrutacji kandydatów\n\nRyc. 1b. Przebieg rekrutacji kandydatów rezerwowych",
  "Tabela 2.1: Liczba wniosków obywateli\n\nTabela 2.2: Liczba wniosków obywateli w powiatach",
  "**Tab. 1-1.** Liczba wniosków obywateli\n\n**Tab. 1-2.** Liczba wniosków obywateli w powiatach",
  "Wykres 5 – Liczba wniosków obywateli\n\nWykres 6 — Liczba wniosków obywateli w powiatach",
  "Fot. 7. Budynek urzędu miasta Poznania\n\nFotografia 8. Budynek urzędu miasta Poznania",
  "Zdjęcie 1. Budynek urzędu miasta\n\nZdjęcie 2. Budynek urzędu miasta",
  "Mapa 1. Granice powiatów wielkopolskich\n\nMapa 2. Granice powiatów wielkopolskich i lubuskich",
  "Schemat 1. Obieg wniosków obywateli\n\nSchemat 2. Obieg wniosków obywateli w powiatach",
]) test("podpis nie jest akapitem: " + text.slice(0, 24), () => assert.deepEqual(hits(text), []));

for (const text of [
  "2.3.1. Rekrutacja kandydatów rezerwowych\n\n2.3.2. Rekrutacja kandydatów rezerwowych z zagranicy",
  "1.1 Rekrutacja kandydatów zagranicznych\n\nRekrutacja obejmuje kandydatów zagranicznych.",
  "**4.2** Rekrutacja kandydatów zagranicznych\n\nRekrutacja obejmuje kandydatów zagranicznych.",
]) test("nagłówek z numerem nie jest akapitem: " + text.slice(0, 24), () => assert.deepEqual(hits(text), []));

for (const text of [
  "Dziennik Ustaw Nr 78 – 2415 – Poz. 483\n\nDziennik Ustaw Nr 78 – 2416 – Poz. 483",
  "Regulamin rekrutacji kandydatów, strona 3 z 9\n\nRegulamin rekrutacji kandydatów, strona 4 z 9",
]) test("żywa pagina: " + text.slice(0, 24), () => assert.deepEqual(hits(text), []));

for (const [text, expected] of [
  ["Tabela 3 pokazuje liczbę wniosków.\n\nTabela 3 pokazuje liczbę odwołań.", [[START, 3, 1, "Tabela pokazuje liczbę"]]],
  ["Rysunek 1.2 przedstawia przebieg spraw.\n\nRysunek 1.2 przedstawia przebieg prac.", [[START, 3, 1, "Rysunek przedstawia przebieg"]]],
  ["Rysunek przedstawia przebieg spraw\n\nRysunek przedstawia przebieg prac", [[START, 3, 1, "Rysunek przedstawia przebieg"]]],
  ["2.1. Na tej podstawie wydano decyzję.\n\n2.2. Na tej podstawie obliczono opłatę.", [[START, 3, 6, "Na tej podstawie"]]],
  ["2.1. Na tej podstawie wydano **decyzję.**\n\n2.2. Na tej podstawie (obliczono opłatę.)", [[START, 3, 6, "Na tej podstawie"]]],
  ["2024 Na tej podstawie wydano decyzję\n\n2025 Na tej podstawie obliczono opłatę", [[START, 3, 6, "Na tej podstawie"]]],
  ["Wydano 3 decyzje dotyczące rekrutacji.\n\nWydano 4 decyzje dotyczące rekrutacji.", [[START, 3, 1, "Wydano decyzje dotyczące"]]],
  ["Regulamin rekrutacji kandydatów\n\nRegulamin rekrutacji kandydatów", [[START, 3, 1, "Regulamin rekrutacji kandydatów"]]],
  ["Regulamin rekrutacji kandydatów 3\n\nRegulamin rekrutacji kandydatów 3", [[START, 3, 1, "Regulamin rekrutacji kandydatów"]]],
  ["Regulamin rekrutacji kandydatów 3\n\nRegulamin rekrutacji kandydatów", [[START, 3, 1, "Regulamin rekrutacji kandydatów"]]],
  ["Regulamin rekrutacji kandydatów 3\n\nRegulamin rekrutacji kandydatów rezerwowych 4", [[START, 3, 1, "Regulamin rekrutacji kandydatów"]]],
  ["Ukończyłam projekt.\n\nProjekt trwał rok.", [[ECHO, 3, 1, "Projekt"]]],
]) test("powtórzenie zostaje: " + text.slice(0, 40).replaceAll("\n", " "), () => assert.deepEqual(hits(text), expected));

test("podpis rozdziela sąsiednie akapity", () => {
  const prose = ["Na tej podstawie wydano decyzję.", "Na tej podstawie obliczono opłatę."];
  assert.equal(hits(prose.join("\n\n")).length, 1);
  assert.deepEqual(hits([prose[0], "Rysunek 1. Obieg pism", prose[1]].join("\n\n")), []);
});

test("nagłówek w kilku wierszach oceniany jest w całości", () => {
  const text = "2.1. Na tej podstawie wydano\ndecyzję.\n\n2.2. Na tej podstawie obliczono\nopłatę.";
  assert.deepEqual(hits(text), [[START, 4, 6, "Na tej podstawie"]]);
});

// Skrót w liczbie mnogiej zapisuje się podwójnie: RJP, Zasady pisowni i interpunkcji polskiej.
for (const text of [
  "W spotkaniu uczestniczyli mjr mjr Nowak i Kowalczyk.",
  "Mjr mjr Nowak i Kowalczyk wrócili.", "Referaty wygłosili dr dr Nowak, Wilk, Lis.",
  "Pisali o tym bp bp Nowak oraz Kowalczyk.",
  "Zobacz działy I i II ustawy.", "Porównaliśmy pary I i J po zmianie.", "Załączniki H i I są gotowe.", "Załączniki H\ni I są gotowe.",
  "Wariant (A), I i II.", "Usunięty tekst zapisuje się w w:delText.", "Szukaj w W tabeli.",
]) test("zamierzone sąsiedztwo: " + text, () => assert.deepEqual(hits(text), []));

for (const [text, column, frag] of [
  ["Zadzwonił mjr mjr Nowak.", 15, "mjr"],
  ["Zadzwonił mjr mjr Nowak. Kowalczyk i Lis czekali.", 15, "mjr"],
  ["Zadzwonił mjr Mjr Nowak i Lis.", 15, "Mjr"],
  ["Zapisz się na na kurs i egzamin.", 15, "na"],
  ["W w tym roku otwarto szkołę.", 3, "w"],
  ["Koniec. W w tym roku otwarto szkołę.", 11, "w"],
  ["Mieszka w w Poznaniu.", 11, "w"],
  ["Kup chleb i i masło.", 13, "i"],
  ["Wyślij Dokumenty dokumenty pocztą.", 18, "dokumenty"],
  ["Uwaga uwaga: przerwa.", 7, "uwaga"],
]) test("podwojenie zostaje: " + text, () => assert.deepEqual(hits(text), [[TWICE, 1, column, frag]]));
