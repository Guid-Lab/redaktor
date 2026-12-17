// Miesiąc zapisany liczbą rzymską albo cyframi: „15 III 2026 r.”, „za III 2026 r.”, „za 03.2026 r.”, „za 03/2026”.
// Sama liczba rzymska przy innym słowie („II kwartał 2026 r.”, „tom III”) zostaje liczbą.
const names = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
export const romanMonth = (text) => names.indexOf(text.toUpperCase()) + 1;

// Wzorce małymi literami: czytniki dat pracują na takim tekście albo nie rozróżniają wielkości liter.
const digit = "(?:i{1,3}|i[vx]|vi{0,3}|xi{0,2})", year = "(?:1\\d|20)\\d\\d";
// Pojedyncze „i” bywa spójnikiem, dlatego przed rokiem bez „r.” nie jest miesiącem.
const full = digit + "[ .](?:(?<!\\d i.)|(?=" + year + " *r))" + year + "(?!\\d)";
const link = "(?: *[–—-] *| do |,? i |,? oraz |,? lub |, )";
// „Od 15 III do 3 IV 2026 r.”: rok stoi raz, przy ostatnim dniu. Wzorzec wchodzi do wspólnego wzorca audytu, więc ma być krótki.
const tail = "[ .](?:(?<!\\d i.)|(?=" + year + " *r))" + year + "(?!\\d)";
export const romanDate = "\\d{1,2}[ .]" + digit + "(?:" + tail + "|(?=(?:" + link + "\\d{1,2} " + digit + ")+" + tail + "))";
export const romanDay = "(?<romanDay>\\d{1,2})[ .](?:(?<romanMonth>" + digit + ")[ .](?:(?<!\\d i.)|(?=" + year + " *r))(?<romanYear>" + year + ")(?!\\d)(?: *(?:r\\.|roku(?![\\p{L}\\p{N}_])))?"
  + "|(?<romanOnly>" + digit + ")(?=(?:" + link + "\\d{1,2} " + digit + ")*" + link + "\\d{1,2} " + full + "))";

const upper = "(?:XI{0,2}|IX|IV|VI{0,3}|I{1,3})", after = "(?= +(?:19|20)\\d\\d *(?:r(?![\\p{L}\\p{N}])|rok))";
// „Za I i II 2026 r.”
const more = "(?:, | i | oraz )";
const romanHint = new RegExp(upper + after, "u");
const romans = new RegExp("(?<![\\p{L}\\p{N}_.–—-])(?<!\\d *)(?:(?<first>" + upper + ")(?:(?= ?[-–—] ?(?<last>" + upper + ")" + after + ")|(?<=(?<![\\p{L}])[Oo]d[ *_]+" + upper + ")(?=[ *_]+do[ *_]+(?<end>" + upper + ")" + after + "))|(?<=(?<![\\p{L}])(?:[Zz]a|[Ww]e?|[Oo]d|[Dd]o|[Zz]|[Pp]o|[Pp]rzed)[ *_]+(?:" + upper + more + ")*)" + upper + "(?=(?:" + more + upper + ")*" + after + "))", "gu");
// „Za 03.2026 r.” i „od 3/2026”. Bez przyimka taki zapis bywa numerem faktury albo wersji.
const digital = "(?:0?[1-9]|1[0-2])";
const digitalHint = /\d[./](?:19|20)\d\d(?!\d)/u;
const digitals = new RegExp("(?<=(?<![\\p{L}\\p{N}_])(?:za|we?|od|do|po|przed|okres|miesiąc\\p{L}*)[ *_]+(?:" + digital + "[./](?:19|20)\\d\\d(?: ?r\\.)?" + more + ")*)(?:(?<first>" + digital + ")(?= ?[-–—] ?" + digital + "[./](?:19|20)\\d\\d(?!\\d))|(?<=[ *_])" + digital + "(?=[./](?:19|20)\\d\\d(?!\\d|[./-]\\d)))", "giu");
// Wiersz zaczyna się od miesiąca, którego przyimek albo poprzedni miesiąc został w wierszu wyżej.
const opening = new RegExp("^\\s*(?:(?:i|oraz|do) )?(?:" + upper + "|" + digital + "[./])(?![\\p{L}])", "u");
export const startsWithMonthNumber = (text) => opening.test(text);
export const hasMonthNumber = (text) => romanHint.test(text) || digitalHint.test(text);

// Miejsca miesięcy zapisanych liczbą, bez numeru dnia. „Year” to rok po kropce, który czytnik liczb złączyłby z miesiącem.
export function monthNumbers(text) {
  const found = [];
  if (romanHint.test(text)) for (const m of text.matchAll(romans)) {
    const { first, last, end } = m.groups, word = first ?? m[0];
    found.push({ word, index: m.index, month: names.indexOf(word) });
    if (last ?? end) found.push({ word: last ?? end, index: text.indexOf(last ?? end, m.index + word.length), month: names.indexOf(last ?? end), tail: Boolean(end) });
  }
  if (digitalHint.test(text)) for (const m of text.matchAll(digitals)) {
    const rest = text.slice(m.index + m[0].length);
    const put = (word, index) => found.push({ word, index, month: Number(word) - 1, year: text.slice(index + word.length + 1, index + word.length + 5) });
    if (!m.groups.first) { put(m[0], m.index); continue; }
    const [, gap, last] = /^( ?[-–—] ?)(\d{1,2})/u.exec(rest);
    if (Number(last) <= Number(m[0])) continue;
    found.push({ word: m[0], index: m.index, month: Number(m[0]) - 1 });
    put(last, m.index + m[0].length + gap.length);
  }
  return found.filter((x, i) => found.findIndex((y) => y.index === x.index) === i);
}

const dated = new RegExp("(?<![\\p{L}\\p{N}_.,:/-])" + romanDate, "giu");

// Daty bez roku sprzed końca wiersza, gdy rok stoi w następnym: „15 II, 15 III” i „i 3 IV 2026 r.”.
export function openDates(whole, line) {
  if (!/\d[ .][IVX]/u.test(line)) return [];
  const end = line.trimEnd().length, known = new Set(Array.from(line.matchAll(dated), (m) => m.index));
  return Array.from(whole.matchAll(dated)).filter((m) => m.index + m[0].length <= end && !known.has(m.index));
}

// Czy podział wiersza rozcina datę: „15 III” i „2026 r.”, „15” i „III 2026 r.”, „15 II,” i „15 III 2026 r.”, „za III” i „2026 r.”.
const leading = "(?<!\\p{L})(?:[Zz]a|[Ww]e?|[Oo]d|[Dd]o|[Pp]o|[Pp]rzed)";
const cuts = [
  ["(?:(?<!\\d)\\d{1,2}[ .]|" + leading + " +(?:" + upper + more + ")*)" + upper, "(?:1\\d|20)\\d\\d(?!\\d)"],
  ["(?<!\\d)\\d{1,2}", upper + "(?: |, \\d)"],
  [leading, upper + after],
  ["\\d " + upper + "(?:,| ?[-–—])", "\\d{1,2} " + upper + " "],
  ["\\d " + upper, "[-–—] ?\\d{1,2} " + upper + " "],
].map(([tail, head]) => [new RegExp(tail + "$", "u"), new RegExp("^" + head, "u")]);
export const splitDate = (tail, head) => cuts.some(([left, right]) => right.test(head) && left.test(tail));
// „Od” na końcu wiersza przed „03.2026 r.”.
const numeric = new RegExp("^" + digital + "[./](?:19|20)\\d\\d(?!\\d|[./-]\\d)", "u");
export const startsWithDigitalMonth = (text) => numeric.test(text);

// Miejsca liczb rzymskich, które są miesiącem: czytnik liczb je pomija.
export function romanPlaces(text) {
  const out = new Set();
  if (!/\d[\s.]*[IVX]|[IVX]\s+(?:19|20)\d\d/u.test(text)) return out;
  const line = text.replace(/\s/gu, " ");
  for (const m of line.matchAll(dated)) out.add(m.index + /^\d+[ .]/u.exec(m[0])[0].length);
  for (const x of monthNumbers(line)) if (/^[IVX]/u.test(x.word)) out.add(x.index);
  return out;
}
