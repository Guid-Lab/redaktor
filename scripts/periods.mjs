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

// „Po tygodniu” i „po 7 dniach” to ten sam okres. Audyt miar widzi tylko zapis z liczbą, więc szukamy pary po drugiej stronie.
// Wiersz: biernik, dopełniacz, miejscownik, narzędnik i zapis z liczbą.
const bareSpans = [["rok", "roku", "roku", "rokiem", "1 rok"], ["półrocze", "półrocza", "półroczu", "półroczem", "1 półrocze"],
  ["kwartał", "kwartału", "kwartale", "kwartałem", "1 kwartał"], ["miesiąc", "miesiąca", "miesiącu", "miesiącem", "1 miesiąc"],
  ["tydzień", "tygodnia", "tygodniu", "tygodniem", "1 tydzień"], ["dzień", "dnia", "dniu", "dniem", "1 dzień"], ["dobę", "doby", "dobie", "dobą", "1 dobę"],
  ["godzinę", "godziny", "godzinie", "godziną", "1 godzinę"], ["kwadrans", "kwadransa", "kwadransie", "kwadransem", "1 kwadrans"],
  ["minutę", "minuty", "minucie", "minutą", "1 minutę"], ["sekundę", "sekundy", "sekundzie", "sekundą", "1 sekundę"]];
// „Od dnia doręczenia” i „na dzień 31 grudnia” nazywają chwilę.
// Przyimek, znaczenie i przypadek okresu. „W ciągu dnia” to pora, a „w ciągu kwartału” bywa kwartałem z kalendarza.
const spanLeads = [["po +(?:upływie|okresie)|z +upływem", "po", 1], ["po", "po", 2], ["przed +upływem", "przed upływem", 1], ["przed", "przed", 3],
  ["w +(?:ciągu|przeciągu|terminie|okresie)", "w ciągu", 1], ["przez +okres", "przez", 1], ["przez", "przez", 0], ["za", "za", 0], ["na +okres", "na", 1], ["na", "na", 0],
  ["od", "od", 1], ["o", "o", 0], ["w", "w", 0]];
const calendarSpan = /^(?:dzień|kwartał|półrocze)$/u;
// „Po roku 2020”, „po godzinie szesnastej” i „w ciągu roku szkolnego” nie są okresem bez liczby.
const spanEnd = "(?![\\p{L}\\p{N}_])(?! +(?:\\d(?![\\d.,\\p{Zs}]*(?:(?:zł|gr|euro|PLN|EUR|USD)(?!\\p{L})|%))|[IVX]+(?![\\p{L}\\p{N}_])|\\p{L}{3,}(?:ego|ej|ym|ą)(?!\\p{L})))";
const bareSpan = new RegExp(start + "(?:" + spanLeads.map(([lead, , form]) => "(" + lead + ") +(" + [...new Set(bareSpans.map(x => x[form]))].join("|") + ")").join("|") + ")" + spanEnd, "giu");
const joined = /[,;:]|(?<!\p{L})(?:i|a|oraz|lub|albo|ale)(?!\p{L})/iu;
const content = (text) => (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter(x => !loose.has(x)).map(key);

// „5 zł za godzinę” to stawka, „prosił o godzinę” nie podaje różnicy, „przeszli przez kwartał” mówi o miejscu,
// a „rok szkolny” ma własną nazwę. Różnicę czasu i czas trwania kwartału czyta audyt miar.
const lostElsewhere = (name, unit, before, after) => name === "o" || name === "przez" && calendarSpan.test(unit)
  || name === "za" && /\d *(?:zł|gr|euro|PLN|EUR|USD|%)(?!\p{L})[^.!?]*$/iu.test(before) || /^\p{Zs}+\p{L}{3,}(?:ny|ki|czy|wy)(?!\p{L})/u.test(after);
function bareIn(text, measure, all = false) {
  return [...text.matchAll(bareSpan)].flatMap(m => {
    const i = spanLeads.findIndex((_, n) => m[2 * n + 1]), [, name, form] = spanLeads[i];
    const row = bareSpans.find(x => x[form] === m[2 * i + 2].toLowerCase());
    if (row[0] === "dzień" && (all ? name !== "za" : name === "od" || name === "na")) return [];
    if (all && lostElsewhere(name, row[0], text.slice(0, m.index), text.slice(m.index + m[0].length))) return [];
    if (/^w/u.test(name) && (all ? row[0] === "dzień" : calendarSpan.test(row[0]))) return [];
    return [{ name, value: measure(row[4]), at: m.index, end: m.index + m[0].length, near: content(text.slice(0, m.index)).at(-1) }];
  });
}
function countedIn(text, frag, measure) {
  const n = text.indexOf(frag), before = text.slice(0, n), value = measure(frag);
  if (n < 0 || !value) return;
  const lead = spanLeads.find(([x]) => new RegExp(start + "(?:" + x + ") +$", "iu").test(before));
  return lead && { name: lead[1], value, at: new RegExp(start + "(?:" + lead[0] + ") +$", "iu").exec(before).index, end: n + frag.length };
}
export function sameSpan(rows, changes, redundant, measure) {
  const settled = [new Map(), new Map()];
  const open = changes.filter(c => c.id === "MIARA" && !(c.before && c.after) && !redundant.has(c));
  if (!open.length) return settled;
  const texts = rows.map(list => [...list.join("\n").matchAll(sentence)].map(m => m[0].replace(/[*_]/gu, "")));
  const used = new Set();
  for (const c of open) {
    const side = c.before ? 0 : 1, spot = c.before ?? c.after, frag = spot.frag.replace(/[*_]/gu, "");
    if (!measure(frag)) continue;
    const pair = texts[side].some(text => {
      const mine = countedIn(text, frag, measure);
      if (!mine || text.indexOf(frag, mine.end) >= 0) return false;
      const around = (x, s) => [content(s.slice(0, x.at)).at(-1), content(s.slice(x.end))[0]].filter(Boolean);
      const rest = (x, s) => content(s.slice(0, x.at) + " " + s.slice(x.end)).sort();
      const same = (x) => x.name === mine.name && x.value === mine.value;
      if (bareIn(text, measure).some(same)) return false;
      return texts[1 - side].some((other, i) => {
        const found = bareIn(other, measure).filter(same);
        if (found.length !== 1 || used.has(side + ":" + i + ":" + found[0].at) || !sameRest(rest(mine, text), rest(found[0], other))) return false;
        if ((joined.test(text) || joined.test(other)) && !around(mine, text).some(x => around(found[0], other).includes(x))) return false;
        used.add(side + ":" + i + ":" + found[0].at);
        return true;
      });
    });
    if (!pair) continue;
    redundant.add(c);
    settled[1 - side].set(measure(frag), (settled[1 - side].get(measure(frag)) ?? 0) + 1);
    // „Od 12 miesięcy” ma też granicę „od”, której czytnik nie widzi w „od roku”.
    const edgeOf = (x) => x.id === "GRANICA" && !(x.before && x.after) && (side ? x.after : x.before);
    const from = changes.find(x => { const at = edgeOf(x); return at && at.frag.toLowerCase() === "od" && at.line === spot.line && spot.column - at.column >= 2 && spot.column - at.column <= 6; });
    if (from) redundant.add(from);
  }
  return settled;
}

// „Zapłać w ciągu tygodnia” → „Zapłać”: okres bez liczby zniknął, a audyt miar go nie widzi. Liczymy wszystkie nazwy okresów,
// także „tygodniowy” i „co tydzień”, więc zmiana samej budowy zdania nie daje sygnału.
export function lostSpan(rows, changes, redundant, measure, settled) {
  if (!rows.some(list => list.some(line => bareSpan.test(line) || (bareSpan.lastIndex = 0)))) return;
  bareSpan.lastIndex = 0;
  const both = rows.map(read);
  for (const side of [0, 1]) {
    const own = both[side], other = both[1 - side];
    if (own.total <= other.total) continue;
    const kept = new Set(rows[1 - side].flatMap(content));
    const reported = changes.filter(c => !redundant.has(c) && /^(?:MIARA|ZAKRES|RELACJA-CZASU)$/u.test(c.id)).map(c => side ? c.after : c.before).filter(Boolean);
    const found = rows[side].flatMap((line, i) => bareIn(line, measure, true)
      .filter(x => content(line.slice(0, x.at) + " " + line.slice(x.end)).some(word => kept.has(word))).map(x => ({ ...x, line: i + 1, column: [...line.slice(0, x.at)].length + 1, frag: line.slice(x.at, x.end) })))
      .map(x => ({ ...x, unit: variant(x.frag.toLowerCase().match(/\p{L}+/gu).at(-1))?.[1] }));
    const swapped = changes.filter(c => c.id === "MIARA" && !redundant.has(c) && !(side ? c.after : c.before) && measure((side ? c.before : c.after).frag)).length;
    let room = own.total - other.total - swapped;
    for (const unit of new Set(found.map(x => x.unit))) {
      if (!unit) continue;
      const mine = found.filter(x => x.unit === unit);
      let lost = Math.min(room, own.counts.get(unit) - (other.counts.get(unit) ?? 0) - (settled[side].get(mine[0].value) ?? 0), mine.length);
      const theirs = rows[1 - side].flatMap(line => bareIn(line, measure, true)).filter(x => x.value === mine[0].value).map(x => x.near);
      for (const x of mine.filter(x => { const n = theirs.indexOf(x.near); if (n >= 0) theirs.splice(n, 1); return n < 0; })) {
        if (lost <= 0) break;
        lost--; room--;
        if (reported.some(y => y.line === x.line && y.frag.toLowerCase().includes(x.frag.toLowerCase().split(" ").at(-1)))) continue;
        const spot = { line: x.line, column: x.column, frag: x.frag };
        changes.push({ id: "MIARA", before: side ? null : spot, after: side ? spot : null });
      }
    }
  }
}
