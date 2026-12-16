// Granice zapisane inaczej niż „ponad 500 zł” i „najwyżej 500 zł”: po liczbie („500 zł lub więcej”),
// czasownikiem („przekracza 500 zł”), porównaniem („niższy niż 500 zł”) i znakiem („≤ 5 mg”).
// Klucze są te same co w głównym wzorcu, więc „nie przekracza 500 zł” i „najwyżej 500 zł” to ta sama granica.
import { numberWords } from "./numerals.mjs";

const edge = "(?![\\p{L}\\p{N}_])";
const start = "(?<![\\p{L}\\p{N}_])";
const mark = "[*_]{0,3}";
const gap = mark + " +" + mark;
const count = "(?:połow[ęyai]" + edge + "|[−+-]?\\d|(?:" + numberWords + ")" + edge + "|(?:półtor|setk|tysi|milion|miliard)\\p{L}*)";
const digits = "[−+-]?(?:\\d{1,3}(?: \\d{3})+|\\d+)(?:[.,]\\d+)?";
const spelled = "(?:" + numberWords + ")" + edge + "(?: +(?:" + numberWords + ")" + edge + "){0,3}";
const value = "(?:" + digits + "|" + spelled + ")";
const noun = "(?: *(?:%|‰|[$€]|°(?: *[CF])?)| *\\p{L}[\\p{L}/]*[²³23]?\\.?(?: +(?:zł\\p{L}*|euro?|dolar\\p{L}*|punkt\\p{L}*|procent\\p{L}*|robocz\\p{L}+|kalendarzow\\p{L}+|kwadratow\\p{L}+|sześcienn\\p{L}+|Celsjusza|na +(?:godzinę|sekundę)|netto|brutto))*)?";

const more = "więcej|dłużej|wyżej|drożej|powyżej|wzwyż|większ\\p{L}+|starsz\\p{L}+|dłuższ\\p{L}+|wyższ\\p{L}+|droższ\\p{L}+|cięższ\\p{L}+";
const less = "mniej|krócej|niżej|taniej|poniżej|mniejsz\\p{L}+|młodsz\\p{L}+|krótsz\\p{L}+|niższ\\p{L}+|tańsz\\p{L}+|lżejsz\\p{L}+";
// „Lub więcej” kończy człon albo stoi przed przyimkiem, czasownikiem lub określeniem czasu. „Lub więcej osób rezygnuje” to inne zdanie.
const follow = "(?=" + mark + "(?: *(?:$|[.,;:!?)\\]…|„”\"–—/])| +(?:we?|ze?|na|za|od|do|o|przez|przy|po|dla|netto|brutto|dziennie|tygodniowo|miesięcznie|rocznie|łącznie|jest|są|ma|mają|oznacza|wymaga|wystarcz[ay]|trwa|daje|dostaje|otrzymuje|przysługuje|stanowi|należy|trzeba|może|mogą|musi|muszą|nie|i|oraz|lub|albo|bądź|a|ale|gdy|jeśli|jeżeli|\\p{L}+(?:ją|uje|ał[aoy]?|ił[aoy]?|ali|ili))" + edge + "))";
const followed = new RegExp("^" + follow, "iu");
const joined = "(?:lub|albo|bądź|i|oraz|czy)(?: +i)? +";

const comparative = {
  ponad: "(?:więk|wyż|dłuż|star|droż|cięż|szer|głęb|grub)sz(?:y|a|e|ego|ej|emu|ą|ym|ych|ymi)|starsi|więksi|dłużej|wyżej|drożej|później(?= +niż +\\d+ +(?:dni|tyg|miesi|lat|godz|min))",
  "poniżej": "(?:mniej|niż|krót|młod|tań|lżej|węż|płyt)sz(?:y|a|e|ego|ej|emu|ą|ym|ych|ymi)|młodsi|mniejsi|krócej|niżej|taniej",
};
const other = { ponad: "co najwyżej", "poniżej": "co najmniej" };
const equal = { ponad: "co najmniej", "poniżej": "co najwyżej" };

// „Nie” tuż przed słowem albo przed „może być”, „powinna być” i „może” odwraca granicę.
// „Nie musi przekraczać” niczego nie ogranicza.
const negation = new RegExp(start + "(nie)" + mark + " +" + mark + "(?:(?:mo(?:że|gą|gł\\p{L}+)|powin\\p{L}+|wolno|można|należy)" + edge + gap + ")?(?:być" + gap + "|był[aoy]?" + gap + "|jest" + gap + "|są" + gap + "|będ(?:zie|ą)" + gap + "|został[aoy]?" + gap + ")?$", "iu");

const quantity = "kwot|granic|próg|prog|poziom|wartoś|sum|liczb|wysokoś|pułap|barier|termin|długoś|temperatur|stan|limit";
const exceed = "(?:przekr(?:acz|ocz)|przewyższ)\\p{L}*";
// Po „przekroczył” liczba nie może liczyć razów ani rzeczy, które się przekracza, np. „przekroczył 2 granice”.
const counted = "(?! *(?:raz\\p{L}*|krotnie|granic\\p{L}*|limit\\p{L}*|pr[oó]g\\p{L}*|norm\\p{L}*|rzek\\p{L}*|barier\\p{L}*|lini\\p{L}*|most\\p{L}*)" + edge + ")";
const month = "(?! *(?:stycz|lut|marc|kwie|maj|czerw|lip|sierp|wrze|paździer|listopad|grud)\\p{L}*)(?![./:-]\\d)";

const hint = /[≤≥⩽⩾<>+]|(?:lub|albo|bądź|i|oraz|czy) +(?:i +)?(?:więcej|mniej|dłu[gż]|kró[ct]|wyż|niż|drożej|droższ|tani|tańsz|po(?:wy|ni)żej|wzwyż|więk|star|młod|cięż|lżej)|przekr(?:acz|ocz)|przewyższ|sięg|ukończ|sz\p{L}{1,3} +(?:niż|od|lub|albo|bądź)|s[iy] +niż|(?:dłuż|wyż|droż|króc|niż|tani|późni)ej +niż|z +(?:okładem|hakiem|kawałkiem|groszami|ogonkiem|nawiązką)/iu;

const after = new RegExp("(?<![\\p{L}\\p{N}_.,:/-])" + value + noun + gap + "(?:" + joined + "(?:(" + more + ")|(" + less + "))|(z +(?:okładem|hakiem|kawałkiem|groszami|ogonkiem|nawiązką)))" + edge, "giu");
const middle = new RegExp("(?<![\\p{L}\\p{N}_.,:/-])(" + value + ")" + gap + "(?:lub|albo|bądź|i|oraz) +(?:(więcej)|(mniej))" + gap + "(?=(\\p{L}+)" + edge + ")", "giu");
const plus = new RegExp("(?<![\\p{L}\\p{N}_.,:/-])" + digits + "\\+(?= +(?:\\p{L}+ów|osób|rodzin|firm|szkół|gmin|miast|krajów|stron|sztuk|lat|dni|godzin|zł|km|kg)" + edge + ")", "giu");
const verb = new RegExp(start + "(" + exceed + ")" + gap + "(?:(?:" + quantity + ")\\p{L}*" + gap + ")?(?=" + value + counted + month + "|połow[ęyai]" + edge + ")", "giu");
const reach = new RegExp(start + "się(?:ga|gają|gał[aoy]?|gnie|gną|gnął|gnęł[aoy])" + gap + "(?:do" + gap + ")?(?=" + value + " *(?:%|‰|[$€°]|\\p{L}))", "giu");
const age = new RegExp(start + "ukończ(?:y(?:ł\\p{L}*|li\\p{L}*)|one|eni[ua])" + gap + "(?=" + value + " +lat" + edge + ")", "giu");
const compared = Object.entries(comparative).map(([key, words]) =>
  [key, new RegExp(start + "(?:" + words + ")" + gap + "(?:niż|od)" + edge + "(?=" + gap + count + ")", "giu"),
    new RegExp(start + "(?:" + words + ")" + gap + "(?:lub|albo|bądź) +(?:co +najwyżej +)?równ\\p{L}+(?: +(?:niż|od))?" + edge + "(?=" + gap + count + ")", "giu")]);
const sign = new RegExp("(?<![-=<>≤≥!])(?:(<=|≤|⩽)|(>=|≥|⩾)|(<)|(>))(?= *" + mark + "[−+-]?\\d)", "gu");
const unitFollow = new RegExp("^(?:\\p{L}+(?:ów|i|ek|ak|ów)|osób|lat|dni|sztuk|godzin|minut|rodzin|firm|stron|punktów|zł|złotych|ton|litrów|metrów|kilogramów)$", "iu");

// Zwraca znalezione granice. „Behind” oznacza zapis po liczbie, którego miejsce obejmuje też liczbę.
// „Skip” to położenie słowa „nie”, które weszło do granicy: „nie przekracza” znaczy „najwyżej”.
export function limits(text, end = text.length) {
  const list = [];
  if (!hint.test(text)) return list;
  const add = (key, m, size = m[0].length, rest = {}) => {
    if (m.index < end) list.push({ id: "GRANICA", key, at: m.index, size, ...rest });
  };
  const negated = m => {
    const n = negation.exec(text.slice(Math.max(0, m.index - 60), m.index));
    return n ? { skip: Math.max(0, m.index - 60) + n.index } : null;
  };
  const trimmed = m => m[0].replace(/[*_ ]+$/u, "").length;
  for (const m of text.matchAll(after)) {
    const tail = text.slice(m.index + m[0].length);
    if (!m[3] && (!(followed.test(tail) || (/(?:starsz|młodsz)(?:e|y)$|(?:starsi|młodsi)$/iu.test(m[0]) && /^ +\p{L}{2,}ą(?!\p{L})/u.test(tail))) || (/ i +(?:więcej|mniej)$/iu.test(m[0]) && /^ +nie /iu.test(tail)))) continue;
    add(m[3] ? "ponad" : m[1] ? "co najmniej" : "co najwyżej", m, m[0].length, { behind: true });
  }
  for (const m of text.matchAll(middle)) {
    if (list.some(x => x.behind && x.at === m.index) || !unitFollow.test(m[4])) continue;
    add(m[2] ? "co najmniej" : "co najwyżej", m, trimmed(m), { behind: true, amount: m[1] + " " + text.slice(m.index + m[0].length), shift: m[0].length - m[1].length - 1 });
  }
  for (const m of text.matchAll(plus)) add("co najmniej", m, m[0].length, { behind: true });
  for (const m of text.matchAll(verb)) {
    const no = negated(m);
    add(no ? "co najwyżej" : "ponad", m, trimmed(m), no ?? {});
  }
  for (const m of text.matchAll(reach)) add("do", m, trimmed(m));
  for (const m of text.matchAll(age)) {
    const no = negated(m);
    add(no ? "poniżej" : "co najmniej", m, trimmed(m), no ?? {});
  }
  for (const [key, than, orEqual] of compared) {
    for (const m of text.matchAll(than)) {
      const no = negated(m);
      add(no ? other[key] : key, m, m[0].length, no ?? {});
    }
    for (const m of text.matchAll(orEqual)) add(equal[key], m);
  }
  for (const m of text.matchAll(sign)) add(m[1] ? "co najwyżej" : m[2] ? "co najmniej" : m[3] ? "poniżej" : "ponad", m);
  return list;
}

const bounds = {
  "co najmniej": "nie +mniej +niż|co +najmniej|przynajmniej|minimum|minimalnie|najmniej",
  "co najwyżej": "nie +więcej +niż|co +najwyżej|maksimum|maksymalnie|najwyżej|najwięcej",
  ponad: "ponad|powyżej|więcej +niż",
  "poniżej": "poniżej|mniej +niż",
};
const named = Object.entries(bounds).map(([key, words]) =>
  new RegExp(start + "(?:" + words + ")(?= +" + count + ")", "giu")).map((rx, i) => [Object.keys(bounds)[i], rx]);
const keys = Object.keys(bounds).join("|");
// Łącznik przed granicą nic nie dodaje: „wynosi ponad 14 dni” znaczy „przekracza 14 dni”. Czas przeszły zostaje.
const linking = new RegExp(start + "(?:(?:wynosi|wynoszą|wyniesie|wyniosą|jest|są|będzie|będą|ma|mają)(?: +równ\\p{L}+)?|(wynosił[aoy]?|wyniósł|wyniosł[aoy]|był[aoy]?|miał[aoy]?|mieli)) +(?=(?:był +)?(?:" + keys + ") )", "giu");

// Sprowadza zapisy granicy do jednej postaci, żeby porównanie treści warunku nie zgłaszało samej redakcji.
export function plainLimits(text) {
  const cuts = [];
  for (const x of limits(text)) {
    const raw = text.slice(x.at, x.at + x.size);
    const from = x.skip ?? x.at;
    let to = x.at + x.size, next = x.key;
    if (x.behind) {
      const amount = raw.match(new RegExp("^" + value, "iu"))?.[0];
      if (!amount) continue;
      const rest = x.amount === undefined
        ? raw.slice(amount.length).replace(new RegExp(gap + "(?:" + joined + "(?:" + more + "|" + less + ")|z +\\p{L}+)$", "iu"), "").replace(/^\+$/u, "")
        : "";
      next += " " + amount + rest;
    } else {
      if (/^przekrocz(?:eni|on)|ając|wszy/iu.test(raw)) continue;
      if (/ł\p{L}*by|łby/iu.test(raw)) next = "byłby " + next;
      else if (/^(?:przekr|przewyż|sięg)\p{L}*(?:ł|li)/iu.test(raw)) next = "był " + next;
      if (/\p{N}/u.test(text[to] ?? "")) next += " ";
    }
    cuts.push([from, to, next]);
  }
  cuts.sort((a, b) => a[0] - b[0]);
  let out = "", last = 0;
  for (const [from, to, next] of cuts) {
    if (from < last) continue;
    out += text.slice(last, from) + next;
    last = to;
  }
  out += text.slice(last);
  for (const [key, rx] of named) out = out.replace(rx, key);
  return out.replace(linking, (_, past) => past ? "był " : "").replace(/był +był /gu, "był ");
}
