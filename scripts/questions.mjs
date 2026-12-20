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

// Inne słowo pytające: „Nie wiem, kiedy przyjdzie” pyta o czas, „Nie wiem, czy przyjdzie” o sam fakt.
const same = [
  [["w", "jaki", "sposób"], "jak"], [["z", "jakiego", "powodu"], "dlaczego"], [["czemu"], "dlaczego"],
  [["w", "którym", "miejscu"], "gdzie"], [["o", "której", "godzinie"], "kiedy"], [["o", "której"], "kiedy"],
  [["w", "którym", "momencie"], "kiedy"],
];
const askingWord = new Set(["czy", "kiedy", "gdzie", "dlaczego", "jak", "kto", "co", "ile", "skąd", "dokąd", "którędy"]);
const indefinite = new Set(["ktoś", "coś", "gdzieś", "kiedyś", "jakoś"]);
// Pytanie zależne stoi po czasowniku wiedzy, pytania lub mówienia: „nie wiem”, „sprawdź”, „zapytaj”, „wyjaśnij”.
const asks = /^(?:(?:wie|wiem|wiesz|wiemy|wiecie|wiedzą)$|wiedzi|wiedzie|wiedział|wiadom|pamięt|sprawdz|sprawdź|zapyt|pyta|napisz|napisa|podaj|poda[ćłl]|powiedz|wyjaśn|ustal|określ|wskaż|wskaza|opisz|opisa|zdecyd|decyd|zależ|pew(?:ien|na|ni|ność)|pojęci|zastanaw|poinform|informuj|dowied|rozumie|zrozum|ciekaw|oceń|ocen|potwierdź|potwierdz|wytłumacz|sprecyz)/u;

function asked(text) {
  return [...text.matchAll(sentence)].map((m) => {
    const lead = m[0].match(/^\s*/u)[0].length + (m[0].trimStart().match(mark)?.[0].length ?? 0), body = m[0].slice(lead).trimEnd();
    const words = [...body.matchAll(/\p{L}+(?:-\p{L}+)*|,/gu)].map((w) => w[0].toLowerCase());
    for (let i = 0; i < words.length; i++) {
      const hit = same.find(([from]) => from.every((w, j) => words[i + j] === w));
      if (hit) words.splice(i, hit[0].length, hit[1]);
      if (words[i] === "czy" && indefinite.has(words[i + 1])) words.splice(i + 1, 1);
    }
    const question = text[m.index + m[0].length] === "?", slots = [];
    words.forEach((w, i) => {
      if (!askingWord.has(w)) return;
      if (i === 0 ? question : words[i - 1] === "," && words.slice(Math.max(0, i - 4), i - 1).some((x) => asks.test(x)))
        slots.push({ word: w, key: [...words.slice(0, i), "_", ...words.slice(i + 1)].join(" ") });
    });
    return { at: m.index + lead, size: body.length + (/[.!?]/u.test(text[m.index + m[0].length] ?? "") ? 1 : 0), slots };
  }).filter((x) => x.slots.length);
}

export function compareAsking(rows, changes) {
  const texts = rows.map((lines) => lines.join("\n"));
  if (texts[0] === texts[1]) return;
  const [first, second] = texts.map(asked), used = new Set();
  for (const a of first)
    for (const s of a.slots) {
      const b = second.find((y) => !used.has(y) && y.slots.some((t) => t.key === s.key && t.word !== s.word));
      // To samo zdanie z tym samym słowem zostało w drugiej wersji: „Nie wiem, kiedy. Nie wiem, czy.”
      if (!b || second.some((y) => y.slots.some((t) => t.key === s.key && t.word === s.word))) continue;
      used.add(b);
      changes.push({ id: "SLOWO-PYTAJNE", before: location(texts[0], a), after: location(texts[1], b) });
    }
}
