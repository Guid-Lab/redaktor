// Długie wtrącenie w środku zdania: nawias, para myślników albo zdanie względne
// tuż po podmiocie, zamknięte przecinkiem. Próg to decyzja projektu, nie norma.
export const MIN_WORDS = 12;
const WORD = /\p{L}[\p{L}\p{M}]*/gu;
const count = s => (s.match(WORD) || []).length;
const DASH = /(?<=[\p{L}\p{N},)”»])[ \u00A0]+[–—][ \u00A0\n]+(?=[\p{L}\p{N}„«(])/gu;
const RELATIVE = /^([^\p{P}\n]{1,60}?), ((?:(?:w|we|z|ze|na|do|od|o|po|przez|dla|przy|u|za|pod|nad|przed|między|wobec|wśród|dzięki)\s+)?któr(?:y|a|e|zy|ego|ej|emu|ym|ymi|ych|ą))\s/u;
const JOINED = /^(?:i|a|oraz|lub|albo|ale|lecz|czy|ani|bądź|więc|tudzież)$/u;
// Wyliczenie przykładów w nawiasie („np. więc, dlatego, toteż…”) to lista, nie wtrącona myśl.
const enumeration = s => {
  const parts = s.replace(/^\(\s*(?:np\.|m\.in\.|zob\.|tj\.|czyli|w tym)?/u, "").split(/[,;]/u).map(count).filter(Boolean);
  return parts.length >= 4 && parts.reduce((a, b) => a + b, 0) <= parts.length * 3.5;
};
const citation = s => /\b(?:1[5-9]|20)\d\d[a-z]?\b/u.test(s) && /;|et al\.|\bi in\.|\bs\. ?\d/u.test(s);

export function insertions(sentence) {
  const found = [];
  let depth = 0, open = -1;
  for (let i = 0; i < sentence.length; i++) {
    if (sentence[i] === "(" && sentence[i - 1] !== "]") { if (depth++ === 0) open = i; }
    else if (sentence[i] === ")" && depth && --depth === 0) {
      const inside = sentence.slice(open, i);
      if (!citation(inside) && !enumeration(inside)) found.push({ kind: "nawias", at: open, end: i + 1 });
    }
  }
  const dashes = [...sentence.matchAll(DASH)];
  if (dashes.length === 2 && !/(?:^|\n)[ \t]*[–—]/u.test(sentence)) {
    const [a, b] = dashes;
    const at = a.index + a[0].search(/[–—]/u);
    if (!/;/u.test(sentence.slice(at, b.index))) found.push({ kind: "myślniki", at, end: b.index + b[0].search(/[–—]/u) + 1 });
  }
  const lead = Math.max(0, sentence.search(/\S/u));
  const relative = sentence.slice(lead).match(RELATIVE);
  if (relative && count(relative[1]) <= 4) {
    const at = lead + relative[1].length + 2;
    const close = sentence.indexOf(",", at);
    const next = close > 0 && sentence.slice(close + 1).match(WORD)?.[0];
    if (next && !JOINED.test(next) && !/;/u.test(sentence.slice(at, close))) found.push({ kind: "zdanie względne", at, end: close });
  }
  const balanced = s => (s.match(/\(/gu) || []).length === (s.match(/\)/gu) || []).length;
  const letter = sentence.search(/\p{L}/u);
  return found.filter(({ at, end }) => letter >= 0 && letter < at
      && !/[•→]|\n[ \t]*\n/u.test(sentence.slice(at, end)) && balanced(sentence.slice(at, end))
      && /^[\s,]*\p{Ll}/u.test(sentence.slice(end))
      && count(sentence.slice(at, end)) >= MIN_WORDS)
    .map(item => ({ ...item, words: count(sentence.slice(item.at, item.end)) }));
}
