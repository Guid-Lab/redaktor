// Słowa przybliżenia i ograniczenia przed liczbą, np. „prawie 500 zł”, „niespełna 3 lata”, „dopiero po 5 dniach”,
// oraz słowa domysłu, np. „chyba”, „możliwe, że” i „podobno”.
// „Około”, „ponad” i „co najmniej” czyta główny wzorzec w audit-pl.mjs. Te słowa mają też inne znaczenia
// („blisko szkoły”, „koło ratunkowe”, „przeszło szkolenie”), więc liczą się tylko w opisanych tu miejscach.
import { numberWords } from "./numerals.mjs";

const edge = "(?![\\p{L}\\p{N}_])";
const mark = "[*_]{0,3}";
const months = "stycz|lut|marc|kwie[ct]|maj|czerw|lip|sierp|wrze|paździer|listopad|grud";
const count = "(?:[−+-]?\\d|(?:" + numberWords + ")" + edge + "|(?:kilk|parę|paru|paroma|półtor|pół" + edge + "|tuzin|setk|tysi|milion|miliard)\\p{L}*)";
// Jednostka bez liczby znaczy „jeden”: „prawie godzinę”, „niecały rok”.
const unit = "(?:godzin[ęyaą]?|minut[ęyaą]?|sekund[ęyaą]?|dob[ęyaą]|kwadrans(?:a|em)?|dzień|dnia|dniem|tydzień|tygodni(?:a|em)|miesiąc(?:a|em)?|rok(?:u|iem)?|kwartał(?:u|em)?|półrocz[eau]|wiek(?:u|iem)?|dekad[ęya]|połow(?:a|y|ę|ą|ie)|ćwierć|kilometr(?:a|em)?|metr(?:a|em)?|kilogram(?:a|em)?|ton(?:a|y|ę)|litr(?:a|em)?)" + edge;
const whole = "(?:wszys[tc]\\p{L}*|wszędzie|każd\\p{L}+|zawsze|nigdy|nigdzie|nikt|nik(?:ogo|omu|im)|nic(?:zego|zemu|zym)?|żad\\p{L}+|cał\\p{L}+|pełn\\p{L}+|codzien\\p{L}+)" + edge;
const day = "(?:dziś|dzisiaj|jutro|pojutrze|wczoraj|przedwczoraj|poniedziałek|wtorek|środ[ęa]|czwartek|piątek|sobot[ęa]|niedziel[ęa]|(?:" + months + ")\\p{L}*)" + edge;
const hour = "(?:(?:pierwsz|drugi|trzeci|czwart|piąt|szóst|siódm|ósm|dziewiąt|dziesiąt|jedenast|dwunast|trzynast|czternast|piętnast|szesnast|siedemnast|osiemnast|dziewiętnast|dwudziest)ej|południa|północy)(?= *(?:[.,;:!?)]|$)| +(?:rano|wieczorem|w|po|i|a|lub|albo)" + edge + ")";
const lead = "(?:(?:po|od|do|o|we?|za|na|co|przez|ze?|przed) +)?";

const phrase = (words, next) => new RegExp("(?<![\\p{L}\\p{N}_-])(" + words + ")(?=" + (next && mark + " +" + mark + next) + ")", "giu");
// To samo słowo po wyrazie: „każdego prawie wniosku”, „5 godzin bez mała”.
const after = (words, previous) => new RegExp("(?<![\\p{L}\\p{N}_])" + previous + mark + " +" + mark + "(" + words + ")" + edge + "(?! +" + count + ")", "giu");
const amount = "(?:[−+-]?\\d[\\d .,]*|" + count + ")(?: *\\p{L}+| *[%‰$€]){0,2}";
const groups = [
  ["GRANICA", "prawie", phrase("prawie|niemal(?:że)?|nieomal(?:że)?", lead + "(?:" + count + "|" + unit + "|" + whole + ")")],
  // „Praktycznie nikt” i „w zasadzie wszyscy” zostawiają wyjątki tak samo jak „prawie nikt”.
  ["GRANICA", "prawie", phrase("praktycznie|w +zasadzie", whole)],
  ["GRANICA", "prawie", phrase("niespełna|bez +mała", "(?:" + count + "|" + unit + ")")],
  ["GRANICA", "prawie", after("prawie|niemal(?:że)?|nieomal(?:że)?", whole), null, true],
  ["GRANICA", "prawie", after("bez +mała", amount), null, true],
  ["GRANICA", "prawie", phrase("niecał(?:ych|ymi|ym|ej|ego|emu|[yaeą])", "(?:" + count + "|" + unit + ")")],
  ["GRANICA", "prawie", phrase("blisko", "(?:" + count + "|" + unit + ")"), near],
  ["GRANICA", "ponad", phrase("z +górą", "(?:" + count + "|" + unit + ")")],
  ["GRANICA", "ponad", phrase("przeszło", "(?:" + count + "|" + unit + ")"), passed],
  ["GRANICA", "około", after("mniej +więcej|w +przybliżeniu", amount), null, true],
  ["GRANICA", "około", phrase("mniej +więcej", lead + "(?:" + count + "|" + unit + ")")],
  ["GRANICA", "około", phrase("w +przybliżeniu", ""), numeric],
  ["GRANICA", "około", phrase("ok|ca\\.?|circa|jaki(?:eś|chś)", count)],
  ["GRANICA", "około", phrase("koło", "(?:" + count + "|" + hour + ")"), near],
  ["GRANICA", "około", phrase("rzędu", count), amounts],
  ["GRANICA", "nawet", phrase("nawet", count)],
  ["WARUNEK", "zaledwie", phrase("zaledwie|ledwie|ledwo|raptem", lead + "(?:" + count + "|" + unit + ")")],
  ["WARUNEK", "dopiero", phrase("dopiero", "(?:" + lead + "(?:" + count + "|" + unit + "|" + day + ")|(?:od|w|na|po|za) +\\p{L}+ +\\d)")],
];
// Stopień pewności: „chyba dotrze”, „podobno odszedł”, „rzekomy sprawca”. Bez tych słów domysł brzmi jak fakt.
const loose = (words) => new RegExp("(?<![\\p{L}\\p{N}_-])(" + words + ")(?![\\p{L}\\p{N}_-])", "giu");
// „Pewnie się spóźni” to domysł. „Czuje się pewnie”, „odpowiadał pewnie.”, „szybko i pewnie” i „pewnie trzyma”
// opisują sposób, a „Pewnie, że tak” i „Pewnie!” to potwierdzenie.
const manner = "(?:bardzo|całkiem|dość|dosyć|niezbyt|mało|mniej|bardziej|tak|za|zbyt|równie|(?:po)?czu(?:ć|ł\\p{L}*|j\\p{L}*)(?: +się)?|\\p{L}+(?:ie|o) +(?:i|oraz|ale|lecz|a))";
const firmly = "(?:się +)?(?:(?:po|za|u|przy)?(?:trzym|chwy|kro?cz|stąpa)|(?:po)?czu[ćłj]|(?:po)?prowadz|wygr[ay]|pokona)";
const guess = "(?<!(?<!\\p{L})" + manner + " +)pewnie(?! *(?:[.,;:!?)\\n]|$)| +(?:(?:że|iż)(?!\\p{L})|" + firmly + "| *(?:i|oraz) +\\p{L}+(?:ie|o)(?!\\p{L})))";
groups.push(
  ["MODALNOSC", "prawdopodobnie", loose("najprawdopodobniej|zapewne")],
  ["MODALNOSC", "prawdopodobnie", loose("chyba(?!,? +(?:że|iż|żeby))")],
  ["MODALNOSC", "prawdopodobnie", loose(guess)],
  ["ZAKRES", "codziennie", loose("(?<!na +)co +(?:dzień|dnia)|dzień +w +dzień|(?:w +)?każdy +dzień")],
  ["MODALNOSC", "prawdopodobnie", loose("(?<!(?<!\\p{L})(?:a|i|czy|lub|albo|ale|lecz) +)raczej(?![^.!?;]* niż)")],
  ["MODALNOSC", "być może", loose("(?<!(?<!\\p{L})nie +(?:jest +)?)(?:(?:jest +)?możliwe|niewykluczone),? +(?:że|iż)")],
  ["MODALNOSC", "podobno", loose("podobno|ponoć|rzekomo")],
  ["MODALNOSC", "rzekomy", loose("(?:rzekom|domnieman)(?:[yaeąi]|ego|ej|emu|ym|ych|ymi)")],
);
const hint = /(?<!\p{L})(?:co +d|dzień|każdy|raczej|możliwe|niewykl|najprawd|zapewne|pewnie|chyba|podobno|ponoć|rzekom|domnieman|prawie|praktycznie|w +zasadzie|nie(?:o?mal|spełna|cał)|bez +mała|blisko|z +górą|przeszło|mniej +więcej|w +przybliżeniu|ok|ca|circa|jaki(?:eś|chś)|koło|rzędu|nawet|zaledwie|ledw|raptem|dopiero)/iu;

// Kwota, procent, miara, godzina albo data po liczbie.
const measured = new RegExp("^" + mark + " +" + mark + "(?:\\d{1,2}:\\d\\d|\\d{1,2}(?:\\.\\d\\d)? +(?:rano|wieczorem|nad +ranem|po +południu|w +nocy)" + edge + "|[−+-]?\\d[\\d ]*(?:[.,]\\d+)?" + mark + " *" + mark + "(?:%|‰|[$€]|(?:zł|pln|eur|usd|dolar|proc|promil|tys|mln|mld|mili|godz|min|sek|dni|dzień|tyg|miesi|lat|rok|dob|dób|kwadr|kilo|metr|centy|gram|litr|ton|szt|stop|" + months + ")\\p{L}*|(?:h|s|km|m|cm|mm|kg|dag|g|mg|l|ml|GB|MB|kWh|kW)" + edge + "))", "iu");
const digits = new RegExp("^" + mark + " +" + mark + "(?:[−+-]?\\d{2}|[−+-]?\\d{1,3} \\d{3}|\\D)", "u");
const place = /(?<!\p{L})(?:leż\p{L}+|mieszka\p{L}*|sto(?:i|ją|isz|imy|icie|ję)|znajduj\p{L}+ +się|położon\p{L}+|usytuowan\p{L}+|zlokalizowan\p{L}+|usi[aeą]\p{L}+|siedz\p{L}+|park\p{L}+|bardzo|zbyt|za|tak|dość|dosyć|całkiem|równie) +$/iu;
const course = /(?<!\p{L})(?:szkole|egzamin|kurs|test|badani|weryfikacj|kontrol|rekrutacj|kwalifikacj|selekcj|audyt|etap|obok|przez|do|reform|zmian)\p{L}*(?!\p{L})/iu;

function amounts(after, before) {
  return measured.test(after) && !/(?<!\p{L})z +$/iu.test(before);
}

function numeric(after, before, sentence) {
  return new RegExp("(?<![\\p{L}\\p{N}_])" + count, "iu").test(sentence);
}

// „Blisko 2 szkół” i „koło 2 szkół” podają miejsce. Przybliżeniem jest zwrot przed miarą albo większą liczbą.
function near(after, before) {
  return !/^[*_ ]*[\d.,]+(?:-\p{L}|[*_ ]+cal)/iu.test(after) && (measured.test(after) || (digits.test(after) && !place.test(before)));
}

// „Szkolenie przeszło 30 osób” to czasownik, a „przyszło przeszło 30 osób” znaczy „ponad 30”.
function passed(after, before, sentence) {
  return measured.test(after) || !course.test(sentence);
}

// Zwraca słowa, które zaczynają się przed znakiem o numerze „end”. „Behind” oznacza zwrot po liczbie,
// np. „5 godzin bez mała”. Jego miejsce obejmuje też liczbę, żeby szyk nie zmieniał kolejności sygnałów.
export function approximations(text, end = text.length) {
  const list = [];
  if (!hint.test(text)) return list;
  for (const [id, key, rx, accept, behind] of groups)
    for (const m of text.matchAll(rx)) {
      if (m.index >= end) break;
      const at = m.index, stop = at + m[0].length;
      if (/^ok$/iu.test(m[1]) && m[1] !== "ok") continue;
      if (accept) {
        const before = text.slice(0, at), after = text.slice(stop);
        const sentence = before.split(/[.!?;]/u).at(-1) + after.split(/[.!?;](?!\d)/u)[0];
        if (!accept(after, before, sentence)) continue;
      }
      if (list.some(x => x.at + x.size === stop)) continue;
      list.push(behind ? { id, key, at, size: m[0].length, behind } : { id, key, at, size: m[0].length });
    }
  return list;
}
