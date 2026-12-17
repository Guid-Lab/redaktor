import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { clock } from "./cpu-clock.mjs";

const run = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] });
const pairs = (x, y, markdown) => (run(x, y, markdown).words ?? []).map((w) => [w.before.frag, w.after.frag]);

// Nowe słowo nie jest przeciwieństwem starego, więc skrypt tylko wskazuje miejsce.
for (const [a, b, one, two] of [
  ["Plik usuwamy po 30 dniach.", "Plik archiwizujemy po 30 dniach.", "usuwamy", "archiwizujemy"],
  ["Złóż wniosek w urzędzie.", "Złóż skargę w urzędzie.", "wniosek", "skargę"],
  ["Klient płaci karę.", "Klient płaci odsetki.", "karę", "odsetki"],
  ["Przechowuj lek w lodówce.", "Przechowuj lek w szafce.", "lodówce", "szafce"],
  ["Pokaż paszport przy wejściu.", "Pokaż dowód osobisty przy wejściu.", "paszport", "dowód osobisty"],
  ["Przynieś prawo jazdy.", "Przynieś paszport.", "prawo jazdy", "paszport"],
  ["Wynajmij mieszkanie w centrum.", "Wynajmij magazyn w centrum.", "mieszkanie", "magazyn"],
  ["Czynsz opłaca najemca.", "Czynsz ustala najemca.", "opłaca", "ustala"],
  ["Podpisz protokół.", "Podpisz umowę.", "protokół", "umowę"],
  ["Do wniosku dołącz zdjęcie.", "Zaświadczenie dołącz do wniosku.", "zdjęcie", "Zaświadczenie"],
  ["Auto stoi przed domem.", "Samochód stoi przed domem.", "Auto", "Samochód"],
]) test(`Wskazujemy zmienione słowo: ${a} → ${b}`, () => {
  for (const markdown of [true, false]) {
    assert.deepEqual(pairs(a, b, markdown), [[one, two]]);
    assert.deepEqual(pairs(b, a, markdown), [[two, one]]);
    assert.deepEqual(run(a, b, markdown).changes, []);
  }
});

// Odmiana, szyk, spójnik i przeredagowane zdanie nie trafiają na listę.
for (const [a, b] of [
  ["Sąd oddalił skargę.", "Skargę sąd oddalił."],
  ["Zgłoszenie wysyła pracownik.", "Zgłoszenia wysyłają pracownicy."],
  ["Gdy pada, zamknij okno.", "Kiedy pada, zamknij okno."],
  ["Opłata jest pobierana z góry.", "Opłatę pobieramy z góry."],
  ["Wniosek podpisuje kierownik.", "Wniosek podpisał kierownik."],
  ["Firma sprzedaje towar hurtowniom.", "Firma sprzedała towar hurtowniom."],
  ["Wydział rozpatruje skargę mieszkańca.", "Skargą mieszkańca zajmuje się urzędnik."],
  ["Złóż wniosek.", "Skieruj pytanie do biura."],
]) test(`Nie wskazujemy słów: ${a} → ${b}`, () => {
  for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(pairs(x, y), []);
});

test("Miejsce z dokładniejszym sygnałem nie trafia na listę drugi raz", () => {
  for (const [a, b, id] of [
    ["Drzwi są czerwone.", "Drzwi są zielone.", "PRZECIWIENSTWO"],
    ["Plik został zapisany.", "Plik został usunięty.", "PRZECIWIENSTWO"],
    ["Czerwony przewód podłącz do zacisku A, a niebieski do zacisku B.", "Niebieski przewód podłącz do zacisku A, a czerwony do zacisku B.", "ZAMIANA"],
    ["Najemca płaci czynsz, a właściciel odprowadza podatek.", "Właściciel płaci czynsz, a najemca odprowadza podatek.", "STRONA"],
    ["Kurs kosztuje 100 zł netto.", "Kurs kosztuje 200 zł netto.", "KWOTA"],
  ]) {
    const result = run(a, b);
    assert.deepEqual(result.changes.map((c) => c.id), [id]);
    assert.equal(result.words, undefined);
  }
});

test("Położenie słowa podajemy według oryginalnego zapisu", () => {
  const result = run("# Zasady\n\nPlik **usuwamy** po 30 dniach.", "# Zasady\n\nPlik *archiwizujemy* po 30 dniach.");
  assert.deepEqual(result.words, [{
    before: { line: 3, column: 8, frag: "usuwamy" }, after: { line: 3, column: 7, frag: "archiwizujemy" },
  }]);
  const report = reportAudit(result);
  assert.match(report, /^Sygnały ryzyka: 0\./u);
  assert.match(report, /zmieniło się głównie jedno słowo[^\n]+\n3:8 „usuwamy” → 3:7 „archiwizujemy”\n/u);
  assert.doesNotMatch(reportAudit(run("Plik usuwamy.", "Plik usuwamy.")), /głównie jedno słowo/u);
});

test("Dwa zmienione człony zdania to dwa wpisy", () => {
  assert.deepEqual(pairs("Umowę podpisuje prezes, a fakturę opłaca księgowość.", "Umowę zatwierdza prezes, a fakturę opisuje księgowość."),
    [["podpisuje", "zatwierdza"], ["opłaca", "opisuje"]]);
});

test("Lista słów w długim dokumencie powstaje szybko", () => {
  const rows = Array.from({ length: 1500 }, (_, i) => `Pracownik numer ${i} składa wniosek o urlop w biurze kadr przed planowanym wyjazdem.`);
  const after = rows.map((x, i) => i % 2 ? x.replace("urlop", "zasiłek") : x.replace("biurze", "dziale"));
  const start = clock();
  assert.equal(pairs(rows.join("\n\n"), after.join("\n\n")).length, 1500);
  assert.ok(clock() - start < 9000);
});
