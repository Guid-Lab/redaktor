#!/usr/bin/env node
import { realpathSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { evidence, evidenceNotes, unchangedLines } from "./evidence.mjs";
import { unmarkStyle, padStyle, splitMarks, looseMarks, maskMarks, readGlossary, displayFragment, compareGlossary, joinPriceGroups, offerCards, compareOffers, comparePriceList } from "./glossary.mjs";
import { duration, durationPattern, adjectiveKey } from "./duration.mjs";
import { approximations } from "./approx.mjs";
import { weekdays, opensWithDay } from "./days.mjs";
import { dayParts, opensWithPart, isDayPart, repeatedNoon } from "./dayparts.mjs";
import { clockEntries, hourWord, opensWithClock, settleClocks } from "./clock.mjs";
import { digitalHours } from "./quarters.mjs";
import { restoreText } from "./rewrite.mjs";
import { plainSigns } from "./signs.mjs";
import { plainPhrases } from "./phrases.mjs";
import { plainEmphasis } from "./emphasis.mjs";
import { restoreLines, sameSections } from "./sections.mjs";
import { continuation, restoreWraps, softBreak, unwrapText } from "./wraps.mjs";
import { addRanges, plainRanges } from "./ranges.mjs";
import { romanDate, romanMonth, openDates, startsWithDigitalMonth } from "./dates.mjs";
import { monthEntries, opensWithMonth, isMonth, sameStart } from "./months.mjs";
import { compareNames } from "./names.mjs";
import { compareParties } from "./parties.mjs";
import { compareReader } from "./reader.mjs";
import { hideReordered } from "./reorder.mjs";
import { addressKey, addressParts, bareAddresses, groupedNumbers, quoteKey } from "./literals.mjs";
import { compareExchange } from "./exchange.mjs";
import { changedWords } from "./words.mjs";
import { compareSources } from "./sources.mjs";
import { compareTopics } from "./topics.mjs";
import { compareAsking, compareQuestions } from "./questions.mjs";
import { compareLasting } from "./lasting.mjs";
import { addSwaps, compareRequests } from "./requests.mjs";
import { compareTenses } from "./tense.mjs";
import { compareSwaps } from "./swaps.mjs";
import { compareShifts } from "./shifts.mjs";
import { compareStages } from "./stages.mjs";
import { compareDegrees, sameGroup } from "./degree.mjs";
import { compareCauses } from "./causes.mjs";
import { compareSequence } from "./sequence.mjs";
import { compareVoice } from "./voice.mjs";
import { compareRatios } from "./ratios.mjs";
import { compareMirrors } from "./mirrors.mjs";
import { compareExceptions } from "./exceptions.mjs";
import { comparePlain } from "./plain.mjs";
import { compareContrasts } from "./contrasts.mjs";
import { compareCosts } from "./costs.mjs";
import { limits, plainLimits } from "./limits.mjs";
import { compareRelations } from "./relations.mjs";
import { readOpposites, compareOpposites, repeatedOpposites, mirroredParts } from "./opposites.mjs";
import { readNumerals, compareNumerals, numberWords, wordAmounts, wordValues, dropCaptured, ordinalStems, governed } from "./numerals.mjs";
import { compareCommentRanges, compareLinkRanges, compareNoteReferences, compareParts, notes, htmlReport } from "./review-doc.mjs";
import { compareTables } from "./tables.mjs";
import { morphology } from "./morphology.mjs";
import { readDocument, sourceNotes } from "./lint-pl.mjs";
import { settleOrder } from "./order.mjs";
import { settlePeriods, repeatedSpan, sameSpan, lostSpan } from "./periods.mjs";
import { settleForces } from "./force.mjs";
import { settleAbsences } from "./absence.mjs";
import { compareHidden, settleHidden } from "./hidden.mjs";
import { settleLitotes, turnedDenial } from "./litotes.mjs";
import { compareRefusals, settleRefusals } from "./refusals.mjs";
import { compareScope } from "./scope.mjs";
import { compareClauses, compareOrder, settleClauses } from "./clauses.mjs";
import { compareRhythms, readRhythms, settleRhythms } from "./rhythm.mjs";
import { compareRanges, compareSides, readBoundaries, settleBoundaries, settledWords } from "./boundaries.mjs";
import { maskCode, proseLines, protectQuotes, sentencesOf, startsListItem } from "./prose.mjs";
import { parcel, possibleRecipientChange, recipientAsActor, splitTransfer, wrappedTransfer, readEvents, alignEvents, changedFields, describeEvent, alignHints } from "./events.mjs";
import { movedDay, movedException, movedQualifier, compareOrdinalScope, compareDeadlines, compareWorkTimes, compareListScopes, readLogic, wrappedCondition, readOpening, readMeaning, readPeriodRelations, compareMeaning, requirementPattern, requirementContent, obligationContent, permissionContent, orderContent, commonRequirement, looseRequirement, possibleParaphrase, whenLead, howLead, asWhenAhead, pastWhenFirst, pastWhenLast } from "./meaning.mjs";
import { register, introduced, changedRules } from "./register.mjs";
import { circumstance, compareCircumstances } from "./syntax.mjs";
import { compareDocumentSeries, compareSignatureRecords, compareSigners, lookup, trackReferences, compareReferences, decisionActor, wrappedSignature } from "./people.mjs";
import { visible } from "./unicode.mjs";

const months = "stycznia lutego marca kwietnia maja czerwca lipca sierpnia września października listopada grudnia".split(" ");
const date = String.raw`\d{4}-\d{2}-\d{2}|\d{1,2}[./]\d{1,2}[./]\d{4}|\d{1,2} (?:${months.join("|")})(?: \d{4})?|${romanDate}`;
const legal = String.raw`(?:art\.?|§|ust\.?|pkt\.?|par\.) *\d+[a-z]?|lit(?:\. *| +)[a-z]`;
// Ułamek zwykły ze znaku Unicode też jest liczbą: „2½ roku” to „2,5 roku”, a „1¾ kg” to „1,75 kg”.
const vulgar = "[½¼¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]";
const number = String.raw`[+±−-]?(?:(?:\d{1,3}(?: \d{3})+|\d+)(?:[.,]\d+|${vulgar})?|${vulgar})`;
// Pełne formy przed skrótem: inaczej „tys” zabiera początek słowa „tysięcy”, a reszta trafia do jednostki.
const scale = String.raw`tysiąc(?:a|e|em|ach|ami)?|tysięc(?:y|e|ach|ami)|tys\.?|mln|milion(?:a|y|ów|ach|ami)?|mld|miliard(?:a|y|ów|ach|ami)?`;
const unitForms = {
  h: "h|godz|godzin(?:y|ę|a|ą|ie|ach|ami)?",
  min: "min|minucie|minut(?:y|ę|a|ą|ach|ami)?",
  s: "s|sekundzie|sekund(?:ę|y|a|ą|ach|ami)?",
  km: "km|kilometr(?:y|ów|a|em|ze|ach|ami)?",
  m: "m(?!\\.in)|metr(?:y|ów|a|em|ze|ach|ami)?",
  cm: "cm|centymetr(?:y|ów|a|em|ze|ach|ami)?",
  mm: "mm|milimetr(?:y|ów|a|em|ze|ach|ami)?",
  kg: "kg|kilogram(?:y|ów|a|em|ie|ach|ami)?",
  dag: "dag|dekagram(?:y|ów|a|em|ie|ach|ami)?",
  mg: "mg|miligram(?:y|ów|a|em|ie|ach|ami)?",
  g: "g|gram(?:(?<!(?<!\\p{L})(?:od?|do|po|przed|godz(?:\\.|in\\p{L}+)) +(?:\\d\\d?[.:]\\d\\d|1\\d?|[05-9]|2[01]) +gram)y|ów|a|em|ie|ach|ami)?",
  t: "ton(?:a|y|ę|ie|ą|ach|ami)?",
  // Miary kuchenne i dawki: „3 łyżki” to nie „3 łyżeczki”, a „2 tabletki” to nie „2 kapsułki”.
  łyżeczka: "łyżeczk(?:a|i|ę|ą|ach|ami)|łyżeczek|łyżeczce",
  łyżka: "łyżk(?:a|i|ę|ą|ach|ami)|łyżek|łyżce",
  szklanka: "szklank(?:a|i|ę|ą|ach|ami)|szklanek|szklance",
  kropla: "kropl(?:a|e|i|ę|ą|ach|ami)",
  tabletka: "tabletk(?:a|i|ę|ą|ach|ami)|tabletek|tabletce",
  kapsułka: "kapsułk(?:a|i|ę|ą|ach|ami)|kapsułek|kapsułce",
  ml: "ml|mililitr(?:y|ów|a|em|ze|ach|ami)?",
  l: "l|litr(?:y|ów|a|em|ze|ach|ami)?",
  szt: "szt|sztuce|sztuk(?:a|i|ę|ą|ach|ami)?",
  GB: "GB|gigabajt(?:y|ów|a|em|ach|ami)?|gigabajcie",
  MB: "MB|megabajt(?:y|ów|a|em|ach|ami)?|megabajcie",
  kwh: "kWh|kilowatogodzin(?:a|y|ę|ą|ie|ach|ami)?",
  mwh: "MWh|megawatogodzin(?:a|y|ę|ą|ie|ach|ami)?",
  // Skrót „kw.” przed rokiem znaczy kwartał. Samych liter „W”, „V” i „A” audyt nie czyta jako jednostek.
  kw: "kW(?!\\. *\\d)|kilowat(?:y|ów|a|em|ach|ami)?|kilowacie",
  mw: "MW|megawat(?:y|ów|a|em|ach|ami)?|megawacie",
  w: "wat(?:y|ów|a|em|ach|ami)?|wacie",
  kv: "kV|kilowolt(?:y|ów|a|em|ach|ami)?|kilowolcie",
  v: "wolt(?:y|ów|a|em|ach|ami)?|wolcie",
  mv: "mV|miliwolt(?:y|ów|a|em|ach|ami)?|miliwolcie",
  ma: "miliamper(?:y|ów|a|em|ze|ach|ami)?",
  a: "amper(?:y|ów|a|em|ze|ach|ami)?",
  ha: "ha|hektar(?:y|ów|a|em|ze|ach|ami)?",
  ar: "ar(?:y|ów|a|em|ze|ach|ami)?",
  TB: "TB|terabajt(?:y|ów|a|em|ach|ami)?|terabajcie",
  kB: "kB|kilobajt(?:y|ów|a|em|ach|ami)?|kilobajcie",
  Gb: "gigabit(?:y|ów|a|em|ach|ami)?",
  Mb: "megabit(?:y|ów|a|em|ach|ami)?",
  ghz: "GHz|gigaherc(?:e|ów|a|em|u|ach|ami)?",
  mhz: "MHz|megaherc(?:e|ów|a|em|u|ach|ami)?",
  khz: "kHz|kiloherc(?:e|ów|a|em|u|ach|ami)?",
  hz: "Hz|herc(?:e|ów|a|em|u|ach|ami)?",
  hpa: "hPa|hektopaskal(?:e|i|a|em|u|ach|ami)?",
  mbar: "mbar|milibar(?:y|ów|a|em|ze|ach|ami)?",
  bar: "bar(?:y|ów|a|em|ze|ach|ami)?",
  kcal: "kcal|kilokalori(?:a|e|i|ę|ą|ach|ami)",
  cal: "kalori(?:a|e|i|ę|ą|ach|ami)",
  kj: "kJ|kilodżul(?:e|i|a|em|u|ach|ami)?",
  stopień: "stopień|stopni(?:e|a|u|em|ach|ami)?",
};
// Jednostki złożone stoją przed prostymi: „metr kwadratowy” nie kończy się na słowie „metr”, a „km/h” na „km”.
const compoundForms = {
  "km/h": "km/h|kilometr(?:y|ów|a|em|ach|ami)? *na *godzinę",
  "m/s": "m/s|metr(?:y|ów|a|em|ach|ami)? *na *sekundę",
  "Gb/s": "Gb/s|Gbps|gigabit(?:y|ów|a|em|ach|ami)? *na *sekundę",
  "Mb/s": "Mb/s|Mbps|megabit(?:y|ów|a|em|ach|ami)? *na *sekundę",
  "GB/s": "gigabajt(?:y|ów|a|em|ach|ami)? *na *sekundę",
  "MB/s": "megabajt(?:y|ów|a|em|ach|ami)? *na *sekundę",
  "°c": "° *C|stopni(?:e|a|u|em|ach|ami)? *Celsjusza|stopień *Celsjusza",
  "°f": "° *F|stopni(?:e|a|u|em|ach|ami)? *Fahrenheita|stopień *Fahrenheita",
};
for (const [short, full] of [["km", "kilometr"], ["dm", "decymetr"], ["cm", "centymetr"], ["mm", "milimetr"], ["m", "metr"]]) {
  const noun = full + "(?:y|ów|a|em|ze|ach|ami)?";
  compoundForms[short + "2"] = `${short}²|${short}2|${short} *kw|${noun} *kwadratow(?:y|e|ych|ego|ym|ymi)`;
  compoundForms[short + "3"] = `${short}³|${short}3|${short} *sześc|${noun} *sześcienn(?:y|e|ych|ego|ym|ymi)`;
}
unitForms.dm = "dm|decymetr(?:y|ów|a|em|ze|ach|ami)?";
// Celownik liczby mnogiej też jest jednostką: „równe 5 barom” to „5 barów”, a „odpowiada 3 kilogramom” to „3 kg”.
for (const forms of [unitForms, compoundForms]) for (const key in forms) forms[key] = forms[key].replace(/\|ach\|ami\)/g, "|om|ach|ami)");
const aliases = Object.entries({ ...compoundForms, ...unitForms }).map(([key, forms]) => [key, new RegExp("^(?:" + forms + ")$", "iu")]);
const units = [
  ...Object.values(compoundForms),
  "dni robocz(?:ych|e)|dni kalendarzow(?:ych|e)|dni|dób",
  "tygodnie?|kwadrans(?:a|e|ów)?|dob(?:ę|y)|miesięcy|miesiące|lat|lata",
  ...Object.values(unitForms),
].join("|");
// Przymiotnik między liczbą a jednostką, np. „5 pełnych litrów” i „3 dodatkowe dni”. Lista jest zamknięta,
// bo „w 2024 wszystkie dni” nie jest miarą. Mianownik („pełne”) stoi tylko po liczbach 2–4 i 22–94.
const between = "pełn|cał|dodatkow|kolejn|następn|pierwsz|najbliższ|okrągł|dobr|ładn|marn|bit|równ|czubat|kopiast";
const betweenSoft = "ostatn|dług|krótk|płask";
const betweenWord = e => `(?:(?:${between})${e ? "e" : "ych"}|(?:${betweenSoft})${e ? "ie" : "ich"})`;
const betweenPart = `(?: +${betweenWord(false)}|(?<=(?<![\\d.,])[2-9]?[234]) +${betweenWord(true)})`;
// Ten sam przymiotnik przed liczbą: „pełne 5 litrów” i „kolejne 30 dni”.
const betweenLead = `(?:(?:${between})(?:e|ych)|(?:${betweenSoft})(?:ie|ich))`;
const betweenKey = new RegExp(`^(${number}) +(${between}|${betweenSoft})(ych|ich|i?e) +(.+)$`, "u");
const betweenLeadKey = new RegExp(`^(${between}|${betweenSoft})(ych|ich|i?e) +(${number}) *(.+)$`, "u");
const betweenLeadWord = new RegExp(`^${betweenLead}$`, "u");
const betweenLeadWords = new RegExp(`^(${betweenLead}) (.+)$`, "u");
const wholePeriod = /^(?:cał|pełn)(?:e|ych) (?:lata?|miesiące|miesięcy|tygodnie?|dni|godziny?|minuty?|sekundy?)$/u;
const dayNumbers = "jeden dwa trzy cztery pięć sześć siedem osiem dziewięć dziesięć jedenaście dwanaście".split(" ");
const numerals = new Map(dayNumbers.map((word,i)=>[word,i+1]));
for (const [i,group] of ["jednej jednego jedną jedna jednym", "dwóch dwu dwie", "trzech","czterech","pięciu","sześciu","siedmiu","ośmiu","dziewięciu","dziesięciu","jedenastu","dwunastu","trzynaście trzynastu","czternaście czternastu"].entries())
  for(const word of group.split(" ")) numerals.set(word,i+1);
for(const [i,pair] of ["piętnaście piętnastu","szesnaście szesnastu","siedemnaście siedemnastu","osiemnaście osiemnastu","dziewiętnaście dziewiętnastu"].entries())
  for(const word of pair.split(" "))numerals.set(word,i+15);
const tens = ["dwadzieścia dwudziestu","trzydzieści trzydziestu","czterdzieści czterdziestu","pięćdziesiąt pięćdziesięciu","sześćdziesiąt sześćdziesięciu","siedemdziesiąt siedemdziesięciu","osiemdziesiąt osiemdziesięciu","dziewięćdziesiąt dziewięćdziesięciu"];
for(const [i,pair] of tens.entries())
  for(const word of pair.split(" "))numerals.set(word,20+i*10);
const round = tens.join(" ").split(" ");
const numeral = "(?:"+round.join("|")+")(?: +(?:"+[...numerals].filter(([,n])=>n<10).map(([k])=>k).join("|")+"))?";
numerals.set("pół",0.5);
numerals.set("półtora",1.5);
numerals.set("półtorej",1.5);
const dayWords = `(?:${numeral}|${[...numerals.keys()].filter(x => !round.includes(x)).join("|")}) +(?:dnia?(?: +(?:robocz(?:ych|e|y)|kalendarzow(?:ych|e|y)))?|dzień(?: +(?:roboczy|kalendarzowy))?|tygodni[ae]?|tydzień|godzin[ęya]?|minut[ęya]?|sekund[ęya]?|kwadrans(?:a|e|ów)?|dob(?:ę|y)|dób|miesiąc(?:a|e|u|em)?|miesięcy|rok(?:u|iem)?|lat(?:a)?|dniu|dniem|tygodniu|tygodniem)`;
const severalPeriods = "(?:[2-9]|[1-9][0-9]{1,5}|" + dayNumbers.slice(1).join("|") + ")";
const masculinePeriod = "(?:(?:1|jeden) +)?(?:cały|pełny) +";
const femininePeriod = "(?:(?:1|jedną) +)?(?:całą|pełną) +";
const wholeMany = "(?:(?:całe|pełne|całych|pełnych) +)";
const calendarPeriod = "(?:trwa|potrwa|obowiązuje) +(?:przez +)?(?:" +
  "(?:(?:1|jeden) +)?(?:(?:cały|pełny) +)?kwartał|" +
  "(?:(?:1|jedno) +)?(?:(?:całe|pełne) +)?półrocze|" +
  severalPeriods + " +" + wholeMany + "?(?:kwartał(?:y|ów)|półrocz[ay]))";
const ordinaryPeriod = "(?:przez|trwa|potrwa|obowiązuje|trwał[aoy]?|potrwał[aoy]?|zajmie|zajmuje|zajął|zajęł[aoy]) +(?:" +
  "(?:" + masculinePeriod + ")?(?:rok|miesiąc|tydzień|dzień)|" +
  "(?:" + femininePeriod + ")?(?:godzinę|minutę|sekundę)|" +
  "(?:dwie|" + severalPeriods + ") +" + wholeMany +
  "(?:lata?|miesiące|miesięcy|tygodnie?|dni|godziny?|minuty?|sekundy?))";
// Okres bez przyimka: „czekaliśmy godzinę” znaczy „czekaliśmy przez godzinę”, a „trwa to tydzień” to „trwa to przez
// tydzień”. Czytamy go tylko do dwóch wyrazów po czasowniku, który zwykle mówi, jak długo coś trwa (czekać, trwać,
// pracować, spać, mieszkać, jechać…): „czekają na lekarza godzinę”. Po innym czasowniku godzina i dzień są
// dopełnieniem: „Podaj godzinę.”, „Wybrał dzień.”. Nie czytamy okresu po przyimku, zaimku, przydawce ani przybliżeniu
// („na godzinę”, „tę godzinę”, „każdy dzień”, „prawie godzinę”). Rok, miesiąc, tydzień i dzień po „zostać” czytamy
// tylko w trybie rozkazującym, bo „Został rok.” mówi, ile zostało. Po okresie musi stać koniec zdania albo przecinek,
// bo „zapisz godzinę i datę” wylicza dane. Wpis stoi poza głównym wzorcem, który jest blisko granicy optymalizacji V8.
const spanStem = "(?:spóźni|czek|trw|pracow|pracuj|spa|śpi|śpię|mieszk|siedz|siedzia|leż|leża|przebyw|chorow|choruj|uczy|ucz[oy]ł|" +
  "studiow|studiuj|jecha|jedzi|jad|jedz|jech|szł|szed|idzie|idą|idę|idzi|lecia|leci|płyn|bieg|chodzi|jeździ|gotow|gotuj|" +
  "piek|piecz|czyt|rozmawi|odpoczyw|odpocz|ćwicz|gra|walcz|płak|płacz|milcz|szuka|żył|żyj|żyl|służ|obowiązyw|obowiązuj|" +
  "zajm|zajął|zajęł|wytrzym)";
const spanVerb = stay => "(?<![\\p{L}])(?:(?:po|od|prze|za)?" + spanStem + "\\p{L}*|" + stay + ")(?: +\\p{L}+){0,2} +";
const spanNotAfter = "(?<!(?<![\\p{L}\\p{N}_])(?:o|za|na|co|w|we|po|przed|od|do|przez|z|ze|pod|nad|ku|u|dla|jak|niż|tę|tą|ten|" +
  "tamten|ów|każdy|każdą|jeden|jedną|moją|twoją|swoją|naszą|waszą|zeszły|ubiegły|przyszły|następny|kolejny|ostatni|" +
  "pierwszy|drugi|więcej|mniej|prawie|niemal|ponad|przeszło|blisko|nieco|około|koło|aż|tylko|zaledwie|najwyżej|" +
  "najmniej) +)(?<!\\p{L}[^\\P{L}j]ą +)";
const bareFeminineForm = "(?:(?:całą|pełną) +)?(?:godzinę|minutę|sekundę)";
const bareMasculineForm = "(?:(?:cały|pełny) +)?(?:rok|miesiąc|tydzień|dzień)";
const bareFeminine = "(?<=" + spanVerb("(?:po)?zost\\p{L}*") + ")" + spanNotAfter + bareFeminineForm;
const bareMasculine = "(?<=" + spanVerb("zostań(?:cie)?") + ")" + spanNotAfter + bareMasculineForm;
const period = "(?:" + ordinaryPeriod + "|" + calendarPeriod + ")";
// Po okresie może też stać spójnik: „trwał rok i kosztował…”. „Przez miesiąc i tydzień” to okres złożony,
// którego skrypt nie przelicza.
const periodFollow = "(?:(?:od|oprócz|poza|z +(?:wyjątkiem|wyłączeniem))(?: +|$)|(?:i|a|ale|oraz|lub|albo|lecz|zaś)(?: +(?!(?:[\\p{L}\\d]+ +)?" +
  "(?:rok|lata?|miesiąc[ae]?|miesięcy|tydzień|tygodni[e]?|dzień|dni|dob[ęay]|godzin[ęay]?|minut[ęay]?|sekund[ęay]?|kwartał(?:y|ów)?|półrocz[ae]|pół)(?![\\p{L}])|\\d)|$))";
const periodBoundary = new RegExp("^" + periodFollow, "iu");
const periodPhrase = new RegExp("^" + period + "$", "iu");
const barePeriod = "(?:" + bareFeminine + "|" + bareMasculine + ")";
// Wyrażenie wycięte z tekstu nie ma już czasownika przed sobą, więc sprawdzamy samą formę okresu.
const barePhrase = new RegExp("^(?:" + bareFeminineForm + "|" + bareMasculineForm + ")$", "iu");
const bareHintPeriod = /(?:godzinę|minutę|sekundę|rok|miesiąc|tydzień|dzień)(?![\p{L}])/iu;
const quantifier = "każd(?:y|a|e|ego|emu|ej|ą|ym|ych|ymi)|wszyscy|wszystk(?:ie|ich|im|imi|o)|zawsze";
const ability = "pozwala(?:ją)?|umożliwia(?:ją)?|daj[eą] +możliwość";
// Zakres zapisany słownie, np. „od dwóch do pięciu osób”. Samo „do trzech klientów” nie jest granicą.
const wordNumber = "(?:" + numberWords + ")(?: +(?:" + numberWords + ")){0,3}";
// Przed granicą słowa wystarczy sprawdzić pierwsze słowo liczby.
const wordStart = "(?:" + numberWords + ")(?![\\p{L}\\p{N}_])";
const rangeEnd = "(?:[−+-]?\\d+|" + wordNumber + ")";
// „Należy podkreślić, że” na początku zdania to wtręt piszącego, nie obowiązek czytelnika.
const remark = "(?!(?<=(?:^|[.!?]) *(?:(?:ponadto|jednocześnie|jednak|dodatkowo|również|tu|tutaj) +)?)(?:należy|trzeba) +(?:także +|też +|również +|jednak +)?(?:podkreślić|zauważyć|zaznaczyć|dodać|wspomnieć|nadmienić|przypomnieć|pamiętać)(?: +(?:także|też|również|jednak))?, +(?:że|iż)(?![\\p{L}]))";
// „Najszybciej, jak się da”, „możliwie szybko” i „jak najszybciej” to ten sam termin.
const soonest = "(?:możliwie +)?najszybciej,? +jak +(?:to +|tylko +)*(?:się +(?:tylko +)?(?:da|dało|uda)|możliwe|można|(?:u(?:miem|miesz|mie|miemy|miecie|mieją)|mo(?:gę|żesz|że|żemy|żecie|gą)|potraf(?:ię|isz|i|imy|icie|ią)|(?:mógł|mogł|umiał|umiel|potrafił|potrafil)\\p{L}*)(?![\\p{L}]))|możliwie +(?:jak +)?(?:najszybciej|najprędzej)|w +możliwie +najkrótszym +(?:czasie|terminie)|jak +najszybciej|jak +najprędzej";
const rules = {
  DATA: date,
  TERMIN: "(?:nie|bez)zwłocznie|natychmiast|od +razu|" + soonest + "|bez +zbędnej +zwłoki|w +dniu +dzisiejszym|temu|dziś|dzisiaj|jutro|pojutrze|(?:przed)?wczoraj|(?:dzisiejsz|(?:po)?jutrzejsz|(?:przed)?wczorajsz)\\p{L}*(?= +(?:noc|wiecz|ran[ek]|porank|poranek|popołud|przedpołud))|poniedziałek|wtorek|środ[ęa]|czwartek|piątek|sobot[ęa]|niedziel[ęa]",
  PRZEPIS: legal,
  GODZINA: String.raw`\d{1,2}:\d{2}(?::\d{2})?`,
  KWOTA: String.raw`${number} *(?:(?:${scale}) *)?(?:zł|złot(?:y|e|ych|ego|ymi|ym)|pln|eur|euro|usd|dolar(?:y|ów|a|ami|om)?|[$€])(?: (?:netto|brutto))?`,
  PROCENT: String.raw`${number} *(?:%|‰|proc|procent(?:y|ów|a|u)?|promil(?:e|i|a)?|punkt(?:y|ów|u|a)? +procentow(?:e|ych|y|ego)|pkt +proc|p\.p)`,
  MIARA: String.raw`${durationPattern}|${number} *(?:(?:${scale}) *)?(?:${units})|(?:${betweenLead} +)?${dayWords}|${period}(?= *[.,;!?…]| +${periodFollow}| *$)|kwadrans|dobę`,
  ROZLICZENIE: "netto|brutto",
  LICZBA: String.raw`${number}(?: (?:${scale}))?`,
  GRANICA: "nie +mniej +niż|nie +więcej +niż|nie +później +niż|nie +wcześniej +niż|co +najmniej|przynajmniej|co +najwyżej|najpóźniej|najwcześniej|minimum|maksimum|maksymalnie|minimalnie|około|ok\\.|ponad|powyżej|poniżej|mniej +niż|więcej +niż|(?:mniejsz|większ)[aye] +niż(?= +[−+-]?[0-9])|(?:od|do)(?= +[−+-]?\\d)|(?:najmniej|najwyżej|najwięcej)(?= +(?:[−+-]?\\d|" + wordStart + "))|od(?= +" + rangeEnd + " +do +(?:[−+-]?\\d+(?![\\p{L}\\p{N}_])|" + wordStart + "))|(?<=(?<![\\p{L}\\p{N}_])od +" + rangeEnd + " +)do(?= +" + wordStart + ")",
  WARUNEK: "tylko +wtedy,? +gdy|gdy|kiedy(?= +[^,.;!?]{2,100},)|nawet,? +(?:wtedy,? +)?(?:jeśli|jeżeli|gdy|kiedy)|nawet +w +(?:razie|przypadku)|w +miarę +możliwości|pod +warunkiem(?:,? +że)?|o +ile|jeśli|jeżeli|chyba +że|z +wyjątkiem|w +razie|w +przypadku|wyłącznie|tylko|jedynie|oprócz|z +wyłączeniem|poza(?! +tym(?!,? +(?:co|czego|czym|kto|kogo|któr)))(?= +(?:\\p{L}*(?:ą|em|om|mi|ym|im)|\\p{L}{2,3})(?!\\p{L}))(?! +(?:\\p{L}*ę|to|te|ten|nas|was|je|go)(?!\\p{L}))",
  MODALNOSC: requirementPattern + "|" + ability + "|prawdopodobnie|przypuszczalnie|być +może|może(?:sz|cie|my)?|mog[ęą]|można|mógłby|mogłaby|mogliby|powin(?:ien(?:e[śm])?|n(?:[aoiy]|a[śm]|iśmy|iście))|mus(?:i(?:sz|cie|my)?|z[ęą])|" + remark + "należy|" + remark + "trzeba|wolno|ma(?:m|sz|my|cie|ją)? +(?:obowiąz(?:ek|ku)|praw[oa])|jest +zobowiązan[aye]|zobowiązuje +się|dopuszcza +się|wymaga +się|zakazuje +się",
  NEGACJA: `nie +(?:${quantifier})|nie|nigdy|bez|(?:za)?brak(?:nie|ło)|brak(?:u|iem|uje|owało)?|żaden|żadna|żadne|nikt|nic`,
  ZAKRES: "każdego dnia|codziennie|oba|obie|obaj|jed(?:en|na) z nich|" + quantifier + "|(?:więk|mniej)szoś(?:ć|ci)|co do zasady|niektórzy|niektóre|czasami|zwykle|zazwyczaj|część|dowoln(?:[yae]|(?:ym|ej)(?= chwili| czasie| momencie))",
};
const alternatives = Object.entries(rules).map(([id, pattern]) => '(?<' + id + '>' + pattern + ')');
// Wzorca dłuższego niż 20 480 znaków V8 nie optymalizuje: Node 20 i 22 wykonują go wtedy kilka razy wolniej.
// Długości pilnuje test. Dużego podwzorca, np. liczebników słownych, nie wstawiaj do niego drugi raz.
const pattern = new RegExp('(?<![\\p{L}\\p{N}_])(?:' + alternatives.join('|') + ')(?![\\p{L}\\p{N}_])', 'giu');
export const patternSize = pattern.source.length;
// Liczebnik przed jednostką czasu należy do sygnału MIARA.
// Liczba słowna przed walutą albo procentem dostaje ten sam klucz co zapis cyfrowy: „sto złotych” i „100 zł”.
const wordUnits = ["KWOTA", "PROCENT"].map(id => [id, new RegExp("^(?:" + rules[id] + ")(?![\\p{L}\\p{N}_])", "iu")]);
// Liczba słowna przed jednostką miary: „pięć kilogramów” i „5 kg”. Sama litera po liczebniku nie jest jednostką.
wordUnits.push(["MIARA", new RegExp("^" + number + "(?:" + betweenPart + ")? *(?=\\p{L}{2})(?:" + units + ")(?![\\p{L}\\p{N}_])", "iu")]);
// Jednostki czasu w miejscowniku, narzędniku i celowniku liczby mnogiej: „po 5 dniach”, „przed 5 dniami”, „odpowiada 5 dniom”.
// Stoją poza głównym wzorcem. Klucz jest taki jak w dopełniaczu, więc „po 5 dniach” i „po upływie 5 dni” to ta sama miara.
const caseForms = { dni: "dniach|dniami|dniom", tygodni: "tygodniach|tygodniami|tygodniom", "miesięcy": "miesiącach|miesiącami|miesiącom", lat: "latach|latami|laty|latom", "dób": "dobach|dobami|dobom", "kwadransów": "kwadransach|kwadransami|kwadransom" };
const caseUnit = "(" + Object.values(caseForms).join("|") + ")(?![\\p{L}\\p{N}_])(?: +(robocz|kalendarzow)(?:ych|ymi|ym)(?![\\p{L}\\p{N}_]))?";
const caseTail = new RegExp(" " + caseUnit + "$", "u");
const caseKey = text => text.replace(caseTail, (all, unit, kind) => " " + Object.keys(caseForms).find(name => caseForms[name].split("|").includes(unit)) + (kind ? " " + kind + "ych" : ""));
// Przymiotnik z zamkniętej listy jak przy dopełniaczu: „po 3 pełnych latach” i „w ostatnich 3 latach”.
wordUnits.push(["MIARA", new RegExp("^" + number + "(?: +" + betweenWord(false) + ")? +" + caseUnit, "iu")]);
const caseHint = /[\d½¼¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞][*_]{0,3} +(?:\p{L}+ +)?[*_]{0,3}(?:dni|tygodni|miesiąc|lat|dob|kwadrans)(?:ach|ami|om|y)(?![\p{L}\p{N}_])/iu;
// Skrót „mA” jest jednostką tylko w tym zapisie wielkości liter, bo „5 ma” to zwykłe zdanie.
const strictUnit = new RegExp("(?<![\\p{L}\\p{N}_])" + number + " ?mA(?![\\p{L}\\p{N}_])", "gu");
// Przymiotnik przy liczbie zapisanej cyframi czytamy z zachowaniem wielkości liter: w nagłówku
// „Etap 2 Kolejne lata” liczba jest numerem. Wielka litera przystoi tylko przymiotnikowi przed liczbą.
// Przed jednostką w celowniku („równe 5 barom”) przymiotnik rządzi przypadkiem, a nie opisuje miary.
const capital = stems => stems.split("|").map(x => "[" + x[0] + x[0].toUpperCase() + "]" + x.slice(1)).join("|");
const describedUnit = new RegExp("(?<![\\p{L}\\p{N}_])(?:" + number + betweenPart + "|(?:(?:" + capital(between) + ")(?:e|ych)|(?:" + capital(betweenSoft) + ")(?:ie|ich)) +" + number + ")"
  + " *(?:(?:" + scale + ") *)?(?:" + units + ")(?<!om)(?![\\p{L}\\p{N}_])", "gu");
const casePart = new RegExp("(?<![\\p{L}\\p{N}_])(?:(?:(?:" + capital(between) + ")ych|(?:" + capital(betweenSoft) + ")ich) +)?" + number + "(?:[*_]{0,3} +[*_]{0,3}| +" + betweenWord(false) + " +)" + caseUnit, "gu");
const describedHint = new RegExp("(?:" + between + ")(?:e|ych)|(?:" + betweenSoft + ")(?:ie|ich)", "iu");
// Jednostka czasu w liczbie pojedynczej jest miarą tylko po „1” i po ułamku: „1 rok”, „1 dnia”, „1,5 roku”, „0,5 tygodnia”.
// Liczba całkowita od 2 przed tą formą jest numerem („do 3 roku życia”, „do 10 dnia miesiąca”, „w 2019 roku”, „5 dzień”),
// dlatego form nie ma wśród jednostek głównego wzorca. Numerem jest też „1” w zapisie „w 1 roku”, „na 1 roku”
// i przed słowem, które nazywa okres liczony numerami, np. „1 dnia miesiąca”, „1 tygodnia stycznia” i „1 roku życia”.
const monthGenitive = "stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia";
// Miejscownik, narzędnik i celownik też są miarą: „po 1 dniu”, „przed 1 tygodniem”, „z 1 rokiem opóźnienia”, „odpowiada 1 dniowi”.
// Mają klucz dopełniacza, więc „po 1 dniu” i „po upływie 1 dnia” to ta sama miara. „W 1 dniu” i „na 1 roku” zostają numerem.
const singleForms = { dnia: "dniu|dniem|dniowi", tygodnia: "tygodniu|tygodniem|tygodniowi", "miesiąca": "miesiącu|miesiącem|miesiącowi", roku: "rokiem|rokowi" };
const singleTail = new RegExp("^([^ ]+) (" + Object.values(singleForms).join("|") + ")$", "u");
const singleKey = text => text.replace(singleTail, (all, count, unit) => count + " " + Object.keys(singleForms).find(name => singleForms[name].split("|").includes(unit)));
const singleUnit = "dzień roboczy|dzień kalendarzowy|dzień|dnia|tydzień|tygodnia|miesiąc|miesiąca|rok|roku|" + Object.values(singleForms).join("|");
// Przymiotnik przed ułamkiem należy do miary jak w „ostatnie 30 miesięcy”: „przez ostatnie 2,5 roku”.
const singleLead = "(?:(?:(?:" + capital(between) + ")(?:e|ych)|(?:" + capital(betweenSoft) + ")(?:ie|ich)) +(?=\\d+[.,]\\d|\\d*" + vulgar + "))?";
const singlePart = new RegExp("(?<![\\p{L}\\p{N}_.,/:–-])" + singleLead + "(?:1|\\d+[.,]\\d+|\\d*" + vulgar + ")[*_]{0,3} +[*_]{0,3}(?:" + singleUnit + ")(?![\\p{L}\\p{N}_])"
  + "(?<!(?<![\\p{L}\\p{N}_])(?:we?|na) +1 +(?:roku|dniu|tygodniu|miesiącu))"
  + "(?! +(?:(?:robocz|kalendarzow)(?:y|ego|ym) +)?(?:życia|studiów|nauki|ciąży|miesiąca|kwartału|roku|każdego|danego|następnego|kolejnego|bieżącego|" + monthGenitive + ")(?![\\p{L}\\p{N}_]))", "giu");
const singleHint = new RegExp("(?:\\d|" + vulgar + ")[*_]{0,3} +[*_]{0,3}(?:" + singleUnit + ")", "iu");
// Numer okresu: „3 roku”, „3. roku”, „III roku” i „trzeciego roku” mają jeden klucz z numerem i nazwą okresu,
// więc zmiana zapisu numeru nie daje zgłoszenia, a zmiana numeru albo okresu („do 3 miesiąca życia”) daje.
// Liczba od 100 przed „roku” to zwykle rok kalendarzowy i zostaje liczbą: „w 2019 roku”, „w 2019 r.” i „w roku 2019”.
const turnForms = { "dzień": "dzień|dnia|dniu|dniem", "tydzień": "tydzień|tygodnia|tygodniu|tygodniem", "miesiąc": "miesiąc|miesiąca|miesiącu|miesiącem",
  "kwartał": "kwartał|kwartału|kwartale|kwartałem", "półrocze": "półrocze|półrocza|półroczu|półroczem", "rok": "rok|roku|rokiem" };
const turnUnit = Object.values(turnForms).join("|");
const turnName = word => Object.keys(turnForms).find(name => turnForms[name].split("|").includes(word));
// „3 dzień roboczy” i „3 dzień kalendarzowy” to różne dni, więc rodzaj dnia należy do klucza.
const turnKind = " +(robocz|kalendarzow)(?:y|ego|ym)(?![\\p{L}\\p{N}_])";
const turnKey = (n, word, kind) => "nr" + n + " " + turnName(word) + (kind ? " " + kind : "");
// Jednostka pisana małą literą: „2. Rok obrotowy” to numer punktu i początek zdania.
const turnDigit = new RegExp("(?<![\\p{L}\\p{N}_.,/:–-])(?:(\\d{1,4})|([IVX]{1,6})(?![IVX]))(\\.?)[*_]{0,3} +[*_]{0,3}(" + turnUnit + ")(?![\\p{L}\\p{N}_])(?:" + turnKind + ")?", "gu");
const turnHint = new RegExp("[\\dIVX]\\.?[*_]{0,3} +[*_]{0,3}(?:" + turnUnit + ")", "u");
// Numer od 100 jest numerem dnia, tygodnia albo miesiąca („w 100 dniu wojny”). Przed „roku” to rok kalendarzowy.
const longTurn = /^(?:d|t|m)/u;
const turnWord = new RegExp("^ +(" + turnUnit + ")(?![\\p{L}\\p{N}_])(?:" + turnKind + ")?", "u");
const romanDigits = { I: 1, V: 5, X: 10 };
function romanNumber(text) {
  let sum = 0;
  for (let i = 0; i < text.length; i++) sum += romanDigits[text[i]] < (romanDigits[text[i + 1]] ?? 0) ? -romanDigits[text[i]] : romanDigits[text[i]];
  return /^(?:X{0,3})(?:IX|IV|V?I{0,3})$/u.test(text) && sum > 0 ? sum : null;
}
// „Przed 5 dniami”, „przed dwoma tygodniami”, „przed rokiem” i „przed laty” znaczą to samo co „5 dni temu” i „rok temu”.
// Wpis stoi poza głównym wzorcem i ma klucz słowa „temu”.
const agoHint = /przed[*_]{0,3} /iu;
const agoPart = new RegExp("(?<![\\p{L}\\p{N}_])przed(?=[*_]{0,3} +[*_]{0,3}(?:(?:(?:ponad|około|ok\\.|niespełna|niecał(?:ymi|ym|ą)|prawie|niemal(?:że)?|blisko|przeszło|zaledwie|mniej +więcej) +)?(?:(?:" + number + "|" + wordNumber + "|kilk\\p{L}+|paroma|wieloma)[*_]{0,3} +[*_]{0,3}"
  + "(?:dniami|tygodniami|miesiącami|latami|laty|godzinami|minutami|sekundami|dobami|kwadransami)(?![\\p{L}\\p{N}_])"
  + "|(?:laty|rokiem|tygodniem|miesiącem|kwadransem|chwilą|momentem)(?![\\p{L}\\p{N}_])(?! +\\d))))", "giu");
const agos = text => agoHint.test(text) ? Array.from(text.matchAll(agoPart), m => ({ id: "TERMIN", key: "temu", at: m.index, size: 5 })) : [];
function turns(text) {
  const list = [];
  if (!turnHint.test(text)) return list;
  const measures = new Set(Array.from(text.matchAll(singlePart), m => m.index + m[0].search(/\d/u)));
  for (const m of text.matchAll(turnDigit)) {
    const [, digits, letters, , unit, kind] = m;
    if (measures.has(m.index)) continue;
    let n = digits && Number(digits);
    if (letters) {
      n = romanNumber(letters);
      // „I rok później”: pojedyncza litera na początku zdania bywa spójnikiem. „I kwartał” i „I półrocze” to zawsze numer.
      // Samo „X” przed „rok”, „dzień”, „tydzień” i „miesiąc” częściej zastępuje nazwę („pan X rok temu wyjechał”) niż znaczy dziesięć.
      const lead = /(?:^|[.!?…:;] *|^[\s>#*_-]+)$/u.test(text.slice(0, m.index));
      if (!n || (letters === "X" && /^(?:rok|dzień|tydzień|miesiąc)$/u.test(unit)) || (letters === "I" && lead && !/^(?:kwartał|półrocz)/u.test(unit))) continue;
    }
    if (!n || (n > 99 && !longTurn.test(unit))) continue;
    list.push({ id: "LICZBA", key: turnKey(n, unit, kind), at: m.index, size: m[0].length, value: letters ? n + "." : undefined });
  }
  return list;
}
const spanUnit = /^(?:\d{1,6}|\p{L}+(?: +\p{L}+)?) *(?:h|min|s|dni\p{L}*|dzień|tydzień|tygodni\p{L}*|miesi\p{L}+|rok\p{L}*|lat\p{L}*|kwarta\p{L}+|półrocz\p{L}+|dob\p{L}+|dób|godzin\p{L}*|kwadrans\p{L}*|minu\p{L}+|sekund\p{L}*)$/iu;
// Miarę liczymy tylko z cyfr i znanych liczebników. „Kilka dni” i „cały rok” nie mają tu długości.
const spanLength = frag => {
  const text = frag.replace(/\p{Zs}+/gu, " ").trim();
  const counted = /^\d/u.test(text) || numerals.has(text.split(" ")[0].toLowerCase());
  return counted && spanUnit.test(text) ? duration(keyOf("MIARA", text)) : undefined;
};
const measureOf = m => ({ id: "MIARA", key: keyOf("MIARA", m[0].replace(/[*_]/gu, "")), at: m.index, size: m[0].length });
const singleMeasures = text => singleHint.test(text) ? Array.from(text.matchAll(singlePart), measureOf) : [];
const caseMeasures = text => caseHint.test(text) ? Array.from(text.matchAll(casePart), measureOf) : [];
const barePart = new RegExp("(?<![\\p{L}\\p{N}_])" + barePeriod + "(?= *[.,;!?…]| *$)", "giu");
// Wielka litera w środku zdania („Czytałem Dzień.”) oznacza tytuł albo nazwę, nie okres.
const bareMeasures = text => bareHintPeriod.test(text)
  ? Array.from(text.matchAll(barePart)).filter(m => !/\p{Lu}/u.test(m[0])).map(measureOf) : [];
// Różnica czasu: „spóźnił się o godzinę”, „przesunięto termin o tydzień”, „o godzinę wcześniej”, „dzień później”.
// Okres po „o” czytamy tylko po czasowniku albo przymiotniku zmiany (spóźnić, przesunąć, wydłużyć, starszy…)
// albo przed stopniem wyższym, bo „prosił o godzinę” i „chodzi o dzień” nie podają różnicy. Bez „o” tylko przed
// „wcześniej”, „później”, „dłużej” i „krócej”: „Dzień dłuższy niż noc” mówi o porze dnia.
// Tryb rozkazujący zmiękcza końcówkę tematu („przesuń”, „skróć”, „spóźń”, „wyprzedź”), więc ma osobne tematy.
const shiftStem = "(?:spóźni|spóźnia|spóźń|opóźni|opóźnia|późni|przesun|przesuń|przesuw|wydłuż|skróc|skróć|skraca|przedłuż|cofn|cofa|" +
  "przyspiesz|przyśpiesz|spiesz|śpiesz|wyprzedz|wyprzedź|przestaw|zwiększ|zmniejsz|starsz|młodsz|dłuższ|krótsz)";
const shiftVerb = "(?<![\\p{L}])" + shiftStem + "\\p{L}*(?: +\\p{L}+){0,2} +o +";
const shiftAdverb = "(?:wcześniej|później|dłużej|krócej)";
// „O godzinę wcześniej ustaloną” określa imiesłów, nie różnicę.
const shiftTail = "(?![\\p{L}])(?! +\\p{L}+(?:on|an|ęt|yt)(?:[aąeiy]|ego|ej|ych|ym|ymi)(?![\\p{L}]))";
const shiftAfter = "(?:" + shiftAdverb + "|szybciej|wolniej|(?:wcześniejsz|późniejsz|dłuższ|krótsz|starsz|młodsz)\\p{L}*)" + shiftTail;
// „W rok później” znaczy to samo co „rok później”.
const shiftNotAfter = spanNotAfter.replace("|w|we|", "|");
const shiftForm = "(?:" + bareFeminineForm + "|" + bareMasculineForm + ")";
const shiftPart = new RegExp("(?<![\\p{L}\\p{N}_])(?:(?<=" + shiftVerb + ")" + shiftForm + "(?= *[.,;!?…]| *$| +(?:od|niż|względem)(?![\\p{L}]))|" +
  "(?<=(?<![\\p{L}\\p{N}_])o +)" + shiftForm + "(?= +" + shiftAfter + ")|" + shiftNotAfter + shiftForm + "(?= +" + shiftAdverb + shiftTail + "))", "giu");
const shiftHint = /(?:godzinę|minutę|sekundę|rok|miesiąc|tydzień|dzień)(?![\p{L}])/iu;
// Wielka litera wolna jest tylko na początku zdania: „Rok później wyjechał.”
const sentenceStart = /(?:^|[.!?…] +)[\s>#*_-]*$/u;
const shiftMeasures = text => shiftHint.test(text)
  ? Array.from(text.matchAll(shiftPart)).filter(m => !/\p{Lu}/u.test(m[0].slice(1)) && (!/^\p{Lu}/u.test(m[0]) || sentenceStart.test(text.slice(0, m.index)))).map(measureOf) : [];
const strictMeasures = text => [
  ...(text.includes("mA") ? text.matchAll(strictUnit) : []),
  ...(describedHint.test(text) ? text.matchAll(describedUnit) : []),
].map(measureOf).concat(singleMeasures(text), caseMeasures(text), bareMeasures(text), shiftMeasures(text));
// Granica przed samą jednostką czasu: „do roku” i „do tygodnia” znaczą „do jednego roku” i „do jednego tygodnia”.
// Po jednostce musi stać koniec członu, nawias, myślnik, spójnik albo słowo z zamkniętej listy, bo „do roku szkolnego”, „do roku 2019”
// i „do godziny rozpoczęcia” nazywają chwilę, a nie okres. „Od roku” podaje początek, „co do minuty” dokładność,
// „rok do roku” porównanie, a „przejdź do tygodnia” cel.
const bareUnit = "roku|miesiąca|tygodnia|godziny|doby|kwadransa|minuty";
const bareFollow = "(?:w|we|na|z|ze|po|przy|przed|za|bez|dla|nie|się|jest|są|będzie|będą|można|trzeba|należy|może|mogą|musi|muszą|też|także|już|to"
  + "|więzienia|aresztu|pozbawienia|ograniczenia|czasu|dziennie|tygodniowo|miesięcznie|rocznie|\\p{L}{3,}[eiy]my)(?![\\p{L}\\p{N}_])";
const bareLimit = new RegExp("(?<![\\p{L}\\p{N}_])do +(" + bareUnit + ")(?![\\p{L}\\p{N}_])"
  + "(?= *(?:[.;!?…)]|,(?! +(?:\\p{L}+ +)?któr)|$)| +(?:[(–—](?! *\\d)|" + periodFollow + "|" + bareFollow + "))", "giu");
const bareHint = new RegExp("(?<![\\p{L}\\p{N}_])(?:" + bareUnit + ")(?![\\p{L}\\p{N}_])", "iu");
const bareTarget = /^(?:prze(?:jdź|jś|chodz|szl|szł|łącz|wi[nń]|skocz|nie[śs]|nos)|wr[óo][cć]|wrac|powr[óa][cć]|skocz|doda|cof|dotrz|dotar)/u;
// Zwraca położenie „do” i jednostki w tekście. Jednostka musi się zmieścić przed znakiem o numerze „end”.
function bareLimits(text, lead = "", end = text.length) {
  const list = [];
  if (!bareHint.test(text)) return list;
  for (const m of text.matchAll(bareLimit)) {
    if (m.index + m[0].length > end) break;
    const before = lead + text.slice(0, m.index);
    const clause = before.toLowerCase().slice(-60).split(/[,.;:!?()–—]/u).at(-1).match(/\p{L}+/gu) ?? [];
    if (/^(?:co|dokładności|dokładnością|rok|miesiąc|tydzień|dzień)$/u.test(clause.at(-1) ?? "") || clause.slice(-3).some(word => bareTarget.test(word))
      || governed("do", before)) continue;
    list.push({ at: m.index, unit: m.index + m[0].length - m[1].length, size: m[1].length, key: keyOf("MIARA", "1 " + m[1]) });
  }
  return list;
}
// „Kara do lat 3” i „dzieci od lat 6” to „do 3 lat” i „od 6 lat”. Pełne dziesiątki („do lat 90.”) i „lat 90-tych” to dekady.
// Zakres „od lat 3 do lat 6” zostaje bez odczytu, bo „od 3 do 6 lat” ma jedną miarę.
const yearLimit = /(?<![\p{L}\p{N}_])(od|do) +lat +(\d{1,3})(?![\p{N}_]|[,.]\d|[-–]?\p{L}| *[-–] *\d| +do +(?:lat +)?\d)/giu;
const yearLimits = text => /lat +\d/iu.test(text) ? Array.from(text.matchAll(yearLimit)).filter(m =>
  !/^[2-9]0$/u.test(m[2]) && !/od +lat +\d+ *$/iu.test(text.slice(0, m.index)))
  .flatMap(m => [{ id: "GRANICA", key: keyOf("GRANICA", m[1].toLowerCase()), at: m.index, size: 2 },
    { id: "MIARA", key: keyOf("MIARA", m[2] + " lat"), at: m.index + m[0].indexOf("lat"), size: m[0].length - m[0].indexOf("lat") }]) : [];
// „Ostatnie dwa i pół roku” to „ostatnie 2,5 roku” i „ostatnie 30 miesięcy”.
const halfLead = new RegExp("(?<![\\p{L}\\p{N}_])(" + betweenLead + ") +$", "iu");
const halfMeasures = text => /i +pół +\p{L}/iu.test(text) ? Array.from(text.matchAll(halfMeasure), m => {
  const n = numerals.get(m[1].toLowerCase()) ?? Number(m[1]);
  const lead = halfLead.exec(text.slice(Math.max(0, m.index - 40), m.index));
  const at = lead ? m.index - lead[0].length : m.index;
  return { id: "MIARA", key: keyOf("MIARA", (lead ? lead[1] + " " : "") + String(n + 0.5).replace(".", ",") + " " + m[2].toLowerCase()), at, size: m.index + m[0].length - at };
}) : [];
// „Przez ostatni rok” to „w ciągu ostatniego roku” i „przez ostatnie 12 miesięcy”, a „przez kolejny rok” to inny okres.
const oneUnits = new Map(Object.entries({ rok: "rok roku", miesiąc: "miesiąc miesiąca", tydzień: "tydzień tygodnia", dzień: "dzień dnia",
  dobę: "dobę doby", godzina: "godzinę godziny", minuta: "minutę minuty" }).flatMap(([unit, forms]) => forms.split(" ").map(x => [x, unit])));
const describedOne = new RegExp("(?<![\\p{L}\\p{N}_])(?:przez|w +ciągu) +((ostatn|kolejn|następn|pierwsz|najbliższ)(?:i|y|iego|ego|ią|ą|iej|ej) +(" +
  [...oneUnits.keys()].join("|") + "))(?![\\p{L}\\p{N}_])", "giu");
const onePeriods = text => /(?:przez|ciągu) +\p{L}/iu.test(text) ? Array.from(text.matchAll(describedOne), m =>
  ({ id: "MIARA", key: keyOf("MIARA", "1 " + oneUnits.get(m[3].toLowerCase())) + "~" + m[2].toLowerCase(), at: m.index + m[0].length - m[1].length, size: m[1].length })) : [];
// Szybkie sito: wiersz bez słowa liczby nie ma kwoty, procentu ani miary słownie.
// „Jeden” stoi tu osobno, bo sam liczbą słownie nie jest: „do jednego kilograma” i „jeden złoty” czyta dopiero jednostka.
const wordHint = new RegExp("(?<![\\p{L}\\p{N}_])(?:" + wordStart + "|jed(?:en|n(?:ego|ej|ą|a|o|emu|ym))(?![\\p{L}\\p{N}_])|kilk|par[ęu]|paroma|" + ordinalStems + ")", "iu");
// Po „kilka” sama litera też jest jednostką: „kilka g” i „kilka gramów”.
const hazyUnit = new RegExp("^" + number + " *(?:h|s|m|g|l)(?![\\p{L}\\p{N}_])", "iu");
// Data słownie: „piątego maja 2026” ma ten sam klucz co „5 maja 2026”.
const spokenDate = new RegExp("^ +(" + months.join("|") + ")(?: +(\\d{4}))?(?![\\p{L}\\p{N}_])", "iu");
function wordAmount(value, rest, before, hazy, ordinal) {
  if (ordinal) {
    const found = Number(value) <= 31 ? spokenDate.exec(rest) : null;
    if (found) return { id: "DATA", key: dateKey(value + " " + found[1].toLowerCase() + (found[2] ? " " + found[2] : "")), size: found[0].length };
    // Numer okresu słownie: „trzeciego roku” i „3 roku”.
    const turn = turnWord.exec(rest);
    return turn && (Number(value) <= 99 || longTurn.test(turn[1])) ? { id: "LICZBA", key: turnKey(value, turn[1], turn[2]), size: turn[0].length, turn: true } : null;
  }
  const lead = rest.length - rest.trimStart().length;
  const text = value.replace(".", ",") + " " + rest.slice(lead);
  for (const [id, rx] of wordUnits) {
    const found = rx.exec(text) ?? (hazy && id === "MIARA" ? hazyUnit.exec(text) : null);
    if (!found) continue;
    // „pełnych pięć litrów”: przymiotnik przed liczbą słowną należy do miary jak w zapisie „pełnych 5 litrów”.
    const described = id === "MIARA" && before && betweenLeadWord.test(before) && !betweenKey.test(found[0].toLowerCase().replace(/ +/g, " "));
    return { id, key: keyOf(id, described ? before + " " + found[0] : found[0]), size: lead + found[0].length - value.length - 1 };
  }
  return null;
}
// Jednostka po „jeden”, przed którą „od” i „do” są granicą: „do jednego miesiąca” i „od jednego kilograma”.
const onePeriod = new RegExp("^" + dayWords + "$", "iu");
const oneUnit = word => Boolean(wordAmount("1", " " + word)) || onePeriod.test("jeden " + word);
// „Dwa i pół roku” to „2,5 roku”, a „trzy i pół godziny” to „3,5 godziny”. Bez tego audyt widzi tylko „pół roku”.
const halfUnit = "(?:roku|lat|miesiąca|miesięcy|tygodnia|tygodni|dnia|dni|doby|dób|godziny|godzin|minuty|minut|sekundy|sekund)";
const halfCore = "(\\d{1,3}|" + [...numerals.keys()].join("|") + ") +i +pół +(" + halfUnit + ")";
const halfMeasure = new RegExp("(?<![\\p{L}\\p{N}_])" + halfCore + "(?![\\p{L}\\p{N}_])", "giu");
const measuredWords = new RegExp('(?<![\\p{L}\\p{N}_])(?:' + halfCore.replace(/\((?!\?)/gu, "(?:") + '|' + dayWords + '|' + period + '(?= *[.,;!?…]| +' + periodFollow + '| *$))(?![\\p{L}\\p{N}_])', 'giu');
// „Zadzwoń, kiedy dojedziesz.” to ten sam warunek czasu co „Kiedy dojedziesz, zadzwoń”. Wspólny wzorzec liczy
// „kiedy” tylko przed przecinkiem, a zdanie podrzędne na końcu zdania czyta ten osobny wzorzec. Słowa, po których
// „kiedy” zaczyna pytanie zależne albo określa rzeczownik („nie wiem, kiedy”, „dzień, kiedy”), opisuje whenLead.
const laterWhen = new RegExp(String.raw`(?<=, +)(?<!${whenLead} *, +)kiedy(?! +indziej)(?= +[^,.;:!?…]{2,100}(?:[.;!…]|$))`, "giu");
// To samo przed przecinkiem: „nie wiem, kiedy przyjdzie, ale zadzwonię” nie stawia warunku.
const askedWhen = new RegExp(String.raw`${whenLead} *, +$`, "iu");
// Potoczne „jak” w znaczeniu „kiedy” opisuje asWhenAhead w meaning.mjs.
const asWhen = new RegExp(String.raw`(?:(?<=^|[.!?…;] +)|(?<=, +)(?<!${howLead} *, +))jak(?=${asWhenAhead}[^,.;:!?…]{0,100}(?:[,.;!…]|$))`, "giu");
const pastWhen = new RegExp(String.raw`(?<=^|[.!?…;] +)${pastWhenFirst}|${pastWhenLast}`, "giu");
const onlyWhen = /(?<![\p{L}\p{N}_])tylko +wtedy,? +kiedy(?![\p{L}\p{N}_])/giu;
const abilityMarker = new RegExp(String.raw`(?<![\p{L}\p{N}_])(?:${ability})(?![\p{L}\p{N}_])`, "giu");
const phrases = new Set(["DATA", "TERMIN", "GRANICA", "WARUNEK", "MODALNOSC", "KWOTA", "MIARA", "PROCENT"]);

// Część wiersza z własnym odwzorowaniem na znaki oryginału.
function slicePart(part, from, to) {
  const offsets = [];
  for (let n = from; n < to; n++) offsets.push(part.offsets ? part.offsets[n] : n);
  const tokens = [];
  for (const token of part.tokens) if (token.at >= from && token.at < to) tokens.push({ ...token, at: token.at - from });
  return { ...part, text: part.text.slice(from, to), offsets, tokens };
}

// „Przez rok szkolny” i „przez rok 2026” nie oznaczają dowolnych 12 miesięcy.
function extendsPeriod(next) {
  const rest = next.trimStart().replace(/\p{Zs}/gu, " ");
  return /^[\p{L}\p{N}]/u.test(rest) && !periodBoundary.test(rest);
}

// W jednym miejscu może się kończyć tylko jeden zwrot. Zachowaj położenie
// obu części, lecz do analizy zdarzeń przekaż wyłącznie rozmiar pierwszej.
function wrappedPhrase(line, next, consumed, lines, i) {
  if (!next) return;
  const left = line.trimEnd();
  const start = Math.max(consumed, left.length - 64);
  const boundary = left.length - start;
  const right = next.trimStart();
  const joined = left.slice(start) + " " + right.replace(/\p{Zs}/gu, " ");
  for (const m of joined.matchAll(pattern)) {
    if (m.index >= boundary) break;
    const size = m.index + m[0].length - boundary - 1;
    if (size === -1 && m.groups.WARUNEK && /^kiedy$/iu.test(m[0]))
      return { id: "WARUNEK", at: start + m.index, key: "kiedy", end: 0 };
    if (size === -1 && m.groups.GRANICA && /^(?:od|do)$/iu.test(m[0]) && !startsWithDigitalMonth(right))
      return { id: "GRANICA", at: start + m.index, key: keyOf("GRANICA",m[0]), end: 0 };
    if (size <= 0) continue;
    const id = Object.keys(m.groups).find(k => m.groups[k] !== undefined);
    if (id === "MIARA" && periodPhrase.test(m[0]) && !right.slice(size).trim() &&
        extendsPeriod(continuation(lines, i+1))) return;
    if (id !== "DATA" && /^\d/u.test(right) && !(id === "MIARA" && periodPhrase.test(m[0]))) return;
    if (!phrases.has(id) || (start > consumed && m.index === 0)) return;
    return { id, at: start + m.index, key: keyOf(id,m[0]), end: next.length - right.length + size };
  }
  // „1” albo numer na końcu wiersza przed jednostką czasu w następnym: „do 10” i „dnia miesiąca”, „1,5” i „roku”.
  const split = [...singleMeasures(joined), ...caseMeasures(joined), ...turns(joined)].find(x => x.at < boundary && x.at + x.size > boundary + 1 && !(start > consumed && x.at === 0));
  if (split) return { id: split.id, at: start + split.at, key: split.key, word: split.value, end: next.length - right.length + split.at + split.size - boundary - 1 };
}

function dateKey(value) {
  if (value.includes("-")) return value;
  let [day, month, year] = value.split(/[ ./]/);
  if (months.includes(month)) month = String(months.indexOf(month) + 1);
  else if (/^[ivx]/u.test(month)) month = String(romanMonth(month));
  return [year ?? "", month.padStart(2, "0"), day.padStart(2, "0")].join("-");
}

const quantity = new RegExp(String.raw`^([+±−-]?)(\d+)(?:[.,](\d+))?(${scale})?(.*)$`, "u");

// Ułamek ½, ¼ i ¾ ma dokładny zapis dziesiętny. Inne („⅓”) zostają w kluczu jako znak.
const vulgarDecimal = { "½": "5", "¼": "25", "¾": "75" };
function quantityKey(value) {
  const compact = value.replace(/ /g, "").replace(/^([+±−-]?)(\d*)([½¼¾])/u, (all, sign, whole, part) => sign + (whole || "0") + "." + vulgarDecimal[part])
    .replace(/^([+±−-]?)(?=[⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])/u, "$10");
  // Kropka przed trzema cyframi może też oddzielać tysiące. Nie utożsamiaj 1.000 z 1.
  if (/\.\d{3}(?!\d)/.test(compact)) return "kropka:" + compact;
  const [, sign, integer, fraction = "", multiplier = "", unit] = compact.match(quantity);
  // Przesunięcie przecinka bez konwersji do liczb zmiennoprzecinkowych.
  const shift = !multiplier ? 0 : multiplier.startsWith("ty") ? 3 : /^(mln|milion)/.test(multiplier) ? 6 : 9;
  let whole = integer + fraction.slice(0, shift).padEnd(shift, "0");
  if (shift) whole = whole.replace(/^0+(?=\d)/, "");
  let end = fraction.length;
  while (fraction[end - 1] === "0") end--;
  const tail = fraction.slice(shift, end);
  const alias = aliases.find(([, rx]) => rx.test(unit));
  // Pełna nazwa waluty i jednostki znaczy to samo co skrót: „100 złotych” i „100 zł”, „5 promili” i „5‰”.
  const [, base, tax = ""] = /^(.*?)(netto|brutto)?$/u.exec(unit);
  const suffix = alias?.[0] ?? base.replace("pln", "zł").replace(/euro|€/u, "eur").replace(/^złot\p{L}+$/u, "zł")
    .replace(/^dolar\p{L}*$/u, "dolar").replace(/^proc(?:ent(?:y|ów|a|u)?)?$/u, "%").replace(/^promil\p{L}?$/u, "‰")
    .replace(/^(?:punkt\p{L}*procentow\p{L}+|pktproc)$/u, "p.p") + tax;
  return sign.replace("−", "-") + whole + (tail ? "." + tail : "") + suffix;
}

function periodKey(text) {
  const words = text.split(" ");
  const unit = words.at(-1);
  const modifier = words.at(-2);
  const qualified = /^(?:cał|pełn)(?:[yąe]|ych)$/u.test(modifier);
  const numeral = words.at(qualified ? -3 : -2);
  const count = numerals.get(numeral) ?? (/^\d+$/u.test(numeral) ? numeral : 1);
  if (qualified) return modifier + ":" + count + ":" + unit;
  if (unit.startsWith("kwartał")) return count + "kwartał";
  if (unit.startsWith("półrocz")) return count + "półrocze";
  return quantityKey("1"+unit);
}

function keyOf(id, raw) {
  const plain = raw.toLowerCase().replace(/ +/g, " ");
  const lower = id === "MIARA" ? singleKey(caseKey(plain)) : plain;
  if (id === "DATA") return dateKey(lower);
  if (id === "MIARA") { const duration = adjectiveKey(lower); if (duration) return duration; }
  // Bit i bajt różnią się wielkością litery: „100 Mb/s” to nie „100 MB/s”.
  if (id === "MIARA" && /[GM]b(?:\/s|ps)?$/i.test(raw)) return raw.replace(/ /g, "").replace(/ps$/i, "/s");
  const lead = id === "MIARA" && betweenLeadKey.exec(lower);
  if (lead) return keyOf(id, lead[3] + " " + lead[1] + lead[2] + " " + lead[4]);
  const described = id === "MIARA" && betweenKey.exec(lower);
  if (described) {
    // „6 pełnych miesięcy” ma ten sam klucz co okres „przez 6 pełnych miesięcy”. Przy innych jednostkach
    // przymiotnik zostaje w kluczu: „10 dodatkowych dni” to nie zawsze „10 dni”.
    const [, count, stem, ending, unit] = described;
    if (wholePeriod.test(stem + ending + " " + unit)) return stem + ending + ":" + count + ":" + unit;
    return keyOf(id, count + " " + unit) + "~" + stem;
  }
  if (id === "MIARA" && !/^[+±−0-9½¼¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞-]/u.test(lower)) {
    if (periodPhrase.test(lower) || barePhrase.test(lower)) return periodKey(lower);
    // „całe trzy dni” czytamy jak „3 całe dni”.
    const led = betweenLeadWords.exec(lower);
    if (led) {
      const [first, ...rest] = led[2].split(" ");
      const count = numerals.get(first) + (numerals.get(first) >= 20 && numerals.has(rest[0]) ? numerals.get(rest.shift()) : 0);
      return keyOf(id, String(count).replace(".", ",") + " " + led[1] + " " + rest.join(" "));
    }
    const [numeral, ...unit] = lower.split(" ");
    if (!unit.length) return quantityKey("1"+numeral);
    const value=numerals.get(numeral);
    const extra=value>=20 && numerals.has(unit[0]) ? numerals.get(unit.shift()) : 0;
    return quantityKey(String(value+extra) + unit.join(""));
  }
  if (id === "NEGACJA" && /^(?:za)?brak/.test(lower)) return "brak";
  // „Dzisiejszej nocy” to „dziś w nocy”, a „jutrzejszego ranka” to „jutro rano”: porę porównują pory dnia.
  if (id === "TERMIN" && /^(?:dzisiejsz|(?:po)?jutrzejsz|(?:przed)?wczorajsz)/u.test(lower))
    return lower.startsWith("dzisiejsz") ? "dziś" : lower.startsWith("pojutrz") ? "pojutrze" : lower.startsWith("jutrz") ? "jutro" : lower.replace(/sz\p{L}*$/u, "");
  if (id === "TERMIN" && /^(?:możliwie |w możliwie |najszybciej|jak najprędzej)/u.test(lower)) return "jak najszybciej";
  if (id === "TERMIN") return ["dzisiaj", "w dniu dzisiejszym"].includes(lower) ? "dziś" : lower;
  if (id === "MODALNOSC" && lower === "przypuszczalnie") return "prawdopodobnie";
  if (id === "ZAKRES" && lower === "każdego dnia") return "codziennie";
  if (id === "ZAKRES" && lower === "zazwyczaj") return "zwykle";
  // „W każdym czasie”, „w każdej chwili” i „w dowolnym momencie” znaczą to samo. Przypadek i rodzaj nie zmieniają zakresu.
  if (id === "ZAKRES" && /^(?:każd|dowoln(?:ym|ej)$)/.test(lower)) return "każdy";
  if (id === "PRZEPIS") return lower.replace(/[. ]/g, "").replace(/^par/, "§");
  if (id === "MODALNOSC" && lower.startsWith("jest zobowiązan")) return "jest zobowiązany";
  if (id === "GODZINA") return lower.replace(".", ":").replace(/^(\d):/, "0$1:");
  if (["KWOTA", "LICZBA", "MIARA", "PROCENT"].includes(id)) return quantityKey(lower);
  if (id === "WARUNEK") return lower.replaceAll(",", "").replace(/^nawet wtedy /u, "nawet ").replace(/(?:^|(?<= ))jeżeli$/u, "jeśli");
  if (id === "GRANICA") {
    if (/^mniej(?:sz[aye])? niż$/.test(lower)) return "poniżej";
    if (/^(?:powyżej|więcej niż|większ[aye] niż)$/.test(lower)) return "ponad";
    if (["minimum", "minimalnie", "przynajmniej", "nie mniej niż", "najmniej"].includes(lower)) return "co najmniej";
    if (["maksimum", "maksymalnie", "nie więcej niż", "najwyżej", "najwięcej"].includes(lower)) return "co najwyżej";
    if (lower === "ok.") return "około";
  }
  return lower;
}

// „Zadzwoń do 15.” podaje godzinę, a „zadzwoń do 15 firm” adresatów.
const phoneUntil = /(?<!\p{L})(?:za|od|po)?dzwo[nń](?!i[łl])\p{L}* +(?:\p{L}+ +){0,2}$/iu;
const applied = /(?<!\p{L})stosuj\p{L}*(?: +się)?(?: +\p{L}+){0,2} +$/iu;
const yearAfter = /^(?:1[89]|2[01])\d\d *(?:r\.|rok(?:u|iem)?(?!\p{L}))/u;
const hourEnd = /^(?:1?\d|2[0-4])(?:[.:][0-5]\d)? *(?:$|[;:!?)”]|\.(?!\d)|,(?!\d| *(?:\p{L}+ +){0,2}\d))/u;

// Kwoty i jednostki wyodrębniono już wcześniej. Samo „9.00” jest niejednoznaczne.
function recognizeTimes(line, items, lines, row) {
  function pair(a, b) {
    return a && b && (a.id === "GODZINA" || dotted(a)) && (b.id === "GODZINA" || dotted(b))
      && /^ *[–—-] *$/u.test(line.slice(a.at + a.raw.length, b.at));
  }
  function dotted(item) {
    return item.id === "LICZBA" && /^(?:(?:[01]?\d|2[0-3])\.[0-5]\d|24\.00)$/.test(item.raw);
  }
  for (const [i, item] of items.entries()) {
    if (!dotted(item)) continue;
    let prefix = line.slice(Math.max(0, item.at - 32), item.at);
    if (row && item.at <= 2 && !prefix.trim() && continuation(lines, row-1))
      prefix = lines[row-1].slice(-32).replace(/\p{Zs}/gu, " ") + " ";
    if (!/(?:^|[^\p{L}])(?:godz\.?|godzinie|godziny|o|od|do) +$/iu.test(prefix)
        && !pair(items[i - 1], item) && !pair(item, items[i + 1])) continue;
    item.id = "GODZINA";
    item.key = keyOf(item.id, item.raw);
  }
}

const stage = /(?<![\p{L}\p{N}_])(?:(wysła|nada|przesła|odesła)|(zwróci)|(dostarczy|doręczy)|odebra|otrzyma|dosta)(?:ł(?:[ae][mś]|[ao]|y(?:śmy|ście)?)?|li(?:śmy|ście)?|(?<![iy])no)(?![\p{L}\p{N}_])/giu;
const focus = /(?<![\p{L}\p{N}_])(?:tylko|wyłącznie|jedynie|dopiero) +(?:(?:przez|po) +(?=\d))?(?:(\p{L}{1,40})(?![\p{L}\p{N}_])|\d)/giu;
const counted = new RegExp("^(?:" + numberWords + "|jed(?:en|n(?:ego|ej|emu|ym|[aoąe])))$", "u");

// Porównuj tylko jednoznacznie sparowane sygnały, osobno od kolejności liczb i dat.
function stages(plain, add) {
  // Nazwę etapu wiążemy z przesyłką.
  for (const m of plain.matchAll(/(?<!\p{L})(nadani[aeu]|nadaniem|wysłani[aeu]|wysłaniem|otrzymani[aeu]|otrzymaniem|odbiór|odbior(?:u|ze|em)|doręczeni[aeu]|doręczeniem|dostarczeni[aeu]|dostarczeniem)(?= +(?:paczki|listu|przesyłki|pisma|wniosku|zawiadomienia|zamówienia|dokumentu|wiadomości|rachunku|faktury|potwierdzenia|formularza|umowy|protokołu)(?!\p{L}))/giu)) {
    const kind = /^(?:nadani|wysłani)/iu.test(m[0]) ? "nadanie" : /^(?:odb|otrzym)/iu.test(m[0]) ? "odbiór" : "doręczenie";
    add("ETAP",m.index,m[0],kind);
  }
  for (const m of plain.matchAll(/(?<!\p{L})(?:przesyłka|paczka|wiadomość|depesza|telegram|list|pismo|zawiadomienie|zamówienie) +(dotarł[ao]?)(?!\p{L})/giu))
    add("ETAP",m.index+m[0].length-m[1].length,m[1],"doręczenie");
  for (const m of plain.matchAll(/(?<!\p{L})(?:dostarczono|doręczono)(?!\p{L})/giu)) add("ETAP",m.index,m[0],"doręczenie");
  for (const m of plain.matchAll(/(?<!\p{L})(?:został[ayo]?|zostali|zostanie|zostaną|jest|są) +((?:(wysłan|nadan|przesłan|odesłan)|(doręczon|dostarczon)|odebran|otrzyman)[yaeo])(?!\p{L})/giu)) {
    add("ETAP",m.index+m[0].length-m[1].length,m[1],m[2]?"nadanie":m[3]?"doręczenie":"odbiór");
  }
  for (const m of plain.matchAll(/(?<!\p{L})((?:wy|prze|od)syła(?:ją|m|my|sz|cie)?|(?:wy|prze|ode)śl(?:e|ę|ą|emy|esz|ecie)|otrzymuj(?:e|ę|ą|emy|esz|ecie)|dostaj(?:e|ę|ą|emy|esz|ecie)|otrzyma(?:m|my|ją|sz|cie)?|dostan(?:ie|ę|ą|iemy|iesz|iecie))(?!\p{L})(?! +się(?!\p{L}))/giu))
    add("ETAP",m.index,m[0],/^(?:otrzym|dosta)/iu.test(m[0])?"odbiór":"nadanie");
  for (const m of plain.matchAll(/(?<![\p{L}\p{N}_])zwrócono(?![\p{L}\p{N}_])/giu)) {
    const before = plain.slice(Math.max(0, m.index - 48), m.index).match(/(?<![\p{L}\p{M}\p{N}_])(\p{L}+) +$/u)?.[1];
    const tail = plain.slice(m.index + m[0].length);
    const after = tail.match(/^ +(\p{L}+)(?![\p{L}\p{M}\p{N}_])/u)?.[1];
    const end = /^(?: +(?:pocztą|kurierem|osobiście))?(?: *(?:[.,;!]|$)| +(?:i|oraz) +)/iu.test(tail);
    if (parcel.test(after) || (parcel.test(before) && end))
      add("ETAP", m.index, m[0], "zwrot");
  }
  for (const m of plain.matchAll(stage)) {
    if (/^dosta/iu.test(m[0]) && /^ +się(?!\p{L})/iu.test(plain.slice(m.index+m[0].length))) continue;
    if (m[2] && /^ +uwag[ęi]/iu.test(plain.slice(m.index + m[0].length))) continue;
    add("ETAP", m.index, m[0], m[1] ? "nadanie" : m[2] ? "zwrot" : m[3] ? "doręczenie" : "odbiór");
  }
}

// W dwóch krótkich wierszach prozy porównuj etap w kontekście całego zdania.
function stageSentence(line, next) {
  if (!next || line.length + next.length > 240) return;
  const first = line.trim(), second = next.trim().replace(/\p{Zs}/gu, " ");
  if (!/^\p{Lu}/u.test(first) || /[.!]$/u.test(first) || !/^\p{Ll}/u.test(second)) return;
  const joined = first + " " + second;
  if (/^[^.!?;:\uFFFC]+[.!]$/u.test(joined) ||
      /^\p{Lu}[\p{L} ]+[.!] +\p{Lu}[\p{L} ]+[.!]$/u.test(joined)) return joined;
}

// Przy szyku „List zwrócono wczoraj” nie wystarcza sąsiedztwo wyrazów.
// „Na list zwrócono wczoraj uwagę” opisuje inną czynność.
function shortStage(doc) {
  const lines = doc.lines;
  const count = lines.length - (lines.at(-1) === "" ? 1 : 0);
  if (count < 1 || count > 2 || lines[0].length > 240) return;
  const next = count === 2 ? continuation(lines, 0) : "";
  if (count === 2 && next !== lines[1]) return;
  const line = lines[0].replace(/\p{Zs}/gu, " ");
  const sentence = count === 2 ? stageSentence(line, next) : line.trim();
  if (!sentence || !/^\p{Lu}[\p{L} ]+[.!]$/u.test(sentence)) return;
  const [first, second, ...tail] = sentence.slice(0,-1).toLowerCase().split(/ +/u);
  if (!tail.length || tail.length > 5 || tail.some(w => /^(?:i|a|lub|oraz|ale|nie|się|uwagę|uwagi)$/u.test(w))) return;
  const [object, verb] = parcel.test(first) ? [first, second] : [second, first];
  if (parcel.test(object)) return { object, verb, detail: tail.join(" ") };
}

function pairReturn(doc, other) {
  if (doc.extra.has("ETAP") || other.extra.get("ETAP")?.length !== 1) return;
  const a = shortStage(doc);
  if (a?.verb !== "zwrócono") return;
  const b = shortStage(other);
  if (b?.object !== a.object || b.detail !== a.detail ||
      !/^(?:nadano|wysłano|doręczono|dostarczono|odebrano)$/u.test(b.verb)) return;
  const row = /zwrócono/iu.test(doc.lines[0]) ? 0 : 1;
  const m = doc.lines[row].match(/zwrócono/iu);
  const location = { line: row + 1, column: [...doc.lines[row].slice(0, m.index)].length + 1, frag: m[0] };
  doc.extra.set("ETAP", [{ id: "ETAP", key: "zwrot", location }]);
}

// Sposób występuje po czasowniku lub po czasowniku i nazwie przesyłki.
function modeLocation(rows, verb, mode) {
  for (const line of [verb.line, verb.line + 1]) {
    const row = rows[line - 1];
    if (!row) return;
    const start = line === verb.line ? verb.column - 1 + verb.frag.length : 0;
    const tail = [...row].slice(start, start + 64).join("");
    const match = tail.match(/^[\p{Zs}\t]*(?:\p{L}+[\p{Zs}\t]+)?(osobiście|pocztą|kurierem)(?!\p{L})/iu);
    if (match?.[1].toLowerCase() === mode)
      return { line, column:start + [...match[0]].length - match[1].length + 1, frag:match[1] };
  }
}

function focusHints(plain, add) {
  for (const m of plain.matchAll(focus)) {
    // Liczba słownie i cyframi to to samo: „tylko 3 sztuki”, „tylko trzy sztuki”.
    const word = m[1]?.toLowerCase(), next = !word || counted.test(word) ? "#" : word;
    // „Dopiero po zapłacie” i „dopiero gdy zapłacisz” to ten sam warunek.
    if (!["wtedy", "gdy", "jeśli"].includes(next) && !(next === "po" && /^d/iu.test(m[0]))) add("ZAKRES-TYLKO", m.index, m[0], next);
  }
}

const listMark = /^\s*(?:[-*+•]|\d+[.)]|\p{L}\))\s+/u;
function readRequirement(item, lines, i, next, meaning) {
  const { location, key } = item;
  let start = i, stop = location.endLine ? i + 1 : i;
  const line = lines[i];
  if (line.length > 150) return;
  if (start === stop) {
    if (next && /^\p{Lu}/u.test(line) && !/[.!?]/u.test(line) && /^ *\p{Ll}/u.test(next)) {
      stop++;
    } else if (i && /^ *\p{Ll}/u.test(line) && /^\p{Lu}[^.!?]{0,149}$/u.test(lines[i-1]) &&
        continuation(lines, i-1) === line) {
      start--;
    }
  }
  if (lines[stop].length > 150) return;
  // Znacznik punktu listy („- ”, „1. ”, „a) ”) nie należy do treści wymogu.
  const mark = listMark.exec(lines[start])?.[0] ?? "";
  let first = lines[start].slice(mark.length), shift = [...mark].length;
  // Kilka zdań w jednym wierszu („Witamy. Klient musi złożyć wniosek.”): bierzemy zdanie ze słowem wymogu.
  if (start === stop) {
    const at = [...line].slice(0, item.location.column - 1).join("").length - mark.length;
    const ends = [...first.matchAll(/[.!?] +(?=\p{Lu})/gu)].map(m => m.index + m[0].length);
    const from = ends.filter(e => e <= at).at(-1) ?? 0, to = ends.find(e => e > at) ?? first.length;
    shift += [...first.slice(0, from)].length;
    first = first.slice(from, to).trimEnd();
  }
  const sentence = start === stop ? first : first + "\n" + lines[stop];
  const content = requirementContent(sentence, key);
  // „Klient musi podpisać umowę” nie dostaje klucza wymogu: siłę obowiązku nadal porównuje MODALNOSC.
  const duty = content ? null : obligationContent(sentence, key) ?? permissionContent(sentence, key);
  if (!content && !duty) return;
  // Inna czynność nie dostaje klucza wymogu: zmianę słowa wymogu nadal rozstrzyga MODALNOSC jak dotąd.
  if (content && !looseRequirement(content)) item.requirement = "wymóg:" + content;
  const place = { line: start + 1, column: shift + 1, frag: sentence };
  if (start !== stop) place.endLine = stop + 1;
  const context = duty ? duty.context : commonRequirement(content) ? "wymóg" : key;
  const found = { id: "TRESC-WYMOGU", context, value: content ?? duty.content, location: place };
  if (duty?.permit) found.permit = duty.permit;
  if (looseRequirement(found.value)) found.loose = key.toLowerCase().replace(/\s+/gu, " ");
  meaning.push(found);
}

const fieldOf = m => Object.keys(m.groups).find(k => m.groups[k] !== undefined);
function readingKey(id, m, text, next) {
  const rest = text.slice(m.index + m[0].length);
  if (id === "MIARA" && next && periodPhrase.test(m[0]) && !rest.trim() && extendsPeriod(next)) return;
  // „OK.” na końcu zdania to potoczna zgoda, a nie skrót od „około”.
  if (id === "GRANICA" && m[0] === "OK.") return;
  // „Bez mała” znaczy „prawie” i czyta je approx.mjs.
  if (id === "NEGACJA" && /^bez$/iu.test(m[0]) && /^[*_ ]+mała(?![\p{L}\p{N}_])/iu.test(m.input.slice(m.index + 3))) return;
  return id === "MODALNOSC" && /^może$/iu.test(m[0]) && /^ +uda +(?:się|mi się|nam się)(?!\p{L})/iu.test(rest)
    ? "być może" : keyOf(id, m[0]);
}

// Treść warunku porównujemy z liczbami, miarami i granicami w jednym zapisie. „Jeśli przyjdzie dwadzieścia osób”
// i „jeśli przyjdzie 20 osób” to ten sam warunek. Zmianę samej wartości pokazuje jej własny sygnał.
const amounts = new Set(["KWOTA", "MIARA", "PROCENT", "GODZINA", "LICZBA", "DATA"]);
function plainValues(raw) {
  const text = plainLimits(raw).replace(/(?<=(?<![\p{L}\p{N}_])(?:o|godz\.|godzinie|godziny) +(?:[01]?\d|2[0-3]))\.(?=[0-5]\d(?![\p{N}.,]))(?! *(?:zł|%|proc))/giu, ":");
  const list = Array.from(text.matchAll(pattern), m => ({ m, id: fieldOf(m) })).filter(x => amounts.has(x.id))
    .map(({ m, id }) => ({ id, at: m.index, size: m[0].length, key: readingKey(id, m, text, "") }))
    .concat(strictMeasures(text), wordHint.test(text) ? wordValues(text, measuredWords, wordAmount) : [])
    .sort((a, b) => a.at - b.at || b.size - a.size);
  let out = "", last = 0;
  for (const { id, at, size, key } of list) {
    if (at < last || key === undefined) continue;
    // „Trwa rok” i „trwa 12 miesięcy”: wzorzec okresu obejmuje czasownik, który należy do treści.
    // Okres bez przyimka czytamy jak „przez”: „jeśli czekasz godzinę” to „jeśli czekasz przez godzinę”.
    const part = id === "MIARA" ? text.slice(at, at + size) : "";
    const verb = periodPhrase.test(part) ? part.match(/^\p{L}+/u)[0] + " " : barePhrase.test(part) ? "przez " : "";
    out += text.slice(last, at) + verb + "‹" + ((id === "MIARA" && duration(key)) || key) + "›";
    last = at + size;
    if (text[last] === "." && /(?:proc|godz|min|sek|tyg|mies|szt)$/iu.test(text.slice(at, last))) last++;
  }
  return (out + text.slice(last)).replace(/(?<=(?:trwa|potrwa|obowiązuje|trwał[aoy]?|potrwał[aoy]?) +)przez +(?=‹)/giu, "");
}

// Czytaj wiersz tak, jak po usunięciu pewnych wyróżnień, ale pokaż zapis wraz ze
// znacznikami. Gwiazdki i podkreślniki poza wyróżnieniem zostają dosłowne.
function markedValues(line, next, glossary, consumed, lines, i, loose) {
  const closing = loose?.get(i+1);
  const left = unmarkStyle(line,glossary,true,loose?.get(i)), right = unmarkStyle(next,glossary,true,closing);
  if (!left && !right) return [];
  const text = left?.text ?? line, tail = right?.text ?? next;
  const boundary = (view,n) => view?.offsets[n] ?? n;
  const stop = (view,n) => view && n === view.text.length ? view.offsets.length : boundary(view,n);
  const values = [];
  let start = 0;
  while (left && start < text.length && left.offsets[start] < consumed) start++;
  const wrap = wrappedPhrase(text,tail,left ? start : consumed,lines,i);
  // Odczyt zgodny z zapisem dosłownym zostaje w zwykłym przebiegu.
  let direct;
  // Przy wyróżnieniu złożonym kilka zakresów zaczyna się albo kończy w tym samym miejscu.
  const starts = new Map(), ends = new Map();
  for (const span of left?.spans ?? []) {
    starts.set(span.start,[...starts.get(span.start) ?? [],span]);
    ends.set(span.end,[...ends.get(span.end) ?? [],span]);
  }
  const opened = (first,last) => Math.min(first,...(starts.get(first) ?? []).filter(s=>s.end < last).map(s=>s.open));
  for (const m of text.matchAll(pattern)) {
    if (!left || (wrap && m.index >= wrap.at)) break;
    const first = boundary(left,m.index);
    if (first < consumed) continue;
    direct ??= new Map(Array.from(line.matchAll(pattern),x=>[x.index,x]));
    const id = fieldOf(m), same = direct.get(first);
    if (same?.[0] === m[0] && fieldOf(same) === id) continue;
    // „Od **03.2026 r.**”: przyimek należy do miesiąca.
    if (id === "GRANICA" && /^(?:od|do)$/iu.test(m[0]) && startsWithDigitalMonth(text.slice(m.index + 2).trimStart())) continue;
    const key = readingKey(id,m,text,tail);
    if (key === undefined) continue;
    const last = left.offsets[m.index+m[0].length-1]+1;
    // Znaczniki należą do zapisu tylko wtedy, gdy wyróżnienie obejmuje część wartości.
    const end = Math.max(last,...(ends.get(last) ?? []).filter(s=>s.start > first).map(s=>s.close));
    values.push({id,at:opened(first,last),stop:end,key});
  }
  if (wrap?.end) {
    const first = boundary(left,wrap.at);
    let end = stop(right,wrap.end);
    // Znacznik zamykający wyróżnienie przełamane między wierszami nie należy do zapisu.
    for (const mark of closing ?? []) if (mark.index + mark.width === end) end = mark.index;
    const raw = wrappedPhrase(line,next,consumed,lines,i);
    if (raw?.id !== wrap.id || raw.key !== wrap.key || raw.at !== first || raw.end !== end)
      values.push({...wrap,at:opened(first,Infinity),end,stop:line.length});
  } else if (wrap) {
    // „Do” lub „kiedy” na końcu wiersza wiąże wartość z następnego wiersza także wtedy, gdy ją wyróżniono.
    const first = boundary(left,wrap.at), raw = wrappedPhrase(line,next,consumed,lines,i);
    if (raw?.id !== wrap.id || raw.key !== wrap.key || raw.at !== first || raw.end)
      values.push({...wrap,at:first,stop:boundary(left,text.trimEnd().length-1)+1});
  }
  return values;
}

// Uzupełnij tylko pominięte określenia możliwości. Odstępy w miejscu
// znaczników nie mogą zmienić odczytu dat, kwot ani jednostek.
function markedAbilities(line, next, rows, i, found) {
  // Odczyt z wyróżnieniem może zaczynać się od znacznika.
  const seen = new Set(found.filter(x=>x.id === "MODALNOSC").flatMap(x=>[x.at,x.at+x.raw.match(/^[*_]*/u)[0].length]));
  const joined = next ? line + " " + next.replace(/\p{Zs}/gu, " ") : line;
  for (const m of joined.matchAll(abilityMarker)) {
    let at = m.index;
    if (at >= line.length) break;
    if (seen.has(at)) continue;
    let stop = at + m[0].length;
    if (m[0].includes(" ")) {
      // Gdy każde słowo ma własne wyróżnienie, pokaż obie pary znaków.
      const last = stop > line.length ? rows[i+1] : rows[i];
      const offset = stop > line.length ? stop - line.length - 1 : stop;
      const open = rows[i].slice(Math.max(0,at-2),at).match(/[*_]+$/u)?.[0];
      const close = last.slice(offset,offset+2).match(/^[*_]+/u)?.[0];
      if (open && rows[i].startsWith(open,at+m[0].indexOf(" "))) at -= open.length;
      if (close && last.slice(0,offset-"możliwość".length).endsWith(close)) stop += close.length;
    }
    const end = Math.max(0,stop - line.length - 1);
    const raw = rows[i].slice(at,stop);
    found.push({id:"MODALNOSC", at, raw, key:keyOf("MODALNOSC",m[0]), end});
  }
}

// Położenie wartości w wierszu po usunięciu wyróżnień.
function cleanTokens(tokens, { text, offsets }) {
  const index = place => {
    let low = 0, high = text.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (offsets[middle] < place) low = middle + 1;
      else high = middle;
    }
    return low;
  };
  return tokens.map(token => {
    const at = index(token.at);
    return { ...token, at, size: index(token.at + token.size) - at };
  });
}

// Oryginalny zapis znaków, które zostały w zdaniu.
function cleanSource({ text, line, offsets }) {
  if (!offsets) return line;
  let source = "";
  for (let n = 0; n < text.length; n++) source += line[offsets[n]];
  return source;
}

// Porównanie czyta fragment bez wyróżnień. Raport pokazuje zapis z dokumentu.
const verbatim = new WeakMap();

// Kolumna zdania bez wyróżnień wskazuje ten sam znak w oryginale. Wiersze łączy jeden znak.
// Fragment obejmuje wyróżnienie, które zaczyna się i kończy w jego granicach.
function originPlace(parts, following, carried) {
  const rows = following ? [...parts, following] : parts, kept = rows.map(cleanSource);
  const clean = parts.map(x => x.text).join(" "), source = parts.map(x => x.line).join("\n");
  const bases = [];
  for (let n = 0, base = 0; n < parts.length; base += parts[n++].line.length + 1) bases.push(base);
  return location => {
    let at = 0, first = 0;
    for (let n = 1; n < location.column && at < clean.length; n++) at += clean.codePointAt(at) > 0xFFFF ? 2 : 1;
    while (first < parts.length - 1 && at > parts[first].text.length) at -= parts[first++].text.length + 1;
    const column = index => carried ? [...parts[first].line.slice(0, index)].length + 1
      : [...source.slice(0, bases[first] + index)].length + 1;
    const origin = ({ text, line, offsets }, index) => index >= text.length ? line.length : offsets ? offsets[index] : index;
    let start = origin(parts[first], at);
    location.column = column(start);
    const segments = typeof location.frag === "string" ? location.frag.split("\n") : [];
    if (carried) {
      location.line = parts[first].index + 1;
      if (segments.length > 1) location.endLine ??= location.line + segments.length - 1;
    }
    if (!segments[0] || !segments.at(-1) || first + segments.length > rows.length) return;
    const pieces = [];
    for (let n = 0, begin = at; n < segments.length; n++, begin = 0) {
      const row = rows[first + n], stop = begin + segments[n].length, last = n === segments.length - 1;
      if (kept[first + n].slice(begin, stop) !== segments[n] || (!last && stop !== row.text.length)) return;
      const inner = n ? 0 : origin(row, begin), outer = last ? origin(row, stop - 1) + 1 : row.line.length;
      let from = inner, to = outer;
      // Zagnieżdżone wyróżnienia mają wspólny początek i koniec treści.
      for (const span of row.spans ?? []) {
        if (!n && span.start === inner && (!last || span.close <= outer)) from = Math.min(from, span.open);
        if (last && span.end === outer && (n || span.open >= inner)) to = Math.max(to, span.close);
      }
      if (!n) start = from;
      pieces.push(row.line.slice(from, to));
    }
    const frag = pieces.join("\n");
    if (frag !== location.frag) verbatim.set(location, { column: column(start), frag });
  };
}

// Każde położenie przeliczamy raz. Bez funkcji place tylko je zapamiętujemy.
function originalColumns(roots, row, fixed, place) {
  const seen = new Set();
  const visit = value => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (typeof value.line === "number" && typeof value.column === "number") {
      if (place && value.line === row && !fixed.has(value)) place(value);
      fixed.add(value);
    } else for (const inner of value instanceof Map ? value.values() : Object.values(value)) visit(inner);
  };
  visit(roots);
}

// Po porównaniu fragmenty wracają do zapisu z dokumentu.
function restoreVerbatim(root) {
  const seen = new Set();
  const visit = value => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    const original = verbatim.get(value);
    if (original) Object.assign(value, original);
    else for (const inner of value instanceof Map ? value.values() : Object.values(value)) visit(inner);
  };
  visit(root);
}

// Z każdej warstwy bierzemy tylko nowo zasłonięte fragmenty, z oryginalną pisownią.
function extract(text, morph, places, glossary, markdown) {
  const rows = text.split(/\r?\n/);
  const items = [], extra = new Map(), events = [], skipped = [], meaning = [];
  const code = maskCode(rows, () => {});
  const prose = proseLines(code);
  const unquoted = protectQuotes(prose, true), grouped = unquoted.map(groupedNumbers);
  const plain = unquoted.map((line, i) => grouped[i].reduce((row, { at, raw }) =>
    row.slice(0, at) + "\uFFFC".repeat(raw.length) + row.slice(at + raw.length), line));
  const split = markdown ? splitMarks(plain,glossary) : null;
  const loose = markdown ? looseMarks(plain,glossary) : null;
  const words = markdown ? plain.map((line,i) => maskMarks(padStyle(line,glossary),split.get(i))) : plain;
  const openings = text.length <= 2400 ? { byName:new Map(), lines:markdown ? rows.map((row,i) => plain[i] === row ? words[i] : row) : rows } : null;
  const references = trackReferences(), circumstances = [], opposites = [], numbers = [];
  let consumed = 0, conditionEnd = -1, pending, stageTail, carry = [];
  const fixed = new WeakSet();
  for (const [i, line] of rows.entries()) {
    const found = [];
    function add(id, at, raw, key = raw, word, use) {
      found.push({ id, at, raw, key, word, use });
    }
    function protectedParts(input, masked, id) {
      if (masked === input) return;
      const literal = raw => id === "CYTAT" ? quoteKey(raw) : raw;
      if (!masked) return add(id, 0, input, literal(input));
      for (const m of masked.matchAll(/\uFFFC+/g)) {
        const part = input.slice(m.index, m.index + m[0].length);
        if (part === m[0]) continue;
        const raw = line.slice(m.index, m.index + m[0].length);
        if (id === "ADRES") for (const x of addressParts(line, m.index, raw)) add(id, x.at, x.raw, addressKey(x.raw));
        else add(id, m.index, raw, literal(raw));
      }
    }
    protectedParts(line, code[i], "KOD");
    protectedParts(code[i], prose[i], /^ {0,3}>/.test(code[i]) ? "CYTAT" : "ADRES");
    protectedParts(prose[i], unquoted[i], "CYTAT");
    for (const { at, raw, key } of grouped[i]) add("LICZBA", at, line.slice(at, at + raw.length), key);
    for (const { at, raw } of bareAddresses(plain[i], line)) add("ADRES", at, raw, addressKey(raw));
    const normalized = plain[i].replace(/[\p{Zs}\t]/gu, " ");
    const next = continuation(plain, i);
    const scan = words[i] === plain[i] ? normalized : words[i].replace(/[\p{Zs}\t]/gu, " ");
    const tail = next ? words[i+1].slice(0,next.length) : "";
    const values = scan !== normalized || tail !== next || (markdown && /[*_]/u.test(normalized + next))
      ? markedValues(normalized,next,glossary,consumed,plain,i,loose) : [];
    const wrapped = values.at(-1)?.end !== undefined ? values.pop() : wrappedPhrase(normalized, next, consumed, plain, i);
    for (const {id,at,stop,key} of values) add(id,at,line.slice(at,stop),key);
    let valueIndex = 0;
    if (wrapped) found.push({ ...wrapped, raw: line.slice(wrapped.at, wrapped.end ? line.length : wrapped.stop ?? normalized.trimEnd().length) });
    // Kwota słowna, np. „sto złotych netto”, wchodzi do porównania jak „100 zł netto”, chyba że należy do innego sygnału.
    const direct = Array.from(normalized.matchAll(pattern));
    // Czasownik rządzący przyimkiem „od” albo „do” z początku wiersza może stać w poprzednim wierszu akapitu.
    const ending = () => i > 0 && continuation(plain, i - 1) ? plain[i - 1].slice(-60).replace(/[\p{Zs}\t]/gu, " ") + " " : "";
    const prior = /^ *(?:[^ ]+ +){0,3}(?:od|do) /iu.test(normalized) ? ending() : "";
    // „Do roku” w jednym wierszu albo z „do” na końcu poprzedniego: granica stoi przy „do”, a miara przy jednostce.
    const whole = next ? normalized.trimEnd() + " " + next.trimStart().replace(/\p{Zs}/gu, " ") : normalized;
    const bare = bareLimits(whole, prior, normalized.trimEnd().length)
      .flatMap(x => [{ id: "GRANICA", key: "do", at: x.at, size: 2 }, { id: "MIARA", key: x.key, at: x.unit, size: x.size }])
      .concat(yearLimits(normalized), halfMeasures(normalized), onePeriods(normalized));
    const indent = normalized.length - normalized.trimStart().length;
    if (i > 0 && consumed <= indent && bareHint.test(normalized.slice(indent, indent + 12)) && continuation(plain, i - 1)) {
      const head = /(?<![\p{L}\p{N}_])do *$/iu.exec(plain[i - 1].replace(/[\p{Zs}\t]/gu, " "));
      const hung = head && bareLimits("do " + whole.slice(indent), head.input.slice(0, head.index), 3 + normalized.trimEnd().length - indent).find(x => x.at === 0);
      if (hung) bare.push({ id: "MIARA", key: hung.key, at: indent, size: hung.size });
    }
    const near = approximations(whole, normalized.trimEnd().length), bounds = limits(whole, normalized.trimEnd().length);
    const turned = new Set(bounds.map(x => x.skip));
    const days = weekdays(whole, normalized.trimEnd().length, opensWithDay(normalized) ? ending() : ""), sameList = days.filter(x => x.skip);
    near.push(...bounds, ...days.filter(x => !x.skip), ...monthEntries(whole, normalized.trimEnd().length, opensWithMonth(normalized) ? ending() : ""),
      ...dayParts(whole, normalized.trimEnd().length, opensWithPart(normalized) ? ending() : ""),
      ...clockEntries(whole, normalized.trimEnd().length, opensWithClock(normalized) ? ending() : ""));
    if (next) for (const m of openDates(whole, normalized)) near.push({ id: "DATA", key: keyOf("DATA", m[0]), at: m.index, size: m[0].length });
    // „10 lub więcej sztuk” to granica i miara „10 sztuk”.
    for (const x of bounds) {
      const m = x.amount && x.amount.matchAll(pattern).next().value;
      if (m?.index === 0 && m.groups.MIARA) near.push({ id: "MIARA", key: readingKey("MIARA", m, x.amount, ""), at: x.at, size: m[0].length + x.shift });
    }
    const amounts = wordHint.test(normalized) ? wordAmounts(normalized, measuredWords, wordAmount, prior) : [];
    if (hourWord.test(normalized)) {
      const head = ending(), end = normalized.trimEnd().length;
      if (head || next) for (const x of wordAmounts(head + whole, measuredWords, wordAmount)) {
        const at = x.at - head.length;
        if (x.id !== "GODZINA" || at < 0 || at >= end) continue;
        const old = amounts.findIndex(y => y.at === at);
        amounts.splice(old < 0 ? amounts.length : old, old < 0 ? 0 : 1, { ...x, at, size: Math.min(x.size, end - at) });
      }
    }
    const spoken = [...near.filter(x => !x.behind), ...amounts, ...strictMeasures(normalized), ...turns(normalized), ...agos(normalized), ...bare].filter(x => x.at >= consumed && !(wrapped && x.at + x.size > wrapped.at)
      && !values.some(v => v.at < x.at + x.size && v.stop > x.at) && !direct.some(m => m.index < x.at && m.index + m[0].length > x.at));
    for (const x of near) if (x.behind && x.at >= consumed && (x.at + x.size <= (wrapped?.at ?? line.length) || (x.id === "GRANICA" && x.at <= (wrapped?.at ?? line.length)))) add(x.id, x.at, line.slice(x.at, x.at + x.size), x.key);
    for (const x of spoken) add(x.id, x.at, line.slice(x.at, x.at + x.size), x.key, x.value, x.use);
    // „Do” na końcu wiersza przed liczbą słownie w następnym: granica jak w jednym wierszu.
    // To samo po „do jednego” na końcu wiersza przed jednostką i po „do” przed samą jednostką czasu.
    const hanging = next && /(?<![\p{L}\p{N}_])(?:od|do)(?: +jed(?:en|n(?:ego|ej|ą|a|o|emu|ym)))? *$/iu.exec(normalized);
    if (hanging && hanging.index >= consumed && (!wrapped || wrapped.at > hanging.index)) {
      const size = hanging[0].trimEnd().length;
      const tail = normalized.slice(Math.max(0, hanging.index - 60), hanging.index + size);
      const joined = tail + " " + next.trimStart().replace(/\p{Zs}/gu, " ");
      const limit = (size > 2 || wordHint.test(next.slice(0, 40)) ? wordAmounts(joined, measuredWords, wordAmount) : [])
        .find(x => x.id === "GRANICA" && x.at === tail.length - size)
        ?? (size === 2 && bareLimits(joined).some(x => x.at === tail.length - 2) ? { key: "do" } : null);
      if (limit) add("GRANICA", hanging.index, line.slice(hanging.index, hanging.index + 2), limit.key);
    }
    for (const [k, m] of direct.entries()) {
      if (m.index < consumed || (wrapped && m.index >= wrapped.at)) continue;
      // „Od 03.2026 r.” to „od marca 2026 r.”: przyimek należy do miesiąca.
      if (m.groups.GRANICA && /^(?:od|do)$/iu.test(m[0]) && spoken.some(x => x.id === "TERMIN" && x.use && x.at === direct[k + 1]?.index)) continue;
      // „Zwrócił się do 3 firm”: przyimek przy czasowniku przed samą liczbą nie jest granicą, tak jak przed liczbą słownie.
      // Rok to co innego: „stosuje się do 2026 r.” wyznacza koniec okresu.
      if (m.groups.GRANICA && /^(?:od|do)$/iu.test(m[0]) && direct[k + 1]?.groups.LICZBA !== undefined
        && !(yearAfter.test(normalized.slice(direct[k + 1].index)) && applied.test(normalized.slice(0, m.index)))
        && !spoken.some(x => x.at <= direct[k + 1].index && direct[k + 1].index < x.at + x.size) && governed(m[0], prior + normalized.slice(0, m.index))
        && !(phoneUntil.test(normalized.slice(0, m.index)) && hourEnd.test(normalized.slice(direct[k + 1].index)))) continue;
      while (valueIndex < values.length && values[valueIndex].stop <= m.index) valueIndex++;
      if (valueIndex < values.length && m.index + m[0].length > values[valueIndex].at) continue;
      if (spoken.some(x => m.index >= x.at && m.index < x.at + x.size)) continue;
      if (turned.has(m.index) && m.groups.NEGACJA) continue;
      if (m.groups.WARUNEK && /^kiedy$/iu.test(m[0]) && askedWhen.test(normalized.slice(0, m.index))) continue;
      if (m.groups.TERMIN && sameList.some(x => m.index >= x.at && m.index < x.at + x.size)) continue;
      // „Od razu po awarii” to kolejność, a „od razu widać” ocena. Żadne z nich nie jest terminem.
      if (m.groups.TERMIN && /^od +razu$/iu.test(m[0]) && /^ +(?:po|widać|wiadomo)(?!\p{L})/iu.test(normalized.slice(m.index + m[0].length))) continue;
      const id = fieldOf(m), key = readingKey(id,m,normalized,next);
      if (key === undefined) continue;
      add(id, m.index, line.slice(m.index, m.index + m[0].length), key);
    }
    for (const m of whole.matchAll(laterWhen)) {
      if (m.index >= normalized.length) break;
      if (m.index < consumed || (wrapped && m.index >= wrapped.at) || direct.some(x => x.index === m.index)) continue;
      add("WARUNEK", m.index, line.slice(m.index, m.index + m[0].length), "kiedy");
    }
    for (const m of whole.matchAll(asWhen)) {
      if (m.index >= normalized.length) break;
      if (m.index < consumed || (wrapped && m.index >= wrapped.at) || direct.some(x => x.index === m.index)) continue;
      add("WARUNEK", m.index, line.slice(m.index, m.index + m[0].length), "kiedy");
    }
    for (const m of whole.matchAll(pastWhen)) {
      if (m.index >= normalized.length) break;
      // „Wyszło, jak wyszło” nie mówi o czasie.
      const said = whole.slice(0, m.index).match(/(\p{L}+)[^\p{L}]*$/u)?.[1], then = whole.slice(m.index + 3).match(/^ +(\p{L}+)/u)?.[1];
      if (said && then && said.toLowerCase() === then.toLowerCase()) continue;
      if (m.index < consumed || (wrapped && m.index >= wrapped.at) || direct.some(x => x.index === m.index) || found.some(x => x.id === "WARUNEK" && x.at === m.index)) continue;
      add("WARUNEK", m.index, line.slice(m.index, m.index + m[0].length), "kiedy");
    }
    // „Tylko wtedy, kiedy” to jeden warunek, tak jak „tylko wtedy, gdy”.
    for (const m of normalized.matchAll(onlyWhen)) {
      const at = m.index + m[0].length - 5;
      const only = found.findIndex(x => x.id === "WARUNEK" && x.at === m.index), when = found.findIndex(x => x.id === "WARUNEK" && x.at === at);
      if (only < 0 || when < 0) continue;
      found[only] = { ...found[only], raw: line.slice(m.index, at + 5), key: keyOf("WARUNEK", m[0].slice(0, -5) + "gdy") };
      found.splice(when, 1);
    }
    if (scan !== normalized || tail !== next)
      markedAbilities(scan, tail, rows, i, found);
    consumed = wrapped?.end ?? 0;
    const localHint = (id, at, raw, key) => add(id, at, line.slice(at, at + raw.length), key);
    focusHints(normalized, localHint);
    const joined = next === plain[i+1] && stageSentence(normalized, next);
    if (stageTail) {
      found.push(...stageTail);
      stageTail = undefined;
    } else if (joined) {
      // Zachowaj pierwotne współrzędne słów. Druga część trafi do następnego wiersza.
      const cut = normalized.trim().length;
      stageTail = [];
      for (const {start: offset, end} of sentencesOf(joined)) {
        const sentence = joined.slice(offset, end);
        stages(sentence, (id, index, raw, key) => {
          const start = offset + index;
          const second = start > cut;
          const row = second ? next : normalized;
          const at = (second ? start - cut - 1 : start) + row.length - row.trimStart().length;
          (second ? stageTail : found).push({ id, at, raw, key, context: sentence.trim() });
        });
      }
    } else stages(normalized, localHint);
    found.sort((a, b) => a.at - b.at);
    recognizeTimes(normalized, found, plain, i);
    const tokens = [];
    let previous = 0, column = 1;
    // Zdanie względne po przecinku („podmiotom, które działają poza UE”) przechodzi razem z wyrazem, który określa.
    const relatives = [...line.matchAll(/(?<=, )(?:\p{L}{1,3} )?któr\p{L}*(?!\p{L})[^,;!?]*?(?=[,;!?]|\.(?: |$)|$)/gu)];
    for (const { id, at, raw, key, end, context, word, use } of found) {
      while (previous < at) {
        previous += line.codePointAt(previous) > 0xFFFF ? 2 : 1;
        column++;
      }
      const frag = raw.length > 100 ? [...raw.slice(0, 192)].slice(0, 96).join("") + "…" : raw;
      const location = { line: i + 1, column, frag };
      if (end) {
        location.endLine = i + 2;
        location.frag += "\n" + rows[i+1].slice(0, end);
      }
      const item = { id, key, location };
      const relative = relatives.find(m => m.index <= at && at < m.index + m[0].length);
      if (relative) item.clause = relative[0].toLowerCase();
      if (context) item.context = context;
      if (word) item.word = word;
      if (use) item.use = use;
      if (id === "MODALNOSC") readRequirement(item, plain, i, next, meaning);
      if (id === "KWOTA") {
        // Krótkie oznaczenia w cennikach, np. „A kosztuje 80 zł, B 90 zł”.
        const prefix = normalized.slice(Math.max(0, at - 48), at);
        const label = prefix.match(/(?<![\p{L}\p{N}_-])(\p{Lu})(?: +kosztuje +| *[:–-] *| +)$/u);
        if (label && (label.index || at === prefix.length)) {
          const start = at - label[0].length;
          const part = line.slice(start, at);
          item.price = { label: label[1], location: {
            ...location, column: column - [...part].length, frag: part + location.frag,
          } };
        }
      }
      const hint = id === "ETAP" || id === "ZAKRES-TYLKO";
      if (hint) {
        if (!extra.has(id)) extra.set(id, []);
        extra.get(id).push(item);
      } else items.push(item);
      tokens.push({ item, at, size: raw.length, extra: hint });
    }
    // Polecenie bez słowa obowiązku, np. „Podpisz umowę.”, ma tę samą treść co „trzeba podpisać umowę”.
    // Każde zdanie wiersza osobno: „Witamy. Podpisz umowę.”
    const mark = listMark.exec(plain[i])?.[0] ?? "", body = plain[i].slice(mark.length);
    let from = 0;
    for (const end of [...[...body.matchAll(/[.!?] +(?=\p{Lu})/gu)].map(m => m.index + m[0].length), body.length]) {
      const frag = body.slice(from, end).trimEnd(), order = orderContent(frag);
      if (order) meaning.push({ id: "TRESC-WYMOGU", context: "wymóg", value: order, order: true, location: { line: i + 1, column: [...mark].length + [...body.slice(0, from)].length + 1, frag } });
      from = end;
    }
    // Zdania czytamy bez pewnych wyróżnień. Wartości zachowują położenie z oryginału.
    const view = markdown && /[*_]/u.test(normalized) ? unmarkStyle(normalized,glossary,true,loose?.get(i)) : undefined;
    const nextView = markdown && /[*_]/u.test(next) ? unmarkStyle(next,glossary,true,loose?.get(i+1)) : undefined;
    const sentence = view?.text ?? normalized, after = nextView?.text ?? next;
    const part = { text: sentence, line, index: i, offsets: view?.offsets, spans: view?.spans, tokens: view ? cleanTokens(tokens,view) : tokens };
    if (!pending && !carry.length && i !== conditionEnd && next && next === plain[i+1] &&
        (splitTransfer(sentence,after,plain[i+2]) || wrappedSignature(sentence,after))) {
      pending = part;
      continue;
    }
    // Niedokończone zdanie czytamy razem z dalszym ciągiem z następnego wiersza.
    const lead = sentence.length - sentence.trimStart().length, close = sentence.trimEnd().length;
    let cut = pending || i === conditionEnd || !next ? -1 : softBreak(sentence, after, plain, i);
    if (cut >= 0 && carry.reduce((n,x) => n + x.text.length + 1, close - cut) > 420) cut = -1;
    if (cut >= 0 && cut <= lead) {
      carry.push(slicePart(part, cut, close));
      continue;
    }
    const carried = carry.length > 0;
    const own = carried ? slicePart(part, lead, cut < 0 ? close : cut)
      : cut < 0 ? part : { ...part, text: sentence.slice(0, cut), tokens: part.tokens.filter(t => t.at < cut) };
    const parts = pending ? [pending, part] : [...carry, own];
    const prefix = pending ? pending.text + " " : "";
    const input = parts.map(x => x.text).join(" ");
    const source = parts.map(cleanSource).join("\n");
    const row = parts[0].index + 1;
    const marks = [];
    for (let n = 0, base = 0; n < parts.length; base += parts[n++].text.length + 1)
      for (const t of parts[n].tokens) marks.push(base ? { ...t, at: t.at + base } : t);
    pending = undefined;
    carry = cut < 0 ? [] : [slicePart(part, cut, close)];
    const lineEnd = input.trimEnd().length;
    const partAt = at => {
      let n = 0;
      while (n < parts.length - 1 && at > parts[n].text.length) at -= parts[n++].text.length + 1;
      return n;
    };
    const moved = (nextView || carried || parts.some(x => x.offsets)) && [];
    const before = moved && [events.length, skipped.length, meaning.length, circumstances.length, references.records.length];
    readEvents(input, source, row, marks, events, skipped, (raw, location, entry, fields, end) => {
      if (moved) moved.push(location);
      if (prefix) {
        location.endLine = i + 1;
        if (entry) entry.role = location;
      } else if (carried) {
        const last = partAt(end - 1);
        if (last !== partAt(end - raw.length)) location.endLine = parts[last].index + 1;
      }
      references.read(raw,location,entry);
      if (entry?.when) entry.whenKey = plainValues(entry.when).replace(/ +/g, " ");
      const following = end === lineEnd && cut < 0 ? after : "";
      const trailing = following ? source.slice(end) : "";
      const opening = prefix || carried || view || scan === normalized ? raw : scan.slice(end - raw.length, end).trim();
      readOpening(opening, location, following && (nextView ? after : tail), openings?.byName, meaning, trailing, following);
      readOpposites(raw, location, opposites);
      readNumerals(raw, location, numbers, measuredWords, wordAmount);
      if (raw.length>420) return;
      const frame = circumstance(raw,location,fields,lookup);
      if(frame) circumstances.push(frame);
      const original = source.slice(end - raw.length, end);
      if (!entry && !raw.includes("\uFFFC")) decisionActor(raw,meaning,location,following,trailing);
      const known = meaning.length;
      readMeaning(raw, location, entry, meaning, original, following, trailing, oneUnit);
      if (!raw.includes("\uFFFC")) readPeriodRelations(input, end - raw.length, end, marks, meaning, location, known);
      if (i === conditionEnd) {
        conditionEnd = -1;
        return;
      }
      if (!entry?.when && !raw.includes("\uFFFC")) {
        const joined = wrappedCondition(raw, following);
        if (joined) {
          conditionEnd = i + 1;
          readLogic(joined.text, { ...location, endLine: i+2, frag: original + "\n" + joined.tail }, meaning, plainValues);
        } else readLogic(raw, location, meaning, plainValues);
      }
    }, morph);
    if (moved) {
      originalColumns(marks.map(t => t.item), row, fixed);
      originalColumns([moved, events.slice(before[0]), skipped.slice(before[1]), meaning.slice(before[2]),
        circumstances.slice(before[3]), references.records.slice(before[4]), openings?.byName], row, fixed,
        originPlace(parts, cut < 0 && next && { text: after, line: next, offsets: nextView?.offsets, spans: nextView?.spans }, carried));
    } else if (cut >= 0 && openings) originalColumns([openings.byName], row, fixed);
  }
  if (skipped.length) {
    const marked = new Set(items.map(x => x.location.line));
    for (const x of extra.get("ZAKRES-TYLKO") ?? []) marked.add(x.location.line);
    let remaining = 0;
    for (const place of skipped) {
      const n = place.line;
      const event = !marked.has(n) && !marked.has(n+1) && wrappedTransfer(plain, n-1, place, morph);
      if (event) events.push(event);
      else skipped[remaining++] = place;
    }
    if (remaining < skipped.length) events.sort((a,b) => a.location.line - b.location.line);
    skipped.length = remaining;
  }
  const cards = offerCards(rows,glossary,places,markdown);
  return { rows, cards, lines:plain, openings, items, extra, events, skipped, meaning, opposites, numbers, circumstances, references:references.records, registry:register(plain,rows,places,cards) };
}

// Pozycje są ułożone od końca. Każdą zużytą pozycję zdejmujemy tylko raz,
// również gdy ta sama wartość pojawia się wielokrotnie w długim zestawieniu.
function nextDistance(items) {
  const positions = new Map();
  for (let i = items.length - 1; i >= 0; i--) {
    const key = items[i].key;
    if (!positions.has(key)) positions.set(key, []);
    positions.get(key).push(i);
  }
  return (start, key) => {
    const queue = positions.get(key);
    if (!queue) return Infinity;
    while (queue.length && queue.at(-1) <= start) queue.pop();
    return queue.length ? queue.at(-1) - start : Infinity;
  };
}

function compare(id, left, right, changes) {
  let a = 0, b = 0, findLeft, findRight;
  while (a < left.length || b < right.length) {
    const old = left[a], next = right[b];
    if (old && next && old.key === next.key) { a++; b++; continue; }
    let removed = Infinity, added = Infinity;
    const alignedNext = left.length - a === right.length - b && left[a + 1]?.key === right[b + 1]?.key;
    if (old && next && !alignedNext) {
      findLeft ??= nextDistance(left);
      findRight ??= nextDistance(right);
      removed = findLeft(a, next.key);
      added = findRight(b, old.key);
    }
    const before = old && removed <= added ? left[a++].location : null;
    const after = next && added <= removed ? right[b++].location : null;
    changes.push({ id, before, after });
  }
}

// Tylko dwa kompletne cenniki o tym samym zbiorze unikatowych oznaczeń.
// W razie niejednoznaczności pozostaje zwykłe porównanie kolejności kwot.
function comparePrices(left, right, changes) {
  if (left.length < 2 || left.length !== right.length) return false;
  const byLabel = entries => new Map(entries.map(x => [x.price?.label, x]));
  const a = byLabel(left), b = byLabel(right);
  if (a.size !== left.length || b.size !== right.length || a.has(undefined)
      || left.some(x => !b.has(x.price.label))) return false;
  for (const [label, old] of a) {
    const next = b.get(label);
    if (old.key !== next.key)
      changes.push({ id: "CENA-POZYCJI", before: old.price.location, after: next.price.location });
  }
  return true;
}

// Numer okresu i zwykła liczba, które zamieniły się miejscami, to zmiana szyku, a nie dwie zmiany liczb.
// Obie grupy porównujemy osobno, np. „w 2024 roku, w 3 kwartale” i „w 3 kwartale 2024 r.”.
// Wynik: true przy pełnej zgodności, para list z tą grupą, która się różni, albo null, gdy różnią się obie.
const isTurn = x => x.key.startsWith("nr");
function turnParts(left, right) {
  const both = [...left, ...right];
  if (!both.some(isTurn) || both.every(isTurn)) return null;
  const [turns, rest] = [true, false].map(turn => [left, right].map(side => side.filter(x => isTurn(x) === turn)));
  const same = ([a, b]) => a.length === b.length && a.every((x, i) => x.key === b[i].key);
  return same(turns) ? same(rest) || rest : same(rest) ? turns : null;
}

// „Raport za maj wyślij do czerwca” i „do czerwca wyślij raport za maj”: przyimek mówi, do czego służy miesiąc.
// Zwraca drugą listę w kolejności pierwszej, jeśli terminy o tym samym przyimku nie zamieniły się miejscami.
function sameUse(left, right) {
  if (left.length < 2 || left.length !== right.length || left.every((x, i) => x.key === right[i].key)) return right;
  const use = x => x.use ?? "w", places = new Map(), last = new Map(), out = [];
  for (const [i, x] of right.entries()) {
    const sign = use(x) + " " + x.key;
    places.has(sign) ? places.get(sign).push(i) : places.set(sign, [i]);
  }
  for (const x of left) {
    const i = places.get(use(x) + " " + x.key)?.shift();
    if (i === undefined || i < (last.get(use(x)) ?? -1)) return right;
    last.set(use(x), i);
    out.push(right[i]);
  }
  return out;
}

function compareItems(left, right, changes, keys, stable, pairedConditions) {
  const count = changes.length;
  for (const id of new Set([...left, ...right].map(x => x.id))) {
    let a = left.filter(x => x.id === id), b = right.filter(x => x.id === id);
    if (id === "KWOTA" && comparePrices(a, b, changes)) continue;
    if (id === "TERMIN") b = sameUse(a, b).map((x, i) => a[i] && sameStart(a[i], x) ? { ...x, key: a[i].key } : x);
    const parts = id === "LICZBA" ? turnParts(a, b) : null;
    if (parts === true) continue;
    if (parts) [a, b] = parts;
    if (!stable || (pairedConditions && id === "WARUNEK") || (a.length < 2 && b.length < 2)) {
      compare(id, a, b, changes);
      continue;
    }
    // Zmiana jednego z powtarzanych słów nie może przesunąć alarmu na ostatnie
    // wystąpienie. Rozdziel porównanie w miejscu zgodnej pary w niezmienionym wierszu.
    let startA = 0, startB = 0, j = 0;
    for (let i = 0; i < a.length; i++) {
      const { line, column } = a[i].location;
      const target = stable[line];
      if (!target) continue;
      while (j < b.length && (b[j].location.line < target ||
        (b[j].location.line === target && b[j].location.column < column))) j++;
      if (b[j]?.location.line !== target || b[j].location.column !== column || b[j].key !== a[i].key) continue;
      if (i !== startA || j !== startB) compare(id, a.slice(startA, i), b.slice(startB, j), changes);
      startA = i + 1;
      startB = ++j;
    }
    compare(id, a.slice(startA), b.slice(startB), changes);
  }
  // Te same sygnały, ale w innej kolejności, np. „nie może” i „może nie”.
  if (changes.length === count || (left.some(x => x.id === "NEGACJA") && changes.slice(count).every(c => possibleParaphrase(c, keys)))) {
    // Miesiąc i czas trwania mogą wystąpić w dowolnym szyku. Obie wartości
    // porównaliśmy osobno, więc nie gubimy np. zmiany trzech dni na cztery. Miesiące i pory roku pomijamy.
    const role = x => (x.id === "MIARA" && /^(?:(?:adj:)?\d+|(?:cał|pełn)\p{L}+:\d+:)(?:dni|dzień|tydzień|tygodni)/u.test(x.key))
      || (x.id === "LICZBA" && /^nr\d+ (?:dzień|tydzień)(?: |$)/u.test(x.key)) ? "KALENDARZ" : x.id;
    // „Kilka dni” to luźne określenie: jego miejsce w zdaniu nie daje wskazówki o szyku.
    // „Przed 5 dniami” i „5 dni temu” mają słowo „temu” po różnych stronach miary, więc ono też nie daje takiej wskazówki.
    // Sygnały z tego samego zdania względnego po obu stronach przeszły razem z nim, więc nie mówią o szyku.
    const shared = new Set(left.map(x => x.clause).filter(c => c && right.some(y => y.clause === c)));
    const [a, b] = [left, right].map(side => side.filter(x => !shared.has(x.clause) && !/^-?kilk\p{L}+(?:\*\d+)?×/u.test(x.key) && !(x.id === "TERMIN" && (x.key === "temu" || isMonth(x.key) || isDayPart(x.key)))));
    const moved = a.findIndex((x, i) => role(x) !== role(b[i]));
    if (moved >= 0) changes.push({ id: "KOLEJNOSC", before: a[moved].location, after: b[moved].location });
  }
}

// Wskazówka o szyku, bez rozstrzygania znaczenia. Wyłącznie krótkie pary
// z unikalnymi zestawami słów. Zachowujemy liczebność powtórzonych wyrazów.
function sentenceOrder(a, b) {
  function signatures(lines) {
    if (lines.length > 12 || lines.join(" ").length > 2400 || lines.some(s => /[|\uFFFC]/u.test(s))) return;
    const text = lines.join(" ").normalize("NFC").toLowerCase();
    const parts = sentencesOf(text);
    if (parts.length < 2 || parts.length > 12) return;
    const result = [];
    for (const {start,end} of parts) {
      const words = text.slice(start,end).match(/[\p{L}\p{M}\d]+/gu);
      if (!words || words.length < 3) return;
      result.push(words.sort().join(" "));
    }
    if (new Set(result).size === result.length) return result;
  }
  const first = signatures(a);
  if (!first) return;
  const second = signatures(b);
  if (!second || first.length !== second.length || !first.every(x => second.includes(x))) return;
  return first.map(x => second.indexOf(x) + 1);
}

// „Wpół do ósmej” porównujemy jako „7:30”, a „minus pięć” jako „-5”. Wynik wskazuje zapis autora.
// Zastrzeżenie przeniesione między człony wyliczenia w tym samym zdaniu.
function compareInlineScopes(rows, changes) {
  if (rows[0].length !== rows[1].length) return;
  const sentences = row => [...row.matchAll(/[^.!?]+(?:[.!?]+|$)/gu)].map(m => ({ index: m.index, text: m[0] }));
  for (let i = 0; i < rows[0].length; i++) {
    const [left, right] = [rows[0][i], rows[1][i]];
    if (left === right || changes.some(c => c.id === "ZAKRES-WYLICZENIA" && (c.before?.line === i + 1 || c.after?.line === i + 1))) continue;
    const a = sentences(left), b = sentences(right);
    if (a.length !== b.length) continue;
    for (let k = 0; k < a.length; k++) {
      if (a[k].text === b[k].text) continue;
      const hit = movedQualifier(a[k].text, b[k].text);
      if (!hit) continue;
      const place = (row, part, at) => ({ line: i + 1, column: [...row.slice(0, part.index + at.index)].length + 1, frag: at.frag });
      changes.push({ id: "ZAKRES-WYLICZENIA", before: place(left, a[k], hit.before), after: place(right, b[k], hit.after) });
    }
  }
}

export function audit(before, after, options = {}) {
  const { markdown = [], glossary, sources = [] } = options, styled = sources.map(x => x?.lines);
  // Miejsce złamania wiersza w akapicie nie zmienia treści, więc porównujemy całe akapity.
  const wraps = [before, after].map((text, n) => styled[n] ? { text, places: null } : unwrapText(text, markdown[n]));
  [before, after] = wraps.map(x => x.text);
  const sections = [0, 1].every(n => markdown[n] || styled[n]) ? sameSections(before, after, styled) : null;
  if (sections) {
    after = sections.text;
    if (styled[1]) options = { ...options, sources: [sources[0], { ...sources[1], lines: sections.places }] };
  }
  const styles = [before, after].map((text, n) => markdown[n] ? plainEmphasis(text, glossary) : { text, places: null });
  [before, after] = styles.map(x => x.text);
  const phrases = [plainPhrases(before, after), plainPhrases(after, before)];
  [before, after] = phrases.map(x => x.text);
  const signs = [plainSigns(before, after), plainSigns(after, before)], hours = signs.map(x => digitalHours(x.text));
  const { texts, listed } = plainRanges(hours[0].text, hours[1].text);
  const result = compareTexts(texts[0].text, texts[1].text, options);
  const restore = sides => { if (sides.some(x => x.places)) restoreText(result, sides.map(x => x.places)); };
  restore(texts);
  addRanges(result, listed);
  restore(hours);
  restore(signs);
  restore(phrases);
  restore(styles);
  if (sections) {
    restoreLines(result, sections.lines);
    result.sections = sections.moved;
  }
  restoreWraps(result, wraps.map(x => x.places));
  return result;
}

function compareTexts(before, after, { events = false, morfeusz = false, glossary, sources = [], markdown = [] } = {}) {
  const morph = morfeusz === true ? morphology([before,after]) : morfeusz || null;
  const first = extract(before,morph,sources[0]?.lines,glossary,markdown[0]);
  const second = extract(after,morph,sources[1]?.lines,glossary,markdown[1]), changes = [];
  const keys = new Map([...first.items,...second.items].map(x => [x.location,x.requirement ?? x.key]));
  const match = alignEvents(first.events, second.events);
  const bound = new Set(), changedVerbs = new Set();
  const tables=compareTables(first,second,changes,bound,raw=>{
    const token=[...raw.matchAll(pattern)][0];
    // Komórka „sto złotych” ma tę samą wartość co „100 zł”.
    const spoken=wordAmounts(raw,null,wordAmount)[0];
    if(spoken?.at===0&&spoken.size===raw.length)return JSON.stringify([spoken.id,spoken.key]);
    const strict=strictMeasures(raw)[0];
    if(strict?.at===0&&strict.size===raw.length)return JSON.stringify([strict.id,strict.key]);
    if(!token||token[0]!==raw)return JSON.stringify(["literal",raw]);
    const id=Object.keys(token.groups).find(k=>token.groups[k]!==undefined);
    if(!["KWOTA","PROCENT","MIARA","GODZINA"].includes(id))return JSON.stringify(["literal",raw]);
    return JSON.stringify([id,keyOf(id,raw)]);
  });
  const joined = [first, second].map(doc => i => Boolean(continuation(doc.lines, i)));
  for (const [a, b] of match.pairs) {
    for (const id of changedFields(a, b)) {
      if (id === "CZYNNOSC") changedVerbs.add([a.location.line, a.verb, b.location.line, b.verb].join(":"));
      const field = id === "ROLE" ? "role" : "location";
      changes.push({ id, before: a[field], after: b[field] });
    }
    for (const field of ["fields", "conditions"]) {
      for (const item of [...a[field], ...b[field]]) bound.add(item);
      compareItems(...settleOrder([first.rows, second.rows], [a[field], b[field]], joined), changes, keys);
    }
  }
  const possibleRecipient = possibleRecipientChange(match);
  if (possibleRecipient) changes.push(possibleRecipient);
  for (const [left, right] of recipientAsActor(first.lines, second.lines))
    if (!changes.some((c) => c.id === "ROLE" && c.before?.line === left.line && c.after?.line === right.line))
      changes.push({ id: "ROLE", before: left, after: right });
  const onlyOneSide = !match.left.length || !match.right.length;
  if (match.pairs.length && onlyOneSide) {
    for (const e of match.left) changes.push({ id: "ZDARZENIE", before: e.location, after: null });
    for (const e of match.right) changes.push({ id: "ZDARZENIE", before: null, after: e.location });
  }
  pairReturn(first, second);
  pairReturn(second, first);
  let pairs = match.pairs.length;
  const ordinal = compareOrdinalScope(first, second, changes, markdown, glossary);
  if (ordinal) {
    pairs++;
    // Porównano już cały zapis odwołania, w tym słowo ograniczające zakres.
    for (const [i, doc] of [first, second].entries())
      for (const item of doc.items)
        if (item.location.line === ordinal[i] && item.id === "WARUNEK" && /^(?:tylko|wyłącznie|jedynie)$/iu.test(item.location.frag))
          bound.add(item);
  }
  for (const [id, hints] of first.extra) {
    if (id === "ZAKRES-TYLKO" && ordinal) continue;
    for (const [a, b, parcelPair] of alignHints(id, hints, second.extra.get(id) ?? [])) {
      pairs++;
      if (a.context && a.context === b.context && a.scope && b.scope) {
        for (const item of [...a.scope, ...b.scope]) bound.add(item);
      }
      if (parcelPair?.sameReturn) continue;
      if (a.key === b.key) {
        if (parcelPair?.before && parcelPair.after && parcelPair.before !== parcelPair.after) {
          const left = modeLocation(first.rows, a.location, parcelPair.before);
          const right = modeLocation(second.rows, b.location, parcelPair.after);
          if (left && right) changes.push({id:"SPOSOB-PRZEKAZANIA", before:left, after:right});
        }
        continue;
      }
      const sameVerbChange = id === "ETAP" && changedVerbs.has(
        [a.location.line, a.location.frag, b.location.line, b.location.frag].join(":"));
      if (!sameVerbChange) changes.push({ id, before: a.location, after: b.location });
    }
  }
  const stable = first.lines.length >= 5 && second.lines.length >= 5
    ? unchangedLines(before, after, first.lines.length) : null;
  const prices = [[],[]];
  const terminology = glossary && compareGlossary(first.lines,second.lines,glossary,changes,[first.rows,second.rows],prices,markdown);
  const records = compareSignatureRecords(first, second, changes);
  for (const doc of [first, second]) dropCaptured(doc.numbers, doc.items);
  let remaining = [first,second].map((doc,i) => {
    const items = doc.items.filter(x => !bound.has(x) && !(records && x.id === "LICZBA"));
    return glossary ? joinPriceGroups(doc.rows,items,prices[i],value=>keyOf("KWOTA",value)) : items;
  });
  remaining = settleOrder([first.rows, second.rows], remaining, joined);
  const rhythms = readRhythms([first.rows, second.rows]);
  remaining = settleRhythms(rhythms, remaining, [first.numbers, second.numbers]);
  remaining = settleClocks([first.rows, second.rows], remaining);
  const boundaries = readBoundaries([first.rows, second.rows]);
  remaining = settleBoundaries(boundaries, remaining);
  for (const [i, words] of settledWords(boundaries).entries()) dropCaptured([first, second][i].numbers, words);
  remaining = settlePeriods([first.rows, second.rows], remaining, changes, rhythms?.spans);
  const forces = [];
  remaining = settleForces([first.rows, second.rows], remaining, forces);
  remaining = settleAbsences([first.rows, second.rows], remaining, forces);
  remaining = settleHidden([first.rows, second.rows], remaining, forces);
  remaining = settleLitotes([first.rows, second.rows], remaining, forces);
  remaining = settleRefusals([first.rows, second.rows], remaining, forces);
  remaining = settleClauses([first.rows, second.rows], remaining, forces);
  compareNumerals(first.numbers, second.numbers, remaining, changes, [first.rows, second.rows]);
  if (glossary && compareOffers([first.cards,second.cards],remaining,changes))
    remaining = [[],[]];
  else if (glossary && comparePriceList(remaining,prices,changes))
    remaining = remaining.map(rows => rows.filter(x => x.id !== "KWOTA"));
  const meanings = [first,second].map(doc => records ? doc.meaning.filter(x => x.id !== "PODMIOT") : doc.meaning);
  const pairedConditions = compareListScopes(first, second, changes, sources, markdown, glossary);
  let deadlineKeys;
  if (!compareWorkTimes([before,after],remaining,changes)) {
    deadlineKeys = compareDeadlines([before,after],remaining,changes,sources,meanings);
    if (!deadlineKeys) compareItems(remaining[0], remaining[1], changes, keys, stable, pairedConditions);
  }
  compareMeaning(...meanings, changes, first.openings, second.openings, [before, after], deadlineKeys, sources, morph);
  const mirrors = compareOpposites(first.opposites, second.opposites, changes);
  compareSources([first.rows, second.rows], changes);
  compareTopics([first.rows, second.rows], changes);
  compareTenses([first.rows, second.rows], changes);
  compareQuestions([first.rows, second.rows], changes);
  compareAsking([first.rows, second.rows], changes);
  compareLasting([first.rows, second.rows], changes);
  const requestSwaps = compareRequests([first.rows, second.rows], changes);
  compareRhythms(rhythms, changes, c => possibleParaphrase(c, keys));
  compareRanges(boundaries, changes);
  compareSides(boundaries, changes);
  compareSigners(first,second,changes);
  if (!records) compareDocumentSeries(first,second,changes);
  const equivalents=compareCircumstances(first.circumstances,second.circumstances,changes);
  const {uncertain,hints:referenceHints,redundant}=compareReferences(first.references,second.references,changes);
  const stages = compareRelations(first.lines,second.lines,morph,changes,uncertain);
  compareSwaps([first.rows, second.rows], changes);
  compareInlineScopes([first.rows, second.rows], changes);
  // Samo przesunięcie wyjątku przed lub za tę samą miarę nie zmienia dnia.
  if (changes.some(c => c.id === "KOLEJNOSC" || c.id === "WYJATEK") && [first, second].every(doc =>
      doc.items.length === 2 && doc.items.some(x => x.id === "WARUNEK") &&
      doc.items.some(x => x.id === "MIARA") && doc.rows.length <= 2 &&
      (doc.rows.length === 1 || continuation(doc.rows,0)))) {
    const [a,b] = [first,second].map(doc => doc.rows.join(" ").replace(/\p{Zs}/gu, " "));
    if (![a,b].some(s => /(?:[.!?].*\p{L}| (?:i|albo|lub|ale|oraz) )/iu.test(s)) && (movedDay(a,b) || movedDay(b,a)))
      for (const c of changes)
        if (c.id === "KOLEJNOSC" || c.id === "WYJATEK") redundant.add(c);
  }
  // Ten sam wyjątek przeniesiony z początku na koniec jednego zdania.
  if (changes.some(c => c.id === "KOLEJNOSC" || c.id === "WYJATEK") && [first, second].every(doc =>
      doc.rows.length === 1 || (doc.rows.length === 2 && continuation(doc.rows,0)))) {
    const [a,b] = [first,second].map(doc => doc.rows.join(" ").replace(/\p{Zs}/gu, " "));
    if (![a,b].some(s => /(?:[.!?;:].*\p{L}| (?:i|albo|lub|ale|oraz|a|lecz|natomiast) )/iu.test(s)) && (movedException(a,b) || movedException(b,a)))
      for (const c of changes)
        if (c.id === "KOLEJNOSC" || c.id === "WYJATEK") redundant.add(c);
  }
  // Początek terminu zawiera już etap. Dopasowanie samego „otrzymania”
  // po nazwie pisma może połączyć dwie różne grupy.
  if (deadlineKeys?.size) {
    const extent = loc => {
      const { column, frag } = verbatim.get(loc) ?? loc;
      return [column, column + [...frag].length];
    };
    const inside = (side,loc) => loc && side.some(x => {
      if (!deadlineKeys.has(x) || x.location.line !== loc.line) return false;
      const [from,to] = extent(loc), [start,end] = extent(x.location);
      return start <= from && end >= to;
    });
    for (const c of changes)
      if (c.id === "ETAP" && inside(meanings[0],c.before) && inside(meanings[1],c.after)) redundant.add(c);
  }
  // Przy dwóch kandydatach zmiana zaimka na imię wymaga oceny, a nie
  // równoczesnego alarmu o pewnej podmianie osoby.
  const possible = new Map();
  for (const z of uncertain) {
    if (z.before.choices.length < 2 || z.after.choices.length !== 1 ||
        !z.before.choices.includes(z.after.choices[0])) continue;
    if (!possible.has(z.before.location.line)) possible.set(z.before.location.line, []);
    possible.get(z.before.location.line).push(z);
  }
  for(const c of changes) {
    if(c.id!=="ZAIMEK" || !c.before || !c.after)continue;
    const matches=possible.get(c.before.line);
    if(matches?.length === 1 && matches[0].after.location.line===c.after.line &&
       c.before.frag.includes(matches[0].before.raw) && c.after.frag.includes(matches[0].after.raw))
      redundant.add(c);
  }
  for (const change of changedRules(first.registry,second.registry)) changes.push(change);
  const added= introduced(first.registry,second.registry);
  for(const item of added) changes.push({id:item.id,before:null,after:item.location,related:item.first});
  repeatedOpposites(changes, redundant);
  repeatedNoon(changes, redundant);
  repeatedSpan([first.rows, second.rows], changes, redundant);
  const settledSpans = sameSpan([first.rows, second.rows], changes, redundant, spanLength);
  lostSpan([first.rows, second.rows], changes, redundant, spanLength, settledSpans);
  mirroredParts(mirrors, changes, redundant, (frag) => dayParts(frag)[0]?.key ?? frag.toLowerCase());
  compareHidden([first.rows, second.rows], changes, redundant);
  compareRefusals([first.rows, second.rows], changes, redundant);
  compareClauses([first.rows, second.rows], changes);
  compareOrder([first.rows, second.rows], changes);
  compareNames([first.rows, second.rows], changes, redundant);
  compareParties([first.rows, second.rows], changes, redundant);
  compareReader([first.rows, second.rows], changes, redundant);
  compareExchange([first.rows, second.rows], changes, redundant);
  hideReordered([first.rows, second.rows], changes, redundant);
  compareScope([first.rows, second.rows], changes, redundant);
  compareShifts([first.rows, second.rows], changes, redundant);
  compareStages([first.rows, second.rows], changes, redundant);
  turnedDenial([first.rows, second.rows], changes, redundant);
  compareDegrees([first.rows, second.rows], changes, redundant);
  compareCauses([first.rows, second.rows], changes, redundant);
  compareSequence([first.rows, second.rows], changes, redundant);
  compareVoice([first.rows, second.rows], changes, redundant);
  compareRatios([first.rows, second.rows], changes, redundant);
  compareMirrors([first.rows, second.rows], changes, redundant);
  compareCosts([first.rows, second.rows], changes, redundant);
  compareExceptions([first.rows, second.rows], changes, redundant);
  compareContrasts([first.rows, second.rows], changes, redundant);
  comparePlain([first.rows, second.rows], changes, redundant);
  addSwaps(requestSwaps, changes, redundant);
  changes.sort((a, b) => {
    const x = a.before ?? a.after, y = b.before ?? b.after;
    return x.line - y.line || x.column - y.column;
  });
  const result = { changes: [], paraphrases: [...referenceHints, ...forces], coverage: {
    contextBefore: first.meaning.length, contextAfter: second.meaning.length,
    paired: match.pairs.length, skippedBefore: first.skipped, skippedAfter: second.skipped,
    unmatchedBefore: match.left.map(e=>e.location), unmatchedAfter: match.right.map(e=>e.location),
  }, checked: {
    before: first.items.length + pairs + match.left.length,
    after: second.items.length + pairs + match.right.length,
  } };
  for (const c of changes) if(!redundant.has(c))
    (possibleParaphrase(c,keys) || sameGroup(c, [first.rows, second.rows]) || (c.id==="WARUNEK" && (!c.before || !c.after) && equivalents.has(c.before??c.after)) ? result.paraphrases : result.changes).push(c);
  if ((!match.pairs.length && (match.left.length || match.right.length)) || (match.left.length && match.right.length)) {
    result.unresolved = { before: match.left.length, after: match.right.length };
  }
  if(morph) result.morphology={...morph.info, before:first.events.filter(e=>e.morphology).length, after:second.events.filter(e=>e.morphology).length};
  if(tables)result.tables=tables;
  if(terminology)result.glossary=terminology;
  const positions = sentenceOrder(first.lines, second.lines);
  if (positions) result.sentencePositions = positions;
  if(uncertain.length)result.uncertain=uncertain;
  if(stages.length)result.stages=stages;
  const words = changedWords([first.rows, second.rows], changes, redundant);
  if(words.length)result.words=words;
  restoreVerbatim([result, first.events, second.events, first.references, second.references]);
  if(events)result.context={
    before:first.references.filter(x=>x.implicit),after:second.references.filter(x=>x.implicit),
    issuesBefore:first.registry.issues,issuesAfter:second.registry.issues
  };
  if (events) result.events = {
    pairs: match.pairs.map(([a, b]) => ({ before: describeEvent(a), after: describeEvent(b) })),
    beforeOnly: match.left.map(describeEvent), afterOnly: match.right.map(describeEvent),
  };
  return result;
}

const prompts = {
  ZRODLO:"Kto to twierdzi? Sprawdź, czy opinia albo relacja nie stała się faktem i czy wskazano tę samą osobę.",
  TEMAT:"Czy zdanie dotyczy tej samej sprawy? Sprawdź rzeczownik po „w sprawie”, „co do” lub „dotyczący”.",
  PODSTAWA:"Czy treść opiera się na tym samym dokumencie lub kryterium? Sprawdź, czy podstawy nie dodano, nie pominięto ani nie zaprzeczono.",
  "TERMIN-WARTOSC":"Sprawdź, do którego terminu należy podana wartość.",
  "TERMIN-CHRONIONY":"Sprawdź liczbę wystąpień terminu i jego dozwolonych form. Wskazane miejsca są przykładowe.",
  "ZAPIS-SLOWNIKA":"Sprawdź nowy zapis w słowniku użytkownika. Uwzględnij odmianę i kontekst.",
  KIERUNEK:"Czy odbierający i przekazujący zachowali swoje role po zmianie czasownika?",
  NIEOBECNY:"Czyja nieobecność jest warunkiem wykonania czynności?",
  "KOMORKA-TABELI":"Sprawdź wartość przy wskazanej etykiecie wiersza i nagłówku kolumny.",
  "WIERSZ-TABELI":"Sprawdź dodanie, usunięcie lub zmianę nazwy wiersza.",
  "ZAKRES-MOZLIWOSCI":"Czy ta sama osoba lub rzecz nadal pozwala na wykonanie wskazanej czynności?",
  DECYZJA:"Sprawdź etap i wynik decyzji. Co przyjęto, a co zatwierdzono? Sprawdź, czego dotyczył wniosek.",
  "STRONY-ZGODY":"Czy zmieniły się strony udzielenia lub odmowy zgody? Sprawdź ich role w zdaniu.",
  UZYSKANIE:"Kto uzyskał zgodę lub pozwolenie? Sprawdź, czy tekst wskazuje tę osobę lub instytucję.",
  WNIOSKODAWCA:"Kto występuje z wnioskiem lub prośbą?",
  SWIADEK:"Kto jest tylko obecny przy przekazaniu?",
  ODNIESIENIE:"Czy nadal chodzi o tę samą osobę, rzecz lub miejsce? Sprawdź również zdanie poprzedzające.",
  "KONFLIKT-KOLEJNOSCI":"Czy daty i opisana kolejność dotyczą tych samych etapów i lat?",
  "KONFLIKT-LICZENIA":"Sprawdź rachunek, jednostki i ewentualny zapas. Czy podane liczby opisują ten sam zbiór?",
  "KONFLIKT-OKRESU":"Czy czas obowiązywania i moment wygaśnięcia dotyczą tej samej rzeczy i liczą się od tego samego dnia?",
  "KONFLIKT-MIEJSCA":"Czy wskazano tę samą lokalizację, czy dwa różne etapy?",
  "KONFLIKT-WARTOSCI":"Sprawdź, czy obie wartości dotyczą tej samej pozycji i okresu.",
  "ZMIANA-ZASADY":"Porównaj zgodę i zakaz, dostępność, odpłatność lub aktywność. Czy oba zapisy dotyczą tej samej sytuacji?",
  "KONFLIKT-ZASADY":"Czy oba stwierdzenia dotyczą tego samego przypadku i nie mają różnych wyjątków?",
  "KONFLIKT-SKROTU":"Czy skrót ma oznaczać dwie różne nazwy?",
  "BRAK-CELU":"Sprawdź odwołanie poza dokumentem i w nagłówkach o innym formacie.",
  "POWTORZONY-CEL":"Sprawdź, czy numeracja nie rozpoczyna się od nowa w kolejnej części.",
  "KOLEJNOSC-WYKAZU": "Czy zmiana pierwszeństwa jest zamierzona? Sprawdź pierwszą różnicę w kolejności i dalsze pozycje.",
  "ZAKRES-WYLICZENIA": "Czy warunek lub wyjątek dotyczy całej listy czy tego samego punktu co wcześniej?",
  "ZAKRES-WARUNKU": "Czy warunek obejmuje te same czynności, również po połączeniu zdań?",
  "POCZATEK-TERMINU": "Od jakiego zdarzenia liczy się termin? Sprawdź, co otrzymano i którego dokumentu dotyczy zapis.",
  "OZNACZENIE-DOKUMENTU": "Czy zmiana liter przed numerem dokumentu jest zamierzona? Sprawdź rejestr i pełne oznaczenie.",
  PODPIS: "Kto podpisał dokument? Sprawdź, czy wskazano tę samą osobę lub instytucję.",
  "POTWIERDZENIE-PODPISU": "Kto potwierdził podpis? Sprawdź tę rolę oddzielnie od osoby podpisującej dokument.",
  PODMIOT: "Kto wykonuje czynność lub ma do niej prawo? Czy oryginał wskazuje tę osobę?",
  NAZWA: "Czy nazwa wskazuje tę samą osobę, miejsce, firmę lub instytucję?",
  STRONA: "Czy zdanie nadal dotyczy tej samej strony umowy, roli lub grupy osób?",
  ZAMIANA: "Czy każda osoba, rzecz, miejsce i czynność nadal stoi w tym samym zdaniu co w oryginale?",
  SPOJNIK: "Czy trzeba spełnić warunki łącznie, czy wystarczy jeden?",
  WYJATEK: "Kogo lub co wyłączono z reguły?",
  ODWOLANIE: "Sprawdź, czy odwołanie nadal prowadzi do właściwej części dokumentu.",
  "RELACJA-CZASU": "Czy zmieniła się kolejność czynności lub granica terminu?",
  "ZAKRES-NEGACJI": "Do jakiego podmiotu i czynności odnosi się przeczenie?",
  ZAIMEK: "Zmienił się zaimek. Kogo lub czego dotyczy w kontekście obu zdań?",
  NADAWCA: "Czy czynność wykonuje ta sama osoba?",
  ODBIORCA: "Czy odbiorca pozostał ten sam?",
  PRZEDMIOT: "Czy zmieniło się to, co przekazano lub o czym rozstrzygnięto, czy tylko brzmienie zdania?",
  CZYNNOSC: "Czy oba czasowniki opisują tę samą czynność?",
  "TRESC-WARUNKU": "Czy obie wersje stawiają ten sam warunek?",
  ZDARZENIE: "Czy czynność dodano lub pominięto? Sprawdź też zmianę szyku i zaimki.",
  "SPOSOB-PRZEKAZANIA": "Czy sposób przekazania nadal dotyczy tej samej przesyłki? Sprawdź, co potwierdza źródło.",
  ETAP: "Co stwierdza każda wersja? Wysłanie nie potwierdza odbioru. Odbiór nie przesądza o sposobie wysłania. Zwrot nie dowodzi własności.",
  CZAS: "Czy czynność już wykonano, trwa, czy dopiero ma nastąpić?",
  PYTANIE: "Czy zdanie nadal jest pytaniem? Pytanie niczego nie potwierdza, a zdanie oznajmujące podaje fakt.",
  "SLOWO-PYTAJNE": "Czy pytanie nadal dotyczy tego samego: faktu, czasu, miejsca, przyczyny, sposobu, osoby albo liczby?",
  PRZYCZYNA: "Co jest przyczyną, a co skutkiem? Czy źródło podaje ten związek?",
  TRWALOSC: "Czy stan jest tymczasowy, stały, czy tekst nic o tym nie mówi?",
  WNIOSEK: "Na czyj wniosek lub prośbę następuje czynność? Wnioskodawca nie musi być tym, kto ją wykonuje.",
  REPREZENTACJA: "W czyim imieniu lub z czyjego upoważnienia działa wykonawca? Reprezentowany nie musi być tym, kto wykonuje czynność.",
  "KONTEKST-ZDARZENIA": "Sprawdź, czy zmieniła się okoliczność lub treść wtrącenia i do kogo się odnosi.",
  ROLE: "Czy zamieniono role: kto co robi, komu i z czym?",
  "ZAKRES-TYLKO": "Sprawdź osobno, kogo wyklucza „tylko” lub „wyłącznie” i czego jest „część”. Sama wyłączność grupy nie oznacza udziału wszystkich jej członków.",
  "CENA-POZYCJI": "Czy kwota nadal dotyczy tej samej pozycji?",
  ZLECENIE: "Czy źródło potwierdza wykonanie pracy, czy tylko jej zlecenie?",
  "TERMIN-ETAPU": "Czy termin dotyczy właściwego etapu? Porównaj datę decyzji lub zlecenia z datą wykonania pracy.",
  WYKONANIE: "Czy źródło potwierdza wykonanie czynności? Sprawdź, czy opisuje plan, harmonogram, wniosek lub cudzą relację. Przy formach „miał” i „miała” sprawdź ich znaczenie w zdaniu.",
  "TRESC-WYMOGU": "Jakiej czynności i jakiego przedmiotu dotyczy wymaganie?",
  MODALNOSC: "Czy możliwość stała się pewnością lub obowiązkiem?",
  NEGACJA: "Czego dotyczy przeczenie w każdej wersji?",
  ZAKRES: "Czy zdanie nadal dotyczy tej samej grupy i częstotliwości?",
  WARUNEK: "Czy zachowano warunek i termin przypisany do właściwej czynności?",
  GRANICA: "Czy zachowano limit lub przybliżenie?",
  PRZECIWIENSTWO: "Słowo zastąpiono przeciwnym albo odwrócono kierunek. Czy obie wersje mówią to samo o stronie, decyzji, kierunku i zmianie?",
};

export function reportAudit({ evidence: blocks, revisions, parts, glossary, stages = [], changes, checked, unresolved, paraphrases = [], coverage, sources, tables, sentencePositions, sections, uncertain = [], words = [], morphology: info }) {
  const describe = x => x ? x.line + ":" + x.column + " „" + visible(displayFragment(x)) + "”" : "brak";
  function changeText(c) {
    if (c.explicitRecipient) {
      const note = c.explicitRecipient === "after" ? "W wyniku wskazano odbiorcę." : "W oryginale wskazano odbiorcę.";
      return describe(c.before) + " → " + describe(c.after) + " " + note +
        (c.objectChanged ? " Sprawdź, czy zmienił się przedmiot odbioru." : "");
    }
    if (c.unmatched === "before") return "Bez pary w oryginale " + describe(c.before);
    if (c.unmatched === "after") return "Bez pary w wyniku " + describe(c.after);
    if (Object.hasOwn(c,"related"))
      return "W wyniku " + (c.related ? describe(c.related)+" ↔ " : "") + describe(c.after);
    return (c.previousBefore ? describe(c.previousBefore)+" " : "") + describe(c.before) + " → " +
      (c.previousAfter ? describe(c.previousAfter)+" " : "") + describe(c.after);
  }
  const skipped = [...(coverage?.skippedBefore ?? []).map(x => "Przed " + describe(x)),
    ...(coverage?.skippedAfter ?? []).map(x => "Po " + describe(x))];
  const pending = (tables?.review.length??0) + uncertain.length + skipped.length + (unresolved?.before ?? 0) + (unresolved?.after ?? 0);
  return [
    "Sygnały ryzyka: " + changes.length + ". Możliwe parafrazy: " + paraphrases.length + ". Nieporównane fragmenty: " + pending + "." + (revisions ? " Rewizje tekstu: " + revisions.length + "." : "") + (parts ? " Zmiany w dodatkach, odsyłaczach i łączach: " + parts.length + "." : ""),
    "Znaczniki przed i po: " + checked.before + " / " + checked.after + ". Relacje kontekstowe: " + (coverage?.contextBefore ?? 0) + " / " + (coverage?.contextAfter ?? 0) + ". Pary czynności: " + (coverage?.paired ?? 0) + ".",
    ...sourceNotes(sources?.before).map(n=>"Przed. "+n),...sourceNotes(sources?.after).map(n=>"Po. "+n),
    ...notes({revisions,parts}),
    ...evidenceNotes(blocks),
    ...(glossary ? ["Słownik użytkownika. Haseł "+glossary.terms+", wystąpień "+glossary.before+" → "+glossary.after+"."] : []),
    ...(sentencePositions ? ["Pozycje zdań oryginału w wyniku według zestawów słów (" +
      (sentencePositions.every((n,i) => n === i+1) ? "ta sama kolejność" : "inna kolejność") +
      "). " + sentencePositions.join(", ") + ". Sprawdź role i zakres przeczenia."] : []),
    ...(sections ? ["Przestawione sekcje porównano według nagłówków. Wiersze nagłówków przed → po: " +
      sections.map(x => x.before + " → " + x.after).join(", ") + ". Sprawdź kolejność kroków i słowa „powyżej”, „poniżej”, „poprzedni” i „następny”."] : []),
    ...(tables?["Porównane tabele: "+tables.matched+".",...tables.review.map(x=>"Sprawdź ręcznie tabelę ("+(x.side==="before"?"przed":"po")+") "+describe(x.location))]:[]),
    ...(info ? ["Morfeusz " + info.version + " (" + info.dictionary + "). Czynności rozpoznane z jego pomocą przed i po: " + info.before + " / " + info.after + "."] : []),
    ...(unresolved ? ["Sprawdź ręcznie niedopasowane czynności. Przed: " + unresolved.before + ", po: " + unresolved.after + "."] : []),
    ...(skipped.length ? ["Sprawdź ręcznie nierozpoznane konstrukcje przekazania lub płatności.", ...skipped] : []),
    ...(unresolved && coverage ? [...coverage.unmatchedBefore.map(x => "Przed " + describe(x)), ...coverage.unmatchedAfter.map(x => "Po " + describe(x))] : []),
    ...uncertain.map(x => "Niejednoznaczne odniesienie. " +
       (x.before.choices.length>1 ? "Możliwe odniesienia w oryginale ("+x.before.choices.map(visible).join(", ")+"). " : "") + "Przed " + describe(x.before.previous) + " " + describe(x.before.location)
       + " → po " + describe(x.after.previous) + " " + describe(x.after.location)),
    ...changes.map(c => "[" + c.id + "] " + (c.term ? "„"+visible(c.term)+"” ("+c.counts.join(" → ")+") " : "") + (c.row ? visible(c.row)+" / "+visible(c.column)+" " : "") + changeText(c)),
    ...stages.map(({before,after,reversed}) => "Kierunek według nazw i form gramatycznych ("+before.location.line+" → "+after.location.line+"). "+
      [before,after].map(s=>s.type+" ("+visible(s.from)+" → "+visible(s.to)+")").join(", ")+". "+
      (reversed ? "Sprawdź też zamianę ról." : "Te same role nie potwierdzają tego samego etapu.")),
    ...new Set(changes.map(c => prompts[c.id]).filter(Boolean)),
    ...(changes.some(c => c.possibleFronting)
      ? ["Sprawdź, czy początek zdania zawiera nazwisko, czy nazwę przekazywanej rzeczy. Dopasowanie jest niepewne."] : []),
    ...(changes.some(c => ["KWOTA", "CENA-POZYCJI"].includes(c.id) && [c.before, c.after].some(x => /\.\d{3}(?!\d)/.test(x?.frag ?? "")))
      ? ["Sprawdź, czy kropka w kwocie oddziela tysiące, czy część dziesiętną."] : []),
    ...(paraphrases.length ? ["Możliwe parafrazy. Potwierdź sens w kontekście.", ...paraphrases.map(c =>
      "[" + c.id + "] " + describe(c.before) + " → " + describe(c.after))] : []),
    ...(words.length ? ["Zdania, w których zmieniło się głównie jedno słowo lub krótkie określenie. Sprawdź, czy nowe znaczy to samo.", ...words.map(w =>
      describe(w.before) + " → " + describe(w.after))] : []),
    "Porównano wybrane sygnały. Sprawdź również sens całych zdań i powiązania między danymi.",
  ].join("\n");
}

function main(args) {
  if (args.includes("--help") || args.includes("-h")) {
    console.log("Użycie: node scripts/audit-pl.mjs oryginał.md wynik.md [--json] [--events] [--strict] [--morfeusz]\nPliki DOCX wymagają Pythona 3. Domyślnie analizowany jest tekst główny.\n--revisions jeden.docx porównuje pierwotny i końcowy tekst przy prostych rewizjach.\n--parts przed.docx po.docx dodatkowo porównuje nagłówki, stopki, przypisy i ich odsyłacze, komentarze i ich zakresy oraz cele i zakresy łączy.\n--html wypisuje raport HTML zamiast tekstu. Nie łącz z --events ani --json.\n--glossary plik.json sprawdza wskazane terminy i niepożądane formy.\n--morfeusz włącza lokalną analizę odmiany przez Python 3 z morfeusz2.\n--evidence dołącza bloki zmienionych wierszy tekstu głównego z obu wersji.\n--events dołącza rozpoznane czynności do JSON.\n--strict zwraca 2 przy sygnałach ryzyka lub 3 przy niepełnym porównaniu lub uwagach o zakresie DOCX. Pliki pozostają bez zmian.");
    return;
  }
  const glossaryAt=args.indexOf("--glossary");
  let glossary;
  if(glossaryAt>=0){
    if(glossaryAt!==args.lastIndexOf("--glossary"))throw new Error("Podaj jeden plik słownika.");
    glossary=readGlossary(args[glossaryAt+1]);
    args=args.slice(0,glossaryAt).concat(args.slice(glossaryAt+2));
  }
  const revisions = args.includes("--revisions"), parts = args.includes("--parts"), html = args.includes("--html");
  const flags = new Set(["--json","--strict","--events","--morfeusz","--evidence","--parts","--revisions","--html"]);
  const paths = args.filter(arg => !flags.has(arg));
  if (html && (args.includes("--json") || args.includes("--events"))) throw new Error("Wybierz jeden format raportu.");
  if (revisions && parts) throw new Error("Dodatki i śledzone zmiany sprawdź osobno.");
  if (paths.length !== (revisions ? 1 : 2) || paths.some(p => p.startsWith("-") || ((revisions||parts) && !/\.docx$/iu.test(p))))
    throw new Error("Sprawdź liczbę i typ plików oraz opcje. Zobacz --help.");
  const pair = revisions ? readDocument(paths[0], "--revisions") : null;
  const docs = pair?.views ?? paths.map(p => readDocument(p,parts ? "--parts" : ""));
  const texts = docs.map(d=>d.text);
  if (texts.some(t => (!revisions && !t.trim()) || t.includes("\uFFFD"))) throw new Error("Sprawdź zawartość i kodowanie plików.");
  const events = args.includes("--events");
  const result = audit(...texts, { events, glossary, sources:docs.map(d=>d.source), markdown:docs.map(d=>d.markdown), morfeusz:args.includes("--morfeusz") });
  if(docs.some(d=>d.source)) result.sources={before:docs[0].source??null,after:docs[1].source??null};
  if (args.includes("--evidence")) result.evidence = evidence(...texts);
  if (revisions) result.revisions = pair.edits;
  if (parts) result.parts = [
    ...compareParts(docs[0].parts,docs[1].parts), ...compareNoteReferences(...docs),
    ...compareLinkRanges(...docs), ...compareCommentRanges(...docs),
  ];
  if (html) console.log(htmlReport(reportAudit(result)));
  else console.log(events || args.includes("--json") ? JSON.stringify(result) : reportAudit(result));
  if (args.includes("--strict")) {
    if (result.changes.length || result.parts?.length) process.exitCode = 2;
    else if (revisions || docs.some(d=>d.source?.warnings.length) || result.tables?.review.length || result.uncertain?.length || result.unresolved || result.coverage.skippedBefore.length || result.coverage.skippedAfter.length) process.exitCode = 3;
  }
}

if (process.argv[1] && existsSync(process.argv[1]) && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
