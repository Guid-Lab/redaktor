import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { compareClauses, compareOrder, settleClauses } from "./clauses.mjs";
import { clock } from "./cpu-clock.mjs";

const run = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] });

// Rzeczownik z przyimkiem albo stałym zwrotem i to samo zdanie z czasownikiem.
const same = [
  ["Po podpisaniu umowy wyślemy klucze.", "Gdy podpiszesz umowę, wyślemy klucze."],
  ["Po przeprowadzeniu kontroli przygotujemy raport.", "Gdy przeprowadzimy kontrolę, przygotujemy raport."],
  ["Po przeprowadzeniu kontroli przygotujemy raport.", "Gdy skontrolujemy zakład, przygotujemy raport."],
  ["Po uiszczeniu opłaty otrzymasz dostęp.", "Kiedy uiścisz opłatę, otrzymasz dostęp."],
  ["Warunkiem przyjęcia jest zdanie egzaminu.", "Przyjmiemy cię, jeśli zdasz egzamin."],
  ["Warunkiem wydania karty jest podpisanie umowy.", "Wydamy kartę pod warunkiem, że podpiszesz umowę."],
  ["Do zadań zarządu należy przygotowanie budżetu.", "Zarząd przygotowuje budżet."],
  ["Do obowiązków kierownika należy nadzorowanie pracy zespołu.", "Kierownik nadzoruje pracę zespołu."],
  ["Zachodzi potrzeba naprawy dachu.", "Trzeba naprawić dach."],
  ["W trakcie remontu biblioteka jest zamknięta.", "W przypadku remontu biblioteka jest zamknięta."],
  ["Kontrola potwierdziła brak uchybień.", "Kontrola potwierdziła, że nie ma uchybień."],
  ["Niezależne laboratorium sprawdziło wodę.", "Wodę sprawdziło laboratorium niezależne."],
  ["Niezwłocznie opłać fakturę.", "Opłać fakturę niezwłocznie."],
  ["Nieruchomość można obejrzeć w sobotę.", "W sobotę można obejrzeć nieruchomość."],
  ["Po zakończeniu naprawy poinformujemy Państwa telefonicznie.", "Gdy zakończymy naprawę, zadzwonimy do Państwa."],
  ["W razie niedostarczenia dokumentów w terminie wniosek pozostanie bez rozpoznania.", "Jeśli nie dostarczysz dokumentów w terminie, nie rozpoznamy wniosku."],
  ["Do obowiązków najemcy należy utrzymanie lokalu w czystości.", "Najemca utrzymuje lokal w czystości."],
  ["Do obowiązków najemcy należy utrzymanie lokalu w czystości.", "Najemca musi utrzymywać lokal w czystości."],
  ["Aplikacja umożliwia zamawianie posiłków.", "W aplikacji zamówisz posiłki."],
  ["Po przeanalizowaniu dokumentacji komisja wyda opinię.", "Komisja przeanalizuje dokumentację i wyda opinię."],
  ["Po przeanalizowaniu dokumentacji komisja wyda opinię.", "Kiedy komisja przeanalizuje dokumentację, wyda opinię."],
  ["Niezbędne jest przedstawienie zaświadczenia. Niedostarczenie go w ciągu 7 dni skutkuje skreśleniem z listy.", "Trzeba przedstawić zaświadczenie. Jeśli nie dostarczysz go w ciągu 7 dni, skreślimy cię z listy."],
  ["Warunkiem wypłaty premii jest osiągnięcie celu.", "Premię wypłacimy, jeśli osiągniesz cel."],
  ["Podczas awarii systemu wniosek złożysz na papierze.", "Wniosek złożysz na papierze, gdy system ulegnie awarii."],
  ["Po otwarciu opakowania produkt przechowuj w lodówce.", "Gdy otworzysz opakowanie, przechowuj produkt w lodówce."],
  ["Firma zastrzega sobie prawo do zmiany cen.", "Firma może zmienić ceny."],
  ["Warunkiem otrzymania zwrotu jest zachowanie paragonu.", "Aby otrzymać zwrot, zachowaj paragon."],
  ["Warunkiem otrzymania zwrotu jest zachowanie paragonu.", "Zachowaj paragon, a otrzymasz zwrot."],
  ["Warunkiem udziału w konkursie jest przesłanie zgłoszenia.", "Udział w konkursie wymaga przesłania zgłoszenia."],
  ["Warunkiem udziału w konkursie jest przesłanie zgłoszenia.", "W konkursie wezmą udział osoby, które prześlą zgłoszenie."],
  ["Warunkiem udziału w konkursie jest przesłanie zgłoszenia.", "Żeby wziąć udział w konkursie, prześlij zgłoszenie."],
  ["Warunkiem przyjęcia do klubu jest opłacenie składki.", "Do klubu przyjmujemy po opłaceniu składki."],
  ["Po dokonaniu rejestracji wyślemy kod.", "Gdy się zarejestrujesz, wyślemy kod."],
  ["Przed opłaceniem faktury sprawdź dane.", "Zanim opłacisz fakturę, sprawdź dane."],
  ["Po opłaceniu faktury wyślemy towar.", "Towar wyślemy dopiero, gdy opłacisz fakturę."],
];
// Inny warunek, inna kolejność albo inna siła.
const other = [
  ["Jeśli nie opłacisz faktury, naliczymy odsetki.", "W przypadku opłacenia faktury naliczymy odsetki."],
  ["Gdy zapłacisz, wyślemy towar.", "Po zwrocie wyślemy towar."],
  ["Po otrzymaniu wpłaty wyślemy towar.", "Jeśli otrzymamy wpłatę, wyślemy towar."],
  ["Po otrzymaniu wpłaty wyślemy towar.", "Gdy nie otrzymamy wpłaty, wyślemy towar."],
  ["Do obowiązków najemcy należy opłacanie czynszu.", "Najemca może opłacać czynsz."],
  ["Do obowiązków najemcy należy opłacanie czynszu.", "Najemca nie opłaca czynszu."],
  ["Do obowiązków najemcy należy opłacanie czynszu.", "Najemca nie musi opłacać czynszu."],
  ["Do zadań komisji należy ocena wniosków.", "Komisja może ocenić wnioski."],
  ["Warunkiem otrzymania zwrotu jest zachowanie paragonu.", "Otrzymasz zwrot, jeśli nie zachowasz paragonu."],
  ["Warunkiem otrzymania zwrotu jest zachowanie paragonu.", "Otrzymasz zwrot, nawet jeśli nie zachowasz paragonu."],
  ["Warunkiem otrzymania zwrotu jest zachowanie paragonu.", "Otrzymasz zwrot i zachowasz paragon."],
  ["Istnieje konieczność wymiany filtra.", "Można wymienić filtr."],
  ["Istnieje możliwość wymiany filtra.", "Trzeba wymienić filtr."],
  ["W przypadku awarii zadzwoń do serwisu.", "Podczas urlopu zadzwoń do serwisu."],
  ["W razie niedostarczenia dokumentów w terminie wniosek pozostanie bez rozpoznania.", "Jeśli dostarczysz dokumenty w terminie, wniosek pozostanie bez rozpoznania."],
  ["Do obowiązków najemcy należy utrzymanie lokalu w czystości.", "Najemca nie musi utrzymywać lokalu w czystości."],
  ["Do obowiązków najemcy należy utrzymanie lokalu w czystości.", "Najemca może utrzymywać lokal w czystości."],
  ["Aplikacja umożliwia zamawianie posiłków.", "W aplikacji nie zamówisz posiłków."],
  ["Po przeanalizowaniu dokumentacji komisja wyda opinię.", "Komisja wyda opinię, zanim przeanalizuje dokumentację."],
  ["Niezbędne jest przedstawienie zaświadczenia. Niedostarczenie go w ciągu 7 dni skutkuje skreśleniem z listy.", "Trzeba przedstawić zaświadczenie. Jeśli dostarczysz je w ciągu 7 dni, skreślimy cię z listy."],
  ["Warunkiem wypłaty premii jest osiągnięcie celu.", "Premię wypłacimy, jeśli nie osiągniesz celu."],
  ["Firma zastrzega sobie prawo do zmiany cen.", "Firma nie może zmienić cen."],
  ["Załatwisz sprawę bez czekania w kolejce.", "Załatwisz sprawę, gdy poczekasz w kolejce."],
  ["Warunkiem przyjęcia do klubu jest opłacenie składki.", "Przyjęcie do klubu obejmuje opłacenie składki."],
  ["Po dokonaniu rejestracji wyślemy kod.", "Zanim się zarejestrujesz, wyślemy kod."],
  ["Po opłaceniu faktury wyślemy towar.", "Wyślemy towar, zanim opłacisz fakturę."],
  ["Zanim opłacisz fakturę, wyślemy towar.", "Po opłaceniu faktury wyślemy towar."],
  ["Po podpisaniu umowy wpłać zaliczkę. Klucze odbierzesz w biurze.", "Zanim podpiszesz umowę, wpłać zaliczkę. Klucze odbierzesz w biurze."],
];

for (const [a, b] of same) test("ten sam sens: " + a + " / " + b, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(run(x, y, markdown).changes, []);
});
for (const [a, b] of other) test("inny sens: " + a + " / " + b, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.notEqual(run(x, y, markdown).changes.length, 0);
});

test("zgubiony warunek i odwrócona kolejność mają własne etykiety", () => {
  const lost = run("Warunkiem otrzymania zwrotu jest zachowanie paragonu.", "Otrzymasz zwrot i zachowasz paragon.").changes;
  assert.deepEqual(lost.map(x => [x.id, x.before.frag, x.after]), [["WARUNEK", "Warunkiem", null]]);
  const order = run("Po opłaceniu faktury wyślemy towar.", "Wyślemy towar, zanim opłacisz fakturę.").changes;
  assert.deepEqual(order.map(x => [x.id, x.before.frag, x.after.frag]), [["RELACJA-CZASU", "Po", "zanim"]]);
});

test("skrót rozwinięty w zdanie trafia do możliwych parafraz", () => {
  const { changes, paraphrases } = run("Po podpisaniu umowy wyślemy klucze.", "Gdy podpiszesz umowę, wyślemy klucze.");
  assert.deepEqual(changes, []);
  assert.deepEqual(paraphrases.map(x => [x.id, x.before, x.after.frag]), [["WARUNEK", null, "Gdy"]]);
});

test("puste i jednakowe teksty", () => {
  const changes = [], items = [[], []];
  for (const rows of [[[""], [""]], [["Warunkiem jest wpłata."], ["Warunkiem jest wpłata."]], [["Zanim opłacisz fakturę, zadzwoń."], [""]]]) {
    compareClauses(rows, changes);
    compareOrder(rows, changes);
    assert.equal(settleClauses(rows, items, []), items);
  }
  assert.deepEqual(changes, []);
});

const long = (make, n) => [Array.from({ length: n }, (_, i) => make(i + 1)).join(" ")];
const rising = (changes, id, size) => changes.length === size && changes.every((x, n) => x.id === id && (!n || (x.before ?? x.after).column > (changes[n - 1].before ?? changes[n - 1].after).column));

test("długi tekst z jednakowymi zdaniami zachowuje porównanie", () => {
  const order = [], lost = [], start = clock();
  compareOrder([long(() => "Po opłaceniu faktury nr 7 wyślemy towar.", 3000), long(() => "Wyślemy towar, zanim opłacisz fakturę nr 7.", 3000)], order);
  compareClauses([long(() => "Warunkiem zwrotu nr 7 jest zachowanie paragonu.", 3000), long(() => "Otrzymasz zwrot nr 7 i zachowasz paragon.", 3000)], lost);
  assert.ok(clock() - start < 3000);
  assert.ok(rising(order, "RELACJA-CZASU", 3000));
  assert.ok(rising(lost, "WARUNEK", 3000));
});

test("długi tekst z różnymi zdaniami nie spowalnia odczytu", () => {
  const order = [], lost = [], start = clock();
  compareOrder([long(i => "Po opłaceniu faktury nr " + i + " wyślemy towar.", 400), long(i => "Wyślemy towar, zanim opłacisz fakturę nr " + i + ".", 400)], order);
  compareClauses([long(i => "Warunkiem zwrotu nr " + i + " jest zachowanie paragonu.", 400), long(i => "Otrzymasz zwrot nr " + i + " i zachowasz paragon.", 400)], lost);
  assert.ok(clock() - start < 3000);
  assert.ok(rising(order, "RELACJA-CZASU", 400));
  assert.ok(rising(lost, "WARUNEK", 400));
});

test("długi dokument z powtórzonymi zdaniami nie dostaje alarmu", () => {
  const old = "Po otrzymaniu wpłaty nr 7 wyślemy towar. Warunkiem zwrotu jest zachowanie paragonu. ".repeat(400), next = "Gdy otrzymamy wpłatę nr 7, wyślemy towar. Otrzymasz zwrot, jeśli zachowasz paragon. ".repeat(400);
  assert.deepEqual(run(old, next).changes.filter(x => /^(?:WARUNEK|RELACJA-CZASU|NEGACJA|MODALNOSC)$/u.test(x.id)), []);
});
