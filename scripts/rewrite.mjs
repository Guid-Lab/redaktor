// Zamiana wybranych zapisów przed porównaniem i powrót do zapisu autora w wyniku.
// Korzystają z niej godziny („wpół do ósmej” to 7:30) i znaki liczb („minus pięć” to -5).
const size = (text) => [...text].length;

// Zmiana: { line, from, to, value, first, last }. „First” i „last” to wiersze zapisu złamanego na dwa.
// Zwraca tekst po zmianach i ich miejsca w wierszach. Liczba wierszy się nie zmienia.
export function rewriteRows(text, rows, list) {
  if (!list.length) return { text, places: null };
  const edits = new Map();
  for (const edit of [...list].sort((a, b) => a.line - b.line || a.from - b.from)) {
    if (!edits.has(edit.line)) edits.set(edit.line, []);
    edits.get(edit.line).push(edit);
  }
  const places = new Map(), source = [...rows];
  for (const [own, list] of edits) {
    const old = rows[own];
    // Długości liczymy przyrostowo, bo w bardzo długim wierszu zmian bywa kilka tysięcy.
    const next = [], spans = [];
    let done = 0, read = 0, fresh = 0;
    for (const { from, to, value, first = own, last = own } of list) {
      const gap = old.slice(done, from), words = old.slice(from, to), at = fresh + size(gap), start = read + size(gap);
      spans.push({ at, end: at + size(value), from: start, to: start + size(words), value, words, first, last });
      next.push(gap, value);
      [done, read, fresh] = [to, spans.at(-1).to, spans.at(-1).end];
    }
    places.set(own, spans);
    rows[own] = next.join("") + old.slice(done);
  }
  return { text: rows.join("\n"), places: { spans: places, source, rows } };
}

function moved(spans, at, closing) {
  let shift = 0;
  for (const x of spans) {
    if (at < x.at || (at === x.at && (closing || x.end > x.at))) return at === x.at && !closing ? x.from : at + shift;
    if (at < x.end || (closing && at === x.end)) return closing ? x.to : x.from;
    shift = x.to - x.end;
  }
  return at + shift;
}

function restoreLocation(value, { spans, source, rows }) {
  const parts = value.frag.split("\n"), top = value.line - 1, bottom = top + parts.length - 1;
  let near = false;
  for (let i = top; i <= bottom; i++) near ||= spans.has(i);
  if (!near) return;
  const at = value.column - 1, start = moved(spans.get(top) ?? [], at, false), column = value.column = start + 1;
  // Koniec fragmentu: w tym samym wierszu liczony od początku, a w dalszym od pierwszego znaku wiersza.
  const last = [...rows[bottom]], tail = [...parts.at(-1)];
  const from = bottom === top ? at : last.findIndex((c) => c.trim()), end = from + tail.length;
  if (from < 0 || last.slice(from, end).join("") !== parts.at(-1)) {
    for (const x of spans.get(top) ?? []) if (x.value) value.frag = value.frag.replace(x.value, () => x.words);
    return;
  }
  // Godzina złamana na dwa wiersze wraca w całości.
  const inside = (line, a, b) => (spans.get(line) ?? []).find((x) => x.value && x.at < b && x.end > a && x.last > x.first);
  const opening = inside(top, at, bottom === top ? end : Infinity), closing = inside(bottom, bottom === top ? at : 0, end);
  let first = top, left = column - 1, stop = bottom, right = moved(spans.get(bottom) ?? [], end, true);
  const piece = (line, x) => spans.get(line).find((y) => y.first === x.first && y.last === x.last);
  if (opening && opening.first < top && opening.from === left) [first, left] = [opening.first, piece(opening.first, opening).from];
  if (closing && closing.last > bottom && closing.to === right) [stop, right] = [closing.last, piece(closing.last, closing).to];
  const cut = source.slice(first, stop + 1).map((row) => [...row]);
  cut[cut.length - 1] = cut.at(-1).slice(0, right);
  cut[0] = cut[0].slice(left);
  Object.assign(value, { line: first + 1, column: left + 1, frag: cut.map((row) => row.join("")).join("\n").trimEnd() });
  if (stop > first) value.endLine = stop + 1;
}

// Wynik ma pokazywać słowa autora: „wpół do ósmej”, a nie „7:30”.
export function restoreText(result, sides) {
  const seen = new Set();
  const visit = (value, side) => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (typeof value.line === "number" && typeof value.column === "number" && typeof value.frag === "string" && sides[side])
      restoreLocation(value, sides[side]);
    for (const [key, inner] of value instanceof Map ? value : Object.entries(value))
      visit(inner, /before/iu.test(key) ? 0 : /after|related/iu.test(key) ? 1 : side);
  };
  visit(result, 0);
  return result;
}
