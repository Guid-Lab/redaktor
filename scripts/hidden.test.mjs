import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { compareHidden, near, plan, settleHidden } from "./hidden.mjs";
import { clock } from "./cpu-clock.mjs";

const run = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] });

// Przeczenie ukryte w słowie i to samo przeczenie zapisane osobno.
const same = [
  ["W przypadku nieopłacenia faktury naliczymy odsetki.", "Jeśli nie opłacisz faktury, naliczymy odsetki."],
  ["Nieopłacone faktury trafią do windykacji.", "Faktury, których nie opłacisz, trafią do windykacji."],
  ["Za niedotrzymanie terminu grozi kara.", "Jeśli nie dotrzymasz terminu, grozi ci kara."],
  ["Kara grozi za nieprzestrzeganie regulaminu.", "Kara grozi osobom, które nie przestrzegają regulaminu."],
  ["Nieobecność pracownika trzeba zgłosić.", "Trzeba zgłosić, że pracownik jest nieobecny."],
  ["Niezłożenie wniosku powoduje utratę zasiłku.", "Jeśli nie złożysz wniosku, stracisz zasiłek."],
  ["Niewykorzystany urlop przepada.", "Urlop, którego nie wykorzystasz, przepada."],
  ["Nieaktywne konta usuwamy po roku.", "Konta, które nie są aktywne, usuwamy po roku."],
  ["Zgłoszenia niekompletne odrzucamy.", "Odrzucamy zgłoszenia, które nie są kompletne."],
  ["Nieodebrane przesyłki odsyłamy.", "Przesyłki, których nie odbierzesz, odsyłamy."],
  ["Nieodebranie przesyłki spowoduje jej odesłanie.", "Jeśli nie odbierzesz przesyłki, odeślemy ją."],
  ["Nieprzyjęcie mandatu oznacza sprawę w sądzie.", "Jeśli nie przyjmiesz mandatu, sprawa trafi do sądu."],
  ["Za nieopłacone faktury naliczamy odsetki.", "Jeśli nie opłacisz faktury, naliczymy odsetki."],
  ["Wstęp na koncert jest bezpłatny.", "Za wstęp na koncert nie płacisz."],
  ["W przypadku niestawienia się sprawa zostanie umorzona.", "Jeśli się nie stawisz, sprawa zostanie umorzona."],
  ["Niezapłacenie składki skutkuje wygaśnięciem umowy.", "Umowa wygasa, jeśli nie zapłacisz składki."],
  ["Nieznany sprawca ukradł rower.", "Rower ukradł ktoś nieznany."],
  ["Opłacone i nieopłacone faktury znajdziesz w panelu.", "W panelu są faktury opłacone i nieopłacone."],
  ["Niepełnoletni uczestnicy potrzebują zgody rodzica.", "Uczestnicy, którzy nie są pełnoletni, potrzebują zgody rodzica."],
  ["Nieodpłatne porady prowadzi prawnik.", "Porady prowadzi prawnik. Są nieodpłatne."],
  ["Nieużywane urządzenia wyłącz.", "Wyłącz urządzenia, których nie używasz."],
  ["Nieważny bilet wymień w kasie.", "Bilet, który nie jest ważny, wymień w kasie."],
  ["Niepoinformowanie pracodawcy o chorobie skutkuje naganą.", "Jeśli nie poinformujesz pracodawcy o chorobie, dostaniesz naganę."],
  ["Udział w warsztatach jest bezpłatny.", "Za udział w warsztatach nie zapłacisz."],
  ["Niewykorzystany urlop przechodzi na kolejny rok.", "Urlop, którego nie wykorzystasz, przechodzi na kolejny rok."],
  ["Niekompletnych zgłoszeń nie przyjmujemy.", "Nie przyjmujemy zgłoszeń, które nie są kompletne."],
  ["Sąd stwierdził nieważność umowy.", "Sąd stwierdził, że umowa jest nieważna."],
  ["Spotkanie odbędzie się niezależnie od pogody.", "Spotkanie odbędzie się bez względu na pogodę."],
  ["Sklep był nieczynny przez tydzień.", "Sklep nie był czynny przez tydzień."],
  ["Prosimy o niepalenie na balkonie.", "Prosimy nie palić na balkonie."],
  ["Nieodpłatna pomoc prawna jest dostępna w środy.", "W środy korzystasz z pomocy prawnej bez opłat."],
  ["Za nieoddane książki naliczamy karę.", "Jeśli nie oddasz książek, naliczymy karę."],
  ["W przypadku niezłożenia wniosku w terminie tracisz prawo do zniżki.", "Jeśli nie złożysz wniosku w terminie, stracisz prawo do zniżki."],
  // „Bez” z rzeczownikiem czynności, pary aspektowe, drugie przeczenie w zdaniu i krótkie przymiotniki.
  ["Bez wychodzenia z domu nie załatwisz tej sprawy.", "Jeśli nie wyjdziesz z domu, nie załatwisz tej sprawy."],
  ["Bez wychodzenia z domu załatwisz tę sprawę.", "Nie wychodząc z domu, załatwisz tę sprawę."],
  ["Bez podawania hasła nie zalogujesz się do konta.", "Jeśli nie podasz hasła, nie zalogujesz się do konta."],
  ["Bez okazywania dowodu nie odbierzesz przesyłki.", "Jeśli nie okażesz dowodu, nie odbierzesz przesyłki."],
  ["Technik odszedł bez wyłączenia maszyny.", "Technik odszedł i nie wyłączył maszyny."],
  ["W razie niepodania numeru zamówienia nie przyjmiemy zwrotu.", "Jeśli nie podasz numeru zamówienia, nie przyjmiemy zwrotu."],
  ["W razie nieokazywania dowodu nie wydamy przesyłki.", "Jeśli nie okażesz dowodu, nie wydamy przesyłki."],
  ["Bez podania hasła nie zalogujesz się.", "Jeśli nie podasz hasła, nie zalogujesz się."],
  ["Bez podania hasła nie zalogujesz się.", "Jeżeli nie podasz hasła, nie zalogujesz się."],
  ["Bez podania hasła nie zalogujesz się.", "Gdy nie podasz hasła, nie zalogujesz się."],
  ["Bez podania hasła nie zalogujesz się.", "O ile nie podasz hasła, nie zalogujesz się."],
  ["Bez podania hasła nie zalogujesz się.", "Nie zalogujesz się, jeśli nie podasz hasła."],
  ["Koszt jest nieduży.", "Koszt nie jest duży."],
  ["Zysk był niemały.", "Zysk nie był mały."],
  ["Ten zapach jest niemiły.", "Ten zapach nie jest miły."],
  ["Mieszkanie jest nieduże.", "Mieszkanie nie jest duże."],
  ["Droga jest niedługa.", "Droga nie jest długa."],
  ["Ten sprzęt jest nietani.", "Ten sprzęt nie jest tani."],
];
// Przeczenie zniknęło razem ze słowem, które je niosło.
const other = [
  ["W przypadku nieopłacenia faktury naliczymy odsetki.", "W przypadku opłacenia faktury naliczymy odsetki."],
  ["W razie nieopłacenia faktury naliczymy odsetki.", "Jeżeli faktura zostanie opłacona, naliczymy odsetki."],
  ["Niezłożenie wniosku powoduje utratę zasiłku.", "Złożenie wniosku powoduje utratę zasiłku."],
  ["Niezłożenie wniosku powoduje utratę zasiłku.", "Jeśli złożysz wniosek, stracisz zasiłek."],
  ["Za niedotrzymanie terminu grozi kara.", "Jeśli dotrzymasz terminu, grozi ci kara."],
  ["Kara grozi za nieprzestrzeganie regulaminu.", "Kara grozi osobom, które przestrzegają regulaminu."],
  ["Nieobecność pracownika trzeba zgłosić.", "Trzeba zgłosić, że pracownik jest obecny."],
  ["Faktury nieopłacone w terminie trafią do windykacji.", "Faktury, które opłacisz w terminie, trafią do windykacji."],
  ["Nieopłacone faktury trafią do windykacji.", "Faktury opłacone trafią do windykacji."],
  ["Nieobecni pracownicy otrzymają nagrodę.", "Obecni pracownicy otrzymają nagrodę."],
  ["Nieuprawnione osoby mogą wejść.", "Uprawnione osoby mogą wejść."],
  ["Nieodebrane przesyłki odsyłamy.", "Przesyłki, które odbierzesz, odsyłamy."],
  ["Wstęp na koncert jest bezpłatny.", "Za wstęp na koncert zapłacisz przy wejściu."],
  ["Nieskładanie deklaracji jest karane.", "Składanie deklaracji jest karane."],
  ["W razie niestawienia się sprawa zostanie umorzona.", "Jeśli się stawisz, sprawa zostanie umorzona."],
  ["Niewypełnienie ankiety nie wpływa na ocenę.", "Wypełnienie ankiety nie wpływa na ocenę."],
  ["Nieprzyjęcie mandatu oznacza sprawę w sądzie.", "Jeśli przyjmiesz mandat, sprawa trafi do sądu."],
  ["Zgłoszenia niekompletne odrzucamy.", "Odrzucamy zgłoszenia, które są kompletne."],
  ["Nieaktywne konta usuwamy po roku.", "Konta, które są aktywne, usuwamy po roku."],
  ["Niewykorzystany urlop przepada.", "Urlop, który wykorzystasz, przepada."],
  ["Niepoinformowanie pracodawcy o chorobie skutkuje naganą.", "Jeśli poinformujesz pracodawcę o chorobie, dostaniesz naganę."],
  ["Udział w warsztatach jest bezpłatny.", "Za udział w warsztatach zapłacisz na miejscu."],
  ["Niewykorzystany urlop przechodzi na kolejny rok.", "Wykorzystany urlop przechodzi na kolejny rok."],
  ["Niewykorzystany urlop przechodzi na kolejny rok.", "Urlop, który wykorzystasz, przechodzi na kolejny rok."],
  ["Niekompletnych zgłoszeń nie przyjmujemy.", "Nie przyjmujemy kompletnych zgłoszeń."],
  ["Sąd stwierdził nieważność umowy.", "Sąd stwierdził ważność umowy."],
  ["Sąd stwierdził nieważność umowy.", "Sąd stwierdził, że umowa jest ważna."],
  ["Niepełnoletni uczestnicy potrzebują zgody rodzica.", "Pełnoletni uczestnicy potrzebują zgody rodzica."],
  ["Sklep był nieczynny przez tydzień.", "Sklep był czynny przez tydzień."],
  ["Prosimy o niepalenie na balkonie.", "Prosimy palić na balkonie."],
  ["Organizator zastrzega sobie prawo do nieprzyznania nagrody.", "Organizator może przyznać nagrodę."],
  ["Warunkiem udziału w konkursie jest przesłanie zgłoszenia.", "Udział w konkursie i przesłanie zgłoszenia są bezpłatne."],
  ["Nieodebranie przesyłki oznacza rezygnację z zamówienia.", "Odebranie przesyłki oznacza rezygnację z zamówienia."],
  ["Za nieoddane książki naliczamy karę.", "Jeśli oddasz książki, naliczymy karę."],
  ["W przypadku niezłożenia wniosku w terminie tracisz prawo do zniżki.", "Jeśli złożysz wniosek w terminie, stracisz prawo do zniżki."],
  // Przeczenie przy innej czynności, zgubiony warunek i „niezły”, który nie znaczy „zły”.
  ["W razie niepodania numeru zamówienia przyjmiemy zwrot.", "Jeśli nie podasz numeru zamówienia, nie przyjmiemy zwrotu."],
  ["W razie niepodania numeru zamówienia nie przyjmiemy zwrotu.", "Jeśli podasz numer zamówienia, nie przyjmiemy zwrotu."],
  ["W razie niepodania numeru zamówienia nie przyjmiemy zwrotu.", "Jeśli nie podasz numeru zamówienia, przyjmiemy zwrot."],
  ["Bez podania hasła zalogujesz się.", "Jeśli nie podasz hasła, nie zalogujesz się."],
  ["Wyszedł bez podania przyczyny.", "Wyszedł, jeśli nie podał przyczyny."],
  ["Bez podpisania umowy nie zaczniemy prac.", "Nie podpiszesz umowy, jeśli nie zaczniemy prac."],
  ["Pogoda jest niezła.", "Pogoda jest zła."],
  ["Wynik jest niezły.", "Wynik jest zły."],
  ["Koszt jest nieduży.", "Koszt jest duży."],
  ["Zysk był niemały.", "Zysk był mały."],
  ["Bez wychodzenia z domu nie załatwisz tej sprawy.", "Nie wychodząc z domu, załatwisz tę sprawę."],
  ["Bez wyłączenia maszyny nie zaczynaj naprawy.", "Bez włączenia maszyny nie zaczynaj naprawy."],
  ["Technik odszedł bez wyłączenia maszyny.", "Technik odszedł i wyłączył maszynę."],
];

for (const [a, b] of same) test("ten sam sens: " + a + " / " + b, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(run(x, y, markdown).changes, []);
});
for (const [a, b] of other) test("inny sens: " + a + " / " + b, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.notEqual(run(x, y, markdown).changes.length, 0);
});

test("zgubione przeczenie wskazuje obie czynności", () => {
  const [change, ...rest] = run("Regulamin bez zmian.\n\nW razie nieopłacenia faktury naliczymy odsetki.", "Regulamin bez zmian.\n\nJeśli opłacisz fakturę, naliczymy odsetki.").changes;
  assert.deepEqual(rest, []);
  assert.equal(change.id, "NEGACJA");
  assert.deepEqual([change.before.line, change.before.column, change.before.frag], [3, 9, "nieopłacenia"]);
  assert.deepEqual([change.after.line, change.after.column, change.after.frag], [3, 7, "opłacisz"]);
});

test("zachowane przeczenie trafia do możliwych parafraz", () => {
  const { changes, paraphrases } = run("Niewykorzystany urlop przepada.", "Urlop, którego nie wykorzystasz, przepada.");
  assert.deepEqual(changes, []);
  assert.ok(paraphrases.some(x => x.id === "NEGACJA" && x.before.frag === "Niewykorzystany" && x.after.frag === "nie"));
});

test("stan zmienia się w tej samej chwili", () => {
  for (const [a, b] of [["Serwis jest niedostępny do środy.", "Serwis będzie dostępny od środy."], ["Parking jest niedostępny do piątku.", "Od piątku parking będzie dostępny."]])
    for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(run(x, y).changes, []);
  assert.deepEqual(run("Serwis jest niedostępny do środy.", "Serwis jest dostępny do środy.").changes.map(c => c.id), ["PRZECIWIENSTWO"]);
});

test("puste i jednakowe teksty", () => {
  const changes = [], items = [[], []];
  compareHidden([[""], [""]], changes, new Set());
  compareHidden([["Nieopłacone faktury."], ["Nieopłacone faktury."]], changes, new Set());
  assert.deepEqual(changes, []);
  assert.equal(settleHidden([["Nieopłacone faktury."], [""]], items, []), items);
});

// Jedno długie zdanie na wiersz albo wszystkie w jednym akapicie.
const long = (make, n) => [Array.from({ length: n }, (_, i) => make(i + 1)).join(" ")];
const paired = (changes, size) => changes.length === size && changes.every((x, n) => x.id === "NEGACJA" && (!n || (x.before.column > changes[n - 1].before.column && x.after.column > changes[n - 1].after.column)));

test("długi tekst z jednakowymi zdaniami zachowuje porównanie", () => {
  // Z jednakowych zdań liczy się najbliższe, więc 3000 powtórzeń to 3000 par, a nie dziewięć milionów.
  const changes = [], start = clock();
  compareHidden([long(() => "W przypadku nieopłacenia faktury nr 7 naliczymy odsetki.", 3000), long(() => "Jeśli opłacisz fakturę nr 7, naliczymy odsetki.", 3000)], changes, new Set());
  assert.ok(clock() - start < 3000);
  assert.ok(paired(changes, 3000));
  const kept = [];
  compareHidden([long(() => "W przypadku nieopłacenia faktury nr 7 naliczymy odsetki.", 3000), long(() => "Jeśli nie opłacisz faktury nr 7, naliczymy odsetki.", 3000)], kept, new Set());
  assert.deepEqual(kept, []);
});

test("długi tekst z różnymi zdaniami nie spowalnia odczytu", () => {
  const changes = [], start = clock();
  compareHidden([long(i => "W przypadku nieopłacenia faktury nr " + i + " naliczymy odsetki.", 400), long(i => "Jeśli opłacisz fakturę nr " + i + ", naliczymy odsetki.", 400)], changes, new Set());
  assert.ok(clock() - start < 3000);
  assert.ok(paired(changes, 400));
});

test("długi dokument z powtórzonym zdaniem nie dostaje alarmu", () => {
  const result = run("W przypadku nieopłacenia faktury nr 7 naliczymy odsetki. ".repeat(600), "Jeśli nie opłacisz faktury nr 7, naliczymy odsetki. ".repeat(600));
  assert.deepEqual(result.changes.filter(x => x.id === "NEGACJA"), []);
});

test("z jednakowych zdań zostaje najbliższe, a zdania bez wspólnego słowa odpadają", () => {
  const row = (text, place) => ({ text, place, keys: new Set(text.split(" ")) });
  const pick = near([0, 1, 2, 3, 10, 11].map(n => row("a b", n)).concat(row("c d", 12)));
  const places = (place, text) => pick(row(text, place)).map(x => x.place);
  assert.deepEqual(places(2, "a x"), [2]);
  assert.deepEqual(places(6, "b a"), [3, 10]);
  assert.deepEqual(places(40, "a"), [10, 11]);
  assert.deepEqual(places(0, "d a"), [0, 12]);
  assert.deepEqual(places(5, "x y"), []);
});

test("granica pracy liczy tylko pary do sprawdzenia i wyłącza porównanie w całości", () => {
  const row = (text, place) => ({ text, place, keys: new Set(text.split(" ")) });
  const open = [[row("a b", 0), row("a c", 1)], [row("a d", 0), row("a e", 1)]];
  assert.equal(plan(open, () => true).length, 4);
  assert.deepEqual(plan(open, p => p.place ? null : "x").map(x => [x.side, x.p.text, x.data, x.list.length]), [[0, "a b", "x", 2], [1, "a d", "x", 2]]);
  assert.equal(plan(open, () => true, 7), null);
  assert.equal(plan(open, p => !p.place, 7).length, 2);
  assert.equal(plan([[], open[1]], () => true), null);
});
