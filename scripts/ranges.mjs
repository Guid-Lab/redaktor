// Przedział „8–16 lat” i „od 8 do 16 lat” obejmuje te same liczby. Moduł sprowadza oba zapisy do jednego,
// ale tylko wtedy, gdy ten sam przedział stoi w obu wersjach. Pozostałe „od” i „do” zostają bez zmian.
import { numberWords, oneWord, rankWord, wordValues } from "./numerals.mjs";
import { editor, rewriteRows } from "./rewrite.mjs";

const space = "[ \\u00a0\\u202f]";
// Odstęp, także z jednym złamaniem wiersza.
const gap = "(?:" + space + "+(?:\\n" + space + "*)?|\\n" + space + "*)";
const digits = "-?(?:\\d{1,3}(?:" + space + "\\d{3})+|\\d+)(?:,\\d+)?";
const word = "(?:" + numberWords + "|jed(?:en|n(?:a|o|ego|ej|ą|ym)))(?!\\p{L})";
const number = "(?:" + digits + "|" + word + "(?:" + space + "+" + word + "){0,3}|[IVXLC]+(?!\\p{L}))";
const unit = "(?!do(?!\\p{L}))(?:[%‰]|°" + space + "?[CF]?|\\p{L}+)";
// Podkreślnik otwierający lub zamykający wyróżnienie nie należy do liczby, a w nazwie „plik_5” należy.
const start = "(?<![\\p{L}\\p{N}.,:/–—-]_{0,3})", stop = "(?!\\p{N}|_+[\\p{L}\\p{N}]|[.,:/–—-]\\d)";
const shape = new RegExp(start + "(?:od" + gap + ")?(?<low>" + number + ")(?:" + gap + "?(?<inner>" + unit + ")\\.?)?"
  + "(?:" + gap + "do" + gap + "|" + space + "?[-–—]" + gap + "?)(?<plus>\\+|plus" + gap + ")?(?<high>" + number + ")" + stop + "(?=(?:" + gap + "?(?<outer>" + unit + "))?)", "giu");
// „Klasy od pierwszej do trzeciej” to klasy 1–3, a „od ósmej do szesnastej” to godziny 8–16.
// „Od pierwszego do trzeciego” czytamy tylko po nazwie rzeczy z numerem, bo zwykle oznacza dni.
const ranks = new RegExp("(?<!\\p{L})(?:(?<=(?<!\\p{L})(?:rozdzia|punkt|etap|tom|poziom|rzęd|rząd|wiersz|zada)\\p{L}*" + gap + ")od" + gap + "(?<low>\\p{L}+)" + gap + "do" + gap + "(?<high>\\p{L}+)"
  + "|od" + gap + "(?<first>\\p{L}+ej(?:" + space + "\\p{L}+ej)?)" + gap + "do" + gap + "(?<last>\\p{L}+ej(?:" + space + "\\p{L}+ej)?))(?!\\p{L})", "giu");
const month = /^(?:stycz(?:eń|ni)|lut(?:y|ego|ym)|mar(?:zec|c(?:a|u|em))(?!\p{L})|kwie(?:cień|tni)|maj(?:a|u|em)?(?!\p{L})|czerw(?:iec|c(?:a|u|em)(?!\p{L}))|lip(?:iec|c(?:a|u|em)(?!\p{L}))|sierp(?:ień|ni)|wrze(?:sień|śni)|październik|listopad|grud(?:zień|ni))/iu;
// „Od dwóch do trzech milionów”: skala należy do obu liczb, tak jak w „2–3 mln”.
const scale = new RegExp(space + "+(?:tysi|mili)\\p{L}+$", "iu");
// „Strony 12, 13, 14 i 15” to strony 12–15. Zamieniamy je tylko wtedy, gdy druga wersja ma w tym miejscu przedział.
const joint = "(?:," + gap + "|" + gap + "(?:i|oraz|lub|albo|bądź)" + gap + ")";
const row = new RegExp(start + number + "(?:" + joint + number + ")+" + stop + "(?=(?:" + gap + "?(?<outer>" + unit + "))?)", "giu");
const before = /(?<!\p{L})(?:godz\.?|godzin\p{L}*|o|od|do|po|przed|co|za)\s+$/iu;
const split = new RegExp(joint, "iu");
// „12 i 15”, „12, 15” oraz „12 lub 15” to dwie liczby, a nie przedział.
const pair = new RegExp(start + "(?<low>" + number + ")" + joint + "(?<high>" + number + ")" + stop, "giu");
const romans = { I: 1, V: 5, X: 10, L: 50, C: 100 };

function valueOf(text) {
  if (/^-?\d/u.test(text)) return text.replace(/\s/gu, "");
  if (/^[IVXLC]+$/u.test(text)) {
    const list = [...text].map((x) => romans[x]);
    return String(list.reduce((sum, n, i) => sum + (n < list[i + 1] ? -n : n), 0));
  }
  if (oneWord(text)) return "1";
  const [said] = wordValues(text);
  return said?.id === "LICZBA" && said.at === 0 && said.size === text.length && /^\d+(?:\.\d+)?$/u.test(said.key) ? said.key.replace(".", ",") : null;
}

// „Od 5% do 10%”, „od 2 lat do 5 lat”, „od 1 dnia do 3 dni”: jednostka stoi przy obu liczbach.
function sameUnit(a, b) {
  const [x, y] = [a, b].map((u) => u.toLowerCase().replace(/ó/gu, "o").replace(/\s/gu, ""));
  return x === y || (x.length > 2 && y.length > 2 && x.slice(0, 3) === y.slice(0, 3));
}

// „Ósmej” to 8, a „dwudziestej drugiej” to 22.
function rankOf(text) {
  const [first, second] = text.toLowerCase().split(/\s+/u).map((x) => rankWord(x)?.n);
  return /\s/u.test(text) ? (first >= 20 && first < 100 && first % 10 === 0 && second < 10 ? first + second : undefined) : first;
}

const value = (text) => Number(text.replace(",", "."));

function readRanges(text) {
  const sheet = editor(text), { plain } = sheet, list = [];
  const add = (m, low, high, to = m.index + m[0].length, all = false) => {
    if (low === null || high === null) return;
    const [a, b] = [low, high].map(value);
    if (a === b) return;
    // „Od –10 do –5 stopni” to „od 5 do 10 stopni mrozu”. Cisza nocna 22–6 zachowuje kolejność.
    if (a > b && a < 0 && b < 0) [low, high] = [high, low];
    // „Wzrost o 5–10%” to nie „wzrost od 5 do 10%”, a „za 5–10 dni” to nie „od 5 do 10 dni”.
    const by = /(?<!\p{L})(?:o|co|za)\s+$/iu.exec(sheet.back(m.index))?.[0].trim().toLowerCase();
    const raw = plain.slice(m.index, to);
    list.push({ key: (by ? by + " " : "") + low + "–" + high, low, high, value: low + "–" + high, from: m.index, to, raw: raw.replace(/\s+/gu, " "), all, dash: !all && !/(?<!\p{L})do\s/iu.test(raw) });
  };
  for (const m of plain.matchAll(shape)) {
    const { low, high, inner, outer, plus } = m.groups;
    // „Od –5 do +3°C”: przy ujemnym początku plus niczego nie zmienia. W innych zapisach bywa ważny.
    if (plus && !/^-/u.test(low)) continue;
    if (inner && !(outer && sameUnit(inner, outer))) continue;
    if (month.test(outer ?? "")) continue;
    const cut = scale.test(low) === scale.test(high) || !scale.test(low) ? [low, high].map((x) => x.replace(scale, "")) : [low, high];
    const [a, b] = cut.map(valueOf);
    if (cut[1] !== high && a !== null && b !== null && value(a) < value(b)) add(m, a, b, m.index + m[0].length - high.length + cut[1].length);
    else add(m, valueOf(low), valueOf(high));
  }
  for (const m of plain.matchAll(ranks)) {
    const [low, high] = [m.groups.low ?? m.groups.first, m.groups.high ?? m.groups.last].map(rankOf);
    if (low && high) add(m, String(low), String(high));
  }
  for (const m of plain.matchAll(row)) {
    // „O godz. 8 i 9” to dwie godziny, a „8–9” jedna. „Po 2 i 3 dniach” to dwa terminy.
    if (month.test(m.groups.outer ?? "") || before.test(sheet.back(m.index))) continue;
    const items = m[0].split(split).map(valueOf);
    if (items.every((x, i) => /^\d+$/u.test(x ?? "") && (!i || x - items[i - 1] === 1))) add(m, items[0], items.at(-1), undefined, true);
  }
  return { sheet, list };
}

function place({ rows, starts, lineOf }, from, to) {
  const first = lineOf(from), last = lineOf(to - 1), left = from - starts[first];
  const cut = rows.slice(first, last + 1);
  cut[cut.length - 1] = cut.at(-1).slice(0, to - starts[last]);
  cut[0] = cut[0].slice(left);
  return { line: first + 1, column: [...rows[first].slice(0, left)].length + 1, frag: cut.join("\n"), ...(last > first ? { endLine: last + 1 } : {}) };
}

// „Strony 12–15” to cztery strony, a „strony 12 i 15” dwie. „2–3 dni” i „2 lub 3 dni” znaczą to samo.
// „Od 12 do 15” pomijamy: zmianę samych słów „od” i „do” pokazuje GRANICA.
function listedRanges(sides) {
  const out = [], keys = sides.map(({ list }) => new Set(list.map((x) => x.low + "–" + x.high)));
  for (const i of [0, 1]) {
    const open = sides[i].list.filter((x) => x.dash && value(x.high) - value(x.low) > 1 && !keys[1 - i].has(x.value));
    if (!open.length) continue;
    const { sheet } = sides[1 - i], pairs = new Map();
    for (const m of sheet.plain.matchAll(pair)) {
      const key = valueOf(m.groups.low) + "–" + valueOf(m.groups.high);
      if (!pairs.has(key)) pairs.set(key, []);
      pairs.get(key).push(m);
    }
    for (const x of open) {
      const m = pairs.get(x.value)?.shift();
      if (!m) continue;
      const own = place(sides[i].sheet, x.from, x.to), other = place(sheet, m.index, m.index + m[0].length);
      out.push({ id: "ZAKRES", before: i ? other : own, after: i ? own : other });
    }
  }
  return out;
}

// Dopisuje do wyniku przedziały zamienione na dwie liczby, o ile tego miejsca nie wskazuje już inny sygnał.
export function addRanges(result, listed) {
  const meets = (a, b) => a && b && a.line === b.line && a.column < b.column + [...b.frag].length && b.column < a.column + [...a.frag].length;
  const fresh = listed.filter((x) => !result.changes.some((c) => meets(c.before, x.before) || meets(c.after, x.after)));
  if (!fresh.length) return;
  const at = (c) => c.before ?? c.after;
  result.changes.push(...fresh);
  result.changes.sort((a, b) => at(a).line - at(b).line || at(a).column - at(b).column);
}

// Oba teksty naraz: przedział zmieniamy tylko wtedy, gdy druga wersja ma go w innym zapisie.
export function plainRanges(first, second) {
  const sides = [first, second].map(readRanges);
  const forms = sides.map(({ list }) => {
    const out = new Map();
    for (const x of list) {
      if (!out.has(x.key)) out.set(x.key, { raw: [], ranges: 0 });
      const form = out.get(x.key);
      form.raw.push(x.raw);
      if (!x.all) form.ranges++;
    }
    for (const form of out.values()) form.raw = form.raw.sort().join("\n");
    return out;
  });
  const listed = listedRanges(sides);
  const texts = sides.map(({ sheet, list }, i) => {
    for (const { key, value, from, to, all } of list) {
      const own = forms[i].get(key), other = forms[1 - i].get(key);
      // „12 i 13” oraz „12 lub 13” zostają, jeśli żadna wersja nie ma tu przedziału.
      if (other && own.raw !== other.raw && (!all || other.ranges > own.ranges)) sheet.put(from, to, value);
    }
    return rewriteRows([first, second][i], sheet.rows, sheet.found);
  });
  return { texts, listed };
}
