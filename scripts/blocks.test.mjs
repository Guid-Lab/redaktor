import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";
import { textBlocks } from "./prose.mjs";

const run = n => Array(n).fill("dom").join(" ");
const long = (text, genre = "doc") => lint(text, genre, "redakcja").hits
  .filter(h => h.id.startsWith("ZDANIE-za-dlugie")).map(h => [h.line, h.column, h.id.match(/\d+/u)[0]]);

for (const [name, text] of Object.entries({
  "nagłówek i akapit": `# ${run(15)}\n\n${run(15)}.`,
  "nagłówek bez pustego wiersza": `# ${run(15)}\n${run(15)}.`,
  "nagłówek podkreślony": `${run(15)}\n====\n${run(15)}.`,
  "dwa akapity bez kropki": `${run(15)}\n\n${run(15)}`,
  "wiersze zakończone CRLF": `${run(15)}\r\n\r\n${run(15)}`,
  "punkty listy": `Dołącz:\n- ${run(9)},\n- ${run(9)},\n- ${run(9)}.`,
  "punkty numerowane": `Dołącz:\n1. ${run(12)}\n2. ${run(12)}\na) ${run(12)}`,
  "komórki tabeli": `| A | B |\n|---|---|\n| ${run(15)} | ${run(15)} |\n| ${run(15)} | ${run(15)} |`,
  "tabela bez skrajnych kresek": `A | B\n---|---\n${run(15)} | ${run(15)}\n${run(15)} | ${run(15)}`,
  "tabela, nagłówek i akapit": `| A |\n|---|\n| ${run(12)} |\n\n## ${run(5)}\n\n${run(12)}.`,
  "blok kodu": `${run(15)}:\n\n\`\`\`\nkod\n\`\`\`\n\n${run(15)}.`,
  "cytat blokowy": `${run(15)}\n> ${run(15)}\n\n${run(15)}.`,
  "linia pozioma": `${run(15)}\n***\n${run(15)}.`,
})) test("długość zdania nie łączy bloków: " + name, () => {
  assert.deepEqual(long(text), []);
});

for (const [name, text, at] of [
  ["złamany akapit", `${run(15)}\n${run(15)}.`, [1, 1, "30"]],
  ["złamany punkt listy", `- ${run(15)}\n  ${run(15)}.`, [1, 3, "30"]],
  ["punkt numerowany", `Wstęp.\n\n2. ${run(30)}.`, [3, 4, "30"]],
  ["nagłówek", `## ${run(30)}`, [1, 4, "30"]],
  ["komórka", `| A | B |\n|---|---|\n| dom | ${run(30)} |`, [3, 9, "30"]],
  ["zdanie po tabeli", `| A | B |\n|---|---|\n| dom | dom |\n\n${run(30)}.`, [5, 1, "30"]],
  ["kreska w zwykłym zdaniu", `${run(15)} a | b ${run(15)}.`, [1, 1, "32"]],
  ["kreska poprzedzona ukośnikiem", `| A |\n|---|\n| ${run(15)} \\| ${run(15)} |`, [3, 3, "30"]],
  ["kreska w kodzie", `${run(15)} \`a|b\` ${run(15)}.`, [1, 1, "30"]],
]) test("długie zdanie w jednym bloku zostaje: " + name, () => {
  assert.deepEqual(long(text), [at]);
});

test("liczba zdań pomija nagłówki, numery punktów i etykiety komórek", () => {
  const count = text => lint(text).metrics.sentences;
  assert.equal(count("# Zwroty\n\nZłóż wniosek. Dołącz paragon."), 2);
  assert.equal(count("1. Złóż wniosek.\n2. Dołącz paragon."), 2);
  assert.equal(count("| Kto | Co robi |\n|---|---|\n| klient | Składa wniosek. |"), 1);
});

test("wtrącenie nie przechodzi między akapitami, a w punkcie listy jest widoczne", () => {
  const found = text => lint(text, "doc", "redakcja").hits.filter(h => h.id === "DLUGIE-WTRACENIE").map(h => [h.line, h.column]);
  const inner = "która obejmuje dostawę mebli do domu oraz ich montaż w ciągu trzech dni";
  assert.deepEqual(found(`- Umowa, ${inner}, wygasa jutro.`), [[1, 10]]);
  assert.deepEqual(found(`| Opis |\n|---|\n| Umowa, ${inner} |\n| dalej, wygasa jutro |`), []);
});

test("bloki zachowują położenie w całym tekście", () => {
  const rows = ["# Tytuł", "", "- punkt", "  dalej", "a | b", "--|--", "c | d", "koniec"];
  const text = rows.join("\n");
  assert.deepEqual(textBlocks(rows).map(({ start, end }) => text.slice(start, end).trim()).filter(s => /\p{L}/u.test(s)),
    ["Tytuł", "punkt\n  dalej", "a", "b", "c", "d", "koniec"]);
});

test("wiele komórek i ukośników nie wydłuża skanu", () => {
  const start = performance.now();
  lint(`| ${"\\".repeat(20000)} |\n|---|\n` + `| ${"a | ".repeat(2000)}\n`.repeat(20));
  assert.ok(performance.now() - start < 3000);
});
