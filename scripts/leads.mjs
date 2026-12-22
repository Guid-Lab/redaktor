// Słowa przed „nie” pokazują, kogo lub czego dotyczy przeczenie. Okoliczność można jednak przestawić albo zapisać prościej:
// „W piątek sklep nie pracuje” i „Sklep nie pracuje w piątek”, „W temacie opłat nie mamy uwag” i „W sprawie opłat nie mamy uwag”.
// Moduł rozpoznaje takie pary, żeby nie zgłaszać ich jako zmiany zakresu przeczenia.

// Zwroty o tym samym znaczeniu dostają wspólny znak. Dłuższy zapis stoi przed krótszym.
const groups = [
  ["sprawa", "w temacie|w sprawie|w kwestii|w kontekście|w zakresie|w odniesieniu do|odnośnie do|odnośnie|co do"],
  ["podstawa", "zgodnie z|stosownie do|w myśl|na mocy|na podstawie|według"],
  ["trwanie", "w trakcie|w czasie|podczas|przy"],
  ["powód", "ze względu na|z uwagi na|w związku ze?|z powodu|wskutek|na skutek|w wyniku|wobec"],
  ["wypadek", "w razie|w przypadku"],
  ["pośrednictwo", "za pośrednictwem|przez"],
  ["zwykle", "zwykle|zazwyczaj|przeważnie|na ogół|z reguły"],
  ["wtedy", "wtedy|wówczas"],
  ["tu", "tutaj|tu"],
  ["czasem", "czasami|czasem|niekiedy"],
].map(([mark, source]) => ["§" + mark, new RegExp("(?<!\\p{L})(?:" + source + ")(?!\\p{L})", "gu")]);

const adverb = /^(?:§(?:zwykle|wtedy|tu|czasem)|dziś|dzisiaj|jutro|pojutrze|wczoraj|teraz|wkrótce|codziennie|często|rzadko|tam|rano|wieczorem|nocą|latem|zimą|wiosną|jesienią)$/u;
const preposition = /^(?:§(?:sprawa|podstawa|trwanie|powód|wypadek|pośrednictwo)|we?|ze?|od|do|po|przed|na|bez|dla|u|nad|pod|za|między|mimo|poza)$/u;
// Po podmiocie przyjmujemy tylko okoliczność, która nie może być jego określeniem. „Klient bez umowy nie płaci” mówi
// o innym kliencie niż „klient nie płaci bez umowy”, a „klient w piątek nie płaci” i „klient nie płaci w piątek” znaczą to samo.
const inner = /^§(?:trwanie|powód|wypadek)$/u;
const moment = /^(?:poniedziałek|wtorek|środę|czwartek|piątek|sobotę|niedzielę|weekend|święta|styczniu|lutym|marcu|kwietniu|maju|czerwcu|lipcu|sierpniu|wrześniu|październiku|listopadzie|grudniu)$/u;
// Spójniki i wtrącenia łączą zdania, ale nie wskazują, czego dotyczy przeczenie.
const connective = /^(?:niestety|jednocześnie|dodatkowo|ponadto|jednak|jednakże|zatem|więc|natomiast|zaś|dlatego|oczywiście)$/u;

const tokens = (text) => {
  let out = text;
  for (const [mark, pattern] of groups) out = out.replace(pattern, mark);
  return out.split(/ +/u).filter(Boolean);
};
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

// Podział na okoliczność i resztę: „w piątek” + „sklep”. Bez słownika form sprawdzamy każdy możliwy podział.
function splits(lead, stem) {
  const words = tokens(lead).filter((x) => !connective.test(x));
  const out = [{ around: [], rest: words }];
  for (let i = 0; i < words.length; i++) {
    const add = (end) => out.push({ around: [words[i], ...words.slice(i + 1, end).map(stem)], rest: [...words.slice(0, i), ...words.slice(end)] });
    if (adverb.test(words[i])) add(i + 1);
    else if (i ? inner.test(words[i]) || (/^we?$/u.test(words[i]) && moment.test(words[i + 1])) : preposition.test(words[i]))
      for (let end = i + 2; end <= words.length; end++) add(end);
  }
  return out;
}

// Okoliczność liczy się tylko w tym samym zdaniu składowym, czyli przed najbliższym znakiem przestankowym.
function follows(around, sentence, stem) {
  if (!around.length) return true;
  const words = tokens(sentence.replace(/[,;:()–—].*$/su, "").replace(/[.!?…"„”]/gu, ""));
  return words.some((_, i) => words[i] === around[0] && around.slice(1).every((x, j) => words[i + 1 + j] && stem(words[i + 1 + j]) === x));
}

// „Zwrot biletu nie jest możliwy” i „biletu nie można zwrócić”: nazwa czynności stała się czasownikiem po przeczeniu.
function verbal(long, short, tail) {
  if (long.length !== short.length + 1) return false;
  const i = long.findIndex((x, at) => x !== short[at]);
  return same([...long.slice(0, i), ...long.slice(i + 1)], short) && long[i].length > 3 &&
    tokens(tail).some((x) => x.length > 3 && x.slice(0, 3) === long[i].slice(0, 3));
}

// Przestawienie tych samych form nie zmienia sensu: „W Krakowie nie ma sklepu” i „Sklepu nie ma w Krakowie”,
// „Klient tego nie kupi” i „Tego klient nie kupi”. Słowo wyróżniające wymaga kontroli, bo jego miejsce zmienia sens.
const focus = /^(?:tylko|jedynie|wyłącznie|nawet|też|także|również|zwłaszcza|szczególnie|głównie|prawie|już|jeszcze|wcale)$/u;
const literal = (word) => word;
function reordered(a, b) {
  const first = tokens(a.lead), second = tokens(b.lead);
  if ([...first, ...second].some((x) => focus.test(x))) return false;
  // „Klient z Krakowa nie płaci” mówi o innym kliencie niż „Z Krakowa klient nie płaci”.
  return (!first.some((x) => preposition.test(x)) && same(first.toSorted(), second.toSorted())) || (follows(first, b.tail, literal) && follows(second, a.tail, literal));
}

// `tail` to część zdania po przeczeniu.
// „Sklep nadal nie działa” i „sklep wciąż nie działa”, „dawno nie padało” i „od dawna nie padało” różnią się tylko słowem.
const plainTime = (x) => ({ ...x, lead: x.lead.replace(/(?<!\p{L})(?:wciąż|ciągle|jeszcze|w dalszym ciągu)$/u, "nadal").replace(/(?<!\p{L})od dawna$/u, "dawno") });
export function sameLead(one, two, verb, anchorStem) {
  const [a, b] = [one, two].map(plainTime);
  const stem = (word) => anchorStem(word).replace(/(?<=\p{L}{3})[aeoę]$/u, "");
  const first = splits(a.lead, stem), second = splits(b.lead, stem);
  if (reordered(a, b)) return true;
  if (!first[0].rest.length || !second[0].rest.length) return true;
  if (verb === "można" && (verbal(first[0].rest, second[0].rest, b.tail) || verbal(second[0].rest, first[0].rest, a.tail))) return true;
  return first.some((x) => second.some((y) => same(x.rest, y.rest) &&
    (same(x.around, y.around) || (follows(x.around, b.tail, stem) && follows(y.around, a.tail, stem)))));
}
