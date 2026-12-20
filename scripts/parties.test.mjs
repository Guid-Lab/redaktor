import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { clock } from "./cpu-clock.mjs";

const all = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes;
const parties = (x, y) => all(x, y).filter((c) => c.id === "STRONA");
const title = (a, b) => a.replaceAll("\n", " / ") + " → " + b.replaceAll("\n", " / ");

// Inna strona umowy, rola albo grupa osób. Jedna zamiana to jeden sygnał.
for (const [a, b] of [
  ["Rodzic odbiera dziecko.", "Nauczyciel odbiera dziecko."],
  ["Samochód odbiera posiadacz.", "Samochód odbiera właściciel."],
  ["Głosują obywatele Polski.", "Głosują mieszkańcy Polski."],
  ["Składkę płacą członkowie klubu.", "Składkę płacą organizatorzy klubu."],
  ["Nagrodę odbiera laureat.", "Nagrodę odbiera organizator."],
  ["Za rower odpowiada wypożyczający.", "Za rower odpowiada właściciel."],
  ["Termin wyznacza sąd.", "Termin wyznacza powód."],
  ["Dane przetwarza administrator.", "Dane przetwarza użytkownik."],
  ["Za szkody odpowiada przewoźnik.", "Za szkody odpowiada nadawca."],
  ["Reklamację składa się u sprzedawcy.", "Reklamację składa się u producenta."],
  ["Szkolenie dla pracowników zaczyna się o 9.", "Szkolenie dla klientów zaczyna się o 9."],
  ["Lek dla dzieci.", "Lek dla dorosłych."],
  ["Bilety dla studentów kosztują 10 zł.", "Bilety dla seniorów kosztują 10 zł."],
  ["Wniosek rodzica", "Wniosek nauczyciela"],
  ["Prawa konsumenta.", "Prawa przedsiębiorcy."],
  ["Dane pacjenta przekazujemy lekarzowi.", "Dane lekarza przekazujemy pacjentowi."],
  ["Klient płaci, a sprzedawca wydaje towar.", "Sprzedawca płaci, a klient wydaje towar."],
  ["Zgoda klienta na wniosek sprzedawcy.", "Zgoda sprzedawcy na wniosek klienta."],
  ["Lek jest przeznaczony dla kobiet.", "Lek jest przeznaczony dla mężczyzn."],
  ["Paczkę odebrał syn adresata.", "Paczkę odebrała córka adresata."],
  ["Decyzję wydaje wójt.", "Decyzję wydaje starosta."],
  ["Skargę wnosi się do wojewody.", "Skargę wnosi się do ministra."],
  ["Bilety ulgowe przysługują uczniom i studentom.", "Bilety ulgowe przysługują uczniom i emerytom."],
  ["Faktury dla klientów wysyłamy w piątki.", "Faktury dla dostawców wysyłamy w piątki."],
  ["Przekaż klucze sąsiadowi.", "Przekaż klucze właścicielowi."],
  ["Umowę podpisują rodzice.", "Umowę podpisują uczniowie."],
  ["Ubezpieczyciel zwraca koszty leczenia.", "Poszkodowany zwraca koszty leczenia."],
  ["Pytania uczestników zbiera moderator.", "Pytania uczestników zbiera prelegent."],
  ["Opinię wydaje psycholog.", "Opinię wydaje lekarz."],
  ["Praca dla kierowców.", "Praca dla kucharzy."],
  ["Zdjęcie zrobił mąż.", "Zdjęcie zrobiła żona."],
  ["Siostra pacjenta odebrała wyniki.", "Brat pacjenta odebrał wyniki."],
  ["O wypadku zawiadamia kierownik.", "O wypadku zawiadamia poszkodowany."],
  ["Odszkodowanie wypłaca ubezpieczyciel sprawcy.", "Odszkodowanie wypłaca ubezpieczyciel poszkodowanego."],
  ["- klucze dla najemcy\n- pilot dla właściciela", "- klucze dla najemcy\n- pilot dla zarządcy budynku i ochrony"],
  ["Uwagi pacjentów przekazujemy dyrektorowi.", "Uwagi lekarzy przekazujemy dyrektorowi."],
  ["Dzieci do lat 7 jadą bezpłatnie. Seniorzy płacą połowę.", "Dzieci do lat 7 jadą bezpłatnie. Studenci płacą połowę."],
  ["Umowa między najemcą a zarządcą.", "Umowa między najemcą a urzędnikiem."],
  ["Umowa najemcy z wynajmującym.", "Umowa najemcy z zarządcą."],
  ["Skierowanie wystawia dentysta.", "Skierowanie wystawia weterynarz."],
  ["Remont opłaca właściciel budynku.", "Remont opłaca zarządca budynku."],
  ["Dane przekazujemy kurierowi.", "Dane przekazujemy operatorowi."],
  ["Rabat dla studentów.", "Rabat dla seniorów."],
  ["Wejście dla pracowników.", "Wejście dla gości."],
  ["Instrukcja dla administratora.", "Instrukcja dla użytkownika."],
  ["Zaproszenie dla rodziców.", "Zaproszenie dla nauczycieli."],
  ["Powód wnosi o oddalenie apelacji pozwanego.", "Świadek wnosi o oddalenie apelacji pozwanego."],
]) {
  test(`Inna strona: ${title(a, b)}`, () => assert.deepEqual(all(a, b).map((c) => c.id), ["STRONA"]));
}

// Tę samą zamianę zgłosił już dokładniejszy sygnał, więc STRONA jej nie powtarza.
for (const [a, b] of [
  ["Wykonawca dostarczy dokumentację w terminie 7 dni.", "Zamawiający dostarczy dokumentację w terminie 7 dni."],
  ["Najemca opłaca media.", "Wynajmujący opłaca media."],
  ["Koszty naprawy ponosi Sprzedawca.", "Koszty naprawy ponosi Kupujący."],
  ["Zleceniobiorca może wypowiedzieć umowę.", "Zleceniodawca może wypowiedzieć umowę."],
  ["Pracodawca wydaje świadectwo pracy.", "Pracownik wydaje świadectwo pracy."],
  ["Klient pokrywa koszty przesyłki.", "Sprzedawca pokrywa koszty przesyłki."],
  ["Pożyczkodawca zwróci kwotę.", "Pożyczkobiorca zwróci kwotę."],
  ["Odpowiedzialność ponosi ubezpieczony.", "Odpowiedzialność ponosi ubezpieczyciel."],
  ["Pacjent podpisuje zgodę.", "Lekarz podpisuje zgodę."],
  ["Prezes podpisał umowę.", "Księgowa podpisała umowę."],
  ["Wniosek rozpatruje dyrektor.", "Wniosek rozpatruje kierownik."],
  ["Nabywca wystawia fakturę.", "Sprzedawca wystawia fakturę."],
  ["Obowiązki Najemcy określa § 5.", "Obowiązki Wynajmującego określa § 5."],
  ["Zmiana wymaga zgody Zamawiającego.", "Zmiana wymaga zgody Wykonawcy."],
  ["Bez zgody Wynajmującego nie wolno malować ścian.", "Bez zgody Najemcy nie wolno malować ścian."],
  ["Kara obciąża Wykonawcę.", "Kara obciąża Zamawiającego."],
  ["Na koszt Kupującego.", "Na koszt Sprzedającego."],
  ["Protokół podpisują przedstawiciele Wykonawcy.", "Protokół podpisują przedstawiciele Zamawiającego."],
  ["Z winy najemcy.", "Z winy wynajmującego."],
  ["Wynagrodzenie zleceniobiorcy wynosi 5000 zł.", "Wynagrodzenie zleceniodawcy wynosi 5000 zł."],
  ["Konto użytkownika usuwa administrator.", "Konto administratora usuwa użytkownik."],
  ["Odpowiedź pozwanego wpłynęła w maju.", "Odpowiedź powoda wpłynęła w maju."],
  ["Opłatę uiszcza kupujący.", "Opłatę uiszcza sprzedający."],
  ["Zaliczkę zwraca się kupującemu.", "Zaliczkę zwraca się sprzedającemu."],
  ["Umowę zawarto z dostawcą.", "Umowę zawarto z odbiorcą."],
  ["Obsługę zapewnia gmina, a koszty ponosi właściciel.", "Obsługę zapewnia gmina, a koszty ponosi najemca."],
  ["Przesyłka idzie od klienta do sprzedawcy.", "Przesyłka idzie od sprzedawcy do klienta."],
  ["Urlop udziela się na wniosek pracownika.", "Urlop udziela się na wniosek pracodawcy."],
  ["**Najemca** odpowiada za szkody.", "**Wynajmujący** odpowiada za szkody."],
  ["Zlecający i wykonawca", "Zlecający i dostawca"],
  ["Dokument przygotowuje pełnomocnik, a podpisuje prezes.", "Dokument przygotowuje prezes, a podpisuje pełnomocnik."],
  ["Opłatę za odbiór ponosi nadawca.", "Opłatę za odbiór ponosi adresat."],
  ["Umowa kupującego ze sprzedającym.", "Umowa kupującego z wykonawcą."],
  ["Umowa najemcy z wynajmującym nakłada opłatę na najemcę.", "Umowa najemcy z wynajmującym nakłada opłatę na wynajmującego."],
  ["Umowa pracownika z pracodawcą wymaga zgody pracownika.", "Umowa pracownika z pracodawcą wymaga zgody pracodawcy."],
  ["Według umowy najemca z wynajmującym dzieli koszt.", "Według umowy najemca z kupującym dzieli koszt."],
  ["Pismo klienta do sprzedawcy.", "Pismo sprzedawcy do klienta."],
  ["Pismo podpisuje dyrektor.", "Pismo podpisuje prezes."],
  ["Urlop zatwierdza kierownik.", "Urlop zatwierdza dyrektor."],
  ["Zajęcia prowadzi trener.", "Zajęcia prowadzi wychowawca."],
]) {
  test(`Bez drugiego sygnału: ${title(a, b)}`, () => {
    const found = all(a, b).map((c) => c.id);
    assert.equal(found.length, 1);
    assert.notEqual(found[0], "STRONA");
  });
}

// Odmiana, szyk, bliskie określenie i pominięcie roli zachowują strony.
for (const [a, b] of [
  ["Najemca opłaca media.", "Media opłaca najemca."],
  ["Wykonawca dostarczy dokumentację.", "Dokumentację dostarczy Wykonawca."],
  ["Pracownicy składają wnioski.", "Pracownik składa wniosek."],
  ["Lokator opłaca media.", "Najemca opłaca media."],
  ["Firma wysyła faktury.", "Spółka wysyła faktury."],
  ["Klient płaci kartą.", "Klienci płacą kartą."],
  ["Zgoda Zamawiającego jest wymagana.", "Wymagana jest zgoda Zamawiającego."],
  ["Szkolenie dla pracowników zaczyna się o 9.", "Szkolenie pracowników zaczyna się o 9."],
  ["Wniosek o zgodę składa rodzic.", "Rodzic składa wniosek o zgodę."],
  ["Wynagrodzenie dla wykonawcy wynosi 5000 zł.", "Wykonawca otrzyma 5000 zł wynagrodzenia."],
  ["Rodzic składa wniosek do dyrektora.", "Rodzic składa do dyrektora wniosek."],
  ["Klient i sprzedawca podpisują protokół.", "Sprzedawca i klient podpisują protokół."],
  ["Powód zmiany jest prosty.", "Zmieniamy to z prostego powodu."],
  ["Powodem opóźnienia był brak klientów.", "Opóźnienie wynikło z braku klientów."],
  ["Nauczycielka rozdała testy. Uczniowie mieli 20 minut.", "Nauczycielka rozdała testy, a uczniowie mieli 20 minut."],
  ["Klientka podpisała umowę.", "Kupująca podpisała umowę."],
  ["Lekarz przyjmuje pacjentów od 8.", "Pacjentów lekarz przyjmuje od 8."],
  ["Dostarczymy dokumenty klientowi.", "Klient dostanie od nas dokumenty."],
  ["Pracownik działu obsługi odpowiada na pytania klientów.", "Na pytania klientów odpowiada konsultant."],
  ["Wynajmujący przekazuje najemcy klucze.", "Najemca dostaje klucze od wynajmującego."],
  ["Szkolenie poprowadzi trener.", "Szkolenie poprowadzi wykładowca."],
  ["Kierowca ciężarówki zatrzymał się na stacji.", "Na stacji zatrzymał się kierowca ciężarówki."],
  ["Administrator danych odpowiada na wnioski użytkowników.", "Na wnioski użytkowników odpowiada administrator danych."],
  ["Dokumenty przekazuje sądowi powód.", "Powód przekazuje dokumenty sądowi."],
  ["Wniosek klienta przekazujemy sprzedawcy.", "Przekazujemy sprzedawcy wniosek klienta."],
  ["Dziecko odbiera opiekun.", "Dziecko odbiera rodzic."],
  ["Zajęcia dla dzieci.", "Zajęcia dla najmłodszych."],
  ["Policjant zatrzymał kierowcę.", "Kierowcę zatrzymał policjant."],
  ["Mama i tata przyszli na zebranie.", "Rodzice przyszli na zebranie."],
  ["Dziewczynka i chłopiec bawią się w parku.", "Dzieci bawią się w parku."],
  ["Brat i siostra dziedziczą po połowie.", "Rodzeństwo dziedziczy po połowie."],
  ["Dla uczniów i studentów mamy zniżki.", "Dla studentów i uczniów mamy zniżki."],
  ["Umowa między najemcą a wynajmującym.", "Umowa między wynajmującym a najemcą."],
  ["Umowa wynajmującego z najemcą.", "Umowa najemcy z wynajmującym."],
  ["Skontaktuj się z administratorem, jeśli konto użytkownika jest zablokowane.", "Gdy konto użytkownika jest zablokowane, napisz do administratora."],
  ["Klient składa reklamację. Sprzedawca odpowiada w 14 dni.", "Reklamację składa klient, a sprzedawca odpowiada w 14 dni."],
  ["Sprzedawca odpowiada w 14 dni. Klient składa reklamację.", "Klient składa reklamację. Sprzedawca odpowiada w 14 dni."],
  ["Pacjenci czekają na lekarza godzinę.", "Na lekarza pacjenci czekają godzinę."],
  ["Nauczyciel pochwalił ucznia.", "Uczeń dostał pochwałę od nauczyciela."],
  ["Wspólnicy podejmują uchwałę.", "Uchwałę podejmują udziałowcy."],
  ["Autorka książki odwiedziła bibliotekę.", "Pisarka odwiedziła bibliotekę."],
  ["Kierowcy i pasażerowie muszą zapiąć pasy.", "Pasażerowie i kierowcy muszą zapiąć pasy."],
  ["Zdaniem biegłego podpis jest prawdziwy.", "Biegły uznał, że podpis jest prawdziwy."],
  ["Opiekę nad dzieckiem sprawują rodzice.", "Rodzice opiekują się dzieckiem."],
  ["Jan jest nauczycielem Anny.", "Anna jest uczennicą Jana."],
  ["Wykonawca ma 7 dni na odpowiedź. Zamawiający może przedłużyć ten termin.", "Wykonawca odpowiada w ciągu 7 dni. Zamawiający może ten termin przedłużyć."],
  ["Użytkownicy zgłaszają błędy administratorowi.", "Administrator przyjmuje zgłoszenia błędów od użytkowników."],
  ["Kupujący otrzymuje od sprzedającego paragon.", "Sprzedający wydaje kupującemu paragon."],
  ["Umowa wynajmującego z najemcą.", "Umowa najemcy z wynajmującym."],
  ["Umowa najemcy z wynajmującym wygasa w maju.", "Umowa wynajmującego z najemcą wygasa w maju."],
  ["Spór sprzedawcy z klientem rozstrzyga sąd.", "Spór klienta ze sprzedawcą rozstrzyga sąd."],
  ["Rozmowa nauczyciela z rodzicem trwa kwadrans.", "Rozmowa rodzica z nauczycielem trwa kwadrans."],
  ["Zapytaj lekarza, zanim weźmiesz lek.", "Zanim weźmiesz lek, spytaj doktora."],
  ["Zgłoś to właścicielowi mieszkania.", "Zgłoś to wynajmującemu."],
  ["Prezes zarządu podpisał list.", "List podpisał prezes zarządu."],
  ["Rodzice odbierają dzieci o 16.", "Mamy i ojcowie odbierają dzieci o 16."],
  ["Konto założysz u operatora.", "Operator założy Ci konto."],
  ["Pasażerze, zapnij pasy.", "Zapnij pasy."],
  ["Powód opóźnienia podaje przewoźnik.", "Przewoźnik podaje przyczynę opóźnienia."],
]) {
  test(`Ta sama strona: ${title(a, b)}`, () => assert.deepEqual(all(a, b), []));
}

// Te pary zgłasza inna reguła, ale strona pozostaje ta sama.
for (const [a, b] of [
  ["Użytkownik może usunąć konto.", "Możesz usunąć konto."],
  ["Do obowiązków najemcy należy opłacanie mediów.", "Najemca opłaca media."],
  ["Klienci banku mogą zmienić limit.", "Klient banku może zmienić limit."],
  ["Każdy uczestnik dostaje notes.", "Uczestnicy dostają notesy."],
  ["Urlop zatwierdza przełożony.", "Urlop zatwierdza kierownik."],
  ["Pani doktor przyjmuje w poniedziałki.", "Lekarka przyjmuje w poniedziałki."],
  ["Subskrybent otrzymuje newsletter.", "Odbiorca otrzymuje newsletter."],
  ["Gracz rzuca kostką.", "Zawodnik rzuca kostką."],
  ["Zgłaszający podaje numer.", "Wnioskodawca podaje numer."],
  ["Osoby zwiedzające płacą w kasie.", "Zwiedzający płacą w kasie."],
]) {
  test(`Bez sygnału STRONA: ${title(a, b)}`, () => assert.deepEqual(parties(a, b), []));
}

test("Sygnał wskazuje obie role i pyta o stronę", () => {
  const before = "Wstęp bez zmian.\n\nBilety dla dzieci kosztują 10 zł.\n", after = before.replace("dzieci", "dorosłych");
  const [change] = parties(before, after);
  assert.deepEqual([change.before.line, change.before.frag, change.after.line, change.after.frag], [3, "dzieci", 3, "dorosłych"]);
  const report = reportAudit(audit(before, after, { markdown: [true, true] }));
  assert.match(report, /STRONA/u);
  assert.match(report, /tej samej strony umowy, roli lub grupy osób/u);
});

test("„Powód” liczy się tylko w tekście o procesie", () => {
  assert.deepEqual(parties("Podaj powód zwrotu.", "Podaj klienta zwrotu."), []);
  assert.equal(parties("Sąd wezwał powoda i świadka na rozprawę.", "Sąd wezwał biegłego i świadka na rozprawę.").length, 1);
});

test("Znane granice: bliskie określenia i sama utrata roli nie dają sygnału", () => {
  assert.deepEqual(parties("Konsument może odstąpić od umowy.", "Klient może odstąpić od umowy."), []);
  assert.deepEqual(parties("Zniżka obejmuje uczniów i studentów.", "Zniżka obejmuje uczniów."), []);
  // Roli spoza listy moduł nie zna.
  assert.deepEqual(parties("Bilety dla harcerzy.", "Bilety dla zuchów."), []);
});

test("Długi tekst z wieloma rolami porównujemy szybko", () => {
  const row = (i) => `W punkcie ${i} opisano zgodę klienta na wniosek sprzedawcy i koszty pacjenta.`;
  const before = Array.from({ length: 1200 }, (_, i) => row(i)).join("\n\n"), after = before.replace("punkcie 900 opisano zgodę klienta", "punkcie 900 opisano zgodę lekarza");
  const start = clock();
  const found = parties(before, after);
  const spent = clock() - start;
  assert.equal(found.length, 1);
  // Lokalnie około 2,1 s, na runnerze CI przy równoległych plikach testów do 6,1 s.
  assert.ok(spent < 9000, `${Math.round(spent)} ms`);
});

test("Zmiana roli w jednym z sąsiednich zdań jest widoczna", () => {
  for (const [before, after] of [
    ["Klient dostaje umowę. Reklamację klienta przekazujemy do centrali. Klient dostaje odpowiedź.", "Klient dostaje umowę. Reklamację pracownika przekazujemy do centrali. Klient dostaje odpowiedź."],
    ["Lekarz bada pacjenta. Wyniki pacjenta trafiają do lekarza. Pacjent odbiera receptę.", "Lekarz bada pacjenta. Wyniki pacjenta trafiają do ratownika. Pacjent odbiera receptę."],
    ["Rodzice uczniów płacą składkę. Konto uczniów prowadzi szkoła.", "Rodzice uczniów płacą składkę. Konto nauczycieli prowadzi szkoła."],
  ]) assert.ok(audit(before, after).changes.length, before);
});

test("Podział, łączenie i zaimek nie zmieniają stron", () => {
  for (const [before, after] of [
    ["Klient składa reklamację, a sprzedawca odpowiada. Potem klient czeka.", "Klient składa reklamację. Sprzedawca odpowiada. Potem klient czeka."],
    ["Lekarz przyjmuje rano. Pacjent czeka na lekarza w holu.", "Rano przyjmuje lekarz. W holu czeka na niego pacjent."],
    ["Najemca płaci czynsz. Wynajmujący naprawia instalację. Najemca zgłasza awarie.", "Najemca płaci czynsz i zgłasza awarie. Wynajmujący naprawia instalację."],
  ]) assert.deepEqual(parties(before, after), [], before);
});

test("Umowa między stronami brzmi tak samo w obu kolejnościach", () => {
  assert.deepEqual(audit("Umowa wynajmującego z najemcą.", "Umowa najemcy z wynajmującym.").changes, []);
  assert.ok(audit("Zmiana wymaga zgody najemcy.", "Zmiana wymaga zgody wynajmującego.").changes.length);
});
