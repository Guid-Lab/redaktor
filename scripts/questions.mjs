// Pytanie zamienione w stwierdzenie: „Czy umowa jest ważna?” i „Umowa jest ważna.”
// Pytanie niczego nie potwierdza, więc to samo zdanie bez znaku zapytania mówi już coś innego.
import { location, sentence } from "./sources.mjs";

const mark = /^(?:[-*+•]|\d+[.)]|#{1,6})\p{Zs}+/u;
// „Jak złożyć wniosek” bez znaku zapytania to nadal pytanie albo tytuł.
const asking = /^(?:jak\p{L}*|kto|kogo|komu|kim|co|czego|czemu|czym|gdzie|kiedy|dlaczego|ile|skąd|dokąd|którędy|po co|któr\p{L}+|czyj\p{L}*)(?!\p{L})/iu;
// Treść zdania bez „czy” na początku, wielkości liter i odstępów.
const key = (body) => body.replace(/^czy\p{Zs}+/iu, "").replace(/\s+/gu, " ").trim().toLowerCase();

function read(text) {
  return [...text.matchAll(sentence)].map((m) => {
    const lead = m[0].match(/^\s*/u)[0].length + (m[0].trimStart().match(mark)?.[0].length ?? 0), body = m[0].slice(lead).trimEnd();
    const end = text[m.index + m[0].length] ?? "";
    return { at: m.index + lead, size: body.length + (/[.!?]/u.test(end) ? 1 : 0), question: end === "?", key: key(body) };
  }).filter((x) => x.key);
}

export function compareQuestions(rows, changes) {
  const texts = rows.map((lines) => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some((x) => x.includes("?"))) return;
  const both = texts.map(read), taken = [new Set(), new Set()];
  for (const n of [0, 1]) {
    for (const x of both[n]) {
      // „Nie wiem, czy umowa jest ważna?” to nadal pytanie zależne.
      if (!x.question || asking.test(x.key) || /(?<!\p{L})czy(?!\p{L})/u.test(x.key)) continue;
      const other = both[1 - n];
      // To samo pytanie zostało albo stwierdzenie stało już obok pytania: „Czy umowa jest ważna? Umowa jest ważna.”
      if (other.some((y) => y.question && y.key === x.key) || both[n].some((y) => !y.question && y.key === x.key)) continue;
      // Pytanie z odpowiedzią „Tak” mówi to samo co stwierdzenie: „Czy umowa jest ważna? Tak.”
      if (/^tak(?!\p{L})/u.test(both[n][both[n].indexOf(x) + 1]?.key ?? "")) continue;
      const y = other.find((z) => !z.question && z.key === x.key && !taken[1 - n].has(z));
      if (!y) continue;
      taken[1 - n].add(y);
      const [a, b] = n ? [y, x] : [x, y];
      changes.push({ id: "PYTANIE", before: location(texts[0], a), after: location(texts[1], b) });
    }
  }
}
