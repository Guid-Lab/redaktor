import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { compareTenses } from "./tense.mjs";
import { clock } from "./cpu-clock.mjs";

const run = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes;
const tenses = (x, y, markdown) => run(x, y, markdown).filter(c => c.id === "CZAS");

// Czynność wykonana wobec zapowiedzi albo czynności w toku.
for (const [a, b, old, now] of [
  ["Sąd przyjął skargę.", "Sąd przyjmie skargę.", "przyjął", "przyjmie"],
  ["Gmina wybudowała nową drogę.", "Gmina buduje nową drogę.", "wybudowała", "buduje"],
  ["Bank pobrał opłatę.", "Bank pobierze opłatę.", "pobrał", "pobierze"],
  ["Bank pobrał opłatę.", "Bank pobiera opłatę.", "pobrał", "pobiera"],
  ["Ceny wzrosły o 5%.", "Ceny rosną o 5%.", "wzrosły", "rosną"],
  ["Termin minął w piątek.", "Termin mija w piątek.", "minął", "mija"],
  ["Znaleźliśmy błąd w raporcie.", "Znajdziemy błąd w raporcie.", "Znaleźliśmy", "Znajdziemy"],
  ["Aneks wszedł w życie 1 marca.", "Aneks wejdzie w życie 1 marca.", "wszedł", "wejdzie"],
  ["Wynieśli meble z biura.", "Wyniosą meble z biura.", "Wynieśli", "Wyniosą"],
  ["Spotkanie odbyło się w maju.", "Spotkanie odbędzie się w maju.", "odbyło", "odbędzie"],
  ["Zarząd podjął uchwałę o podziale zysku.", "Zarząd podejmie uchwałę o podziale zysku.", "podjął", "podejmie"],
  ["Strony zawarły ugodę.", "Strony zawrą ugodę.", "zawarły", "zawrą"],
  ["Nasz dział obsłużył 300 klientów.", "Nasz dział obsługuje 300 klientów.", "obsłużył", "obsługuje"],
  ["Dzieci spały w namiocie.", "Dzieci śpią w namiocie.", "spały", "śpią"],
  ["Urząd nie wydał decyzji.", "Urząd nie wyda decyzji.", "wydał", "wyda"],
  ["Dyrektor przedstawił plan naprawczy.", "Dyrektor przedstawi plan naprawczy.", "przedstawił", "przedstawi"],
  ["Nadpłatę zwrócono na konto klienta.", "Nadpłata zostanie zwrócona na konto klienta.", "zwrócono", "zwrócona"],
  ["Pożyczka została spłacona.", "Pożyczka zostanie spłacona.", "spłacona", "spłacona"],
  ["Windę naprawiono.", "Winda jest naprawiana.", "naprawiono", "naprawiana"],
  ["Wniosek rozpatrzono.", "Wniosek jest rozpatrywany.", "rozpatrzono", "rozpatrywany"],
  ["Budynek był własnością gminy.", "Budynek będzie własnością gminy.", "był", "będzie"],
]) test("zmiana czasu: " + a + " → " + b, () => {
  for (const markdown of [true, false]) {
    assert.deepEqual(tenses(a, b, markdown).map(c => [c.before.frag, c.after.frag]), [[old, now]]);
    assert.deepEqual(tenses(b, a, markdown).map(c => [c.before.frag, c.after.frag]), [[now, old]]);
    assert.deepEqual(run(a, a, markdown), []);
    assert.deepEqual(run(b, b, markdown), []);
  }
});

test("będziemy wysyłać i wysyłaliśmy", () => {
  for (const [x, y] of [["Będziemy wysyłać raporty co tydzień.", "Wysyłaliśmy raporty co tydzień."], ["Wysyłaliśmy raporty co tydzień.", "Będziemy wysyłać raporty co tydzień."]])
    assert.equal(tenses(x, y).length, 1);
  assert.deepEqual(run("Będziemy wysyłać raporty co tydzień.", "Będziemy wysyłali raporty co tydzień."), []);
});

// Ten sam czas w innej budowie zdania.
for (const [a, b] of [
  ["Operator wyłączył prąd w budynku.", "W budynku wyłączono prąd."],
  ["Gmina wybudowała drogę.", "Droga została wybudowana przez gminę."],
  ["Dokument został podpisany.", "Dokument jest podpisany."],
  ["Windę naprawiono.", "Winda jest naprawiona."],
  ["Dane zapisano w chmurze.", "Dane są zapisane w chmurze."],
  ["Autor pokazał, że metoda działa.", "Autor pokazuje, że metoda działa."],
  ["Raport przedstawił wyniki badań.", "Raport przedstawia wyniki badań."],
  ["Z raportu wynikało, że brakuje środków.", "Z raportu wynika, że brakuje środków."],
  ["Dopilnuj, aby drzwi zostały zamknięte.", "Dopilnuj, żeby ktoś zamknął drzwi."],
  ["Prosimy, aby klient podpisał umowę.", "Klient podpisuje umowę, o co prosimy."],
  ["Każdy, kto zapłacił, dostanie bilet.", "Każdy, kto zapłaci, dostanie bilet."],
  ["Gdy klient zapłacił, wysyłamy towar.", "Gdy klient zapłaci, wysyłamy towar."],
  ["Dane podane w formularzu chronimy.", "Chronimy dane, które podasz w formularzu."],
  ["Przesłane pliki usuniemy.", "Usuniemy pliki, które prześlesz."],
  ["Chciałem zapytać o termin.", "Chciałbym zapytać o termin."],
  ["Dział kontroli ustala zasady.", "Zasady ustala dział kontroli."],
  ["Lista była długa i nudna.", "Długa i nudna była ta lista."],
  ["Dostawca zapewnia transport.", "Transport zapewni dostawca."],
]) test("ten sam czas: " + a + " ↔ " + b, () => {
  for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(tenses(x, y), []);
});

test("jedno zdanie daje jeden alarm, a dwa zdania dwa", () => {
  assert.equal(tenses("Sąd oddalił powództwo i zasądził koszty.", "Sąd oddali powództwo i zasądzi koszty.").length, 1);
  assert.equal(tenses("Kurier dostarczył przesyłkę. Klient podpisał odbiór.", "Kurier dostarczy przesyłkę. Klient podpisze odbiór.").length, 2);
});

test("przekazanie rzeczy nie daje podwójnego alarmu", () => {
  for (const [a, b] of [["Adam przekazał Ewie list.", "Adam przekaże Ewie list."], ["Anna wysłała Janowi umowę.", "Anna wyśle Janowi umowę."]])
    for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(run(x, y).map(c => c.id), ["CZAS"]);
});

test("numer wiersza i kolumny wskazuje czasownik", () => {
  const [found] = tenses("Wstęp.\n\nTowar dotarł. Sąd przyjął skargę.", "Wstęp.\n\nTowar dotarł. Sąd przyjmie skargę.");
  assert.deepEqual(found.before, { line: 3, column: 19, frag: "przyjął" });
  assert.deepEqual(found.after, { line: 3, column: 19, frag: "przyjmie" });
});

test("długi tekst i długi akapit nie spowalniają odczytu", () => {
  const text = (verb, join) => Array.from({ length: 4000 }, (_, i) => "Urząd " + verb + " wniosek numer " + i + ".").join(join);
  for (const join of [" ", "\n"]) {
    const changes = [], before = clock();
    compareTenses([text("przyjął", join).split("\n"), text("przyjmie", join).split("\n")], changes);
    assert.ok(clock() - before < 3000);
    assert.equal(changes.length, 4000);
  }
});
