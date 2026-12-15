import { test } from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const doubles = (text, mode = "audyt", genre = "doc") =>
  lint(text, genre, mode).hits.filter(h => h.id === "PODWOJNE-SLOWO");

for (const [text, frag, column] of [
  ["Wyślij dokumenty\ndokumenty pocztą.", "dokumenty", 1],
  ["Zapisz wniosek \r\n  wniosek jutro.", "wniosek", 3],
  ["Wskaż dojazd do Łodzi\nŁodzi.", "Łodzi", 1],
  ["Skontroluj treść\n" + "treść".normalize("NFD") + " umowy.", "treść".normalize("NFD"), 1],
  ["Prześlij e-mail\ne-mail teraz.", "e-mail", 1],
]) {
  test("Powtórzenie przy łamaniu wiersza: " + frag, () => {
    for (const mode of ["audyt", "redakcja"]) for (const genre of ["doc", "science", "legal"]) {
      assert.deepEqual(doubles(text, mode, genre), [
        { line: 2, column, id: "PODWOJNE-SLOWO", cls: "STYL", frag, previousLine: 1 },
      ]);
    }
    assert.deepEqual(doubles(text, "korekta"), []);
  });
}

for (const text of [
  "Tekst raport.\nraport", "Nowe produkty\nProdukty oferujemy od dziś.",
  "Oferta\nOferta dla firm", "Nazwa ISO\nISO 9001", "Numer   dane\ndane z pliku",
  "Dane produktu\nproduktu   dane", "Plik .zip\nzip", "Cena\tkoszt\nkoszt",
  "5.2. Budżet\nBudżet roczny", "Raport.\nRaport", "Zobacz Raport\n\nRaport", "Zobacz Raport\n...\nRaport", "Zobacz Raport  \nRaport",
  "Zobacz Raport\n  # Raport", "# Zobacz Raport\nRaport", "- Zobacz Raport\nRaport", "Zobacz Raport\n1. Raport",
  "Dokument | Raport\nRaport | Opis", "Zobacz Raport\n> Raport", "Zobacz Raport\n    Raport",
  "Zobacz Raport\n`Raport`", "Zobacz Raport\n„Raport”", "Zobacz Raport\nhttps://example.org/Raport",
  "Zobacz Raport\n```\nRaport\n```", "To tuż\ntuż", "Zobacz Raport\nRaport_2", "Zobacz X2plik\nplik",
]) test("Granica bez podwojenia: " + JSON.stringify(text), () => assert.deepEqual(doubles(text), []));

test("Nie gubi drugiego powtórzenia w tym samym wierszu", () => {
  assert.deepEqual(doubles("Wiesz jak\njak jak").map(h => h.column), [1, 5]);
});

for (const mark of ["•", "a)", "B)"]) {
  test("granice punktów "+mark,()=>{
    assert.deepEqual(doubles(mark+" wybierz język\njęzyk polski"),[]);
    assert.equal(doubles(mark+" wybierz język język polski").length,1);
    const text = mark+" Sprawdź numer przesyłki\n\n"+mark+" Sprawdź numer przesyłki";
    assert.deepEqual(lint(text,"doc","audyt").hits.filter(h=>h.id.startsWith("POWTORZ")),[]);
  });
}
