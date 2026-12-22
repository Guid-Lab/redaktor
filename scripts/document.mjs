import { startsListItem } from "./prose.mjs";
// Warianty zapisu, bez rozstrzygania, który z nich wybrać.
const families = [
  ["mail", /^(e[-‑‐]?mail|mail)(?:a|em|u|e|i|om|ami|ach)?$/u],
  ["online", /^(on[-‑‐]?line)$/u],
  ["offline", /^(off[-‑‐]?line)$/u],
  ["webinar", /^(webinar|webinarium)(?:u|em|y|ów|ami|ach)?$/u],
];
// Rzeczowniki odczasownikowe: pierwszy w dowolnym przypadku, kolejne w dopełniaczu.
const verbal = "(?:[ae]ni|[ęyuoi]ci|[jź]ści|arci|erci)";
const chainFirst = new RegExp(`^\\p{L}\\p{Ll}{2,}${verbal}(?:e|a|u|em|ach|ami|om)$`, "u");
const chainNext = new RegExp(`^\\p{Ll}{3,}${verbal}a$`, "u");
const stop = new Set("bardzo będzie będziecie dzięki jeszcze jednak można należy naszej naszego podczas ponieważ przez przed przede również swoich swojej siebie tego także zawsze został została zostało zostały".split(" "));
// Podpis rysunku lub tabeli oraz nagłówek z numerem wielostopniowym.
const caption = /^[\s*_>]*(?:rys(?:unek|\.)|ryc(?:ina|\.)|tab(?:ela|\.)|wykres|schemat|fot(?:ografia|\.)|zdjęcie|mapa)\s*\d+(?:[.-]\d+)*[a-z]?\s*[.:–—](?!\d)/iu;
const numbered = /^[\s*_]*\d+(?:\.\d+)+\.?[*_]*\s/u;
const ended = /[.!?…:;][\s*_)\]]*$/u;
const isLabel = text => caption.test(text) || (numbered.test(text) && !ended.test(text));
// Żywa pagina: te same słowa bez końca zdania, inny jest tylko numer strony.
const letters = text => text.toLowerCase().replace(/[^\p{L}]+/gu, " ").trim();
const isRunning = (a, b) => /\d/u.test(b) && a !== b && !ended.test(b) && letters(a) === letters(b);
// Skrót tytułu w liczbie mnogiej, np. „mjr mjr Nowak i Kowalczyk”, oraz oznaczenia „I i II”, „H i I”, „w w:delText”.
const plural = /^(?:abp|bp|dr|kmdr|mgr|mjr|nr|płk|ppłk)$/u;
function isPair(line, previous, raw, at) {
  const rest = line.slice(at + raw.length);
  if (/^:\p{L}/u.test(rest)) return true;
  if (plural.test(raw)) return /^\s[^.!?]*(?:\s(?:i|oraz)\s|,\s)/u.test(rest);
  if (raw.length !== 1 || previous.raw === raw) return false;
  return /\p{Lu}/u.test(raw) || /[\p{L}\p{N},)]\s+$/u.test(line.slice(0, previous.at));
}

export function documentHits(lines, genre, emit, protectedAt = () => false) {
  const variants = new Map();
  const echo = !["legal", "science"].includes(genre);
  let current, paragraph, carry, chain = [], open = false;
  // Co najmniej trzy rzeczowniki odczasownikowe z rzędu, także przez miękkie złamanie wiersza.
  function endChain() {
    if (chain.length >= 3 && echo) {
      emit(chain[0].row, chain[0].at, "CIAG-ODCZASOWNIKOWY", chain.map(w => w.raw).join(" "), { words: chain.length });
    }
    chain = [];
  }
  function endParagraph() {
    if (!current) return;
    if (isLabel(current.text)) current = null;
    if (current && paragraph && echo && !isRunning(paragraph.text, current.text)) {
      const phrase = current.start.length === 3 && current.start.every((w, index) => w.key === paragraph.start[index]?.key);
      const boundary = current.first && current.first.key === paragraph.last?.key && current.words.has(current.first.key);
      const common = [...current.words.values()].filter(w => paragraph.words.has(w.key));
      const repeat = phrase || boundary ? current.first : common.length >= 2 ? common[0] : null;
      if (repeat) {
        const first = phrase ? paragraph.first : boundary ? paragraph.last : paragraph.words.get(repeat.key);
        emit(repeat.row, repeat.at, phrase ? "POWTORZONY-POCZATEK" : "POWTORZENIE-AKAPIT",
          phrase ? current.start.map(w => w.raw).join(" ") : repeat.raw, { previousLine: first.row + 1 });
      }
    }
    paragraph = current;
    current = null;
  }
  for (const [row, line] of lines.entries()) {
    const last = carry;
    carry = undefined;
    const list = startsListItem(line) || /^\s*(?:#{1,6}\s|\|)/u.test(line);
    if (!line.trim() || list) {
      endChain();
      open = false;
      endParagraph();
      if (!list) continue;
      paragraph = null;
    }
    // Tylko miękkie złamanie wiersza w tym samym akapicie prozy.
    const prose = !list && !/[|\t]| {3}/u.test(line);
    if (!open || !prose) endChain();
    open = false;
    let previous;
    if (!list && !current) current = { start: [], words: new Map(), text: "" };
    if (current) current.text += line + "\n";
    for (const { index: at, 0: raw } of line.matchAll(/\p{L}[\p{L}\p{M}]*(?:[-‑‐]\p{L}[\p{L}\p{M}]*)*/gu)) {
      const key = raw.normalize("NFC").toLowerCase();
      const item = { row, at, raw, key };
      for (const [family, rx] of families) {
        const match = key.match(rx);
        if (!match) continue;
        if (protectedAt(row, at, raw.length)) break;
        const variant = match[1].replace(/[‑‐]/gu, "-");
        if (!variants.has(family)) variants.set(family, new Map());
        const seen = variants.get(family);
        if (seen.has(variant)) break;
        if (seen.size) {
          const first = seen.values().next().value;
          emit(row, at, "NIESPOJNY-ZAPIS", raw, { previousLine: first.row + 1, previousForm: first.raw });
        }
        seen.set(variant, item);
        break;
      }
      const spelling = raw.normalize("NFC");
      const linked = chain.length && (previous ? /^[ \u00A0]{1,2}$/u.test(line.slice(previous.end, at)) : /^ *$/u.test(line.slice(0, at)));
      const free = !protectedAt(row, at, raw.length);
      if (!(linked && free && chainNext.test(spelling))) {
        endChain();
        if (free && chainFirst.test(spelling)) chain.push(item);
      } else chain.push(item);
      const adjacent = previous ?? (prose ? last : undefined);
      if (adjacent?.key === key && !["tuż", "raz", "tak", "no", "to", "co", "nie"].includes(key)) {
        if (previous && /^\s+$/u.test(line.slice(previous.end, at))) {
          if (!isPair(line, previous, raw, at)) emit(row, at, "PODWOJNE-SLOWO", raw);
        } else if (!previous && /^ *$/u.test(line.slice(0, at))
            && !/^[\p{N}_]/u.test(line.slice(at + raw.length))
            && (/^\p{Ll}/u.test(raw) || raw.normalize("NFC") === last.spelling)) {
          emit(row, at, "PODWOJNE-SLOWO", raw, { previousLine: row });
        }
      }
      previous = { key, at, raw, end: at + raw.length };
      if (!current || !echo) continue;
      current.first ??= item;
      current.last = item;
      if (current.start.length < 3) current.start.push(item);
      if (key.length >= 6 && !stop.has(key) && !current.words.has(key)) current.words.set(key, item);
    }
    open = prose && chain.at(-1)?.row === row && chain.at(-1).at === previous?.at && /^ ?$/u.test(line.slice(previous.end));
    // Samodzielne etykiety, skróty i układy kolumnowe nie dają kontekstu zdania.
    if (prose && previous && /^ ?$/u.test(line.slice(previous.end))
        && /\p{Ll}/u.test(previous.raw) && /[\p{L}\p{M}]\p{Zs}$/u.test(line.slice(0, previous.at))) {
      carry = { key: previous.key, spelling: previous.raw.normalize("NFC") };
    }
  }
  endChain();
  endParagraph();
}
