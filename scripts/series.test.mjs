import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";

const series = (x, y) => audit(x, y).changes.filter((c) => c.id === "OZNACZENIE-DOKUMENTU");
for (const noun of ["umowę", "wniosek", "raport", "pismo", "protokół"]) {
  for (const [a, b] of [
    ["WK-", "W-"],
    ["ŁD-", "LD-"],
    ["Ś-", ""],
    ["", "ABC-"],
  ]) {
    const x = "Przesłano " + noun + " nr " + a + "008/2026.";
    const y = "Przesłano " + noun + " nr " + b + "008/2026.";
    test("oznaczenie " + noun + " " + a + " " + b, () => {
      for (const [left, right] of [
        [x, y],
        [y, x],
      ]) {
        const r = audit("📬 Wysłano kopię. " + left, "\n  " + right.replaceAll(" ", "\u00a0"));
        const [c] = r.changes.filter((c) => c.id === "OZNACZENIE-DOKUMENTU");
        assert.deepEqual(c.before, { line: 1, column: [..."📬 Wysłano kopię. "].length + 1, frag: left });
        assert.deepEqual(c.after, { line: 2, column: 3, frag: right.replaceAll(" ", "\u00a0") });
        assert.match(reportAudit(r), /zmiana liter przed numerem/u);
      }
    });
  }
}
test("zmiana czynności przypisanej do serii po przestawieniu zdań", () => {
  const x = "Wydano decyzję nr Z-5. Cofnięto decyzję nr R-5.";
  const y = "Cofnięto decyzję nr Z-5. Wydano decyzję nr R-5.";
  assert.deepEqual(
    series(x, y).map((c) => [c.before.frag, c.after.frag]),
    [
      ["Wydano decyzję nr Z-5.", "Wydano decyzję nr R-5."],
      ["Cofnięto decyzję nr R-5.", "Cofnięto decyzję nr Z-5."],
    ],
  );
  assert.deepEqual(audit(x, "Cofnięto decyzję nr R-5. Wydano decyzję nr Z-5.").changes, []);
});
const item = "Dyrektor podpisał aneks nr Z-8/25.";
const other = item.replace("Z-", "K-");
for (const [a, b] of [
  [item, other.replace("25.", "26.")],
  [item, other.replace("-8", "-08")],
  [item, other.replace("aneks", "protokół")],
  [item, other.replace("Dyrektor", "Sekretarz")],
  [item, other.replace("podpisał", "sporządził")],
  [item, other.replace(".", "?")],
  [item, other.replace(" nr ", "\n\nnr ")],
  [item + " " + other, other + " " + item],
  [item + " " + item, other],
  ["„" + item + "”", "„" + other + "”"],
  ["`" + item + "`", "`" + other + "`"],
  ["> " + item, "> " + other],
  [item.replace("aneks", "formularz testowy"), other.replace("aneks", "formularz testowy")],
])
  test("bez przypisania różnicy do serii " + b, () => {
    assert.deepEqual(series(a, b), []);
    assert.deepEqual(series(b, a), []);
  });
test("polska litera w numerze przy podpisie i potwierdzeniu", () => {
  const x = "Prezes podpisał aneks nr Ł-5. Skarbnik potwierdził podpis na aneksie nr Ł-5.";
  const y = x.replace("Skarbnik", "Inspektor");
  assert.deepEqual(
    audit(x, y).changes.map((c) => c.id),
    ["POTWIERDZENIE-PODPISU"],
  );
  assert.deepEqual(
    audit(x, x.replaceAll("Ł-", "L-")).changes.map((c) => c.id),
    ["OZNACZENIE-DOKUMENTU", "OZNACZENIE-DOKUMENTU"],
  );
});

for (const h of ["-", "‐", "‑"]) {
  test("łącznik w oznaczeniu i w treści dowodu " + h, () => {
    const x = item.replace("-", h);
    const y = other.replace("-", "‑");
    const [change] = series(x, y);
    assert.equal(change.before.frag, x);
    assert.equal(change.after.frag, y);
    assert.deepEqual(series(x, item), []);
    const confirm = "Prezes potwierdził podpis na aneksie nr Z-8/25.";
    const a = x + " " + confirm;
    const b = confirm.replace("-", h) + " " + item.replace("Dyrektor", "Skarbnik");
    assert.deepEqual(audit(a, b).changes.map(c => c.id), ["PODPIS"]);
  });
}
for (const h of ["‐", "‑", "–", "−", "/"]) {
  test("nie paruj przy podobnym numerze " + h, () => {
    const extra = " " + item.replace("-", h);
    assert.deepEqual(series(item + extra, other + extra), []);
    assert.deepEqual(series(other + extra, item + extra), []);
    if (["–", "−", "/"].includes(h)) assert.deepEqual(series(extra, other), []);
  });
}

for (const [a,b] of [["DK/IX/2025","DK/XI/2025"], ["ŚL.II.007","SL.II.007"],
  ["W/09","K/09"], ["Ł-007/26","L-007/26"]]) {
  const x = "Odwołano decyzję nr " + a + ".";
  const y = x.replace(a,b);
  test("zmiana oznaczenia " + a + " na " + b, () => {
    for (const text of [y, y.replace(" nr", " \nnr"), y.replace("nr ", "nr\n  "), y.replace(" nr ", "\u00a0nr \n")]) {
      const [c] = series("Dziś. " + x, "📄 Kopia. " + text + " Koniec.");
      assert.deepEqual(c.before, {line:1, column:7, frag:x});
      assert.deepEqual(c.after, {line:1, column:10, frag:text, ...(text.includes("\n") && {endLine:2})});
      assert.deepEqual(series(x + "\n" + text.replace(b,a), y), []);
      assert.deepEqual(series(text, x + "\n" + x), []);
    }
  });
  test("granice oznaczenia " + a, () => {
    for (const gap of ["\n\n","  \n","\n> ","\n# ","\n- ","\n    ","\n| "])
      assert.deepEqual(series(x, y.replace(" nr",gap+"nr")), []);
    for (const other of [y.replace(/\d/u,"6"), y.replace(/[-/.]/u,"–"), y.replace("decyzję","pismo"),
      y.replace("Odwołano","Wydano"), y.replace("nr ","nr. "), y.replace(" nr"," lub nr")])
      assert.deepEqual(series(x, other), []);
  });
}

test("nie uznawaj punktu listy za numer dokumentu", () => {
  assert.deepEqual(series("Przesłano aneks nr Z-5.", "Przesłano aneks nr\n5. Uzupełnij dane."), []);
  assert.deepEqual(series("Wydano decyzję nr DK/IX/2025.", "Wydano decyzję nr\nDK/XI/2025.\n---"), []);
});
