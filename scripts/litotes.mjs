// Dwa przeczenia zamiast twierdzenia: „nie jest wykluczone” i „możliwe”, „nie można nie zauważyć” i „trzeba zauważyć”,
// „nie tylko zarząd, ale i rada” i „zarząd i rada”. Zaimek przeczący też tylko wzmacnia „nie”: „nikt nie zgłosił uwag”
// i „uwag nie zgłoszono”. Liczba przeczeń się zmienia, sens zostaje, więc para trafia do możliwych parafraz.
import { changed, key, locate, loose, nounDeed, roots } from "./tense.mjs";
import { close, denied, hidden, names, pair, plan, read, same } from "./hidden.mjs";

const hint = /(?<!\p{L})(?:nie|nikt|nic|nigdy|żad(?:en|na|ne)|niewykluczone)(?!\p{L})/iu;
const can = /^(?:można|może(?:sz|my|cie)?|mogą|mogę|wolno)$/u;
const must = /^(?:trzeba|należy|mus(?:i(?:sz|my|cie)?|zę|zą))$/u;
const is = /^(?:jest|są|był[aoy]?|będzie|będą|pozostaje|pozostają|pozostał[aoy]?)$/u;
const among = /^(?:z|ze|spośród)$/u;
const mark = /^[,;:]$/u;
const infinitive = /[aeiyuąóę]ć$/u;
// Rzeczowniki po „nie podlega”, których czynności nie widać w samej formie.
const deeds = [[/^zwrot/u, ["zwróci", "zwraca", "odda"]], [/^wymian/u, ["wymieni", "wymienia"]], [/^zmian/u, ["zmieni", "zmienia"]]];
const deed = (word) => deeds.find(([form]) => form.test(word))?.[1] ?? nounDeed(word);

const find = (q, form, from = 0) => q.words.findIndex((x, k) => k >= from && form.test(x.word));
// Słowo stoi w zdaniu bez przeczenia.
const plainly = (q, form) => q.words.findIndex((x, k) => form.test(x.word) && !denied(q, k));
const has = (q, word) => q.words.findIndex(x => x.word.length > 2 && key(x.word) === key(word));
const holds = (q, word) => q.words.findIndex((x, k) => x.word.length > 2 && key(x.word) === key(word) && !denied(q, k));
const content = (p, from, to = p.words.length) => p.words.slice(from, to).find(x => x.word.length > 2 && !loose.has(x.word) && !mark.test(x.word));

// Zaimek przeczący i to, co w drugim zdaniu mówi to samo: forma bezosobowa, „żadnego”, „w żadnym przypadku”, „niczego”.
function concord(p, n) {
  const { word } = p.words[n], next = p.words[among.test(p.words[n + 1]?.word ?? "") ? n + 2 : n + 1];
  if (!p.words.some(x => x.word === "nie")) return null;
  const own = [[p.words[n], "NEGACJA", true]], skip = [word];
  const any = /^żadn(?:ego|ej|ych|ym|ą|emu|ymi|i)$/u, one = /^jed(?:en|na|no|nego|nej|ną|nym)$/u;
  const done = (q, k, other = []) => k < 0 || find(q, /^nie$/u) < 0 ? null : { other, skip: [q.words[k].word], at: q.words[k] };
  if (word === "nikt") {
    // „Nikt z zarządu nie podpisał” mówi tylko o zarządzie, więc zarząd musi zostać.
    const group = among.test(p.words[n + 1]?.word ?? "") ? next?.word : null;
    return { own, skip, need: 0, test(q) {
      if (group && has(q, group) < 0) return null;
      const k = q.words.findIndex((x, i) => (roots(x.word)?.kind === "impersonal" || /^(?:można|wolno)$/u.test(x.word)) && denied(q, i));
      // „Nikt nie może wejść” i „nie można wejść”: ta sama siła zakazu.
      const may = /^(?:można|wolno)$/u.test(q.words[k]?.word ?? "") ? p.words.find((x, i) => /^(?:może|mógł|mogł[ao])$/u.test(x.word) && denied(p, i)) : null;
      if (k >= 0 && may) return { ...done(q, k), own: [[may, "MODALNOSC", false]], other: [[q.words[k], "MODALNOSC", false]] };
      if (k >= 0) return done(q, k);
      const person = q.words.findIndex((x, i) => /^żadn[ae]$/u.test(x.word) && /^os[oó]b/u.test(q.words[i + 1]?.word ?? ""));
      return done(q, person, person < 0 ? [] : [[q.words[person], "NEGACJA", false]]);
    } };
  }
  if (word === "nic") return { own, skip, need: 0, test: q => done(q, find(q, /^nicz(?:ego|ym|emu)$/u)) };
  if (word === "nigdy") return { own, skip, need: -1, test(q) {
    const k = q.words.findIndex((x, i) => (/^żadn(?:ym|ej|ych)$/u.test(x.word) && /^(?:przypadk|wypadk|raz|sytuacj|okoliczn|pozor|warunk)/u.test(q.words[i + 1]?.word ?? "")) || (x.word === "ani" && q.words[i + 1]?.word === "razu"));
    return done(q, k);
  } };
  // „Ani jedna” liczy się jako osobne przeczenie, więc drugie zdanie może mieć ich o jedno więcej.
  // „Żaden wniosek” i „żadnego wniosku”: rzecz zostaje ta sama.
  if (!next || next.word.length < 3) return null;
  return { own, skip, need: -1, test(q) {
    if (has(q, next.word) < 0) return null;
    return done(q, q.words.findIndex((x, i) => any.test(x.word) || (x.word === "ani" && one.test(q.words[i + 1]?.word ?? ""))));
  } };
}

// Konstrukcje z „nie”, które razem znaczą twierdzenie albo to samo ograniczenie.
function double(p, n) {
  const w = p.words, x = w[n], b = w[n + 1]?.word ?? "", c = w[n + 2]?.word ?? "", d = w[n + 3]?.word ?? "";
  const no = [x, "NEGACJA", true];
  // „Nie podlega zwrotowi” i „nie można zwrócić”.
  if (/^podlega(?:ją|ł[aoy]?|ły)?$/u.test(b)) {
    const m = w.slice(n + 2, n + 5).find(y => deed(y.word));
    if (!m) return null;
    const h = { list: pair(deed(m.word)), verb: true };
    return { own: [], skip: [b, m.word], need: 0, at: w[n + 1], test(q) {
      const k = q.words.findIndex((y, i) => can.test(y.word) && q.words[i - 1]?.word === "nie");
      const act = k < 0 ? null : q.words.slice(k + 1, k + 5).find(y => infinitive.test(y.word) && names(h, y.word));
      return act ? { other: [[q.words[k], "MODALNOSC", true]], skip: [q.words[k].word, act.word], at: q.words[k] } : null;
    } };
  }
  // „Nie jest wykluczone”, „nie można wykluczyć” i „nie wykluczamy”: to samo co „możliwe”.
  if (/^wyklucz(?:am|amy|a|ają|ał[aoy]?|ono)$/u.test(b) || (/^(?:jest|są|było|można|możemy|mogę|sposób)$/u.test(b) && /^wyklucz(?:on[eya]|yć)$/u.test(c))) {
    return { own: [no, [w[n + 1], "MODALNOSC", false]], skip: [b, c, "wykluczyć"], need: 1, test: q => possible(q) };
  }
  // „Nie można nie zauważyć” i „trzeba zauważyć”.
  if (/^(?:można|może(?:sz|my|cie)?|mogą|mogę|sposób)$/u.test(b) && c === "nie" && infinitive.test(d)) {
    return { own: [no, [w[n + 2], "NEGACJA", true], [w[n + 1], "MODALNOSC", false]], skip: [b], need: 2, test(q) {
      const k = plainly(q, must), act = holds(q, d);
      return k < 0 || act < 0 ? null : { other: [[q.words[k], "MODALNOSC", false]], skip: [q.words[k].word], at: q.words[k] };
    } };
  }
  // „Nie ma przeszkód, aby złożyć” i „możesz złożyć”.
  if (b === "ma" && /^(?:przeszk[oó]d|przeciwwskaza[ńn])$/u.test(c)) {
    return { own: [no], skip: [b, c, "aby", "żeby", "by"], need: 1, test(q) {
      const k = find(q, /^(?:przeszk|przeciwwsk)/u) < 0 ? plainly(q, can) : -1;
      return k < 0 ? null : { other: [[q.words[k], "MODALNOSC", false]], skip: [q.words[k].word], at: q.words[k] };
    } };
  }
  // „Nie zabrania się wnoszenia” i „wolno wnosić”.
  const ban = /^(?:zabrani|zabron|zakaz)/u;
  if (ban.test(b) || (/^(?:jest|są|było)$/u.test(b) && ban.test(c))) {
    return { own: [no, [w[n + 1], "MODALNOSC", false]], skip: ban.test(b) ? [b] : [b, c], need: 1, test(q) {
      const k = find(q, ban) < 0 ? plainly(q, /^(?:wolno|można|może(?:sz|my|cie)?|mogą|dozwolon\p{L}+|dopuszcza\p{L}*)$/u) : -1;
      return k < 0 ? null : { other: [[q.words[k], "MODALNOSC", false]], skip: [q.words[k].word], at: q.words[k] };
    } };
  }
  // „Nie brakuje chętnych” i „chętnych jest dużo”.
  if (/^(?:brak|brakuje|brakowało|zabraknie|zabrakło)$/u.test(b)) {
    return { own: [no, [w[n + 1], "NEGACJA", true]], skip: [b], need: 2, test(q) {
      const k = find(q, /brak/u) < 0 ? find(q, /^(?:dużo|wiele|wielu|sporo|mnóstwo|liczn\p{L}+|pełno)$/u) : -1;
      return k < 0 ? null : { other: [], skip: [q.words[k].word], at: q.words[k] };
    } };
  }
  // „Nie zapomnij zabrać dowodu” i „pamiętaj, aby zabrać dowód”.
  if (/^zapom(?:nij|inaj)(?:cie|my)?$/u.test(b)) {
    return { own: [no], skip: [b, "aby", "żeby", "by"], need: 1, test(q) {
      const k = plainly(q, /^pamiętaj(?:cie|my)?$/u);
      return k < 0 ? null : { other: [], skip: [q.words[k].word], at: q.words[k] };
    } };
  }
  // „Nie przerywaj leczenia” i „kontynuuj leczenie”.
  if (/^przerywa(?:j(?:cie|my)?|ć|no|[łl]\p{L}*|sz|my|ją|m)?$/u.test(b)) {
    return { own: [no], skip: [b], need: 1, test(q) {
      const k = plainly(q, /^kontynu(?:uj|owa[ćłln])/u);
      return k < 0 || find(q, /^przer(?:w|yw)/u) >= 0 ? null : { other: [], skip: [q.words[k].word], at: q.words[k] };
    } };
  }
  // „Sprawa nie została jeszcze zakończona” i „sprawa nadal trwa”.
  const last = w.slice(n + 1, n + 5).findIndex(y => /^zakończ(?:on[aeyi]|ono|y[łl]\p{L}*)$/u.test(y.word));
  if (last >= 0 && w.slice(n + 1, n + 1 + last).every(y => is.test(y.word) || /^(?:został[aoy]?|się|jeszcze|dotąd|nadal|wciąż)$/u.test(y.word))) {
    return { own: [no], skip: [...w.slice(n + 1, n + 2 + last).map(y => y.word), "nadal", "wciąż", "ciągle"], need: 1, test(q) {
      const k = plainly(q, /^trwa(?:ją|ł[aoy]?|ły)?$/u);
      return k < 0 ? null : { other: [], skip: [q.words[k].word], at: q.words[k] };
    } };
  }
  // „Nie ulega wątpliwości, że termin minął”: zdanie twierdzi to samo z pewnością albo bez dopowiedzenia.
  if (b === "ulega" && c === "wątpliwości") {
    return { own: [no], skip: [b, c, "pewno", "pewnością", "wątpienia", "niewątpliwie"], need: 1, test(q) {
      if (find(q, /^(?:wątpliw\p{L}*|chyba|może|możliwe|podobno|raczej|prawdopodobnie|pewnie|podejrzew\p{L}+)$/u) >= 0) return null;
      // „Bez wątpienia” niesie własne „bez”: liczba przeczeń się wtedy nie zmienia.
      const sure = q.words.findIndex((y, i) => y.word === "bez" && /^wątpienia$/u.test(q.words[i + 1]?.word ?? ""));
      const k = q.words.findIndex((y, i) => y.word.length > 2 && !loose.has(y.word) && i !== sure && i !== sure + 1);
      if (k < 0) return null;
      return sure < 0 ? { other: [], skip: [], at: q.words[k] } : { other: [[q.words[sure], "NEGACJA", false]], skip: ["bez"], need: 0, at: q.words[sure] };
    } };
  }
  // „Nie obyło się bez opóźnień” i „były opóźnienia”.
  if (/^ob(?:yło|eszło|ędzie|ejdzie)$/u.test(b) && c === "się" && d === "bez" && (w[n + 4]?.word.length ?? 0) > 3) {
    const thing = w[n + 4].word;
    return { own: [no, [w[n + 3], "NEGACJA", true]], skip: [b, "były", "było", "będą", "będzie"], need: 2, test(q) {
      const k = q.words.findIndex((y, i) => key(y.word) === key(thing) && q.words[i - 1]?.word !== "bez" && !denied(q, i));
      return k < 0 ? null : { other: [], skip: [], at: q.words[k] };
    } };
  }
  // „Nie tylko zarząd, ale i rada”: obie rzeczy muszą zostać, a „tylko” nie może wrócić.
  if (b === "tylko") {
    const turn = find(p, /^(?:ale|lecz)$/u, n + 2), first = turn < 0 ? null : content(p, n + 2, turn);
    const second = turn < 0 ? null : p.words.slice(turn + 1).find(y => y.word.length > 2 && !loose.has(y.word) && !mark.test(y.word) && !/^(?:także|też|również|nawet)$/u.test(y.word));
    if (!first || !second) return null;
    return { own: [no, [w[n + 1], "WARUNEK", true]], skip: ["tylko", "ale", "lecz", "także", "też", "również"], need: 1, test(q) {
      if (find(q, /^(?:tylko|wyłącznie|jedynie)$/u) >= 0) return null;
      const k = holds(q, first.word);
      return k < 0 || holds(q, second.word) < 0 ? null : { other: [], skip: [], at: q.words[k] };
    } };
  }
  // „Nie wszyscy otrzymali” i „część nie otrzymała”.
  if (/^(?:wszys|każd)/u.test(b)) {
    const thing = content(p, n + 2);
    if (!thing) return null;
    return { own: [no], skip: [b], need: 0, test(q) {
      if (find(q, /^(?:wszys|każd|żad|nikt)/u) >= 0 || has(q, thing.word) < 0) return null;
      const k = find(q, /^(?:część|niektór\p{L}+)$/u), not = find(q, /^nie$/u);
      return k < 0 || not < 0 ? null : { other: [[q.words[not], "NEGACJA", true], [q.words[k], "ZAKRES", false]], skip: [q.words[k].word], at: q.words[k] };
    } };
  }
  // „Nie jest bez znaczenia” i „ma znaczenie”.
  if (is.test(b) && c === "bez" && d.length > 3) {
    return { own: [no, [w[n + 2], "NEGACJA", true]], skip: [b, "ma", "mają"], need: 2, test(q) {
      const k = q.words.findIndex((y, i) => key(y.word) === key(d) && q.words[i - 1]?.word !== "bez" && !denied(q, i));
      return k < 0 ? null : { other: [], skip: [], at: q.words[k] };
    } };
  }
  // „Nie jest niekompletny” i „jest kompletny”.
  for (let k = n + 1; k <= n + 3 && k < w.length; k++) {
    const h = hidden(w[k].word);
    if (h) {
      return { own: [no], skip: [w[k].word, ...(h.stem ? [h.stem] : [])], need: 1, test(q) {
        if (q.words.some(y => y.word === w[k].word || (h.stem && y.word.startsWith("nie") && hidden(y.word)?.stem === h.stem))) return null;
        const m = q.words.findIndex((y, i) => same(h, q.words, i) && !denied(q, i));
        return m < 0 ? null : { other: [], skip: [q.words[m].word], at: q.words[m] };
      } };
    }
    if (!is.test(w[k].word) && w[k].word !== "się") break;
  }
  return null;
}
function possible(q) {
  if (find(q, /^(?:nie)?wyklucz/u) >= 0) return null;
  const k = plainly(q, /^(?:możliw[eya]|może|mogą|można|możemy)$/u);
  if (k < 0) return null;
  // „Być może” audyt czyta jako jedno określenie, od słowa „być”.
  const whole = q.words[k].word === "może" && q.words[k - 1]?.word === "być" ? { word: "być może", at: q.words[k - 1].at } : q.words[k];
  return { other: [[whole, "MODALNOSC", false]], skip: [q.words[k].word], at: whole };
}

// „Niewykluczone” i „może” to dwa określenia pewności: schodzą tylko razem, inaczej jedno zostałoby bez pary.
const both = there => there && { ...there, other: there.other.map(([z, id]) => [z, id, true]) };
function marks(p) {
  const out = [];
  for (const [n, x] of p.words.entries()) {
    let found = null;
    if (/^(?:nikt|nic|nigdy|żad(?:en|na|ne))$/u.test(x.word)) found = concord(p, n);
    else if (x.word === "niewykluczone") found = { own: [[x, "MODALNOSC", true]], skip: [x.word], need: 0, test: q => both(possible(q)) };
    else if (x.word === "nie") found = double(p, n);
    if (found) out.push({ at: x, ...found });
  }
  return out.length ? out : null;
}

export function settleLitotes(rows, items, hints) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => hint.test(x))) return items;
  const all = texts.map(read);
  const jobs = plan([changed(all[0], all[1]), changed(all[1], all[0])], marks);
  if (!jobs) return items;
  const places = texts.map(locate), gone = new Set();
  const spot = (side, z) => places[side]({ at: z.at, word: texts[side].slice(z.at, z.at + z.word.length) });
  const pick = (side, [z, id]) => {
    const at = places[side]({ at: z.at, word: z.word });
    return items[side].find(y => y.id === id && !gone.has(y) && y.location.line === at.line && y.location.column === at.column) ?? null;
  };
  for (const { side, p, list, data } of jobs) for (const mine of data) {
    let best = null;
    for (const q of list) {
      const there = mine.test(q);
      if (!there || p.no - q.no < (there.need ?? mine.need)) continue;
      const score = close(p, q, new Set([...mine.skip, ...there.skip].map(key)));
      if (score >= 0.5 && score > (best?.score ?? 0)) best = { score, there };
    }
    if (!best) continue;
    const pairs = [...mine.own, ...(best.there.own ?? [])].map(z => [side, z]).concat(best.there.other.map(z => [1 - side, z]));
    const found = pairs.map(([s, z]) => pick(s, z));
    if (pairs.some(([, z], n) => z[2] && !found[n]) || !found.some(Boolean)) continue;
    for (const item of found) if (item) gone.add(item);
    const ends = [spot(side, mine.at), spot(1 - side, best.there.at)];
    hints.push({ id: found.find(Boolean).id, before: ends[side ? 1 : 0], after: ends[side ? 0 : 1] });
  }
  return gone.size ? items.map(side => side.filter(x => !gone.has(x))) : items;
}

// „Nikt nie przyszedł” i „nie przyszedł nikt”: te same słowa, tylko zaimek przeczący stoi po drugiej stronie „nie”.
const pronoun = /^(?:nikt|nic|nigdy|żad(?:en|na|ne))$/u;
export function turnedDenial(rows, changes, redundant) {
  const open = changes.filter(c => c.id === "NEGACJA" && !redundant.has(c));
  if (!open.length) return;
  const texts = rows.map(lines => lines.join("\n")), places = texts.map(locate), all = texts.map(read);
  const single = p => p.words.length < 30 && !p.words.some(x => mark.test(x.word)) && ["nie", pronoun].every(w =>
    p.words.filter(x => typeof w === "string" ? x.word === w : w.test(x.word)).length === 1);
  const name = p => p.words.map(x => x.word).sort().join(" ");
  const [left, right] = [changed(all[0], all[1]), changed(all[1], all[0])].map(list => {
    const groups = new Map();
    for (const p of list.filter(single)) groups.set(name(p), [...(groups.get(name(p)) ?? []), p]);
    return groups;
  });
  for (const [text, [p, ...more]] of left) {
    const [q, ...rest] = right.get(text) ?? [];
    if (!q || more.length || rest.length) continue;
    const spots = [p, q].map((s, side) => s.words.filter(x => x.word === "nie" || pronoun.test(x.word)).map(x => places[side]({ at: x.at, word: x.word })));
    const inside = (side, loc) => !loc || spots[side].some(z => z.line === loc.line && z.column === loc.column);
    for (const c of open) if (inside(0, c.before) && inside(1, c.after)) redundant.add(c);
  }
}
