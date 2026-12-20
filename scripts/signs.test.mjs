import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { plainSigns } from "./signs.mjs";
import { clock } from "./cpu-clock.mjs";

const run = (a, b, markdown) => audit(a, b, markdown && { markdown: [true, true] }).changes;
const ids = (a, b, markdown) => [...new Set(run(a, b, markdown).map(x => x.id))].sort().join(",");
const name = (text) => text.replaceAll("\n", " ⏎ ");

const same = [
  ["Rano było –5°C.", "Rano było -5°C."],
  ["Rano było −5°C.", "Rano było –5°C."],
  ["Rano było −5 °C.", "Rano było minus 5°C."],
  ["Rano było minus pięć stopni.", "Rano było –5 stopni."],
  ["Rano było 5 stopni poniżej zera.", "Rano było –5 stopni."],
  ["Rano było 5 stopni mrozu.", "Rano było minus pięć stopni."],
  ["Rano było pięć stopni mrozu.", "Rano było 5 stopni poniżej zera."],
  ["Było dwadzieścia pięć stopni mrozu.", "Było –25 stopni."],
  ["Było od 5 do 10 stopni mrozu.", "Było od 5 do 10 stopni poniżej zera."],
  ["Było od 5 do 10 stopni mrozu.", "Było od –5 do –10 stopni."],
  ["Było 5–10 stopni mrozu.", "Było 5–10 stopni poniżej zera."],
  ["Będzie kilka stopni mrozu.", "Będzie kilka stopni poniżej zera."],
  ["Będzie kilka stopni mrozu.", "Będzie minus kilka stopni."],
  ["Spadek do kilku stopni mrozu.", "Spadek do paru stopni poniżej zera."],
  ["Od kilku do kilkunastu stopni mrozu.", "Od kilku do kilkunastu stopni poniżej zera."],
  ["W dzień 5 stopni ciepła.", "W dzień 5 stopni powyżej zera."],
  ["W dzień kilka stopni ciepła.", "W dzień kilka stopni powyżej zera."],
  ["Jest 5°C powyżej zera.", "Jest 5°C."],
  ["Jest 5 stopni powyżej\nzera.", "Jest 5 stopni."],
  ["Temperatura spadła do minus dziesięciu stopni.", "Temperatura spadła do –10 stopni."],
  ["Będzie +5°C.", "Będzie 5°C."],
  ["Będzie plus pięć stopni.", "Będzie +5 stopni."],
  ["Przechowuj w temp. od -18 do -20 °C.", "Przechowuj w temp. od –18 do –20 °C."],
  ["Saldo spadło do −1 200 zł.", "Saldo spadło do -1200 zł."],
  ["Zmiana wyniosła –3,5%.", "Zmiana wyniosła minus 3,5%."],
  ["Ma minus jeden punkt.", "Ma –1 punkt."],
  ["Piętro –1 to garaż.", "Piętro -1 to garaż."],
  ["Tolerancja wynosi +/-5 mm.", "Tolerancja wynosi ±5 mm."],
  ["Tolerancja wynosi +/– 5 mm.", "Tolerancja wynosi plus minus 5 mm."],
  ["Tolerancja wynosi plus-minus 5 mm.", "Tolerancja wynosi ±5 mm."],
  ["Kawa –8 zł.", "Kawa – 8 zł."],
  ["Zadzwoń pod nr 22 555–12–34.", "Zadzwoń pod nr 22 555-12-34."],
  ["Rok szkolny 2025–2026 trwa.", "Rok szkolny 2025-2026 trwa."],
  ["Wynik 3–2 ustalono po przerwie.", "Wynik 3-2 ustalono po przerwie."],
  ["Plusy i minusy rozwiązania.", "Minusy i plusy rozwiązania."],
  ["Temperatura wynosi minus\n5 stopni.", "Temperatura wynosi –5 stopni."],
  ["Temperatura wynosi minus\npięć stopni.", "Temperatura wynosi –5 stopni."],
  ["Temperatura wynosi 5\nstopni poniżej zera.", "Temperatura wynosi –5 stopni."],
  ["Temperatura wynosi 5 stopni\nponiżej zera.", "Temperatura wynosi –5 stopni."],
  ["Temperatura wynosi 5 stopni poniżej\nzera.", "Temperatura wynosi –5 stopni."],
  ["Tolerancja wynosi plus\nminus 5 mm.", "Tolerancja wynosi ±5 mm."],
];
for (const [a, b] of same) for (const [x, y] of [[a, b], [b, a]])
  test(`bez alarmu: ${name(x)} → ${name(y)}`, () => {
    assert.equal(ids(x, y), "");
    assert.equal(ids(x, y, true), "");
  });

const changed = [
  ["Rano było –5°C.", "Rano było 5°C.", "MIARA"],
  ["Rano było −5°C.", "Rano było 5°C.", "MIARA"],
  ["Rano było minus pięć stopni.", "Rano było pięć stopni.", "MIARA"],
  ["Rano było minus 5 stopni.", "Rano było 5 stopni.", "MIARA"],
  ["Rano było 5 stopni mrozu.", "Rano było 5 stopni.", "MIARA"],
  ["Rano było 5 stopni poniżej zera.", "Rano było 5 stopni powyżej zera.", "MIARA"],
  ["Było 5–10 stopni mrozu.", "Było 5–10 stopni.", "MIARA"],
  ["Było od 5 do 10 stopni mrozu.", "Było od 5 do 10 stopni.", "MIARA"],
  ["Będzie kilka stopni mrozu.", "Będzie kilka stopni.", "MIARA"],
  ["Będzie kilka stopni mrozu.", "Będzie kilka stopni ciepła.", "MIARA"],
  ["Będzie minus kilka stopni.", "Będzie kilka stopni.", "MIARA"],
  ["Nocą kilkanaście stopni mrozu.", "Nocą kilkanaście stopni.", "MIARA"],
  ["Było 5 stopni ciepła.", "Było 5 stopni mrozu.", "MIARA"],
  ["Jest o 5 stopni powyżej normy.", "Jest o 5 stopni.", "GRANICA"],
  ["Od kilku do kilkunastu stopni mrozu.", "Od kilku do kilkunastu stopni.", "MIARA"],
  ["Saldo wynosi –200 zł.", "Saldo wynosi 200 zł.", "KWOTA"],
  ["Saldo wynosi minus 200 zł.", "Saldo wynosi 200 zł.", "KWOTA"],
  ["Saldo wynosi minus\ndwieście zł.", "Saldo wynosi dwieście zł.", "KWOTA"],
  ["Zmiana wyniosła –3,5%.", "Zmiana wyniosła 3,5%.", "PROCENT"],
  ["Zmiana wyniosła +3,5%.", "Zmiana wyniosła –3,5%.", "PROCENT"],
  ["Piętro –1 to garaż.", "Piętro 1 to garaż.", "LICZBA"],
  ["Tolerancja wynosi ±5 mm.", "Tolerancja wynosi 5 mm.", "MIARA"],
  ["Tolerancja wynosi ±5 mm.", "Tolerancja wynosi +5 mm.", "MIARA"],
  ["Tolerancja wynosi +/-5 mm.", "Tolerancja wynosi -5 mm.", "MIARA"],
];
for (const [a, b, id] of changed) for (const [x, y] of [[a, b], [b, a]])
  test(`${id}: ${name(x)} → ${name(y)}`, () => {
    assert.ok(ids(x, y).split(",").includes(id), ids(x, y));
    assert.ok(ids(x, y, true).split(",").includes(id), ids(x, y, true));
  });

const literal = ["Cena spadła z 10 zł –20 zł to za mało.", "Czynne 8 –16.", "Działanie 10 minus 5.", "Plusy i minusy.", "Kod `minus 5` i „minus pięć” w cytacie.",
  "```\nminus 5\n```", "Wynik 3–2.", "Lata 2025–2026.", "minus\n\npięć"];
for (const text of literal) test(`zostaje bez zmian: ${name(text)}`, () => assert.equal(plainSigns(text, "").text, text));

test("wynik pokazuje zapis autora i jego miejsce", () => {
  const places = [
    ["Rano było minus pięć stopni, a potem deszcz.", "Rano było minus sześć stopni, a potem deszcz.", ["minus pięć stopni", 1, 11], ["minus sześć stopni", 1, 11]],
    ["Było 😀 5 stopni poniżej zera.", "Było 😀 7 stopni mrozu.", ["5 stopni poniżej zera", 1, 8], ["7 stopni mrozu", 1, 8]],
    ["Saldo wynosi minus\npięć zł.", "Saldo wynosi pięć zł.", ["minus\npięć zł", 1, 14], ["pięć zł", 1, 14]],
    ["Tolerancja plus minus 5 mm.", "Tolerancja 5 mm.", ["plus minus 5 mm", 1, 12], ["5 mm", 1, 12]],
  ];
  for (const [a, b, ...sides] of places) {
    const [change] = run(a, b);
    for (const [i, side] of ["before", "after"].entries())
      assert.deepEqual([change[side].frag, change[side].line, change[side].column], sides[i]);
  }
});

test("liczba wierszy się nie zmienia", () => {
  for (const [a, b] of same) assert.equal(plainSigns(a, b).text.split("\n").length, a.split("\n").length);
});

test("komórka tabeli bez minusa daje alarm", () => {
  const table = (x) => `| Miasto | Temp. |\n|---|---|\n| Łódź | ${x} |`;
  assert.match(ids(table("–5°C"), table("5°C"), true), /KOMORKA-TABELI/u);
});

test("bardzo długi wiersz nie zatrzymuje audytu", () => {
  for (const part of ["minus pięć stopni ", "od –5 do –3 stopni mrozu ", "plus minus 5 mm ", "–5 "]) {
    const text = part.repeat(3000), start = clock();
    plainSigns(text, text);
    assert.ok(clock() - start < 3000, part);
  }
});
