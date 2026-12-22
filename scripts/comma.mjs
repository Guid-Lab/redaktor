// Brak przecinka przed zdaniem podrzędnym. Norma RJP, 12.1.1, pkt 1:
// https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=62
const set = text => new Set(text.split(" "));

const prepositions = "w we z ze na do od po przy dla o u za przez bez pod nad przed między ku wobec podczas według dzięki wśród spośród obok poza oprócz";
const prep = set(prepositions);

// Wyraz łączy się ze spójnikiem albo sam otwiera zdanie składowe.
const coordinate = "a i oraz tudzież lub albo bądź czy ani ni ale lecz";
const linking = `${coordinate} jednak jednakże natomiast zaś więc zatem czyli bo gdyż ponieważ że iż żeby aby jeśli jeżeli gdy kiedy który która które co nie to no toteż dlatego tylko nawet zwłaszcza szczególnie właśnie głównie także również też dopiero chyba już jeszcze przynajmniej choćby niż jak np tzn tj przed jedynie wyłącznie mianowicie znaczy wszystkim innymi`;
const opening = "wszak przecie przecież ewentualnie oczywiście ponadto podobnie zresztą następnie wreszcie obecnie teraz potem wtedy zazwyczaj zwykle zawsze często czasem czasami niekiedy jednocześnie dodatkowo analogicznie odwrotnie ogólnie generalnie najlepiej otóż inaczej akurat zaraz ledwo ledwie tym przykład szczególności zarówno może raczej nadto później chociaż ażeby tymczasem wszakże aż każdorazowo";
const before = {
  że: set(`${linking} ${opening} mimo pomimo jako tym bardziej tak tyle dość mało warunkiem ledwie tego podobno zważywszy pierwsze drugie trzecie pewnie zapewne naturalnie oczywiście prawie ile ino jeno tylo tyla telo juści jużci niby raz dwa cóż temu`),
  bo: set(`${linking} ależ ty`),
  gdy: set(`${linking} ${opening} podczas ilekroć przypadku wypadku wyjątkiem chwili chwilą momencie czasie razie sytuacji przypadkach dniu dniach okresie czasu strony`),
  jeśli: set(`${linking} ${opening} przypadku`),
  aby: set(`${linking} ${opening} tak po byle`),
  zanim: set(`${linking} ${opening} tuż moment sekundę sekund sekundy długo krótko dużo chwilę dni dzień tygodni tygodnie tydzień miesiąc miesiące miesięcy lat lata rok godzinę godziny godzin minut minuty minutę`),
  dopóki: set(`${linking} ${opening} dopóty długo`),
  który: set(`${linking} ${prepositions} mało rzadko byle obojętnie raz jedno nieważne nieistotne dziś dzisiaj jutro pojutrze wczoraj`),
};
const key = { iż: "że", ponieważ: "bo", gdyż: "bo", jeżeli: "jeśli", żeby: "aby" };
const joins = set(coordinate);

const L = "\\p{L}", B0 = "(?<![\\p{L}\\p{N}_])", B1 = "(?![\\p{L}\\p{N}_])";
const which = "któr(?:y|a|e|ą|zy|ego|ej|emu|ym|ych|ymi)";
const clause = (words, id) => [new RegExp(`${B0}${L}+ {1,3}(?:${words})(?= {1,3}[\\p{L}\\p{N}\\uFFFC(–—-]| *$)`, "giu"), id, "SPRAWDŹ"];

export const comma = [
  clause("że|iż", "PRZECINEK-ZE"),
  clause("bo|ponieważ|gdyż|gdy|jeśli|jeżeli|aby|żeby|zanim|dopóki", "PRZECINEK-SPOJNIK"),
  clause(`(?:(?:${[...prep].join("|")}) {1,3})?${which}`, "PRZECINEK-KTORY"),
];

export function missingComma(line, start, text) {
  const words = text.split(/ +/u), first = words[0].toLowerCase(), last = words.at(-1).toLowerCase();
  // Wielka litera wewnątrz wiersza zaczyna tytuł albo nazwę.
  if (words.at(-1) !== last && (last === "bo" || text !== text.toUpperCase())) return false;
  const after = line.slice(start + text.length);
  if (!last.startsWith("któr")) {
    // „był jeśli nie najlepszy, to jeden z lepszych”
    if (/^je(?:śl|żel)i$/u.test(last) && /^ +nie [^,.;]{1,60}, (?:to|przynajmniej|co najmniej) /u.test(after)) return false;
    return !before[key[last] ?? last].has(first) && !/^(?:spójnik|przecin|partykuł|leksem|wyraz)/u.test(first);
  }
  // „nie wiem którego z nich”: zaimek pytajny, nie względny.
  if (before.który.has(first) || /^ +(?:z|ze|spośród) +(?:nich|nas|was|\p{L}+[yi]ch)(?!\p{L})/u.test(after)) return false;
  // „…, na podstawie którego”: granica zdania stoi przed całym wyrażeniem.
  const left = line.slice(Math.max(0, start - 80), start);
  const near = left.match(/(?:[\p{L}\p{N}]+ +){0,2}$/u)[0];
  if (near.toLowerCase().split(" ").some(word => joins.has(word))) return false;
  const mark = left.slice(0, left.length - near.length).trimEnd();
  if (/[\p{L}\p{N}]$/u.test(mark)) return true;
  const opener = near.split(" ")[0] || words[0];
  return /^\p{Lu}/u.test(opener) && !prep.has(opener.toLowerCase());
}
