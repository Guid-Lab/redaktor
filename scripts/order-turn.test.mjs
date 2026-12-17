import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (a, b, options) => audit(a, b, options).changes.map(c => c.id);
const both = (a, b, expected, options) => {
  assert.deepEqual(ids(a, b, options), expected, a + " → " + b);
  assert.deepEqual(ids(b, a, options), expected, b + " → " + a);
};

test("zdanie podrzędne przed zdaniem głównym i za nim", () => {
  for (const [a, b] of [
    ["Nie płacisz, jeśli masz kartę.", "Jeśli masz kartę, nie płacisz."],
    ["Nie płacisz, jeśli masz kartę.", "Jeżeli masz kartę, nie płacisz."],
    ["Nie płacisz, jeśli masz kartę.", "Jeśli masz kartę, to nie płacisz."],
    ["Nie przyjmujemy zwrotów, jeśli klient nie ma paragonu.", "Jeśli klient nie ma paragonu, nie przyjmujemy zwrotów."],
    ["Nie pobieramy opłat, gdy konto jest nieaktywne.", "Gdy konto jest nieaktywne, opłat nie pobieramy."],
    ["Nie wysyłamy faktury, dopóki klient nie potwierdzi danych.", "Dopóki klient nie potwierdzi danych, nie wysyłamy faktury."],
    ["Wniosek nie zostanie rozpatrzony, o ile nie dołączysz załącznika.", "O ile nie dołączysz załącznika, wniosek nie zostanie rozpatrzony."],
    ["Konto nie zostanie usunięte, chyba że o to poprosisz.", "Chyba że o to poprosisz, konto nie zostanie usunięte."],
    ["Możesz odstąpić od umowy, jeśli towar ma wadę.", "Jeśli towar ma wadę, możesz odstąpić od umowy."],
    ["Klient, który nie zapłacił, traci rabat, jeśli minął termin.", "Jeśli minął termin, klient, który nie zapłacił, traci rabat."],
  ]) both(a, b, []);
});

test("wartości w przestawionym zdaniu podrzędnym", () => {
  for (const [a, b] of [
    ["Zapłać 5,50 zł, jeśli masz kartę.", "Jeśli masz kartę, zapłać 5,50 zł."],
    ["Nie wydamy towaru, dopóki nie zapłacisz 100 zł.", "Dopóki nie zapłacisz 100 zł, nie wydamy towaru."],
    ["Musisz zapłacić 100 zł w ciągu 7 dni, jeśli nie chcesz stracić rezerwacji.", "Jeśli nie chcesz stracić rezerwacji, musisz zapłacić 100 zł w ciągu 7 dni."],
    ["Biuro jest otwarte do 15:30, jeśli nie ma święta.", "Jeśli nie ma święta, biuro jest otwarte do 15:30."],
    ["Do 5 maja nie płacisz za bilet, jeśli masz kartę.", "Jeśli masz kartę, nie płacisz za bilet do 5 maja."],
    ["Urządzenie wyłącza się po 5 minutach, jeśli nie naciśniesz przycisku.", "Jeśli nie naciśniesz przycisku, wtedy urządzenie wyłącza się po 5 minutach."],
    ["Zapłać 5 zł, jeśli masz kartę. Zapłać 10 zł, jeśli masz bilet.", "Jeśli masz kartę, zapłać 5 zł. Jeśli masz bilet, zapłać 10 zł."],
    ["Uwaga: nie płacisz, jeśli masz kartę; płacisz 5 zł, jeśli masz bilet.", "Uwaga: jeśli masz kartę, nie płacisz; jeśli masz bilet, płacisz 5 zł."],
  ]) both(a, b, []);
});

test("przestawione zdanie w Markdown, na liście i po złamaniu wiersza", () => {
  const md = { markdown: [true, true] };
  for (const [a, b] of [
    ["Nie płacisz,\njeśli masz kartę.", "Jeśli masz kartę,\nnie płacisz."],
    ["Nie płacisz za bilet,\njeśli masz kartę\nod 10 maja.", "Jeśli masz kartę od 10 maja,\nnie płacisz za bilet."],
    ["- Nie płacisz, jeśli masz kartę.\n- Zapłać 5 zł, jeśli masz bilet.", "- Jeśli masz kartę, nie płacisz.\n- Jeśli masz bilet, zapłać 5 zł."],
    ["1. Nie płacisz, jeśli masz kartę.\n2. Zapłać 5 zł, jeśli masz bilet.", "1. Jeśli masz kartę, nie płacisz.\n2. Jeśli masz bilet, zapłać 5 zł."],
    ["**Uwaga:** nie płacisz, jeśli masz kartę.", "**Uwaga:** jeśli masz kartę, nie płacisz."],
    ["Nie płacisz, jeśli masz kartę. Nie płacisz, jeśli masz kartę.", "Jeśli masz kartę, nie płacisz. Nie płacisz, jeśli masz kartę."],
  ]) both(a, b, [], md);
});

test("zmieniony sens zostaje alarmem", () => {
  for (const [a, b] of [
    ["Nie płacisz, jeśli masz kartę.", "Jeśli nie masz karty, płacisz."],
    ["Nie przyjmujemy zwrotów, jeśli klient ma paragon.", "Jeśli klient nie ma paragonu, przyjmujemy zwroty."],
    ["Jeśli masz kartę, nie płacisz.", "Nie masz karty, jeśli płacisz."],
    ["Zapłać 5 zł, jeśli masz kartę.", "Jeśli masz kartę, zapłać 10 zł."],
    ["Zapłać 5 zł, jeśli masz kartę. Zapłać 10 zł, jeśli masz bilet.", "Jeśli masz kartę, zapłać 10 zł. Jeśli masz bilet, zapłać 5 zł."],
    ["Nie musisz płacić, jeśli masz kartę.", "Jeśli masz kartę, musisz nie płacić."],
  ]) {
    assert.notDeepEqual(ids(a, b), [], a + " → " + b);
    assert.notDeepEqual(ids(b, a), [], b + " → " + a);
  }
});

test("kolejność wartości w zdaniu głównym", () => {
  const changed = ids("Zwrot 500 zł po wpłacie 1000 zł, jeśli masz kartę.", "Jeśli masz kartę, zwrot 1000 zł po wpłacie 500 zł.");
  assert.ok(changed.length, "zamienione kwoty w zdaniu głównym");
});

test("przestawienie bez zdania podrzędnego nie jest wyciszane", () => {
  assert.deepEqual(ids("Nie może wejść.", "Może nie wejść."), ["KOLEJNOSC"]);
  assert.ok(ids("Jan zapłacił 100 zł, a Ewa wpłaciła 200 zł.", "Ewa wpłaciła 100 zł, a Jan zapłacił 200 zł.").length);
});

test("czas przy wielu przestawionych zdaniach", () => {
  const n = 400;
  const a = Array.from({ length: n }, (_, i) => `Nie płacisz ${i + 2} zł, jeśli masz kartę numer ${i + 1}.`).join("\n\n");
  const b = Array.from({ length: n }, (_, i) => `Jeśli masz kartę numer ${i + 1}, nie płacisz ${i + 2} zł.`).join("\n\n");
  const start = process.cpuUsage();
  assert.deepEqual(ids(a, b, { markdown: [true, true] }), []);
  const used = process.cpuUsage(start);
  assert.ok((used.user + used.system) / 1000 < 6000);
});
