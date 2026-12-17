import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { audit, reportAudit } from "./audit-pl.mjs";
import { sameSections } from "./sections.mjs";

const script = new URL("./audit-pl.mjs", import.meta.url).pathname;
const compare = (a, b, options = {}) => audit(a, b, { markdown: [true, true], ...options });
const moves = (result) => (result.sections ?? []).map((x) => [x.before, x.after]);
const signals = (result) => result.changes.map((x) => [x.id, x.before?.line, x.after?.line]);

// Wskazany fragment ma stać dokładnie tam, gdzie mówi raport.
function placed(result, ...texts) {
  for (const change of result.changes) for (const [n, value] of [change.before, change.after].entries()) {
    if (!value) continue;
    const rows = texts[n].split("\n").slice(value.line - 1, value.endLine ?? value.line).join("\n");
    assert.ok([...rows].slice(value.column - 1).join("").startsWith(value.frag), JSON.stringify(value));
  }
}

for (const [label, a, b, expected] of [
  ["dwie sekcje", "## Ceny\nCena wynosi 10 zł.\n\n## Zwrot\nKlient musi wysłać towar w ciągu 14 dni.",
    "## Zwrot\nKlient musi wysłać towar w ciągu 14 dni.\n\n## Ceny\nCena wynosi 10 zł.", [[4, 1]]],
  ["podsekcje", "# A\n## X\n### P\n5 kg\n### Q\n7 kg\n## Y\n9 kg\n", "# A\n## Y\n9 kg\n## X\n### Q\n7 kg\n### P\n5 kg\n", [[5, 5], [7, 2]]],
  ["tytuł podkreślony", "Ceny\n---\n5 kg\n\nZwrot\n---\n7 kg", "Zwrot\n---\n7 kg\n\nCeny\n---\n5 kg", [[5, 1]]],
  ["metadane na początku", "---\ntitle: X\n---\n## A\n5 kg\n\n## B\n7 kg", "---\ntitle: X\n---\n## B\n7 kg\n\n## A\n5 kg", [[7, 4]]],
  ["linia między sekcjami", "## A\n- 5 kg\n---\n## B\n7 kg", "## B\n7 kg\n\n## A\n- 5 kg\n---", [[4, 1]]],
  ["znak # w kodzie", "## A\n```\n# x\n5 kg\n```\n5 kg\n\n## B\n7 kg", "## B\n7 kg\n\n## A\n```\n# x\n5 kg\n```\n5 kg", [[8, 1]]],
  ["końce wierszy Windows", "## A\r\n5 kg\r\n\r\n## B\r\n7 kg", "## B\r\n7 kg\r\n\r\n## A\r\n5 kg", [[4, 1]]],
]) test("przestawione sekcje, " + label, () => {
  const r = compare(a, b);
  assert.deepEqual(r.changes, []);
  assert.deepEqual(moves(r), expected);
  assert.deepEqual(compare(b, a).changes, []);
});

test("zmiana w przestawionej sekcji ma numery wierszy obu dokumentów", () => {
  const a = "# Regulamin\nWstęp.\n\n## Ceny\nCena wynosi **10 zł**.\n\n## Zwrot\nMasz 14 dni.\n\n## Kontakt\nZadzwoń po 12:00.";
  const b = "# Regulamin\nWstęp.\n\n## Kontakt\nZadzwoń do 12:00.\n\n## Ceny\nCena wynosi **12 zł**.\n\n## Zwrot\nMasz 7 dni.";
  const r = compare(a, b);
  assert.deepEqual(signals(r), [["KWOTA", 5, 8], ["MIARA", 8, 11], ["GRANICA", undefined, 5]]);
  assert.deepEqual(moves(r), [[10, 4]]);
  placed(r, a, b);
});

test("zamienione same nagłówki to zmiana treści", () => {
  const a = "## Pro\n10 zł\n\n## Basic\n20 zł", b = "## Basic\n10 zł\n\n## Pro\n20 zł", r = compare(a, b);
  assert.deepEqual(signals(r), [["KWOTA", 2, undefined], ["KWOTA", undefined, 2]]);
  placed(r, a, b);
});

test("sekcja dodana, usunięta lub z nową nazwą nie psuje porównania", () => {
  const a = "## A\n5 kg\n\n## B\n7 kg\n\n## C\n9 kg";
  assert.deepEqual(compare(a, "## C\n9 kg\n\n## B nowe\n7 kg\n\n## A\n5 kg").changes, []);
  assert.deepEqual(signals(compare(a, "## C\n9 kg\n\n## A\n5 kg")), [["MIARA", 5, undefined]]);
  assert.deepEqual(signals(compare("## A\n5 kg\n\n## B\n7 kg", "## B\n7 kg\n\n## N\n3 kg\n\n## A\n5 kg")), [["MIARA", undefined, 5]]);
});

test("podsekcja przeniesiona do innego rozdziału daje sygnały", () => {
  const r = compare("## X\n### Cena\n5 zł\n### Inne\n1 kg\n## Y\n### Cena\n7 zł", "## X\n### Cena\n7 zł\n### Inne\n1 kg\n## Y\n### Cena\n5 zł");
  assert.equal(r.sections, undefined);
  assert.ok(r.changes.length);
});

test("podtytuł podniesiony do poziomu rozdziału nie łączy się z poprzednim rozdziałem", () => {
  const part = (city, days, marks = "##") => "# Filia w " + city + "\n\n" + marks + " Dla czytelników\n\nZwróć książkę w ciągu " + days + " dni od otrzymania wezwania.\n\n";
  const a = part("Toruniu", 3) + part("Gdyni", 8);
  assert.ok(compare(a, part("Gdyni", 8, "#") + part("Toruniu", 3)).changes.some((x) => x.id === "MIARA"));
  assert.deepEqual(compare(a, part("Gdyni", 8, "###") + part("Toruniu", 3)).changes, []);
});

test("powtórzone podtytuły nie przeszkadzają w przestawieniu rozdziałów", () => {
  const part = (name, n) => "# " + name + "\n## Uwaga\n" + n + " kg\n## Uwaga\n" + (n + 1) + " kg\n";
  const r = compare(part("A", 5) + part("B", 8), part("B", 8) + part("A", 5));
  assert.deepEqual(r.changes, []);
  assert.deepEqual(moves(r), [[6, 1]]);
});

test("bez pewnego podziału tekst porównujemy w kolejności autora", () => {
  for (const [a, b] of [
    ["## A\n5 kg\n\n## B\n7 kg", "## A\n5 kg\n\n## B\n7 kg"],
    ["## A\n5 kg\n\n## A\n7 kg", "## A\n7 kg\n\n## A\n5 kg"],
    ["Wstęp.\n\n5 kg", "5 kg\n\nWstęp."],
    ["Dwa wiersze\ntytułu\n---\n5 kg\n\n## B\n7 kg", "## B\n7 kg\n\nDwa wiersze\ntytułu\n---\n5 kg"],
  ]) assert.equal(sameSections(a, b), undefined, a);
  const plain = audit("## A\n5 kg\n\n## B\n7 kg", "## B\n7 kg\n\n## A\n5 kg");
  assert.equal(plain.sections, undefined);
});

test("numer sekcji nie jest częścią nazwy", () => {
  const { moved } = sameSections("## 1. Ceny\n5 kg\n\n## Krok 2: Zwrot\n7 kg\n\n## III. Opłaty\n9 kg", "## I. Opłaty\n9 kg\n\n## 2. Ceny\n5 kg\n\n## 3. Zwrot\n7 kg");
  assert.deepEqual(moved, [{ before: 7, after: 1 }]);
});

test("nagłówek nie skleja się z akapitem bez pustego wiersza na końcu pliku", () => {
  const { text, lines } = sameSections("## A\na\n\n## B\nb\n", "## B\nb\n## A\na");
  assert.equal(text, "## A\na\n\n## B\nb");
  assert.deepEqual(lines, [2, 3, 3, 0, 1]);
});

test("style nagłówków DOCX wyznaczają sekcje", () => {
  const places = (...levels) => levels.map((headingLevel, i) => (headingLevel === null ? {} : headingLevel ? { paragraph: i, headingLevel } : { paragraph: i }));
  const a = "Ceny\n\nCena wynosi 10 zł.\n\nZwrot\n\nMasz 14 dni.", b = "Zwrot\n\nMasz 14 dni.\n\nCeny\n\nCena wynosi 12 zł.";
  const rows = places(1, null, 0, null, 1, null, 0);
  const r = audit(a, b, { sources: [{ lines: rows }, { lines: rows }] });
  assert.deepEqual(signals(r), [["KWOTA", 3, 7]]);
  assert.deepEqual(moves(r), [[5, 1]]);
});

test("raport i polecenie opisują przestawione sekcje", (ctx) => {
  const folder = mkdtempSync(join(tmpdir(), "sekcje-"));
  ctx.after(() => rmSync(folder, { recursive: true, force: true }));
  const [a, b] = ["a.md", "b.md"].map((name) => join(folder, name));
  writeFileSync(a, "## Ceny\nCena wynosi 10 zł.\n\n## Zwrot\nMasz 14 dni.\n");
  writeFileSync(b, "## Zwrot\nMasz 14 dni.\n\n## Ceny\nCena wynosi 10 zł.\n");
  const run = (...args) => spawnSync(process.execPath, [script, a, b, ...args], { encoding: "utf8" });
  const plain = run("--strict");
  assert.equal(plain.status, 0, plain.stdout + plain.stderr);
  assert.match(plain.stdout, /Przestawione sekcje porównano według nagłówków\. Wiersze nagłówków przed → po: 4 → 1\./u);
  assert.deepEqual(JSON.parse(run("--json").stdout).sections, [{ before: 4, after: 1 }]);
  assert.doesNotMatch(reportAudit(compare("## A\n5 kg", "## A\n5 kg")), /Przestawione/u);
});

test("wiele sekcji w odwrotnej kolejności nie daje sygnałów", () => {
  const parts = Array.from({ length: 400 }, (_, i) => "## Sekcja " + String.fromCodePoint(97 + i % 26) + "x".repeat(Math.floor(i / 26)) + "\nTowar waży " + (i + 2) + " kg.\n");
  const r = compare(parts.join("\n"), [...parts].reverse().join("\n"));
  assert.deepEqual(r.changes, []);
  assert.equal(r.sections.length, 399);
});
