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
  ale: set(`${coordinate} no ba ach oj och ech że bo więc jednak jedno jakieś żadnego żadnych żadne żadnym pewne bez piwo piwa pale ginger golden brown cream real amber typu stylu`),
  lecz: set(`${coordinate} no nie ty że bo więc proszę`),
  czyli: set(`${coordinate} no aha że bo więc`),
  gdyby: set(`${linking} ${opening} tak niby wypadek razie o ach kolei wszystko naprawdę da`),
  skoro: set(`${linking} ${opening}`),
  "mimo że": set(`${linking} ${opening} tak`),
};
const key = {
  iż: "że", ponieważ: "bo", gdyż: "bo", jeżeli: "jeśli", żeby: "aby", ażeby: "aby", toteż: "czyli",
  "mimo iż": "mimo że", "pomimo że": "mimo że", "pomimo iż": "mimo że", "chyba że": "mimo że", "zwłaszcza że": "mimo że",
  "tym bardziej że": "mimo że", "jako że": "mimo że", "podczas gdy": "mimo że",
};
const joins = set(coordinate);

const L = "\\p{L}", B0 = "(?<![\\p{L}\\p{N}_])", B1 = "(?![\\p{L}\\p{N}_])";
const which = "któr(?:y|a|e|ą|zy|ego|ej|emu|ym|ych|ymi)";
const person = "(?:m|ś|śmy|ście)?";
const clause = (words, id) => [new RegExp(`${B0}${L}+ {1,3}(?:${words})(?= {1,3}[\\p{L}\\p{N}\\uFFFC(–—-]| *$)`, "giu"), id, "SPRAWDŹ"];

const asking = [
  "(?:nie {1,3})?(?:wiem|wiesz|wie|wiemy|wiecie|wiedzą|wiedzieć|wiedział[aoy]?|wiedzieli|pamięta(?:m|sz|my|cie|ją)?|rozumie(?:m|sz|my|cie|ją)?)",
  "nie {1,3}(?:mam|masz|ma|mamy|macie|mają|miał[aoy]?|mieli) {1,3}pojęcia", "nie {1,3}jest(?:em|eś)? {1,3}pew(?:ien|na|ny|ne)",
  "(?:sprawd[zź]|(?:do|za)?pyta|zobacz|ustal|wyjaśn|określ|z?decyd|powiedz|zastan|upewn)\\p{L}*(?: {1,3}się)?", "powie(?:m|sz|my|cie)?",
  "da(?:j|jcie|ć|m) {1,3}znać", "ciekawe", "wątpię", "wątpi",
].join("|");
const pronouns = "czy|co|gdzie|dlaczego|czemu|kiedy|jak|ile|kto|kogo|komu|skąd|dokąd|jak(?:i|a|ie|im|iego|iej|ą|ich)|(?:w|na|do|z|od|po|za|o|dla|przez) {1,3}(?:co|czym|czego|kim|kogo|jak(?:i|a|ie|im|iego|iej|ą|ich))";
const idle = /^(?:co (?:naj|nieco|chwil|rok|dzień|tydzień|tygodni|miesiąc|godzin|noc|ran|wiecz|jakiś|do$|pewien|drug|trzeci|któr|prawda|\d)|jak (?:naj|zwykle|zawsze|dotąd|gdyby|nikt|mało|wyżej|niżej|wcześniej|wspomn)|(?:kiedy|gdzie) (?:indziej|niekiedy|niegdzie)|\p{L}+ (?:i|lub|albo|oraz|ani|czy|inn\p{L}*)$)/u;

export const comma = [
  clause("że|iż", "PRZECINEK-ZE"),
  clause(`bo|ponieważ|gdyż|gdy|jeśli|jeżeli|a?żeby${person}|aby${person}|gdyby${person}|zanim|dopóki|skoro|ale|lecz|czyli|toteż|(?:po)?mimo (?:że|iż)|(?:chyba|zwłaszcza|jako|tym bardziej) że|podczas gdy`, "PRZECINEK-SPOJNIK"),
  clause(`(?:(?:${[...prep].join("|")}) {1,3})?${which}`, "PRZECINEK-KTORY"),
  [new RegExp(`${B0}(?:${asking}) {1,3}(?:${pronouns})(?= {1,3}[\\p{L}\\p{N}])`, "giu"), "PRZECINEK-PYTANIE", "SPRAWDŹ"],
];

function missingBeforeQuestion(line, start, text) {
  const word = text.match(/\p{L}+$/u)[0].toLowerCase(), verb = text.toLowerCase();
  const rest = line.slice(start + text.length).match(/^ +([^,.;:!?…()„”"–—]{0,60})/u)[1].trim().toLowerCase().split(/ +/u);
  const previous = line.slice(Math.max(0, start - 30), start).match(/(\p{L}+) +$/u)?.[1].toLowerCase();
  // „sprawdzony jak”, „określona czy nieokreślona”: imiesłów, nie czasownik.
  if (!/^(?:do|za)?pyta/u.test(verb) && /^\p{L}+[oa]n(?:[yaeią]|ego|ej|emu|y(?:m|ch|mi)) /u.test(verb)) return false;
  if (word === "czy") {
    // „odpowiadanie na pytania czy parafrazowanie”
    if (/^pytani/u.test(verb) && /[nc]i(?:e|a|u|em)$/u.test(rest[0])) return false;
    // „sprawdzić czy poprawić”, „wiesz czy nie”: wybór, nie pytanie zależne.
    if (/^\p{L}+ć(?: się)? /u.test(verb) && /ć$/u.test(rest[0])) return false;
    return !(/^wie/u.test(verb) && rest[0] === "nie");
  }
  if (idle.test(`${word} ${rest[0]}`)) return false;
  // „od nie wiem jak dawna”, „choćby nie wiem jak”, „Bóg wie co”: utarte połączenie.
  if (/^nie +wiedzieć/u.test(verb) || prep.has(previous) || /^choćby/u.test(previous ?? "") || /^(?:b[óo]g|licho|diabli|diabeł|cholera|kto|czort|pies)$/u.test(previous ?? "")) return false;
  if (/^wie(?:sz|cie) +co$/u.test(verb)) return false;
  return rest.length > 1 || /[ćc]$/u.test(rest[0]);
}

export function missingComma(line, start, text, id) {
  if (id === "PRZECINEK-PYTANIE") return missingBeforeQuestion(line, start, text);
  const words = text.split(/ +/u), first = words[0].toLowerCase(), last = words.at(-1).toLowerCase();
  // Wielka litera wewnątrz wiersza zaczyna tytuł albo nazwę.
  if (words.at(-1) !== last && (last === "bo" || text !== text.toUpperCase())) return false;
  const after = line.slice(start + text.length);
  if (!last.startsWith("któr")) {
    // „był jeśli nie najlepszy, to jeden z lepszych”
    if (/^je(?:śl|żel)i$/u.test(last) && /^ +nie [^,.;]{1,60}, (?:to|przynajmniej|co najmniej) /u.test(after)) return false;
    // „Ty lecz się”: rozkaźnik.
    if (last === "lecz" && /^ +się(?!\p{L})/u.test(after)) return false;
    if (last === "skoro" && /^ +świt(?!\p{L})/u.test(after)) return false;
    const link = words.slice(1).join(" ").toLowerCase().replace(/(?<=by)(?:m|ś|śmy|ście)$/u, "");
    // „słowo ale”, lecz „dał słowo że przyjdzie”
    if (first === "słowo" && !/^(?:że|iż)$/u.test(link)) return false;
    return !before[key[link] ?? link].has(first) && !/^(?:spójnik|przecin|partykuł|leksem|wyraz)/u.test(first);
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
