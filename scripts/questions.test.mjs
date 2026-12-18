import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const run = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes;
const questions = (x, y, markdown) => run(x, y, markdown).filter(c => c.id === "PYTANIE");

// Pytanie zamienione w stwierdzenie i odwrotnie.
for (const [a, b, before, after] of [
  ["Czy trzeba podpisać umowę?", "Trzeba podpisać umowę.", "Czy trzeba podpisać umowę?", "Trzeba podpisać umowę."],
  ["Czy klient musi złożyć wniosek?", "Klient musi złożyć wniosek.", "Czy klient musi złożyć wniosek?", "Klient musi złożyć wniosek."],
  ["Czy umowa jest ważna?", "Umowa jest ważna.", "Czy umowa jest ważna?", "Umowa jest ważna."],
  ["Umowa jest ważna.", "Czy umowa jest ważna?", "Umowa jest ważna.", "Czy umowa jest ważna?"],
  ["Witamy. Czy sklep jest otwarty w sobotę?", "Witamy. Sklep jest otwarty w sobotę.", "Czy sklep jest otwarty w sobotę?", "Sklep jest otwarty w sobotę."],
  ["Czy firma zapłaciła fakturę?", "Firma zapłaciła fakturę!", "Czy firma zapłaciła fakturę?", "Firma zapłaciła fakturę!"],
  ["Czy można zwrócić towar? Napisz do nas.", "Można zwrócić towar. Napisz do nas.", "Czy można zwrócić towar?", "Można zwrócić towar."],
  ["Sąd przyjął skargę?", "Sąd przyjął skargę.", "Sąd przyjął skargę?", "Sąd przyjął skargę."],
  ["- Czy dostawa jest bezpłatna?", "- Dostawa jest bezpłatna.", "Czy dostawa jest bezpłatna?", "Dostawa jest bezpłatna."],
  ["Czy umowa jest ważna? Nie.", "Umowa jest ważna.", "Czy umowa jest ważna?", "Umowa jest ważna."],
]) {
  test(`pytanie i stwierdzenie: ${a} → ${b}`, () => {
    const found = questions(a, b);
    assert.equal(found.length, 1, JSON.stringify(run(a, b)));
    assert.equal(found[0].before.frag, before);
    assert.equal(found[0].after.frag, after);
  });
}

// Bez alarmu: pytanie zostało, stwierdzenie stało już obok pytania, odpowiedź „Tak”, pytanie z „jak”, „kto” i podobnymi.
for (const [a, b] of [
  ["Czy trzeba podpisać umowę?", "Czy należy podpisać umowę?"],
  ["Czy umowa jest ważna? Umowa jest ważna.", "Umowa jest ważna."],
  ["Czy umowa jest ważna? Tak, umowa jest ważna.", "Czy umowa jest ważna? Tak, jest ważna."],
  ["Czy umowa jest ważna? Tak.", "Umowa jest ważna."],
  ["Czy trzeba podpisać umowę?", "Trzeba podpisać umowę?"],
  ["Jak złożyć wniosek?", "Jak złożyć wniosek"],
  ["Kto podpisuje umowę?", "Kto podpisuje umowę."],
  ["Trzeba podpisać umowę. Czy masz pytania?", "Trzeba podpisać umowę. Masz pytania?"],
  ["Nie wiem, czy umowa jest ważna.", "Nie wiem, czy umowa jest ważna?"],
  ["Klient zapytał: „Czy umowa jest ważna?”", "Klient zapytał, czy umowa jest ważna."],
]) {
  test(`bez alarmu pytania: ${a} → ${b}`, () => {
    assert.deepEqual(questions(a, b), [], JSON.stringify(run(a, b)));
  });
}
