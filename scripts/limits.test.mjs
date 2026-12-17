import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { limits } from "./limits.mjs";
import { clock } from "./cpu-clock.mjs";

const ids = (a, b) => audit(a, b).changes.map(c => c.id);
const both = (a, b, check) => { check(ids(a, b)); check(ids(b, a)); };

const changed = [
  ["Koszt to 500 zł lub więcej.", "Koszt to 500 zł."],
  ["Koszt to 500 zł lub mniej.", "Koszt to 500 zł lub więcej."],
  ["Koszt to 500 zł z okładem.", "Koszt to 500 zł."],
  ["Zwrot trwa 14 dni i dłużej.", "Zwrot trwa 14 dni."],
  ["Osoby w wieku 65 lat i starsze płacą mniej.", "Osoby w wieku 65 lat płacą mniej."],
  ["Pomoc dostało 500+ rodzin.", "Pomoc dostało 500 rodzin."],
  ["Opóźnienie przekracza 14 dni.", "Opóźnienie wynosi 14 dni."],
  ["Waga nie przekracza 5 kg.", "Waga przekracza 5 kg."],
  ["Termin nie przekroczy 30 dni.", "Termin przekroczy 30 dni."],
  ["Koszt sięga 500 zł.", "Koszt wynosi 500 zł."],
  ["Osoby, które ukończyły 18 lat, mogą głosować.", "Osoby, które nie ukończyły 18 lat, mogą głosować."],
  ["Opłata nie wyższa niż 50 zł.", "Opłata wyższa niż 50 zł."],
  ["Temperatura nie może być niższa niż 5°C.", "Temperatura nie może być wyższa niż 5°C."],
  ["Masa jest większa lub równa 5 kg.", "Masa jest większa niż 5 kg."],
  ["Stężenie < 0,5%.", "Stężenie > 0,5%."],
  ["Dawka ≤ 5 mg.", "Dawka < 5 mg."],
  ["Dawka ≥ 5 mg.", "Dawka 5 mg."],
  ["Grupy liczące 10 lub więcej osób płacą mniej.", "Grupy liczące 10 osób płacą mniej."],
];
for (const [a, b] of changed)
  test(`zmiana granicy: ${a} → ${b}`, () => both(a, b, found => assert.ok(found.includes("GRANICA"), found.join())));

const same = [
  ["Koszt nie przekracza 500 zł.", "Koszt to najwyżej 500 zł."],
  ["Koszt przekracza 500 zł.", "Koszt to ponad 500 zł."],
  ["Koszt przekracza kwotę 500 zł.", "Koszt przewyższa 500 zł."],
  ["Koszt to 500 zł lub więcej.", "Koszt to co najmniej 500 zł."],
  ["Koszt to 500 zł i więcej.", "Koszt to 500 zł lub więcej."],
  ["Grupy liczące 10 i więcej osób płacą mniej.", "Grupy liczące 10 lub więcej osób płacą mniej."],
  ["Rabat dostają klienci, którzy kupili 10 lub więcej sztuk.", "Rabat dostają klienci, którzy kupili co najmniej 10 sztuk."],
  ["Osoby w wieku 65 lat i starsze płacą mniej.", "Osoby w wieku co najmniej 65 lat płacą mniej."],
  ["Długość nie może przekraczać 20 m.", "Długość może wynosić maksymalnie 20 m."],
  ["Osoby, które nie ukończyły 18 lat, nie mogą głosować.", "Osoby poniżej 18 lat nie mogą głosować."],
  ["Cena jest wyższa niż 500 zł.", "Cena przekracza 500 zł."],
  ["Opłata nie wyższa niż 50 zł.", "Opłata najwyżej 50 zł."],
  ["Zużycie sięga 8 litrów.", "Zużycie sięga do 8 litrów."],
  ["Dawka <= 5 mg.", "Dawka najwyżej 5 mg."],
];
for (const [a, b] of same)
  test(`ta sama granica: ${a} → ${b}`, () => both(a, b, found => assert.deepEqual(found, [])));

const plain = [
  "Zamów 5 sztuk i więcej nie dzwoń.",
  "Wypij 2 kawy i więcej czytaj.",
  "W 5 lub więcej szczegółowym opisie.",
  "Przekroczył prędkość o 20 km/h.",
  "Przekroczyli granicę 5 maja.",
  "Przekroczyli 2 granice.",
  "Sięgnął po 3 książki.",
  "Program Rodzina 500+ trwa.",
  "a -> 5 i b => 6",
  "Ukończył 3 kursy.",
];
for (const text of plain)
  test(`to nie jest granica: ${text}`, () => assert.deepEqual(limits(text), []));

test("nie musi przekraczać nie staje się granicą górną", () => {
  assert.equal(limits("Kwota nie musi przekraczać 500 zł.")[0].key, "ponad");
  assert.equal(limits("Kwota nie może przekraczać 500 zł.")[0].key, "co najwyżej");
});

test("długi tekst bez granic nie spowalnia odczytu", () => {
  const text = "Koszt to 500 zł, a termin to 14 dni. ".repeat(4000);
  const before = clock();
  limits(text + "Koszt przekracza 500 zł.");
  assert.ok(clock() - before < 3000);
});
