// Zamiana wybranych zapisów przed porównaniem i powrót do zapisu autora w wyniku.
// Korzystają z niej godziny („wpół do ósmej” to 7:30) i znaki liczb („minus pięć” to -5).
import { maskCode, proseLines, protectQuotes } from "./prose.mjs";

const size = (text) => [...text].length;

// Proza tekstu bez kodu, adresów i cytatów oraz lista zmian, które trafią do „rewriteRows”.
export function editor(text) {
  const rows = text.split(/\r?\n/), plain = protectQuotes(proseLines(maskCode(rows, () => {})), true).join("\n");
  const starts = [0];
  for (const row of plain.split("\n")) starts.push(starts.at(-1) + row.length + 1);
  const lineOf = (at) => {
    let low = 0, high = starts.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (starts[middle] <= at) low = middle;
      else high = middle - 1;
    }
    return low;
  };
  // Na decyzję wystarcza kilkadziesiąt znaków przed zapisem w tym samym wierszu.
  const lead = (line, at) => plain.slice(Math.max(starts[line], at - 80), at);
  // To samo razem z poprzednimi wierszami akapitu.
  const back = (at) => plain.slice(Math.max(0, at - 80), at).split(/\n[ \t]*\n/u).at(-1).replaceAll("\n", " ");
  const found = [];
  // Zapis złamany na dwa wiersze wpisujemy w jeden z nich, ale tak, by drugi nie został pusty.
  const put = (from, to, value) => {
    const first = lineOf(from), last = lineOf(to - 1), left = from - starts[first], right = to - starts[last];
    if (first === last) return found.push({ line: first, from: left, to: right, value });
    const lower = plain.slice(starts[first], from).trim();
    if (last > first + 1 || !(lower || plain.slice(to, starts[last + 1] - 1).trim())) return 0;
    return found.push({ line: first, from: left, to: starts[last] - 1 - starts[first], value: lower ? "" : value, first, last },
      { line: last, from: 0, to: right, value: lower ? value : "", first, last });
  };
  return { rows, plain, starts, lineOf, lead, back, found, put };
}

// Zmiana: { line, from, to, value, first, last }. „First” i „last” to wiersze zapisu złamanego na dwa.
// Znaczniki wyróżnienia mają też „pair” i „opens”, bo do fragmentu wracają tylko całymi parami.
// Zwraca tekst po zmianach i ich miejsca w wierszach. Liczba wierszy się nie zmienia.
export function rewriteRows(text, rows, list) {
  if (!list.length) return { text, places: null };
  const edits = new Map();
  for (const edit of [...list].sort((a, b) => a.line - b.line || a.from - b.from)) {
    if (!edits.has(edit.line)) edits.set(edit.line, []);
    edits.get(edit.line).push(edit);
  }
  const places = new Map(), source = [...rows], pairs = new Map();
  for (const [own, list] of edits) {
    const old = rows[own];
    // Długości liczymy przyrostowo, bo w bardzo długim wierszu zmian bywa kilka tysięcy.
    const next = [], spans = [];
    let done = 0, read = 0, fresh = 0;
    for (const { from, to, value, first = own, last = own, pair, opens } of list) {
      const gap = old.slice(done, from), words = old.slice(from, to), at = fresh + size(gap), start = read + size(gap);
      const span = { at, end: at + size(value), from: start, to: start + size(words), value, words, first, last };
      if (pair) {
        Object.assign(span, { opens, line: own });
        if (pairs.has(pair)) [span.mate, pairs.get(pair).mate] = [pairs.get(pair), span];
        else pairs.set(pair, span);
      }
      spans.push(span);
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

function restoreLocation(value, { spans, source, rows }, whole) {
  const parts = value.frag.split("\n"), top = value.line - 1, bottom = top + parts.length - 1;
  let near = false;
  for (let i = top; i <= bottom; i++) near ||= spans.has(i);
  if (!near) return;
  const at = value.column - 1, start = moved(spans.get(top) ?? [], at, false), column = value.column = start + 1;
  // Koniec fragmentu: w tym samym wierszu liczony od początku, a w dalszym od początku wiersza z wcięciem albo bez.
  const last = [...rows[bottom]], tail = [...parts.at(-1)];
  const from = bottom === top ? at : tail[0]?.trim() ? last.findIndex((c) => c.trim()) : 0, end = from + tail.length;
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
  // Znacznik na brzegu należy do fragmentu, gdy obejmuje on też drugi znacznik z pary.
  for (let wider = true; wider;) {
    const tailMark = (spans.get(stop) ?? []).find((x) => x.mate && !x.opens && x.from === right && (x.mate.line - first || x.mate.from - left) >= 0);
    if (tailMark) right = tailMark.to;
    const headMark = (spans.get(first) ?? []).find((x) => x.mate && x.opens && x.to === left && (stop - x.mate.line || right - x.mate.to) >= 0);
    if (headMark) left = headMark.from;
    wider = Boolean(tailMark || headMark);
    // Nazwa ze słownika wraca razem ze znacznikami, które obejmują ją w całości.
    const outer = whole && !wider && (spans.get(stop) ?? []).find((x) => x.mate && !x.opens && x.from === right && x.mate.line === first && x.mate.to === left);
    if (outer) [left, right, wider] = [outer.mate.from, outer.to, true];
  }
  const cut = source.slice(first, stop + 1).map((row) => [...row]);
  cut[cut.length - 1] = cut.at(-1).slice(0, right);
  cut[0] = cut[0].slice(left);
  Object.assign(value, { line: first + 1, column: left + 1, frag: cut.map((row) => row.join("")).join("\n").trimEnd() });
  if (stop > first) value.endLine = stop + 1;
}

// Odwiedza każde miejsce wyniku i podaje, z którego tekstu pochodzi: 0 to pierwszy, 1 to drugi.
export function visitPlaces(result, change) {
  const seen = new Set();
  const visit = (value, side, whole) => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (typeof value.line === "number") change(value, side, whole);
    const own = value.side === "after" ? 1 : value.side === "before" ? 0 : side;
    for (const [key, inner] of value instanceof Map ? value : Object.entries(value))
      visit(inner, /before/iu.test(key) ? 0 : /after|related/iu.test(key) ? 1 : own, whole || typeof value.term === "string");
  };
  visit(result, 0);
  return result;
}

// Wynik ma pokazywać słowa autora: „wpół do ósmej”, a nie „7:30”.
export const restoreText = (result, sides) => visitPlaces(result, (value, side, whole) => {
  if (typeof value.column === "number" && typeof value.frag === "string" && sides[side]) restoreLocation(value, sides[side], whole);
});
