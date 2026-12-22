// Kto działa, a kogo to dotyczy: „klient został oszukany przez sprzedawcę” i „klient oszukał sprzedawcę” to dwa różne zdarzenia.
// Tak samo „pożyczyć od brata” i „pożyczyć bratu”: rzecz przechodzi w przeciwną stronę.
import { read } from "./shifts.mjs";
import { roles } from "./parties.mjs";
import { changed, key, locate } from "./tense.mjs";

const being = /^(?:zosta(?:ł[aoy]?|li|nie|ną|je|ją)|jest|są|był[aoy]?|byli|będzie|będą|bywa(?:ją)?)$/u;
const passive = /(?:[nt][yaei]|eni|ani)$/u;
const plain = (word) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/gu, "l");
function kin(a, b) {
  const [x, y] = [plain(a), plain(b)];
  let n = 0;
  while (n < x.length && x[n] === y[n]) n++;
  return n >= 4 && n >= Math.min(x.length, y.length) - 4;
}
const skip = /^(?:nie|już|też|także|to|ten|ta|te|tę|tego|jego|jej|ich|nasz\p{L}*|swoj\p{L}+|swego|nowy|nowa|nowe)$/u;
// Forma po „przez”, która nie może być mianownikiem: „sprzedawcę”, „listonosza”, „lekarzy”.
function object(word, plural) {
  const role = roles.get(word);
  if (role) return !/n/iu.test(role.cases);
  if (/(?:ę|ów)$/u.test(word)) return true;
  return /[^aeiouyąęó]a$/u.test(word) && !/(?:stwa|enia|ania|cia|ta)$/u.test(word) && !plural;
}

// „X został oceniony przez Y”: X ponosi skutek, Y działa.
function suffer(words) {
  const by = words.findIndex(x => x.word === "przez");
  if (by < 2 || words.filter(x => x.word === "przez").length !== 1) return null;
  const be = words.findIndex(x => being.test(x.word));
  if (be < 1) return null;
  const verb = words.find((x, n) => n !== by && Math.abs(n - be) <= 3 && n > be && !x.stop && passive.test(x.word) && x.word.length > 4);
  const agent = words.slice(by + 1).find(x => !x.stop && !skip.test(x.word));
  const patient = words.slice(0, be).filter(x => !x.stop && !skip.test(x.word));
  if (!verb || !agent || !patient.length || words.slice(0, be).some(x => x.stop)) return null;
  return { verb, agent, patient };
}
function turned(done, words) {
  if (words.some(x => x.word === "przez" || being.test(x.word))) return null;
  const at = words.findIndex(x => !x.stop && kin(x.word, done.verb.word) && !passive.test(x.word));
  if (at < 0) return null;
  const verb = words[at].word, plural = /(?:ły|li|ą)$/u.test(verb);
  const target = words.find(x => x.word === done.agent.word);
  if (!target || !object(target.word, plural)) return null;
  // Ten, kto ponosił skutek, stoi teraz w mianowniku.
  const doer = done.patient.find(x => words.some((y, n) => y.word === x.word && words[n - 1]?.word !== "od" && y !== target));
  return doer ? { target, doer } : null;
}

const lend = /^(?:wy|za|od)?(?:pożycz|najm|najął|najęł|najęl|dzierżaw|wynaj|podnaj)\p{L}*$/u;
const learn = /^(?:dowiedz|dowie|dowied|dowiad)\p{L}*$/u, tell = /^(?:powiedz|powie|powiad|opowi|przekaż|przekaz|poinform)\p{L}*$/u;
const take = /^(?:odebra|odbier|odbior|zabra|zabier|zabior)\p{L}*$/u;
const group = (word) => lend.test(word) ? "lend" : learn.test(word) ? "learn" : tell.test(word) ? "tell" : take.test(word) ? "take" : null;
const dative = /(?:owi|emu|om|ej|u|e|y|i|im|ym)$/u, before = new Set("od do dla w we na z ze o u po przy przed za nad pod przez bez ku".split(" "));
// „Od brata” wskazuje, skąd rzecz pochodzi, a „bratu”, dokąd trafia.
function source(words) {
  const acts = words.filter(x => !x.stop && group(x.word));
  if (acts.length !== 1) return null;
  const list = [];
  words.forEach((x, n) => {
    if (x.word !== "od" && x.word !== "ode") return;
    const next = words.slice(n + 1, n + 3).find(y => !y.stop && !skip.test(y.word) && !/^(?:\d|dnia$|dziś$|jutra$|razu$|roku$|rana$)/u.test(y.word));
    if (next) list.push(next);
  });
  return { act: acts[0], group: group(acts[0].word), from: list };
}
const near = (a, b) => { const [x, y] = [plain(a), plain(b)]; let n = 0; while (n < x.length && x[n] === y[n]) n++; return n >= 3 && n >= Math.min(x.length, y.length) - 3 || key(a) === key(b); };
function direction(words, other) {
  const a = source(words), b = source(other);
  if (!a || !b || a.from.length !== 1 || b.from.length) return null;
  if (a.group !== b.group && !(a.group === "learn" && b.group === "tell")) return null;
  const from = a.from[0];
  const to = other.find((x, n) => !x.stop && x !== b.act && near(from.word, x.word) && x.word !== from.word && dative.test(x.word) && !before.has(other[n - 1]?.word));
  const same = b.group === "tell" && other.find((x) => x.word === from.word);
  // „Od firmy” i „firmie”: forma bez przyimka musi być celownikiem.
  const role = to && roles.get(to.word);
  if (role && !/[dl]/iu.test(role.cases)) return null;
  const hit = to ?? (same || null);
  return hit ? [from, hit] : null;
}

export function compareVoice(rows, changes, redundant) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => /(?<!\p{L})(?:przez|ode?)(?!\p{L})/iu.test(x))) return;
  const all = texts.map(read);
  all.forEach(list => list.forEach((x, n) => { x.place = n; }));
  const sides = [changed(all[0], all[1]), changed(all[1], all[0])].map(list => list.filter(x => x.words.length <= 40));
  const places = texts.map(locate), used = new Set();
  const known = (c) => !redundant.has(c) && ["ROLE", "KIERUNEK", "STRONA", "ZAMIANA"].includes(c.id);
  const inside = (loc, side, row) => {
    if (!loc) return false;
    const from = places[side]({ at: row.words[0].at, word: "" }), to = places[side]({ at: row.words.at(-1).at, word: "" });
    return (loc.line > from.line || loc.line === from.line && loc.column >= from.column) && (loc.line < to.line || loc.line === to.line && loc.column <= to.column);
  };
  for (const side of [0, 1]) for (const p of sides[side]) {
    const done = suffer(p.words), move = p.words.some(x => /^ode?$/u.test(x.word));
    if (!done && !move) continue;
    const pool = sides[1 - side].filter(q => Math.abs(q.place - p.place) <= 12 && !used.has(q)).sort((x, y) => Math.abs(x.place - p.place) - Math.abs(y.place - p.place));
    for (const q of pool) {
      const back = done && turned(done, q.words), found = back ? [done.agent, back.target] : move ? direction(p.words, q.words) : null;
      if (!found || used.has(p)) continue;
      used.add(p); used.add(q);
      const pair = side ? [q, p] : [p, q], [x, y] = side ? found.toReversed() : found;
      if (changes.some(c => known(c) && (inside(c.before, 0, pair[0]) || inside(c.after, 1, pair[1])))) continue;
      const mark = (n, word) => places[n]({ at: word.at, word: texts[n].slice(word.at, word.end) });
      changes.push({ id: "ROLE", before: mark(0, x), after: mark(1, y) });
    }
  }
}
