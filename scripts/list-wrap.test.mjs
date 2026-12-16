import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";

const scopes = (a, b) => audit(a, b).changes.filter((c) => c.id === "ZAKRES-WYLICZENIA");
for (const [a, b] of [
  ["-", "-"],
  ["•", "•"],
  ["1.", "2."],
  ["b)", "c)"],
  ["9)", "10)"],
]) {
  for (const [condition, other] of [
    ["jeśli lód stopnieje", "jeżeli lód stopnieje"],
    ["z wyjątkiem niedziel", "oprócz niedziel"],
    ["pod warunkiem, że wróci prąd", "pod warunkiem że wróci prąd"],
    ["tylko wtedy, gdy jest jasno", "tylko wtedy gdy jest jasno"],
    ["chyba że pada deszcz", "chyba że pada deszcz"],
  ])
    test("wcięta część punktu " + a + " " + condition, () => {
      const comma = condition.startsWith("z ") ? "" : ",";
      const item = a + " tor wodny" + comma + "\n" + " ".repeat(a.length + 1) + condition + ";";
      const list = "Udostępniamy:\r\n" + item.replace("\n", "\r\n") + "\r\n" + b + " basen.";
      const edit = "Udostępniamy:\n- tor wodny;\n- basen" + comma + " " + other + ".";
      const stable = "Udostępniamy:\n- basen;\n- tor wodny" + comma + " " + other + ".";
      for (const [left, right, side] of [
        [list, edit, "before"],
        [edit, list, "after"],
      ]) {
        const shifts = scopes(left, right);
        assert.equal(shifts.length, 1);
        assert.deepEqual(shifts[0][side], { line: 2, column: 1, frag: item, endLine: 3 });
        assert.ok(reportAudit(audit(left, right)).includes(condition));
      }
      assert.deepEqual(scopes(list, stable), []);
    });
}
const start = "Otwieramy:\n1. ogród,\n   jeśli jest ciepło;\n2. taras.";
const edited = "Otwieramy:\n1. taras, jeśli jest ciepło;\n2. ogród.";
for (const [label, text] of [
  ["inna hierarchia", start.replace("2.", "  2.")],
  ["zmiana numeracji", start.replace("2.", "4.")],
  ["brak wcięcia", start.replace("   ", "")],
  ["wyrównanie do cyfry", start.replace("   ", " ")],
  ["nadmiarowe wcięcie", start.replace("   ", "    ")],
  ["twardy koniec", start.replace("ogród,", "ogród,  ")],
  ["akapit", start.replace("ogród,", "ogród,\n")],
  ["brak końca punktu", start.replace(";", "")],
  ["kod", start.replace("jeśli jest ciepło", "`jeśli jest ciepło`")],
  ["cytat", start.replace("jeśli jest ciepło", "„jeśli jest ciepło”")],
  ["inny warunek", start.replace("ciepło", "jasno")],
  ["osobne zdanie", start.replace("ogród,", "ogród.")],
  ["dwa zastrzeżenia", start.replace("ogród,", "ogród, gdy jest jasno,")],
  ["podpunkt", start.replace("jeśli", "a) jeśli")],
  ["koniec listy", "Otwieramy:\n1. taras,\n2. ogród,\n   jeśli jest ciepło."],
])
  test("nie łącz punktu i wiersza, " + label, () => {
    assert.deepEqual(scopes(text, edited), []);
    assert.deepEqual(scopes(edited, text), []);
  });
