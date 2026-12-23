#!/usr/bin/env node
// lint-pl.mjs: lekki pre-skan polskiego tekstu (zero zależności, Node 20+).
// WYSOKA CZUŁOŚĆ: zwraca KANDYDATÓW do oceny, nie werdykty. Ostateczną decyzję
// (BŁĄD / WARIANT / STYL / fałszywy alarm) podejmuje redaktor, czytając references/.
// Użycie: node lint-pl.mjs <plik> | node lint-pl.mjs --text "..."
//         [--genre doc|ui|legal|science] [--mode redakcja|korekta|audyt] [--json]
// Import: import { lint, GENRES } from "./lint-pl.mjs"; lint(text, genre, mode) zwraca
// ten sam obiekt co --json.
import { assistantHits, chatMarks } from "./assistant.mjs";
import { layout } from "./layout.mjs";
import { structuralDash } from "./dash.mjs";
import { procedureName } from "./procedure.mjs";
import { grantName } from "./grant.mjs";
import { contrast } from "./contrast.mjs";
import { publicPlace } from "./public-place.mjs";
import { splitMarks, maskMarks, unmarkStyle, offerCards, readGlossary, displayFragment, glossaryHits, protectedSpans } from "./glossary.mjs";
import { morphology, agreement } from "./morphology.mjs";
import { register } from "./register.mjs";
import { documentHits } from "./document.mjs";
import { headingCase } from "./headings.mjs";
import { styleName } from "./style-name.mjs";
import { wrongForm } from "./forms.mjs";
import { genitiveObject } from "./cases.mjs";
import { wrongCase } from "./prepositions.mjs";
import { punctuation, dataRow } from "./punctuation.mjs";
import { capitals } from "./capitals.mjs";
import { quantity } from "./quantity.mjs";
import { pleonasms, doubled } from "./pleonasms.mjs";
import { comma, missingComma } from "./comma.mjs";
import { surplusHits } from "./surplus.mjs";
import { calendarHits } from "./calendar.mjs";
import { insertions } from "./insertions.mjs";
import { genitiveChains } from "./genitives.mjs";
import { maskCode, proseRow, proseLines, protectQuotes, sentencesOf, textBlocks } from "./prose.mjs";
import { controlHits, unicodeHits, visible } from "./unicode.mjs";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { realpathSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Granice słów: JS \b zna tylko ASCII, więc polskie litery na brzegu psują dopasowanie.
const B0 = "(?<![\\p{L}\\p{N}_])";
const B1 = "(?![\\p{L}\\p{N}_])";
const L = "\\p{L}";
const re = (src, flags = "gu") => new RegExp(src, flags);
const word = (src, flags = "giu") => re(`${B0}(?:${src})${B1}`, flags);

// Gatunek steruje progami i pomijanymi klasami (rejestr wygrywa z anty-AI, patrz rejestr.md).
export const GENRES = {
  doc: { maxLen: 25, ktoryThreshold: 2, skip: [] },
  ui: { maxLen: 12, ktoryThreshold: 1, skip: [] },
  legal: {
    maxLen: 40, ktoryThreshold: 4,
    skip: ["PERYFRAZA-analityczna", "OTWARCIE/ZAMKNIECIE-AI", "PRZYMIOTNIK-wata", "KONTRAST-binarny"],
  },
  science: { maxLen: 30, ktoryThreshold: 3, skip: ["OTWARCIE/ZAMKNIECIE-AI", "PERYFRAZA-analityczna"] },
};

const resident = "(?:warszawi|krakowi|poznani|wrocławi|gdańszcz|łodzi|zgierz|lublini)an";
const brand = "(?:ford|fiat|volkswagen|mercedes|nissan|peugeot)(?:a|em|y|ów|ami|ach)?"
  + "|opel|opl(?:a|em|e|i|u|ami|ach)|(?:toyot|skod|hond|mazd)(?:a|ę|y|ą|ami|ach)";

const play = "odgrywa(?:ć|m|sz|my|cie|ją|ł[aoy]?|li)?";
const played = "odegra(?:ć|ł[ayo]?|li|m|sz|my|cie|ją)?";
const lose = "odnie(?:ść|śli(?:śmy|ście)?|sie(?:my|cie|sz)?)|odniósł|odnios(?:ę|ą|ł(?:a|o|y(?:śmy|ście)?|[ae][mś]))";
const defeat = "(?:(?:dotkliw|kolejn|pierwsz|bolesn|wysok|sromotn)[ąe] +)?porażk[ęi]";
const influence = "(?:(?:duży|wielki|znaczny|istotny|decydujący|bezpośredni|negatywny|pozytywny) +)?wpływ";
const phrase = (verb, noun) => `(?:(?:${verb}) +${noun}|${noun} +(?:${verb}))`;

const adjectiveEnding = "(?:ego|emu|ych|ymi|ym|ej|y|a|e|ą|i)";
const styleAdjective = `(?:kompleksow|holistyczn|synergiczn|rewolucyjn|innowacyjn|wszechstronn|nowoczesn(?!i)|przełomow)${adjectiveEnding}|nowocześni`;
const keyPhrase = `kluczow${adjectiveEnding} +(?:element(?:u|owi|em|y|ów|om|ami|ach)?|elemencie|rol(?:a|i|ę|ą|e|o|om|ami|ach)|ról)`;
const superpower = `supermoc(?:y|ą|e|om|ami|ach|en|n${adjectiveEnding})?`;

const degrees = String.raw`(?:°(?! *[CF](?!\p{L}))|stop(?:ień|nia|ni)(?![\p{L}\p{N}_])(?! +(?:Celsjusza|Fahrenheita|ochrony|trudności|awansu|naukowych|swobody|niepełnosprawności)(?!\p{L})))`;
const angleNumber = String.raw`[+−-]?\d+(?:[.,]\d+)?`;
const angleWords = String.raw`(?:jednego|dwóch|trzech|czterech|pięciu|sześciu|siedmiu|ośmiu|dziewięciu|dziesięciu|\p{L}+(?:nastu|dziestu|dziesięciu))`;
const angleLimit = String.raw`(?:około|ok\.|mniej +więcej|co +najmniej|(?:nie +)?(?:większym|mniejszym) +niż|zbliżonym +do)`;
const angleRange = `(?:od +${angleNumber}(?: *${degrees})? +do +|${angleNumber} *[–-] *)`;
const angle = new RegExp(
  `^ +(?:(?:prostym|ostrym|rozwartym|półpełnym|pełnym)(?![\\p{L}\\p{N}_])|` +
  `(?:${angleRange}${angleNumber}|(?:${angleLimit} +)?(?:${angleNumber}|${angleWords})) *${degrees})`, "iu");

const mail = "(?:list(?:y|u|ów)?|kopert[ęya]?|(?:przesył|pacz|kart|pocztów|widoków)k[ęia])";
const mailAfter = new RegExp(`^ +(?:(?:tę|te|ten) +)?${mail}${B1}`, "iu");
const mailBefore = new RegExp(`${B0}${mail} +(?:(?:należy|trzeba|można) +)?$`, "iu");
const work = /(?<![\p{L}\p{N}_])(?:utwór|utwory|wiersz(?:e)?|koncerty?|piosenk[ai]|sonat[ay]|(?:tom|zbiór) +(?:opowiadań|wierszy))(?: +(?:jest|był[ayo]?|są))? +$/iu;
const afterWork = forms => new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_-])(?:${forms}) +$`, "iu");
const inflectedWork = new Map([
  ["dedykowanego", afterWork("wiersza|utworu|koncertu|(?:tomu|zbioru) +(?:wierszy|opowiadań)")],
  ["dedykowanemu", afterWork("wierszowi|utworowi|koncertowi|(?:tomowi|zbiorowi) +(?:wierszy|opowiadań)")],
  ["dedykowanym", afterWork("wiersz(?:u|em|om)|utwor(?:ze|em|om)|koncer(?:cie|tem|tom)|piosenkom|sonatom|" +
    "(?:tomie|tomem|zbiorze|zbiorem) +(?:wierszy|opowiadań)")],
  ["dedykowanej", afterWork("piosenki|piosence|sonaty|sonacie")],
  ["dedykowaną", afterWork("piosenk[ęą]|sonat[ęą]")],
  ["dedykowanych", afterWork("wierszy|wierszach|utworów|utworach|koncertów|koncertach|piosenek|piosenkach|sonat|sonatach")],
  ["dedykowanymi", afterWork("wierszami|utworami|koncertami|piosenkami|sonatami")],
]);
const relative = /^ +(?:(?:mojej|mojemu|moim|naszej|naszemu|naszym) +)?(?:siostrze|bratu|matce|ojcu|rodzicom|babci|dziadkowi|dziadkom)(?![\p{L}\p{N}_])/iu;

// Imię i nazwisko odbiorcy w celowniku rozstrzyga sens także przy książce.
// Sama „książka dedykowana rodzicom” może być po prostu dla rodziców.
const composed = "utw(?:ór|or(?:u|owi|em|ze|y|ów|om|ami|ach))|wiersz(?:a|owi|em|u|e|y|om|ami|ach)?|" +
  "koncer(?:t(?:u|owi|em|y|ów|om|ami|ach)?|cie)|piosen(?:k(?:a|i|ę|ą|om|ami|ach)|ce|ek)|sona(?:t(?:a|y|ę|ą|om|ami|ach)?|cie)";
const published = "książ(?:k(?:a|i|ę|ą|om|ami|ach)|ce|ek)|księ(?:g(?:a|i|ę|ą|om|ami|ach)|dze)|ksiąg|prac(?:a|y|ę|ą|e|om|ami|ach)?|" +
  "powieś(?:ć|ci|cią|ciom|ciami|ciach)|poema(?:t(?:u|owi|em|y|ów|om|ami|ach)?|cie)|tom(?:u|owi|em|ie|y|ów|om|ami|ach)?|" +
  "tomik(?:u|owi|iem|i|ów|om|ami|ach)?|zbi(?:ór|or(?:u|owi|em|ze|y|ów|om|ami|ach))";
const authored = kinds => new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_-])(?:${kinds})(?: +(?:opowiadań|wierszy|poezji|esejów))?` +
  "(?: +(?:jest|był[ayo]?|są|został[ayo]?|zostały))? +$", "iu");
const composedWork = authored(composed), anyWork = authored(`${composed}|${published}`);
const title = "(?:(?:prof|ks|św)\\.|dr|profesor(?:owi)?|doktor(?:owi)?|panu|pani|księdzu|świętemu|świętej)";
const givenName = "\\p{Lu}\\p{Ll}*(?:owi|emu|[eiy])(?![\\p{L}\\p{M}\\p{N}_])";
const surname = "\\p{Lu}\\p{Ll}*(?:owi|emu|ej|[eiy])(?![\\p{L}\\p{M}\\p{N}_])";
const oneName = new RegExp(`^ +${givenName}`, "u");
const fullName = new RegExp(`^ +(?:(?:${title} +)+${surname}|${givenName} +${surname})`, "u");
const namedRecipient = (before, after) =>
  (fullName.test(after) && anyWork.test(before)) || (oneName.test(after) && composedWork.test(before));

// Nazwy poziomów z ESOKJ i egzaminu maturalnego. „Usługi na poziomie
// podstawowym” nie nazywają poziomu egzaminu.
const languageLevel = /^ +(?:(?:co +najmniej|minimum) +)?(?:(?:biegłości|znajomości)(?: +(?:językowej|języka))? +)?[ABC][12](?![\p{L}\p{M}\p{N}_])/u;
const examLevel = /^ +(?:podstawowym|rozszerzonym|dwujęzycznym)(?![\p{L}\p{M}\p{N}_])/iu;
const exam = /(?<![\p{L}\p{M}\p{N}_])(?:matur(?:a|y|ze|ę|ą)|egzamin(?:u|owi|em|ie|y|ów|om|ami|ach)?|arkusz(?:a|owi|em|u|e|y|om|ami|ach)?)(?![\p{L}\p{M}\p{N}_])[^.!?;]*$/iu;

const height = /^ +(?:morza|podłogi|gruntu|chodnika|lustra +wody|oczu|barków|łokci|pasa|kolan)(?= *(?:[.,!?:;)]|$))/iu;
const closingTime = /^ +(?:roboczego|pracy)(?= *(?:[.,!?:;)]|$))/iu;

// Dopasowanie pozostaje w swoim wierszu. Do interpretacji bierzemy też
// sąsiednią prozę, bez przekraczania granic bloków Markdown.
function styleContext(lines, i, line, content = lines) {
  let left = "", right = "";
  const boundary = row => /(?: {2}|\\)$/u.test(lines[row]);
  const prose = proseRow(lines, i);
  if (prose) {
    for (let j=i-1; j>=0 && left.length<100; j--) {
      if (boundary(j) || !proseRow(lines,j)) break;
      left = content[j].slice(-100).replace(/\p{Zs}/gu, " ") + " " + left;
    }
    for (let j=i+1; j<lines.length && right.length<100; j++) {
      if (boundary(j-1) || !proseRow(lines,j)) break;
      right += " " + content[j].slice(0,100).replace(/\p{Zs}/gu, " ");
    }
  }
  return { text: left + line + right, offset: left.length, prose };
}

// „Nastrój może się udzielić” ma podmiot. W „powinno się udzielić
// odpowiedzi” samo „się” nie wystarcza do wykluczenia sugestii.
const feeling = /(?:^|[^\p{L}\p{M}\p{N}_-])(?:nastrój|zapał|lęk|strach|niepokój|entuzjazm|radość|panika|trema|napięcie|zdenerwowanie|przygnębienie) +(?:może|mógł|mogła|mogło) +$/iu;
const pronoun = "(?:mi|ci|mu|jej|nam|wam|im)";
const reflexiveBefore = re(`(?:się(?: +${pronoun})?|${pronoun} +się) +$`,"iu");
const reflexiveAfter = re(`^ +(?:${pronoun} +)?się${B1}`,"iu");
function sharedFeeling(line, hit) {
  const before = line.slice(Math.max(0, hit.index-80), hit.index);
  const marker = before.match(reflexiveBefore);
  if (marker) return feeling.test(before.slice(0,marker.index));
  return feeling.test(before) && reflexiveAfter.test(line.slice(hit.index+hit[0].length));
}

const literalYield = /^ulec (?:pokusie|presji|złudzeniu|namowom|rywalowi|rywalce|rywalom|przeciwnikowi|przeciwniczce|przeciwnikom|gościom|gospodarzom)$/iu;
const changeName = /^( +)(zmianie|poprawie|obniżeniu|zwiększeniu|zmniejszeniu|wydłużeniu)(?=[ .,;:!?)]|$)/u;
const doneForm = "dokona(?:ł(?:[ae][mś]|[ao]|y(?:śmy|ście)?)?|li(?:śmy|ście)?|no|nia|niu)";
const actionName = /^( +)(analizy|oceny|weryfikacji|aktualizacji|sprawdzenia|porównania|zatwierdzenia|potwierdzenia)(?=[ .,;:!?)]|$)/u;

function numberedDecision(text, end) {
  const marker = text.slice(end).match(/^ +(?:nr\.?|numer) +/iu);
  if (!marker) return false;
  const code = text.slice(end + marker[0].length).match(/^[\p{L}\d]+(?:[./-][\p{L}\d]+)*/u)?.[0];
  return !!code && (/^[IVXLCDM]+$/u.test(code) || /^(?:[A-Z]+[./-])*[A-Z]*\d/u.test(code));
}

function analyticPhrase(context, hit, width, i, protectedAt) {
  if (!context.prose) return false;
  const before = context.text.slice(Math.max(0, hit.index-80),hit.index);
  if (/^dokonania$/iu.test(hit[0]) && !/(?:^| )wymaga(?:ją|ło)? +(?:uprzedniego +)?$/iu.test(before)) return false;
  if (/^dokonaniu$/iu.test(hit[0]) && !/(?:^| )po +$/iu.test(before)) return false;
  const end = hit.index + hit[0].length;
  const noun = context.text.slice(end).match(/^ulec$/iu.test(hit[0]) ? changeName : actionName);
  if (!noun) return false;
  const offset = end + noun[1].length - context.offset;
  const next = offset > width;
  return !protectedAt(next ? i+1 : i, next ? offset-width-1 : offset, noun[2].length);
}

// W opisie celu rzeczownik „cel” może stać przed łącznikiem lub po nim.
const goalNoun = /^ +(badania|szkolenia|ćwiczenia|spotkania|zebrania|posiedzenia|przedstawienia|postępowania|zadania|działania|doświadczenia|wydarzenia|wdrożenia|wystąpienia|zajęcia|pytania)(?![\p{L}\p{M}\p{N}_])/iu;
function statedGoal(before, after) {
  const subject = after.match(goalNoun);
  if (!subject) return false;
  const tail = after.slice(subject[0].length);
  if (/(?:^| )(?:jest|było|będzie|był|była) +$/iu.test(before) && /^ *(?:[.!?,;:]|$)/u.test(tail)) return true;
  const match = tail.match(/^ +(jest|było|był|była|będzie) +(\p{L}+)(?![\p{L}\p{M}\p{N}_])/iu);
  if (!match) return false;
  const [,verb,noun] = match;
  const present = /^(?:jest|będzie)$/iu.test(verb);
  if (/^(?:pomiar|wybór|rozwój)$/iu.test(noun)) return present || /^był$/iu.test(verb);
  if (/^(?:ocena|weryfikacja|analiza|poprawa|ochrona|nauka|wymiana|prezentacja)$/iu.test(noun))
    return present || /^była$/iu.test(verb);
  return (present || /^było$/iu.test(verb)) && /(?:anie|enie|ęcie|ycie)$/iu.test(noun);
}

function literalPhrase(line, match) {
  const end = match.index + match[0].length;
  const before = line.slice(Math.max(0, match.index - 100), match.index);
  const after = line.slice(end, end + 100);
  if (/^celem$/iu.test(match[0])) return statedGoal(before, after);
  if (/^na poziomie$/iu.test(match[0]))
    return height.test(after) || languageLevel.test(after) || (examLevel.test(after) && exam.test(before));
  if (/^na koniec dnia$/iu.test(match[0]))
    return closingTime.test(after) || /^ +roboczego +(?:zaplanowano|wyznaczono|przewidziano)(?![\p{L}\p{N}_])/iu.test(after);
  if (/^(?:za)?adresować$/iu.test(match[0]))
    return mailAfter.test(after) || (mailBefore.test(before) &&
      /^(?: *[.!?,]| *$| +(?:do|przed|ręcznie|czytelnie)(?![\p{L}\p{N}_]))/iu.test(after));
  return /^dedykowan/iu.test(match[0]) &&
    (/^ +pamięci(?![\p{L}\p{N}_])/iu.test(after) || namedRecipient(before, after) ||
      (relative.test(after) && (work.test(before) || inflectedWork.get(match[0].toLowerCase())?.test(before))));
}

function literalMove(line, match) {
  const end = match.index + match[0].length;
  const after = line.slice(end, end+80);
  if (/^ +(?:dzieci|dziecko|uczniów|grupę|pieszych|osobę|pacjenta|pacjentkę|turystów|rower) +przez +(?:ulicę|jezdnię|drogę|most|kładkę|pasy|przejście|korytarz)(?![\p{L}\p{M}\p{N}_-])/iu.test(after))
    return true;
  if (/^ +(?:(?:kabel|przewód)(?: +zasilający)?|(?:kable|przewody)(?: +zasilające)?|linkę|rurę|wąż) +przez +(?:otwór|przepust|ścianę|przegrodę|obudowę|kanał|tuleję)(?![\p{L}\p{M}\p{N}_-])/iu.test(after))
    return true;
  const before = line.slice(Math.max(0,match.index-16),match.index);
  const follows = /^ +się(?![\p{L}\p{N}_])/iu.test(after);
  if (!follows && !/(?:^| )się +$/iu.test(before)) return false;
  // „Przeprowadza się nabór” i „należy się przeprowadzić” wymagają kontekstu.
  if (/^przeprowadz(?:a|i|ić|ać)$/iu.test(match[0]))
    return /^(?: +się)? +(?:(?:do|z|ze) +\p{Lu}|(?:w|we) +(?:poniedziałek|wtorek|środę|czwartek|piątek|sobotę|niedzielę)(?!\p{L})|na +(?:wieś|stałe|przedmieścia)(?!\p{L}))/u.test(after);
  return true;
}

// wzorce leksykalne/typograficzne: [regex, id, klasa]; każde trafienie w linii to osobny kandydat
const clauseSignals = new Set(comma.map(([, id]) => id));
const PAT = [
  [word("(?<![-‐‑])(?:jedno|dwu|trzy|cztero|wielo)[-‐‑](?:liniow|wierszow|stronicow|etapow|częściow|punktow|tomow|poziomow|składnikow|językow|języczn|osobow)(?:ego|emu|ych|ymi|ym|ej|y|a|e|ą)(?![-‐‑])"), "RJP-ZLOZENIE", "SPRAWDŹ"],
  [word(phrase(lose, defeat)), "FRAZEOLOGIA", "SPRAWDŹ"],
  [word(phrase(play, "pierwsze +skrzypce")), "FRAZEOLOGIA", "SPRAWDŹ"],
  [word(phrase(played + "|" + play, influence)), "FRAZEOLOGIA", "SPRAWDŹ"],
  [word(wrongForm), "NORMA", "SPRAWDŹ"],
  [word(`tą +${L}+ę`), "BIERNIK-TE", "SPRAWDŹ"],
  [word(genitiveObject), "DOPELNIACZ", "SPRAWDŹ"],
  [word(wrongCase, "gu"), "PRZYIMEK-PRZYPADEK", "SPRAWDŹ"],
  [word(`${resident}(?:in(?:a|em|owi|ie)?|ie|om|ami|ach|ka|ki|kę|ką|ek|kom|kami|kach)?`, "gu"), "RJP-MIESZKANIEC", "SPRAWDŹ"],
  [word(brand, "gu"), "RJP-MARKA", "SPRAWDŹ"],
  [word("(?<=, )czyby(?:m|ś|śmy|ście)?"), "RJP-CZY-BY", "SPRAWDŹ"],
  [re(publicPlace, "gu"), "RJP-OBIEKT", "SPRAWDŹ"],
  [re("—"), "EM-DASH", "TYPO"],
  [re("(?<!\\S)–(?!\\S)|[^\\d\\s]–[^\\d\\s]"), "EN-DASH-jako-mysl", "TYPO"],
  [re('[“"]'), "CUDZYSLOW-ang", "TYPO"],
  [re("„"), "NIEDOMKNIETY-CUDZYSLOW", "SPRAWDŹ"],
  [re("  +"), "PODWOJNA-SPACJA", "TYPO"],
  ...punctuation,
  ...comma,
  ...capitals.map(rx => [rx, "WIELKA-LITERA", "SPRAWDŹ"]),
  ...quantity.map(rx => [rx, "LICZEBNIK-ODMIANA", "SPRAWDŹ"]),
  [doubled, "PODWOJNE-STOPNIOWANIE", "SPRAWDŹ"],
  [word(`w oparciu o|na dzień dzisiejszy|w dniu (?:dzisiejszym|wczorajszym|jutrzejszym)|na chwilę obecną|w chwili obecnej|z uwagi na fakt|pomimo faktu|celem(?= ${L}+nia)|posiada(?!cz|ni|ń)${L}*|dedykowan${L}+|(?:za)?adresować|dostarczać wartość|na koniec dnia|w kontekście|na poziomie`), "KALKA/wata", "STYL"],
  [word(`warto (zauważyć|podkreślić)|należy (zauważyć|podkreślić)|${keyPhrase}|w dzisiejszym|w dobie|w erze|nie ulega wątpliwości|podsumowując|reasumując|w tym artykule`), "OTWARCIE/ZAMKNIECIE-AI", "STYL"],
  [word(styleAdjective), "PRZYMIOTNIK-wata", "STYL"],
  [word(`rewolucjoniz${L}+|zmiana reguł gry|tajn${L}+ broń|${superpower}|wynieść na wyższy poziom|wystrzelić w górę|głębokie zanurzenie|metryki próżności|na światowym poziomie|najnowocześniejsz${L}+`), "HYPE/marketing-slop", "STYL"],
  [word(`A (co by było, )?gdyby|czy zastanawiał${L}+ się kiedyś`), "PYTANIE-retoryczne", "STYL"],
  [re("[→⇒➔]|(^|\\s)->(\\s|$)"), "STRZALKA-w-tekscie", "STYL"],
  [word(`dokonać|${doneForm}|przeprowadz(?!k|ce|ek)${L}+|podjąć decyzj${L}*|udzielić|ulec ${L}+|ulec(?=  | *$)|składać (podpis|wniosek)`), "PERYFRAZA-analityczna", "STYL"],
  [re(contrast, "giu"), "KONTRAST-binarny", "STYL"],
  [word(`pod kątem|(?<!(?:^|[^\\p{L}])to, )co (?:przekłada się na|świadczy o)|dlaczego warto|upewnij się, że`), "MANIERA-bielika", "STYL"],
  ...pleonasms.map(rx => [rx, "PLEONAZM", "STYL"]),
];

const KTORY = re(`${B0}któr[a-ząćęłńóśźż]+${B1}`, "giu");

const modes = ["redakcja", "korekta", "audyt"];
const preferences = new Set(["EM-DASH", "EN-DASH-jako-mysl", "CUDZYSLOW-ang", "CUDZYSLOW-ZAGNIEZDZONY"]);

export function lint(text, genre = "doc", mode = "redakcja", { index = false, morfeusz = false, glossary, source, markdown = false } = {}) {
  if (!modes.includes(mode)) throw new Error("Nieznany tryb. Dozwolone: " + modes.join(", "));
  const g = Object.hasOwn(GENRES, genre) && GENRES[genre];
  if (!g) throw new Error(`Nieznany gatunek "${genre}". Dozwolone: ${Object.keys(GENRES).join(", ")}`);
  const hits = [];
  const original = text.split(/\r?\n/);
  const syntax = source ? null : layout(original, markdown);
  const columns = new Map();
  function push(i, offset, id, cls, frag, details) {
    if (mode === "korekta" && cls === "STYL") return;
    if (mode !== "redakcja" && preferences.has(id)) return;
    if (!columns.has(i)) {
      const row = original[i];
      let map = null;
      if (/[\u{10000}-\u{10FFFF}]/u.test(row)) {
        map = new Uint32Array(row.length + 1);
        let col = 1, pos = 0;
        for (const ch of row) { map[pos] = col++; pos += ch.length; }
      }
      columns.set(i, map);
    }
    const column = columns.get(i)?.[offset] ?? offset + 1;
    hits.push({ line: i + 1, column, id, cls, frag: [...frag.slice(0, 160)].slice(0, 80).join(""), ...details });
  }
  const outsideCode = maskCode(original, (i, at, mark) => push(i, at, "NIEDOMKNIETY-KOD", "SPRAWDŹ", mark));
  const lines = proseLines(outsideCode);
  let quoteRow = 0, quoteStart = 0;
  const quoteHit = (id, cls) => (at, raw) => {
    while (at > quoteStart + lines[quoteRow].length) quoteStart += lines[quoteRow++].length + 1;
    const from = at - quoteStart;
    push(quoteRow, from, id, cls, original[quoteRow].slice(from, from + raw.length));
  };
  const plainLines = protectQuotes(lines, false, quoteHit("CUDZYSLOW-MIESZANY", "TYPO"),
    genre === "legal" ? undefined : quoteHit("CUDZYSLOW-ZAGNIEZDZONY", "SPRAWDŹ"));
  const terms=glossary ? glossaryHits(protectQuotes(lines,true),glossary,original,markdown) : [];
  const protectedAt = protectedSpans(terms);
  for(const {term,avoid,location} of terms) if(avoid)
    hits.push({...location,term,id:"ZAPIS-SLOWNIKA",cls:"SPRAWDŹ"});
  const morph = morfeusz === true ? morphology([text]) : morfeusz || null;
  if(morph) protectQuotes(lines,true).forEach((line,i)=>agreement(line,morph,(offset,frag)=>push(i,offset,"ZGODA-ORZECZENIA","SPRAWDŹ",frag)));
  const registry = index || mode === "audyt" ? register(protectQuotes(lines,true),original,source?.lines,offerCards(original,glossary,source?.lines,markdown)) : null;
  if (registry && mode !== "korekta") {
    for(const {id,first,location} of registry.issues) {
      hits.push({ ...location, id, cls:"SPRAWDŹ", ...(first && {previousLine:first.line,previousColumn:first.column,previousForm:first.frag}) });
    }
  }
  if (mode !== "korekta") {
    documentHits(plainLines, genre, (i, at, id, frag, details) => push(i, at, id, "STYL", frag, details), protectedAt);
    assistantHits(plainLines, (i, at, length) => {
      let frag = original[i].slice(at);
      for (let next = i + 1; frag.length < length; next++) frag += " " + original[next];
      push(i, at, "ARTEFAKT-asystenta", "STYL", frag.slice(0, length));
    }, protectedAt);
  }
  const marked = new Map();
  const split = markdown && mode !== "korekta" && splitMarks(plainLines, glossary);
  const styleLines = split ? plainLines.map((line, i) => {
    line = maskMarks(line, split.get(i));
    const clean = unmarkStyle(line, glossary);
    if (!clean) return line;
    marked.set(i, clean.offsets);
    return clean.text;
  }) : plainLines;
  const titled = headingCase(plainLines, protectedAt);
  plainLines.forEach((plain, i) => {
    const emit = (at, id, frag, details) => push(i, at, id, "SPRAWDŹ", frag, details);
    controlHits(outsideCode[i], emit, i === 0);
    chatMarks(outsideCode[i], (at, mark) => emit(at, "ZNACZNIK-CZATU", visible(mark)));
    unicodeHits(plain, emit, genre);
    const normalized = plain.replace(/\p{Zs}/gu, " ");
    surplusHits(normalized, (at, end) => emit(at, "PRZECINEK-ZBEDNY", original[i].slice(at, end)));
    calendarHits(normalized, (at, end, id, expected) => emit(at, id, original[i].slice(at, end), expected && { expected }));
    let context, phraseContext;
    for (const [rx, id, cls] of PAT) {
      if (g.skip.includes(id)) continue;
      const phrase = id === "KALKA/wata";
      const offsets = phrase && marked.get(i);
      const scan = phrase && styleLines[i] !== plain ? styleLines[i].replace(/\p{Zs}/gu, " ") : normalized;
      for (const m of scan.matchAll(rx)) {
        if (m[0].includes("\uFFFC")) continue;
        const at = offsets ? offsets[m.index] : m.index;
        const stop = m.index + m[0].length;
        const end = offsets ? offsets[stop-1] + 1 : stop;
        if (cls === "TYPO" && syntax?.(i, at, end, id)) continue;
        if (id === "ODSTEP" && /[,;](?!\d)/u.test(m[0]) && dataRow(normalized)) continue;
        if (clauseSignals.has(id) && !missingComma(normalized, m.index, m[0], id)) continue;
        if (id.includes("-DASH") && structuralDash(original, i, at, end)) continue;
        if (cls === "STYL" && protectedAt(i, at, end-at)) continue;
        if (phrase) {
          phraseContext ??= styleContext(plainLines, i, scan, styleLines);
          if (literalPhrase(phraseContext.text, {0: m[0], index: phraseContext.offset + m.index})) continue;
        } else if (id === "PERYFRAZA-analityczna" || id === "MANIERA-bielika") {
          context ??= styleContext(plainLines, i, normalized);
          const hit = { 0: m[0], index: context.offset + m.index };
          if (id === "PERYFRAZA-analityczna" && m[0].includes(" ")) {
            const split = m[0].indexOf(" ");
            if (protectedAt(i, m.index, split) ||
                protectedAt(i, m.index + split + 1, m[0].length - split - 1)) continue;
            if (/^podjąć /iu.test(m[0]) && numberedDecision(context.text, hit.index + m[0].length)) continue;
          }
          if (literalYield.test(m[0])) continue;
          if (/^udzielić$/iu.test(m[0]) && (sharedFeeling(context.text, hit) || grantName(context.text, hit))) continue;
          if (/^(?:dokona(?!ć)|ulec$)/iu.test(m[0]) && !analyticPhrase(context, hit, plain.length, i, protectedAt)) continue;
          if (/^przeprowadz/iu.test(m[0]) && (literalMove(context.text, hit) || procedureName(context.text, hit))) continue;
          if (/^pod kątem$/iu.test(m[0]) && angle.test(context.text.slice(hit.index + m[0].length))) continue;
        }
        if (id === "PRZYMIOTNIK-wata") {
          context ??= styleContext(plainLines, i, normalized);
          if (styleName(context.text, { 0: m[0], index: context.offset + m.index }, context.offset, titled(i))) continue;
        }
        if (offsets && end-at > m[0].length) {
          const left = m.index ? offsets[m.index-1] + 1 : 0;
          const right = stop < scan.length ? offsets[stop] : plain.length;
          push(i, left, id, cls, original[i].slice(left, right));
        } else push(i, at, id, cls, original[i].slice(at, end));
      }
    }
    if (titled(i)) push(i, 0, "TITLE-CASE-naglowek", "STYL", original[i].trim());
  });

  const prose = lines.join("\n").replace(/\uFFFC/g, " ");
  const plainProse = plainLines.join("\n");
  const sentences = textBlocks(lines).flatMap(({ start: from, end: to, label }) =>
    sentencesOf(prose.slice(from, to)).map(({ start, end }) => ({ start: from + start, end: from + end, label })));
  const inserted = mode !== "korekta" && !["legal", "science"].includes(genre);
  let words = 0, ktory = 0, row = 0, rowStart = 0;
  const rowStarts = [];
  for (let r = 0, at = 0; r < lines.length; at += lines[r++].length + 1) rowStarts.push(at);
  const locate = at => {
    while (at > rowStart + lines[row].length) rowStart += lines[row++].length + 1;
    return [row, at - rowStart];
  };
  for (const { start, end } of sentences) {
    const s = prose.slice(start, end);
    const w = (s.match(/\p{L}[\p{L}\p{M}]*/gu) || []).length;
    words += w;
    ktory += (s.match(KTORY) || []).length;
    if (w > g.maxLen) {
      const [i, at] = locate(start + s.search(/\S/u));
      push(i, at, "ZDANIE-za-dlugie(" + w + "w)", "STYL", s.trim().replace(/\s+/g, " "));
    }
    if (!inserted) continue;
    const plain = plainProse.slice(start, end);
    for (const item of insertions(plain).sort((a, b) => a.at - b.at)) {
      const [i, at] = locate(start + item.at);
      push(i, at, "DLUGIE-WTRACENIE", "STYL", plain.slice(item.at, item.end).replace(/\s+/g, " "), { words: item.words, kind: item.kind });
    }
    if (!morph) continue;
    const place = at => { let r = rowStarts.findLastIndex(x => x <= at); return [r, at - rowStarts[r]]; };
    const guarded = (at, length) => { const [r, c] = place(start + at); return protectedAt(r, c, length); };
    for (const item of genitiveChains(plain, morph, guarded)) {
      const [i, at] = place(start + item.at), [j, stop] = place(start + item.end);
      if (hits.some(h => h.id === "CIAG-ODCZASOWNIKOWY" && h.line - 1 >= i && h.line - 1 <= j && (h.line - 1 > i || h.column - 1 >= at) && (h.line - 1 < j || h.column - 1 < stop))) continue;
      push(i, at, "CIAG-DOPELNIACZY", "STYL", plain.slice(item.at, item.end).replace(/\s+/g, " "), { nouns: item.nouns });
    }
  }
  hits.sort((a, b) => a.line - b.line || a.column - b.column);
  const bold = (prose.match(/\*\*[^*]+\*\*/g) || []).length;

  // akapity: rozrzut długości (współczynnik zmienności = odchylenie / średnia).
  // Akapit = blok między pustymi liniami; pomijamy nagłówki, listy, tabele i bloki < 3 słów.
  // TYLKO INFORMACJA, bez flagi: w teście na parze tekstów (2026-10-12) tekst ludzki miał
  // CV niższe niż wygenerowany, więc nie ma progu, który by je rozdzielał. Ocenia redaktor
  // według anty-ai.md, pkt 7b; w instrukcjach, FAQ i prostym języku równe akapity są normą.
  const lengths = prose.split(/\r?\n\s*\r?\n/)
    .map(p => p.trim())
    .filter(p => p && !/^(#{1,6}\s|[-*+]\s|\d+[.)]\s|\|)/.test(p))
    .map(p => (p.match(/\p{L}[\p{L}\p{M}]*/gu) || []).length)
    .filter(n => n >= 3);
  let paragraphs = null;
  if (lengths.length >= 5) {
    const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    const sd = Math.sqrt(lengths.reduce((a, b) => a + (b - mean) ** 2, 0) / lengths.length);
    paragraphs = { count: lengths.length, lengths, mean, cv: sd / mean };
  }
  const ktoryPer100 = words ? (ktory / words) * 100 : 0;
  const byClass = hits.reduce((a, h) => ((a[h.cls] = (a[h.cls] || 0) + 1), a), {});

  return {
    genre,
    mode,
    hits,
    ...(index && {index:registry}),
    ...(glossary && {glossary:{terms:glossary.size,matches:terms.length}}),
    ...(morph && {morphology:morph.info}),
    metrics: { sentences: sentences.filter(({ end, label }) => !label || /[.!?]/u.test(prose[end - 1])).length, words, ktoryPer100, ktoryThreshold: g.ktoryThreshold, bold, paragraphs },
    byClass,
  };
}

export function report(r) {
  const out = [];
  const m = r.metrics;
  out.push("# lint-pl (" + r.genre + ", " + r.mode + "): kandydaci: " + r.hits.length + ", zdania: " + m.sentences + ", słowa: " + m.words);
  out.push(...sourceNotes(r.source));
  if(r.morphology) out.push("Morfeusz " + r.morphology.version + " (" + r.morphology.dictionary + ")");
  if(r.glossary)out.push("Słownik użytkownika. Haseł "+r.glossary.terms+", wystąpień "+r.glossary.matches+".");
  for (const h of r.hits) {
    const detail = h.term ? " (hasło „"+visible(h.term)+"”)" : h.previousLine ? " (wcześniej w wierszu " + h.previousLine + (h.previousForm ? ", „" + visible(h.previousForm) + "”" : "") + ")" :
      h.scripts ? " (" + h.scripts.join(", ") + ", " + h.codePoint + ")" :
      h.expected ? " (to " + h.expected + ")" :
      h.kind ? " (" + h.kind + ", słowa: " + h.words + ")" : "";
    out.push(h.line + ":" + h.column + "  [" + h.cls + "] " + h.id + detail + ": „" + visible(displayFragment(h)) + "”");
  }
  out.push("---");
  out.push(`metryki: "który" ${m.ktoryPer100.toFixed(1)}/100 (próg ${m.ktoryThreshold}), pogrubień ${m.bold}`);
  if (m.paragraphs)
    out.push(`akapity: ${m.paragraphs.count}, długości w słowach: ${m.paragraphs.lengths.join(" ")}; średnio ${m.paragraphs.mean.toFixed(0)}, rozrzut CV ${m.paragraphs.cv.toFixed(2)} (informacyjnie, bez progu)`);
  out.push("klasy: " + JSON.stringify(r.byClass));
  out.push("UWAGA: to kandydaci, nie werdykty. Oceń każdy wg references/ (BŁĄD/WARIANT/STYL/fałszywy alarm).");
  return out.join("\n");
}

export function readDocument(path, mode = "") {
  if(!/\.docx$/iu.test(path))return {text:readText(path), markdown:/\.(?:md|markdown)$/iu.test(path)};
  const result=spawnSync(process.env.REDAKTOR_PYTHON||"python3",["-I","-B",fileURLToPath(new URL("./docx-text.py",import.meta.url)),path,mode],{
    encoding:"utf8",timeout:30000,maxBuffer:40*1024*1024
  });
  if(result.error||result.status!==0)throw new Error(result.stderr?.trim()||"Sprawdź plik DOCX i dostępność Pythona 3.");
  return JSON.parse(result.stdout);
}

export function sourceNotes(source){
  if(!source)return [];
  const scope = source.partCount === undefined ? "Tylko tekst główny." : "Tekst główny i osobno dodatki oraz cele łączy (" + source.partCount + ").";
  return ["DOCX. " + scope + " Wiersze dotyczą odczytanej treści, nie stron oryginału.",...source.warnings];
}

export function readText(path) {
  const data = readFileSync(path);
  const bom = data.length >= 2 ? data.readUInt16BE() : 0;
  if (bom === 0xFFFE || bom === 0xFEFF) {
    return new TextDecoder(bom === 0xFFFE ? "utf-16le" : "utf-16be", { fatal: true }).decode(data);
  }
  if (data.includes(0)) throw new Error("Plik zawiera bajty NUL. Użyj UTF-8 lub UTF-16 ze znacznikiem BOM.");
  return data.toString("utf8");
}

function main(argv) {
  const fail = msg => { console.error(msg); process.exit(1); };
  let text, source, markdown, glossaryPath, genre = "doc", mode = "redakcja", json = false, index = false, morfeusz = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      console.log([
        "Użycie: node scripts/lint-pl.mjs (plik | --text TEKST) [opcje]",
        "  DOCX                            Odczyt tekstu głównego przez Python 3.",
        "  --text=TEKST                    Także dla tekstu zaczynającego się od --.",
        "  --mode redakcja|korekta|audyt    Domyślnie redakcja.",
        "  --genre doc|ui|legal|science    Domyślnie doc.",
        "  --morfeusz                     Lokalna kontrola zgody orzeczenia przez Python 3 z morfeusz2.",
        "  --glossary plik.json            Sprawdź słownik terminów użytkownika.",
        "  --index                         JSON z indeksem nazw, odwołań i ustaleń.",
        "  --json                          Wynik do dalszego przetwarzania.",
        "Korekta pomija styl. Korekta i audyt pomijają preferencje pauz i cudzysłowów.",
        "Program nie zmienia tekstu. Wynik wymaga oceny w kontekście.",
      ].join("\n"));
      return;
    }
    if (arg === "--glossary") {
      if(glossaryPath||!argv[i+1]||argv[i+1].startsWith("-"))fail("Podaj jeden plik słownika.");
      glossaryPath=argv[++i]; continue;
    }
    if (arg === "--morfeusz") { morfeusz=true; continue; }
    if (arg === "--index") { index = json = true; continue; }
    if (arg === "--json") { json = true; continue; }
    if (arg === "--genre" || arg === "--mode" || arg === "--text") {
      const next = argv[i + 1];
      if (!next?.trim() || next.startsWith("--") || next === "-h") fail("Brak wartości " + arg);
      if (arg === "--mode") { mode = argv[++i]; continue; }
      if (arg === "--genre") { genre = argv[++i]; continue; }
    } else if (arg.startsWith("--") && !arg.startsWith("--text=")) fail("Nieznana opcja " + arg);
    if (text !== undefined) fail("Podaj tylko jedno źródło tekstu.");
    if (arg === "--text") text = argv[++i];
    else if (arg.startsWith("--text=")) text = arg.slice("--text=".length);
    else {
      try { ({text,source,markdown} = readDocument(arg)); }
      catch (e) { fail("Nie mogę odczytać " + arg + ". " + e.message); }
    }
    if (!text.trim()) fail("Podaj niepusty tekst.");
  }
  if (text === undefined) fail("Podaj plik albo --text.");
  let r;
  try { r = lint(text, genre, mode, {index,morfeusz,source,markdown,glossary:glossaryPath?readGlossary(glossaryPath):undefined}); }
  catch (e) { console.error(e.message); process.exit(1); }
  if(source) r.source=source;
  console.log(json ? JSON.stringify(r) : report(r));
}

if (process.argv[1] && existsSync(process.argv[1]) && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) main(process.argv.slice(2));
