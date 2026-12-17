// Pory dnia: „rano”, „poranna zmiana”, „po południu”, „wieczorem”, „na noc”, „o świcie”.
// Przyimek przy południu i północy („do południa”, „po południu”) porównuje points.mjs, a tutaj liczy się sama pora.
import { clockTail, readClocks } from "./clock.mjs";

const start = "(?<![\\p{L}\\p{N}_-])", edge = "(?![\\p{L}\\p{N}_])", gap = "[ *_]+";
const ends = "(?:[yaeą]|ego|ej|emu|ym|ych|ymi)";
// Kolejno: klucz, formy. „Do południa” i „przed południem” to ta sama pora. „Rana” bez przyimka to także skaleczenie, a „południe” i „północ” to także strony świata.
const names = [
  ["świt", "(?:nad" + gap + "ranem|świ(?:t|tu|tem|cie))"],
  ["rano", "(?:rano|rank(?:a|u|iem|i|ami|ach)|ranek|porank(?:a|u|iem|i|ami|ach|ów)|poranek|porann" + ends + "|(?<=(?:z|od|do)" + gap + "(?:samego" + gap + "|białego" + gap + ")?)rana)"],
  ["przedpołudnie", "(?:przed" + gap + "(?:samym" + gap + ")?południem|do" + gap + "(?:samego" + gap + ")?południa|przedpołudni(?:e|a|u|em|ami|ach|ow" + ends + "))"],
  ["południe", "(?:w|od)" + gap + "(?:sam(?:o|ego)" + gap + ")?południ[ea]"],
  ["popołudnie", "(?:po" + gap + "południu|popołudni(?:e|a|u|em|ami|ach|ow" + ends + "))"],
  ["zmierzch", "(?:zmierzch(?:u|em)?|zmrok(?:u|iem)?)"],
  ["wieczór", "(?:wieczór|wieczor(?:a|u|em|y|ów|ami|ach)|wieczorn" + ends + ")"],
  ["północ", "(?:(?:o|od|przed|po|do)" + gap + "(?:sam(?:ej|ą)" + gap + ")?północ(?:y|ą))"],
  ["noc", "(?:noc(?:y|ą|e|ami|ach)?|nocn" + ends + ")"],
];
const part = new RegExp(start + "(?:" + names.map(([, form], i) => "(?<p" + i + ">" + form + ")").join("|") + ")" + edge, "giu");
const hint = /(?:ran(?:o|a|e[km]|k)|porann|świ[tc]|połudn|półn|zm(?:ierzch|rok)|wiecz|noc)/iu;
export const opensWithPart = (text) => hint.test(text.trimStart().slice(0, 40));
const whole = new RegExp("^(?:" + names.map(([key]) => key).join("|") + ")(?:\\+|$)", "u");
export const isDayPart = (key) => whole.test(key);

// „O 8 rano”, „o ósmej wieczorem” i „rano o 8.00”: porę podaje już godzina.
const afterHour = /(?:(?<![\p{L}\p{N}.,])(?:godz(?:\.|in\p{L}*)[ *_]*)?\d{1,2}(?:[.:]\d{2})?|(?<!\p{L})(?:pierwsz|drugi|trzeci|czwart|piąt|szóst|siódm|ósm|dziewiąt|dziesiąt|jedenast|dwunast)(?:ej|ą|a))(?:[ *_]+trzydzieści)?[ *_]+(?:(?:we?|nad)[ *_]+)?$/iu;
const beforeHour = /^[ *_]*,?[ *_]*(?:o|od|do|po|przed|między|pomiędzy)[ *_]+(?<named>godz(?:\.|in\p{L}*)[ *_]*)?(?:\d{1,2}(?:[.:]\d{2}(?!\d)|(?<tail>(?![\d:]|[.,]\d| \d)))|(?:pierwsz|drugi|trzeci|czwart|piąt|szóst|siódm|ósm|dziewiąt|dziesiąt|jedenast|dwunast)ej)/iu;
// „Od południa do 20.00” i „od rana do 15” to przedział, w którym pora sama jest początkiem.
const starts = /(?:^|[^\p{L}])(?:od|do|z)[ *_]+(?:sam\p{L}+[ *_]+)?\p{L}+$/iu;
function hourAfter(text, upTo) {
  const m = beforeHour.exec(text);
  return Boolean(m) && !(starts.test(upTo) && !/^[ *_]*,?[ *_]*o[ *_]/iu.test(text)) && (m.groups.tail === undefined || m.groups.named !== undefined || clockTail(text.slice(m[0].length)));
}
// Sama mała liczba to raczej ilość: „1 tabletka rano i 2 wieczorem”.
const amount = /(?<![\p{L}\p{N}.,])[1-4][ *_]+(?:po[ *_]+)?$/u;
// „Trzy noce” to liczba noclegów, „dobry wieczór” to powitanie, „Wielka Noc” to święto, a „dzień i noc” to cała doba.
const other = {
  noc: /(?:\d|(?<!\p{L})(?:dwie|dwóch|trzy|trzech|cztery|czterech|pięć|pięciu|sześć|sześciu|siedem|siedmiu|osiem|ośmiu|dziewięć|dziesięć|kilka|kilku|parę|wielu?|ile|liczb[aęy]|koszt\p{L}*|cen[aęy]|wielk\p{L}+|dobr\p{L}+|(?:dzień|dnia|dniem|dni|dniami)[ *_]+(?:i|oraz)(?:[ *_]+w[e]?)?))[ *_]+$/iu,
  wieczór: /(?<!\p{L})(?:dobry|dobrego|udanego|miłego)[ *_]+$/iu,
};
const roundTheClock = /^[ *_]+(?:i|oraz)[ *_]+(?:we?[ *_]+)?(?:dzień|dniem|dniami)(?!\p{L})/iu;
// „Co rano” i „każdego ranka” znaczą „codziennie rano”. Przecinek przed „co” zapowiada pytanie: „nie wiem, co noc przyniesie”.
const daily = /(?<!\p{L})(?:każd(?:ego|ej|y|ą)|(?<!,[ *_]*)co)(?=[ *_]+$)/iu;
const single = /^(?:rano|ran(?:ek|ka)|poran(?:ek|ka)|popołudni[ea]|wieczór|wieczor[au]|noc[yą]?)$/iu;
const link = /^(?:,|,? +(?:i|oraz|lub|albo|bądź|jak +(?:i|też|również)))(?: +(?:także|też|również))?(?: +(?:we?|na|o|nad|z|od|do|po|przed))?(?: +\p{L}+m)? +$/iu;
const reach = 60;

function read(text) {
  const tokens = [];
  let clocks;
  const timed = (at, stop) => (clocks ??= readClocks(text)).some(x => x.from <= at && x.end >= stop);
  for (const m of text.matchAll(part)) {
    const index = names.findIndex((_, i) => m.groups["p" + i] !== undefined), key = names[index][0], at = m.index, stop = at + m[0].length;
    const before = text.slice(Math.max(0, at - reach), at), after = text.slice(stop, stop + 70), prev = tokens.at(-1);
    const hour = afterHour.test(before) && (key === "noc" || key === "świt" || !amount.test(before) || timed(at, stop));
    if (hour || hourAfter(after, text.slice(Math.max(0, at - 20), stop)) || other[key]?.test(before) || (key === "noc" && roundTheClock.test(after))) continue;
    const every = single.test(m[0]) && daily.exec(before);
    if (every) every.index += at - before.length;
    tokens.push({ index, every, at, stop, joined: prev && link.test(text.slice(prev.stop, at)) });
  }
  return tokens;
}

// Zwraca wpisy, które zaczynają się przed znakiem o numerze „end”. Pory wymienione po kolei to jeden wpis,
// więc „rano i wieczorem” i „wieczorem i rano” mają ten sam klucz.
// „Before” to koniec poprzedniego wiersza, a pory należące do wpisu z tamtego wiersza są pominięte.
export function dayParts(text, end = text.length, before = "") {
  if (!hint.test(text)) return [];
  const full = before + text, from = before.length, tokens = read(full), list = [];
  for (const token of tokens) {
    const last = list.at(-1);
    if (token.joined) {
      last.parts.push(token.index);
      last.stop = token.stop;
    } else list.push({ parts: [token.index], at: token.at, stop: token.stop });
  }
  const often = tokens.filter(x => x.every && x.every.index >= from && x.every.index < from + end)
    .map(({ every }) => ({ id: "ZAKRES", at: every.index - from, size: every[0].length, key: "codziennie" }));
  return often.concat(list.filter(x => x.at >= from && x.at < from + end).map(x => ({ id: "TERMIN", at: x.at - from, size: x.stop - x.at, use: "pora",
    key: [...new Set(x.parts)].sort((a, b) => a - b).map(i => names[i][0]).join("+") })));
}

// „Po południu” i „przed południem”: zmianę przyimka pokazuje już RELACJA-CZASU, więc drugi alarm nic nie dodaje.
const noon = new RegExp(start + "(?:w|od|do|po|przed)" + gap + "(?:sam\\p{L}+" + gap + ")?południ", "iu");
export function repeatedNoon(changes, redundant) {
  const within = (outer, inner) => outer && inner.line >= outer.line && inner.line <= (outer.endLine ?? outer.line);
  for (const c of changes) {
    if (c.id !== "TERMIN" || !noon.test(c.before?.frag ?? "") || !noon.test(c.after?.frag ?? "")) continue;
    if (changes.some(x => x.id === "RELACJA-CZASU" && within(x.before, c.before) && within(x.after, c.after))) redundant.add(c);
  }
}
