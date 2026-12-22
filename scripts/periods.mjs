// Częstotliwość: „co miesiąc”, „raz w tygodniu”, „2 razy na dobę”, „50 zł rocznie”.
import { variant } from "./variants.mjs";
import { key, loose, sentence } from "./tense.mjs";

const edge = "(?![\\p{L}\\d])", start = "(?<![\\p{L}\\d])";
const unit = "(rok(?:u)?|kwartał(?:u|ale)?|miesiąc(?:a|u)?|tydzień|tygodni(?:a|u)|dzień|dnia|dniu|dob(?:a|ę|y|ie)|godzin(?:a|ę|y|ie))";
const adverb = "((?:co)?(?:dziennie|tygodniowo|miesięcznie|kwartalnie|rocznie|godzinnie))";
const periodic = new RegExp(start + "(?:(?:co|razy? +(?:we?|na)|(?:we? +)?każd(?:y|ą|ego|ej|ym)) +" + unit + "|" + adverb + ")" + edge, "giu");
// „50 zł za miesiąc”, „opłata na rok” i „50 zł/mies.” też podają okres, ale same nie są sygnałem: „wracam za miesiąc”.
const rate = new RegExp(start + "(?:za|na|skali|ciągu) +" + unit + edge, "giu");
const short = [["rok", /(?:\/ ?rok|p\.a\.)/giu], ["kwartał", /\/ ?kw(?:art)?(?![\p{L}\d])/giu], ["miesiąc", /(?<!\p{L})(?:mies|mc|m-c)(?!\p{L})/giu],
  ["tydzień", /(?<!\p{L})tyg(?!\p{L})/giu], ["doba", /\/ ?(?:d|24 ?h)(?![\p{L}\d])/giu], ["godzina", /(?:\/ ?h|(?<!\p{L})godz)(?!\p{L})/giu]];
const worded = new RegExp("^(?:każd(?:y|ą|ego|ej|ym)|dobę)$", "iu");
const hint = /(?<!\p{L})(?:co|razy?|każd\p{L}+)\p{Zs}|(?:dziennie|tygodniowo|miesięcznie|kwartalnie|rocznie|godzinnie)(?!\p{L})/iu;

function read(lines) {
  const list = [], others = [], counts = new Map();
  const add = (value) => counts.set(value, (counts.get(value) ?? 0) + 1);
  for (const [i, line] of lines.entries()) {
    for (const m of line.matchAll(periodic)) {
      const before = line.slice(0, m.index), value = variant((m[1] ?? m[2]).toLowerCase())?.[1];
      if (!value) continue;
      list.push({ value, location: { line: i + 1, column: [...before].length + 1, frag: m[0] }, near: (before.match(/[\p{L}\d]+/gu) ?? []).at(-1)?.toLowerCase().slice(0, 4) });
    }
    for (const m of line.matchAll(rate)) others.push(variant(m[1].toLowerCase())?.[1]);
    for (const word of line.toLowerCase().match(/\p{L}+/gu) ?? []) {
      const found = variant(word);
      if (found?.[0] === "okres") add(found[1]);
    }
    for (const [value, rx] of short) for (const _ of line.matchAll(rx)) { add(value); others.push(value); }
  }
  return { list, others, counts, total: [...counts.values()].reduce((a, b) => a + b, 0) };
}

// „Co drugi tydzień” i „co trzecią środę”: samo „co tydzień” znaczy dwa razy częściej.
const every = new RegExp(start + "co +(?:drug|trzec|czwart|piąt|szóst|siódm|ósm|dziesiąt)(?:i|a|y|ą|ie) +\\p{L}+" + edge, "giu");
const everyCount = new RegExp(start + "co +(?:\\d+|dwa|dwie|trzy|cztery|pięć|sześć|siedem|osiem|dziesięć) +\\p{L}+" + edge, "giu");
const matches = (lines, rx) => lines.flatMap((line, i) => [...line.matchAll(rx)].map((m) => ({ line: i + 1, column: [...line.slice(0, m.index)].length + 1, frag: m[0] })));

const of = (list, value) => list.filter((x) => x.value === value);

// „Każdego miesiąca” i „co miesiąc”, „raz na dobę” i „raz dziennie” to ten sam okres zapisany innymi słowami.
// Gdy obie wersje mają tyle samo takich określeń tego okresu, samo „każdego” ani „dobę” nie jest zmianą.
// Gdy w jednej wersji ubyło określeń okresu i żadne inne nie weszło na ich miejsce, zmienia się częstotliwość albo stawka.
// „settled” to częstotliwości, które druga wersja podaje w innym zapisie, np. „co rok” i „co 12 miesięcy”.
export function settlePeriods(rows, sides, changes, settled = [[], []]) {
  if (!rows.some((lines) => lines.some((line) => hint.test(line)))) return sides;
  const within = (side, { line, column }) => settled[side].some(({ location: x }) => x.line === line && x.column <= column && column < x.column + [...x.frag].length);
  const both = rows.map(read), [a, b] = both;
  for (const [i, own] of both.entries()) {
    const other = both[1 - i];
    if (own.total <= other.total) continue;
    for (const value of new Set(own.list.map((x) => x.value))) {
      const mine = of(own.list, value), theirs = of(other.list, value);
      let lost = Math.min(mine.length - theirs.length - other.others.filter((x) => x === value).length + own.others.filter((x) => x === value).length,
        own.counts.get(value) - (other.counts.get(value) ?? 0), own.total - other.total);
      if (lost <= 0) continue;
      const kept = theirs.map((x) => x.near);
      const free = mine.filter((x) => {
        if (within(i, x.location)) return false;
        const at = kept.indexOf(x.near);
        if (at >= 0) kept.splice(at, 1);
        return at < 0;
      });
      for (const { location } of free.slice(0, lost)) {
        // „Codziennie” i „każdego miesiąca” mają już własny sygnał.
        if (sides[i].some((x) => x.id === "ZAKRES" && x.location.line === location.line && x.location.column >= location.column && x.location.column < location.column + location.frag.length)) continue;
        changes.push({ id: "ZAKRES", before: i ? null : location, after: i ? location : null });
      }
    }
  }
  const [ordinal, number] = [every, everyCount].map((rx) => rows.map((lines) => matches(lines, rx)));
  for (const i of [0, 1])
    if (ordinal[i].length && !ordinal[1 - i].length && number[1 - i].length <= number[i].length)
      for (const location of ordinal[i].filter((x) => !within(i, x))) changes.push({ id: "ZAKRES", before: i ? null : location, after: i ? location : null });
  if (!sides.some((items) => items.some((x) => worded.test(x.location.frag)))) return sides;
  return sides.map((items, i) => items.filter(({ location: { line, column, frag } }) => {
    if (!worded.test(frag)) return true;
    const own = both[i].list.find(({ location: x }) => x.line === line && x.column <= column && column < x.column + x.frag.length);
    return !own || of(a.list, own.value).length !== of(b.list, own.value).length;
  }));
}

// „Przez miesiąc” to miara, a „w ciągu miesiąca” i „po miesiącu” to związek czasu. Gdy reszta zdania jest ta sama,
// okres nie zniknął: zmianę związku pokazuje RELACJA-CZASU, a brak miary byłby zbędnym zgłoszeniem.
const spanForms = [["rok", "roku", "roku"], ["miesiąc", "miesiąca", "miesiącu"], ["tydzień", "tygodnia", "tygodniu"], ["dzień", "dnia", "dniu"], ["dobę", "doby", "dobie"],
  ["godzinę", "godziny", "godzinie"], ["minutę", "minuty", "minucie"], ["kwadrans", "kwadransa", "kwadransie"], ["sekundę", "sekundy", "sekundzie"]];
const wholeSpan = /^(?:przez\s+)?(rok|miesiąc|tydzień|dzień|dobę|godzinę|minutę|kwadrans|sekundę)$/iu;
const kept = (text) => (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter(x => !loose.has(x)).map(key).sort();
function sameRest(a, b) {
  const left = [...b];
  const shared = a.filter(x => { const n = left.indexOf(x); if (n >= 0) left.splice(n, 1); return n >= 0; }).length;
  return shared > 0 && shared * 5 >= Math.max(a.length, b.length) * 3;
}
export function repeatedSpan(rows, changes, redundant) {
  const used = new Set();
  let texts;
  for (const c of changes) {
    if (c.id !== "MIARA" || (c.before && c.after)) continue;
    const side = c.before ? 0 : 1, spot = c.before ?? c.after, name = wholeSpan.exec(spot.frag)?.[1].toLowerCase();
    if (!name) continue;
    texts ??= rows.map(list => [...list.join("\n").matchAll(sentence)].map(m => m[0]));
    const [, genitive, locative] = spanForms.find(x => x[0] === name);
    const own = new RegExp("(?<!\\p{L})przez\\s+" + name + "(?!\\p{L})", "iu");
    const other = new RegExp("(?<!\\p{L})(?:w\\s+(?:ciągu|przeciągu|terminie|okresie)\\s+" + genitive + "|po\\s+(?:(?:upływie|okresie)\\s+" + genitive + "|" + locative + "))(?!\\p{L})", "iu");
    const mine = texts[side].filter(x => own.test(x) && !other.test(x) && x.includes(spot.frag)).map(x => kept(x.replace(own, " ")));
    const n = texts[1 - side].findIndex((x, i) => !used.has(side + ":" + i) && other.test(x) && !own.test(x)
      && mine.some(words => sameRest(words, kept(x.replace(other, " ")))));
    if (n < 0) continue;
    used.add(side + ":" + n);
    redundant.add(c);
  }
}
