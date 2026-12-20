import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { conditionOf } from "./meaning.mjs";

const ids = (a, b, options) => audit(a, b, options).changes.map(c => c.id);
const both = (a, b, expected, options) => {
  assert.deepEqual(ids(a, b, options), expected, a + " → " + b);
  assert.deepEqual(ids(b, a, options), expected, b + " → " + a);
};

test("„kiedy” przed zdaniem głównym i za nim to ten sam warunek", () => {
  for (const [a, b] of [
    ["Nie otwieraj obudowy, kiedy urządzenie jest włączone.", "Kiedy urządzenie jest włączone, nie otwieraj obudowy."],
    ["Zadzwoń do nas, kiedy paczka dotrze.", "Kiedy paczka dotrze, zadzwoń do nas."],
    ["System wysyła powiadomienie, kiedy saldo spada poniżej limitu.", "Kiedy saldo spada poniżej limitu, system wysyła powiadomienie."],
    ["Zapisz plik, kiedy skończysz.", "Kiedy skończysz, zapisz plik."],
    ["Zadzwoń, kiedy dojedziesz!", "Kiedy dojedziesz, zadzwoń!"],
    ["Zadzwoń, kiedy dojedziesz; potem odpocznij.", "Kiedy dojedziesz, zadzwoń; potem odpocznij."],
    ["Odpisz, kiedy przeczytasz. Potem zamknij zgłoszenie.", "Kiedy przeczytasz, odpisz. Potem zamknij zgłoszenie."],
  ]) both(a, b, []);
  both("- Zadzwoń, kiedy dojedziesz.", "- Kiedy dojedziesz, zadzwoń.", [], { markdown: [true, true] });
  both("**Zadzwoń**, kiedy dojedziesz.", "Kiedy dojedziesz, **zadzwoń**.", [], { markdown: [true, true] });
});

test("„kiedy” i „gdy” w tym samym miejscu", () => {
  for (const [a, b] of [
    ["Zadzwoń, kiedy dojedziesz.", "Zadzwoń, gdy dojedziesz."],
    ["Kiedy dojedziesz, zadzwoń.", "Gdy dojedziesz, zadzwoń."],
    ["Zgłoś usterkę, kiedy ją zauważysz.", "Zgłoś usterkę, gdy ją zauważysz."],
    ["Zadzwoń tylko wtedy, kiedy będzie awaria.", "Zadzwoń tylko wtedy, gdy będzie awaria."],
  ]) both(a, b, []);
});

test("pytanie zależne i określenie czasu nie są warunkiem", () => {
  for (const [a, b] of [
    ["Nie wiem, kiedy przyjdzie.", "Nie wiem, o której przyjdzie."],
    ["Zapytaj, kiedy otwierają.", "Zapytaj, o której otwierają."],
    ["Pamiętam dzień, kiedy otwarto biuro.", "Pamiętam dzień, w którym otwarto biuro."],
    ["To była chwila, kiedy wszystko się zmieniło.", "To była chwila, w której wszystko się zmieniło."],
    ["Podaj, kiedy możesz przyjść.", "Podaj, o której możesz przyjść."],
    ["Nie jestem pewien, kiedy wróci.", "Nie wiem dokładnie, kiedy wróci."],
    ["Wróć do mnie, kiedy indziej.", "Wróć do mnie później."],
    ["Nie wiem, kiedy przyjdzie.", "Nie mam pojęcia, kiedy przyjdzie."],
    ["Nie mam pojęcia, kiedy przyjdzie.", "Nie mam pojęcia, kiedy przyjdzie, ale zadzwonię."],
    ["Nie wiem, kiedy przyjdzie.", "Nie wiem, kiedy przyjdzie, ale zadzwonię."],
    ["Zapytaj, kiedy przyjdzie, i daj znać.", "Zapytaj, kiedy przyjdzie, a potem daj znać."],
  ]) both(a, b, []);
  for (const text of ["nie wiem, kiedy przyjdzie", "pamiętam dzień, kiedy otwarto biuro", "powiedz mi, kiedy wracasz?", "wróć, kiedy indziej", "nie mam pojęcia, kiedy przyjdzie."])
    assert.equal(conditionOf(text), undefined, text);
  assert.equal(conditionOf("zadzwoń, kiedy dojedziesz."), "dojedziesz.");
});

test("usunięty albo zmieniony warunek z „kiedy” zostaje alarmem", () => {
  for (const [a, b] of [
    ["Zadzwoń, kiedy dojedziesz.", "Zadzwoń."],
    ["Nie otwieraj obudowy, kiedy urządzenie jest włączone.", "Nie otwieraj obudowy."],
    ["Kiedy urządzenie jest włączone, nie otwieraj obudowy.", "Nie otwieraj obudowy."],
    ["Wyłącz zasilanie, kiedy skończysz pracę.", "Wyłącz zasilanie, zanim skończysz pracę."],
    ["Zadzwoń, kiedy dojedziesz.", "Zadzwoń teraz."],
    ["Zadzwoń, kiedy dojedziesz.", "Zadzwoń, kiedy wyjedziesz."],
    ["Zadzwoń, kiedy dojedziesz do domu.", "Zadzwoń, kiedy dojedziesz do pracy."],
    ["Kiedy przyjdzie, zadzwonię.", "Zadzwonię."],
    ["Zadzwonię, kiedy przyjdzie, i dam znać.", "Zadzwonię i dam znać."],
  ]) {
    assert.notDeepEqual(ids(a, b), [], a + " → " + b);
    assert.notDeepEqual(ids(b, a), [], b + " → " + a);
  }
  assert.ok(ids("Zadzwoń, kiedy dojedziesz.", "Zadzwoń, kiedy wyjedziesz.").includes("TRESC-WARUNKU"));
});

test("potoczne „jak” przed czasownikiem w czasie przyszłym to „kiedy”", () => {
  for (const [a, b] of [
    ["Zadzwoń, jak dojedziesz.", "Zadzwoń, kiedy dojedziesz."],
    ["Zadzwoń, jak dojedziesz.", "Zadzwoń, gdy dojedziesz."],
    ["Wiele osób, kiedy przyjdzie zima, choruje.", "Wiele osób, jak przyjdzie zima, choruje."],
    ["Jak skończysz raport, wyślij go do działu.", "Kiedy skończysz raport, wyślij go do działu."],
    ["Jak tylko wrócisz, oddzwoń.", "Kiedy tylko wrócisz, oddzwoń."],
    ["Oddam książkę, jak ją przeczytam.", "Oddam książkę, gdy ją przeczytam."],
    ["Daj znać, jak przeczytasz umowę.", "Daj znać, kiedy przeczytasz umowę."],
    ["Jak się okaże, że brakuje dokumentów, napiszemy.", "Jeśli się okaże, że brakuje dokumentów, napiszemy."],
    ["Zadzwoń, jak dojedziesz.", "Jak dojedziesz, zadzwoń."],
  ]) both(a, b, []);
  assert.equal(conditionOf("zadzwoń, jak dojedziesz."), "dojedziesz.");
});

test("usunięty albo zmieniony warunek z potocznym „jak” zostaje alarmem", () => {
  for (const [a, b] of [
    ["Zadzwoń, jak dojedziesz.", "Zadzwoń."],
    ["Zadzwoń, jak dojedziesz.", "Zadzwoń, zanim dojedziesz."],
    ["Jak skończysz raport, wyślij go do działu.", "Wyślij raport do działu."],
    ["Zadzwoń, jak dojedziesz.", "Zadzwoń po przyjeździe, jeśli zdążysz."],
    ["Daj znać, jak przeczytasz umowę.", "Daj znać, jak przeczytasz aneks."],
  ]) {
    assert.notDeepEqual(ids(a, b), [], a + " → " + b);
    assert.notDeepEqual(ids(b, a), [], b + " → " + a);
  }
});

test("„jak” o sposobie, porównaniu albo w pytaniu nie jest warunkiem", () => {
  for (const [a, b] of [
    ["Zrób to, jak potrafisz.", "Zrób to tak, jak potrafisz."],
    ["Opłata, jak stanowi umowa, wynosi 100 zł.", "Opłata wynosi 100 zł, jak stanowi umowa."],
    ["Zrób to, jak należy.", "Zrób to tak, jak należy."],
    ["Zobacz, jak wyjdzie.", "Zobacz, jak to wyjdzie."],
    ["Jak podaje GUS, ceny wzrosły.", "Ceny wzrosły, jak podaje GUS."],
    ["Nie mam pojęcia, jak dojadę.", "Nie mam pojęcia, jak tam dojadę."],
    ["Zarówno klienci, jak i pracownicy przyjdą.", "Przyjdą zarówno klienci, jak i pracownicy."],
    ["Zgodnie z naszymi ustaleniami przesyłam umowę.", "Jak ustaliliśmy, przesyłam umowę."],
    ["Dokumenty, jak umowy i faktury, trzeba podpisać.", "Dokumenty, takie jak umowy i faktury, trzeba podpisać."],
    ["Zmiana, podobnie jak usunięcie danych, wymaga zgody.", "Zmiana wymaga zgody, podobnie jak usunięcie danych."],
    ["Ważne jest, jak szybki będzie proces.", "Ważne jest, jak szybko pójdzie proces."],
  ]) both(a, b, []);
  assert.equal(conditionOf("jak dojedziesz do biura?"), undefined);
  assert.equal(conditionOf("zrób to tak, jak zrobisz tamto."), undefined);
  assert.equal(conditionOf("zmiana, jak usunięcie danych, wymaga zgody."), undefined);
  assert.equal(conditionOf("dokumenty, jak umowy i faktury."), undefined);
});

test("potoczne „jak” przed czasownikiem dokonanym bez przedrostka to „kiedy”", () => {
  for (const [a, b] of [
    ["Jak kupię bilety, dam znać.", "Kiedy kupię bilety, dam znać."],
    ["Jak dam radę, przyjdę.", "Kiedy dam radę, przyjdę."],
    ["Przyjadę, jak da znać kierownik.", "Przyjadę, kiedy da znać kierownik."],
    ["Jak padnie serwer, zrestartuj usługę.", "Kiedy padnie serwer, zrestartuj usługę."],
    ["Jak minie zima, zaczniemy remont.", "Kiedy minie zima, zaczniemy remont."],
    ["Jak wyśle fakturę, zapłacimy.", "Kiedy wyśle fakturę, zapłacimy."],
    ["Jak pójdę do sklepu, kupię mleko.", "Kiedy pójdę do sklepu, kupię mleko."],
    ["Pokażę ci, jak kupię bilet przez aplikację.", "Pokażę ci, jak kupić bilet przez aplikację."],
    ["Zrób to najszybciej, jak się da.", "Zrób to możliwie najszybciej, jak się da."],
  ]) both(a, b, []);
  for (const [a, b] of [
    ["Jak kupię bilety, dam znać.", "Dam znać."],
    ["Jak kupię bilety, dam znać.", "Jak kupię hotel, dam znać."],
    ["Jak minie zima, zaczniemy remont.", "Zaczniemy remont."],
  ]) {
    assert.notDeepEqual(ids(a, b), [], a + " → " + b);
    assert.notDeepEqual(ids(b, a), [], b + " → " + a);
  }
  assert.equal(conditionOf("najszybciej, jak się da."), undefined);
});

test("potoczne „jak” w czasie przeszłym przy przeszłym zdaniu głównym to „kiedy”", () => {
  for (const [a, b] of [
    ["Jak kupiłem auto, przestałem jeździć autobusem.", "Kiedy kupiłem auto, przestałem jeździć autobusem."],
    ["Jak byłem mały, mieszkałem na wsi.", "Kiedy byłem mały, mieszkałem na wsi."],
    ["Jak przyszła, zaczęła płakać.", "Gdy przyszła, zaczęła płakać."],
    ["Zadzwonił, jak dojechał.", "Zadzwonił, kiedy dojechał."],
    ["Zadzwoniłam do ciebie, jak tylko wylądowałam.", "Zadzwoniłam do ciebie, kiedy tylko wylądowałam."],
    ["Jak się obudziłem, było już ciemno.", "Kiedy się obudziłem, było już ciemno."],
    ["Zrobiłem to, jak kazałeś.", "Zrobiłem to tak, jak kazałeś."],
    ["Płakał, jak mały chłopiec.", "Płakał jak dziecko."],
    ["Jak wspomniałem, projekt się opóźnił.", "Jak już wspomniałem, projekt się opóźnił."],
  ]) both(a, b, []);
  for (const [a, b] of [
    ["Jak kupiłem auto, przestałem jeździć autobusem.", "Przestałem jeździć autobusem."],
    ["Zrobiłem to, jak kazałeś.", "Zrobiłem to, kiedy kazałeś."],
    ["Jak wspomniałem, projekt się opóźnił.", "Kiedy wspomniałem, projekt się opóźnił."],
    ["Jak się okazało, projekt się opóźnił.", "Kiedy się okazało, projekt się opóźnił."],
    ["Widziałem, jak upadł.", "Widziałem, kiedy upadł."],
  ]) assert.notDeepEqual(ids(a, b), [], a + " → " + b);
});
