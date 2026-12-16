import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const run = (a, b, markdown = false) => audit(a, b, { markdown: [markdown, markdown] });
const ids = (a, b, markdown) => run(a, b, markdown).changes.map(c => c.id).sort();

const CASES = [
  ["Najemca musi zapłacić czynsz do 10 dnia miesiąca.", "Wynajmujący musi zapłacić czynsz do 10 dnia miesiąca.", "PODMIOT"],
  ["Kupujący może odstąpić od umowy w terminie 14 dni.", "Sprzedawca może odstąpić od umowy w terminie 14 dni.", "PODMIOT"],
  ["Zarząd nie może zmienić regulaminu.", "Rada nie może zmienić regulaminu.", "PODMIOT"],
  ["Organ wydał wnioskodawcy zgodę.", "Organ wydał mu zgodę.", "ZAIMEK"],
  ["Anna przekazała Piotrowi klucze do biura.", "Piotr przekazał Annie klucze do biura.", "ROLE"],
];
const MARKERS = ["- ", "* ", "+ ", "• ", "– ", "— ", "· ", "1) ", "12) ", "a) ", "(b) ", "- [ ] ", "- [x] ", "  - ", "Uwaga: ", "UWAGA: ", "Ważne: ", "Wyjątek: ", "- Uwaga: ", "2) Zastrzeżenie: "];

// Znacznik punktu i etykieta uwagi nie należą do zdania. Zmiana sensu za nimi daje ten sam alarm.
for (const [a, b, id] of CASES) for (const markdown of [false, true])
  test("zmiana za znacznikiem " + id + (markdown ? " md " : " txt ") + a, () => {
    const expected = ids(a, b, markdown);
    assert.ok(expected.includes(id));
    for (const m of MARKERS) {
      assert.deepEqual(ids(m + a, m + b, markdown), expected, JSON.stringify(m));
      assert.deepEqual(ids(m + a, m + a, markdown), [], JSON.stringify(m));
      assert.equal(run(m + a, m + a, markdown).unresolved, undefined, JSON.stringify(m));
    }
  });

test("alarm wskazuje zdanie bez znacznika", () => {
  const before = "Strony ustalają:\n- Najemca musi zapłacić czynsz.\n- Wynajmujący musi wydać lokal.";
  const after = "Strony ustalają:\n- Wynajmujący musi zapłacić czynsz.\n- Najemca musi wydać lokal.";
  for (const markdown of [false, true])
    assert.deepEqual(
      run(before, after, markdown).changes.map(c => [c.id, c.before.line, c.before.column, c.before.frag, c.after.frag]),
      [
        ["PODMIOT", 2, 3, "Najemca musi zapłacić czynsz.", "Wynajmujący musi zapłacić czynsz."],
        ["PODMIOT", 3, 3, "Wynajmujący musi wydać lokal.", "Najemca musi wydać lokal."],
      ],
    );
});

test("punkty ze średnikiem", () => {
  const before = "1) Najemca musi zapłacić czynsz;\n2) Wynajmujący musi wydać lokal.";
  const after = "1) Wynajmujący musi zapłacić czynsz;\n2) Najemca musi wydać lokal.";
  assert.deepEqual(run(before, after).changes.map(c => [c.id, c.before.line, c.before.column]), [["PODMIOT", 1, 4], ["PODMIOT", 2, 4]]);
});

test("te same kopie w punktach wykazu", () => {
  const [a, b] = CASES[0];
  for (const m of ["- ", "1) "])
    assert.deepEqual(ids(m + a + "\n" + m + a, m + b + "\n" + m + b), ["PODMIOT", "PODMIOT"], m);
});

// Sama zmiana znacznika ani jego zdjęcie nie zmienia sensu zdania.
test("zmiana znacznika nie jest zmianą sensu", () => {
  for (const [a] of CASES) {
    for (const [m, k] of [["- ", "* "], ["• ", "- "], ["– ", "- "], ["- ", ""], ["Uwaga: ", "Ważne: "], ["- [ ] ", "- [x] "]]) {
      assert.deepEqual(ids(m + a, k + a), [], JSON.stringify([m, k, a]));
      assert.deepEqual(ids(k + a, m + a), [], JSON.stringify([k, m, a]));
    }
  }
});

// Liczba i znak minus przed liczbą zostają przy zdaniu.
test("liczba na początku punktu zostaje wartością", () => {
  assert.deepEqual(run("- 5 osób musi podpisać listę.", "- 6 osób musi podpisać listę.").changes.map(c => [c.id, c.before.frag, c.after.frag]), [["LICZBA", "5", "6"]]);
  assert.deepEqual(ids("Temperatura: - 5 °C w nocy.", "Temperatura: - 5 °C w nocy."), []);
  assert.notDeepEqual(ids("- 5 °C w nocy.", "- 8 °C w nocy."), []);
  assert.notDeepEqual(ids("1) 14 dni na zwrot.", "1) 30 dni na zwrot."), []);
});

test("etykieta poza listą nie jest zdejmowana", () => {
  // Nazwa strony przed dwukropkiem zostaje częścią zdania.
  assert.deepEqual(ids("Zamawiający: Gmina musi zapłacić fakturę.", "Zamawiający: Gmina musi zapłacić fakturę."), []);
  assert.deepEqual(ids("– Anna przekazała Piotrowi klucze – powiedział.", "– Piotr przekazał Annie klucze – powiedział."), ["ROLE"]);
});

// Numer punktu nie jest liczbą ze zdania. Przestawienie punktów nie zmienia liczb w zdaniach.
test("przestawione punkty numerowane", () => {
  const [a, b, c] = ["Organ wydał wnioskodawcy zgodę.", "Anna przekazała Piotrowi klucze do biura.", "Kierownik zatwierdził plan urlopów."];
  assert.deepEqual(ids(`1) ${a}\n2) ${b}`, `1) ${b}\n2) ${a}`), []);
  assert.deepEqual(ids(`1) ${a}\n2) ${b}\n3) ${c}`, `1) ${c}\n2) ${a}\n3) ${b}`), []);
  // Zmiana samego numeru zostaje zgłoszona.
  assert.deepEqual(run(`1) ${a}`, `2) ${a}`).changes.map(x => [x.id, x.before.frag, x.after.frag]), [["LICZBA", "1", "2"]]);
  // Usunięty punkt i ostatni numer, bez fałszywych zmian w pozostałych punktach.
  assert.deepEqual(run(`1) ${a}\n2) ${b}\n3) ${c}`, `1) ${b}\n2) ${c}`).changes.map(x => [x.id, x.before?.frag, x.after?.frag ?? null]),
    [["ZDARZENIE", a, null], ["LICZBA", "3", null]]);
});

// Zaimek za etykietą uwagi wskazuje osobę z poprzedniego zdania. Odwrócenie kolejności zmienia odwołanie.
test("odwołanie za etykietą uwagi", () => {
  const rows = ["– Załącznik nr 2 do umowy opisuje cennik.", "a) Odbiorca odpowiada za szkody powstałe po odbiorze.", "Uwaga: Wysłaliśmy mu fakturę 3 marca.", "* Wynajmujący musi wydać lokal w dniu podpisania umowy."];
  assert.deepEqual(ids(rows.join("\n"), [...rows].reverse().join("\n")), ["KOLEJNOSC", "ODNIESIENIE"]);
  assert.deepEqual(ids(rows.join("\n"), rows.join("\n")), []);
});
