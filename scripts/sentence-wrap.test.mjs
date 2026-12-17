import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (a, b, options) => audit(a, b, options).changes.map(c => c.id).sort();
const place = x => [x.line, x.endLine, x.column, x.frag];
const breaks = s => {
  const words = s.split(" ");
  return words.slice(1).map((_, i) => words.slice(0, i + 1).join(" ") + "\n" + words.slice(i + 1).join(" "));
};

// Złamanie wiersza w akapicie nie zmienia odczytu: wynik ma być taki sam jak dla zdania w jednym wierszu.
for (const [a, b, id] of [
  ["Najemca musi zapłacić czynsz do 10 dnia miesiąca.", "Wynajmujący musi zapłacić czynsz do 10 dnia miesiąca.", "PODMIOT"],
  ["Sklep jest otwarty codziennie z wyjątkiem niedziel.", "Sklep jest otwarty codziennie z wyjątkiem sobót.", "WYJATEK"],
  ["Dokumenty należy złożyć przed podpisaniem umowy.", "Dokumenty należy złożyć po podpisaniu umowy.", "RELACJA-CZASU"],
  ["Zaliczkę wpłać przed rozpoczęciem prac.", "Zaliczkę wpłać po rozpoczęciu prac.", "RELACJA-CZASU"],
  ["Kupujący może odstąpić od umowy w terminie 14 dni.", "Sprzedawca może odstąpić od umowy w terminie 14 dni.", "PODMIOT"],
  ["Inspektor przekazał kierownikowi notatkę.", "Kierownik przekazał inspektorowi notatkę.", "ROLE"],
]) for (const markdown of [false, true]) test("złamanie nie zmienia odczytu " + id + (markdown ? " md " : " txt ") + a, () => {
  const options = { markdown: [markdown, markdown] }, expected = ids(a, b, options);
  assert.ok(expected.includes(id));
  const left = breaks(a), right = breaks(b);
  for (const x of left) {
    assert.deepEqual(ids(x, b, options), expected, JSON.stringify(x));
    assert.deepEqual(ids(x, a, options), [], JSON.stringify(x));
  }
  for (const y of right) assert.deepEqual(ids(a, y, options), expected, JSON.stringify(y));
  for (let i = 0; i < Math.min(left.length, right.length); i++)
    assert.deepEqual(ids(left[i], right[i], options), expected, JSON.stringify(left[i]));
});

for (const [whole, ...broken] of [
  ["Szczegóły opisuje załącznik nr 2 do umowy.", "Szczegóły opisuje załącznik\nnr 2 do umowy.", "Szczegóły opisuje załącznik nr\n2 do umowy."],
  ["Anna przekazała Piotrowi klucze do biura.", "Anna przekazała Piotrowi\nklucze do biura.", "Anna przekazała Piotrowi klucze\ndo biura.", "Anna przekazała Piotrowi klucze do\nbiura."],
]) test("samo złamanie wiersza nie jest zmianą: " + whole, () => {
  for (const x of broken) {
    assert.deepEqual(ids(x, whole), [], JSON.stringify(x));
    assert.deepEqual(ids(whole, x), [], JSON.stringify(x));
  }
});

test("odwołanie złamane po skrócie numeru", () => {
  const r = audit("Szczegóły opisuje załącznik nr\n2 do umowy.", "Szczegóły opisuje załącznik nr 3 do umowy.");
  const c = r.changes.find(x => x.id === "ODWOLANIE");
  assert.deepEqual(place(c.before), [1, 2, 1, "Szczegóły opisuje załącznik nr\n2 do umowy."]);
  assert.deepEqual(place(c.after), [1, undefined, 1, "Szczegóły opisuje załącznik nr 3 do umowy."]);
});

test("zdanie w trzech wierszach ma jedno miejsce", () => {
  const a = "Najemca musi zapłacić\nczynsz do 10 dnia\nkażdego miesiąca.";
  const b = a.replace("Najemca", "Wynajmujący");
  const r = audit(a, b);
  assert.deepEqual(r.changes.map(c => c.id), ["PODMIOT"]);
  assert.deepEqual(place(r.changes[0].before), [1, 3, 1, a]);
  assert.deepEqual(place(r.changes[0].after), [1, 3, 1, b]);
});

test("złamane zdanie w środku akapitu zaczyna się w swojej kolumnie", () => {
  const a = "Pierwsze zdanie. Najemca musi\nzapłacić czynsz. Trzecie zdanie.";
  const r = audit(a, a.replace("Najemca", "Wynajmujący"));
  assert.deepEqual(r.changes.map(c => c.id), ["PODMIOT"]);
  assert.deepEqual(place(r.changes[0].before), [1, 2, 18, "Najemca musi\nzapłacić czynsz."]);
});

test("cytat złamanego zdania zachowuje odstęp i wcięcie z dokumentu", () => {
  const a = "Najemca musi zapłacić \r\n  czynsz do 10 dnia miesiąca.";
  const r = audit(a, "Wynajmujący musi zapłacić czynsz do 10 dnia miesiąca.");
  assert.deepEqual(r.changes.map(c => c.id), ["PODMIOT"]);
  assert.deepEqual(place(r.changes[0].before), [1, 2, 1, "Najemca musi zapłacić \n  czynsz do 10 dnia miesiąca."]);
});

test("dalszy ciąg małą literą po wierszu bez kropki", () => {
  const a = "Organ wydał wnioskodawcy zgodę\nprzed terminem", b = a.replace("zgodę", "odmowę");
  const r = audit(a, b);
  assert.deepEqual(r.changes.map(c => c.id), ["PRZEDMIOT"]);
  assert.deepEqual(place(r.changes[0].before), [1, 2, 1, a]);
});

// Wiersze, które nie są dalszym ciągiem zdania, zostają osobno.
for (const [name, a] of [
  ["tytuł przed zdaniem", "Zakres prac\nWykonawca przekazał urzędowi dokument."],
  ["zdanie zakończone kropką", "Zakres prac.\nwykonawca przekazał urzędowi dokument."],
  ["pusty wiersz", "Zakres prac\n\nwykonawca przekazał urzędowi dokument."],
  ["twarde złamanie", "Zakres prac  \nwykonawca przekazał urzędowi dokument."],
  ["punkt wykazu", "Zakres prac\n- wykonawca przekazał urzędowi dokument."],
]) test("nie łącz wierszy: " + name, () => {
  const r = audit(a, a.replace("dokument", "wniosek"));
  assert.deepEqual(r.changes.map(c => c.id), ["PRZEDMIOT"]);
  const { before } = r.changes[0];
  assert.equal(before.endLine, undefined);
  assert.doesNotMatch(before.frag, /Zakres|\n/u);
  assert.match(before.frag, /ykonawca przekazał urzędowi dokument\.$/u);
});

test("etykieta z wartością nie jest dalszym ciągiem zdania", () => {
  const a = "Organ wydał wnioskodawcy zgodę\nuwagi: brak zastrzeżeń", b = a.replace("zgodę", "odmowę");
  const r = audit(a, b);
  assert.deepEqual(r.changes.map(c => c.id), ["PRZEDMIOT"]);
  assert.deepEqual(place(r.changes[0].before), [1, undefined, 1, "Organ wydał wnioskodawcy zgodę"]);
});

test("wielka litera w drugim wierszu łączy wiersze, gdy pierwszy jest zapełniony", () => {
  const a = "Anna przekazała Piotrowi klucze do biura w budynku przy ulicy\nDługiej. Piotr je odebrał.";
  const b = a.replace("Anna przekazała Piotrowi", "Piotr przekazał Annie");
  const r = audit(a, b);
  assert.deepEqual(r.changes.map(c => c.id), ["ROLE"]);
  assert.deepEqual([r.changes[0].before.line, r.changes[0].before.endLine], [1, 2]);
  const short = a.replace(" w budynku przy ulicy", ""), changed = b.replace(" w budynku przy ulicy", "");
  const [found] = audit(short, changed).changes;
  assert.deepEqual([found.id, found.before.endLine], ["ROLE", undefined]);
});

test("wielka litera po słowie bez dokończenia łączy wiersze", () => {
  const a = "Dokumenty należy złożyć w\nUrzędzie Miasta przed podpisaniem umowy.";
  const b = "Dokumenty należy złożyć w\nUrzędzie Miasta po podpisaniu umowy.";
  const r = audit(a, b);
  assert.deepEqual(r.changes.map(c => c.id), ["RELACJA-CZASU"]);
  assert.deepEqual(place(r.changes[0].before), [1, 2, 1, a]);
  assert.deepEqual(place(r.changes[0].after), [1, 2, 1, b]);
});

test("wiersze wykazu bez znaków pozostają bez fałszywych zmian po zamianie kolejności", () => {
  const a = "Wymagane dokumenty\nwniosek o wydanie zgody\ndowód wpłaty";
  const b = "Wymagane dokumenty\ndowód wpłaty\nwniosek o wydanie zgody";
  assert.deepEqual(ids(a, b), []);
  assert.deepEqual(ids(a, a), []);
});
