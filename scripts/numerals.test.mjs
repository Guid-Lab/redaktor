import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { readNumerals, cardinalForms, numberWords } from "./numerals.mjs";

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
  ["Sprzedano dwadzieścia pięć biletów.", "Sprzedano dwadzieścia sześć biletów."],
  ["Zwrócono połowę zaliczki.", "Zwrócono jedną trzecią zaliczki."],
  ["Wykonano jedną czwartą prac.", "Wykonano trzy czwarte prac."],
  ["Zbiornik jest pełny w ćwierci.", "Zbiornik jest pełny w połowie."],
  ["Dodaj półtorej garści mąki.", "Dodaj pół garści mąki."],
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
  ["Rocznie sprzedajemy 2 tysiące biletów.", "Rocznie sprzedajemy trzy tysiące biletów."],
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

// Kwoty i procenty słownie oraz pełne nazwy walut: ta sama wartość to cisza, inna wartość albo jednostka to alarm.
for (const [a, b] of [
  ["Kara wynosi sto złotych.", "Kara wynosi 100 zł."],
  ["Kara wynosi 100 złotych.", "Kara wynosi 100 PLN."],
  ["Dotacja wynosi 12 000 złotych.", "Dotacja wynosi 12 000 zł."],
  ["Dotacja wynosi dwanaście tysięcy złotych.", "Dotacja wynosi 12 tys. zł."],
  ["Opłata wynosi półtora tysiąca złotych.", "Opłata wynosi 1500 zł."],
  ["Zapłać dwa miliony euro.", "Zapłać 2 mln euro."],
  ["Bilet kosztuje jednego złotego.", "Bilet kosztuje 1 zł."],
  ["Zapłać pięćset złotych netto.", "Zapłać 500 zł netto."],
  ["Rabat wynosi dziesięć procent.", "Rabat wynosi 10 proc."],
  ["Rabat wynosi sto procent.", "Rabat wynosi 100%."],
  ["Kara wynosi pół procent za dzień.", "Kara wynosi 0,5% za dzień."],
  ["Prowizja wynosi dwa promile kwoty.", "Prowizja wynosi 2‰ kwoty."],
  ["Marża spadła o trzy punkty procentowe.", "Marża spadła o 3 p.p."],
  ["Marża spadła o 3 punkty procentowe.", "Marża spadła o 3 pkt proc."],
  ["Zapłacił piętnaście dolarów.", "Zapłacił 15 dolarów."],
  ["Wpłać co najmniej trzy tysiące złotych.", "Wpłać co najmniej 3000 zł."],
  ["Wpłać od stu do dwustu złotych.", "Wpłać od 100 do 200 zł."],
  ["Kara to sto\nzłotych za dzień.", "Kara to 100 zł za dzień."],
  ["Kara to **sto** złotych za dzień.", "Kara to 100 zł za dzień."],
  ["Kwota: 100 złotych (słownie: sto złotych).", "Kwota: 100 zł (słownie: sto złotych)."],
  ["- opłata: sto złotych\n- kaucja: pięćset złotych", "- opłata: 100 zł\n- kaucja: 500 zł"],
  ["A kosztuje sto złotych, B dwieście złotych.", "A kosztuje 100 zł, B 200 zł."],
  ["| Pozycja | Cena |\n|---|---|\n| Abonament | sto złotych |", "| Pozycja | Cena |\n|---|---|\n| Abonament | 100 zł |"],
  ["Zdobyła pięć złotych medali.", "Zdobyła 5 złotych medali."],
]) test("ta sama kwota albo procent w innym zapisie: " + a.replace(/\n/g, " / "), () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false]) assert.deepEqual(ids(x, y, markdown), []);
});

for (const [a, b, id] of [
  ["Kara wynosi sto złotych.", "Kara wynosi sto euro.", "KWOTA"],
  ["Kara wynosi sto złotych.", "Kara wynosi 100 euro.", "KWOTA"],
  ["Kara wynosi sto złotych.", "Kara wynosi dwieście złotych.", "KWOTA"],
  ["Kara wynosi sto złotych.", "Kara wynosi 200 zł.", "KWOTA"],
  ["Kara wynosi 100 złotych.", "Kara wynosi 100 dolarów.", "KWOTA"],
  ["Zapłacił 15 dolarów.", "Zapłacił 15 USD.", "KWOTA"],
  ["Limit wynosi sto tysięcy złotych netto.", "Limit wynosi 100 000 zł brutto.", "KWOTA"],
  ["Limit wynosi sto tysięcy złotych netto.", "Limit wynosi sto tysięcy złotych brutto.", "KWOTA"],
  ["Kwota wolna to trzydzieści tysięcy złotych.", "Kwota wolna to trzydzieści tysięcy.", "KWOTA"],
  ["Rabat wynosi dziesięć procent.", "Rabat wynosi dziesięć promili.", "PROCENT"],
  ["Rabat wynosi dziesięć procent.", "Rabat wynosi dziesięć punktów procentowych.", "PROCENT"],
  ["Rabat wynosi 10 procent.", "Rabat wynosi 10 promili.", "PROCENT"],
  ["Marża spadła o 3 pkt proc.", "Marża spadła o 3 proc.", "PROCENT"],
  ["Rabat wynosi dziesięć procent.", "Rabat wynosi 20%.", "PROCENT"],
  ["Kara to sto\nzłotych za dzień.", "Kara to 200 zł za dzień.", "KWOTA"],
  ["Kara to **sto** złotych za dzień.", "Kara to 200 zł za dzień.", "KWOTA"],
  ["Zdobyła pięć złotych medali.", "Zdobyła sześć złotych medali.", "KWOTA"],
]) test("zmieniona kwota albo procent słownie: " + a.replace(/\n/g, " / ") + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false]) assert.deepEqual(ids(x, y, markdown), [id]);
});

test("kwota słownie zmieniona na inny rodzaj wartości", () => {
  for (const [x, y] of both("Rabat wynosi dziesięć procent.", "Rabat wynosi dziesięć złotych."))
    assert.ok(ids(x, y).some(id => ["KWOTA", "PROCENT"].includes(id)));
});

test("kwoty słowne zamienione miejscami, także przy mieszanym zapisie", () => {
  for (const [a, b] of [
    ["Zaliczka wynosi pięć tysięcy euro, reszta dziesięć tysięcy euro.", "Zaliczka wynosi dziesięć tysięcy euro, reszta pięć tysięcy euro."],
    ["Kara to sto złotych, a opłata 200 zł.", "Kara to 200 zł, a opłata sto złotych."],
    ["Kara to sto złotych. Opłata to dwieście złotych.", "Grzywna wynosi dwieście złotych. Opłata wynosi sto złotych."],
    ["- opłata: sto złotych\n- kaucja: pięćset złotych", "- opłata: pięćset złotych\n- kaucja: sto złotych"],
    ["Udział gminy to czterdzieści procent, a powiatu sześćdziesiąt procent.", "Udział gminy to sześćdziesiąt procent, a powiatu czterdzieści procent."],
  ]) for (const [x, y] of both(a, b)) {
    const got = ids(x, y);
    assert.ok(got.length > 0 && got.every(id => ["KWOTA", "PROCENT"].includes(id)), x + " → " + y + ": " + got);
  }
  const table = (x, y) => "| Pozycja | Cena |\n|---|---|\n| Abonament | " + x + " |\n| Serwis | " + y + " |";
  assert.deepEqual(ids(table("sto złotych", "dwieście złotych"), table("dwieście złotych", "sto złotych")), ["KOMORKA-TABELI", "KOMORKA-TABELI"]);
});

test("zgłoszenie kwoty słownej wskazuje samą kwotę", () => {
  const [change] = audit("Kara wynosi sto złotych netto.", "Kara wynosi dwieście złotych netto.").changes;
  assert.deepEqual(change.before, { line: 1, column: 13, frag: "sto złotych netto" });
  assert.deepEqual(change.after, { line: 1, column: 13, frag: "dwieście złotych netto" });
});

test("słowo podobne do waluty nie tworzy kwoty", () => {
  assert.deepEqual(ids("Pracuje tu 5 złotników.", "Pracuje tu 6 złotników."), ["LICZBA"]);
  assert.deepEqual(ids("Regulamin ma dwanaście punktów.", "Regulamin ma trzynaście punktów."), ["LICZBA"]);
  for (const [x, y] of both("Regulamin ma dwanaście punktów.", "Regulamin ma 12 punktów.")) assert.deepEqual(ids(x, y), []);
});

test("granica przed liczbą, która zaczyna się od słowa „tysiąc”, „milion” albo „pół”", () => {
  for (const [a, b] of [
    ["Potrącimy najwyżej tysiąc złotych.", "Potrącimy najwyżej 1000 zł."],
    ["Potrącimy najwyżej milion złotych.", "Potrącimy najwyżej 1 mln zł."],
    ["Potrącimy najwyżej półtora tysiąca złotych.", "Potrącimy najwyżej 1500 zł."],
    ["Potrącimy najwyżej pół procent.", "Potrącimy najwyżej 0,5%."],
    ["Przyjdzie najwyżej tysiąc osób.", "Przyjdzie najwyżej 1000 osób."],
    ["Przyjdzie najwyżej tysiąc osób.", "Przyjdzie co najwyżej tysiąc osób."],
    ["Wpłać od tysiąca do dwóch tysięcy złotych.", "Wpłać od 1000 do 2000 zł."],
    ["Przyjdzie od stu dwudziestu do stu pięćdziesięciu osób.", "Przyjdzie od 120 do 150 osób."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
  for (const [x, y] of both("Przyjdzie najwyżej tysiąc osób.", "Przyjdzie najmniej tysiąc osób.")) assert.deepEqual(ids(x, y), ["GRANICA"]);
  for (const [x, y] of both("Wpłać od tysiąca do dwóch tysięcy złotych.", "Wpłać od tysiąca do trzech tysięcy złotych.")) assert.deepEqual(ids(x, y), ["KWOTA"]);
});

test("granica przed liczebnikiem zbiorowym", () => {
  for (const [a, b] of [
    ["Przyjmiemy najwyżej dwoje dzieci.", "Przyjmiemy najwyżej 2 dzieci."],
    ["Zespół liczy od dwojga do pięciorga osób.", "Zespół liczy od 2 do 5 osób."],
    ["To najwyżej oceniany projekt.", "To najlepiej oceniany projekt."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
  for (const b of ["Przyjmiemy dwoje dzieci.", "Przyjmiemy najmniej dwoje dzieci."])
    for (const [x, y] of both("Przyjmiemy najwyżej dwoje dzieci.", b)) assert.deepEqual(ids(x, y), ["GRANICA"], x + " → " + y);
});

test("wzorzec słów liczby przyjmuje całe słowa, a nie ich początki", () => {
  const whole = new RegExp("^(?:" + numberWords + ")$", "u");
  for (const word of ["sto", "stu", "dwa", "dwudziestu", "dwoje", "pięciorga", "tysiąc", "tysiąca", "tysięcy", "milionów", "miliardach", "pół", "półtora", "półtorej"]) assert.ok(whole.test(word), word);
  for (const word of ["st", "dw", "dwudziest", "tysi", "milio", "półt", "stoo", "tys", "mln", "", "złotych"]) assert.ok(!whole.test(word), word);
});

// Miara słownie i pełna nazwa jednostki: ta sama wartość to cisza, inna liczba albo jednostka to jeden alarm MIARA.
for (const [a, b] of [
  ["Paczka waży pięć kilogramów.", "Paczka waży 5 kg."],
  ["Paczka waży 5 kilogramów.", "Paczka waży 5 kg."],
  ["Dolej dwa litry wody.", "Dolej 2 l wody."],
  ["Dolej 2 litry wody.", "Dolej 2 l wody."],
  ["Trasa ma dwanaście kilometrów.", "Trasa ma 12 km."],
  ["Odstęp wynosi trzy centymetry.", "Odstęp wynosi 3 cm."],
  ["Termin wynosi sto dwadzieścia dni.", "Termin wynosi 120 dni."],
  ["Ma sto dwa lata.", "Ma 102 lata."],
  ["Zamów dwieście sztuk.", "Zamów 200 szt."],
  ["Zamów 200 sztuk.", "Zamów 200 szt."],
  ["Dawka to pięć miligramów.", "Dawka to 5 mg."],
  ["Bak mieści pół litra.", "Bak mieści 0,5 l."],
  ["Bak mieści półtora litra.", "Bak mieści 1,5 l."],
  ["Limit to dwa tysiące kilometrów rocznie.", "Limit to 2000 km rocznie."],
  ["Limit to dwa tysiące kilometrów rocznie.", "Limit to 2 tys. km rocznie."],
  ["Limit to 2 tys. km rocznie.", "Limit to 2000 km rocznie."],
  ["Zużycie to sto kilowatogodzin.", "Zużycie to 100 kWh."],
  ["Dysk ma pięćset gigabajtów.", "Dysk ma 500 GB."],
  ["Kup pięć ton węgla.", "Kup 5 ton węgla."],
  ["Po dwóch godzinach wróć.", "Po 2 godzinach wróć."],
  ["Paczka waży pięć kilogramów, a koperta dwa gramy.", "Paczka waży 5 kg, a koperta 2 g."],
  ["Kabel ma **pięć** metrów.", "Kabel ma 5 m."],
  ["Trasa ma sto\nkilometrów.", "Trasa ma 100 km."],
  ["| Waga | pięć kilogramów |\n|---|---|\n| Cena | 5 zł |", "| Waga | 5 kg |\n|---|---|\n| Cena | 5 zł |"],
  ["Zmień ton wypowiedzi w dwa dni.", "Zmień ton wypowiedzi w 2 dni."],
]) test("ta sama miara w innym zapisie: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
});

for (const [a, b] of [
  ["Paczka waży pięć kilogramów.", "Paczka waży pięć gramów."],
  ["Paczka waży pięć kilogramów.", "Paczka waży sześć kilogramów."],
  ["Paczka waży pięć kilogramów.", "Paczka waży 6 kg."],
  ["Paczka waży 5 kilogramów.", "Paczka waży 5 gramów."],
  ["Dolej dwa litry wody.", "Dolej dwa mililitry wody."],
  ["Trasa ma dwanaście kilometrów.", "Trasa ma dwanaście metrów."],
  ["Odstęp wynosi trzy metry.", "Odstęp wynosi 3 cm."],
  ["Termin wynosi sto dwadzieścia dni.", "Termin wynosi sto dwadzieścia godzin."],
  ["Termin wynosi sto dwadzieścia dni.", "Termin wynosi 210 dni."],
  ["Ma sto dwa lata.", "Ma 120 lat."],
  ["Sprzedano dwadzieścia pięć sztuk.", "Sprzedano dwadzieścia sześć sztuk."],
  ["Rocznie sprzedajemy 2 tysiące sztuk.", "Rocznie sprzedajemy trzy tysiące sztuk."],
  ["Dawka to pięć miligramów.", "Dawka to 5 g."],
  ["Bak mieści pół litra.", "Bak mieści półtora litra."],
  ["Limit to dwa tysiące kilometrów rocznie.", "Limit to dwa tysiące metrów rocznie."],
  ["Limit to 2 tys. km rocznie.", "Limit to 3 tys. km rocznie."],
  ["Kup pięć ton węgla.", "Kup pięć kilogramów węgla."],
  ["Po dwóch godzinach wróć.", "Po trzech godzinach wróć."],
  ["Kabel ma **pięć** metrów.", "Kabel ma 6 m."],
  ["Trasa ma sto\nkilometrów.", "Trasa ma 100 m."],
  ["| Waga | pięć kilogramów |\n|---|---|\n| Cena | 5 zł |", "| Waga | pięć gramów |\n|---|---|\n| Cena | 5 zł |"],
]) test("zmieniona miara słownie: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["MIARA"], x + " → " + y);
});

test("miary słowne zamienione miejscami i położenie zgłoszenia", () => {
  for (const [a, b] of [
    ["Paczka waży pięć kilogramów, a koperta dwa gramy.", "Paczka waży dwa gramy, a koperta pięć kilogramów."],
    ["Paczka waży pięć kilogramów, a koperta 2 g.", "Paczka waży 2 g, a koperta pięć kilogramów."],
    ["Weź dwa gramy soli i trzy litry wody.", "Weź trzy gramy soli i dwa litry wody."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["MIARA", "MIARA"], x + " → " + y);
  const [change] = audit("Sprzedano dwadzieścia pięć sztuk.", "Sprzedano dwadzieścia sześć sztuk.").changes;
  assert.deepEqual([change.id, change.before.frag, change.after.frag], ["MIARA", "dwadzieścia pięć sztuk", "dwadzieścia sześć sztuk"]);
});

test("sama litera po liczebniku i skrót „t.j.” nie są jednostką", () => {
  assert.deepEqual(ids("Dz. U. z 2024 r. poz. 5 t.j.", "Dz. U. z 2024 r. poz. 6 t.j."), ["LICZBA"]);
  assert.deepEqual(ids("Wariant dwa a) i b).", "Wariant trzy a) i b)."), ["LICZBA"]);
});

// Jednostki złożone i dalsze: powierzchnia, objętość, prędkość, temperatura, moc, napięcie, dane.
for (const [a, b] of [
  ["Lokal ma pięćdziesiąt metrów kwadratowych.", "Lokal ma 50 m²."],
  ["Lokal ma 50 m2.", "Lokal ma 50 m²."],
  ["Lokal ma 50 mkw.", "Lokal ma 50 m kw."],
  ["Lokal ma 50 metrów kwadratowych.", "Lokal ma 50 m²."],
  ["Zużyto dwanaście metrów sześciennych wody.", "Zużyto 12 m³ wody."],
  ["Zużyto 12 m3 wody.", "Zużyto 12 m³ wody."],
  ["Przewód ma przekrój 2,5 mm2.", "Przewód ma przekrój 2,5 mm²."],
  ["Gmina ma sto kilometrów kwadratowych.", "Gmina ma 100 km²."],
  ["Działka ma dwa hektary.", "Działka ma 2 ha."],
  ["Działka ma osiem arów.", "Działka ma 8 arów."],
  ["Silnik ma moc dwóch kilowatów.", "Silnik ma moc 2 kW."],
  ["Elektrownia ma moc stu megawatów.", "Elektrownia ma moc 100 MW."],
  ["Zużycie wyniosło trzy megawatogodziny.", "Zużycie wyniosło 3 MWh."],
  ["Linia ma napięcie stu dziesięciu kilowoltów.", "Linia ma napięcie 110 kV."],
  ["Jedź najwyżej pięćdziesiąt kilometrów na godzinę.", "Jedź najwyżej 50 km/h."],
  ["Wiatr wieje dwadzieścia metrów na sekundę.", "Wiatr wieje 20 m/s."],
  ["Przechowuj w temperaturze ośmiu stopni Celsjusza.", "Przechowuj w temperaturze 8°C."],
  ["Przechowuj w temperaturze 8 °C.", "Przechowuj w temperaturze 8°C."],
  ["Kąt wynosi trzydzieści stopni.", "Kąt wynosi 30 stopni."],
  ["Łącze ma sto megabitów na sekundę.", "Łącze ma 100 Mb/s."],
  ["Łącze ma 100 Mbps.", "Łącze ma 100 Mb/s."],
  ["Dysk ma dwa terabajty.", "Dysk ma 2 TB."],
  ["Plik ma dwieście kilobajtów.", "Plik ma 200 kB."],
  ["Procesor ma taktowanie trzech gigaherców.", "Procesor ma taktowanie 3 GHz."],
  ["Sieć ma pięćdziesiąt herców.", "Sieć ma 50 Hz."],
  ["Ciśnienie wynosi tysiąc hektopaskali.", "Ciśnienie wynosi 1000 hPa."],
  ["Ciśnienie wynosi dwa bary.", "Ciśnienie wynosi 2 bary."],
  ["Porcja ma dwieście kilokalorii.", "Porcja ma 200 kcal."],
  ["Raport za 2 kw. 2026 r. jest gotowy.", "Raport za 2 kw. 2026 r. już jest gotowy."],
  ["| Powierzchnia | pięćdziesiąt metrów kwadratowych |\n|---|---|\n| Cena | 5 zł |", "| Powierzchnia | 50 m² |\n|---|---|\n| Cena | 5 zł |"],
]) test("ta sama jednostka w innym zapisie: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
});

for (const [a, b] of [
  ["Lokal ma 50 m².", "Lokal ma 50 m³."],
  ["Lokal ma 50 m².", "Lokal ma 50 m."],
  ["Lokal ma 50 m².", "Lokal ma 50 cm²."],
  ["Lokal ma 50 m².", "Lokal ma 60 m²."],
  ["Lokal ma pięćdziesiąt metrów kwadratowych.", "Lokal ma pięćdziesiąt metrów sześciennych."],
  ["Lokal ma pięćdziesiąt metrów kwadratowych.", "Lokal ma pięćdziesiąt metrów."],
  ["Gmina ma 100 km².", "Gmina ma 100 km."],
  ["Działka ma dwa hektary.", "Działka ma dwa ary."],
  ["Działka ma 2 ha.", "Działka ma 2 ary."],
  ["Silnik ma moc 2 kW.", "Silnik ma moc 2 MW."],
  ["Silnik ma moc dwóch kilowatów.", "Silnik ma moc dwóch watów."],
  ["Zużycie wyniosło 3 MWh.", "Zużycie wyniosło 3 kWh."],
  ["Silnik ma moc 2 kW.", "Silnik ma moc 2 kWh."],
  ["Linia ma napięcie 110 kV.", "Linia ma napięcie 110 kW."],
  ["Napięcie wynosi dwieście trzydzieści woltów.", "Napięcie wynosi dwieście trzydzieści kilowoltów."],
  ["Bezpiecznik ma szesnaście amperów.", "Bezpiecznik ma szesnaście miliamperów."],
  ["Jedź najwyżej 50 km/h.", "Jedź najwyżej 50 m/s."],
  ["Jedź najwyżej 50 km/h.", "Jedź najwyżej 50 km."],
  ["Jedź najwyżej pięćdziesiąt kilometrów na godzinę.", "Jedź najwyżej pięćdziesiąt kilometrów na sekundę."],
  ["Przechowuj w temperaturze 8°C.", "Przechowuj w temperaturze 8°F."],
  ["Przechowuj w temperaturze ośmiu stopni Celsjusza.", "Przechowuj w temperaturze ośmiu stopni Fahrenheita."],
  ["Łącze ma 100 Mb/s.", "Łącze ma 100 MB/s."],
  ["Łącze ma 100 Mb/s.", "Łącze ma 100 Gb/s."],
  ["Łącze ma sto megabitów na sekundę.", "Łącze ma sto megabajtów na sekundę."],
  ["Dysk ma 2 TB.", "Dysk ma 2 GB."],
  ["Plik ma 200 kB.", "Plik ma 200 MB."],
  ["Procesor ma taktowanie 3 GHz.", "Procesor ma taktowanie 3 MHz."],
  ["Ciśnienie wynosi dwa bary.", "Ciśnienie wynosi dwa milibary."],
  ["Porcja ma dwieście kilokalorii.", "Porcja ma dwieście kalorii."],
  ["Porcja ma 200 kcal.", "Porcja ma 200 kJ."],
  ["| Powierzchnia | 50 m² |\n|---|---|\n| Cena | 5 zł |", "| Powierzchnia | 50 m³ |\n|---|---|\n| Cena | 5 zł |"],
]) test("zmieniona jednostka: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["MIARA"], x + " → " + y);
});

test("słowo po liczbie, które tylko wygląda jak skrót jednostki", () => {
  assert.deepEqual(ids("Każdy z 5 ma prawo głosu.", "Każdy z 5 członków ma prawo głosu."), []);
  assert.deepEqual(ids("Rozdział 5 W sprawach spornych decyduje sąd.", "Rozdział 5. W sprawach spornych decyduje sąd."), []);
  assert.deepEqual(ids("W 2 kw. 2026 r. sprzedaż wzrosła.", "Sprzedaż wzrosła w 2 kw. 2026 r."), []);
  assert.deepEqual(ids("Wersja 5 A jest gotowa.", "Wersja 5 A już jest gotowa."), []);
});

test("skrót „mA” jest jednostką tylko w tym zapisie wielkości liter", () => {
  for (const [a, b] of both("Prąd 20 mA wystarczy.", "Prąd dwudziestu miliamperów wystarczy.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Prąd 20mA wystarczy.", "Prąd 20 mA wystarczy.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Prąd 20 mA wystarczy.", "Prąd 30 mA wystarczy.")) assert.deepEqual(ids(a, b), ["MIARA"]);
  assert.deepEqual(ids("Bezpiecznik 16 A wymień.", "Bezpiecznik 16 mA wymień."), ["LICZBA", "MIARA"]);
  assert.deepEqual(ids("| Prąd | 20 mA |\n|---|---|\n| a | b |", "| Prąd | 30 mA |\n|---|---|\n| a | b |"), ["MIARA"]);
  assert.deepEqual(ids("Zespół 5 ma termin do piątku.", "Zespół 5 ma termin do końca piątku."), []);
});

// Przymiotnik przy liczbie, liczebnik nieokreślony i miary kuchenne.
for (const [a, b] of [
  ["Wlej 5 pełnych litrów wody.", "Wlej pięć pełnych litrów wody."],
  ["Wlej 5 pełnych litrów wody.", "Wlej pełnych 5 litrów wody."],
  ["Wlej 5 pełnych litrów wody.", "Wlej pełne 5 l wody."],
  ["Wlej pełnych pięć litrów wody.", "Wlej pięć pełnych litrów wody."],
  ["Zostało 30 kolejnych dni.", "Zostało trzydzieści kolejnych dni."],
  ["Umowa trwa przez kolejne 30 dni.", "Umowa trwa przez 30 kolejnych dni."],
  ["Umowa trwa przez kolejne 30 dni.", "Umowa trwa przez kolejne trzydzieści dni."],
  ["Pracownik otrzyma 2 dodatkowe dni wolne.", "Pracownik otrzyma dwa dodatkowe dni wolne."],
  ["Pracownik otrzyma 2 dodatkowe dni wolne.", "Pracownik otrzyma dodatkowe 2 dni wolne."],
  ["Czekaliśmy przez całe 3 dni.", "Czekaliśmy przez 3 całe dni."],
  ["Czekaliśmy całe trzy dni.", "Czekaliśmy trzy całe dni."],
  ["Zużycie spadło w ciągu ostatnich 30 dni.", "Zużycie spadło w ciągu 30 ostatnich dni."],
  ["Masz 14 najbliższych dni.", "Masz czternaście najbliższych dni."],
  ["Opłata nie obejmuje pierwszych 5 dni.", "Opłata nie obejmuje 5 pierwszych dni."],
  ["Czekaliśmy bite 2 godziny.", "Czekaliśmy bite dwie godziny."],
  ["Lek działa przez okrągłe 8 godzin.", "Lek działa przez okrągłe 8 h."],
  ["Dodaj 2 kopiaste łyżki kakao.", "Dodaj dwie kopiaste łyżki kakao."],
  ["Odmierz trzy łyżki cukru.", "Odmierz 3 łyżki cukru."],
  ["Wypij 2 szklanki wody.", "Wypij dwie szklanki wody."],
  ["Stosuj 10 kropli na noc.", "Stosuj dziesięć kropli na noc."],
  ["Przyjmuj dwie tabletki dziennie.", "Przyjmuj 2 tabletki dziennie."],
  ["Dodaj kilka kilogramów piasku.", "Dodaj kilka kg piasku."],
  ["Dodaj kilka kilogramów piasku.", "Dosyp parę kilogramów piasku."],
  ["Przesyłka waży kilkaset gramów.", "Przesyłka waży kilkaset g."],
  ["Naprawa potrwa parę godzin.", "Naprawa potrwa kilka godzin."],
  ["Odpowiemy w ciągu kilku dni.", "Odpowiemy w kilka dni."],
  ["Koszt wyniesie kilkaset złotych.", "Koszt wyniesie kilkaset zł."],
  ["Koszt wyniesie kilka tysięcy złotych.", "Koszt wyniesie kilka tys. zł."],
  ["Prowizja wynosi kilka procent.", "Prowizja wynosi kilka proc."],
  ["Zapłać pięć tys. zł.", "Zapłać 5 tys. zł."],
  ["Zapłać pięć tys. zł.", "Zapłać pięć tysięcy złotych."],
  ["Naprawa potrwa tydzień.", "Naprawa zajmie tydzień."],
  ["Wdrożenie zajęło tydzień.", "Wdrożenie trwało tydzień."],
  ["Naprawa zajmie 3 dni.", "Naprawa potrwa 3 dni."],
  ["| Składnik | Ilość |\n|---|---|\n| Mąka | 3 czubate łyżki |\n| Sól | kilka gramów |", "| Składnik | Ilość |\n|---|---|\n| Mąka | trzy czubate łyżki |\n| Sól | kilka g |"],
  ["- 3 pełne szklanki mleka\n- kilka kropli olejku\n- 2 łyżki cukru", "- trzy pełne szklanki mleka\n- parę kropli olejku\n- dwie łyżki cukru"],
]) test("ta sama miara z przymiotnikiem albo liczebnikiem nieokreślonym: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
});

for (const [a, b] of [
  ["Wlej pięć pełnych litrów wody.", "Wlej pięć pełnych mililitrów wody."],
  ["Wlej 5 pełnych litrów wody.", "Wlej 5 pełnych mililitrów wody."],
  ["Wlej 5 pełnych litrów wody.", "Wlej 5 litrów wody."],
  ["Dostawa obejmuje 12 dodatkowych kilogramów stali.", "Dostawa obejmuje 12 dodatkowych ton stali."],
  ["Trasa ma dwadzieścia długich kilometrów.", "Trasa ma dwadzieścia długich metrów."],
  ["Zostało 30 kolejnych dni.", "Zostało 30 kolejnych tygodni."],
  ["Zostało 30 kolejnych dni.", "Zostało 40 kolejnych dni."],
  ["Przysługuje 10 dodatkowych dni urlopu.", "Przysługuje 10 dodatkowych godzin urlopu."],
  ["Przysługuje 10 dodatkowych dni urlopu.", "Przysługuje 10 dni urlopu."],
  ["Gwarancja obejmuje kolejne 12 miesięcy.", "Gwarancja obejmuje kolejne 12 lat."],
  ["Gwarancja obejmuje kolejne dwanaście miesięcy.", "Gwarancja obejmuje kolejne dwanaście tygodni."],
  ["Zostało 6 pełnych miesięcy.", "Zostało 6 pełnych lat."],
  ["Zapas wystarczy na dobre 5 lat.", "Zapas wystarczy na dobre 5 miesięcy."],
  ["Zajęło to parę ładnych godzin.", "Zajęło to parę ładnych lat."],
  ["Odmierz 3 łyżki cukru.", "Odmierz 3 łyżeczki cukru."],
  ["Odmierz 3 czubate łyżki mąki.", "Odmierz 3 czubate łyżeczki mąki."],
  ["Dodaj dwie płaskie łyżeczki soli.", "Dodaj dwie płaskie łyżki soli."],
  ["Wypij 2 szklanki wody.", "Wypij 2 łyżki wody."],
  ["Stosuj 10 kropli na noc.", "Stosuj 10 tabletek na noc."],
  ["Przyjmuj 2 tabletki dziennie.", "Przyjmuj 2 kapsułki dziennie."],
  ["Dodaj kilka kilogramów piasku.", "Dodaj kilka gramów piasku."],
  ["Dodaj kilkanaście kilogramów piasku.", "Dodaj kilkanaście ton piasku."],
  ["Do celu zostało kilkadziesiąt metrów.", "Do celu zostało kilkadziesiąt kilometrów."],
  ["Naprawa potrwa kilka dni.", "Naprawa potrwa kilka tygodni."],
  ["Naprawa potrwa kilka dni.", "Naprawa potrwa kilkanaście dni."],
  ["Naprawa potrwa parę godzin.", "Naprawa potrwa parę dni."],
  ["Odpowiemy w ciągu kilku dni.", "Odpowiemy w ciągu kilku tygodni."],
  ["Minęło kilka dni.", "Minęło 5 dni."],
  ["Dodaj kilka kropli oleju.", "Dodaj kilka łyżek oleju."],
  ["Budowa zajmie rok.", "Budowa zajmie miesiąc."],
  ["Wdrożenie zajęło tydzień.", "Wdrożenie zajęło miesiąc."],
  ["Raport obejmuje 30 ostatnich dni.", "Raport obejmuje 30 ostatnich tygodni."],
  ["Opłata nie obejmuje 5 pierwszych dni.", "Opłata nie obejmuje 5 pierwszych godzin."],
  ["Masz 14 najbliższych dni.", "Masz 14 najbliższych tygodni."],
  ["Szkolenie trwało godzinę.", "Szkolenie trwało minutę."],
  ["- 3 pełne szklanki mleka\n- kilka kropli olejku\n- 2 łyżki cukru", "- 3 pełne szklanki mleka\n- kilka łyżek olejku\n- 2 łyżki cukru"],
]) test("zmieniona miara z przymiotnikiem albo liczebnikiem nieokreślonym: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["MIARA"], x + " → " + y);
});

test("zmieniona miara z przymiotnikiem w komórce tabeli", () => {
  const table = cell => "| Składnik | Ilość |\n|---|---|\n| Mąka | " + cell + " |\n| Cukier | 2 łyżki |";
  for (const [a, b] of both(table("3 czubate łyżki"), table("3 czubate łyżeczki"))) assert.deepEqual(ids(a, b), ["KOMORKA-TABELI"]);
  for (const [a, b] of both(table("kilka kg"), table("kilka g"))) assert.deepEqual(ids(a, b), ["KOMORKA-TABELI"]);
  for (const [a, b] of both(table("3 czubate łyżki"), table("trzy czubate łyżki"))) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both(table("kilka kilogramów"), table("kilka kg"))) assert.deepEqual(ids(a, b), []);
});

test("kwota i procent po liczebniku nieokreślonym", () => {
  for (const [a, b] of both("Koszt wyniesie kilka tysięcy złotych.", "Koszt wyniesie kilka tysięcy euro.")) assert.deepEqual(ids(a, b), ["KWOTA"]);
  for (const [a, b] of both("Koszt wyniesie kilka tysięcy złotych.", "Koszt wyniesie kilka milionów złotych.")) assert.deepEqual(ids(a, b), ["KWOTA"]);
  for (const [a, b] of both("Zapłać kilka tys. zł.", "Zapłać kilka mln zł.")) assert.deepEqual(ids(a, b), ["KWOTA"]);
  for (const [a, b] of both("Zapłać pięć tys. zł.", "Zapłać pięć mln zł.")) assert.deepEqual(ids(a, b), ["KWOTA"]);
  for (const [a, b] of both("Prowizja wynosi kilka procent.", "Prowizja wynosi kilka promili.")) assert.deepEqual(ids(a, b), ["PROCENT"]);
  for (const [a, b] of both("Wzrost wyniósł kilka procent.", "Wzrost wyniósł kilkanaście procent.")) assert.deepEqual(ids(a, b), ["PROCENT"]);
});

test("przymiotnik i „kilka” przy słowie, które nie jest jednostką", () => {
  assert.deepEqual(ids("W 2024 wszystkie dni były ciepłe.", "W 2024 r. wszystkie dni były ciepłe."), []);
  assert.deepEqual(ids("W latach 2023 i 2024 kolejne miesiące przyniosły wzrost.", "W latach 2023 i 2024 następne miesiące przyniosły wzrost."), []);
  assert.deepEqual(ids("W 2024 kolejne oddziały otwarto w Gdańsku.", "W 2024 r. kolejne oddziały otwarto w Gdańsku."), []);
  assert.deepEqual(ids("Mam kilka uwag do tekstu.", "Mam parę uwag do tekstu."), []);
  assert.deepEqual(ids("Kilka dobrych rad na początek.", "Na początek kilka dobrych rad."), []);
  assert.deepEqual(ids("Po 3 dobre rady zapraszam.", "Po trzy dobre rady zapraszam."), []);
  assert.deepEqual(ids("Zajął pierwsze miejsce w konkursie.", "W konkursie zajął pierwsze miejsce."), []);
  assert.deepEqual(ids("Trwał przy swoim zdaniu.", "Trwał przy swoim zdaniu do końca."), []);
});

test("liczba w nagłówku przed przymiotnikiem pisanym wielką literą jest numerem", () => {
  assert.deepEqual(ids("Etap 2 Kolejne lata przyniosły wzrost.", "Etap 2. Kolejne lata przyniosły wzrost."), []);
  assert.deepEqual(ids("Zadanie 3 Dodatkowe godziny rozlicz osobno.", "Zadanie 3. Dodatkowe godziny rozlicz osobno."), []);
  for (const [a, b] of both("Kolejne 2 lata przyniosły wzrost.", "Kolejne dwa lata przyniosły wzrost.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Kolejne 2 lata przyniosły wzrost.", "Kolejne 2 miesiące przyniosły wzrost.")) assert.deepEqual(ids(a, b), ["MIARA"]);
});

test("luźna miara po „kilka” nie daje wskazówki o szyku, a okres przed spójnikiem jest miarą", () => {
  for (const [a, b] of both("Jeśli zamówisz dziś, dostawa zajmie kilka dni.", "Dostawa zajmie kilka dni, jeśli zamówisz dziś.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("W marcu naprawa potrwa kilka dni.", "Naprawa potrwa kilka dni w marcu.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("W marcu naprawa potrwa 3 pełne dni.", "Naprawa potrwa 3 pełne dni w marcu.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Remont trwał rok i kosztował 20 tys. zł.", "Remont trwał miesiąc i kosztował 20 tys. zł.")) assert.deepEqual(ids(a, b), ["MIARA"]);
  for (const [a, b] of both("Remont trwał rok i kosztował 20 tys. zł.", "Remont trwał rok, a kosztował 20 tys. zł.")) assert.deepEqual(ids(a, b), []);
});

test("liczebnik porządkowy: zmiana numeru i zapis cyfrowy tej samej wartości", () => {
  for (const [a, b] of both("Raport złóż w drugim kwartale.", "Raport złóż w trzecim kwartale.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("Pierwsza rata jest płatna w maju.", "Druga rata jest płatna w maju.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("Biuro mieści się na dwunastym piętrze.", "Biuro mieści się na trzynastym piętrze.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("To czterdziesta druga edycja biegu.", "To czterdziesta trzecia edycja biegu.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("To już sto piąta rocznica powstania szkoły.", "To już sto szósta rocznica powstania szkoły.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("Kupił dwa etapy prac.", "Kupił drugi etap prac.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("Dotyczy to klasy drugiej.", "Dotyczy to klasy 3.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("Raport złóż w drugim kwartale.", "Raport złóż w 2. kwartale.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Opłata dotyczy trzeciego etapu prac.", "Opłata dotyczy 3. etapu prac.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("To czterdziesta druga edycja biegu.", "To 42. edycja biegu.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("To już sto piąta rocznica powstania szkoły.", "To już 105. rocznica powstania szkoły.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Spółka powstała w tysiąc dziewięćset dziewięćdziesiątym dziewiątym roku.", "Spółka powstała w 1999 roku.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Zapłać do piątego dnia miesiąca.", "Zapłać do 5. dnia miesiąca.")) assert.deepEqual(ids(a, b), []);
});

test("„pierwszy” i „drugi” w zwykłych zwrotach, „po trzecie” i „osoby trzecie” nie dają sygnału", () => {
  for (const [a, b] of both("Po pierwsze, umowa jest ważna. Po drugie, termin minął.", "Umowa jest ważna, a termin minął.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Po trzecie, cena jest stała.", "Cena jest też stała.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Z jednej strony to drogie, z drugiej strony wygodne.", "To drogie, ale wygodne.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Dane nie trafią do osób trzecich.", "Dane nie trafią do innych osób.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Dane wysyłamy do państw trzecich.", "Dane wysyłamy poza Unię.")) assert.deepEqual(ids(a, b), ["NAZWA"]);
  for (const [a, b] of both("Zrobił to po raz drugi.", "Zrobił to ponownie.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Pomagali jedna drugiej.", "Pomagali sobie nawzajem.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Pierwszych sto osób dostanie rabat.", "Sto pierwszych osób dostanie rabat.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Pierwszych sto osób dostanie rabat.", "Pierwszych 100 osób dostanie rabat.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Dostał jedną trzecią udziałów.", "Dostał 1/3 udziałów.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Dostał dwie trzecie udziałów.", "Dostał dwie piąte udziałów.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
});

test("liczba rzymska ma wartość numeru", () => {
  for (const [a, b] of both("Sprzedaż rusza w II kwartale.", "Sprzedaż rusza w III kwartale.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("Część I opisuje zasady.", "Część II opisuje zasady.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("Dotyczy to XX wieku.", "Dotyczy to XIX wieku.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("Sprzedaż rusza w III kwartale.", "Sprzedaż rusza w czwartym kwartale.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("Raport złóż w drugim kwartale.", "Raport złóż w II kwartale.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Raport złóż w 2. kwartale.", "Raport złóż w II kwartale.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Sprzedaż wzrosła w I kwartale.", "Sprzedaż wzrosła w 1. kwartale.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Dotyczy to dwudziestego wieku.", "Dotyczy to XX wieku.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Wybierz wariant XL albo XXL.", "Wybierz rozmiar XL lub XXL.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Wersja XXX nie istnieje.", "Nie ma wersji XXX.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Umowa i regulamin obowiązują.", "Regulamin i umowa obowiązują.")) assert.deepEqual(ids(a, b), []);
});

test("data słownie ma ten sam klucz co data cyframi", () => {
  for (const [a, b] of both("Termin mija piątego maja.", "Termin mija szóstego maja.")) assert.deepEqual(ids(a, b), ["DATA"]);
  for (const [a, b] of both("Termin mija piątego maja.", "Termin mija piątego czerwca.")) assert.deepEqual(ids(a, b), ["DATA"]);
  for (const [a, b] of both("Termin mija piątego maja.", "Termin mija 6 maja.")) assert.deepEqual(ids(a, b), ["DATA"]);
  for (const [a, b] of both("Umowa wygasa trzydziestego pierwszego grudnia.", "Umowa wygasa trzydziestego grudnia.")) assert.deepEqual(ids(a, b), ["DATA"]);
  for (const [a, b] of both("Wniosek złóż do piętnastego marca 2027.", "Wniosek złóż do piętnastego marca 2028.")) assert.deepEqual(ids(a, b), ["DATA"]);
  for (const [a, b] of both("Termin mija piątego maja.", "Termin mija 5 maja.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Umowa wygasa trzydziestego pierwszego grudnia.", "Umowa wygasa 31 grudnia.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Wniosek złóż do piętnastego marca 2027.", "Wniosek złóż do 15 marca 2027.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Wniosek złóż do piętnastego marca 2027.", "Wniosek złóż do 15.03.2027.")) assert.deepEqual(ids(a, b), []);
});

test("godzina słownie ma ten sam klucz co godzina cyframi", () => {
  for (const [a, b] of both("Zajęcia zaczynają się o godzinie dziewiątej.", "Zajęcia zaczynają się o godzinie dziesiątej.")) assert.deepEqual(ids(a, b), ["GODZINA"]);
  for (const [a, b] of both("Pociąg odjeżdża o siódmej trzydzieści.", "Pociąg odjeżdża o siódmej czterdzieści.")) assert.deepEqual(ids(a, b), ["GODZINA"]);
  for (const [a, b] of both("Spotkajmy się o czwartej po południu.", "Spotkajmy się o piątej po południu.")) assert.deepEqual(ids(a, b), ["GODZINA"]);
  for (const [a, b] of both("Zebranie zaczyna się o ósmej.", "Zebranie zaczyna się o 9:00.")) assert.deepEqual(ids(a, b), ["GODZINA"]);
  for (const [a, b] of both("Zajęcia zaczynają się o godzinie dziewiątej.", "Zajęcia zaczynają się o 9:00.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Pociąg odjeżdża o siódmej trzydzieści.", "Pociąg odjeżdża o 7:30.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Spotkajmy się o czwartej po południu.", "Spotkajmy się o 16:00.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("O ósmej zaczynamy zebranie.", "O 8:00 zaczynamy zebranie.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Sklep jest czynny od ósmej do szesnastej.", "Sklep jest czynny od 8:00 do 16:00.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Otwieramy o dziesiątej rano.", "Otwieramy o 10 rano.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Spotkajmy się o drugiej stronie rzeki.", "Spotkajmy się za rzeką.")) assert.deepEqual(ids(a, b), []);
});

test("numer porządkowy wyróżnia zdanie, a cyfra zastępuje go tylko przy tym samym słowie", () => {
  const turns = ["W pierwszej turze wybrano siedmiu radnych.\n\nW drugiej turze wybrano ośmiu radnych.",
    "W pierwszej turze wybrano ośmiu radnych.\n\nW drugiej turze wybrano siedmiu radnych."];
  for (const [a, b] of both(...turns)) assert.deepEqual(ids(a, b), ["LICZBA", "LICZBA"]);
  const days = ["Piątego maja przyjechało siedmiu gości.\n\nSzóstego maja przyjechało ośmiu gości.",
    "Piątego maja przyjechało ośmiu gości.\n\nSzóstego maja przyjechało siedmiu gości."];
  for (const [a, b] of both(...days)) assert.deepEqual(ids(a, b), ["LICZBA", "LICZBA"]);
  for (const [a, b] of both("Biuro mieści się na piątym piętrze, a magazyn na drugim.", "Biuro mieści się na drugim piętrze, a magazyn na piątym.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("Biuro mieści się na piątym piętrze, a magazyn na drugim.", "Biuro mieści się na szóstym piętrze, a magazyn na drugim.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("Biuro mieści się na piątym piętrze, a magazyn na drugim.", "Magazyn mieści się na drugim piętrze, a biuro na piątym.")) assert.deepEqual(ids(a, b), []);
  // Zdanie z „drugim” zniknęło, a w tym samym miejscu pojawiła się cyfra 2 przy innym słowie.
  assert.deepEqual(ids("Wyniki podano w drugim kwartale.\n\nOferty złożyło 21 wykonawców.", "Zgłosiły się 2 osoby.\n\nOferty złożyło 21 wykonawców."), ["LICZBA"]);
  // Liczebnik główny bierze cyfrę przed porządkowym.
  assert.deepEqual(ids("Ceny spadły w drugim kwartale.\n\nWynik był dodatni u dwóch osób.", "Wynik był dodatni u 2 osób."), []);
  for (const [a, b] of both("Wyniki podano w drugim kwartale.", "Wyniki podano w 2. kwartale.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Trzeci etap trwa miesiąc.", "Etap 3 trwa miesiąc.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Wyniki podano w siódmym etapie.\n\nDrugi akapit.", "Dopisany wstęp.\n\nDopisany akapit.\n\nWyniki podano w 7. etapie.\n\nDrugi akapit.")) assert.deepEqual(ids(a, b), []);
});

test("„od” i „do” przed liczbą słownie są granicą jak przed cyfrą", () => {
  for (const [a, b] of both("Reklamację rozpatrujemy do pięciu dni.", "Reklamację rozpatrujemy w pięć dni.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Kara wynosi do dwóch tysięcy złotych.", "Kara wynosi dwa tysiące złotych.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Rabat wynosi do dziesięciu procent.", "Rabat wynosi 10%.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("W grupie może być do dwunastu osób.", "W grupie może być dwanaście osób.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Sala mieści do stu osób.", "Sala mieści od stu osób.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Przesyłka może ważyć do półtora kilograma.", "Przesyłka może ważyć półtora kilograma.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Odpowiedź przychodzi do kilku dni.", "Odpowiedź przychodzi od kilku dni.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Reklamację rozpatrujemy do pięciu dni.", "Reklamację rozpatrujemy do 5 dni.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Kara wynosi do dwóch tysięcy złotych.", "Kara wynosi do 2 tys. zł.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Rabat wynosi do dziesięciu procent.", "Rabat wynosi do 10%.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("W grupie może być do dwunastu osób.", "W grupie może być do 12 osób.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Wstęp mają dzieci od sześciu lat.", "Wstęp mają dzieci od 6 lat.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Kurs trwa od trzech do pięciu dni.", "Kurs trwa od 3 do 5 dni.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Cena wzrosła z pięciu do ośmiu złotych.", "Cena wzrosła z 5 do 8 zł.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Liczba uczestników: do dwudziestu.", "Liczba uczestników: do 20.")) assert.deepEqual(ids(a, b), []);
});

test("przyimek przy czasowniku przed samą liczbą nie jest granicą, a przed jednostką jest", () => {
  for (const [a, b] of both("Zwróciliśmy się do dwóch ekspertów.", "Poprosiliśmy o opinię dwóch ekspertów.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Zwróciliśmy się do 2 ekspertów.", "Poprosiliśmy o opinię 2 ekspertów.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Zwróciliśmy się do dwóch ekspertów.", "Zwróciliśmy się do 2 ekspertów.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Wynik zależy od trzech czynników.", "Na wynik wpływają trzy czynniki.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Dostęp do pięciu modułów jest bezpłatny.", "Pięć modułów jest dostępnych bezpłatnie.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Zwróciliśmy się do jednego z ekspertów.", "Zwróciliśmy się do eksperta.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Doszło do jednego wypadku.", "Doszło do 1 wypadku.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Towar należy do czternastu dni odesłać.", "Towar należy odesłać po czternastu dniach.")) assert.ok(ids(a, b).includes("GRANICA"));
  for (const [a, b] of both("Opóźnienie dochodzi do trzech tygodni.", "Opóźnienie wynosi trzy tygodnie.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
});

test("„do” na końcu wiersza przed liczbą słownie jest tą samą granicą", () => {
  for (const [a, b] of both("Sala mieści do\nstu osób i ma dwa wyjścia.", "Sala mieści do stu osób i ma dwa wyjścia.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Sala mieści do\nstu osób i ma dwa wyjścia.", "Sala mieści do 100 osób i ma dwa wyjścia.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Termin płatności wynosi do\ntrzydziestu dni.", "Termin płatności wynosi do trzydziestu dni.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Termin płatności wynosi do\ntrzydziestu dni.", "Termin płatności wynosi\ntrzydzieści dni.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
});

test("wyraz rządzący przyimkiem działa także przez przysłówek i przez koniec wiersza", () => {
  for (const [a, b] of both("Zwróciliśmy się wczoraj do dwóch ekspertów.", "Wczoraj zwróciliśmy się do dwóch ekspertów.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("W tej sprawie zwróciliśmy się\ndo dwóch ekspertów z Gdyni.", "W tej sprawie zwróciliśmy się do dwóch\nekspertów z Gdyni.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("W tej sprawie zwróciliśmy się\ndo 2 ekspertów z Gdyni.", "W tej sprawie zwróciliśmy się do dwóch ekspertów z Gdyni.")) assert.deepEqual(ids(a, b), []);
  // „Zgłosić”, „wysłać” i „wejść” bywają przy limicie, więc granica zostaje.
  for (const [a, b] of both("Można zgłosić do trzech osób.", "Można zgłosić trzy osoby.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Należy wskazać do trzech opcji.", "Należy wskazać trzy opcje.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Do sali może wejść do pięciu osób.", "Do sali może wejść pięć osób.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Możesz wysłać do 3 plików.", "Możesz wysłać 3 pliki.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  // Zamiana przyimka przy czasowniku nadal daje jeden alarm.
  for (const [a, b] of both("Zwróciliśmy się do dwóch ekspertów.", "Zwróciliśmy się od dwóch ekspertów.")) assert.equal(ids(a, b).length, 1);
});

test("drugi przyimek przy czasowniku, który ma już swój, jest granicą", () => {
  for (const [a, b] of both("Do egzaminu przystąpiło do trzydziestu osób.", "Do egzaminu przystąpiło trzydzieści osób.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Do egzaminu przystąpiło do 30 osób.", "Do egzaminu przystąpiło 30 osób.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Do egzaminu przystąpiło do trzydziestu osób.", "Do egzaminu przystąpiło do 30 osób.")) assert.deepEqual(ids(a, b), []);
  for (const [a, b] of both("Do egzaminu przystąpiło trzydzieści osób.", "Do egzaminu przystąpiło 30 osób.")) assert.deepEqual(ids(a, b), []);
});

test("„do” przed „jeden” z jednostką jest granicą, a zapis cyfrą znaczy to samo", () => {
  for (const [a, b] of both("Czekamy do jednego miesiąca.", "Czekamy jeden miesiąc.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Paczka waży do jednego kilograma.", "Paczka waży jeden kilogram.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Opłata wynosi do jednego złotego.", "Opłata wynosi jeden złoty.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Prowizja wynosi do jednego procenta.", "Prowizja wynosi 1%.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Dopuszczamy do jednej tony ładunku.", "Dopuszczamy jedną tonę ładunku.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of [
    ["Paczka waży do jednego kilograma.", "Paczka waży do 1 kg."],
    ["Czekamy do jednego miesiąca.", "Czekamy do 1 miesiąca."],
    ["Opłata wynosi do jednego złotego.", "Opłata wynosi do 1 zł."],
    ["Trwa to 1,5 miesiąca.", "Trwa to półtora miesiąca."],
    ["Zgłoś się do jednego z doradców.", "Do jednego z doradców się zgłoś."],
    ["Jeden złoty medal zdobyli nasi.", "Nasi zdobyli jeden złoty medal."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
});

test("zamiana „do” na „od” przed „jeden” z jednostką daje jedno zgłoszenie", () => {
  for (const [a, b] of both("Paczka waży do jednego kilograma.", "Paczka waży od jednego kilograma.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Czekamy do jednego miesiąca.", "Czekamy od jednego miesiąca.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Od jednego z wniosków zależy wynik.", "Do jednego z wniosków zależy wynik.")) assert.deepEqual(ids(a, b), ["RELACJA-CZASU"]);
});

test("„do” przed samą jednostką czasu jest granicą jednej jednostki", () => {
  for (const [a, b] of both("Gwarancja trwa do roku.", "Gwarancja trwa rok.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Spotkanie potrwa do kwadransa.", "Spotkanie potrwa kwadrans.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Kara wynosi do roku.", "Kara wynosi rok.")) assert.ok(ids(a, b).includes("GRANICA"), ids(a, b).join(","));
  for (const [a, b] of both("Odpowiadamy do tygodnia.", "Odpowiadamy po tygodniu.")) assert.ok(ids(a, b).includes("GRANICA"), ids(a, b).join(","));
  for (const [a, b] of both("Kara wynosi do roku.", "Kara wynosi do dwóch lat.")) assert.deepEqual(ids(a, b), ["MIARA"]);
  for (const [a, b] of both("Zwrot środków trwa do doby (w dni robocze).", "Zwrot środków trwa dobę (w dni robocze).")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of [
    ["Kara wynosi do roku.", "Kara wynosi do jednego roku."],
    ["Kara wynosi do roku.", "Kara wynosi do 1 roku."],
    ["Do miesiąca rozpatrujemy reklamację.", "Reklamację rozpatrujemy do miesiąca."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
});

test("jednostka po „do”, która nazywa chwilę, cel albo porównanie, nie jest granicą", () => {
  for (const [a, b] of [
    ["Wracamy do roku szkolnego bez zmian.", "Bez zmian wracamy do roku szkolnego."],
    ["Czekamy do godziny policyjnej.", "Do godziny policyjnej czekamy."],
    ["Zegar chodzi co do minuty.", "Co do minuty chodzi zegar."],
    ["Sprzedaż rośnie rok do roku.", "Rok do roku sprzedaż rośnie."],
    ["Przejdź do tygodnia.", "Teraz przejdź do tygodnia."],
    ["Wróć do roku (2019).", "Wróć do roku 2019."],
    ["Odwołanie do roku (1999) jest błędne.", "Odwołanie do roku 1999 jest błędne."],
    ["Sprzedaż trwa od roku.", "Od roku trwa sprzedaż."],
    ["Do 3 miesiąca życia dziecko śpi dużo.", "Do 3. miesiąca życia dziecko śpi dużo."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
});

test("granica przed „jeden” i przed samą jednostką działa także przez koniec wiersza", () => {
  for (const [a, b] of [
    ["Paczka może ważyć do jednego\nkilograma.", "Paczka może ważyć do jednego kilograma."],
    ["Kara wynosi do\nroku.", "Kara wynosi do roku."],
    ["Kara wynosi do roku\ni jest wysoka.", "Kara wynosi do roku i jest wysoka."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
  for (const [a, b] of both("Paczka może ważyć do jednego\nkilograma.", "Paczka może ważyć jeden\nkilogram.")) assert.deepEqual(ids(a, b), ["GRANICA"]);
  for (const [a, b] of both("Kara wynosi do\nroku.", "Kara wynosi\nrok.")) assert.ok(ids(a, b).includes("GRANICA"), ids(a, b).join(","));
  for (const [a, b] of both("Kara wynosi do roku\ni jest wysoka.", "Kara wynosi rok\ni jest wysoka.")) assert.ok(ids(a, b).includes("GRANICA"), ids(a, b).join(","));
});

test("numer okresu: cyfra, cyfra z kropką, liczba rzymska i słowo znaczą to samo", () => {
  for (const [a, b] of [
    ["Zasiłek przysługuje do 3 roku życia dziecka.", "Zasiłek przysługuje do 3. roku życia dziecka."],
    ["Zasiłek przysługuje do 3 roku życia dziecka.", "Zasiłek przysługuje do trzeciego roku życia dziecka."],
    ["Studenci 3 roku zdają egzamin.", "Studenci III roku zdają egzamin."],
    ["Studenci drugiego roku zdają egzamin.", "Studenci II roku zdają egzamin."],
    ["Na V roku medycyny są staże.", "Na piątym roku medycyny są staże."],
    ["Do 12 tygodnia ciąży badanie jest bezpłatne.", "Do dwunastego tygodnia ciąży badanie jest bezpłatne."],
    ["W XI tygodniu ciąży wykonaj badanie.", "W 11. tygodniu ciąży wykonaj badanie."],
    ["Zapłać do 10 dnia miesiąca.", "Zapłać do dziesiątego dnia miesiąca."],
    ["To już 5 dzień strajku.", "To już piąty dzień strajku."],
    ["Mija 6 miesiąc umowy.", "Mija 6. miesiąc umowy."],
    ["Raport złóż w 2 kwartale.", "Raport złóż w II kwartale."],
    ["Raport za drugie półrocze 2024 r.", "Raport za II półrocze 2024 r."],
    ["I kwartał był dobry.", "Pierwszy kwartał był dobry."],
    ["W pierwszym roku działalności firma miała stratę.", "W 1 roku działalności firma miała stratę."],
    ["Płatność pierwszego dnia miesiąca.", "Płatność 1 dnia miesiąca."],
    ["Do pierwszego dnia roboczego miesiąca.", "Do 1 dnia roboczego miesiąca."],
    ["Do końca pierwszego tygodnia stycznia.", "Do końca 1 tygodnia stycznia."],
    ["Wypłata następuje w trzecim dniu roboczym.", "Wypłata następuje w 3. dniu roboczym."],
    ["W 90 dniu trwania umowy.", "W dziewięćdziesiątym dniu trwania umowy."],
    ["## 3 rok studiów\n\nZajęcia są w sali.", "## III rok studiów\n\nZajęcia są w sali."],
    ["Zapłać do **10 dnia** miesiąca.", "Zapłać do 10. dnia miesiąca."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
});

test("numer okresu: inny numer, inny okres albo inny rodzaj dnia to jedna zmiana liczby", () => {
  for (const [a, b] of [
    ["Zasiłek przysługuje do 3 roku życia dziecka.", "Zasiłek przysługuje do 3 miesiąca życia dziecka."],
    ["Zasiłek przysługuje do 3 roku życia dziecka.", "Zasiłek przysługuje do 4 roku życia dziecka."],
    ["Zasiłek przysługuje do trzeciego roku życia dziecka.", "Zasiłek przysługuje do trzeciego miesiąca życia dziecka."],
    ["Świadczenie przysługuje do drugiego roku życia.", "Świadczenie przysługuje do drugiego miesiąca życia."],
    ["Do 12 tygodnia ciąży badanie jest bezpłatne.", "Do 12 dnia ciąży badanie jest bezpłatne."],
    ["Studenci drugiego roku zdają egzamin.", "Studenci 3 roku zdają egzamin."],
    ["Na V roku medycyny są staże.", "Na VI roku medycyny są staże."],
    ["Wynik podamy w pierwszym kwartale.", "Wynik podamy w pierwszym półroczu."],
    ["Wynik podamy w pierwszym kwartale.", "Wynik podamy w II kwartale."],
    ["W pierwszym roku działalności firma miała stratę.", "W 1 miesiącu działalności firma miała stratę."],
    ["Wypłata następuje w trzecim dniu roboczym.", "Wypłata następuje w 3 dniu kalendarzowym."],
    ["Wypłata następuje do 5 dnia roboczego miesiąca.", "Wypłata następuje do 5 dnia miesiąca."],
    ["W 90 dniu trwania umowy.", "W 60 dniu trwania umowy."],
    ["## 3 rok studiów\n\nZajęcia są w sali.", "## 2 rok studiów\n\nZajęcia są w sali."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["LICZBA"], x + " → " + y);
});

test("rok kalendarzowy: „w 2019 roku”, „w 2019 r.” i „w roku 2019” znaczą to samo", () => {
  for (const [a, b] of [
    ["Spółka powstała w 2019 roku.", "Spółka powstała w 2019 r."],
    ["Spółka powstała w 2019 roku.", "Spółka powstała w roku 2019."],
    ["Spółka powstała w 2019 roku.", "Spółka powstała w 2019."],
    ["Budżet na 2025 rok wynosi 3 mln zł.", "Budżet na rok 2025 wynosi 3 mln zł."],
    ["Rok 2019 był dobry.", "2019 rok był dobry."],
    ["W 3 kwartale 2024 roku sprzedaż wzrosła.", "W III kwartale 2024 r. sprzedaż wzrosła."],
    ["Urodzony 5 maja 2019 roku.", "Urodzony 5 maja 2019 r."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
  for (const [a, b] of both("Spółka powstała w 2019 roku.", "Spółka powstała w 2020 roku.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  for (const [a, b] of both("Spółka powstała w roku 2019.", "Spółka powstała w 2020 r.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
});

test("„1 rok”, „1 dnia” i ułamek przed jednostką zostają miarą", () => {
  for (const [a, b] of [
    ["Gwarancja wynosi 1 rok.", "Gwarancja wynosi jeden rok."],
    ["Odpowiadamy w ciągu 1 dnia roboczego.", "Odpowiadamy w ciągu jednego dnia roboczego."],
    ["Trwało to 1,5 roku.", "Trwało to półtora roku."],
    ["Trwało to 0,5 dnia.", "Trwało to pół dnia."],
    ["Trwało to 1,5 tygodnia.", "Trwało to półtora tygodnia."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
  for (const [a, b] of [
    ["Gwarancja wynosi 1 rok.", "Gwarancja wynosi 2 lata."],
    ["Odpowiadamy w ciągu 1 dnia.", "Odpowiadamy w ciągu 2 dni."],
    ["Trwało to 2,5 roku.", "Trwało to 3,5 roku."],
    ["Urlop trwa 1 dzień roboczy.", "Urlop trwa 1 dzień kalendarzowy."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["MIARA"], x + " → " + y);
  // Liczba lat i numer roku to różne rzeczy.
  for (const [a, b] of both("Kara do 3 lat.", "Kara do 3 roku.")) assert.ok(ids(a, b).includes("MIARA"), ids(a, b).join(","));
  for (const [a, b] of both("Dziecko ma 2 lata.", "Dziecko jest w drugim roku życia.")) assert.ok(ids(a, b).includes("MIARA"), ids(a, b).join(","));
});

test("„pierwszy” i „drugi” przed okresem: samo zniknięcie słowa nie jest zmianą liczby", () => {
  for (const [a, b] of [
    ["Pierwszy dzień urlopu był udany.", "Początek urlopu był udany."],
    ["Drugiego dnia wrócił.", "Nazajutrz wrócił."],
    ["W pierwszym roku działalności firma miała stratę.", "W początkowym okresie działalności firma miała stratę."],
    ["Pierwszy rok umowy jest darmowy, drugi rok kosztuje 100 zł.", "Pierwszy rok umowy jest darmowy, kolejny rok kosztuje 100 zł."],
    ["Pierwszy rok umowy jest darmowy, drugi rok kosztuje 100 zł.", "1. rok umowy jest darmowy, 2. rok kosztuje 100 zł."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
  for (const [a, b] of [
    ["Wynik podamy w pierwszym kwartale.", "Wynik podamy w drugim kwartale."],
    ["Płatność pierwszego dnia miesiąca.", "Płatność 2 dnia miesiąca."],
    ["W 2. dniu szkolenia są ćwiczenia.", "W pierwszym dniu szkolenia są ćwiczenia."],
    ["W 2. dniu szkolenia są ćwiczenia.", "W drugim tygodniu szkolenia są ćwiczenia."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["LICZBA"], x + " → " + y);
});

test("litera i numer punktu przed nazwą okresu nie są numerem okresu", () => {
  for (const [a, b] of [
    ["I rok później firma upadła.", "Rok później firma upadła."],
    ["Pan X rok temu wyjechał.", "Pan X wyjechał rok temu."],
    ["Rozdział 2. Rok obrotowy trwa 12 miesięcy.", "Rozdział 2. Rok obrotowy trwa dwanaście miesięcy."],
    ["Etap 2. Dzień próbny.", "Etap drugi. Dzień próbny."],
    ["Z drugiej strony rok był dobry.", "Jednak rok był dobry."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
});

test("numer okresu i „1 rok” przez koniec wiersza", () => {
  for (const [a, b] of [
    ["Zapłać czynsz do 10\ndnia miesiąca.", "Zapłać czynsz do dziesiątego dnia miesiąca."],
    ["Zapłać czynsz do 10.\ndnia miesiąca.", "Zapłać czynsz do 10 dnia miesiąca."],
    ["Raport złóż w II\nkwartale tego roku.", "Raport złóż w 2 kwartale tego roku."],
    ["Zasiłek przysługuje do trzeciego\nroku życia dziecka.", "Zasiłek przysługuje do 3 roku życia dziecka."],
    ["Wypłata następuje w 3 dniu\nroboczym.", "Wypłata następuje w 3 dniu roboczym."],
    ["Spółka powstała w 2019\nroku w Gdańsku.", "Spółka powstała w 2019 roku w Gdańsku."],
    ["Trwało to 1\nrok bez przerwy.", "Trwało to 1 rok bez przerwy."],
    ["Trwało to 1,5\nroku bez przerwy.", "Trwało to półtora roku bez przerwy."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
  for (const [a, b] of [
    ["Zasiłek przysługuje do 3\nroku życia dziecka.", "Zasiłek przysługuje do 3 miesiąca życia dziecka."],
    ["Wypłata następuje w 3\ndniu roboczym.", "Wypłata następuje w 3 dniu kalendarzowym."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["LICZBA"], x + " → " + y);
});

test("numer okresu od 100, samo „X” i zamiana miejsc z rokiem", () => {
  for (const [a, b] of [
    ["W 100 dniu trwania umowy.", "W setnym dniu trwania umowy."],
    ["W 100 dniu trwania umowy.", "W 100. dniu trwania umowy."],
    ["W X tygodniu kursu są testy.", "W 10 tygodniu kursu są testy."],
    ["W 2024 roku, w 3 kwartale, sprzedaż wzrosła o 5%.", "W 3 kwartale 2024 r. sprzedaż wzrosła o 5%."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
  for (const [a, b] of [
    ["W 100 dniu trwania umowy.", "W 100 tygodniu trwania umowy."],
    ["W 120 dniu trwania umowy.", "W 121 dniu trwania umowy."],
    ["W X tygodniu kursu są testy.", "W XI tygodniu kursu są testy."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["LICZBA"], x + " → " + y);
  // Zamienione akapity z numerem okresu i zwykłą liczbą to zmiana szyku.
  for (const [a, b] of both("Zapłać do 10 dnia miesiąca.\n\nUmowę sporządzono w 2 egzemplarzach.", "Umowę sporządzono w 2 egzemplarzach.\n\nZapłać do 10 dnia miesiąca."))
    assert.deepEqual(ids(a, b), ["KOLEJNOSC"]);
  for (const [a, b] of both("W 2024 roku, w 3 kwartale, sprzedaż wzrosła o 5%.", "W 2 kwartale 2024 r. sprzedaż wzrosła o 5%.")) assert.ok(ids(a, b).includes("LICZBA"), ids(a, b).join(","));
});

test("numer okresu nie podwaja zgłoszeń o zamienionych zwykłych liczbach", () => {
  // Numer okresu stoi bez zmian, a zamieniły się dwie zwykłe liczby: zgłoszenia jak bez numeru okresu.
  const plain = ["Załącznik nr 2 opisuje cennik.\n\nPunkt 7 pozostaje bez zmian.", "Punkt 7 pozostaje bez zmian.\n\nZałącznik nr 2 opisuje cennik."];
  const withTurn = ["Najemca płaci do 10 dnia miesiąca.\n\n" + plain[0], plain[1] + "\n\nNajemca płaci do 10 dnia miesiąca."];
  for (const [a, b] of both(...withTurn)) assert.deepEqual(ids(a, b), ids(...plain), a + " → " + b);
  // Zmieniony numer okresu przy zgodnych zwykłych liczbach daje jedno zgłoszenie.
  for (const [a, b] of both("W 3 kwartale sprzedano 20 maszyn i 5 aut.", "W 4 kwartale sprzedano 20 maszyn i 5 aut.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
  // Zmieniona zwykła liczba przy zgodnym numerze okresu też.
  for (const [a, b] of both("W 3 kwartale sprzedano 20 maszyn.", "W 3 kwartale sprzedano 30 maszyn.")) assert.deepEqual(ids(a, b), ["LICZBA"]);
});

test("jednostka czasu w miejscowniku i narzędniku liczby mnogiej jest miarą", () => {
  for (const [a, b] of [
    ["Odpowiemy po 5 dniach.", "Odpowiemy po 5 tygodniach."],
    ["Odpowiemy po 5 dniach.", "Odpowiemy po 6 dniach."],
    ["Wróci po 2 latach.", "Wróci po 2 miesiącach."],
    ["Wróci po dwóch latach.", "Wróci po dwóch miesiącach."],
    ["Wróci po dwóch latach.", "Wróci po trzech latach."],
    ["Wysłano przed 5 dniami.", "Wysłano przed 5 tygodniami."],
    ["Wysłano przed pięcioma dniami.", "Wysłano przed pięcioma tygodniami."],
    ["Kara rośnie z każdymi 7 dniami zwłoki.", "Kara rośnie z każdymi 7 tygodniami zwłoki."],
    ["Po 2 dobach lek przestaje działać.", "Po 2 dniach lek przestaje działać."],
    ["Po 3 kwadransach wyszedł.", "Po 3 godzinach wyszedł."],
    ["Po dwudziestu pięciu latach wrócił.", "Po dwudziestu pięciu dniach wrócił."],
    ["Przed 20 laty mieszkał tu.", "Przed 20 miesiącami mieszkał tu."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["MIARA"], x + " → " + y);
});

test("ta sama miara w miejscowniku, narzędniku i dopełniaczu", () => {
  for (const [a, b] of [
    ["Odpowiemy po 5 dniach.", "Odpowiemy po pięciu dniach."],
    ["Po 30 dniach umowa wygasa.", "Po upływie 30 dni umowa wygasa."],
    ["Po 2 tygodniach odpowiemy.", "Po 14 dniach odpowiemy."],
    ["Przed 2 laty wyjechał.", "Przed 24 miesiącami wyjechał."],
    ["Przed 20 laty mieszkał tu.", "Przed dwudziestu laty mieszkał tu."],
    ["Przed 20 laty mieszkał tu.", "Przed 20 latami mieszkał tu."],
    ["Po 3 kwadransach wyszedł.", "Po 45 minutach wyszedł."],
    ["Po 2 dobach lek przestaje działać.", "Po 48 godzinach lek przestaje działać."],
    ["Po 1 000 dniach wojny.", "Po tysiącu dni wojny."],
    ["Po 100 latach samotności.", "Po stu latach samotności."],
    ["Po 1,5 dniach wrócił.", "Po półtora dnia wrócił."],
    ["Po **5 dniach** odpowiemy.", "Po 5 dniach odpowiemy."],
    ["Po 2–3 dniach objawy mijają.", "Po 2-3 dniach objawy mijają."],
    ["W latach 2019–2021 pracował w banku.", "W latach 2019-2021 pracował w banku."],
    ["W dniach 3–5 maja biuro jest zamknięte.", "Biuro jest zamknięte w dniach 3–5 maja."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
});

test("rodzaj dnia i przymiotnik przy jednostce w miejscowniku", () => {
  for (const [a, b] of [
    ["Odpowiemy po 5 dniach roboczych.", "Odpowiemy po 5 dniach kalendarzowych."],
    ["Odpowiemy po 5 dniach roboczych.", "Odpowiemy po 5 dniach."],
    ["Odpowiemy po pięciu dniach roboczych.", "Odpowiemy po pięciu dniach kalendarzowych."],
    ["Wysłano je przed 5 dniami roboczymi.", "Wysłano je przed 5 dniami kalendarzowymi."],
    ["W ostatnich 3 latach sprzedaż rosła.", "W ostatnich 3 miesiącach sprzedaż rosła."],
    ["Po 3 pełnych latach pracy dostaje premię.", "Po 3 pełnych miesiącach pracy dostaje premię."],
    ["Po 5 kolejnych dniach nieobecności tracisz miejsce.", "Po 5 dniach nieobecności tracisz miejsce."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["MIARA"], x + " → " + y);
  for (const [a, b] of [
    ["Odpowiemy po 5 dniach roboczych.", "Odpowiemy po pięciu dniach roboczych."],
    ["Wysłano je przed 5 dniami roboczymi.", "Wysłano je przed pięcioma dniami roboczymi."],
    ["W 3 dniach roboczych odpowiemy.", "W ciągu 3 dni roboczych odpowiemy."],
    ["W ostatnich 3 latach sprzedaż rosła.", "W ostatnich trzech latach sprzedaż rosła."],
    ["Po 3 pełnych latach pracy dostaje premię.", "Po trzech pełnych latach pracy dostaje premię."],
    ["Po 5 kolejnych dniach nieobecności tracisz miejsce.", "Po pięciu kolejnych dniach nieobecności tracisz miejsce."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
});

test("jednostka w miejscowniku po końcu wiersza, w wykazie i w nagłówku", () => {
  for (const [a, b] of [
    ["Odpowiemy po 5\ndniach roboczych od zgłoszenia.", "Odpowiemy po 5 dniach roboczych od zgłoszenia."],
    ["Odpowiemy po pięciu\ndniach roboczych od zgłoszenia.", "Odpowiemy po 5 dniach roboczych od zgłoszenia."],
    ["Po 14\ndniach zwrot nie jest możliwy.", "Po 14 dniach zwrot\nnie jest możliwy."],
    ["- po 3 dniach: przypomnienie\n- po 7 dniach: wezwanie", "* po 3 dniach: przypomnienie\n* po 7 dniach: wezwanie"],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [], x + " → " + y);
  for (const [a, b] of [
    ["Odpowiemy po 5\ndniach roboczych od zgłoszenia.", "Odpowiemy po 5 dniach kalendarzowych od zgłoszenia."],
    ["Po 14\ndniach zwrot nie jest możliwy.", "Po 14 tygodniach zwrot\nnie jest możliwy."],
    ["- po 3 dniach: przypomnienie\n- po 7 dniach: wezwanie", "- po 3 dniach: przypomnienie\n- po 7 tygodniach: wezwanie"],
    ["## Po 30 dniach\n\nUmowa wygasa.", "## Po 30 miesiącach\n\nUmowa wygasa."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["MIARA"], x + " → " + y);
});

test("wielka litera po numerze punktu nie jest jednostką w miejscowniku", () => {
  for (const text of ["1. Dniami wolnymi są soboty.\n2. Latami pracy są lata zatrudnienia.", "W tabeli 2 Latami oznaczono okresy."])
    assert.ok(!audit(text, text.replace("soboty", "niedziele").replace("okresy", "etapy"), { markdown: [true, true] }).changes.some(c => c.id === "MIARA"), text);
});
