import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { compareTenses, roots } from "./tense.mjs";
import { clock } from "./cpu-clock.mjs";

const run = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes;
const tenses = (x, y, markdown) => run(x, y, markdown).filter(c => c.id === "CZAS");

// Czynność wykonana wobec zapowiedzi albo czynności w toku.
for (const [a, b, old, now] of [
  ["Sąd przyjął skargę.", "Sąd przyjmie skargę.", "przyjął", "przyjmie"],
  ["Gmina wybudowała nową drogę.", "Gmina buduje nową drogę.", "wybudowała", "buduje"],
  ["Bank pobrał opłatę.", "Bank pobierze opłatę.", "pobrał", "pobierze"],
  ["Bank pobrał opłatę.", "Bank pobiera opłatę.", "pobrał", "pobiera"],
  ["Ceny wzrosły o 5%.", "Ceny rosną o 5%.", "wzrosły", "rosną"],
  ["Termin minął w piątek.", "Termin mija w piątek.", "minął", "mija"],
  ["Znaleźliśmy błąd w raporcie.", "Znajdziemy błąd w raporcie.", "Znaleźliśmy", "Znajdziemy"],
  ["Aneks wszedł w życie 1 marca.", "Aneks wejdzie w życie 1 marca.", "wszedł", "wejdzie"],
  ["Wynieśli meble z biura.", "Wyniosą meble z biura.", "Wynieśli", "Wyniosą"],
  ["Spotkanie odbyło się w maju.", "Spotkanie odbędzie się w maju.", "odbyło", "odbędzie"],
  ["Zarząd podjął uchwałę o podziale zysku.", "Zarząd podejmie uchwałę o podziale zysku.", "podjął", "podejmie"],
  ["Strony zawarły ugodę.", "Strony zawrą ugodę.", "zawarły", "zawrą"],
  ["Nasz dział obsłużył 300 klientów.", "Nasz dział obsługuje 300 klientów.", "obsłużył", "obsługuje"],
  ["Dzieci spały w namiocie.", "Dzieci śpią w namiocie.", "spały", "śpią"],
  ["Urząd nie wydał decyzji.", "Urząd nie wyda decyzji.", "wydał", "wyda"],
  ["Dyrektor przedstawił plan naprawczy.", "Dyrektor przedstawi plan naprawczy.", "przedstawił", "przedstawi"],
  ["Nadpłatę zwrócono na konto klienta.", "Nadpłata zostanie zwrócona na konto klienta.", "zwrócono", "zwrócona"],
  ["Pożyczka została spłacona.", "Pożyczka zostanie spłacona.", "spłacona", "spłacona"],
  ["Windę naprawiono.", "Winda jest naprawiana.", "naprawiono", "naprawiana"],
  ["Wniosek rozpatrzono.", "Wniosek jest rozpatrywany.", "rozpatrzono", "rozpatrywany"],
  ["Budynek był własnością gminy.", "Budynek będzie własnością gminy.", "był", "będzie"],
]) test("zmiana czasu: " + a + " → " + b, () => {
  for (const markdown of [true, false]) {
    assert.deepEqual(tenses(a, b, markdown).map(c => [c.before.frag, c.after.frag]), [[old, now]]);
    assert.deepEqual(tenses(b, a, markdown).map(c => [c.before.frag, c.after.frag]), [[now, old]]);
    assert.deepEqual(run(a, a, markdown), []);
    assert.deepEqual(run(b, b, markdown), []);
  }
});

test("będziemy wysyłać i wysyłaliśmy", () => {
  for (const [x, y] of [["Będziemy wysyłać raporty co tydzień.", "Wysyłaliśmy raporty co tydzień."], ["Wysyłaliśmy raporty co tydzień.", "Będziemy wysyłać raporty co tydzień."]])
    assert.equal(tenses(x, y).length, 1);
  assert.deepEqual(run("Będziemy wysyłać raporty co tydzień.", "Będziemy wysyłali raporty co tydzień."), []);
});

// Ten sam czas w innej budowie zdania.
for (const [a, b] of [
  ["Operator wyłączył prąd w budynku.", "W budynku wyłączono prąd."],
  ["Gmina wybudowała drogę.", "Droga została wybudowana przez gminę."],
  ["Dokument został podpisany.", "Dokument jest podpisany."],
  ["Windę naprawiono.", "Winda jest naprawiona."],
  ["Dane zapisano w chmurze.", "Dane są zapisane w chmurze."],
  ["Autor pokazał, że metoda działa.", "Autor pokazuje, że metoda działa."],
  ["Raport przedstawił wyniki badań.", "Raport przedstawia wyniki badań."],
  ["Z raportu wynikało, że brakuje środków.", "Z raportu wynika, że brakuje środków."],
  ["Dopilnuj, aby drzwi zostały zamknięte.", "Dopilnuj, żeby ktoś zamknął drzwi."],
  ["Prosimy, aby klient podpisał umowę.", "Klient podpisuje umowę, o co prosimy."],
  ["Każdy, kto zapłacił, dostanie bilet.", "Każdy, kto zapłaci, dostanie bilet."],
  ["Gdy klient zapłacił, wysyłamy towar.", "Gdy klient zapłaci, wysyłamy towar."],
  ["Dane podane w formularzu chronimy.", "Chronimy dane, które podasz w formularzu."],
  ["Przesłane pliki usuniemy.", "Usuniemy pliki, które prześlesz."],
  ["Chciałem zapytać o termin.", "Chciałbym zapytać o termin."],
  ["Dział kontroli ustala zasady.", "Zasady ustala dział kontroli."],
  ["Lista była długa i nudna.", "Długa i nudna była ta lista."],
  ["Dostawca zapewnia transport.", "Transport zapewni dostawca."],
]) test("ten sam czas: " + a + " ↔ " + b, () => {
  for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(tenses(x, y), []);
});

test("jedno zdanie daje jeden alarm, a dwa zdania dwa", () => {
  assert.equal(tenses("Sąd oddalił powództwo i zasądził koszty.", "Sąd oddali powództwo i zasądzi koszty.").length, 1);
  assert.equal(tenses("Kurier dostarczył przesyłkę. Klient podpisał odbiór.", "Kurier dostarczy przesyłkę. Klient podpisze odbiór.").length, 2);
});

test("przekazanie rzeczy nie daje podwójnego alarmu", () => {
  for (const [a, b] of [["Adam przekazał Ewie list.", "Adam przekaże Ewie list."], ["Anna wysłała Janowi umowę.", "Anna wyśle Janowi umowę."]])
    for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(run(x, y).map(c => c.id), ["CZAS"]);
});

test("numer wiersza i kolumny wskazuje czasownik", () => {
  const [found] = tenses("Wstęp.\n\nTowar dotarł. Sąd przyjął skargę.", "Wstęp.\n\nTowar dotarł. Sąd przyjmie skargę.");
  assert.deepEqual(found.before, { line: 3, column: 19, frag: "przyjął" });
  assert.deepEqual(found.after, { line: 3, column: 19, frag: "przyjmie" });
});

test("długi tekst i długi akapit nie spowalniają odczytu", () => {
  const text = (verb, join) => Array.from({ length: 4000 }, (_, i) => "Urząd " + verb + " wniosek numer " + i + ".").join(join);
  for (const join of [" ", "\n"]) {
    const changes = [], before = clock();
    compareTenses([text("przyjął", join).split("\n"), text("przyjmie", join).split("\n")], changes);
    assert.ok(clock() - before < 3000);
    assert.equal(changes.length, 4000);
  }
});

// Zamiar, plan i cel nie są jeszcze faktem.
for (const [a, b] of [
  ["Planowaliśmy zatrudnić dwie osoby.", "Zatrudniliśmy dwie osoby."],
  ["Zatrudniliśmy dwie osoby.", "Planujemy zatrudnić dwie osoby."],
  ["Gmina zbudowała nową szkołę.", "Gmina planuje budowę nowej szkoły."],
  ["Gmina planuje remont mostu.", "Gmina wyremontowała most."],
  ["Obniżyliśmy ceny, aby zwiększyć sprzedaż.", "Obniżyliśmy ceny i zwiększyliśmy sprzedaż."],
  ["Zamiarem spółki jest przejęcie konkurenta.", "Spółka przejęła konkurenta."],
  ["Trwają starania o usunięcie usterki.", "Usterka została usunięta."],
  ["Spółka chce sprzedać udziały w fabryce.", "Spółka sprzedała udziały w fabryce."],
  ["Mieliśmy naprawić dach do maja.", "Naprawiliśmy dach do maja."],
  ["Skrócenie kolejek to nasz cel.", "Skróciliśmy kolejki."],
  ["Autor próbuje przekonać czytelników.", "Autor przekonał czytelników."],
  ["Ustawa ma ograniczyć hałas w miastach.", "Ustawa ograniczyła hałas w miastach."],
  ["Szpital planuje modernizację oddziału.", "Szpital zmodernizował oddział."],
  ["Zespół zamierza wdrożyć system w marcu.", "Zespół wdrożył system w marcu."],
  ["Wykonawca obiecał poprawić ogrodzenie.", "Wykonawca poprawił ogrodzenie."],
  ["Miasto stara się pozyskać dotację.", "Miasto pozyskało dotację."],
  ["Planowane otwarcie przychodni: marzec.", "Otwarto przychodnię: marzec."],
  ["Chcieliśmy kupić działkę pod Krakowem.", "Kupiliśmy działkę pod Krakowem."],
  ["Celem akcji było zebranie 100 podpisów.", "W akcji zebrano 100 podpisów."],
  ["Akcja ma na celu zmniejszenie kolejek.", "Akcja zmniejszyła kolejki."],
  ["Projekt ma zwiększyć liczbę czytelników.", "Projekt zwiększył liczbę czytelników."],
  ["Planujemy otwarcie trzech sklepów.", "Otworzyliśmy trzy sklepy."],
  ["Zamierzamy zatrudnić kucharza.", "Zatrudniliśmy kucharza."],
  ["Firma dąży do ograniczenia emisji.", "Firma ograniczyła emisję."],
  ["Chcemy skrócić kolejki.", "Skróciliśmy kolejki."],
  ["Staramy się skrócić kolejki.", "Skróciliśmy kolejki."],
  ["Próbujemy naprawić błąd.", "Naprawiliśmy błąd."],
  ["Pracujemy nad usunięciem awarii.", "Usunęliśmy awarię."],
  ["Prace zmierzają do usunięcia awarii.", "Awaria została usunięta."],
  ["Zarząd rozważa wprowadzenie opłat za parking.", "Zarząd wprowadził opłaty za parking."],
  ["Miasto chce wyremontować most do końca roku.", "Miasto wyremontowało most do końca roku."],
  ["Firma planuje zatrudnić dwudziestu inżynierów.", "Firma zatrudniła dwudziestu inżynierów."],
  ["Nasz cel to skrócenie czasu oczekiwania. Dlatego zatrudniamy dwie osoby.", "Skróciliśmy czas oczekiwania. Dlatego zatrudniamy dwie osoby."],
]) test("zamiar i fakt: " + a + " / " + b, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) {
    const changes = run(x, y, markdown);
    assert.ok(changes.some(c => c.id === "CZAS"), JSON.stringify(changes));
  }
});
for (const [a, b] of [
  ["Planowaliśmy zatrudnić dwie osoby.", "Mieliśmy w planach zatrudnienie dwóch osób."],
  ["Planowaliśmy skrócić kolejki i je skróciliśmy.", "Skróciliśmy kolejki, tak jak planowaliśmy."],
  ["Zgodnie z planem otworzyliśmy sklep.", "Otworzyliśmy sklep zgodnie z planem."],
  ["Celem badania była ocena skuteczności leku.", "W badaniu oceniono skuteczność leku."],
  ["Celem artykułu jest przedstawienie wyników ankiety.", "W artykule przedstawiono wyniki ankiety."],
  ["Celem pracy jest porównanie dwóch metod.", "W pracy porównano dwie metody."],
  ["Udało się nam skrócić kolejki.", "Skróciliśmy kolejki."],
  ["Osiągnęliśmy cel: skróciliśmy kolejki.", "Skróciliśmy kolejki, czyli osiągnęliśmy cel."],
  ["Ma prawo odstąpić od umowy, kto otrzymał towar.", "Kto otrzymał towar, ma prawo odstąpić od umowy."],
  ["Po zakończeniu remontu planujemy otworzyć sklep.", "Gdy zakończymy remont, planujemy otworzyć sklep."],
  ["Zakończyliśmy remont i planujemy otworzyć sklep.", "Po zakończeniu remontu planujemy otworzyć sklep."],
  ["Obniżyliśmy ceny, aby zwiększyć sprzedaż.", "Żeby zwiększyć sprzedaż, obniżyliśmy ceny."],
  ["W celu zwiększenia sprzedaży obniżyliśmy ceny.", "Obniżyliśmy ceny, aby zwiększyć sprzedaż."],
  ["Chcemy, aby klient otrzymał odpowiedź w dwa dni.", "Chcemy odpowiedzieć klientowi w dwa dni."],
  ["Rozpoczęliśmy prace nad usunięciem awarii.", "Zaczęliśmy usuwać awarię."],
  ["Zamówiliśmy materiały i mamy zacząć w maju.", "Materiały zamówiliśmy, a zacząć mamy w maju."],
  ["Klient, który ma zapłacić, dostał wezwanie.", "Wezwanie dostał klient, który ma zapłacić."],
  ["Pracownik miał złożyć wniosek, ale go nie złożył.", "Pracownik nie złożył wniosku, choć miał go złożyć."],
  ["Celem projektu jest zwiększenie liczby czytelników.", "Projekt ma zwiększyć liczbę czytelników."],
  ["Akcja ma na celu zmniejszenie kolejek.", "Akcja ma zmniejszyć kolejki."],
  ["Planujemy otwarcie trzech sklepów.", "Planujemy otworzyć trzy sklepy."],
  ["Planujemy otwarcie trzech sklepów.", "Zamierzamy otworzyć trzy sklepy."],
  ["Pracujemy nad usunięciem awarii.", "Usuwamy awarię."],
  ["Planujemy otworzyć nowy oddział w maju.", "Zamierzamy otworzyć nowy oddział w maju."],
  ["Zarząd rozważa wprowadzenie opłat za parking.", "Zarząd rozważa, czy wprowadzić opłaty za parking."],
  ["Firma planuje zatrudnić dwudziestu inżynierów.", "Firma zamierza zatrudnić dwudziestu inżynierów."],
  ["Nasz cel to skrócenie czasu oczekiwania. Dlatego zatrudniamy dwie osoby.", "Chcemy skrócić czas oczekiwania. Dlatego zatrudniamy dwie osoby."],
]) test("ten sam zamiar: " + a + " / " + b, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(run(x, y, markdown), []);
});

test("zamiar zastąpiony wykonaniem daje jeden sygnał", () => {
  assert.deepEqual(run("Ola miała podpisać umowę.", "Ola podpisała umowę.").map(c => c.id), ["WYKONANIE"]);
});

// „Jest” i „będzie”: stan dziś wobec zapowiedzi.
for (const [a, b, old, now] of [
  ["Usługa jest bezpłatna.", "Usługa będzie bezpłatna.", "jest", "będzie"],
  ["Biuro jest czynne do 16.", "Biuro będzie czynne do 16.", "jest", "będzie"],
  ["Wniosek jest rozpatrywany.", "Wniosek będzie rozpatrywany.", "jest", "będzie"],
  ["Są dostępne trzy terminy.", "Będą dostępne trzy terminy.", "Są", "Będą"],
  ["Jesteś zalogowany.", "Będziesz zalogowany.", "Jesteś", "Będziesz"],
  ["Nowe zasady są korzystne dla klientów.", "Nowe zasady będą korzystne dla klientów.", "są", "będą"],
]) test("teraz i potem: " + a + " → " + b, () => {
  for (const markdown of [true, false]) {
    assert.deepEqual(tenses(a, b, markdown).map(c => [c.before.frag, c.after.frag]), [[old, now]]);
    assert.deepEqual(tenses(b, a, markdown).map(c => [c.before.frag, c.after.frag]), [[now, old]]);
  }
});

// Termin, kolejny krok albo warunek wyrównują czas.
for (const [a, b] of [
  ["Sklep jest otwarty w niedzielę.", "Sklep będzie otwarty w niedzielę."],
  ["Po zalogowaniu formularz jest widoczny.", "Po zalogowaniu formularz będzie widoczny."],
  ["Dostęp jest możliwy po zalogowaniu.", "Dostęp będzie możliwy po zalogowaniu."],
  ["Od stycznia opłata jest wyższa.", "Od stycznia opłata będzie wyższa."],
  ["Za tydzień biuro jest zamknięte.", "Za tydzień biuro będzie zamknięte."],
  ["W razie awarii serwis jest dostępny całą dobę.", "W razie awarii serwis będzie dostępny całą dobę."],
  ["Jutro jest spotkanie zarządu.", "Jutro będzie spotkanie zarządu."],
  ["W przyszłym roku kurs jest prowadzony online.", "W przyszłym roku kurs będzie prowadzony online."],
  ["Następnie formularz jest wysyłany do urzędu.", "Następnie formularz będzie wysyłany do urzędu."],
  ["Jeśli wniosek jest kompletny, urząd go wpisze.", "Jeśli wniosek będzie kompletny, urząd go wpisze."],
  ["Gdy pole jest puste, system pokaże błąd.", "Gdy pole będzie puste, system pokaże błąd."],
]) test("ten sam czas: " + a + " → " + b, () => {
  for (const markdown of [true, false]) {
    assert.deepEqual(run(a, b, markdown), []);
    assert.deepEqual(run(b, a, markdown), []);
  }
});

test("w warunku zmiana treści nadal daje alarm", () => {
  const ids = run("Jeśli klient jest stały, dostaje rabat.", "Jeśli klient będzie nowy, dostaje rabat.").map(c => c.id);
  assert.ok(ids.includes("TRESC-WARUNKU"));
});

// „Jest” i „zostanie”: stan dziś wobec zapowiedzi zdarzenia.
for (const [a, b, old, now] of [
  ["Wniosek jest rozpatrzony.", "Wniosek zostanie rozpatrzony.", "jest", "zostanie"],
  ["Umowa jest podpisana.", "Umowa zostanie podpisana.", "jest", "zostanie"],
  ["Dane są usunięte.", "Dane zostaną usunięte.", "są", "zostaną"],
]) test("stan i zapowiedź: " + a + " → " + b, () => {
  for (const markdown of [true, false]) {
    assert.deepEqual(tenses(a, b, markdown).map(c => [c.before.frag, c.after.frag]), [[old, now]]);
    assert.deepEqual(tenses(b, a, markdown).map(c => [c.before.frag, c.after.frag]), [[now, old]]);
  }
});

// Czas teraźniejszy wobec przyszłego złożonego tego samego czasownika.
for (const [a, b, old, now] of [
  ["Wysyłamy faktury co miesiąc.", "Będziemy wysyłać faktury co miesiąc.", "Wysyłamy", "Będziemy"],
  ["Bank pobiera opłatę.", "Bank będzie pobierać opłatę.", "pobiera", "będzie"],
  ["Klienci płacą za dostawę.", "Klienci będą płacić za dostawę.", "płacą", "będą"],
]) test("dziś i potem: " + a + " → " + b, () => {
  for (const markdown of [true, false]) {
    assert.deepEqual(tenses(a, b, markdown).map(c => [c.before.frag, c.after.frag]), [[old, now]]);
    assert.deepEqual(tenses(b, a, markdown).map(c => [c.before.frag, c.after.frag]), [[now, old]]);
  }
});

test("„wysłał” i „wysyła” to ten sam czasownik", () => {
  assert.deepEqual(tenses("Wysłaliśmy paczkę.", "Wysyłamy paczkę.").map(c => [c.before.frag, c.after.frag]), [["Wysłaliśmy", "Wysyłamy"]]);
  assert.deepEqual(tenses("Przysłał list.", "Przysyła list.").map(c => [c.before.frag, c.after.frag]), [["Przysłał", "Przysyła"]]);
});

// Bez alarmu: termin, warunek, kolejny krok, dwa czasy przyszłe, stała czynność, formuły grzecznościowe i rzeczowniki.
for (const [a, b] of [
  ["Wysyłamy paczkę.", "Wyślemy paczkę."],
  ["Bank pobiera opłatę.", "Bank pobierze opłatę."],
  ["Urząd rozpatruje wniosek.", "Urząd rozpatrzy wniosek."],
  ["Zwracamy pieniądze.", "Zwrócimy pieniądze."],
  ["Trwa 1,5 dnia.", "Trwa 1,5 dni."],
  ["Zadzwoń pomiędzy wizytami.", "Zadzwoń między wizytami."],
  ["Prosimy o kontakt.", "Będziemy prosić o kontakt."],
  ["Jutro wysyłamy paczkę.", "Jutro wyślemy paczkę."],
  ["Po zalogowaniu wniosek jest wysłany.", "Po zalogowaniu wniosek zostanie wysłany."],
  ["Jeśli umowa jest podpisana, zapłacisz.", "Jeśli umowa zostanie podpisana, zapłacisz."],
  ["Umowa zostanie zawarta jutro.", "Umowa jest zawarta jutro."],
  ["Zapłacimy za usługę.", "Będziemy płacić za usługę."],
  ["Wyślemy paczkę.", "Będziemy wysyłać paczkę."],
  ["Dane zostaną usunięte.", "Dane będą usunięte."],
  ["Prosimy o kontakt.", "Poprosimy o kontakt."],
  ["Dziękujemy za cierpliwość.", "Podziękujemy za cierpliwość."],
  ["Wniosek jest rozpatrywany.", "Wniosek zostaje rozpatrzony."],
  ["Piszemy w sprawie umowy.", "Piszemy w sprawy umowy."],
]) test("bez zmiany czasu: " + a + " → " + b, () => {
  assert.deepEqual(run(a, b), []);
  assert.deepEqual(run(b, a), []);
});

test("inny czasownik w innym czasie daje alarm", () => {
  for (const [a, b, x, y] of [
    ["Klient kupił mieszkanie.", "Klient nabędzie mieszkanie.", "kupił", "nabędzie"],
    ["Firma zatrudniła dwóch programistów.", "Firma przyjmie dwóch programistów.", "zatrudniła", "przyjmie"],
    ["Spółka nabyła udziały.", "Spółka kupi udziały.", "nabyła", "kupi"],
    ["Ministerstwo ogłosiło konkurs.", "Ministerstwo rozpisze konkurs.", "ogłosiło", "rozpisze"],
    ["Klienci kupili mieszkania.", "Klienci nabędą mieszkania.", "kupili", "nabędą"],
    ["Wysłaliśmy wnioski.", "Złożymy wnioski.", "Wysłaliśmy", "Złożymy"],
  ]) {
    assert.deepEqual(tenses(a, b).map(c => [c.before.frag, c.after.frag]), [[x, y]], a);
    assert.deepEqual(tenses(b, a).map(c => [c.before.frag, c.after.frag]), [[y, x]], b);
  }
});

// Bez alarmu: rzeczowniki i przymiotniki o końcówce czasu przeszłego, czasowniki relacji, ten sam czas.
for (const [a, b] of [
  ["Źródło danych jest wiarygodne.", "Pochodzenie danych jest wiarygodne."],
  ["Sygnał ostrzega kierowcę.", "Komunikat ostrzega kierowcę."],
  ["Finał odbędzie się w maju.", "Zakończenie odbędzie się w maju."],
  ["Trwała zmiana wymaga planu.", "Istotna zmiana wymaga planu."],
  ["Potencjał rynku rośnie.", "Możliwości rynku rośnie."],
  ["Autor opisał problem.", "Autor przedstawia problem."],
  ["Koło się kręci.", "Bęben się kręci."],
  ["Upał doskwiera mieszkańcom.", "Susza doskwiera mieszkańcom."],
  ["Dojrzała kobieta czyta.", "Młoda kobieta czyta."],
  ["Klient kupi mieszkanie.", "Klient nabędzie mieszkanie."],
  ["Klient kupił mieszkanie.", "Klient nabył mieszkanie."],
  ["Kwartał przyniósł zyski.", "Okres przyniósł zyski."],
  ["Artykuł opisuje zasady.", "Tekst opisuje zasady."],
  ["Kanał prowadzi do jeziora.", "Rów prowadzi do jeziora."],
  ["Materiał leży na stole.", "Towar leży na stole."],
  ["Ten dział zatrudnia ludzi.", "Ten zespół zatrudnia ludzi."],
]) test("bez zmiany czasu (inny wyraz): " + a + " → " + b, () => {
  assert.deepEqual(run(a, b), []);
  assert.deepEqual(run(b, a), []);
});

test("zdanie o każdej osobie, „która złożyła”, nie daje alarmu przy innym wyrazie", () => {
  assert.deepEqual(tenses("Osoby, które złożyły wniosek, otrzymają decyzję.", "Osoby, które złożą wniosek, otrzymają decyzję."), []);
  assert.deepEqual(tenses("Uczestnik, który nie dostarczył zgody, nie weźmie udziału.", "Uczestnik, który nie dostarczy zgody, nie weźmie udziału."), []);
});

test("rzeczownik na -ał nie jest formą przeszłą: kwartał → półrocze", () => {
  for (const [a, b] of [["Kurs trwa kwartał.", "Kurs trwa półrocze."], ["Umowa trwa kwartał.", "Umowa trwa półrocze."]])
    assert.ok(!run(a, b).some(c => c.id === "CZAS"), a);
});

test("inny czasownik w innym czasie z tym samym dopełnieniem w innej formie daje alarm", () => {
  for (const [a, b, x, y] of [
    ["Bank udzielił kredytu.", "Bank przyzna kredyt.", "udzielił", "przyzna"],
    ["Gmina udzieliła dotacji.", "Gmina przyzna dotację.", "udzieliła", "przyzna"],
    ["Spółka zawarła umowę.", "Spółka podpisze umowy.", "zawarła", "podpisze"],
    ["Klient wniósł opłatę.", "Klient uiści opłaty.", "wniósł", "uiści"],
    ["Firma dokonała zakupu.", "Firma zrealizuje zakup.", "dokonała", "zrealizuje"],
    ["Dyrektor udzielił zgody.", "Dyrektor wyrazi zgodę.", "udzielił", "wyrazi"],
  ]) {
    assert.deepEqual(tenses(a, b).map(c => [c.before.frag, c.after.frag]), [[x, y]], a);
    assert.deepEqual(tenses(b, a).map(c => [c.before.frag, c.after.frag]), [[y, x]], b);
  }
});

test("„wykona”, „przeczyta”, „zapyta” i „pamięta” to formy osobowe, nie imiesłowy", () => {
  for (const [a, b, x, y] of [
    ["Komisja przeprowadziła kontrolę.", "Komisja wykona kontroli.", "przeprowadziła", "wykona"],
    ["Sekretarz odczytał protokół.", "Sekretarz przeczyta protokoły.", "odczytał", "przeczyta"],
    ["Zespół zrealizował zadanie.", "Zespół wykona zadania.", "zrealizował", "wykona"],
  ]) {
    assert.deepEqual(tenses(a, b).map(c => [c.before.frag, c.after.frag]), [[x, y]], a);
    assert.deepEqual(tenses(b, a).map(c => [c.before.frag, c.after.frag]), [[y, x]], b);
  }
  for (const w of ["wykona", "dokona", "przeczyta", "zapyta", "pamięta", "powita"]) assert.equal(roots(w), null, w);
  for (const w of ["złożona", "zajęta", "wykonana"]) assert.ok(roots(w), w);
});

// Bez alarmu: inne dopełnienie, ten sam czas albo rzeczownik zakończony na „-sła”, „-rła”.
for (const [a, b] of [
  ["Bank udzielił kredytu.", "Bank przyzna pożyczkę."],
  ["Bank udzielił kredytu.", "Bank przyznał kredyt."],
  ["Kredyt pomógł firmie.", "Kredyt wsparł firmę."],
  ["Perła zdobi naszyjnik.", "Perły zdobią naszyjnik."],
  ["Wiosła leżą w łodzi.", "Wiosło leży w łodzi."],
  ["Rolnik kupił osła.", "Rolnik kupił konia."],
  ["Ptak przypominał orła.", "Ptak przypominał sokoła."],
  ["Klienci, którzy wnieśli opłatę, dostaną fakturę.", "Klienci, którzy uiszczą opłaty, dostaną fakturę."],
]) test("bez alarmu przy dopełnieniu: " + a + " → " + b, () => {
  assert.deepEqual(tenses(a, b), []);
  assert.deepEqual(tenses(b, a), []);
});

test("skrót „zł” nie jest formą przeszłą", () => {
  assert.equal(roots("zł"), null);
  for (const [a, b] of [
    ["Składka nie będzie przekraczać 100 zł.", "Składka nie przekroczy 100 zł."],
    ["Składka będzie wynosić 100 zł.", "Składka wyniesie 100 zł."],
    ["Koszt będzie przekraczać 50 zł miesięcznie.", "Koszt przekroczy 50 zł miesięcznie."],
    ["Klient będzie wpłacać 200 zł.", "Klient wpłaci 200 zł."],
  ]) for (const md of [false, true]) {
    assert.deepEqual(tenses(a, b, md), [], a);
    assert.deepEqual(tenses(b, a, md), [], b);
  }
  for (const [a, b, x, y] of [
    ["Opłata wyniosła 100 zł.", "Opłata wyniesie 100 zł.", "wyniosła", "wyniesie"],
    ["Klient wpłacił 200 zł.", "Klient wpłaci 200 zł.", "wpłacił", "wpłaci"],
  ]) assert.deepEqual(tenses(a, b).map(c => [c.before.frag, c.after.frag]), [[x, y]], a);
});

test("forma przeszła wobec bezokolicznika drugiego aspektu po „będzie” daje alarm", () => {
  for (const [a, b, x, y] of [
    ["Firma wysłała raport.", "Firma będzie wysyłać raport.", "wysłała", "wysyłać"],
    ["Bank otworzył oddział.", "Bank będzie otwierać oddział.", "otworzył", "otwierać"],
    ["Spółka podpisała umowę.", "Spółka będzie podpisywać umowę.", "podpisała", "podpisywać"],
    ["Gmina kupiła działkę.", "Gmina będzie kupować działkę.", "kupiła", "kupować"],
    ["Składka wyniosła sto złotych.", "Składka będzie wynosić sto złotych.", "wyniosła", "wynosić"],
    ["Klient wpłacił 200 zł.", "Klient będzie wpłacać 200 zł.", "wpłacił", "wpłacać"],
  ]) for (const md of [false, true]) {
    assert.deepEqual(tenses(a, b, md).map(c => [c.before.frag, c.after.frag]), [[x, y]], a);
    assert.deepEqual(tenses(b, a, md).map(c => [c.before.frag, c.after.frag]), [[y, x]], b);
  }
  // Zmiana samego aspektu w czasie przeszłym to nie zmiana czasu.
  for (const [a, b] of [["Firma wysłała raport.", "Firma wysyłała raport."], ["Bank otworzył oddział.", "Bank otwierał oddział."]]) {
    assert.deepEqual(tenses(a, b), [], a);
    assert.deepEqual(tenses(b, a), [], b);
  }
});

test("„obecnie” wobec „wkrótce” daje jeden alarm w obu kierunkach", () => {
  for (const [a, b] of [
    ["Obecnie prowadzimy zapisy na kurs.", "Wkrótce prowadzimy zapisy na kurs."],
    ["Obecnie sklep jest zamknięty.", "Wkrótce sklep będzie zamknięty."],
    ["Usługa jest już dostępna.", "Usługa będzie wkrótce dostępna."],
    ["Punkt jest czynny.", "Punkt będzie niebawem czynny."],
    ["Obecnie trwa nabór.", "Wkrótce rozpocznie się nabór."],
    ["Obecnie nie pobieramy opłat.", "Wkrótce nie będziemy pobierać opłat."],
    ["Wysyłamy faktury pocztą.", "Wkrótce będziemy wysyłać faktury pocztą."],
    ["W tej chwili realizujemy zamówienia z marca.", "W najbliższym czasie będziemy realizować zamówienia z marca."],
    ["Na chwilę obecną system obsługuje trzy języki.", "System wkrótce obsłuży trzy języki."],
    ["Teraz bilet kosztuje 5 zł.", "Niedługo bilet będzie kosztował 5 zł."],
    ["Obecnie urząd pracuje do 18. Zapraszamy.", "Niebawem urząd będzie pracować do 18. Zapraszamy."],
  ]) for (const md of [false, true]) {
    assert.equal(tenses(a, b, md).length, 1, `${a} → ${b}`);
    assert.equal(tenses(b, a, md).length, 1, `${b} → ${a}`);
  }
});

test("synonimy, plany i zdania o różnych sprawach nie dają alarmu przy „obecnie” i „wkrótce”", () => {
  for (const [a, b] of [
    ["Usługa będzie wkrótce dostępna.", "Usługa będzie niebawem dostępna."],
    ["Usługa będzie wkrótce dostępna.", "Usługa będzie dostępna."],
    ["Usługa jest obecnie dostępna.", "Usługa jest teraz dostępna."],
    ["Usługa jest już dostępna.", "Usługa jest dostępna."],
    ["Wkrótce wysyłamy faktury.", "Wkrótce będziemy wysyłać faktury."],
    ["Wkrótce po otwarciu sklep był pełen klientów.", "Niedługo po otwarciu sklep był pełen klientów."],
    ["Obecnie przygotowujemy aplikację.", "Wkrótce udostępnimy aplikację."],
    ["Obecnie zapisy są zamknięte. Wkrótce ruszą zapisy na wiosnę.", "Zapisy są obecnie zamknięte. Zapisy na wiosnę ruszą niebawem."],
    ["Obecnie sklep jest zamknięty. Wkrótce sklep będzie otwarty.", "Sklep jest teraz zamknięty. Niebawem będzie otwarty."],
    ["Teraz omówimy koszty. Potem podamy terminy dostawy.", "Omówimy koszty. Wkrótce podamy koszty i terminy dostawy."],
    ["Aktualnie zatrudniamy 12 osób. Zatrudnimy kolejne trzy osoby.", "Zatrudniamy 12 osób. Niebawem zatrudnimy kolejne trzy osoby."],
  ]) {
    assert.deepEqual(tenses(a, b), [], `${a} → ${b}`);
    assert.deepEqual(tenses(b, a), [], `${b} → ${a}`);
  }
});

test("dwa tysiące zdań z „obecnie” i „wkrótce” porównuje w ograniczonym czasie", () => {
  const places = ["parking", "sklep", "basen", "urząd", "magazyn", "bank", "teatr", "ogród"];
  const text = (f) => Array.from({ length: 2000 }, (_, i) => f(places[i % 8], i + 11));
  const rows = [text((x, i) => `Obecnie ${x} numer ${i} działa.`), text((x, i) => `Wkrótce ${x} numer ${i} ruszy.`)];
  const changes = [], before = clock();
  compareTenses(rows, changes);
  assert.ok(clock() - before < 4000);
  assert.equal(changes.length, 2000);
});
