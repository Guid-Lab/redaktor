// Zwroty, w których o sensie decyduje przyimek albo całe wyrażenie: „na czczo” i „po posiłku”, „do arkusza” i „z arkusza”,
// „na parterze” i „na drugim piętrze”, „zawiera gluten” i „bezglutenowy”. Reszta zdania musi zostać ta sama.
import { read } from "./shifts.mjs";
import { changed, locate, loose } from "./tense.mjs";
import { stem } from "./exceptions.mjs";

const meal = "(?:posił(?:ek|k)\\p{L}*|jedzeni\\p{L}+|śniadani\\p{L}+|obi(?:ad|edzi)\\p{L}*|kolacj\\p{L}+)";
const start = "(?<![\\p{L}\\d])", edge = "(?![\\p{L}\\d])";
const ordinal = "(?:pierwsz|drugi|trzeci|czwart|piąt|szóst|siódm|ósm|dziewiąt|dziesiąt|ostatni|najwyższ|górn)\\p{L}* ";
// Każdy zwrot daje rodzinę i wartość. Wartość pusta mówi, że parę ocenia inna reguła.
const phrases = [
  { name: "posiłek", rx: new RegExp(`${start}(?:na (czczo)|(przed|po|podczas|w trakcie|w czasie) ${meal})${edge}`, "u"),
    value: (m) => m[1] ?? (m[2] === "przed" ? "" : "syty") },
  { name: "kondygnacja", rx: new RegExp(`${start}(?:na|w) (?:${ordinal})?(?:(parterze)|(piętrze|piętrach)|(piwnic[ya]\\p{L}*|suter[ey]n\\p{L}+)|(poddaszu))${edge}`, "u"),
    value: (m) => ["parter", "piętro", "piwnica", "poddasze"][m.slice(1).findIndex(Boolean)] },
];
const holds = /^zawiera(?:ją|ł[aoy]?|ły|li)?$/u;
const free = /^bez(gluten|laktoz|cukr|alkohol|kofein|tłuszcz|mięs|zapach)(?:ow|n)(?:[yaeią]|ego|ej|ym|ych|ymi|emu)$/u;
const into = /^do$/u, from = /^(?:z|ze|od)$/u;
// „Na wniosek” i „z wniosku” znaczą to samo, dlatego „na” liczy się tylko przy miejscu zapisu albo wpłaty.
const store = /^(?:kont|rachun|serwer|dysk|kart|pulpit)/u;
const give = /^(?:prze|wy|do)(?:ślij|syłaj|słać|syłać|słał[aoy]?|syła\p{L}*)$|^(?:wgraj|wgrać|wgrał[aoy]?|załaduj|załadować|przekaż|przekazać|wpłać|wpłacić)$/u;
const take = /^(?:pobierz|pobrać|pobrał[aoy]?|pobieraj|pobiera\p{L}*|odbierz|odebrać|ściągnij|ściągnąć|wypłać|wypłacić)$/u;

const bag = (words) => words.filter(x => !loose.has(x) && /[\p{L}\d]/u.test(x)).map(stem).sort().join(" ");
function phrase(text) {
  const out = [];
  for (const { name, rx, value } of phrases) {
    const m = rx.exec(text);
    if (m) out.push({ name, value: value(m), rest: bag((text.slice(0, m.index) + text.slice(m.index + m[0].length)).split(" ").filter(Boolean)) });
  }
  return out;
}
// „Nie zawiera cukru” i „jest bez cukru”, osobno „jest bezcukrowy”: składnik i to, czy jest w produkcie.
function part(words) {
  const at = words.findIndex((x, n) => holds.test(x) || free.test(x) || (/^(?:bez|z|ze)$/u.test(x) && (/^(?:jest|są)$/u.test(words[n - 1] ?? "") || words.length === 2)));
  if (at < 0 || words.filter(x => x === "nie").length > 1) return null;
  const word = words[at], own = word.match(free), noun = own ? own[1] : words[at + 1];
  if (!noun || noun === "nie") return null;
  const verb = /^(?:jest|są)$/u.test(words[at - 1] ?? "") ? at - 2 : at - 1, no = words[verb] === "nie";
  if (words.includes("nie") && !no) return null;
  const root = stem(noun).replace(/^cukier$/u, "cukr"), lead = words.slice(0, no ? verb : at), tail = words.slice(own ? at + 1 : at + 2);
  return { root, has: own || word === "bez" ? no : !no, kind: own ? "cecha" : word, rest: bag([...lead, ...tail]) };
}
function direction(a, b) {
  if (a.length !== b.length) return false;
  let turned = 0, verbs = 0;
  for (let n = 0; n < a.length; n++) {
    const [x, y] = [a[n], b[n]], next = [a[n + 1] ?? "", b[n + 1] ?? ""];
    if (x === y) continue;
    if ((into.test(x) && from.test(y)) || (from.test(x) && into.test(y))) {
      if (next[0] !== next[1] || /^\d/u.test(next[0])) return false;
      turned++;
    } else if ((x === "na" && /^ze?$/u.test(y) || y === "na" && /^ze?$/u.test(x)) && store.test(next[0]) && stem(next[0]) === stem(next[1])) turned++;
    else if ((give.test(x) && take.test(y)) || (take.test(x) && give.test(y))) verbs++;
    else if (stem(x) !== stem(y) || loose.has(x)) return false;
  }
  return turned === 1 && verbs < 2;
}

// „Wybierz jedno: kawę albo herbatę” wyklucza wzięcie obu.
const one = /^jedn(?:o|ą|ego|ej|en)$/u, either = /^(?:albo|lub|bądź)$/u, both = /^(?:i|oraz)$/u;
function choice(p, q) {
  const [a, b] = [p, q].map(list => list.filter(x => !one.test(x) && /[\p{L}\d]/u.test(x)).map(x => either.test(x) || both.test(x) ? x : stem(x)));
  return a.length === b.length && [p, q].some(list => list.some(x => one.test(x))) &&
    a.filter((x, n) => x !== b[n]).length === 1 && a.every((x, n) => x === b[n] || (either.test(x) && both.test(b[n])) || (both.test(x) && either.test(b[n])));
}

const lacking = (from, other) => from.filter(x => !other.includes(x)).sort().join(" ");

export function compareContrasts(rows, changes, redundant) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1]) return;
  const all = texts.map(read);
  all.forEach(list => list.forEach((row, n) => { row.place = n; }));
  const shape = (list) => list.filter(x => x.words.length > 1 && x.words.length <= 40).map(row => ({ row, words: row.words.map(x => x.word) }))
    .map(x => ({ ...x, phrases: phrase(x.words.join(" ")), part: part(x.words) }));
  const [left, right] = [shape(changed(all[0], all[1])), shape(changed(all[1], all[0]))];
  const places = texts.map(locate), used = new Set(), spot = ({ line, column }) => line * 1e6 + column;
  const within = (loc, [from, to]) => spot(loc) >= from && spot(loc) <= to;
  // „Kuchnia na parterze, łazienka na piętrze” po zamianie pięter to jedna zamiana, wskazana już osobno.
  const swaps = changes.filter(c => c.id === "ZAMIANA" && c.before && c.after && !redundant.has(c));
  const verdict = (p, q) => {
    if (p.row.ask !== q.row.ask) return "";
    if (p.phrases.some(x => x.value && q.phrases.some(y => y.name === x.name && y.value && y.value !== x.value && y.rest === x.rest))) return "inne";
    if (p.part && q.part && p.part.root === q.part.root && p.part.kind !== q.part.kind && p.part.rest === q.part.rest) {
      // „Bezglutenowy” dopuszcza do 20 mg/kg glutenu, a „bezalkoholowy” do 0,5% alkoholu, więc nie zastępują „nie zawiera”.
      if (p.part.has === q.part.has) return [p, q].some(x => x.part.kind === "cecha") ? "" : "to samo";
      return "inne";
    }
    if (p.part?.kind === "cecha" && q.part?.kind === "cecha" && p.part.rest === q.part.rest && (p.part.root !== q.part.root || p.part.has !== q.part.has)) return "inne";
    return direction(p.words, q.words) || choice(p.words, q.words) ? "inne" : "";
  };
  const pairs = [];
  for (const p of left) {
    const q = right.filter(x => !used.has(x) && Math.abs(x.row.place - p.row.place) <= 12 && verdict(p, x))
      .sort((x, y) => Math.abs(x.row.place - p.row.place) - Math.abs(y.row.place - p.row.place))[0];
    if (!q) continue;
    used.add(q);
    pairs.push({ p, q });
  }
  for (const pair of pairs) {
    const { p, q } = pair, span = [p, q].map(({ row }, side) => [row.words[0], row.words.at(-1)].map(x => spot(places[side]({ at: x.at, word: "" }))));
    Object.assign(pair, { span, gone: lacking(p.words, q.words), came: lacking(q.words, p.words),
      swapped: swaps.some(c => within(c.before, span[0]) || within(c.after, span[1])) });
  }
  for (const { p, q, span, gone, came, swapped } of pairs) {
    if (swapped || (gone && pairs.some(x => x.swapped && x.gone === came && x.came === gone))) continue;
    const own = changes.filter(c => (c.before || c.after) && [c.before, c.after].every((loc, side) => !loc || within(loc, span[side])));
    if (verdict(p, q) === "to samo") own.filter(c => /^(?:NEGACJA|WARUNEK|PRZECIWIENSTWO|ZAKRES-NEGACJI)$/u.test(c.id)).forEach(c => redundant.add(c));
    else if (!own.some(c => !redundant.has(c))) {
      const [before, after] = [p, q].map(({ row }, side) => places[side]({ at: row.words[0].at, word: texts[side].slice(row.words[0].at, row.words.at(-1).end) }));
      changes.push({ id: "PRZECIWIENSTWO", before, after });
    }
  }
}
