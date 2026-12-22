// Zdania odwrócone. „A tańsze niż B” i „B droższe niż A”, „lampa nad stołem” i „stół pod lampą”, „bank sprzedał rodzinie”
// i „rodzina kupiła od banku” mówią to samo. Zmiana tylko jednego z dwóch elementów odwraca sens.
import { read } from "./shifts.mjs";
import { changed, locate, loose } from "./tense.mjs";

const plain = (word) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/gu, "l");
const ends = /(?:owi|ami|ach|iem|ego|emu|ymi|imi|ych|ich|om|em|ow|ie|ej|ia|iu|ym|im|[aeiouy])$/u;
const swaps = [["marek", "mark"], ["stol", "stol"], ["dzialek", "dzialk"]];
// Te same słowa wracają w kolejnych zdaniach, więc ich rdzenie zapamiętujemy.
const stems = new Map();
function stem(word) {
  let found = stems.get(word);
  if (found === undefined) {
    const x = plain(word), y = swaps.find(([z]) => z === x)?.[1] ?? x;
    if (stems.size > 50000) stems.clear();
    stems.set(word, found = y.length > 3 ? y.replace(ends, "") : y);
  }
  return found;
}
// Jedno słowo w dwóch przypadkach: „hulajnoga” i „hulajnogi”, „stół” i „stołem”.
function near(a, b) {
  if (a === b) return true;
  if (/^§/u.test(a) || /^§/u.test(b)) return false;
  const [x, y] = [stem(a), stem(b)];
  let n = 0;
  while (n < x.length && x[n] === y[n]) n++;
  return n >= 3 && n >= Math.max(x.length, y.length) - 2 && n >= Math.min(x.length, y.length) - 1;
}

// Pary, których wymiana zdań i zmiana kierunku znoszą się nawzajem.
const poles = [
  [/^(?:tańsz|taniej)/u, /^(?:droższ|drożej)/u], [/^(?:leps|lepiej)/u, /^(?:gorsz|gorzej)/u],
  [/^(?:więks|więcej)/u, /^(?:mniej)/u], [/^wyż(?:sz|si|ej)/u, /^niż(?:sz|si|ej)/u], [/^dłuż(?:sz|si|ej)/u, /^(?:krótsz|krótsi|krócej)/u],
  [/^(?:szybsz|szybsi|szybciej)/u, /^wolniej/u], [/^(?:cięższ|ciężej)/u, /^lżej/u], [/^stars/u, /^młods/u], [/^nows/u, /^stars/u],
  [/^(?:mocniej|silniej)/u, /^(?:słabsz|słabsi|słabiej)/u], [/^szers/u, /^węższ/u], [/^głęb/u, /^płyt/u], [/^trudniej/u, /^łatwiej/u],
  [/^cieple?j/u, /^(?:zimniej|chłodniej)/u], [/^(?:częstsz|częściej)/u, /^(?:rzadsz|rzadziej)/u], [/^(?:wcześniej)/u, /^(?:później)/u],
  [/^jaśniej/u, /^ciemniej/u], [/^grubs/u, /^cieńs/u], [/^bliż/u, /^dal(?:sz|ej)/u],
];
const pole = (word) => poles.flatMap(([a, b], n) => a.test(word) ? [[n, 0]] : b.test(word) ? [[n, 1]] : []);

const skip = /^(?:jest|są|był[aoy]?|byli|będzie|będą|dziś|obecnie|zawsze|też|także|znacznie|dużo|o|wiele|trochę|nieco|dopiero|już)$/u;
const fill = (x) => x.stop || skip.test(x.word) || loose.has(x.word) && !x.name;
const verbs = /^(?:stoi|stoją|wisi|wiszą|leży|leżą|znajduj\p{L}+|mieści|mieszczą|umieszczon\p{L}+|znajdował\p{L}*|stał[aoy]?|leżał[aoy]?|wisiał[aoy]?)$/u;

// „Jest tańszy niż”: słowa przed porównaniem i po nim.
function comparison(words) {
  const at = words.findIndex((x, n) => (x.word === "niż" || x.word === "od") && [1, 2].some(k => pole(words[n - k]?.word ?? "").length));
  if (at < 1 || words.some((x, n) => n !== at && x.word === "niż")) return null;
  const mark = [1, 2].map(k => at - k).find(n => pole(words[n]?.word ?? "").length);
  const right = words.slice(at + 1).filter(x => !fill(x)), left = words.slice(0, mark).filter(x => !fill(x));
  if (!left.length || !right.length || right.length > 3 || words.slice(0, at).some(x => x.stop) || words.some(x => x.word === "nie") || right.some(x => /^\d/u.test(x.word))) return null;
  return { mark: words[mark], left, right };
}
const wide = /^(?:nad|ponad|pod|przed|za)$/u;
const place = { nad: [0, 0], ponad: [0, 0], pod: [0, 1], przed: [1, 0], za: [1, 1] };
const held = /(?:em|ą|ami|im|ym|mi)$/u;
function position(words) {
  const list = words.flatMap((x, n) => wide.test(x.word) && words[n + 1] && held.test(words[n + 1].word) ? [n] : []);
  if (list.length !== 1 || words.some(x => x.word === "nie")) return null;
  const [at] = list, right = [];
  for (let n = at + 1; n < words.length && held.test(words[n].word) && right.length < 3; n++) right.push(words[n]);
  if (right.some(x => /(?:ani|eni|(?<!(?:we|wy|prze)jś)ci)em$/u.test(x.word))) return null;
  const left = [...words.slice(0, at), ...words.slice(at + 1 + right.length)].filter(x => !fill(x) && !verbs.test(x.word));
  return { mark: words[at], left, right };
}

const buy = /^(?:kupi(?:ł\p{L}*|li|ć|ę|my|)|kupuje?\p{L}*|naby(?:ł\p{L}*|li|wa\p{L}*))$/u, sell = /^(?:sprzeda(?:ł\p{L}*|li|ć|je|ją|wa\p{L}*|m|)|zby(?:ł\p{L}*|li|wa\p{L}*))$/u;
const dative = /(?:owi|om|ej|emu|[eiuy])$/u;
function trade(words) {
  const acts = words.filter(x => buy.test(x.word) || sell.test(x.word));
  if (acts.length !== 1 || words.some(x => x.word === "nie")) return null;
  const at = words.findIndex(x => x.word === "od"), side = buy.test(acts[0].word);
  if (side !== at >= 0 || words.filter(x => x.word === "od").length > 1) return null;
  const from = side ? words[at + 1] : null;
  if (side && (!from || from.stop || /^\d/u.test(from.word))) return null;
  return { mark: acts[0], buys: side, from, rest: words.filter(x => !fill(x) && x !== acts[0] && x !== from) };
}
// Kto kupuje, ten w drugim zdaniu dostaje rzecz; od kogo, ten ją sprzedaje.
function deal(a, b) {
  if (a.buys === b.buys) return null;
  const [p, q] = a.buys ? [a, b] : [b, a], giver = q.rest.filter(x => near(x.word, p.from.word));
  if (giver.length !== 1) return null;
  const buyer = p.rest.filter(x => q.rest.some(y => y !== giver[0] && near(x.word, y.word)));
  const moved = buyer.some(x => q.rest.some(y => y !== giver[0] && near(x.word, y.word) && x.word !== y.word && dative.test(y.word)));
  const stays = buyer.some(x => q.rest.indexOf(q.rest.find(y => y.word === x.word)) === 0);
  if (moved && !(dative.test(giver[0].word) && giver[0].word !== p.from.word && q.rest[0] !== giver[0])) return "same";
  return stays && dative.test(giver[0].word) ? "turned" : null;
}

const covers = (a, b) => a.length > 0 && a.every(x => b.some(y => near(x.word, y.word)));
// Wspólny rzeczownik („plan A” i „plan B”) stoi po obu stronach, więc o zamianie decydują słowa, które je różnią.
function sides(row) {
  const only = (a, b) => a.filter(x => !b.some(y => near(x.word, y.word)));
  return [only(row.left, row.right), only(row.right, row.left)];
}
function exchanged(a, b) {
  const [l1, r1] = sides(a), [l2, r2] = sides(b);
  if (!l1.length || !r1.length || !l2.length || !r2.length) return false;
  return covers(r1, l2) && covers(r2, l1) && !covers(r1, r2);
}
const kept = (a, b) => covers(a.right, b.right) && covers(b.right, a.right) && covers(a.left, b.left) && covers(b.left, a.left);

const hint = /(?<!\p{L})(?:niż|od|nad|ponad|pod|przed|za)(?!\p{L})/iu;
export function compareMirrors(rows, changes, redundant) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => hint.test(x))) return;
  const all = texts.map(read);
  all.forEach((list, side) => list.forEach((row, n) => {
    row.place = n;
    // Oznaczenie jednoliterowe („wariant A”) to nazwa, a nie spójnik.
    row.words = row.words.map((x, k) => k > 0 && x.end - x.at === 1 && /\p{Lu}/u.test(texts[side][x.at]) ? { ...x, word: `§${x.word}`, name: true } : x);
  }));
  const kinds = [comparison, position, trade];
  const [left, right] = [changed(all[0], all[1]), changed(all[1], all[0])].map(list => list.filter(x => x.words.length <= 30 && x.words.length > 2).map(row => ({ row, parts: kinds.map(f => f(row.words)) })).filter(x => x.parts.some(Boolean)));
  const places = texts.map(locate), used = new Set(), spot = ({ line, column }) => line * 1e6 + column;
  for (const p of left) for (const q of right.filter(x => Math.abs(x.row.place - p.row.place) <= 12).sort((x, y) => Math.abs(x.row.place - p.row.place) - Math.abs(y.row.place - p.row.place))) {
    if (used.has(p) || used.has(q)) continue;
    const verdict = kinds.map((_, n) => {
      const [a, b] = [p.parts[n], q.parts[n]];
      if (!a || !b) return null;
      if (n === 2) return deal(a, b);
      const x = n ? [place[a.mark.word]] : pole(a.mark.word), y = n ? [place[b.mark.word]] : pole(b.mark.word);
      const axis = x.flatMap(([k, s]) => y.filter(z => z[0] === k).map(z => z[1] === s));
      if (!axis.length) return null;
      if (exchanged(a, b)) return axis.includes(false) ? "same" : "turned";
      return n && !axis.includes(true) && a.mark.word.length + b.mark.word.length === 7 && kept(a, b) ? "turned" : null;
    });
    const n = verdict.findIndex(Boolean);
    if (n < 0) continue;
    used.add(p); used.add(q);
    const pair = [p, q], span = pair.map(({ row }, side) => [row.words[0], row.words.at(-1)].map(x => spot(places[side]({ at: x.at, word: "" }))));
    const inside = (c) => [c.before, c.after].every((loc, side) => !loc || spot(loc) >= span[side][0] && spot(loc) <= span[side][1]);
    if (verdict[n] === "same") {
      for (const c of changes) if (inside(c) && (c.id === "PRZECIWIENSTWO" || n === 0 && c.id === "GRANICA")) redundant.add(c);
      continue;
    }
    if (changes.some(c => !redundant.has(c) && inside(c) && ["PRZECIWIENSTWO", "ZAMIANA", "RELACJA-CZASU", "KOLEJNOSC", "GRANICA", "ROLE", "KIERUNEK", "STRONA", "TERMIN", "CZAS"].includes(c.id))) continue;
    const [before, after] = pair.map(({ parts }, side) => { const { at, end } = parts[n].mark; return places[side]({ at, word: texts[side].slice(at, end) }); });
    changes.push({ id: "PRZECIWIENSTWO", before, after });
  }
}
