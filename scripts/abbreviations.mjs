// Kropki, odstępy i ukośniki w skrótach. Podstawa: RJP, rozdz. 6 (references/norma.md).
const any = (...items) => `(?:${items.join("|")})`;
const B1 = "(?![\\p{L}\\p{N}_])";
const word = "(?= +\\p{Ll}{2})";
const name = "(?= +\\p{Lu}\\p{Ll})";
const months = any("stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia");

// „dr. Nowaka” i „w nr. 5” są poprawne, dlatego potrzebny jest mianownik albo imię kobiety.
// Imiona na -ek i -yk („Marek”, „Henryk”) rozpoznaje wzór nazwiska.
const men = any(
  "Adam", "Andrzej", "Artur", "Bartosz", "Dariusz", "Grzegorz", "Jakub", "Jan", "Janusz", "Jerzy", "Józef",
  "Kazimierz", "Krzysztof", "Łukasz", "Maciej", "Marcin", "Mariusz", "Michał", "Paweł", "Piotr", "Rafał",
  "Robert", "Ryszard", "Stanisław", "Stefan", "Tadeusz", "Tomasz", "Wiesław", "Witold", "Wojciech", "Zbigniew",
);
const women = any(
  "Agat", "Agnieszk", "Alicj", "Ann", "Barbar", "Beat", "Bożen", "Dorot", "Elżbiet", "Ew", "Grażyn", "Halin",
  "Hann", "Iwon", "Izabel", "Jadwig", "Joann", "Jolant", "Karolin", "Katarzyn", "Krystyn", "Magdalen",
  "Małgorzat", "Mari", "Mart", "Monik", "Natali", "Renat", "Teres", "Urszul", "Wand", "Zofi",
);
// Tak kończy się mianownik nazwiska albo nazwisko kobiety: „Nowak”, „Mickiewicz”, „Kowalska”.
const surname = `(?:\\p{Lu}\\p{Ll}+ +)?\\p{Lu}\\p{Ll}{1,30}(?:${any("[aeiyu]k", "icz", "(?:[oe]w|[iyańl])sk(?:i|a|ą|iej)", "[ei]ck(?:i|a|ą|iej)")})`;
const titles = "(?: +(?:hab|inż|n|med|praw)\\.)*";
const nouns = any(...[
  "umow", "aneks", "uchwał", "zarządzeni", "załącznik", "decyzj", "faktur", "rachun", "polis", "wnios", "druk", "projekt",
  "lokal", "mieszkani", "pok(?:ój|oj)", "sal", "działk", "budyn", "szko[łl]", "przedszkol", "paragon", "zleceni", "sygnatur",
  "tabel", "wykres", "rysun", "zadani", "pytani", "punkt", "rozdział", "część", "tom", "kont(?:o|a)", "ksi[ęą]g",
].map(x => `[${x[0].toUpperCase()}${x[0]}]${x.slice(1)}`));

const split = [
  "t\\. ?j\\.(?! *(?:Dz|M\\.|z +(?:dnia|\\d)|w +Dz|[-–:;)]))", "t\\. ?zn\\.", "t\\. ?zw\\.", "tz\\. ?w\\.",
  "n\\. ?p\\.(?! *m)", "i\\. ?t\\. ?[dp]\\.?", "it[dp]\\. +i +t[pd]\\.",
  `[Ww]/w${word}`, `[Ww]\\.w\\.${word}`, `[Ww]w${word}`, "[Mm] in\\.",
  `[Ss]p(?:\\.|ółk\\p{L}{1,3})? *z\\. ?o\\. ?o\\.?${B1}`, `[Ss]p +z +o\\. ?o\\.`, `[Ss]p\\.? +z ?oo${B1}`,
  "(?<!\\.)S\\.A(?![\\p{L}\\p{N}_.])", `SA\\.${word}`,
];
const undotted = [
  "(?<![Tt]he )(?:[Aa]rt|[Uu]st|[Pp]oz|[Rr]ozdz|[Ss]tr|[Gg]odz|[Tt]el|ok|[Rr]ys|[Zz]ał)(?= +\\d)",
  `(?=ul )(?<=(?:^|[,:(\\n]|(?<!\\p{L})(?:przy|na|ze?|do|od)) *)ul${name}`, `[Śś]w${name}`, `[Pp]rof(?= +(?:\\p{Lu}\\p{Ll}|dr${B1}|hab${B1}))`, `hab(?= +(?:\\p{Lu}\\p{Ll}|inż|n\\.))`,
  `(?=tys |godz |szt )(?<=\\d +)(?:tys|godz|szt)${word}`, `(?=ds )(?<=\\p{Ll}{4} +)ds(?! +http)${word}`,
  `(?=nt )(?<=\\p{Ll}{3} +)nt${word}`, `(?=br)(?<=${months} +)br(?![\\p{L}\\p{N}_]| *\\.)`,
];
const dotted = [
  `(?=ml)(?<=\\d +)ml[nd]\\.(?= +\\p{Ll})`,
  `(?=nr)(?<=(?<!\\p{L})${nouns}\\p{Ll}{0,6} +)nr\\.(?= *\\d)`,
  `(?:[Dd]r|[Mm]gr)\\.${titles} +${women}(?:a|y|i|ę|ą|ie)(?!\\p{L})`,
  `(?:[Dd]r|[Mm]gr)\\.${titles} +(?:${men}|${surname})(?!\\p{L})`,
];
export const abbreviations = [...split, ...undotted, ...dotted];
