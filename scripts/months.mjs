// Miesiące i pory roku bez numeru dnia: „od maja”, „za maj”, „majowy raport”, „latem”, „w okresie letnim”.
// Miesiąc z numerem dnia („15 maja”, „piątego maja”, „3 Maja”) czyta sygnał DATA.
import { ordinalStems } from "./numerals.mjs";

const start = "(?<![\\p{L}\\p{N}_-])", edge = "(?![\\p{L}\\p{N}_])";
// Kolejno: klucz, dopełniacz, pozostałe formy, temat przymiotnika.
const names = [
  ["styczeń", "stycznia", "stycz(?:niu|niem|niowi|nie)", "styczniow"],
  ["luty", "lutego", "lut(?:ym|emu|e)", "lutow"],
  ["marzec", "marca", "marc(?:u|em|owi|e)", "marcow"],
  ["kwiecień", "kwietnia", "kwiet(?:niu|niem|niowi|nie)", "kwietniow"],
  ["maj", "maja", "maj(?:u|em|owi|e)", "majow"],
  ["czerwiec", "czerwca", "czerwc(?:u|em|owi|e)", "czerwcow"],
  ["lipiec", "lipca", "lipc(?:u|em|owi|e)", "lipcow"],
  ["sierpień", "sierpnia", "sierp(?:niu|niem|niowi|nie)", "sierpniow"],
  ["wrzesień", "września", "wrześ(?:niu|niem|niowi|nie)", "wrześniow"],
  ["październik", "października", "październik(?:u|iem|owi|i)", "październikow"],
  ["listopad", "listopada", "listopad(?:zie|em|owi|y)", "listopadow"],
  ["grudzień", "grudnia", "grud(?:niu|niem|niowi|nie)", "grudniow"],
  ["wiosna", "wiosny", "wio(?:snę|sną|śnie)", "wiosenn"],
  ["lato", "lata", "(?:latem|lecie)", "letn"],
  ["jesień", "jesieni", "jesienią", "jesienn"],
  ["zima", "zimy", "zim(?:ę|ą|ie)", "zimow"],
];
const ends = "(?:[yaeąi]|ego|ej|emu|ym|ych|ymi|iego|iej|iemu|im|ich|imi|ia|ie|ią)";
const readers = names.map(([key, genitive, other, adjective]) => ({ key, genitive,
  noun: new RegExp("^(?:" + key + "|" + genitive + "|" + other + ")$", "u"), adjective: new RegExp("^" + adjective + ends + "$", "u") }));
const any = names.map(([key, genitive, other, adjective]) => [key, genitive, other, adjective + ends].join("|")).join("|");
const part = new RegExp(start + "(?:" + any + ")" + edge, "giu");
const hint = /(?:stycz|lut|mar[zc]|kwie[ct]|maj|czerw|lip[ic]|sierp|wrze|paździer|listopad|grud|wio[sś]|lat[oae]|lecie|letn|jesie|zim)/iu;
// Miesiąc blisko początku wiersza może należeć do wyliczenia albo daty z poprzedniego wiersza.
export const opensWithMonth = (text) => hint.test(text.trimStart().slice(0, 40));
export const isMonth = (key) => monthKey.test(key);
const monthKey = new RegExp("^(?:" + names.map(([key]) => key).join("|") + ")", "u");

const lead = "(?:od|do|w|we|z|ze|po|przed|za|na|przez|o|między|pomiędzy|a|i|oraz|lub|albo)";
// „15 maja”, „4, 5 i 6 maja” i „piątego maja” to daty.
const dated = new RegExp("(?:\\d\\.?(?:-?(?:go|ego))?|(?<!\\p{L})(?:" + ordinalStems + ")(?:i?ego|y|i|[yi]m|i?emu))[ *_]+(?:(?:dzień|dni(?:a|u|em))[ *_]+)?$", "iu");
// „Maj” po imieniu i „Maja” na początku zdania to osoby. Wielka litera po przyimku, w nagłówku i przed rokiem jest zwykłą pomyłką.
const capital = new RegExp("(?:^|[.!?:;|•–—\"„”()#>*_-])[\\p{Zs}*_]*$", "u");
const afterLead = new RegExp("(?<![\\p{L}\\p{N}])(?:" + lead + "|miesiąc\\p{L}*|koń(?:ca|cu|cem)|koniec|począt\\p{L}+|poł[oó]w\\p{L}*)[ *_]+$", "iu");
const summer = /(?<!\p{L})(?:od|do|koń(?:ca|cem|cu)|koniec|począt(?:ku|kiem|ek)|połow\p{L}+|środku|pełni|podczas|t(?:ego)|(?:ubiegł|zeszł|przyszł|następn)ego)[ *_]+$/iu;
const reach = 60;
// „Za I–III 2026 r.” i „w III 2026 r.”: liczba rzymska przed rokiem. „15 III 2026 r.” to data, a „edycja III 2026 r.” to numer.
const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const digit = "(?:XI{0,2}|IX|IV|VI{0,3}|I{1,3})", year = "(?= +(?:19|20)\\d\\d *(?:r(?![\\p{L}\\p{N}])|rok))";
const romanHint = new RegExp(digit + year, "u");
const romans = new RegExp("(?<![\\p{L}\\p{N}_.–—-])(?<!\\d *)(?:(?<first>" + digit + ")(?:(?= ?[-–—] ?(?<last>" + digit + ")" + year + ")|(?<=(?<![\\p{L}])[Oo]d +" + digit + ")(?= +do +(?<end>" + digit + ")" + year + "))|(?<=(?<![\\p{L}])(?:[Zz]a|[Ww]e?|[Oo]d|[Dd]o|[Zz]|[Pp]o|[Pp]rzed) +)" + digit + year + ")", "gu");

// Zwraca miejsca miesięcy zapisanych liczbą rzymską.
function romanMonths(text) {
  if (!romanHint.test(text)) return [];
  return [...text.matchAll(romans)].flatMap(m => {
    const { first, last, end } = m.groups, word = first ?? m[0], other = last ?? end;
    const found = [{ word, index: m.index, month: roman.indexOf(word) }];
    if (last) found.push({ word: last, index: text.indexOf(last, m.index + word.length), month: roman.indexOf(other) });
    return found;
  });
}

// „Z początkiem maja” bywa tym samym co „na początku maja” i „od początku maja”, czyli „od maja”.
export function sameStart(x, y) {
  return (x.use === "z początkiem" && y.use === "od" && x.key === y.key + " (część)") || (y.use === "z początkiem" && x.use === "od" && y.key === x.key + " (część)");
}

function named(word, before, after) {
  const lower = word.toLowerCase(), index = readers.findIndex(x => x.noun.test(lower) || x.adjective.test(lower));
  if (index < 0) return -1;
  const x = readers[index], noun = x.noun.test(lower);
  if (noun && index < 12 && dated.test(before)) return -1;
  if (lower === "lata" && (!summer.test(before) || /^ *(?:\d{4} ?[-–—]|\d0\.)/u.test(after))) return -1;
  if (lower === "lecie" && !/(?<!\p{L})w[ *_]+$/iu.test(before)) return -1;
  if (index === 13 && !noun && /\d[ *_-]*$/u.test(before)) return -1;
  if (word === lower || (word === word.toUpperCase())) return index;
  if (afterLead.test(before) || /^ *(?:19|20)\d\d(?!\d)/u.test(after)) return index;
  return capital.test(before) && lower !== x.genitive ? index : -1;
}

// Część miesiąca: „do końca maja” to inny termin niż „do maja”, ale „od początku maja” znaczy „od maja”, a „po końcu maja” „po maju”.
const piece = /(?:(?<!\p{L})(od|do|po|przed|z|pod|na|w)[ *_]+)?(?:(?:sam\p{L}+|drugi\p{L}*|pierwsz\p{L}+)[ *_]+)?(koń(?:ca|cu|cem)|koniec|początk(?:u|iem|i)|początek|połow(?:y|ie|ą|ę|a))[ *_]+$/iu;
function partOf(before, after) {
  const m = piece.exec(before);
  // „Do maja włącznie” znaczy „do końca maja”.
  if (!m) return /^[*_]* \(?włącznie(?!\p{L})/iu.test(after) && /(?<!\p{L})do[ *_]+$/iu.test(before) ? { kind: "koniec", from: "do", size: 0 } : undefined;
  const word = m[2].toLowerCase(), from = m[1]?.toLowerCase(), size = m[0].length;
  const kind = word.startsWith("pocz") ? "początek" : word.startsWith("poł") ? "połowa" : "koniec";
  const whole = (kind === "początek" && /^(?:od|przed)$/u.test(from)) || (kind === "koniec" && from === "po");
  return { kind, from, whole, size };
}

// Przyimek wyróżnia miesiące, które można podać w dowolnej kolejności: „raport za maj wyślij do czerwca”.
const leading = /(?<!\p{L})(od|do|z|po|przed|za|na|przez)[ *_]+(?:(?:koń|począ|poł[oó]w)\p{L}+[ *_]+)?$/iu;
const link = /^(?:,|,? +(?:i|oraz|lub|albo|bądź))(?: +(?:także|też|również))?(?: +(?:we?|za|na|od|do|po|przed|przez))? +$/iu;

function read(text) {
  const tokens = [];
  const found = [...Array.from(text.matchAll(part), m => ({ word: m[0], index: m.index })), ...romanMonths(text)].sort((a, b) => a.index - b.index);
  for (const { word, index: at, month: known } of found) {
    const before = text.slice(Math.max(0, at - reach), at), stop = at + word.length;
    const after = text.slice(stop, stop + 12), month = known ?? named(word, before, after);
    if (month < 0) continue;
    const piece = partOf(before, after), prev = tokens.at(-1), gap = prev ? text.slice(prev.stop, at - (piece ? piece.size : 0)) : "";
    // Przyimek przed „końca” należy już do części miesiąca.
    const open = prev && /(?<!\p{L})od[ *_]+(?:początku[ *_]+|połowy[ *_]+|końca[ *_]+)?$/iu.test(text.slice(Math.max(0, prev.at - reach), prev.at));
    const same = prev && (month < 12) === (prev.month < 12);
    const range = same && ((!piece && /^ *[-–—] *$/u.test(gap)) || (open && (piece ? piece.from === "do" && /^ +$/u.test(gap) : /^ +do +$/iu.test(gap))));
    const use = readers[month].adjective.test(word.toLowerCase()) ? "za" : leading.exec(before)?.[1].toLowerCase() ?? (/(?<!\p{L})we?[ *_]+(?:\p{L}+[ *_]+){0,2}$/iu.test(before) || word.toLowerCase() === "latem" ? "w" : "");
    tokens.push({ month, at, stop, piece, use: piece?.from === "z" && piece.kind === "początek" ? "z początkiem" : use, range, joined: same && !piece && link.test(gap) });
  }
  return tokens;
}

// Zwraca wpisy, które zaczynają się przed znakiem o numerze „end”. Wyliczenie i zakres to jeden wpis z wszystkimi miesiącami,
// więc „od lipca do sierpnia”, „lipiec–sierpień” oraz „w lipcu i w sierpniu” mają ten sam klucz.
// „Before” to koniec poprzedniego wiersza, a miesiące należące do wpisu z tamtego wiersza są pominięte.
export function monthEntries(text, end = text.length, before = "") {
  if (!hint.test(text) && !romanHint.test(text)) return [];
  const full = before + text, from = before.length, list = [];
  for (const token of read(full)) {
    const last = list.at(-1);
    if (token.range && last.months.length === 1) {
      const size = token.month < 12 ? 12 : 4, base = token.month < 12 ? 0 : 12, first = last.months[0];
      for (let i = first; i !== token.month;) { i = base + (i - base + 1) % size; last.months.push(i); }
      // „Od marca do końca maja” to te same miesiące co „od marca do maja”.
      if (token.piece && token.piece.kind !== "koniec") last.marks.push("do " + token.piece.kind);
      last.range = true;
      last.use = "zakres";
      last.stop = token.stop;
    } else if (token.joined && !last.range) {
      last.months.push(token.month);
      last.stop = token.stop;
    } else list.push({ months: [token.month], use: token.use, at: token.at, stop: token.stop, marks: token.piece && !token.piece.whole ? ["część"] : [] });
  }
  return list.filter(x => x.at >= from && x.at < from + end).map(x => ({ id: "TERMIN", at: x.at - from, size: x.stop - x.at, use: x.use,
    key: [...new Set(x.months)].sort((a, b) => a - b).map(i => names[i][0]).join("+") + (x.marks.length ? " (" + x.marks.join(", ") + ")" : "") }));
}
