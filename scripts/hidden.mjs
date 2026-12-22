// Przeczenie ukryte w słowie: „nieopłacenie faktury”, „nieopłacona faktura” i „bezpłatny wstęp”.
// „W razie nieopłacenia” i „jeśli nie opłacisz” mówią to samo, a „jeśli opłacisz” zmienia warunek na przeciwny.
import { changed, key, kin, later, locate, loose, nounDeed, roots, sentence } from "./tense.mjs";

const hint = /(?<!\p{L})(?:nie\p{L}{3}|bezpłatn|bezzwrotn)/iu;
// „Bez wyłączenia maszyny” też przeczy czynności, choć słowo „nie” w tekście nie pada.
const bare = /(?<!\p{L})bez\p{Zs}+\p{L}{3,}(?:[ae]ni|ci)(?:a|u|em)(?!\p{L})/iu;
// Te słowa zaczynają się od „nie”, ale niczego nie przeczą.
const plain = /^nie(?:któr|dziel|pok[oó]|miec|szczęś|bezpiecz|bawem|stety|podległ|porozum|uchronn|kiedy|rzadk|mowl|przyjaci|dźwie|nawi|równ)/u;
const free = [[/^(?:bez|nieod)płatn/u, ["płaci", "zapłaci", "opłaci"], /^(?:opłat|koszt)\p{L}{0,3}$/u], [/^bezzwrotn/u, ["zwróci", "zwraca", "odda"], /^zwrot(?:u|ów|om)?$|^zwrocie$/u]];
const denial = /^(?:nie|bez|ani|brak(?:|u|iem|uje|ło|nie)|zabrak\p{L}+)$/u;
// „Zapłać, inaczej naliczymy odsetki” i „czeka na opłacenie” mówią o tym samym braku bez słowa „nie”.
const turn = /^(?:chyba|dopóki|póki|zanim|inaczej|zamiast|dopiero|poza|oprócz|prócz|wyjąt\p{L}+|uchyl\p{L}+|odm[oó]w\p{L}+|zaniech\p{L}+|zapomn\p{L}+|unik\p{L}+|zaleg\p{L}+|obowiąz\p{L}+|musi\p{L}*|muszą|trzeba|należy|powin\p{L}+)$/u;
const ahead = /^(?:do|na|przed|o|aż|bez|od)$/u;
const forms = new Map();
export const futures = (list) => {
  const id = list.join(" ");
  if (!forms.has(id)) { if (forms.size > 5000) forms.clear(); forms.set(id, new Set(list.flatMap(later))); }
  return forms.get(id);
};

// Para dokonana i niedokonana tej samej czynności: „podawanie” i „podasz”, „okazywanie” i „okażesz”,
// „wychodzenie” i „wyjdziesz”.
export const pair = (list) => [...new Set(list.flatMap(x => {
  const m = x.match(/^(\p{L}*(?:da|zna|sta))(wa)?$/u);
  if (m) return [x, m[2] ? m[1] : x + "wa"];
  if (/\p{L}{3}[yi]wa$/u.test(x)) return [x, x.slice(0, -3) + "a"];
  if (/chodz[iy]$/u.test(x)) return [x, x.replace(/chodz[iy]$/u, "szed")];
  return [x];
}))];
// Krótkie przymiotniki: „nieduży”, „niemały”, „niemiły”, „niezły” i „nietani”.
const small = /^(?:(duż|mał|mił|zł)(?:[yaeoą]|ego|ej|emu|ych|ym|ymi)|(tan)(?:i|ia|ie|io|ią|iego|iej|iemu|ich|im|imi)|duzi|mali|mili|źli)$/u;
const brief = (word) => { const m = word.match(small); return m ? m[1] ?? m[2] ?? { duzi: "duż", mali: "mał", mili: "mił", źli: "zł" }[word] : null; };
// Słowo z ukrytym przeczeniem: tematy czynności albo temat przymiotnika i rzeczownika na „-ość”.
export function hidden(word) {
  for (const [form, list, noun] of free) if (form.test(word)) return { list, noun, verb: true };
  const tiny = word.startsWith("nie") ? brief(word.slice(3)) : null;
  if (tiny) return { list: [], tiny };
  if (!/^nie\p{L}{4}/u.test(word) || plain.test(word)) return null;
  const rest = word.slice(3), own = roots(rest), list = own?.kind === "participle" ? own.list : nounDeed(rest);
  if (list) return { list: pair(list), verb: true, stem: key(rest) };
  return rest.length > 4 && /(?:n|w|ł|k|t|m|ż|sz|cz|r|l|g|d|b|p|ch)(?:[yaei]|ego|ej|emu|ych|ym|ymi|ą|ie|iej|o)$|oś(?:ć|ci|cią|ciom|ciami|ciach)$/u.test(rest) && !own ? { list: [], stem: key(rest.replace(/oś(?:ć|ci|cią|ciom|ciami|ciach)$/u, "y")) } : null;
}
const infinitive = /[aeiyuąó]ć$/u;
const will = /^będ(?:ę|zie|ą|ziesz|ziemy|ziecie)$/u;
// Czy samo słowo nazywa tę czynność. Wynik zależy tylko od słowa, więc długi tekst liczy go raz.
const tables = new Map();
export function names(h, word) {
  if (!h.known) {
    const id = h.list.join(" ");
    if (!tables.has(id)) { if (tables.size > 5000) tables.clear(); tables.set(id, new Map()); }
    h.known = tables.get(id);
  }
  let found = h.known.get(word);
  if (found === undefined) {
    const all = futures(h.list);
    if (infinitive.test(word)) found = h.list.includes(word.slice(0, -1)) || kin(word, all);
    // „Nie wychodząc z domu”: imiesłów ma temat formy „wychodzą”.
    else found = Boolean((roots(word)?.list ?? nounDeed(word))?.some(x => h.list.includes(x))) || all.has(word) || kin(word, all) || (/ąc$/u.test(word) && all.has(word.slice(0, -1)));
    if (h.known.size > 20000) h.known.clear();
    h.known.set(word, found);
  }
  return found;
}
export function same(h, words, k, frame) {
  const { word } = words[k];
  if (h.noun?.test(word)) return true;
  if (h.verb) {
    // „Nie będziesz przestrzegać” to czas przyszły, a samo „przestrzegać” może być poleceniem, więc liczy się tylko
    // z przeczeniem albo po tym samym słowie: „prosimy o niepalenie” i „prosimy palić”.
    return names(h, word) && (!infinitive.test(word) ||
      words.slice(Math.max(0, k - 3), k).some(x => will.test(x.word) || denial.test(x.word) || (frame?.has(x.word) && !loose.has(x.word))));
  }
  if (h.tiny) return brief(word) === h.tiny;
  // „Niezależnie od pogody” i „bez względu na pogodę”.
  if (h.stem === "zależ" && word === "względu") return true;
  return word.length > 4 && key(word) === h.stem;
}

// Spójniki i czasowniki skutku zmieniają się razem z konstrukcją, więc nie świadczą o treści zdania.
export const link = /^(?:jeśli|jeżeli|gdy|kiedy|jak|ile|przypadku|razie|warunkiem|s?powoduj\p{L}+|skutkuj\p{L}+|oznacza|grozi|będ\p{L}+|ją|je|go|mu|ci|cię|ciebie|obowiązków|zadań|należy|musi|muszą)$/u;
export function read(text, least = 2) {
  const out = [];
  for (const m of text.matchAll(sentence)) {
    if (m[0].length > 1500) continue;
    const words = [...m[0].toLowerCase().matchAll(/[\p{L}\p{N}]+|[,;:]/gu)].map(x => ({ word: x[0], at: m.index + x.index }));
    if (words.length < least) continue;
    const row = { words, text: words.map(x => x.word).join(" "), place: out.length };
    row.no = words.filter(x => denial.test(x.word)).length;
    row.keys = new Set(words.filter(x => /^[\p{L}\p{N}]/u.test(x.word) && !loose.has(x.word) && !link.test(x.word)).map(x => key(x.word)));
    out.push(row);
  }
  return out;
}
// Najbliższe „nie” przed słowem w tej samej części zdania albo zaraz po nim: „faktura opłacona nie jest”.
export function denied(row, n) {
  for (let k = n - 1; k >= Math.max(0, n - 4) && !/^[,;:]$/u.test(row.words[k].word); k--) if (denial.test(row.words[k].word)) return row.words[k];
  return row.words[n + 1]?.word === "nie" ? row.words[n + 1] : null;
}
export function close(p, q, skip) {
  let common = 0, left = 0, right = 0;
  for (const x of p.keys) if (!skip.has(x)) { left++; if (q.keys.has(x)) common++; }
  for (const x of q.keys) if (!skip.has(x)) right++;
  return common ? common / Math.max(1, Math.min(left, right)) + common / 100 - Math.abs(p.place - q.place) / 1e6 : 0;
}
// Zdania, które mogą odpowiadać danemu: mają z nim wspólne słowo, a z jednakowych liczy się tylko najbliższe.
// Wynik porównania jest ten sam, a regulamin z setkami powtórzonych zdań nie rośnie z kwadratem długości.
export function near(rows) {
  const groups = new Map(), index = new Map();
  for (const q of rows) {
    let group = groups.get(q.text);
    if (!group) {
      groups.set(q.text, group = []);
      for (const x of q.keys) { if (!index.has(x)) index.set(x, []); index.get(x).push(group); }
    }
    group.push(q);
  }
  return (p) => {
    const seen = new Set(), out = [];
    for (const x of p.keys) for (const group of index.get(x) ?? []) {
      if (seen.has(group)) continue;
      seen.add(group);
      let low = 0, high = group.length - 1;
      while (low < high) { const mid = (low + high) >> 1; if (group[mid].place < p.place) low = mid + 1; else high = mid; }
      out.push(group[low]);
      if (low && group[low].place !== p.place) out.push(group[low - 1]);
    }
    return out.sort((a, b) => a.place - b.place);
  };
}
// Zdania do sprawdzenia razem z możliwymi odpowiednikami albo null, gdy pracy byłoby za dużo. Liczą się tylko pary,
// które trzeba naprawdę porównać, więc sama długość dokumentu nie wyłącza porównania.
export function plan(open, pick, limit = 1000000) {
  if (!open[0].length || !open[1].length) return null;
  const others = open.map(near), jobs = [];
  let work = 0;
  for (const side of [0, 1]) for (const p of open[side]) {
    const data = pick(p);
    if (!data) continue;
    const list = others[1 - side](p);
    work += list.length;
    if (work > limit) return null;
    jobs.push({ side, p, list, data });
  }
  return jobs;
}

// „Niedostępny do środy” i „dostępny od środy”: stan zmienia się w tej samej chwili, więc oba zdania mówią to samo.
function turns(p, q) {
  const after = (row, form) => new Set(row.words.filter((x, n) => form.test(row.words[n - 1]?.word ?? "")).map(x => key(x.word)));
  return [[p, q], [q, p]].some(([a, b]) => { const end = after(a, /^do$/u), start = after(b, /^od$/u); return [...end].some(x => start.has(x)); });
}

// Dla każdego ukrytego przeczenia: zdanie z tą samą czynnością i to, czy tam też jest zaprzeczona.
// Uzgadnianie i porównanie pytają o te same teksty, więc ostatni wynik zostaje.
let last = null;
function pairs(rows) {
  const texts = rows.map(lines => lines.join("\n"));
  if (last?.texts[0] === texts[0] && last.texts[1] === texts[1]) return last.found;
  const found = match(texts);
  last = { texts, found };
  return found;
}
function match(texts) {
  if (texts[0] === texts[1] || !texts.some(x => hint.test(x) || bare.test(x))) return null;
  const all = texts.map(read), list = [];
  const jobs = plan([changed(all[0], all[1]), changed(all[1], all[0])], p => p.words.some((x, n) => p.words[n - 1]?.word === "bez" || hint.test(x.word)));
  if (!jobs) return null;
  for (const { side, p, list: others } of jobs) for (const [n, x] of p.words.entries()) {
    // „Pozostanie bez rozpoznania” i „nie rozpoznamy”: tu przeczenie stoi osobno po obu stronach.
    const deed = p.words[n - 1]?.word === "bez" ? nounDeed(x.word) : null;
    const h = deed ? { list: pair(deed), verb: true, own: p.words[n - 1] } : hidden(x.word);
    // „Opłacone i nieopłacone faktury” wymienia oba stany, a „nie jest nieobecny” przeczy dwa razy.
    if (!h || (!deed && denied(p, n)) || p.words.some((y, k) => k !== n && same(h, p.words, k))) continue;
    const frame = new Set(p.words.slice(Math.max(0, n - 3), n).map(y => y.word));
    // „Zastrzega sobie prawo do nieprzyznania nagrody” i „może przyznać nagrodę”.
    if (frame.has("prawo")) for (const y of ["może", "mogą", "możemy"]) frame.add(y);
    let best = null;
    for (const q of others) {
      if (q.words.some(y => y.word !== x.word && y.word.startsWith("nie") && y.word.length > 6 && key(y.word.slice(3)) === h.stem) || q.words.some(y => y.word === x.word)) { const score = close(p, q, new Set()); if (score > (best?.score ?? 0)) best = { score }; continue; }
      for (const [k, y] of q.words.entries()) {
        if (!same(h, q.words, k, frame)) continue;
        const score = close(p, q, new Set([key(x.word), key(y.word)]));
        if (score >= 0.5 && score > (best?.score ?? 0)) best = { score, q, y, k, no: denied(q, k) };
      }
    }
    if (best?.q) list.push({ side, p, x, h, ...best });
  }
  return { texts, list };
}

// „Nieopłacona faktura” i „faktura, której nie opłacisz”: przeczenie zostało, więc nie ma alarmu.
export function settleHidden(rows, items, hints) {
  const found = pairs(rows);
  if (!found?.list.length) return items;
  const places = found.texts.map(locate), gone = new Set();
  const pick = (side, z, id = "NEGACJA") => {
    const at = places[side]({ at: z.at, word: z.word });
    return items[side].find(y => y.id === id && !gone.has(y) && y.location.line === at.line && y.location.column === at.column) ?? null;
  };
  // Liczy się tylko przeczenie przy tej samej czynności. Inne „nie” z tego zdania ma własną parę:
  // „w razie niepodania numeru przyjmiemy zwrot” i „jeśli nie podasz numeru, nie przyjmiemy zwrotu” to zmiana sensu.
  for (const { side, p, q, x, h, no } of found.list) {
    if (!no) continue;
    const item = pick(1 - side, no), mine = h.own ? pick(side, h.own) : null;
    if (!item || (h.own && !mine)) continue;
    if (mine) gone.add(mine);
    gone.add(item);
    const here = mine ? mine.location : places[side]({ at: x.at, word: found.texts[side].slice(x.at, x.at + x.word.length) });
    hints.push({ id: "NEGACJA", before: side ? item.location : here, after: side ? here : item.location });
    // „Bez podania hasła nie zalogujesz się” i „jeśli nie podasz hasła, nie zalogujesz się”: gdy reszta zdania też
    // jest zaprzeczona, „bez” stawia ten sam warunek co „jeśli nie”.
    if (!mine || p.no < 2 || q.no < 2) continue;
    const n = q.words.indexOf(no), from = q.words.slice(0, n).findLastIndex(z => /^[,;:]$/u.test(z.word)) + 1;
    const opens = q.words.slice(from, n).find((z, k) => /^(?:jeśli|jeżeli|gdy)$/u.test(z.word) || (z.word === "ile" && q.words[from + k - 1]?.word === "o"));
    const rule = opens && (pick(1 - side, opens, "WARUNEK") ?? (opens.word === "ile" ? pick(1 - side, q.words[q.words.indexOf(opens) - 1], "WARUNEK") : null));
    if (!rule) continue;
    gone.add(rule);
    hints.push({ id: "WARUNEK", before: side ? rule.location : here, after: side ? here : rule.location });
  }
  return gone.size ? items.map(side => side.filter(x => !gone.has(x))) : items;
}

// „W przypadku nieopłacenia faktury” i „jeśli opłacisz fakturę”: przeczenie zniknęło razem ze słowem.
export function compareHidden(rows, changes, redundant) {
  const found = pairs(rows);
  if (!found?.list.length) return;
  const places = found.texts.map(locate);
  const covered = (spot, name) => changes.some(c => {
    const z = c[name];
    if (!z?.frag || redundant.has(c) || !/^(?:NEGACJA|PRZECIWIENSTWO|ZAMIANA)$/u.test(c.id)) return false;
    return z.line === spot.line && z.column < spot.column + spot.frag.length && spot.column < z.column + z.frag.length;
  });
  for (const { side, p, q, x, y, k, h, no } of found.list) {
    if (h.own) continue;
    if (no) {
      // „Wpisowe jest bezzwrotne” i „nie zwracamy wpisowego”: dwa przeczenia tej samej czynności.
      const spot = places[side]({ at: x.at, word: x.word }), name = side ? "after" : "before", frag = x.word.toLowerCase();
      for (const c of changes) if (c.id === "PRZECIWIENSTWO" && c[name]?.line === spot.line && c[name].column <= spot.column && c[name].frag.toLowerCase().includes(frag) && c[side ? "before" : "after"]?.frag.toLowerCase().includes(y.word)) redundant.add(c);
    }
    if (no || q.no > p.no || turns(p, q) || ahead.test(q.words[k - 1]?.word ?? "") || [...p.words, ...q.words].some(z => turn.test(z.word) && !(p.text.includes(z.word) && q.text.includes(z.word)))) continue;
    const spots = [[side, x], [1 - side, y]].sort((a, b) => a[0] - b[0]).map(([n, z]) => places[n]({ at: z.at, word: z.word }));
    if (covered(spots[0], "before") || covered(spots[1], "after")) continue;
    changes.push({ id: "NEGACJA", before: spots[0], after: spots[1] });
  }
}
