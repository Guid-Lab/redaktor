import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { lint } from "./lint-pl.mjs";
const ids = (a, b) => audit(a, b).changes.map((c) => c.id);
for (const [a, b, c] of [
  ["5 dni", "pięciodniowy", "sześciodniowy"],
  ["pół godziny", "trzydziestominutowa", "czterdziestominutowa"],
  ["dwie godziny", "dwugodzinne", "trzygodzinne"],
  ["dwie godziny", "120-minutowej", "121-minutowej"],
  ["2 tygodnie", "14‑dniową", "14‑tygodniową"],
  ["6 miesięcy", "półletnie", "półtoraroczne"],
  ["12 miesięcy", "jednoletni", "dwuletni"],
  ["60 sekund", "jednominutowy", "30-sekundowy"],
  ["1 dzień", "jednodniowym", "dwudniowym"],
  ["dwie minuty", "120-sekundowy", "2-godzinny"],
]) {
  test("ten sam czas " + a + " " + b, () => {
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      const r = audit(x, y);
      assert.deepEqual(r.changes, []);
      assert.equal(r.paraphrases[0]?.id, "MIARA");
    }
    assert.ok(ids(a, c).includes("MIARA"));
  });
}
for (const [a, b] of [
  ["14 dni roboczych", "dwutygodniowy"],
  ["1 miesiąc", "30-dniowy"],
  ["7 dni", "tygodniowy"],
  ["trzy dni", "dzienny"],
  ["2 dni", "48-godzinny"],
  ["dwa tygodnie", "dwanaście dni"],
])
  test("nie utożsamiaj " + a + " z " + b, () => assert.ok(ids(a, b).includes("MIARA")));
const lead = "Po zakończeniu konferencji, która trwała cztery dni, ";
const short = "Po czterodniowej konferencji ";
const original = lead + "prezes przesłał kierownikowi oddziału wzór protokołu.";
const result = short + "prezes przesłał wzór protokołu kierownikowi oddziału.";
test("okolicznik oraz zmieniony szyk odbiorcy", () => {
  const r = audit(original, result, { events: true });
  assert.deepEqual(r.changes, []);
  assert.equal(r.events.pairs[0].before.object, "wzór protokołu");
  assert.equal(r.events.pairs[0].after.to, "kierownikowi oddziału");
  assert.equal(r.paraphrases[0].before.frag, "cztery dni");
  assert.equal(r.paraphrases[0].after.frag, "czterodniowej");
});
for (const [from, to, id] of [
  ["czterodniowej", "trzydniowej", "MIARA"],
  ["wzór", "kopię", "PRZEDMIOT"],
  ["oddziału", "projektu", "ODBIORCA"],
  ["konferencji", "próbie", "KONTEKST-ZDARZENIA"],
  ["prezes", "dyrektor", "NADAWCA"],
])
  test("ochrona pola " + id, () => assert.ok(ids(original, result.replace(from, to)).includes(id)));
test("zamiana stron nie ginie w zmianie szyku", () =>
  assert.deepEqual(ids(original, short + "kierownik oddziału przesłał wzór protokołu prezesowi."), ["ROLE"]));
test("okolicznik cykliczny jest porównany", () => {
  const s = "Lekarz, jak co roku w maju, przekazuje dyrektorowi wykaz.";
  const t = "Jak co roku w maju lekarz przekazuje wykaz dyrektorowi.";
  assert.deepEqual(ids(s, t), []);
  assert.ok(ids(s, t.replace("maju", "lutym")).includes("TERMIN"));
});
for (const [orig, other] of [
  ["Prześlemy pismo.", "Dostaniemy pismo."],
  ["Wyślą raport.", "Otrzymają raport."],
  ["Paczka zostanie nadana.", "Paczka zostanie odebrana."],
  ["Wysyłam wniosek.", "Dostaję wniosek."],
])
  test("kolejne formy " + orig, () => assert.ok(ids(orig, other).includes("ETAP")));
test("dostaję się nie oznacza odbioru", () =>
  assert.deepEqual(ids("Dostaję się na studia.", "Wysyłam zgłoszenie."), []));
test("etap i kierunek osobno", () => {
  const a = "Po każdej zmianie, zwykle jeszcze rano, kontroler odsyła technikowi wykaz.";
  const b = "Po każdej zmianie, zazwyczaj jeszcze rano, ";
  const neutral = audit(a, b + "kontroler odsyła wykaz technikowi.");
  assert.deepEqual(neutral.changes, []);
  assert.equal(neutral.coverage.paired, 1);
  for (const reversed of [true, false]) {
    const r = audit(
      a,
      b + (reversed ? "kontroler dostaje od technika wykaz." : "technik dostaje od kontrolera wykaz."),
    );
    assert.equal(r.stages[0].reversed, reversed);
    assert.ok(r.changes.some((x) => x.id === "ETAP"));
    assert.equal(
      r.changes.some((x) => x.id === "ROLE"),
      reversed,
    );
    assert.match(reportAudit(r), /wysyłka \(kontroler → technik\)/u);
  }
});
if (process.env.REDAKTOR_TEST_MORFEUSZ === "1") {
  for (const [s, expected] of [
    ["Strażacy czekała.", true],
    ["Strażacy czekali.", false],
    ["Pies leżały.", true],
    ["Koty leżały.", false],
    ["Strażacy czekała", false],
    ["Listy przyniosła.", false],
  ])
    test("odczyt homonimu " + s, () =>
      assert.equal(
        lint(s, "doc", "korekta", { morfeusz: true }).hits.some((x) => x.id === "ZGODA-ORZECZENIA"),
        expected,
      ),
    );
}
test("określenie odbiorcy nie przechodzi do nazwy przedmiotu", () => {
  const a = "Konsultant pokazał nowej kierowniczce mapę.";
  const b = "Konsultant pokazał mapę nowej kierowniczce.";
  assert.deepEqual(ids(a, b), []);
  assert.ok(ids(a, b.replace("nowej", "byłej")).includes("ODBIORCA"));
});
for (const [a, b, c] of [
  ["dwadzieścia trzy dni", "dwudziestotrzydniowe", "trzy dni"],
  ["dwudziestu dwóch godzin", "22-godzinny", "dwie godziny"],
  ["sześćdziesiąt sekund", "jednominutowy", "sześć sekund"],
  ["czterdzieści pięć minut", "45-minutowy", "40 minut"],
  ["dziewięćdziesiąt dziewięć dni", "99-dniowy", "dziewięć dni"],
])
  test("liczebnik wielowyrazowy " + a, () => {
    assert.deepEqual(ids(a, b), []);
    assert.ok(ids(a, c).includes("MIARA"));
  });
test("kwadrans we wtrąceniu", () => {
  const a = "Po zakończeniu przerwy, która trwała kwadrans, lekarz podał pielęgniarce formularz.";
  const b = "Po piętnastominutowej przerwie lekarz podał formularz pielęgniarce.";
  assert.deepEqual(ids(a, b), []);
  assert.deepEqual(ids(a, b.replace("piętnastominutowej", "dziesięciominutowej")), ["MIARA"]);
});
