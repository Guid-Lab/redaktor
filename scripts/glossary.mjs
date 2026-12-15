import { readFileSync, statSync } from "node:fs";

// Tylko dosłowne formy podane przez użytkownika. Nie uruchamiamy wzorców ze słownika.
const tokens = /[\p{L}\p{M}\p{N}_]+|[\p{Zs}\t]+|./gu;
const key = (s) => (/^[\p{Zs}\t]/u.test(s) ? " " : s.normalize("NFC"));
const error = (message) => new Error("Słownik. " + message);
const limit = 512 * 1024;
export function readGlossary(path) {
  if (!path || path.startsWith("-") || !/\.json$/iu.test(path)) throw error("Podaj ścieżkę do pliku JSON.");
  const stat = statSync(path);
  if (!stat.isFile() || stat.size > limit) throw error("Wybierz zwykły plik do 512 KiB.");
  const raw = readFileSync(path, "utf8").replace(/^\uFEFF/u, "");
  if (raw.includes("\uFFFD")) throw error("Sprawdź kodowanie UTF-8.");
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw error("Niepoprawny JSON.");
  }
  return compileGlossary(data);
}
export function compileGlossary(rows) {
  if (!Array.isArray(rows) || !rows.length || rows.length > 1000)
    throw error("Potrzebna tablica od 1 do 1000 haseł.");
  const root = new Map();
  let total = 0;
  for (const [i, row] of rows.entries()) {
    const invalid = () => error("Sprawdź pola i zapisy hasła nr " + (i + 1) + ".");
    if (
      !row ||
      typeof row !== "object" ||
      Array.isArray(row) ||
      Object.keys(row).some((k) => !["term", "forms", "avoid", "protect"].includes(k)) ||
      ("protect" in row && typeof row.protect !== "boolean") ||
      ["forms", "avoid"].some((k) => k in row && (!Array.isArray(row[k]) || row[k].length > 64)) ||
      (row.protect === false && !row.avoid?.length)
    )
      throw invalid();
    for (const [avoid, forms] of [
      [false, [row.term, ...(row.forms ?? [])]],
      [true, row.avoid ?? []],
    ]) {
      for (const form of forms) {
        if (
          typeof form !== "string" ||
          !form.trim() ||
          form !== form.trim() ||
          form.length > 120 ||
          /[\p{C}\p{Zl}\p{Zp}\uFFFC]/u.test(form)
        )
          throw invalid();
        if (++total > 5000) throw error("Przekroczono 5000 zapisów.");
        let node = root;
        for (const [word] of form.matchAll(tokens)) {
          const part = key(word);
          if (!node.has(part)) node.set(part, new Map());
          node = node.get(part);
        }
        if (node.entry) throw error("Powtórzony zapis w haśle nr " + (i + 1) + ".");
        node.entry = { term: row.term, avoid, protect: row.protect !== false };
      }
    }
  }
  return { root, size: rows.length };
}
export function glossaryHits(lines, glossary) {
  const hits = [];
  for (const [i, line] of lines.entries()) {
    if (!line.trim()) continue;
    let column = 1;
    const items = [];
    for (const { 0: word, index } of line.matchAll(tokens)) {
      items.push({ key: key(word), index, column });
      column += [...word].length;
    }
    for (let start = 0; start < items.length; start++) {
      let node = glossary.root,
        best;
      for (let j = start; j < items.length; j++) {
        node = node.get(items[j].key);
        if (!node) break;
        if (node.entry) best = { entry: node.entry, last: j };
      }
      if (!best) continue;
      const frag = line.slice(items[start].index, items[best.last + 1]?.index ?? line.length);
      hits.push({
        ...best.entry,
        offset: items[start].index,
        location: { line: i + 1, column: items[start].column, frag },
      });
      start = best.last;
    }
  }
  return hits;
}

// Jeżeli układ wiersza został zachowany, wykryj także przestawienie nazw
// między wartościami. Kolejność całych wierszy nie wyznacza dopasowania.
function contexts(lines, hits) {
  const byLine = new Map(),
    index = new Map();
  for (const hit of hits) {
    const n = hit.location.line;
    byLine.set(n, byLine.has(n) ? null : hit);
  }
  for (const [n, hit] of byLine) {
    if (!hit?.protect || hit.avoid) continue;
    const line = lines[n - 1];
    if (line.length > 500 || line.includes("\uFFFC")) continue;
    const context = [line.slice(0, hit.offset), line.slice(hit.offset + hit.location.frag.length)].map((x) =>
      x
        .normalize("NFC")
        .replace(/[\p{Zs}\t]+/gu, " ")
        .trim(),
    );
    if (!context.some((x) => /\d/u.test(x))) continue;
    const key = JSON.stringify(context);
    index.set(key, index.has(key) ? null : hit);
  }
  return index;
}

export function compareGlossary(left, right, glossary, changes) {
  const groups = new Map();
  const totals = [],
    bindings = [];
  for (const [i, lines] of [left, right].entries()) {
    const hits = glossaryHits(lines, glossary);
    totals.push(hits.length);
    bindings.push(contexts(lines, hits));
    for (const { term, location, avoid, protect } of hits) {
      if (!avoid && !protect) continue;
      const id = avoid ? "ZAPIS-SLOWNIKA" : "TERMIN-CHRONIONY";
      const group = JSON.stringify([
        id,
        term,
        avoid ? location.frag.normalize("NFC").replace(/[\p{Zs}\t]+/gu, " ") : "",
      ]);
      if (!groups.has(group)) groups.set(group, { id, term, positions: [[], []] });
      groups.get(group).positions[i].push(location);
    }
  }
  for (const {
    id,
    term,
    positions: [a, b],
  } of groups.values()) {
    if (a.length === b.length || (id === "ZAPIS-SLOWNIKA" && a.length > b.length)) continue;
    // Przy powtórzeniach tylko przykładowe miejsca. Liczba wystąpień jest pewniejsza
    // niż przypisanie usunięcia do konkretnego wiersza.
    changes.push({ id, term, before: a[0] ?? null, after: b[0] ?? null, counts: [a.length, b.length] });
  }
  for (const [key, a] of bindings[0]) {
    const b = bindings[1].get(key);
    if (!a || !b || a.term === b.term) continue;
    const excerpt = (lines, hit) => ({ ...hit.location, column: 1, frag: lines[hit.location.line - 1] });
    changes.push({ id: "TERMIN-WARTOSC", before: excerpt(left, a), after: excerpt(right, b) });
  }
  return { terms: glossary.size, before: totals[0], after: totals[1] };
}
