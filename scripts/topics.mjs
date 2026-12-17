// Temat i podstawa zdania: „w sprawie opłat”, „co do terminu”, „zgodnie z umową”, „według cennika”, „na podstawie ustawy”.
// Przyimek można zamienić na inny o tym samym znaczeniu, a zwrot przestawić. Zmiana rzeczownika to już inna sprawa albo inny dokument.
import { alike, content, location, loose, people, reports, sentence, split, stem } from "./sources.mjs";

const gap = "(?:[\\p{Zs}\\t]+|[\\p{Zs}\\t]*\\n[\\p{Zs}\\t]*(?!\\n))";
const phrase = (source) => new RegExp("(?<![\\p{L}\\d-])(?:" + source.replaceAll(" ", gap) + ")" + gap, "giu");
const kinds = [
  ["TEMAT", "+", phrase("w (?:sprawie|kwestii|temacie|zakresie|kontekście|odniesieniu do)|odnośnie(?: do)?|co do|(?:jeśli|jeżeli) chodzi o|na temat|dotycząc(?:[yae]|ego|ej|emu|ych|ymi?|ą)")],
  ["PODSTAWA", "-", phrase("wbrew|(?:niezgodnie|sprzecznie) ze?")],
  ["PODSTAWA", "+", phrase("zgodnie ze?|stosownie do|w myśl|na mocy|na podstawie|w oparciu o|w świetle|według|wedle")],
];
const hint = /spraw|kwesti|tema[tc]|zakresie|kontekście|odniesieniu|odnośnie|co\s+do|chodzi|dotycząc|wbrew|zgodnie|sprzecznie|stosownie|myśl|mocy|podstawie|oparciu|świetle|według|wedle/iu;

// Dokumenty i normy. Ich pominięcie zgłaszamy, a „zgodnie z planem” i „według potrzeb” już nie.
const documents = /^(?:umow|um[oó]w$|aneks|regulamin|ustaw|rozporządzeni|uchwa[lł]|cennik|taryf|statu[tc]|kodeks|konstytucj|dyrektyw|norm(?:$|[ayęąo]|ie|ami|ach)|instrukcj|procedur|decyzj|wyrok|postanowieni|zarządzeni|specyfikacj|kosztorys|polis|pełnomocnictw|zamówieni|ofer[tc]|kontrak[tc]|porozumieni|licencj|gwarancj|orzeczeni|zezwoleni|protok[oó]ł|harmonogram|testamen[tc]|testamenci|konwencj|trakta[tc]|wytyczn|zalece[nń]|wskaz[oó]w)/u;
// „Zgodnie z postanowieniami umowy” wskazuje umowę, a „zgodnie z postanowieniami klient płaci” tylko postanowienia.
const container = /^(?:postanowie|zapis|treś|zasad|warunk|przepis|wymog|wymaga|brzmieni|ustale|punk[tc]|paragraf|artykuł|ustęp|rozdział|art|ust|pkt|par|lit|poz|nr)/u;
const numeral = /^(?:\d[\d.\-a-z]*|[ivxl]+|[a-z])$/iu;
// Zaimek i słowo ogólne odsyłają do czegoś, co stoi obok, więc pasują do każdej nazwy.
const pointing = /^(?:nim|nią|nimi|niego|niej|nich|tym|tego|tej|powyższ\p{L}*|poniższ\p{L}*|czym|czego|którym|którą|której|którego|których|którymi|jakim|jaką|wszystk\p{L}+|stan(?:u|em)|wzgl\p{L}+)$/u;
const idiom = /^(?:zasady|joty|grosza|minuty|sekundy|sztuki|słowa|godziny|centymetra|milimetra|jednego|jednej|której|którego|których|tego)$/u;
const adjective = /(?:[yi]mi?|ego|ej|ych|ich|[nwkłt]emu)$/u, noun = /^(?:opinii|kolei)$/u;
const joint = /^(?:i|oraz|lub|albo|bądź|ani)$/u;
const synonyms = [["przepi", "praw"], ["wynagr", "pensj"], ["umow", "kontra"], ["instru", "polece", "wskazo", "wskaza", "wskazu", "zalece", "zaleci", "wytycz"], ["życze", "prośb", "prosb"],
  ["ustale", "uzgodn"], ["termin", "dat"], ["samoch", "aut", "pojazd"], ["problem", "kłopot"], ["towar", "produk"], ["płatno", "zapłat"], ["srodk", "pienię", "kwot"], ["najm", "wynajm"]];
const group = (name) => synonyms.findIndex((list) => list.some((x) => name === x || (x.length > 3 && name.startsWith(x))));
// „Oferta” i „ofercie”, „uchwała” i „uchwale” mają w odmianie inną ostatnią głoskę.
const level = (name) => name.replace(/[ckt]$/u, "t").replace(/ł$/u, "l");
const similar = (a, b) => alike(a, b) || alike(level(a), level(b)) || (group(a) >= 0 && group(a) === group(b));

const clause = (text) => text.split(/[,;:()!?„”"–—•|]|\.(?=\s+\p{Lu}|\s*$)|\n\n/u)[0];
// Nazwa sprawy albo dokumentu z pominięciem określeń: „obowiązującym regulaminem”, „art. 5 ustawy”, „postanowieniami umowy”.
function heads(text, short) {
  const words = split(clause(text)).slice(0, 12);
  const names = [];
  let i = 0, held = null;
  for (; i < words.length; i++) {
    const word = words[i].toLowerCase(), next = words[i + 1]?.toLowerCase() ?? "";
    if (pointing.test(word)) return { names: [], raw: [], end: words[i] };
    if (numeral.test(word) || (loose.has(word) && !joint.test(word))) continue;
    // „Ustawa Prawo budowlane” i „Prawo budowlane” to ten sam dokument.
    // „Postanowienie sądu” jest dokumentem, a „postanowienia umowy” wskazują umowę.
    if (/^ustaw/u.test(word) && /^(?:Praw|Kodeks|Ordynacj)/u.test(words[i + 1] ?? "")) continue;
    if (!documents.test(word) || (container.test(word) && documents.test(next))) {
      if (container.test(word)) { held ??= words[i]; continue; }
      if (held) break;
      if (short && idiom.test(word)) return null;
      if (next && !noun.test(word) && (adjective.test(word) || (/ą$/u.test(word) && /ą$/u.test(next))) && !joint.test(next) && !/^(?:nie|się)$/u.test(next)) continue;
    }
    held = null;
    names.push(words[i]);
    // „W sprawie opłat i kar” podaje dwa tematy.
    if (!joint.test(next) || !words[i + 2] || names.length > 3) break;
    i++;
  }
  // „Zgodnie z przepisami” bez nazwy dokumentu. Sam numer punktu porównuje `ODWOLANIE`.
  if (!names.length && held && !/^(?:punk|paragraf|artykuł|ustęp|rozdział|art|ust$|ust\.|pkt|par|lit|poz|nr)/iu.test(held)) names.push(held);
  return { names: names.map(stem), raw: names, end: names.at(-1) ?? held };
}

function read(text) {
  const list = [];
  if (!hint.test(text)) return list;
  for (const [kind, sign, pattern] of kinds) for (const m of text.matchAll(pattern)) {
    const from = m.index + m[0].length, found = heads(text.slice(from, from + 160), /^co/iu.test(m[0]));
    if (!found?.end) continue;
    const first = found.raw[0]?.toLowerCase() ?? "";
    // Osobę i raport po „według” porównuje `ZRODLO`.
    if (/^(?:według|wedle)/iu.test(m[0]) && (people.test(first) || reports.test(first) || /^(?:mnie|nas|was|pan|pani|państwa)$/u.test(first))) continue;
    const stop = text.indexOf(found.end, from) + found.end.length;
    list.push({ kind, sign, at: m.index, size: stop - m.index, names: found.names, raw: found.raw, tail: split(clause(text.slice(stop, stop + 120))).slice(0, 8), document: found.raw.some((x) => documents.test(x.toLowerCase())) });
  }
  return list.sort((a, b) => a.at - b.at);
}

const acronym = (x) => x.raw.some((word) => /^(?:\p{Lu}{2,}|\p{L}(?:\.\p{L})+|k[pcr][acksw]?|kpsw|ksh)$/u.test(word));
// Zaimek i skrót dokumentu pasują do każdej pełnej nazwy.
const open = (x, y) => !x.names.length || !y.names.length || acronym(x) !== acronym(y);
const within = (names, list) => names.every((x) => list.some((y) => similar(x, y)));
const same = (x, y) => x.kind === y.kind && (open(x, y) || (within(x.names, y.names) && within(y.names, x.names)));

// Dopełnienie nazwy: „ustawy o lasach”, „umowy najmu”, „Kodeksem pracy”, „wyrokiem sądu okręgowego”.
const belongs = /^\p{Lu}{2,}$|(?:[^aeiouyąęó]u|ów|ego|ej|[iy]ch|nym|kim|[^i]y|i|nta|[dst]ora|arza|iela|nika|iska|stwa|ctwa|trza|nia|cia)$/u;
const plural = /(?:ą|ły|li)$/u;
// Jedno określenie zastąpiono innym, a dalszy ciąg został: „umowy najmu płacisz” i „umowy dzierżawy płacisz”.
function replaced(x, y) {
  const [a, b] = [x.tail, y.tail], like = (p, q) => similar(stem(p), stem(q));
  let from = 0;
  while (from < a.length && from < b.length && like(a[from], b[from])) from++;
  const after = /^(?:o|ds)$/iu.test(a[from - 1] ?? "");
  for (let sum = 2; sum <= 5; sum++) for (let i = 1; i < sum; i++) {
    const j = sum - i, next = a[from + i], other = b[from + j];
    if (i > 3 || j > 3 || from + i > a.length || from + j > b.length) continue;
    if (next && other ? !like(next, other) : next || other) continue;
    const gone = a.slice(from, from + i), come = b.slice(from, from + j);
    if (![...gone, ...come].every((word, k) => !numeral.test(word) && (after || belongs.test(word) || (k > 0 && k !== i && /^\p{Lu}/u.test(word))))) return null;
    // „Zgodnie z umową opłaty rosną”: to podmiot zdania, a nie rodzaj umowy.
    if (!after && next && plural.test(next) && [gone.at(-1), come.at(-1)].some((word) => /[iy]$/u.test(word))) return null;
    return [gone, come].map((list) => list.filter((word) => !loose.has(word.toLowerCase())).map(stem));
  }
  return null;
}

// Zdania z podstawami wyrazów i indeks zdań według wyrazu.
function scan(text) {
  const rows = [...text.matchAll(sentence)].map((m) => ({ at: m.index, stop: m.index + m[0].length, text: m[0], words: new Set(split(m[0]).filter((x) => x.length > 2).map(stem)) }));
  const index = new Map();
  rows.forEach((row, i) => { for (const word of row.words) index.get(word)?.push(i) ?? index.set(word, [i]); });
  return { rows, index };
}
// Zdanie drugiego tekstu, które ma najwięcej wspólnych wyrazów. Bez podobnego zdania nie ma czego porównać.
function partner(own, other, i) {
  const row = own.rows[i], scores = new Map();
  for (const word of row.words) for (const j of other.index.get(word) ?? []) scores.set(j, (scores.get(j) ?? 0) + 1);
  const rate = (j) => (scores.get(j) ?? 0) / Math.max(1, Math.min(row.words.size, other.rows[j].words.size));
  const even = own.rows.length === other.rows.length;
  let best = even ? i : -1, top = even ? rate(i) : 0;
  for (const j of scores.keys()) if (rate(j) > top) { best = j; top = rate(j); }
  return best >= 0 && (top >= 0.4 || (even && best === i && (top > 0 || own.rows.length === 1))) ? best : -1;
}

export function compareTopics(rows, changes) {
  const texts = rows.map((lines) => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some((x) => hint.test(x))) return;
  const both = texts.map(read);
  if (!both[0].length && !both[1].length) return;
  const scans = texts.map(scan);
  both.forEach((list, n) => {
    const cache = new Map();
    for (const x of list) {
      x.row = scans[n].rows.findIndex((row) => row.at <= x.at && x.at < row.stop);
      if (!cache.has(x.row)) cache.set(x.row, x.row < 0 ? -1 : partner(scans[n], scans[1 - n], x.row));
      x.other = cache.get(x.row);
    }
  });
  const free = both.map((x) => [...x]), pairs = [];
  const take = (test) => {
    for (const x of [...free[0]]) {
      const y = free[1].find((z) => test(x, z));
      if (!y) continue;
      free[0].splice(free[0].indexOf(x), 1);
      free[1].splice(free[1].indexOf(y), 1);
      pairs.push([x, y]);
    }
  };
  const close = (x, y) => x.other === y.row || y.other === x.row;
  for (const signed of [true, false]) {
    take((x, y) => close(x, y) && (x.sign === y.sign || !signed) && same(x, y) && !open(x, y));
    take((x, y) => close(x, y) && (x.sign === y.sign || !signed) && same(x, y));
  }
  take((x, y) => x.sign === y.sign && same(x, y));
  const report = (x, y) => changes.push({ id: (x ?? y).kind, before: x ? location(texts[0], x) : null, after: y ? location(texts[1], y) : null });
  const nots = (n, i) => scans[n].rows[i]?.text.match(/(?<!\p{L})nie(?!\p{L})/giu)?.length ?? 0;
  for (const [x, y] of pairs) if (x.sign !== y.sign && nots(0, x.row) === nots(1, y.row)) report(x, y);
  // Nazwa stoi w odpowiednim zdaniu w innym zapisie: „umowa stanowi, że”, „uwagi do opłat”.
  const missing = (x, n) => {
    const near = [x.other - 1, x.other, x.other + 1].flatMap((i) => [...(scans[1 - n].rows[i]?.words ?? [])]);
    return x.names.some((name) => !near.some((word) => similar(name, word)));
  };
  for (const [x, y] of pairs) {
    if (x.sign !== y.sign || open(x, y) || !close(x, y)) continue;
    const parts = replaced(x, y);
    if (parts?.every((names, n) => names.length && missing({ names, other: n ? x.row : y.row }, n))) report(x, y);
  }
  // „W sprawie udzielenia informacji” i „w sprawie informacji” mówią o tym samym.
  const part = (x, y) => x.kind === "TEMAT" && x.names.length === 1 && y.names.every((name) => x.tail.slice(0, 2).some((word) => similar(name, stem(word))));
  const rest = [];
  for (const x of free[0]) {
    const y = free[1].find((z) => z.kind === x.kind && close(x, z));
    if (!y) { rest.push([x, 0]); continue; }
    free[1].splice(free[1].indexOf(y), 1);
    const lost = missing({ ...x, other: y.row }, 0), added = missing({ ...y, other: x.row }, 1);
    if ((lost && (added || !part(x, y))) || (added && !part(y, x))) report(x, y);
  }
  for (const y of free[1]) rest.push([y, 1]);
  for (const [x, n] of rest) if (x.document && x.sign === "+" && x.other >= 0 && missing(x, n)) report(n ? null : x, n ? x : null);
  // Te same tematy z zamienioną treścią: „w sprawie opłat pisz do biura, a w sprawie kar do sądu”.
  const known = pairs.filter(([x, y]) => x.names.length && y.names.length);
  if (known.length < 2 || known.length > 40) return;
  const words = known.map(([x, y]) => [content(texts[0], both[0], both[0].indexOf(x)), content(texts[1], both[1], both[1].indexOf(y))]);
  const shared = (a, b) => a.filter((x) => b.includes(x)).length;
  for (let i = 0; i < known.length; i++) for (let j = i + 1; j < known.length; j++) {
    if (known[i][0].kind !== known[j][0].kind || same(known[i][0], known[j][0])) continue;
    if (shared(words[i][0], words[j][1]) + shared(words[j][0], words[i][1]) <= shared(words[i][0], words[i][1]) + shared(words[j][0], words[j][1])) continue;
    report(...known[i]);
    return;
  }
}
