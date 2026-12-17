// Miejsce złamania wiersza nie zmienia treści akapitu. Przed porównaniem łączymy
// wiersze jednego zdania, a w wyniku przywracamy wiersze i kolumny autora.
import { splitDate } from "./dates.mjs";
import { maskCode, proseLines, protectQuotes, sentencesOf, startsListItem } from "./prose.mjs";
import { visitPlaces } from "./rewrite.mjs";

// Następny wiersz tego samego akapitu albo pusty napis.
export function continuation(lines, i) {
  const first = lines[i], next = lines[i+1];
  if (!next || /(?: {2}|\\)$/u.test(first)) return "";
  for (const line of [first,next])
    if (/[|\t]| {3}|^ *#/u.test(line) || startsListItem(line)) return "";
  return next.slice(0,120);
}

// Słowa, po których zdanie nie może się skończyć.
const openEnding = /(?<![\p{L}\p{N}_])(?:[Ww]e?|[Zz]e?|[Dd]o|[Oo]d|[Nn]a|[Pp]o|[Zz]a|[Pp]rzed|[Pp]rzez|[Pp]rzy|[Pp]od|[Nn]ad|[Dd]la|[Bb]ez|[Mm]iędzy|i|oraz|lub|albo|że|iż|niż|ani|czy|więc|jako|według|wobec|oprócz|podczas|dzięki|[Nn]r)$/u;
// „W ciągu”, „po upływie” i podobne zwroty czekają na okres z następnego wiersza. „W terminie” może kończyć zdanie, więc wymaga liczby.
const openPeriod = /(?<![\p{L}\p{N}_])(?:w +(?:ciągu|przeciągu)|na +przestrzeni|po +upływie|(?:przed|z) +upływem)$/iu;
const openDeadline = /(?<![\p{L}\p{N}_])w +terminie$/iu;
// „Po dniu” i „kończy się” przed wierszem, który zaczyna się od liczby, czekają na dzień lub godzinę.
const openDay = /(?<![\p{L}\p{N}_])(?:(?:do|od|o|po|przed|w|z) +(?:dni(?:a|u|em)|godzin(?:y|ie|ą))|o|(?:kończy|zaczyna|rozpoczyna) +się|w +życie|wygasa)$/iu;

// Po tych słowach liczba z następnego wiersza należy do zdania: „Rozdział” i „2”, „pierwsze” i „3 miesiące”.
const openNumber = /(?:§|(?<!\p{L})(?:art|ust|pkt|poz|str|rozdz|zał|lit|nr|godz|ul|al|np|tel|tab|rys|ok|min|maks|dz)\.?|(?<![\p{L}\p{N}_])(?:rozdzia(?:ł|le)|punk(?:t|cie)|tabel(?:a|i)|rysun(?:ek|ku)|stron(?:a|y|ie)|załączniku?|paragraf(?:ie)?|co|razem|około|ponad|prawie|niemal|blisko|dokładnie|niż|najwyżej|najmniej|najwięcej|najdłużej|najkrócej|najpóźniej|najwcześniej|maksymalnie|minimalnie|maksimum|minimum|przynajmniej|pierwsz(?:e|ych)|ostatni(?:e|ch)|kolejn(?:e|ych)|następn(?:e|ych)|najbliższ(?:e|ych)|każd(?:e|ych)|wszystki(?:e|ch)))$/iu;
// Wiersz o takiej długości bez kropki na końcu uznajemy za złamany także wtedy, gdy akapit ma tylko dwa wiersze.
const paragraphWidth = 60;
// Kropka należy do skrótu, a zdanie biegnie dalej: „art.” i „5 ustawy”, „2026 r.” i „złożono wniosek”.
const shortened = (body, head) => {
  const left = body.slice(-80);
  return left.endsWith(".") && !sentencesOf(left + " " + head.slice(0, 40)).some(({ end }) => end === left.length);
};

// Tak zaczyna się wiersz adresu lub wizytówki, choć ma małą literę.
const contact = /^(?:(?:ul|al|os|pl|tel|kom|fax|skr)\.|e-?mail|www\.)/u;

// Początek zdania, które przechodzi do następnego wiersza akapitu, albo -1.
// Wiersz zaczęty wielką literą lub liczbą bywa tytułem albo pozycją wykazu,
// dlatego wymaga dodatkowego znaku: słowa bez dokończenia albo wiersza zapełnionego do szerokości akapitu.
export function softBreak(text, after, lines, i, linked = (n) => Boolean(continuation(lines, n))) {
  const body = text.trimEnd(), head = after.trimStart();
  if (!head || (/[.!?…:;]["”»’)\]]*$/u.test(body) && !shortened(body, head))) return -1;
  const last = sentencesOf(body).at(-1);
  if (!last) return -1;
  const cut = last.start + body.slice(last.start).match(/^\s*/u)[0].length;
  const tail = body.slice(cut);
  if (splitDate(tail, head)) return cut;
  if (!/\p{L}/u.test(tail)) return -1;
  // „Uwagi: brak” to etykieta, chyba że wiersz wyżej jest długi i dalszy ciąg wygląda na zdanie.
  if (/^[\p{L}\p{N} _-]{1,32}:(?: |$)/u.test(head))
    return filled(lines, i, linked) || (text.length >= wrapWidth && /^\p{Ll}(?:[^:]*:$|[^ :]*(?: [^ :]+){2,}:)/u.test(head)) ? cut : -1;
  if (/^\p{Ll}/u.test(head) && (!contact.test(head) || /,$/u.test(tail))) return cut;
  if (!/^(?:\*{1,3}|_{1,3}|[(„"«])*[\p{L}\p{N}]/u.test(head)) return -1;
  if (openEnding.test(tail) && (/ /u.test(tail) || tail.length > 1)) return cut;
  if (/^\d/u.test(head) && (openNumber.test(tail) || /[,(–-]$/u.test(tail))) return cut;
  if (openPeriod.test(tail) || (/^\d/u.test(head) && (openDeadline.test(tail) || openDay.test(tail)))) return cut;
  return filled(lines, i, linked) ? cut : -1;
}

// Czy wiersze akapitu są wypełnione słowami do jednej szerokości. Krótkie wiersze bywają cennikiem albo adresem.
const wrapWidth = 40;
function filled(lines, i, linked) {
  let first = i, last = i + 1;
  while (first && i - first < 8 && linked(first - 1)) first--;
  while (last < lines.length && last - i < 8 && linked(last)) last++;
  const size = (n) => lines[n].trimEnd().length;
  if (last - first === 1) return size(i) >= paragraphWidth;
  let width = 0;
  // Długi adres zajmuje cały wiersz i nie mówi nic o szerokości akapitu.
  for (let n = first; n < last; n++) if (/\S\s+\S/u.test(lines[n])) width = Math.max(width, size(n));
  for (let n = first; n < last; n++)
    if (size(n) + 1 + lines[n + 1].trim().match(/^\S+/u)[0].length <= width) return false;
  return width >= wrapWidth;
}

const size = (text) => [...text].length;
// Dłuższego akapitu nie łączymy w całości, bo czas porównania rośnie szybciej niż długość wiersza.
const longest = 2000;
const quoted = /^ {0,3}>(?: ?>)* ?/u;

// Czy wiersz „i + 1” należy do tego samego akapitu lub punktu listy co wiersz „i”.
function linker(lines, markdown) {
  const item = [], title = [];
  let column = 0;
  for (const [i, line] of lines.entries()) {
    if (startsListItem(line)) column = line.match(/^\s*\S+\s*/u)[0].length;
    // Zwykły tekst nie ma leniwych wierszy punktu, dlatego dalszy ciąg musi stać równo z jego treścią.
    else if (!line.trim() || (!markdown && line.search(/\S/u) !== column)) column = 0;
    item[i] = column > 0;
  }
  // Wiersze podkreślone znakami „===” lub „---” są tytułem, a nie akapitem.
  for (let i = lines.length - 2; i >= 0; i--)
    title[i] = Boolean(lines[i].trim()) && (title[i + 1] || /^ {0,3}(?:=+|-+)\s*$/u.test(lines[i + 1]));
  const plain = (line) => line && !/[|\t]| {3}|^#/u.test(line.trim()) && !/^ *\t/u.test(line);
  return (i) => {
    const next = lines[i + 1] ?? "";
    if (title[i] || Boolean(item[i]) !== Boolean(item[i + 1])) return false;
    if (!item[i]) return Boolean(continuation(lines, i));
    return next.trim() !== "" && !startsListItem(next) && plain(lines[i]) && plain(next) && !/(?: {2}|\\)$/u.test(lines[i]);
  };
}

// Czy ukryty fragment, na przykład cytat, biegnie przez koniec wiersza „i”. Domknięty znak na końcu wiersza go kończy.
function across(shown, hidden, closing) {
  return (i) => {
    const end = shown[i].trimEnd().length - 1, start = shown[i + 1].search(/\S/u);
    return end >= 0 && start >= 0 && Boolean(hidden[i][end]) && Boolean(hidden[i + 1][start])
      && hidden[i][end] !== shown[i][end] && hidden[i + 1][start] !== shown[i + 1][start] && !closing.test(shown[i][end]);
  };
}

// Zwraca tekst z połączonymi wierszami i opis miejsc. Bez złamanych zdań „places” to null.
export function unwrapText(text, markdown = false) {
  if (!text.includes("\n")) return { text, places: null };
  const source = text.split(/\r?\n/), code = maskCode(source, () => {}), lines = proseLines(code);
  const linked = linker(lines, markdown), inCode = across(source, code, /`/u), inQuote = across(lines, protectQuotes(lines, true), /["”»“]/u);
  const rows = [], places = [];
  let joined = false;
  for (const [i, line] of source.entries()) {
    const part = places.at(-1), last = rows.length - 1;
    if (i && rows[last].length + line.length < longest) {
      const mark = markdown && quoted.exec(line)?.[0], before = markdown && quoted.exec(source[i - 1])?.[0];
      const cite = mark && before && mark.trim() === before.trim() && flows(source[i - 1].slice(before.length), line.slice(mark.length));
      if (cite || (linked(i - 1) && (softBreak(lines[i - 1], lines[i], lines, i - 1, linked) >= 0 || inCode(i - 1)
        || (inQuote(i - 1) && (/^\s*\p{Ll}/u.test(line) || filled(lines, i - 1, linked)))))) {
        const left = rows[last].trimEnd(), skip = cite ? mark.length : 0, right = line.slice(skip).trimStart();
        const gap = /[\p{L}\p{N}][-–]$/u.test(left) && /^(?!(?:i|a|oraz|lub|albo|czy|do) )[\p{L}\p{N}]/u.test(right) ? "" : " ";
        part.push({ line: i, at: size(left + gap), from: size(line) - size(right) });
        rows[last] = left + gap + right;
        joined = true;
        continue;
      }
    }
    rows.push(line);
    places.push([{ line: i, at: 0, from: 0 }]);
  }
  return joined ? { text: rows.join("\n"), places: { source, rows, parts: places } } : { text, places: null };
}

// Cytat blokowy w Markdown: sąsiednie wiersze zwykłej prozy to jeden akapit.
function flows(first, next) {
  return [first, next].every((x) => x.trim() && !startsListItem(x) && !/^\s*(?:#|>|```|~~~)|[|\t]| {3}|^\s*(?:=+|-+)\s*$/u.test(x))
    && !/(?: {2}|\\)$/u.test(first);
}

// Wiersz i kolumna autora. Koniec fragmentu zostaje w wierszu, w którym stoi ostatni znak.
function original(parts, at, closing) {
  const part = parts.findLast((x) => (closing ? x.at < at : x.at <= at)) ?? parts[0];
  return { line: part.line, column: part.from + at - part.at };
}

function restoreWrap(value, { source, rows, parts }) {
  const top = value.line - 1, line = parts[top];
  if (!line) return;
  if (typeof value.column !== "number" || typeof value.frag !== "string") {
    value.line = typeof value.column === "number" ? original(line, value.column - 1).line + 1 : line[0].line + 1;
    return;
  }
  const pieces = value.frag.split("\n"), bottom = top + pieces.length - 1, at = value.column - 1;
  const start = original(line, at), last = [...(rows[bottom] ?? "")], tail = [...pieces.at(-1)];
  const from = bottom === top ? at : tail[0]?.trim() ? last.findIndex((c) => c.trim()) : 0, end = from + tail.length;
  Object.assign(value, { line: start.line + 1, column: start.column + 1 });
  if (value.endLine) value.endLine = start.line + pieces.length;
  if (from < 0 || !tail.length || last.slice(from, end).join("") !== pieces.at(-1)) return;
  const stop = original(parts[bottom], end, true);
  if (stop.line > start.line) {
    const cut = source.slice(start.line, stop.line + 1);
    cut[cut.length - 1] = [...cut.at(-1)].slice(0, stop.column).join("");
    cut[0] = [...cut[0]].slice(start.column).join("");
    Object.assign(value, { frag: cut.join("\n"), endLine: stop.line + 1 });
  }
}

// Wynik ma pokazywać wiersze autora, a nie wiersze połączone przed porównaniem.
export function restoreWraps(result, sides) {
  if (!sides.some(Boolean)) return result;
  visitPlaces(result, (value, side) => {
    const places = sides[side];
    if (!places) return;
    if (typeof value.targetLine === "number") value.targetLine = places.parts[value.targetLine - 1][0].line + 1;
    restoreWrap(value, places);
  });
  for (const pair of result.sections ?? [])
    for (const [n, key] of ["before", "after"].entries())
      if (sides[n]) pair[key] = sides[n].parts[pair[key] - 1][0].line + 1;
  return result;
}
