import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { sentencesOf, maskCode, proseLines, protectQuotes } from "./prose.mjs";

// Jedno wywołanie na dokument lub parę dokumentów, bez plików pośrednich.
export function morphology(texts) {
  const forms = new Set();
  for (const text of texts) {
    const lines = protectQuotes(proseLines(maskCode(text.split(/\r?\n/), () => {})), true);
    for (const line of lines)
      for (const [word] of line.matchAll(/[\p{L}\p{M}]+/gu)) {
        if (word.length > 80) continue;
        forms.add(word.normalize("NFC"));
        if (forms.size > 50000)
          throw new Error("Zbyt wiele różnych form dla Morfeusza. Podziel dokument na części.");
      }
  }
  const input = [...forms];
  const r = spawnSync(
    process.env.REDAKTOR_PYTHON || "python3",
    ["-I", "-B", fileURLToPath(new URL("./morfologia.py", import.meta.url))],
    {
      input: JSON.stringify(input),
      encoding: "utf8",
      timeout: 30000,
      maxBuffer: 32 * 1024 * 1024,
    },
  );
  if (r.error?.code === "ENOENT" || r.status === 4)
    throw new Error(
      "Brak Pythona lub pakietu morfeusz2. Sprawdź REDAKTOR_PYTHON albo uruchom bez --morfeusz.",
    );
  if (r.error || r.status !== 0)
    throw new Error("Nie udało się wykonać analizy Morfeuszem. Sprawdź środowisko lub podziel dokument.");
  const result = JSON.parse(r.stdout);
  if (result.forms.length !== input.length) throw new Error("Niepełny wynik Morfeusza.");
  const functional = new Set(input.filter((_, i) => result.functional?.[i]));
  const gerunds = { acc: new Map(), gen: new Map() };
  for (const [i, readings] of result.forms.entries()) {
    for (const [lemma, tag] of readings) {
      if (!tag.startsWith("ger:")) continue;
      for (const grammaticalCase of tag.split(":")[2].split(".")) {
        const forms = gerunds[grammaticalCase];
        if (!forms) continue;
        if (!forms.has(input[i])) forms.set(input[i], new Set());
        forms.get(input[i]).add(lemma);
      }
    }
  }
  const lexicon = new Map(
    input.map((word, i) => [
      word,
      result.forms[i].filter(([,tag]) => !tag.startsWith("ger:")).map(([lemma, tag, name, archaic]) => {
        const [pos, count, third, fourth] = tag.split(":");
        return {
          lemma,
          pos,
          thirdPerson: pos === "fin" && third === "ter",
          name,
          archaic,
          numbers: (count ?? "").split("."),
          adjDat: pos === "adj" && third.split(".").includes("dat"),
          adjCases: pos === "adj" ? third.split(".") : [],
          cases: pos === "subst" ? third.split(".") : [],
          genders: ["subst", "adj"].includes(pos)
            ? fourth.split(".")
            : pos === "praet"
              ? third.split(".")
              : [],
        };
      }),
    ]),
  );
  return {
    gerunds: (w, grammaticalCase) => gerunds[grammaticalCase].get(w.normalize("NFC")),
    functional: (w) => functional.has(w.normalize("NFC")),
    info: { version: result.version, dictionary: result.dictionary, forms: input.length },
    get: (w) => lexicon.get(w.normalize("NFC")) ?? [],
  };
}

const compatible = (noun, verb) =>
  noun.numbers.some((n) => verb.numbers.includes(n)) &&
  (!verb.genders.length || noun.genders.some((g) => verb.genders.includes(g)));

// Szukamy tylko jednego możliwego przypisania. Rodzaj żeński nie przesądza,
// że dany rzeczownik jest nazwą osoby. Wymagamy także zgodności orzeczenia.
function passivePair(text, words, morph) {
  const m = text.match(
    /^(?:\p{L}+ +){1,4}(?:został[ayo]?|zostanie|zostaną|jest|są) +\p{L}+[aye] +(\p{L}+) +przez +(\p{L}+)$/u,
  );
  if (!m) return;
  const pair = [];
  for (const [raw, index, gram] of [
    [m[2], 2, "acc"],
    [m[1], 1, "dat"],
  ]) {
    const forms = morph
      .get(raw)
      .filter(
        (f) =>
          f.cases.includes(gram) &&
          f.numbers.includes("sg") &&
          f.genders.some((g) => g === "m1" || g === "f"),
      );
    const lemmas = new Set(forms.map((x) => x.lemma));
    if (lemmas.size !== 1) return;
    pair.push({
      raw,
      at: words.at(index === 2 ? -1 : -3).index,
      who: { name: forms[0].lemma, role: true },
      cases: [index],
    });
  }
  return pair;
}
export function morphPair(text, words, verbs, morph) {
  if (text.includes(" przez ")) return passivePair(text, words, morph);
  const actions = words.filter((w) => verbs.has(w[0].toLowerCase()));
  if (
    actions.length !== 1 ||
    words.length < 4 ||
    words.length > 10 ||
    /(?:^| )(?:się|przez|nie|do|po|na|w|z|o|ku|u|pod|przed|ze|dla|bez) /iu.test(text)
  )
    return;
  const predicates = morph
    .get(actions[0][0])
    .filter((v) => ["fin", "praet"].includes(v.pos) && v.numbers.includes("sg"));
  if (!predicates.length) return;
  const candidates = [[], []];
  for (const [i, token] of words.entries()) {
    if (token === actions[0]) continue;
    // „młodej” może być rzeczownikiem. Przed zgodnym rzeczownikiem
    // w celowniku pozostaw przymiotnik w porównywanej treści zdania.
    const next = words[i + 1];
    if (next && /^ +$/u.test(text.slice(token.index + token[0].length, next.index))) {
      const modifiers = morph.get(token[0]).filter((x) => x.adjDat && x.numbers.includes("sg"));
      if (
        modifiers.length &&
        morph
          .get(next[0])
          .some(
            (n) =>
              n.pos === "subst" &&
              n.cases.includes("dat") &&
              n.numbers.includes("sg") &&
              modifiers.some((adj) => compatible(n, adj)),
          )
      )
        continue;
    }
    const readings = morph.get(token[0]).filter((x) => x.pos === "subst" && x.numbers.includes("sg"));
    for (const [index, gram] of ["nom", "dat"].entries()) {
      const possible = readings.filter(
        (x) =>
          x.cases.includes(gram) &&
          x.genders.some((g) => g === "m1" || g === "f") &&
          (index === 1 || predicates.some((v) => compatible(x, v))),
      );
      for (const lemma of new Set(possible.map((x) => x.lemma)))
        candidates[index].push({
          raw: token[0],
          at: token.index,
          who: { name: lemma, role: true },
          cases: [index],
        });
    }
  }
  const pairs = candidates[0].flatMap((a) =>
    candidates[1].filter((b) => a.at !== b.at && a.who.name !== b.who.name).map((b) => [a, b]),
  );
  if (pairs.length !== 1) return;
  const pair = pairs[0];
  const rest = words.filter((w) => w !== actions[0] && !pair.some((p) => p.at === w.index));
  if (!rest.some((w) => morph.get(w[0]).some((x) => x.cases.includes("acc")))) return;
  return pair;
}

// Pojedynczy podmiot przed orzeczeniem. Jeśli istnieje zgodna interpretacja
// lub rzeczownik może być dopełnieniem, nie zgłaszaj błędu na siłę.
export function agreement(line, morph, emit) {
  for (const { start, end } of sentencesOf(line)) {
    const sentence = line.slice(start, end);
    const match = sentence.match(/^\s*(\p{L}+) +(?:nie +)?(\p{L}+)(?: +(\p{L}+))?(?:[.!?]+)?\s*$/u);
    if (!match) continue;
    const title =
      match[3] &&
      /^(?:pani|pan)$/iu.test(match[1]) &&
      morph.get(match[2]).some((x) => x.cases.includes("nom") && x.numbers.includes("sg"));
    const first = morph.get(match[1]),
      last = morph.get(title ? match[3] : match[2]);
    if (match[3] && !title) {
      const tail = morph.get(match[3]);
      if (!tail.some((x) => x.cases.includes("acc")) || tail.some((x) => x.cases.includes("nom"))) continue;
    }
    const subjects = first.filter((x) => x.cases.includes("nom"));
    const predicates = last.filter((x) => x.pos === "praet" || x.pos === "fin");
    // Krótkie, zamknięte zdanie z osobowym podmiotem. Odczyt rzeczownikowy
    // drugiego słowa bywa homonimem formy przeszłej. Zostaw go przy nagłówku.
    const shortPast =
      !match[3] &&
      /[.!?]\s*$/u.test(sentence) &&
      predicates.some((x) => x.pos === "praet") &&
      subjects.every((s) => s.genders.includes("m1"));
    const nominal = last.some(
      (x) =>
        (x.pos === "subst" &&
          !(shortPast && x.genders.includes("n") && !x.name && !x.cases.includes("dat"))) ||
        (x.pos === "adj" &&
          !(x.archaic && /[.!?]\s*$/u.test(sentence)) &&
          subjects.some((s) => compatible(s, x))),
    );
    if (
      !subjects.length ||
      !predicates.length ||
      nominal ||
      (!title && first.some((x) => !["subst", "adj"].includes(x.pos) || x.cases.includes("dat"))) ||
      (!title &&
        first.some((x) => x.cases.includes("acc")) &&
        !predicates.every((v) =>
          /^(?:wrócić|przyjść|spać|czekać|zniknąć|przyjechać|wyjechać|przybyć|pracować|płakać|trwać|leżeć|stać|zostać|zasnąć|wyjść)$/u.test(
            v.lemma,
          ),
        )) ||
      subjects.some((s) => predicates.some((v) => compatible(s, v)))
    )
      continue;
    emit(start + sentence.indexOf(match[1]), sentence.trim());
  }
}
