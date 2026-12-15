// Warianty zapisu, bez rozstrzygania, który z nich wybrać.
const families = [
  ["mail", /^(e[-‑‐]?mail|mail)(?:a|em|u|e|i|om|ami|ach)?$/u],
  ["online", /^(on[-‑‐]?line)$/u],
  ["offline", /^(off[-‑‐]?line)$/u],
  ["webinar", /^(webinar|webinarium)(?:u|em|y|ów|ami|ach)?$/u],
];
const stop = new Set("bardzo będzie będziecie dzięki jeszcze jednak można należy naszej naszego podczas ponieważ przez przed przede również swoich swojej siebie tego także zawsze został została zostało zostały".split(" "));

export function documentHits(lines, genre, emit) {
  const variants = new Map();
  const echo = !["legal", "science"].includes(genre);
  let current, paragraph;
  function endParagraph() {
    if (!current) return;
    if (paragraph && echo) {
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
    const list = /^\s*(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|\|)/u.test(line);
    if (!line.trim() || list) {
      endParagraph();
      if (!list) continue;
      paragraph = null;
    }
    let previous;
    if (!list && !current) current = { start: [], words: new Map() };
    for (const { index: at, 0: raw } of line.matchAll(/\p{L}[\p{L}\p{M}]*(?:[-‑‐]\p{L}[\p{L}\p{M}]*)*/gu)) {
      const key = raw.normalize("NFC").toLowerCase();
      const item = { row, at, raw, key };
      for (const [family, rx] of families) {
        const match = key.match(rx);
        if (!match) continue;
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
      if (previous?.key === key && !["tuż", "raz", "tak", "no", "to", "co", "nie"].includes(key)
          && /^\s+$/u.test(line.slice(previous.end, at))) {
        emit(row, at, "PODWOJNE-SLOWO", raw);
      }
      previous = { key, end: at + raw.length };
      if (!current || !echo) continue;
      current.first ??= item;
      current.last = item;
      if (current.start.length < 3) current.start.push(item);
      if (key.length >= 6 && !stop.has(key) && !current.words.has(key)) current.words.set(key, item);
    }
  }
  endParagraph();
}
