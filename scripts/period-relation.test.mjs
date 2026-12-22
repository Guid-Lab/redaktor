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
  ["Przez 14 dni nie wolno ćwiczyć.", "W ciągu 14 dni nie wolno ćwiczyć."],
  ["Nie stosuj maści przez 7 dni.", "Nie stosuj maści w ciągu 7 dni."],
  ["Kod można stosować przez 30 dni.", "Kod można stosować w ciągu 30 dni."],
  ["Rabat stosujemy przez 30 dni od zakupu.", "Rabat stosujemy w ciągu 30 dni od zakupu."],
  ["Zwrot przyjmujemy przez 14 dni.", "Zwrot przyjmujemy w ciągu 14 dni."],
  ["Przez 3 lata firma podwoiła przychody.", "W ciągu 3 lat firma podwoiła przychody."],
  ["Przez 3 lata zużycie wzrosło, choć stosujemy filtry.", "W ciągu 3 lat zużycie wzrosło, choć stosujemy filtry."],
  ["Przez 2 lata stosowania leku schudł.", "W ciągu 2 lat stosowania leku schudł."],
  ["Gdy stosujesz lek, zgłoś objawy przez 7 dni.", "Gdy stosujesz lek, zgłoś objawy w ciągu 7 dni."],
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

// Czynność, która trwa cały okres: „przez 30 dni” to codziennie, a „w ciągu 30 dni” może być raz.
for (const [a, b] of [
  ["Lek stosuj przez 30 dni.", "Lek stosuj w ciągu 30 dni."],
  ["Przez 30 dni stosuj lek.", "W ciągu 30 dni stosuj lek."],
  ["Antybiotyk przyjmuj przez 7 dni.", "Antybiotyk przyjmuj w ciągu 7 dni."],
  ["Tabletki należy zażywać przez dwa tygodnie.", "Tabletki należy zażywać w ciągu dwóch tygodni."],
  ["Krople należy stosować przez 10 dni.", "Krople należy stosować w terminie 10 dni."],
  ["Opatrunek noś przez 5 dni.", "Opatrunek noś w ciągu 5 dni."],
  ["Dane przechowujemy przez okres 3 lat.", "Dane przechowujemy w ciągu 3 lat."],
  ["Gotuj makaron przez 10 minut.", "Gotuj makaron w ciągu 10 minut."],
  ["Lek stosuj przez 30 dni, a potem zrób badania.", "Lek stosuj w ciągu 30 dni, a potem zrób badania."],
  ["Lek stosuj przez miesiąc.", "Lek stosuj w ciągu miesiąca."],
  ["Maść stosuj przez tydzień.", "Maść stosuj w ciągu tygodnia."],
  ["Zalecamy stosowanie leku przez 30 dni.", "Zalecamy stosowanie leku w ciągu 30 dni."],
  ["Ryż gotuj przez kwadrans.", "Ryż gotuj w ciągu kwadransa."],
]) test("„przez” okres wobec „w ciągu” okresu przy czynności, która trwa: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) {
    assert.deepEqual(ids(x, y, markdown), ["RELACJA-CZASU"]);
    assert.deepEqual(ids(x, x, markdown), []);
  }
});

// Ten sam okres bez liczby w innym związku nie jest zniknięciem miary.
for (const [a, b] of [
  ["Ofertę można złożyć przez miesiąc.", "Ofertę można złożyć w ciągu miesiąca."],
  ["Zwrot przyjmujemy przez rok.", "Zwrot przyjmujemy w ciągu roku."],
  ["Reklamację zgłaszaj przez tydzień.", "Reklamację zgłaszaj w terminie tygodnia."],
]) test("okres bez liczby zostaje: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), []);
});

for (const [a, b] of [
  ["Lek działa przez dobę.", "Lek działa po dobie."],
  ["Lek stosuj przez miesiąc.", "Lek stosuj po miesiącu."],
]) test("okres bez liczby daje jeden sygnał: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["RELACJA-CZASU"]);
});

for (const [a, b] of [
  ["Dostęp działa przez rok.", "Dostęp działa."],
  ["Ofertę złóż przez miesiąc.", "Ofertę złóż w ciągu tygodnia."],
  ["Lek stosuj przez miesiąc i zgłoś objawy w ciągu miesiąca.", "Lek stosuj i zgłoś objawy w ciągu miesiąca."],
  ["Umowa trwa przez miesiąc. Zapłać do jutra.", "Umowa trwa. Zapłać do jutra w ciągu miesiąca."],
]) test("okres bez liczby znika albo się zmienia: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) assert.ok(ids(x, y).includes("MIARA"));
});

test("zmiana okresu przy „przez” zostaje zmianą miary", () => {
  for (const [x, y] of both("Lek stosuj przez 30 dni.", "Lek stosuj przez 30 tygodni.")) assert.deepEqual(ids(x, y), ["MIARA"]);
});

// Okres bez liczby („po roku”, „w ciągu tygodnia”, „za godzinę”) to ten sam związek czasu co przy liczbie.
for (const [a, b] of [
  ["Wrócił po roku.", "Wrócił w ciągu roku."],
  ["Po roku pracy przysługuje premia.", "W ciągu roku pracy przysługuje premia."],
  ["Reklamację złóż w ciągu roku.", "Reklamację złóż po roku."],
  ["Opatrunek zmień po dobie.", "Opatrunek zmień w ciągu doby."],
  ["Zadzwoń za godzinę.", "Zadzwoń w ciągu godziny."],
  ["Wynik będzie za tydzień.", "Wynik będzie w tydzień."],
  ["Po kwadransie zdejmij garnek z ognia.", "W ciągu kwadransa zdejmij garnek z ognia."],
  ["Po minucie dodaj masło.", "W ciągu minuty dodaj masło."],
  ["Decyzja zapadnie w ciągu miesiąca.", "Decyzja zapadnie po miesiącu."],
  ["Zamówienie zrealizujemy w ciągu tygodnia.", "Zamówienie zrealizujemy po upływie tygodnia."],
  ["Reklamację złóż w terminie miesiąca.", "Reklamację złóż po upływie miesiąca."],
  ["Po kwartale rozliczamy premię.", "W ciągu kwartału rozliczamy premię."],
  ["Po półroczu rozliczamy premię.", "W ciągu półrocza rozliczamy premię."],
  ["Po upływie miesiąca złóż wniosek.", "Przed upływem miesiąca złóż wniosek."],
  ["W okresie roku od zakupu przysługuje zwrot.", "Po okresie roku od zakupu przysługuje zwrot."],
  ["Gwarancja wygasa po roku od zakupu.", "Gwarancja wygasa w ciągu roku od zakupu."],
  ["W rok sprzedano milion egzemplarzy.", "Po roku sprzedano milion egzemplarzy."],
  ["W ciągu dnia pij dużo wody.", "Po dniu pij dużo wody."],
  ["Po ponad roku wrócił.", "W ponad rok wrócił."],
  ["Po roku szkolnym wyjedź na wakacje.", "W ciągu roku szkolnego wyjedź na wakacje."],
  ["W czasie godziny lekcyjnej napisz pracę.", "Po godzinie lekcyjnej napisz pracę."],
  ["Przez rok płacisz mniej.", "Po roku płacisz mniej."],
  ["Przez tydzień obowiązuje promocja.", "Po tygodniu obowiązuje promocja."],
  ["**Po roku** umowa wygasa.", "**W ciągu roku** umowa wygasa."],
  ["Po **roku** umowa wygasa.", "W ciągu **roku** umowa wygasa."],
  ["- Wróć po tygodniu.\n- Zwrot po miesiącu.", "- Wróć w ciągu tygodnia.\n- Zwrot po miesiącu."],
  ["Zwrot nastąpi w ciągu tygodnia. Po roku konto wygasa.", "Zwrot nastąpi po tygodniu. Po roku konto wygasa."],
]) test("związek czasu przy okresie bez liczby: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) {
    assert.deepEqual(ids(x, y, markdown), ["RELACJA-CZASU"]);
    assert.deepEqual(ids(x, x, markdown), []);
  }
});

// „Pół roku” i „półtorej godziny” nie zmieniają formy po „przez”, „w” i „za”, więc związek czytamy z samego przyimka.
for (const [a, b] of [
  ["Po pół roku wrócił.", "W pół roku wrócił."],
  ["Po półtora roku wrócił.", "W półtora roku wrócił."],
  ["Po półtorej godziny wyjmij ciasto.", "W półtorej godziny wyjmij ciasto."],
  ["Przez pół godziny mieszaj.", "Po pół godziny mieszaj."],
  ["Przez pół roku płacisz mniej.", "Po pół roku płacisz mniej."],
  ["Za pół roku wracam.", "W pół roku wracam."],
]) test("związek czasu przy „pół” i „półtora”: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) {
    assert.deepEqual(ids(x, y, markdown), ["RELACJA-CZASU"]);
    assert.deepEqual(ids(x, x, markdown), []);
  }
});

// Ten sam związek innymi słowami, zwroty stałe, nazwane chwile i stawki zostają bez zgłoszenia.
for (const [a, b] of [
  ["Po upływie roku umowa wygasa.", "Po roku umowa wygasa."],
  ["Z upływem roku umowa wygasa.", "Po roku umowa wygasa."],
  ["W przeciągu miesiąca odpowiemy.", "W ciągu miesiąca odpowiemy."],
  ["Reklamację rozpatrzymy w tydzień.", "Reklamację rozpatrzymy w ciągu tygodnia."],
  ["W ciągu roku od dnia zawarcia umowy możesz odstąpić.", "W terminie roku od dnia zawarcia umowy możesz odstąpić."],
  ["Przez rok płacisz mniej.", "Przez okres roku płacisz mniej."],
  ["Wynik będzie za tydzień.", "Wynik będzie po tygodniu."],
  ["Po kwadransie zdejmij garnek z ognia.", "Garnek zdejmij z ognia po kwadransie."],
  ["Przed upływem roku złóż wniosek.", "Wniosek złóż przed upływem roku."],
  ["Ciasto piecz przez godzinę w 180 stopniach.", "Przez godzinę piecz ciasto w 180 stopniach."],
  ["Po roku pracy awansował, a w ciągu roku nauki zdał egzamin.", "W ciągu roku nauki zdał egzamin, a po roku pracy awansował."],
  ["W 5 dni po operacji wrócił do pracy.", "Po 5 dniach od operacji wrócił do pracy."],
  ["W rok po premierze sprzedano milion egzemplarzy.", "Po roku od premiery sprzedano milion egzemplarzy."],
  ["W godzinę po podaniu leku zmierz temperaturę.", "Po godzinie od podania leku zmierz temperaturę."],
  ["W miesiąc po ślubie wyjechali za granicę.", "Miesiąc po ślubie wyjechali za granicę."],
  ["W rok później wrócił do kraju.", "Rok później wrócił do kraju."],
  ["Rok po roku rosną ceny.", "Ceny rosną rok po roku."],
  ["Dzień po dniu wracał do zdrowia.", "Wracał do zdrowia dzień po dniu."],
  ["Pracował dzień w dzień bez przerwy.", "Bez przerwy pracował dzień w dzień."],
  ["W tygodniu pracuję, a w weekend odpoczywam.", "Pracuję w tygodniu, a odpoczywam w weekend."],
  ["Raz w roku wykonaj przegląd kotła.", "Przegląd kotła wykonaj raz w roku."],
  ["Raz w tygodniu podlewaj kwiaty.", "Kwiaty podlewaj raz na tydzień."],
  ["W ciągu dnia pij dużo wody.", "Za dnia pij dużo wody."],
  ["W dniu dzisiejszym urząd jest nieczynny.", "Dzisiaj urząd jest nieczynny."],
  ["W roku 2024 spółka zarobiła więcej.", "Spółka zarobiła więcej w roku 2024."],
  ["Po roku 2020 ceny wzrosły.", "Ceny wzrosły po roku 2020."],
  ["Po I kwartale wynik był dodatni.", "Wynik był dodatni po I kwartale."],
  ["Po godzinie szesnastej biuro jest zamknięte.", "Biuro jest zamknięte po godzinie szesnastej."],
  ["Po dobie hotelowej trzeba opuścić pokój.", "Pokój trzeba opuścić po dobie hotelowej."],
  ["Za dzień pracy płacimy 300 zł.", "Płacimy 300 zł za dzień pracy."],
  ["Zapłacił 200 zł za miesiąc najmu.", "Za miesiąc najmu zapłacił 200 zł."],
  ["Po roku przerwy wrócił do gry.", "Wrócił do gry po rocznej przerwie."],
]) test("okres bez liczby bez zmiany związku: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), []);
});

// Nazwana chwila zostaje pod starszym odczytem: „po godzinie 16” wobec „przed godziną 16” to nadal zmiana.
for (const [a, b] of [
  ["Po godzinie 16 biuro jest zamknięte.", "Przed godziną 16 biuro jest zamknięte."],
  ["Po dniu doręczenia decyzji wnieś odwołanie.", "Przed dniem doręczenia decyzji wnieś odwołanie."],
]) test("nazwana chwila zostaje zmianą związku: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), ["RELACJA-CZASU"]);
});

// Zamiana jednostki w okresie bez liczby to zmiana miary, także gdy związek czasu zostaje.
for (const [a, b] of [
  ["Wróć po tygodniu.", "Wróć po miesiącu."],
  ["W ciągu tygodnia odpowiemy.", "W ciągu miesiąca odpowiemy."],
  ["Gwarancja wygasa po roku od zakupu.", "Gwarancja wygasa po kwartale od zakupu."],
  ["Wróć za godzinę.", "Wróć za minutę."],
  ["Mieszaj przez minutę.", "Mieszaj przez godzinę."],
  ["Przez rok płacisz mniej.", "Przez miesiąc płacisz mniej."],
  ["Po upływie roku umowa wygasa.", "Po upływie miesiąca umowa wygasa."],
  ["Opatrunek zmień po dobie.", "Opatrunek zmień po tygodniu."],
  ["Za dzień pracy płacimy 300 zł.", "Za godzinę pracy płacimy 300 zł."],
  ["Decyzja zapadnie w ciągu miesiąca.", "Decyzja zapadnie w ciągu kwartału."],
  ["Gwarancja obowiązuje przez\nrok.", "Gwarancja obowiązuje przez\nmiesiąc."],
]) test("zamiana jednostki w okresie bez liczby: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), ["MIARA"]);
});

// Okres bez liczby i z liczbą to ten sam termin, gdy długość się zgadza. Tak samo „1 rok” i „rok”.
for (const [a, b] of [
  ["Wróć po tygodniu.", "Wróć po 7 dniach."],
  ["Wróć po roku.", "Wróć po 12 miesiącach."],
  ["Po 1 roku wrócił.", "Po roku wrócił."],
  ["Wróć po dobie.", "Wróć po 24 godzinach."],
  ["Zapłać w ciągu tygodnia.", "Zapłać w terminie siedmiu dni."],
  ["Zapłać w ciągu jednego miesiąca.", "Zapłać w ciągu miesiąca."],
  ["Zapłać w ciągu tygodnia 100 zł.", "Zapłać w ciągu 7 dni 100 zł."],
  ["Zapłać w ciągu **tygodnia**.", "Zapłać w ciągu **7 dni**."],
  ["Zapłać w ciągu minuty.", "Zapłać w ciągu 60 sekund."],
  ["Odpowiemy za godzinę.", "Odpowiemy za 60 minut."],
  ["Po kwadransie zdejmij garnek z ognia.", "Po 15 minutach zdejmij garnek z ognia."],
  ["Umowa zawarta na rok.", "Umowa zawarta na 12 miesięcy."],
  ["Termin przesunięto o tydzień.", "Termin przesunięto o 7 dni."],
  ["Mieszka tu od roku.", "Mieszka tu od 12 miesięcy."],
  ["Wrócił przed tygodniem.", "Wrócił przed 7 dniami."],
  ["Wyślij kopię w ciągu tygodnia.", "W ciągu 7 dni wyślij kopię."],
  ["Zapłać w ciągu tygodnia, a kopię wyślij pocztą.", "Zapłać w ciągu 7 dni, a kopię wyślij pocztą."],
]) test("ten sam okres z liczbą i bez: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), []);
});

for (const [a, b] of [
  ["Wróć po tygodniu.", "Wróć po 14 dniach."],
  ["Zapłać w ciągu miesiąca.", "Zapłać w ciągu 30 dni."],
  ["Wróć po roku.", "Wróć po 365 dniach."],
  ["Zapłać w ciągu dnia.", "Zapłać w ciągu 24 godzin."],
  ["Pracuj w ciągu dnia.", "Pracuj w ciągu 1 dnia."],
  ["Zapłać w ciągu tygodnia.", "Zapłać w ciągu 7 dni roboczych."],
  ["Zapłać w ciągu tygodnia.", "Zapłać w ciągu około 7 dni."],
  ["Raport wyślij w ciągu roku szkolnego.", "Raport wyślij w ciągu 12 miesięcy."],
  ["Rozliczenie wyślij w ciągu kwartału.", "Rozliczenie wyślij w ciągu 3 miesięcy."],
  ["Oferta na rok 2027.", "Oferta na 12 miesięcy."],
  ["Wróć po tygodniu.", "Wróć w ciągu 7 dni."],
  ["Zapłać w ciągu tygodnia i wyślij kopię.", "Zapłać i wyślij kopię w ciągu 7 dni."],
  ["Zapłać w ciągu tygodnia, a kopię wyślij w ciągu miesiąca.", "Zapłać w ciągu miesiąca, a kopię wyślij w ciągu 7 dni."],
  ["Zapłać w ciągu tygodnia, a kopię wyślij w ciągu 7 dni.", "Zapłać w ciągu tygodnia, a kopię wyślij."],
]) test("inny okres albo inna czynność: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.ok(ids(x, y, markdown).length > 0);
});

// Okres bez liczby, który zniknął albo doszedł, jest zmianą tak samo jak „w ciągu 7 dni”.
for (const [a, b] of [
  ["Zapłać w ciągu tygodnia.", "Zapłać."],
  ["Wróć po tygodniu.", "Wróć."],
  ["Umowa na rok.", "Umowa."],
  ["Odpowiemy za miesiąc.", "Odpowiemy."],
  ["Po roku umowa wygasa.", "Umowa wygasa."],
  ["Raport wyślij w ciągu kwartału.", "Raport wyślij."],
  ["Termin przesunięto o tydzień.", "Termin przesunięto."],
  ["Reklamację złóż w ciągu roku od zakupu.", "Reklamację złóż od zakupu."],
  ["Zapłać w ciągu tygodnia. Kopię wyślij w ciągu tygodnia.", "Zapłać w ciągu tygodnia. Kopię wyślij."],
  ["Zapłać w ciągu tygodnia. Odpowiemy po 7 dniach.", "Zapłać. Odpowiemy po 7 dniach."],
  ["Zapłać 50 zł w ciągu tygodnia.", "Zapłać 50 zł."],
  ["Zapłać 50 zł. Resztę oddaj za tydzień.", "Zapłać 50 zł. Resztę oddaj."],
]) test("okres bez liczby zniknął: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), ["MIARA"]);
});

for (const [a, b] of [
  ["Raport wyślij w ciągu tygodnia.", "Masz tydzień na wysłanie raportu."],
  ["Umowę zawarto na rok.", "Zawarto umowę roczną."],
  ["Wróć za tydzień.", "Wróć w przyszłym tygodniu."],
  ["Płać 50 zł za miesiąc.", "Płać 50 zł miesięcznie."],
  ["W ciągu dnia pracujemy.", "Pracujemy w dzień."],
]) test("okres bez liczby nazwany inaczej: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), []);
});

// „Kilka dni” i „cały rok” nie mają policzalnej długości, więc nie są tym samym co „tydzień” albo „12 miesięcy”.
for (const [a, b] of [
  ["Wróć w ciągu kilku dni.", "Wróć w ciągu tygodnia."],
  ["Umowa na kilka lat.", "Umowa na rok."],
  ["Umowa na cały rok.", "Umowa na 12 miesięcy."],
  ["Wróć za tydzień.", "Wróć za kilkanaście dni."],
]) test("okres nieokreślony: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of modes) assert.deepEqual(ids(x, y, markdown), ["MIARA"]);
});
