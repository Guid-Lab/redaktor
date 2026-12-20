import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { anchorStem } from "./meaning.mjs";
import { readOpposites, compareOpposites, repeatedOpposites } from "./opposites.mjs";
import { clock } from "./cpu-clock.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const both = (a, b) => [[a, b], [b, a]];

// Podmiana słowa na przeciwne: reszta zdania, liczby i nazwy zostają bez zmian.
for (const [a, b] of [
  ["Wynik testu był dodatni.", "Wynik testu był ujemny."],
  ["Płatność następuje z góry.", "Płatność następuje z dołu."],
  ["Włącz zasilanie przed startem.", "Wyłącz zasilanie przed startem."],
  ["Sprzedawca płaci karę umowną.", "Kupujący płaci karę umowną."],
  ["Ceny energii wzrosły w marcu.", "Ceny energii spadły w marcu."],
  ["Zawór należy otworzyć ręcznie.", "Zawór należy zamknąć ręcznie."],
  ["Minimalna kwota wynosi 100 zł.", "Maksymalna kwota wynosi 100 zł."],
  ["Spółka zanotowała zysk.", "Spółka zanotowała stratę."],
  ["Gmina kupiła działkę.", "Gmina sprzedała działkę."],
  ["Próg jest wyższy niż rok temu.", "Próg jest niższy niż rok temu."],
  ["Skręć w lewą stronę.", "Skręć w prawą stronę."],
  ["Za wnioskiem głosowało 5 osób.", "Przeciw wnioskowi głosowało 5 osób."],
  ["Rosną przychody spółki.", "Rosną koszty spółki."],
  ["Bezpośredni przełożony zatwierdza urlop.", "Pośredni przełożony zatwierdza urlop."],
  ["Uchwała wchodzi w życie z dniem podjęcia.", "Uchwała traci moc z dniem podjęcia."],
  ["Regulamin zaczyna obowiązywać jutro.", "Regulamin przestaje obowiązywać jutro."],
  ["Umowa wchodzi w życie z dniem 1 maja.", "Umowa wygasa z dniem 1 maja."],
  ["Po wejściu umowy w życie strony zwrócą dokumenty.", "Po utracie mocy umowy strony zwrócą dokumenty."],
]) test("słowo przeciwne: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false]) {
    const result = audit(x, y, { markdown: [markdown, markdown] });
    assert.deepEqual(result.changes.map(c => [c.id, c.before.frag, c.after.frag]), [["PRZECIWIENSTWO", x, y]]);
    assert.deepEqual(ids(x, x, markdown), []);
  }
});

// Te same słowa w odwróconym układzie: trasa albo zamiana stron.
for (const [a, b] of [
  ["Towar jedzie z Krakowa do Warszawy.", "Towar jedzie z Warszawy do Krakowa."],
  ["Towar jedzie z Krakowa do Warszawy.", "Towar jedzie do Krakowa z Warszawy."],
  ["Dane przenosimy z systemu A do systemu B.", "Dane przenosimy z systemu B do systemu A."],
  ["Sprzedawca płaci kupującemu karę.", "Kupujący płaci sprzedawcy karę."],
  ["Przychody przewyższają koszty.", "Koszty przewyższają przychody."],
  ["Wyższa cena oznacza niższą marżę.", "Niższa cena oznacza wyższą marżę."],
]) test("odwrócony kierunek: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false])
    assert.deepEqual(ids(x, y, markdown), ["PRZECIWIENSTWO"]);
});

// Przeróbki bez zmiany sensu nie dostają tego alarmu.
for (const [a, b] of [
  ["Sprzedawca i kupujący podpisują protokół.", "Kupujący i sprzedawca podpisują protokół."],
  ["Towar jedzie do Warszawy z Krakowa.", "Towar jedzie z Krakowa do Warszawy."],
  ["Pociąg z Krakowa do Warszawy odjeżdża rano.", "Rano odjeżdża pociąg z Krakowa do Warszawy."],
  ["Koszty spadły, a przychody wzrosły.", "Przychody wzrosły, a koszty spadły."],
  ["Regulamin zacznie obowiązywać jutro.", "Regulamin wejdzie w życie jutro."],
  ["Uchwała utraciła moc.", "Uchwała przestała obowiązywać."],
  ["Ustawa traci moc z końcem roku.", "Ustawa wygasa z końcem roku."],
  ["Silnik traci moc.", "Silnik słabnie."],
  ["Zysk wzrósł, a strata zmalała.", "Strata zmalała, a zysk wzrósł."],
  ["Włącz zasilanie i wyłącz alarm.", "Wyłącz alarm i włącz zasilanie."],
  ["Urząd otwieramy rano, a zamykamy wieczorem.", "Urząd zamykamy wieczorem, a otwieramy rano."],
  ["Minimalna kwota to 10 zł, a maksymalna to 500 zł.", "Maksymalna kwota to 500 zł, a minimalna to 10 zł."],
  ["Sprzedawca wydaje towar, a kupujący płaci cenę.", "Kupujący płaci cenę, a sprzedawca wydaje towar."],
  ["Od poniedziałku do piątku biuro działa do 16.", "Biuro działa do 16 od poniedziałku do piątku."],
  ["Zgoda sprzedawcy jest wymagana.", "Wymagana jest zgoda sprzedawcy."],
  ["Wzrost cen energii zwiększył koszty.", "Koszty zwiększył wzrost cen energii."],
  ["Płatność następuje z góry za każdy miesiąc.", "Za każdy miesiąc płatność następuje z góry."],
  ["Każdy pracownik otrzymuje kartę.", "Kartę otrzymuje każdy pracownik."],
  ["Cena wzrosła o 5 zł.", "Cena zwiększyła się o 5 zł."],
  ["Koszty spadły a przychody wzrosły.", "Koszty spadły, a przychody wzrosły."],
]) test("ten sam sens bez alarmu: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false])
    assert.ok(!ids(x, y, markdown).includes("PRZECIWIENSTWO"));
});

// Dalsze pary z zamkniętej listy: cecha, etap, czynność, ruch do środka i na zewnątrz, przyczyna, termin, miejsce.
for (const [a, b] of [
  ["Inwestycja wiąże się z wysokim ryzykiem.", "Inwestycja wiąże się z niskim ryzykiem."],
  ["Kabel prowadź nad rurą.", "Kabel prowadź pod rurą."],
  ["Na moście wprowadzono zakaz wjazdu ciężarówek.", "Na moście wprowadzono nakaz wjazdu ciężarówek."],
  ["Projekt wymaga dużo pracy.", "Projekt wymaga mało pracy."],
  ["Zainstaluj nową wersję sterownika.", "Zainstaluj starą wersję sterownika."],
  ["Fakturę wystaw w pierwszym dniu miesiąca.", "Fakturę wystaw w ostatnim dniu miesiąca."],
  ["Magazyn stoi przy północnej bramie.", "Magazyn stoi przy południowej bramie."],
  ["Dostawy przyjmuje wschodnia rampa.", "Dostawy przyjmuje zachodnia rampa."],
  ["Czujnik zamontuj na przedniej osi.", "Czujnik zamontuj na tylnej osi."],
  ["Kurs akcji poszedł w górę.", "Kurs akcji poszedł w dół."],
  ["Pozycję ujmij w aktywach.", "Pozycję ujmij w pasywach."],
  ["Oświadczenie jest prawdziwe.", "Oświadczenie jest fałszywe."],
  ["Klient całkowicie spłacił dług.", "Klient częściowo spłacił dług."],
  ["Oferta dotyczy przesyłek krajowych.", "Oferta dotyczy przesyłek zagranicznych."],
  ["Dane przechowujemy w chmurze publicznej.", "Dane przechowujemy w chmurze prywatnej."],
  ["Kopię wykonuj w trybie ręcznym.", "Kopię wykonuj w trybie automatycznym."],
  ["Wniosek składa osoba fizyczna.", "Wniosek składa osoba prawna."],
  ["Test wykazał silny związek.", "Test wykazał słaby związek."],
  ["Zadanie jest łatwe.", "Zadanie jest trudne."],
  ["Klucz zostaw przy wejściu.", "Klucz zostaw przy wyjściu."],
  ["Godzinę przyjazdu podaj kierowcy.", "Godzinę odjazdu podaj kierowcy."],
  ["Przylot zaplanowano na 14.30.", "Odlot zaplanowano na 14.30."],
  ["Rejestrujemy połączenia przychodzące.", "Rejestrujemy połączenia wychodzące."],
  ["W tej wersji dodano eksport do PDF.", "W tej wersji usunięto eksport do PDF."],
  ["Potwierdź nadanie przesyłki.", "Potwierdź odebranie przesyłki."],
  ["Montaż rusztowania trwa dwa dni.", "Demontaż rusztowania trwa dwa dni."],
  ["Zapakuj urządzenie w magazynie.", "Rozpakuj urządzenie w magazynie."],
  ["Dokręć śruby kołnierza.", "Odkręć śruby kołnierza."],
  ["Podana cena jest hurtowa.", "Podana cena jest detaliczna."],
  ["To jest wstępna wersja raportu.", "To jest ostateczna wersja raportu."],
  ["Kredyt ma oprocentowanie stałe.", "Kredyt ma oprocentowanie zmienne."],
  ["Podgrzej roztwór do 40 stopni.", "Schłodź roztwór do 40 stopni."],
  ["Napełnij zbiornik przed próbą.", "Opróżnij zbiornik przed próbą."],
  ["Prace rozpoczynamy 1 czerwca.", "Prace kończymy 1 czerwca."],
  ["Urząd zarejestrował wpłatę.", "Urząd zarejestrował wypłatę."],
  ["Klient wpłacił 500 zł.", "Klient wypłacił 500 zł."],
  ["Autobus wjeżdża na parking.", "Autobus wyjeżdża na parking."],
  ["Technik wkręcił śrubę.", "Technik wykręcił śrubę."],
  ["Pracownik wszedł do hali o 8:00.", "Pracownik wyszedł do hali o 8:00."],
  ["Firma wwozi towar do Polski.", "Firma wywozi towar do Polski."],
  ["Pasażer wsiada na przystanku Dworzec.", "Pasażer wysiada na przystanku Dworzec."],
  ["Poczta przychodząca trafia do sekretariatu.", "Poczta wychodząca trafia do sekretariatu."],
  // Przy mierze czasu i przy samej jednostce czasu tę zmianę zgłasza RELACJA-CZASU (period-relation.test.mjs). Tu zostaje okres nazwany inaczej.
  ["Zamówienie zrealizujemy w ciągu sezonu.", "Zamówienie zrealizujemy po upływie sezonu."],
  ["Wniosek odrzucono, ponieważ był kompletny.", "Wniosek odrzucono, chociaż był kompletny."],
  ["Umowę rozwiązano z powodu opóźnień.", "Umowę rozwiązano mimo opóźnień."],
  ["Reklamację złóż w terminie gwarancji.", "Reklamację złóż po upływie gwarancji."],
  ["Bank uznał reklamację klienta.", "Bank odrzucił reklamację klienta."],
  ["Odnotowano podwyżkę cen gazu.", "Odnotowano zniżkę cen gazu."],
  ["Saldo zamknięto na plusie.", "Saldo zamknięto na minusie."],
  ["Raport obejmuje młodszych pracowników.", "Raport obejmuje starszych pracowników."],
  ["Wybierz dłuższy okres rozliczenia.", "Wybierz krótszy okres rozliczenia."],
  ["Paczka jest cięższa od wzorca.", "Paczka jest lżejsza od wzorca."],
  ["Nowy model działa lepiej.", "Nowy model działa gorzej."],
  ["Serwer odpowiada szybciej po zmianie.", "Serwer odpowiada wolniej po zmianie."],
  ["Wariant drugi jest tańszy.", "Wariant drugi jest droższy."],
  ["Kontrole odbywają się często.", "Kontrole odbywają się rzadko."],
  ["Próbkę przechowuj w ciepłym miejscu.", "Próbkę przechowuj w zimnym miejscu."],
  ["Zbiornik był pełny.", "Zbiornik był pusty."],
  ["Posiedzenie było jawne.", "Posiedzenie było tajne."],
  ["Umowę zawarto na czas określony.", "Umowę zawarto na czas nieokreślony."],
  ["Czujnik montuj wewnątrz obudowy.", "Czujnik montuj na zewnątrz obudowy."],
  ["Zablokuj konto użytkownika.", "Odblokuj konto użytkownika."],
  ["Zaszyfruj plik przed wysyłką.", "Odszyfruj plik przed wysyłką."],
  ["Zainstaluj aplikację na serwerze.", "Odinstaluj aplikację na serwerze."],
  ["Zaloguj użytkownika po teście.", "Wyloguj użytkownika po teście."],
  ["Załaduj towar na rampie nr 2.", "Rozładuj towar na rampie nr 2."],
  ["Zatrudniono 12 osób.", "Zwolniono 12 osób."],
  ["Towar przyjęto do magazynu.", "Towar wydano z magazynu."],
  ["Zwiększ moc grzałki.", "Zmniejsz moc grzałki."],
  ["Zaostrzono wymogi dla dostawców.", "Złagodzono wymogi dla dostawców."],
  ["Przyjazd pociągu zaplanowano na 8:15.", "Odjazd pociągu zaplanowano na 8:15."],
  ["Przylot delegacji potwierdzono.", "Odlot delegacji potwierdzono."],
  ["Należy przykręcić pokrywę.", "Należy odkręcić pokrywę."],
  ["Przewód trzeba wpiąć do gniazda.", "Przewód trzeba wypiąć do gniazda."],
  ["Wpis do rejestru nastąpił w maju.", "Wypis do rejestru nastąpił w maju."],
  ["Kabel biegnie pod stropem.", "Kabel biegnie nad stropem."],
  ["Kierowca przywiózł dokumenty.", "Kierowca odwiózł dokumenty."],
  ["Towar wwieziono 3 maja.", "Towar wywieziono 3 maja."],
  ["Pasażerowie wsiadają na peronie 2.", "Pasażerowie wysiadają na peronie 2."],
  ["Dyrektor przyszedł o 9.00.", "Dyrektor wyszedł o 9.00."],
  ["Sejm przyjął poprawkę Senatu.", "Sejm odrzucił poprawkę Senatu."],
  ["Komisja przyjęła ofertę spółki.", "Komisja odrzuciła ofertę spółki."],
  ["Reklamację przyjęto 3 maja.", "Reklamację odrzucono 3 maja."],
  ["Magazyn przyjął 40 palet.", "Magazyn wydał 40 palet."],
  ["Przyjęcie towaru potwierdza kierownik zmiany.", "Wydanie towaru potwierdza kierownik zmiany."],
  ["Wpływy środków ujęto w tabeli 2.", "Wypływy środków ujęto w tabeli 2."],
  ["Wpływy budżetu wyniosły 3 mln zł.", "Wydatki budżetu wyniosły 3 mln zł."],
  ["Dane wprowadzono 4 maja.", "Dane wyprowadzono 4 maja."],
  ["Rada wprowadziła opłatę targową.", "Rada zniosła opłatę targową."],
  ["Czujnik zamontowano w hali B.", "Czujnik odmontowano w hali B."],
  ["Osłonę przymontuj po teście.", "Osłonę wymontuj po teście."],
  ["Kwotę ujęto w przychodzie spółki.", "Kwotę ujęto w koszcie spółki."],
  ["Granica biegnie na zachodzie gminy.", "Granica biegnie na wschodzie gminy."],
  ["Cena staniała o 5 zł.", "Cena zdrożała o 5 zł."],
  ["Wybierz pierwszy dzień miesiąca.", "Wybierz ostatni dzień miesiąca."],
  ["Materiał jest łatwopalny.", "Materiał jest trudnopalny."],
  ["Kontrola obejmie następny kwartał.", "Kontrola obejmie poprzedni kwartał."],
  ["Wnioskodawca wniósł odwołanie w terminie.", "Wnioskodawca cofnął odwołanie w terminie."],
  ["Wnioskodawca wniósł odwołanie w terminie.", "Wnioskodawca wycofał odwołanie w terminie."],
  ["Spółka wniosła skargę 2 czerwca.", "Spółka cofnęła skargę 2 czerwca."],
  ["Wykonawca wniósł sprzęt do hali.", "Wykonawca wyniósł sprzęt z hali."],
  ["Zgodę potwierdzono pisemnie.", "Zgodę wycofano pisemnie."],
  ["Ustawa wprowadziła obowiązek zgłoszenia.", "Ustawa zniosła obowiązek zgłoszenia."],
  // Oba odczyty słowa „wpływy” i „przyjęła” widzą tę samą zmianę. Alarm jest jeden.
  ["Wpływy wzrosły o 3 mln zł.", "Wpływy spadły o 3 mln zł."],
  ["Komisja przyjęła niższą ofertę.", "Komisja przyjęła wyższą ofertę."],
]) test("dalsza para przeciwna: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false]) {
    assert.deepEqual(ids(x, y, markdown), ["PRZECIWIENSTWO"]);
    assert.deepEqual(ids(x, x, markdown), []);
  }
});

// Słowa podobne z wyglądu do biegunów. „Wkład” i „wykład” nie są przeciwne, a „wkonawca” to literówka.
for (const [a, b] of [
  ["Jego wkład był cenny.", "Jego wykład był cenny."],
  ["Wkonawca odpowiada za szkody.", "Wykonawca odpowiada za szkody."],
  ["Umowę wkonano w terminie.", "Umowę wykonano w terminie."],
  ["Wnik badania przekazano lekarzowi.", "Wynik badania przekazano lekarzowi."],
  ["Wrażenie było dobre.", "Wyrażenie było dobre."],
  ["Firma stara się o dotację.", "Firma ubiega się o dotację."],
  ["Spółka pełni funkcję doradcy.", "Spółka pełni rolę doradcy."],
  ["Załącznik zawiera wykaz osób.", "Aneks zawiera wykaz osób."],
  ["Oferta obowiązuje wyłącznie w maju.", "Oferta obowiązuje tylko w maju."],
  ["Podpis jest koniecznie wymagany.", "Podpis jest bezwzględnie wymagany."],
  ["Droga dojazdowa jest zamknięta.", "Ulica dojazdowa jest zamknięta."],
  ["W porównaniu do marca wynik jest stabilny.", "W porównaniu z marcem wynik jest stabilny."],
  ["Proszę przysłać fakturę.", "Proszę wysłać fakturę."],
  ["Spółka zanotowała zysk.", "Spółka odnotowała zysk."],
  ["W przypadku awarii zadzwoń.", "W wypadku awarii zadzwoń."],
  ["Sąd wydał wyrok.", "Sąd ogłosił wyrok."],
  ["Opłata wynosi 100 zł.", "Opłata to 100 zł."],
  ["Weź głęboki wdech.", "Weź głęboki wdech nosem."],
  ["Pacjent zgłosił się do przychodni.", "Pacjent zgłosił się do poradni."],
  ["W przyszłym roku ruszy budowa.", "W następnym roku ruszy budowa."],
  ["Odszkodowanie wypłacono w maju.", "Odszkodowanie przekazano w maju."],
  ["Kabel biegnie pod stropem.", "Przewód biegnie pod stropem."],
  ["Pod warunkiem zapłaty wydamy towar.", "Po zapłacie wydamy towar."],
  ["Ponieważ termin minął, wniosek odrzucono.", "Termin minął, więc wniosek odrzucono."],
  ["Nowy regulamin obowiązuje od maja.", "Nowy regulamin obowiązuje od 1 maja."],
  ["Mały przedsiębiorca składa wniosek.", "Mały przedsiębiorca składa podanie."],
  ["Dobry wynik cieszy zarząd.", "Dobry rezultat cieszy zarząd."],
  ["Weź głęboki wdech.", "Weź głęboki oddech."],
  ["Załącz odpis aktu urodzenia.", "Załącz wypis aktu urodzenia."],
  ["Technik przykręcił osłonę.", "Technik wkręcił osłonę."],
  ["Pociąg odjechał o 8.15.", "Pociąg wyjechał o 8.15."],
  ["Zachodzi potrzeba zmiany umowy.", "Istnieje potrzeba zmiany umowy."],
  ["Urządzenie jest w stanie pracować bez przerwy.", "Urządzenie może pracować bez przerwy."],
  ["Silnik wymieniono w maju.", "Napęd wymieniono w maju."],
  ["Spółka może dochodzić roszczeń przed sądem.", "Spółka może żądać roszczeń przed sądem."],
  ["Komisja przyjęła ofertę spółki.", "Komisja zaakceptowała ofertę spółki."],
  ["Reklamację przyjęto 3 maja.", "Reklamację uznano 3 maja."],
  ["Rada wprowadziła opłatę targową.", "Rada ustanowiła opłatę targową."],
  ["Czujnik zamontowano w hali B.", "Czujnik zainstalowano w hali B."],
  ["Wpływy budżetu wyniosły 3 mln zł.", "Dochody budżetu wyniosły 3 mln zł."],
  ["Następnie podpisz umowę.", "Potem podpisz umowę."],
  ["Sprzęt nadaje się do użytku.", "Sprzęt jest zdatny do użytku."],
  ["Decyzję zatwierdzono w maju.", "Decyzję potwierdzono w maju."],
  ["Odnotowano duży wzrost sprzedaży.", "Odnotowano silny wzrost sprzedaży."],
  ["Wnioskodawca wniósł odwołanie w terminie.", "Wnioskodawca złożył odwołanie w terminie."],
  ["Strona cofnęła wniosek przed rozprawą.", "Strona wycofała wniosek przed rozprawą."],
  ["Wpływy i wydatki ujęto w tabeli 3.", "Wpływy oraz wydatki ujęto w tabeli 3."],
  ["Magazyn przyjął partię leków. Kierownik wydał polecenie kontroli.", "Magazyn przyjął partię leków, a kierownik wydał polecenie kontroli."],
  ["Serwisant zamontował filtr, a potem wymontował starą pompę.", "Serwisant zamontował filtr, po czym wymontował starą pompę."],
  ["Odwołanie wniesiono po terminie, więc decyzji nie uchylono.", "Decyzji nie uchylono, bo odwołanie wniesiono po terminie."],
]) test("podobne słowo bez alarmu: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false])
    assert.ok(!ids(x, y, markdown).includes("PRZECIWIENSTWO"));
});

test("odmiana słowa nie zmienia odczytu pary", () => {
  for (const [a, b] of [
    ["Wpłaty klientów księgujemy codziennie.", "Wypłaty klientów księgujemy codziennie."],
    ["Po wpłacie zaliczki wyślij potwierdzenie.", "Po wypłacie zaliczki wyślij potwierdzenie."],
    ["Goście weszli bocznymi drzwiami.", "Goście wyszli bocznymi drzwiami."],
    ["Kierowca wjedzie bramą nr 3.", "Kierowca wyjedzie bramą nr 3."],
    ["Przesyłki przychodzących gości odbiera recepcja.", "Przesyłki wychodzących gości odbiera recepcja."],
    ["Stosuj niskie ciśnienie.", "Stosuj wysokie ciśnienie."],
    ["Wybrano tańszą ofertę.", "Wybrano droższą ofertę."],
    ["Próbki starszych partii oznacz kolorem.", "Próbki nowszych partii oznacz kolorem."],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["PRZECIWIENSTWO"]);
});

test("przyimek miejsca liczy się tylko przy zamianie na przeciwny", () => {
  for (const [x, y] of both("Rurę poprowadź nad stropem.", "Rurę poprowadź pod stropem."))
    assert.deepEqual(ids(x, y), ["PRZECIWIENSTWO"]);
  assert.ok(!ids("Rurę poprowadź pod stropem.", "Rurę poprowadź przy stropie.").includes("PRZECIWIENSTWO"));
  assert.ok(!ids("Pod stropem poprowadź rurę.", "Rurę poprowadź pod stropem.").includes("PRZECIWIENSTWO"));
});

test("inny alarm w tym samym zdaniu zastępuje pytanie o słowo przeciwne", () => {
  for (const [a, b, id] of [
    ["Zamawiający udzielił zgody na zmianę.", "Zamawiający odmówił zgody na zmianę.", "DECYZJA"],
    ["Ceny nie wzrosły w tym roku.", "Ceny spadły w tym roku.", "NEGACJA"],
    ["Zgłoszenie wpłynęło przed terminem.", "Zgłoszenie wpłynęło po terminie.", "RELACJA-CZASU"],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [id]);
});

test("zdanie bez zmiany nie jest łączone ze zmienionym sąsiadem", () => {
  const rest = "Raport ma 12 stron.\n\nTermin mija 5 maja 2026 r.\n\n";
  const a = rest + "Wynik testu był dodatni.\n\nWynik testu był ujemny.";
  const b = rest + "Wynik testu był ujemny.\n\nWynik testu był dodatni.";
  assert.deepEqual(ids(a, b), []);
  const changes = audit(rest + "Ceny energii wzrosły w marcu.", rest + "Ceny energii spadły w marcu.").changes;
  assert.deepEqual(changes.map(c => [c.id, c.before.line, c.after.line]), [["PRZECIWIENSTWO", 5, 5]]);
});

test("równe kopie zdania dają po jednym pytaniu, a kopie zmienione różnie zostają do ręcznego porównania", () => {
  const a = "Ceny energii wzrosły w marcu.", b = "Ceny energii spadły w marcu.", c = "Ceny energii nie zmieniły się w marcu.";
  const join = (...rows) => rows.join("\n\n");
  assert.deepEqual(ids(join(a, a), join(b, b)), ["PRZECIWIENSTWO", "PRZECIWIENSTWO"]);
  assert.deepEqual(ids(join(a, a), join(a, b)), ["PRZECIWIENSTWO"]);
  assert.ok(!ids(join(a, a), join(b, c)).includes("PRZECIWIENSTWO"));
});

test("znak wyróżnienia w zwykłym tekście zostaje dosłowny", () => {
  assert.deepEqual(ids("Wniosek _nie_ wymaga podpisu.", "Wniosek wymaga podpisu.", false), []);
  assert.deepEqual(ids("Urząd **zezwala** na wjazd.", "Urząd **zakazuje** wjazdu.", true).length, 1);
  for (const markdown of [true, false])
    assert.deepEqual(ids("Wynik testu był **dodatni**.", "Wynik testu był **ujemny**.", markdown), ["PRZECIWIENSTWO"]);
});

test("długie zdanie urzędowe też jest sprawdzane", () => {
  const body = "Szef jednostki niezwłocznie, nie później jednak niż w terminie 7 dni od dnia przekazania informacji, " +
    "zawiadamia kierownika zamawiającego o wynikach sprawdzenia, " +
    Array.from({ length: 12 }, (_, i) => `a w sprawie numer ${i + 1} przekazuje także kopię protokołu z czynności`).join(", ") + ".";
  assert.ok(body.length > 420 && body.length < 1500);
  for (const [x, y] of both(body, body.replace("później", "wcześniej")))
    assert.deepEqual(ids(x, y), ["PRZECIWIENSTWO"]);
  const endless = Array.from({ length: 400 }, (_, i) => `punkt ${i} ma wyższy próg`).join(", ");
  assert.deepEqual(ids(endless, endless.replace("wyższy", "niższy")), []);
});

test("raport pyta o stronę, decyzję, kierunek i zmianę", () => {
  const report = reportAudit(audit("Wynik testu był dodatni.", "Wynik testu był ujemny."));
  assert.match(report, /\[PRZECIWIENSTWO\] 1:1 „Wynik testu był dodatni\.” → 1:1 „Wynik testu był ujemny\.”/u);
  assert.match(report, /Słowo zastąpiono przeciwnym albo odwrócono kierunek/u);
});

test("wiele zdań o tym samym zestawie słów daje ten sam wynik", () => {
  const rows = (verb) => Array.from({ length: 1500 }, (_, i) => `Ceny energii ${i % 7 ? "wzrosły" : verb} w marcu.`).join("\n\n");
  assert.deepEqual(audit(rows("wzrosły"), rows("wzrosły")).changes, []);
  assert.ok(!audit(rows("spadły"), rows("zmalały")).changes.some(c => c.id === "PRZECIWIENSTWO"));
});

// Zegar mierzy samo porównanie. Praca kwadratowa trwałaby tu minuty, liniowa ułamek sekundy także na obciążonej maszynie.
test("wiele zdań o tym samym zestawie słów nie spowalnia porównania", () => {
  const read = (text) => {
    const list = [];
    readOpposites(text, { line: 1, column: 1, frag: text }, list);
    return list[0];
  };
  const up = read("Ceny energii wzrosły w marcu."), down = read("Ceny energii spadły w marcu.");
  const many = (other) => Array.from({ length: 200000 }, (_, i) => {
    const row = i % 7 ? up : other;
    return { ...row, location: { ...row.location, line: i + 1 } };
  });
  const before = many(down), after = many(up), changes = [{ id: "NEGACJA", before: before[0].location, after: after[0].location }];
  const redundant = new Set();
  const start = clock();
  compareOpposites(before, after, changes);
  repeatedOpposites(changes, redundant);
  assert.ok(clock() - start < 15000);
  assert.equal(changes.length, 28572 + 1);
  assert.equal(redundant.size, 1);
});

// Kotwica relacji czasu: narzędnik po „przed” i miejscownik po „po” muszą dać ten sam rdzeń.
for (const [before, after] of [
  ["terminem", "terminie"], ["odbiorem", "odbiorze"], ["audytem", "audycie"], ["sesją", "sesji"],
  ["zebraniem", "zebraniu"], ["montażem", "montażu"], ["świętami", "świętach"], ["konferencją", "konferencji"],
  ["rozprawą", "rozprawie"], ["dostawą", "dostawie"], ["kontrolą", "kontroli"], ["podpisaniem", "podpisaniu"],
]) test("kotwica czasu „" + before + "” i „" + after + "”", () => {
  assert.equal(anchorStem(before), anchorStem(after));
  const a = `Dokument przekazano przed ${before}.`, b = `Dokument przekazano po ${after}.`;
  for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["RELACJA-CZASU"]);
});

test("kotwica czasu zachowuje daty i odróżnia inne rzeczowniki", () => {
  assert.equal(anchorStem("5"), "5");
  assert.notEqual(anchorStem("montażem"), anchorStem("odbiorze"));
  for (const [x, y] of both("Zaliczkę wpłacono przed 5 maja.", "Zaliczkę wpłacono po 5 maja."))
    assert.deepEqual(ids(x, y), ["RELACJA-CZASU"]);
});

// Kolejne pary czynności, stanów i kolorów.
for (const [a, b] of [
  ["Opłata jest zwracana w ciągu 14 dni.", "Opłata jest pobierana w ciągu 14 dni."],
  ["Kurs dla początkujących trwa 3 dni.", "Kurs dla zaawansowanych trwa 3 dni."],
  ["Sąd umorzył postępowanie.", "Sąd wszczął postępowanie."],
  ["Termin upływa w maju.", "Termin zaczyna się w maju."],
  ["Umowę wypowiedziano.", "Umowę przedłużono."],
  ["Umowę zawarto w maju.", "Umowę rozwiązano w maju."],
  ["Konto zostanie utworzone.", "Konto zostanie usunięte."],
  ["Załóż rękawice.", "Zdejmij rękawice."],
  ["Podnieś dźwignię.", "Opuść dźwignię."],
  ["Sklep jest czynny w święta.", "Sklep jest zamknięty w święta."],
  ["Sklep jest czynny w święta.", "Sklep jest nieczynny w święta."],
  ["Sklep jest nieczynny w święta.", "Sklep jest otwarty w święta."],
  ["Budynek zburzono.", "Budynek odbudowano."],
  ["Sąd skazał oskarżonego.", "Sąd uniewinnił oskarżonego."],
  ["Oskarżony został skazany.", "Oskarżony został uniewinniony."],
  ["Wyrok skazujący zapadł w maju.", "Wyrok uniewinniający zapadł w maju."],
  ["Prezydent podpisał ustawę.", "Prezydent zawetował ustawę."],
  ["Sąd zastosował areszt.", "Sąd uchylił areszt."],
  ["Zarzut został potwierdzony.", "Zarzut został obalony."],
  ["Sejm uchwalił ustawę.", "Sejm odrzucił ustawę."],
  ["Spółka zyskała klienta.", "Spółka straciła klienta."],
  ["Urząd zarejestrował spółkę.", "Urząd wykreślił spółkę."],
  ["Zarejestruj konto.", "Usuń konto."],
  ["Ustawa zachowuje moc.", "Ustawa traci moc."],
  ["Decyzja pozostaje w mocy.", "Decyzja traci moc."],
  ["Kandydat zdał egzamin.", "Kandydat oblał egzamin."],
  ["Student zaliczył przedmiot.", "Student oblał przedmiot."],
  ["Badanie wykazało obecność wirusa.", "Badanie wykluczyło obecność wirusa."],
  ["Lekarz stwierdził zapalenie płuc.", "Lekarz wykluczył zapalenie płuc."],
  ["Oficer został awansowany.", "Oficer został zdegradowany."],
  ["Kod jest poprawny.", "Kod jest błędny."],
  ["Hasło wpisano poprawnie.", "Hasło wpisano błędnie."],
  ["Subskrypcja została wznowiona.", "Subskrypcja została zawieszona."],
  ["Produkcję wstrzymano.", "Produkcję wznowiono."],
  ["Pacjent został przyjęty do szpitala.", "Pacjent został wypisany ze szpitala."],
  ["Wpisz nazwisko.", "Wypisz nazwisko."],
  ["Pracownik odebrał klucze.", "Pracownik oddał klucze."],
  ["Drzwi są czerwone.", "Drzwi są zielone."],
  ["Lampka świeci na żółto.", "Lampka świeci na zielono."],
  ["Wniosek złóż osobiście, a skargę telefonicznie.", "Wniosek złóż telefonicznie, a skargę osobiście."],
  ["Płać gotówką, kartą lub przelewem.", "Płać gotówką, kartą lub blikiem."],
]) test("przeciwieństwo: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["PRZECIWIENSTWO"]);
});

// Człony równorzędne można wymienić w dowolnej kolejności.
for (const [a, b] of [
  ["Lek podaje się doustnie i dożylnie.", "Lek podaje się dożylnie i doustnie."],
  ["Wniosek złóż osobiście lub telefonicznie.", "Wniosek złóż telefonicznie lub osobiście."],
  ["Płać gotówką, kartą lub przelewem.", "Płać przelewem, gotówką lub kartą."],
  ["Flaga jest biała i czerwona.", "Flaga jest czerwona i biała."],
  ["Umowę można przedłużyć albo wypowiedzieć.", "Umowę można wypowiedzieć albo przedłużyć."],
  ["Początkujący i zaawansowani ćwiczą razem.", "Zaawansowani i początkujący ćwiczą razem."],
  ["Sklep nieczynny w niedzielę.", "W niedzielę sklep jest zamknięty."],
  ["Sklep jest czynny od 8 do 16.", "Sklep jest otwarty od 8 do 16."],
  ["Konto zostanie utworzone.", "Konto zostanie założone."],
  ["Termin upływa w maju.", "Termin kończy się w maju."],
  ["Przycisk jest koloru czerwonego.", "Przycisk jest czerwony."],
]) test("bez przeciwieństwa: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), []);
});

// Pory dnia przy odwróconym porównaniu: przechodzą na drugą stronę razem z porównaniem.
for (const markdown of [true, false]) {
  for (const [a, b] of [
    ["Lot poranny jest tańszy niż lot wieczorny.", "Lot wieczorny jest droższy niż lot poranny."],
    ["Zmiana nocna jest dłuższa niż zmiana poranna.", "Zmiana poranna jest krótsza niż zmiana nocna."],
    ["Kurs wieczorny jest droższy od kursu porannego.", "Kurs poranny jest tańszy od kursu wieczornego."],
    ["Poranny lot jest tańszy niż wieczorny.", "Wieczorny lot jest droższy niż poranny."],
    ["Dziś jest cieplej niż wczoraj.", "Wczoraj było chłodniej niż dziś."],
  ])
    test(`pory dnia w odwróconym porównaniu (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => {
      assert.deepEqual(ids(a, b, markdown), []);
      assert.deepEqual(ids(b, a, markdown), []);
    });
  for (const [a, b] of [
    ["Lot poranny jest tańszy niż lot wieczorny.", "Lot wieczorny jest tańszy niż lot poranny."],
    ["Lot poranny jest tańszy niż lot wieczorny.", "Lot nocny jest droższy niż lot poranny."],
    ["Lot poranny jest tańszy niż lot wieczorny.", "Lot wieczorny jest droższy niż lot nocny."],
    ["Spacer poranny jest krótszy niż spacer wieczorny.", "Spacer poranny jest dłuższy niż spacer wieczorny."],
    ["Dziś jest cieplej niż wczoraj.", "Wczoraj było cieplej niż dziś."],
    ["Dziś jest cieplej niż wczoraj.", "Jutro będzie chłodniej niż dziś."],
    // Dalsza część zdania mówi o pierwszej stronie, a ta po zamianie jest inna.
    ["Lot poranny jest tańszy niż lot wieczorny, ale trwa dłużej.", "Lot wieczorny jest droższy niż lot poranny, ale trwa dłużej."],
    ["Wynajem jest tańszy niż zakup, ale trwa dłużej.", "Zakup jest droższy niż wynajem, ale trwa dłużej."],
    ["Wynajem jest tańszy niż zakup i trwa dłużej.", "Zakup jest droższy niż wynajem i trwa dłużej."],
  ])
    test(`pory dnia i dalsza część przy zamianie stron (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => {
      assert.notDeepEqual(ids(a, b, markdown), []);
      assert.notDeepEqual(ids(b, a, markdown), []);
    });
}

// „Skaza” to wada, a nie wyrok; szyk i powtórzenie czynności nie dają sygnału.
for (const [a, b] of [
  ["Produkt ma skazę.", "Produkt ma wadę."],
  ["Sąd skazał oskarżonego.", "Oskarżonego skazał sąd."],
  ["Prezydent podpisał ustawę.", "Ustawę podpisał prezydent."],
  ["Prezydent podpisał ustawę i umowę.", "Prezydent podpisał umowę i ustawę."],
]) test("bez przeciwieństwa wyroku i weta: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.ok(!ids(x, y).includes("PRZECIWIENSTWO"));
});

// Synonimy po obu stronach i zmiana szyku nie dają sygnału.
for (const [a, b] of [
  ["Sejm uchwalił ustawę.", "Sejm przyjął ustawę."],
  ["Spółka straciła klienta.", "Spółka utraciła klienta."],
  ["Urząd zarejestrował spółkę.", "Spółkę zarejestrował urząd."],
  ["Przepis zachowuje moc.", "Przepis pozostaje w mocy."],
  ["Spółka zyskała klienta i straciła dostawcę.", "Spółka straciła dostawcę i zyskała klienta."],
]) test("bez przeciwieństwa mocy i rejestru: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.ok(!ids(x, y).includes("PRZECIWIENSTWO"));
});

// Synonimy egzaminu, dowodu, poprawności i przerwy oraz drugi odczyt „wypisać” nie dają sygnału.
for (const [a, b] of [
  ["Student zaliczył przedmiot.", "Student zdał przedmiot."],
  ["Kontrola wykazała nieprawidłowości.", "Kontrola stwierdziła nieprawidłowości."],
  ["Wynik jest prawidłowy.", "Wynik jest poprawny."],
  ["Kod jest błędny.", "Kod jest niepoprawny."],
  ["Produkcję wstrzymano.", "Produkcję zawieszono."],
  ["Zaliczka wynosi 500 zł.", "Przedpłata wynosi 500 zł."],
  ["Zdaje się, że pada.", "Wygląda na to, że pada."],
  ["Lekarz wypisał receptę.", "Lekarz wystawił receptę."],
  ["Badania wykazały, że lek działa.", "Badania potwierdziły, że lek działa."],
]) test("bez przeciwieństwa egzaminu i poprawności: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.ok(!ids(x, y).includes("PRZECIWIENSTWO"));
});

// Przerwa „do czwartku” kończy się wtedy, gdy działanie wraca „w czwartek” albo „od czwartku”.
for (const [a, b] of [
  ["Przyjęcia wstrzymano do czwartku.", "Przyjęcia wznowimy w czwartek."],
  ["Subskrypcja jest zawieszona do maja.", "Subskrypcja zostanie wznowiona w maju."],
  ["Biuro jest zamknięte do poniedziałku.", "Biuro jest otwarte od poniedziałku."],
  ["Sklep jest otwarty do piątku.", "Sklep jest zamknięty od piątku."],
]) test("ta sama chwila po przerwie: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.ok(!ids(x, y).includes("PRZECIWIENSTWO"));
});

for (const [a, b] of [
  ["Produkcję wstrzymano do czwartku.", "Produkcję wznowiono do czwartku."],
  ["Biuro jest zamknięte do poniedziałku.", "Biuro jest otwarte do poniedziałku."],
  ["Sklep jest zamknięty od piątku.", "Sklep jest otwarty od piątku."],
]) test("przerwa z tą samą granicą: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["PRZECIWIENSTWO"]);
});

// Przyznanie i odebranie uprawnienia, zapis i wypis, zgoda i blokada, awans w stronie biernej.
for (const [a, b] of [
  ["Dostęp przyznano administratorowi.", "Dostęp odebrano administratorowi."],
  ["Przyznano mu zasiłek.", "Odebrano mu zasiłek."],
  ["Należy przyznać mu prawo jazdy.", "Należy odebrać mu prawo jazdy."],
  ["Prawo jazdy zostało przyznane.", "Prawo jazdy zostało odebrane."],
  ["Ucznia zapisano do szkoły.", "Ucznia wypisano ze szkoły."],
  ["Ucznia zapisano.", "Ucznia wypisano."],
  ["Zapisz się do newslettera.", "Wypisz się z newslettera."],
  ["Zezwól na dostęp.", "Zablokuj dostęp."],
  ["Pracownik awansował.", "Pracownik został zdegradowany."],
]) test("przeciwieństwo uprawnienia i zapisu: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.ok(ids(x, y).includes("PRZECIWIENSTWO"));
});

// „Odebrał nagrodę” to odbiór, „wypisać receptę” to wystawić, „zapisać” bywa „wpisać”.
for (const [a, b] of [
  ["Nagrodę przyznano laureatowi.", "Nagrodę odebrał laureat."],
  ["Nagrodę przyznano laureatowi.", "Laureat odebrał przyznaną nagrodę."],
  ["Zapisz nazwisko.", "Wpisz nazwisko."],
  ["Pracownik awansował.", "Pracownik został awansowany."],
  ["Pozwól mi to zrobić.", "Zezwól mi to zrobić."],
  ["Odbierz paczkę z paczkomatu.", "Odbierz przesyłkę z paczkomatu."],
  ["Ucznia zapisano do szkoły.", "Ucznia przyjęto do szkoły."],
]) test("bez przeciwieństwa uprawnienia i zapisu: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.ok(!ids(x, y).includes("PRZECIWIENSTWO"));
});

// Zawarcie i wypowiedzenie umowy, zamówienie i zwrot, wybór i odrzucenie, pamiętać i zapomnieć.
for (const [a, b] of [
  ["Najemca podpisał umowę.", "Najemca wypowiedział umowę."],
  ["Wynajmujący wypowie umowę w maju.", "Wynajmujący podpisze umowę w maju."],
  ["Umowa została wypowiedziana w marcu.", "Umowa została podpisana w marcu."],
  ["Gmina podpisała porozumienie z powiatem.", "Gmina rozwiązała porozumienie z powiatem."],
  ["Spółka zawiera umowę z bankiem.", "Spółka rozwiązuje umowę z bankiem."],
  ["Klient zamówił towar.", "Klient zwrócił towar."],
  ["Komisja wybrała ofertę firmy A.", "Komisja odrzuciła ofertę firmy A."],
  ["Pamiętaj o kluczach.", "Zapomnij o kluczach."],
  ["Zapomniał o terminie.", "Pamiętał o terminie."],
  ["Prezydent podpisał ustawę.", "Prezydent zawetował ustawę."],
  ["Opłatę zwracamy.", "Opłatę pobieramy."],
]) test("przeciwieństwo umowy, zamówienia, wyboru i pamięci: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.ok(ids(x, y).includes("PRZECIWIENSTWO"));
});

// „Wypowiedź” to zdanie, „zawiera” bywa „ma w składzie”, „zamawiający” to strona umowy.
for (const [a, b] of [
  ["Strony zawarły umowę.", "Strony podpisały umowę."],
  ["Spółka zawiera umowę z bankiem.", "Spółka podpisuje umowę z bankiem."],
  ["Prezes wypowiedział się o umowie.", "Prezes wypowiedział się na temat umowy."],
  ["Wypowiedź prezesa była krótka.", "Wystąpienie prezesa było krótkie."],
  ["Produkt zawiera mleko.", "W składzie produktu jest mleko."],
  ["Klient zamówił pizzę i ją zwrócił.", "Klient zwrócił pizzę, którą wcześniej zamówił."],
  ["Zamawiający podpisał umowę.", "Zamawiający zawarł umowę."],
  ["Komisja wybrała ofertę.", "Komisja przyjęła ofertę."],
  ["Nie zapomnij o terminie.", "Pamiętaj o terminie."],
  ["Wybory odbędą się w maju.", "Głosowanie odbędzie się w maju."],
]) test("bez przeciwieństwa umowy, zamówienia, wyboru i pamięci: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.ok(!ids(x, y).includes("PRZECIWIENSTWO"));
});
