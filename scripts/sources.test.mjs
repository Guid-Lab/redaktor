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

// Ustalenie nazwane rzeczownikiem: po usunięciu źródła zostaje sam fakt.
for (const [a, b, shown] of [
  ["Badanie wykazało spadek sprzedaży.", "Sprzedaż spadła.", "Badanie wykazało"],
  ["Raport wykazał spadek sprzedaży o 5%.", "Sprzedaż spadła o 5%.", "Raport wykazał"],
  ["Z badania wynika spadek sprzedaży.", "Sprzedaż spadła.", "Z badania"],
  ["Z raportu NIK wynika wzrost kosztów.", "Koszty wzrosły.", "Z raportu NIK"],
  ["Z analizy wynikała potrzeba zmian.", "Zmiany były potrzebne.", "Z analizy"],
  ["Dane GUS pokazują wzrost bezrobocia.", "Bezrobocie wzrosło.", "Dane GUS pokazują"],
  ["Wyniki badań pokazują spadek zachorowań.", "Zachorowań jest mniej.", "Wyniki badań pokazują"],
  ["Analiza potwierdziła wyciek danych.", "Dane wyciekły.", "Analiza potwierdziła"],
  ["Kontrola NIK wykazała nieprawidłowości w przetargu.", "W przetargu były nieprawidłowości.", "Kontrola NIK wykazała"],
  ["Audyt ujawnił luki w zabezpieczeniach.", "W zabezpieczeniach są luki.", "Audyt ujawnił"],
  ["Pomiary potwierdziły przekroczenie normy hałasu.", "Norma hałasu jest przekroczona.", "Pomiary potwierdziły"],
  ["Test wykazał błąd w module płatności.", "W module płatności jest błąd.", "Test wykazał"],
  ["Sondaż wskazuje na spadek poparcia dla rządu.", "Poparcie dla rządu spada.", "Sondaż wskazuje"],
  ["Autorzy wskazują na wzrost cen.", "Ceny wzrosły.", "Autorzy wskazują"],
  ["Eksperci wskazują na ryzyko recesji.", "Grozi nam recesja.", "Eksperci wskazują"],
  ["Analiza wykazała błędy. Poprawiliśmy je.", "Znaleźliśmy błędy i je poprawiliśmy.", "Analiza wykazała"],
]) test("usunięte źródło ustalenia: " + a, () => {
  for (const markdown of [true, false]) {
    assert.deepEqual(sources(a, b, markdown).map(c => [c.before?.frag, c.after]), [[shown, null]]);
    assert.deepEqual(sources(b, a, markdown).map(c => [c.before, c.after?.frag]), [[null, shown]]);
    assert.deepEqual(sources(a, a, markdown), []);
  }
});

test("ustalenie przypisane innemu źródłu", () => {
  const found = sources("Raport wykazał spadek sprzedaży.", "Według prezesa sprzedaż spadła.");
  assert.deepEqual(found.map(c => [c.before?.frag, c.after?.frag]), [["Raport wykazał", "Według prezesa"]]);
});

test("zgłoszenie źródła kończy się na jego nazwie", () => {
  for (const [a, shown] of [
    ["Z badania wynika, że sprzedaż spadła.", "Z badania"],
    ["Z raportu NIK wynika, że koszty wzrosły.", "Z raportu NIK"],
  ]) assert.deepEqual(sources(a, "Tak jest.").map(c => c.before?.frag), [shown]);
});

// To samo ustalenie w innym zapisie: źródło zostało w zdaniu.
for (const [a, b] of [
  ["Badanie wykazało spadek sprzedaży.", "Badanie wykazało, że sprzedaż spadła."],
  ["Badania wykazały spadek sprzedaży.", "Według badań sprzedaż spadła."],
  ["Z raportu wynika wzrost kosztów.", "Raport wskazuje wzrost kosztów."],
  ["Raport wskazuje na wzrost kosztów.", "Z raportu wynika, że koszty wzrosły."],
  ["Raport wykazał spadek sprzedaży.", "Jak wykazał raport, sprzedaż spadła."],
  ["Dane pokazują wzrost bezrobocia.", "Z danych wynika, że bezrobocie rośnie."],
  ["Analiza wykazała błędy w kodzie.", "W analizie znaleźliśmy błędy w kodzie."],
  ["Kontrola wykazała braki.", "Podczas kontroli stwierdzono braki."],
  ["Audyt wykazał luki w zabezpieczeniach.", "Audytorzy znaleźli luki w zabezpieczeniach."],
  ["Opinia biegłego potwierdziła wersję świadka.", "Biegły potwierdził wersję świadka."],
  ["Badanie wykazało skuteczność leku.", "Lek jest skuteczny, co wykazało badanie."],
  ["Wyniki testów pokazują stabilność systemu.", "Testy pokazały, że system jest stabilny."],
  ["Pomiar wykazał przekroczenie normy.", "Pomiary wykazały przekroczenie normy."],
  ["Badanie wykazało spadek sprzedaży. Badanie trwało rok.", "Badanie trwało rok i wykazało spadek sprzedaży."],
]) test("to samo źródło ustalenia: " + a + " → " + b, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(sources(x, y, markdown), [], x + " → " + y);
});

// Czasownik „wskazuje”, „pokazuje” albo „wykazał” nie zawsze podaje ustalenie.
for (const [a, b] of [
  ["Regulamin wskazuje termin zwrotu.", "Termin zwrotu jest w regulaminie."],
  ["Artykuł 5 wskazuje termin zapłaty.", "Termin zapłaty podaje artykuł 5."],
  ["Kierownik wskazał termin spotkania.", "Kierownik podał termin spotkania."],
  ["Świadek wskazał sprawcę.", "Sprawcę wskazał świadek."],
  ["Lekarz stwierdził złamanie ręki.", "Lekarz rozpoznał złamanie ręki."],
  ["Z umowy wynika obowiązek zapłaty.", "Umowa nakłada obowiązek zapłaty."],
  ["Z informacji wynika termin dostawy.", "Informacje podają termin dostawy."],
  ["Mapa pokazuje trasę przejazdu.", "Trasa przejazdu jest na mapie."],
  ["Ekran pokazuje stan konta.", "Stan konta widać na ekranie."],
  ["Strzałka wskazuje na wyjście.", "Wyjście pokazuje strzałka."],
  ["System wykazał błąd logowania.", "Wystąpił błąd logowania."],
  ["Raport pokazał się w piątek.", "Raport wyszedł w piątek."],
  ["Kierownik pokazał dane klientowi.", "Kierownik pokazał klientowi dane."],
  ["Protokół potwierdza odbiór towaru.", "Odbiór towaru potwierdza protokół."],
  ["Wykonawca wykazał doświadczenie w budowie dróg.", "Wykonawca udokumentował doświadczenie w budowie dróg."],
  ["Raport zawiera dane o sprzedaży.", "Dane o sprzedaży są w raporcie."],
  ["Sprawdź wyniki. Pokazują postęp prac.", "Sprawdź wyniki, bo pokazują postęp prac."],
]) test("to nie jest źródło ustalenia: " + a, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(sources(x, y, markdown), [], x + " → " + y);
});

test("długi tekst z ustaleniami nie spowalnia odczytu", () => {
  const rows = suffix => Array.from({ length: 1000 }, (_, i) => "Badanie numer " + i + " wykazało spadek sprzedaży" + suffix + ".");
  const changes = [], before = clock();
  compareSources([rows(""), rows(" w sklepach")], changes);
  assert.ok(clock() - before < 3000);
  assert.deepEqual(changes, []);
});

// Ten sam mówiący w innej składni: czasownik wypowiedzi zostaje w tekście poza innym źródłem.
for (const [a, b] of [
  ["Przyznał się do winy.", "Przyznał, że jest winny."],
  ["Przyznał się do błędu.", "Przyznał, że popełnił błąd."],
  ["Obawia się spadku cen.", "Obawia się, że ceny spadną."],
  ["Ostrzegał przed burzą.", "Ostrzegał, że nadchodzi burza."],
  ["Zapewnił o wsparciu.", "Zapewnił, że nas wesprze."],
  ["Podkreślił znaczenie umowy.", "Podkreślił, że umowa jest ważna."],
]) test("ta sama wypowiedź w innej składni: " + a, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(sources(x, y, markdown), [], x + " → " + y);
});

for (const [a, b] of [
  ["Przyznał, że jest winny.", "Jest winny."],
  ["Przyznał, że jest winny. Przyznał też, że kłamał.", "Przyznał, że jest winny. Kłamał."],
  ["Twierdzi, że jest niewinny. Twierdzi też, że go pobito.", "Twierdzi, że jest niewinny. Pobito go."],
  ["Jan przyznał się do winy.", "Piotr przyznał, że jest winny."],
]) test("wypowiedź bez czasownika w drugiej wersji: " + a, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.ok(sources(x, y, markdown).length > 0, x + " → " + y);
});
