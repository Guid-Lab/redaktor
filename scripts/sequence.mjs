// Kolejność dwóch czynności: „zadzwoń, zanim przyjdziesz” i „przyjdź, zanim zadzwonisz” mówią coś odwrotnego.
// „X, zanim Y”, „X przed Y”, „Y po X” i „najpierw X, potem Y” znaczą to samo, dlatego liczy się rola członu, a nie jego miejsce.
import { read } from "./shifts.mjs";
import { changed, key, locate, loose, nounDeed } from "./tense.mjs";

const hint = /(?<!\p{L})(?:zanim|nim|przed|po|najpierw|potem|później|następnie|przedtem|wcześniej|uprzednio|aż|dopóki|póki)(?!\p{L})/iu;
const later = /^(?:potem|później|następnie)$/u, sooner = /^(?:przedtem|wcześniej|uprzednio|najpierw)$/u;
const wait = /^(?:po|za)?czekaj(?:cie|my)?$/u, joint = /^(?:i|a|oraz)$/u;
const empty = /^(?:czy|mu|go|ją|je|jej|im|mi|ci|nam|wam|pan|pani|państwo|najpierw|potem|później|następnie|przedtem|wcześniej|uprzednio|dopiero|wtedy|zanim|nim|jak|aż|dopóki|póki|tylko|już|proszę|prosimy|należy|trzeba|można|możesz|musisz)$/u;
// Rzeczowniki czynności bez „-anie” i „-enie”.
const deed = (word) => nounDeed(word) || /^(?:(?:w|za|wy|o|prze)?pła(?:tą|cie)|odbior(?:em|ze)|zwro(?:tem|cie)|wybor(?:em|ze)|wyjazd(?:em|zie)|przyjazd(?:em|zie)|wyjści(?:em|u)|wejści(?:em|u)|przyjści(?:em|u)|start(?:em|cie)|montaż(?:em|u)|demontaż(?:em|u)|pomiar(?:em|ze))$/u.test(word);

const plain = (word) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/gu, "l").replace(/^wysyl/u, "wysl").replace(/^(wy|przy|za|do|prze)chodz/u, "$1jdz").replace(/^wchodz/u, "wejdz").replace(/^(ot|za)w(?:or|ier)/u, "$1war").replace(/^plac/u, "zaplac").replace(/^my(?=[jl])/u, "umy");
const lead = /^(?:prze|przy|pod|roz|nad|wys|wyp|wyk|wyj|zap|zak|odp|dop|pop|pos|nap|nie)$/u;
// „Umyj” i „umyjesz”, „wyślij” i „wysłaniem”, „zamknij” i „zamknięciu” to ta sama czynność.
function same(a, b) {
  if (a.key === b.key) return true;
  let n = 0;
  while (n < a.plain.length && a.plain[n] === b.plain[n]) n++;
  return (n >= 4 || (n === 3 && Math.min(a.plain.length, b.plain.length) <= 5)) && !lead.test(a.plain.slice(0, n));
}
const cache = new Map();
function token(word) {
  if (!cache.has(word)) { if (cache.size > 20000) cache.clear(); cache.set(word, { word, key: key(word), plain: plain(word) }); }
  return cache.get(word);
}
const member = (words, skip = () => false) => words.filter((x, n) => !x.stop && !loose.has(x.word) && !empty.test(x.word) && !skip(n)).map(x => token(x.word));

// Zwraca człon wcześniejszy i późniejszy. Zdanie z dwoma wskazaniami kolejności zostaje bez odczytu.
function scan(words) {
  const hits = [];
  const comma = (from) => { const n = words.findIndex((x, k) => k >= from && x.stop); return n < 0 ? words.length : n; };
  const no = (from, to) => words.slice(from, to).some(x => x.word === "nie");
  const push = (n, first, second, denied = 0) => hits.push({ from: n, to: n, first: member(first), then: member(second), denied });
  for (let n = 0; n < words.length; n++) {
    const { word } = words[n], prev = words[n - 1], next = words[n + 1]?.word ?? "";
    if (word === "zanim" || word === "nim" && (n === 0 || prev.stop) || /^(?:dopóki|póki)$/u.test(word) && next === "nie") {
      const end = comma(n + 1), side = words.slice(n + 1, end), main = n === 0 ? words.slice(end) : words.slice(0, n);
      if (n > 0 && end < words.length - 1 && words.slice(end).some(x => !x.stop)) return null;
      // „Nie podpisuj, zanim przeczytasz” i „przeczytaj, zanim podpiszesz” ustalają tę samą kolejność.
      const denied = main.some(x => x.word === "nie");
      if (word !== "zanim" && word !== "nim" && !denied) return null;
      push(n, denied ? side : main, denied ? main : side, denied ? 1 + (side.some(x => x.word === "nie") || /^(?:dopóki|póki)$/u.test(word) ? 1 : 0) : 0);
    } else if (word === "aż" && prev?.stop && wait.test(words[n - 2]?.word ?? "")) {
      const end = comma(n + 1), side = words.slice(n + 1, end), before = words.slice(0, n - 2), after = words.slice(end);
      if (member(before).length && member(after).length) return null;
      if (member(before).length) push(n, before, side); else push(n, side, after);
    } else if ((word === "przed" || word === "po") && words.slice(n + 1, n + 3).some(x => !x.stop && deed(x.word))) {
      const k = deed(next) ? n + 1 : n + 2;
      // Dopełnienie czynności to najwyżej dwa słowa: „po odebraniu nowego towaru”.
      let end = comma(k + 1);
      if (n === 0 || prev.stop) end = Math.min(end, k + 2);
      const side = words.slice(n + 1, end), main = [...words.slice(0, n), ...words.slice(end)], denied = no(0, n) || no(end, words.length);
      if (denied && word === "po") return null;
      if (word === "po" || denied) push(n, side, main, denied ? 1 : 0); else push(n, main, side);
    } else if (later.test(word) && n > 0 && (prev.stop || joint.test(prev.word)) && next !== "niż") {
      const cut = joint.test(prev.word) ? n - 1 : n;
      push(n, words.slice(0, cut), words.slice(n + 1));
    } else if (sooner.test(word) && n > 0 && (prev.stop || joint.test(prev.word)) && next !== "niż") {
      push(n, words.slice(n + 1), words.slice(0, n));
    }
  }
  if (hits.length !== 1) return null;
  const [mark] = hits;
  return mark.first.length && mark.then.length ? mark : null;
}
// „Zapisz plik i zamknij okno”: spójnik podaje kolejność tylko w porównaniu ze zdaniem, które mówi o niej wprost.
function weak(words) {
  const list = words.flatMap((x, n) => x.word === "i" ? [n] : []);
  if (list.length !== 1 || words.some(x => x.word === "nie" || hint.test(x.word))) return null;
  const first = member(words.slice(0, list[0])), then = member(words.slice(list[0] + 1));
  return first.length > 0 && then.length > 0 ? { from: list[0], to: list[0], first, then, weak: true } : null;
}

const follows = /^(?:a |i )?(?:potem|później|następnie|przedtem|wcześniej|uprzednio)(?! niż)(?: |$)/u;
// „Najpierw sprawdź dane. Potem wyślij wniosek.” to jedna wypowiedź w dwóch zdaniach.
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

// Zbędne są tylko zmiany samych słów o kolejności. „Szybciej po zmianie” i „wolniej po zmianie” to nadal różnica.
const order = /^(?:dopiero |tuż |zaraz |od razu )?(?:przed|po|zanim|nim|najpierw|potem|później|następnie|przedtem|wcześniej|uprzednio|aż|dopóki|póki)(?: \p{L}+){0,3}$/iu;
const ordering = (c, whole) => [c.before, c.after].every(loc => !loc || order.test(loc.frag) || whole && /\p{L} +\p{L}+ +\p{L}/u.test(loc.frag) && /(?<!\p{L})(?:przed|po|zanim|nim|najpierw)(?!\p{L})/iu.test(loc.frag) && !/\d/u.test(loc.frag));

function overlap(a, b) {
  const left = b.slice();
  let n = 0;
  for (const x of a) { const k = left.findIndex(y => same(x, y)); if (k >= 0) { left.splice(k, 1); n++; } }
  return n;
}

// Wspólny podmiot („klient sprawdza…, zanim zapłaci”) zostaje w zdaniu głównym, więc sam nie świadczy o zachowanej kolejności.
function turnedOver(straight, crossed) {
  const sum = crossed[0] + crossed[1], kept = straight[0] + straight[1];
  return crossed[0] > 0 && crossed[1] > 0 && (sum > kept * 2 || Math.min(...straight) === 0 && sum > kept);
}

export function compareSequence(rows, changes, redundant) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => hint.test(x))) return;
  const all = texts.map(x => join(read(x)));
  all.forEach(list => list.forEach((x, n) => { x.place = n; }));
  const sides = [changed(all[0], all[1]), changed(all[1], all[0])].map(list => list.flatMap(row => {
    if (row.words.length > 60) return [];
    const mark = hint.test(row.text) ? scan(row.words) : weak(row.words);
    return mark ? [{ ...row, mark, size: mark.first.length + mark.then.length }] : [];
  }));
  const start = (x) => x.plain.slice(0, 3), index = new Map();
  for (const q of sides[1]) for (const k of new Set([...q.mark.first, ...q.mark.then].map(start))) index.has(k) ? index.get(k).push(q) : index.set(k, [q]);
  const rowAt = new Map(sides[1].map(q => [q.place, q])), nearby = (n) => Array.from({ length: 13 }, (_, k) => rowAt.get(n + k - 6)).filter(Boolean);
  const found = [];
  for (const p of sides[0]) {
    const pool = new Set([...p.mark.first, ...p.mark.then].flatMap(x => { const list = index.get(start(x)) ?? []; return list.length > 60 ? [] : list; }));
    // W serii podobnych zdań słowa są zbyt częste na wyszukiwanie, więc wystarczą najbliższe miejsca.
    for (const q of nearby(p.place)) pool.add(q);
    for (const q of pool) {
      if (p.mark.weak && q.mark.weak) continue;
      const [a, b] = [p.mark, q.mark], straight = [overlap(a.first, b.first), overlap(a.then, b.then)], crossed = [overlap(a.first, b.then), overlap(a.then, b.first)];
      const total = overlap([...a.first, ...a.then], [...b.first, ...b.then]);
      if (total * 5 < Math.max(p.size, q.size) * 3) continue;
      found.push({ p, q, score: total / Math.max(p.size, q.size), gap: Math.abs(p.place - q.place), full: straight[0] > 0 && straight[1] > 0 && !(crossed[0] > 0 && crossed[1] > 0), turned: turnedOver(straight, crossed) });
    }
  }
  const used = new Set(), places = texts.map(locate), spot = ({ line, column }) => line * 1e6 + column;
  for (const { p, q, turned, full, score } of found.sort((x, y) => y.score - x.score || x.gap - y.gap)) {
    if (used.has(p) || used.has(q)) continue;
    used.add(p); used.add(q);
    const pair = [p, q], span = pair.map(({ words }, side) => [words[0], words.at(-1)].map(x => spot(places[side]({ at: x.at, word: "" }))));
    const within = (loc, side) => loc && spot(loc) >= span[side][0] - 2 && spot(loc) <= span[side][1];
    const inside = (c) => [c.before, c.after].every((loc, side) => !loc || within(loc, side));
    // „Zapisz przed zamknięciem” i „zamknij po zapisaniu”, „nie podpisuj, zanim nie przeczytasz” i „przeczytaj, zanim podpiszesz”.
    if (full && score >= 0.75 && !p.mark.weak && !q.mark.weak) {
      const no = pair.map(x => x.words.filter(y => y.word === "nie").length), settled = pair.every((x, side) => no[side] <= (x.mark.denied ?? 0));
      for (const c of changes) if (inside(c) && (["PRZECIWIENSTWO", "RELACJA-CZASU"].includes(c.id) && settled && ordering(c, score === 1) || c.id === "NEGACJA" && settled && no[0] !== no[1])) redundant.add(c);
    }
    const uneven = new Set(pair.map(x => x.words.filter(y => y.word === "nie").length)).size > 1;
    if (!turned || changes.some(c => (c.id === "NEGACJA" || uneven && c.id === "CYTAT") && !redundant.has(c) && inside(c))) continue;
    if (changes.some(c => !redundant.has(c) && ["RELACJA-CZASU", "WARUNEK", "KOLEJNOSC", "PRZYCZYNA", "ZAMIANA"].includes(c.id) && [c.before, c.after].some(within))) continue;
    const [before, after] = pair.map(({ words, mark }, side) => places[side]({ at: words[mark.from].at, word: texts[side].slice(words[mark.from].at, words[mark.to].end) }));
    changes.push({ id: "RELACJA-CZASU", before, after });
  }
}
