import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { clock } from "./cpu-clock.mjs";

const ids = (a, b, markdown = true) => audit(a, b, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const title = (a, b) => a.replaceAll("\n", " / ") + " → " + b.replaceAll("\n", " / ");

for (const [a, b] of [
  ["Pisz na _biuro@firma.pl_ w tej sprawie.", "Pisz na biuro@firma.pl w tej sprawie."],
  ["Pisz na __biuro@firma.pl__ w tej sprawie.", "Pisz na biuro@firma.pl w tej sprawie."],
  ["Pisz na *biuro@firma.pl* w tej sprawie.", "Pisz na biuro@firma.pl w tej sprawie."],
  ["Pisz na **biuro@firma.pl** w tej sprawie.", "Pisz na biuro@firma.pl w tej sprawie."],
  ["Pisz na ***biuro@firma.pl***.", "Pisz na biuro@firma.pl."],
  ["Pisz na _biuro@firma.pl_.", "Pisz na **biuro@firma.pl**."],
  ["Kontakt: _biuro@firma.pl lub sklep@firma.pl_", "Kontakt: biuro@firma.pl lub sklep@firma.pl"],
  ["_Kontakt: biuro@firma.pl_", "Kontakt: biuro@firma.pl"],
  ["Strona: _https://firma.pl/a_", "Strona: https://firma.pl/a"],
  ["Strona: *https://firma.pl/a*", "Strona: https://firma.pl/a"],
  ["Strona: **https://firma.pl/a**", "Strona: https://firma.pl/a"],
  ["Strona: **https://firma.pl/a**.", "Strona: https://firma.pl/a."],
  ["Strona: **https://firma.pl/a.**", "Strona: https://firma.pl/a."],
  ["**Strona: https://firma.pl/a**", "Strona: https://firma.pl/a"],
  ["_Strona: https://firma.pl/a_", "Strona: https://firma.pl/a"],
  ["Strona: **www.firma.pl**", "Strona: www.firma.pl"],
  ["Strona: _www.firma.pl_, czynna całą dobę.", "Strona: www.firma.pl, czynna całą dobę."],
  ["Pisz na _jan_nowak@firma.pl_ dziś.", "Pisz na jan_nowak@firma.pl dziś."],
  ["Pisz na [_biuro@firma.pl_](mailto:biuro@firma.pl).", "Pisz na [biuro@firma.pl](mailto:biuro@firma.pl)."],
  ["Strona (_https://firma.pl/a_).", "Strona (https://firma.pl/a)."],
  ["Strona (https://firma.pl/a) działa.", "Strona https://firma.pl/a działa."],
  ["Pisz na <biuro@firma.pl>.", "Pisz na biuro@firma.pl."],
  ["Strona: <https://firma.pl/a>", "Strona: https://firma.pl/a"],
  ["Pisz na biuro@firma.pl.", "Na adres biuro@firma.pl pisz."],
  ["- **E-mail:** biuro@firma.pl", "- E-mail: biuro@firma.pl"],
  ["- **E-mail: biuro@firma.pl**", "- **E-mail:** biuro@firma.pl"],
  ["| **biuro@firma.pl** | 5 zł |\n|---|---|", "| biuro@firma.pl | 5 zł |\n|---|---|"],
]) test("wyróżnienie, nawias i kropka nie należą do adresu, bez zmiany treści: " + title(a, b), () => assert.deepEqual(ids(a, b), []));

for (const [a, b] of [
  ["Pisz na jan_nowak@firma.pl dziś.", "Pisz na jannowak@firma.pl dziś."],
  ["Pisz na _biuro@firma.pl dziś.", "Pisz na biuro@firma.pl dziś."],
  ["Strona: https://firma.pl/a_", "Strona: https://firma.pl/a"],
  ["Strona: https://firma.pl/a*", "Strona: https://firma.pl/a"],
  ["Pisz na _biuro@firma.pl_.", "Pisz na _sklep@firma.pl_."],
  ["Strona: _https://firma.pl/a_", "Strona: _https://firma.pl/b_"],
  ["Strona: **https://firma.pl/a**", "Strona: https://firma.pl/b"],
  ["Ważne _słowo_ i https://firma.pl/a_", "Ważne _słowo_ i https://firma.pl/a"],
  ["Pisz na _biuro@firma.pl i _sklep@firma.pl", "Pisz na biuro@firma.pl i sklep@firma.pl"],
  ["Strona: https://pl.wikipedia.org/wiki/A_B", "Strona: https://pl.wikipedia.org/wiki/AB"],
]) test("wyróżnienie, nawias i kropka nie należą do adresu, inna treść: " + title(a, b), () => assert.notDeepEqual(ids(a, b), []));

for (const [a, b] of [
  ["Strona: https://firma.pl/", "Strona: https://firma.pl"],
  ["Strona: HTTPS://Firma.pl/a", "Strona: https://firma.pl/a"],
  ["Pisz na Biuro@Firma.pl.", "Pisz na biuro@firma.pl."],
  ["Firma.pl to nasz sklep.", "Nasz sklep to firma.pl."],
  ["Wejdź na firma.pl/oferta i zamów.", "Zamów na firma.pl/oferta."],
  ["Wyślij umowa.pdf do piątku.", "Umowa.pdf wyślij do piątku."],
  ["Wyślij plik PDF do piątku.", "Do piątku wyślij plik w formacie PDF."],
  ["To koniec.No tak.", "To koniec. No tak."],
  ["Wersja 2.0 w m.in. Łodzi.", "Wersja 2.0 m.in. w Łodzi."],
  ["Wejdź na [firma.pl](https://firma.pl).", "Wejdź na [naszą stronę](https://firma.pl)."],
  ["Wejdź na [firma.pl](https://www.firma.pl/).", "Wejdź na [stronę firmy](https://www.firma.pl/)."],
  ["Pobierz [umowa.pdf](pliki/umowa.pdf).", "Pobierz [umowę](pliki/umowa.pdf)."],
  ["Pobierz [umowę](pliki/umowa.pdf).", "Pobierz [umowa.pdf](pliki/umowa.pdf)."],
  ["Plik `umowa.pdf` wyślij dziś.", "Dziś wyślij plik `umowa.pdf`."],
  ["Wersja 2.0 w m.in. Łodzi.", "Wersja 2.0 m.in. w Łodzi."],
  ["Działamy w 12 m.in. dużych miastach.", "Działamy w 12 miastach, m.in. dużych."],
  ["Zbudowano w Node.js i ASP.NET.", "Powstało w Node.js i ASP.NET."],
  ["Używamy Node.js.", "Korzystamy z Node.js."],
  ["Zobacz plik „umowa.pdf”.", "Plik „umowa.pdf” zobacz."],
  ["Plik \"umowa.pdf\" wyślij.", "Wyślij plik „umowa.pdf”."],
  ["Pliki: a.pdf, b.pdf.", "Pliki a.pdf i b.pdf."],
  ["Pliki *.pdf usuń.", "Usuń pliki *.pdf."],
  ["Pobierz umowa.pdf (2 MB).", "Umowa.pdf (2 MB) jest do pobrania."],
  ["Napisz do nas: firma.pl/kontakt.", "Napisz do nas na firma.pl/kontakt!"],
  ["Zapytaj dostawcę np. Allegro.pl.", "Zapytaj dostawcę, np. Allegro.pl."],
  ["Tak.Nie wiem.", "Tak. Nie wiem."],
  ["Wejdź na firma.pl.", "Wejdź na **firma.pl**."],
]) test("adres i nazwa pliku, bez zmiany treści: " + title(a, b), () => assert.deepEqual(ids(a, b), []));

for (const [a, b] of [
  ["Wejdź na sklep.firma.pl.", "Wejdź na firma.pl."],
  ["Strona: https://firma.pl/A", "Strona: https://firma.pl/a"],
  ["Pisz na biuro@firma.pl.", "Pisz na adres firmy."],
  ["Strona: https://firma.pl/a", "Strona: https://firma.pl/a/b"],
  ["Strona: http://firma.pl", "Strona: https://firma.pl"],
  ["Plik umowa.pdf wyślij mailem.", "Plik umowa.docx wyślij mailem."],
  ["Wejdź na gov.pl.", "Wejdź na biznes.gov.pl."],
  ["Aplikacja Firma.pl działa.", "Aplikacja Firma.com działa."],
  ["Wejdź na firma.pl/oferta.", "Wejdź na firma.pl/cennik."],
  ["Pobierz docs/plan.md.", "Pobierz docs/opis.md."],
  ["Otwórz raport_2024.xlsx.", "Otwórz raport_2025.xlsx."],
  ["Zajrzyj na firma.pl.", "Zajrzyj na naszą stronę."],
  ["Wejdź na [firma.pl](https://firma.pl).", "Wejdź na [firma.com](https://firma.pl)."],
  ["Wejdź na [firma.pl](https://inna.pl).", "Wejdź na [naszą stronę](https://inna.pl)."],
  ["Plik „umowa.pdf” wyślij.", "Wyślij plik „umowa.docx”."],
  ["Wyślij raport_2024.xlsx.", "Wyślij raport.xlsx."],
  ["Pobierz umowa.pdf (2 MB).", "Pobierz umowę.pdf (3 MB)."],
  ["Formularz jest na gov.pl/wniosek.", "Formularz jest na gov.pl/podanie."],
  ["Wejdź na firma.pl.", "Wejdź na firma.com."],
  ["Wejdź na firma.pl.", "Wejdź na www.firma.pl."],
]) test("adres i nazwa pliku, inna treść: " + title(a, b), () => assert.notDeepEqual(ids(a, b), []));

for (const [a, b] of [
  ["Plik \"umowa\" wyślij.", "Plik „umowa” wyślij."],
  ["Powiedział: \"Idę.\"", "Powiedział: „Idę”."],
  ["Powiedział: \"Idę\", po czym wyszedł.", "Powiedział „Idę”, po czym wyszedł."],
  ["Firma “ABC” działa.", "Firma „ABC” działa."],
  ["Firma «ABC» działa.", "Firma „ABC” działa."],
  ["Tytuł \"Powieść «Lalka»\" jest dobry.", "Tytuł „Powieść «Lalka»” jest dobry."],
  ["Koszt to \"15 zł\" za sztukę.", "Koszt to „15 zł” za sztukę."],
  ["Piosenka \"Don't stop\" gra.", "Piosenka „Don’t stop” gra."],
  ["> Cytat \"ważny\" tu.", "> Cytat „ważny” tu."],
  ["Tekst *\"ważny\"* tu.", "Tekst *„ważny”* tu."],
  ["\"Zażółć\", \"gęślą\" i \"jaźń\" to słowa.", "„Zażółć”, „gęślą” i „jaźń” to słowa."],
]) test("znaki cudzysłowu, bez zmiany treści: " + title(a, b), () => assert.deepEqual(ids(a, b), []));

for (const [a, b] of [
  ["Powiedział: \"Idę.\"", "Powiedział: „Nie idę”."],
  ["Powiedział: \"Idę?\"", "Powiedział: „Idę”."],
  ["Powiedział: \"Idę.\"", "Powiedział: „Idę!”."],
  ["Plik \"umowa\" wyślij.", "Plik „aneks” wyślij."],
  ["Plik \"Umowa\" wyślij.", "Plik „umowa” wyślij."],
  ["Wersja \"5-10\" działa.", "Wersja „510” działa."],
]) test("znaki cudzysłowu, inna treść: " + title(a, b), () => assert.notDeepEqual(ids(a, b), []));

for (const [a, b] of [
  ["Zadzwoń: +48 22 123 45 67.", "Zadzwoń: +48 221234567."],
  ["Zadzwoń: 22 123 45 67.", "Zadzwoń: 22 123-45-67."],
  ["Zadzwoń: (22) 123 45 67.", "Zadzwoń: 22 123 45 67."],
  ["Zadzwoń: 600 100 200.", "Zadzwoń: 600-100-200."],
  ["Zadzwoń: 600100200.", "Zadzwoń: 600 100 200."],
  ["Zadzwoń: 600100200.", "Zadzwoń: 600-100-200."],
  ["Zadzwoń: +48600100200.", "Zadzwoń: +48 600 100 200."],
  ["Zadzwoń: 0048 600 100 200.", "Zadzwoń: +48 600 100 200."],
  ["Zadzwoń: 801 10 20 30.", "Zadzwoń: 801-10-20-30."],
  ["Konto: 12 3456 7890 1234 5678 9012 3456.", "Konto: 12345678901234567890123456."],
  ["Konto: PL12 3456 7890 1234 5678 9012 3456.", "Konto: PL12345678901234567890123456."],
  ["NIP: 123-456-78-90.", "NIP: 1234567890."],
  ["NIP: 123-45-67-890.", "NIP 1234567890."],
  ["NIP: 123 456 78 90.", "NIP: 123-456-78-90."],
  ["Zapłać 123 456 789 zł.", "Zapłać 123456789 zł."],
  ["Infolinia 800 100 100 (bezpłatna).", "Bezpłatna infolinia: 800 100 100."],
  ["REGON: 123456789.", "REGON 123 456 789."],
  ["PESEL: 44051401359.", "PESEL 44051401359."],
  ["Termin 2024-05-12 mija.", "2024-05-12 mija termin."],
  ["ISBN 978-83-01-12345-6.", "ISBN 9788301123456."],
]) test("numery podzielone na grupy, bez zmiany treści: " + title(a, b), () => assert.deepEqual(ids(a, b), []));

for (const [a, b] of [
  ["Zadzwoń: 22 123 45 67.", "Zadzwoń: 22 123 45 76."],
  ["Zadzwoń: +48 22 123 45 67.", "Zadzwoń: +49 22 123 45 67."],
  ["Konto: 12 3456 7890 1234 5678 9012 3456.", "Konto: 12345678901234567890123465."],
  ["NIP: 123-456-78-90.", "NIP: 1234567809."],
  ["Zadzwoń: 600-100-200.", "Zadzwoń: 600 100 201."],
  ["Zapłać 22 123 zł i 45 67 razy.", "Zapłać 22 124 zł i 45 67 razy."],
  ["Punkty 12 345 67 89 razem.", "Punkty 12 345 67 88 razem."],
  ["Lata 2020-2021.", "Lata 2020-2022."],
  ["ISBN 978-83-01-12345-6.", "ISBN 978-83-01-12345-7."],
]) test("numery podzielone na grupy, inna treść: " + title(a, b), () => assert.notDeepEqual(ids(a, b), []));

for (const [a, b] of [
  ["Zadzwoń pod numer 22 123 45 67 dziś.", "Dziś zadzwoń pod numer 22 123 45 67."],
  ["Zadzwoń pod numer 5 dziś.", "Dziś zadzwoń pod numer 5."],
  ["Zapłać 50 zł dziś.", "Dziś zapłać 50 zł."],
  ["Zapłać 50 zł jutro.", "Jutro zapłać 50 zł."],
  ["Wyślij 3 listy jutro.", "Jutro wyślij 3 listy."],
  ["Kupiliśmy 3 bilety wczoraj.", "Wczoraj kupiliśmy 3 bilety."],
  ["Pisz na a@b.pl dziś.", "Dziś pisz na a@b.pl."],
  ["Spotkanie w sali 5 zaczyna się jutro.", "Jutro spotkanie zaczyna się w sali 5."],
  ["Zgłoś się do pokoju 12 jutro.", "Jutro zgłoś się do pokoju 12."],
  ["Zgłoś się jutro do pokoju 12.", "Do pokoju 12 zgłoś się jutro."],
]) test("numer przy nazwie w innym szyku, bez zmiany treści: " + title(a, b), () => assert.deepEqual(ids(a, b), []));

for (const [a, b] of [
  ["Zgłoś się jutro do pokoju 12.", "Zgłoś się jutro do pokoju 13."],
  ["W sali 5 jest 12 osób.", "W sali 12 jest 5 osób."],
  ["Z pokoju 5 do sali 12 idź jutro.", "Jutro idź z pokoju 12 do sali 5."],
  ["Z peronu 5 idź jutro na peron 12.", "Jutro z peronu 12 idź na peron 5."],
  ["Pod numerem 5 mieszka 12 rodzin.", "Pod numerem 12 mieszka 5 rodzin."],
  ["Numer 5 wygrał 12 razy.", "Numer 12 wygrał 5 razy."],
]) test("numer przy nazwie w innym szyku, inna treść: " + title(a, b), () => assert.notDeepEqual(ids(a, b), []));

// Jedna zmieniona cyfra w numerze to jedna uwaga z całym numerem.
test("zmieniony numer telefonu i konta: jedna uwaga", () => {
  const read = (a, b) => audit(a, b).changes.map(c => [c.id, c.before.frag, c.after.frag]);
  assert.deepEqual(read("Zadzwoń: 22 123 45 67.", "Zadzwoń: 22 123-45-76."), [["LICZBA", "22 123 45 67", "22 123-45-76"]]);
  assert.deepEqual(read("Konto: 12 3456 7890 1234 5678 9012 3456.", "Konto: 12345678901234567890123465."),
    [["LICZBA", "12 3456 7890 1234 5678 9012 3456", "12345678901234567890123465"]]);
});

test("zmieniona domena, plik i cytat: miejsce w obu wersjach", () => {
  const read = (a, b) => audit(a, b).changes.map(c => [c.id, c.before.frag, c.after.frag, c.after.column]);
  assert.deepEqual(read("Wejdź na firma.pl.", "Wejdź na firma.com."), [["ADRES", "firma.pl", "firma.com", 10]]);
  assert.deepEqual(read("Pobierz umowa.pdf.", "Pobierz umowa.docx."), [["ADRES", "umowa.pdf", "umowa.docx", 9]]);
  assert.deepEqual(read("Plik \"umowa\" wyślij.", "Plik „aneks” wyślij."), [["CYTAT", "\"umowa\"", "„aneks”", 6]]);
});

test("zwykły tekst bez Markdown: te same granice adresu", () => {
  assert.deepEqual(ids("Strona (https://firma.pl/a).", "Strona: https://firma.pl/a.", false), []);
  assert.deepEqual(ids("Pisz na biuro@firma.pl.", "Pisz na biuro@firma.com.", false), ["ADRES"]);
});

test("czas rośnie liniowo przy wielu adresach, numerach i cudzysłowach", () => {
  for (const part of ["**https://firma.pl/a** ", "firma.pl/a) ", "a.", "[firma.pl ", "22 123 45 67 ", "12 3456 7890 ", "\"a.\" ", "www.a.pl_* "]) {
    const text = part.repeat(3000), start = clock();
    audit(text, text + "x", { markdown: [true, true] });
    const time = clock() - start;
    assert.ok(time < 9000, JSON.stringify(part) + " " + Math.round(time));
  }
});
