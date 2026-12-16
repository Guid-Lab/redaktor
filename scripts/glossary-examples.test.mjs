import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { compileGlossary } from "./glossary.mjs";
import { htmlReport } from "./review-doc.mjs";

const glossary = compileGlossary([{ term: "Plan roczny", forms: ["Planu rocznego"], avoid: ["PlanRoczny"] }]);
const compare = (a, b) => audit(a.join("\r\n"), b.join("\n"), { glossary });
const stable = ["Zobacz Plan roczny.", "Wykaz dotyczy Planu rocznego."];
for (const sep of [" ", "\u00a0", "\n", " \n  "]) {
  const frag = "Plan" + sep + "roczny";
  const changed = "🌿 Cel · " + frag;
  for (const move of [false, true]) {
    const more = [...stable, changed];
    const less = ["Wstęp.", ...(move ? stable.slice().reverse() : stable), "🌿 Cel · Plan"];
    for (const side of ["before", "after"]) {
      test("pojedyncze wystąpienie bez pary " + side + " " + move + " " + JSON.stringify(sep), () => {
        const r = side === "before" ? compare(more, less) : compare(less, more);
        const risk = r.changes.find((c) => c.id === "TERMIN-CHRONIONY");
        assert.equal(risk.unmatched, side);
        assert.equal(risk[side].line, 3);
        assert.equal(risk[side].column, 9);
        assert.equal(risk[side].frag, frag);
        assert.equal(risk[side].endLine, sep.includes("\n") ? 4 : undefined);
        for (const output of [reportAudit(r), htmlReport(reportAudit(r))]) {
          assert.match(output, side === "before" ? /Bez pary w oryginale 3:9/u : /Bez pary w wyniku 3:9/u);
          assert.doesNotMatch(output, /1:8 „Plan roczny”/u);
        }
      });
    }
  }
}
test("kolejny odradzany zapis", () => {
  const first = "Wybierz PlanRoczny";
  const risk = compare([first], [first, "Otwórz PlanRoczny"]).changes.find((c) => c.term);
  assert.deepEqual(
    [risk.id, risk.unmatched, risk.after.line, risk.counts],
    ["ZAPIS-SLOWNIKA", "after", 2, [1, 2]],
  );
  assert.ok(!compare([first, first], [first]).changes.some((c) => c.term));
});
const [x, y] = stable;
const z = "Wybierz Plan roczny.";
for (const [i, [before, after]] of [
  [
    [x, y, y],
    [x, y],
  ],
  [[x, y, z], [x]],
  [[x, y], [z]],
  [[x, y], ["Zobacz Plan\nroczny."]],
  [[x + " " + y], [x]],
  [[x, y], ["Zobacz Plan roczny?"]],
  [
    [x, y, "A".repeat(600) + " Plan roczny."],
    [x, y],
  ],
  [[x, y], []],
].entries())
  test("przybliżony przykład bez jednoznacznego miejsca " + i, () => {
    for (const r of [compare(before, after), compare(after, before)]) {
      const risk = r.changes.find((c) => c.id === "TERMIN-CHRONIONY");
      assert.ok(risk);
      assert.equal(risk.unmatched, undefined);
      assert.doesNotMatch(reportAudit(r), /Bez pary w/u);
    }
  });
test("dwa identyczne wpisy po obu stronach nie przesłaniają trzeciego", () => {
  const r = compare([x, x, y], [x, x]);
  const risk = r.changes.find((c) => c.term);
  assert.equal(risk.unmatched, "before");
  assert.equal(risk.before.line, 3);
});
