// Wyróżnienie w dokumencie Markdown nie zmienia treści: „od **5** do _10_ zł” to „od 5 do 10 zł”.
import { looseMarks, sameEmphasis, unmarkStyle } from "./glossary.mjs";
import { editor, rewriteRows } from "./rewrite.mjs";

export function plainEmphasis(text, glossary) {
  if (!/[*_]/u.test(text) || !sameEmphasis(glossary)) return { text, places: null };
  const { rows, plain, found } = editor(text), lines = plain.split("\n"), loose = looseMarks(lines, glossary);
  for (const [line, row] of lines.entries()) {
    if (!/[*_]/u.test(row)) continue;
    const drop = (from, to, pair, opens) => found.push({ line, from, to, value: "", pair, opens });
    for (const { index, width, pair, opens } of loose.get(line) ?? []) drop(index, index + width, pair, opens);
    for (const { width, open, close } of unmarkStyle(row, glossary, true, loose.get(line))?.spans ?? []) {
      const pair = [line, open].join(":");
      drop(open, open + width, pair, true);
      drop(close - width, close, pair, false);
    }
  }
  return rewriteRows(text, rows, found);
}
