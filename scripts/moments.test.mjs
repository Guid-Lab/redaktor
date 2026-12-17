import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { eventAfter, joinMoments, momentAt, movedMoment } from "./moments.mjs";
import { clock } from "./cpu-clock.mjs";

const ids = (a, b, o) => audit(a, b, o).changes.map((c) => c.id);
const read = (text) => {
  const words = joinMoments(text).toLowerCase().match(/[\p{L}\d]+/gu);
  return words.map((_, i) => momentAt(words, i)).filter(Boolean);
};

// Chwila względem zdarzenia jest inna, więc zmienia się obowiązek albo termin.
for (const [a, b] of [
  ["Wyłącz telefon podczas seansu.", "Wyłącz telefon po seansie."],
  ["Opłatę pobieramy przy odbiorze.", "Opłatę pobieramy przed odbiorem."],
  ["Płatność w dniu odbioru.", "Płatność przed odbiorem."],
  ["Zaliczkę wpłać w momencie podpisania umowy.", "Zaliczkę wpłać po podpisaniu umowy."],
  ["Zaliczkę wpłać w chwili zawarcia umowy.", "Zaliczkę wpłać przed zawarciem umowy."],
  ["Z dniem zawarcia umowy powstaje obowiązek zapłaty.", "Po zawarciu umowy powstaje obowiązek zapłaty."],
  ["Na etapie rekrutacji sprawdzamy dyplom.", "Po rekrutacji sprawdzamy dyplom."],
  ["Decyzję ogłosimy na spotkaniu.", "Decyzję ogłosimy po spotkaniu."],
  ["Opłatę wnieś przed wizytą.", "Opłatę wnieś na wizycie."],
  ["Nie korzystaj z telefonu w pracy.", "Nie korzystaj z telefonu po pracy."],
  ["Dokument pokaż przy pierwszym odbiorze.", "Dokument pokaż po pierwszym odbiorze."],
  ["Lek przyjmuj między posiłkami.", "Lek przyjmuj podczas posiłków."],
  ["Kaucję zwracamy przy wyjeździe.", "Kaucję zwracamy po wyjeździe."],
  ["Rachunek płacisz przy wyjściu.", "Rachunek płacisz po wyjściu."],
  ["Hasło podaj przy rejestracji.", "Hasło podaj po rejestracji."],
  ["Przed wizytą zadzwoń, a po wizycie napisz.", "Po wizycie zadzwoń, a przed wizytą napisz."],
  ["W dniu końca umowy oddaj klucze.", "Po końcu umowy oddaj klucze."],
  ["W momencie awarii wyłącz prąd.", "Po awarii wyłącz prąd."],
  ["Z dniem utraty mocy umowy zwróć klucze.", "Z dniem wejścia w życie umowy zwróć klucze."],
  ["Przy odbiorze sprawdź paczkę, a po odbiorze podpisz protokół.", "Po odbiorze sprawdź paczkę, a przy odbiorze podpisz protokół."],
]) test("inna chwila: " + a + " → " + b, () => {
  for (const [x, y] of [[a, b], [b, a]]) {
    const result = audit(x, y);
    assert.deepEqual(result.changes.map((c) => c.id), ["PRZECIWIENSTWO"]);
    assert.equal(result.changes[0].before.frag, x);
    assert.match(reportAudit(result), /PRZECIWIENSTWO/u);
  }
});

// Ta sama chwila innymi słowami albo w innym szyku.
for (const [a, b] of [
  ["Płatność w dniu odbioru.", "Płatność przy odbiorze."],
  ["Zaliczkę wpłać przy zawarciu umowy.", "Zaliczkę wpłać w chwili zawarcia umowy."],
  ["Z chwilą zawarcia umowy powstaje obowiązek zapłaty.", "W chwili zawarcia umowy powstaje obowiązek zapłaty."],
  ["Opłatę wnieś na wizycie.", "Opłatę wnieś podczas wizyty."],
  ["Nie korzystaj z telefonu w pracy.", "Nie korzystaj z telefonu podczas pracy."],
  ["Lek przyjmuj przy posiłku.", "Lek przyjmuj w trakcie posiłku."],
  ["Na etapie rekrutacji sprawdzamy dyplom.", "Podczas rekrutacji sprawdzamy dyplom."],
  ["Przed wizytą zadzwoń, a na wizycie pokaż wyniki.", "Zadzwoń przed wizytą, a podczas wizyty pokaż wyniki."],
  ["Przed wizytą zadzwoń, a po wizycie napisz.", "Po wizycie napisz, a przed wizytą zadzwoń."],
  ["W chwili, gdy zadzwonisz, podaj numer.", "Gdy zadzwonisz, podaj numer."],
  ["W chwili obecnej trwa remont.", "Obecnie trwa remont."],
  ["W dniu 3 maja oddaj klucze.", "3 maja oddaj klucze."],
  ["Przed wizytą i po wizycie umyj ręce.", "Po wizycie i przed wizytą umyj ręce."],
  ["Między wizytami notuj objawy.", "Notuj objawy pomiędzy wizytami."],
]) test("ta sama chwila: " + a + " → " + b, () => {
  assert.deepEqual(ids(a, b), []);
  assert.deepEqual(ids(b, a), []);
});

// Miejsce to nie chwila.
for (const [a, b] of [
  ["Czekaj przed restauracją.", "Czekaj przy restauracji."],
  ["Skręć przy skrzyżowaniu.", "Skręć przed skrzyżowaniem."],
  ["Autobus stoi przy stacji.", "Autobus stoi przed stacją."],
  ["Klucz odbierz przy wejściu.", "Klucz odbierz przed wejściem."],
  ["Kolejka stoi przy kasie odbioru.", "Kolejka stoi przed kasą odbioru."],
  ["Parkuj przy ogrodzeniu.", "Parkuj przed ogrodzeniem."],
  ["Kabel biegnie nad oknem i pod parapetem.", "Kabel biegnie pod parapetem i nad oknem."],
]) test("miejsce: " + a + " → " + b, () => {
  assert.deepEqual(ids(a, b), []);
  assert.deepEqual(ids(b, a), []);
});

test("odczyt chwili i zdarzenia", () => {
  assert.deepEqual(read("Zapłać w dniu odbioru"), [["odbiór", "e"]]);
  assert.deepEqual(read("Zapłać przed drugą wizytą"), [["wizyta", "c"]]);
  assert.deepEqual(read("Idziemy na spotkanie"), []);
  assert.deepEqual(read("Weź urlop na badania"), []);
  assert.deepEqual(read("Widać to na zdjęciu"), []);
  assert.deepEqual(read("Czekaj przy restauracji"), []);
  assert.equal(eventAfter(["przy"], 0), null);
  assert.equal(eventAfter(["przy", "kasie", "odbioru"], 0), null);
  assert.equal(joinMoments("W dniu 3 maja odbiór jest niemożliwy"), "W dniu 3 maja odbiór jest niemożliwy");
  assert.equal(joinMoments("W dniu dzisiejszym urząd jest zamknięty"), "W dniu dzisiejszym urząd jest zamknięty");
});

test("porównanie chwil liczy się dla tego samego zdarzenia", () => {
  const c = [["wizyta", "c"]], d = [["wizyta", "d"]];
  assert.equal(movedMoment(c, d, false), true);
  assert.equal(movedMoment(c, c, true), false);
  assert.equal(movedMoment(c, [["odbiór", "d"]], false), false);
  assert.equal(movedMoment([["wejście", "ce"]], [["wejście", "c"]], true), false);
  assert.equal(movedMoment([...c, ...d], [...d, ...c], true), true);
  assert.equal(movedMoment([...c, ...d], [...d, ...c], false), false);
});

test("długi tekst z powtórzonymi wyrazami nie spowalnia odczytu", () => {
  const start = clock();
  audit("w dniu ".repeat(4000) + ".", "w chwili ".repeat(4000) + ".");
  joinMoments("w chwili pierwszej drugiej ".repeat(4000));
  assert.ok(clock() - start < 4000);
});
