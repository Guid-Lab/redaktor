// Znak minus przed liczbą: „-5°C”, „–5°C”, „−5°C” i „minus pięć stopni” to ta sama wartość, a „5°C” już nie.
// Moduł sprowadza te zapisy do jednego przed porównaniem, a wynik wskazuje zapis autora.
import { maskCode, proseLines, protectQuotes } from "./prose.mjs";
import { oneWord, wordValues } from "./numerals.mjs";
import { rewriteRows } from "./rewrite.mjs";

const space = "[ \\u00a0\\u202f]";
// Odstęp, także z jednym złamaniem wiersza.
const gap = "(?:" + space + "+(?:\\n" + space + "*)?|\\n" + space + "*)";
const quick = /[–−]\d|\+[\d /]|(?<!\p{L})(?:minus|plus|mrozu|zera)(?!\p{L})/iu;
// Znak stoi po odstępie, nawiasie, cudzysłowie, znaku porównania albo na początku wiersza, a po nim od razu cyfra.
const dash = new RegExp("(?<=^|[ \\u00a0\\u202f(\\[„”\"«»=:;,<>≤≥|*_]|\\d[-–])[–−](?=(?<digits>\\d[\\d \\u00a0\\u202f.,]*))", "gmu");
const word = new RegExp("(?<![\\p{L}\\p{N}_-])minus" + gap + "(?=[\\p{L}\\d])", "giu");
// „8 –16”, „10 zł –20 zł” i „10 minus 5” to zakres albo odejmowanie, a nie liczba ujemna.
const counted = new RegExp("(?:\\d|[%‰°]|(?<!\\p{L})(?:°?[CF]|zł|eur|euro|km|kg|dag|g|m|cm|mm|l|ml|h|min|s|r\\.|godz\\.|pkt|proc\\.|os\\.|szt\\.|rano|wieczorem))[*_]{0,3}" + space + "+$", "u");
const both = new RegExp("(?:\\+" + space + "?/" + space + "?[-–−]" + space + "?|(?<![\\p{L}\\p{N}_])plus(?:" + gap + "(?:(?:lub|albo)" + gap + ")?|[-–/])minus" + gap + ")(\\d)", "giu");
const sum = new RegExp("(?<!\\p{L})(?:plus|więcej|mniej|znak|temperatur\\p{L}*" + space + "+w)(?:" + space + "+lub)?" + space + "+$", "iu");

// „Plus” przed temperaturą nic nie zmienia: „+5°C” to „5°C”. Przy procentach i kwotach znaczy wzrost i zostaje.
const warm = new RegExp("(?<=^|[ \\u00a0\\u202f(\\[„”\"«»=:;,|*_])\\+(?=\\d{1,3}(?:[.,]\\d+)?" + gap + "?(?:°|stop(?:ień|ni)))", "gmu");
// „5 stopni poniżej zera” i „5 stopni mrozu” to „-5 stopni”.
const frost = new RegExp(gap + "?(?<unit>°" + space + "?C?|stop(?:ień|ni\\p{L}*)(?:" + gap + "(?:C|Celsjusza))?)" + gap + "(?<cold>poniżej" + gap + "zera|mrozu)(?![\\p{L}\\p{N}]|" + gap + "(?:bezwzgl|absolut))", "giu");
const ownCount = new RegExp("(?<![\\p{L}\\p{N}_,.+]|(?<!\\d)[–−-])(?:\\d{1,3}(?:[.,]\\d+)?|\\p{L}+(?:" + space + "\\p{L}+)?|\\p{L}+)$", "u");
const linked = new RegExp("(\\p{L}|\\d)" + space + "*(?:(?<!\\p{L})(?:do|a|i|lub|albo|oraz)" + space + "+|[-–—]" + space + "*)$", "iu");

// Półpauza z odstępem po jednej stronie bywa myślnikiem: „Kawa –8 zł” wobec „Kawa – 8 zł”.
function parted(digits, other) {
  const own = digits.replace(/[ \u00a0\u202f.,]+$/u, "");
  return new RegExp("[-–—]" + space + "+" + own.replace(/[.]/gu, "\\.") + "(?!\\d)", "u").test(other);
}

// „Jeden” i „zero” nie są tu zwykłym słowem, bo stoją po „minus”.
function wordNumber(rest) {
  const said = wordValues(rest.slice(0, 80)).find((x) => x.at === 0);
  if (said?.id === "LICZBA" && /^\d+(?:\.\d+)?$/u.test(said.key)) return { size: said.size, value: said.key.replace(".", ",") };
  const first = /^\p{L}+/u.exec(rest)?.[0] ?? "";
  if (oneWord(first)) return { size: first.length, value: "1" };
  return /^zer(?:o|a|em)$/iu.test(first) ? { size: first.length, value: "0" } : null;
}

// Liczby przed „stopni mrozu”, od końca. W przedziale „od 5 do 10 stopni mrozu” minus dotyczy obu.
function frostCounts(before) {
  const last = ownCount.exec(before)?.[0];
  if (!last) return [];
  for (const text of /^\d/u.test(last) ? [last] : [last, /\p{L}+$/u.exec(last)[0]]) {
    const said = /^\d/u.test(text) ? { size: text.length, value: text } : wordNumber(text);
    if (said?.size !== text.length) continue;
    const own = { back: text.length, size: text.length, value: said.value }, joint = linked.exec(before.slice(0, -text.length));
    if (!joint) return [own];
    const [prior] = frostCounts(before.slice(0, joint.index + joint[1].length));
    return prior ? [own, { ...prior, back: before.length - joint.index - joint[1].length + prior.back }] : [own];
  }
  return [];
}

export function plainSigns(text, other) {
  if (!quick.test(text)) return { text, places: null };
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
  for (const m of plain.matchAll(dash)) {
    const line = lineOf(m.index), from = m.index - starts[line], before = lead(line, m.index);
    if (counted.test(before) || (m[0] === "–" && parted(m.groups.digits, other))) continue;
    found.push({ line, from, to: from + 1, value: "-" });
  }
  for (const m of plain.matchAll(word)) {
    if (counted.test(lead(lineOf(m.index), m.index)) || sum.test(back(m.index))) continue;
    const at = m.index + m[0].length, rest = plain.slice(at, at + 80).split("\n")[0], said = /^\d/u.test(rest) ? { size: 1, value: rest[0] } : wordNumber(rest);
    if (said) put(m.index, at + said.size, "-" + said.value);
  }
  // „+/-5 mm” i „plus minus 5 mm” to „±5 mm”.
  for (const m of plain.matchAll(both)) put(m.index, m.index + m[0].length, "±" + m[1]);
  for (const m of plain.matchAll(warm)) {
    const line = lineOf(m.index), from = m.index - starts[line];
    if (!counted.test(lead(line, m.index))) found.push({ line, from, to: from + 1, value: "" });
  }
  for (const m of plain.matchAll(frost)) {
    const at = m.index, [own, prior] = frostCounts(back(at)), end = at + m[0].length;
    if (prior) put(at - prior.back, at - prior.back + prior.size, "-" + prior.value);
    if (own) put(at - own.back, end, "-" + own.value + " " + m.groups.unit.replace(/\s+/gu, " "));
    else put(end - m.groups.cold.length, end, "mrozu");
  }
  return rewriteRows(text, rows, found);
}
