// Odstępy przy znakach, powtórzone znaki, kropki w skrótach i liczebnikach.
// Podstawa: RJP, rozdz. 6, 11 i 12 (references/interpunkcja.md i typografia.md).
import { abbreviations } from "./abbreviations.mjs";

const L = "\\p{L}";
const B0 = "(?<![\\p{L}\\p{N}_])";
const B1 = "(?![\\p{L}\\p{N}_])";
const any = (...items) => `(?:${items.join("|")})`;

const token = `(?<![\\p{L}\\p{N}])[\\p{L}\\p{N}]{1,40}`;
const letters = `(?<![\\p{L}\\p{N}])${L}{2,40}`;
// Pojedyncza litera lub liczba przed odstępem i znakiem to zwykle wzór, a nie zdanie.
const before = `(?:${letters}|(?<![\\p{L}\\p{N}.,/-])(?:1\\d|20)\\d\\d|[”"]|\\)(?<=\\([^()]{0,80}${L}{2}[^()]{0,80}\\)))`;
// Człon adresu, ścieżki, encji albo parametru nie zaczyna wyrazu w zdaniu.
const free = "(?<![\\p{L}\\p{N}_&/.,@:=\\\\-])";

// Pominięte „g”, „l”, „m”, „h” i „ha” oznaczają też artykuły i warianty: „art. 96h”, „tabela 3m”.
const units = any(
  "zł", "gr", "PLN|EUR|USD|CHF|GBP", "[€£]", "tys\\.?", "ml[nd]",
  "[km]g", "da?g", "dkg", "[kcm]?m[²³23]", "km(?:/h)?", "[cm]m", "ml",
  "[kMG]Wh?", "kWp", "kV", "mAh", "[kKMGT]B", "[kMG]b(?:/s|ps)", "[kMG]?Hz", "kcal", "kJ", "[kh]Pa", "dB", "°[CF]",
  "min", "godz\\.?", "sek\\.?", "szt\\.?",
);
const amount = "(?:\\d+(?:,\\d+)*[-–×x])?(?:\\d{1,3}(?: \\d{3}){1,4}|\\d+)(?:[.,]\\d+)*";

const spacing = any(
  `${before} +(?:[,;?!]|\\.(?! *\\.))(?=\\s|$)`,
  // Opis katalogowy (ISBD) ma odstęp przed dwukropkiem: „Kraków : Universitas, 2019”.
  `(?<![\\p{L}\\p{N}])\\p{Ll}{2,40} +:(?=\\s|$)(?![^\\n]{0,200}(?:ISBN|(?<!\\d)(?:1[89]|20)\\d\\d))`,
  `${before} +,(?=${L})`,
  "(?<![\\p{L}\\p{N}_])\\( +\\p{L}{2,40}",
  `${letters} +\\)`,
  `${free}${L}{2,40},${L}{2,40}(?![\\p{L}\\p{N}_=/@:,])`,
  `${free}${L}{2,40}[;?!]${L}{2,40}(?![\\p{L}\\p{N}_=/@:;&])`,
  `${free}${L}?\\p{Ll}{2,40}:\\p{Lu}\\p{Ll}{0,40}(?= +\\p{Ll})`,
  `${free}\\p{Ll}{2,40}\\.\\p{Lu}\\p{Ll}{0,40}(?![\\p{L}\\p{N}_(/=:@]|[.-]\\p{L})`,
  "(?<![\\p{L}\\p{N}.,/-])(?:1\\d|20)\\d\\d(?:r\\.|(?:r|rok(?:u|iem)?)(?![\\p{L}\\p{N}_]))",
  `(?<![\\p{L}\\p{N}_/.,=:@#&$\\\\])(?<![\\p{L}\\p{N}_][-–])${amount}${units}(?![\\p{L}\\p{N}_]|[-.]\\p{L})`,
);

const doubled = any(
  `(?:${token}|[)”])\\.\\.(?![.\\p{L}\\p{N}/\\\\])`,
  `(?:${token}|[)”]),[,.](?=\\s|$)`,
  `(?!Yahoo)${token}[?!]\\.(?=\\s|$)`,
  `${token}(?:…\\.|\\.{4})(?= +${L}|$)`,
);

// Znak przed (?<…) skraca skan długich ciągów spacji w Node 20 i 22.
const shortened = any(
  "[Mm]\\. +in\\.", `[Mm]\\.in(?![\\p{L}\\p{N}_]| *\\.)`, "[Mm],in\\.", "[Mm]in\\. +inn(?:ymi|ych)(?!\\p{L})",
  "(?<![./@\\\\-])(?:np|tzn|tzw|tj)(?= +[\\p{L}\\p{N}„])", "(?<![./@\\\\-])(?:itp|itd)(?![\\p{L}\\p{N}_/=(\\\\-]| *\\.)",
  "[Ww]g\\.(?= +[\\p{L}\\p{N}„])",
  "(?=[zkdcmh])(?<=\\d *)(?:zł|kg|dag|dkg|km|cm|mm|ha)\\.(?= +\\p{Ll})",
  `[Dd]/s${B1}`, `[Ww]/g${B1}`,
);

const months = any("stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia");
const ending = any(
  "t?ego", "t?emu", "go", "mu", "t(?:y|a|ą|e|ej|ym|ych|ymi)", "[ye]j", "ym", "ych", "ymi",
  "sz(?:y|a|ą|e|ej|ego|emu|ym|ych|ymi)", "ci(?:a|ą|e|ej|ego|emu|m|ch|mi|u)?", `cio${L}{0,30}`,
  "g(?:i|a|ą|ie|iej|iego|iemu|im|ich|imi)", "m(?:y|a|ą|e|ej|ego|emu|ym|ych|ymi)",
);
const ordinal = any(
  `(?<![\\p{L}\\p{N}][-‐‑/.,])\\d{1,4}[-‐‑–]${ending}${B1}`,
  `(?=\\d)(?<=[\\p{L}\\p{N},–(] *)\\d{1,2}\\. +${months}${B1}`,
  `(?=[IVX])(?<=[\\p{L}\\p{N},–(] +)[IVX]{1,6}\\. +(?:w\\.|(?:wiek|wiecz|stuleci|kwarta|kadencj|rocznic)${L}{0,8}${B1})`,
);

const joined = any(
  "(?:(?:po)?mimo|chyba|zwłaszcza|tym +bardziej|jako), +(?:że|iż)",
  "(?:podczas|zwłaszcza), +(?:gdy|kiedy|jeśli|jeżeli)", "w +miarę, +jak",
);

export const punctuation = [
  [spacing, "gu", "ODSTEP", "TYPO"],
  [doubled, "gu", "PODWOJNY-ZNAK", "TYPO"],
  [`${B0}${shortened}`, "gu", "SKROT-ZAPIS", "SPRAWDŹ"],
  [`${B0}${any(...abbreviations)}`, "gu", "SKROT-ZAPIS", "SPRAWDŹ"],
  [`${B0}${ordinal}`, "gu", "LICZEBNIK-ZAPIS", "SPRAWDŹ"],
  [`${B0}${joined}${B1}`, "giu", "PRZECINEK-W-SPOJNIKU", "SPRAWDŹ"],
].map(([source, flags, id, cls]) => [new RegExp(source, flags), id, cls]);

// Wiersz danych rozdzielonych przecinkami lub średnikami, np. „kod,nazwa towaru,cena”.
export const dataRow = line =>
  !/[,;] /u.test(line) && !/[.!?]\s*$/u.test(line) && (!line.includes(" ") || (line.match(/\S[,;](?=\S)/gu) || []).length > 1);
