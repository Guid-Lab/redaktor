// Czasownik, który sam przeczy: „odmówił podpisania”, „zapomniał podpisać” i „przestał palić” znaczą, że czynności nie ma.
// „Odmówił podpisania” i „nie podpisał” mówią to samo, a „odmówił podpisania” i „podpisał” rzecz odwrotną, choć w żadnym
// z tych zdań nie zmieniła się liczba słów „nie”.
import { changed, key, locate, loose, nounDeed, roots } from "./tense.mjs";
import { close, futures, names, pair, plan, read } from "./hidden.mjs";

const mark = /^[,;:]$/u;
const infinitive = /[aeiyuąóę]ć$|(?:[śź]ć|c)$/u;
// `link` to przyimek przed czynnością, `both` oznacza, że „nie” przed czasownikiem daje twierdzenie:
// kto nie zapomniał wysłać, ten wysłał, ale kto nie odmówił podpisania, jeszcze nie podpisał.
const kinds = [
  { form: /^(?:zapomni(?:a[łl]\p{L}*|eli\p{L}*|ano|sz|my|cie)?|zapomn(?:ę|ą|ij(?:cie|my)?)|zapomina(?:sz|my|cie|ją|m|j(?:cie|my)?)?)$/u, verb: true, both: true },
  { form: /^(?:za)?przesta(?:[łl]\p{L}*|no|nę|ną|nie(?:sz|my|cie)?|ń(?:cie|my)?|j[eę]\p{L}*|ją|waj(?:cie|my)?|wa[łl]\p{L}*|wano)$/u, verb: true, noun: true, both: true, ends: true },
  { form: /^odm(?:[oó]wi(?:[łl]\p{L}*|on[oaey]|sz|my|cie|ą|ę)?|awia(?:[łl]\p{L}*|sz|my|cie|ją|m|no)?|ów(?:cie|my)?)$/u, noun: true, verb: true, grant: /^(?:zg[oó]dzi|zgadza|chcia[łl]|chcie|chce|chcą|udzieli|udziela|wyda|przyzna[łlnjć]|przysta[łl])/u },
  { form: /^(?:po)?wstrzyma(?:[łl]\p{L}*|no|ć|sz|my|cie|ją|j(?:cie|my)?)?$/u, self: true, link: /^od$/u, noun: true, both: true },
  { form: /^zanie(?:cha|dba)(?:[łl]\p{L}*|no|sz|my|cie|ją|j(?:cie|my)?)?$/u, noun: true, both: true },
  { form: /^z?rezygn(?:owa(?:[łl]\p{L}*|no)|uj\p{L}*)$/u, link: /^ze?$/u, noun: true },
  { form: /^unik(?:a(?:[łl]\p{L}*|sz|my|cie|ją|m|no|j(?:cie|my)?)?|n(?:ą[łl]\p{L}*|ęl?i\p{L}*|ęł\p{L}*|ie\p{L}*|ij(?:cie|my)?))$/u, noun: true },
  { form: /^uchyl(?:a(?:[łl]\p{L}*|sz|my|cie|ją|m)?|i(?:[łl]\p{L}*)?)$/u, self: true, link: /^od$/u, noun: true },
  { form: /^odst(?:ąpi(?:[łl]\p{L}*|ono|my|ą)?|ępuj\p{L}*)$/u, link: /^od$/u, noun: true },
  { form: /^zaprzecz(?:y(?:[łl]\p{L}*)?|a(?:[łl]\p{L}*|ją)?|ono)$/u, clause: true },
  { form: /^uniemożliwi(?:a(?:[łl]\p{L}*|ją)?|[łl]\p{L}*|ą|ono)?$/u, noun: true, grant: /^(?:umożliwi|pozw[ao]l|zezw[ao]l)/u },
];
const hint = /(?<!\p{L})(?:zapomn|zapomin|(?:za)?przesta[łlnńjw]|odm[oó]wi|odmów|odmawia|(?:po)?wstrzyma|zaniech|zaniedb|z?rezygn|unik|uchyl|odst[ąę]p|zaprzecz|uniemożliwi)/iu;
// Między „nie” a czasownikiem stoją tylko drobne słowa: „nie będziemy już obsługiwać”, „nie udało mu się”.
const speech = /^(?:twierdzi|stwierdzi|powiedzia|mówi|oświadcz|zapewni|podkreśli|wyjaśni|przekona|utrzym|doda)/u;
const please = /^pro(?:szę|simy)$/u;
const small = /^(?:się|już|jeszcze|więcej|dotąd|nadal|wciąż|mu|jej|im|go|ją|ich|nam|wam|mi|ci|tego|tej|tym)$/u;
const will = /^będ(?:ę|zie|ą|ziesz|ziemy|ziecie)$/u;
const copula = /^(?:jest|są|był[aoy]?|będzie|będą|został[aoy]?|zostanie|zostaną|zostaje|zostają)$/u;
const turn = /^(?:chyba|dopóki|póki|zanim|inaczej|zamiast|dopiero|poza|oprócz|prócz)$/u;
// Rzeczowniki, których czynności nie widać w formie, i czasowniki o innym rdzeniu w drugim aspekcie.
const acts = [[/^udzia[łl]/u, ["wzią", "wzię", "bra", "uczestniczy"]], [/^kupn/u, ["kupi", "kupowa"]], [/^głos(?:u|owania)$/u, ["głosowa", "zagłosowa"]],
  [/^komentarz/u, ["komentowa", "skomentowa"]], [/^odpowied/u, ["odpowiedzia", "odpowiada"]], [/^(?:za|o|wy|w)?płat/u, ["płaci", "zapłaci", "opłaci", "wypłaci", "wpłaci"]],
  [/^zwrot/u, ["zwróci", "zwraca", "odda"]], [/^współprac/u, ["współpracowa"]], [/^wyjazd/u, ["wyjecha"]], [/^pomoc/u, ["pomó", "pomaga"]], [/^dostaw/u, ["dostarczy", "dostarcza"]],
  [/^odbi[oó]r/u, ["odebra", "odbiera"]], [/^podpisu$/u, ["podpisa"]]];
const mates = [["wysyła", "wysła"], ["składa", "złoży"], ["przyjmowa", "przyją", "przyję"], ["płaci", "zapłaci"], ["odpowiada", "odpowiedzia"], ["kupowa", "kupi"],
  ["zgłasza", "zgłosi"], ["zwraca", "zwróci"], ["bra", "wzią", "wzię"], ["robi", "zrobi"], ["wypłaca", "wypłaci"], ["wykonywa", "wykona"], ["dostarcza", "dostarczy"],
  ["naprawia", "naprawi"], ["informowa", "poinformowa"], ["pisa", "napisa"], ["pokazywa", "pokaza"], ["odbiera", "odebra"], ["sprząta", "posprząta"]];
// Czasowniki od słów obcych tworzą formę dokonaną samym przedrostkiem: „komentować” i „skomentować”.
const lead = /^(?:s|z|za|o|po|prze)(?=\p{L}{4,}owa$)/u;
// „Zamknąć” i „zamknęli”: samogłoska zmienia się w jednym czasowniku.
const nasal = (list) => list.flatMap(x => /ą$/u.test(x) ? [x, x.slice(0, -1) + "ę"] : [x]);
const spread = (list) => [...new Set(nasal(pair(list)).flatMap(x => [x, ...(mates.find(z => z.includes(x)) ?? []),
  ...(/^\p{L}{4,}owa$/u.test(x) && !/(?:bud|kup)owa$/u.test(x) ? ["s", "z", "za", "o", "po", "prze"].map(y => y + x) : []), ...(lead.test(x) ? [x.replace(lead, "")] : [])]))];
const whole = (word) => /[śź]ć$|c$/u.test(word) ? null : [word.slice(0, -1)];

// „Odmówi” i „podpiszesz” mówią o różnych osobach, choć żadna nie jest nazwana.
const person = (word) => /(?:sz|[łl][ae]?ś)$/u.test(word) ? 2 : /cie$/u.test(word) ? 5 : /my$/u.test(word) ? 4 : /(?:ę|[aeiyuó]m)$/u.test(word) ? 1 : 3;

const denied = (row, n, wide) => {
  let k = n - 1;
  while (k >= 0 && (small.test(row.words[k].word) || (wide && (will.test(row.words[k].word) || copula.test(row.words[k].word))))) k--;
  return row.words[k]?.word === "nie" ? row.words[k] : null;
};
// „Podawaj”, „zabierz”, „płać” i „wyślij” to ta sama czynność co „podawać”, „zabrać”, „płacić” i „wysłać”.
function order(all, word) {
  const w = word.replace(/(?<=\p{L}{3})(?:cie|my)$/u, "");
  const soft = { ć: "ci", ś: "si", ź: "zi", ń: "ni" }[w.at(-1)];
  return [w + "e", w + "i", w + "y", w.replace(/ó(?=\p{L}$)/u, "o") + "i", ...(soft ? [w.slice(0, -1) + soft, w.slice(0, -1) + soft + "e"] : []),
    ...(/aj$/u.test(w) ? [w.slice(0, -1)] : []), ...(/[iy]j$/u.test(w) ? [w.slice(0, -2) + "e", w.slice(0, -2) + "ie"] : [])].some(x => all.has(x));
}

// Czynność, której dotyczy czasownik przeczący na miejscu `n`.
function governed(row, n) {
  const kind = kinds.find(x => x.form.test(row.words[n].word));
  if (!kind) return null;
  const w = row.words;
  // „Proszę powstrzymać się od palenia” to zakaz, a „może się powstrzymać” dopiero możliwość.
  if (/ć$/u.test(w[n].word) && !w.slice(Math.max(0, n - 3), n).some(x => please.test(x.word))) return null;
  if (kind.clause) {
    if (w[n + 1]?.word !== "," || !/^(?:że|iż|jakoby)$/u.test(w[n + 2]?.word ?? "")) return null;
    for (let k = n + 3; k < Math.min(w.length, n + 9) && !mark.test(w[k].word); k++) {
      const own = roots(w[k].word);
      if (own?.kind === "finite" && w[k - 1].word !== "nie") return { kind, k, list: spread(own.list) };
    }
    return null;
  }
  if (kind.self && !w.slice(Math.max(0, n - 2), n + 3).some(x => x.word === "się")) return null;
  let linked = !kind.link, first = null;
  for (let k = n + 1; k < Math.min(w.length, n + 7) && !mark.test(w[k].word); k++) {
    const { word } = w[k];
    if (!linked) { linked = kind.link.test(word); continue; }
    if (word === "nie") return null;
    if (kind.verb && infinitive.test(word) && whole(word)) return { kind, k, list: spread(whole(word)) };
    if (!kind.noun || loose.has(word) || word.length < 4) continue;
    const list = acts.find(([form]) => form.test(word))?.[1] ?? nounDeed(word);
    if (list) return { kind, k, list: spread(list) };
    first ??= k;
  }
  return first !== null && kind.grant ? { kind, k: first, list: [] } : null;
}

// Długi tekst pyta o te same zdania i słowa setki razy, a odpowiedź zależy tylko od nich.
const owners = new WeakMap(), tables = new Map();
function owned(q) {
  if (!owners.has(q)) {
    const list = q.words.map((x, k) => governed(q, k));
    owners.set(q, { list, under: new Set(list.map(x => x?.k)), keys: new Set(q.words.map(x => key(x.word))) });
  }
  return owners.get(q);
}
function matching(h, word) {
  if (!h.seen) {
    const id = h.list.join(" ");
    if (!tables.has(id)) { if (tables.size > 5000) tables.clear(); tables.set(id, new Map()); }
    h.seen = tables.get(id);
  }
  let found = h.seen.get(word);
  if (!found) {
    const all = futures(h.list), own = roots(word), past = Boolean(own?.list.some(x => h.list.includes(x)));
    found = { kind: own?.kind, past, on: all.has(word) || order(all, word) || past || (own || !nounDeed(word) ? names(h, word) : false) };
    if (h.seen.size > 20000) h.seen.clear();
    h.seen.set(word, found);
  }
  return found;
}

// Czy w zdaniu czynność jest, czy jej nie ma. Gdy zdanie mówi jedno i drugie, nie rozstrzygamy.
function state(q, h, kind, thing) {
  const found = [], w = q.words, { list, under, keys } = owned(q), has = keys.has(key(thing));
  for (const [k, { word }] of w.entries()) {
    const own = list[k];
    if (own) {
      const same = own.list.some(x => h.list.includes(x)) || (!own.list.length && !h.list.length && key(w[own.k].word) === key(thing));
      if (same) { const no = denied(q, k); found.push({ y: w[k], act: w[own.k], no, off: !no, own }); }
      continue;
    }
    if (kind.grant?.test(word) && !infinitive.test(word) && !nounDeed(word) && (has || w.slice(k + 1, k + 6).some(x => h.list.length && names(h, x.word)))) {
      const no = denied(q, k);
      found.push({ y: w[k], act: w[k], no, off: Boolean(no), grant: true });
      continue;
    }
    if (!h.list.length || under.has(k)) continue;
    const deed = matching(h, word);
    let no = null, past = false;
    if (infinitive.test(word)) {
      const from = w.slice(Math.max(0, k - 4), k).findLastIndex(x => will.test(x.word) || please.test(x.word));
      if (from < 0 || !names(h, word)) continue;
      no = denied(q, k, true);
    } else if (deed.kind === "participle") {
      if (!names(h, word) || !w.slice(Math.max(0, k - 3), k + 4).some(x => copula.test(x.word))) continue;
      no = denied(q, k, true) ?? (w[k + 1]?.word === "nie" ? w[k + 1] : null);
    } else {
      if (!deed.on) continue;
      no = denied(q, k);
      past = deed.past;
    }
    found.push({ y: w[k], act: w[k], no, off: Boolean(no), past });
  }
  // „Nie zgodził się podpisać”: o czynności decyduje zgoda.
  const best = found.find(x => x.own) ?? found.find(x => x.grant) ?? found[0];
  return best && found.every(x => x.off === best.off) ? best : null;
}

let last = null;
function pairs(rows) {
  const texts = rows.map(lines => lines.join("\n"));
  if (last?.texts[0] === texts[0] && last.texts[1] === texts[1]) return last.found;
  last = { texts, found: match(texts) };
  return last.found;
}
function match(texts) {
  if (texts[0] === texts[1] || !texts.some(x => hint.test(x))) return null;
  const all = texts.map(x => read(x, 1)), open = [changed(all[0], all[1]), changed(all[1], all[0])], list = [];
  const alone = open[0].length === 1 && open[1].length === 1;
  const jobs = alone ? [0, 1].map(side => ({ side, p: open[side][0], list: open[1 - side] })) : plan(open, p => hint.test(p.text));
  if (!jobs) return null;
  for (const { side, p, list: others } of jobs) for (const [n, x] of p.words.entries()) {
    const own = governed(p, n);
    if (!own) continue;
    const h = { list: own.list, verb: true }, thing = p.words[own.k].word, no = denied(p, n);
    const mine = state(p, h, own.kind, thing);
    if (!mine) continue;
    let best = null;
    for (const q of others) {
      const there = state(q, h, own.kind, thing);
      if (!there) continue;
      there.for = p.words[own.k].at;
      const skip = new Set([x.word, thing, there.y.word, there.act.word].map(key));
      const score = close(p, q, skip), bare = alone && [p, q].some(z => [...z.keys].every(y => skip.has(y)));
      // Skracanie końcówek nie łączy „dach” z „dachu”, więc przy jedynym zmienionym zdaniu wystarczy wspólny początek słowa.
      const near = alone && p.words.some(y => y.word.length > 3 && !loose.has(y.word) && !skip.has(key(y.word)) && q.words.some(z => z.word.slice(0, Math.min(4, y.word.length - 1)) === y.word.slice(0, 4).slice(0, y.word.length - 1)));
      if (score < 0.5 && !bare && !near) continue;
      if (!best || score > best.score) best = { score, q, there };
    }
    if (best && ![...p.words, ...best.q.words].some(z => turn.test(z.word) && !(p.text.includes(z.word) && best.q.text.includes(z.word))))
      list.push({ side, p, x, no, off: !no, kind: own.kind, ...best });
  }
  return { texts, list };
}

// „Odmówił podpisania” i „nie podpisał”, „nie zapomniał wysłać” i „wysłał”: jedno „nie” ubyło, sens został.
export function settleRefusals(rows, items, hints) {
  const found = pairs(rows);
  if (!found?.list.length) return items;
  const places = found.texts.map(locate), gone = new Set();
  const spot = (side, z) => places[side]({ at: z.at, word: found.texts[side].slice(z.at, z.at + z.word.length) });
  const pick = (side, z, id) => {
    const at = spot(side, z);
    return items[side].find(y => y.id === id && !gone.has(y) && y.location.line === at.line && y.location.column === at.column) ?? null;
  };
  for (const { side, q, x, no, off, kind, there } of found.list) {
    if (there.own || there.off !== off || (no && !kind.both)) continue;
    // „Przestał przyjmować” mówi też o zmianie, więc „nie przyjmuje” bez słowa „już” to mniej.
    if (kind.ends && off && !q.words.some(z => /^(?:już|więcej|dłużej)$/u.test(z.word))) continue;
    const item = no ? pick(side, no, "NEGACJA") : there.no ? pick(1 - side, there.no, "NEGACJA") : null;
    if (!item) continue;
    gone.add(item);
    const may = pick(1 - side, there.y, "MODALNOSC");
    if (may && there.grant) gone.add(may);
    const ends = [spot(side, x), spot(1 - side, there.y)];
    hints.push({ id: "NEGACJA", before: ends[side ? 1 : 0], after: ends[side ? 0 : 1] });
  }
  return gone.size ? items.map(side => side.filter(x => !gone.has(x))) : items;
}

// „Odmówił podpisania” i „podpisał”, „nie zapomniał wysłać” i „nie wysłał”: czynność była, a miało jej nie być, albo odwrotnie.
export function compareRefusals(rows, changes, redundant) {
  const found = pairs(rows);
  if (!found?.list.length) return;
  const places = found.texts.map(locate), done = new Set();
  const inside = (side, row, loc) => {
    if (!loc) return false;
    const [a, b] = [row.words[0], row.words.at(-1)].map(z => places[side]({ at: z.at, word: z.word }));
    return (loc.line > a.line || (loc.line === a.line && loc.column >= a.column)) && (loc.line < b.line || (loc.line === b.line && loc.column <= b.column + b.frag.length));
  };
  for (const { side, p, q, x, no, off, kind, there } of found.list) {
    if (there.off === off) {
      const [far, near] = side ? ["before", "after"] : ["after", "before"];
      // „Zaprzeczył, że znał” i „twierdzi, że nie znał”: osoba jest ta sama, a czasownik mówienia zastąpił „zaprzeczył”.
      if (kind.clause) {
        const said = changes.filter(c => c.id === "ZRODLO" && !redundant.has(c) && !c[near] && inside(1 - side, q, c[far]) && !/^(?:według|zdaniem)/iu.test(c[far].frag));
        const one = said[0]?.[far].frag.toLowerCase().split(/\s+/u) ?? [];
        if (said.length === 1 && one.every(z => speech.test(z) || p.text.toLowerCase().includes(z))) redundant.add(said[0]);
      }
      // „Jeśli odmówi podpisania” i „jeśli nie podpisze”: warunek jest ten sam, gdy pozostałe słowa się nie zmieniły.
      const helper = infinitive.test(there.y.word) ? q.words.find(z => will.test(z.word)) : null;
      if (!there.own && (please.test(p.words[0].word) || person(x.word) === person((helper ?? there.y).word))) for (const c of changes) if (c.id === "TRESC-WARUNKU" && !redundant.has(c) && inside(side, p, c[near]) && inside(1 - side, q, c[far])) {
        const mine = new Set([x, p.words.find(z => z.at === there.for), no, there.y, there.act, there.no, helper].filter(Boolean).map(z => z.word));
        const left = [p, q].map(row => row.words.filter(z => !mine.has(z.word) && !(z.word === "się" || (kind.ends && /^(?:już|więcej|dłużej)$/u.test(z.word))) && !mark.test(z.word) && !(row === p && z.at > x.at && z.at < there.for && kind.link?.test(z.word))).map(z => key(z.word)).sort().join(" "));
        if (left[0] === left[1]) redundant.add(c);
      }
      // „Bank odmówił udzielenia kredytu” i „nie udzielił kredytu”: para słów przeciwnych, ale jedno z nich ma „nie”.
      if (there.no || there.own) for (const c of changes) if (c.id === "PRZECIWIENSTWO" && c[side ? "after" : "before"]?.frag.toLowerCase().includes(x.word) &&
        c[side ? "before" : "after"]?.frag.toLowerCase().includes(there.y.word) && inside(side, p, c[side ? "after" : "before"]) && inside(1 - side, q, c[side ? "before" : "after"])) redundant.add(c);
      continue;
    }
    // „Przestaniemy wysyłać od maja” i „wysyłamy do maja” mówią to samo, a „wysyłał” opisuje czas przed zmianą.
    if (kind.ends && off && (there.past || q.words.some(z => /^(?:do|tylko|jeszcze|dotychczas)$/u.test(z.word)))) continue;
    const both = side ? [q, p] : [p, q], id = both.map(z => z.words[0].at).join(" ");
    if (done.has(id)) continue;
    if (changes.some(c => /^(?:NEGACJA|DECYZJA|PRZECIWIENSTWO|CZAS|KOLEJNOSC|ZAMIANA)$/u.test(c.id) && !redundant.has(c) && (inside(0, both[0], c.before) || inside(1, both[1], c.after)))) continue;
    done.add(id);
    const spots = [[side, x], [1 - side, there.y]].sort((a, b) => a[0] - b[0]).map(([n, z]) => places[n]({ at: z.at, word: z.word }));
    changes.push({ id: "NEGACJA", before: spots[0], after: spots[1] });
  }
}
