import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { readNumerals, cardinalForms } from "./numerals.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const both = (a, b) => [[a, b], [b, a]];
const keys = raw => {
  const list = [];
  readNumerals(raw, { line: 1 }, list);
  return list.map(x => x.key + (x.weak ? "?" : ""));
};

// Zmieniona liczba zapisana słowem: jedna zmiana, jeden alarm.
for (const [a, b] of [
  ["Na szkolenie przyjdzie pięć osób.", "Na szkolenie przyjdzie sześć osób."],
  ["Umowę sporządzono w dwóch egzemplarzach.", "Umowę sporządzono w trzech egzemplarzach."],
  ["W domu mieszka dwoje dzieci.", "W domu mieszka troje dzieci."],
  ["Zgłosiło się pięcioro uczestników.", "Zgłosiło się sześcioro uczestników."],
  ["Zespół liczy dwunastu inżynierów.", "Zespół liczy dwudziestu inżynierów."],
  ["Firma zatrudnia dwanaście tysięcy osób.", "Firma zatrudnia dwadzieścia tysięcy osób."],
  ["Hala pomieści sto osób.", "Hala pomieści tysiąc osób."],
  ["Sprzedano dwadzieścia pięć sztuk.", "Sprzedano dwadzieścia sześć sztuk."],
  ["Zwrócono połowę zaliczki.", "Zwrócono jedną trzecią zaliczki."],
  ["Wykonano jedną czwartą prac.", "Wykonano trzy czwarte prac."],
  ["Zbiornik jest pełny w ćwierci.", "Zbiornik jest pełny w połowie."],
  ["Dodaj półtora litra wody.", "Dodaj pół litra wody."],
  ["Awaria dotknęła kilku klientów.", "Awaria dotknęła kilkunastu klientów."],
  ["Wysłano kilkaset zaproszeń.", "Wysłano kilkadziesiąt zaproszeń."],
  ["Zamówiono pokój dwuosobowy.", "Zamówiono pokój trzyosobowy."],
  ["Kara rośnie dwukrotnie.", "Kara rośnie trzykrotnie."],
  ["Zamów pięć krzeseł i dwa stoły.", "Zamów dwa krzesła i pięć stołów."],
  ["Kupiono trzy drukarki i osiem monitorów.", "Kupiono osiem drukarek i trzy monitory."],
  ["Skład komisji: dwie osoby z zarządu i pięć osób z rady.", "Skład komisji: pięć osób z zarządu i dwie osoby z rady."],
  ["W komisji zasiada czterech prawników i sześciu lekarzy.", "W komisji zasiada sześciu prawników i czterech lekarzy."],
]) test("liczebnik słowny zmieniony: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false]) {
    const result = audit(x, y, { markdown: [markdown, markdown] });
    assert.deepEqual(result.changes.map(c => [c.id, c.before.frag, c.after.frag]), [["LICZBA", x, y]]);
    assert.deepEqual(ids(x, x, markdown), []);
  }
});

// Ta sama liczba słowem i cyframi, w innym przypadku albo w innym szyku: bez alarmu.
for (const [a, b] of [
  ["Na szkolenie przyjdzie pięć osób.", "Na szkolenie przyjdzie 5 osób."],
  ["Umowę sporządzono w dwóch egzemplarzach.", "Umowę sporządzono w 2 egzemplarzach."],
  ["Rocznie sprzedajemy 2 tysiące sztuk.", "Rocznie sprzedajemy dwa tysiące sztuk."],
  ["Rocznie sprzedajemy 2 tysiące sztuk.", "Rocznie sprzedajemy 2 tys. sztuk."],
  ["Rocznie sprzedajemy 2 tysiące sztuk.", "Rocznie sprzedajemy 2000 sztuk."],
  ["Firma zatrudnia 12 tysięcy osób.", "Firma zatrudnia 12 tys. osób."],
  ["Firma zatrudnia 12 tysięcy osób.", "Firma zatrudnia dwanaście tysięcy osób."],
  ["Miasto ma 5 milionów mieszkańców.", "Miasto ma pięć milionów mieszkańców."],
  ["Sprzedano dwadzieścia pięć sztuk.", "Sprzedano 25 sztuk."],
  ["W budynku są 3 windy i dwie klatki.", "W budynku są trzy windy i 2 klatki."],
  ["Przyszło pięć osób.", "Pięć osób przyszło."],
  ["Zaprosiliśmy trzech ekspertów.", "Zaproszono trzech ekspertów."],
  ["Wniosek poparły trzy osoby.", "Wniosek uzyskał poparcie trzech osób."],
  ["Karę podniesiono trzy razy.", "Karę podniesiono trzykrotnie."],
  ["Mamy kilka uwag do projektu.", "Do projektu mamy parę uwag."],
  ["Zgłosił się jeden z wykonawców.", "Zgłosił się wykonawca."],
  ["Spotkanie potrwa od dwóch do trzech tygodni.", "Spotkanie potrwa od 2 do 3 tygodni."],
  ["Zespół liczy od dwóch do pięciu osób.", "Zespół liczy od 2 do 5 osób."],
  ["Wejść mogą najwyżej dwie osoby.", "Wejść mogą co najwyżej dwie osoby."],
  ["Potrzeba najmniej trzech podpisów.", "Potrzeba co najmniej trzech podpisów."],
  ["Naprawa potrwa trzy dni.", "Naprawa potrwa 3 dni."],
  ["Uchwała wymaga dwóch trzecich głosów.", "Uchwała wymaga 2/3 głosów."],
  ["Zwrócono jedną trzecią zaliczki.", "Zwrócono 1/3 zaliczki."],
  ["Wykonano trzy czwarte prac.", "Wykonano 3/4 prac."],
]) test("ta sama liczba, inny zapis: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false]) assert.deepEqual(ids(x, y, markdown), []);
});

// Liczby zamienione miejscami: między zdaniami i w jednym zdaniu.
for (const [a, b] of [
  ["Wadę stwierdzono u dwóch dostawców. Reklamację złożono u trzech odbiorców.", "Wadę stwierdzono u trzech dostawców. Reklamację złożono u dwóch odbiorców."],
  ["Na parterze są trzy sale, a na piętrze dwie.", "Na parterze są dwie sale, a na piętrze trzy."],
]) test("liczby zamienione między zdaniami: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) {
    const found = ids(x, y);
    assert.ok(found.length > 0 && found.every(id => id === "LICZBA"), found.join(","));
  }
});

// Słowo zastąpione inną liczbą zapisaną cyframi i odwrotnie: jeden alarm, nie dwa.
for (const [a, b] of [
  ["Na szkolenie przyjdzie pięć osób.", "Na szkolenie przyjdzie 6 osób."],
  ["Rocznie sprzedajemy 2 tysiące sztuk.", "Rocznie sprzedajemy trzy tysiące sztuk."],
  ["Umowę sporządzono w dwóch egzemplarzach.", "Umowę sporządzono w 3 egzemplarzach."],
]) test("słowo i inna liczba cyframi: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false]) assert.deepEqual(ids(x, y, markdown), ["LICZBA"]);
});

// Ta sama para liczb w innym szyku, z tymi samymi rzeczami: bez alarmu.
for (const [a, b] of [
  ["Zamów pięć krzeseł i dwa stoły.", "Zamów dwa stoły i pięć krzeseł."],
  ["W komisji zasiada czterech prawników i sześciu lekarzy.", "W komisji zasiada sześciu lekarzy i czterech prawników."],
  ["Trzy zespoły dostały po dwa zadania.", "Po dwa zadania dostały trzy zespoły."],
  ["Skład komisji: dwie osoby z zarządu i pięć osób z rady.", "Skład komisji: pięć osób z rady i dwie osoby z zarządu."],
  ["Dwa nowe serwery zastąpią pięć starych.", "Pięć starych serwerów zastąpią dwa nowe."],
  ["Dwóch z pięciu członków zarządu głosowało przeciw.", "Przeciw głosowało dwóch spośród pięciu członków zarządu."],
]) test("ta sama para liczb w innym szyku: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), []);
});

test("ułamek słowny wobec innego ułamka z kreską", () => {
  for (const [x, y] of both("Uchwała wymaga dwóch trzecich głosów.", "Uchwała wymaga 3/4 głosów."))
    assert.ok(ids(x, y).includes("LICZBA"), ids(x, y).join(","));
  for (const [x, y] of both("Zmiana trwa od 7 do 15, a udział wynosi jedną trzecią.", "Zmiana trwa od 7 do 15, a udział wynosi 2/3."))
    assert.ok(ids(x, y).includes("LICZBA"), ids(x, y).join(","));
});

test("„obaj” wobec „trzej”: zmiana liczby obok sygnału zakresu", () => {
  for (const [x, y] of both("Podpisali obaj wspólnicy.", "Podpisali trzej wspólnicy.")) assert.ok(ids(x, y).includes("LICZBA"));
});

test("granica przed liczebnikiem słownym", () => {
  for (const [x, y] of both("Wejść mogą najwyżej dwie osoby.", "Wejść mogą najmniej dwie osoby."))
    assert.ok(ids(x, y).includes("GRANICA"), ids(x, y).join(","));
  for (const [x, y] of both("Zespół liczy od dwóch do pięciu osób.", "Zespół liczy od pięciu do dwóch osób."))
    assert.ok(ids(x, y).length > 0);
  // Samo „do trzech klientów” nie jest granicą, więc przeredagowanie zdania nie daje alarmu.
  for (const [x, y] of both("Zadzwoń dziś do trzech klientów.", "Dziś zadzwoń do trzech klientów."))
    assert.deepEqual(ids(x, y), []);
});

test("skala po liczbie: pełne słowo i skrót znaczą to samo", () => {
  for (const [x, y] of both("Dotacja wynosi 12 tysięcy złotych.", "Dotacja wynosi 12 tys. złotych."))
    assert.deepEqual(ids(x, y), []);
  for (const [x, y] of both("Dotacja wynosi 12 tysięcy złotych.", "Dotacja wynosi 13 tysięcy złotych."))
    assert.ok(ids(x, y).length > 0);
});

test("odczyt liczebników", () => {
  assert.deepEqual(keys("dwadzieścia pięć sztuk"), ["25"]);
  assert.deepEqual(keys("sto dwadzieścia trzy osoby"), ["123"]);
  assert.deepEqual(keys("dwanaście tysięcy osób"), ["12000"]);
  assert.deepEqual(keys("dwoje dzieci i pięcioro wnuków"), ["2", "5"]);
  assert.deepEqual(keys("pół litra"), ["0.5"]);
  assert.deepEqual(keys("półtora roku"), ["1.5"]);
  assert.deepEqual(keys("pokój trzyosobowy"), ["3"]);
  assert.deepEqual(keys("jeden z wykonawców"), ["1?"]);
  assert.deepEqual(keys("oba warianty"), ["2?"]);
  assert.deepEqual(keys("stół, stopa, trzeba, dwór"), []);
  assert.ok(new RegExp("^(?:" + cardinalForms + ")$", "u").test("dwudziestu"));
});
