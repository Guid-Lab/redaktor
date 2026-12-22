// Zwroty urzędowe i ich proste odpowiedniki: „termin składania wniosków upływa 30 września” i „wnioski można składać
// do 30 września”. Oba zdania sprowadza się do wspólnego zapisu. Równy zapis oznacza ten sam sens.
import { read } from "./shifts.mjs";
import { changed, later, locate, loose, nounDeed, roots } from "./tense.mjs";
import { stem } from "./exceptions.mjs";

const L = "\\p{L}", end = "(?![\\p{L}\\p{N}])", start = "(?<![\\p{L}\\p{N}])";
const noun = `${L}+(?:[ae]ni|ęci|(?<=[aiyur])ci)[eau]`;
const rule = (source, to, ids = "") => ({ rx: new RegExp((source[0] === "^" ? `^(?:${source.slice(1)})` : `${start}(?:${source})`) + end, "gu"), to, ids: ids ? ids.split(" ") : [] });
const must = "(?:należy|trzeba|musi|muszą|musisz|musicie|musimy|muszę)", may = "(?:może|mogą|możesz|możecie|możemy|mogę|można|wolno)";
const when = "(?:gdy|kiedy|jak)", cond = "(?:jeśli|jeżeli|gdy|kiedy|jak)";
const gains = `(?:uzyska|otrzyma|dosta)(?:ć|ni${L}+)`, doubt = `(?:pyta[nń]|wątpliwości|problem|kłopot|trudności|niejasności)${L}*`;

// Kolejność ma znaczenie: dłuższe zwroty stoją przed krótszymi. Nazwy wielkimi literami zastępują całe zwroty.
const rules = [
  // Wymóg i zgoda.
  rule(`^termin (?:płatności|zapłaty) (?:(faktur${L}+|rachunk${L}+|rat${L}+|składk${L}+) )?wynosi (\\p{N}+ ${L}+)`, "MUSI zapłacić $1 CIĄGU $2", "MODALNOSC"),
  rule(`^termin (${noun}) ((?:${L}+ ){0,4}?)(?:upływa|mija|kończy się) (?:we? )?(.+)`, (all, act, what, day) => `TERMIN ${act} ${what}do ${day.replace(/(?<!\p{L})o godz/gu, "do godz")}`, "MODALNOSC GRANICA"),
  rule(`zastrzega(?:ją|my)? sobie (?:prawo|możliwość) (?:do )?nie(${noun}|zmian${L}+)`, "MOŻE nie $1", "MODALNOSC"),
  rule(`zastrzega(?:ją|my)? sobie (?:prawo|możliwość)(?: do)?`, "MOŻE", "MODALNOSC"),
  rule(`(?:nie jest|nie ma) (?:możliwe|możliwości) , (?:aby|żeby|by)`, "NIEMOŻE", "MODALNOSC"),
  rule(`^(?:jest |to )?możliwe , że`, "MOŻE", "MODALNOSC"),
  rule(`^być może(?: ,)?`, "MOŻE", "MODALNOSC PODMIOT"),
  rule(`^wiek(?= ${L}+ nie (?:może|mogą) być)`, ""),
  // Granica w wymogu: „nie może być niższa niż” i „musi wynosić co najmniej”.
  rule(`nie (?:może|mogą) być (?:niższ|mniejsz|krótsz|młodsz|lżejsz)${L}+ (?:niż|od)`, "MUSI MIN", "MODALNOSC GRANICA"),
  rule(`nie (?:może|mogą) być (?:wyższ|większ|dłuższ|starsz|cięższ)${L}+ (?:niż|od)`, "MOŻE MAX", "MODALNOSC GRANICA"),
  rule(`nie (?:może|mogą) (?:przekraczać|przekroczyć)`, "MOŻE MAX", "MODALNOSC GRANICA"),
  rule(`(?:musi|muszą) (?:(?:wynosić|mieć|być|liczyć) )?(?:co najmniej|przynajmniej|minimum|nie mniej niż)`, "MUSI MIN"),
  rule(`(?:może|mogą) (?:(?:wynosić|mieć|być|liczyć) )?(?:co najmniej|przynajmniej|minimum|nie mniej niż)`, "MOŻE MIN"),
  rule(`(?:może|mogą) (?:(?:wynosić|mieć|być|liczyć) )?(?:najwyżej|co najwyżej|maksymalnie|maksimum|nie więcej niż)`, "MOŻE MAX"),
  rule(`nie (?:należy|${may.slice(3)}`, "NIEMOŻE"),
  rule(`nie ${must}`, "NIEMUSI"),
  // Granica w warunku.
  rule(`liczba (${L}+) (?:będzie|jest) (mniejsza|większa) niż`, (all, who, size) => `${who} ${size === "mniejsza" ? "MNIEJ" : "WIĘCEJ"}`, "TRESC-WARUNKU GRANICA"),
  rule(`do (?:mniej niż|poniżej)(?= \\p{N})`, "MNIEJ", "TRESC-WARUNKU GRANICA"),
  rule(`(?:mniej niż|poniżej)(?= \\p{N})`, "MNIEJ"),
  rule(`(?:więcej niż|ponad|powyżej)(?= \\p{N})`, "WIĘCEJ"),
  // Cel i chęć.
  rule(`(?:w celu|celem) (?:${gains})`, "CHCE dostać", "WARUNEK"),
  rule(`(?:w celu|celem)(?= ${noun}| ${L}+y )`, "CHCE", "WARUNEK"),
  rule(`(?:aby|żeby|by|${cond} (?:chcesz|chcecie)|CHCESZ) (?:uzyskać|otrzymać|dostać)`, "CHCE dostać", "WARUNEK"),
  rule(`(?:aby|żeby|by|${cond} (?:chcesz|chcecie)|CHCESZ)(?= ${L}+ć )`, "CHCE", "WARUNEK"),
  rule(`(?:w razie|w przypadku|${cond} (?:masz|macie)|MASZ)(?: jakiekolwiek| jakichkolwiek| dodatkowych| dodatkowe)?(?= ${doubt})`, "JEŚLIMASZ", "WARUNEK"),
  // Chwila, od której coś obowiązuje.
  rule(`(?:po upływie|${when} (?:minie|miną|upłynie|upłyną))`, "PO", "WARUNEK"),
  rule(`(?:przed upływem|zanim (?:minie|miną|upłynie|upłyną))`, "PRZED", "WARUNEK"),
  rule(`(?:wejści${L}+|wejdzie|wejdą)(?= (?:${L}+ ){0,3}w życie)`, "wchodzi"),
  rule(`po(?= ${noun}| wchodzi)`, "PO", "WARUNEK"),
  rule(`przed(?= ${L}+(?:[ae]ni|ęci|ci)em| wchodzi)`, "PRZED", "WARUNEK"),
  rule(`zanim`, "PRZED", "WARUNEK"),
  // Warunek konieczny.
  rule(`^warunkiem (.+?) jest (.+)`, "$1 , TYLKOJEŚLI $2", "WARUNEK"),
  rule(`(?:tylko|wyłącznie|jedynie) (?:wtedy )?(?:, )?(?:jeśli|jeżeli|gdy|po|pod warunkiem , że)`, "TYLKOJEŚLI"),
  rule(`udział${L}* (?:weźmie|weźmiesz|weźmiecie|wezmą|wziąć)|(?:weźmie|weźmiesz|weźmiecie|wezmą|wziąć) udział`, "udział"),
  rule(`${when}`, "GDY"),
  rule(`(?:jeśli|jeżeli)`, "JEŚLI"),
  // Pora i sposób.
  rule(`(?:przy|podczas|w trakcie|w czasie)(?= ${noun}| (?:odbior|zakup|sprzedaż|budow|napraw|remon|zmian|wymian)${L}+)`, "PODCZAS", "ZAKRES-NEGACJI"),
  rule(`(?:w okresie (?:wakacyjnym|wakacji)|w czasie wakacji|podczas wakacji|w wakacje)`, "wakacje", "ZAKRES-NEGACJI"),
  rule(`(?:w okresie (?:ferii|feryjnym)|w czasie ferii|podczas ferii|w ferie)`, "ferie", "ZAKRES-NEGACJI"),
  rule(`(?:w godzinach wieczornych|wieczor(?:em|ami))`, "wieczorem", "ZAKRES-NEGACJI"),
  rule(`(?:w godzinach porannych|rano|ranem)`, "rano", "ZAKRES-NEGACJI"),
  rule(`(?:w godzinach nocnych|nocą|w nocy)`, "nocą", "ZAKRES-NEGACJI"),
  rule(`(?:za pośrednictwem poczty|drogą pocztową|pocztą)(?! elektron)`, "pocztą", "ZAKRES-NEGACJI"),
  rule(`(?:za pośrednictwem internetu|przez internet|drogą internetową|online|on line|w internecie)`, "internetem", "ZAKRES-NEGACJI"),
  rule(`(?:za pośrednictwem|drogą) (?:poczty elektronicznej|e mail${L}*|elektroniczną|mailową)|(?:pocztą elektroniczną|mailem|e mailem|mailowo|przez e mail)`, "mailem", "ZAKRES-NEGACJI"),
  // Ciągłość. „Raz dziennie” podaje liczbę razy, a „codziennie” nie, więc te zwroty nie są równe.
  rule(`(?:codziennie|co dzień|każdego dnia)`, "codziennie", "ZAKRES"),
  rule(`(?:bez przerwy|bez przerw|cały czas|przez cały czas|ciągle|nieprzerwanie|non stop|stale)`, "ciągle", "NEGACJA"),
  rule(`(?:koło|około|ok)(?= \\p{N})`, "OKOŁO", "GRANICA"),
  rule(`(?:najpóźniej po|nie później niż po|w ciągu|w terminie)(?= \\p{N})`, "CIĄGU", "GRANICA"),
  rule(`(?:prawo do|prawo)(?= ${noun})`, "prawo"),
  rule(`jest zobowiązan${L} do|ma obowiązek`, "MUSI"),
  rule(must, "MUSI"),
  rule(may, "MOŻE"),
  rule(`(?:daty|dnia)(?= ${noun})`, ""),
  rule("po", "PO"), rule("przed", "PRZED"),
];
const special = /(?<!\p{L})(?:termin|zastrzega|możliw|być może|nie mo(?:że|gą)|liczba|do (?:mniej|poniżej)|celu|celem|aby|żeby|razie|przypadku|chcesz|chcecie|masz|macie|upływ|upłyn|mini|miną|zanim|po |przed |warunkiem|przy |podczas|trakcie|czasie|okresie|godzinach|poczt|internet|codziennie|przerw|koło|najpóźniej|później|nie\p{L}{4,}(?:ni|ci)e)/iu;

// „Wypełnij” i „należy wypełnić”: tryb rozkazujący na początku zdania składowego też jest wymogiem.
const order = [[/płać$/u, "płaci"], [/nij$/u, "nę", "ni"], [/suń$/u, "sunę"], [/uj$/u, "owa"], [/([iya])j$/u, "$1"], [/óż$/u, "oży"], [/ń$/u, "ni"], [/ś$/u, "si"]];
const orders = (word) => order.find(([rx]) => rx.test(word));
const keep = /^(?:od|do|bez|przez)$/u, idle = /^(?:sobie|mu|im|ci|wam|nam|wtedy|wówczas|jaki(?:ś|eś)|swoj\p{L}+|swój|swą)$/u, tag = /^[A-ZĄĆĘŁŃÓŚŹŻ]{2,}$/u;

const few = [/^(?:dwa|dwie|dwu|dwóch|dwoma|dwom)$/u, /^trz(?:y|ech|em|ema)$/u, /^czter(?:y|ech|em|ema)$/u];

const memo = new Map();
function forms(word) {
  if (!memo.has(word)) {
    if (memo.size > 5000) memo.clear();
    const own = [stem(word), "=" + stem(word), "=" + word], size = few.findIndex(x => x.test(word)), paid = word.match(/^(\p{L}*płac?)(?:t[ayęo]|cie)$/u);
    if (size >= 0) own.push("#" + size);
    if (/^(?:otrzym|dosta[ćnłj]|uzyska)/u.test(word)) own.push("#dostać");
    if (/^\p{L}+[ąę]\p{L}/u.test(word)) own.push(own[0].replace(/ą/gu, "ę"));
    const [rx, ...ends] = orders(word) ?? [];
    const base = rx ? ends.map(x => word.replace(rx, x)) : paid ? [paid[1].replace(/c$/u, "") + "ci"] : /(?:[aiyęąu]|ie)ć$/u.test(word) ? [word.slice(0, -1).replace(/ą$/u, "ę").replace(/ie$/u, "ia")] : nounDeed(word) ?? roots(word)?.list ?? [];
    for (const x of base) own.push("=" + x, ...later(x).map(y => "=" + y), ...(x.endsWith("awa") ? ["ję", "jesz", "je", "jemy", "jecie", "ją"].map(y => "=" + x.slice(0, -2) + y) : []));
    memo.set(word, new Set(own));
  }
  return memo.get(word);
}
const same = (a, b) => a.neg === b.neg && (a.word === b.word || !/^\p{N}/u.test(a.word) && !/^\p{N}/u.test(b.word) && [...forms(a.word)].some(x => forms(b.word).has(x)));
function equal(left, right) {
  if (left.length !== right.length) return false;
  const free = [...right];
  return left.every(x => {
    const n = free.findIndex(y => same(x, y));
    return n >= 0 && free.splice(n, 1);
  });
}

function shape(text) {
  const ids = new Set(), owner = /(?<!\p{L})zastrzega/u.test(text);
  const lead = text.match(/^nie(\p{L}{3,}(?:[ae]ni|ęci|ci)e)(?!\p{L})/u);
  if (lead && nounDeed(lead[1])) { text = "JEŚLI nie " + text.slice(3); ids.add("WARUNEK"); }
  text = text.replace(/(^|, )(\p{L}{4,})(?!\p{L})/gu, (all, before, word) => orders(word) ? `${before}MUSI ${word}` : all);
  for (const { rx, to, ids: own } of rules) {
    let hit = false;
    const next = text.replace(rx, (...m) => { hit = true; return typeof to === "string" ? to.replace(/\$(\d)/gu, (_, n) => m[n] ?? "") : to(...m); });
    if (hit) { text = next; own.forEach(x => ids.add(x)); }
  }
  const list = [];
  let neg = false, part = 0;
  for (const word of text.split(/\s+/u)) {
    if (/^[,;:]?$/u.test(word)) { if (word) part++; continue; }
    if (word === "nie") { neg = true; continue; }
    if (tag.test(word)) {
      const own = neg && /^(?:MOŻE|MUSI)$/u.test(word);
      list.push({ tag: own ? "NIE" + word : word, part });
      if (own) neg = false;
    } else if (keep.test(word)) list.push({ tag: word, part });
    else if (!loose.has(word) && !idle.test(word)) { list.push({ word, neg, part }); neg = false; }
  }
  return { ids, owner, list, words: list.filter(x => x.word), tags: list.filter(x => x.tag).map(x => x.tag).sort() };
}

const conditions = /^(?:JEŚLI|TYLKOJEŚLI|GDY|PO|PRZED|CHCE|JEŚLIMASZ)$/u;
// Termin wyraża i zgodę, i wymóg: „wnioski można składać do piątku” i „wnioski składaj do piątku”.
const wide = { GDY: /^(?:PO|JEŚLI)$/u, TERMIN: /^(?:MOŻE|MUSI)$/u };
const alike = (a, b) => a === b || !!wide[a]?.test(b) || !!wide[b]?.test(a);
const sameTags = (a, b) => {
  if (a.length !== b.length) return false;
  const free = [...b];
  return a.every(x => {
    let n = free.indexOf(x);
    if (n < 0) n = free.findIndex(y => alike(x, y));
    return n >= 0 && free.splice(n, 1);
  });
};
// Warunek z orzeczeniem kończy się na przecinku. Warunek z rzeczownikiem („po wejściu ustawy w życie złóż wniosek”)
// nie ma przecinka, więc jego długość wyznacza drugie zdanie.
function condition(form, size) {
  const at = form.list.findIndex(x => x.tag && conditions.test(x.tag));
  if (at < 0 || form.list.filter(x => x.tag && conditions.test(x.tag)).length !== 1) return null;
  const tail = form.list.slice(at + 1), stop = tail.findIndex(x => x.part !== form.list[at].part);
  const own = tail.slice(0, stop < 0 ? tail.length : stop).filter(x => x.word), list = size ? own.slice(0, size) : own;
  return { tag: form.list[at].tag, list, rest: form.words.filter(x => !list.includes(x)), other: form.list.filter(x => x.tag && !conditions.test(x.tag)).map(x => x.tag) };
}
// „Zwrot otrzymasz tylko wtedy, gdy zachowasz paragon” i zdanie odwrotne mają te same słowa.
function sameSides(a, b) {
  const has = (form) => form.list.filter(x => x.tag && conditions.test(x.tag)).length, [m, n] = [has(a), has(b)];
  if (!m && !n) return true;
  const [p, q] = [condition(a), condition(b)];
  if (!p || !q) return false;
  const size = Math.min(p.list.length, q.list.length);
  return size > 0 && equal(condition(a, size).list, condition(b, size).list);
}
const contact = /^(?:kontakt\p{L}*|skontakt\p{L}*|napis\p{L}*|pisz|pisać|zadzwo\p{L}+|dzwo\p{L}+|prosimy|proszę)$/u;
function sameCondition(a, b) {
  const [p, q] = [condition(a), condition(b)];
  if (!p || !q || !p.list.length || !q.list.length) return false;
  const size = Math.min(p.list.length, q.list.length), [x, y] = [condition(a, size), condition(b, size)];
  if (!alike(x.tag, y.tag) || !equal(x.list, y.list)) return false;
  const count = (list) => list.filter(z => z.neg).length, no = (list) => list.filter(z => z.startsWith("NIE")).length;
  if (count(x.rest) !== count(y.rest) || no(x.other) !== no(y.other)) return false;
  if ([x, y].every(z => z.rest.some(w => contact.test(w.word)))) return true;
  const near = (v, w) => same(v, w) || v.neg === w.neg && v.word.length > 5 && v.word.slice(0, 5) === w.word.slice(0, 5);
  const free = [...y.rest], hit = x.rest.filter(w => { const n = free.findIndex(v => near(w, v)); return n >= 0 && free.splice(n, 1); }).length;
  return hit > 0 && hit * 3 >= Math.max(x.rest.length, y.rest.length) * 2;
}
// Przy dwóch czynnościach ważne jest, która jest dozwolona, a która konieczna.
function sameDuties(a, b) {
  const pairs = ({ list }) => list.flatMap((x, n) => /^(?:NIE)?(?:MOŻE|MUSI)$/u.test(x.tag) ? [[x.tag, list.slice(n + 1).find(y => y.word)]] : []);
  const [p, q] = [pairs(a), pairs(b)];
  if (p.length < 2) return true;
  return p.every(([mark, word]) => q.some(([other, next]) => mark === other && word && next && same(word, next)));
}
// „Jan zastrzega sobie prawo do zwolnienia Piotra” i „Piotr może zwolnić Jana”.
function sameHolder(a, b) {
  if (!a.owner && !b.owner) return true;
  const before = ({ list }) => list.slice(0, list.findIndex(x => x.tag === "MOŻE")).filter(x => x.word);
  const [p, q] = [before(a), before(b)];
  return !p.length || !q.length || p.some(x => q.some(y => same(x, y)));
}
// Zdania różnią się tylko jednym z tych znaków: „po” i „przed”, „może” i zapowiedź.
function turned(a, b) {
  if (!equal(a.words, b.words)) return null;
  if (sameTags(a.tags, b.tags)) {
    if (!sameDuties(a, b)) return "MODALNOSC";
    if (!sameHolder(a, b)) return "ROLE";
    const [p, q] = [condition(a), condition(b)];
    return p?.tag === "CHCE" && q?.tag === "CHCE" && p.list.length && q.list.length && !p.list.some(x => q.list.some(y => same(x, y))) ? "TRESC-WARUNKU" : null;
  }
  const only = (x, y) => { const free = [...y]; return x.filter(t => { const n = free.findIndex(u => alike(t, u)); return n < 0 || !free.splice(n, 1); }); };
  const [x, y] = [only(a.tags, b.tags), only(b.tags, a.tags)], pair = [x, y].map(z => z.join(" ")).sort().join("/");
  if (/^(?:GDY\/PRZED|PO\/PRZED|CIĄGU\/PO)$/u.test(pair)) return "RELACJA-CZASU";
  return /^(?:\/MOŻE|MOŻE\/MUSI)$/u.test(pair) ? "MODALNOSC" : null;
}

export function comparePlain(rows, changes, redundant) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => special.test(x))) return;
  const all = texts.map(read);
  all.forEach(list => list.forEach((row, n) => { row.place = n; }));
  const [left, right] = [changed(all[0], all[1]), changed(all[1], all[0])].map((list, side) => list.filter(x => x.words.length <= 40).map(row => {
    // „Masz pytania? Zadzwoń.” to warunek z poleceniem.
    let { text } = row, end = row.words.at(-1).end, { ask } = row;
    const opened = ask && text.match(/^(?:masz|macie|chcesz|chcecie)(?= )/u), next = opened && texts[side].slice(end).match(/^\s*\?[\p{Zs}\n]*([^.!?\n]+)/u);
    if (next) {
      text = (opened[0].startsWith("m") ? "MASZ" : "CHCESZ") + text.slice(opened[0].length) + " , " + (next[1].toLowerCase().match(/[\p{L}\p{N}]+|[,;:]/gu) ?? []).join(" ");
      end += next[0].length;
      ask = false;
    }
    return { row, ask, end, form: shape(text) };
  }));
  if (!left.length || !right.length) return;
  const places = texts.map(locate), used = new Set(), spot = ({ line, column }) => line * 1e6 + column;
  const near = new Map(right.map(x => [x.row.place, x]));
  for (const p of left) {
    const found = [];
    for (let d = -12; d <= 12; d++) {
      const q = near.get(p.row.place + d);
      if (!q || used.has(q) || q.ask !== p.ask || !(p.form.ids.size + q.form.ids.size)) continue;
      const kind = sameTags(p.form.tags, q.form.tags) && equal(p.form.words, q.form.words) && sameSides(p.form, q.form) && sameDuties(p.form, q.form) && sameHolder(p.form, q.form) ? "whole" : sameCondition(p.form, q.form) ? "part" : turned(p.form, q.form);
      if (kind) found.push({ q, kind, rank: (kind === "whole" ? 0 : 100) + Math.abs(d) });
    }
    if (!found.length) continue;
    const { q, kind } = found.sort((a, b) => a.rank - b.rank)[0], ids = new Set([...p.form.ids, ...q.form.ids]);
    used.add(q);
    const span = [p, q].map(({ row, end }, side) => [row.words[0].at - texts[side].slice(0, row.words[0].at).match(/[*_"„(]*$/u)[0].length, end].map(at => spot(places[side]({ at, word: "" }))));
    const own = changes.filter(c => (c.before || c.after) && [c.before, c.after].every((loc, side) => !loc || spot(loc) >= span[side][0] && spot(loc) <= span[side][1]));
    if (kind === "whole") own.filter(c => ids.has(c.id)).forEach(c => redundant.add(c));
    else if (kind === "part") own.filter(c => /^(?:WARUNEK|TRESC-WARUNKU)$/u.test(c.id) && ids.has("WARUNEK")).forEach(c => redundant.add(c));
    else if (!own.some(c => !redundant.has(c) && c.id !== "MIARA")) {
      const [before, after] = [p, q].map(({ row }, side) => places[side]({ at: row.words[0].at, word: texts[side].slice(row.words[0].at, row.words.at(-1).end) }));
      changes.push({ id: kind, before, after });
    }
  }
}
