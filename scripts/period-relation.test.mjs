import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const both = (a, b) => [[a, b], [b, a]];
const modes = [true, false];

// „Po 5 dniach” zaczyna się po okresie, „w ciągu 5 dni” kończy się przed jego upływem. Miara zostaje, sens się odwraca.
for (const [a, b] of [
  ["Odpowiemy po 5 dniach.", "Odpowiemy w ciągu 5 dni."],
  ["Umowa wygasa po 30 dniach.", "Umowa wygasa przed upływem 30 dni."],
  ["Odstąpić można po 14 dniach od zawarcia umowy.", "Odstąpić można w terminie 14 dni od zawarcia umowy."],
  ["Odstąpić można po upływie 14 dni od zawarcia umowy.", "Odstąpić można przed upływem 14 dni od zawarcia umowy."],
  ["Zamówienie zrealizujemy w ciągu 14 dni.", "Zamówienie zrealizujemy po upływie 14 dni."],
  ["Reklamację złóż w terminie 14 dni.", "Reklamację złóż po upływie 14 dni."],
  ["Z upływem 30 dni umowa wygasa.", "Przed upływem 30 dni umowa wygasa."],
  ["Reklamację rozpatrujemy po 14 dniach.", "Reklamację rozpatrujemy w 14 dni."],
  ["Po pięciu dniach wyślij ponaglenie.", "W pięć dni wyślij ponaglenie."],
  ["Lek podaje się po dwóch godzinach od posiłku.", "Lek podaje się w ciągu dwóch godzin od posiłku."],
  ["Po 2 h od podania leku zmierz ciśnienie.", "W ciągu 2 h od podania leku zmierz ciśnienie."],
  ["Towar wysyłamy po 14 dniach roboczych.", "Towar wysyłamy w ciągu 14 dni roboczych."],
  ["Po kilku dniach objawy ustąpiły.", "W ciągu kilku dni objawy ustąpiły."],
  ["Po 3 pełnych latach nabywasz prawo.", "W ciągu 3 pełnych lat nabywasz prawo."],
  ["W ciągu kolejnych 30 dni wyślemy towar.", "Po kolejnych 30 dniach wyślemy towar."],
  ["Umowa wygasa w ciągu 30 dni.", "Umowa wygasa za 30 dni."],
  ["Odpowiemy w 5 dni.", "Odpowiemy za 5 dni."],
  ["Odpowiemy w okresie 5 dni.", "Odpowiemy po okresie 5 dni."],
  ["Odpowiemy na przestrzeni 5 dni.", "Odpowiemy po 5 dniach."],
  ["Odpowiemy po około 5 dniach.", "Odpowiemy w ciągu około 5 dni."],
  ["Odpowiemy po co najmniej 5 dniach.", "Odpowiemy w ciągu co najmniej 5 dni."],
  ["**Po 5 dniach** wyślij ponaglenie.", "**W ciągu 5 dni** wyślij ponaglenie."],
  ["Po **5 dniach** wyślij ponaglenie.", "W ciągu **5 dni** wyślij ponaglenie."],
  ["- Odpowiemy w ciągu 14 dni.\n- Zwrot po 30 dniach.", "- Odpowiemy po 14 dniach.\n- Zwrot po 30 dniach."],
  ["Zwrot nastąpi w ciągu 14 dni. Po 30 dniach konto wygasa.", "Zwrot nastąpi po 14 dniach. Po 30 dniach konto wygasa."],
]) test("związek czasu przy mierze: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) {
    assert.deepEqual(ids(x, y, markdown), ["RELACJA-CZASU"]);
    assert.deepEqual(ids(x, x, markdown), []);
  }
});

// Okres w innej jednostce to nadal ten sam okres, więc zmianę związku widać też po przeliczeniu.
for (const [a, b] of [
  ["Towar wysyłamy po upływie 14 dni od zamówienia.", "Towar wysyłamy w ciągu dwóch tygodni od zamówienia."],
  ["Gwarancja wygasa po 24 miesiącach.", "Gwarancja wygasa w ciągu 2 lat."],
  ["Po 30 minutach wyłącz piekarnik.", "W ciągu pół godziny wyłącz piekarnik."],
]) test("związek czasu po przeliczeniu okresu: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), ["RELACJA-CZASU"]);
});

test("dwa odwrócone związki dają dwa zgłoszenia", () => {
  for (const [x, y] of both("Zwrot nastąpi w ciągu 14 dni. Po 30 dniach konto wygasa.", "Zwrot nastąpi po 14 dniach. W ciągu 30 dni konto wygasa."))
    assert.deepEqual(ids(x, y), ["RELACJA-CZASU", "RELACJA-CZASU"]);
});

// Zwrot „w ciągu” albo „po upływie” na końcu wiersza czeka na okres z następnego wiersza.
for (const [a, b] of [
  ["Odpowiemy w ciągu\n14 dni.", "Odpowiemy po 14 dniach."],
  ["Odpowiemy po upływie\n14 dni.", "Odpowiemy w ciągu 14 dni."],
  ["Odpowiemy w\nciągu 14 dni.", "Odpowiemy po\n14 dniach."],
  ["Odwołanie wnieś w terminie\n7 dni od doręczenia.", "Odwołanie wnieś po 7 dniach od doręczenia."],
  ["Odpowiemy w ciągu\nDwóch tygodni.", "Odpowiemy po dwóch tygodniach."],
]) test("związek czasu w zawiniętym wierszu: " + JSON.stringify(a), () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) {
    assert.deepEqual(ids(x, y, markdown), ["RELACJA-CZASU"]);
    assert.deepEqual(ids(x, x.replace("\n", " "), markdown), []);
  }
});

// Te same związki w innym zapisie, szyku i wierszu nie dają zgłoszenia.
for (const [a, b] of [
  ["Po upływie 14 dni umowa wygasa.", "Umowa wygasa po 14 dniach."],
  ["Po upływie 14 dni umowa wygasa.", "Z upływem 14 dni umowa wygasa."],
  ["Przed upływem 14 dni możesz zrezygnować.", "W ciągu 14 dni możesz zrezygnować."],
  ["W terminie 7 dni od doręczenia wnieś odwołanie.", "Odwołanie wnieś w ciągu 7 dni od doręczenia."],
  ["Projekt wykonamy w 3 dni.", "Projekt wykonamy w ciągu 3 dni."],
  ["Projekt wykonamy w 3 dni.", "W trzy dni wykonamy projekt."],
  ["Gwarancja wygasa po 24 miesiącach.", "Gwarancja wygasa po upływie dwóch lat."],
  ["Po 30 minutach wyłącz piekarnik.", "Po upływie pół godziny wyłącz piekarnik."],
  ["Zapłać w ciągu 7 dni roboczych.", "W terminie 7 dni roboczych zapłać."],
  ["Po ponad 5 dniach odpowiedział.", "Odpowiedział po upływie ponad 5 dni."],
  ["Odpowiemy po okresie 30 dni.", "Po 30 dniach odpowiemy."],
  ["Odpowiemy za 5 dni.", "Za pięć dni odpowiemy."],
  ["Odpowiemy po **14 dniach**.", "Odpowiemy po 14 dniach."],
  ["Odpowiemy w ciągu **14 dni**.", "Odpowiemy przed upływem 14 dni."],
  ["Po 5 minutach i po 10 minutach zamieszaj.", "Zamieszaj po 5 minutach i po 10 minutach."],
  ["W ciągu 5 minut albo po 10 minutach zamieszaj.", "Zamieszaj w ciągu 5 minut albo po 10 minutach."],
  ["Nie wcześniej niż po 5 dniach wyślemy fakturę.", "Fakturę wyślemy nie wcześniej niż po 5 dniach."],
  ["Odwołanie wniesiono w terminie\nDecyzja zapadła po 14 dniach.", "Odwołanie wniesiono w terminie\nPo 14 dniach zapadła decyzja."],
  ["## Zwrot po 30 dniach\n\nOdpowiemy w ciągu 14 dni.", "## Zwrot po 30 dniach\n\nW ciągu 14 dni odpowiemy."],
]) test("ten sam związek czasu: " + JSON.stringify(a) + " → " + JSON.stringify(b), () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), []);
});

// „Po 5 dni urlopu” znaczy „każdemu 5 dni”, „w 3 dniu” to numer dnia, a „przed 5 sędziami” nie mówi o czasie.
for (const [a, b] of [
  ["Pracownicy dostali po 5 dni urlopu.", "Po 5 dni urlopu dostali pracownicy."],
  ["Dostali po 2 godziny przerwy.", "Po 2 godziny przerwy dostali."],
  ["Po 3 dni w tygodniu pracują zdalnie.", "Zdalnie pracują po 3 dni w tygodniu."],
  ["W 3 dniu szkolenia odbędzie się test.", "Test odbędzie się w 3 dniu szkolenia."],
  ["Zapłacił za 5 dni pobytu.", "Za 5 dni pobytu zapłacił."],
  ["Stawka za 2 godziny pracy wynosi 100 zł.", "Za 2 godziny pracy stawka wynosi 100 zł."],
  ["Wynagrodzenie za 3 miesiące wypłacono po 3 miesiącach.", "Po 3 miesiącach wypłacono wynagrodzenie za 3 miesiące."],
  ["Stanął przed 5 sędziami.", "Przed 5 sędziami stanął."],
  ["Urodził się przed rokiem 2019.", "Urodził się przed 2019 rokiem."],
  ["Spotkanie zaczyna się przed godziną 12.", "Przed godziną 12 zaczyna się spotkanie."],
  ["Powiedz temu panu, że czekamy 5 dni.", "Temu panu powiedz, że czekamy 5 dni."],
  ["Kurs trwa od 5 dni.", "Od 5 dni trwa kurs."],
]) test("fraza podobna do związku czasu: " + a, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), []);
});

// „Przed 5 dniami” i „przed rokiem” znaczą to samo co „5 dni temu” i „rok temu”.
for (const [a, b] of [
  ["Wrócił przed 5 dniami.", "Wrócił 5 dni temu."],
  ["Wrócił przed 5 dniami.", "5 dni temu wrócił."],
  ["Wrócił przed dwoma tygodniami.", "Wrócił dwa tygodnie temu."],
  ["Wrócił przed kilkoma dniami.", "Wrócił kilka dni temu."],
  ["Przed 3 laty firma zmieniła siedzibę.", "Firma zmieniła siedzibę 3 lata temu."],
  ["Przed trzema laty firma zmieniła siedzibę.", "Trzy lata temu firma zmieniła siedzibę."],
  ["Wrócił przed rokiem.", "Wrócił rok temu."],
  ["Wrócił przed laty.", "Wrócił lata temu."],
]) test("„przed” z narzędnikiem jak „temu”: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), []);
});

// Zamiana „temu” na „po”, „w ciągu” albo „za” przenosi zdarzenie w inne miejsce na osi czasu. Zgłoszenie jest jedno.
for (const [a, b] of [
  ["Wrócił przed 5 dniami.", "Wrócił po 5 dniach."],
  ["Wrócił przed 5 dniami.", "Wrócił w ciągu 5 dni."],
  ["Wrócił przed dwoma tygodniami.", "Wrócił po dwóch tygodniach."],
  ["Zgłoszenie złożono po 3 miesiącach.", "Zgłoszenie złożono przed 3 miesiącami."],
  ["Wrócił przed rokiem.", "Wrócił po roku."],
  ["Wrócił po tygodniu.", "Wrócił przed tygodniem."],
  ["Wrócił 5 dni temu.", "Wrócił po 5 dniach."],
  ["Wrócił 5 dni temu.", "Wrócił w ciągu 5 dni."],
]) test("„temu” zamienione na inny związek: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), ["TERMIN"]);
});

test("zmiana okresu przy „przed” z narzędnikiem zostaje zmianą miary", () => {
  for (const b of ["Wrócił przed trzema tygodniami.", "Wrócił przed dwoma miesiącami."])
    for (const [x, y] of both("Wrócił przed dwoma tygodniami.", b)) assert.deepEqual(ids(x, y), ["MIARA"]);
});

// Słowo „temu” stoi raz przed miarą, raz po niej, więc samo nie świadczy o zmianie kolejności.
for (const [a, b] of [
  ["Rok temu kupiliśmy 3 maszyny.", "3 maszyny kupiliśmy rok temu."],
  ["Kilka dni temu wysłaliśmy fakturę na 500 zł.", "Fakturę na 500 zł wysłaliśmy kilka dni temu."],
]) test("„temu” przestawione względem miary: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), []);
});

test("okres przed „temu” zmieniony przy przestawieniu zostaje zmianą", () => {
  for (const [x, y] of both("Kilka dni temu wysłaliśmy fakturę na 500 zł.", "Fakturę na 500 zł wysłaliśmy kilka tygodni temu.")) assert.ok(ids(x, y).length > 0);
});

// „Przez 5 dni” trwa cały okres, „po 5 dniach” zaczyna się po nim. Miara zostaje, sens się odwraca.
for (const [a, b] of [
  ["Lek stosuj przez 30 dni.", "Lek stosuj po 30 dniach."],
  ["Opatrunek noś przez dwa tygodnie.", "Opatrunek noś po dwóch tygodniach."],
  ["Gotuj przez 20 minut.", "Gotuj po 20 minutach."],
  ["Ciasto piecz przez 40 min.", "Ciasto piecz po 40 min."],
  ["Dane przetwarzamy przez okres 3 lat.", "Dane przetwarzamy po okresie 3 lat."],
  ["Kartę przechowuj przez okres 10 lat.", "Kartę przechowuj po upływie 10 lat."],
  ["Z upływem 3 lat roszczenie wygasa.", "Przez 3 lata roszczenie wygasa."],
  ["Roszczenie można zgłaszać przez 2 lata.", "Roszczenie można zgłaszać za 2 lata."],
  ["Zakaz obowiązuje przez 14 dni od doręczenia.", "Zakaz obowiązuje po 14 dniach od doręczenia."],
  ["Przez 14 dni roboczych biuro będzie zamknięte.", "Po 14 dniach roboczych biuro będzie zamknięte."],
  ["Dostęp działa przez kilka dni.", "Dostęp działa po kilku dniach."],
  ["Przez kolejne 30 dni konto jest aktywne.", "Po kolejnych 30 dniach konto jest aktywne."],
  ["Mieszaj przez około 5 minut.", "Mieszaj po około 5 minutach."],
  ["Urządzenie ładuj przez co najmniej 3 godziny.", "Urządzenie ładuj po co najmniej 3 godzinach."],
  ["Gwarancja działa przez 24 miesiące.", "Gwarancja działa po 2 latach."],
  ["**Przez 5 dni** nie wysyłaj ponaglenia.", "**Po 5 dniach** nie wysyłaj ponaglenia."],
  ["Przez **5 dni** nie wysyłaj ponaglenia.", "Po **5 dniach** nie wysyłaj ponaglenia."],
  ["- Lek stosuj przez 7 dni.\n- Kontrola po 30 dniach.", "- Lek stosuj po 7 dniach.\n- Kontrola po 30 dniach."],
  ["Rabat obowiązuje przez 14 dni. Po 30 dniach konto wygasa.", "Rabat obowiązuje po 14 dniach. Po 30 dniach konto wygasa."],
]) test("„przez” okres wobec „po” okresie: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) {
    assert.deepEqual(ids(x, y, markdown), ["RELACJA-CZASU"]);
    assert.deepEqual(ids(x, x, markdown), []);
  }
});

// „Przez 30 dni” bywa tym samym terminem co „w ciągu 30 dni”, a samo „przez” przy czasie trwania można pominąć.
for (const [a, b] of [
  ["Ofertę można złożyć przez 30 dni.", "Ofertę można złożyć w terminie 30 dni."],
  ["Lek stosuj przez 30 dni.", "Lek stosuj w ciągu 30 dni."],
  ["Lek stosuj przez 30 dni.", "Przez 30 dni stosuj lek."],
  ["Gwarancja obowiązuje przez 24 miesiące.", "Gwarancja obowiązuje przez 2 lata."],
  ["Sklep jest zamknięty przez 2 tygodnie.", "Sklep jest zamknięty przez 14 dni."],
  ["Dokumenty przechowujemy przez 5 lat.", "Dokumenty przechowujemy 5 lat."],
  ["Dokumenty przechowujemy przez okres 5 lat.", "Dokumenty przechowujemy przez 5 lat."],
  ["Kurs trwa przez 6 miesięcy.", "Kurs trwa pół roku."],
  ["Mieszaj przez około 5 minut.", "Mieszaj około 5 minut."],
  ["Lek stosuj przez 30 dni, a po 30 dniach zgłoś się do lekarza.", "Lek stosuj przez 30 dni, a do lekarza zgłoś się po 30 dniach."],
  ["Przez 3 lata płacił, a po 3 latach przestał.", "Płacił przez 3 lata, a przestał po 3 latach."],
  ["Po 3 latach pracy przez 2 miesiące odpoczywał.", "Po 3 latach pracy odpoczywał przez 2 miesiące."],
  ["Przesyłkę wysłano przez kuriera 5 dni temu.", "5 dni temu przesyłkę wysłano przez kuriera."],
  ["Przesyłkę dostarczymy przez kuriera w ciągu 5 dni.", "W ciągu 5 dni przesyłkę dostarczymy przez kuriera."],
  ["Pomnóż stawkę przez 30 dni.", "Stawkę pomnóż przez 30 dni."],
  ["Przejdź przez 3 etapy rekrutacji.", "Przejdź 3 etapy rekrutacji."],
]) test("„przez” okres bez zmiany związku: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), []);
});

test("zmiana okresu przy „przez” zostaje zmianą miary", () => {
  for (const [x, y] of both("Lek stosuj przez 30 dni.", "Lek stosuj przez 30 tygodni.")) assert.deepEqual(ids(x, y), ["MIARA"]);
});
