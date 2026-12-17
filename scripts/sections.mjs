// Sekcje przestawione razem z nagłówkami (Markdown albo style nagłówków DOCX) porównujemy w kolejności pierwszej wersji.
import { maskCode } from "./prose.mjs";

const heading = /^ {0,3}(#{1,6})[ \t]+(\S.*?)(?:[ \t]+#+)?[ \t]*$/u;
// Nagłówek podkreślony znakami „===” (poziom 1) lub „---” (poziom 2). Po punkcie listy, cytacie i tabeli „---” to zwykła linia.
const underlined = /^ {0,3}(=+|-+)[ \t]*$/u;
const unusual = /^ {0,3}(?:[-*+>|]|\d+[.)][ \t])/u;
const numbered = /^(?:(?:rozdział|część|sekcja|krok|etap|punkt|pkt|§)\s*)?(?:\d+(?:\.\d+)*|[ivxlc]+(?=[.):]))[.):]*\s+(?=\S)/u;

// Nazwa sekcji bez wyróżnienia i numeru: „## 2. **Ceny**” to „ceny”.
function nameOf(raw) {
  const name = raw.normalize("NFC").replace(/[*_]/gu, "").replace(/\s+/gu, " ").trim().toLowerCase();
  return name.replace(numbered, "");
}

// Nagłówki Markdown: { start, level, name }. „Undefined”, gdy podziału nie da się odczytać.
function readMarkdown(rows) {
  const plain = maskCode(rows, () => {}), found = [];
  const opening = plain[0]?.trim() === "---" ? plain.findIndex((row, i) => i && /^(?:---|\.\.\.)\s*$/u.test(row)) : -1;
  const text = (i) => i > opening && plain[i].trim() && !heading.test(plain[i]) && !underlined.test(plain[i]);
  for (let i = opening + 1; i < plain.length; i++) {
    const line = plain[i].match(underlined);
    if (line) {
      let top = i;
      while (text(top - 1)) top--;
      if (top === i || unusual.test(plain[top])) continue;
      if (top < i - 1) return;
      found.push({ start: top, level: line[1][0] === "=" ? 1 : 2, name: nameOf(rows[top]) });
    } else if (heading.test(plain[i])) {
      const [, marks, name] = rows[i].match(heading);
      found.push({ start: i, level: marks.length, name: nameOf(name) });
    }
  }
  return found;
}

// Nagłówek DOCX to akapit ze stylem. Złamany ręcznie zajmuje kilka wierszy.
function readStyles(rows, places) {
  const found = [];
  for (const [i, place] of places.entries()) {
    if (!place?.headingLevel || !rows[i]?.trim()) continue;
    if (i && places[i - 1]?.paragraph === place.paragraph && found.at(-1)?.paragraph === place.paragraph) found.at(-1).name += " " + nameOf(rows[i]);
    else found.push({ start: i, level: place.headingLevel, name: nameOf(rows[i]), paragraph: place.paragraph });
  }
  return found;
}

// Drzewo sekcji: każda ma początek, koniec (bez niego) i podsekcje.
function outline(rows, places) {
  const found = places ? readStyles(rows, places) : readMarkdown(rows);
  if (!found?.length) return;
  const root = { level: 0, start: 0, end: rows.length, parts: [] }, open = [root];
  for (const { start, level, name } of found) {
    while (open.at(-1).level >= level) open.pop().end = start;
    const part = { level, start, end: rows.length, name, parts: [] };
    open.at(-1).parts.push(part);
    open.push(part);
  }
  return root;
}

// Pary sekcji o tej samej nazwie. Nazwa powtórzona w tym samym miejscu drzewa niczego nie wskazuje.
function pairsOf(first, second) {
  const [a, b] = [first, second].map((list) => {
    const names = new Map();
    for (const part of list) names.set(part.name, names.has(part.name) ? null : part);
    return names;
  });
  const pairs = new Map(first.filter((x) => a.get(x.name) && b.get(x.name)).map((x) => [b.get(x.name), x]));
  const used = new Set(pairs.values()), [left, right] = [first.filter((x) => !used.has(x)), second.filter((x) => !pairs.has(x))];
  // Jedna sekcja bez pary po obu stronach: najpewniej zmieniono jej nazwę.
  if (pairs.size && left.length === 1 && right.length === 1) pairs.set(right[0], left[0]);
  return pairs;
}

// Przestawione są sekcje spoza najdłuższego ciągu, który zachował kolejność.
function shifted(places) {
  const tails = [], prior = [];
  for (const [i, place] of places.entries()) {
    let low = 0, high = tails.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (places[tails[middle]] < place) low = middle + 1;
      else high = middle;
    }
    prior[i] = tails[low - 1];
    tails[low] = i;
  }
  const kept = new Set();
  for (let i = tails.at(-1); i !== undefined; i = prior[i]) kept.add(i);
  return places.map((_, i) => i).filter((i) => !kept.has(i));
}

// Pary w całym drzewie. „Undefined”, gdy sekcja zmieniła rozdział nadrzędny, bo wtedy kolejność nie wyjaśnia zmian.
function matchTrees(first, second) {
  const all = new Map([[second, first]]), counts = new Map();
  for (const [b, a] of all) for (const [x, y] of pairsOf(a.parts, b.parts)) all.set(x, y);
  const used = new Set(all.values());
  const count = (parent, key, side) => {
    for (const x of parent.parts) {
      if (side ? !all.has(x) : !used.has(x)) {
        const places = counts.get(x.name) ?? new Map();
        const pair = places.get(key(parent)) ?? [0, 0];
        pair[side]++;
        counts.set(x.name, places.set(key(parent), pair));
      }
      count(x, key, side);
    }
  };
  count(first, (x) => x, 0);
  count(second, (x) => all.get(x) ?? x, 1);
  for (const places of counts.values()) {
    const changes = [...places.values()].map(([a, b]) => b - a);
    if (changes.some((x) => x > 0) && changes.some((x) => x < 0)) return;
  }
  return all;
}

// Zwraca drugi tekst z sekcjami w kolejności pierwszego, miejsca wierszy i przestawione sekcje.
// „Places” to opis wierszy DOCX. Bez niego tekst jest w Markdown.
export function sameSections(before, after, places = []) {
  const source = after.split(/\r?\n/), first = outline(before.split(/\r?\n/), places[0]), second = first && outline(source, places[1]);
  const pairs = second && matchTrees(first, second);
  if (!pairs) return;
  const order = [], moved = [];
  const emit = (b) => {
    const rank = new Map(pairs.get(b)?.parts.map((x, i) => [x, i])), place = (x) => rank.get(pairs.get(x));
    const known = b.parts.filter((x) => pairs.has(x)), sorted = [...known].sort((x, y) => place(x) - place(y));
    for (let i = b.start; i < (b.parts[0]?.start ?? b.end); i++) order.push(i);
    for (const i of shifted(known.map(place))) moved.push({ before: pairs.get(known[i]).start + 1, after: known[i].start + 1 });
    let next = 0;
    for (const x of b.parts) emit(pairs.has(x) ? sorted[next++] : x);
  };
  emit(second);
  if (!moved.length) return;
  moved.sort((x, y) => x.before - y.before);
  // Nagłówek nie może się skleić z akapitem, który przedtem kończył dokument. Dodany pusty wiersz wskazuje ten akapit.
  const lines = [];
  for (const [n, i] of order.entries()) {
    if (n && order[n - 1] !== i - 1 && source[order[n - 1]].trim()) lines.push(-order[n - 1] - 1);
    lines.push(i);
  }
  return {
    text: lines.map((i) => (i < 0 ? "" : source[i])).join("\n"),
    places: places[1] && lines.map((i) => (i < 0 ? {} : places[1][i])),
    lines: lines.map((i) => (i < 0 ? -i - 1 : i)),
    moved,
  };
}

// Wynik wraca do numerów wierszy drugiego dokumentu.
export function restoreLines(result, lines) {
  const seen = new Set();
  const visit = (value, second) => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (second)
      for (const key of ["line", "endLine", "targetLine"]) if (typeof value[key] === "number") value[key] = lines[value[key] - 1] + 1;
    const own = value.side === "after" || (second && value.side !== "before");
    for (const [key, inner] of value instanceof Map ? value : Object.entries(value))
      visit(inner, /before/iu.test(key) ? false : /after|related/iu.test(key) ? true : own);
  };
  visit(result, false);
}
