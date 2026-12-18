import { test } from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";
import { compileGlossary } from "./glossary.mjs";

const chains = (text, mode = "redakcja", genre = "doc", options) =>
  lint(text, genre, mode, options).hits.filter(h => h.id === "CIAG-ODCZASOWNIKOWY");

for (const [text, frag, line, column, words] of [
  ["Masz 7 dni od otrzymania potwierdzenia złożenia skargi.", "otrzymania potwierdzenia złożenia", 1, 15, 3],
  ["Po otrzymaniu zgłoszenia wystąpienia z wnioskiem.", "otrzymaniu zgłoszenia wystąpienia", 1, 4, 3],
  ["Celem jest monitorowanie przestrzegania stosowania zasad.", "monitorowanie przestrzegania stosowania", 1, 12, 3],
  ["Poczekaj na potwierdzenie otrzymania\noświadczenia odstąpienia od umowy.", "potwierdzenie otrzymania oświadczenia odstąpienia", 1, 13, 4],
  ["Wydanie zaświadczenia wymaga uprzedniego dokonania potwierdzenia przyjęcia wniosku.", "dokonania potwierdzenia przyjęcia", 1, 42, 3],
  ["Złożenie wniosku po upływie terminu wszczęcia postępowania wyjaśnienia nie wstrzymuje.", "wszczęcia postępowania wyjaśnienia", 1, 37, 3],
  ["- Termin liczy się od doręczenia wezwania zajęcia.", "doręczenia wezwania zajęcia", 1, 23, 3],
]) {
  test("Ciąg rzeczowników odczasownikowych: " + frag, () => {
    for (const mode of ["redakcja", "audyt"]) for (const genre of ["doc", "ui"]) {
      assert.deepEqual(chains(text, mode, genre), [
        { line, column, id: "CIAG-ODCZASOWNIKOWY", cls: "STYL", frag, words },
      ]);
    }
    assert.deepEqual(chains(text, "korekta"), []);
    assert.deepEqual(chains(text, "redakcja", "legal"), []);
    assert.deepEqual(chains(text, "redakcja", "science"), []);
  });
}

for (const text of [
  "Masz 7 dni od otrzymania potwierdzenia.",
  "Kuchnia Hiszpania dnia mienia życia.",
  "Termin otrzymania, potwierdzenia, złożenia i zwrotu.",
  "Masz czas do otrzymania potwierdzenia Złożenia.",
  "Wpisz „otrzymania potwierdzenia złożenia” w pole.",
  "Uruchom `otrzymania potwierdzenia złożenia` w konsoli.",
  "Termin otrzymania potwierdzenia\n\nzłożenia skargi.",
  "Termin otrzymania potwierdzenia\n- złożenia skargi.",
  "Termin otrzymania potwierdzenia\n# złożenia skargi",
  "| otrzymania | potwierdzenia | złożenia |",
  "Termin otrzymania potwierdzenia.\nzłożenia skargi.",
  "Dane: otrzymania   potwierdzenia złożenia\nkolejne",
  "Liczba 1 otrzymania 2 potwierdzenia 3 złożenia.",
  "Na podstawie art. 5 ust. 2 przyjęcia wniosku.",
]) {
  test("Bez ciągu rzeczowników odczasownikowych: " + JSON.stringify(text), () => {
    assert.deepEqual(chains(text, "audyt"), []);
  });
}

test("Ciąg pomija słowa ze słownika projektu", () => {
  const text = "Masz 7 dni od otrzymania potwierdzenia złożenia skargi.";
  const glossary = compileGlossary([{ term: "potwierdzenia złożenia" }]);
  assert.deepEqual(chains(text, "redakcja", "doc", { glossary }), []);
});
