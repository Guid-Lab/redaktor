import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.map(c => c.id);
const both = (a, b) => [[a, b], [b, a]];

// Te same słowa, te same wartości przy tych samych przyimkach, inny szyk.
for (const [a, b] of [
  ["Przez 30 dni możesz zwrócić towar.", "Towar możesz zwrócić przez 30 dni."],
  ["Przez kolejne 30 dni możesz zwrócić towar.", "Możesz zwrócić towar przez 30 kolejnych dni."],
  ["Przez trzydzieści dni możesz zwrócić towar.", "Możesz zwrócić towar przez 30 dni."],
  ["Tylko przez 30 dni możesz zwrócić towar.", "Możesz zwrócić towar tylko przez 30 dni."],
  ["Nie możesz zwrócić towaru po 30 dniach.", "Po 30 dniach nie możesz zwrócić towaru."],
  ["Wniosek przeszedł przez 3 komisje w 5 dni.", "W 5 dni wniosek przeszedł przez 3 komisje."],
  ["Zapłacono 1000 zł za 5 dni pracy.", "Za 5 dni pracy zapłacono 1000 zł."],
  ["5 dni temu wpłaciliśmy 500 zł.", "Wpłaciliśmy 500 zł 5 dni temu."],
  ["Po 10 latach pracy w ciągu 10 dni otrzymasz nagrodę.", "W ciągu 10 dni otrzymasz nagrodę po 10 latach pracy."],
  ["Nie później niż 5 dni po odbiorze zapłać 100 zł.", "Zapłać 100 zł nie później niż 5 dni po odbiorze."],
  ["W maju kup 5 kg jabłek.", "5 kg jabłek kup w maju."],
  ["O 14:00 przyjedzie 5 gości.", "5 gości przyjedzie o 14:00."],
  ["W 2025 r. sprzedano 300 aut za 5 mln zł.", "Za 5 mln zł sprzedano 300 aut w 2025 r."],
  ["W 2025 r. wydaliśmy 5 mln zł na 3 szkoły.", "Na 3 szkoły wydaliśmy 5 mln zł w 2025 r."],
  ["Na podstawie art. 5 ust. 3 możesz żądać 100 zł.", "Możesz żądać 100 zł na podstawie art. 5 ust. 3."],
  ["Przez cały rok biuro jest czynne.", "Biuro jest czynne przez cały rok."],
  ["Ewa wyśle Adamowi 3 listy w 5 dni.", "W 5 dni Ewa wyśle Adamowi 3 listy."],
  ["Jeśli masz paragon, przez 30 dni możesz zwrócić towar.", "Jeśli masz paragon, możesz zwrócić towar przez 30 dni."],
  ["W 5 sekund wpisz `npm test`.", "Wpisz `npm test` w 5 sekund."],
  ["Przez 5 dni napis „A” wisi na drzwiach.", "Napis „A” wisi na drzwiach przez 5 dni."],
  ["Przez **30 dni** możesz zwrócić 2 sztuki.", "Możesz zwrócić 2 sztuki przez **30 dni**."],
  ["😀 Przez 30 dni możesz zwrócić 2 sztuki.", "😀 Możesz zwrócić 2 sztuki przez 30 dni."],
  ["Przez 30 dni\nmożesz zwrócić 2 sztuki.", "Możesz zwrócić\n2 sztuki przez 30 dni."],
  ["- Przez 30 dni możesz zwrócić 2 sztuki.\n- Opłata wynosi 5 zł.", "- Możesz zwrócić 2 sztuki przez 30 dni.\n- Opłata wynosi 5 zł."],
]) test("sam szyk: " + a, () => {
  for (const [x, y] of both(a, b)) for (const markdown of [true, false]) assert.deepEqual(ids(x, y, markdown), []);
});

// Wartość, granica, „nie” albo „tylko” trafia do innego słowa. Zgłoszenie ma zostać.
for (const [a, b] of [
  ["Zwrot 500 zł po wpłacie 1000 zł.", "Zwrot 1000 zł po wpłacie 500 zł."],
  ["Zwrot po 5 dniach od wpłaty 500 zł.", "Zwrot 500 zł od wpłaty po 5 dniach."],
  ["5 dni opóźnienia to 10% rabatu.", "10% opóźnienia to 5 dni rabatu."],
  ["Przy opóźnieniu 5 dni rabat 10%.", "Przy opóźnieniu 10% rabat 5 dni."],
  ["Wniosek przeszedł przez 3 komisje w 5 dni.", "W 3 dni wniosek przeszedł przez 5 komisji."],
  ["Po 5 dniach zwłoki w ciągu 10 dni zapłać karę.", "Po 10 dniach zwłoki w ciągu 5 dni zapłać karę."],
  ["Zakup za 500 zł z dostawą do 50 zł.", "Zakup do 50 zł z dostawą za 500 zł."],
  ["Od 9:00 do 17:00 biuro jest czynne.", "Od 17:00 do 9:00 biuro jest czynne."],
  ["Umowę zawartą 5 maja rozwiązano 3 czerwca.", "Umowę zawartą 3 czerwca rozwiązano 5 maja."],
  ["Ewa zapłaci 5 zł netto za 3 kg.", "Ewa zapłaci 5 zł za 3 kg netto."],
  ["Możesz oddać co najmniej 3 sztuki w 5 dni.", "Możesz oddać 3 sztuki w co najmniej 5 dni."],
  ["Nie możesz zwrócić towaru przez 30 dni.", "Możesz zwrócić towar nie przez 30 dni."],
  ["Tylko przez 30 dni możesz zwrócić towar.", "Przez 30 dni możesz zwrócić tylko towar."],
  ["Ewa nie może wysłać 3 listów.", "Ewa może nie wysłać 3 listów."],
  ["Ewa wyśle Adamowi 3 listy w 5 dni.", "Ewa wyśle Adamowi 5 listy w 3 dni."],
  ["Zamiast „5 zł” wpisz „10 zł”.", "Zamiast „10 zł” wpisz „5 zł”."],
  ["Napis „zamknięte jest dziś” wisi 5 dni.", "Napis „dziś jest zamknięte” wisi 5 dni."],
  ["Komendę `a` wpisz przed `b` w 5 sekund.", "Komendę `b` wpisz przed `a` w 5 sekund."],
  ["Wyślij list w 5 dni. Zapłać 100 zł.", "Zapłać 100 zł w 5 dni. Wyślij list."],
  ["Naprawa trwa 5 dni, a zwrot 3 dni.", "Naprawa trwa 3 dni, a zwrot 5 dni."],
  ["- 5 dni urlopu\n- 500 zł premii", "- 500 zł premii\n- 5 dni urlopu"],
  ["Naprawa trwa 5 dni.\n\nOpłata wynosi 20 zł.", "Opłata wynosi 20 zł.\n\nNaprawa trwa 5 dni."],
]) test("inne powiązanie: " + a, () => {
  for (const [x, y] of both(a, b)) assert.notDeepEqual(ids(x, y), []);
});

test("zmiana wartości razem z szykiem zostaje jedynym zgłoszeniem", () => {
  assert.deepEqual(ids("Przez 30 dni możesz zwrócić 2 sztuki. Opłata wynosi 5 zł.", "Możesz zwrócić 2 sztuki przez 30 dni. Opłata wynosi 6 zł."), ["KWOTA"]);
  for (const [x, y] of both("Przez 30 dni możesz zwrócić towar.", "Towar możesz zwrócić przez 40 dni."))
    assert.deepEqual(ids(x, y), ["MIARA"]);
});

test("zgłoszenie po przestawionym zdaniu wskazuje miejsce w swojej wersji", () => {
  const [change] = audit("Przez 30 dni możesz zwrócić 2 sztuki. Opłata wynosi 5 zł.", "Możesz zwrócić 2 sztuki przez 30 dni. Opłata wynosi 6 zł.").changes;
  assert.equal(change.before.frag, "5 zł");
  assert.equal(change.after.frag, "6 zł");
});
