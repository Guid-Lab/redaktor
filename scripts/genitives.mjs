// Ciąg dopełniaczy: rzeczownik, a po nim kolejne rzeczowniki w dopełniaczu,
// np. „organów jednostek pomocniczych jednostek samorządu”. Wymaga Morfeusza.
// Próg to decyzja projektu, nie norma.
export const MIN_NOUNS = 4;
const WORD = /\p{L}[\p{L}\p{M}]*/gu;
const VERB = new Set(["fin", "praet", "imps", "inf"]);
// Zaimki rzeczowne i dawne rzeczowniki w roli przyimka.
const STOP = new Set(
  "co kto nic coś ktoś nikt wszystko czego kogo niczego czegoś kogoś wszystkiego to tego tym czym koło dzięki względu wskutek".split(" "),
);

function kind(raw, morph, initial) {
  const word = raw.normalize("NFC");
  if (!initial && /^\p{Lu}/u.test(word)) return null;
  if (STOP.has(word.toLowerCase())) return null;
  const readings = morph.get(word);
  if (readings.some((x) => VERB.has(x.pos)) || morph.functional?.(word)) return null;
  const gerund = morph.gerunds?.(word, "gen");
  const nouns = readings.filter((x) => x.pos === "subst" && !x.name);
  const adjectives = readings.filter((x) => x.pos === "adj");
  // „polskiego”, „starego”: przymiotnik częstszy niż rzeczownik, nie liczymy go.
  if ((nouns.length && !adjectives.length) || gerund?.size)
    return {
      noun: true,
      gen: Boolean(gerund?.size) || nouns.some((x) => x.cases.includes("gen")),
      adjective: adjectives.some((x) => x.adjCases.includes("gen")),
    };
  if (adjectives.length)
    return { noun: false, gen: adjectives.some((x) => x.adjCases.includes("gen")) || nouns.some((x) => x.cases.includes("gen")) };
  return null;
}

export function genitiveChains(sentence, morph, isProtected = () => false) {
  const found = [];
  const first = sentence.match(/\p{L}/u)?.index ?? -1;
  let chain = null, pending = [], previousEnd = -1;
  const close = () => {
    if (chain && chain.nouns >= MIN_NOUNS) found.push({ at: chain.at, end: chain.end, nouns: chain.nouns });
    chain = null;
    pending = [];
  };
  for (const { index: at, 0: raw } of sentence.matchAll(WORD)) {
    const gap = previousEnd < 0 ? "" : sentence.slice(previousEnd, at);
    if (previousEnd >= 0 && !/^[ \u00A0]+$|^ ?\n ?$/u.test(gap)) close();
    previousEnd = at + raw.length;
    const k = !isProtected(at, raw.length) && kind(raw, morph, at === first);
    if (!k) {
      close();
      continue;
    }
    if (!chain) {
      if (k.noun) chain = { at: (pending[0] ?? at), end: previousEnd, nouns: 1 };
      else pending.push(at);
      continue;
    }
    if (!k.gen) {
      close();
      if (k.noun) chain = { at, end: previousEnd, nouns: 1 };
      else pending.push(at);
      continue;
    }
    chain.end = previousEnd;
    if (k.noun) chain.nouns++;
  }
  close();
  return found;
}
