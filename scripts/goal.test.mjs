import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const candidates = (text) => lint(text).hits.filter((h) => h.id === "KALKA/wata" && /^celem$/iu.test(h.frag));
for (const [description, goal] of [
  ["badania", "jest ustalenie przyczyny."],
  ["zadania", "było zdobycie punktu."],
  ["wydarzenia", "była wymiana doświadczeń."],
  ["ćwiczenia", "był pomiar odległości."],
  ["szkolenia", "będzie nauka obsługi kasy."],
  ["spotkania", "jest omówienie harmonogramu."],
]) {
  for (const gap of [" ", "\u00a0", "\n", "\n  "])
    test("opis celu " + description + " " + JSON.stringify(gap), () => {
      const phrase = "Celem " + description + gap + goal;
      assert.deepEqual(candidates(phrase), []);
      assert.deepEqual(candidates("Rozmowa była" + gap + "celem " + description + "."), []);
    });
}
for (const text of [
  "Celem badania zgłoszeń zaproszono ekspertkę.",
  "Celem zebrania podpisów wyznaczono termin.",
  "Celem przedstawienia jest tu delegacja.",
  "Celem zadania pytania podniósł rękę.",
  "Celem badania jest wymagana zgoda.",
  "Celem szkolenia jest organizowane spotkanie.",
  "W biurze jest celem przedstawienia dokumentacji.",
  "Celem badania\n\njest analiza zmian.",
  "Celem badania  \njest analiza zmian.",
  "Celem badania\n- jest analiza zmian.",
  "Celem badania\n# Jest analiza zmian.",
  "Celem badania\n| jest analiza zmian |",
  "Celem badania\n    jest analiza zmian.",
])
  test("zachowaj wskazówkę stylu " + JSON.stringify(text), () => {
    assert.equal(candidates(text).length, 1);
  });
test("dwie funkcje słowa w jednym wierszu", () => {
  const text = "Celem szkolenia jest nauka pisania. Przyszliśmy celem omówienia tematu.";
  assert.deepEqual(
    candidates(text).map((h) => [h.line, h.column, h.cls]),
    [[1, text.lastIndexOf("celem") + 1, "STYL"]],
  );
});
for (const text of [
  "Celem podjęcia decyzji była poprawa jakości.",
  "Celem pominięcia etapu w tym procesie jest oszczędność czasu.",
  "Celem odbycia stażu było nabycie doświadczenia.",
  "Celem przyjęcia zgłoszenia był kontakt z autorką.",
])
  test("nie rozszerzaj wzorca na same końcówki " + text, () => {
    assert.deepEqual(candidates(text), []);
  });
