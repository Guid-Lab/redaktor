const scripts = [
  "Latin", "Cyrillic", "Greek", "Han", "Hiragana", "Katakana", "Hangul",
  "Devanagari", "Bengali", "Gurmukhi", "Gujarati", "Tamil", "Telugu",
  "Kannada", "Malayalam", "Oriya", "Sinhala", "Arabic", "Hebrew", "Thai",
  "Armenian", "Georgian", "Common", "Inherited",
].map(name => [name, new RegExp("^\\p{Script=" + name + "}$", "u")]);

function scriptOf(char) {
  if (/[A-Za-z]/.test(char)) return "Latin";
  return scripts.find(([, rx]) => rx.test(char))?.[0] ?? "Other";
}

const invisible = /[\p{Bidi_Control}\u00AD\u200B-\u200D\u2060\uFEFF\u180E\u034F\u{E0001}\u{E0020}-\u{E007F}]/gu;
const point = char => "U+" + char.codePointAt(0).toString(16).toUpperCase().padStart(4, "0");
const broken = /(?:[ÃÅÄÂ][\u0080-\u00BF€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]|â€[\u0080-\u00BF“”™¦]|[�\p{Cs}])+/gu;

export function visible(text) {
  return text.replace(invisible, c => "[" + point(c) + "]");
}

function joinerInContext(line, i) {
  const before = line.slice(Math.max(0, i - 6), i);
  const after = line.slice(i + 1, i + 5);
  if (/\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?$/u.test(before)
      && /^\p{Extended_Pictographic}/u.test(after)) return true;
  return /[\p{L}\p{M}]$/u.test(before) && /^\p{L}/u.test(after)
    && !/^\p{Script=Latin}/u.test(after) && !/\p{Script=Latin}$/u.test(before);
}

export function controlHits(line, emit, firstLine) {
  // Znaki tagów mogą tworzyć flagę emoji. Zostaw długość UTF-16 bez zmian.
  const scan = line.replace(/🏴[\u{E0030}-\u{E0039}\u{E0061}-\u{E007A}]+\u{E007F}/gu, flag => " ".repeat(flag.length));
  for (const { index, 0: ch } of scan.matchAll(invisible)) {
    if (ch === "\uFEFF" && firstLine && index === 0) continue;
    if (/[\u200C\u200D]/u.test(ch) && joinerInContext(line, index)) continue;
    emit(index, /\p{Bidi_Control}/u.test(ch) ? "BIDI" : "NIEWIDOCZNY", point(ch));
  }
}

export function unicodeHits(line, emit, genre) {
  for (const m of line.matchAll(/[\uFF01-\uFF60\uFFE0-\uFFE6]+/gu))
    emit(m.index, "PELNA-SZEROKOSC", m[0]);
  for (const m of line.matchAll(broken)) emit(m.index, "KODOWANIE", m[0]);

  for (const { index, 0: token } of line.matchAll(/\p{L}[\p{L}\p{M}]*/gu)) {
    if (token !== token.normalize("NFC")) emit(index, "NFC", token);
    if (/^[A-Za-ząćęłńóśźżĄĆĘŁŃÓŚŹŻ]+$/.test(token)) continue;
    const names = new Set();
    let foreign;
    let offset = index;
    for (const ch of token) {
      if (/\p{L}/u.test(ch)) {
        const name = scriptOf(ch);
        if (name !== "Common" && name !== "Inherited") {
          names.add(name);
          if (name !== "Latin") foreign ??= { offset, ch };
        }
      }
      offset += ch.length;
    }
    if (!foreign) continue;
    const mixed = names.has("Latin");
    if (!mixed && names.has("Greek") && token.length === 1) continue;
    if (genre === "science" && /^(?:Δ[A-Z]|\p{Script=Greek}(?:max|min))$/u.test(token)) continue;
    emit(mixed ? foreign.offset : index, mixed ? "MIESZANE-PISMA" : "OBCE-PISMO",
      token, { scripts: [...names], codePoint: point(foreign.ch) });
  }
}
