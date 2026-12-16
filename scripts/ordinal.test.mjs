import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";

const names = ["wstęp", "bezpłatny parking", "nocleg", "bilet powrotny", "wynajem sprzętu"];
const ordinals = ["pierwszej", "drugiej", "trzeciej", "czwartej", "piątej"];
function render(order, n, marker = "tylko", gap = "\n", prefix = "") {
  return [
    "Zapewniamy:",
    ...order.map((name, i) => i + 1 + ". " + name + (i === order.length - 1 ? "." : ";")),
    prefix + "Opłata dotyczy " + marker + " " + ordinals[n] + " pozycji z powyższej listy.",
  ].join(gap);
}
for (const n of [2, 3, 4, 5])
  for (const marker of ["tylko", "wyłącznie", "jedynie"]) {
    const items = names.slice(0, n);
    const x = render(items, 0, marker, "\r\n", "Zapłać w kasie. ");
    const reversed = items.slice().reverse();
    const y = render(reversed, 0, marker, "\n\n", "Zapłać w kasie.\n\n");
    const stable = render(reversed, n - 1, marker, "\n", "Zapłać w kasie. ");
    test("jawne odwołanie do pozycji " + n + " " + marker, () => {
      const r = audit(x, y);
      assert.deepEqual(
        r.changes.map((c) => c.id),
        ["ZAKRES-WYLICZENIA"],
      );
      const change = r.changes[0];
      assert.equal(change.previousBefore.frag, "1. wstęp;");
      assert.equal(change.previousAfter.frag, "1. " + items.at(-1) + ";");
      assert.equal(change.before.line, n + 2);
      assert.equal(change.after.line, 2 * n + 5);
      assert.ok(reportAudit(r).includes(items.at(-1)));
      assert.deepEqual(
        audit(y, x).changes.map((c) => c.id),
        ["ZAKRES-WYLICZENIA"],
      );
      assert.deepEqual(audit(x, stable).changes, []);
      assert.deepEqual(audit(stable, x).changes, []);
    });
  }
const pair = names.slice(0, 2);
const original = render(pair, 0);
const reordered = render(pair.slice().reverse(), 1);
for (const [label, transform] of [
  ["inna lista", (x) => x.replace("powyższej", "następnej")],
  ["brak odniesienia", (x) => x.replace(" z powyższej listy", "")],
  ["inny numer", (x) => x.replace("1.", "7.")],
  ["dwa wiersze przerwy", (x) => x.replace(";\n", ";\n\n\n")],
  ["podpunkt", (x) => x.replace("2.", "  2.")],
  ["dwa wykazy", (x) => original + "\n" + x],
  ["powtórka", (x) => x.replace("bezpłatny parking", "Wstęp")],
  ["alternatywa", (x) => x.replace("wstęp", "wstęp lub przejazd")],
  ["zastrzeżenie", (x) => x.replace("wstęp", "wstęp oprócz niedziel")],
  ["odrębne dopowiedzenie", (x) => x + "\nZasady określa regulamin."],
  [
    "za długi wykaz",
    (x) => x.replace("Opłata", "3. telewizja,\n4. opieka,\n5. posiłki,\n6. transport.\nOpłata"),
  ],
])
  test("zachowaj ogólny sygnał przy zmianie liczebnika, " + label, () => {
    const r = audit(transform(original), transform(reordered));
    assert.ok(r.changes.some((c) => c.id === "ZAKRES-TYLKO"));
    assert.ok(!r.changes.some((c) => c.id === "ZAKRES-WYLICZENIA"));
  });
for (const [label, s] of [
  ["cytat", "„" + original + "”"],
  ["kod", "```\n" + original + "\n```"],
])
  test("nie wskazuj treści pozycji, " + label, () => {
    assert.ok(!audit(s, s.replace("pierwszej", "drugiej")).changes.some((c) => c.id === "ZAKRES-WYLICZENIA"));
  });
