// Informacje zamienione między zdaniami: „Zmiana § 3 wymaga zgody Klienta. Zmiana § 4 wymaga zgody Sprzedawcy.”
// Po zamianie słowa „Klienta” i „Sprzedawcy” wszystkie wyrazy nadal są w tekście, ale każdy dotyczy czegoś innego.
import { location } from "./sources.mjs";
import { read, sameName } from "./names.mjs";

const small = new Set(("w we z ze na do od ode o u po pod nad przed przy dla za przez bez między ku wobec wśród i a oraz lub albo ale nie że iż to jest są się jak niż tylko także też już jeszcze bardzo więc czy by aby żeby natomiast zaś " +
  "ponadto dodatkowo jednak jednakże zatem dlatego oczywiście właśnie wreszcie zresztą szczególnie zwłaszcza również " +
  "ten ta te tego tej tych tym tymi tą tę jego jej ich swój swoje swoją który która które których której którym będzie będą był była było były został została zostało zostały może mogą można należy trzeba").split(" "));
// Numer punktu „1)” na początku wiersza nie należy do treści zdania.
const number = (text, word) => /^(?:\p{L}|\d{1,3})$/u.test(word.text) && /(?:^|\n)\s*\(?$/u.test(text.slice(Math.max(0, word.at - 20), word.at)) &&
  /^(?:\)|\.(?=\s))/u.test(text.slice(word.at + word.size, word.at + word.size + 2));
const mark = (word, i) => /^\p{Lu}$/u.test(word.text) && i > 0;
const useful = (word, i) => word.visible && (!small.has(word.low) || mark(word, i)) && (word.low.length > 2 || /\d/u.test(word.low) || mark(word, i));
// Te same pary wyrazów wracają w kolejnych zdaniach, więc wynik porównania form zapamiętujemy.
const forms = new Map();
function sameForm(a, b) {
  const pair = a + " " + b;
  let found = forms.get(pair);
  if (found === undefined) {
    if (forms.size > 50000) forms.clear();
    forms.set(pair, found = sameName(a, b));
  }
  return found;
}
const same = (x, y) => x.low === y.low || (x.low.length > 2 && y.low.length > 2 && !/\d/u.test(x.low) && !/\d/u.test(y.low) && sameForm(x.text, y.text));
const key = (word) => /\d/u.test(word.low) || word.low.length < 4 ? word.low : word.low.slice(0, 3);

// Przecinek w wyliczeniu „w Krakowie, Łodzi i Gdańsku” i „a” w „między ceną a kosztem” nie dzielą zdania.
const joint = new Set("i oraz lub albo ani bądź czy".split(" ")), contrast = new Set("a zaś natomiast ale lecz".split(" "));
// Każdy punkt listy i wiersz z etykietą („Kraków: Jan”) to osobna całość.
const item = (text, word, gap) => /\n\s*[-–*+•]\s/u.test(gap) ||
  (/\n\s*$/u.test(gap) && /^(?:\p{L}|\d{1,3})[.)]\s|^[^\n:]{1,60}:\s/u.test(text.slice(word.at, word.at + 70)));
function splits(row, i, gap, part) {
  const word = row.words[i];
  if (word.text === "a") return !row.words.slice(0, i).some((x) => /^(?:po)?między$/u.test(x.low));
  if (/;\s/u.test(gap)) return true;
  // „Kuchnia – parter”, „Kraków: Jan”: etykieta i jej treść to jedna część.
  if (/[:()–—]\s|\s-\s|\s\(/u.test(gap)) return part.filter(useful).length > 1;
  return /,\s/u.test(gap) && (contrast.has(word.low) || !row.words.slice(i).some((x) => joint.has(x.low)));
}

// Zdania albo ich części: „dzieci wchodzą wejściem A” i „a dorośli wejściem B”.
export function units(doc, inner) {
  const list = [];
  doc.rows.forEach((row, place) => {
    let part = [];
    const close = () => {
      const words = part.filter(useful);
      if (words.length > 1 && words.length <= 25) list.push({ place, words, part, line: part.map((x) => x.low).join(" "), keys: new Set(words.map(key)) });
      part = [];
    };
    row.words.forEach((word, i) => {
      const last = row.words[i - 1];
      const gap = last ? doc.text.slice(last.at + last.size, word.at) : "";
      if (item(doc.text, word, gap) || (inner && last && splits(row, i, gap, part))) close();
      if (!number(doc.text, word)) part.push(word);
    });
    close();
  });
  return list;
}

// Wyrazy, które ma tylko jedno z dwóch zdań.
export const own = (a, b) => a.words.filter((x) => !b.words.some((y) => same(x, y)));
const inside = (words, unit) => words.filter((x) => unit.words.some((y) => same(x, y)));

function exchanged(a, b, pool) {
  const one = own(a, b), two = own(b, a);
  if (one.length < 2 || two.length < 2) return null;
  const mixed = [];
  for (const unit of pool) {
    const x = inside(one, unit), y = inside(two, unit);
    if (x.length && y.length && x.length < one.length && y.length < two.length) mixed.push({ unit, x, y });
  }
  for (const p of mixed) for (const q of mixed) {
    if (p === q) continue;
    // Każdy wyraz trafia tylko do jednego z dwóch nowych zdań i żaden nie znika.
    if (p.x.length + q.x.length !== one.length || p.y.length + q.y.length !== two.length) continue;
    if (p.x.some((w) => q.x.includes(w)) || p.y.some((w) => q.y.includes(w))) continue;
    return { p, q, words: [...one, ...two] };
  }
  return null;
}

const whole = (a, b) => a.words.every((x) => b.words.some((y) => same(x, y)));

// Najbliższe zdania drugiej wersji: najwięcej wspólnych wyrazów, potem najmniejsza odległość.
export function nearest(list) {
  const index = new Map(), seen = new Map();
  list.forEach((unit, i) => unit.keys.forEach((k) => index.get(k)?.push(i) ?? index.set(k, [i])));
  // Wyraz z setek zdań sprawdzamy tylko w pobliżu tego samego miejsca tekstu.
  const close = (places, place) => {
    if (places.length <= 200) return places;
    let from = 0, to = places.length;
    while (from < to) { const middle = (from + to) >> 1; if (list[places[middle]].place < place) from = middle + 1; else to = middle; }
    return places.slice(Math.max(0, from - 100), from + 100);
  };
  return (unit) => {
    if (seen.has(unit)) return seen.get(unit);
    const scores = new Map();
    for (const k of unit.keys) for (const i of close(index.get(k) ?? [], unit.place)) scores.set(i, (scores.get(i) ?? 0) + 1);
    const gap = (i) => Math.abs(list[i].place - unit.place);
    const found = [...scores].sort((x, y) => y[1] - x[1] || gap(x[0]) - gap(y[0])).slice(0, 12).map(([i]) => list[i]);
    seen.set(unit, found);
    return found;
  };
}

export function compareExchange(rows, changes, redundant = new Set()) {
  const texts = rows.map((lines) => lines.join("\n"));
  if (texts[0] === texts[1]) return;
  const docs = texts.map(read), done = new Set(), told = new Set();
  // Liczbę, godzinę albo przeciwieństwo w zamienionym miejscu wskazał już dokładniejszy sygnał.
  const known = new Map();
  for (const c of changes) if (c.before && !redundant.has(c)) known.set(c.before.line, [...(known.get(c.before.line) ?? []), c]);
  const covering = (word) => {
    const { line, column } = location(texts[0], word), end = column + [...word.text].length;
    return known.get(line)?.filter(({ before }) => before.column < end && column < before.column + [...before.frag].length) ?? [];
  };
  // „Białe do ryby. Czerwone do steku.” po zamianie dań daje dwa zdania z przeciwnym kolorem na krzyż. To jedna zamiana.
  const later = (x, y) => x.line - y.line || x.column - y.column;
  const letters = (pair, side) => pair.flatMap((c) => c[side].frag.toLowerCase().match(/[\p{L}\d]+/gu) ?? []).sort().join(" ");
  const crossed = (pair) => pair.length === 2 && pair.every((c) => c.id === "PRZECIWIENSTWO" && c.after) &&
    letters(pair, "before") === letters(pair, "after") && later(pair[0].before, pair[1].before) * later(pair[0].after, pair[1].after) < 0;
  for (const inner of [false, true]) {
    const all = docs.map((doc) => units(doc, inner)), lines = all.map((list) => new Set(list.map((x) => x.line)));
    const [left, right] = all.map((list, n) => list.filter((x) => !lines[1 - n].has(x.line)));
    if (left.length < 2 || right.length < 2) continue;
    // Zdanie, które ma w drugiej wersji odpowiednik ze wszystkimi wyrazami, nie brało udziału w zamianie.
    const toRight = nearest(right), toLeft = nearest(left);
    const moved = left.filter((x) => !toRight(x).some((y) => whole(x, y))), fresh = new Set(right.filter((x) => !toLeft(x).some((y) => whole(x, y))));
    const pool = (unit) => toRight(unit).filter((x) => fresh.has(x));
    moved.forEach((a, i) => {
      for (const b of moved.slice(i + 1, i + 7)) {
        if (done.has(a) || done.has(b)) continue;
        const hit = exchanged(a, b, [...new Set([...pool(a), ...pool(b)])]);
        if (!hit) continue;
        done.add(a).add(b);
        // Ta sama zamiana widziana w całym zdaniu i w jego części to jeden sygnał.
        if (hit.words.some((w) => told.has(w))) continue;
        const found = [...new Set(hit.words.flatMap(covering))];
        if (found.length && !crossed(found)) continue;
        found.forEach((c) => redundant.add(c));
        hit.words.forEach((w) => told.add(w));
        const { p, q } = hit;
        const moved = q.x.at(-1), came = p.unit.words.find((w) => p.y.some((y) => same(w, y)));
        changes.push({ id: "ZAMIANA", before: location(texts[0], moved), after: location(texts[1], came) });
      }
    });
  }
}
