import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { clock } from "./cpu-clock.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map((c) => c.id);
const title = (a, b) => a.replaceAll("\n", " / ") + " → " + b.replaceAll("\n", " / ");

// Każda informacja zostaje bez zmian, inna jest tylko kolejność zdań.
for (const [a, b] of [
  ["Bilet kosztuje 10 zł. Parking kosztuje 5 zł.", "Parking kosztuje 5 zł. Bilet kosztuje 10 zł."],
  ["Kurs trwa 6 tygodni. Grupa liczy 12 osób.", "Grupa liczy 12 osób. Kurs trwa 6 tygodni."],
  ["Sklep otwieramy o 8:00. Kasę zamykamy o 18:00.", "Kasę zamykamy o 18:00. Sklep otwieramy o 8:00."],
  ["Nabór trwa do 15 maja. Wyniki ogłosimy 30 maja.", "Wyniki ogłosimy 30 maja. Nabór trwa do 15 maja."],
  ["Pokój ma 20 m². Łazienka ma 6 m². Kuchnia ma 12 m².", "Kuchnia ma 12 m². Pokój ma 20 m². Łazienka ma 6 m²."],
  ["Bilet normalny kosztuje 10 zł, a ulgowy 5 zł.", "Bilet ulgowy kosztuje 5 zł, a normalny 10 zł."],
  ["Bilet kosztuje 10 zł, a parking 5 zł.", "Parking kosztuje 5 zł, a bilet 10 zł."],
  ["Dorośli płacą 10 zł. Dzieci płacą 5 zł.", "Dzieci płacą 5 zł, a dorośli 10 zł."],
  ["- Bilet normalny: 10 zł\n- Bilet ulgowy: 5 zł", "- Bilet ulgowy: 5 zł\n- Bilet normalny: 10 zł"],
  ["Bilet normalny – 10 zł, ulgowy – 5 zł.", "Bilet ulgowy – 5 zł, normalny – 10 zł."],
  ["Obiad podajemy o 13:00. Kolację podajemy o 19:00.", "Kolację podajemy o 19:00, a obiad o 13:00."],
  ["Masz 14 dni na zwrot. Pieniądze oddamy w ciągu 7 dni.", "Pieniądze oddamy w ciągu 7 dni. Na zwrot masz 14 dni."],
  ["Cena obejmuje 2 noclegi. Dopłata za psa wynosi 30 zł.", "Dopłata za psa wynosi 30 zł. Cena obejmuje 2 noclegi."],
  ["W poniedziałek biuro działa od 8 do 16. W piątek biuro działa od 8 do 14.", "W piątek biuro działa od 8 do 14. W poniedziałek biuro działa od 8 do 16."],
  ["Składka wynosi 50 zł. Wpisowe wynosi 100 zł. Zniżka wynosi 10%.", "Zniżka wynosi 10%. Składka wynosi 50 zł. Wpisowe wynosi 100 zł."],
  ["Firma powstała w 2005 roku. Biuro zatrudnia 40 osób.", "Biuro zatrudnia 40 osób. Firma powstała w 2005 roku."],
  ["## Ceny\n\nBilet kosztuje 10 zł. Parking kosztuje 5 zł.\n\n## Godziny\n\nSklep jest czynny do 18:00.", "## Ceny\n\nParking kosztuje 5 zł. Bilet kosztuje 10 zł.\n\n## Godziny\n\nSklep jest czynny do 18:00."],
  ["Cennik:\n- bilet normalny: 10 zł\n- bilet ulgowy: 5 zł\n- parking: 3 zł", "Cennik:\n- parking: 3 zł\n- bilet normalny: 10 zł\n- bilet ulgowy: 5 zł"],
  ["Bilet kosztuje 10 zł. Parking kosztuje 5 zł. Szatnia kosztuje 2 zł.", "Szatnia kosztuje 2 zł. Parking kosztuje 5 zł. Bilet kosztuje 10 zł."],
  ["Grupa liczy ok. 12 osób. Kurs trwa 6 tygodni.", "Kurs trwa 6 tygodni. Grupa liczy ok. 12 osób."],
  ["Nabór trwa od 1 do 15 maja. Opłata wynosi 100 zł.", "Opłata wynosi 100 zł. Nabór trwa od 1 do 15 maja."],
  ["Biuro jest czynne od 8:00 do 16:00, a magazyn od 6:00 do 14:00.", "Magazyn jest czynny od 6:00 do 14:00, a biuro od 8:00 do 16:00."],
  ["Basen ma 25 m długości. Sauna mieści 8 osób.", "Sauna mieści 8 osób. Basen ma 25 m długości."],
  ["Abonament kosztuje 40 zł; aktywacja kosztuje 20 zł.", "Aktywacja kosztuje 20 zł; abonament kosztuje 40 zł."],
  ["Zniżka dla studentów wynosi 20%. Zniżka dla seniorów wynosi 30%.", "Zniżka dla seniorów wynosi 30%. Zniżka dla studentów wynosi 20%."],
  ["Posiłki podajemy o 8:00, 13:00 i 19:00. Recepcja działa do 22:00.", "Recepcja działa do 22:00. Posiłki podajemy o 8:00, 13:00 i 19:00."],
  ["Kurs trwa 6 tygodni.\n\nGrupa liczy 12 osób.", "Grupa liczy 12 osób.\n\nKurs trwa 6 tygodni."],
]) test("ta sama treść w innej kolejności: " + title(a, b), () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(ids(x, y, markdown), []);
});

// Zmiana wartości, kroków albo zdania, od którego zależy następne.
for (const [a, b] of [
  ["Bilet kosztuje 10 zł. Parking kosztuje 5 zł.", "Parking kosztuje 10 zł. Bilet kosztuje 5 zł."],
  ["Bilet kosztuje 10 zł. Parking kosztuje 5 zł.", "Bilet kosztuje 5 zł. Parking kosztuje 10 zł."],
  ["Kurs trwa 6 tygodni. Grupa liczy 12 osób.", "Grupa liczy 6 osób. Kurs trwa 12 tygodni."],
  ["Bilet normalny kosztuje 10 zł, a ulgowy 5 zł.", "Bilet ulgowy kosztuje 10 zł, a normalny 5 zł."],
  ["Sklep otwieramy o 8:00. Kasę zamykamy o 18:00.", "Sklep otwieramy o 18:00. Kasę zamykamy o 8:00."],
  ["Bilet kosztuje 10 zł. Parking kosztuje 5 zł. Szatnia kosztuje 2 zł.", "Parking kosztuje 5 zł. Bilet kosztuje 2 zł. Szatnia kosztuje 10 zł."],
  ["Dodaj 2 łyżki mąki. Mieszaj 5 minut. Dodaj 3 jajka.", "Dodaj 3 jajka. Mieszaj 5 minut. Dodaj 2 łyżki mąki."],
  ["- Bilet normalny: 10 zł\n- Bilet ulgowy: 5 zł", "- Bilet ulgowy: 10 zł\n- Bilet normalny: 5 zł"],
  ["Muzeum Narodowe jest czynne do 18:00. Bilet kosztuje 10 zł. Muzeum Etnograficzne jest czynne do 16:00.", "Muzeum Narodowe jest czynne do 18:00. Muzeum Etnograficzne jest czynne do 16:00. Bilet kosztuje 10 zł."],
  ["Muzeum Narodowe jest czynne do 18:00. Muzeum Etnograficzne jest czynne do 16:00. Bilet kosztuje 10 zł.", "Muzeum Etnograficzne jest czynne do 16:00. Muzeum Narodowe jest czynne do 18:00. Bilet kosztuje 10 zł."],
  ["Kurs angielskiego trwa 6 tygodni. Cena wynosi 100 zł. Kurs niemieckiego trwa 3 tygodnie.", "Kurs angielskiego trwa 6 tygodni. Kurs niemieckiego trwa 3 tygodnie. Cena wynosi 100 zł."],
  ["W Krakowie bilet kosztuje 10 zł. Parking kosztuje 5 zł.", "Parking kosztuje 5 zł. W Krakowie bilet kosztuje 10 zł."],
  ["Parking kosztuje 5 zł. W weekend bilet kosztuje 10 zł. Szatnia kosztuje 2 zł.", "W weekend bilet kosztuje 10 zł. Parking kosztuje 5 zł. Szatnia kosztuje 2 zł."],
  ["Najpierw grupa liczy 10 osób. Później grupa liczy 5 osób.", "Później grupa liczy 5 osób. Najpierw grupa liczy 10 osób."],
  ["1. Gotuj 5 minut.\n2. Studź 10 minut.", "1. Studź 10 minut.\n2. Gotuj 5 minut."],
  ["1. Bilet kosztuje 10 zł.\n2. Parking kosztuje 5 zł.", "1. Parking kosztuje 5 zł.\n2. Bilet kosztuje 10 zł."],
  ["Mieszanie: 5 minut\nPieczenie: 30 minut", "Pieczenie: 30 minut\nMieszanie: 5 minut"],
  ["Kraków:\n- bilet: 10 zł\n- parking: 5 zł\nŁódź:\n- muzeum: 7 zł", "Kraków:\n- bilet: 10 zł\nŁódź:\n- muzeum: 7 zł\n- parking: 5 zł"],
  ["Bilet kosztuje 10 zł. Parking kosztuje 5 zł. Ta cena obejmuje 2 godziny.", "Parking kosztuje 5 zł. Bilet kosztuje 10 zł. Ta cena obejmuje 2 godziny."],
  ["Bilet kosztuje 10 zł. Parking kosztuje 5 zł. Obowiązuje do 31 maja.", "Parking kosztuje 5 zł. Bilet kosztuje 10 zł. Obowiązuje do 31 maja."],
  ["Bilet kosztuje 10 zł. Parking kosztuje 5 zł.", "Parking kosztuje 5 zł. Bilet nie kosztuje 10 zł."],
  ["Bilet normalny w Krakowie kosztuje 10 zł, a ulgowy 5 zł.", "Bilet ulgowy kosztuje 5 zł, a normalny w Krakowie 10 zł."],
  ["Jan wpłacił 100 zł. Ewa wypłaciła 200 zł.", "Ewa wypłaciła 200 zł. Jan wpłacił 100 zł."],
  ["Jeśli pada, bilet kosztuje 5 zł. Parking kosztuje 10 zł.", "Parking kosztuje 10 zł. Jeśli pada, bilet kosztuje 5 zł."],
  ["Bilet kosztuje 10 zł. Parking kosztuje 5 zł.", "Parking kosztuje 5 zł. Bilet kosztuje 10 euro."],
  ["Bilet kosztuje 10 zł, a parking 5 zł.", "Parking kosztuje 5 zł, a bilet ulgowy 10 zł."],
  ["Bilet kosztuje 10 zł, a parking 5 zł.", "Parking kosztuje 10 zł, a bilet 5 zł."],
  ["Firma A płaci 10 zł, a firma B 5 zł. Termin upływa 1 maja.", "Firma B płaci 10 zł, a firma A 5 zł. Termin upływa 1 maja."],
  ["Klasa pierwsza ma 20 uczniów, a druga 25.", "Klasa druga ma 20 uczniów, a pierwsza 25."],
]) test("inna treść albo zależna kolejność: " + title(a, b), () => {
  for (const [x, y] of [[a, b], [b, a]]) assert.notDeepEqual(ids(x, y), []);
});

// Każdy człon ma własne określenie czasu, więc kolejność członów nie zmienia, co dzieje się kiedy.
for (const [a, b] of [
  ["Rano biega, a wieczorem czyta.", "Wieczorem czyta, a rano biega."],
  ["W maju pada, a w czerwcu świeci słońce.", "W czerwcu świeci słońce, a w maju pada."],
  ["Dziś pada, a jutro będzie słońce.", "Jutro będzie słońce, a dziś pada."],
  ["W poniedziałek gramy, a w piątek śpiewamy.", "W piątek śpiewamy, a w poniedziałek gramy."],
  ["W piątek gramy, a w sobotę i w niedzielę odpoczywamy.", "W sobotę i w niedzielę odpoczywamy, a w piątek gramy."],
  ["We wtorek mamy zebranie, a w czwartek szkolenie.", "W czwartek szkolenie, a we wtorek mamy zebranie."],
  ["Wczoraj padało, natomiast dziś świeci słońce.", "Dziś świeci słońce, natomiast wczoraj padało."],
  ["Rano biega; wieczorem czyta.", "Wieczorem czyta; rano biega."],
  ["Rano Ania biega, a wieczorem Ola.", "Wieczorem Ola, a rano Ania biega."],
]) test("człony z własnym czasem w innej kolejności: " + title(a, b), () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(ids(x, y, markdown), []);
});

for (const [a, b] of [
  ["Rano biega, a wieczorem czyta.", "Wieczorem biega, a rano czyta."],
  ["Rano Ania biega, a wieczorem Ola.", "Wieczorem Ola biega, a rano Ania."],
  ["W maju pada, a w czerwcu świeci słońce.", "W czerwcu pada, a w maju świeci słońce."],
  ["Dziś pada, a jutro będzie słońce. Potem będzie mróz.", "Jutro będzie słońce, a dziś pada. Potem będzie mróz."],
  ["Rano biega, a wieczorem czyta.", "Wieczorem czyta, a rano biega 5 km."],
  ["Rano biega, a wieczorem czyta.", "Wieczorem czyta, a rano nie biega."],
  ["Dziś pada, a jutro będzie słońce.", "Jutro będzie słońce, a wczoraj padało."],
  ["W poniedziałek gramy, a w piątek śpiewamy.", "W piątek śpiewamy, a w czwartek gramy."],
  ["Rano biega, a wieczorem czyta.", "Wieczorem czyta, a w nocy biega."],
]) test("człony z czasem, ale inna treść: " + title(a, b), () => {
  for (const [x, y] of [[a, b], [b, a]]) assert.notDeepEqual(ids(x, y), []);
});

test("Zdanie bez podmiotu nadal daje alarm po zmianie miejsca", () => {
  assert.notDeepEqual(ids("Firma powstała w 1998 roku. Zatrudnia 40 osób.", "Zatrudnia 40 osób. Firma powstała w 1998 roku."), []);
});

test("Inna zmiana w tych samych zdaniach zostawia wszystkie sygnały", () => {
  const found = ids("Kurs trwa 6 tygodni. Grupa liczy 12 osób. Opłata wynosi 100 zł.", "Grupa liczy 12 osób. Kurs trwa 6 tygodni. Opłata wynosi 90 zł.");
  assert.ok(found.includes("KWOTA"), found.join());
});

test("Długi cennik w innej kolejności porównujemy szybko", () => {
  const rows = Array.from({ length: 1500 }, (_, i) => `Pokój ${i} ma ${i % 40 + 10} m². Opłata ${i} wynosi ${i % 90 + 5} zł.`);
  const before = rows.join("\n\n"), after = rows.map((x) => x.split(/(?<=\.) /u).reverse().join(" ")).join("\n\n");
  const start = clock();
  audit(before, after);
  const spent = clock() - start;
  assert.ok(spent < 9000, `${Math.round(spent)} ms`);
});
