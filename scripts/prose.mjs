// Maski zachowują indeksy UTF-16 używane przez RegExp. Nie dopasowuj słów przez maskę.
const mask = s => "\uFFFC".repeat(s.length);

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

export function proseLines(text) {
  let fence;
  return text.split(/\r?\n/).map(line => {
    if (fence) {
      if (fence.test(line)) fence = null;
      return "";
    }
    const open = line.match(/^ {0,3}(\x60{3,}|~{3,})/);
    if (open) {
      fence = new RegExp("^ {0,3}" + open[1][0] + "{" + open[1].length + ",}\\s*$");
      return "";
    }
    if (/^ {0,3}>/.test(line)) return "";
    return inlineCode(line)
      .replace(/\]\([^)\n]+\)/g, mask)
      .replace(/(?:https?:\/\/|www\.)[^\s<>"„”»«\uFFFC]+/giu, url => {
        let end = url.length;
        while (end && ".,!?;:".includes(url[end - 1])) end--;
        const bare = url.slice(0, end);
        return mask(bare) + url.slice(bare.length);
      })
      .replace(/(?<![\p{L}\p{N}_.+-])[\p{L}\p{N}_.+-]+@[\p{L}\p{N}.-]*[\p{L}\p{N}]/gu, mask);
  });
}

// Przy łamaniu cytatu zachowaj granice wierszy. Niedomknięta para nie ukrywa reszty pliku.
export function protectQuotes(lines) {
  return lines.join("\n")
    .replace(/„[^„“”]*[”“]|“[^“”]*”|«[^«»]*»|»[^«»]*«|"[^"\n]*"/gu, s =>
      // Znak kończący niemiecki cytat nie jest otwarciem angielskiego.
      s[0] + s.slice(1, -1).replace(/[^\n]+/g, mask) + (s.endsWith("“") ? mask("“") : s.at(-1)))
    .split("\n");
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
