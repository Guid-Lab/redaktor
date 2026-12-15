import { test } from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const scan = (text, mode = "korekta") =>
  lint(text, "doc", mode).hits.filter(h => h.id === "RJP-ZLOZENIE");

for (const form of [
  "wielo-liniową", "Dwu‐języcznej", "CZTERO‑ETAPOWYCH", "jedno-osobowemu",
  "trzy-wierszowymi", "wielo-stronicowego", "dwu-tomowym",
]) {
  test("Sprawdzenie zapisu " + form, () => {
    for (const mode of ["korekta", "audyt", "redakcja"]) {
      assert.deepEqual(scan("Tekst.\nOpis " + form + ".", mode), [
        { line: 2, column: 6, id: "RJP-ZLOZENIE", cls: "SPRAWDŹ", frag: form },
      ]);
    }
  });
}
for (const text of [
  "Opis wieloliniowy, dwuetapowy i dwujęzyczny.",
  "Jedno- i wieloetapowe, 3-liniowe i 2-tomowe.",
  "Wariant polsko-angielski i żółto-czerwony.",
  "test_dwu-etapowy jedno-osobowyX przed-wielo-liniowy wielo-liniowy-test",
  "„Dwu-języczny” i `wielo-liniowy`.",
  "https://example.org/wielo-liniowy",
  "```txt\ntrzy-wierszowy\n```",
]) {
  test("Bez sygnału o złożeniu w " + JSON.stringify(text), () => {
    assert.deepEqual(scan(text), []);
  });
}
