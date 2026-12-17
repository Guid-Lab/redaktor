// Przyimek przed nazwą chwili: „do piątku”, „po piątku”, „w piątek”, „przed 15 maja”, „po godzinie 16”.
// Dzień i godzina zostają te same, a termin się zmienia. Moduł podaje nazwę chwili i związek z nią.
import { readClocks, spokenHour } from "./clock.mjs";
import { romanMonth } from "./dates.mjs";

const edge = "(?![\\p{L}\\p{N}_])";
const group = (list) => "(?:" + list.join("|") + ")";

// Nazwa chwili i jej formy po „do/od”, „po”, „przed” oraz w odpowiedzi na pytanie „kiedy”.
const named = [
  ["poniedziałek", "poniedziałku", "poniedziałku", "poniedziałkiem", "poniedziałek"],
  ["wtorek", "wtorku", "wtorku", "wtorkiem", "wtorek"],
  ["środa", "środy", "środzie", "środą", "środę"],
  ["czwartek", "czwartku", "czwartku", "czwartkiem", "czwartek"],
  ["piątek", "piątku", "piątku", "piątkiem", "piątek"],
  ["sobota", "soboty", "sobocie", "sobotą", "sobotę"],
  ["niedziela", "niedzieli", "niedzieli", "niedzielą", "niedzielę"],
  ["weekend", "weekendu", "weekendzie", "weekendem", "weekend"],
  ["święta", "świąt", "świętach", "świętami", "święta"],
  ["wakacje", "wakacji", "wakacjach", "wakacjami", "wakacje"],
  ["ferie", "ferii", "feriach", "feriami", "ferie"],
  ...[["stycz", "eń", "nia", "niu", "niem"], ["lut", "y", "ego", "ym", "ym"], ["mar", "zec", "ca", "cu", "cem"],
    ["kwie", "cień", "tnia", "tniu", "tniem"], ["maj", "", "a", "u", "em"], ["czerw", "iec", "ca", "cu", "cem"],
    ["lip", "iec", "ca", "cu", "cem"], ["sierp", "ień", "nia", "niu", "niem"], ["wrze", "sień", "śnia", "śniu", "śniem"],
    ["październik", "", "a", "u", "iem"], ["listopad", "", "a", "zie", "em"], ["grud", "zień", "nia", "niu", "niem"],
  ].map(([stem, ...ends]) => [...ends.map((end) => stem + end), stem + ends[2]]),
  ["południe", "południa", "południu", "południem", "południe"],
  ["wieczór", "wieczora", "", "wieczorem", ""],
  ["noc", "nocy", "", "nocą", "nocy"],
];
// „Najbliższy”, „ten” i „przyszły” stoją między przyimkiem a nazwą dnia. „Każdy piątek” to wiele dni, więc go nie ma.
const modifier = "(?:(?:najbliższ|przyszł|następn|kolejn|zeszł|ubiegł|ostatni|pierwsz|późn|wczesn)(?:ego|ej|[yi]m|ą|ę|[yi]|ych|[ye]|iej)?|t(?:ego|ej|ym|en|ę|ą|ych)) +";
const days = new Set(named.slice(0, 7).map(([name]) => name));
const forms = { do: 1, od: 1, po: 2, przed: 3, w: 4 };
const byForm = Object.fromEntries(Object.entries(forms).map(([lead, i]) => [lead, new Map(named.filter((row) => row[i]).map((row) => [row[i], row[0]]))]));
const beforeName = new RegExp("(?:^|[^\\p{L}\\p{N}_-])(?:(do|od|po|przed) +(?:dni(?:u|a|em) +)?|(w|we|podczas|przez) +(?:cał[yąe] +)?)(?:" + modifier + ")?("
  + group([...new Set(named.flatMap((row) => row.slice(1)).filter(Boolean))]) + ")" + edge, "gu");
// „Do końca roku”, „po końcu roku” i „pod koniec roku”. Samo „od początku” bywa zwrotem, więc potrzebna jest nazwa okresu.
const stretch = group(["roku", "miesiąca", "tygodnia", "kwartału", "półrocza", "semestru", "sezonu", "dnia", "wakacji", "ferii", ...named.slice(11, 23).map((row) => row[1])]);
const turning = new RegExp("(?:^|[^\\p{L}\\p{N}_-])(?:(do|od|po|przed|z|pod|na|w) +)(końca|końcu|końcem|koniec|początku|początkiem|początek|połowy|połowie|połową) +((?:\\p{L}+(?:ego|iej|ej|ych) +)?" + stretch + ")" + edge, "gu");
// Dzień i godzina zapisane cyframi. „Od” i „do” przed cyfrą należą do sygnału GRANICA.
const months = group(["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"]);
const dated = new RegExp("(?:^|[^\\p{L}\\p{N}_.,:/-])(?:(\\p{L}+) +)?(?:dni(?:u|a|em) +)?(\\d{1,2}) +(" + months + ")" + edge, "gu");
const hour = new RegExp("(?:^|[^\\p{L}\\p{N}_-])(o|po|przed|do|od) +(?:(godz\\.|godzin(?:ie|ą|y)) +)?(\\d{1,2})(?:[:.](\\d{2}))?(?![\\p{L}\\p{N}_:]|[.,]\\d)", "gu");
const yearly = new RegExp("(?:^|[^\\p{L}\\p{N}_-])(w|po|przed) +(?:rok(?:u|iem) +)?((?:19|20)\\d{2}) +(?:r\\.?|rok(?:u|iem))" + edge, "gu");
// „Od III 2026 r.” i „do 03.2026 r.”: miesiąc zapisany liczbą.
const numbered = new RegExp("(?:^|[^\\p{L}\\p{N}_-])(do|od|po|przed|w|we)[ *_]+(?:(i{1,3}|i[vx]|vi{0,3}|xi{0,2})[ .]+(?:19|20)\\d\\d *r|(0?[1-9]|1[0-2])[./](?:19|20)\\d\\d(?![\\p{L}\\p{N}]|[./-]\\d))", "gu");
const ordinals = { pierwsz: 1, drug: 2, trzeci: 3, czwart: 4, piąt: 5, szóst: 6, siódm: 7, ósm: 8, dziewiąt: 9, dziesiąt: 10, jedenast: 11, dwunast: 12, trzynast: 13,
  czternast: 14, piętnast: 15, szesnast: 16, siedemnast: 17, osiemnast: 18, dziewiętnast: 19, dwudziest: 20 };
const spoken = new RegExp("(?:^|[^\\p{L}\\p{N}_-])(o|po|przed) +(?:godzin(?:ie|ą) +)?(" + Object.keys(ordinals).join("|") + ")(?:iej|ej|ią|ą)(?= *(?:$|[,;:)]| (?:rano|wieczorem|po +południu|w +nocy|i|lub|albo|oraz)" + edge + "))", "gu");

// „Termin mija w piątek” znaczy „do piątku”, a „kurs zaczyna się w piątek” znaczy „od piątku”.
const closing = /(?<!\p{L})(?:upływ|upłyn|mija|mini|(?:za|s|u)?kończ|ostatni|ostateczn|zamyka|zamkn(?!ięt)|wygas|trac[ią]|przesta[jn]|termin\p{L}* +(?:płatn|zapłat|wpłat|składan|złożen|zgłosz|zgłasz|nadsył|nadesł|zwrot))/u;
const opening = /(?<!\p{L})(?:(?:za|roz)(?:czyn|czni|czę|czą|pocz)|start|rusz|wch?odzi|wejdzie|wejdą|wesz[łl]|wszed|otw(?:ier|orz|arci)|pierwsz|począt|odkąd|wznow|wznaw|wprowadz)/u;
// „Zamknięte do poniedziałku” znaczy tyle co „otwarte od poniedziałku”, więc przy przerwie oba kierunki się wymieniają.
const paused = /(?<!\p{L})(?:zamknię|nieczynn|niedostępn|wyłączon|wstrzyman|zawieszon|nie +(?:\p{L}+ +)?(?:działa|pracuj|przyjmuj|wydaj))/u;
// „Najpóźniej w piątek” i „nie wcześniej niż w piątek” podają granicę innym słowem. Czyta ją sygnał GRANICA.
const bounded = /(?:najpóźniej|najwcześniej|najdalej|niż|około|ok\.|między|pomiędzy) *$/u;

// Zwraca wpisy o chwilach w jednym zdaniu. „Taken” to miejsca przyimków, których starszy czytnik nie powinien czytać drugi raz.
export function readPoints(lower) {
  const out = [], taken = new Set();
  if (!/[\p{L}]/u.test(lower)) return { out, taken };
  const ends = closing.test(lower), begins = opening.test(lower);
  const pause = paused.test(lower) ? "!" : "";
  const now = "w" + (ends ? "<" : "") + (begins ? ">" : "");
  const put = (m, lead, key, value) => {
    const at = m.index + (/^[\p{L}\p{N}]/u.test(m[0]) ? 0 : 1);
    if (lead && bounded.test(lower.slice(0, at))) { taken.add(at); return; }
    taken.add(at);
    out.push({ key, value, at, stop: m.index + m[0].length });
  };
  for (const m of lower.matchAll(beforeName)) {
    const lead = m[1] ?? "w", name = byForm[lead].get(m[3]);
    if (name) put(m, lead, name, lead === "w" ? now : lead);
  }
  for (const m of lower.matchAll(/(?<![\p{L}\p{N}_-])(?<!(?:przed|nad|pod|z) +(?:\p{L}+ +)?)wieczorem(?![\p{L}\p{N}_])/gu)) put(m, "w", "wieczór", now);
  if (/\d/u.test(lower)) for (const m of lower.matchAll(numbered)) {
    const month = m[2] ? romanMonth(m[2]) : Number(m[3]), lead = m[1] === "we" ? "w" : m[1];
    if (month) put(m, lead, named[10 + month][0], lead === "w" ? now : lead);
  }
  for (const m of lower.matchAll(turning)) {
    if (m[1] === "z" && !m[2].endsWith("em")) continue;
    const kind = { p: "połowa", k: "koniec" }[m[2][0] + (m[2].startsWith("pocz") ? "!" : "")] ?? "początek", lead = /^(?:z|pod|na|w)$/u.test(m[1]) ? "w" : m[1];
    put(m, lead, kind + " " + m[3], lead === "w" ? now : lead);
  }
  for (const m of lower.matchAll(dated)) {
    if (m[1] === "od" || m[1] === "do" || m[1] === "a" || m[1] === "z") continue;
    if (bounded.test(lower.slice(0, m.index + m[0].indexOf(m[2])).trimEnd())) continue;
    const lead = /^(?:po|przed)$/u.test(m[1] ?? "") ? m[1] : "w";
    put(m, lead, Number(m[2]) + " " + m[3], lead === "w" ? now : lead);
  }
  const clocks = new Map(readClocks(lower).map((x) => [x.at, x.h]));
  for (const m of lower.matchAll(hour)) {
    if (!m[2] && (!m[4] || /^(?:do|od)$/u.test(m[1]))) continue;
    if (Number(m[3]) > 24) continue;
    put(m, m[1], "godzina " + (clocks.get(m.index + m[0].search(/\d/u)) ?? Number(m[3])) + ":" + (m[4] ?? "00"), m[1] === "o" ? now : m[1]);
  }
  for (const m of lower.matchAll(yearly)) put(m, m[1], "rok " + m[2], m[1] === "w" ? now : m[1]);
  for (const m of lower.matchAll(spoken)) put(m, m[1], "godzina " + (spokenHour(ordinals[m[2]], lower.slice(m.index + m[0].length, m.index + m[0].length + 40).trimStart(), lower.slice(Math.max(0, m.index - 40), m.index)) ?? ordinals[m[2]]) + ":00", m[1] === "o" ? now : m[1]);
  // „Od poniedziałku do piątku” to jeden zakres. Jego zmianę zgłasza TERMIN, a tutaj liczy się tylko odwrócenie.
  out.sort((a, b) => a.at - b.at);
  for (const [i, x] of out.entries()) {
    const next = out[i + 1];
    if (x.value === "od" && next?.value === "do" && next.at - x.stop <= 1) { x.value = "od…"; next.value = "do…"; }
  }
  for (const x of out) if (x.value === "od" || x.value === "do") x.value += pause;
  return { out, taken };
}

const pairs = new Set(["do/po", "do/od", "do/w", "od/w", "po/w", "przed/w", "po/przed", "od/przed"]);
export function pointChanged(key, x, y) {
  if (x === y) return false;
  const range = x.endsWith("…") || y.endsWith("…");
  const [p, q] = [x, y].map((value) => value.replace(/…$/u, ""));
  const simple = [p, q].map((value) => value.replace(/[<>!]+$/u, "")).sort();
  if (simple[0] === simple[1]) return false;
  if (range) return simple.join("/") === "do/od";
  // Przerwa „do poniedziałku” kończy się wtedy, gdy zaczyna się działanie „od poniedziałku” albo „w poniedziałek”.
  if (p.endsWith("!") !== q.endsWith("!")) {
    if (simple.join("/") === "do/od") return false;
    const opened = [p, q].find((value) => value.startsWith("w"));
    if (opened) return !((simple[0] === "do" && opened.includes(">")) || (simple[0] === "od" && opened.includes("<")));
  }
  const when = [p, q].find((value) => value.startsWith("w")) ?? "";
  if ((when.includes("<") && simple.includes("do")) || (when.includes(">") && simple.includes("od"))) return false;
  if (days.has(key) && ["do/przed", "od/po"].includes(simple.join("/"))) return true;
  return pairs.has(simple.join("/"));
}
