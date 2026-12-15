import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { evidence, unchangedLines } from "./evidence.mjs";
import { audit } from "./audit-pl.mjs";

const rows = (s) => (s === "" ? [] : s.split(/\r?\n/));
function verify(a, b) {
  const x = rows(a),
    y = rows(b),
    map = unchangedLines(a, b, x.length);
  const out = [];
  let i = 0;
  for (const { before, after } of evidence(a, b)) {
    assert.ok(before.line > i);
    out.push(...x.slice(i, before.line - 1));
    assert.equal(after.line, out.length + 1);
    assert.deepEqual(before.lines, x.slice(before.line - 1, before.line - 1 + before.lines.length));
    out.push(...after.lines);
    i = before.line - 1 + before.lines.length;
  }
  assert.deepEqual(out.concat(x.slice(i)), y);
  for (const [k, v] of map.entries()) if (v) assert.equal(x[k - 1], y[v - 1]);
}
for (const [a, b] of [
  ["", "nowa treść"],
  ["stara", ""],
  ["", ""],
  ["A\nB\nC", "A\nC\nB"],
  ["a\nb\nc", "a\nx\nb\nc"],
  ["x\n\nx\nx", "x\n\nx\n"],
  ["a\r\nb", "a\nb"],
  ["🌕\ntest", "🌖\ntest"],
  ["x\n", "x"],
  ["A\nB\nC", "C\nB\nA"],
])
  test("odtworzenie wierszy " + JSON.stringify([a, b]), () => {
    verify(a, b);
    verify(b, a);
  });

test("powtórzenia, puste wiersze i przesunięcie numeracji", () => {
  let seed = 1234;
  const n = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0);
  const random = () => Array.from({ length: n() % 55 }, () => String(n() % 11 || "")).join("\n");
  for (let i = 0; i < 600; i++) verify(random(), random());
});
test("długi wykaz, nowy nagłówek i usunięcie modalności przy pierwszym wykonawcy", () => {
  const a = Array.from({ length: 2000 }, (_, i) => "Dział " + i + " może wystawić dokument.");
  const b = ["Raport", ...a];
  b[2] = b[2].replace("może wystawić", "wystawia");
  const r = audit(a.join("\n"), b.join("\n"));
  assert.deepEqual(
    r.changes.map((x) => [x.id, x.before?.line]),
    [["MODALNOSC", 2]],
  );
});
test("właściwa lokalizacja powtarzanego przeczenia", () => {
  const a = "Warunki\nNie wolno tego robić.\nOpis\nNie podano danych.\nNie ma potrzeby.";
  const r = audit(a, a.replace("Nie wolno", "Wolno"));
  assert.deepEqual(
    r.changes.map((x) => x.before.line),
    [2],
  );
});
test("spójnik na granicy wiersza", () => {
  const x = "Wydajemy papier\nlub karton z recyklingu.";
  assert.deepEqual(
    audit(x, x.replace("lub", "i")).changes.map((c) => c.id),
    ["SPOJNIK"],
  );
  assert.deepEqual(audit(x.replace("lub", "oraz"), x.replace("lub", "i")).changes, []);
});
for (const word of ["niezwłocznie", "bezzwłocznie", "natychmiast", "bez zbędnej zwłoki"])
  test("pominięcie terminu " + word, () => {
    const a = "Należy " + word + " uzupełnić dane.";
    assert.deepEqual(
      audit(a, "Należy uzupełnić dane.").changes.map((x) => x.id),
      ["TERMIN"],
    );
  });
test("bliskie znaczenie pilności do weryfikacji", () => {
  const r = audit("Odpisz niezwłocznie.", "Odpisz bez zbędnej zwłoki.");
  assert.deepEqual(r.changes, []);
  assert.equal(r.paraphrases[0].id, "TERMIN");
});
test("raport CLI tylko na życzenie, tekst oznaczony jako dane, HTML bez aktywnych tagów", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "redaktor-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const a = join(dir, "a.txt"),
    b = join(dir, "b.txt");
  writeFileSync(a, "Wstęp\nStary zapis.\nKoniec");
  writeFileSync(b, "Wstęp\n<script>nowy</script>\nKoniec");
  const run = (...opts) =>
    spawnSync(process.execPath, [fileURLToPath(new URL("./audit-pl.mjs", import.meta.url)), a, b, ...opts], {
      encoding: "utf8",
    }).stdout;
  assert.equal(JSON.parse(run("--json")).evidence, undefined);
  const [block] = JSON.parse(run("--evidence", "--json")).evidence;
  assert.deepEqual(block.after, { line: 2, lines: ["<script>nowy</script>"] });
  assert.match(run("--evidence"), /Przed · 2/);
  const html = run("--evidence", "--html");
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
});
for (const trigger of ["powiadomienia", "zawiadomienia", "wszczęcia", "ogłoszenia", "publikacji"]) {
  test("początek biegu terminu od " + trigger, () => {
    const a = "Termin wynosi tydzień od dnia " + trigger + ".";
    const b = "Termin wynosi tydzień od dnia podpisania.";
    const marks = audit(a, b).changes.filter((c) => c.id === "POCZATEK-TERMINU");
    assert.equal(marks.length, 1);
    assert.ok(marks[0].before && marks[0].after);
  });
}
