import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const run = (x, y) => audit(x, y).changes;
const requests = (x, y) => run(x, y).filter(c => c.id === "WNIOSEK");

const art = "Warunkiem przedłużenia terminu wykorzystania środków Funduszu Pracy na wydatki, o których mowa w ust. 1, jest uzyskanie, na uzasadniony wniosek beneficjenta programu, zgody wojewody na zmianę terminu wykonania zadania.";
const actor = "Warunkiem przedłużenia terminu wykorzystania środków Funduszu Pracy na wydatki, o których mowa w ust. 1, jest uzyskanie przez beneficjenta programu zgody wojewody na zmianę terminu wykonania zadania.";
const bare = "Warunkiem przedłużenia terminu wykorzystania środków Funduszu Pracy na wydatki, o których mowa w ust. 1, jest uzyskanie zgody wojewody na zmianę terminu wykonania zadania.";
// Zdanie dzieli się po „ust.”, więc sygnał wskazuje jego drugą część.
const tail = (x) => x.slice(x.indexOf("1, jest"));

// Zniknął wniosek albo wnioskodawca stał się wykonawcą czynności.
for (const [a, b, before, after] of [
  // Przypadek z badań (A4): dopisano „przez beneficjenta”, choć wniosek powtórzono w następnym zdaniu.
  [art, actor + " Zgodę uzyskuje się na uzasadniony wniosek beneficjenta.", tail(art), tail(actor)],
  [art, bare, tail(art), tail(bare)],
  ["Komisja, na prośbę prezesa, podpisała umowę.", "Komisja podpisała umowę.", "Komisja, na prośbę prezesa, podpisała umowę.", "Komisja podpisała umowę."],
  ["Komisja na wniosek prezesa zmieniła termin.", "Komisja zmieniła termin.", "Komisja na wniosek prezesa zmieniła termin.", "Komisja zmieniła termin."],
  ["Komisja na wniosek prezesa zmieniła termin.", "Prezes zmienił termin.", "Komisja na wniosek prezesa zmieniła termin.", "Prezes zmienił termin."],
  ["Dyrektor może przedłużyć termin na wniosek ucznia.", "Dyrektor może przedłużyć termin.", "Dyrektor może przedłużyć termin na wniosek ucznia.", "Dyrektor może przedłużyć termin."],
  ["Dyrektor na prośbę ucznia przedłuża termin.", "Uczeń przedłuża termin.", "Dyrektor na prośbę ucznia przedłuża termin.", "Uczeń przedłuża termin."],
  ["Zgodę wydaje się na wniosek rodzica.", "Zgodę wydaje rodzic.", "Zgodę wydaje się na wniosek rodzica.", "Zgodę wydaje rodzic."],
  ["Zgodę wydaje się na wniosek rodzica.", "Zgodę wydaje się.", "Zgodę wydaje się na wniosek rodzica.", "Zgodę wydaje się."],
  ["Dyrektor przedłuża termin.", "Dyrektor przedłuża termin na wniosek ucznia.", "Dyrektor przedłuża termin.", "Dyrektor przedłuża termin na wniosek ucznia."],
]) {
  test(`wniosek: ${b}`, () => {
    const found = requests(a, b);
    assert.equal(found.length, 1, JSON.stringify(run(a, b)));
    assert.equal(found[0].before.frag, before);
    assert.equal(found[0].after.frag, after);
  });
}

// Bez alarmu: wniosek zachowany innymi słowami, przeniesiony do innego zdania albo to nie wnioskodawca.
for (const [a, b] of [
  [art, bare + " Zgoda jest udzielana na uzasadniony wniosek beneficjenta programu."],
  ["Dyrektor przedłuża termin na wniosek ucznia.", "Na wniosek ucznia dyrektor przedłuża termin."],
  ["Dyrektor przedłuża termin na wniosek ucznia.", "Dyrektor przedłuża termin, jeśli uczeń o to wystąpi."],
  ["Dyrektor przedłuża termin na wniosek ucznia.", "Dyrektor przedłuża termin, gdy uczeń o to poprosi."],
  ["Dyrektor przedłuża termin na wniosek ucznia.", "Uczeń składa wniosek, a dyrektor przedłuża termin."],
  ["Komisja na wniosek prezesa zmieniła termin.", "Na prośbę prezesa komisja zmieniła termin."],
  ["Urząd odpowiedział na wniosek w terminie.", "Urząd odpowiedział w terminie."],
  ["Kopię wydaje się na żądanie.", "Kopię wydaje się na żądanie strony."],
  ["Dyrektor przedłuża termin.", "Dyrektor przedłuża termin w wyjątkowych sytuacjach."],
]) {
  test(`bez alarmu: ${b}`, () => {
    const found = run(a, b);
    assert.ok(!found.some(c => c.id === "WNIOSEK"), JSON.stringify(found));
  });
}

// Inna strona w tym samym zapisie, gdy żaden inny sygnał jej nie opisał.
for (const [id, a, b] of [
  ["WNIOSEK", "Na wniosek rady wójt podpisał umowę.", "Na wniosek zarządu wójt podpisał umowę."],
  ["REPREZENTACJA", "W imieniu gminy wójt podpisał umowę.", "W imieniu powiatu wójt podpisał umowę."],
]) {
  test(`inna strona: ${b}`, () => {
    assert.deepEqual(run(a, b).map((c) => [c.id, c.before.frag, c.after.frag]), [[id, a, b]]);
  });
}

// Działanie w czyimś imieniu zniknęło albo reprezentowany stał się wykonawcą.
for (const [a, b] of [
  ["W imieniu gminy wójt podpisał umowę.", "Wójt podpisał umowę."],
  ["Wójt w imieniu gminy podpisał umowę.", "Gmina podpisała umowę."],
  ["Z upoważnienia zarządu dyrektor zawarł umowę.", "Dyrektor zawarł umowę."],
  ["W zastępstwie prezesa wiceprezes podpisał aneks.", "Wiceprezes podpisał aneks."],
  ["Z ramienia spółki umowę podpisał prokurent.", "Umowę podpisał prokurent."],
]) {
  test(`reprezentacja: ${a} / ${b}`, () => {
    assert.deepEqual(run(a, b).map((c) => [c.id, c.before.frag, c.after.frag]), [["REPREZENTACJA", a, b]]);
  });
}

for (const [a, b] of [
  ["W imieniu gminy wójt podpisał umowę.", "Wójt podpisał umowę w imieniu gminy."],
  ["W swoim imieniu wójt podpisał umowę.", "W swoim imieniu wójt zawarł umowę."],
  ["W imieniu gminy wójt podpisał umowę.", "Wójt, reprezentując gminę, podpisał umowę."],
  ["Na wniosek pana Kowalskiego komisja zmieniła termin.", "Na wniosek Kowalskiego komisja zmieniła termin."],
  ["Na wniosek rady wójt podpisał umowę.", "Wójt podpisał umowę na wniosek rady."],
]) {
  test(`bez alarmu strony: ${a} / ${b}`, () => {
    assert.deepEqual(run(a, b).filter((c) => c.id === "WNIOSEK" || c.id === "REPREZENTACJA"), []);
  });
}

test("zmianę wtrąconego wnioskodawcy zgłasza tylko KONTEKST-ZDARZENIA", () => {
  assert.deepEqual(run("Komisja, na prośbę prezesa, podpisała umowę.", "Komisja, na prośbę skarbnika, podpisała umowę.").map((c) => c.id), ["KONTEKST-ZDARZENIA"]);
});

test("Długi tekst z wieloma wnioskami porównujemy szybko", async () => {
  const { compareRequests } = await import("./requests.mjs");
  const { clock } = await import("./cpu-clock.mjs");
  // Liczby nie są wyrazami, więc każdy wiersz dostaje własny kod z liter: „baaa”, „caaa”…
  const code = (i) => [0, 1, 2, 3].map((k) => String.fromCharCode(97 + (Math.floor(i / 26 ** k) % 26))).join("");
  const row = (i) => `Komisja ${code(i)} na wniosek prezesa podpisała umowę ${code(i)}.`;
  const lines = Array.from({ length: 3000 }, (_, i) => row(i));
  const after = lines.map((x, i) => (i === 2000 ? x.replace(" na wniosek prezesa", "") : x));
  const changes = [];
  const start = clock();
  compareRequests([lines, after], changes);
  const spent = clock() - start;
  assert.deepEqual(changes.map((c) => c.id), ["WNIOSEK"]);
  // W 1.17.137 każde zdanie porównywano z każdym: około 1,8 s na 3000 wierszy.
  assert.ok(spent < 1500, `${Math.round(spent)} ms`);
});
