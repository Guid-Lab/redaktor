// Zdania, w których zmieniło się jedno słowo albo krótkie określenie: „Plik usuwamy po 30 dniach” i „Plik archiwizujemy po 30 dniach”.
// Skrypt nie ocenia, czy nowe słowo znaczy to samo, tylko wskazuje parę do porównania.
import { location } from "./sources.mjs";
import { read, sameName } from "./names.mjs";
import { nearest, own, units } from "./exchange.mjs";

// Zamianę spójnika sprawdzają inne reguły, a „kiedy” i „gdy” znaczą to samo.
const joints = new Set("gdy kiedy jeśli jeżeli jeśliby gdyby ponieważ gdyż bowiem albowiem dlatego skoro czyli choć chociaż mimo pomimo natomiast".split(" "));
const plain = (words) => words.every((x) => joints.has(x.low));

// „Pobierana” i „pobieramy” albo „podpisuje” i „podpisał” to formy jednego czasownika.
const verbal = /^(?:|[aąeęiy]|(?:[aeiy]|uje)?(?:my|sz|cie)|(?:a|u)?j[ąeę]|am|[aeiyę]?(?:ł[aoy]?|li|ć)|[aeoę]?(?:n[aeiyąo]|nego|nej|nym|nych|nymi)|ow(?:ać|ał[aoy]?|ali|an[aeyo])|ęt[aeyo]|[ae]nie)$/u;
function inflected(x, y) {
  let size = 0;
  while (size < x.length && x[size] === y[size]) size++;
  return size > 3 && verbal.test(x.slice(size)) && verbal.test(y.slice(size));
}

// Reszta zdania stoi w tym samym miejscu, a różni się jeden wycinek: „paszport” i „dowód osobisty”.
function slot(a, b) {
  const x = a.part, y = b.part, limit = Math.min(x.length, y.length);
  let from = 0, till = 0;
  while (from < limit && x[from].low === y[from].low) from++;
  while (till < limit - from && x.at(-1 - till).low === y.at(-1 - till).low) till++;
  const one = x.slice(from, x.length - till), two = y.slice(from, y.length - till);
  if (!one.length || !two.length || one.length > 3 || two.length > 3) return null;
  const useful = (list, unit) => list.filter((w) => unit.words.includes(w)).length;
  const left = useful(one, a), right = useful(two, b), shared = a.words.length - left;
  if (!left || !right || !shared) return null;
  // W krótkim zdaniu „Plik usunięto” zgadza się jedno słowo, więc porównujemy tylko zdania z tego samego miejsca.
  if (shared < 2 && (one.length > 2 || two.length > 2 || Math.abs(a.place - b.place) > 2)) return null;
  return [one, two];
}

function pair(a, b) {
  const one = own(a, b), two = own(b, a);
  if (!one.length || !two.length) return null;
  if (one.length === 1 && two.length === 1 && inflected(one[0].low, two[0].low)) return null;
  if (one.length === 1 && two.length === 1 && a.words.length > 2) return [one, two];
  return slot(a, b);
}

const span = (words) => ({ at: words[0].at, size: words.at(-1).at + words.at(-1).size - words[0].at });

export function changedWords(rows, changes = [], redundant = new Set()) {
  const texts = rows.map((lines) => lines.join("\n"));
  if (texts[0] === texts[1]) return [];
  // Miejsce z dokładniejszym sygnałem jest już w raporcie.
  const known = [new Map(), new Map()];
  for (const c of changes) if (!redundant.has(c)) [c.before, c.after].forEach((loc, n) => {
    if (loc) known[n].set(loc.line, [...(known[n].get(loc.line) ?? []), loc]);
  });
  const covered = (place, n) => known[n].get(place.line)?.some((loc) =>
    loc.column < place.column + [...place.frag].length && place.column < loc.column + [...loc.frag].length);
  // Zamiana miejscami ma jeden sygnał, a drugie miejsce tej samej zamiany powtarzałoby go na liście.
  const turned = changes.filter((c) => c.before && c.after && !redundant.has(c));
  const reversed = (before, after) => turned.some((c) => sameName(before.frag, c.after.frag) && sameName(after.frag, c.before.frag));
  const docs = texts.map(read), list = [], told = new Set();
  for (const inner of [false, true]) {
    const all = docs.map((doc) => units(doc, inner)), lines = all.map((x) => new Set(x.map((u) => u.line)));
    const [left, right] = all.map((x, n) => x.filter((u) => !lines[1 - n].has(u.line)));
    const find = nearest(right);
    for (const a of left) for (const b of find(a)) {
      const found = pair(a, b);
      if (!found) continue;
      if (found.flat().some((w) => told.has(w)) || found.every(plain)) break;
      found.flat().forEach((w) => told.add(w));
      const [before, after] = found.map((words, n) => location(texts[n], span(words)));
      if (!covered(before, 0) && !covered(after, 1) && !reversed(before, after)) list.push({ before, after });
      break;
    }
  }
  return list.sort((x, y) => x.before.line - y.before.line || x.before.column - y.before.column);
}
