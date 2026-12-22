// Ten sam warunek w dwóch postaciach: „chyba że odwołasz” i „jeśli nie odwołasz”, „bez biletu nie wejdziesz” i „wejdziesz tylko
// z biletem”. Zdanie sprowadza się do wzoru „jeśli [nie] W, to [nie] S”. Równe wzory o tych samych słowach mówią to samo.
import { read } from "./shifts.mjs";
import { changed, locate, loose } from "./tense.mjs";

const hint = /(?<!\p{L})(?:chyba że|bez|(?:tylko|wyłącznie|jedynie)(?:,? wtedy,?)? (?:z|ze|za|w|po|jeśli|jeżeli|gdy)|(?:jeśli|jeżeli|ile|gdy|warunkiem,? że)(?=[^.!?]* nie(?!\p{L})))(?!\p{L})/iu;
const only = /^(?:tylko|wyłącznie|jedynie)$/u, opens = /^(?:jeśli|jeżeli|gdy)$/u;
const joint = /^(?:i|a|oraz|lub|albo|bądź|ani|czy|ale|lecz|nawet|również|także)$/u;
// Przy „wszyscy”, „ktoś” i „nic” miejsce przeczenia zmienia zakres, więc takie zdania zostają do oceny.
const scope = /^(?:wszy\p{L}+|każd\p{L}+|zawsze|nikt|nikogo|nikomu|nic|niczego|nigdy|żad\p{L}+|nigdzie|ktoś|kogoś|coś|czegoś|kiedyś|gdzieś|ktokolwiek|cokolwiek|kiedykolwiek|którykolwiek|jak\p{L}+kolwiek|ob[ai]|obie|obaj|oboje|niektór\p{L}+|część|większość|dopiero|już|jeszcze|sam\p{L}{0,3})$/u;
const holds = /^(?:mam|masz|ma|mamy|macie|mają|posiada\p{L}*)$/u;
const skip = /^(?:wtedy|wówczas|ją|je|jej|go|jego|ich|że|też)$/u;
const verb = /(?:sz|my|cie|[ąęaeiyj]|[^aeiouy]uj|ł[aoy]?|li|no|to|ć|dź|ż|^jest|^są)$/u;

const alternate = [[/ó/gu, "o"], [/(?<=[^aeiouy])e(?=[ckłlnr]$)/u, ""]];
const ends = /(?:owi|ami|ach|iem|ego|emu|ymi|imi|ych|ich|om|em|ów|ie|ej|ia|iu|ię|ią|ym|im|[aąeęioóuy])$/u;
const stems = new Map();
export function stem(word) {
  if (!stems.has(word)) {
    if (stems.size > 20000) stems.clear();
    const cut = word.length > 3 ? word.replace(ends, "") : word;
    stems.set(word, alternate.reduce((s, [a, b]) => s.replace(a, b), cut.length > 2 ? cut : word).replace(/ź$/u, "z").replace(/ć$/u, "c").replace(/ń$/u, "n").replace(/ś$/u, "s"));
  }
  return stems.get(word);
}
const content = (list) => list.filter(x => !x.stop && !loose.has(x.word) && !skip.test(x.word) && !only.test(x.word));
// Przeczenie z wyrazem, do którego należy. „Nie dziś” i „nie tylko” to inne przeczenia niż zaprzeczony czasownik.
function denial(list) {
  const at = list.flatMap((x, n) => x.word === "nie" ? [n] : []);
  if (!at.length) return { no: false, verb: null };
  const next = list[at[0] + 1];
  return at.length > 1 || !next || next.stop || !verb.test(next.word) ? null : { no: true, verb: next.word };
}

function clause(words) {
  const at = words.flatMap((x, n) => opens.test(x.word) || (x.word === "ile" && words[n - 1]?.word === "o") || (x.word === "że" && (words[n - 1]?.word === "chyba" || words.slice(Math.max(0, n - 2), n).some(y => y.word === "warunkiem"))) ? [n] : []);
  if (at.length !== 1) return null;
  const [n] = at, unless = words[n].word === "że" && words[n - 1].word === "chyba";
  let from = n;
  while (from > 0 && (words[from - 1].stop || /^(?:chyba|o|pod|warunkiem|wtedy|tylko|wyłącznie|jedynie)$/u.test(words[from - 1].word))) from--;
  const lead = words.slice(from, n), strict = lead.some(x => only.test(x.word));
  if (strict && unless || words[from - 1]?.word === "nie") return null;
  const stop = words.findIndex((x, k) => k > n && x.stop), end = stop < 0 ? words.length : stop;
  if (from === 0 && stop < 0) return null;
  const cond = words.slice(n + 1, end), main = [...words.slice(0, from), ...words.slice(end)];
  if (cond.some(x => joint.test(x.word) || scope.test(x.word) || only.test(x.word)) || main.some(x => only.test(x.word))) return null;
  const [c, m] = [denial(cond), denial(main)];
  if (!c || !m || strict && main.some(x => joint.test(x.word) || scope.test(x.word))) return null;
  return { when: strict || unless ? c.no : !c.no, then: strict ? m.no : !m.no, main: content(main), cond: content(cond), verbs: [m, c], flat: false };
}
// „Bez zgody nie” i „tylko za zgodą”: warunkiem jest rzeczownik po przyimku.
function phrase(words) {
  if (words.some(x => joint.test(x.word) || scope.test(x.word) || opens.test(x.word) || x.stop)) return null;
  const without = words.flatMap((x, n) => x.word === "bez" ? [n] : []), strict = words.flatMap((x, n) => only.test(x.word) ? [n] : []);
  if (without.length + strict.length !== 1) return null;
  const own = denial(words), at = without.length ? without[0] : strict[0] + 1;
  if (!own || own.no !== Boolean(without.length) || strict.length && !/^(?:z|ze|za|w|po)$/u.test(words[at]?.word ?? "")) return null;
  const chain = [];
  for (let n = at + 1; n < words.length && words[n].word !== "nie"; n++) if (!loose.has(words[n].word)) chain.push(words[n]);
  return chain.length ? { when: false, then: false, main: content(words.filter((x, n) => n !== at)).filter(x => x !== chain[0] && x.word !== "nie"), cond: [chain[0]], chain, without: without.length > 0, verbs: [own, { no: false, verb: null }], flat: true } : null;
}

const bag = (list, held) => list.filter(x => x.word !== "nie" && !(held && holds.test(x.word))).map(x => stem(x.word)).sort().join(" ");
// Zaprzeczony czasownik ma w drugim zdaniu tę samą formę: „nie odwołasz” i „odwołasz”.
function sameVerb(a, b, left, right) {
  if (a.no && b.no) return a.verb === b.verb;
  const own = a.no ? a.verb : b.no ? b.verb : null;
  return own === null || holds.test(own) || (a.no ? right : left).some(x => x.word === own);
}
function equal(a, b, words) {
  // „Klient bez umowy nie płaci” i „klient nie płaci bez umowy”: miejsce przeczenia ocenia ZAKRES-NEGACJI.
  if (a.when !== b.when || a.then !== b.then || a.without && b.without) return false;
  const [p, q] = words;
  if (!sameVerb(a.verbs[0], b.verbs[0], p, q)) return false;
  if (!a.flat && !b.flat) return sameVerb(a.verbs[1], b.verbs[1], p, q) && bag(a.main) === bag(b.main) && bag(a.cond) === bag(b.cond);
  if (bag([...a.main, ...a.cond], true) !== bag([...b.main, ...b.cond], true)) return false;
  if (a.flat && b.flat) {
    // „Bez zgody rodzica dziecko” i „tylko za zgodą rodzica”: kolejne słowa po przyimku zgadzają się aż do końca krótszego zwrotu.
    const acts = new Set([a, b].map(x => x.verbs[0].verb));
    for (let n = 0; n < Math.min(a.chain.length, b.chain.length); n++) {
      const [x, y] = [a.chain[n], b.chain[n]];
      if (acts.has(x.word) || acts.has(y.word)) return n > 0;
      if (stem(x.word) !== stem(y.word)) return false;
    }
    return true;
  }
  const [noun, full] = a.flat ? [a, b] : [b, a], own = full.cond.filter(x => x.word !== "nie" && !holds.test(x.word));
  return own.length > 0 && full.cond.some(x => holds.test(x.word)) && own.every((x, n) => noun.chain[n] && stem(x.word) === stem(noun.chain[n].word));
}

const settled = new Set(["WARUNEK", "TRESC-WARUNKU", "NEGACJA", "ZAKRES-NEGACJI", "ZAKRES-TYLKO", "KOLEJNOSC", "WYJATEK"]);
export function compareExceptions(rows, changes, redundant) {
  if (!changes.some(c => settled.has(c.id) && !redundant.has(c))) return;
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.every(x => hint.test(x))) return;
  const all = texts.map(read);
  all.forEach(list => list.forEach((row, n) => { row.place = n; }));
  const [left, right] = [changed(all[0], all[1]), changed(all[1], all[0])].map(list => list.filter(x => x.words.length <= 40).map(row => ({ row, form: clause(row.words) ?? phrase(row.words) })).filter(x => x.form));
  const places = texts.map(locate), used = new Set(), spot = ({ line, column }) => line * 1e6 + column;
  for (const p of left) {
    const q = right.filter(x => !used.has(x) && x.row.ask === p.row.ask && Math.abs(x.row.place - p.row.place) <= 12 && equal(p.form, x.form, [p.row.words, x.row.words]))
      .sort((x, y) => Math.abs(x.row.place - p.row.place) - Math.abs(y.row.place - p.row.place))[0];
    if (!q) continue;
    used.add(q);
    const span = [p, q].map(({ row }, side) => [row.words[0], row.words.at(-1)].map(x => spot(places[side]({ at: x.at, word: "" }))));
    for (const c of changes) if (settled.has(c.id) && [c.before, c.after].every((loc, side) => !loc || spot(loc) >= span[side][0] && spot(loc) <= span[side][1])) redundant.add(c);
  }
}
