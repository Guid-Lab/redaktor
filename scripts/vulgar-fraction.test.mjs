import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, patternSize } from "./audit-pl.mjs";
import { durationPattern, adjectiveKey } from "./duration.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const both = (a, b) => [[a, b], [b, a]];
const modes = [true, false];

// Ułamek zwykły ze znaku Unicode to ta sama liczba co ułamek dziesiętny: „2½ roku” to „2,5 roku” i „30 miesięcy”.
for (const [a, b] of [
  ["Pracował 2½ roku.", "Pracował 2,5 roku."],
  ["Pracował 2½ roku.", "Pracował dwa i pół roku."],
  ["Pracował 2½ roku.", "Pracował 30 miesięcy."],
  ["Czekał 3½ godziny.", "Czekał 3,5 godziny."],
  ["Czekał 3½ godziny.", "Czekał 210 minut."],
  ["Zajmie to 1½ godziny.", "Zajmie to półtorej godziny."],
  ["Zajmie to 1½ godziny.", "Zajmie to 90 minut."],
  ["Trwało 1½ tygodnia.", "Trwało 10,5 dnia."],
  ["Trwało 2½ doby.", "Trwało 60 godzin."],
  ["Minęło ½ roku.", "Minęło pół roku."],
  ["Przez ostatnie 2½ roku pracował.", "Przez ostatnie 30 miesięcy pracował."],
  ["W ciągu ostatnich 2½ roku wzrosło.", "W ciągu ostatnich 30 miesięcy wzrosło."],
  ["Po 2½ latach wrócił.", "Po 2,5 latach wrócił."],
  ["Trwało ok. 2½ roku.", "Trwało około 2,5 roku."],
  ["Kara do 2½ roku.", "Kara do 2,5 roku."],
  ["Trwa 1½–2 godziny.", "Trwa 1,5–2 godziny."],
  ["Dodaj ½ szklanki mleka.", "Dodaj pół szklanki mleka."],
  ["Dodaj ½ szklanki mleka.", "Dodaj 0,5 szklanki mleka."],
  ["Kup 1½ kg mąki.", "Kup 1,5 kg mąki."],
  ["Kup ¼ kg masła.", "Kup 0,25 kg masła."],
  ["Kup 1¾ kg masła.", "Kup 1,75 kg masła."],
  ["Kup ¾ litra.", "Kup 0,75 litra."],
  ["Rura ma ½ cala.", "Rura ma pół cala."],
  ["Wzrost o 2½%.", "Wzrost o 2,5%."],
  ["Kosztuje 2½ zł.", "Kosztuje 2,50 zł."],
  ["Ocena 4½.", "Ocena 4,5."],
  ["Mamy 1½-pokojowe mieszkanie.", "Mamy 1,5-pokojowe mieszkanie."],
].flatMap(([a, b]) => both(a, b))) {
  for (const markdown of modes)
    test(`ułamek zwykły bez zmiany (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.deepEqual(ids(a, b, markdown), []));
}

// Inny ułamek, inna liczba albo inna jednostka zmienia treść. Wcześniej „2½” nie było czytane wcale.
for (const [a, b, id] of [
  ["Pracował 2½ roku.", "Pracował 3½ roku.", "MIARA"],
  ["Pracował 2½ roku.", "Pracował 2 lata.", "MIARA"],
  ["Pracował 2⅓ roku.", "Pracował 2½ roku.", "MIARA"],
  ["Przez ostatnie 2½ roku pracował.", "Przez kolejne 2,5 roku pracował.", "MIARA"],
  ["Po 2½ latach wrócił.", "Po 3 latach wrócił.", "MIARA"],
  ["Minęło ½ roku.", "Minął rok.", "MIARA"],
  ["Dodaj ½ szklanki mleka.", "Dodaj ¼ szklanki mleka.", "MIARA"],
  ["Dodaj ⅓ szklanki mleka.", "Dodaj ½ szklanki mleka.", "MIARA"],
  ["Kup 1½ kg mąki.", "Kup 2,5 kg mąki.", "MIARA"],
  ["Kup 1½ kg mąki.", "Kup 1½ g mąki.", "MIARA"],
  ["Trwa 1½–2 godziny.", "Trwa 1,5–3 godziny.", "MIARA"],
  ["Wzrost o 2½%.", "Wzrost o 3,5%.", "PROCENT"],
  ["Kosztuje 2½ zł.", "Kosztuje 3½ zł.", "KWOTA"],
  ["Wynik to 2½.", "Wynik to 3,5.", "LICZBA"],
  ["Wynik ½.", "Wynik ¼.", "LICZBA"],
].flatMap(([a, b, id]) => [[a, b, id], [b, a, id]])) {
  for (const markdown of modes)
    test(`ułamek zwykły zmieniony (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => assert.ok(ids(a, b, markdown).includes(id)));
}

// Ułamek bez dokładnego zapisu dziesiętnego zostaje znakiem: „⅓ szklanki” to nie „0,33 szklanki”.
test("trzecia część nie jest ułamkiem dziesiętnym", () => assert.ok(ids("Dodaj ⅓ szklanki.", "Dodaj 0,33 szklanki.").includes("MIARA")));
test("ten sam ułamek bez dokładnego zapisu nie alarmuje", () => assert.deepEqual(ids("Dodaj ⅔ szklanki.", "Dodaj ⅔ szklanki mleka."), []));

// Złożenia dziesiątek z jednościami w przymiotniku czasu trwania nadal mają wartość liczby.
for (const [word, key] of [
  ["dwudziestojednodniowy", "adj:21dni"], ["trzydziestodwuletni", "adj:32lat"], ["dziewięćdziesięciodziewięciominutowy", "adj:99min"],
  ["dwudziestoletni", "adj:20lat"], ["dwunastomiesięczny", "adj:12miesięcy"], ["półtoragodzinny", "adj:1.5h"], ["30-dniowy", "adj:30dni"],
]) test(`przymiotnik czasu trwania: ${word}`, () => {
  assert.equal(adjectiveKey(word), key);
  assert.ok(new RegExp("^(?:" + durationPattern + ")$", "u").test(word));
});

test("wzorzec audytu z ułamkami mieści się w granicy optymalizacji V8", () => assert.ok(patternSize <= 20480, String(patternSize)));
