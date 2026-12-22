import { test } from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const hits = (text, genre = "doc", mode = "audyt") => lint(text, genre, mode).hits
  .filter(h => h.id === "PODWOJNE-SLOWO").map(h => [h.line, h.column, h.frag, h.previousLine]);

for (const [text, ...expected] of [
  ["Uchwała w sprawie w sprawie polityki klimatycznej.", [1, 19, "w sprawie", undefined]],
  ["W ramach w ramach projektu kupimy sprzęt.", [1, 10, "w ramach", undefined]],
  ["Wyślij kopię umowy  najmu umowy\u00A0najmu pocztą.", [1, 27, "umowy najmu", undefined]],
  ["Wpłać kwotę do dnia 5 do dnia do dnia 7 maja.", [1, 31, "do dnia", undefined]],
  ["Zapłać za okres od maja za okres od maja do lipca.", [1, 25, "za okres od maja", undefined]],
  ["Zgłoś na adres urzędu na adres urzędu zmianę.", [1, 23, "na adres urzędu", undefined]],
  ["Wniosek składa się do dnia\ndo dnia 5 maja.", [2, 1, "do dnia", 1]],
  ["Projekt przyjęto w\nsprawie w sprawie klimatu.", [2, 9, "w sprawie", 1]],
  ["Prosimy o przesłanie umowy o\nprzesłanie umowy pocztą.", [1, 28, "o przesłanie umowy", undefined]],
  ["Kto pyta kto pyta kto pyta nie błądzi.", [1, 10, "kto pyta", undefined], [1, 19, "kto pyta", undefined]],
  ["Żubr zwyczajny (Bison bison) żyje w w lesie.", [1, 37, "w", undefined]],
  ["Dokumenty dokumenty wyślij pocztą.", [1, 11, "dokumenty", undefined]],
  ["Dane (dokumenty dokumenty) wyślij pocztą.", [1, 17, "dokumenty", undefined]],
  ["Zobacz (Dokumenty dokumenty z pliku).", [1, 19, "dokumenty", undefined]],
  ["Wysłano  wysłano pismo.", [1, 10, "wysłano", undefined]],
  ["Jak jak jak jak trzeba.", [1, 5, "jak", undefined], [1, 9, "jak", undefined], [1, 13, "jak", undefined]],
  ["Kup chleb i dwa masła i dwa masła.", [1, 23, "i dwa masła", undefined]],
  ["Dokumenty dokumenty, faktury i umowy.", [1, 11, "dokumenty", undefined]],
  ["Zapisz się na na kurs.", [1, 15, "na", undefined]],
  ["Pojechał do Poznania Poznania.", [1, 22, "Poznania", undefined]],
]) test("powtórzenie: " + JSON.stringify(text), () => {
  for (const genre of ["doc", "science", "legal", "ui"]) assert.deepEqual(hits(text, genre), expected);
  assert.deepEqual(hits(text, "doc", "korekta"), []);
});

for (const text of [
  "Spotkali się sam na sam na sali.", "Stanął oko w oko w ciemnym lesie.", "Szli ramię w ramię w deszczu.",
  "Raz po raz po ulicy jechał wóz.", "Zapłacisz i tak i tak.", "Nie znam ani jego ani jego brata.",
  "Zapłać do 5 maja, do 5 maja.", "W tym roku, w tym roku otworzymy szkołę.", "Ulica Długa Ulica Długa",
  "Kup w sklepie. W sklepie jest taniej.", "studia doktoranckie\nstudia doktoranckie", "studia magisterskie\nstudia doktoranckie\nstudia doktoranckie",
  "studia doktoranckie\nstudia doktoranckie\nstudia magisterskie", "Wyślij do dnia\ndo dnia   5 maja", "Podaj numer konta\n(numer konta masz w umowie).",
  "umowa najmu\n\numowa najmu lokalu", "Podaj numer konta\n- numer konta", "numer konta | numer konta", "numer konta   numer konta",
  "Wyślij do dnia  \ndo dnia 5 maja.", "Cytuję: „w sprawie w sprawie”.",
  "Żubr (Bison bison) wrócił.", "Opisano lisa (*Vulpes vulpes*).", "Borsuk, _Meles meles_, żyje w norach.", "Sroka (Pica pica, 1758) zostaje.",
  "Wakacje na Bora Bora i koncert Duran Duran.", "Śpiewał la la la i ha ha.", "Hej hej, tu my.",
  "Nazwa    Nazwa    Wynik", "Cena\tcena", "poziom   poziom relacji",
]) test("bez powtórzenia: " + JSON.stringify(text), () => assert.deepEqual(hits(text), []));
