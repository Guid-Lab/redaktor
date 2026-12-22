// Zamknięta lista zapisów i form odrzucanych przez normę (references/norma.md, §1).
// Zapisy zależne od znaczenia, np. „na raz”, „w prawdzie” i „nie długo”, celowo pominięto.
// Wyraz przed (?<…) skraca skan długich ciągów spacji w Node 20 i 22.
import { endings } from "./endings.mjs";
import { letters } from "./letters.mjs";
import { spelling } from "./spelling.mjs";

const L = "\\p{L}";
const any = (...items) => `(?:${items.join("|")})`;

const joined = any(
  "nap[eę]wno", "wog[óu]?le", "narazie", "odrazu", "poprostu", "conajmniej", "conajwyżej",
  "naprzykład", "przedewszystkim", "pozatym", "wkońcu", "naogół", "(?:na)?codzień",
  "[zs]powrotem", "zdaleka", "zbliska", "dowidzenia", "zadarmo", "[zs]kolei", "pokolei",
  "nabieżąco", "naszczęście", "naserio", "naskutek", "napodstawie", "zewzględu", "[zs]powodu",
  "tymbardziej", "tymniemniej", "jakgdyby", "wrazie", "wmiarę", "wsumie", "wtrakcie", "wpobliżu",
  "wzwiązku", "wmiędzyczasie", "conieco", "zpod", "zprzed", "zpoza", "zpośród", "zpomiędzy", "zkąd", "ztąd", "mimoto",
  "wgórę", "wkółko", "podspodem", "nielada", "nazawsze", "pociemku", "poprawdzie", "potrochu", "docna",
  "odzawsze", "odkiedy", "doteraz", "wbród", "naopak", "coniemiara", "zamąż",
  "(?=wstanie)(?<=(?:być|jest(?:em|eś|eśmy|eście)?|są|był[aoy]?|byli|będ(?:zie|ziemy|ziesz|ę|ą)) +)wstanie",
  "(?:przed|nad|pod)emną", "(?:od|bez|przez)emnie",
  "nie(?:wiem|wiadomo|mam|mają|może|mog(?:ę|ą|ła|ło|li|ły)|można|chc(?:e|ę|ą|iał|iała|ieli)|jest(?:em)?|są|będzie|będę|będą|był|było|musi|muszę|muszą)",
);

const degree = any(
  `(?!nasz|wasz|zawsze|pierwsz)${L}+sz(?:y|a|e|ą|ych|ym|ymi|ego|ej|emu)`,
  `${L}*(?:iej|cej|rzej|żej|alej|dzej)`,
);
const comparative = any(degree, "to +(?:now|inn)(?:y|a|e|ą|ych|ym|ymi|ego|ej|emu)", `to +${degree}`);
const split = any(
  "z +(?:pod|poza|pomiędzy|pośród|tąd|kąd|nikąd|nienacka)(?![-‐‑])",
  "z +nad(?![-‐‑])(?! +wyraz)", `z +przed(?![-‐‑])(?! +(?:chwilą|wojną|(?:${L}+ +)?laty))`,
  "z +za +(?:granicy|oceanu|rogu|drzew|drzewa|okna|szyby|kulis|krat|biurka|drzwi|muru|kierownicy|Buga|Odry|miedzy|chmur|płotu|lady|horyzontu|pleców)",
  "do +(?:okoła|póki|póty|nikąd|kąd|tąd)", "od +(?:kąd|tąd)",
  "na +wskutek", "nie +mniej +jednak(?! +niż)", "tym +nie +mniej",
  `(?=w +skutek)(?<!(?:wierz|wiar|zmieni|zamieni|przekształc|przer|obr|wpatr)${L}*(?: +${L}+)? +)w +skutek(?! +(?:odwrotn|przeciwn|uboczn|pożądan|zamierzon|prawn))`,
  "po +mimo", "po +nad(?![-‐‑])(?! +wyraz)", "po +przez(?![-‐‑])", "po +(?:krótce|mału)", "po +za +tym",
  "na +(?:przeciw(?:ko)?(?![-‐‑])|codzień|prędce|wzajem)",
  "(?=w +raz)(?<!raz +)w +raz(?= +ze? )", "w +(?:prost|śród|zdłuż|szerz|krótce|ciąż|ówczas)(?![-‐‑])", "nie +spełna", "nie +któr(?:zy|ych|ymi)", "po +między(?![-‐‑])", "przy +najmniej", "na +tychmiast", "w +między +czasie",
  `za +równo(?= +${L}[^.!?;\\uFFFC]{0,80} jak(?!${L}))`,
  `naj +${degree}`, `co +raz(?= +${comparative}(?!${L}))`,
  "(?=co +dziennie)(?<!, *|(?:^|[^\\p{L}])(?:to|tym|tego|temu) +)co +dziennie(?![^.!?]{0,120}\\?)",
  `na +prawdę(?= +(?:bardzo|warto|dużo|mało|niewiele|(?:dobr|świetn|duż|trudn|piękn|ważn|ciekaw|potrzebn)(?!${L}*ą)${L}+)(?!${L}))`,
);

// Forma osobowa z „-by” jest łączna. Lista czasowników jest zamknięta, bo „cała bym drżała” i „jeśli byśmy” są poprawne.
const conditional = any(
  "(?:by|mia|chcia|mog|wola|musia|zosta|da|stanowi|zrobi|powiedzia|prosi|pozna|zobaczy|wprowadzi|nazwa)ł[aoy]? +by(?:m|ś)?",
  "(?:by|mie|chcie|mog|wole|musie|zosta|da|stanowi|zrobi|powiedzie|prosi|pozna|zobaczy|wprowadzi|nazwa)(?:li|ły) +by(?:śmy|ście)?",
  "mógł +by(?:m|ś)?", "gdy +by(?:m|ś|śmy|ście)?",
);

const inflected = any(
  "wziąś[ćc]", "wzię(?:łem|łeś)", "wzie(?:łem|łam|łeś|łaś|ła|ło|ły|li|liśmy|łyśmy)", "wzi[oó]ł(?:em|eś)?",
  `${L}*szł(?:em|eś)`, `(?:w|wy|prze|za|od|do|roz|pod|przy|po)łancz${L}+`,
  `(?:przekon|wykon|pokaz|przekaz|zachow|utrzym)ywuj${L}+`,
  "(?:z?roz)?umi(?:ę|ą)", "lubieć", `lubiał${L}*`, `bierząc${L}*`, `orginal${L}*`, `standart(?!en)${L}*`,
);

const count = any(
  "półtorej +(?:roku|dnia|miesiąca|tygodnia|kwartału|wieku|metra|kilometra|centymetra|milimetra|kilograma|grama|litra|hektara|procenta?|punktu|tysiąca|miliona|miliarda|etatu|złotego)",
  "półtora +(?:godziny|minuty|sekundy|doby|dekady|tony|strony|szklanki|łyżki|łyżeczki|butelki|mili|porcji)",
);

const phrases = any(
  "za wyjątkiem", "w każdym bądź razie", "w cudzysłowiu", "na dworzu",
  "naj(?:mniejsz|lżejsz|łatwiejsz)(?:ej|ą) +lini(?:i|ą) +oporu",
);

export const wrongForm = any(joined, split, conditional, inflected, count, phrases, spelling, endings, letters);
