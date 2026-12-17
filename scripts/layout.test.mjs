import { test } from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";
import { clock } from "./cpu-clock.mjs";

const typo = (text, opts = { markdown: true }) =>
  lint(text, "doc", "redakcja", opts).hits.filter(h => h.cls === "TYPO").map(h => [h.line, h.column, h.id]);

for (const [name, text] of [
  ["dalszy wiersz punktu listy", "- Punkt listy jest długi i\n  trwa w drugim wierszu."],
  ["punkt numerowany", "1. Punkt jest długi i\n   trwa dalej."],
  ["podpunkt i jego dalszy wiersz", "- Punkt\n  - Podpunkt jest długi i\n    trwa dalej."],
  ["wcięty akapit", "Tekst.\n\n  Wcięty akapit."],
  ["wcięcie twardą spacją", "Tekst.\n\n\u00A0\u00A0Wcięty akapit."],
  ["odstęp po znaku listy", "-   Punkt\n*  Punkt\n10.  Punkt\na)  litera"],
  ["przypis", "Tekst[^1].\n\n[^1]:  Przypis."],
  ["wiersz z samych spacji", "Tekst.\n   \nDalej."],
  ["wyrównane kolumny", "| Nazwa  | Cena |\n|--------|------|\n| a      |  5 zł |"],
  ["pusta komórka z kreską", "| Nazwa | Cena |\n|---|---|\n| a | – |\n| — | b |"],
  ["twardy koniec wiersza", "Pierwszy wiersz  \ndrugi wiersz."],
  ["nagłówek YAML", '---\ntitle: "Jak złożyć wniosek"\ntagi: ["wniosek", "urząd"]\nlista:\n  - "pierwszy"\n  - nazwa: "drugi" # uwaga\n---\n\nTekst.'],
  ["znacznik HTML", 'Zobacz <a href="https://example.org/x" title="Opis">cennik</a> i <img src="a.png" alt="Biuro">.'],
  ["komentarz HTML", 'Tekst. <!-- uwaga "x" — do poprawy -->'],
  ["tytuł łącza", '[cennik]: https://example.org "Cennik na rok"'],
  ["blok uwagi", '!!! note "Ważne"\n\n:::tip "Rada"'],
]) test("układ bez sygnału TYPO: " + name, () => assert.deepEqual(typo(text), []));

for (const [name, text, expected] of [
  ["spacje między słowami", "Umowa  najmu trwa rok.", [[1, 6, "PODWOJNA-SPACJA"]]],
  ["spacje w punkcie listy", "- Punkt i\n  dwie  spacje.", [[2, 7, "PODWOJNA-SPACJA"]]],
  ["spacje w komórce", "| a  b | c |", [[1, 4, "PODWOJNA-SPACJA"]]],
  ["spacje na końcu akapitu", "Koniec akapitu.  \n\nDalej.", [[1, 16, "PODWOJNA-SPACJA"]]],
  ["spacje po liczbie", "2026  rok.", [[1, 5, "PODWOJNA-SPACJA"]]],
  ["myśl w komórce", "| cena — stała | b |", [[1, 8, "EM-DASH"]]],
  ["cudzysłów w treści", 'To "cytat" z pisma.', [[1, 4, "CUDZYSLOW-ang"], [1, 10, "CUDZYSLOW-ang"]]],
  ["cudzysłów w wartości YAML", '---\nopis: Napisz "wniosek" i złóż go\n---', [[2, 14, "CUDZYSLOW-ang"], [2, 22, "CUDZYSLOW-ang"]]],
  ["kreski bez nagłówka YAML", '---\nTo "cytat" z pisma.\n---', [[2, 4, "CUDZYSLOW-ang"], [2, 10, "CUDZYSLOW-ang"]]],
  ["drugi blok z kreskami", 'Tekst.\n\n---\ntytuł: "x"\n---', [[4, 8, "CUDZYSLOW-ang"], [4, 10, "CUDZYSLOW-ang"]]],
  ["cudzysłów obok znacznika", '<b>Tak</b> "cytat"', [[1, 12, "CUDZYSLOW-ang"], [1, 18, "CUDZYSLOW-ang"]]],
  ["znak mniejszości", 'Gdy a < b, napisz "tak" i c > d.', [[1, 19, "CUDZYSLOW-ang"], [1, 23, "CUDZYSLOW-ang"]]],
]) test("zapis w zdaniu nadal daje sygnał: " + name, () => assert.deepEqual(typo(text), expected));

test("w zwykłym tekście koniec wiersza i cudzysłów YAML nie są składnią", () => {
  assert.deepEqual(typo("Pierwszy wiersz  \ndrugi.", {}), [[1, 16, "PODWOJNA-SPACJA"]]);
  assert.deepEqual(typo('---\ntytuł: "x"\n---', {}).length, 2);
  assert.deepEqual(typo("Tekst.\n\n    Z poważaniem", {}), []);
});

test("w DOCX wcięcie spacjami zostaje zgłoszone", () => {
  const source = { lines: [], warnings: [] };
  assert.deepEqual(typo("  Akapit wcięty spacjami.", { source }), [[1, 1, "PODWOJNA-SPACJA"]]);
});

test("długi wiersz z wieloma znacznikami kończy się szybko", () => {
  const from = clock();
  assert.deepEqual(typo('<a href="x">a</a> '.repeat(20000)), []);
  assert.equal(typo("-  ".repeat(20000)).length > 0, true);
  assert.ok(clock() - from < 5000);
});
