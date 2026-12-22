import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { clock } from "./cpu-clock.mjs";

const all = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes;
const title = (a, b) => a.replaceAll("\n", " / ") + " → " + b.replaceAll("\n", " / ");

// Te same wyrazy, ale w zamienionych zdaniach. Jedna zamiana to jeden sygnał.
for (const [a, b] of [
  ["Dzieci wchodzą wejściem A, a dorośli wejściem B.", "Dzieci wchodzą wejściem B, a dorośli wejściem A."],
  ["Kuchnia jest na parterze. Łazienka jest na piętrze.", "Kuchnia jest na piętrze. Łazienka jest na parterze."],
  ["Kierownik zatwierdza urlop. Dyrektor zatwierdza premię.", "Kierownik zatwierdza premię. Dyrektor zatwierdza urlop."],
  ["Zielony przycisk włącza pompę. Czerwony przycisk wyłącza wentylator.", "Zielony przycisk włącza wentylator. Czerwony przycisk wyłącza pompę."],
  ["W Krakowie mieszka brat. W Gdyni mieszka siostra.", "W Krakowie mieszka siostra. W Gdyni mieszka brat."],
  ["- Kraków: Jan\n- Gdynia: Anna", "- Kraków: Anna\n- Gdynia: Jan"],
  ["Faktury wysyłaj do księgowości. Umowy wysyłaj do sekretariatu.", "Faktury wysyłaj do sekretariatu. Umowy wysyłaj do księgowości."],
  ["Sprzedawca pakuje towar. Kurier odbiera paczkę.", "Kurier pakuje towar. Sprzedawca odbiera paczkę."],
  ["Białe wino podaj do ryby. Czerwone wino podaj do steku.", "Białe wino podaj do steku. Czerwone wino podaj do ryby."],
  ["Plik logo.png wstaw do nagłówka. Plik tlo.png wstaw do stopki.", "Plik logo.png wstaw do stopki. Plik tlo.png wstaw do nagłówka."],
  ["Polecenie start uruchamia usługę. Polecenie stop zatrzymuje proces.", "Polecenie start uruchamia proces. Polecenie stop zatrzymuje usługę."],
  ["Wariant A jest tańszy. Wariant B jest szybszy.", "Wariant A jest szybszy. Wariant B jest tańszy."],
  ["Formularz A składa pracownik. Formularz B składa kierownik.", "Formularz A składa kierownik. Formularz B składa pracownik."],
  ["Dzieci wchodzą wejściem A, dorośli wejściem B.", "Dzieci wchodzą wejściem B, dorośli wejściem A."],
  ["Kuchnia jest na parterze; łazienka jest na piętrze.", "Kuchnia jest na piętrze; łazienka jest na parterze."],
  ["Tabletkę A przyjmij na czczo. Tabletkę B przyjmij po posiłku.", "Tabletkę A przyjmij po posiłku. Tabletkę B przyjmij na czczo."],
  ["Kuchnia – parter, łazienka – piętro.", "Kuchnia – piętro, łazienka – parter."],
  ["* Kraków: Jan\n* Gdynia: Anna\n* Lublin: Piotr", "* Kraków: Anna\n* Gdynia: Jan\n* Lublin: Piotr"],
  ["* Wniosek o urlop: kierownik\n* Wniosek o zwrot: księgowość\n* Wniosek o sprzęt: administrator", "* Wniosek o urlop: księgowość\n* Wniosek o zwrot: kierownik\n* Wniosek o sprzęt: administrator"],
  ["1. Otwórz zawór.\n2. Włącz pompę.", "1. Otwórz pompę.\n2. Włącz zawór."],
  ["Umowę najmu podpisuje zarząd. Umowę sprzedaży podpisuje pełnomocnik.", "Umowę najmu podpisuje pełnomocnik. Umowę sprzedaży podpisuje zarząd."],
  ["Tata gotuje obiad. Mama naprawia samochód. Syn odkurza pokój.", "Tata naprawia samochód. Mama gotuje obiad. Syn odkurza pokój."],
  ["Kraków: Jan\nGdynia: Anna\nLublin: Piotr", "Kraków: Anna\nGdynia: Jan\nLublin: Piotr"],
  ["1) Wniosek o urlop: kierownik\n2) Wniosek o zwrot: księgowość", "1) Wniosek o urlop: księgowość\n2) Wniosek o zwrot: kierownik"],
]) test(`Zgłaszamy informacje zamienione między zdaniami: ${title(a, b)}`, () => {
  for (const [x, y] of [[a, b], [b, a]]) for (const markdown of [true, false])
    assert.deepEqual(all(x, y, markdown).map((c) => c.id), ["ZAMIANA"], `${x} → ${y}`);
});

// Inny szyk, kolejność zdań, połączenie i podział zdań nie zmieniają powiązań.
for (const [a, b] of [
  ["Czerwona lampka oznacza błąd. Zielona lampka oznacza gotowość.", "Zielona lampka oznacza gotowość, a czerwona – błąd."],
  ["Dzieci wchodzą wejściem A, a dorośli wejściem B.", "Dorośli wchodzą wejściem B, a dzieci wejściem A."],
  ["Dzieci wchodzą wejściem A. Dorośli wchodzą wejściem B.", "Dzieci wchodzą wejściem A, a dorośli wejściem B."],
  ["Kuchnia jest na parterze. Łazienka jest na piętrze.", "Na parterze jest kuchnia, a na piętrze łazienka."],
  ["Kuchnia jest na parterze. Łazienka jest na piętrze.", "Na piętrze jest łazienka. Na parterze jest kuchnia."],
  ["Firma produkuje okna. Firma sprzedaje drzwi.", "Firma produkuje okna i sprzedaje drzwi."],
  ["Biblioteka ma nową czytelnię. Czytelnia ma duże okna.", "Biblioteka ma nową czytelnię z dużymi oknami."],
  ["Otwórz okno programu. Wybierz kartę Widok. Kliknij przycisk Zapisz.", "W oknie programu wybierz kartę Widok i kliknij przycisk Zapisz."],
  ["Projekt realizuje szkoła. Projekt finansuje gmina.", "Szkoła realizuje projekt, a gmina go finansuje."],
  ["Kierownik zatwierdza urlop, a dyrektor premię.", "Urlop zatwierdza kierownik. Premię zatwierdza dyrektor."],
  ["Faktury wysyłaj do księgowości. Umowy wysyłaj do sekretariatu.", "Do księgowości wysyłaj faktury, a do sekretariatu umowy."],
  ["Nasz zespół opracował plan. Plan obejmuje szkolenia dla pracowników. Szkolenia prowadzą eksperci.", "Nasz zespół opracował plan szkoleń dla pracowników. Prowadzą je eksperci."],
  ["Raport opisuje wyniki badania. Autorzy raportu omawiają też wnioski.", "Autorzy raportu opisują wyniki badania i omawiają wnioski."],
  ["Warsztaty odbędą się w bibliotece. Po warsztatach zapraszamy na poczęstunek.", "W bibliotece odbędą się warsztaty, a po nich poczęstunek."],
  ["Aplikacja wyświetla listę zadań. Użytkownik sortuje zadania według daty.", "Aplikacja wyświetla zadania, a użytkownik sortuje listę według daty."],
  ["Pracownik wypełnia formularz. Kierownik podpisuje formularz. Kadry archiwizują formularz.", "Pracownik wypełnia formularz, kierownik go podpisuje, a kadry archiwizują."],
  ["W menu wybierz Ustawienia. W oknie Ustawienia zaznacz opcję Powiadomienia.", "W menu wybierz Ustawienia, a potem zaznacz opcję Powiadomienia."],
  ["Parking znajduje się za budynkiem. Wejście znajduje się od strony ulicy Długiej.", "Wejście jest od strony ulicy Długiej, a parking za budynkiem."],
  ["Miasto wyremontowało park. Mieszkańcy chętnie odpoczywają w parku. Dzieci bawią się na nowym placu zabaw.", "Mieszkańcy chętnie odpoczywają w wyremontowanym parku miasta, a dzieci bawią się na nowym placu zabaw."],
  ["Lekarz bada pacjenta. Pielęgniarka podaje leki.", "Pacjenta bada lekarz. Leki podaje pielęgniarka."],
  ["Jan mieszka w Krakowie. Anna pracuje w Gdyni.", "W Krakowie mieszka Jan. W Gdyni pracuje Anna."],
  ["Biura mamy w dużym Krakowie, małej Łodzi i Gdańsku.", "Biura mamy w Gdańsku, dużym Krakowie i małej Łodzi."],
  ["Różnica między ceną a kosztem rośnie.", "Różnica między kosztem a ceną rośnie."],
  ["Kup chleb, masło, zimne mleko.", "Kup zimne mleko, masło, chleb."],
  ["Tata gotuje obiad. Mama naprawia samochód. Syn odkurza pokój.", "Syn odkurza pokój. Mama naprawia samochód. Tata gotuje obiad."],
  ["Tata gotuje obiad. Mama naprawia samochód. Syn odkurza pokój.", "Tata gotuje obiad, mama naprawia samochód, a syn odkurza pokój."],
  ["Nasza firma działa od lat. Oferujemy szeroki wybór mebli. Meble wykonujemy z drewna.", "Nasza firma od lat oferuje szeroki wybór mebli. Wykonujemy je z drewna."],
  ["Szkolenie trwa dwa dni. Pierwszego dnia omawiamy teorię. Drugiego dnia ćwiczymy w grupach.", "Szkolenie trwa dwa dni. Pierwszego omawiamy teorię, a drugiego ćwiczymy w grupach."],
  ["Po zalogowaniu zobaczysz pulpit. Na pulpicie znajdziesz listę projektów. Kliknij projekt, aby zobaczyć szczegóły.", "Po zalogowaniu na pulpicie zobaczysz listę projektów. Aby zobaczyć szczegóły, kliknij projekt."],
  ["System zapisuje dane w bazie. Administrator tworzy kopię bazy. Kopia trafia na serwer.", "System zapisuje dane w bazie. Administrator tworzy jej kopię na serwerze."],
  ["Dostawa jest bezpłatna. Zwrot towaru jest płatny.", "Zwrot towaru jest płatny. Dostawa jest bezpłatna."],
  ["Wydajność procesora wzrosła. Zużycie energii spadło.", "Zużycie energii spadło, a wydajność procesora wzrosła."],
  ["Rodzice podpisują zgodę. Nauczyciel zbiera zgody. Dyrektor zatwierdza wycieczkę.", "Rodzice podpisują zgodę, którą zbiera nauczyciel. Wycieczkę zatwierdza dyrektor."],
  ["W mieście rośnie liczba rowerzystów. Władze budują nowe ścieżki rowerowe. Kierowcy narzekają na korki.", "Kierowcy narzekają na korki. Władze budują nowe ścieżki rowerowe, bo w mieście rośnie liczba rowerzystów."],
  ["Autor opisuje historię miasta. Książka zawiera wiele zdjęć. Zdjęcia pochodzą z archiwum miasta.", "Książka opisuje historię miasta. Autor zamieścił w niej wiele zdjęć z archiwum miasta."],
  ["Zespół przygotował raport. Zarząd przyjął raport. Zespół wdroży zalecenia.", "Zarząd przyjął raport, który przygotował zespół. Ten sam zespół wdroży zalecenia."],
  ["Kraków: Jan\nGdynia: Anna\nLublin: Piotr", "Lublin: Piotr\nGdynia: Anna\nKraków: Jan"],
  ["Nasz oddział w Krakowie przyjmuje wnioski, a oddział\nw Gdyni wydaje decyzje.", "Nasz oddział w Krakowie przyjmuje\nwnioski, a oddział w Gdyni wydaje\ndecyzje."],
]) test(`Przyjmujemy te same powiązania: ${title(a, b)}`, () => {
  for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(all(x, y), [], `${x} → ${y}`);
});

// Zamienione liczby, terminy, nazwy i przeciwieństwa ma już własny sygnał.
for (const [a, b] of [
  ["Pierwszy rozdział omawia metodę. Drugi rozdział przedstawia wyniki.", "Pierwszy rozdział przedstawia wyniki. Drugi rozdział omawia metodę."],
  ["Wniosek składa się online. Reklamację składa się listownie.", "Wniosek składa się listownie. Reklamację składa się online."],
  ["Okna myje Anna, a podłogi Piotr.", "Okna myje Piotr, a podłogi Anna."],
  ["Psy szczepimy wiosną. Koty szczepimy jesienią.", "Psy szczepimy jesienią. Koty szczepimy wiosną."],
  ["Psy szczepimy wiosną, a koty jesienią.", "Psy szczepimy jesienią, a koty wiosną."],
  ["Pokój pierwszy ma balkon. Pokój drugi ma taras.", "Pokój pierwszy ma taras. Pokój drugi ma balkon."],
  ["Syrop podaj dziecku rano. Tabletkę podaj dziecku wieczorem.", "Syrop podaj dziecku wieczorem. Tabletkę podaj dziecku rano."],
  ["Plan Start obejmuje 5 kont. Plan Pro obejmuje 20 kont.", "Plan Start obejmuje 20 kont. Plan Pro obejmuje 5 kont."],
  ["Śniadanie jest o 8.00. Obiad jest o 13.00.", "Śniadanie jest o 13.00. Obiad jest o 8.00."],
]) test(`Nie powtarzamy dokładniejszego sygnału: ${title(a, b)}`, () => {
  const ids = all(a, b).map((c) => c.id);
  assert.ok(ids.length && !ids.includes("ZAMIANA"), ids.join());
});

// Przeciwne słowa zostają na miejscu, a wymieniła się reszta zdań: jeden sygnał zamiast dwóch na krzyż.
for (const [a, b] of [
  ["Zamawiający przekazuje projekt. Wykonawca przekazuje harmonogram.", "Zamawiający przekazuje harmonogram. Wykonawca przekazuje projekt."],
  ["Duży zbiornik zasila kuchnię.\nMały zbiornik zasila łazienkę.", "Duży zbiornik zasila łazienkę.\nMały zbiornik zasila kuchnię."],
]) test(`Zamiana przy przeciwnych słowach to jeden sygnał: ${title(a, b)}`, () => {
  for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(all(x, y).map((c) => c.id), ["ZAMIANA"], `${x} → ${y}`);
});

test("Sygnał wskazuje wyraz, który zmienił zdanie, i pyta o powiązanie", () => {
  const result = audit("Oddział nr 1 działa w Krakowie.\nOddział nr 2 działa w Gdyni.", "Oddział nr 1 działa w Gdyni.\nOddział nr 2 działa w Krakowie.");
  assert.deepEqual(result.changes, [{ id: "ZAMIANA", before: { line: 1, column: 23, frag: "Krakowie" }, after: { line: 1, column: 23, frag: "Gdyni" } }]);
  assert.match(reportAudit(result).join?.("\n") ?? String(reportAudit(result)), /stoi w tym samym zdaniu/u);
});

test("Dwie niezależne zamiany to dwa sygnały", () => {
  const before = "Czerwona lampka oznacza błąd. Zielona lampka oznacza gotowość.\n\nFaktury wysyłaj do księgowości. Umowy wysyłaj do sekretariatu.";
  const after = "Czerwona lampka oznacza gotowość. Zielona lampka oznacza błąd.\n\nFaktury wysyłaj do sekretariatu. Umowy wysyłaj do księgowości.";
  assert.deepEqual(all(before, after).map((c) => [c.id, c.before.line]), [["ZAMIANA", 1], ["ZAMIANA", 3]]);
});

test("Zamianę widać także wtedy, gdy zmieniono szyk zdań", () => {
  for (const after of [
    "Gotowość oznacza czerwona lampka. Błąd oznacza zielona lampka.",
    "Zielona lampka oznacza błąd, a czerwona gotowość.",
  ]) assert.deepEqual(all("Czerwona lampka oznacza błąd. Zielona lampka oznacza gotowość.", after).map((c) => c.id), ["ZAMIANA"], after);
});

test("Wyliczenie w innej kolejności to nie zamiana", () => {
  for (const [a, b] of [
    ["Biura mamy w Krakowie, Łodzi i Gdańsku.", "Biura mamy w Gdańsku, Krakowie i Łodzi."],
    ["Odwiedziliśmy Kraków, Gdańsk i Poznań.", "Odwiedziliśmy Poznań, Gdańsk i Kraków."],
    ["Różnica między wagą netto a wagą brutto jest duża.", "Różnica między wagą brutto a wagą netto jest duża."],
  ]) assert.ok(!all(a, b).some((c) => c.id === "ZAMIANA"), b);
});

test("Znane granice: trzy informacje przesunięte w koło i zdania daleko od siebie", () => {
  const ring = all("Faktury idą do księgowości. Umowy idą do sekretariatu. Skargi idą do prawnika.", "Faktury idą do sekretariatu. Umowy idą do prawnika. Skargi idą do księgowości.");
  assert.ok(!ring.some((c) => c.id === "ZAMIANA"));
});

test("Długi tekst z wieloma zmienionymi zdaniami porównujemy szybko", () => {
  const row = (i) => `Dział ${i} zbiera wnioski w holu. Sekcja ${i} wydaje legitymacje na piętrze.`;
  const turned = (i) => `W holu wnioski zbiera dział ${i}. Na piętrze sekcja ${i} wydaje legitymacje.`;
  const before = Array.from({ length: 1000 }, (_, i) => row(i)).join("\n\n"), after = Array.from({ length: 1000 }, (_, i) => turned(i)).join("\n\n");
  const start = clock();
  const found = all(before, after).filter((c) => c.id === "ZAMIANA");
  const spent = clock() - start;
  assert.deepEqual(found, []);
  assert.ok(spent < 9000, `${Math.round(spent)} ms`);
});
