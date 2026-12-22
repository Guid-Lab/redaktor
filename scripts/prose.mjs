export function startsListItem(line) {
  return /^\s*(?:[-*+•]|\d+[.)]|\p{L}\))\s/u.test(line);
}

export function proseRow(lines, i) {
  const line = lines[i];
  return line.trim() && !/[|"\t]| {3}/u.test(line)
    && !startsListItem(line) && !/^\s*(?:#{1,6}\s|>)/u.test(line)
    && !/^\s*(?:=+|-+)\s*$/u.test(lines[i + 1] ?? "");
}

// Maski zachowują indeksy UTF-16 używane przez RegExp. Nie dopasowuj słów przez maskę.
const mask = s => s.replace(/[^\n]+/g, part => "\uFFFC".repeat(part.length));

function inlineCode(line) {
  const runs = [...line.matchAll(/\x60+/g)];
  const next = new Map();
  for (let i = runs.length - 1; i >= 0; i--) {
    const run = runs[i];
    run.close = next.get(run[0]);
    next.set(run[0], i);
  }
  let out = "", start = 0;
  for (let i = 0; i < runs.length; i++) {
    const run = runs[i];
    if (run.close === undefined) continue;
    const end = runs[run.close].index + run[0].length;
    out += line.slice(start, run.index) + mask(line.slice(run.index, end));
    start = end;
    i = run.close;
  }
  return out + line.slice(start);
}

// Przy uszkodzonym Markdown samotny znacznik nie powinien ukryć końca dokumentu.
// Jeden przebieg od końca wystarcza też dla wielu niedomkniętych bloków.
const fenceMarker = /^ {0,3}(\x60{3,}|~{3,})(.*)$/;

function unmatchedFences(rows) {
  const maxClose = { "~": 0, "\x60": 0 };
  const unmatched = new Set();
  for (let i = rows.length - 1; i >= 0; i--) {
    const m = rows[i].match(fenceMarker);
    if (!m) continue;
    const ch = m[1][0], size = m[1].length;
    if (maxClose[ch] < size) unmatched.add(i);
    if (!m[2].trim()) maxClose[ch] = Math.max(maxClose[ch], size);
  }
  return unmatched;
}

export function maskCode(rows, warn) {
  const unmatched = unmatchedFences(rows);
  const out = [];
  let fence, indented = false, paragraph = [];
  function flush() {
    if (!paragraph.length) return;
    if (!paragraph.some(row => row.includes("\x60"))) {
      for (const row of paragraph) out.push(row);
    } else {
      for (const row of inlineCode(paragraph.join("\n")).split("\n")) out.push(row);
    }
    paragraph = [];
  }
  for (let i = 0; i < rows.length; i++) {
    const line = rows[i];
    if (fence) {
      if (fence.test(line)) fence = null;
      out.push("");
      continue;
    }
    indented = /^(?: {4}| {0,3}\t)/.test(line) && (indented || !i || !rows[i - 1].trim());
    if (indented || !line.trim() || /^ {0,3}>/.test(line)) {
      flush();
      out.push(indented ? "" : line);
      continue;
    }
    const open = line.match(fenceMarker);
    if (open && !(open[1][0] === "\x60" && open[2].includes("\x60"))) {
      flush();
      const mark = open[1];
      if (unmatched.has(i)) warn(i, line.indexOf(mark), mark);
      else fence = new RegExp("^ {0,3}" + mark[0] + "{" + mark.length + ",}\\s*$");
      out.push("");
      continue;
    }
    paragraph.push(line);
  }
  flush();
  return out;
}

// Ogranicz niezamknięty cel do kolejnego odnośnika. Nie przeszukuj
// ponownie całego końca wiersza po każdym niedomkniętym „](”.
function maskDestinations(line) {
  let start = line.indexOf("](");
  if (start < 0) return line;
  let result = "", cursor = 0;
  while (start >= 0) {
    const next = line.indexOf("](", start + 2);
    const stop = next < 0 ? line.length : next;
    let depth = 1, close = "", leading = true, nested = false;
    for (let i = start + 2; i < stop; i++) {
      const c = line[i];
      if (c === "\\") { i++; leading = false; continue; }
      if (close) {
        if (c === close) close = "";
        continue;
      }
      if (/[ \t]/u.test(c)) {
        if (leading) continue;
        if (nested && depth === 1) {
          while (i+1 < stop && /[ \t]/u.test(line[i+1])) i++;
          if (!['"', "'", "(", ")"].includes(line[i+1])) break;
        }
        continue;
      }
      if (leading && c === "<") close = ">";
      else if (depth === 1 && (c === '"' || c === "'") && /[ \t]/u.test(line[i-1])) close = c;
      else if (c === "(") { depth++; nested = true; }
      else if (c === ")" && --depth === 0) {
        result += line.slice(cursor, start) + mask(line.slice(start, i+1));
        cursor = i+1;
        break;
      }
      leading = false;
    }
    start = next;
  }
  return result + line.slice(cursor);
}

// Miejsca znaczników wyróżnienia w wierszu. Nieparzysta liczba przed adresem oznacza otwarte wyróżnienie.
function markPlaces(row) {
  const places = new Map();
  for (const m of row.matchAll(/(?<![\p{L}\p{N}*_])[*_]+|[*_]+(?![\p{L}\p{N}*_])/gu)) {
    if (m[0].length > 3) continue;
    if (!places.has(m[0])) places.set(m[0], []);
    places.get(m[0]).push(m.index);
  }
  return (marks, at) => {
    const list = places.get(marks) ?? [];
    let low = 0, high = list.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (list[middle] < at) low = middle + 1;
      else high = middle;
    }
    return [low, list.length - low];
  };
}

// Adres kończy się przed interpunkcją, niesparowanym nawiasem i znacznikiem wyróżnienia otwartym przed nim.
function addressEnd(url, opened) {
  let end = url.length, spare = url.split(")").length - url.split("(").length;
  for (;;) {
    const was = end;
    while (end && ".,!?;:".includes(url[end - 1])) end--;
    while (spare > 0 && url[end - 1] === ")") [end, spare] = [end - 1, spare - 1];
    let start = end;
    while (start && "*_".includes(url[start - 1])) start--;
    if (opened(url.slice(start, end))) end = start;
    if (end === was) return end;
  }
}

export function proseLines(rows) {
  return rows.map(line => {
    if (/^ {0,3}>/.test(line)) return "";
    let places;
    return maskDestinations(line)
      .replace(/(?:https?:\/\/|www\.)[^\s<>"„”»«\uFFFC]+/giu, (url, at, row) => {
        const bare = url.slice(0, addressEnd(url, marks => (places ??= markPlaces(row))(marks, at)[0] % 2));
        return mask(bare) + url.slice(bare.length);
      })
      .replace(/(?<![\p{L}\p{N}_.+-])[\p{L}\p{N}_.+-]+@[\p{L}\p{N}.-]*[\p{L}\p{N}]/gu, (address, at, row) => {
        const [marks] = /^_*/u.exec(address);
        if (!marks || !((places ??= markPlaces(row))(marks, at + address.length)[1] % 2)) return mask(address);
        return marks + mask(address.slice(marks.length));
      });
  });
}

// Przy kilku wierszach końcowy znak po liczbie może oznaczać cale.
// Adres i kod w akapicie zostawiają maskę. Granicę bloku wyznacza pusty wiersz.
const inner = String.raw`(?:[^„“”"\n]|(?<=[\s(])"(?=\S)[^„“”"\n]*")`;
// Para z różnych znaków. Gdy dalej w akapicie stoi ”, prosty znak po „ jest częścią cytatu, np. oznacza cale.
const mixed = [
  String.raw`„(?=\S)(?:${inner}|\n(?!\s*(?:\n|$)))*(?<=\S)"(?![\p{L}\p{N}"])(?!(?:[^„“”\n]|\n(?!\s*\n))*(?:”|(?<=\S)“))`,
  String.raw`(?<![\p{L}\p{M}\p{N}\\])"(?=\S)[^„“”"\n]*(?<=\S)”(?![\p{L}\p{N}])`,
  String.raw`(?<=^|[\s(\[])”(?=[\p{L}\p{N}])[^„“”"\n]*(?<=\S)[”"](?![\p{L}\p{N}])`,
  String.raw`(?<=^|[\s(\[]),,(?=[\p{L}\p{N}])(?:(?!,,|'')[^„“”"\n])*(?<=\S)(?:[”"]|''|,,)(?![\p{L}\p{N}])`,
].join("|");
const quoted = new RegExp([
  /„[^„“”]*[”“]|“[^“”]*”|«[^«»]*»|»[^«»]*«/u,
  /(?<![\p{L}\p{M}\p{N}\\])"(?=\S)[^"\n]*"/u,
  /(?<![\p{L}\p{M}\p{N}\\])"(?=\S)[^"\n„“”«»|\t]*\n[^"„“”«»|\t]*(?<![\s\p{N}\\])"(?=$|[\s.,;:!?…)\]])/u,
  /(?<=\p{N})"/u,
].map(pattern => pattern.source).join("|"), "gu");
// Cytat w cytacie z tymi samymi znakami. Zewnętrzny musi się domknąć przed pustym wierszem, nagłówkiem lub punktorem.
const around = String.raw`(?:[^„“”\n]|\n(?!\s*(?:$|#{1,6} |[-*+•] )))*`;
const closing = String.raw`(?:”|(?<=\S)“)(?![\p{L}\p{N}])`;
const nested = `„${around}(?:„${around}${closing}${around})+${closing}`;
const isNested = s => s[0] === "„" && s.lastIndexOf("„") > 0;
const pairs = new RegExp(nested + "|" + mixed + "|" + quoted.source, "gmu");
const isMixed = s => s.length > 1 && (/^(?:,,|”)/u.test(s) || /^„[^]*"$|^"[^]*”$/u.test(s));

function quoteBoundary(row) {
  const text = row.trim();
  return !text || startsListItem(row) || /^#{1,6}(?: |$)/u.test(text) ||
    /^(?:=+|-+|([*_\-])(?: *\1){2,})$/u.test(text);
}

// Przy łamaniu cytatu zachowaj granice wierszy. Niedomknięta para nie ukrywa reszty pliku.
export function protectQuotes(lines, whole = false, onMixed, onNested) {
  return lines.join("\n")
    .replace(pairs, (s, at) => {
      const unlike = isMixed(s);
      if ((unlike || s.startsWith('"')) && s.includes("\n") &&
          s.split("\n").some(quoteBoundary)) return s;
      if (unlike) {
        onMixed?.(at, s);
        return mask(s);
      }
      if (onNested && isNested(s)) for (const m of s.slice(1).matchAll(/„[^„“”]*[”“]/gu)) onNested(at + 1 + m.index, m[0]);
      if (whole) return s.length === 1 ? s : mask(s);
      if (s.length === 1) return mask(s); // Oznaczenie cali.
      // Pozostaw widoczne tylko niedomknięte „ i nie myl końca niemieckiego cytatu z początkiem angielskiego.
      const first = s[0] === "„" ? mask("„") : s[0];
      const last = s.endsWith("“") ? mask("“") : s.at(-1);
      return first + mask(s.slice(1, -1)) + last;
    })
    .split("\n");
}

// Porównuj odstępy jak zwykłe spacje, ale w raporcie pokaż zapis z obu wierszy.
export function continuedStatement(raw, location, next, trailing, limit, original = next) {
  const tail = next.match(/^\p{Zs}*\p{Ll}[\p{Ll}\p{Zs}]*[.!](?=\p{Zs}|$)/u)?.[0];
  if (!tail || raw.length + tail.length > limit) return;
  return {
    raw: raw + " " + tail.replace(/\p{Zs}/gu, " "),
    location: { ...location, endLine:location.line+1, frag:location.frag + trailing + "\n" + original.slice(0,tail.length) },
  };
}

// Zdanie nie przechodzi przez pusty wiersz, nagłówek, linię poziomą, punkt listy ani komórkę tabeli.
const marker = /^\s*(?:#{1,6}|[-*+•]|\d+[.)]|\p{L}\))\s+/u;
const divider = /^(?=[^|]*\|)(?=.*-)[\s|:-]+$/u;

export function textBlocks(rows) {
  const blocks = [];
  let at = 0, open = null, table = false;
  rows.forEach((row, i) => {
    const text = row.trim();
    table = row.includes("|") && (table || text.startsWith("|") || divider.test(rows[i + 1] ?? ""));
    if (table) {
      open = null;
      for (const m of row.matchAll(/(?:\\.|[^|\\]|\\$)+/gu)) blocks.push({ start: at + m.index, end: at + m.index + m[0].length, label: true });
    } else if (quoteBoundary(row)) {
      open = null;
      const lead = marker.exec(row)?.[0].length;
      if (lead) {
        const block = { start: at + lead, end: at + row.length, label: /^#/u.test(text) };
        blocks.push(block);
        if (!block.label) open = block;
      }
    } else if (open) open.end = at + row.length;
    else blocks.push(open = { start: at, end: at + row.length, label: false });
    at += row.length + 1;
  });
  return blocks;
}

export function sentencesOf(prose) {
  const sentences = [];
  let start = 0;
  for (const m of prose.matchAll(/[.!?]+[”»«"’)]*(?=\s|$)/gu)) {
    const end = m.index + m[0].length;
    if (m[0] === "." && end < prose.length) {
      const prefix = prose.slice(Math.max(start, end - 12), end);
      if (/(?:^|[^\p{L}])(?:np|m\.in|tj|tzn|prof|inż|ul|art|ust|nr|godz)\.$/iu.test(prefix)) continue;
      if (/(?:^|[^\p{L}])(?:tys|mln|r|zł|itp|itd)\.$/iu.test(prefix)
          && /^\s+[\p{Ll}\d]/u.test(prose.slice(end))) continue;
    }
    sentences.push({ start, end });
    start = end;
  }
  if (start < prose.length) sentences.push({ start, end: prose.length });
  return sentences.filter(({ start, end }) => /[\p{L}\p{N}]/u.test(prose.slice(start, end)));
}
