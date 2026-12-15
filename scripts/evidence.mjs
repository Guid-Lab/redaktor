import { visible } from "./unicode.mjs";

// Jednoznaczne, identyczne wiersze w tej samej kolejności rozdzielają obszary zmian.
// Najdłuższy rosnący podciąg pozycji pozwala uniknąć macierzy n × m.
function unique(rows) {
  const pos = new Map();
  for (const [i, row] of rows.entries()) {
    if (row.trim()) pos.set(row, pos.has(row) ? -1 : i);
  }
  return pos;
}

function anchors(a, b) {
  const left = unique(a),
    right = unique(b),
    tails = [];
  for (const [row, x] of left) {
    const y = right.get(row);
    if (x < 0 || !(y >= 0)) continue;
    let lo = 0,
      hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (tails[mid].y < y) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = { x, y, prev: tails[lo - 1] };
  }
  const points = [[a.length, b.length]];
  for (let p = tails.at(-1); p; p = p.prev) points.push([p.x, p.y]);
  return points.reverse();
}

export function evidence(before, after) {
  const split = (text) => (text === "" ? [] : text.split(/\r?\n/));
  const a = split(before),
    b = split(after),
    blocks = [];
  const side = (rows, start, end) => ({ line: start + 1, lines: rows.slice(start, end) });
  const add = (i, j, x, y) => {
    if (i !== x || j !== y) blocks.push({ before: side(a, i, x), after: side(b, j, y) });
  };
  let i = 0,
    j = 0;
  for (const [x, y] of anchors(a, b)) {
    let endA = x,
      endB = y;
    while (i < x && j < y && a[i] === b[j]) {
      i++;
      j++;
    }
    while (i < endA && j < endB && a[endA - 1] === b[endB - 1]) {
      endA--;
      endB--;
    }
    if (endA - i === endB - j) {
      for (let u = i, v = j; u < endA; u++, v++) {
        if (a[u] !== b[v]) continue;
        add(i, j, u, v);
        i = u + 1;
        j = v + 1;
      }
    }
    add(i, j, endA, endB);
    i = x + 1;
    j = y + 1;
  }
  return blocks;
}

export function evidenceNotes(blocks) {
  if (!blocks) return [];
  const lines = [
    "Różnice zapisu w tekście głównym. Bloki do porównania: " +
      blocks.length +
      ". Sama różnica nie przesądza o zmianie sensu.",
  ];
  for (const block of blocks) {
    for (const [key, label] of [
      ["before", "Przed"],
      ["after", "Po"],
    ]) {
      const { line, lines: rows } = block[key];
      if (!rows.length) lines.push(label + " · brak w tym miejscu");
      rows.forEach((s, i) => lines.push(label + " · " + (line + i) + " | " + visible(s)));
    }
  }
  return lines;
}

export function unchangedLines(before, after, count) {
  const matches = new Uint32Array(count + 1);
  let i = 1,
    j = 1;
  for (const block of evidence(before, after)) {
    while (i < block.before.line) matches[i++] = j++;
    i += block.before.lines.length;
    j += block.after.lines.length;
  }
  while (i <= count) matches[i++] = j++;
  return matches;
}
