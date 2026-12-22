import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const found = (text, id = "KONTRAST-binarny", genre = "doc", mode = "redakcja") =>
  lint(text, genre, mode).hits.filter(hit => hit.id === id).map(hit => hit.frag);

for (const text of [
  "To nie jest to samo.",
  "Zwrot i reklamacja to nie to samo.",
  "To nie na to czekaliśmy.",
  "To nie o to pytał klient.",
  "To nie ja to zrobiłem.",
  "Jeśli to nie pomoże, to zadzwoń do serwisu.",
  "Jeśli jednak to nie pomoże, to zadzwoń do serwisu.",
  "Jeżeli w twoim przypadku nadal to nie działa, to uruchom program ponownie.",
  "Jeżeli to nie działa, to uruchom program ponownie.",
  "Gdy to nie wystarczy, to dodaj załącznik.",
  "To nie działa, to znaczy nie zapisuje zmian.",
  "To nie jest trudne, to się da zrobić.",
  "Nie tylko on pytał. Termin minął, ale biuro przyjęło wniosek.",
  "Zapytali nie tylko pracownicy! Termin minął, ale wniosek przyjęto.",
  "Nie tylko on pytał? Termin minął, ale wniosek przyjęto.",
  "Nie tylko on zna sprawę doskonale.",
  "Nie tylko cena" + " i jakość".repeat(60) + ", ale czas.",
  "Nie chodzi o karę. Pytam o termin, ale o kwotę też.",
  "Nie chodzi o karę.",
]) test("pomiń: " + text, () => assert.deepEqual(found(text), []));

for (const [text, frag] of [
  ["To nie koszt, to inwestycja.", "To nie koszt, to"],
  ["To nie jest koszt, to inwestycja.", "To nie jest koszt, to"],
  ["To nie są zwykłe buty, to styl życia.", "To nie są zwykłe buty, to"],
  ["To nie jest zwykły biurowy program komputerowy, to asystent.", "To nie jest zwykły biurowy program komputerowy, to"],
  ["To nie są zwykłe buty do biegania, to styl życia.", "To nie są zwykłe buty do biegania, to"],
  ["To nie był błąd, to była lekcja.", "To nie był błąd, to"],
  ["To nie zwykły telefon, to asystent.", "To nie zwykły telefon, to"],
  ["To nie koszt – to inwestycja.", "To nie koszt – to"],
  ["To nie koszt — to inwestycja.", "To nie koszt — to"],
  ["Mówią, że to nie koszt, to inwestycja.", "to nie koszt, to"],
  ["Nie chodzi o cenę, chodzi o jakość.", "Nie chodzi o cenę, chodzi o"],
  ["Nie chodzi tylko o technologię, ale o ludzi.", "Nie chodzi tylko o technologię, ale o"],
  ["Nie chodzi jedynie o cenę, lecz także o jakość.", "Nie chodzi jedynie o cenę, lecz także o"],
  ["Nie chodzi o pieniądze, tylko o zasady.", "Nie chodzi o pieniądze, tylko o"],
  ["To nie tylko aplikacja, ale także społeczność.", "nie tylko aplikacja, ale"],
  ["Liczy się nie tylko np. cena, ale też jakość.", "nie tylko np. cena, ale"],
  ["Liczy się nie tylko wersja 3.5, ale też jakość.", "nie tylko wersja 3.5, ale"],
  ["TO NIE KOSZT, TO INWESTYCJA.", "TO NIE KOSZT, TO"],
  ["Liczy się nie tylko cena, ale też jakość. Termin minął, ale czekamy.", "nie tylko cena, ale"],
]) test("zachowaj sygnał: " + text, () => {
  assert.deepEqual(found(text), [frag]);
  assert.deepEqual(found(text, "KONTRAST-binarny", "legal"), []);
  assert.deepEqual(found(text, "KONTRAST-binarny", "doc", "korekta"), []);
});

test("dwa przeciwstawienia w jednym wierszu dają dwa sygnały", () => {
  assert.equal(found("Nie tylko cena, ale jakość. Nie tylko czas, ale miejsce.").length, 2);
});

for (const [text, frags] of [
  ["Wynik świadczy o wysokiej jakości tekstu.", []],
  ["Nic nie świadczy o zmianie.", []],
  ["Liczy się to, co świadczy o doświadczeniu.", []],
  ["Opisz to, co przekłada się na wynik.", []],
  ["Sprzedaż wzrosła, co świadczy o sile marki.", ["co świadczy o"]],
  ["Skracamy tekst, co przekłada się na wyższą pozycję.", ["co przekłada się na"]],
  ["Kupili auto, co świadczy o zamożności.", ["co świadczy o"]],
]) test("wniosek doklejony po przecinku: " + text, () => assert.deepEqual(found(text, "MANIERA-bielika"), frags));

test("długi ciąg powtórzeń nie spowalnia skanu", () => {
  const began = performance.now();
  for (const part of ["nie tylko cena ", "to nie koszt ", "nie chodzi o cenę ", "nie chodzi o cenę, ", "to nie "])
    lint(part.repeat(6000), "doc", "redakcja");
  assert.ok(performance.now() - began < 4000);
});
