// Zamiana ról bez zmiany słów: „pies goni kota” i „kot goni psa” mają te same wyrazy, ale kto inny wykonuje czynność.
// Moduł porównuje formy tego samego rzeczownika w zdaniach złożonych z tych samych słów. Rola wynika z pary końcówek
// („kot” i „kota”), więc sam szyk („kota goni pies”) ani strona bierna („kot jest goniony przez psa”) nie dają zgłoszenia.
import { changed, locate, sentence } from "./tense.mjs";

const vowels = "aeiouyąęó";
const same = new Map([["we", "w"], ["ze", "z"], ["ode", "od"], ["nade", "nad"], ["pode", "pod"], ["przede", "przed"], ["ku", "ku"]]);
// Miękczenie przed „-ie” i „-e”: „szkoła” i „szkole”, „matka” i „matce”, „Marta” i „Marcie”.
const softer = [["st", "ści"], ["ch", "sz"], ["sł", "śl"], ["k", "c"], ["g", "dz"], ["t", "ci"], ["d", "dzi"], ["r", "rz"], ["ł", "l"], ["s", "si"], ["z", "zi"], ["n", "ni"], ["b", "bi"], ["p", "pi"], ["w", "wi"], ["m", "mi"], ["f", "fi"]];
const soften = (x) => {
  for (const [from, to] of softer) if (x.endsWith(from)) return x.slice(0, -from.length) + to + "e";
  return x + "e";
};
// Twardy temat form na „-ów” i „-om”: „pracownicy” i „pracowników”, „studenci” i „studentów”.
const harder = [["rz", "r"], ["dz", "g"], ["c", "k"], ["ci", "t"], ["dzi", "d"], ["ści", "st"], ["śl", "sł"], ["l", "ł"], ["si", "s"], ["si", "sz"], ["zi", "z"], ["ni", "n"]];
const harden = (x) => [x, ...harder.filter(([from]) => x.endsWith(from)).map(([from, to]) => x.slice(0, -from.length) + to)];

// „Marek” i „Marka”, „pies” i „psa”, „Kraków” i „Krakowa”, „mąż” i „męża”, „uczeń” i „ucznia”.
function stems(n) {
  const list = new Set([n]);
  const m = n.match(/^(.*[^aeiouyąęó])i?e([^aeiouyąęó]{1,2})$/u);
  if (m) {
    list.add(m[1] + m[2]);
    if (m[1].endsWith(m[2])) list.add(m[1]);
    if (m[1].endsWith("rz")) list.add(m[1].slice(0, -1) + m[2]);
    if (m[1].endsWith("i")) list.add(m[1].slice(0, -1) + m[2]);
  }
  const back = n.match(/^(.*)i?e([^aeiouyąęó])$/u);
  if (back?.[2] === "ć") list.add(back[1] + "ci");
  for (const x of [...list]) {
    list.add(x.replace(/ó(?=[^aeiouyąęó]+$)/u, "o"));
    list.add(x.replace(/ą(?=[^aeiouyąęó]+$)/u, "ę"));
  }
  return [...list].map(x => x.replace(/ń$/u, "ni").replace(/ść$/u, "ści").replace(/ć$/u, "ci").replace(/ś$/u, "si").replace(/ź$/u, "zi"));
}

const people = [
  ["on", "jego go niego jemu mu niemu nim"], ["ona", "jej niej ją nią"], ["ono", "jego go niego jemu mu niemu nim"], ["oni", "ich nich im nim nimi"], ["one", "ich nich im nim nimi je nie"],
  ["ja", "mnie mi mną"], ["ty", "ciebie cię ci tobie tobą"], ["my", "nas nam nami"], ["wy", "was wam wami"], ["kto", "kogo komu kim"],
];
// Liczba mnoga z wymianą w temacie: „sąsiedzi” i „sąsiadów”, „bracia” i „braciom”.
const plural = [
  ["sąsiedzi", "sąsiadów sąsiadom sąsiadami"], ["bracia", "braci braciom braćmi"], ["przyjaciele", "przyjaciół przyjaciołom przyjaciółmi"], ["nieprzyjaciele", "nieprzyjaciół nieprzyjaciołom nieprzyjaciółmi"],
  ["księża", "księży księżom księżmi"], ["ludzie", "ludzi ludziom ludźmi"], ["goście", "gości gościom gośćmi"], ["dzieci", "dzieciom dziećmi"],
];
const pronouns = new Map([...people, ...plural].map(([n, list]) => [n, new Set(list.split(" "))]));
const stand = new Set(people.flatMap(([n, list]) => [n, ...list.split(" ")]).filter(x => x !== "nie"));
// „Zapłacisz mi” i „zapłacę ci”: strony zmieniają się razem z osobą czasownika.
const me = new Set("ja mnie mi mną my nas nam nami".split(" ")), you = new Set("ty ciebie cię ci tobie tobą wy was wam wami".split(" "));
const first = /(?:ę|[aeę]m|[aei]my|ymy|śmy)$/u, second = /(?:[aeiy]sz|[aei]cie|ycie|[aeę]ś|ście)$/u;
function person(a, b) {
  if (me.has(a) && you.has(b)) return 1;
  if (you.has(a) && me.has(b)) return -1;
  if (stand.has(a) || stand.has(b) || a.length < 3 || a.slice(0, 2) !== b.slice(0, 2) || Math.abs(a.length - b.length) > 3) return 0;
  const bare = (x) => level(x).replace(/(?:ł[aey]?[mś]|ł[ay]|l[iy])?(?:śmy|ście)?$/u, "").replace(/(?:[aeiy]sz|[aeiy]my|[aeiy]cie|[aeę]m|ę|[aeę]ś)$/u, "").slice(0, 4);
  if (bare(a).slice(0, 3) !== bare(b).slice(0, 3)) return 0;
  return first.test(a) && second.test(b) ? 1 : second.test(a) && first.test(b) ? -1 : 0;
}

// Rzeczownik na „-ni”, ale nie czasownik: „sprzedawczyni” i „uczyni”.
const woman = /^(?:pani|(?!(?:\p{L}{1,3})?czyni$)\p{L}{3,}[yi]ni)$/u;

// 2: forma „x” na pewno jest przypadkiem zależnym mianownika „n”; 1: może być też liczbą mnogą; 0: to nie ta para.
function oblique(n, x) {
  if (n === x) return 0;
  const own = pronouns.get(n);
  if (own) return own.has(x) ? 2 : 0;
  if (n.length < 3 || x.length < 3 || n.length + 5 < x.length || x.length + 3 < n.length) return 0;
  const last = n.at(-1);
  if (!vowels.includes(last)) {
    for (const s of stems(n)) {
      if (!x.startsWith(s.slice(0, Math.max(1, s.length - 2)))) continue;
      const tail = x.startsWith(s) ? x.slice(s.length) : null;
      if (tail !== null && /^(?:a|u|owi|em|iem|ą)$/u.test(tail)) return 2;
      if (tail === "ie" || tail === "e" && /(?:i|sz|cz|rz|ż|c|l|j)$/u.test(s)) return 1;
      if (x === soften(s)) return 2;
      if ((tail === "i" || tail === "y" || (tail === "" && s.endsWith("i"))) && /(?:i|sz|cz|rz|ż|c|l|j|w|b|p)$/u.test(s)) return 1;
    }
    return 0;
  }
  const s = n.slice(0, -1), tail = x.startsWith(s) ? x.slice(s.length) : null;
  if (last === "a") {
    if (tail !== null && /^(?:ę|ą|ej)$/u.test(tail)) return 2;
    // „Kowalska” i „Kowalskiej”, „droga” i „drogiej”.
    if (tail === "iej" && /[kg]$/u.test(s)) return 2;
    if (x === soften(s)) return 2;
    if (/^sędzi$/u.test(s) && /^(?:ego|emu)$/u.test(tail ?? "")) return 2;
    return tail === "y" || tail === "i" || (tail === "" && s.endsWith("i")) ? 1 : 0;
  }
  // „Szewczenko” i „Szewczenkę”, „Matejko” i „Matejki”.
  if (last === "o" && tail !== null && /^(?:ę|ą|i)$/u.test(tail) && s.length > 4 && /(?:[^i]enk|[uy]szk|jk)$/u.test(s)) return 2;
  if (last === "o") return tail !== null && /^(?:u|em|iem)$/u.test(tail) || x === soften(s) ? 2 : tail === "a" ? 1 : 0;
  if (last === "e") {
    if (tail !== null && /^(?:u|m|em|go|mu|ego|emu|ym|im|ów|om|ami|ach)$/u.test(tail)) return 2;
    if (tail !== null && /^(?:a|y|i)$/u.test(tail)) return /(?:[cijl]|rz|sz|ż)$/u.test(s) ? 1 : 0;
    if (s.endsWith("owi") && x.startsWith(s.slice(0, -3)) && /^(?:ów|om|ami|ach)$/u.test(x.slice(s.length - 3))) return 2;
    return 0;
  }
  if (last === "y" || last === "i") {
    if (tail !== null && /^(?:ego|emu|ym|im|m|ch|mi|ych|ich)$/u.test(tail)) return 2;
    if (x.startsWith(n) && /^(?:ego|emu|m|ch|mi|om|ów|ami|ach)$/u.test(x.slice(n.length))) return 2;
    // „Kowalscy” i „Kowalskich”, „młodzi” i „młodym”, „uprawnieni” i „uprawnionych”.
    for (const h of [...harden(s), ...(last === "i" ? harden(n) : [])]) if (x.startsWith(h) && /^(?:ów|om|ami|ach|[iy](?:ch|m|mi))$/u.test(x.slice(h.length))) return 2;
    if (last === "i" && s.endsWith("ien") && x.startsWith(s.slice(0, -2) + "on") && /^y(?:ch|m|mi)$/u.test(x.slice(s.length))) return 2;
    // „Pani” i „panią”, „sprzedawczyni” i „sprzedawczynię”.
    if (woman.test(n) && x.startsWith(n) && /^[ęą]$/u.test(x.slice(n.length))) return 2;
    if (last === "i" && x === s.replace(/c$/u, "ć") + "mi") return 2;
    return tail === "" ? 1 : 0;
  }
  return 0;
}

// Zgoda z podmiotem: „pozwał” i „pozwała”, „niszczy” i „niszczą”, „potrącony” i „potrącona”.
const voice = [["uje", "ują"], ["eje", "eją"], ["a", "ają"], ["e", "eją"], ["e", "ą"], ["ie", "ą"], ["i", "ą"], ["i", "ią"], ["y", "ą"], ["nie", "ną"], ["ci", "cą"], ["oże", "ogą"], ["cze", "ką"], ["sze", "są"], ["rze", "rą"], ["dzie", "dą"], ["cie", "tą"], ["iesie", "iosą"], ["iezie", "iozą"], ["ierze", "iorą"]];
const gender = /^(?:ł|ła|ło|ły|li)$/u;
const ending = /^(?:y|i|a|e|ą|ę|ego|emu|ej|ym|im|ych|ich|ymi|imi)$/u;
const odd = new Map([["jest", "są"], ["ma", "mają"], ["je", "jedzą"], ["wie", "wiedzą"]]);
const level = (x) => x.replace(/szedł/u, "szł").replace(/ó/gu, "o").replace(/ą(?=ł$)/u, "ę").replace(/e(?=li$)/u, "a");
function agrees(a, b) {
  if (odd.get(a) === b || odd.get(b) === a) return true;
  const p = level(a), q = level(b);
  for (const [x, y] of [[p, q], [q, p]]) {
    for (const [one, many] of voice) if (x.endsWith(one) && y.endsWith(many) && x.length > one.length && x.slice(0, -one.length) === y.slice(0, -many.length)) return true;
  }
  const split = (x) => x.match(/^(.*?)(ł|ła|ło|ły|li)$/u);
  const l = split(p), r = split(q);
  return !!l && !!r && l[1] === r[1] && gender.test(l[2]);
}
// Dwa przypadki zależne tego samego rzeczownika: „Annę” i „Annie”, „klientem” i „klientowi”.
function cases(a, b) {
  for (const x of [a, b]) {
    const s = x.replace(/(?:owi|iem|em|[aeiouyąę])$/u, "");
    if (s.length > 1) for (const n of [s, s + "a", s + "o"]) if (oblique(n, a) && oblique(n, b)) return true;
  }
  return false;
}
// Przymiotnik i imiesłów: „nowy” i „nowego”, „oceniany” i „oceniana”.
function adjective(a, b) {
  for (let cut = Math.min(a.length, b.length); cut >= 3; cut--) {
    if (a.slice(0, cut) !== b.slice(0, cut)) continue;
    const x = a.slice(cut), y = b.slice(cut);
    return cut >= 4 && (ending.test(x) || x === "") && (ending.test(y) || y === "") && x !== y && !(x === "" && y === "");
  }
  return false;
}

// Relacje, w których zamiana stron niczego nie zmienia: „Anna spotkała Jana”, „działka graniczy z drogą”.
const mutual = /^(?:nie)?(?:spot(?:ka|yka)|poślub|ożen|granicz|sąsiaduj|sąsiadowa[ćł]|sąsiadowal|sąsiedn|równ[aoy]|równoległ|równoważn|równoznaczn|prostopadł|podobn|różni|różn[aeyi]|przypomina|identyczn|tożsam|zbliżon|przecin|krzyżuj|styka|przyleg|kolid|konkur(?!en[tc])|koresponduj|wspóln(?!i[kc])|współ(?!\p{L}*(?:ni[kc]|tor|ciel|małżon))|jednocze|synonim|odpowiednik|przeciwie|odwrotn|rywaliz|przeciwni(?![kc])|mija|minął|minęł|zamieni|wymieni|odpowiada)/u;
// „Jan jest bratem Piotra” znaczy to samo po zamianie imion, ale „brat oszukał Annę” już nie.
const near = /^(?:sąsiad(?!uj|owa[ćł]|owal)|sąsied(?!n)|siostr|sióstr|brat|brac|kuzyn|koleg|koleż|kolez|przyjaci|znajom|krewn|małżon[ke]|rywal(?!iz)|przeciwni[kc]|partner|rówieśni|bliźnia|konkuren[tc]|wspólni[kc]|współ\p{L}*(?:ni[kc]|tor|ciel|małżon))/u;
const tie = /^(?:to|ma|mają|miał[aoy]?|mieli|jako|za)$/u;
const apart = /^(?:wygra|przegra|zerwa|zryw|wypowi|rozwiąz|odstąp|odstęp|zrezygn|rezygn|skorzysta|korzysta|zwolni)/u;
const being = /^(?:jest|są|był[aoy]?|byli|będzie|będą|został[aoy]?|zostali|zostanie|zostaną|sta(?:ł|ła|ło|ły|li|je|nie|ną|ją)|pozosta(?:ł|ła|ło|ły|li|je|nie|ną|ją)|okaza(?:ł|ła|ło|ły|li))$/u;
const instrumental = /(?:em|ą|ami|ym|im|mi)$/u;
const small = new Set("w z na do od o u po pod nad przed przy dla za przez bez między ku wobec wśród i a oraz lub albo ale nie że to się jak niż tylko także też już jeszcze bardzo więc czy by aby żeby dziś dzisiaj wczoraj jutro tu tam tak".split(" "));
const counts = /^(?:\d+|dwa|dwie|trzy|cztery|pięć|sześć|siedem|osiem|dziewięć|dziesięć|kilka|kilkanaście|wiele|wielu|parę|dużo|mało|więcej|mniej|większość|część|połowa|szereg|para|grupa|reszta|mnóstwo|ile|tyle)$/u;
const active = /(?:uj[eą]|ają|[yi]wa|iera|ł[aoy]?|li)$/u;

function words(text, at, place) {
  let list = [...text.matchAll(/[\p{L}\p{N}]+/gu)].map(m => {
    const low = m[0].toLowerCase();
    return { word: same.get(low) ?? low, raw: m[0], at: at + m.index, comma: /[,;/]\s*$/u.test(text.slice(0, m.index)) };
  });
  if (/^(?:a|i|oraz|ale|lub|albo|że|bo)$/u.test(list[0]?.word) && list[0].raw !== "A") list = list.slice(1);
  // „Zapłacisz mi” ma dwa słowa, ale zaimek wskazuje drugą stronę.
  if (list.length < (list.some(x => stand.has(x.word)) ? 2 : 3) || list.length > 60) return null;
  // Pierwsza spółgłoska nie zależy od końcówki ani od ruchomego „e”: „pies” i „psa”, „ojciec” i „ojca”.
  const sign = list.map(x => odd.has(x.word) || x.word === "są" ? (x.word === "jest" || x.word === "są" ? "być" : x.word[0]) : stand.has(x.word) ? "@" : x.word.match(/[^aeiouyąęó]/u)?.[0] ?? "").sort().join("");
  return { list, place, key: list.length + sign };
}
function units(text) {
  const out = [];
  let place = 0;
  for (const m of text.matchAll(sentence)) {
    const raw = m[0], whole = words(raw, m.index, place);
    if (raw.length > 4000) continue;
    const parts = raw.split(/([,;:()–—])/u), list = [];
    if (parts.length > 1) {
      let at = m.index;
      for (const part of parts) {
        const row = words(part, at, place);
        if (row) list.push(row);
        at += part.length;
      }
    }
    // Zdanie o tych samych częściach w innej kolejności nie wymaga porównania części.
    if (whole) Object.assign(whole, { whole: true, parts: list.map(x => x.list.map(y => y.word).sort().join(" ")).sort().join("|") });
    out.push({ text: raw.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.join(" ") ?? "", whole, parts: list });
    place++;
  }
  return out;
}

// Odrzuca słowa bez zmian i zwraca te, które zmieniły formę.
function rest(p, q) {
  const pool = new Map();
  q.list.forEach((x, n) => { if (!pool.has(x.word)) pool.set(x.word, []); pool.get(x.word).push(n); });
  const left = [], taken = new Set();
  p.list.forEach((x, n) => {
    const k = pool.get(x.word)?.shift();
    if (k === undefined) left.push(n); else taken.add(k);
  });
  return [left, q.list.map((_, n) => n).filter(n => !taken.has(n))];
}
// Dobiera formy tego samego słowa. Zdanie z innym słowem albo innym czasownikiem nie jest zamianą ról.
function pairs(p, q, left, right) {
  const out = [], free = new Set(right);
  const options = left.map(n => {
    const a = p.list[n].word;
    return { n, list: right.map(k => {
      const b = q.list[k].word, down = oblique(a, b), up = oblique(b, a), side = person(a, b);
      if (side) return { n, k, turn: 0, side, talk: stand.has(a) };
      if (down !== up) return { n, k, turn: down > up ? 1 : -1, sure: Math.max(down, up), gender: agrees(a, b) };
      if (agrees(a, b)) return { n, k, turn: 0, verb: true };
      return adjective(a, b) || cases(a, b) || (down && up) ? { n, k, turn: 0 } : null;
    }).filter(Boolean) };
  }).sort((x, y) => x.list.length - y.list.length);
  for (const { list } of options) {
    const best = list.filter(x => free.has(x.k)).sort((x, y) => (y.sure ?? 0) - (x.sure ?? 0))[0];
    if (!best) return null;
    free.delete(best.k);
    out.push(best);
  }
  return free.size ? null : out;
}
const after = (row, n) => {
  for (let k = n - 1; k >= Math.max(0, n - 3); k--) if (small.has(row.list[k].word)) return row.list[k].word;
  return "";
};

// „Sól dodaj do wody” i „wodę dodaj do soli”, „z Krakowa do Warszawy” i „z Warszawy do Krakowa”: zmienia się przyimek przy słowie.
const governs = new Set("w z na do od o po pod nad przed przy dla za przez bez ku".split(" "));
function moved(p, q, list) {
  const spot = new Map(list.map(x => [x.n, x.k])), all = [], loose = p.list.some(x => apart.test(x.word));
  const by = (row, n) => governs.has(row.list[n - 1]?.word) ? row.list[n - 1].word : "";
  p.list.forEach((x, n) => {
    if (x.word.length < 3 || small.has(x.word) || /\d/u.test(x.word)) return;
    let k = spot.get(n);
    if (k === undefined) {
      const hits = q.list.flatMap((y, k) => y.word === x.word ? [k] : []);
      if (hits.length !== 1 || p.list.filter(y => y.word === x.word).length !== 1) return;
      k = hits[0];
    }
    const from = by(p, n), to = by(q, k);
    // „Umowa Jana z bankiem” i „umowa banku z Janem”: strony są równorzędne.
    const equal = !loose && (from === "z" && !to && instrumental.test(x.word) || to === "z" && !from && instrumental.test(q.list[k].word));
    if (from !== to && !equal) all.push({ n, k, from, to, form: spot.has(n) && !list.find(y => y.n === n).verb });
  });
  // Dwa słowa zamieniły się miejscami, a reszta zdania stoi bez zmian.
  // Wyliczenie („w poniedziałki i środy”) wolno podać w innej kolejności.
  const series = (x, y) => p.list.slice(Math.min(x, y) + 1, Math.max(x, y) + 1).some(z => z.comma || /^(?:i|oraz|lub|albo|a|ani|czy)$/u.test(z.word));
  const traded = (a, b) => !series(a.n, b.n) && a.n === b.k && a.k === b.n && Math.abs(a.n - b.n) > 1 && p.list.every((x, n) => n === a.n || n === b.n || x.word === q.list[n].word);
  for (const a of all) for (const b of all) if (a.n < b.n && a.from === b.to && a.to === b.from && (a.from && a.to || a.form && b.form || traded(a, b))) return [a.n, b.k];
  // „Zatrudniono Annę na miejsce Piotra” i „zatrudniono Piotra na miejsce Anny”.
  if (list.length === 1 && !list[0].verb) {
    const { n, k } = list[0], x = p.list[k]?.word, y = q.list[n]?.word;
    const between = p.list.slice(Math.min(n, k) + 1, Math.max(n, k));
    if (x === y && x.length > 2 && !small.has(x) && between.some(z => z.word.length > 2 && !small.has(z.word)) && traded({ n, k }, { n: k, k: n })) return n < k ? [n, n] : [k, k];
  }
  return null;
}

// „Firma Alfa kupiła firmę Beta”: nieodmienna nazwa ma rolę słowa, które przed nią stoi.
function names(p, q) {
  const read = (row) => {
    const map = new Map();
    for (let n = 1; n < row.list.length; n++) {
      const { raw, word } = row.list[n];
      if (!/^(?:\p{Lu}|\p{N}+$|\p{L}$)/u.test(raw) || (small.has(word) && !/^\p{Lu}$/u.test(raw))) continue;
      if (map.has(word)) return new Map();
      map.set(word, n);
    }
    return map;
  };
  const a = read(p), b = read(q);
  const list = [...a].filter(([w]) => b.has(w)).map(([w, n]) => ({ n, k: b.get(w), from: p.list[n - 1].word, to: q.list[b.get(w) - 1].word }));
  for (const x of list) if (oblique(x.from, x.to)) {
    const y = list.find(y => y !== x && y.from === x.to && y.to === x.from);
    if (y) return { n: x.n, k: y.k, heads: [x.n - 1, y.n - 1], ends: [x.k - 1, y.k - 1] };
  }
  return null;
}

const beforeName = /^(?:obok|koło|blisko|niż|podobnie|dzięki|wbrew|według|zamiast|oprócz|poza|wokół|razem|wraz)$/u;
// Zwraca miejsca wykonawcy w obu zdaniach albo null, gdy role się nie zmieniły.
function swap(p, q) {
  const [left, right] = rest(p, q);
  if (left.length > 12 || left.length !== right.length) return null;
  if (p.list.some(x => mutual.test(x.word) && !(/^odpowiada/u.test(x.word) && p.list.some(y => /^(?:za|przed)$/u.test(y.word))))) return null;
  const list = pairs(p, q, left, right);
  if (!list) return null;
  const spoken = p.list.some(x => active.test(x.word)) && !p.list.some(x => tie.test(x.word) || being.test(x.word));
  if (!spoken && p.list.some((x, n) => near.test(x.word) && !list.some(y => y.n === n && y.turn))) return null;
  // „Umowa z bankiem” i „umowa z klientem”: „z” łączy równorzędne strony, chyba że jedna wygrywa albo zrywa.
  const beside = (row, n) => after(row, n) === "z" && instrumental.test(row.list[n].word) && !row.list.some(x => apart.test(x.word));
  if (!left.length || list.every(x => x.verb)) {
    const found = names(p, q);
    if (found) return beside(p, found.heads[1]) || beside(q, found.ends[0]) ? null : [found.n, found.k];
  }
  // „Pani Nowak pożyczyła pani Wrona”: obie formy są nieodmienne, więc rolę wskazuje sam szyk.
  if (!left.length) {
    const read = (row) => {
      const list = row.list.flatMap((x, n) => x.word === "pani" && /^\p{Lu}/u.test(row.list[n + 1]?.raw ?? "") ? [n + 1] : []);
      if (list.length !== 2 || !active.test(row.list[list[0] + 1]?.word ?? "") || list[0] > 1 || beforeName.test(row.list[list[1] - 2].word) || small.has(row.list[list[1] - 2].word)) return null;
      return list;
    };
    const a = read(p), b = a && read(q);
    if (b && p.list[a[0]].word === q.list[b[1]].word && p.list[a[1]].word === q.list[b[0]].word && p.list[a[0]].word !== p.list[a[1]].word && p.list[a[0] + 1].word === q.list[b[0] + 1].word) return [a[0], b[1]];
  }
  // „Rozmawiał” i „rozmawiała” wyglądają jak „Michał” i „Michała”, dlatego pierwszeństwo ma inna para.
  const best = (x, y) => x.gender - y.gender || y.sure - x.sure;
  const down = list.filter(x => x.turn > 0).sort(best), up = list.filter(x => x.turn < 0).sort(best);
  const verbs = list.filter(x => x.verb);
  if (down.length && up.length) {
    const a = down[0], b = up[0];
    // Same formy dwuznaczne i inna liczba czasownika: „faktura zawiera pozycję” i „faktury zawierają pozycje”.
    if (a.sure < 2 && b.sure < 2 && verbs.some(x => !gender.test(p.list[x.n].word.slice(-2)) && !/ł|li$/u.test(p.list[x.n].word))) return null;
    // „Określone cele” i „określony cel”, „główna droga” i „główne drogi”: zmieniła się tylko liczba.
    if (a.sure < 2 && b.sure < 2 && Math.abs(a.n - b.n) === 1 && a.k - b.k === a.n - b.n) return null;
    if (beside(q, a.k) && beside(p, b.n)) return null;
    // „Celem jest zysk” i „cel jest zyskiem” mówią to samo.
    if (p.list.some(x => being.test(x.word)) && instrumental.test(q.list[a.k].word) && instrumental.test(p.list[b.n].word) && !after(q, a.k) && !after(p, b.n)) return null;
    return [a.n, b.k];
  }
  const talk = list.find(x => x.talk), act = talk && list.find(x => x.side === -talk.side && !x.talk);
  if (act) return [act.n, act.k];
  const shift = moved(p, q, list);
  if (shift) return shift;
  const spot = new Map(list.map(x => [x.n, x.k]));
  const where = (n) => {
    if (spot.has(n)) return spot.get(n);
    const hits = q.list.map((x, k) => x.word === p.list[n].word ? k : -1).filter(k => k >= 0);
    return hits.length === 1 ? hits[0] : -1;
  };
  const solid = (n) => { const w = p.list[n].word; return w.length > 2 && !small.has(w) && !counts.test(w) && !being.test(w); };
  // Jedna strona ma stałą formę: „umowa zastępuje regulamin” i „regulamin zastępuje umowę”.
  if (down.length + up.length && (!down.length || !up.length)) {
    const x = (down[0] ?? up[0]), from = down.length ? x.n : x.k, to = down.length ? x.k : x.n;
    if (x.sure < 2 && verbs.length) return null;
    const turned = down.length ? where : (k) => { for (let n = 0; n < p.list.length; n++) if (where(n) === k) return n; return -1; };
    const one = down.length ? p : q, two = down.length ? q : p;
    const firm = (n) => { const w = one.list[n].word; return w.length > 2 && !small.has(w) && !counts.test(w) && !being.test(w); };
    if (small.has(one.list[from - 1]?.word)) return null;
    for (let v = from + 1; v < one.list.length - 1; v++) {
      if (!firm(v) || turned(v) < 0 || turned(v) >= to) continue;
      for (let b = v + 1; b < one.list.length; b++) if (firm(b) && turned(b) >= 0 && turned(b) < turned(v) && !small.has(one.list[b - 1].word)) return down.length ? [x.n, turned(b)] : [turned(b), x.k];
    }
    // „Zarząd powołuje rada” i „zarząd powołuje radę”: szyk ten sam, a wykonawcę zmienia sama końcówka.
    const other = from === 0 ? 2 : 0, w = one.list[1].word, noun = one.list[from].word, still = one.list[other].word;
    const turns = down.length || up.length, gap = /ł[aoy]?$|li$/u.test(w);
    const fits = (x) => !gap || (x.endsWith("a") ? w.endsWith("ła") : /[aeiouyąęó]$/u.test(x) ? w.endsWith("ło") && /[oe]$/u.test(x) : w.endsWith("ł"));
    if (x.sure === 2 && !verbs.length && (from === 0 || from === 2) && to === from && one.list.length === 2 + turns && list.length === turns
      && (active.test(w) || /(?:[ls]|wi|ni|dz|cz|sz|ż)a$/u.test(w)) && turned(1) === 1 && turned(other) === other && firm(other) && !/[ęąaymi]$/u.test(still) && fits(noun) && fits(still)) return down.length ? [x.n, other] : [other, x.k];
    return null;
  }
  // „Wirus niszczy bakterie” i „bakterie niszczą wirus”: o podmiocie mówi już tylko liczba czasownika.
  if (verbs.length === 1 && list.length === 1) {
    const { n, k } = verbs[0];
    if (n && k && n < p.list.length - 1 && k < q.list.length - 1 && solid(n - 1) && solid(n + 1)
      && p.list[n - 1].word === q.list[k + 1].word && p.list[n + 1].word === q.list[k - 1].word) return [n - 1, k - 1];
  }
  return null;
}

const root = (word) => word.replace(/^(?:prze|przy|roz|wy|na|po|za|od|do|z|s|u|o)(?=\p{L}{3})/u, "");
const plain = (word) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/gu, "l").replace(/sz/gu, "s").slice(0, 3);
const kin = (a, b) => [a, root(a)].some(x => [b, root(b)].some(y => plain(x) === plain(y)));
// „Zamiast dzwonić, napisz” i „zamiast pisać, zadzwoń”.
function instead(p, q) {
  const read = (row) => {
    const n = row.list.findIndex(x => x.word === "zamiast"), act = row.list[n + 1];
    if (n < 0 || !act || !/[ćc]$/u.test(act.word) || act.word.length < 4) return null;
    return { act, others: row.list.filter((x, k) => k !== n && k !== n + 1 && x.word.length > 2 && !small.has(x.word)) };
  };
  const a = read(p), b = read(q);
  if (!a || !b || kin(a.act.word, b.act.word)) return null;
  const x = b.others.find(x => kin(x.word, a.act.word)), y = a.others.find(x => kin(x.word, b.act.word));
  return x && y ? [p.list.indexOf(y), q.list.indexOf(x)] : null;
}

export function compareSwaps(rows, changes) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1]) return;
  const all = texts.map(units);
  const left = changed(all[0], all[1]), right = changed(all[1], all[0]);
  if (!left.length || !right.length) return;
  // Powtórzone zdanie ma parę tylko wtedy, gdy po zmianie jest tyle samo jednakowych kopii.
  const copies = [left, right].map(list => list.reduce((map, x) => map.set(x.text, (map.get(x.text) ?? 0) + 1), new Map()));
  for (const list of [left, right]) for (const x of list) for (const row of [x.whole, ...x.parts]) if (row) row.text = x.text;
  const places = texts.map(locate), found = [], done = [new Set(), new Set()];
  const run = (a, b, test, key = (x) => x.key) => {
    const index = new Map();
    for (const q of b) if (!done[1].has(q.place)) { if (!index.has(key(q))) index.set(key(q), []); index.get(key(q)).push(q); }
    const open = [];
    for (const p of a) {
      if (done[0].has(p.place)) continue;
      const list = (index.get(key(p)) ?? []).slice().sort((x, y) => Math.abs(x.place - p.place) - Math.abs(y.place - p.place)).slice(0, 12);
      if (list.length) open.push([p, list]);
    }
    // Zdanie, które zmieniło tylko szyk, nie może być drugą stroną zamiany.
    const still = new Set();
    for (const [p, list] of open) for (const q of list) if (!still.has(q) && !rest(p, q)[0].length && !swap(p, q)) {
      still.add(q); still.add(p);
      if (p.whole && p.parts === q.parts) { done[0].add(p.place); done[1].add(q.place); }
      break;
    }
    for (const [p, list] of open) if (!still.has(p)) for (const q of list) {
      if (still.has(q) || done[1].has(q.place) || copies[0].get(p.text) !== copies[1].get(q.text)) continue;
      const hit = test(p, q);
      if (!hit) continue;
      done[0].add(p.place); done[1].add(q.place);
      found.push([p.list[hit[0]], q.list[hit[1]], p, q]);
      break;
    }
  };
  const whole = (x) => x.flatMap(y => y.whole ?? []), parts = (x) => x.flatMap(y => y.parts);
  run(whole(left), whole(right), swap);
  const either = (list) => whole(list).filter(x => x.list.some(y => y.word === "zamiast"));
  run(either(left), either(right), instead, () => "");
  const inner = [parts(left), parts(right)], count = inner.map(list => new Set(list.map(x => x.list.map(y => y.word).join(" "))));
  run(inner[0].filter(x => !count[1].has(x.list.map(y => y.word).join(" "))), inner[1].filter(x => !count[0].has(x.list.map(y => y.word).join(" "))), swap);
  if (!found.length) return;
  // Przekazanie rzeczy opisuje już odczyt zdarzeń, porównanie („wyższy niż”) odczyt przeciwieństw, a zmianę w cytacie lub kodzie alarm CYTAT albo KOD.
  const known = changes.filter(c => ["ROLE", "PRZECIWIENSTWO", "KOLEJNOSC", "ZAKRES-TYLKO"].includes(c.id) && c.before && c.after);
  const quoted = changes.filter(c => /^(?:CYTAT|KOD)$/.test(c.id) && c.before && c.after);
  for (const [x, y, p] of found.sort((a, b) => a[0].at - b[0].at)) {
    const before = places[0]({ at: x.at, word: x.raw }), end = p.list.at(-1), first = places[0]({ at: p.list[0].at, word: "" }), last = places[0]({ at: end.at, word: end.raw });
    const inside = (c) => (c.line > first.line || (c.line === first.line && c.column >= first.column)) && (c.line < last.line || (c.line === last.line && c.column <= last.column));
    if (known.some(c => inside(c.before)) || quoted.some(c => c.before.line === before.line && c.before.frag?.includes(x.raw) && c.after.frag?.includes(y.raw))) continue;
    changes.push({ id: "ROLE", before, after: places[1]({ at: y.at, word: y.raw }) });
  }
}
