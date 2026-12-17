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
