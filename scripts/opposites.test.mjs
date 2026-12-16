import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { anchorStem } from "./meaning.mjs";
import { readOpposites, compareOpposites, repeatedOpposites } from "./opposites.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const both = (a, b) => [[a, b], [b, a]];

// Podmiana słowa na przeciwne: reszta zdania, liczby i nazwy zostają bez zmian.
for (const [a, b] of [
  ["Wynik testu był dodatni.", "Wynik testu był ujemny."],
  ["Płatność następuje z góry.", "Płatność następuje z dołu."],
  ["Włącz zasilanie przed startem.", "Wyłącz zasilanie przed startem."],
  ["Sprzedawca płaci karę umowną.", "Kupujący płaci karę umowną."],
  ["Ceny energii wzrosły w marcu.", "Ceny energii spadły w marcu."],
  ["Zawór należy otworzyć ręcznie.", "Zawór należy zamknąć ręcznie."],
  ["Minimalna kwota wynosi 100 zł.", "Maksymalna kwota wynosi 100 zł."],
  ["Spółka zanotowała zysk.", "Spółka zanotowała stratę."],
  ["Gmina kupiła działkę.", "Gmina sprzedała działkę."],
  ["Próg jest wyższy niż rok temu.", "Próg jest niższy niż rok temu."],
  ["Skręć w lewą stronę.", "Skręć w prawą stronę."],
  ["Dostawa przyjedzie rano.", "Dostawa przyjedzie wieczorem."],
  ["Za wnioskiem głosowało 5 osób.", "Przeciw wnioskowi głosowało 5 osób."],
  ["Rosną przychody spółki.", "Rosną koszty spółki."],
  ["Bezpośredni przełożony zatwierdza urlop.", "Pośredni przełożony zatwierdza urlop."],
]) test("słowo przeciwne: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false]) {
    const result = audit(x, y, { markdown: [markdown, markdown] });
    assert.deepEqual(result.changes.map(c => [c.id, c.before.frag, c.after.frag]), [["PRZECIWIENSTWO", x, y]]);
    assert.deepEqual(ids(x, x, markdown), []);
  }
});

// Te same słowa w odwróconym układzie: trasa albo zamiana stron.
for (const [a, b] of [
  ["Towar jedzie z Krakowa do Warszawy.", "Towar jedzie z Warszawy do Krakowa."],
  ["Towar jedzie z Krakowa do Warszawy.", "Towar jedzie do Krakowa z Warszawy."],
  ["Biuro działa od poniedziałku do piątku.", "Biuro działa od piątku do poniedziałku."],
  ["Dane przenosimy z systemu A do systemu B.", "Dane przenosimy z systemu B do systemu A."],
  ["Sprzedawca płaci kupującemu karę.", "Kupujący płaci sprzedawcy karę."],
  ["Przychody przewyższają koszty.", "Koszty przewyższają przychody."],
  ["Wyższa cena oznacza niższą marżę.", "Niższa cena oznacza wyższą marżę."],
]) test("odwrócony kierunek: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false])
    assert.deepEqual(ids(x, y, markdown), ["PRZECIWIENSTWO"]);
});

// Przeróbki bez zmiany sensu nie dostają tego alarmu.
for (const [a, b] of [
  ["Sprzedawca i kupujący podpisują protokół.", "Kupujący i sprzedawca podpisują protokół."],
  ["Towar jedzie do Warszawy z Krakowa.", "Towar jedzie z Krakowa do Warszawy."],
  ["Pociąg z Krakowa do Warszawy odjeżdża rano.", "Rano odjeżdża pociąg z Krakowa do Warszawy."],
  ["Koszty spadły, a przychody wzrosły.", "Przychody wzrosły, a koszty spadły."],
  ["Zysk wzrósł, a strata zmalała.", "Strata zmalała, a zysk wzrósł."],
  ["Włącz zasilanie i wyłącz alarm.", "Wyłącz alarm i włącz zasilanie."],
  ["Urząd otwieramy rano, a zamykamy wieczorem.", "Urząd zamykamy wieczorem, a otwieramy rano."],
  ["Minimalna kwota to 10 zł, a maksymalna to 500 zł.", "Maksymalna kwota to 500 zł, a minimalna to 10 zł."],
  ["Sprzedawca wydaje towar, a kupujący płaci cenę.", "Kupujący płaci cenę, a sprzedawca wydaje towar."],
  ["Od poniedziałku do piątku biuro działa do 16.", "Biuro działa do 16 od poniedziałku do piątku."],
  ["Zgoda sprzedawcy jest wymagana.", "Wymagana jest zgoda sprzedawcy."],
  ["Wzrost cen energii zwiększył koszty.", "Koszty zwiększył wzrost cen energii."],
  ["Płatność następuje z góry za każdy miesiąc.", "Za każdy miesiąc płatność następuje z góry."],
  ["Każdy pracownik otrzymuje kartę.", "Kartę otrzymuje każdy pracownik."],
  ["Cena wzrosła o 5 zł.", "Cena zwiększyła się o 5 zł."],
  ["Koszty spadły a przychody wzrosły.", "Koszty spadły, a przychody wzrosły."],
]) test("ten sam sens bez alarmu: " + a + " → " + b, () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false])
    assert.ok(!ids(x, y, markdown).includes("PRZECIWIENSTWO"));
});

test("inny alarm w tym samym zdaniu zastępuje pytanie o słowo przeciwne", () => {
  for (const [a, b, id] of [
    ["Zamawiający udzielił zgody na zmianę.", "Zamawiający odmówił zgody na zmianę.", "DECYZJA"],
    ["Ceny nie wzrosły w tym roku.", "Ceny spadły w tym roku.", "NEGACJA"],
    ["Zgłoszenie wpłynęło przed terminem.", "Zgłoszenie wpłynęło po terminie.", "RELACJA-CZASU"],
  ]) for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), [id]);
});

test("zdanie bez zmiany nie jest łączone ze zmienionym sąsiadem", () => {
  const rest = "Raport ma 12 stron.\n\nTermin mija 5 maja 2026 r.\n\n";
  const a = rest + "Wynik testu był dodatni.\n\nWynik testu był ujemny.";
  const b = rest + "Wynik testu był ujemny.\n\nWynik testu był dodatni.";
  assert.deepEqual(ids(a, b), []);
  const changes = audit(rest + "Ceny energii wzrosły w marcu.", rest + "Ceny energii spadły w marcu.").changes;
  assert.deepEqual(changes.map(c => [c.id, c.before.line, c.after.line]), [["PRZECIWIENSTWO", 5, 5]]);
});

test("równe kopie zdania dają po jednym pytaniu, a kopie zmienione różnie zostają do ręcznego porównania", () => {
  const a = "Ceny energii wzrosły w marcu.", b = "Ceny energii spadły w marcu.", c = "Ceny energii nie zmieniły się w marcu.";
  const join = (...rows) => rows.join("\n\n");
  assert.deepEqual(ids(join(a, a), join(b, b)), ["PRZECIWIENSTWO", "PRZECIWIENSTWO"]);
  assert.deepEqual(ids(join(a, a), join(a, b)), ["PRZECIWIENSTWO"]);
  assert.ok(!ids(join(a, a), join(b, c)).includes("PRZECIWIENSTWO"));
});

test("znak wyróżnienia w zwykłym tekście zostaje dosłowny", () => {
  assert.deepEqual(ids("Wniosek _nie_ wymaga podpisu.", "Wniosek wymaga podpisu.", false), []);
  assert.deepEqual(ids("Urząd **zezwala** na wjazd.", "Urząd **zakazuje** wjazdu.", true).length, 1);
  for (const markdown of [true, false])
    assert.deepEqual(ids("Wynik testu był **dodatni**.", "Wynik testu był **ujemny**.", markdown), ["PRZECIWIENSTWO"]);
});

test("długie zdanie urzędowe też jest sprawdzane", () => {
  const body = "Szef jednostki niezwłocznie, nie później jednak niż w terminie 7 dni od dnia przekazania informacji, " +
    "zawiadamia kierownika zamawiającego o wynikach sprawdzenia, " +
    Array.from({ length: 12 }, (_, i) => `a w sprawie numer ${i + 1} przekazuje także kopię protokołu z czynności`).join(", ") + ".";
  assert.ok(body.length > 420 && body.length < 1500);
  for (const [x, y] of both(body, body.replace("później", "wcześniej")))
    assert.deepEqual(ids(x, y), ["PRZECIWIENSTWO"]);
  const endless = Array.from({ length: 400 }, (_, i) => `punkt ${i} ma wyższy próg`).join(", ");
  assert.deepEqual(ids(endless, endless.replace("wyższy", "niższy")), []);
});

test("raport pyta o stronę, decyzję, kierunek i zmianę", () => {
  const report = reportAudit(audit("Wynik testu był dodatni.", "Wynik testu był ujemny."));
  assert.match(report, /\[PRZECIWIENSTWO\] 1:1 „Wynik testu był dodatni\.” → 1:1 „Wynik testu był ujemny\.”/u);
  assert.match(report, /Słowo zastąpiono przeciwnym albo odwrócono kierunek/u);
});

test("wiele zdań o tym samym zestawie słów daje ten sam wynik", () => {
  const rows = (verb) => Array.from({ length: 1500 }, (_, i) => `Ceny energii ${i % 7 ? "wzrosły" : verb} w marcu.`).join("\n\n");
  assert.deepEqual(audit(rows("wzrosły"), rows("wzrosły")).changes, []);
  assert.ok(!audit(rows("spadły"), rows("zmalały")).changes.some(c => c.id === "PRZECIWIENSTWO"));
});

// Zegar mierzy samo porównanie. Praca kwadratowa trwałaby tu minuty, liniowa ułamek sekundy także na obciążonej maszynie.
test("wiele zdań o tym samym zestawie słów nie spowalnia porównania", () => {
  const read = (text) => {
    const list = [];
    readOpposites(text, { line: 1, column: 1, frag: text }, list);
    return list[0];
  };
  const up = read("Ceny energii wzrosły w marcu."), down = read("Ceny energii spadły w marcu.");
  const many = (other) => Array.from({ length: 200000 }, (_, i) => {
    const row = i % 7 ? up : other;
    return { ...row, location: { ...row.location, line: i + 1 } };
  });
  const before = many(down), after = many(up), changes = [{ id: "NEGACJA", before: before[0].location, after: after[0].location }];
  const redundant = new Set();
  const start = performance.now();
  compareOpposites(before, after, changes);
  repeatedOpposites(changes, redundant);
  assert.ok(performance.now() - start < 15000);
  assert.equal(changes.length, 28572 + 1);
  assert.equal(redundant.size, 1);
});

// Kotwica relacji czasu: narzędnik po „przed” i miejscownik po „po” muszą dać ten sam rdzeń.
for (const [before, after] of [
  ["terminem", "terminie"], ["odbiorem", "odbiorze"], ["audytem", "audycie"], ["sesją", "sesji"],
  ["zebraniem", "zebraniu"], ["montażem", "montażu"], ["świętami", "świętach"], ["konferencją", "konferencji"],
  ["rozprawą", "rozprawie"], ["dostawą", "dostawie"], ["kontrolą", "kontroli"], ["podpisaniem", "podpisaniu"],
]) test("kotwica czasu „" + before + "” i „" + after + "”", () => {
  assert.equal(anchorStem(before), anchorStem(after));
  const a = `Dokument przekazano przed ${before}.`, b = `Dokument przekazano po ${after}.`;
  for (const [x, y] of both(a, b)) assert.deepEqual(ids(x, y), ["RELACJA-CZASU"]);
});

test("kotwica czasu zachowuje daty i odróżnia inne rzeczowniki", () => {
  assert.equal(anchorStem("5"), "5");
  assert.notEqual(anchorStem("montażem"), anchorStem("odbiorze"));
  for (const [x, y] of both("Zaliczkę wpłacono przed 5 maja.", "Zaliczkę wpłacono po 5 maja."))
    assert.deepEqual(ids(x, y), ["RELACJA-CZASU"]);
});
