import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { settleLitotes } from "./litotes.mjs";
import { clock } from "./cpu-clock.mjs";

const run = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] });

// Dwa przeczenia i jedno twierdzenie, zaimek przeczący i samo „nie”: liczba przeczeń inna, sens ten sam.
const same = [
  ["Nikt nie zgłosił uwag.", "Uwag nie zgłoszono."],
  ["Nikt nie zgłosił uwag.", "Nie zgłoszono żadnych uwag."],
  ["Do projektu nikt nie wniósł zastrzeżeń.", "Do projektu nie wniesiono zastrzeżeń."],
  ["Nikt nie złożył odwołania.", "Odwołania nie złożyła żadna osoba."],
  ["Żaden wniosek nie został odrzucony.", "Nie odrzuciliśmy żadnego wniosku."],
  ["Żadna oferta nie wpłynęła.", "Nie wpłynęła ani jedna oferta."],
  ["Żadne dane nie trafiają do innych firm.", "Innym firmom nie przekazujemy żadnych danych."],
  ["Nigdy nie udostępniamy danych.", "Danych nie udostępniamy w żadnym przypadku."],
  ["Nigdy nie prosimy o hasło.", "Pod żadnym pozorem nie prosimy o hasło."],
  ["Bank nigdy nie prosi o podanie hasła.", "Bank w żadnej sytuacji nie prosi o podanie hasła."],
  ["Nic nie zmieniamy w umowie.", "Niczego nie zmieniamy w umowie."],
  ["Decyzja nie podlega zaskarżeniu.", "Decyzji nie można zaskarżyć."],
  ["Bilet nie podlega wymianie.", "Biletu nie można wymienić."],
  ["Towar nie podlega zwrotowi.", "Towaru nie można zwrócić."],
  ["Cena nie podlega negocjacjom.", "Ceny nie można negocjować."],
  ["Opłata nie podlega zwrotowi.", "Opłaty nie zwracamy."],
  ["Nie jest wykluczone, że termin się zmieni.", "Możliwe, że termin się zmieni."],
  ["Nie jest wykluczone, że termin się zmieni.", "Termin może się zmienić."],
  ["Nie można wykluczyć opóźnień w dostawach.", "Opóźnienia w dostawach są możliwe."],
  ["Niewykluczone, że termin się zmieni.", "Termin może się zmienić."],
  ["Nie można nie zauważyć wzrostu kosztów.", "Trzeba zauważyć wzrost kosztów."],
  ["Nie możemy nie wspomnieć o ryzyku.", "Musimy wspomnieć o ryzyku."],
  ["Nie ma przeszkód, aby złożyć wniosek wcześniej.", "Możesz złożyć wniosek wcześniej."],
  ["Nie ma przeszkód, aby złożyć wniosek wcześniej.", "Wniosek można złożyć wcześniej."],
  ["Nie ma przeciwwskazań, żeby pracować zdalnie.", "Można pracować zdalnie."],
  ["Nie zabrania się wnoszenia napojów.", "Wolno wnosić napoje."],
  ["Nie jest zabronione wnoszenie napojów.", "Można wnosić napoje."],
  ["Regulamin nie zakazuje nagrywania zajęć.", "Zajęcia wolno nagrywać."],
  ["Nie brakuje chętnych na szkolenie.", "Chętnych na szkolenie jest dużo."],
  ["Nie brakuje chętnych na szkolenie.", "Na szkolenie jest wielu chętnych."],
  ["Nie tylko zarząd, ale i rada poparli plan.", "Plan poparli zarząd i rada."],
  ["Aplikacja działa nie tylko na telefonie, ale także na komputerze.", "Aplikacja działa na telefonie i na komputerze."],
  ["Sprawdzamy nie tylko faktury, lecz również umowy.", "Sprawdzamy faktury oraz umowy."],
  ["Zmiana dotyczy nie tylko nowych, ale też obecnych klientów.", "Zmiana dotyczy nowych i obecnych klientów."],
  ["Nie wszyscy uczestnicy otrzymali certyfikat.", "Część uczestników nie otrzymała certyfikatu."],
  ["Nie wszystkie wnioski rozpatrzono.", "Niektórych wniosków nie rozpatrzono."],
  ["Nie każdy wniosek wymaga załącznika.", "Niektóre wnioski nie wymagają załącznika."],
  ["Wniosek nie jest niekompletny.", "Wniosek jest kompletny."],
  ["Zarzuty nie są nieuzasadnione.", "Zarzuty są uzasadnione."],
  ["Ta zmiana nie jest bez znaczenia dla budżetu.", "Ta zmiana ma znaczenie dla budżetu."],
  ["Decyzja nie pozostaje bez wpływu na terminy.", "Decyzja ma wpływ na terminy."],
  ["Nikt nie zgłosił zastrzeżeń do protokołu.", "Do protokołu nie zgłoszono zastrzeżeń."],
  ["Żaden z uczestników nie zgłosił zastrzeżeń.", "Uczestnicy nie zgłosili żadnych zastrzeżeń."],
  ["Nikt nie może wejść do magazynu bez przepustki.", "Do magazynu nie można wejść bez przepustki."],
  ["Nigdy nie prosimy o hasło do konta.", "W żadnym przypadku nie prosimy o hasło do konta."],
  ["Nigdy nie prosimy o hasło do konta.", "Ani razu nie prosimy o hasło do konta."],
  ["Nie każdy wniosek wymaga opinii komisji.", "Niektóre wnioski nie wymagają opinii komisji."],
  ["Nie wszyscy pracownicy otrzymali premię.", "Część pracowników nie otrzymała premii."],
  ["Nie tylko kierownik, ale także jego zastępca podpisuje protokół.", "Protokół podpisują kierownik i jego zastępca."],
  ["Nie jest wykluczone, że termin dostawy się przesunie.", "Termin dostawy może się przesunąć."],
  ["Niewykluczone, że termin dostawy się przesunie.", "Możliwe, że termin dostawy się przesunie."],
  ["Nie można nie zgodzić się z autorem raportu.", "Trzeba zgodzić się z autorem raportu."],
  ["Nie brakuje głosów krytycznych wobec projektu.", "Głosów krytycznych wobec projektu jest wiele."],
  ["Regulamin parku nie zabrania wprowadzania psów.", "Do parku wolno wprowadzać psy."],
  ["Nie ma przeszkód, aby rozpocząć prace w poniedziałek.", "Prace można rozpocząć w poniedziałek."],
  ["Ta decyzja nie jest nieodwołalna.", "Ta decyzja jest odwołalna."],
  ["Takie rozwiązanie nie jest niemożliwe.", "Takie rozwiązanie jest możliwe."],
  ["Wynik badania nie pozostaje bez wpływu na ocenę.", "Wynik badania ma wpływ na ocenę."],
  ["Zaliczka nie podlega zwrotowi.", "Zaliczki nie można zwrócić."],
  ["Uchwała nie podlega zaskarżeniu.", "Uchwały nie można zaskarżyć."],
  ["Nie zapomnij zabrać dowodu osobistego.", "Pamiętaj, aby zabrać dowód osobisty."],
  ["Nie zapomnij o podpisie na wniosku.", "Pamiętaj o podpisie na wniosku."],
  ["Nie zapomnijcie zabrać dowodu osobistego.", "Pamiętajcie, żeby zabrać dowód osobisty."],
  ["Nie ulega wątpliwości, że termin płatności minął.", "Termin płatności na pewno minął."],
  ["Nie ulega wątpliwości, że termin płatności minął.", "Termin płatności minął."],
  ["Nie ulega wątpliwości, że termin płatności minął.", "Bez wątpienia termin płatności minął."],
  ["Nie obyło się bez opóźnień w dostawach.", "Były opóźnienia w dostawach."],
  ["Nie obyło się bez opóźnień w dostawach.", "W dostawach wystąpiły opóźnienia."],
  ["Nie ulega wątpliwości, że termin płatności minął.", "Termin płatności bez wątpienia minął."],
  ["Niewykluczone, że pociąg się spóźni.", "Być może pociąg się spóźni."],
  ["Nie jest wykluczone, że pociąg się spóźni.", "Być może pociąg się spóźni."],
  ["Nie można wykluczyć, że pociąg się spóźni.", "Być może pociąg się spóźni."],
];
// Przeczenie naprawdę zniknęło, doszło albo zmienił się zakres.
const other = [
  ["Nikt nie zgłosił uwag.", "Kierownik nie zgłosił uwag."],
  ["Nikt nie zgłosił uwag.", "Zgłoszono uwagi."],
  ["Nikt nie zgłosił uwag.", "Ktoś zgłosił uwagi."],
  ["Nikt nie zgłosił uwag.", "Uwag nie zgłosił wykonawca."],
  ["Nikt nie zgłosił uwag.", "Uwag nie zgłosili mieszkańcy."],
  ["Żaden wniosek nie został odrzucony.", "Wniosek nie został odrzucony."],
  ["Żaden wniosek nie został odrzucony.", "Jeden wniosek nie został odrzucony."],
  ["Żaden wniosek nie został odrzucony.", "Nie odrzuciliśmy tego wniosku."],
  ["Nigdy nie udostępniamy danych.", "Zwykle nie udostępniamy danych."],
  ["Nigdy nie udostępniamy danych.", "Nie udostępniamy danych bez zgody."],
  ["Nigdy nie udostępniamy danych.", "Zawsze udostępniamy dane."],
  ["Nigdy nie prosimy o hasło.", "Nie prosimy o hasło."],
  ["Nic nie zmieniamy w umowie.", "Nie zmieniamy ceny w umowie."],
  ["Nic nie zmieniamy w umowie.", "Zmieniamy umowę."],
  ["Decyzja nie podlega zaskarżeniu.", "Decyzję można zaskarżyć."],
  ["Decyzja nie podlega zaskarżeniu.", "Decyzji nie trzeba zaskarżać."],
  ["Decyzja podlega zaskarżeniu.", "Decyzji nie można zaskarżyć."],
  ["Bilet nie podlega wymianie.", "Biletu nie musisz wymieniać."],
  ["Bilet nie podlega wymianie.", "Bilet można wymienić."],
  ["Towar nie podlega zwrotowi.", "Towaru nie można reklamować."],
  ["Nie jest wykluczone, że termin się zmieni.", "Wykluczone, że termin się zmieni."],
  ["Nie jest wykluczone, że termin się zmieni.", "Termin się zmieni."],
  ["Nie jest wykluczone, że termin się zmieni.", "Termin musi się zmienić."],
  ["Nie jest wykluczone, że termin się zmieni.", "Termin nie może się zmienić."],
  ["Nie jest wykluczone, że termin się zmieni.", "Niemożliwe, że termin się zmieni."],
  ["Nie można nie zauważyć wzrostu kosztów.", "Nie można zauważyć wzrostu kosztów."],
  ["Nie można nie zauważyć wzrostu kosztów.", "Można nie zauważyć wzrostu kosztów."],
  ["Nie można nie zauważyć wzrostu kosztów.", "Nie trzeba zauważać wzrostu kosztów."],
  ["Nie ma przeszkód, aby złożyć wniosek wcześniej.", "Musisz złożyć wniosek wcześniej."],
  ["Nie ma przeszkód, aby złożyć wniosek wcześniej.", "Nie możesz złożyć wniosku wcześniej."],
  ["Nie ma przeszkód, aby złożyć wniosek wcześniej.", "Są przeszkody, aby złożyć wniosek wcześniej."],
  ["Nie ma przeszkód, aby złożyć wniosek wcześniej.", "Złóż wniosek wcześniej."],
  ["Nie zabrania się wnoszenia napojów.", "Zabrania się wnoszenia napojów."],
  ["Nie zabrania się wnoszenia napojów.", "Nie wolno wnosić napojów."],
  ["Nie zabrania się wnoszenia napojów.", "Trzeba wnosić napoje."],
  ["Regulamin nie zakazuje nagrywania zajęć.", "Zajęcia trzeba nagrywać."],
  ["Nie brakuje chętnych na szkolenie.", "Brakuje chętnych na szkolenie."],
  ["Nie brakuje chętnych na szkolenie.", "Chętnych na szkolenie jest mało."],
  ["Nie brakuje chętnych na szkolenie.", "Są chętni na szkolenie."],
  ["Nie tylko zarząd, ale i rada poparli plan.", "Tylko zarząd poparł plan."],
  ["Nie tylko zarząd, ale i rada poparli plan.", "Zarząd poparł plan."],
  ["Nie tylko zarząd, ale i rada poparli plan.", "Rada poparła plan."],
  ["Aplikacja działa nie tylko na telefonie, ale także na komputerze.", "Aplikacja działa tylko na komputerze."],
  ["Aplikacja działa nie tylko na telefonie, ale także na komputerze.", "Aplikacja działa na komputerze."],
  ["Aplikacja działa nie tylko na telefonie, ale także na komputerze.", "Aplikacja nie działa na telefonie ani na komputerze."],
  ["Sprawdzamy nie tylko faktury, lecz również umowy.", "Sprawdzamy faktury, ale nie umowy."],
  ["Nie wszyscy uczestnicy otrzymali certyfikat.", "Wszyscy uczestnicy otrzymali certyfikat."],
  ["Nie wszyscy uczestnicy otrzymali certyfikat.", "Uczestnicy nie otrzymali certyfikatu."],
  ["Nie wszyscy uczestnicy otrzymali certyfikat.", "Żaden uczestnik nie otrzymał certyfikatu."],
  ["Nie wszyscy uczestnicy otrzymali certyfikat.", "Część uczestników otrzymała certyfikat."],
  ["Nie wszystkie wnioski rozpatrzono.", "Wniosków nie rozpatrzono."],
  ["Wniosek nie jest niekompletny.", "Wniosek jest niekompletny."],
  ["Wniosek nie jest niekompletny.", "Wniosek nie jest kompletny."],
  ["Ta zmiana nie jest bez znaczenia dla budżetu.", "Ta zmiana jest bez znaczenia dla budżetu."],
  ["Ta zmiana nie jest bez znaczenia dla budżetu.", "Ta zmiana nie ma znaczenia dla budżetu."],
  ["Decyzja nie pozostaje bez wpływu na terminy.", "Decyzja nie ma wpływu na terminy."],
  ["Nikt nie zgłosił zastrzeżeń do protokołu.", "Do protokołu zgłoszono zastrzeżenia."],
  ["Nikt nie zgłosił zastrzeżeń do protokołu.", "Wszyscy zgłosili zastrzeżenia do protokołu."],
  ["Żaden uczestnik nie zgłosił zastrzeżeń.", "Każdy uczestnik zgłosił zastrzeżenia."],
  ["Żaden uczestnik nie zgłosił zastrzeżeń.", "Niektórzy uczestnicy nie zgłosili żadnych zastrzeżeń."],
  ["Żaden uczestnik nie zgłosił zastrzeżeń.", "Uczestnik zgłosił zastrzeżenia."],
  ["Nikt nie może wejść do magazynu bez przepustki.", "Do magazynu można wejść bez przepustki."],
  ["Nikt z zarządu nie podpisał umowy.", "Umowy nie podpisano."],
  ["Nic się nie zmienia w umowie.", "Wszystko się zmienia w umowie."],
  ["Nic nie wskazuje na awarię pompy.", "Wszystko wskazuje na awarię pompy."],
  ["Nigdy nie prosimy o hasło do konta.", "Zawsze prosimy o hasło do konta."],
  ["Nigdy nie prosimy o hasło do konta.", "Czasem prosimy o hasło do konta."],
  ["Nie każdy wniosek wymaga opinii komisji.", "Żaden wniosek nie wymaga opinii komisji."],
  ["Nie każdy wniosek wymaga opinii komisji.", "Każdy wniosek wymaga opinii komisji."],
  ["Nie każdy wniosek wymaga opinii komisji.", "Wniosek nie wymaga opinii komisji."],
  ["Nie wszyscy pracownicy otrzymali premię.", "Pracownicy nie otrzymali premii."],
  ["Nie wszyscy pracownicy otrzymali premię.", "Wszyscy pracownicy otrzymali premię."],
  ["Nie tylko kierownik, ale także jego zastępca podpisuje protokół.", "Protokół podpisuje zastępca."],
  ["Nie tylko kierownik, ale także jego zastępca podpisuje protokół.", "Protokół podpisuje tylko kierownik."],
  ["Nie tylko kierownik, ale także jego zastępca podpisuje protokół.", "Protokół podpisuje kierownik."],
  ["Nie jest wykluczone, że termin dostawy się przesunie.", "Termin dostawy się przesunie."],
  ["Nie jest wykluczone, że termin dostawy się przesunie.", "Wykluczone, że termin dostawy się przesunie."],
  ["Nie jest wykluczone, że termin dostawy się przesunie.", "Termin dostawy nie może się przesunąć."],
  ["Nie można nie zgodzić się z autorem raportu.", "Nie można zgodzić się z autorem raportu."],
  ["Nie można nie zgodzić się z autorem raportu.", "Nie trzeba zgodzić się z autorem raportu."],
  ["Nie brakuje głosów krytycznych wobec projektu.", "Brakuje głosów krytycznych wobec projektu."],
  ["Nie brakuje głosów krytycznych wobec projektu.", "Głosów krytycznych wobec projektu nie ma wiele."],
  ["Regulamin parku nie zabrania wprowadzania psów.", "Regulamin parku zabrania wprowadzania psów."],
  ["Regulamin parku nie zabrania wprowadzania psów.", "Do parku nie wolno wprowadzać psów."],
  ["Nie ma przeszkód, aby rozpocząć prace w poniedziałek.", "Prac nie można rozpocząć w poniedziałek."],
  ["Nie ma przeszkód, aby rozpocząć prace w poniedziałek.", "Są przeszkody, aby rozpocząć prace w poniedziałek."],
  ["Ta decyzja nie jest nieodwołalna.", "Ta decyzja jest nieodwołalna."],
  ["Ta decyzja nie jest nieodwołalna.", "Ta decyzja nie jest odwołalna."],
  ["Takie rozwiązanie nie jest niemożliwe.", "Takie rozwiązanie jest niemożliwe."],
  ["Wynik badania nie pozostaje bez wpływu na ocenę.", "Wynik badania pozostaje bez wpływu na ocenę."],
  ["Wynik badania nie pozostaje bez wpływu na ocenę.", "Wynik badania nie ma wpływu na ocenę."],
  ["Zaliczka nie podlega zwrotowi.", "Zaliczkę można zwrócić."],
  ["Zaliczka nie podlega zwrotowi.", "Zaliczka podlega zwrotowi."],
  ["Uchwała nie podlega zaskarżeniu.", "Uchwałę można zaskarżyć."],
  ["Nie zapomnij zabrać dowodu osobistego.", "Zapomnij zabrać dowodu osobistego."],
  ["Nie zapomnij o podpisie na wniosku.", "Zapomnij o podpisie na wniosku."],
  ["Nie ulega wątpliwości, że termin płatności minął.", "Termin płatności chyba minął."],
  ["Nie ulega wątpliwości, że termin płatności minął.", "Ulega wątpliwości, że termin płatności minął."],
  ["Nie ulega wątpliwości, że termin płatności minął.", "Są wątpliwości, czy termin płatności minął."],
  ["Nie ulega wątpliwości, że termin płatności minął.", "Termin płatności prawdopodobnie minął."],
  ["Nie obyło się bez opóźnień w dostawach.", "Obyło się bez opóźnień w dostawach."],
  ["Nie obyło się bez opóźnień w dostawach.", "Nie było opóźnień w dostawach."],
  ["Nie obyło się bez opóźnień w dostawach.", "Dostawy przebiegły bez opóźnień."],
  ["Nie ulega wątpliwości, że termin płatności minął.", "Bez wątpienia termin płatności nie minął."],
  ["Nie ulega wątpliwości, że umowa wygasła.", "Umowa wygasła bez zgody stron."],
  ["Niewykluczone, że pociąg się spóźni.", "Pociąg się spóźni."],
  ["Niewykluczone, że pociąg się spóźni.", "Pociąg nie może się spóźnić."],
  ["Nie jest wykluczone, że pociąg się spóźni.", "Pociąg nie może się spóźnić."],
];

for (const [a, b] of same) test("ten sam sens: " + a + " / " + b, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(run(x, y, markdown).changes, []);
});
for (const [a, b] of other) test("inny sens: " + a + " / " + b, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.notEqual(run(x, y, markdown).changes.length, 0);
});

test("uzgodniona para trafia do możliwych parafraz z miejscem w obu tekstach", () => {
  const result = run("Regulamin bez zmian.\n\nNie jest wykluczone, że termin się przesunie.", "Regulamin bez zmian.\n\nTermin może się przesunąć.");
  assert.deepEqual(result.changes, []);
  const [hint] = result.paraphrases.filter(x => x.before?.line === 3);
  assert.equal(hint.before.frag, "Nie");
  assert.equal(hint.after.frag, "może");
  assert.equal(hint.after.line, 3);
});

test("sąsiednie zdanie z własnym przeczeniem nie zasłania zmiany", () => {
  const before = "Nikt nie zgłosił uwag do planu. Nie wszyscy otrzymali zaproszenie.";
  assert.deepEqual(run(before, "Do planu nie zgłoszono uwag. Część osób nie otrzymała zaproszenia.").changes, []);
  const changes = run(before, "Do planu nie zgłoszono uwag. Wszyscy otrzymali zaproszenie.").changes;
  assert.ok(changes.some(x => x.id === "NEGACJA"));
});

test("bez zmiany w tekście i bez słów przeczących lista zostaje ta sama", () => {
  const items = [[{ id: "NEGACJA", location: { line: 1, column: 1, frag: "nie" } }], []];
  assert.equal(settleLitotes([["Nie ma zmian."], ["Nie ma zmian."]], items, []), items);
  assert.equal(settleLitotes([["Termin mija w piątek."], ["Termin mija w sobotę."]], items, []), items);
});

test("długi dokument z podwójnym przeczeniem nie spowalnia porównania", () => {
  const long = (make, n) => Array.from({ length: n }, (_, i) => make(i)).join(" ");
  const start = clock();
  const result = run(long(i => "Nie jest wykluczone, że dostawa nr " + i + " się opóźni.", 400), long(i => "Dostawa nr " + i + " może się opóźnić.", 400));
  assert.ok(clock() - start < 6000);
  assert.deepEqual(result.changes.filter(x => x.id === "NEGACJA"), []);
  const again = clock();
  const repeated = run("Nikt nie zgłosił uwag do punktu 7. ".repeat(600), "Do punktu 7 nie zgłoszono uwag. ".repeat(600));
  assert.ok(clock() - again < 6000);
  assert.deepEqual(repeated.changes.filter(x => x.id === "NEGACJA"), []);
});
