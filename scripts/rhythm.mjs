// Ta sama częstotliwość w innym zapisie: „co 12 miesięcy” i „co rok”, „co drugi dzień” i „co dwa dni”.
import { cardinalForms, wordValues } from "./numerals.mjs";

const edge = "(?![\\p{L}\\d])", start = "(?<![\\p{L}\\d])", gap = "[ \\u00a0]+";
// Jednostka jako liczba i rodzina. Miesięcy nie przeliczamy na dni, a dni na godziny: doba jest wyjątkiem.
const units = [
  [/^s(?:ek(?:und\p{L}*)?)?$/u, 1, "s"],
  [/^min(?:ut\p{L}*)?$/u, 60, "s"],
  [/^kwadrans/u, 900, "s"],
  [/^(?:h|godz(?:in\p{L}*)?)$/u, 3600, "s"],
  [/^d(?:ób|ob)/u, 86400, "s"],
  [/^d(?:zień|ni)/u, 1, "d"],
  [/^ty(?:dzień|god)/u, 7, "d"],
  [/^mie(?:siąc|sięc)/u, 1, "m"],
  [/^kwarta/u, 3, "m"],
  [/^półrocz/u, 6, "m"],
  [/^(?:rok|lat)/u, 12, "m"],
  [/^dekad/u, 120, "m"],
];
const unit = "(sekund(?:a|y|ę|zie|ach)?|minut(?:a|y|ę|cie|ach)?|min|kwadrans(?:a|e|ów|ie|ach)?|godzin(?:a|y|ę|ie|ach)?|godz|h|dob(?:a|y|ę|ie|ach)|dób|dzień|dnia(?:ch)?|dniu|dni|tydzień|tygodni(?:a|e|u|ach)?|miesiąc(?:a|e|u|ach)?|miesięcy|kwartał(?:u|y|ów|ach)?|kwartale|półrocz(?:e|a|u|ach)?|rok(?:u)?|lat(?:a|ach)?|dekad(?:a|y|ę|zie)?)";
const ranks = ["", "", "drug", "trzec", "czwart", "piąt", "szóst", "siódm", "ósm", "dziewiąt", "dziesiąt"];
const rankForm = "(" + ranks.slice(2).join("|") + ")(?:i|a|y|ą|ie)", rank = new RegExp("^" + rankForm + "$", "u");
const word = `(?:${cardinalForms})`;
const counted = `(?:\\d+(?:[.,]\\d+)?|pół(?:tora|torej)?|${rankForm.replace("(", "(?:")}|${word}(?:${gap}${word})?)`;
const times = new Map("jedno dwu trzy cztero pięcio sześcio siedmio ośmio dziewięcio dziesięcio".split(" ").map((stem, i) => [stem + "krotnie", i + 1]));
const adverbs = { godzinnie: [3600, "s"], dziennie: [1, "d"], tygodniowo: [7, "d"], miesięcznie: [1, "m"], kwartalnie: [3, "m"], rocznie: [12, "m"] };
const adverb = "(" + Object.keys(adverbs).join("|") + ")";

const interval = new RegExp(`${start}co${gap}(?:(${counted})${gap})??${unit}${edge}`, "giu");
const single = new RegExp(`${start}raz${gap}na${gap}(?:(${counted})${gap})??${unit}${edge}`, "giu");
const within = `(?:(?:we?${gap}ciągu|na|do|we?)${gap}(?:(?:jednego|jednej|każdego|każdej|każdym)${gap})?(?:(${counted})${gap})??${unit}|${adverb})${edge}`;
const often = new RegExp(`${start}(?:(raz|jeden${gap}raz)|(${counted})(?:${gap}razy|${gap.replace("+", "*")}[x×])|(${[...times.keys()].join("|")}))${gap}${within}`, "giu");
const plain = new RegExp(`${start}(?:(?:we?${gap})?każd(?:y|ą|ego|ej|ym)${gap}${unit}|(?:co)?${adverb}|(rokrocznie))${edge}`, "giu");
const hint = /(?<!\p{L})(?:co|razy?|każd\p{L}+)[ \u00a0]|(?:dziennie|tygodniowo|miesięcznie|kwartalnie|rocznie|godzinnie|krotnie)(?!\p{L})/iu;

function numberOf(raw) {
  if (raw === undefined) return 1;
  const text = raw.toLowerCase().replace(/\u00a0/gu, " ");
  if (/^\d/u.test(text)) return Number(text.replace(",", "."));
  if (text === "pół") return 0.5;
  const ordinal = ranks.indexOf(rank.exec(text)?.[1]);
  if (ordinal > 1) return ordinal;
  const [value, ...rest] = wordValues(text);
  if (value && !rest.length && value.id === "LICZBA" && value.at === 0 && value.size === text.length) return Number(value.key);
}

// Doba to 24 godziny i jednocześnie jeden dzień, dlatego ma dwa klucze.
function amountOf(count, name) {
  const found = units.find(([rx]) => rx.test(name.toLowerCase()));
  if (!found || !(count > 0)) return;
  const [, size, family] = found, list = [family + +(count * size).toFixed(6)];
  if (size === 86400) list.push("d" + count);
  return list;
}

// Każde określenie częstotliwości: ile razy, w jakim okresie, gdzie stoi i czy liczy wykonania („raz”).
function readLine(line, row) {
  const list = [];
  const add = (m, count, span, kind, ...raw) => {
    const at = m.index, end = at + m[0].length;
    if (!count || !span || list.some((x) => at < x.end && end > x.at)) return;
    const spoken = raw.filter((x) => x && !/^\d/u.test(x)).map((x) => times.get(x.toLowerCase()) ?? numberOf(x));
    list.push({ count, span, kind, spoken, at, end, row, line, location: { line: row + 1, column: [...line.slice(0, at)].length + 1, frag: m[0] } });
  };
  for (const m of line.matchAll(often)) {
    const count = m[1] ? 1 : m[3] ? times.get(m[3].toLowerCase()) : numberOf(m[2]);
    const own = m[6] ? adverbs[m[6].toLowerCase()] : undefined;
    add(m, count, own ? [own[1] + own[0]] : amountOf(numberOf(m[4]), m[5]), count === 1 ? (/(?:^|[ \u00a0])na[ \u00a0]/iu.test(m[0]) ? "na" : "raz") : "razy", m[2], m[3], m[4]);
  }
  for (const m of line.matchAll(single)) add(m, 1, amountOf(numberOf(m[1]), m[2]), "na", m[1]);
  for (const m of line.matchAll(interval)) add(m, 1, amountOf(numberOf(m[1]), m[2]), m[1] ? "co N" : "co", m[1]);
  for (const m of line.matchAll(plain)) {
    const own = m[2] ? adverbs[m[2].toLowerCase()] : m[3] ? [12, "m"] : undefined;
    add(m, 1, own ? [own[1] + own[0]] : amountOf(1, m[1]), "co");
  }
  return list.sort((a, b) => a.at - b.at);
}

const equal = (a, b) => a.count === b.count && a.span.some((x) => b.span.includes(x));
// „Raz w roku” liczy wykonania w roku kalendarzowym, a „co 12 miesięcy” odstęp między nimi.
// „Codziennie” nie mówi, że wystarczy jeden raz, w odróżnieniu od „raz dziennie”.
const loose = (a, b) => (a.kind === "raz" && b.kind === "co N")
  || (a.kind === "raz" || a.kind === "na") && /^(?:codziennie|każdego.dnia|w.każdy.dzień)$/iu.test(b.location.frag);
const alike = (a, b) => equal(a, b) && !loose(a, b) && !loose(b, a);

// Najdłuższy wspólny ciąg: pary stoją w obu wersjach w tej samej kolejności.
function align(a, b) {
  const best = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--)
    best[i][j] = equal(a[i], b[j]) ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const pairs = [];
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (equal(a[i], b[j]) && best[i][j] === best[i + 1][j + 1] + 1) pairs.push([a[i++], b[j++]]);
    else if (best[i + 1][j] >= best[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}

const covers = (x, location) => {
  if (location?.line !== x.row + 1) return false;
  const from = location.column, to = from + [...location.frag].length;
  return from < x.location.column + [...x.location.frag].length && to > x.location.column;
};

export function readRhythms(rows) {
  const both = rows.map((lines) => lines.flatMap((line, row) => hint.test(line) ? readLine(line, row) : []));
  if (!both[0].length && !both[1].length || both[0].length * both[1].length > 4e6) return null;
  const pairs = align(...both), used = new Set(pairs.flat());
  const free = both.map((list) => list.filter((x) => !used.has(x)));
  // Ta sama wartość poza wspólną kolejnością: częstotliwości zamieniły się miejscami.
  const moved = new Set();
  for (const x of free[0]) {
    const y = free[1].find((z) => !moved.has(z) && equal(x, z));
    if (y) moved.add(x).add(y);
  }
  const rowsMoved = [0, 1].map((i) => new Set(free[i].filter((x) => moved.has(x)).map((x) => x.row)));
  const settled = pairs.filter(([a, b]) => alike(a, b) && !rowsMoved[0].has(a.row) && !rowsMoved[1].has(b.row));
  return { rows, both, settled, spans: [0, 1].map((i) => settled.map((pair) => pair[i])), free: free.map((list) => list.filter((x) => !moved.has(x))) };
}

const signals = new Set(["MIARA", "ZAKRES", "GRANICA", "LICZBA"]);
const plainText = (x) => x.location.frag.toLowerCase().replace(/[ \u00a0]+/gu, " ");
const clause = (x) => [x.line.slice(0, x.at).split(/[,.;:!?()]| (?:i|a|oraz|lub|albo) /u).at(-1), x.line.slice(x.end).split(/[,.;:!?()]| (?:i|a|oraz|lub|albo) /u)[0]].join(" ");

// Zdejmij z dalszego porównania miary i liczby z częstotliwości, które w obu wersjach znaczą to samo.
// Przy identycznym zapisie tylko wtedy, gdy zmienił się szyk: „co 8 godzin przez dwa dni”.
export function settleRhythms(rhythms, sides, numbers) {
  if (!rhythms) return sides;
  for (const [a, b] of rhythms.settled) {
    const pair = [a, b];
    if (plainText(a) === plainText(b)) {
      const inner = sides.map((items, i) => items.filter((x) => x.id === "MIARA" && x.location.line === pair[i].row + 1));
      const near = pair.map(clause);
      if (inner.some((list) => list.length !== 2) || rhythms.both.some((list, i) => list.filter((x) => x.row === pair[i].row).length !== 1)
        || inner[0][0].key !== inner[1][1].key || inner[0][1].key !== inner[1][0].key || inner[0][0].key === inner[0][1].key
        || inner.some((list, i) => !near[i].includes(list.find((x) => !covers(pair[i], x.location))?.location.frag ?? "\0"))) continue;
    }
    sides = sides.map((items, i) => items.filter((x) => !signals.has(x.id) || !covers(pair[i], x.location)));
    // Liczba słowna zna położenie całego zdania, dlatego szukamy jej po wartości.
    for (const i of [0, 1]) for (const value of pair[i].spoken) {
      const own = numbers[i].findIndex((n) => n.location.line <= pair[i].row + 1 && (n.location.endLine ?? n.location.line) > pair[i].row
        && parseFloat(n.value ?? n.key) === value);
      if (own >= 0) numbers[i].splice(own, 1);
    }
  }
  return sides;
}

// Częstotliwość zamieniona na czas trwania lub termin: „co 8 godzin” i „przez 8 godzin”, „po 8 godzinach”.
const span = new RegExp(`${start}(?:(przez|po|za|przed|do|we?${gap}ciągu|w${gap}czasie|na)${gap})?(?:upływie${gap})?(?:(${counted})${gap})??${unit}${edge}`, "giu");
const lone = new RegExp(`(?<!raz${gap})${start}we?${gap}(?:ciągu${gap})?${unit}${edge}`, "giu");
const priced = /(?:\d|(?<!\p{L})(?:zł\p{L}*|euro|dolar\p{L}*|ton\p{L}*|kg|razy?))[ \u00a0]*$/iu;
function readSpans(lines, taken) {
  return lines.flatMap((line, row) => [...line.matchAll(span)].flatMap((m) => {
    const lead = m[1]?.toLowerCase();
    // „50 zł za miesiąc” to stawka, a samo „miesiąc” bez liczby i przyimka nie mówi, jak długo trwa czynność.
    if (!lead && !m[2] || /^(?:za|na)$/u.test(lead) && priced.test(line.slice(0, m.index))) return [];
    const amount = amountOf(numberOf(m[2]), m[3]);
    const x = { amount, row, location: { line: row + 1, column: [...line.slice(0, m.index)].length + 1, frag: m[0] } };
    return amount && !taken.some((y) => covers(y, x.location)) ? [x] : [];
  }));
}

// Wersje mają tyle samo różnych częstotliwości, a żaden inny sygnał ich nie dotyczy: „raz dziennie” i „raz w miesiącu”.
// „minor” rozpoznaje sygnały, które trafią tylko do możliwych parafraz.
export function compareRhythms(rhythms, changes, minor = () => false) {
  if (!rhythms) return;
  const { rows, both, free } = rhythms;
  if (!free[0].length && !free[1].length) return;
  const told = (side, x) => changes.some((c) => covers(x, side ? c.after : c.before) && !minor(c));
  if (free[0].length === free[1].length) {
    free[0].forEach((a, i) => {
      const b = free[1][i];
      if (!told(0, a) && !told(1, b)) changes.push({ id: "ZAKRES", before: a.location, after: b.location });
    });
    return;
  }
  // „Raz w tygodniu” bez „raz” mówi tylko, kiedy coś się dzieje.
  const loneUnit = (i, x) => rows[i].some((line) => [...line.matchAll(lone)].some((m) => amountOf(1, m[1])?.some((k) => x.span.includes(k))));
  const spans = rows.map((lines, i) => readSpans(lines, both[i]));
  for (const i of [0, 1]) for (const x of free[i]) {
    if (x.count !== 1 || told(i, x)) continue;
    const same = (list) => list.filter((y) => y.amount.some((k) => x.span.includes(k)));
    const gained = same(spans[1 - i]);
    if (gained.length <= same(spans[i]).length) {
      if (x.kind === "raz" && !both[1 - i].length && loneUnit(1 - i, x) && !loneUnit(i, x))
        changes.push({ id: "ZAKRES", before: i ? null : x.location, after: i ? x.location : null });
      continue;
    }
    const other = gained[0].location;
    changes.push({ id: "RELACJA-CZASU", before: i ? other : x.location, after: i ? x.location : other });
  }
}
