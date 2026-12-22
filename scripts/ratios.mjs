// Ta sama krotność albo część zapisana inaczej: „podwoić” i „zwiększyć dwukrotnie”, „o połowę” i „o 50%”, „co drugi” i „połowa”.
// Zwrot zamieniamy na liczbę: część całości albo stosunek nowej wielkości do dawnej. Kierunek zmiany podaje reszta zdania.
import { read } from "./shifts.mjs";
import { changed, key, locate, loose } from "./tense.mjs";

const hint = /(?<!\p{L})(?:poł[oó]w|ćwier[ćc]|jed(?:en|n\p{L}+) +(?:trzeci|czwart|piąt|dziesiąt|na )|(?:dwie|dwóch|dwoma|trzy|trzech) +(?:trzeci|czwart|piąt)|co +(?:drug|trzec|czwart|piąt|szóst|ósm|dziesiąt)|podw[oóa]j|podwoi|potr[oóa]j|potroi|\p{L}+krotnie)|(?<!\p{L})raz[ye]?(?!\p{L})/iu;
const edge = "(?![\\p{L}\\d])", start = "(?<![\\p{L}\\d.,])";
const counts = { dwa: 2, dwu: 2, dwóch: 2, dwoje: 2, dwie: 2, trzy: 3, trzech: 3, troje: 3, cztery: 4, cztero: 4, czterech: 4, pięć: 5, pięcio: 5, pięciu: 5, sześć: 6, sześcio: 6, sześciu: 6, siedem: 7, siedmio: 7, siedmiu: 7, osiem: 8, ośmio: 8, ośmiu: 8, dziewięć: 9, dziewięcio: 9, dziewięciu: 9, dziesięć: 10, dziesięcio: 10, dziesięciu: 10, dwudziestu: 20, sto: 100, stu: 100 };
const orders = [["drug", 2], ["trzec", 3], ["czwart", 4], ["piąt", 5], ["szóst", 6], ["siódm", 7], ["ósm", 8], ["dziewiąt", 9], ["dziesiąt", 10], ["dwudziest", 20], ["setn", 100]];
const nth = (word) => orders.find(([x]) => word.startsWith(x))?.[1];
const tens = { dziesięć: 10, dwadzieścia: 20, trzydzieści: 30, czterdzieści: 40, pięćdziesiąt: 50, sześćdziesiąt: 60, siedemdziesiąt: 70, osiemdziesiąt: 80, dziewięćdziesiąt: 90, sto: 100 };
const large = /^(?:jede|dwa|dwu|dwó|dwie|trzy|czter|pię|sześ|szes|siede|siedm|osiem|ośmi|dziewię)\p{L}*(?:naście|nastu|dzieści|dziestu|dziesiąt|dziesięciu|sta|stu|set|ście)$|^(?:tysi[ąę]c|milion|miliard)/u;
const names = (list) => Object.keys(list).sort((a, b) => b.length - a.length).join("|");
const ordinal = "(?:drug|trzec|czwart|piąt|szóst|siódm|ósm|dziewiąt|dziesiąt|dwudziest|setn)\\p{L}*";
const part = `(?:(?<half>poł[oó]w\\p{L}{0,2}|ćwier(?:ć|ci|cią))|(?<top>jedn(?:a|ą|ej)|dwie|dwóch|dwoma|trzy|trzech|trzema|cztery|czterech) +(?<low>${ordinal})(?: +częś\\p{L}+)?|(?<pct>\\d+(?:[.,]\\d+)?|${names(tens)}) *(?:%|procent\\p{L}*${edge}|proc\\.))`;
const near = "(?<near>prawie|niemal|około|ok\\.|ponad|niespełna|blisko|przeszło|nieco +ponad)";
const share = new RegExp(`${start}(?:(?<how>o|do) +)?(?:${near} +)?${part}${edge.replace("(?!", "(?<=[%.\\p{L}])(?!")}`, "giu");
const every = new RegExp(`${start}(?:${near} +)?(?:co +(?<each>${ordinal}) +(?<unit>\\p{L}+)|jed(?:en|na|no) +na +(?<of>${names(counts)}|\\d+))${edge}`, "giu");
const fold = new RegExp(`${start}(?:${near} +)?(?:(?<n>${names(counts)}|\\d+)(?:-?krotnie| +raz[ye]?)|(?<twice>podw(?:oi|oj|aj|ój(?!n))\\p{L}*)|(?<thrice>potr(?:oi|oj|aj|ój(?!n))\\p{L}*))${edge}`, "giu");
const time = /^(?:dzień|dni|dob|tydz|tyg|miesi|rok|lat|kwarta|godz|minut|sekund|noc|wiecz|poran|poniedz|wtor|śr[oó]d|czwart|piąt|sobot|niedz|wers|lini|wiersz|stron|rząd|rzęd|krok|raz)/u;
const month = /^ +(?:stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia|roku|miesiąca|tygodnia|dnia|nocy|wieku)/u;

const down = /(?<!\p{L})(?:mniej|niż(?:ej|sz)|krót(?:sz|ko)|krócej|taniej|tańsz|wolniej|wolniejsz|rzadziej|rzadsz|lżej|zmal|zmniejsz|spad|obniż|skróc|skrac|skróć|malej|mala|zredukow|reduk|ogranicz|tnie|obci|przyci|uszczupl|potania|stania)/u;
const up = /(?<!\p{L})(?:więcej|wyż(?:ej|sz)|więks|dłuż|drożej|droższ|szybciej|szybsz|częściej|częstsz|wzr[oa]s|wzrós|rośn|r[oó]sł|urosł|urós|zwięks|podnie|podnio|podnosz|podniós|podwyższ|zdroż|podroż|wydłuż|przyby|podw(?:oi|oj|aj|ój(?!n))|potr(?:oi|oj|aj|ój(?!n)))/u;
const drift = /^(?:zmal|zmniejsz|spad|obniż|skróc|skrac|skróć|wzr|rośn|r[oó]sł|zwięks|podnie|podnio|podnosz|podniós|podwyższ|więcej|jest|się|liczb)/u;

// Zwraca zwroty z liczbą i słowa zdania poza nimi. „Do połowy maja” i „co drugi dzień” to czas, a nie część.
function ratios(row, text) {
  const from = row.words[0].at, raw = text.slice(from, row.words.at(-1).end + 2).toLowerCase(), list = [];
  const sense = down.test(raw) === up.test(raw) ? 0 : down.test(raw) ? -1 : 1;
  const both = sense === 0 && down.test(raw);
  const push = (m, id) => list.push({ id, at: from + m.index, end: from + m.index + m[0].length, near: m.groups.near ?? "", verb: Boolean(m.groups.twice || m.groups.thrice) });
  const name = (value) => value.toFixed(3);
  for (const m of raw.matchAll(share)) {
    const { half, top, low, pct, how } = m.groups;
    if (half && month.test(raw.slice(m.index + m[0].length))) continue;
    if (low && low.startsWith("drug")) continue;
    const value = half ? half.startsWith("ć") ? 0.25 : 0.5 : low ? ({ jedn: 1, dwie: 2, dwóc: 2, dwom: 2, trzy: 3, trze: 3, czte: 4 })[top.slice(0, 4)] / nth(low) : (tens[pct] ?? Number(pct.replace(",", "."))) / 100;
    const next = /^ +(\p{L}+)/u.exec(raw.slice(m.index + m[0].length))?.[1] ?? "";
    push(m, !how ? `część ${name(value)}` : both ? `${how} ${name(value)}` : `razy ${name(how === "do" ? value : sense < 0 ? 1 - value : 1 + value)}`);
    if (how) Object.assign(list.at(-1), { how, next });
  }
  for (const m of raw.matchAll(every)) {
    const { each, unit, of } = m.groups;
    if (unit && time.test(unit)) continue;
    push(m, `część ${name(1 / (each ? nth(each) : counts[of] ?? Number(of)))}`);
    if (unit) list.at(-1).end -= m[0].length - m[0].lastIndexOf(unit) + 1;
  }
  for (const m of raw.matchAll(fold)) {
    const { n, twice, thrice } = m.groups, value = twice ? 2 : thrice ? 3 : counts[n] ?? Number(n);
    push(m, both ? `krotnie ${value}` : `razy ${name(sense < 0 ? 1 / value : value)}`);
  }
  const free = row.words.filter(x => !x.stop && !list.some(y => x.at >= y.at && x.at < y.end));
  return { list, numbers: free.filter(x => /^\d/u.test(x.word) || x.word in counts || x.word in tens || large.test(x.word)).map(x => x.word).sort().join(" "), rest: free.filter(x => !loose.has(x.word) && !drift.test(x.word)).map(x => key(x.word)) };
}

export function compareRatios(rows, changes, redundant) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => hint.test(x))) return;
  const all = texts.map(read);
  all.forEach(list => list.forEach((x, n) => { x.place = n; }));
  const sides = [changed(all[0], all[1]), changed(all[1], all[0])].map((list, side) => list.flatMap(row => row.words.length > 60 ? [] : [{ row, place: row.place, ...ratios(row, texts[side]) }]));
  const found = [];
  for (const p of sides[0]) for (const q of sides[1]) {
    if (Math.abs(p.place - q.place) > 12 || !p.list.length && !q.list.length) continue;
    if (!(p.list.length && q.list.length) && !(p.list[0] ?? q.list[0]).verb) continue;
    const left = q.rest.slice();
    let n = 0;
    for (const x of p.rest) { const k = left.indexOf(x); if (k >= 0) { left.splice(k, 1); n++; } }
    if (n * 2 < Math.max(p.rest.length, q.rest.length) || !n) continue;
    found.push({ p, q, n, gap: Math.abs(p.place - q.place) });
  }
  const starts = texts.map(text => { const list = [0]; for (let n = text.indexOf("\n"); n >= 0; n = text.indexOf("\n", n + 1)) list.push(n + 1); return list; });
  const spot = (loc, side) => { const at = starts[side][loc.line - 1] + loc.column - 1; return [at, at + loc.frag.length]; };
  const used = new Set(), places = texts.map(locate);
  for (const { p, q } of found.sort((x, y) => y.n - x.n || x.gap - y.gap)) {
    if (used.has(p) || used.has(q)) continue;
    used.add(p); used.add(q);
    const pair = [p, q], touch = (c, ids) => ids.includes(c.id) && !redundant.has(c) && [c.before, c.after].some((loc, side) => {
      if (!loc) return false;
      const [from, to] = spot(loc, side);
      return pair[side].list.some(x => from < x.end && to > x.at);
    });
    // Zmiana, która po jednej stronie leży poza zdaniem z tym zwrotem, dotyczy czegoś innego.
    const own = (c) => [c.before, c.after].every((loc, side) => {
      if (!loc) return true;
      const [from, to] = spot(loc, side), { words } = pair[side].row;
      return from < words.at(-1).end && to > words[0].at;
    });
    // „O połowę strony” i „do połowy strony”: ta sama część tej samej rzeczy, raz jako ubytek, raz jako reszta.
    const [x, y] = [p.list[0], q.list[0]], split = p.list.length === 1 && q.list.length === 1 && x.how && y.how && x.how !== y.how && x.next.length > 3 && x.next === y.next;
    const same = !split && p.list.length === q.list.length && p.list.map(x => x.id).sort().join() === q.list.map(x => x.id).sort().join();
    if (same) {
      if (p.numbers !== q.numbers) continue;
      const ids = ["LICZBA", "PROCENT", "ZAKRES", ...(p.list.every((x, n) => x.near === q.list[n].near) ? ["GRANICA"] : [])];
      for (const c of changes) if (touch(c, ids) && own(c)) redundant.add(c);
      continue;
    }
    if (p.list.length > 1 || q.list.length > 1 || changes.some(c => touch(c, ["LICZBA", "PROCENT", "ZAKRES", "GRANICA", "MIARA", "PRZECIWIENSTWO", "CZESTOTLIWOSC"]))) continue;
    // „2 razy więcej” i „2 razy mniej”: zwrot jest ten sam, a kierunek sprawdza osobna reguła.
    if (x && y && texts[0].slice(x.at, x.end) === texts[1].slice(y.at, y.end)) continue;
    const [before, after] = pair.map(({ list: [x] }, side) => x ? places[side]({ at: x.at, word: texts[side].slice(x.at, x.end) }) : null);
    changes.push({ id: "LICZBA", before, after });
  }
}
