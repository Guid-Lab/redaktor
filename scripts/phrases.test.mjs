import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { plainPhrases } from "./phrases.mjs";

const ids = (a, b, options) => audit(a, b, options).changes.map(x => x.id).sort().join(",");
const md = { markdown: [true, true] };

// Uproszczenia, które zaleca skill, nie zmieniają treści.
for (const [a, b] of [
  ["W dniu dzisiejszym urząd jest zamknięty.", "Dziś urząd jest zamknięty."],
  ["Wniosek złożono dnia wczorajszego.", "Wniosek złożono wczoraj."],
  ["W dniu jutrzejszym biuro będzie nieczynne.", "Jutro biuro będzie nieczynne."],
  ["W chwili obecnej nie prowadzimy naboru.", "Teraz nie prowadzimy naboru."],
  ["Na chwilę obecną trwają prace.", "Obecnie trwają prace."],
  ["Na dzień dzisiejszy mamy 5 zgłoszeń.", "Dziś mamy 5 zgłoszeń."],
  ["Na dzień dzisiejszy mamy 5 zgłoszeń.", "Obecnie mamy 5 zgłoszeń."],
  ["Na ten moment nie mamy uwag.", "Na razie nie mamy uwag."],
  ["W miesiącu maju biuro nie pracuje.", "W maju biuro nie pracuje."],
  ["W przypadku, gdy klient zrezygnuje, zwrócimy zaliczkę.", "Jeśli klient zrezygnuje, zwrócimy zaliczkę."],
  ["W sytuacji awarii zadzwoń do serwisu.", "W razie awarii zadzwoń do serwisu."],
  ["Czynne codziennie za wyjątkiem niedziel.", "Czynne codziennie z wyjątkiem niedziel."],
  ["Każdorazowo sprawdź adres.", "Za każdym razem sprawdź adres."],
  ["Każdorazowo sprawdź adres.", "Zawsze sprawdź adres."],
  ["Jeśli chodzi o opłaty, nie mamy uwag.", "Co do opłat nie mamy uwag."],
  ["Jeśli chodzi o opłaty, są niskie.", "Opłaty są niskie."],
  ["W Krakowie nie ma punktu odbioru.", "Punktu odbioru nie ma w Krakowie."],
  ["Klient tego nie kupi.", "Tego klient nie kupi."],
  ["Nie ma możliwości zwrotu biletu.", "Biletu nie można zwrócić."],
  ["Nie istnieje możliwość zwrotu biletu.", "Nie można zwrócić biletu."],
  ["Brak możliwości zwrotu biletu.", "Nie można zwrócić biletu."],
  ["Zwrot biletu nie jest możliwy.", "Biletu nie można zwrócić."],
  ["Istnieje możliwość zmiany terminu do piątku.", "Termin można zmienić do piątku."],
  ["Płatność kartą nie jest możliwa.", "Nie można płacić kartą."],
  ["Klient nie ma możliwości zwrotu towaru.", "Klient nie może zwrócić towaru."],
  ["Nie mamy możliwości naprawy.", "Nie możemy naprawić urządzenia."],
  ["Jak dotąd nie było skarg.", "Do tej pory nie było skarg."],
  ["Dotychczas nie wpłynęła żadna oferta.", "Do tej pory nie wpłynęła żadna oferta."],
  ["Dotąd nie ustalono sprawcy.", "Jak dotąd nie ustalono sprawcy."],
  ["Do dziś nie otrzymałem odpowiedzi.", "Do tej pory nie otrzymałem odpowiedzi."],
  ["Sprawa do dzisiaj nie została wyjaśniona.", "Sprawa dotychczas nie została wyjaśniona."],
  ["Do dziś wpłynęło 12 wniosków.", "Do tej pory wpłynęło 12 wniosków."],
]) test(`bez sygnału: ${a} ↔ ${b}`, () => {
  assert.equal(ids(a, b), "");
  assert.equal(ids(b, a), "");
});

for (const [a, b, want] of [
  ["W dniu dzisiejszym urząd jest zamknięty.", "Jutro urząd jest zamknięty.", "TERMIN"],
  ["W miesiącu maju biuro nie pracuje.", "W czerwcu biuro nie pracuje.", "TERMIN"],
  ["Nie ma możliwości zwrotu biletu.", "Bilet można zwrócić.", "NEGACJA"],
  ["Zwrot biletu nie jest możliwy.", "Bilet można zwrócić.", "NEGACJA"],
  ["Istnieje możliwość zmiany terminu.", "Należy zmienić termin.", "MODALNOSC"],
  ["Czynne codziennie za wyjątkiem niedziel.", "Czynne codziennie.", "WARUNEK"],
  ["Jeśli chodzi o opłaty, klient nie płaci.", "Jeśli chodzi o kary, klient nie płaci.", "WARUNKU"],
  ["Klient z Krakowa nie płaci.", "Z Krakowa klient nie płaci.", "ZAKRES-NEGACJI"],
  ["Nawet Jan nie przyszedł.", "Jan nawet nie przyszedł.", "ZAKRES-NEGACJI"],
  ["Jeżeli chodzi o opłaty, zapłać, jeśli możesz.", "Co do opłat: zapłać.", "WARUNEK"],
  ["Raport trzeba oddać do dziś.", "Raport trzeba oddać do tej pory.", "TERMIN"],
  ["Do dziś miał oddać raport.", "Do tej pory miał oddać raport.", "TERMIN"],
  ["Do tej pory nie zgłoszono usterek.", "Dotychczas zgłoszono usterki.", "NEGACJA"],
  ["Dotychczas wpłynęło 12 wniosków.", "Do tej pory wpłynęło 21 wniosków.", "LICZBA"],
]) test(`sygnał: ${a} ↔ ${b}`, () => {
  assert.match(ids(a, b), new RegExp(want, "u"));
  assert.match(ids(b, a), new RegExp(want, "u"));
});

test("sygnał wskazuje zapis autora", () => {
  const [change] = audit("Uwaga: w dniu dzisiejszym urząd jest zamknięty.", "Uwaga: jutro urząd jest zamknięty.").changes;
  assert.equal(change.before.frag, "w dniu dzisiejszym");
  assert.equal(change.before.column, 8);
  assert.equal(change.after.frag, "jutro");
  assert.equal(change.after.column, 8);
});

test("zwrot może być złamany albo wyróżniony", () => {
  assert.equal(ids("Przypominamy, że w dniu\ndzisiejszym urząd jest zamknięty.", "Przypominamy, że dziś urząd jest zamknięty."), "");
  assert.equal(ids("**W dniu dzisiejszym** urząd jest zamknięty.", "**Dziś** urząd jest zamknięty.", md), "");
  assert.equal(ids("- w chwili obecnej trwają prace\n- brak możliwości odbioru", "- teraz trwają prace\n- nie można odebrać paczki", md), "");
});

test("dłuższy zwrot nie jest czytany drugi raz", () => {
  assert.equal(plainPhrases("Nie istnieje możliwość zwrotu.", "").text, "Nie można zwrotu.");
  assert.equal(plainPhrases("Jest możliwe, że zdążymy.", "").text, "Jest możliwe, że zdążymy.");
  assert.equal(plainPhrases("Mieszaj dotąd, aż zgęstnieje.", "").text, "Mieszaj dotąd, aż zgęstnieje.");
  assert.equal(plainPhrases("W sytuacji kryzysowej dzwoń.", "W razie kryzysu dzwoń.").text, "W sytuacji kryzysowej dzwoń.");
});

// Okoliczność przestawiona albo zapisana prościej nie zmienia zakresu przeczenia.
for (const [a, b] of [
  ["W piątek sklep nie pracuje.", "Sklep nie pracuje w piątek."],
  ["Sklep w maju nie pracuje.", "W maju sklep nie pracuje."],
  ["Dziś sklep nie pracuje.", "Sklep nie pracuje dziś."],
  ["Po remoncie sklep nie pracuje.", "Sklep nie pracuje po remoncie."],
  ["Klient w razie awarii nie płaci.", "W przypadku awarii klient nie płaci."],
  ["Przy zwrocie klient nie płaci.", "Klient nie płaci podczas zwrotu."],
  ["W temacie opłat nie mamy uwag.", "W sprawie opłat nie mamy uwag."],
  ["W trakcie remontu nie przyjmujemy gości.", "Podczas remontu nie przyjmujemy gości."],
  ["Z uwagi na remont nie przyjmujemy gości.", "Z powodu remontu nie przyjmujemy gości."],
  ["Zgodnie z regulaminem nie zwracamy opłat.", "Według regulaminu nie zwracamy opłat."],
  ["Zwykle nie odpowiadamy na reklamy.", "Zazwyczaj nie odpowiadamy na reklamy."],
  ["Niestety winda nie działa.", "Winda nie działa."],
]) test(`zakres przeczenia bez zmian: ${a} ↔ ${b}`, () => {
  assert.equal(ids(a, b), "");
  assert.equal(ids(b, a), "");
});

for (const [a, b] of [
  ["Klient bez umowy nie płaci.", "Klient nie płaci bez umowy."],
  ["W piątek sklep nie pracuje.", "W piątek biuro nie pracuje."],
  ["Po remoncie sklep nie pracuje.", "Sklep nie pracuje."],
  ["Po remoncie sklep nie pracuje.", "Sklep nie pracuje, ale po remoncie ruszy."],
  ["Z powodu remontu nie przyjmujemy gości.", "Mimo remontu nie przyjmujemy gości."],
  ["W sprawie opłat nie mamy uwag.", "W sprawie terminu nie mamy uwag."],
  ["Zwrot biletu nie jest możliwy.", "Karnetu nie można zwrócić."],
]) test(`zmiana zakresu przeczenia: ${a} ↔ ${b}`, () => {
  assert.match(ids(a, b), /ZAKRES-NEGACJI/u);
  assert.match(ids(b, a), /ZAKRES-NEGACJI/u);
});

test("usunięte „możliwe, że” zamienia domysł w fakt", () => {
  for (const x of ["Możliwe, że", "Jest możliwe, że", "Niewykluczone, że"]) {
    assert.equal(ids(`${x} pociąg się spóźni.`, "Pociąg się spóźni."), "MODALNOSC");
    assert.equal(ids(`${x} pociąg się spóźni.`, "Być może pociąg się spóźni."), "");
  }
  assert.equal(ids("Nie jest możliwe, że pociąg się spóźni.", "Być może pociąg się spóźni.").includes("NEGACJA"), true);
});

test("rzeczownik po „według” nie jest określeniem następnego wyrazu", () => {
  for (const [a, b] of [["Według umowy klient płaci z góry.", "Zgodnie z umową klient płaci z góry."], ["Według oferty klient płaci z góry.", "Zgodnie z ofertą klient płaci z góry."]]) {
    assert.equal(ids(a, b), "");
    assert.equal(ids(b, a), "");
  }
  assert.equal(ids("Według byłego klienta filtr działa rok.", "Filtr działa rok."), "ZRODLO");
});
