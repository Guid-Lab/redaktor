// Znaki, które należą do układu albo składni tekstu, a nie do zdania: wcięcie wiersza,
// wyrównanie kolumny tabeli, twardy koniec wiersza, cudzysłowy w YAML i znacznikach HTML.

const opening = /^[\s>]*(?:(?:[-*+•–]|\d{1,3}[.)]|[a-z]\)|\[\^[^\]]+\]:)\s*)*$/u;
const tag = /<(?:!--[^<>]*--|\/?[a-z][\w-]*(?:\s[^<>]*)?)>/giu;
const titled = /^\s*(?:(?:!!!|\?\?\?\+?|:{3,})\s*[\w-]+|\[[^\]]+\]:\s+\S+)\s+(?=")/u;

// Liczba wierszy nagłówka YAML na początku pliku Markdown.
function frontMatter(rows) {
  if (!/^\uFEFF?---\s*$/u.test(rows[0])) return 0;
  const end = rows.findIndex((row, i) => i && /^(?:---|\.\.\.)\s*$/u.test(row));
  return end > 1 && /^[\w.-]+\s*:(?:\s|$)/u.test(rows[1]) ? end : 0;
}

export function layout(rows, markdown) {
  const yaml = markdown ? frontMatter(rows) : 0;
  const tags = new Map();
  const tagged = i => {
    if (!tags.has(i)) {
      const inside = new Uint8Array(rows[i].length);
      for (const m of rows[i].matchAll(tag)) inside.fill(1, m.index, m.index + m[0].length);
      tags.set(i, inside);
    }
    return tags.get(i);
  };
  return (i, at, end, id) => {
    const row = rows[i];
    const before = row.slice(Math.max(0, at - 40), at);
    const after = row.slice(end, end + 40);
    if (id === "PODWOJNA-SPACJA") {
      if (before.endsWith("|") || after.startsWith("|")) return true;
      if (end === row.length && at > 0) return markdown && /\S/u.test(rows[i + 1] ?? "");
      if (at <= 40 && opening.test(before)) return true;
    } else if (id === "CUDZYSLOW-ang") {
      if (row[at] !== '"') return false;
      if (i < yaml && (/(?:^|[:,[{-])\s*$/u.test(before) || /^\s*(?:[,\]}:#]|$)/u.test(after))) return true;
      const title = markdown && titled.exec(row);
      if (title && (at === title[0].length || /^\s*$/u.test(after))) return true;
    } else if (/\|\s*$/u.test(before) && /^\s*(?:\||$)/u.test(after)) return true;
    return tagged(i)[at] === 1 && tagged(i)[end - 1] === 1;
  };
}
