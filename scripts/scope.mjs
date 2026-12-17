// Przeczenie przeniesione do innej części zdania: „Klient nie zgłosił, że towar jest uszkodzony” i „Klient zgłosił,
// że towar nie jest uszkodzony” mają po jednym „nie”, ale mówią co innego.
import { changed, key, locate } from "./tense.mjs";
import { close, plan, read } from "./hidden.mjs";

const hint = /(?<!\p{L})nie(?!\p{L})/iu;
// Po tych słowach przeczenie obejmuje też następne słowo: „nie została wydana”, „nie jest wymagane”.
const helper = /^(?:jest|są|był[aoy]?|byli|będzie|będą|został[aoy]?|zostali|zostanie|zostaną|bywa|powin\p{L}+)$/u;
// „Nie sądzę, że zdąży” i „sądzę, że nie zdąży” znaczą to samo.
const raising = /^(?:sądz\p{L}+|myśl\p{L}+|uważa\p{L}*|wydaje|wydawał[oa]?|przypuszcza\p{L}*|wierz\p{L}+|chc\p{L}+|chci\p{L}+|spodziewa\p{L}*|wygląda)$/u;
// „Nie jest prawdą, że firma zapłaciła” przeczy całemu zdaniu, czyli mówi to samo co „firma nie zapłaciła”.
const whole = /^(?:prawd\p{L}+|tak|zdarz\p{L}+)$/u;
// „Nie tylko”, „nie wszyscy” i „nie później niż” nie przeczą czynności. Czytają je inne sygnały.
const other = /^(?:tylko|wszys\p{L}+|każd\p{L}+|zawsze|mniej|więcej|później|wcześniej|dłużej|krócej|niż|bez|ani|nie|[,;:])$/u;
const cut = /^(?:[,;:]|że|czy|żeby|aby|by|iż)$/u;
const covers = /^(?:NEGACJA|ZAKRES-NEGACJI|PRZECIWIENSTWO|ZAMIANA|KOLEJNOSC|TRESC-WARUNKU|WARUNEK|ZAKRES|ZRODLO|MODALNOSC)$/u;

// Przeczenia zdania: zaprzeczone słowa i numer części zdania, w której stoją.
function denials(row) {
  if (row.denials) return row.denials;
  const part = [], list = [], taken = new Set();
  let now = 0;
  for (const [n, x] of row.words.entries()) { if (cut.test(x.word) && n && !cut.test(row.words[n - 1].word)) now++; part.push(now); }
  for (const [n, x] of row.words.entries()) {
    const head = row.words[n + 1];
    if (x.word !== "nie" || !head || other.test(head.word)) continue;
    const keys = [key(head.word)];
    taken.add(n + 1);
    // „Nie jest wymagane”, „nie została jeszcze wydana”: przeczenie sięga do orzecznika.
    if (helper.test(head.word)) for (let k = n + 2; k < Math.min(row.words.length, n + 4) && !cut.test(row.words[k].word); k++) {
      if (row.words[k].word.length < 4) continue;
      keys.push(key(row.words[k].word));
      taken.add(k);
      break;
    }
    list.push({ at: x, head, keys, part: part[n], n });
  }
  return row.denials = { list, part, taken, all: new Set(list.flatMap(x => x.keys)) };
}

export function compareScope(rows, changes, redundant) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.every(x => hint.test(x))) return;
  const all = texts.map(read), places = texts.map(locate);
  const jobs = plan([changed(all[0], all[1]), changed(all[1], all[0])], p => p.words.some(x => x.word === "nie") ? true : null);
  const spot = (side, x) => places[side]({ at: x.at, word: texts[side].slice(x.at, x.at + x.word.length) });
  // Alarmy, które już stoją w zdaniu, wystarczą. Lista powstaje raz, żeby długi dokument nie rósł z kwadratem długości.
  const held = changes.filter(c => !redundant.has(c) && covers.test(c.id));
  const none = new Set();
  const inside = (side, row, loc) => {
    if (!loc) return false;
    const [from, to] = row.span ??= [spot(side, row.words[0]), spot(side, row.words.at(-1))];
    return (loc.line > from.line || (loc.line === from.line && loc.column >= from.column)) && (loc.line < to.line || (loc.line === to.line && loc.column <= to.column));
  };
  for (const { side, p, list } of jobs ?? []) {
    if (side) continue;
    const mine = denials(p);
    if (!mine.list.length) continue;
    let best = null;
    for (const q of list) {
      if (q.text === p.text) continue;
      const score = close(p, q, none);
      if (score >= 0.5 && score > (best?.score ?? 0)) best = { q, score };
    }
    if (!best) continue;
    const { q } = best, theirs = denials(q);
    // Inna liczba przeczeń to sprawa sygnału NEGACJA.
    if (theirs.list.length !== mine.list.length) continue;
    const found = moved(p, mine, q, theirs) ?? moved(q, theirs, p, mine)?.reverse();
    if (!found) continue;
    if (held.some(c => inside(0, p, c.before) || inside(1, q, c.after))) continue;
    changes.push({ id: "ZAKRES-NEGACJI", before: spot(0, found[0]), after: spot(1, found[1]) });
  }
}

// Przeczenie z „p”, którego w „q” nie ma, i przeczenie z „q” przy słowie, które w „p” stoi bez przeczenia
// w innej części zdania.
function moved(p, mine, q, theirs) {
  const lost = mine.list.find(x => !x.keys.some(y => theirs.all.has(y)));
  if (!lost || raising.test(lost.head.word)) return null;
  if (p.words.slice(lost.n + 1, lost.n + 4).some(x => whole.test(x.word))) return null;
  for (const there of theirs.list) {
    if (there.keys.some(y => mine.all.has(y)) || raising.test(there.head.word)) continue;
    if (q.words.slice(there.n + 1, there.n + 4).some(x => whole.test(x.word))) continue;
    const k = p.words.findIndex((x, n) => !mine.taken.has(n) && x.word.length > 3 && key(x.word) === there.keys.at(-1));
    if (k < 0 || mine.part[k] === lost.part) continue;
    return [lost.at, there.at];
  }
  return null;
}
