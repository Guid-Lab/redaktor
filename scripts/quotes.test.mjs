import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { lint } from "./lint-pl.mjs";
import { protectQuotes } from "./prose.mjs";
import { quoteKey } from "./literals.mjs";

const signs = (text, mode = "redakcja", options) => lint(text, "doc", mode, options).hits
  .filter(h => h.id.includes("CUDZYSLOW")).map(h => [h.id, h.line, h.column, h.frag]);
const mixed = (line, column, frag) => ["CUDZYSLOW-MIESZANY", line, column, frag];
const quoteChange = (before, after) => audit(before, after).changes.some(c => c.id === "CYTAT");

for (const [text, ...hits] of [
  ['Kliknij „Zapisz" i wyjdź.', mixed(1, 9, '„Zapisz"')],
  ['Kliknij "Zapisz” i wyjdź.', mixed(1, 9, '"Zapisz”')],
  ['Kliknij ”Zapisz” i wyjdź.', mixed(1, 9, '”Zapisz”')],
  ['Kliknij ”Zapisz" i wyjdź.', mixed(1, 9, '”Zapisz"')],
  ["Kliknij ,,Zapisz'' i wyjdź.", mixed(1, 9, ",,Zapisz''")],
  ["Kliknij ,,Zapisz” i wyjdź.", mixed(1, 9, ",,Zapisz”")],
  ['Kliknij ,,Zapisz" i wyjdź.', mixed(1, 9, ',,Zapisz"')],
  ["Kliknij ,,Zapisz,, i wyjdź.", mixed(1, 9, ",,Zapisz,,")],
  ['Wybierz „Anuluj", a potem „Dalej".', mixed(1, 9, '„Anuluj"'), mixed(1, 27, '„Dalej"')],
  ['Wybierz („Anuluj").', mixed(1, 10, '„Anuluj"')],
  ['Napisał: „Zgoda." Potem wyszedł.', mixed(1, 10, '„Zgoda."')],
  ['Wstęp.\n\nWybierz „Anuluj" i „Dalej”.', mixed(3, 9, '„Anuluj"')],
  ['Pisze „a "b" c" w liście.', mixed(1, 7, '„a "b" c"')],
  ['- „jeden"\n- „dwa"', mixed(1, 3, '„jeden"'), mixed(2, 3, '„dwa"')],
]) for (const mode of ["redakcja", "korekta", "audyt"]) test(`para z różnych znaków, ${mode}: ${text}`, () => {
  assert.deepEqual(signs(text, mode), hits);
});

test("cytat w kilku wierszach akapitu wskazuje początek", () => {
  const hits = signs('Wstęp.\nNapisał „zgadzam się\nna udział" w piśmie.');
  assert.equal(hits.length, 1);
  assert.deepEqual(hits[0].slice(0, 3), ["CUDZYSLOW-MIESZANY", 2, 9]);
});

for (const text of [
  "Kliknij „Zapisz” i wyjdź.",
  'Kup „Monitor 27" z matową matrycą” dziś.',
  'Kup „Monitor 27" i 32" z matrycą” dziś.',
  'Pisze „a "b" c” w liście.',
  "Lista a,,b,,c i d.",
  "Cytat »pierwszy« i «drugi».",
  'Kod `„x"` zostaje.',
  '```\n„x"\n```',
]) test("bez sygnału o cudzysłowie: " + text, () => {
  assert.deepEqual(signs(text), []);
});

test("cudzysłów bez pary nadal ma swój sygnał", () => {
  for (const text of ["Oznaczono „zachowaj jako dobre.", 'Napisał „tak dalej\n\nKoniec" akapitu.', '- „jeden\n- dwa" dalej'])
    assert.equal(signs(text)[0]?.[0], "NIEDOMKNIETY-CUDZYSLOW", text);
});

test("prosta para zostaje preferencją trybu redakcja", () => {
  assert.deepEqual(signs('Kliknij "Zapisz" i wyjdź.'), [["CUDZYSLOW-ang", 1, 9, '"'], ["CUDZYSLOW-ang", 1, 16, '"']]);
  assert.deepEqual(signs('Kliknij "Zapisz" i wyjdź.', "korekta"), []);
});

test("treść pary z różnych znaków jest cytatem, a tekst obok nie", () => {
  const ids = text => lint(text, "doc", "korekta").hits.map(h => h.id).filter(id => !id.includes("CUDZYSLOW"));
  const word = "wziąść";
  assert.notDeepEqual(ids(`Chcę ${word} urlop.`), []);
  assert.deepEqual(ids(`Napisał „${word}" w liście.`), []);
  assert.deepEqual(ids(`Napisał „tak" i chce ${word} urlop.`), ids(`Chcę ${word} urlop.`));
});

test("maskowanie zachowuje długość wierszy", () => {
  const rows = ['Raz „dwa', 'trzy" cztery', "", "Pięć ,,sześć'' i ”siedem”."];
  assert.deepEqual(protectQuotes(rows).map(row => row.length), rows.map(row => row.length));
});

const forms = ['„Zapisz zmiany”', '„Zapisz zmiany"', '"Zapisz zmiany”', '”Zapisz zmiany”', ',,Zapisz zmiany”', ",,Zapisz zmiany''", ",,Zapisz zmiany,,", '"Zapisz zmiany"'];
for (const before of forms) for (const after of forms) if (before !== after)
  test(`zmiana samych znaków: ${before} → ${after}`, () => {
    assert.equal(quoteKey(before), quoteKey(after));
    assert.equal(quoteChange(`Kliknij ${before} i zamknij okno.`, `Kliknij ${after} i zamknij okno.`), false);
  });
for (const form of forms) test("zmiana treści cytatu: " + form, () => {
  const next = form.replace("zmiany", "zmianę");
  assert.equal(quoteChange(`Kliknij ${form} i zamknij okno.`, `Kliknij ${next} i zamknij okno.`), true);
  assert.equal(quoteChange(`Kliknij ${form} i zamknij okno.`, "Kliknij „Zapisz zmianę” i zamknij okno."), true);
});

test("złamanie wiersza w cytacie nie zmienia treści", () => {
  assert.equal(quoteChange('Napisał „zgadzam się\nna udział" w formularzu.', "Napisał „zgadzam się na udział” w formularzu."), false);
  assert.equal(quoteChange('Napisał „zgadzam się\nna udział" w formularzu.', "Napisał „zgadzam się na wyjazd” w formularzu."), true);
});

test("długi tekst z wieloma parami nie spowalnia lintera", () => {
  const time = text => {
    const start = performance.now();
    protectQuotes([text]);
    return performance.now() - start;
  };
  for (const part of ['„a" ', "„a ", ',,a ', '„a "b ', '”a '])
    assert.ok(time(part.repeat(40000)) < 3000, part);
});
