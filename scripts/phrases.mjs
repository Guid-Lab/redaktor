// Zwroty o tym samym znaczeniu: „w dniu dzisiejszym” i „dziś”, „na chwilę obecną” i „teraz”, „za wyjątkiem” i „z wyjątkiem”.
// Moduł sprowadza je do jednego zapisu przed porównaniem, żeby uproszczenie, które zaleca skill, nie dawało sygnału.
// Wynik wskazuje zapis autora.
import { editor, rewriteRows } from "./rewrite.mjs";

// Odstęp, także z jednym złamaniem wiersza.
const gap = "(?:[ \\u00a0]+(?:\\n[ \\u00a0]*)?|\\n[ \\u00a0]*)";
const phrase = (source, flags = "giu") => new RegExp("(?<![\\p{L}\\p{N}_-])(?:" + source.replaceAll(" ", gap) + ")(?![\\p{L}\\p{N}_]|-\\p{L})", flags);
const count = (text, pattern) => text.match(pattern)?.length ?? 0;

const today = phrase("dziś|dzisiaj|(?:w dniu|dnia) dzisiejszym"), soon = phrase("na razie"), strict = phrase("jeśli|jeżeli"), always = phrase("zawsze"), unable = phrase("nie może");
const incase = phrase("w razie|w przypadku"), able = phrase("można|możliwoś(?:ć|ci)");
// Gdy zwrot stoi w obu tekstach, temat porównuje sygnał `WARUNEK`: „jeśli chodzi o opłaty” i „jeśli chodzi o kary”.
const topic = phrase("(?:jeśli|jeżeli) chodzi o");
const until = phrase("do tej pory|dotychczas|dotąd");
const months = "styczniu|lutym|marcu|kwietniu|maju|czerwcu|lipcu|sierpniu|wrześniu|październiku|listopadzie|grudniu";
// Przy kilku możliwych zamiennikach wybieramy ten, którego drugi tekst ma więcej: „na dzień dzisiejszy” to „dziś” albo „teraz”.
const more = (pattern) => (own, other) => count(other, pattern) > count(own, pattern);
// „Jest możliwy” zostaje, gdy drugi tekst nie zawiera „można” ani „możliwość”: „Zmiana jest możliwa po kontakcie” i „Najpierw się skontaktuj”.
const some = (pattern) => (own, other) => count(other, pattern) > 0;
const rules = [
  // „Do dziś” to „dotychczas” tylko przy przeczeniu lub czasie przeszłym: „Do dziś nie odpisał”. W „Oddaj raport do dziś” i „Do dziś miał oddać raport” to termin.
  ["(?:aż )?do (?:dziś|dzisiaj|dnia dzisiejszego)(?= (?:się )?(?:(?:nie|nikt|nic|nigdy|żad\\p{L}+)(?!\\p{L})|(?!mia[łl]|mieli|musia|musie|powinn)\\p{L}{2,}(?:ł[aoy]?|li|[nt]o)(?!\\p{L})))", "", [some(until), "dotychczas"]],
  ["w dniu dzisiejszym|dnia dzisiejszego|dzisiaj", "dziś"],
  ["w dniu jutrzejszym|dnia jutrzejszego", "jutro"],
  ["w dniu wczorajszym|dnia wczorajszego", "wczoraj"],
  ["w chwili obecnej|w obecnej chwili|na chwilę obecną|na obecną chwilę|obecnie|aktualnie", "teraz"],
  // „Dotąd, aż” i „dotąd, dopóki” wskazują koniec czynności, a nie okres do dziś.
  ["jak do tej pory|jak dotąd|do tej pory|dotąd(?!,? (?:aż|dopóki|póki|jak|gdzie)(?!\\p{L}))", "dotychczas"],
  ["na dzień dzisiejszy", "teraz", [more(today), "dziś"]],
  ["na ten moment|na tę chwilę", "teraz", [more(soon), "na razie"]],
  ["w miesiącu(?= (?:" + months + ")(?!\\p{L}))", "w"],
  ["(?:w przypadku|w sytuacji|w razie),? gdy", "gdy", [more(strict), "jeśli"]],
  ["w sytuacji(?! \\p{L}+(?:ej|ych|ich)(?!\\p{L}))", "", [more(incase), "w razie"]],
  ["(?:jeśli|jeżeli) chodzi o", "", [(own, other) => !count(other, topic), "co do"]],
  ["za wyjątkiem", "z wyjątkiem"],
  ["każdorazowo", "za każdym razem", [more(always), "zawsze"]],
  ["za każdym razem", "", [more(always), "zawsze"]],
  // „Obydwa” to „oba”, a „ponad połowa” to „większość”. Bez odpowiednika w drugim tekście zapis autora zostaje.
  ["obydwa", "", [more(phrase("oba")), "oba"]], ["obydwie", "", [more(phrase("obie")), "obie"]], ["obydwaj", "", [more(phrase("obaj")), "obaj"]],
  ["(?:ponad|więcej niż) połow(?:a|ę)", "", [more(phrase("większość")), "większość"]], ["(?:ponad|więcej niż) połowy", "", [more(phrase("większości")), "większości"]],
  ["nie mam(?: żadnej)? możliwości", "nie mogę"], ["nie masz(?: żadnej)? możliwości", "nie możesz"],
  ["nie mamy(?: żadnej)? możliwości", "nie możemy"], ["nie macie(?: żadnej)? możliwości", "nie możecie"], ["nie mają(?: żadnej)? możliwości", "nie mogą"],
  ["nie ma(?: żadnej)? możliwości", "nie można", [more(unable), "nie może"]],
  ["nie (?:ma|istnieje)(?: żadnej)? możliwoś(?:ci|ć)|brak(?: jest)? możliwości", "nie można"],
  ["nie (?:jest możliw[yae]|są możliwe)(?!,? (?:że|iż|by|aby)(?!\\p{L}))", "", [some(able), "nie można"]],
  ["(?:istnieje|jest) możliwość", "można"],
  ["(?:jest możliw[yae]|są możliwe)(?!,? (?:że|iż|by|aby)(?!\\p{L}))", "", [some(able), "można"]],
].map(([source, value, choice]) => ({ pattern: phrase(source), value, choice }));
const quick = /chodzi\s+o|dzisiej|dzisiaj|jutrzejsz|wczorajsz|obecn|aktualnie|na t(?:en|ę)\s|w\s+(?:miesiącu|sytuacji|przypadku|razie)|za\s+wyjątkiem|każdorazowo|każdym\s+razem|obydw|(?:ponad|niż)\s+połow|możliw|dotąd|tej\s+pory|do\s+(?:dziś|dnia)/iu;

export function plainPhrases(text, other) {
  if (!quick.test(text)) return { text, places: null };
  const { rows, plain, found, put } = editor(text);
  // Dłuższy zwrot stoi w tabeli wcześniej, więc „istnieje możliwość” nie czyta ponownie końca „nie istnieje możliwość”.
  const taken = [];
  for (const { pattern, value, choice } of rules) {
    const matches = [...plain.matchAll(pattern)];
    if (!matches.length) continue;
    const chosen = choice?.[0](text, other) ? choice[1] : value;
    if (!chosen) continue;
    for (const m of matches) {
      if (taken.some(([from, to]) => m.index < to && from < m.index + m[0].length)) continue;
      taken.push([m.index, m.index + m[0].length]);
      put(m.index, m.index + m[0].length, /^\p{Lu}/u.test(m[0]) ? chosen[0].toUpperCase() + chosen.slice(1) : chosen);
    }
  }
  return rewriteRows(text, rows, found);
}
