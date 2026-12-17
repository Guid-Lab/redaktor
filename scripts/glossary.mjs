import { proseRow, startsListItem } from "./prose.mjs";
import { readFileSync, statSync } from "node:fs";

// Tylko dosłowne formy podane przez użytkownika. Nie uruchamiamy wzorców ze słownika.
const tokens = /[\p{L}\p{M}\p{N}_]+|[\p{Zs}\t]+|./gu;
function markdownTokens(stars, underscores) {
  const marks = [stars && String.raw`\*{1,2}`, underscores && "_{1,2}"].filter(Boolean);
  if (!marks.length) return { marked: tokens, emphasis: null };
  const word = String.raw`\p{L}[\p{L}\p{M}]*`;
  const phrase = String.raw`(${word}(?:[\p{Zs}\t]+${word})*)`;
  const wrapped = inner => String.raw`(?<!\S)(${marks.join("|")})${inner}\1(?=$|[\s.,;:!?])(?!\.[\p{L}\p{N}_])`;
  // Dowolna treść wyróżnienia nie zaczyna się ani nie kończy odstępem i nie zawiera znaczników.
  const content = "[^\\s*_`](?:[^*_`]*[^\\s*_`])?";
  const any = marks.join("|");
  // Sąsiednie znaczniki należą do wyróżnienia złożonego, więc o granicy decyduje znak za nimi.
  const before = String.raw`(?<=(?:^|[\s(\[–—+−±>|'‘’])[*_]{0,3})`;
  const after = String.raw`(?=[*_]{0,3}(?:$|[\s.,;:!?)\]%/…–—\-<\[|'’\uFFFC]))(?![*_]{0,3}\.[\p{L}\p{N}_])`;
  return {
    mixed: stars && underscores,
    // W odczycie wartości wyróżnienie może też stać w nawiasie, przy myślniku, wielokropku,
    // łączu, przypisie, znaczniku HTML, przed ukośnikiem albo znakiem procentu.
    styled: new RegExp(String.raw`${before}(${any})${content}\1${after}`, "gu"),
    // Wyróżnienie przełamane między wierszami może zawierać znaczniki drugiego rodzaju.
    loose: new RegExp(before + "(?:" + [stars && String.raw`\*`, underscores && "_"].filter(Boolean)
      .map((own, n) => String.raw`(${own}{1,2})[^\s${own}\x60][^${own}\x60\n]*(?:\n[^${own}\x60\n]*)+[^\s${own}\x60]` + "\\" + (n + 1)).join("|") + ")" + after, "gu"),
    split: new RegExp(wrapped(String.raw`${phrase} ?\n {0,2}${phrase}`), "u"),
    marked: new RegExp(wrapped(phrase) + "|" + tokens.source, "gu"),
    emphasis: new RegExp(wrapped(phrase), "gu"),
  };
}
const defaultMarks = markdownTokens(true, true);

// Termin ze znacznikiem na brzegu, na przykład „_id”, wyłącza wyróżnienia tym znacznikiem.
export const sameEmphasis = glossary => !glossary || glossary.mixed;

// W jednym wierszu może kończyć się jedno wyróżnienie i zaczynać kolejne.
export function splitMarks(lines, glossary) {
  const { split } = glossary ?? defaultMarks;
  const rows = new Map();
  if (!split) return rows;
  for (let row = 0; row + 1 < lines.length; row++) {
    const a = lines[row], b = lines[row + 1];
    if (!/[*_]/u.test(a) || !/[*_]/u.test(b) || !proseRow(lines, row) || !proseRow(lines, row + 1)) continue;
    const match = split.exec(a + "\n" + b);
    if (!match) continue;
    const { index } = match, width = match[1].length;
    const end = index + match[0].length - a.length - 1;
    const span = { row, endRow: row + 1, index, width, end, stop: end - width };
    rows.set(row, { ...rows.get(row), open: span });
    rows.set(row + 1, { close: span });
  }
  return rows;
}

// Niesparowany znacznik tego samego rodzaju obok wyróżnienia zostawia zapis dosłowny, np. **15*.
function balanced(text, open, close, mark, width) {
  let left = 0, right = 0;
  while (text[open - 1 - left] === mark) left++;
  while (text[close + right] === mark) right++;
  if (left === right) return true;
  // W zapisie „**Cena *netto***” nadmiar znaczników na brzegu należy do wyróżnienia zewnętrznego.
  const size = left + right, step = right ? -1 : 1;
  if (left && right || size + width !== 3) return false;
  let at = right ? open - 1 : close, run = 0;
  while (at >= 0 && at < text.length && text[at] !== mark) at += step;
  for (; text[at] === mark; at += step) run++;
  return run === size && /\S/u.test(text[at - step * (size + 1)]) && !/[\p{L}\p{N}]/u.test(text[at] ?? "");
}

// Wyróżnienie dowolnej treści przełamane między wierszami jednego akapitu albo punktu listy.
// Podaje położenie samych znaczników.
const flowRow = line => line.trim() && !/[|\t]/u.test(line) && !/^ {0,3}#{1,6}(?: |$)/u.test(line);
export function looseMarks(lines, glossary) {
  const { loose } = glossary ?? defaultMarks;
  const rows = new Map();
  if (!loose) return rows;
  const put = (row, mark) => rows.has(row) ? rows.get(row).push(mark) : rows.set(row, [mark]);
  for (let first = 0; first + 1 < lines.length; first++) {
    if (!flowRow(lines[first])) continue;
    let last = first;
    while (last + 1 < lines.length && flowRow(lines[last + 1]) && !startsListItem(lines[last + 1])) last++;
    const block = lines.slice(first, last + 1), starts = [];
    if (last > first && block.filter(line => /[*_]/u.test(line)).length > 1) {
      const joined = block.join("\n");
      let offset = 0, text = joined, offsets;
      for (const line of block) starts.push(offset), offset += line.length + 1;
      const place = (at, width, own) => {
        let row = 0, high = starts.length - 1;
        while (row < high) {
          const middle = (row + high + 1) >> 1;
          if (starts[middle] > at) high = middle - 1;
          else row = middle;
        }
        put(first + row, { index: at - starts[row], width, ...own });
      };
      // Po zdjęciu wewnętrznej pary zostaje zewnętrzna para wyróżnienia złożonego.
      for (let pass = 3; pass; pass--) {
        const ranges = [];
        for (const match of text.matchAll(loose)) {
          const mark = match[1] ?? match[2], width = mark.length, close = match.index + match[0].length;
          if (balanced(text, match.index, close, mark[0], width)) ranges.push([match.index, match.index + width], [close - width, close]);
        }
        if (!ranges.length) break;
        const next = new Uint32Array(text.length);
        let result = "", cursor = 0, out = 0;
        // Znaczniki stoją parami: otwierający, zamykający.
        for (const [n, [start, end]] of [...ranges, [text.length, text.length]].entries()) {
          for (let n = cursor; n < start; n++) next[out++] = offsets ? offsets[n] : n;
          result += text.slice(cursor, start);
          if (end > start) place(offsets ? offsets[start] : start, end - start, { pair: [first, pass, n >> 1].join(), opens: n % 2 === 0 });
          cursor = end;
        }
        offsets = next;
        text = result;
      }
    }
    first = last;
  }
  return rows;
}

export function maskMarks(line, spans, fill = " ") {
  if (!spans) return line;
  const { open, close } = spans;
  if (open) line = line.slice(0, open.index) + fill.repeat(open.width) + line.slice(open.index + open.width);
  if (close) line = line.slice(0, close.stop) + fill.repeat(close.width) + line.slice(close.end);
  return line;
}

// Zachowaj indeksy wiersza przy analizie fraz. Nie zmieniaj znaków dosłownych.
export function padStyle(line, glossary) {
  const { emphasis } = glossary ?? defaultMarks;
  if (!emphasis || !/[*_]/u.test(line)) return line;
  return line.replace(emphasis, (_, mark, inner) => {
    const pad = " ".repeat(mark.length);
    return pad + inner + pad;
  });
}

// Usunięcie wyróżnienia nie zmienia odstępów. Pozycje raportujemy w oryginale.
// Z any usuwa każde pewne wyróżnienie, także złożone, z liczbą lub interpunkcją, i podaje
// jego granice. Znaczniki z loose należą do wyróżnienia przełamanego między wierszami.
export function unmarkStyle(line, glossary, any = false, loose) {
  const marks = glossary ?? defaultMarks;
  const pattern = any ? marks.styled : marks.emphasis;
  if (!pattern || !/[*_]/u.test(line)) return;
  const spans = [];
  let offsets, text = line;
  function cut(ranges) {
    const next = new Uint32Array(line.length);
    let result = "", cursor = 0, out = 0;
    for (const [start, end] of [...ranges, [text.length, text.length]]) {
      for (let n = cursor; n < start; n++) next[out++] = offsets ? offsets[n] : n;
      result += text.slice(cursor, start);
      cursor = end;
    }
    offsets = next;
    text = result;
  }
  const kept = loose?.filter(mark => mark.index + mark.width <= line.length).sort((a, b) => a.index - b.index);
  if (kept?.length) cut(kept.map(mark => [mark.index, mark.index + mark.width]));
  for (let pass = any ? 3 : 1; pass && /[*_]/u.test(text); pass--) {
    const ranges = [];
    const at = n => offsets ? offsets[n] : n;
    for (const match of text.matchAll(pattern)) {
      const open = match.index, close = open + match[0].length, width = match[1].length;
      if (!balanced(text, open, close, match[1][0], width)) continue;
      ranges.push([open, open + width], [close - width, close]);
      spans.push({ width, open: at(open), start: at(open + width), end: at(close - width - 1) + 1, close: at(close - 1) + 1 });
    }
    if (!ranges.length) break;
    cut(ranges);
  }
  if (!offsets) return;
  return { text, offsets, spans };
}

const key = (s) => (/^[\p{Zs}\t]/u.test(s) ? " " : s.normalize("NFC"));
const error = (message) => new Error("Słownik. " + message);
const limit = 512 * 1024;
export function readGlossary(path) {
  if (!path || path.startsWith("-") || !/\.json$/iu.test(path)) throw error("Podaj ścieżkę do pliku JSON.");
  const stat = statSync(path);
  if (!stat.isFile() || stat.size > limit) throw error("Wybierz zwykły plik do 512 KiB.");
  const raw = readFileSync(path, "utf8").replace(/^\uFEFF/u, "");
  if (raw.includes("\uFFFD")) throw error("Sprawdź kodowanie UTF-8.");
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw error("Niepoprawny JSON.");
  }
  return compileGlossary(data);
}
export function compileGlossary(rows) {
  if (!Array.isArray(rows) || !rows.length || rows.length > 1000)
    throw error("Potrzebna tablica od 1 do 1000 haseł.");
  const root = new Map();
  let total = 0, stars = true, underscores = true;
  for (const [i, row] of rows.entries()) {
    const invalid = () => error("Sprawdź pola i zapisy hasła nr " + (i + 1) + ".");
    if (
      !row ||
      typeof row !== "object" ||
      Array.isArray(row) ||
      Object.keys(row).some((k) => !["term", "forms", "avoid", "protect"].includes(k)) ||
      ("protect" in row && typeof row.protect !== "boolean") ||
      ["forms", "avoid"].some((k) => k in row && (!Array.isArray(row[k]) || row[k].length > 64)) ||
      (row.protect === false && !row.avoid?.length)
    )
      throw invalid();
    for (const [avoid, forms] of [
      [false, [row.term, ...(row.forms ?? [])]],
      [true, row.avoid ?? []],
    ]) {
      for (const form of forms) {
        if (
          typeof form !== "string" ||
          !form.trim() ||
          form !== form.trim() ||
          form.length > 120 ||
          /[\p{C}\p{Zl}\p{Zp}\uFFFC]/u.test(form)
        )
          throw invalid();
        if (++total > 5000) throw error("Przekroczono 5000 zapisów.");
        if (form.includes("*")) stars = false;
        let node = root;
        for (const [word] of form.matchAll(tokens)) {
          if (word.startsWith("_") || word.endsWith("_")) underscores = false;
          const part = key(word);
          if (!node.has(part)) node.set(part, new Map());
          node = node.get(part);
        }
        if (node.entry) throw error("Powtórzony zapis w haśle nr " + (i + 1) + ".");
        node.entry = { term: row.term, avoid, protect: row.protect !== false };
        if (avoid) node.entry.spelling = normalized(form);
      }
    }
  }
  return { root, size: rows.length, ...markdownTokens(stars, underscores) };
}
const spaces = /[\p{Zs}\t\n]+/gu;
const normalized = s => s.normalize("NFC").replace(spaces, " ");

function nextColumn(line, start, end, column) {
  for (let i = start; i < end; i++)
    if (!/[\uDC00-\uDFFF]/u.test(line[i])) column++;
  return column;
}

// Przerwa techniczna (null) zatrzymuje szukanie nawet w środku długiego hasła.
function* items(lines, original, pattern, split) {
  let carry = false;
  for (const [row, source] of lines.entries()) {
    const spans = split?.get(row);
    const line = maskMarks(source, spans, "\uFFFC");
    const { open, close } = spans ?? {};
    const plain = proseRow(lines, row);
    if (row) yield carry && plain ? { key: " " } : null;
    carry = plain && !/(?: {2}|\\)$/u.test(line);
    let column = 1;
    const scanner = /[*_]/u.test(line) ? pattern : tokens;
    for (const { 0: word, 1: marks, 2: inner, index } of line.matchAll(scanner)) {
      const end = index + word.length;
      if ((open && index >= open.index && index < open.index + open.width)
        || (close && index >= close.stop && index < close.end)) {
        if (index === open?.index) open.column = column;
        column++;
        continue;
      }
      if (marks) {
        const first = index + marks.length;
        const span = { row, endRow: row, index, end, column, stop: end - marks.length };
        column += marks.length;
        for (const part of inner.matchAll(tokens)) {
          const at = first + part.index, stop = at + part[0].length;
          yield { key: key(part[0]), row, index: at, end: stop, column,
            open: at === first ? span : null, close: stop === span.stop ? span : null };
          column = nextColumn(line, at, stop, column);
        }
        column += marks.length;
        continue;
      }
      const part = key(word);
      if (part !== " " || (index && end !== line.length))
        yield { key: part, row, index, end, column,
          open: open && index === open.index + open.width ? open : null,
          close: close && end === close.stop ? close : null };
      // Maska ma długość UTF-16 oryginału, lecz emoji zajmuje jedną kolumnę.
      column = nextColumn(original[row], index, end, column);
    }
  }
}

export function displayFragment(location) {
  return location.endLine ? location.frag.split("\n").map(line => line.trim()).join(" ") : location.frag;
}

export function glossaryHits(lines, glossary, original = lines, markdown = false) {
  const hits = [];
  const split = markdown ? splitMarks(lines, glossary) : null;
  const stream = items(lines, original, markdown ? glossary.marked : tokens, split);
  const buffer = [];
  // Przechowuj najwyżej bieżący prefiks słownika i jeden element wyprzedzenia.
  function peek(i) {
    if (i === buffer.length) buffer.push(stream.next().value);
    return buffer[i];
  }
  while (peek(0) !== undefined) {
    let start = buffer[0];
    let node = glossary.root, best;
    for (let j = 0; node.size; j++) {
      const part = peek(j);
      if (!part) break;
      node = node.get(part.key);
      if (!node) break;
      if (node.entry) best = { entry: node.entry, last: part, length: j + 1 };
    }
    if (!best) {
      buffer.shift();
      continue;
    }
    let { last } = best;
    // Dołącz znaczniki tylko wtedy, gdy trafienie obejmuje cały wyróżniony fragment.
    if (start.open && (last.row > start.open.endRow || last.row === start.open.endRow && last.end >= start.open.stop))
      start = { ...start, index: start.open.index, column: start.open.column };
    if (last.close && (start.row < last.close.row || start.row === last.close.row && start.index <= last.close.index))
      last = { ...last, end: last.close.end };
    const frag = start.row === last.row
      ? lines[start.row].slice(start.index, last.end)
      : [lines[start.row].slice(start.index), ...lines.slice(start.row + 1, last.row),
         lines[last.row].slice(0, last.end)].join("\n");
    const location = { line: start.row + 1, column: start.column, frag };
    if (last.row !== start.row) location.endLine = last.row + 1;
    hits.push({ ...best.entry, offset: start.index, location });
    buffer.splice(0, best.length);
  }
  return hits;
}

// Dopasowania są rozłączne i uporządkowane. Wzorce skanu używają indeksów UTF-16.
export function protectedSpans(hits) {
  const rows = new Map();
  for (const { protect, avoid, offset, location } of hits) {
    if (!protect || avoid) continue;
    let row = location.line - 1, start = offset;
    for (const part of location.frag.split("\n")) {
      if (!rows.has(row)) rows.set(row, []);
      rows.get(row).push([start, start + part.length]);
      row++;
      start = 0;
    }
  }
  return (row, at, length) => {
    const ranges = rows.get(row);
    if (!ranges) return false;
    let lo = 0, hi = ranges.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (ranges[mid][0] <= at) lo = mid + 1;
      else hi = mid;
    }
    return lo > 0 && at + length <= ranges[lo - 1][1];
  };
}

function fullLine(lines, { location: { line, endLine = line } }) {
  return lines.slice(line - 1, endLine).join("\n");
}

const price = /^kosztuj(?:e|ą) (\d+|\d{1,3}(?: \d{3})+)(?:,(\d{2}))? (?:zł|PLN)\.?$/u;

// Dołącz tylko pełne orzeczenie z kwotą. Sam wiersz z liczbą może należeć do innej pozycji.
function priceTail(lines, hit, next, line, context) {
  const { line: start, endLine = start } = hit.location;
  if (context[0] || price.test(context[1]) || (context[1] && !/^kosztuj(?:e|ą)(?: |$)/u.test(context[1]))) return;
  if (!proseRow(lines, endLine-1)) return;
  let length = line.length;
  for (let i = endLine; i < Math.min(lines.length, endLine+4); i++) {
    length += 1 + lines[i].length;
    if (length > 500 || next?.location.line === i+1 || /(?: {2}|\\)$/u.test(lines[i-1]) ||
        !proseRow(lines,i) || lines[i].includes("\uFFFC")) return;
    const value = normalized([context[1], ...lines.slice(endLine,i+1)].join("\n")).trim();
    if (price.test(value))
      return { value, location: { ...hit.location, endLine:i+1 } };
  }
}

// Porównuj tylko jednoznaczne przypisania. Dwa hasła mogą dzielić
// wiersz, w którym jedno się kończy, a drugie zaczyna.
function contexts(lines, hits, prices) {
  const index = new Map();
  for (const [i, hit] of hits.entries()) {
    if (!hit.protect || hit.avoid) continue;
    const { line: first, endLine = first } = hit.location;
    const prev = hits[i - 1]?.location;
    if ((prev?.endLine ?? prev?.line) === first || hits[i + 1]?.location.line === endLine) continue;
    const line = fullLine(lines, hit);
    if (line.length > 500 || line.includes("\uFFFC")) continue;
    const context = [line.slice(0, hit.offset), line.slice(hit.offset + hit.location.frag.length)]
      .map(x => normalized(x).trim());
    const tail = priceTail(lines, hit, hits[i+1], line, context);
    if (tail) context[1] = tail.value;
    if (!context.some((x) => /\d/u.test(x))) continue;
    const amount = !context[0] && price.exec(context[1]);
    if (amount) prices.push({
      term:hit.term, first, last:tail?.location.endLine ?? endLine,
      location:{...(tail?.location ?? hit.location),column:1,
        frag:lines.slice(first-1,tail?.location.endLine ?? endLine).join("\n")},
      value:context[1].slice(context[1].indexOf(" ")+1).replace(/\.$/u,""),
    });
    // Tylko pełna cena w złotych. Zachowaj dokładną liczbę groszy i oryginalny fragment.
    const key = amount ? "PLN:" + amount[1].replaceAll(" ","") + (amount[2] ?? "00") : JSON.stringify(context);
    const entry = tail ? { ...hit, location: tail.location } : hit;
    index.set(key, index.has(key) ? null : entry);
  }
  return index;
}

// Po złamaniu między tysiącami a setkami audyt wykrywa osobno liczbę i kwotę.
// Połącz je wyłącznie w rozpoznanej pozycji i po sprawdzeniu całego zapisu.
export function joinPriceGroups(rows, items, prices, amountKey) {
  if (!prices.length) return items;
  const result = [];
  let i = 0;
  for (const item of items) {
    const {line, endLine = line, frag} = item.location;
    while (i < prices.length && prices[i].last < line) i++;
    const entry = prices[i];
    result.push(item);
    if (!entry || item.id !== "KWOTA" || line <= entry.first || endLine !== entry.last) continue;
    const {value} = entry;
    if (value === normalized(frag)) continue;
    for (let j = result.length-2; j >= 0; j--) {
      const first = result[j].location;
      if (result[j].id !== "LICZBA" || first.line < entry.first || first.line >= line) break;
      const start = [...rows[first.line-1]].slice(first.column-1).join("");
      const prefix = [...rows[line-1]].slice(0,item.location.column-1).join("");
      const raw = [start,...rows.slice(first.line,line-1),prefix+frag].join("\n");
      if (normalized(raw) !== value) continue;
      result.splice(j,result.length-j,{id:"KWOTA",key:amountKey(value),location:{...first,endLine,frag:raw}});
      break;
    }
  }
  return result;
}

// Pomiń porównanie kolejności tylko przy pełnym pokryciu obu list kwot.
export function comparePriceList(items, prices, changes) {
  function labels(rows, entries) {
    const amounts = rows.filter(x => x.id === "KWOTA");
    if (amounts.length < 2 || entries.length !== amounts.length) return;
    const result = new Map();
    for (const [i, {term, value, first, last}] of entries.entries()) {
      const {line, endLine = line, frag} = amounts[i].location;
      if (result.has(term) || line < first || endLine > last ||
          value !== normalized(frag)) return;
      result.set(term,{ key:amounts[i].key, location:entries[i].location });
    }
    return result;
  }
  const a = labels(items[0], prices[0]), b = labels(items[1], prices[1]);
  if (!a || !b || a.size !== b.size || ![...a.keys()].every(term=>b.has(term))) return false;
  const different = [...a].filter(([term,item]) => b.get(term).key !== item.key);
  if (!different.length) return true;
  // Dwie różne usługi mogą mieć tę samą cenę. Paruj po nazwie, jeżeli
  // obu stron zmiany nie wskazały już jednoznaczne powiązania z kwotami.
  const before = new Set(), after = new Set();
  for (const change of changes) if (change.id === "TERMIN-WARTOSC") {
    before.add(change.before.line);
    after.add(change.after.line);
  }
  for (const [term,item] of different) {
    const next = b.get(term);
    if (!before.has(item.location.line) || !after.has(next.location.line))
      changes.push({id:"KWOTA",before:item.location,after:next.location});
  }
  return true;
}

export const offerName = /^(?:Pakiet|Plan|Taryfa|Abonament|Panel|Karta) +\p{Lu}\p{L}*$/u;

const cardNumber = String.raw`(?:\d{1,8}|\d{1,3} \d{3}|\d{1,2} \d{3} \d{3})`;
const cardValue = new RegExp(
  String.raw`^((?:Limit|Cena|W cenie): )?(${cardNumber}(?: (?:GB|MB|dni|godzin)|(?:,\d{2})? (?:zł|PLN)))$`, "u"
);

// Krótkie karty ofert. Nazwą musi być cały nagłówek ze słownika.
export function offerCards(lines, glossary, places, markdown = false) {
  if (!glossary || lines.length > 60 || lines.join("\n").length > 2400) return;
  const rows = lines.map((line,i)=>({line:line.trimEnd(),i})).filter(row=>row.line);
  if (rows.length < 4 || rows.length > 36) return;
  const cards = new Map(), groups = new Set();
  let level, group = "", emptyGroup = false;
  for (let j=0; j<rows.length;) {
    const title = rows[j++];
    const match = places ? null : title.line.match(/^(#{1,6}) (.+)$/u);
    const depth = places?.[title.i]?.headingLevel ?? match?.[1].length;
    if (!depth) return;
    const raw = match ? match[2] : title.line;
    const name = markdown && match
      ? Array.from(raw.matchAll(glossary.marked), m => m[2] ?? m[0]).join("")
      : raw;
    if (/^Dla \p{Ll}+(?: \p{Ll}+){0,3}$/u.test(name)) {
      if (emptyGroup || groups.has(name) || (level && (!group || depth+1 !== level))) return;
      groups.add(name);
      group = name;
      level = depth+1;
      emptyGroup = true;
      continue;
    }
    const body = rows[j++];
    if (!body || places?.[body.i]?.headingLevel || (level && level !== depth)) return;
    level = depth;
    if (!offerName.test(name)) return;
    const [hit] = glossaryHits([name],glossary);
    if (!hit?.protect || hit.avoid || hit.location.frag !== name) return;
    const key = JSON.stringify([group,hit.term]);
    if (cards.has(key) || cards.size >= 12) return;
    if (/\d(?:\t|[\p{Zs}\t]{2,})\d/u.test(body.line)) return;
    const field = normalized(body.line).match(cardValue);
    if (!field) return;
    cards.set(key,{level,name,heading:title.i+1,label:field[1],value:field[2],line:body.i+1,index:cards.size});
    emptyGroup = false;
  }
  if (emptyGroup || groups.size === 1) return;
  return cards;
}

export function compareOffers([a,b], [left,right], changes) {
  if (!a || !b || a.size !== b.size) return false;
  // „Jutro” w pełnej, niezmienionej nazwie taryfy nie wyznacza terminu.
  const values = (items, cards, other) => {
    const titles = new Set();
    for (const [key,x] of cards) if (x.name === other.get(key)?.name) titles.add(x.heading);
    return items.filter(x => x.id !== "TERMIN" || !titles.has(x.location.line) || x.location.endLine);
  };
  left = values(left,a,b);
  right = values(right,b,a);
  if (a.size !== left.length || b.size !== right.length) return false;
  const pairs = [];
  for (const [term,x] of a) {
    const y = b.get(term);
    if (!y || x.level !== y.level || x.label !== y.label) return false;
    const first = left[x.index], last = right[y.index];
    if (!["MIARA","KWOTA"].includes(first.id) || first.id !== last.id ||
        x.line !== first.location.line || y.line !== last.location.line ||
        x.value !== normalized(first.location.frag) || y.value !== normalized(last.location.frag)) return false;
    if (first.key !== last.key) pairs.push({id:first.id,before:first.location,after:last.location});
  }
  changes.push(...pairs);
  return true;
}

// Jeden przykład bez pary po uwzględnieniu wszystkich niezmienionych wystąpień.
// Porządek wierszy może być inny. Identycznych kopii nie rozróżniamy po numerze.
function unmatchedExample(positions, rows, paragraphs = false) {
  const side = positions[0].length > positions[1].length ? 0 : 1;
  if (!positions[1-side].length || positions[side].length !== positions[1-side].length + 1) return;
  const counts = new Map();
  const lineIds = new Map();
  function lineId(text) {
    if (!lineIds.has(text)) lineIds.set(text, lineIds.size);
    return lineIds.get(text);
  }
  for (const [i, places] of positions.entries()) {
    for (const loc of places) {
      const first = loc.line - 1, last = (loc.endLine ?? loc.line) - 1;
      if (rows[i][first].length > 500 || rows[i][last].length > 500 || loc.frag.length > 500) return;
      let key;
      if (paragraphs) {
        // Zmienione odstępy dopuszczaj tylko w haśle, w osobnym akapicie.
        if (rows[i][first-1]?.trim() || rows[i][last+1]?.trim()) return;
        const text = rows[i].slice(first,last+1).join("\n");
        const prefix = [...rows[i][first]].slice(0,loc.column-1).join("");
        if (!text.startsWith(loc.frag,prefix.length)) return;
        const suffix = text.slice(prefix.length+loc.frag.length);
        key = JSON.stringify([prefix,loc.frag.replace(spaces," "),suffix]);
      } else {
        key = loc.column + ":" + rows[i].slice(first, last + 1).map(lineId).join(",");
      }
      if (!counts.has(key)) counts.set(key, { times: [0, 0] });
      const item = counts.get(key);
      item.times[i]++;
      if (i === side) item.location = loc;
    }
  }
  let example;
  for (const { times, location } of counts.values()) {
    if (times[0] === times[1]) continue;
    if (example || times[side] !== 1 || times[1-side]) return;
    example = location;
  }
  return example && (side ? { after: example, unmatched: "after" } : { before: example, unmatched: "before" });
}

export function compareGlossary(left, right, glossary, changes, originals = [], prices = [[],[]], markdown = []) {
  const groups = new Map();
  const totals = [],
    bindings = [];
  for (const [i, lines] of [left, right].entries()) {
    const hits = glossaryHits(lines, glossary, originals[i], markdown[i]);
    totals.push(hits.length);
    bindings.push(contexts(lines, hits, prices[i]));
    for (const { term, location, avoid, protect, spelling } of hits) {
      if (!avoid && !protect) continue;
      const id = avoid ? "ZAPIS-SLOWNIKA" : "TERMIN-CHRONIONY";
      const group = JSON.stringify([
        id,
        term,
        spelling ?? "",
      ]);
      if (!groups.has(group)) groups.set(group, { id, term, positions: [[], []] });
      groups.get(group).positions[i].push(location);
    }
  }
  for (const {
    id,
    term,
    positions: [a, b],
  } of groups.values()) {
    if (a.length === b.length || (id === "ZAPIS-SLOWNIKA" && a.length > b.length)) continue;
    const rows = [originals[0] ?? left, originals[1] ?? right];
    const example = unmatchedExample([a,b],rows) ?? unmatchedExample([a,b],rows,true);
    changes.push({ id, term, before: a[0] ?? null, after: b[0] ?? null, counts: [a.length, b.length], ...example });
  }
  for (const [key, a] of bindings[0]) {
    const b = bindings[1].get(key);
    if (!a || !b || a.term === b.term) continue;
    const excerpt = (lines, hit) => ({ ...hit.location, column: 1, frag: fullLine(lines, hit) });
    changes.push({ id: "TERMIN-WARTOSC", before: excerpt(left, a), after: excerpt(right, b) });
  }
  return { terms: glossary.size, before: totals[0], after: totals[1] };
}
