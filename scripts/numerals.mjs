// Liczby zapisane słownie. Zmiana „dwóch” na „trzech” albo „połowy” na „jedną trzecią”
// zmienia fakt tak samo jak zmiana cyfry. Zamiana słowa na cyfrę o tej samej wartości go nie zmienia.

const value = new Map();
const put = (n, words) => { for (const w of words.split(" ")) value.set(w, n); };
put(2, "dwa dwie dwaj dwóch dwu dwom dwóm dwoma dwiema");
put(3, "trzy trzej trzech trzem trzema");
put(4, "cztery czterej czterech czterem czterema");
for (const [i, stem] of ["pięć pięci", "sześć sześci", "siedem siedmi", "osiem ośmi", "dziewięć dziewięci", "dziesięć dziesięci"].entries()) {
  const [base, oblique] = stem.split(" ");
  put(i + 5, `${base} ${oblique}u ${oblique}oma`);
}
for (const [i, stem] of ["jedena", "dwana dwuna", "trzyna", "czterna", "piętna", "szesna", "siedemna", "osiemna", "dziewiętna"].entries()) {
  const [base, oblique = base] = stem.split(" ");
  put(i + 11, `${base}ście ${oblique}stu ${oblique}stoma`);
}
put(20, "dwadzieścia dwudziestu dwudziestoma");
put(30, "trzydzieści trzydziestu trzydziestoma");
put(40, "czterdzieści czterdziestu czterdziestoma");
for (const [i, stem] of ["pięć pięć", "sześć sześć", "siedem siedem", "osiem osiem", "dziewięć dziewięć"].entries())
  put(50 + i * 10, `${stem.split(" ")[0]}dziesiąt ${stem.split(" ")[1]}dziesięciu ${stem.split(" ")[1]}dziesięcioma`);
put(100, "sto stu");
put(200, "dwieście dwustu");
put(300, "trzysta trzystu");
put(400, "czterysta czterystu");
for (const [i, stem] of ["pięć pięciu", "sześć sześciu", "siedem siedmiu", "osiem ośmiu", "dziewięć dziewięciu"].entries())
  put(500 + i * 100, `${stem.split(" ")[0]}set ${stem.split(" ")[1]}set`);

// Formy liczebników głównych jako alternatywa wyrażenia regularnego, np. do rozpoznania granicy „od dwóch do trzech”.
export const cardinalForms = [...value.keys()].sort((a, b) => b.length - a.length).join("|");

// „Jeden” bywa rodzajnikiem („jeden z wniosków”), dlatego sam nie daje sygnału.
// Może za to odpowiadać cyfrze 1 z drugiej wersji.
const one = new Set("jeden jedna jedno jednego jednej jednemu jedną jednym".split(" "));

// Liczebniki zbiorowe i rzeczowniki liczebnikowe mają wartość liczebnika głównego.
const groupStems = [["dwoj", 2], ["troj", 3], ["czwor", 4], ["pięcior", 5], ["sześcior", 6], ["siedmior", 7], ["ośmior", 8], ["dziewięcior", 9], ["dziesięcior", 10], ["oboj", 2]];
for (const [stem, n] of groupStems) {
  const first = stem.endsWith("j") ? stem + "e" : stem + "o";
  put(n, `${first} ${stem}ga ${stem}gu ${stem}giem`);
}
put(2, "obu oboma obiema obydwa obydwie obydwaj obydwu obydwoje obydwojga dwójka dwójki dwójkę dwójką dwójce");
put(3, "trójka trójki trójkę trójką trójce");
put(4, "czwórka czwórki czwórkę czwórką czwórce");
// „Oba”, „obie” i „obaj” mają własny sygnał ZAKRES. Tu tylko odpowiadają liczbie 2.
const both = new Set(["oba", "obie", "obaj"]);

const vague = new Map();
const hazy = (key, words) => { for (const w of words.split(" ")) vague.set(w, key); };
hazy("kilka", "kilka kilku kilkoma kilkoro kilkorga kilkorgu kilkorgiem parę paru paroma");
hazy("kilkanaście", "kilkanaście kilkunastu kilkunastoma kilkanaścioro kilkanaściorga paręnaście parunastu");
hazy("kilkadziesiąt", "kilkadziesiąt kilkudziesięciu kilkudziesięcioma parędziesiąt parudziesięciu");
hazy("kilkaset", "kilkaset kilkuset paręset paruset");

const parts = new Map([["pół", 0.5], ["półtora", 1.5], ["półtorej", 1.5], ["ćwierć", 0.25], ["ćwierci", 0.25], ["ćwiercią", 0.25],
  ["połowa", 0.5], ["połowy", 0.5], ["połowę", 0.5], ["połową", 0.5], ["połowie", 0.5]]);

const scales = new Map();
for (const [stem, n] of [["tysi", 1e3], ["milion", 1e6], ["miliard", 1e9]]) {
  const single = stem === "tysi" ? "tysiąc tysiąca tysiącem tysiącu" : `${stem} ${stem}a ${stem}em ${stem}ie`;
  const many = stem === "tysi" ? "tysiące tysięcy tysiącom tysiącami tysiącach" : `${stem}y ${stem}ów ${stem}om ${stem}ami ${stem}ach`;
  for (const w of single.split(" ")) scales.set(w, { n, many: false });
  for (const w of many.split(" ")) scales.set(w, { n, many: true });
}
// Wspólne początki słów łączymy w jedno drzewo: wzorzec jest kilka razy krótszy i szybszy od zwykłej listy.
function wordTree(words) {
  const root = new Map();
  for (const word of words) {
    let node = root;
    for (const letter of word) node = node.get(letter) ?? node.set(letter, new Map()).get(letter);
    node.set("", null);
  }
  const emit = node => {
    const parts = [...node].filter(([letter]) => letter).map(([letter, rest]) => letter + emit(rest));
    if (!parts.length) return "";
    const group = parts.length === 1 && parts[0].length === 1 ? parts[0] : "(?:" + parts.join("|") + ")";
    return node.has("") ? group + "?" : parts.length === 1 ? parts[0] : group;
  };
  return emit(root);
}
// Słowa, od których może się zaczynać liczba słowna przy granicy, np. „najwyżej tysiąc” i „od tysiąca do półtora tysiąca”.
// Po wzorcu zawsze musi stać granica słowa albo odstęp.
export const numberWords = wordTree([...value.keys(), ...scales.keys(), "pół", "półtora", "półtorej"]);
for (const [w, n] of [["tys", 1e3], ["mln", 1e6], ["mld", 1e9]]) scales.set(w, { n, many: true, short: true });

const shares = [["drug", 2], ["trzec", 3], ["czwart", 4], ["piąt", 5], ["szóst", 6], ["siódm", 7], ["ósm", 8], ["dziewiąt", 9], ["dziesiąt", 10], ["setn", 100], ["tysięczn", 1000]];
const share = new RegExp("^(" + shares.map(x => x[0]).join("|") + ")(?:i?(?:a|ą|ej|e|ch)|ych)$", "u");
const shareOf = new Map(shares);

// Przymiotniki i przysłówki z liczebnikiem w pierwszym członie. Druga część pochodzi
// z zamkniętej listy, bo „trzymać” ani „dwukropek” nie niosą liczby. Okresy („dwuletni”) ma sygnał MIARA.
const heads = [["jedno", 1], ["dwu", 2], ["trzy", 3], ["trój", 3], ["cztero", 4], ["pięcio", 5], ["sześcio", 6], ["siedmio", 7], ["ośmio", 8],
  ["dziewięcio", 9], ["dziesięcio", 10], ["jedenasto", 11], ["dwunasto", 12], ["piętnasto", 15], ["dwudziesto", 20], ["trzydziesto", 30],
  ["stu", 100], ["kilku", "kilka"], ["kilkunasto", "kilkanaście"], ["kilkudziesięcio", "kilkadziesiąt"]];
const tails = "krotn|osobow|stronn|stronicow|etapow|stopniow|punktow|procentow|częściow|elementow|pokojow|piętrow|kondygnacyjn|zmianow|cyfrow|znakow|kanałow|torow|drzwiow|miejscow|języczn|fazow|warstwow|poziomow|wymiarow|tomow|modułow|składnikow|kołow|pasmow|izbow|członow|rzędow|kolumnow|wierszow|segmentow|akapitow|zdaniow|wyrazow|kierunkow|tysięczn|milionow|złotow|groszow|kilogramow|litrow|metrow|centymetrow|kilometrow|tonow|ratow|egzemplarzow|instancyjn";
const prefixed = new RegExp("^(" + heads.map(x => x[0]).sort((a, b) => b.length - a.length).join("|") + ")(?:" + tails + ")\\p{L}{1,5}$", "u");
const headOf = new Map(heads);

const text = n => String(Math.round(n * 1e6) / 1e6);

// Ciąg „sto dwadzieścia pięć”: setki, potem dziesiątki albo liczba do 19, potem jedności.
function cardinal(words, i) {
  let sum = 0, last = 0, j = i;
  for (; j < words.length; j++) {
    let n = value.get(words[j]);
    if (n === undefined && j > i && last >= 20 && one.has(words[j])) n = 1;
    if (n === undefined) break;
    if (j > i && !((last >= 100 && n < 100) || (last >= 20 && last < 100 && n < 10))) break;
    sum += n;
    last = n;
  }
  return j > i ? [sum, j] : null;
}

// Wartość od pozycji i: klucz zgodny z zapisem cyfrowym, znak słabego odczytu i pozycja po liczbie.
function read(words, i) {
  const word = words[i];
  const compound = prefixed.exec(word);
  if (compound) {
    const n = headOf.get(compound[1]);
    return { key: String(n), weak: n === 1, next: i + 1 };
  }
  if (both.has(word)) return { key: "2", weak: true, next: i + 1 };
  if (vague.has(word)) {
    const scale = scales.get(words[i + 1]);
    return scale ? { key: vague.get(word) + "*" + scale.n, next: i + 2 } : { key: vague.get(word), next: i + 1 };
  }
  let sum = 0, j = i, top = Infinity, weak = false, any = false;
  for (;;) {
    let n, next = j;
    const whole = cardinal(words, j);
    if (whole) [n, next] = whole;
    else if (parts.has(words[j])) { n = parts.get(words[j]); next = j + 1; }
    else if (one.has(words[j]) && !any) { n = 1; next = j + 1; weak = true; }
    if (n !== undefined && share.test(words[next] ?? "") && !any) {
      const d = shareOf.get(share.exec(words[next])[1]);
      const exact = [2, 4, 5, 10, 100, 1000].includes(d);
      return { key: exact ? text(n / d) : n + "/" + d, next: next + 1 };
    }
    if (whole && words[next] === "i" && /^pół(?:tora|torej)?$/u.test(words[next + 1] ?? "")) {
      n += parts.get(words[next + 1]);
      next += 2;
    }
    const scale = scales.get(words[next]);
    if (scale && scale.n < top && (n !== undefined || !any)) {
      if (n === undefined && (scale.short || /^\d/u.test(words[j - 1] ?? ""))) return null;
      if (n === undefined && scale.many) return { key: "wiele*" + scale.n, next: next + 1 };
      sum += (n ?? 1) * scale.n;
      top = scale.n;
      j = next + 1;
      any = true;
      weak = false;
      continue;
    }
    if (n !== undefined) { sum += n; j = next; any ||= true; }
    break;
  }
  return any ? { key: text(sum), weak, next: j } : null;
}

// Słowa wiersza albo zdania małymi literami, z położeniem. Fragmenty w „skip” należą już do innego sygnału.
function scan(raw, skip) {
  // Miara po słowie liczby jest końcem dłuższej liczby, np. „sto dwadzieścia dni”. Wtedy czytamy całość.
  let plain = raw;
  if (skip) for (const m of raw.matchAll(skip)) {
    const before = /(\p{L}+) +$/u.exec(raw.slice(Math.max(0, m.index - 40), m.index))?.[1].toLowerCase();
    if (before && (value.has(before) || scales.has(before))) continue;
    plain = plain.slice(0, m.index) + "¦".repeat(m[0].length) + plain.slice(m.index + m[0].length);
  }
  const lower = plain.toLowerCase();
  const tokens = Array.from(lower.matchAll(/\p{L}+|\d+|[^\s\p{L}\d]/gu));
  return { lower, words: tokens.map(m => m[0]), starts: tokens.map(m => m.index) };
}

// Liczebnik nieokreślony też stoi przy jednostce: „kilka kilogramów” to nie „kilka gramów”.
const hazyKey = /^kilk\p{L}+(?:\*\d+)?$/u;
function unitOf(hit, i, text, measure) {
  const hazy = hazyKey.test(hit.key);
  if (!measure || !(hazy || /^\d+(?:\.\d+)?$/u.test(hit.key))) return null;
  let end = text.starts[hit.next - 1] + text.words[hit.next - 1].length;
  // Kropka skrótu należy do mnożnika: „pięć tys. zł”.
  if (scales.get(text.words[hit.next - 1])?.short && text.lower[end] === ".") end++;
  // Wyróżnienie samej liczby, np. „**sto** złotych”, nie oddziela jej od jednostki. Taki zapis czyta dopiero zdanie.
  const rest = text.lower.slice(end, end + 60), marks = /^[*_]*/u.exec(rest)[0].length;
  const before = /^\p{L}/u.test(text.words[i - 1] ?? "") ? text.words[i - 1] : "";
  let unit = measure(hazy ? "7" : hit.key, rest.slice(marks), before, hazy);
  if (unit && hazy) unit = { ...unit, key: hit.key + "×" + unit.key.replace("7", "") };
  return unit && { ...unit, marked: marks > 0, at: text.starts[i], size: end + marks + unit.size - text.starts[i] };
}

// Kwoty i procenty słowne jednego wiersza z położeniem: audyt czyta je jak zapis cyfrowy, z kolejnością.
export function wordAmounts(raw, skip, measure) {
  const text = scan(raw, skip), list = [];
  if (text.lower.length !== raw.length) return list;
  for (let i = 0; i < text.words.length;) {
    const hit = /^\p{L}/u.test(text.words[i]) ? read(text.words, i) : null;
    const unit = hit && unitOf(hit, i, text, measure);
    if (unit && !unit.marked) list.push({ id: unit.id, key: unit.key, at: unit.at, size: unit.size, value: hit.key });
    i = hit ? hit.next : i + 1;
  }
  return list;
}

// Kwota słowna przeczytana już w wierszu nie wraca drugi raz jako liczba słowna zdania.
export function dropCaptured(numbers, items) {
  for (const item of items) {
    if (!item.word) continue;
    const far = x => Math.max(0, x.location.line - item.location.line, item.location.line - (x.location.endLine ?? x.location.line));
    const own = numbers.filter(x => (x.unit ? x.value : x.key) === item.word && far(x) <= 2)
      .sort((a, b) => far(a) - far(b) || Boolean(b.unit) - Boolean(a.unit))[0];
    if (own) numbers.splice(numbers.indexOf(own), 1);
  }
}

// Liczby słowne jednego zdania. Fragmenty w „skip” należą już do innego sygnału, np. „czternaście dni”.
// „slot” to zdanie bez liczb i miejsce liczby w zdaniu: po nim widać, że w tym samym zdaniu stoi inna liczba.
// „head” to początek słowa po liczbie: „pięć krzeseł” i „dwa krzesła” liczą to samo. Gdy dwie liczby zdania
// stoją przy tym samym słowie, dochodzi następne: „dwie osoby z zarządu i pięć osób z rady”.
// „measure” rozpoznaje walutę albo procent po liczbie: wtedy klucz obejmuje jednostkę, jak przy zapisie cyfrowym.
export function readNumerals(raw, location, list, skip, measure) {
  const text = scan(raw, skip), { words } = text;
  const found = [], frame = [];
  for (let i = 0; i < words.length;) {
    let hit = /^\p{L}/u.test(words[i]) ? read(words, i) : null;
    if (hit) {
      const stem = k => /^\p{L}{3}/u.test(words[k] ?? "") ? words[k].replace(/ó/gu, "o").slice(0, 4) : "";
      const further = [hit.next + 1, hit.next + 2].map(stem).find(Boolean) ?? "";
      const unit = unitOf(hit, i, text, measure);
      if (unit) hit = { ...hit, value: hit.key, key: unit.id + ":" + unit.key, unit, weak: false };
      found.push([hit, frame.length, stem(hit.next), further]);
      frame.push("#");
      i = hit.next;
      continue;
    }
    if (/^\p{L}/u.test(words[i])) frame.push(words[i]);
    else if (/^\d/u.test(words[i])) frame.push("#");
    i++;
  }
  const sentence = frame.join(" ");
  for (const [hit, slot, noun, further] of found) {
    const shared = noun && found.filter(x => x[2] === noun).length > 1;
    const head = shared ? (further && noun + " " + further) : noun;
    list.push({ key: hit.key, weak: Boolean(hit.weak), location, slot: sentence + "|" + slot, head, unit: hit.unit, value: hit.value });
  }
}

function pairNearest(left, right, same) {
  const candidates = [];
  for (const x of left) for (const y of right)
    if (same(x, y)) candidates.push([Math.abs(x.location.line - y.location.line), x, y]);
  candidates.sort((a, b) => a[0] - b[0]);
  const used = new Set(), pairs = [];
  for (const [, x, y] of candidates) {
    if (used.has(x) || used.has(y)) continue;
    used.add(x);
    used.add(y);
    pairs.push([x, y]);
  }
  return { used, pairs };
}

// Zapisy cyfrowe, których druga wersja nie powtarza. Kolejność nie ma tu znaczenia.
function unmatched(items, ids) {
  const own = items.map(side => side.filter(x => ids.includes(x.id)));
  const { used } = pairNearest(own[0], own[1], (x, y) => x.id === y.id && x.key === y.key);
  return own.map(side => side.filter(x => !used.has(x)));
}

const amount = key => /^-?\d+(?:\.\d+)?/u.exec(key)?.[0];

// Porównuje zbiory liczb słownych obu wersji. „items” to zapisy cyfrowe obu stron:
// cyfra, która tylko zastąpiła słowo o tej samej wartości, znika z dalszego porównania.
export function compareNumerals(before, after, items, changes) {
  // Najpierw to samo zdanie i ta sama liczba. Potem to samo zdanie z inną liczbą: to zmiana,
  // także wtedy, gdy dawna liczba stoi teraz w innym zdaniu („u dwóch” i „u trzech” zamienione miejscami).
  // „pięćset złotych netto”: słowo „netto” należy do kwoty, jak w zapisie „500 zł netto”, i nie jest osobnym sygnałem.
  [before, after].forEach((side, n) => {
    for (const word of side) {
      const tax = /(?:netto|brutto)$/u.exec(word.unit?.key ?? "")?.[0];
      const from = word.location.line, to = word.location.endLine ?? from;
      const own = tax && items[n].find(x => x.id === "ROZLICZENIE" && x.key === tax && x.location.line >= from && x.location.line <= to);
      if (own) items[n].splice(items[n].indexOf(own), 1);
    }
  });
  const kept = pairNearest(before, after, (x, y) => x.slot === y.slot && x.key === y.key).used;
  const open = [before, after].map(side => side.filter(x => !kept.has(x)));
  const changed = pairNearest(open[0], open[1], (x, y) => x.slot === y.slot && x.key !== y.key);
  // Dwie liczby zamienione w jednym zdaniu to jedno zgłoszenie tego zdania.
  const told = new Map();
  const tell = (x, y) => {
    if (told.get(x.location)?.has(y.location)) return;
    told.set(x.location, (told.get(x.location) ?? new Set()).add(y.location));
    changes.push({ id: x.unit?.id ?? y.unit?.id ?? "LICZBA", before: x.location, after: y.location });
  };
  for (const [x, y] of changed.pairs) tell(x, y);
  let loose = open.map(side => side.filter(x => !changed.used.has(x)));
  // Zamiana w zdaniu, w którym zmieniły się też formy słów: „pięć krzeseł i dwa stoły” i „dwa krzesła i pięć stołów”.
  // Wymaga pełnego krzyża: obie liczby stoją przy tych samych słowach co przedtem, tylko odwrotnie.
  const crossed = new Set();
  for (const x1 of loose[0]) for (const y1 of loose[1]) {
    if (crossed.has(x1) || crossed.has(y1) || !x1.head || x1.head !== y1.head || x1.key === y1.key) continue;
    const x2 = loose[0].find(x => x !== x1 && !crossed.has(x) && x.location === x1.location && x.head && x.head !== x1.head && x.key === y1.key);
    const y2 = x2 && loose[1].find(y => y !== y1 && !crossed.has(y) && y.location === y1.location && y.head === x2.head && y.key === x1.key);
    if (!y2) continue;
    for (const x of [x1, x2, y1, y2]) crossed.add(x);
    tell(x1, y1);
  }
  loose = loose.map(side => side.filter(x => !crossed.has(x)));
  const { used } = pairNearest(loose[0], loose[1], (x, y) => x.key === y.key);
  const rest = loose.map(side => side.filter(x => !used.has(x)));
  if (!rest[0].length && !rest[1].length) return;
  const digits = unmatched(items, ["LICZBA"]);
  const measured = unmatched(items, ["KWOTA", "MIARA", "PROCENT"]);
  for (const side of [0, 1]) {
    const other = 1 - side;
    rest[side] = rest[side].filter(word => {
      const near = (a, b) => Math.abs(a.location.line - word.location.line) - Math.abs(b.location.line - word.location.line);
      // Kwota albo procent słownie wobec tej samej wartości cyframi, np. „sto złotych” i „100 zł”.
      const same = word.unit && measured[other].filter(x => x.id === word.unit.id && x.key === word.unit.key).sort(near)[0];
      if (same) {
        measured[other].splice(measured[other].indexOf(same), 1);
        items[other].splice(items[other].indexOf(same), 1);
        return false;
      }
      if (word.unit) return true;
      const digit = digits[other].filter(x => x.key === word.key).sort(near)[0];
      if (digit) {
        digits[other].splice(digits[other].indexOf(digit), 1);
        items[other].splice(items[other].indexOf(digit), 1);
        return false;
      }
      // Ułamek słowny wobec zapisu z kreską, np. „dwie trzecie” i „2/3”: dwie sąsiednie liczby dają tę samą wartość.
      const slash = digits[other].flatMap(x => digits[other].filter(y => y.location.line === x.location.line
        && y.location.column === x.location.column + x.location.frag.length + 1
        && [text(Number(x.key) / Number(y.key)), x.key + "/" + y.key].includes(word.key)).map(y => [x, y])).sort((a, b) => near(a[0], b[0]))[0];
      if (slash) {
        for (const x of slash) {
          digits[other].splice(digits[other].indexOf(x), 1);
          items[other].splice(items[other].indexOf(x), 1);
        }
        return false;
      }
      // Słowo zastąpiono liczbą z jednostką, np. „sto procent” i „100%”. Wskazuje to już sygnał tej jednostki.
      const unit = measured[other].filter(x => amount(x.key) === word.key
        || (x.id === "PROCENT" && text(Number(amount(x.key)) / 100) === word.key)).sort(near)[0];
      if (unit) measured[other].splice(measured[other].indexOf(unit), 1);
      return !unit && !word.weak;
    });
  }
  const paired = Math.min(rest[0].length, rest[1].length);
  for (let i = 0; i < paired; i++) tell(rest[0][i], rest[1][i]);
  // Słowo zastąpiono inną liczbą zapisaną cyframi, np. „pięć osób” i „6 osób”. To jedna zmiana, nie dwie.
  for (const side of [0, 1]) for (const word of rest[side].slice(paired)) {
    const other = 1 - side;
    const near = (a, b) => Math.abs(a.location.line - word.location.line) - Math.abs(b.location.line - word.location.line);
    // Kwota słowna szuka najpierw kwoty cyframi: „sto złotych” i „200 zł” to jedna zmiana kwoty.
    const pool = word.unit ? [measured[other].filter(x => x.id === word.unit.id), measured[other], digits[other]] : [digits[other]];
    const digit = pool.find(list => list.length)?.sort(near)[0];
    if (digit) {
      for (const list of [digits[other], measured[other], items[other]]) if (list.includes(digit)) list.splice(list.indexOf(digit), 1);
    }
    const pair = [word.location, digit?.location ?? null];
    changes.push({ id: word.unit?.id ?? "LICZBA", before: pair[side], after: pair[other] });
  }
}
