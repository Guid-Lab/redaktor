// Godzina liczona od pełnej: „wpół do ósmej” to 7:30, „kwadrans po ósmej” 8:15, a „za pięć ósma” 7:55.
// Moduł zamienia taki zapis na cyfry przed porównaniem, a po nim przywraca w wyniku słowa i kolumny autora.
import { maskCode, proseLines, protectQuotes } from "./prose.mjs";
import { clockTail, dayPartAfter, dayPartBefore } from "./clock.mjs";

// Odstęp może zawierać jedno przejście do następnego wiersza tego samego akapitu.
const gap = "(?:[ \\u00a0]+(?:\\n[ \\u00a0]*)?|\\n[ \\u00a0]*)";
const stems = ["pierwsz", "drug", "trzeci", "czwart", "piąt", "szóst", "siódm", "ósm", "dziewiąt", "dziesiąt", "jedenast", "dwunast",
  "trzynast", "czternast", "piętnast", "szesnast", "siedemnast", "osiemnast", "dziewiętnast", "dwudziest"];
const form = { ej: "(?:i?ej)", ą: "ą", a: "a" };
const ordinal = (end) => "(?:dwudziest" + form[end] + gap + "(?:" + stems.slice(0, 4).join("|") + ")|" + [...stems].reverse().join("|") + ")" + form[end];
const digits = "\\d{1,2}(?:[.:]00)?(?![\\p{L}\\p{N}_:%§/]|[.,]\\d|[ \\u00a0]\\d{3})";
const named = "(?:godz(?:\\.(?:" + gap + ")?|in\\p{L}+" + gap + "))?";
const edge = "(?![\\p{L}\\p{N}_])";
const count = { kwadrans: 15, pięć: 5, dziesięć: 10, piętnaście: 15, dwadzieścia: 20 };
const spoken = "pięć|dziesięć|piętnaście|dwadzieścia(?:" + gap + "pięć)?";
const minutes = "(?:(?<plain>kwadrans|" + spoken + ")|(?<counted>(?:" + spoken + "|[1-5]?\\d)" + gap + "minut(?:y|ę)?))";
const half = "w(?:" + gap + ")?pół" + gap + "do" + gap;
const shape = new RegExp("(?<![\\p{L}\\p{N}_,.:–-])(?:"
  + "(?:(?:" + minutes + gap + "po|za" + gap + "(?<less>pięć|dziesięć)(?:" + gap + "minut)?)" + gap + ")?" + half + named + "(?<half>" + ordinal("ej") + edge + "|" + digits + ")"
  + "|" + minutes.replace("<plain>", "<plain2>").replace("<counted>", "<counted2>") + gap
  + "(?:po" + gap + "(?:" + named + "(?<past>" + ordinal("ej") + edge + "|" + digits + ")|(?<after0>północy)" + edge + ")"
  + "|przed" + gap + "(?:" + named + "(?<before>" + ordinal("ą") + edge + "|" + digits + ")|(?<before0>północą)" + edge + "))"
  + "|za" + gap + minutes.replace("<plain>", "<plain3>").replace("<counted>", "<counted3>") + gap + "(?<to>" + ordinal("a") + edge + "|" + digits + ")"
  + ")", "giu");
const quick = /w[ \u00a0]*pół|w\n *pół|kwadrans|minut|(?:pięć|dziesięć|piętnaście|dwadzieścia)[ \u00a0\n]+(?:po|przed)(?!\p{L})|(?<!\p{L})za[ \u00a0\n]+(?:pięć|dziesięć|piętnaście|dwadzieścia)(?!\p{L})/iu;

// Czas trwania, a nie pora: „przez kwadrans po ósmej”, „co najmniej 15 minut przed ósmą”.
const lasting = new RegExp("(?<!\\p{L})(?:ciągu|przez|co|ponad|prawie|najmniej|najwyżej|przynajmniej|minimum|maksymalnie|maksimum|(?:mniej|więcej|dłużej|krócej)" + gap + "niż"
  + "|(?:po)?trwa\\p{L}*|zajm\\p{L}+|przerw\\p{L}+|(?:spóźn|opóźn|przesu|wydłuż|skró)\\p{L}+(?:" + gap + "się)?(?:" + gap + "o)?)" + gap + "(?:około" + gap + "|tylko" + gap + ")?$", "iu");
const limiting = new RegExp("(?<!\\p{L})(?:do|o|na)" + gap + "$", "iu");
const lead = new RegExp("(?:(?<!\\p{L})(?:o|od|do|po|przed|na|około|ok\\.|koło|między|pomiędzy|godz\\.|godzin\\p{L}+)" + gap + "|[–—-] *)$", "iu");
const between = /(?<!\p{L})(?:między|pomiędzy|od|godz\p{L}*\.?)(?!\p{L})[^.;!?]{1,60}(?<!\p{L})(?:a|i|oraz)[ \u00a0\n]+$/iu;
const conjunct = new RegExp("^[ ,]*(?:(?:i|oraz|lub|albo|a|czy)[ ]+)?(?:" + [...stems].reverse().join("|") + ")(?:i?ej|ą|a)" + edge, "iu");

function hourNumber(text) {
  if (/^\d/u.test(text)) return Number.parseInt(text, 10);
  const words = text.toLowerCase().split(/[ \u00a0\n]+/u);
  const one = (word) => stems.findLastIndex((stem) => word.startsWith(stem)) + 1;
  return words.reduce((sum, word) => sum + one(word), 0);
}
function minuteNumber(text) {
  const own = /^\d+/u.exec(text);
  return own ? Number(own[0]) : text.toLowerCase().split(/[ \u00a0\n]+/u).reduce((sum, word) => sum + (count[word] ?? 0), 0);
}
const clock = (h, shift) => {
  if (h > 24 || Math.abs(shift) > 59) return null;
  // „Wpół do pierwszej” to 12:30, a porę nocną dopisuje dopiero „w nocy”.
  const full = shift < 0 ? (h === 1 ? 12 : h === 0 ? 23 : h - 1) : h % 24;
  return full + ":" + String((shift + 60) % 60).padStart(2, "0");
};

// Tekst po godzinie w tym samym akapicie i komórce, w jednym wierszu.
const flat = (text) => text.split(/\n[ \u00a0]*\n|\|/u)[0].replace(/[\n\u00a0]/gu, " ");
// Po „po ósmej” może stać rzeczownik: „kwadrans po ósmej lekcji”, „po pierwszej i drugiej dawce”, „po pierwszej z prób”.
function alone(after) {
  if (dayPartAfter(after)) return true;
  if (!clockTail(after) || /^[ ]+z(?: |$)/u.test(after)) return false;
  const next = conjunct.exec(after);
  if (!next) return true;
  const rest = after.slice(next[0].length);
  return dayPartAfter(rest) || clockTail(rest);
}

function valueOf(m, text) {
  const g = m.groups, after = flat(text.slice(m.index + m[0].length, m.index + m[0].length + 60)), before = text.slice(Math.max(0, m.index - 60), m.index);
  const said = g.plain ?? g.counted ?? g.plain2 ?? g.counted2 ?? g.plain3 ?? g.counted3;
  if (said && lasting.test(before)) return null;
  if ((g.counted ?? g.counted2) && limiting.test(before)) return null;
  if (g.half) return clock(hourNumber(g.half), -30 + (said ? minuteNumber(said) : g.less ? -minuteNumber(g.less) : 0));
  if (g.after0) return clock(0, minuteNumber(said));
  if (g.before0) return clock(0, -minuteNumber(said));
  const hour = g.past ?? g.before ?? g.to;
  // „Pięć po 8” to raczej „pięć sztuk po 8 zł” niż godzina.
  if (/^\d/u.test(hour) && !/kwadrans|minut/iu.test(said)) return null;
  if (!alone(after)) return null;
  return clock(hourNumber(hour), g.past ? minuteNumber(said) : -minuteNumber(said));
}

const size = (text) => [...text].length;
// Zwraca tekst z godzinami cyframi i miejsca zmian w wierszach. Liczba wierszy się nie zmienia.
export function digitalHours(text) {
  if (!quick.test(text)) return { text, places: null };
  const rows = text.split(/\r?\n/), plain = protectQuotes(proseLines(maskCode(rows, () => {})), true).join("\n");
  const starts = [0];
  for (const row of plain.split("\n")) starts.push(starts.at(-1) + row.length + 1);
  const edits = new Map();
  let line = 0;
  for (const m of plain.matchAll(shape)) {
    const value = valueOf(m, plain);
    if (!value) continue;
    while (starts[line + 1] <= m.index) line++;
    const before = plain.slice(Math.max(0, m.index - 80), m.index), end = m.index + m[0].length;
    // Porę dnia czytamy po przyimku, dlatego „kwadrans po ósmej wieczorem” dostaje brakujące „o”.
    const part = dayPartAfter(flat(plain.slice(end, end + 60))) || dayPartBefore(flat(before.split(/\n[ \u00a0]*\n/u).at(-1)));
    const clockText = (part && !lead.test(before) && !between.test(before) ? "o " : "") + value;
    const parts = m[0].split("\n");
    let target = 0;
    if (parts.length > 1) {
      if (parts.length > 2) continue;
      const head = plain.slice(starts[line], m.index), tail = plain.slice(end, starts[line + 2] - 1);
      if (tail.trim()) target = 0;
      else if (head.trim()) target = 1;
      else continue;
    }
    let at = m.index;
    for (const [i, part] of parts.entries()) {
      const own = line + i, from = at - starts[own];
      let length = part.length;
      // Drugi wiersz nie może zaczynać się odstępem po usuniętym słowie.
      if (i && target === 0) length += /^[ \u00a0]*/u.exec(plain.slice(at + length, at + length + 20))[0].length;
      if (!edits.has(own)) edits.set(own, []);
      edits.get(own).push({ from, to: from + length, value: i === target ? clockText : "", first: line, last: line + parts.length - 1 });
      at += part.length + 1;
    }
  }
  if (!edits.size) return { text, places: null };
  const places = new Map(), source = [...rows];
  for (const [own, list] of edits) {
    const old = rows[own];
    let next = "", done = 0;
    const spans = [];
    for (const { from, to, value, first, last } of list) {
      next += old.slice(done, from);
      spans.push({ at: size(next), end: size(next) + size(value), from: size(old.slice(0, from)), to: size(old.slice(0, to)), value, words: old.slice(from, to), first, last });
      next += value;
      done = to;
    }
    next += old.slice(done);
    places.set(own, spans);
    rows[own] = next;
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
export function restoreHours(result, sides) {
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
