import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { compareSources } from "./sources.mjs";
import { clock } from "./cpu-clock.mjs";

const run = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes;
const sources = (x, y, markdown) => run(x, y, markdown).filter(c => c.id === "ZRODLO");

// Zniknęło źródło: opinia albo relacja stała się faktem.
for (const [a, b, shown] of [
  ["Według producenta lek jest bezpieczny.", "Lek jest bezpieczny.", "Według producenta"],
  ["Świadek twierdzi, że drzwi były otwarte.", "Drzwi były otwarte.", "Świadek twierdzi"],
  ["Zdaniem biegłego podpis jest fałszywy.", "Podpis jest fałszywy.", "Zdaniem biegłego"],
  ["Moim zdaniem oferta jest za droga.", "Oferta jest za droga.", "Moim zdaniem"],
  ["W ocenie sądu umowa jest nieważna.", "Umowa jest nieważna.", "W ocenie sądu"],
  ["Uważam, że termin jest realny.", "Termin jest realny.", "Uważam"],
  ["Umowa jest, zdaniem prawnika, nieważna.", "Umowa jest nieważna.", "zdaniem prawnika"],
  ["Dostawca, jak sam twierdzi, wysłał towar.", "Dostawca wysłał towar.", "jak sam twierdzi"],
  ["Jak twierdzi zarząd, spółka jest wypłacalna.", "Spółka jest wypłacalna.", "Jak twierdzi zarząd"],
  ["Według „Gazety Nowej” burmistrz odejdzie.", "Burmistrz odejdzie.", "Według „Gazety Nowej"],
  ["Wydaje się, że kwota jest błędna.", "Kwota jest błędna.", "Wydaje się, że"],
]) test("usunięte źródło: " + a, () => {
  for (const markdown of [true, false]) {
    assert.deepEqual(sources(a, b, markdown).map(c => [c.before?.frag, c.after]), [[shown, null]]);
    assert.deepEqual(sources(b, a, markdown).map(c => [c.before, c.after?.frag]), [[null, shown]]);
    assert.deepEqual(run(a, a, markdown), []);
  }
});

// Inna osoba albo inna pewność.
for (const [a, b] of [
  ["Według sprzedawcy wada powstała później.", "Według kupującego wada powstała później."],
  ["Zdaniem Nowak projekt jest gotowy.", "Zdaniem Kowalskiej projekt jest gotowy."],
  ["Moim zdaniem projekt jest gotowy.", "Zdaniem klienta projekt jest gotowy."],
  ["Świadek twierdzi, że widział auto.", "Świadek udowodnił, że widział auto."],
]) test("zmienione źródło: " + a + " → " + b, () => {
  for (const [x, y] of [[a, b], [b, a]]) {
    const found = sources(x, y);
    assert.equal(found.length, 1);
    assert.ok(found[0].before && found[0].after);
  }
});

test("zamienione źródła dwóch opinii", () => {
  const before = "Według sprzedawcy wada powstała później, a według kupującego istniała od początku.";
  const after = "Według kupującego wada powstała później, a według sprzedawcy istniała od początku.";
  assert.equal(sources(before, after).length, 1);
  assert.equal(sources(before, "Według kupującego wada istniała od początku, a według sprzedawcy powstała później.").length, 0);
});

// To samo źródło w innym zapisie.
for (const [a, b] of [
  ["Według producenta lek jest bezpieczny.", "Zdaniem producenta lek jest bezpieczny."],
  ["Według producenta lek jest bezpieczny.", "Producent twierdzi, że lek jest bezpieczny."],
  ["Moim zdaniem oferta jest za droga.", "Uważam, że oferta jest za droga."],
  ["Świadek twierdzi, że drzwi były otwarte.", "Drzwi były otwarte, twierdzi świadek."],
  ["Zarząd twierdzi, że spółka jest wypłacalna.", "Jak twierdzi zarząd, spółka jest wypłacalna."],
  ["W opinii biegłej podpis jest fałszywy.", "Biegła uznała, że podpis jest fałszywy."],
  ["Uważa się, że metoda jest skuteczna.", "Metodę uważa się za skuteczną."],
  ["Klientka podkreśliła, że zależy jej na czasie.", "Klientka podkreśliła wagę terminu."],
  ["Świadek\ntwierdzi, że drzwi były otwarte.", "Zdaniem świadka\ndrzwi były otwarte."],
  ["Według badań lek działa.", "Badania wykazały, że lek działa."],
  ["Badanie wykazało spadek sprzedaży.", "Badanie wykazało, że sprzedaż spadła."],
  ["Autorzy wskazują na wzrost cen.", "Autorzy wskazują, że ceny wzrosły."],
]) test("to samo źródło: " + a + " → " + b, () => {
  for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(sources(x, y), []);
});

// „Według” przy podstawie czynności nie wskazuje autora opinii.
for (const [a, b] of [
  ["Sortuj faktury według daty.", "Sortuj faktury po dacie."],
  ["Według stanu na 31 grudnia saldo wynosi 500 zł.", "Saldo na 31 grudnia wynosi 500 zł."],
  ["Wniosek oceniamy według kryteriów z załącznika.", "Wniosek oceniamy na podstawie kryteriów z załącznika."],
  ["Montuj według instrukcji.", "Montuj zgodnie z instrukcją."],
  ["Klient podaje adres i wysyła wniosek.", "Klient podaje adres, a potem wysyła wniosek."],
  ["Regulamin podaje, że zwrot trwa 14 dni.", "Zwrot trwa 14 dni."],
  ["W zdaniu „Komisja zatwierdza plan” brakuje daty.", "Zdanie „Komisja zatwierdza plan” nie ma daty."],
  ["Zastąp je zdaniem „Plan może się zmienić”.", "Napisz: „Plan może się zmienić”."],
  ["Opłata rośnie, dodaje wykonawcę do listy.", "Opłata rośnie, a wykonawca trafia na listę."],
  ["Sam wpis nie dowodzi, że praca trwa.", "Z samego wpisu nie wynika, czy praca trwa."],
  ["Przed zdaniem egzaminu kursant ćwiczy.", "Kursant ćwiczy przed egzaminem."],
]) test("to nie jest źródło opinii: " + a, () => {
  for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(sources(x, y), []);
});

test("wtrącenie „należy podkreślić, że” nie jest obowiązkiem", () => {
  assert.deepEqual(run("Należy podkreślić, że umowa wygasła.", "Umowa wygasła."), []);
  assert.ok(run("Należy podkreślić tytuł.", "Podkreśl tytuł, jeśli chcesz.").length > 0);
});

test("numer wiersza i kolumny wskazuje źródło", () => {
  const [found] = sources("Pierwszy wiersz.\n\nTowar dotarł. Zdaniem klienta był uszkodzony.", "Pierwszy wiersz.\n\nTowar dotarł. Był uszkodzony.");
  assert.deepEqual(found.before, { line: 3, column: 15, frag: "Zdaniem klienta" });
});

test("długi tekst ze źródłami opinii nie spowalnia odczytu", () => {
  const rows = suffix => Array.from({ length: 1000 }, (_, i) => "Według producenta wynik numer " + i + suffix + " jest dobry.");
  const changes = [], before = clock();
  compareSources([rows(""), rows("a")], changes);
  assert.ok(clock() - before < 3000);
  assert.deepEqual(changes, []);
});

test("autor raportu albo badań", () => {
  for (const [a, b] of [
    ["Według raportu NIK ceny wzrosły.", "Według raportu GUS ceny wzrosły."],
    ["Według badań producenta lek działa.", "Według badań ministerstwa lek działa."],
    ["Jak wynika z raportu NIK, ceny wzrosły.", "Jak wynika z raportu GUS, ceny wzrosły."],
  ]) for (const [x, y] of [[a, b], [b, a]]) assert.equal(sources(x, y).length, 1, x + " → " + y);
  for (const [a, b] of [
    ["Według raportu Najwyższej Izby Kontroli ceny wzrosły.", "Według raportu NIK ceny wzrosły."],
    ["Według raportu NIK ceny wzrosły.", "Raport NIK wykazał, że ceny wzrosły."],
    ["Według raportu ceny wzrosły.", "Na podstawie raportu stwierdzono wzrost cen."],
    ["Według wytycznych ministerstwa zajęcia trwają 45 minut.", "Zgodnie z wytycznymi ministerstwa zajęcia trwają 45 minut."],
  ]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(sources(x, y), [], x + " → " + y);
});
