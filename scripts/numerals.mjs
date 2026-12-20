// Liczby zapisane słownie. Zmiana „dwóch” na „trzech” albo „połowy” na „jedną trzecią”
// zmienia fakt tak samo jak zmiana cyfry. Zamiana słowa na cyfrę o tej samej wartości go nie zmienia.
import { spokenHour } from "./clock.mjs";
import { romanPlaces } from "./dates.mjs";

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

// Liczebniki porządkowe: „drugi etap”, „piątego maja”, „o ósmej”. Cyfra z drugiej wersji („2. etap”, „etap 2”) ma tę samą wartość.
const ranks = [["pierwsz", 1], ["czwart", 4], ["piąt", 5], ["szóst", 6], ["siódm", 7], ["ósm", 8], ["dziewiąt", 9], ["dziesiąt", 10],
  ["jedenast", 11], ["dwunast", 12], ["trzynast", 13], ["czternast", 14], ["piętnast", 15], ["szesnast", 16], ["siedemnast", 17],
  ["osiemnast", 18], ["dziewiętnast", 19], ["dwudziest", 20], ["trzydziest", 30], ["czterdziest", 40], ["pięćdziesiąt", 50],
  ["sześćdziesiąt", 60], ["siedemdziesiąt", 70], ["osiemdziesiąt", 80], ["dziewięćdziesiąt", 90], ["setn", 100], ["dwusetn", 200],
  ["trzechsetn", 300], ["czterechsetn", 400], ["pięćsetn", 500], ["tysięczn", 1000]];
const rank = new RegExp("^(?:(" + ranks.map(x => x[0]).join("|") + ")(y|a|e|ego|ej|emu|ą|ym|ych|ymi)|(drug)(i|a|ie|iego|iej|iemu|ą|im|ich|imi)"
  + "|(trzec)(i|ia|ie|iego|iej|iemu|ią|im|ich|imi))$", "u");
const rankOf = new Map([...ranks, ["drug", 2], ["trzec", 3]]);
// Początki słów porządkowych dla szybkiego sita wiersza.
export const ordinalStems = [...rankOf.keys()].join("|");
export function rankWord(word) {
  const found = word && rank.exec(word);
  return found ? { n: rankOf.get(found[1] ?? found[3] ?? found[5]), end: (found[2] ?? found[4] ?? found[6]).replace(/^i(?=[aeą])/u, "").replace(/^i/u, "y") } : null;
}
// „Osoby trzecie” i „państwa trzecie” to nazwy, nie numery.
const thirdParty = /^(?:os[oó]b|stron|państw|kraj|podmiot|rzesz|sektor|świat)/u;
// Liczebnik porządkowy od pozycji i. „base” to liczebnik główny przed nim: „sto dwudziesty piąty”, „dwa tysiące piątego”.
function ordinal(words, i, base = 0) {
  const head = rankWord(words[i]);
  if (!head) return null;
  let n = head.n, j = i + 1;
  const unit = n >= 20 && n < 100 ? rankWord(words[j]) : null;
  if (unit && unit.n < 10 && unit.end === head.end) { n += unit.n; j++; }
  // „Pierwszej pozycji z powyższej listy” ocenia osobny sygnał zakresu wyliczenia.
  let after = j;
  while (/^[*_]$/u.test(words[after] ?? "")) after++;
  if (/^pozycj/u.test(words[after] ?? "")) return null;
  if (base) {
    // „Sto pierwszych osób” to pierwsza setka osób, nie osoba sto pierwsza.
    if (!(n < 100 ? base % 100 === 0 : n < 1000 && base % 1000 === 0) || (n === 1 && /^(?:ych|ymi|e)$/u.test(head.end))) return null;
  } else if (j === i + 1) {
    // „Pierwszych sto osób” i „sto pierwszych osób”: przymiotnik przy liczbie, nie osobny numer.
    if (n === 1 && /^(?:ych|ymi|e)$/u.test(head.end) && [words[i - 1], words[i + 1]].some(w => value.has(w) || /^\d/u.test(w ?? ""))) return null;
    // „Po pierwsze”, „po drugie” porządkują wywód.
    if (words[i - 1] === "po" && head.end === "e") return null;
    if (n === 3 && (thirdParty.test(words[i - 1] ?? "") || thirdParty.test(words[i + 1] ?? ""))) return null;
  }
  // „Pierwszy” i „drugi” bywają zwykłymi słowami („z drugiej strony”), dlatego same nie dają sygnału, jak „jeden”.
  return { key: base + n + ".", digit: String(base + n), weak: !base && n <= 2, next: j, ord: base + n, form: head.end };
}
// Liczba rzymska od II do XXXIX, np. „II kwartał”. Pojedyncza litera bywa spójnikiem albo oznaczeniem.
const romanForm = /^(?=[IVX]{2,})X{0,3}(?:IX|IV|V?I{0,3})$/u;
const romanValue = { I: 1, V: 5, X: 10 };
function roman(word) {
  if (!romanForm.test(word) || word === "XXX") return null;
  let n = 0;
  for (let k = 0; k < word.length; k++) {
    const now = romanValue[word[k]], next = romanValue[word[k + 1]] ?? 0;
    n += now < next ? -now : now;
  }
  return n;
}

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
  const ranked = ordinal(words, i);
  if (ranked) return ranked;
  let sum = 0, j = i, top = Infinity, weak = false, any = false;
  for (;;) {
    let n, next = j;
    const whole = cardinal(words, j);
    if (whole) [n, next] = whole;
    else if (parts.has(words[j])) { n = parts.get(words[j]); next = j + 1; }
    else if (one.has(words[j]) && !any) { n = 1; next = j + 1; weak = true; }
    // „Jedna trzecia” to ułamek, „jedna drugiej” już nie. „Sto piąta” to numer 105, nie ułamek.
    const lone = weak && n === 1 ? /(?:a|ą|ej)$/u.exec(words[j])?.[0] : null;
    const d = n !== undefined && !any ? shareOf.get(share.exec(words[next] ?? "")?.[1]) : undefined;
    if (d !== undefined && (!weak || n !== 1 || (lone && words[next].endsWith(lone))) && !(n >= 100 && n % 100 === 0 && d < 100)) {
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
  if (any && sum >= 100 && Number.isInteger(sum)) {
    const tail = ordinal(words, j, sum);
    if (tail) return tail;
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
  return { lower, words: tokens.map(m => m[0]), starts: tokens.map(m => m.index), plain, months: romanPlaces(raw) };
}

// Słowo liczby albo liczba rzymska od pozycji i.
function readAt(text, i) {
  const word = text.words[i];
  if (!/^\p{L}/u.test(word)) return null;
  const hit = read(text.words, i);
  if (hit || word.length > 6 || !/^[ivx]+$/u.test(word)) return hit;
  const at = text.starts[i], written = text.plain.slice(at, at + word.length);
  // „15 III 2026 r.” i „za III 2026 r.”: miesiąc, a nie liczba.
  if (text.months.has(at)) return null;
  // Liczba rzymska w oznaczeniu, np. „DK/IV/25”, należy do sygnału oznaczenia dokumentu.
  if (!/^(?:|[\s(„])$/u.test(text.plain[at - 1] ?? "") || !/^(?:|[\s.,;:)!?”])$/u.test(text.plain[at + word.length] ?? "")) return null;
  // Pojedyncza litera („I kwartał”, „rozdział V”) bywa spójnikiem albo oznaczeniem, dlatego sama nie daje sygnału.
  if (word.length === 1) {
    const inside = i > 0 && written === word.toUpperCase() && /^\p{L}/u.test(text.words[i - 1]) && /^\p{L}/u.test(text.words[i + 1] ?? "");
    return inside ? { key: romanValue[written] + ".", digit: String(romanValue[written]), weak: true, next: i + 1, ord: romanValue[written], roman: true } : null;
  }
  const n = roman(written);
  // „II.” na początku wiersza to numer punktu, jak „2.”.
  if (!n || (i === 0 && /^[.)]$/u.test(text.words[1] ?? ""))) return null;
  return { key: n + ".", digit: String(n), next: i + 1, ord: n, roman: true };
}

const two = n => String(n).padStart(2, "0");
// Po godzinie słownie stoi zwykle pora dnia, spójnik albo koniec zdania. „O drugiej stronie” to nie godzina.
const afterHour = new Set("rano wieczorem nocą po przed w nad czasu i a oraz lub albo do zaś".split(" "));
const hourLead = /^(?:o|do|od|po|przed|na|około)$/u;
// Godzina słownie: „o ósmej”, „o godzinie ósmej trzydzieści”, „o czwartej po południu”.
function hourOf(hit, i, text) {
  const { words, starts } = text;
  if (hit.roman || hit.ord > 24 || !/^(?:ej|ą|a)$/u.test(hit.form)) return null;
  const prev = words[i - 1] === "." && words[i - 2] === "godz" ? "godz" : words[i - 1] ?? "";
  const named = /^godz(?:in(?:a|y|ie|ę|ą))?$/u.test(prev);
  const sure = named || (prev === "o" && hit.form === "ej");
  if (!sure && !hourLead.test(prev)) return null;
  const minutes = cardinal(words, hit.next);
  const tries = minutes && Number.isInteger(minutes[0]) && minutes[0] < 60 ? [minutes, [0, hit.next]] : [[0, hit.next]];
  for (const [m, k] of tries) {
    const after = words[k], clock = spokenHour(hit.ord, words.slice(k, k + 4).join(" "), words.slice(Math.max(0, i - 6), words[i - 2] === "." ? i - 2 : i - 1).join(" ").replace(/ (?:o|od|do|po|przed|na|około)$/u, ""));
    if (!sure && clock === null) continue;
    if (!named && after !== undefined && /^[\p{L}\d]/u.test(after) && !afterHour.has(after)) continue;
    return { id: "GODZINA", key: two(clock ?? hit.ord) + ":" + two(m), marked: false, at: starts[i], size: starts[k - 1] + words[k - 1].length - starts[i], next: k };
  }
  return null;
}

// Liczebnik nieokreślony też stoi przy jednostce: „kilka kilogramów” to nie „kilka gramów”.
const hazyKey = /^kilk\p{L}+(?:\*\d+)?$/u;
function unitOf(hit, i, text, measure) {
  if (hit.ord) {
    const hour = hourOf(hit, i, text);
    if (hour || hit.roman || !measure) return hour;
    // Data słownie: „piątego maja” i „5 maja”.
    const end = text.starts[hit.next - 1] + text.words[hit.next - 1].length;
    const day = measure(hit.digit, text.lower.slice(end, end + 40), "", false, true);
    return day && { ...day, marked: false, at: text.starts[i], size: end + day.size - text.starts[i] };
  }
  const hazy = hazyKey.test(hit.key);
  if (!measure || !(hazy || /^\d+(?:\.\d+)?$/u.test(hit.key))) return null;
  let end = text.starts[hit.next - 1] + text.words[hit.next - 1].length;
  // Kropka skrótu należy do mnożnika: „pięć tys. zł”.
  if (scales.get(text.words[hit.next - 1])?.short && text.lower[end] === ".") end++;
  // Wyróżnienie samej liczby, np. „**sto** złotych”, nie oddziela jej od jednostki. Taki zapis czyta dopiero zdanie.
  const rest = text.lower.slice(end, end + 60), marks = /^[*_]*/u.exec(rest)[0].length;
  const before = /^\p{L}/u.test(text.words[i - 1] ?? "") ? text.words[i - 1] : "";
  let unit = measure(hazy ? "7" : hit.key, rest.slice(marks), before, hazy);
  // „-kilka stopni” to zapis „kilku stopni mrozu” i „minus kilku stopni”, więc znak zostaje w kluczu.
  const sign = hazy && text.lower[text.starts[i] - 1] === "-" && !/[\p{L}\d]/u.test(text.lower[text.starts[i] - 2] ?? "") ? "-" : "";
  if (unit && hazy) unit = { ...unit, key: sign + hit.key + "×" + unit.key.replace("7", "") };
  return unit && { ...unit, marked: marks > 0, at: text.starts[i], size: end + marks + unit.size - text.starts[i] };
}

// „Zwrócić się do trzech firm” i „zależeć od dwóch czynników”: przyimek należy do czasownika albo rzeczownika i nie
// wyznacza granicy. Lista ma tylko wyrazy, przy których „do” albo „od” nie może być limitem. „Wysłać”, „zgłosić”,
// „dodać” czy „wejść” na niej nie ma, bo „można zgłosić do trzech osób” i „może wejść do pięciu osób” są limitem.
// Przy jednostce („do pięciu dni”) granica zostaje zawsze: „należy do 14 dni odesłać”, „dochodzi do trzech tygodni”.
const rection = {
  do: {
    near: /^(?:należ|dostęp|praw(?:o|a|em)$|podobn|stosunku$|porównaniu$|odniesieniu$|nawiązaniu$)/u,
    verb: /^(?:doszł|doszl|dojdzie$|dojdą$|dojść$|przystąp|przystęp|doprowadz|zadzwo[nń]|dzwo[nń]|nawiąz|przekon|zachęc|zmusz)/u,
    self: /^(?:zwróc|zwrac|zgłos|zgłasz|zapis|odnos|odnies|odwoł|dostosow|przyłącz|przyczyn|przyzn|stosuj|zastosow)/u,
  },
  od: {
    near: /^(?:niezależ)/u,
    verb: /^(?:zależ|uzależ|odstąp|odstęp|pochodz|odejm|odję|oddziel|odróżn|odbieg|uciek|uwoln|stroni|usłysz|zwolni|zwalni)/u,
    self: /^(?:różni|dowiedz|odwróc)/u,
  },
};
// Wyraz rządzący stoi tuż przed przyimkiem albo najdalej trzy słowa wcześniej w tym samym członie zdania.
export function governed(limit, before) {
  const rule = rection[limit.toLowerCase()];
  const clause = before.toLowerCase().slice(-60).split(/[,.;:!?()–—]/u).at(-1).match(/\p{L}+/gu);
  // „Do egzaminu przystąpiło do trzydziestu osób”: czasownik ma już swój przyimek, więc drugi jest granicą.
  if (!rule || !clause || clause.includes(limit.toLowerCase())) return false;
  const words = clause.slice(-3);
  return rule.near.test(words.at(-1)) || words.some(word => rule.verb.test(word))
    || (words.includes("się") && words.some(word => rule.self.test(word)));
}

// Pierwsze słowo okresu, np. „pięciu” w „pięciu dni”, jest liczbą słownie, a nie numerem porządkowym.
function limited(word) {
  const hit = word && read([word], 0);
  return Boolean(hit && !hit.ord);
}

// Słowo liczby, przed którym „od” i „do” dają granicę także bez jednostki: nie „jeden” i nie numer porządkowy.
export function countWord(word) {
  const hit = word && read([word.toLowerCase()], 0);
  return Boolean(hit && !hit.ord && !hit.weak);
}

// „Jeden” w dowolnej formie: przed jednostką znaczy 1, bez niej bywa zwykłym słowem.
export function oneWord(word) {
  return one.has(word.toLowerCase());
}

// Liczebnik nieokreślony w formie podstawowej: „kilku” i „paru” to „kilka”.
export function hazyWord(word) {
  return vague.get(word.toLowerCase()) ?? null;
}

// Kwoty i procenty słowne jednego wiersza z położeniem: audyt czyta je jak zapis cyfrowy, z kolejnością.
export function wordAmounts(raw, skip, measure, lead = "") {
  const text = scan(raw, skip), list = [];
  if (text.lower.length !== raw.length) return list;
  for (let i = 0; i < text.words.length;) {
    const hit = readAt(text, i);
    const unit = hit && unitOf(hit, i, text, measure);
    // „Do piątego dnia” i „do 5. dnia”: słowo „do” przed numerem jest granicą jak przed cyfrą.
    if (hit?.ord && !hit.roman && /^(?:od|do)$/u.test(text.words[i - 1] ?? "")
      && /^(?:ego|ej)$/u.test(hit.form) && (unit || hit.ord >= 3 || (hit.form === "ej" && !/^\p{L}/u.test(text.words[hit.next] ?? ""))))
      list.push({ id: "GRANICA", key: text.words[i - 1], at: text.starts[i - 1], size: 2 });
    // „Do pięciu dni” i „do 5 dni”: „od” i „do” tuż przed liczbą słownie są granicą jak przed cyfrą.
    // Samo „jeden” bez jednostki bywa zwykłym słowem („do jednego z nich”) i granicy nie daje.
    // Okres przeczytany wcześniej („pięciu dni”) jest tu zasłonięty, dlatego jego pierwsze słowo bierzemy z wiersza.
    else if (/^(?:od|do)$/u.test(text.words[i - 1] ?? "") && /^ +$/u.test(text.lower.slice(text.starts[i - 1] + 2, text.starts[i]))
      && (hit ? !hit.ord && (unit || (!hit.weak && !governed(text.words[i - 1], lead + text.lower.slice(0, text.starts[i - 1]))))
        : text.words[i] === "¦" && limited(/^\p{L}+/u.exec(raw.slice(text.starts[i]).toLowerCase())?.[0])))
      list.push({ id: "GRANICA", key: text.words[i - 1], at: text.starts[i - 1], size: 2 });
    // Numer okresu po „pierwszy” i „drugi” zostaje liczbą słowną zdania: porównanie zdań paruje go z zapisem cyfrowym.
    if (unit && !unit.marked && !(unit.turn && hit.weak)) list.push({ id: unit.id, key: unit.key, at: unit.at, size: unit.size, value: hit.key });
    i = hit ? unit?.next ?? hit.next : i + 1;
  }
  return list;
}

// Położenie i klucz każdej liczby słownej, samej albo z jednostką. „Jeden”, „oba” i numery porządkowe bez okresu zostają słowami.
export function wordValues(raw, skip, measure) {
  const text = scan(raw, skip), list = [];
  if (text.lower.length !== raw.length) return list;
  for (let i = 0; i < text.words.length;) {
    const hit = readAt(text, i);
    const unit = hit && unitOf(hit, i, text, measure);
    if (unit && !(unit.turn && hit.weak)) list.push({ id: unit.id, key: unit.key, at: unit.at, size: unit.size });
    else if (hit && !hit.weak && !hit.ord)
      list.push({ id: "LICZBA", key: hit.key, at: text.starts[i], size: text.starts[hit.next - 1] + text.words[hit.next - 1].length - text.starts[i] });
    i = hit ? unit?.next ?? hit.next : i + 1;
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
  const found = [], frame = [], order = new Map();
  for (let i = 0; i < words.length;) {
    let hit = readAt(text, i);
    if (hit) {
      // „O ósmej” bez pewności, że to godzina: w drugiej wersji może jej odpowiadać „8:00”.
      if (hit.ord <= 24 && !hit.roman && /^(?:ej|ą)$/u.test(hit.form) && hourLead.test(words[i - 1] ?? "")) hit.hour = two(hit.ord) + ":00";
      const stem = k => /^\p{L}{3}/u.test(words[k] ?? "") ? words[k].replace(/ó/gu, "o").slice(0, 4) : "";
      const further = [hit.next + 1, hit.next + 2].map(stem).find(Boolean) ?? "";
      const unit = unitOf(hit, i, text, measure);
      // „Pierwszy dzień” i „drugi rok” to numer okresu, ale samo ich zniknięcie nie jest zmianą, jak przy „pierwszy” bez okresu.
      if (unit) hit = { ...hit, value: hit.key, key: unit.id + ":" + unit.key, unit, weak: Boolean(unit.turn && hit.weak), next: unit.next ?? hit.next };
      hit.prev = stem(i - 1);
      found.push([hit, frame.length, stem(hit.next), further]);
      if (hit.ord) order.set(frame.length, hit.ord + ".");
      frame.push("#");
      i = hit.next;
      continue;
    }
    if (/^\p{L}/u.test(words[i])) frame.push(words[i]);
    else if (/^\d/u.test(words[i])) frame.push("#");
    i++;
  }
  // Numer porządkowy wyróżnia zdanie dla pozostałych liczb: „w pierwszej turze siedmiu” i „w drugiej turze ośmiu”
  // to dwa różne miejsca, więc zamiana „siedmiu” z „ośmiu” między nimi jest zmianą.
  const bare = frame.join(" ");
  for (const [hit, slot, noun, further] of found) {
    const sentence = frame.map((word, k) => k !== slot && order.get(k) || word).join(" ");
    const shared = noun && found.filter(x => x[2] === noun).length > 1;
    const head = shared ? (further && noun + " " + further) : noun;
    list.push({ key: hit.key, weak: Boolean(hit.weak), location, slot: sentence + "|" + slot, head, unit: hit.unit, value: hit.value, digit: hit.digit, hour: hit.hour,
      place: bare + "|" + slot, beside: hit.digit ? [hit.prev, noun].filter(x => x && !filler.has(x)) : undefined });
  }
}

// Słowa, które stoją przy każdej liczbie i nie mówią, co ona numeruje.
const filler = new Set("nie się dla pod nad bez prze oraz lub albo jest był była było były są ten tej tego tym też już jak ale czy przy poza wraz tylk okoł".split(" "));
const beginning = word => word.toLowerCase().replace(/ó/gu, "o").slice(0, 4);

// Czy cyfra stoi przy tym samym słowie co liczebnik porządkowy: „w drugim kwartale” i „w 2. kwartale”, „trzeci etap” i „etap 3”.
// Zwraca null, gdy nie da się tego ustalić.
function sameNeighbour(word, digit, rows) {
  const row = rows?.[digit.location.line - 1];
  if (row === undefined || !word.beside?.length) return null;
  const chars = [...row], at = digit.location.column - 1, size = [...digit.location.frag].length;
  if (chars.slice(at, at + size).join("") !== digit.location.frag) return null;
  const next = /^\.?[ \u00a0]+(\p{L}{3,})/u.exec(chars.slice(at + size).join(""))?.[1];
  const prev = /(\p{L}{3,})[ \u00a0]+(?:nr[ \u00a0]+)?$/u.exec(chars.slice(0, at).join(""))?.[1];
  const around = [prev, next].filter(Boolean).map(beginning).filter(x => !filler.has(x));
  return around.length ? around.some(x => word.beside.includes(x)) : null;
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
export function compareNumerals(before, after, items, changes, rows) {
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
  // Godzina słownie wobec samej liczby: „o dziesiątej rano” i „o 10 rano”.
  if (items.some(side => side.some(x => x.word && x.id === "GODZINA"))) {
    const hours = unmatched(items, ["GODZINA"]), plain = unmatched(items, ["LICZBA"]);
    for (const side of [0, 1]) for (const x of hours[side]) {
      const hour = x.word && /^(\d\d):00$/u.exec(x.key);
      const digit = hour && plain[1 - side].filter(d => d.key === String(Number(hour[1])))
        .sort((a, b) => Math.abs(a.location.line - x.location.line) - Math.abs(b.location.line - x.location.line))[0];
      if (!digit) continue;
      plain[1 - side].splice(plain[1 - side].indexOf(digit), 1);
      items[side].splice(items[side].indexOf(x), 1);
      items[1 - side].splice(items[1 - side].indexOf(digit), 1);
    }
  }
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
  // Dwa numery zamienione miejscami w jednym zdaniu: „biuro na piątym piętrze, a magazyn na drugim”.
  for (const x1 of loose[0]) for (const y1 of loose[1]) {
    if (crossed.has(x1) || crossed.has(y1) || x1.place !== y1.place || x1.key === y1.key) continue;
    const x2 = loose[0].find(x => x !== x1 && !crossed.has(x) && x.location === x1.location && x.key === y1.key);
    const y2 = x2 && loose[1].find(y => y !== y1 && !crossed.has(y) && y.location === y1.location && y.place === x2.place && y.key === x1.key);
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
  // Data albo godzina słownie wobec zapisu cyfrowego: „piątego maja” i „5 maja”, „o ósmej” i „8:00”.
  const dated = unmatched(items, ["DATA", "GODZINA"]);
  const timed = word => ["DATA", "GODZINA"].includes(word.unit?.id);
  const drop = (side, x) => {
    for (const list of [digits[side], measured[side], dated[side], items[side]]) if (list.includes(x)) list.splice(list.indexOf(x), 1);
  };
  for (const side of [0, 1]) {
    const other = 1 - side;
    // Liczebnik główny wybiera cyfrę przed porządkowym: „u dwóch osób” i „u 2 osób” to pewniejsza para niż „w drugim kwartale” i „2”.
    const gone = new Set();
    for (const word of [...rest[side].filter(x => !x.digit), ...rest[side].filter(x => x.digit)]) if (!keep(word)) gone.add(word);
    rest[side] = rest[side].filter(word => !gone.has(word));
    function keep(word) {
      const near = (a, b) => Math.abs(a.location.line - word.location.line) - Math.abs(b.location.line - word.location.line);
      // Kwota albo procent słownie wobec tej samej wartości cyframi, np. „sto złotych” i „100 zł”.
      const same = word.unit && (timed(word) ? dated : word.unit.id === "LICZBA" ? digits : measured)[other].filter(x => x.id === word.unit.id && x.key === word.unit.key).sort(near)[0];
      if (same) {
        drop(other, same);
        return false;
      }
      // Numer okresu bez pary: gdy druga wersja ma inny numer okresu, to zmiana. Dalej jak zwykły numer słownie.
      if (word.unit?.turn && (rest[other].some(x => x.unit?.turn) || digits[other].some(x => x.key.startsWith("nr")))) return true;
      if (word.unit && !word.unit.turn) return true;
      const clock = word.hour && dated[other].filter(x => x.id === "GODZINA" && x.key === word.hour).sort(near)[0];
      if (clock) {
        drop(other, clock);
        return false;
      }
      // Rok słownie wobec zapisu „1999 roku”, który czyta sygnał MIARA.
      const year = word.digit?.length > 2 && measured[other].filter(x => x.id === "MIARA"
        && new RegExp("^" + word.digit + " +(?:rok\\p{L}*|r\\.?)$", "iu").test(x.location.frag)).sort(near)[0];
      if (year) {
        drop(other, year);
        return false;
      }
      // Numer słownie i cyfra o tej samej wartości to ten sam numer, gdy stoją przy tym samym słowie, a bez takiej
      // wskazówki tylko w pobliżu: „w drugim kwartale” nie tłumaczy cyfry „2” dopisanej przy innym słowie.
      const digit = digits[other].filter(x => {
        if (x.key !== (word.digit ?? word.key)) return false;
        if (!word.digit) return true;
        return sameNeighbour(word, x, rows?.[other]) ?? Math.abs(x.location.line - word.location.line) <= 6;
      }).sort(near)[0];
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
    }
  }
  const paired = Math.min(rest[0].length, rest[1].length);
  for (let i = 0; i < paired; i++) tell(rest[0][i], rest[1][i]);
  // Słowo zastąpiono inną liczbą zapisaną cyframi, np. „pięć osób” i „6 osób”. To jedna zmiana, nie dwie.
  for (const side of [0, 1]) for (const word of rest[side].slice(paired)) {
    const other = 1 - side;
    const near = (a, b) => Math.abs(a.location.line - word.location.line) - Math.abs(b.location.line - word.location.line);
    // Kwota słowna szuka najpierw kwoty cyframi: „sto złotych” i „200 zł” to jedna zmiana kwoty.
    const pool = timed(word) ? [dated[other].filter(x => x.id === word.unit.id)]
      : word.unit && !word.unit.turn ? [measured[other].filter(x => x.id === word.unit.id), measured[other], digits[other]]
      : word.hour ? [dated[other].filter(x => x.id === "GODZINA"), digits[other]] : [digits[other]];
    const digit = pool.find(list => list.length)?.sort(near)[0];
    if (digit) drop(other, digit);
    const pair = [word.location, digit?.location ?? null];
    changes.push({ id: word.unit?.id ?? (digit?.id === "GODZINA" ? "GODZINA" : "LICZBA"), before: pair[side], after: pair[other] });
  }
}
