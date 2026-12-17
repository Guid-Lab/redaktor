import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { weekdays } from "./days.mjs";
import { clock } from "./cpu-clock.mjs";

const changes = (a, b) => audit(a, b).changes;

const same = [
  ["Lekarz przyjmuje w środę.", "W środę lekarz przyjmuje."],
  ["Termin to środa.", "Termin przypada w środę."],
  ["Lekarz przyjmuje w poniedziałki.", "Lekarz przyjmuje w każdy poniedziałek."],
  ["Lekarz przyjmuje w poniedziałki i środy.", "Lekarz przyjmuje w środy i poniedziałki."],
  ["Zamknięte od poniedziałku do piątku.", "Od poniedziałku do piątku zamknięte."],
  ["Rabat mamy w soboty i niedziele.", "Rabat mamy w weekendy."],
  ["Zarząd zbiera się w pierwszy poniedziałek miesiąca.", "W pierwszy poniedziałek miesiąca zbiera się zarząd."],
  ["Spotykamy się co środę.", "Spotykamy się w środy."],
  ["Spotykamy się co środę.", "Spotykamy się w każdą środę."],
  ["W poniedziałek i środę zamknięte.", "W środę i poniedziałek zamknięte."],
  ["Czynne w poniedziałki i środy.", "Czynne w poniedziałki i w środy."],
  ["Czynne w soboty i niedziele.", "Czynne w weekendy."],
  ["Czynne od poniedziałku do piątku.", "Czynne poniedziałek–piątek."],
  ["Czynne od poniedziałku do piątku.", "Czynne pon.–pt."],
  ["Czynne w każdy poniedziałek i środę.", "Czynne w poniedziałki i środy."],
];
for (const [a, b] of same)
  test(`te same dni: ${a} → ${b}`, () => {
    assert.deepEqual(changes(a, b), []);
    assert.deepEqual(changes(b, a), []);
  });

const changed = [
  ["Lekarz przyjmuje w poniedziałki i środy.", "Lekarz przyjmuje w poniedziałki i czwartki."],
  ["Wniosek złóż osobiście.", "Wniosek złóż elektronicznie."],
  ["Lekarz przyjmuje w poniedziałki.", "Lekarz przyjmuje we wtorki."],
  ["Lekarz przyjmuje w poniedziałki.", "Lekarz przyjmuje w poniedziałek."],
  ["Śmieci odbieramy w środy i piątki.", "Śmieci odbieramy w środy i soboty."],
  ["Zamknięte od poniedziałku do piątku.", "Zamknięte od poniedziałku do soboty."],
  ["Spotkanie odbędzie się przed środą.", "Spotkanie odbędzie się przed czwartkiem."],
  ["Nie pracujemy w sobotnie popołudnia.", "Nie pracujemy w niedzielne popołudnia."],
  ["Oprócz niedziel sklep jest otwarty.", "Oprócz sobót sklep jest otwarty."],
  ["Wniosek złóż osobiście.", "Wniosek złóż listownie."],
  ["Umów się telefonicznie.", "Umów się osobiście."],
  ["Termin mija w piątek po południu.", "Termin mija w sobotę po południu."],
  ["Zarząd zbiera się w pierwszy poniedziałek miesiąca.", "Zarząd zbiera się w pierwszy poniedziałek kwartału."],
  ["Biuro działa od poniedziałku do piątku.", "Biuro działa od piątku do poniedziałku."],
  ["Spotykamy się co druga środę.", "Spotykamy się w środę."],
  ["Spotykamy się co drugą środę.", "Spotykamy się co środę."],
  ["Spotykamy się co środę.", "Spotykamy się."],
  ["Spotykamy się co środę.", "Spotykamy się w środę."],
  ["W poniedziałek Anna gotuje, w środę Jan sprząta.", "W środę Anna gotuje, w poniedziałek Jan sprząta."],
  ["Biuro działa pn.–pt.", "Biuro działa pn.–sob."],
  ["Oprócz sobót i niedziel biuro działa.", "Oprócz piątków i niedziel biuro działa."],
  ["Biuro, poza poniedziałkami, jest otwarte.", "Biuro, poza wtorkami, jest otwarte."],
  ["Oddział przyjmuje z wyjątkiem niedziel i świąt.", "Oddział przyjmuje z wyjątkiem sobót i świąt."],
  ["Sklep (poza niedzielą) jest czynny całą dobę.", "Sklep (poza sobotą) jest czynny całą dobę."],
  ["Dyżur pełni w sobotnie popołudnia.", "Dyżur pełni w niedzielne popołudnia."],
  ["Wniosek złóż do środy.", "Wniosek złóż do czwartku."],
  ["Sklep (z wyjątkiem niedzieli) jest czynny całą dobę.", "Sklep (z wyjątkiem soboty) jest czynny całą dobę."],
  ["Sklep (oprócz niedziel) jest czynny całą dobę.", "Sklep (oprócz sobót) jest czynny całą dobę."],
];
for (const [a, b] of changed)
  test(`inne dni: ${a} → ${b}`, () => {
    assert.notEqual(changes(a, b).length, 0);
    assert.notEqual(changes(b, a).length, 0);
  });

const keys = (text, before) => weekdays(text, text.length, before).filter(x => !x.skip).map(x => x.key);

for (const [text, expected] of [
  ["w poniedziałki i środy", ["poniedziałki+środy"]],
  ["w środy i poniedziałki", ["poniedziałki+środy"]],
  ["w każdy poniedziałek", ["poniedziałki"]],
  ["co środę", ["środy"]],
  ["od środy", ["środa"]],
  ["w soboty i niedziele", ["weekendy"]],
  ["od poniedziałku do piątku", ["poniedziałek–piątek"]],
  ["pn.–pt.", ["poniedziałek–piątek"]],
  ["oprócz niedziel", []],
])
  test(`odczyt dni: ${text}`, () => assert.deepEqual(keys(text), expected));

test("długi tekst z nazwami dni nie spowalnia odczytu", () => {
  const text = "w poniedziałki i środy, a także od czwartku do soboty ".repeat(4000);
  const before = clock();
  weekdays(text);
  assert.ok(clock() - before < 1500);
});
