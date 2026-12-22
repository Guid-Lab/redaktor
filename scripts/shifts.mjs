// Zmiany widoczne dopiero w całym zwrocie: „nie musieli zapłacić” i „nie mogli zapłacić”, „do dziś” i „dziś”, „dotąd” i „odtąd”.
// Moduł łączy zdania o tych samych pozostałych słowach i porównuje sens zwrotu, a nie jego zapis.
import { changed, key, locate, loose, sentence } from "./tense.mjs";

const hint = /(?<!\p{L})(?:musia|musiel|móg|mog|można|trzeba|wolno|należa|obowiąz|zobowiąz|zmusz|uprawni|w stanie|dotąd|odtąd|dotychczas|(?:od|do) (?:dziś|dzisiaj|jutra|wczoraj|teraz|tej pory|tego (?:czasu|momentu)))/iu;
const must = /^musia(?:ł\p{L}{0,8}|no)$|^musieli\p{L}{0,8}$/u, can = /^(?:mógł|mogł|mogli)\p{L}{0,8}$/u;
const would = /by(?:m|ś|śmy|ście)?$/u, ahead = /^będ(?:ę|zie|ziesz|ziemy|ziecie|ą)$/u;
const had = /^(?:miał\p{L}{0,8}|mieli\p{L}{0,8}|mieć)$/u, was = /^(?:był\p{L}{0,8}|byli\p{L}{0,8}|został\p{L}{0,8}|zostali\p{L}{0,8}|zosta(?:nie|ną|nę|niesz|niemy|niecie))$/u;
const nowMust = /^(?:musi(?:sz|my|cie)?|musz[ęą])$/u, nowCan = /^(?:może(?:sz|my|cie)?|mog[ęą])$/u;
const infinitive = /^(?!(?:\p{L}*ość|sieć|pamięć|część|chęć|pięć|dziewięć|dziesięć|sześć|płeć|treść|wieść)$)(?:\p{L}+ć|\p{L}*móc|\p{L}+(?:strzec|biec|wlec|piec))$/u;
const flip = { P: "B", W: "Z", S: "?", "?": "?" };

// Siła wypowiedzi w czasie przeszłym, przyszłym i w trybie przypuszczającym: P obowiązek, B jego brak, W możliwość, Z jej brak.
function forces(words) {
  const out = [];
  const near = (n, size, test) => { for (let k = n + 1; k <= n + size && k < words.length && !words[k].stop; k++) if (test.test(words[k].word)) return k; return -1; };
  for (let n = 0; n < words.length; n++) {
    const { word } = words[n];
    let kind = null, no = -1, from = n, to = n, time = would.test(word) ? "would" : "past";
    if (nowMust.test(word) || nowCan.test(word)) [kind, time] = [nowMust.test(word) ? "P" : "W", "now"];
    else if (must.test(word)) kind = "P";
    else if (can.test(word)) kind = "W";
    else if (/^(?:trzeba|można|wolno)$/u.test(word)) {
      kind = word === "trzeba" ? "P" : "W";
      const k = near(n, 3, /^(?:było|będzie|by|byłoby)$/u);
      if (k > 0) [to, time] = [k, words[k].word === "będzie" ? "next" : /by$/u.test(words[k].word) ? "would" : "past"];
      else if (/^(?:było|będzie|byłoby)$/u.test(words[n - 1]?.word)) from = n - 1;
      else time = "now";
    } else if (/^należało(?:by)?$/u.test(word) && near(n, 8, infinitive) > 0) kind = words[n - 1]?.word === "nie" ? "?" : "P";
    else if (had.test(word) || was.test(word) || ahead.test(word)) {
      const own = had.test(word), k = near(n, 3, own ? /^(?:obowiąz(?:ek|ku)|praw[oa]|możliwoś(?:ć|ci))$/u : /^(?:zobowiązan|obowiązan|zmusz[eo]n|uprawni[eo]n)\p{L}{1,3}$|^stanie$|^(?:obowiąz(?:ek|ku)|konieczności|potrzeby|możliwoś(?:ć|ci))$/u);
      if (k < 0 || (words[k].word === "stanie" && words[k - 1].word !== "w")) continue;
      kind = /^(?:praw|możliw|uprawn|stanie)/u.test(words[k].word) ? "W" : "P";
      to = k;
    }
    if (!kind) continue;
    if (from === n && ahead.test(words[n - 1]?.word ?? "")) [from, time] = [n - 1, "next"];
    else if (from === n && ahead.test(words[n - 2]?.word ?? "") && !words[n - 1].stop) [from, time] = [n - 2, "next"];
    if (ahead.test(word)) time = "next";
    if (words[from - 1]?.word === "nie" && kind !== "?") { kind = flip[kind]; from--; }
    // „Mógł nie przyjść” to brak obowiązku, a „nie mógł nie przyjść” to obowiązek.
    let act = near(to, 8, infinitive);
    if (act > to + 1 && words[act - 1].word === "nie") {
      kind = { W: "B", Z: "P" }[kind] ?? "?";
      no = act - 1;
      if (act === to + 2) to++;
    }
    if (act < 0) for (let k = from - 1; k >= Math.max(0, from - 4) && !words[k].stop; k--) if (infinitive.test(words[k].word)) { act = k; break; }
    out.push({ kind, time, from, to, no, act: act < 0 ? "" : key(words[act].word) });
    n = to;
  }
  return out;
}

// Początek, koniec albo sam dzień: „od dziś”, „do dziś” i „dziś”. „Dotąd” to „do dziś”, a „odtąd” to „od dziś”.
const days = new Map([["dziś", "dziś"], ["dzisiaj", "dziś"], ["jutro", "jutro"], ["jutra", "jutro"], ["wczoraj", "wczoraj"]]);
const starts = /^(?:zaczyna|zaczął|zaczęł|zacznie|zaczną|rozpocz|rozpoczyn|wchodz|wszedł|wesz|wejd|rusz|startuj|wystart|kończ|zakończ|skończ|upływa|upłynie|mija|minie|ostatni)/u;
function bounds(words) {
  const out = [];
  for (let n = 0; n < words.length; n++) {
    const { word } = words[n], prev = words[n - 1]?.word, next = words[n + 1]?.word;
    if (word === "odtąd") out.push({ kind: "od", day: "dziś", from: n, to: n });
    else if (word === "dotychczas" || (word === "dotąd" && !/^(?:,|aż|dopóki|póki|jak|gdzie)$/u.test(next ?? ""))) out.push({ kind: "do", day: "dziś", from: n, to: n });
    else if ((word === "od" || word === "do") && (next === "teraz" || (/^(?:tej|tego)$/u.test(next ?? "") && /^(?:pory|czasu|momentu|chwili)$/u.test(words[n + 2]?.word ?? "")))) {
      out.push({ kind: word, day: /^tego$/u.test(next) ? "wtedy" : "dziś", from: n, to: next === "teraz" ? n + 1 : n + 2 });
    } else if (days.has(word)) {
      const edge = /^(?:od|do)$/u.test(prev ?? "") ? prev : /^najpóźniej$/u.test(prev ?? "") ? "do" : /^(?:po|przed|na|z|ze|niż|poza)$/u.test(prev ?? "") ? "?" : "w";
      out.push({ kind: edge, day: days.get(word), from: edge === "w" || edge === "?" ? n : n - 1, to: n });
    }
  }
  return out;
}

export function read(text) {
  const out = [];
  for (const m of text.matchAll(sentence)) {
    if (m[0].length > 1500) continue;
    const words = [...m[0].toLowerCase().matchAll(/[\p{L}\p{N}]+|[,;:]/gu)].map(x => ({ word: x[0], at: m.index + x.index, end: m.index + x.index + x[0].length, stop: /^[,;:]$/u.test(x[0]) }));
    if (words.length > 1) out.push({ words, text: words.map(x => x.word).join(" "), ask: /\?["”»)]*\s*$/u.test(m[0]) });
  }
  return out;
}
export function rest(row, marks) {
  const taken = new Set(marks.flatMap(x => Array.from({ length: x.to - x.from + 1 }, (_, k) => x.from + k)));
  return row.words.flatMap((x, n) => taken.has(n) || x.stop || loose.has(x.word) || /^(?:czy|mu|jej|im|mi|ci|nam|wam|pan|pani|państwo)$/u.test(x.word) ? [] : [key(x.word)]);
}
// Przeczenia spoza zwrotów: dopisane w innym miejscu zdania zmienia sens mimo tej samej siły.
const denials = ({ words, marks }) => words.filter((x, n) => x.word === "nie" && !marks.some(m => m.no === n || (n >= m.from && n <= m.to))).length;
// Zdania są parą, gdy powtarzają dwie trzecie pozostałych słów i żadne nie ma bliższego odpowiednika.
export function couples(left, right) {
  const index = new Map();
  for (const q of right) for (const k of new Set(q.rest)) index.has(k) ? index.get(k).push(q) : index.set(k, [q]);
  const all = [];
  for (const p of left) {
    const hits = new Map(), pool = new Map();
    for (const k of p.rest) pool.set(k, (pool.get(k) ?? 0) + 1);
    for (const k of pool.keys()) { const list = index.get(k) ?? []; if (list.length <= 60) for (const q of list) hits.set(q, 0); }
    for (const q of hits.keys()) {
      const left = new Map(pool);
      let n = 0;
      for (const k of q.rest) if (left.get(k)) { left.set(k, left.get(k) - 1); n++; }
      const size = Math.max(p.rest.length, q.rest.length);
      if (n * 3 >= size * 2) all.push([n / size, Math.abs(p.place - q.place), p, q]);
    }
  }
  const used = new Set();
  return all.sort((a, b) => b[0] - a[0] || a[1] - b[1]).filter(([, , p, q]) => !used.has(p) && !used.has(q) && used.add(p) && used.add(q)).map(x => x.slice(2));
}

export function compareShifts(rows, changes, redundant) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => hint.test(x))) return;
  const all = texts.map(read);
  all.forEach(list => list.forEach((x, n) => { x.place = n; }));
  const sides = [changed(all[0], all[1]), changed(all[1], all[0])], places = texts.map(locate);
  const point = (side, at) => { const { line, column } = places[side]({ at, word: "" }); return line * 1e6 + column; };
  const inside = (c, side, row, from, to) => {
    const loc = side ? c.after : c.before;
    if (!loc) return false;
    const p = loc.line * 1e6 + loc.column;
    return p >= point(side, row.words[from].at) && p < point(side, row.words[to].end);
  };
  const live = (ids) => changes.filter(c => ids.has(c.id) && !redundant.has(c));
  const push = (id, pair, marks) => {
    const [before, after] = [0, 1].map(side => {
      const { words } = pair[side], { from, to } = marks[side];
      return places[side]({ at: words[from].at, word: texts[side].slice(words[from].at, words[to].end) });
    });
    changes.push({ id, before, after });
  };
  const run = (scan, visit) => {
    const [left, right] = sides.map(list => list.flatMap(row => {
      const marks = scan(row.words);
      return marks.length ? [{ ...row, marks, rest: rest(row, marks) }] : [];
    }));
    // Wspólne słowa muszą istnieć w obu tekstach, inaczej nie ma czego łączyć.
    const known = new Set(right.flatMap(x => x.rest));
    for (const p of left) p.pool = p.rest.some(k => known.has(k));
    for (const pair of couples(left.filter(x => x.pool), right)) visit(...pair);
  };

  const strong = live(new Set(["MODALNOSC", "NEGACJA"]));
  run(forces, (p, q) => {
    if (p.marks.length !== q.marks.length) return;
    // Przy kilku zwrotach łączy je czynność, bo części zdania mogły zamienić się miejscami.
    const pairs = p.marks.length === 1 ? [[p.marks[0], q.marks[0]]] : p.marks.flatMap(x => {
      const list = q.marks.filter(y => y.act === x.act);
      return x.act && list.length === 1 && p.marks.filter(y => y.act === x.act).length === 1 ? [[x, list[0]]] : [];
    });
    const even = denials(p) === denials(q);
    for (const [x, y] of pairs) {
      if (x.kind === "?" || y.kind === "?") continue;
      const own = strong.filter(c => inside(c, 0, p, x.from, x.to) || inside(c, 1, q, y.from, y.to));
      const asked = p.ask && q.ask && x.kind === "W" && [x.time, y.time].every(t => t === "now" || t === "would");
      if (x.kind === y.kind) {
        if (even && (x.time === y.time || asked)) for (const c of own) if (asked || !c.before || !c.after) redundant.add(c);
      } else if (x.time !== "now" && y.time !== "now" && !own.length) push("MODALNOSC", [p, q], [x, y]);
    }
  });

  const dated = live(new Set(["GRANICA", "CZAS", "TERMIN"]));
  run(bounds, (p, q) => {
    if (p.marks.length !== q.marks.length) return;
    const size = p.words.length - 1, last = q.words.length - 1;
    const own = dated.filter(c => inside(c, 0, p, 0, size) || inside(c, 1, q, 0, last));
    for (const [n, x] of p.marks.entries()) {
      const y = q.marks[n];
      if (x.day !== y.day || x.kind === "?" || y.kind === "?") continue;
      if (x.kind === y.kind) {
        for (const c of own) if (c.id === "GRANICA" && (!c.before || !c.after) && (inside(c, 0, p, x.from, x.to) || inside(c, 1, q, y.from, y.to))) redundant.add(c);
        continue;
      }
      // „Dziś zaczyna obowiązywać” i „od dziś obowiązuje” podają ten sam początek.
      if ((x.kind === "w" && p.words.some(w => starts.test(w.word))) || (y.kind === "w" && q.words.some(w => starts.test(w.word)))) continue;
      if (!own.length) push("GRANICA", [p, q], [x, y]);
    }
  });
}
