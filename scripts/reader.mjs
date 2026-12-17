// Kto jest „ty” i „my” po zmianie odbiorcy: „Najemca płaci. Wynajmujący usuwa” i „Płacisz. Usuwasz”.
// Jedna rola może stać się odbiorcą. Dwie różne role w tej samej osobie to zmiana wykonawcy.
import { location } from "./sources.mjs";
import { partner, read } from "./names.mjs";
import { close, collect } from "./parties.mjs";
import { conditionOf } from "./meaning.mjs";

// Ten sam czasownik w drugiej osobie albo w pierwszej osobie liczby mnogiej.
function person(word) {
  const own = word.match(/^(\p{L}{2,})(?:(sz|cie)|(my))$/u) ?? word.match(/^(\p{L}+(?:ł|ła|li|ły))(?:(e?ś|ście)|(śmy))$/u) ?? word.match(/^(\p{L}+inien|jest)(?:(eś|eście)|(eśmy))$/u);
  return own && { base: own[1], who: own[3] ? "my" : "ty" };
}
const third = (word, base) => !!base && (word === base || (word === "są" && base === "jest") || (/ł$/u.test(word) && base === word + "a") || (/ją$/u.test(word) && [word.slice(0, -2), word.slice(0, -1) + "e"].includes(base)) || (/[^j]ą$/u.test(word) && /^[iye]?$/u.test(base.slice(word.length - 1)) && base.startsWith(word.slice(0, -1))));

// „Jeśli klient nie odbierze paczki” i „Jeśli nie odbierzesz paczki” to ten sam warunek, gdy poza rolą i osobą nic się nie zmienia.
function sameCondition(a, b, names) {
  const [x, y] = [a, b].map((s) => conditionOf(s)?.match(/[\p{L}\d]+/gu) ?? []);
  // Rola może stać w warunku albo tylko w zdaniu głównym: „Klient może zwrócić towar, jeśli zapłacił kartą”.
  const own = (words) => words.findIndex((w) => names.has(w)), at = own(x);
  if (x.length === y.length + 1 && at >= 0) x.splice(at, 1);
  else if (x.length !== y.length || at >= 0 || own(a.toLowerCase().match(/\p{L}+/gu) ?? []) < 0) return false;
  let turned = 0;
  return x.every((w, i) => w === y[i] || (third(w, person(y[i])?.base) && ++turned)) && turned > 0;
}

// Rola przy czasowniku: najbliższa przed nim, a gdy jej brak, pierwsza po nim.
function owner(row, i) {
  const many = /ą$/u.test(row.words[i].low), fit = (x) => x.role && (many ? /N/u : /n/u).test(x.role.cases);
  for (let k = i - 1; k >= 0; k--) {
    if (/^któr/u.test(row.words[k].low)) return null;
    if (fit(row.words[k])) return row.words[k];
  }
  const next = row.words.slice(i + 1, i + 6).find(fit);
  return next ?? null;
}

export function compareReader(rows, changes, redundant = new Set()) {
  const texts = rows.map((lines) => lines.join("\n"));
  if (texts[0] === texts[1]) return;
  if (!texts.some((x) => /(?<!\p{L})\p{L}{2,}(?:sz|cie|my|ś)(?!\p{L})/iu.test(x))) return;
  const docs = texts.map(read);
  for (const doc of docs) collect(doc, false);
  const names = new Set(docs.flatMap((doc) => doc.words.filter((x) => x.role && /n/iu.test(x.role.cases)).map((x) => x.low)));
  for (const c of changes)
    if (c.id === "TRESC-WARUNKU" && c.before && c.after &&
        (sameCondition(c.before.frag, c.after.frag, names) || sameCondition(c.after.frag, c.before.frag, names))) redundant.add(c);
  for (const side of [0, 1]) {
    const own = docs[side], other = docs[1 - side], last = new Map(), turned = new Map(), seen = new Set();
    own.rows.forEach((row, i) => {
      if (!row.words.some((x) => x.role)) return;
      const j = partner(own, other, i), twin = other.rows[j];
      if (!twin) return;
      for (const word of twin.words) {
        const now = word.visible && person(word.low);
        if (!now) continue;
        const at = row.words.findIndex((x) => x.visible && third(x.low, now.base));
        const role = at >= 0 && owner(row, at);
        if (!role) continue;
        const before = last.get(now.who), name = role.role.name;
        last.set(now.who, { name, at: word.at });
        // „Jako wynajmujący usuwasz usterki” i nagłówek „Obowiązki wynajmującego” mówią, kto jest odbiorcą.
        const told = (from, to) => other.words.some((x) => x.role && x.at > from && x.at < to && close(x.role.name, name));
        if (twin.words.some((x) => x.role && close(x.role.name, name)) || told(Math.min(before?.at ?? 0, word.at), word.at)) continue;
        // „Składasz wniosek. Opłacamy składkę”: ta sama rola jest raz odbiorcą, a raz nadawcą.
        const split = turned.has(name) && turned.get(name) !== now.who;
        turned.set(name, now.who);
        if (!split && (!before || close(before.name, name))) continue;
        const key = split ? name : [before.name, name].sort().join(" ");
        if (seen.has(key)) continue;
        seen.add(key);
        const verb = row.words[at], [a, b] = side ? [word, verb] : [verb, word];
        report(a, b);
      }
    });
  }
  function report(a, b) {
    const sides = [location(texts[0], a), location(texts[1], b)];
    const here = (x, y) => x && x.line === y.line && x.column === y.column;
    const same = changes.filter((c) => !redundant.has(c) && (here(c.before, sides[0]) || here(c.after, sides[1])));
    if (same.some((c) => c.id === "PODMIOT")) return;
    for (const c of same) if (c.id === "MODALNOSC" && c.before && c.after) redundant.add(c);
    changes.push({ id: "PODMIOT", before: sides[0], after: sides[1] });
  }
}
