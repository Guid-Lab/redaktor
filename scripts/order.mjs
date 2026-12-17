// Przestawienie słów w jednym członie zdania, np. „Przez 30 dni możesz zwrócić towar.”
// i „Towar możesz zwrócić przez 30 dni.”. Człon musi mieć w obu wersjach te same słowa i wartości,
// a każdy przyimek, każda granica, liczba i „nie” muszą stać przy tym samym słowie co przedtem.

const separator = /^(?:[,;:()[\]„”"«»…–—!?]|i|a|oraz|lub|albo|ale|lecz|ani|czy|bądź|zaś|niż|że|jeśli|jeżeli|gdy|który|która|które)$/u;
const skipped = /^[*_`'’-]$/u;
const preposition = /^(?:we?|ze?|do|od|na|po|za|przed|przez|przy|pod|nad|dla|bez|między|u|ku|o|wobec|według|podczas|dzięki|mimo|wśród|spośród|oprócz|poza|około|ok|ponad|powyżej|poniżej|co|ciągu|upływie|upływem|razie|przypadku)$/u;
const leading = /^(?:nie|tylko|wyłącznie|jedynie|też|także|również|nawet|aż|już|dopiero|jeszcze|prawie|niemal(?:że)?|blisko|koło|niespełna|niecał\p{L}+|zaledwie|ledwie|ledwo|raptem|właśnie|najmniej|najwyżej|najpóźniej|najwcześniej|najdalej|przynajmniej|minimum|maksimum|maksymalnie|minimalnie|mniej|więcej|każd\p{L}+|żad\p{L}+|bardzo|tak|taki\p{L}*|wszys\p{L}+|cał\p{L}+)$/u;
// Słowa, które mogą przejść ze zdania głównego do zdania podrzędnego jako wspólny podmiot. Przysłówki,
// partykuły, przyimki i spójniki zmieniają zasięg, więc ich nie przenosimy.
const scopeWord = /^(?:ani|nigdy|zawsze|wtedy|wówczas|to|dopiero|zwykle|często|rzadko|zaraz|natychmiast|dalej|nadal|wciąż|może|chyba|się|a|i|lub|albo|oraz|bądź|ale|lecz)$/u;
export const subjectWord = w => /^\p{L}+$/u.test(w) && !leading.test(w) && !preposition.test(w) && !scopeWord.test(w) && !opener.test(w);
const trailing = /^(?:temu|później|wcześniej|netto|brutto|łącznie|dziennie|tygodniowo|miesięcznie|rocznie)$/u;
const valueIds = new Set(["KWOTA", "PROCENT", "MIARA", "LICZBA", "DATA", "GODZINA", "TERMIN", "PRZEPIS"]);
const scopeIds = new Set(["NEGACJA", "ZAKRES", "MODALNOSC"]);
// Cytat, kod i adres porównujemy w całości. Między sobą muszą zachować kolejność.
const exactIds = new Set(["CYTAT", "KOD", "ADRES"]);
// Okres słownie, np. „przez cały rok”, skrypt czyta tylko na końcu członu, więc porównujemy jego słowa.
const readByPlace = /^(?:przez|trwa|potrwa|obowiązuje|zajm|zają|zaję)/iu;
// „Pod numerem 112” i „w sali 5”: liczba należy do słowa przed nią, a nie do następnego.
const labels = /^(?:numer\p{L}*|nr|tel|telefon\p{L}*|infolini\p{L}+|kont(?:o|a|u|em)|kod(?:u|em)?|nip|regon|pesel|pokoju?|pokojem|sal[aięą]|peron(?:u|ie|em)?|stron[aięą]|rozdzia(?:ł|łu|le|łem)|wersj[aięą]|okienk(?:o|u|a|iem))$/u;
const labelled = (words, i) => words[i].whole && words[i].item.id === "LICZBA" && labels.test(words[i - 1]?.text ?? "");
const calendarYear = /^(?:19|20)\d\d$/u;

function columns(line) {
  const at = [];
  for (let i = 0; i < line.length; i += line.codePointAt(i) > 0xFFFF ? 2 : 1) at.push(i);
  return at;
}

// Dzieli tekst na człony i przypisuje im odczytane wartości.
function clauses(rows, items, joined) {
  const byLine = new Map();
  for (const item of items) {
    const { line } = item.location;
    if (!byLine.has(line)) byLine.set(line, []);
    byLine.get(line).push(item);
  }
  const list = [];
  let current = { words: [], items: [] };
  const close = () => {
    if (current.words.length > 1 && !current.broken) list.push(current);
    current = { words: [], items: [] };
  };
  for (const [i, line] of rows.entries()) {
    if (i && !joined(i - 1)) close();
    if (/[|\t]/u.test(line)) {
      close();
      continue;
    }
    const at = columns(line);
    const own = (byLine.get(i + 1) ?? []).map(item => ({ item, at: at[item.location.column - 1] })).sort((a, b) => a.at - b.at);
    let previous = 0;
    const read = (end, item) => {
      for (const m of line.slice(previous, end).matchAll(/[\p{L}\p{M}\d]+|[^\s\p{L}\p{M}\d]/gu)) {
        const word = m[0].toLowerCase();
        if (skipped.test(word) && !/^ - /u.test(line.slice(previous + m.index - 1, previous + m.index + 2))) continue;
        if (word === "." && /^\p{Zs}*[\p{Ll}\d,;:)]/u.test(line.slice(previous + m.index + 1))) continue;
        if (!item && (word === "." || word === "-" || separator.test(word))) {
          close();
          continue;
        }
        current.from ??= [i, previous + m.index];
        current.words.push({ text: word, item });
      }
      previous = end;
    };
    for (const { item, at: start } of own) {
      const { frag, endLine } = item.location;
      if (endLine || start === undefined || start < previous || !line.startsWith(frag, start)) {
        current.broken = true;
        continue;
      }
      read(start);
      current.items.push(item);
      if (exactIds.has(item.id) || /\d/u.test(frag) || (/\d/u.test(item.key) && !readByPlace.test(frag))) {
        current.from ??= [i, start];
        current.words.push({ text: item.id + ":" + item.key, item, whole: true });
        previous = start + frag.length;
      } else read(start + frag.length, item);
    }
    read(line.length);
  }
  close();
  for (const [index, x] of list.entries()) {
    x.index = index;
    x.key = x.words.map(w => w.text).sort().join("\n");
  }
  return list;
}

// Położenie każdego słowa pierwszego członu w drugim. Powtórzone słowo łączymy najpierw po słowie następnym.
function places(a, b) {
  const result = new Array(a.length).fill(-1), used = new Set();
  for (const strict of [true, false])
    for (let i = 0; i < a.length; i++) {
      if (result[i] >= 0) continue;
      const j = b.findIndex((w, n) => !used.has(n) && w.text === a[i].text && (!strict || b[n + 1]?.text === a[i + 1]?.text));
      if (j < 0) continue;
      result[i] = j;
      used.add(j);
    }
  return result;
}

const bindsNext = (words, i) => {
  const { text, item, whole } = words[i];
  if (["GRANICA", "NEGACJA", "WARUNEK"].includes(item?.id)) return true;
  if (labelled(words, i)) return false;
  if (whole) return item.id === "LICZBA" && !(calendarYear.test(item.key) && preposition.test(words[i - 1]?.text ?? ""));
  return preposition.test(text) || leading.test(text) || /^\d/u.test(text);
};

function valuesOf(words) {
  const list = [];
  for (let i = 0; i < words.length; i++) {
    const { item } = words[i];
    if (!item || !valueIds.has(item.id) || words[i - 1]?.item === item) continue;
    let start = i, end = i;
    while (words[end + 1]?.item === item) end++;
    while (start > 0 && !words[start - 1].whole && bindsNext(words, start - 1)) start--;
    // „5 dni temu” i „w maju” mają własne określenie roli tak jak „po 5 dniach”.
    const role = [...words.slice(start, i), ...(words[i].whole ? [] : words.slice(i, end).filter(w => preposition.test(w.text))),
      ...(trailing.test(words[end + 1]?.text ?? "") ? [words[end + 1]] : [])];
    // „Od wpłaty 500 zł”: kwota bez własnego przyimka należy do rzeczownika, który stoi po przyimku.
    const noun = !role.length && start > 1 && ["KWOTA", "PROCENT", "MIARA"].includes(item.id) &&
      !words[start - 1].item && preposition.test(words[start - 2].text) ? words[start - 1].text : "";
    list.push({ at: i, id: item.id === "LICZBA" && role.length && calendarYear.test(item.key) ? "ROK" : item.id, noun, lead: role.map(w => w.text).join(" "),
      before: words[start - 1]?.text ?? "", after: words[end + 1]?.text ?? "" });
  }
  return list;
}

function sameSense(a, b) {
  const at = places(a, b);
  if (at.includes(-1)) return false;
  for (let i = 0; i < a.length; i++) {
    if (bindsNext(a, i) && (i + 1 < a.length ? at[i + 1] !== at[i] + 1 : at[i] !== b.length - 1)) return false;
    if (labelled(a, i) && at[i - 1] !== at[i] - 1) return false;
    if (trailing.test(a[i].text) && (i ? at[i - 1] !== at[i] - 1 : at[i] !== 0)) return false;
  }
  // „Bez przerwy” przeczy tylko swojemu rzeczownikowi, więc może stać przed „codziennie” i po nim.
  for (const ids of [scopeIds, exactIds]) {
    const order = a.flatMap((w, i) => ids.has(w.item?.id) && w.text !== "bez" ? [at[i]] : []);
    if (order.some((x, i) => i && x < order[i - 1])) return false;
  }
  // Wartość nie może zająć miejsca innej wartości: „opóźnienie 5 dni, rabat 10%” i „opóźnienie 10%, rabat 5 dni”.
  const left = valuesOf(a), second = valuesOf(b);
  const right = left.map(x => second.find(y => y.at === at[x.at]));
  if (right.some((y, i) => y ? y.noun !== left[i].noun : a[left[i].at].whole)) return false;
  for (let i = 0; i < left.length; i++) for (let j = i + 1; j < left.length; j++) {
    const [x, y, u, v] = [left[i], left[j], right[i], right[j]];
    if (!u || !v) continue;
    const taken = field => x[field] === u[field] && y[field] === v[field] ? [] : [[x, v], [y, u]].filter(([p, q]) => p[field] === q[field]).map(([p]) => p[field]);
    const before = taken("before"), after = taken("after"), alike = x.lead === y.lead;
    if (x.id === y.id ? before.some(Boolean) || (alike && before.length + after.length)
      : alike && (before.filter(Boolean).length > 1 || after.some(Boolean))) return false;
  }
  return true;
}

// Zdanie podrzędne przeniesione przed zdanie główne albo za nie, np. „Nie płacisz, jeśli masz kartę.”
// i „Jeśli masz kartę, nie płacisz.”. Zdanie podrzędne musi mieć te same słowa w tym samym szyku.
// Zdanie główne może mieć inny szyk, gdy nie ma przecinka, a każde „nie”, każdy przyimek i każda liczba
// stoją przy tym samym słowie. „Aby” i „żeby” pomijamy: „Nie przyszedłem, żeby się kłócić” przeczy celowi.
// „Powiedz, kiedy wracasz” to pytanie, a „Kiedy wracasz, powiedz” warunek: tę zmianę zgłasza WARUNEK.
const opener = /^(?:jeśli|jeżeli|gdy|kiedy|dopóki|zanim|ponieważ|skoro|chociaż|choć|gdyby|jeśliby|jeżeliby)$/u;
const openers = [["o", "ile"], ["chyba", "że"], ["mimo", "że"]];
const opens = (w, i) => Boolean(w[i]) && (opener.test(w[i].text) || openers.some(([a, b]) => w[i].text === a && w[i + 1]?.text === b));
const fence = /^[;:[\]–—]$/u;
const bracket = /^[(),]$/u;
const relative = /^któr\p{L}+$/u;
const sentenceCache = new WeakMap(), turnCache = new WeakMap();

function sentences(rows, joined) {
  if (sentenceCache.has(rows)) return sentenceCache.get(rows);
  const list = [];
  let now = [];
  const close = end => {
    if (now.length > 3) list.push({ words: now, end, full: now.map(w => w.text).join(" ") + end });
    now = [];
  };
  for (const [i, line] of rows.entries()) {
    if (i && !joined(i - 1)) close("");
    if (/[|\t]/u.test(line)) {
      close("");
      continue;
    }
    for (const m of line.matchAll(/[\p{L}\p{M}\d]+|[^\s\p{L}\p{M}\d]/gu)) {
      let text = m[0].toLowerCase();
      const inNumber = /\d/u.test(line[m.index - 1] ?? "") && /\d/u.test(line[m.index + 1] ?? "");
      // Dwukropek i średnik też zamykają zdanie: „Uwaga: nie płacisz, jeśli masz kartę.”.
      if ((/^[.!?…]$/u.test(text) && !(text === "." && /^\p{Zs}*[\p{Ll}\d,;:)]/u.test(line.slice(m.index + 1)))) || (/^[:;]$/u.test(text) && !inNumber)) {
        close(text);
        continue;
      }
      if (!now.length && /^[-*+>#_\d.)]+$/u.test(text)) continue;
      // Przecinek w liczbie nie dzieli zdania.
      if (/^[,:]$/u.test(text) && inNumber) text = "0" + text + "0";
      now.push({ text: text === "jeżeli" ? "jeśli" : text, line: i, at: m.index });
    }
  }
  close("");
  sentenceCache.set(rows, list);
  return list;
}

// Zdanie główne bez drugiego spójnika podrzędnego. Przecinki tylko wokół wtrąconego „który…” albo w nawiasie.
function mainPart(words) {
  if (!words.length || words.some((w, i) => fence.test(w.text) || opens(words, i))) return false;
  let depth = 0;
  const commas = words.flatMap((w, i) => {
    if (w.text === "(") depth++;
    if (w.text === ")") depth--;
    return w.text === "," && depth < 1 ? [i] : [];
  });
  return !depth && commas.length % 2 === 0 && commas.every((c, n) => n % 2 || relative.test(words[c + 1]?.text ?? "") || relative.test(words[c + 2]?.text ?? ""));
}

// Podziały zdania na część główną i podrzędną: z podrzędną na początku i z podrzędną na końcu.
function splits(s) {
  if (s.splits) return s.splits;
  const w = s.words, out = [];
  const commas = w.flatMap((x, i) => x.text === "," ? [i] : []);
  const add = (front, cut, sub, main) => {
    if (sub.length < 2 || sub.some(x => fence.test(x.text) || bracket.test(x.text)) || !mainPart(main)) return;
    out.push({ front, cut: w[cut], sub: sub.map(x => x.text).join(" "), main, key: main.map(x => x.text).sort().join(" ") });
  };
  if (commas.length && opens(w, 0)) {
    const c = commas[0];
    add(true, c, w.slice(0, c), w.slice(c + 1));
    if (/^(?:to|wtedy)$/u.test(w[c + 1]?.text ?? "")) add(true, c, w.slice(0, c), w.slice(c + 2));
  }
  if (commas.length && opens(w, commas.at(-1) + 1)) {
    const c = commas.at(-1);
    add(false, c, w.slice(c + 1), w.slice(0, c));
  }
  return s.splits = out;
}

// Wspólny podmiot przeszedł ze zdania głównego do zdania podrzędnego postawionego na początku:
// „Klient płaci, gdy odbiera towar.” i „Gdy klient odbiera towar, płaci.”. Reszta słów zostaje bez zmian.
function movedSubject(a, b) {
  if (a.front || !b.front) return false;
  const n = a.main.length - b.main.length, lead = opener.test(b.sub.split(" ")[0]) ? 1 : 2;
  if (n < 1 || n > 2) return false;
  const subject = a.main.slice(0, n).map(w => w.text), sub = a.sub.split(" ");
  return subject.every(subjectWord) && b.main.every((w, i) => w.text === a.main[i + n].text) &&
    b.sub === [...sub.slice(0, lead), ...subject, ...sub.slice(lead)].join(" ");
}

// Zdania drugiej wersji, które różnią się od zdania pierwszej wersji tylko miejscem zdania podrzędnego.
function turns(rows, joined) {
  if (turnCache.get(rows[0])?.other === rows[1]) return turnCache.get(rows[0]).list;
  const [first, second] = [0, 1].map(n => sentences(rows[n], joined[n]));
  const list = [];
  // Zdania obecne w obu wersjach bez zmian odliczamy po jednym egzemplarzu, żeby powtórzone zdanie mogło się przestawić.
  const used = new Set(), kept = new Set();
  for (const [n, p] of first.entries()) {
    const same = q => !used.has(q) && q.full === p.full;
    const q = same(second[n] ?? {}) ? second[n] : second.find(same);
    if (q) used.add(q), kept.add(p);
  }
  for (const p of first) {
    if (kept.has(p) || !p.words.some(w => w.text === ",")) continue;
    for (const a of splits(p)) {
      const q = second.find(q => !used.has(q) && q.end === p.end && Math.abs(q.words.length - p.words.length) < 2 &&
        splits(q).some(b => b.front !== a.front && ((b.sub === a.sub && b.key === a.key &&
          (b.main.every((w, i) => w.text === a.main[i].text) || (!b.main.some(w => bracket.test(w.text)) && sameSense(a.main, b.main)))) ||
          movedSubject(a, b) || movedSubject(b, a)) && (q.turn = b)));
      if (!q) continue;
      used.add(q);
      list.push({ from: q.words[0], cut: q.turn.cut, to: q.words.at(-1) });
      break;
    }
  }
  turnCache.set(rows[0], { other: rows[1], list });
  return list;
}

// 1: przed przecinkiem, który dzieli przestawione zdanie, 2: za nim, 0: poza zdaniem.
function side(t, line, at) {
  const after = (x, y) => line > x.line || (line === x.line && at >= x.at + y);
  if (!after(t.from, 0) || after(t.to, 1)) return 0;
  return after(t.cut, 0) ? 2 : 1;
}

function turnItems(list, found, rows) {
  const out = [...list];
  const at = new Map();
  for (const t of found) {
    const slots = [], one = [], two = [];
    for (const [n, item] of list.entries()) {
      const line = item.location.line - 1;
      if (line < t.from.line || line > t.to.line) continue;
      if (!at.has(line)) at.set(line, columns(rows[line]));
      const where = side(t, line, at.get(line)[item.location.column - 1]);
      if (!where) continue;
      slots.push(n);
      (where === 1 ? one : two).push(item);
    }
    if (one.length && two.length) [...two, ...one].forEach((item, i) => out[slots[i]] = item);
  }
  return out;
}

function turnClauses(list, found) {
  for (const t of found) {
    const [one, two] = [1, 2].map(n => list.filter(c => side(t, ...c.from) === n));
    for (const c of one) c.index += two.length;
    for (const c of two) c.index -= one.length;
  }
}

// Zwraca wartości drugiej wersji w kolejności z pierwszej w tych członach, w których zmienił się tylko szyk.
// Gdy któryś człon stoi w innym miejscu względem pozostałych, niczego nie zmienia. Wyjątkiem jest
// zdanie podrzędne przeniesione na drugą stronę zdania głównego: jego wartości wracają na miejsce z pierwszej wersji.
export function settleOrder(rows, items, joined) {
  const [x, y] = items;
  if (x.length === y.length && x.every((item, i) => item.id === y[i].id && item.key === y[i].key)) return items;
  const [first, second] = [0, 1].map(n => clauses(rows[n], items[n], joined[n]));
  const found = turns(rows, joined);
  if (found.length) {
    items = [x, turnItems(y, found, rows[1])];
    turnClauses(second, found);
  }
  const unique = list => {
    const map = new Map();
    for (const x of list) map.set(x.key, map.has(x.key) ? null : x);
    return map;
  };
  const [left, right] = [unique(first), unique(second)];
  const pairs = first.flatMap(x => left.get(x.key) && right.get(x.key) ? [[x, right.get(x.key)]] : []);
  if (pairs.some(([, b], i) => i && b.index < pairs[i - 1][1].index)) return items;
  const dropped = new Set(), moved = new Map();
  for (const [a, b] of pairs) {
    if (!a.items.length && !b.items.length) continue;
    if (a.words.every((w, i) => w.text === b.words[i].text) || !sameSense(a.words, b.words)) continue;
    const rest = [...b.items], kept = [];
    for (const x of a.items) {
      const n = rest.findIndex(y => y.id === x.id && y.key === x.key);
      if (n < 0) dropped.add(x);
      else kept.push(...rest.splice(n, 1));
    }
    for (const y of rest) dropped.add(y);
    b.items.filter(y => !dropped.has(y)).forEach((y, i) => moved.set(y, kept[i]));
  }
  return items.map(side => side.filter(x => !dropped.has(x)).map(x => moved.get(x) ?? x));
}
