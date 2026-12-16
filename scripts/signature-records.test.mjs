import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";

const records = [
  "Inspektor podpisał raport nr R-4/2025.",
  "Kierowniczka potwierdziła podpis na raporcie nr R-4/2025.",
  "Dyrektor podpisał raport nr R-4/2026.",
  "Sekretarz potwierdził podpis na raporcie nr R-4/2026.",
];
const original = records.join("\n");
for (const [a, b] of [
  ["4", "5"],
  ["T-4", "W-4"],
  ["4/25", "4/26"],
  ["R-4/2025", "R-4/2026"],
]) {
  const lines = records.map((s, i) => s.replace(/R-4\/202[56]/u, i < 2 ? a : b));
  for (const [i, id] of [
    [0, "PODPIS"],
    [1, "POTWIERDZENIE-PODPISU"],
  ]) {
    test("dwa różne dokumenty " + a + " i " + b + " " + id, () => {
      const x = lines.join("\r\n");
      const flipped = lines.slice().reverse();
      assert.deepEqual(audit(x, flipped.join(" ")).changes, []);
      const changed = lines.slice();
      for (const k of [i, i + 2])
        changed[k] = lines[(k + 2) % 4].split(" nr ")[0] + " nr " + lines[k].split(" nr ")[1];
      const y = changed.slice().reverse().join(" ");
      const r = audit(x, y);
      assert.deepEqual(
        r.changes.map((c) => [c.id, c.before.line, c.before.frag, c.after.frag]),
        [i, i + 2].map((k) => [id, k + 1, lines[k], changed[k]]),
      );
      assert.equal(r.changes[0].after.column, y.indexOf(changed[i]) + 1);
      assert.deepEqual(
        audit(y, x).changes.map((c) => c.id),
        [id, id],
      );
      assert.match(reportAudit(r), i ? /kto potwierdził/iu : /kto podpisał/iu);
    });
  }
}
const pair = records.slice(0, 2).join(" ");
test("obie czynności wykonuje ktoś inny", () => {
  const edited = pair
    .replace("Inspektor podpisał", "Rada podpisała")
    .replace("Kierowniczka potwierdziła", "Zarząd potwierdził");
  assert.deepEqual(
    audit(pair, edited).changes.map((c) => c.id),
    ["PODPIS", "POTWIERDZENIE-PODPISU"],
  );
});
for (const text of [
  original.replaceAll("R-4/2026", "R-4/2025"),
  original + "\n" + records[0],
  original.replace("Kierowniczka", "Ona"),
  original.replace("potwierdziła", "nie potwierdziła"),
  original.replace("potwierdziła", "potwierdził"),
  original.replace("na raporcie", "na aneksie"),
  original.replace("Kierowniczka", "Kierowniczka szkoły"),
  original.replace("R-4", "r-4"),
  original.replace("podpisał", "ma podpisać"),
  original.replace("podpisał", "podpisał też"),
  original.replace("Inspektor", "Inspektor i audytor"),
  original.replace("2025.", "2025?"),
  original.replace(
    "Kierowniczka potwierdziła podpis na raporcie",
    "Odnotowano potwierdzenie podpisania raportu przez kierowniczkę",
  ),
  "„" + original + "”",
  "```\n" + original + "\n```",
  "Rejestr zachodni\n" + original,
  records[1],
  records[3],
])
  test("niepełny lub niejednoznaczny zapis " + text.slice(0, 65), () => {
    const edited = text.replace("Sekretarz", "Prezes").replace("Kierowniczka", "Dyrektorka");
    for (const r of [audit(text, edited), audit(edited, text)])
      assert.ok(!r.changes.some((c) => c.id === "POTWIERDZENIE-PODPISU"));
  });
test("zmiana oznaczenia nadal widoczna", () => {
  assert.ok(audit(original, original.replaceAll("2025", "2030")).changes.some((c) => c.id === "LICZBA"));
});
test("odstępy w zapisie ról, ta sama liczba w dwóch typach dokumentów", () => {
  const x = pair + "\n\n" + pair.replace("raport nr", "dokument nr").replace("raporcie", "dokumencie");
  const y = x.replace("Kierowniczka", "Referentka").replaceAll(" ", "\u00a0");
  const changes = audit(x, y).changes;
  assert.deepEqual(changes.map(c => c.id), ["POTWIERDZENIE-PODPISU"]);
  assert.equal(changes[0].after.column, y.indexOf("Referentka") + 1);
});
