// Proste tabele Markdown. Pierwszą kolumnę traktujemy jako klucz wiersza.
// Gdy identyfikacja nie jest jednoznaczna, zachowujemy zwykłe porównanie liczb.
const key = (s) => s.trim().normalize("NFC").replace(/\s+/gu, " ");
function cells(line, row) {
  if (!line.includes("|") || /\\\||\uFFFC/u.test(line)) return;
  const result = [];
  let at = 0,
    column = 1;
  for (const field of line.split("|")) {
    const value = field.trim();
    const prefix = field.length - field.trimStart().length;
    if (value || (at > 0 && at + field.length < line.length))
      result.push({
        key: key(field),
        location: {
          line: row + 1,
          column: column + [...field.slice(0, prefix)].length,
          frag: [...value.slice(0, 200)].slice(0, 96).join(""),
        },
      });
    at += field.length + 1;
    column += [...field].length + 1;
  }
  return result;
}
function collect(lines) {
  const blocks = new Map(),
    skip = [];
  let heading = "";
  for (let i = 0; i + 1 < lines.length; i++) {
    if (/^#{1,6} /u.test(lines[i])) heading = key(lines[i]);
    if (!lines[i + 1].includes("|") || !/^[\s|:-]+$/u.test(lines[i + 1])) continue;
    const divider = cells(lines[i + 1], i + 1);
    if (!divider || divider.length < 2 || !divider.every((x) => /^:?-{3,}:?$/u.test(x.key))) continue;
    const head = cells(lines[i], i);
    const start = i;
    const rows = new Map();
    const headers = head?.map((c) => c.key) ?? [];
    let valid =
      head?.length === divider.length && headers.every(Boolean) && new Set(headers).size === headers.length;
    i++;
    while (i + 1 < lines.length && lines[i + 1].includes("|")) {
      i++;
      const row = cells(lines[i], i);
      if (!row?.[0]?.key || row.length !== headers.length || rows.has(row[0].key)) {
        valid = false;
        continue;
      }
      rows.set(row[0].key, new Map(row.map((cell, j) => [headers[j], cell])));
    }
    const loc = { line: start + 1, column: 1, frag: lines[start].slice(0, 120) };
    if (!valid || !rows.size) {
      skip.push(loc);
      continue;
    }
    const id = JSON.stringify([heading, headers[0], headers.slice(1).sort()]);
    if (!blocks.has(id)) blocks.set(id, []);
    blocks.get(id).push({ rows, start, end: i, headers, loc });
  }
  return { blocks, skip };
}

export function compareTables(left, right, changes, bound, canonical) {
  if (!left.lines.some((x) => x.includes("|")) && !right.lines.some((x) => x.includes("|"))) return;
  const a = collect(left.lines),
    b = collect(right.lines);
  const review = [];
  const rowSets = [new Set(), new Set()];
  let matched = 0;
  function skip(side, location) {
    review.push({ side, location });
  }
  for (const loc of a.skip) skip("before", loc);
  for (const loc of b.skip) skip("after", loc);
  for (const id of new Set([...a.blocks.keys(), ...b.blocks.keys()])) {
    const before = a.blocks.get(id) ?? [],
      after = b.blocks.get(id) ?? [];
    if (before.length !== 1 || after.length !== 1) {
      for (const x of before) skip("before", x.loc);
      for (const y of after) skip("after", y.loc);
      continue;
    }
    const [x] = before,
      [y] = after;
    matched++;
    for (const [side, table] of [x, y].entries())
      for (let i = table.start; i <= table.end; i++) rowSets[side].add(i + 1);
    for (const label of new Set([...x.rows.keys(), ...y.rows.keys()])) {
      const old = x.rows.get(label),
        next = y.rows.get(label);
      if (!old || !next) {
        changes.push({
          id: "WIERSZ-TABELI",
          before: old?.get(x.headers[0]).location ?? null,
          after: next?.get(y.headers[0]).location ?? null,
        });
        continue;
      }
      for (const header of x.headers.slice(1)) {
        const u = old.get(header),
          v = next.get(header);
        if (u.key === v.key || canonical(u.key) === canonical(v.key)) continue;
        changes.push({
          id: "KOMORKA-TABELI",
          row: label.slice(0, 100),
          column: header.slice(0, 100),
          before: u.location,
          after: v.location,
        });
      }
    }
  }
  if (!matched && !review.length) return;
  for (const [side, doc] of [left, right].entries())
    for (const item of doc.items) if (rowSets[side].has(item.location.line)) bound.add(item);
  return { matched, review };
}
