// Przymiotniki wartościujące, które należą do nazwy własnej lub terminu,
// np. „Fundusze Europejskie dla Nowoczesnej Gospodarki”, „umowa kompleksowa”.
const edge = "(?![\\p{L}\\p{M}\\p{N}_-])";
const start = "(?<![\\p{L}\\p{M}\\p{N}_-])";

const terms = [
  ["nowoczesn", "sztu(?:k[aięąo]|ce|k|kom|kami|kach)|ta(?:niec|ń(?:ca|cu|cem|cowi|ce|ców))|pięci(?:obój|oboju|obojowi|obojem)"],
  ["kompleksow", "um(?:ow(?:a|y|ę|ą|ie|om|ami|ach)|ów)"],
  ["innowacyjn", "partnerstw(?:o|a|u|em|ie|om|ami|ach)?"],
  ["rewolucyjn", "trybunał(?:u|owi|em|y|ów|om|ami|ach)?|trybunale|komitet(?:u|owi|em|y|ów|om|ami|ach)?|komitecie|rząd(?:u|owi|em|y|ów|om|ami|ach)?|rządzie|kalendarz(?:a|owi|em|u|e|y|om|ami|ach)?|gwardi(?:a|i|ę|ą)"],
].map(([adjective, nouns]) => [new RegExp(`^${adjective}`, "iu"), new RegExp(`${start}(?:${nouns}) +$`, "iu")]);

const body = "(?:program|projek[tc]|konkurs|instytut|klast(?:er|r)|poddziałani|działani|prioryte[tc]|fundacj|stowarzyszeni|spół(?:k|c)|szk(?:o|ó)ł|szkol|akademi|muze|centr|parti|kongres|forum|fundusz|inicjatyw|kampani|konferencj|nagrod|nagród)\\p{L}{0,4}";
const generic = new RegExp(`${start}${body} +$`, "iu");
const capital = /(?<![\p{L}\p{M}\p{N}_-])(\p{Lu}[\p{L}\p{M}]*(?:-[\p{L}\p{M}]+)*) +$/u;
const link = /(?<![\p{L}\p{M}\p{N}_-])(?:dla|i|na|o|oraz|w|we|z|ze) +$/u;
const linkWord = /^(?:dla|i|na|o|oraz|w|we|z|ze)$/iu;
const address = /^(?:(?:nasz|wasz)(?:a|e|ego|emu|ej|ą|ych|ym|ymi|i)?|(?:tw|m|sw)(?:ój|oja|oje|ojego|ojemu|ojej|oją|oich|oim|oimi|oi)|(?:jego|jej|ich|ten|ta|to|te|tego|tej|tym|tych|każd\p{L}+)|\p{L}+[aeiy]my)$/iu;
const opening = /(?:^|[.!?:;•|>*#–—]|(?<!\p{L})\d+[.)])[\s"„”«»(\[]*$/u;
const following = /^ +\p{Lu}/u;

// Nazwy rozwinięte przy skrótowcu: „Kompleksowa Lista Ewaluacji Językowych (KLEJ)” i „KLEJ (Kompleksowa Lista…)”.
function expanded(before, after, initial) {
  const own = after.match(/^(?: +(?:\p{Lu}[\p{L}-]*|dla|i|na|o|oraz|w|z)){1,8} *\((\p{Lu})\p{Lu}+[)\s–,-]/u);
  if (own) return own[1] === initial;
  const open = before.match(/(?<![\p{L}\p{N}_-])(\p{Lu})\p{Lu}+(?![\p{L}\p{N}_-])[^.!?()]{0,40}\( *$/u);
  return open?.[1] === initial;
}

// `line` to początek wiersza z przymiotnikiem w `text`, `titled` oznacza nagłówek pisany wielkimi literami.
export function styleName(text, match, line, titled) {
  const word = match[0], stop = match.index + word.length;
  const before = text.slice(Math.max(0, match.index - 100), match.index);
  if (terms.some(([adjective, noun]) => adjective.test(word) && noun.test(before))) return true;
  if (titled || !/^\p{Lu}\p{Ll}+$/u.test(word)) return false;

  const after = text.slice(stop, stop + 120);
  const next = following.test(after);
  if (next && (generic.test(before) || expanded(before, after, word[0]))) return true;

  // Ciąg słów wielką literą przed przymiotnikiem. Nazwę w środku zdania zdradza już jedno.
  const linked = link.test(before);
  let rest = linked ? before.replace(link, "") : before, count = 0, joined = false;
  for (;;) {
    const name = rest.match(capital);
    if (name && !linkWord.test(name[1])) {
      if (address.test(name[1])) return false;
      const head = rest.slice(0, name.index);
      // „Pracuje w Krakowie dla…”: pierwsze słowo zdania przed przyimkiem nie należy do nazwy.
      if (joined && opening.test(head) && !generic.test(rest)) break;
      count++;
      rest = head;
    } else if (count && link.test(rest)) {
      rest = rest.replace(link, "");
      joined = true;
    } else break;
  }
  if (linked) return next && count > 1;
  if (match.index === line) return false;
  return count > 1 || count === 1 && !opening.test(rest);
}
