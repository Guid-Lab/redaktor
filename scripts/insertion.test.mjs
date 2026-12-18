import { test } from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";
import { insertions, MIN_WORDS } from "./insertions.mjs";

const found = (text, mode = "redakcja", genre = "doc", options) =>
  lint(text, genre, mode, options).hits.filter(h => h.id === "DLUGIE-WTRACENIE")
    .map(({ line, column, kind, words }) => ({ line, column, kind, words }));

for (const [text, line, column, kind, words] of [
  ["Wniosek, który zgodnie z obowiązującymi przepisami należy złożyć w terminie czternastu dni od dnia doręczenia decyzji wraz z wymaganymi załącznikami, rozpatruje dyrektor.", 1, 10, "zdanie względne", 19],
  ["Komisja (w skład której wchodzą przedstawiciele zarządu, rady nadzorczej oraz osoby wskazane przez walne zgromadzenie) ocenia oferty.", 1, 9, "nawias", 14],
  ["Zespół – po wielu tygodniach analiz, rozmów z klientami i porównania kilku dostępnych na rynku rozwiązań – wybrał nowy system.", 1, 8, "myślniki", 14],
  ["Krótko.\nOpłatę, o której mowa w regulaminie dostępnym na stronie internetowej oraz w siedzibie naszego biura, pobieramy z góry.", 2, 9, "zdanie względne", 14],
  ["Umowa (podpisana przez obie strony w dwóch jednobrzmiących egzemplarzach,\npo jednym dla każdej ze stron) wchodzi w życie od razu.", 1, 7, "nawias", 14],
  ["- Konto — po potwierdzeniu adresu poczty elektronicznej oraz numeru telefonu w ciągu siedmiu kolejnych dni — działa bez ograniczeń.", 1, 9, "myślniki", 13],
]) {
  test("Długie wtrącenie: " + kind + " w wierszu " + line, () => {
    for (const mode of ["redakcja", "audyt"]) for (const genre of ["doc", "ui"]) {
      assert.deepEqual(found(text, mode, genre, { markdown: true }), [{ line, column, kind, words }]);
    }
    assert.deepEqual(found(text, "korekta"), []);
    assert.deepEqual(found(text, "redakcja", "legal"), []);
    assert.deepEqual(found(text, "redakcja", "science"), []);
  });
}

test("Komunikat podaje rodzaj i liczbę słów", () => {
  const text = "Komisja (w skład której wchodzą przedstawiciele zarządu, rady nadzorczej oraz osoby wskazane przez walne zgromadzenie) ocenia oferty.";
  const { hits } = lint(text, "doc");
  assert.equal(hits.find(h => h.id === "DLUGIE-WTRACENIE").frag.slice(0, 24), "(w skład której wchodzą ");
});

for (const text of [
  "Raport (zob. załącznik 2) opisuje wyniki badania.",
  "Wniosek, który złożył klient, rozpatrujemy w ciągu tygodnia.",
  "Zespół – po kilku tygodniach analiz – wybrał nowy system.",
  "Badania (Kowalski i in., 2019; Nowak 2020, s. 15; Wiśniewska 2021) pokazują to wyraźnie i jednoznacznie.",
  "Spójniki (np. więc, dlatego, toteż, zatem, stąd, wobec tego, skutkiem tego, wskutek tego) łączą zdania.",
  "System wybrano po analizie (po wielu tygodniach rozmów z klientami i porównania kilku dostępnych na rynku rozwiązań).",
  "(Po wielu tygodniach rozmów z klientami i porównania kilku dostępnych na rynku rozwiązań) zespół wybrał system.",
  "— Po wielu tygodniach rozmów z klientami i porównania kilku dostępnych rozwiązań — powiedział — wybraliśmy system.",
  "Zespół – po wielu tygodniach analiz; rozmów z klientami i porównania kilku dostępnych na rynku rozwiązań – wybrał system.",
  "Wniosek, który zgodnie z obowiązującymi przepisami należy złożyć w terminie czternastu dni od dnia doręczenia, i decyzja trafiają do akt.",
  "Napisz: „Komisja (w skład której wchodzą przedstawiciele zarządu, rady nadzorczej oraz osoby wskazane przez walne zgromadzenie) ocenia oferty”.",
  "Uruchom `lint (w skład której wchodzą przedstawiciele zarządu, rady nadzorczej oraz osoby wskazane przez walne zgromadzenie) teraz` w konsoli.",
  "Zobacz [opis](https://example.com/a-b-c-d-e-f-g-h-i-j-k-l-m-n-o-p-q-r-s-t-u-w-y-z) na stronie.",
  "Koszt – dotyczy umów zawartych przed 2025 rokiem, lub\n• od momentu zawarcia umowy z nowym dostawcą usług – wynosi 10 zł.",
  "Zespół – po wielu tygodniach analiz, rozmów z klientami (i porównania kilku dostępnych na rynku rozwiązań – wybrał) system.",
]) {
  test("Bez długiego wtrącenia: " + JSON.stringify(text.slice(0, 60)), () => {
    assert.deepEqual(found(text, "audyt", "doc", { markdown: true }), []);
  });
}

test("Próg długości: " + MIN_WORDS + " słów", () => {
  const words = n => Array.from({ length: n }, (_, k) => "słowo" + "abcdefghijklmnopqrstuvwxyz"[k]).join(" ");
  assert.deepEqual(insertions("Zespół (" + words(MIN_WORDS - 1) + ") wybrał system."), []);
  assert.equal(insertions("Zespół (" + words(MIN_WORDS) + ") wybrał system.")[0].words, MIN_WORDS);
});
