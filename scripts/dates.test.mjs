import test from "node:test";
import assert from "node:assert/strict";
import { audit, patternSize } from "./audit-pl.mjs";
import { monthNumbers, openDates, romanMonth, romanPlaces, splitDate, startsWithDigitalMonth } from "./dates.mjs";

const ids = (a, b, markdown) => [...new Set(audit(a, b, markdown && { markdown: [true, true] }).changes.map(x => x.id))].sort().join(",");
const name = (text) => text.replaceAll("\n", " ⏎ ");

const same = [
  ["Umowę podpisano 15 III 2026 r.", "Umowę podpisano 15 marca 2026 r."],
  ["Umowę podpisano 15 III 2026 roku.", "Umowę podpisano 15 marca 2026 r."],
  ["Umowę podpisano 15 III 2026 r.", "Umowę podpisano 15.03.2026 r."],
  ["Umowę podpisano 15 III 2026 r.", "Umowę podpisano 15.03.2026."],
  ["Umowę podpisano 15.III.2026 r.", "Umowę podpisano 15 marca 2026 r."],
  ["Umowę podpisano dnia 15 III 2026 r.", "Umowę podpisano 15 marca 2026 r."],
  ["Umowę podpisano 1 I 2026 r.", "Umowę podpisano 1 stycznia 2026 r."],
  ["Umowę podpisano 5 V 2026 r.", "Umowę podpisano 5 maja 2026 r."],
  ["Umowę podpisano 5 X 2026 r.", "Umowę podpisano 5 października 2026 r."],
  ["Umowę podpisano 24 XII 2025 r.", "Umowę podpisano 24 grudnia 2025 r."],
  ["Umowę podpisano 5 V 2026 r.", "Umowę podpisano piątego maja 2026 r."],
  ["Wystawa trwa od 15 III do 3 IV 2026 r.", "Wystawa trwa od 15 marca do 3 kwietnia 2026 r."],
  ["Wystawa trwa od 15 III 2026 r. do 3 IV 2026 r.", "Wystawa trwa od 15 marca 2026 r. do 3 kwietnia 2026 r."],
  ["Wystawa trwa 15 III – 3 IV 2026 r.", "Wystawa trwa od 15 marca do 3 kwietnia 2026 r."],
  ["Wystawa trwa 15 III–3 IV 2026 r.", "Wystawa trwa 15 marca – 3 kwietnia 2026 r."],
  ["Wniosek złóż do 15 III 2026 r.", "Wniosek złóż do 15 marca 2026 r."],
  ["Wniosek złóż do 15 III 2026 r.", "Wniosek złóż najpóźniej 15 marca 2026 r."],
  ["Wniosek złóż przed 15 III 2026 r.", "Wniosek złóż przed 15 marca 2026 r."],
  ["Zajęcia odbędą się 5 II i 12 II 2026 r.", "Zajęcia odbędą się 5 lutego i 12 lutego 2026 r."],
  ["Zajęcia odbędą się 5 i 12 II 2026 r.", "Zajęcia odbędą się 5 i 12 lutego 2026 r."],
  ["Zajęcia odbędą się 5–12 II 2026 r.", "Zajęcia odbędą się 5–12 lutego 2026 r."],
  ["Uchwała z 3 V 1791 r.", "Uchwała z 3 maja 1791 r."],
  ["Protokół z 15 III 2026", "Protokół z 15 marca 2026"],
  ["Faktura za III 2026 r.", "Faktura za marzec 2026 r."],
  ["Faktura za marzec 2026 r.", "Faktura za 03.2026 r."],
  ["Faktura za marzec 2026 r.", "Faktura za 03/2026"],
  ["W II kwartale 2026 r. sprzedaż wzrosła.", "W drugim kwartale 2026 r. sprzedaż wzrosła."],
  ["Kadencja trwa od V 2026 r.", "Kadencja trwa od maja 2026 r."],
  ["Faktura za marzec 2026 r.", "Faktura za 3.2026 r."],
  ["Faktura za marzec 2026 r.", "Faktura za miesiąc 03.2026 r."],
  ["Faktura za marzec 2026 r.", "Faktura za 03/2026 r."],
  ["Faktura za okres 01–03.2026", "Faktura za okres styczeń–marzec 2026"],
  ["Umowa obowiązuje od marca 2026 r.", "Umowa obowiązuje od 03.2026 r."],
  ["Umowa obowiązuje do marca 2026 r.", "Umowa obowiązuje do 03.2026 r."],
  ["Umowa obowiązuje od marca 2026 r. do maja 2027 r.", "Umowa obowiązuje od 03.2026 r. do 05.2027 r."],
  ["Umowa obowiązuje od marca 2026 r. do maja 2027 r.", "Umowa obowiązuje od III 2026 r. do V 2027 r."],
  ["Składki za I i II 2026 r.", "Składki za styczeń i luty 2026 r."],
  ["Składki za I–III 2026 r.", "Składki za styczeń–marzec 2026 r."],
  ["Faktura 3/2026 dotyczy naprawy.", "Faktura 3/2026 dotyczy naprawy."],
  ["W wersji 3.2026 poprawiono błąd.", "Poprawiono błąd w wersji 3.2026."],
  ["Uchwała Rady z dnia 15 III 2026 r. w sprawie opłat", "Uchwała Rady z 15 marca 2026 r. w sprawie opłat"],
  ["W dniu 15 III 2026 r. odbyło się zebranie.", "Zebranie odbyło się 15 marca 2026 r."],
  ["Zebranie odbyło się w dniach 15 III i 3 IV 2026 r.", "Zebranie odbyło się 15 marca i 3 kwietnia 2026 r."],
  ["Zebrania: 15 II, 15 III i 3 IV 2026 r.", "Zebrania: 15 lutego, 15 marca i 3 kwietnia 2026 r."],
  ["Wniosek złóż po 15 III 2026 r.", "Wniosek złóż po 15 marca 2026 r."],
  ["Nabór kończy się 15 III 2026 r.", "Nabór trwa do 15 marca 2026 r."],
  ["**15 III 2026 r.** zamykamy biuro.", "**15 marca 2026 r.** zamykamy biuro."],
  ["W 2025 i 2026 r. sprzedaż rosła.", "Sprzedaż rosła w 2025 i 2026 r."],
  ["W latach 2025 i 2026 sprzedaż rosła.", "W latach 2025 i 2026 rosła sprzedaż."],
  ["Rozdział III 2 opisuje zasady.", "Zasady opisuje rozdział III 2."],
  ["XV Zjazd odbył się w V 2026 r.", "XV Zjazd odbył się w maju 2026 r."],
  ["W III kwartale 2026 r.", "W trzecim kwartale 2026 r."],
  ["Umowę zawarto dnia 1.I.2026 r.", "Umowę zawarto dnia 1 stycznia 2026 r."],
  ["Umowę zawarto dnia 01.I.2026", "Umowę zawarto dnia 1 stycznia 2026"],
  ["Konstytucja z 2 IV 1997 r.", "Konstytucja z 2 kwietnia 1997 r."],
  ["Bitwa z 15 VII 1410 r.", "Bitwa z 15 lipca 1410 r."],
  ["Umowę podpisano 15 III\n2026 r. w Krakowie.", "Umowę podpisano 15 marca\n2026 r. w Krakowie."],
  ["Umowę podpisano 15\nIII 2026 r. w Krakowie.", "Umowę podpisano 15 marca 2026 r. w Krakowie."],
  ["Przerwa od 24 XII 2025 r. do 2 I 2026 r.", "Przerwa od 24 grudnia 2025 r. do 2 stycznia 2026 r."],
  ["Przerwa 24 XII 2025–2 I 2026 r.", "Przerwa 24 grudnia 2025 – 2 stycznia 2026 r."],
  ["Okres: 1 I–31 XII 2026 r.", "Okres: 1 stycznia – 31 grudnia 2026 r."],
  ["Okres: od 1 I do 31 XII 2026 r.", "Okres: od 1 stycznia do 31 grudnia 2026 r."],
  ["Zgłoszenie z 5 i 6 V 2026 r.", "Zgłoszenie z 5 i 6 maja 2026 r."],
  ["Umowa obowiązuje od III 2026 r.", "Umowa obowiązuje od marca 2026 r."],
  ["Umowa obowiązuje od III 2026 r.", "Umowa obowiązuje od 03.2026 r."],
  ["Zajęcia zaczną się w III 2026 r.", "Zajęcia zaczną się w marcu 2026 r."],
  ["Zajęcia zaczną się w 03.2026 r.", "Zajęcia zaczną się w marcu 2026 r."],
  ["Kurs trwa od X 2025 r. do VI 2026 r.", "Kurs trwa od października 2025 r. do czerwca 2026 r."],
  ["Kurs trwa od X do XII 2026 r.", "Kurs trwa od października do grudnia 2026 r."],
  ["Kurs trwa od X do XII 2026 r.", "Kurs trwa X–XII 2026 r."],
  ["W XI 2026 r. rozliczymy koszty.", "Koszty rozliczymy w listopadzie 2026 r."],
  ["Przed VI 2026 r. złóż wniosek.", "Złóż wniosek przed czerwcem 2026 r."],
  ["Po 06.2026 r. złóż wniosek.", "Złóż wniosek po czerwcu 2026 r."],
  ["Dane za 12.2025 i 01.2026", "Dane za grudzień 2025 i styczeń 2026"],
  ["W latach 2025 i 2026 r. nastąpił wzrost.", "Wzrost nastąpił w latach 2025 i 2026 r."],
  ["Strony 5 i 2026 są puste.", "Puste są strony 5 i 2026."],
  ["Mieszkam przy ul. Słonecznej 15, III piętro.", "Mieszkam przy ul. Słonecznej 15, trzecie piętro."],
  ["Adres: ul. Słoneczna 15 III piętro", "Adres: ul. Słoneczna 15, III piętro"],
  ["Wersja 5.2026 usuwa błąd.", "Błąd usuwa wersja 5.2026."],
  ["Zgłoszenia przyjmujemy od 1 do 15 III 2026 r.", "Zgłoszenia przyjmujemy od 1 do 15 marca 2026 r."],
  ["Zgłoszenia przyjmujemy 1–15 III 2026 r.", "Zgłoszenia przyjmujemy 1–15 marca 2026 r."],
  ["Zgłoszenia przyjmujemy 1–15 III 2026 r.", "Zgłoszenia przyjmujemy od 1 do 15 marca 2026 r."],
  ["Sesje: 5, 12 i 19 V 2026 r.", "Sesje: 5, 12 i 19 maja 2026 r."],
  ["Zebranie 5 V 2026, o 10.00", "Zebranie 5 maja 2026, o 10.00"],
  ["Termin: 15 V 2026", "Termin: 15 maja 2026"],
  ["| 15 V 2026 | Zebranie |", "| 15 maja 2026 | Zebranie |"],
  ["- 15 V 2026 r. – zebranie", "- 15 maja 2026 r. – zebranie"],
  ["Jan Paweł II 2 IV 2005 r. zmarł w Rzymie.", "Jan Paweł II zmarł 2 kwietnia 2005 r. w Rzymie."],
  ["II wojna światowa wybuchła 1 IX 1939 r.", "II wojna światowa wybuchła 1 września 1939 r."],
  ["Rząd powołano 16.X.2023 r.", "Rząd powołano 16 października 2023 r."],
  ["Art. 5 i 2026 wpisów", "Art. 5 i 2026 wpisów"],
  ["W pokoju 15 i 16 r.", "W pokoju 15 i 16 r."],
  ["Ustawa z dnia 17 listopada 1964 r.", "Ustawa z dnia 17 XI 1964 r."],
  ["Nabór trwa do 15 III 2026 r. włącznie.", "Nabór trwa do 15 marca 2026 r. włącznie."],
  ["Najpóźniej 15 III 2026 r. oddaj klucze.", "Oddaj klucze do 15 marca 2026 r."],
  ["Nie później niż 15 III 2026 r. oddaj klucze.", "Oddaj klucze do 15 marca 2026 r."],
];
for (const [a, b] of same)
  test(`ta sama data: ${name(a)} → ${name(b)}`, () => {
    assert.equal(ids(a, b), "");
    assert.equal(ids(b, a), "");
  });

const changed = [
  ["Umowę podpisano 15 III 2026 r.", "Umowę podpisano 15 kwietnia 2026 r.", "DATA"],
  ["Umowę podpisano 15 III 2026 r.", "Umowę podpisano 15 IV 2026 r.", "DATA"],
  ["Umowę podpisano 15 III 2026 r.", "Umowę podpisano 16 III 2026 r.", "DATA"],
  ["Umowę podpisano 15 III 2026 r.", "Umowę podpisano 15 III 2027 r.", "DATA"],
  ["Umowę podpisano 1 I 2026 r.", "Umowę podpisano 1 II 2026 r.", "DATA"],
  ["Umowę podpisano 1 V 2026 r.", "Umowę podpisano 1 X 2026 r.", "DATA"],
  ["Umowę podpisano 15 marca 2026 r.", "Umowę podpisano 15.04.2026 r.", "DATA"],
  ["Wystawa trwa od 15 III do 3 IV 2026 r.", "Wystawa trwa od 15 marca do 3 maja 2026 r.", "DATA"],
  ["Wystawa trwa od 15 III do 3 IV 2026 r.", "Wystawa trwa od 15 lutego do 3 kwietnia 2026 r.", "DATA"],
  ["Wniosek złóż do 15 III 2026 r.", "Wniosek złóż od 15 marca 2026 r.", "GRANICA"],
  ["Wniosek złóż do 15 III 2026 r.", "Wniosek złóż po 15 marca 2026 r.", "GRANICA"],
  ["Zajęcia odbędą się 5 i 12 II 2026 r.", "Zajęcia odbędą się 5 i 12 marca 2026 r.", "DATA"],
  ["Zajęcia odbędą się 5 i 12 II 2026 r.", "Zajęcia odbędą się 5 i 13 lutego 2026 r.", "DATA"],
  ["Faktura za III 2026 r.", "Faktura za kwiecień 2026 r.", "TERMIN"],
  ["W II kwartale 2026 r. sprzedaż wzrosła.", "W III kwartale 2026 r. sprzedaż wzrosła.", "LICZBA"],
  ["Tom II 2026 r. ukazał się w maju.", "Tom III 2026 r. ukazał się w maju.", "LICZBA"],
  ["Dotyczy punktów 5 i 12.", "Dotyczy punktów 5 i 13.", "LICZBA"],
  ["Spotkanie 15 III, godz. 10.00.", "Spotkanie 15 kwietnia, godz. 10.00.", "DATA,LICZBA"],
  ["Faktura za 03.2026 r.", "Faktura za 04.2026 r.", "TERMIN"],
  ["Faktura za 03.2026 r.", "Faktura za 03.2027 r.", "LICZBA"],
  ["Faktura za 03.2026 r.", "Faktura za kwiecień 2026 r.", "TERMIN"],
  ["Faktura za 03/2026", "Faktura za marzec 2027", "LICZBA"],
  ["Faktura za okres 01–03.2026", "Faktura za okres styczeń–kwiecień 2026", "TERMIN"],
  ["Faktura nr 03/2026", "Faktura nr 04/2026", "LICZBA"],
  ["Faktura nr 03/2026", "Faktura za marzec 2026", "LICZBA,TERMIN"],
  ["Umowa obowiązuje od 03.2026 r.", "Umowa obowiązuje do 03.2026 r.", "RELACJA-CZASU"],
  ["Umowa obowiązuje od marca 2026 r.", "Umowa obowiązuje do 03.2026 r.", "RELACJA-CZASU"],
  ["Umowa obowiązuje od III 2026 r.", "Umowa obowiązuje do III 2026 r.", "RELACJA-CZASU"],
  ["Umowa obowiązuje od III 2026 r.", "Umowa obowiązuje od IV 2026 r.", "TERMIN"],
  ["Umowa obowiązuje od III 2026 r.", "Umowa obowiązuje od kwietnia 2026 r.", "TERMIN"],
  ["Składki za I i II 2026 r.", "Składki za styczeń i marzec 2026 r.", "TERMIN"],
  ["Wniosek złóż po 15 III 2026 r.", "Wniosek złóż przed 15 III 2026 r.", "RELACJA-CZASU"],
  ["Wniosek złóż po 15 III 2026 r.", "Wniosek złóż przed 15 marca 2026 r.", "GRANICA"],
  ["Wniosek złóż po 15 III 2026 r.", "Wniosek złóż 15 marca 2026 r.", "GRANICA"],
  ["Wniosek złóż po 15.03.2026 r.", "Wniosek złóż przed 15.03.2026 r.", "RELACJA-CZASU"],
  ["Wniosek złóż po 15.03.2026 r.", "Wniosek złóż przed 15 marca 2026 r.", "GRANICA"],
  ["Wniosek złóż po 15.03.2026 r.", "Wniosek złóż 15.03.2026 r.", "GRANICA"],
  ["Nabór zaczyna się 15 III 2026 r.", "Nabór trwa do 15 marca 2026 r.", "GRANICA"],
  ["Przerwa 24 XII 2025–2 I 2026 r.", "Przerwa 24 grudnia 2025 – 2 lutego 2026 r.", "DATA"],
  ["Umowę podpisano 15 III\n2026 r. w Krakowie.", "Umowę podpisano 15 kwietnia\n2026 r. w Krakowie.", "DATA"],
  ["Umowę podpisano 15\nIII 2026 r. w Krakowie.", "Umowę podpisano 15 maja 2026 r. w Krakowie.", "DATA"],
  ["Spotkanie 15 III 2026 r., raport 16 IV 2026 r.", "Spotkanie 16 IV 2026 r., raport 15 III 2026 r.", "DATA"],
  ["Umowa obowiązuje od III 2026 r.", "Umowa obowiązuje do marca 2026 r.", "RELACJA-CZASU"],
  ["Umowa obowiązuje od III 2026 r.", "Umowa obowiązuje do 03.2026 r.", "RELACJA-CZASU"],
  ["Umowa obowiązuje po III 2026 r.", "Umowa obowiązuje przed marcem 2026 r.", "RELACJA-CZASU"],
  ["Zajęcia zaczną się w III 2026 r.", "Zajęcia zaczną się po marcu 2026 r.", "RELACJA-CZASU"],
  ["Kurs trwa od X 2025 r. do VI 2026 r.", "Kurs trwa od października 2025 r. do lipca 2026 r.", "TERMIN"],
  ["Kurs trwa od X do XII 2026 r.", "Kurs trwa od października do listopada 2026 r.", "TERMIN"],
  ["Zgłoszenia przyjmujemy 1–15 III 2026 r.", "Zgłoszenia przyjmujemy 1–15 kwietnia 2026 r.", "DATA"],
  ["Zgłoszenia przyjmujemy od 1 do 15 III 2026 r.", "Zgłoszenia przyjmujemy do 15 marca 2026 r.", "GRANICA,LICZBA"],
  ["Sesje: 5, 12 i 19 V 2026 r.", "Sesje: 5, 12 i 19 czerwca 2026 r.", "DATA"],
  ["Sesje: 5, 12 i 19 V 2026 r.", "Sesje: 5, 13 i 19 maja 2026 r.", "LICZBA"],
  ["Termin: 15 V 2026", "Termin: 15 marca 2026", "DATA"],
  ["Termin: 15 V 2026", "Termin: 15 VI 2026", "DATA"],
  ["Termin: 15.V.2026", "Termin: 15.IV.2026", "DATA"],
  ["Termin: 15.V.2026", "Termin: 15.04.2026", "DATA"],
  ["Rozdział V 2026", "Rozdział VI 2026", "LICZBA,ODWOLANIE"],
  ["II kwartał 2026 r.", "III kwartał 2026 r.", "LICZBA"],
  ["Dane za 12.2025 i 01.2026", "Dane za grudzień 2025 i luty 2026", "TERMIN"],
  ["Jan Paweł II przyjechał 2 VI 1979 r.", "Jan Paweł I przyjechał 2 VI 1979 r.", "LICZBA"],
  ["Nabór trwa do 15 III 2026 r.", "Nabór trwa od 15 III 2026 r.", "GRANICA"],
  ["Nabór trwa do 15 III 2026 r.", "Nabór trwa od 15 marca 2026 r.", "GRANICA"],
  ["Najpóźniej 15 III 2026 r. oddaj klucze.", "Oddaj klucze po 15 marca 2026 r.", "GRANICA"],
  ["Umowę zawarto 5 I 2026 r.", "Umowę zawarto 5 II 2026 r.", "DATA"],
  ["Umowa obowiązuje od\n03.2026 r.", "Umowa obowiązuje do\n03.2026 r.", "RELACJA-CZASU"],
  ["Umowa obowiązuje od\n03.2026 r.", "Umowa obowiązuje do marca 2026 r.", "RELACJA-CZASU"],
  ["Umowa obowiązuje od\n03.2026 r.", "Umowa obowiązuje od\n04.2026 r.", "TERMIN"],
  ["Wystawa trwa 15 III –\n3 IV 2026 r.", "Wystawa trwa 15 III –\n3 V 2026 r.", "DATA"],
  ["Zebrania: 15 II,\n15 III i 3 IV 2026 r.", "Zebrania: 15 I,\n15 III i 3 IV 2026 r.", "DATA"],
  ["Składki za I i II\n2026 r.", "Składki za I i III\n2026 r.", "TERMIN"],
  ["Tom II\n2026 r. wydano późno.", "Tom III\n2026 r. wydano późno.", "LICZBA"],
  ["Składki za I i II 2026 r.", "Składki za I i II 2025 r.", "LICZBA"],
  ["Dane za 12.2025 i 01.2026", "Dane za 12.2025 i 01.2027", "LICZBA"],
  ["Dane za 12.2025 i 01.2026", "Dane za 12.2024 i 01.2026", "LICZBA"],
  ["Wersja od 3.2024", "Wersja od 4.2024", "TERMIN"],
  ["Faktura 03/2026", "Faktura 04/2026", "LICZBA"],
  ["Faktura 03/2026", "Faktura za marzec 2026", "LICZBA,TERMIN"],
  ["Zapłać do 15 III 2026 r.", "Zapłać 15 III 2026 r.", "GRANICA"],
  ["Zapłać do 15 III 2026 r.", "Zapłać po 15 III 2026 r.", "GRANICA"],
  ["Zebranie 15 III 2026 r. o 10.00", "Zebranie 15 III 2026 r. o 11.00", "GODZINA"],
  ["Zebranie 5 III 2026 r.", "Zebranie 6 III 2026 r.", "DATA"],
  ["Zebranie 5 III 2026 r.", "Zebranie 5 III 2027 r.", "DATA"],
  ["Zebranie 5 III 2026 r.", "Zebranie w III 2026 r.", "DATA,LICZBA,TERMIN"],
  ["Zebranie w III 2026 r.", "Zebranie w III kwartale 2026 r.", "LICZBA,TERMIN"],
  ["Klasa III 2026 r.", "Klasa IV 2026 r.", "LICZBA"],
  ["Grupa 15 III", "Grupa 15 IV", "LICZBA"],
  ["Grupy I i II 2026 r.", "Grupy I i III 2026 r.", "LICZBA"],
];
for (const [a, b, signal] of changed)
  test(`inna data: ${name(a)} → ${name(b)}`, () => {
    assert.equal(ids(a, b), signal);
    assert.notEqual(ids(b, a), "");
  });

test("data w pogrubieniu", () => {
  assert.equal(ids("Umowa trwa od **III 2026 r.** do **V 2026 r.**", "Umowa trwa od **marca 2026 r.** do **maja 2026 r.**", true), "");
  assert.equal(ids("Umowa trwa od **03.2026 r.**", "Umowa trwa od **marca 2026 r.**", true), "");
  assert.equal(ids("Umowa trwa od **03.2026 r.**", "Umowa trwa do **03.2026 r.**", true), "RELACJA-CZASU");
  assert.equal(ids("Umowa trwa od **III 2026 r.**", "Umowa trwa od **kwietnia 2026 r.**", true), "TERMIN");
  assert.equal(ids("Złóż wniosek do **15 III 2026 r.**", "Złóż wniosek do **15 marca 2026 r.**", true), "");
  assert.equal(ids("Faktura za **III 2026 r.**", "Faktura za **marzec 2026 r.**", true), "");
  assert.equal(ids("Złóż wniosek do **15 III 2026 r.**", "Złóż wniosek do **15 kwietnia 2026 r.**", true), "DATA");
});

test("numer miesiąca", () => {
  assert.equal(romanMonth("iii"), 3);
  assert.equal(romanMonth("XII"), 12);
  assert.equal(romanMonth("XIII"), 0);
});

test("miesiąc zapisany liczbą stoi po przyimku albo w zakresie", () => {
  const read = (text) => monthNumbers(text).map(x => [x.month + 1, x.year].filter(Boolean).join("/"));
  assert.deepEqual(read("za I i II 2026 r."), ["1", "2"]);
  assert.deepEqual(read("od X do XII 2026 r."), ["10", "12"]);
  assert.deepEqual(read("I–III 2026 r."), ["1", "3"]);
  assert.deepEqual(read("za 12.2025 i 01.2026"), ["12/2025", "1/2026"]);
  assert.deepEqual(read("za okres 01–03.2026"), ["1", "3/2026"]);
  for (const text of ["Faktura 03/2026", "Wersja 3.2026", "tom II 2026 r.", "II kwartał 2026 r.", "15 III 2026 r.", "za 15.03.2026", "za 13.2026"])
    assert.deepEqual(read(text), [], text);
});

test("czytnik liczb pomija miesiąc, a zostawia numer", () => {
  assert.deepEqual([...romanPlaces("15 III 2026 r.")], [3]);
  assert.deepEqual([...romanPlaces("15 II i 3 IV 2026 r.")], [3, 10]);
  for (const text of ["Grupa 15 III", "II kwartał 2026 r.", "5 i 2026 wpisów", "tom III"]) assert.equal(romanPlaces(text).size, 0, text);
});

test("data przecięta końcem wiersza", () => {
  for (const [tail, head] of [["Umowa z 15 III", "2026 r."], ["Umowa z 15", "III 2026 r."], ["Składki za I i II", "2026 r."], ["Składki za", "III 2026 r."], ["Zebrania: 15 II,", "15 III 2026 r."]])
    assert.equal(splitDate(tail, head), true, tail + " / " + head);
  for (const [tail, head] of [["Tom II", "2026 r."], ["Umowa z 15 marca", "2026 r."], ["Punkt 15", "Zasady"]])
    assert.equal(splitDate(tail, head), false, tail + " / " + head);
  assert.deepEqual(openDates("Zebrania: 15 II, 15 III 2026 r.", "Zebrania: 15 II,").map(m => m[0]), ["15 II"]);
  assert.deepEqual(openDates("Zebranie 15 II 2026 r.", "Zebranie 15 II 2026 r."), []);
  assert.equal(startsWithDigitalMonth("03.2026 r."), true);
  assert.equal(startsWithDigitalMonth("03.2026-15"), false);
});

// V8 nie optymalizuje wyrażeń dłuższych niż 20 480 znaków, a wtedy audyt długich wierszy na Node 20 i 22 trwa trzy razy dłużej.
test("wspólny wzorzec audytu mieści się w granicy optymalizacji V8", () => assert.ok(patternSize <= 20480, String(patternSize)));
