// Przyczyna i skutek: „zamknęliśmy sklep, bo brakowało towaru” i „zamknęliśmy sklep, więc brakowało towaru” mówią coś odwrotnego.
// „X, bo Y” i „Y, więc X” znaczą to samo, dlatego liczy się rola członu, a nie jego miejsce w zdaniu.
import { couples, read, rest } from "./shifts.mjs";
import { changed, locate } from "./tense.mjs";

const hint = /(?<!\p{L})(?:bo|bowiem|albowiem|ponieważ|gdyż|dlatego|jako że|skoro|więc|zatem|toteż|wobec tego|w związku z (?:czym|tym)|przez co|wskutek czego|w wyniku czego|z tego powodu)(?!\p{L})/iu;
const split = (text) => text.split("|").map(x => x.split(" "));
const terms = Object.entries({
  because: split("dlatego , że|dlatego że|z tego powodu , że|jako że|ponieważ|albowiem|bowiem|gdyż|skoro|bo"),
  so: split("w związku z czym|w związku z tym|w wyniku czego|wskutek czego|z tego powodu|wobec tego|wobec czego|przez co|dlatego|toteż|zatem|więc"),
  despite: split("mimo , że|mimo że|mimo iż|pomimo że|pomimo iż|chociaż|choć|aczkolwiek"),
}).flatMap(([kind, all]) => all.map(words => ({ kind, words })));
// Inne słowa, które wprost podają przyczynę. Zdanie z nimi zachowuje związek, choć zapisany inaczej.
const cause = /^(?:powod\p{L}*|przyczyn\p{L}*|spowodow\p{L}*|dzięki|wskutek|skutk\p{L}*|skutek|wynik\p{L}*|przez|wzgląd|względu|związku|wobec|stąd|dlatego|więc|zatem|toteż|bo|bowiem|albowiem|ponieważ|gdyż|skoro|jako|poprzez|doprowadz\p{L}*|sprawi\p{L}*)$/u;
const contrast = /^(?:a|ale|lecz|jednak|jednakże|natomiast|mimo|pomimo|choć|chociaż|wbrew|niezależnie)$/u;
const joint = /^(?:i|oraz|a|ale|żeby|aby|by|zanim|nim|potem|dopóki|odkąd)$/u;

// Człony zdania po obu stronach spójnika. Zdanie z dwoma spójnikami zostaje bez odczytu.
function scan(words) {
  const hits = [];
  for (let n = 0; n < words.length; n++) {
    const hit = terms.find(x => x.words.every((w, k) => words[n + k]?.word === w));
    if (!hit) continue;
    hits.push({ kind: hit.kind, name: hit.words[0], from: n, to: n + hit.words.length - 1 });
    n += hit.words.length - 1;
  }
  if (hits.length !== 1) return hits.length ? null : [];
  const [mark] = hits, { kind, name } = mark, prev = words[mark.from - 1];
  let first, second;
  if (mark.from === 0) {
    const comma = words.findIndex((x, n) => n > mark.to && x.stop);
    if (kind === "so" || name === "bo" || comma < 0) return null;
    [second, first] = [[mark.to + 1, comma], [comma + 1, words.length]];
  } else {
    // „Zachorował bowiem” stawia spójnik za pierwszym słowem członu.
    let edge = mark.from;
    if (name === "bowiem" && !prev.stop) edge = words[mark.from - 2]?.stop ? mark.from - 2 : -1;
    // „Prosimy więc o wpłatę” nawiązuje do wcześniejszego zdania.
    else if (kind === "so" && !prev.stop && !/^(?:i|a)$/u.test(prev.word)) edge = -1;
    if (edge < 0) return null;
    [first, second] = [[0, edge], [edge, words.length]];
  }
  const keys = ([a, b]) => new Set(rest({ words: words.slice(a, b).filter((x, n) => a + n < mark.from || a + n > mark.to) }, []));
  const [main, side] = [keys(first), keys(second)];
  if (!main.size || !side.size) return null;
  return [{ ...mark, kind: kind === "despite" ? "despite" : "cause", why: kind === "so" ? main : side, then: kind === "so" ? side : main }];
}

const common = (x, y) => [...x].filter(k => y.has(k)).length;
const follows = /^(?:dlatego|zatem|więc|wobec tego|z tego powodu|w związku z tym)(?! ,? ?że)(?: |$)/u;

// „Brakowało towaru. Dlatego zamknęliśmy sklep.” to jedna wypowiedź w dwóch zdaniach.
function join(list) {
  const out = [];
  for (const row of list) {
    const last = out.at(-1);
    if (last && !last.joined && follows.test(row.text)) {
      const { end } = last.words.at(-1), words = [...last.words, { word: ",", at: end, end, stop: true }, ...row.words];
      out[out.length - 1] = { words, text: `${last.text} , ${row.text}`, ask: row.ask, joined: true };
    } else out.push(row);
  }
  return out;
}

export function compareCauses(rows, changes, redundant) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => hint.test(x))) return;
  const all = texts.map(x => join(read(x)));
  all.forEach(list => list.forEach((x, n) => { x.place = n; }));
  const sides = [changed(all[0], all[1]), changed(all[1], all[0])].map(list => list.flatMap(row => {
    const marks = row.ask ? null : scan(row.words);
    return marks ? [{ ...row, marks, rest: rest(row, marks) }] : [];
  }));
  const asked = sides.map(list => new Set(list.filter(x => x.marks[0]?.kind === "cause").flatMap(x => x.rest)));
  const [left, right] = sides.map((list, side) => list.filter(x => x.marks[0]?.kind === "cause" || x.rest.some(k => asked[1 - side].has(k))));
  const places = texts.map(locate);
  const spot = ({ line, column }) => line * 1e6 + column;
  const at = (side, x) => places[side]({ at: x.at, word: "" });
  for (const pair of couples(left, right)) {
    const marks = pair.map(x => x.marks[0]);
    if (!marks.some(x => x?.kind === "cause")) continue;
    const [x, y] = marks;
    const spans = pair.map(() => null);
    if (x && y) {
      const straight = common(x.why, y.why) + common(x.then, y.then), crossed = common(x.why, y.then) + common(x.then, y.why);
      if (x.kind === y.kind ? !(common(x.why, y.then) && common(x.then, y.why) && crossed > straight * 2) : !straight && !crossed) continue;
      spans[0] = x; spans[1] = y;
    } else {
      // Związek zniknął albo doszedł, choć oba człony zostały: „bo brakowało towaru” → „i brakowało towaru”.
      const side = x ? 0 : 1, mark = marks[side], { words } = pair[1 - side];
      if (words.some(w => cause.test(w.word) || contrast.test(w.word) && w.word !== "a" && w.word !== "ale")) continue;
      const cut = words.findIndex((w, n) => {
        if (n === 0 || !joint.test(w.word)) return false;
        const [a, b] = [words.slice(0, n), words.slice(n + 1)].map(part => new Set(rest({ words: part }, [])));
        const fits = (p, q) => common(p, a) * 2 > p.size && common(q, b) * 2 > q.size && common(p, b) < common(p, a) && common(q, a) < common(q, b);
        return fits(mark.then, mark.why) || fits(mark.why, mark.then);
      });
      if (cut < 0) continue;
      spans[side] = mark;
      spans[1 - side] = { from: cut, to: cut };
    }
    const covered = changes.some(c => !redundant.has(c) && ["PRZECIWIENSTWO", "WARUNEK", "ZAMIANA"].includes(c.id) && [c.before, c.after].some((loc, side) => {
      const { words } = pair[side];
      return loc && spot(loc) >= spot(at(side, words[0])) && spot(loc) <= spot(at(side, words.at(-1)));
    }));
    if (covered) continue;
    const [before, after] = spans.map(({ from, to }, side) => {
      const { words } = pair[side];
      return places[side]({ at: words[from].at, word: texts[side].slice(words[from].at, words[to].end) });
    });
    changes.push({ id: "PRZYCZYNA", before, after });
  }
}
