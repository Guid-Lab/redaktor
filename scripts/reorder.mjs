// Niezależne informacje w innej kolejności: „Bilet kosztuje 10 zł. Parking kosztuje 5 zł.”
// i „Parking kosztuje 5 zł. Bilet kosztuje 10 zł.”. Każde zdanie ma tę samą treść, więc zmieniła się
// tylko pozycja liczby. Kroki, następstwo zdarzeń i zdania zależne od sąsiadów nadal dają alarm.
import { sentence } from "./tense.mjs";

const kinds = new Set(["KWOTA", "PROCENT", "MIARA", "LICZBA", "DATA", "GODZINA", "TERMIN", "GRANICA", "KOLEJNOSC"]);
// Czasownik, który podaje stan, cenę, wymiar albo godzinę, a nie kolejny krok lub zdarzenie.
const state = /^(?:jest|są|będzie|będą|kosztuj(?:e|ą)|wynos(?:i|zą)|trwa(?:ją)?|potrwa(?:ją)?|ma|mają|obejmuj(?:e|ą)|zawiera(?:ją)?|licz(?:y|ą)|waż(?:y|ą)|mierz(?:y|ą)|mieś(?:ci|cią)|obowiązuj(?:e|ą)|zaczyna(?:ją)?|rozpoczyna(?:ją)?|kończ(?:y|ą)|przypada(?:ją)?|przysługuj(?:e|ą)|otrzymuj(?:e|ą)|płac(?:i|ą)|działa(?:ją)?|otwiera(?:ją)?|zamyka(?:ją)?|odjeżdża(?:ją)?|przyjeżdża(?:ją)?|odbędzie|odbędą|odbywa(?:ją)?|zatrudnia(?:ją)?|powstał[aoy]?)$/u;
// Osoba jest w samym czasowniku: „Kasę zamykamy o 18:00”, „Masz 14 dni na zwrot”.
const person = /^(?:mamy|masz|macie|płacisz|płacicie|otrzymasz|otrzymacie|otwieramy|zamykamy|podajemy|ogłosimy|ogłaszamy|oddamy|oddajemy|zwracamy|zwrócimy|zatrudniamy|pobieramy|przyjmujemy|zaczynamy|rozpoczynamy|kończymy)$/u;
const link = /^(?:a|i|oraz|zaś|natomiast)$/u, contrast = /^(?:a|zaś|natomiast)\s/u;
// Zdanie z takim wyrazem odwołuje się do sąsiada albo mówi o kolejności.
const bound = /^(?:ten|ta|to|te|ci|tego|tej|tych|temu|tym|tymi|tą|tę|on|ona|ono|oni|one|jego|jej|ich|im|go|ją|nim|nią|nich|niego|niej|tam|tu|tutaj|stąd|wtedy|wówczas|tak\p{L}{0,4}|też|także|również|ponadto|dodatkow\p{L}+|jednak\p{L}*|ale|lecz|więc|zatem|dlatego|bo|ponieważ|gdyż|jeśli|jeżeli|gdy|gdyby|kiedy|chyba|choć|chociaż|że|żeby|aby|by|któr\p{L}+|najpierw|potem|później|następn\p{L}+|poprzedn\p{L}+|wcześniej|nadal|wreszcie|koniec|początek|początku|kolejn\p{L}+|drug\p{L}+|inn\p{L}+|pozostał\p{L}+|reszt\p{L}|razem|łącznie|sum\p{L}+|oba|obie|obaj|powyż\p{L}+|poniż\p{L}+|wspomnian\p{L}+|dalej|teraz|już|znowu|znów|ponownie|tyle|więcej|mniej|w\p{L}*szy|sam\p{L}{0,3})$/u;
// Wyraz, którego miejsce w zdaniu zmienia sens. Takie zdanie musi zostać bez zmian.
const strict = /^(?:nie|tylko|wyłącznie|jedynie|nawet|prawie|co|najmniej|najwyżej|maksymalnie|minimalnie|do|od|przed|po|przez|między|poza|oprócz|bez|każd\p{L}+|wszys\p{L}+)$/u;
const preposition = /^(?:we?|na|od|do|po|za|przed|przez|przy|dla|bez|u|z|ze|podczas|poza|oprócz|według)$/u;
const unit = /^(?:zł|gr|euro|eur|usd|pln|tys|mln|mld|proc|r|rok\p{L}*|lat\p{L}*|mies\p{L}*|tydzień|tygod\p{L}+|dzień|dni\p{L}*|dób|dob\p{L}|godz\p{L}*|min|minut\p{L}*|sek\p{L}*|kwadrans\p{L}*|osób|osob\p{L}|sztuk\p{L}*|szt|[kmc]?m|k?g|dag|ml|l|stycz\p{L}+|lut\p{L}+|mar\p{L}{2,3}|kwie\p{L}+|maj\p{L}?|czerw\p{L}+|lip\p{L}{2,3}|sierp\p{L}+|wrze\p{L}+|październik\p{L}*|listopad\p{L}*|grud\p{L}+)$/u;
const duration = /\d\s*(?:s|sek|min|minut\p{L}*|h|godz\p{L}*|dni|dzień|tygod\p{L}+|mies\p{L}+)(?!\p{L})/u;
const token = /\d+(?:[.,:]\d+|[\u00a0\u202f ]\d{3}(?!\d))*|\p{L}[\p{L}\p{M}]*|(?<![\p{L}\d])[-–−+](?=\d)|(?<=\d)[-–](?=\d)|[^\s\p{L}\d.,:;*_–—()-]/gu;
// „Biuro jest czynne”, „magazyn jest czynny”: końcówka zależy tylko od rodzaju rzeczownika.
const gender = /^(czynn|otwart|zamknięt|bezpłatn|darmow|płatn|ważn|dostępn)[yae]$/u;
const value = /\d/u;
const limit = 12;
// Własne określenie czasu członu: „Rano biega, a wieczorem czyta”, „W maju pada, a w czerwcu świeci słońce”.
const moment = /^(?:rano|ranem|wieczor(?:em|ami)|wieczór|noc[ąy]|południ[eu]|popołudni(?:e|u|ami)|dziś|dzisiaj|jutro|pojutrze|(?:przed)?wczoraj|poniedział(?:ek|ki)|wtor(?:ek|ki)|środ[ęy]|czwart(?:ek|ki)|piąt(?:ek|ki)|sobot[ęy]|niedziel[ęe]|styczniu|lutym|marcu|kwietniu|maju|czerwcu|lipcu|sierpniu|wrześniu|październiku|listopadzie|grudniu|latem|zimą|wiosną|jesienią)$/u;

const bag = (words) => [...words].sort().join(" ");
// Wyrazy, których nie ma drugi człon, razem z powtórzeniami.
function rest(a, b) {
  const left = [...b];
  return a.filter((x) => { const i = left.indexOf(x); if (i < 0) return true; left.splice(i, 1); return false; });
}
const plain = (words) => words.filter((x) => !value.test(x) && !unit.test(x));

// Miejsca podziału zdania: „…, a ulgowy 5 zł”, „…; parking…”, „normalny – 10 zł, ulgowy – 5 zł”.
function cuts(text) {
  const parts = text.split(/,\s/u), labels = parts.length > 1 && parts.every((x) => /\p{L}[^\d:–—]*(?::|\s[–—-])\s+\p{L}*\s*\d/u.test(x));
  const list = [0];
  for (const m of text.matchAll(/[,;]?\s+/gu)) {
    const next = text.slice(m.index + m[0].length);
    if (!next) continue;
    if (m[0][0] === ";" || (m[0][0] === "," && (labels || contrast.test(next)))) list.push(m.index + m[0].length);
  }
  return list;
}

// Kropka po skrócie nie kończy zdania: „Grupa liczy ok. 12 osób”, „do 15 maja 2026 r. włącznie”.
function sentences(text) {
  const list = [];
  for (const m of text.matchAll(sentence)) {
    const last = list.at(-1);
    if (last && last.index + last[0].length === m.index && /(?<!\p{L})\p{L}{1,4}\.$/u.test(last[0]) && /^\p{Zs}+[\p{Ll}\d]/u.test(m[0])) last[0] += m[0];
    else list.push({ index: m.index, 0: m[0] });
  }
  return list;
}

function units(text) {
  const list = [];
  let section = true;
  for (const row of sentences(text)) {
    // Każdy wiersz z listą albo etykietą jest osobną informacją.
    let at = row.index;
    for (const piece of row[0].split(/(?<=\n)(?=\s*(?:[-–*+•]\s|\d{1,3}[.)]\s|[^\n:]{1,60}:\s))/u)) {
      const from = at;
      at += piece.length;
      if (!/[\p{L}\d]/u.test(piece)) continue;
      const line = text.lastIndexOf("\n", from + piece.search(/\S/u) - 1) + 1;
      const heading = /^\s*#{1,6}\s/u.test(text.slice(line, from + piece.length)), intro = /:\s*$/u.test(piece);
      const numbered = /^\s*\(?(?:\d{1,3}|\p{L})[.)]\s/u.test(piece), table = /[|\t]/u.test(piece), open = /[?!„”"«»`<>\[\]]|https?:/u.test(piece);
      const marks = cuts(piece), first = list.length;
      marks.forEach((start, i) => {
        const source = piece.slice(start, marks[i + 1] ?? piece.length);
        const raw = (source.match(token) ?? []).map((x) => x.toLowerCase().replace(gender, "$1")), words = raw.filter((x) => !link.test(x));
        if (!words.length) return;
        const numbers = words.filter((x) => value.test(x)), verb = words.findIndex((x) => state.test(x) || person.test(x));
        const label = verb < 0 && /^\s*(?:[-–*+•]\s+)?\p{L}[^\d:–—]*(?::|\s[–—-])\s/u.test(source.replace(/\*\*|__/gu, "")) && !duration.test(source);
        const own = verb >= 0 && person.test(words[verb]), head = own ? rest(words, [words[verb]]) : words.slice(0, Math.max(verb, 0));
        const frame = preposition.test(words[0]);
        const subject = plain(head).filter((x, n, all) => !preposition.test(x) && (own || !(frame && n === 1 && preposition.test(all[0]))));
        list.push({
          at: from + start, stop: from + start + source.length, words, numbers, label, frame, section, gapped: verb < 0 && !label && i > 0,
          // Przy kilku liczbach i przy wyrazie zależnym od szyku porównujemy całe zdanie słowo w słowo.
          key: numbers.length > 1 || words.some((x) => strict.test(x)) ? words.join(" ") : bag(words),
          mask: bag(words.map((x) => (value.test(x) ? "#" : x))),
          tied: words.some((x) => bound.test(x)),
          state: !heading && !intro && !numbered && !table && !open && (label || (verb >= 0 && subject.length > 0)),
          topic: label || subject.length > 1, sibling: i ? list.length - 1 : -1, blocked: heading || intro || numbered || table || open,
        });
        section = false;
      });
      // Każdy człon zdania ma inne, własne określenie czasu, więc kolejność członów nie zmienia,
      // co dzieje się kiedy. Taki człon nie jest skrócony, nawet gdy nie rozpoznajemy jego czasownika.
      const clauses = list.slice(first), times = clauses.map((x) => x.words.find((w) => moment.test(w)));
      if (clauses.length > 1 && times.every(Boolean) && new Set(times).size === times.length
        && clauses.every((x) => !x.numbers.length && !x.label && !x.blocked && !x.words.some((w) => strict.test(w))))
        for (const x of clauses) { x.timed = true; x.gapped = false; }
      if (heading || intro) section = true;
    }
  }
  list.forEach((x, i) => { x.i = i; });
  return list;
}

// „Parking kosztuje 5 zł, a bilet 10 zł” i „Bilet kosztuje 10 zł”: skrócony człon bierze brakujące
// wyrazy z poprzedniego członu i różni się od niego tylko nazwą.
function restored(short, full, list) {
  if (!short.gapped && !(short.label && short.sibling >= 0)) return false;
  let first = list[short.sibling];
  while (first && (first.gapped || (first.label && first.sibling >= 0))) first = list[first.sibling];
  if (!first || short.numbers.join(" ") !== full.numbers.join(" ") || rest(short.words, full.words).length) return false;
  const missing = rest(full.words, short.words), name = plain(rest(short.words, first.words));
  return missing.length > 0 && name.length > 0 && !rest(missing, first.words).length && plain(rest(first.words, full.words)).length === name.length;
}

function match(docs) {
  const maps = docs.map((list) => {
    const map = new Map();
    for (const x of list) map.set(x.key, [...(map.get(x.key) ?? []), x]);
    return map;
  });
  const pair = docs.map(() => new Map());
  const join = (x, y) => { pair[0].set(x, y); pair[1].set(y, x); };
  for (const [key, xs] of maps[0]) {
    const ys = maps[1].get(key);
    if (xs.length !== 1 || ys?.length !== 1) continue;
    const [x] = xs, [y] = ys;
    if (x.gapped !== y.gapped) continue;
    if (x.gapped) {
      const a = docs[0][x.sibling], b = docs[1][y.sibling], name = plain(rest(x.words, a.words)).length;
      if (plain(rest(a.words, b.words)).length > name || plain(rest(b.words, a.words)).length > name) continue;
    }
    join(x, y);
  }
  const free = docs.map((list, n) => list.filter((x) => !pair[n].has(x) && x.numbers.length));
  if (free[0].length * free[1].length > 40000) return pair;
  const found = [];
  for (const x of free[0]) for (const y of free[1]) if (restored(x, y, docs[0]) || restored(y, x, docs[1])) found.push([x, y]);
  const count = new Map();
  for (const x of found.flat()) count.set(x, (count.get(x) ?? 0) + 1);
  for (const [x, y] of found) if (count.get(x) === 1 && count.get(y) === 1) join(x, y);
  return pair;
}

// Najbliższy wcześniejszy człon z daną cechą w tej samej sekcji.
function governor(list, x, trait) {
  for (let i = x.i - 1; i >= 0 && !list[i + 1].section; i--) if (list[i][trait]) return list[i];
  return null;
}

export function hideReordered(rows, changes, redundant) {
  const open = changes.filter((c) => !redundant.has(c));
  if (!open.some((c) => kinds.has(c.id))) return;
  const texts = rows.map((lines) => lines.join("\n"));
  const docs = texts.map(units);
  if (docs.some((list) => list.length < 2)) return;
  const pair = match(docs);
  const lines = rows.map((list) => { let at = 0; return list.map((x) => { const start = at; at += x.length + 1; return start; }); });
  const place = (n, loc) => {
    const line = rows[n][loc.line - 1] ?? "", at = lines[n][loc.line - 1] + [...line].slice(0, loc.column - 1).join("").length;
    let from = 0, to = docs[n].length;
    while (from < to) { const middle = (from + to) >> 1; if (docs[n][middle].stop <= at) from = middle + 1; else to = middle; }
    const x = docs[n][from];
    return x && x.at <= at ? x : null;
  };
  const spots = new Map(open.map((c) => [c, [c.before, c.after].map((loc, n) => (loc ? place(n, loc) : null))]));
  const masks = docs.map((list) => { const map = new Map(); for (const x of list) map.set(x.mask, (map.get(x.mask) ?? 0) + 1); return map; });

  // Najmniejszy ciąg zdań, który w obu wersjach zawiera te same informacje.
  const block = (u, y) => {
    const spans = [[], []];
    const add = (n, x) => {
      if (!x) return false;
      const [a, b] = spans[n].length ? spans[n] : [x.i, x.i];
      spans[n] = [Math.min(a, x.i), Math.max(b, x.i)];
      return true;
    };
    const side = (n, x) => Math.sign(Math.min(0, x.i - spans[n][0]) + Math.max(0, x.i - spans[n][1]));
    for (const [n, x] of [[0, u], [1, y]]) if (x && !(add(n, x) && add(1 - n, pair[n].get(x)))) return null;
    for (let last = ""; last !== spans.join();) {
      last = spans.join();
      for (const n of [0, 1]) {
        if (spans[n][1] - spans[n][0] >= limit) return null;
        for (let i = spans[n][0]; i <= spans[n][1]; i++) if (!add(1 - n, pair[n].get(docs[n][i]))) return null;
        // Zdanie, które stało przed tym ciągiem, a teraz stoi za nim, też zmieniło miejsce.
        for (const x of docs[n].slice(Math.max(0, spans[n][0] - limit), spans[n][1] + limit + 1)) {
          const twin = pair[n].get(x);
          if (twin && side(n, x) !== side(1 - n, twin)) { add(n, x); add(1 - n, twin); }
        }
      }
    }
    return spans;
  };
  const same = (n, x, find) => {
    const other = pair[n].get(x), a = find(docs[n], x), b = other && find(docs[1 - n], other);
    return !!other && (a ? pair[n].get(a) === b : !b);
  };
  const before = (list, x) => (x.section ? null : list[x.i - 1] ?? null);
  const safe = (spans) => {
    const inside = spans.map(([a, b], n) => docs[n].slice(a, b + 1));
    if (inside[0].some((x, i) => pair[0].get(x) !== inside[1][i]) === false) return false;
    // Zdania nie mogą przejść do innej sekcji.
    if (inside.some((list) => list.some((x, i) => i && x.section))) return false;
    const starts = docs.map((list, n) => list[spans[n][0]].section);
    for (const n of [0, 1]) {
      const list = docs[n], group = inside[n], twin = (x) => pair[n].get(x);
      const topics = group.filter((x) => x.topic || (x.gapped && twin(x)?.topic) || (x.gapped && list[x.sibling].topic));
      const free = topics.length === 0 || group.every((x) => x.label) || (topics.length === 1 && starts[0] && starts[1]);
      const next = list[spans[n][1] + 1];
      for (const x of group) {
        if (x.blocked || masks[n].get(x.mask) > 1) return false;
        const ready = x.state || x.timed || (x.gapped && (twin(x)?.state || list[x.sibling].state));
        if ((!ready || x.tied) && !same(n, x, before)) return false;
        if (!ready && !x.tied) return false;
        if (!x.frame && !same(n, x, (all, z) => governor(all, z, "frame"))) return false;
        if (!free && !topics.includes(x) && !same(n, x, (all, z) => governor(all, z, "topic"))) return false;
      }
      // Pierwsze zdanie po przestawionych nie może zmienić sąsiada, do którego się odwołuje.
      if (!next || next.section || next.blocked || group.every((x) => x.label)) continue;
      if (!pair[n].get(next)) { if (next.tied || !next.state || !next.topic) return false; continue; }
      if ((next.tied || !next.state) && !same(n, next, before)) return false;
      if (!next.frame && !same(n, next, (all, z) => governor(all, z, "frame"))) return false;
      if (!next.topic && topics.length && !same(n, next, (all, z) => governor(all, z, "topic"))) return false;
    }
    return true;
  };
  const known = new Map();
  for (const [c, [u, y]] of spots) {
    if (!kinds.has(c.id) || (!u && !y) || (c.before && !u) || (c.after && !y)) continue;
    const spans = block(u, y);
    if (!spans) continue;
    const name = spans.join();
    if (!known.has(name)) {
      const within = (n, x) => x && x.i >= spans[n][0] && x.i <= spans[n][1];
      // Inna różnica w tych samych zdaniach wymaga oceny razem z liczbami.
      const other = [...spots].some(([d, [a, b]]) => !kinds.has(d.id) && (within(0, a) || within(1, b)));
      known.set(name, !other && safe(spans));
    }
    if (known.get(name)) redundant.add(c);
  }
}
