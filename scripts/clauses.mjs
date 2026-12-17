// Zdanie podrzędne i jego skrót: „po otrzymaniu wpłaty” i „gdy otrzymamy wpłatę”, „warunkiem zwrotu jest
// zachowanie paragonu” i „jeśli zachowasz paragon”, „do zadań komisji należy ocena” i „komisja ocenia”.
// Prosty język zamienia takie rzeczowniki na czasowniki. Para trafia do możliwych parafraz, jeśli czynność jest ta sama.
import { changed, key, kin, later, locate, loose, nounDeed, roots, sentence } from "./tense.mjs";
import { close, link, plan } from "./hidden.mjs";

const hint = /(?<!\p{L})(?:gdy|kiedy|jeśli|jeżeli|ile|warunkiem|przypadku|razie|należy|umożliwia|pozwala)/iu;
// Rzeczowniki bez „-anie” i „-enie”, które też nazywają czynność.
const deeds = [[/^wpła(?:t\p{L}{0,3}|cie)$/u, "wpłaci"], [/^zapła(?:t\p{L}{0,3}|cie)$/u, "zapłaci"], [/^wypła(?:t\p{L}{0,3}|cie)$/u, "wypłaci"], [/^ocen(?:a|y|ie|ę|ą)$/u, "oceni"], [/^kontrol(?:a|i|ę|ą)$/u, "kontrolowa", "skontrolowa"],
  [/^odbi(?:ór|oru|orze|orem)$/u, "odebra"], [/^wyb(?:ór|oru|orze|orem)$/u, "wybra"], [/^zwro(?:t|tu|cie|tem)$/u, "zwróci"], [/^obsłu(?:ga|gi|dze|gę|gą)$/u, "obsługiwa"], [/^przegląd(?:|u|zie|em)$/u, "przejrze"], [/^powro(?:cie|tu|t)$/u, "wróci"], [/^rejestracj(?:a|i|ę|ą)$/u, "zarejestrowa"]];
const carry = /^(?:dokonani|przeprowadzeni|wykonani|zrealizowani)(?:e|u|a|em)$/u;
const act = (word) => deeds.find(([form]) => form.test(word))?.slice(1) ?? null;
const memo = new Map();
function action(word) {
  const own = act(word), list = own ?? nounDeed(word);
  if (!list) return null;
  if (!memo.has(word)) { if (memo.size > 5000) memo.clear(); memo.set(word, { list, forms: new Set(list.flatMap(later)) }); }
  return memo.get(word);
}
// „Za nieopłacone faktury naliczamy odsetki”.
const state = (word) => { const own = roots(word); return own?.kind === "participle" ? { list: own.list, forms: new Set(own.list.flatMap(later)) } : null; };
const stop = /^[,;:]$/u, infinitive = /[aeiyuąó]ć$/u;
const no = /^(?:nie|bez|ani|brak\p{L}*)$/u;

function read(text) {
  const out = [];
  for (const m of text.matchAll(sentence)) {
    if (m[0].length > 1500) continue;
    const words = [...m[0].toLowerCase().matchAll(/[\p{L}\p{N}]+|[,;:]/gu)].map(x => ({ word: x[0], at: m.index + x.index }));
    if (words.length < 3) continue;
    out.push({ words, text: words.map(x => x.word).join(" "), place: out.length, keys: new Set(words.filter(x => !stop.test(x.word) && !loose.has(x.word) && !link.test(x.word)).map(x => key(x.word))) });
  }
  return out;
}
// Pierwsza nazwa czynności po danym miejscu; „po dokonaniu wpłaty” mówi o wpłacie.
function deedAfter(words, n, size) {
  for (let k = n; k < Math.min(words.length, n + size) && !stop.test(words[k].word); k++) {
    const own = action(words[k].word);
    if (!own) continue;
    const next = carry.test(words[k].word) ? words.slice(k + 1, k + 3).find(x => action(x.word)) : null;
    if (!next) return { ...own, word: words[k].word };
    const more = action(next.word);
    return { list: [...more.list, ...own.list], forms: new Set([...more.forms, ...own.forms]), word: next.word, light: words[k].word };
  }
  return null;
}
const happens = /^(?:ulegnie|ulega|wystąpi|występuje|zdarzy|zdarza|nastąpi|następuje|dojdzie|dochodzi|trwa|będzie|jest)$/u;
const penalty = /^(?:gro(?:zi|żą)|kara|kary|karę|grzywn\p{L}+|opłat\p{L}+|odsetk\p{L}+|odpowiada\p{L}*|nalicz\p{L}+)$/u;
const result = /^(?:s?powoduj\p{L}+|skutkuj\p{L}+|oznacza\p{L}*|prowadz[ią]|grozi)$/u;

// Skróty w jednym zdaniu. „Marks” to słowa, które niosą warunek albo obowiązek.
function nominal({ words }) {
  const out = [];
  for (let n = 0; n < words.length; n++) {
    const { word } = words[n], next = words[n + 1]?.word, first = n === 0 || stop.test(words[n - 1].word);
    if (word === "po") { const own = deedAfter(words, n + 1, 3); if (own) out.push({ kind: "after", own, n, marks: [] }); }
    if (/^(?:podczas)$/u.test(word) || (word === "w" && /^(?:czasie|trakcie)$/u.test(next ?? ""))) {
      const head = words[n + (word === "w" ? 2 : 1)];
      if (head) out.push({ kind: "during", head: key(head.word), word: head.word, marks: [] });
    }
    if (word === "w" && /^(?:przypadku|razie)$/u.test(next ?? "") && words[n + 2]) out.push({ kind: "case", head: key(words[n + 2].word), word: words[n + 2].word, marks: [words[n], words[n + 1]] });
    if (word === "warunkiem" && words[n - 1]?.word !== "pod") {
      const is = words.findIndex((x, k) => k > n && /^(?:jest|będzie)$/u.test(x.word)), own = is > 0 ? deedAfter(words, is + 1, 3) : null;
      if (own && words[is + 1]?.word !== "nie" && words[is - 1].word !== "nie") out.push({ kind: "needs", own, marks: [words[n]] });
    }
    const bare = /^nie\p{L}{4}/u.test(word) ? action(word.slice(3)) ?? (words[n - 1]?.word === "za" ? state(word.slice(3)) : null) : null;
    if (bare && ((words[n - 1]?.word === "za" && words.some(x => penalty.test(x.word))) || (first && words.slice(n + 1).some(x => result.test(x.word))))) out.push({ kind: "fail", own: { ...bare, word }, denied: true, marks: [] });
    if (word === "należy") {
      const from = words.slice(Math.max(0, n - 6), n).findLastIndex(x => /^(?:obowiązków|zadań|obowiązku|zadania)$/u.test(x.word)), own = from >= 0 ? deedAfter(words, n + 1, 3) : null;
      if (own) out.push({ kind: "duty", own, marks: [words[n]] });
    }
    if (/^(?:umożliwia(?:ją)?|pozwala(?:ją)?)$/u.test(word) && words[n - 1]?.word !== "nie") {
      const own = deedAfter(words, n + 1, 4);
      if (own) out.push({ kind: "enable", own, marks: [words[n]] });
    }
  }
  return out;
}
// „Jeśli nie będziesz przestrzegać” ma ten sam sens co „jeśli nie przestrzegasz”.
const will = /^będ(?:ę|zie|ą|ziesz|ziemy|ziecie)$/u;
const does = (own, word, ahead) => infinitive.test(word) ? ahead && (own.list.includes(word.slice(0, -1)) || kin(word, own.forms)) : (own.forms.has(word) || kin(word, own.forms) || Boolean(roots(word)?.list.some(x => own.list.includes(x))));
const denied = (words, k) => words.slice(Math.max(0, k - 3), k).some(x => no.test(x.word));

// „Gdy otrzymamy wpłatę”: spójnik, a po nim ta sama czynność w formie osobowej.
function clause(words, n, own, opens, refused) {
  const { word } = words[n];
  if (!opens.test(word) || (word === "ile" && words[n - 1]?.word !== "o") || (word === "warunkiem" && words[n - 1]?.word !== "pod")) return null;
  let k = n + 1;
  if (stop.test(words[k]?.word ?? "")) k++;
  for (; k < words.length && !stop.test(words[k].word); k++) if (does(own, words[k].word, words.slice(n, k).some(x => will.test(x.word)))) {
    if (words.slice(n + 1, k).some(x => no.test(x.word)) !== Boolean(refused)) break;
    return { marks: word === "ile" || word === "warunkiem" ? [words[n - 1], words[n]] : [words[n]], verb: words[k].word };
  }
  return null;
}

// Miejsce w drugiej wersji, które mówi to samo czasownikiem: słowa do pominięcia i sam czasownik.
function verbal(item, { words }) {
  const { kind, own } = item;
  if (kind === "case") return null;
  if (kind === "during") {
    for (const x of nominal({ words })) if (x.kind === "case" && x.head === item.head) return { marks: x.marks, verb: x.word };
    // „Podczas awarii” i „gdy system ulegnie awarii”.
    const n = words.findIndex(x => /^(?:gdy|jeśli|jeżeli|kiedy)$/u.test(x.word));
    if (n < 0) return null;
    const end = words.findIndex((x, k) => k > n && stop.test(x.word)), part = words.slice(n + 1, end < 0 ? words.length : end);
    const verb = part.find(x => happens.test(x.word));
    return verb && part.some(x => key(x.word) === item.head) && !part.some(x => no.test(x.word)) ? { marks: [words[n]], verb: verb.word } : null;
  }
  const opens = kind === "after" ? /^(?:gdy|kiedy|jak)$/u : /^(?:jeśli|jeżeli|gdy|ile|warunkiem)$/u;
  for (let n = 0; n < words.length; n++) {
    const { word } = words[n];
    if (kind === "duty" || kind === "enable") {
      if (kind === "enable" ? /(?:sz|cie)$/u.test(word) && (own.forms.has(word) || kin(word, own.forms)) && !denied(words, n) : own.forms.has(word) && !denied(words, n)) return { marks: [], verb: word };
      if (kind === "duty" && infinitive.test(word) && (own.list.includes(word.slice(0, -1)) || kin(word, own.forms))) {
        for (let k = n - 1; k >= Math.max(0, n - 5) && !stop.test(words[k].word); k--) if (/^(?:musi|muszą)$/u.test(words[k].word) && words[k - 1]?.word !== "nie") return { marks: [words[k]], verb: word };
      }
      continue;
    }
    const found = clause(words, n, own, opens, item.denied);
    if (found) return found;
  }
  return null;
}

export function settleClauses(rows, items, hints) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => hint.test(x))) return items;
  const all = texts.map(read), some = (list) => list.length ? list : null;
  const jobs = plan([changed(all[0], all[1]), changed(all[1], all[0])], p => some(nominal(p)));
  if (!jobs) return items;
  const places = texts.map(locate), gone = new Set(), ids = new Set(["WARUNEK", "MODALNOSC", "NEGACJA"]);
  const at = (side, marks) => marks.flatMap(x => {
    const spot = places[side]({ at: x.at, word: x.word });
    return items[side].filter(z => ids.has(z.id) && !gone.has(z) && z.location.line === spot.line && z.location.column === spot.column);
  });
  for (const { side, p, list, data } of jobs) for (const item of data) {
    let best = null;
    for (const q of list) {
      const there = verbal(item, q);
      if (!there) continue;
      const score = close(p, q, new Set([item.own?.word, item.own?.light, item.word, there.verb, "warunkiem", ...item.marks.concat(there.marks).map(x => x.word)].filter(Boolean).map(key)));
      if (score >= 0.5 && score > (best?.score ?? 0)) best = { there, score };
    }
    if (!best) continue;
    const drop = [at(side, item.marks), at(1 - side, best.there.marks)];
    if (!drop[0].length && !drop[1].length) continue;
    for (const x of drop.flat()) gone.add(x);
    const pair = drop.map(list => list[0]?.location ?? null);
    const [before, after] = side ? [pair[1], pair[0]] : pair;
    hints.push({ id: drop.flat()[0].id, before, after });
  }
  return gone.size ? items.map(side => side.filter(x => !gone.has(x))) : items;
}

// „Warunkiem otrzymania zwrotu jest zachowanie paragonu” i „otrzymasz zwrot i zachowasz paragon”: warunek zniknął.
const bound = /^(?:jeśli|jeżeli|gdy|kiedy|jak|ile|warun\p{L}+|aby\p{L}*|żeby\p{L}*|by|celu|wymag\p{L}+|mus[iz]\p{L}*|muszą|trzeba|należy|powin\p{L}+|obowiąz\p{L}+|koniecz\p{L}+|niezbędn\p{L}+|potrzeb\p{L}*|tylko|wyłącznie|jedynie|bez|brak\p{L}*|nie|dopiero|chyba|dopóki|po|przypadku|razie|zależy|zależ\p{L}+|uzależni\p{L}+|każd\p{L}+|który|która|które|którzy|kto|ten|osob\p{L}+|dzięki|tym)$/u;
export function compareClauses(rows, changes) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => /(?<!\p{L})warunkiem(?!\p{L})/iu.test(x))) return;
  const all = texts.map(read), places = texts.map(locate);
  const jobs = plan([changed(all[0], all[1]), changed(all[1], all[0])], p => {
    const n = p.words.findIndex((x, k) => x.word === "warunkiem" && p.words[k - 1]?.word !== "pod");
    return n >= 0 && p.words.slice(n).some(x => /^(?:jest|będzie|było|był|była|są)$/u.test(x.word)) ? { n } : null;
  });
  for (const { side, p, list, data: { n } } of jobs ?? []) {
    let best = null;
    for (const q of list) { const score = close(p, q, new Set()); if (score >= 0.5 && score > (best?.score ?? 0)) best = { q, score }; }
    // „Zachowaj paragon, a otrzymasz zwrot” nadal stawia warunek.
    if (!best || best.q.words.some((x, k) => bound.test(x.word) || (x.word === "a" && best.q.words[k - 1]?.word === ","))) continue;
    // Warunek mógł przejść do zdania obok: „Zachowaj paragon. Tylko wtedy otrzymasz zwrot”.
    if ([-1, 1].some(k => all[1 - side][best.q.place + k]?.words.some(x => /^(?:wtedy|wówczas|inaczej|warun\p{L}+|przeciwnym|jeśli|jeżeli|musi\p{L}*|trzeba|należy|wymag\p{L}+)$/u.test(x.word)))) continue;
    const spot = places[side]({ at: p.words[n].at, word: texts[side].slice(p.words[n].at, p.words[n].at + 9) });
    changes.push({ id: "WARUNEK", before: side ? null : spot, after: side ? spot : null });
  }
}

// „Po opłaceniu faktury wyślemy towar” i „wyślemy towar, zanim opłacisz fakturę”: kolejność zmieniła się na odwrotną.
export function compareOrder(rows, changes) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => /(?<!\p{L})zanim(?!\p{L})/iu.test(x))) return;
  const all = texts.map(read), places = texts.map(locate), some = (list) => list.length ? list : null;
  const jobs = plan([changed(all[0], all[1]), changed(all[1], all[0])], p => some(nominal(p).filter(x => x.kind === "after")));
  for (const { side, p, list, data } of jobs ?? []) for (const item of data) {
    let best = null;
    for (const q of list) for (let n = 0; n < q.words.length; n++) {
      const there = clause(q.words, n, item.own, /^zanim$/u, false);
      if (!there) continue;
      const score = close(p, q, new Set([item.own.word, item.own.light, there.verb, "zanim"].filter(Boolean).map(key)));
      if (score >= 0.5 && score > (best?.score ?? 0)) best = { q, score, mark: q.words[n] };
    }
    if (!best) continue;
    const spots = [p.words[item.n], best.mark].map((x, k) => places[k ? 1 - side : side]({ at: x.at, word: x.word }));
    changes.push({ id: "RELACJA-CZASU", before: spots[side], after: spots[1 - side] });
  }
}
