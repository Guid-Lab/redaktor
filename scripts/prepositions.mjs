// Forma, której przyimek nie dopuszcza, np. „do firmę”, „dzięki pomocą”, „zgodnie z umowa” (references/norma.md, §3).
// Wyraz po przyimku musi być zapisany małą literą, bo nazwy własne bywają nieodmienne, np. „do Miami”.
import { thing } from "./cases.mjs";

const L = "[a-ząćęłńóśźż]";
const END = `(?!${L})`;
const any = (...items) => `(?:${items.join("|")})`;
const but = (form, ...items) => `(?!${any(...items)}${END})${form}`;
const prep = (...items) => any(...items.map(item => `[${item[0].toUpperCase()}${item[0]}]${item.slice(1)}`));

// Pominięto „obok”, które bywa przysłówkiem, „zamiast”, „około” i „za” („Co za historia!”).
const genitive = prep("do", "od", "ode", "bez", "beze", "dla", "według", "oprócz", "prócz", "podczas", "wskutek", "wobec", "spośród", "wśród", "spod", "znad", "zza", "sprzed");
const near = prep("u");
const from = prep("z", "ze");
const dative = prep("dzięki", "wbrew", "ku");
const through = prep("przez", "poprzez");
const at = prep("przy");
const inside = prep("w", "we", "na", "o");
const beside = prep("nad", "pod", "przed", "między", "pomiędzy");
const behind = prep("po");

// Wyjątki to wyrazy, które mimo końcówki mają właściwy przypadek albo się nie odmieniają. Wpisujemy je w całości,
// bo sam początek „-łach” lub „-nom” objąłby też „szkołach” i „stronom”.
const accusative = but(`${L}{2,}ę`, "się", "zasię", "trochę", "troszkę", "parę", "cię", "mię", "naprawdę", "zaprawdę", "będę", "widzimisię");
const instrumental = but(`${L}{2,}ą`, "będą", "zresztą");
const dativeMasculine = but(`${L}+emu`, "[tm]emu", "czemu", "niczemu", "eremu", "teremu", "szlemu", "peemu", "kremu", `${L}*(?:probl|syst|leks|har|krz|dż|mod|ka|fon|graf|morf|tand|diad|tot|ekstr|angstr|ksyl|zi)emu`);
const instrumentalPlural = but(`${L}+(?:[ay]mi|[kgl]imi)`, "[krm]ami", "salami", "tsunami", "origami", "tatami", "pastrami", "umami", "hipopotami", "olbrzymi", "pielgrzymi");
const locative = but(`${L}{2,}ach`, "(?:pod|stropo|szyber)?dach", "(?:za|wy|roz|przed|g|szar|stel)?mach", "(?:po|prze)?strach", "trach", "(?:ob)?ciach", "zapach", "piach", "krach", "(?:pata|fata|wa)?łach", "blach", "almanach", "(?:od|rej|szyld)?wach", "szach", "czach", "halach", "coach");
const dativePlural = but(
  `${L}{3,}om`,
  "(?:pod)?poziom", "symptom", "(?:news|chat)?room", "(?:po|o)?grom", "e?prom", "(?:syn|hipo|kosmo|auto|aero|welo|moto|palin)drom", "(?:pół)?dyplom", "(?:prze|za|wy|od|po|muro|wiatro|śniego|kamienio)?łom", "oszołom",
  "(?:mikro)?biom", "genom", "idiom", "slalom", "strom", "(?:golfs|golfsz|maels|mals)trom", "(?:ek|astr|agr|erg|gastr|metr)onom", "tele[kc]om", "kondom", "random", "sitcom", "uziom",
  "majordom", "fandom", "interkom", "fantom", "anatom", "(?:nie)?świadom", "(?:chromo|auto|lizo|rybo|lipo|centro|mikro)som", `(?:${L}+o)?(?:atom|chrom)`,
);
const genitivePlural = but(`${L}{2,}ów`, "znów", "ołów", "połów");
const abstract = but(`${L}{2,}ość`, "(?:jej|jego|ich|wasz)mość");
const plural = any("apotecja", "armistycja", "beneficja", "gimnazja", "hospicja", "konsorcja", "oficja", "progimnazja", "sympozja");
const action = `(?!${plural}${END})${L}{2,}[csz]j`;
const stem = any(
  "firm", "umow", "ustaw", "faktur", "szkoł", "prac", "osob", "stron", "spraw", "cen", "usług", "rodzin", "zasad", "metod", "głow", "książk", "baz", "list", "kwot", "opłat", "ofert", "kampani", "technologi", "histori", "energi", "wiedz", "zgod", "ochron", "zmian", "grup", "norm", "reguł", "obsług", "liczb", "nazw", "kontrol", "różnic", "wod", "wizyt", "granic", "ocen", "ulic", "analiz", "tabel", "jednostk", "godzin", "rozmow", "procedur", "nagrod", "spółk", "współprac", "struktur", "bibliotek", "opini", "kopi", "tablic", "maszyn", "wymian", "kategori", "stawk", "księg", "drużyn", "strategi", "kolumn", "platform", "dyrektyw", "gmin", "reklam", "gazet", "przyczyn", "przerw", "klauzul",
);
const nominative = any(`${action}a`, `${stem}a`);
const gerund = `${L}{3,}[ae]nie`;
const pronoun = any("która", "taka", "każda", "nasza", "wasza", "twoja", "moja", "swoja");
const instrumentalNoun = any(`${action}ą`, `${L}{2,}ością`, `${stem}ą`);

// Każda lista form stoi w wyrażeniu tylko raz, bo jej powtarzanie zwiększa skompilowany kod (docs/rozwoj.md).
const after = (forms, ...prepositions) => `${any(...prepositions)} ${any(...forms)}`;
export const wrongCase = `(?<!-)(?:${[
  after([accusative], genitive, near, dative, at),
  after([instrumental], genitive, dative, at),
  after([dativeMasculine], genitive, from, at, through, inside, beside),
  after([instrumentalPlural], genitive, near, dative, at, through, inside, behind),
  after([locative], genitive, near, from, through, beside),
  after([dativePlural], genitive, near, from, at, through, inside, beside),
  after([genitivePlural], dative, at),
  after([gerund], genitive, from),
  after([abstract, `${thing}(?! position)`], genitive, near, from, dative, at),
  after([nominative], genitive, near, from, dative, at, through, inside, beside, behind),
  after([pronoun], genitive, near, from, dative, at, through, beside, behind),
  after(["która"], inside),
  after([instrumentalNoun], through, inside),
  after([`(?!godzin)${any(action, stem)}ę`], from),
].join("|")})(?!-)`;
