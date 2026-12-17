// Ten sam termin w innym zapisie: „do dnia 15 maja” i „najpóźniej 15 maja”, „od 1 maja do 31 maja” i „1–31 maja”,
// „do godz. 16” i „do 16:00”, „nabór kończy się 15 maja” i „nabór trwa do 15 maja”.
// Moduł czyta granicę (od, do, w) razem z dniem lub godziną. Zdejmuje sygnały tylko wtedy, gdy zgadza się jedno i drugie.
import { hourWord, readClocks } from "./clock.mjs";
import { romanDay, romanMonth } from "./dates.mjs";
import { wordAmounts } from "./numerals.mjs";

const start = "(?<![\\p{L}\\p{N}_])", edge = "(?![\\p{L}\\p{N}_])";
const mark = "[*_]{0,3}", gap = mark + " +" + mark;
const monthForms = [
  ["stycznia", "styczniu"], ["lutego", "lutym"], ["marca", "marcu"], ["kwietnia", "kwietniu"], ["maja", "maju"], ["czerwca", "czerwcu"],
  ["lipca", "lipcu"], ["sierpnia", "sierpniu"], ["września", "wrześniu"], ["października", "październiku"], ["listopada", "listopadzie"], ["grudnia", "grudniu"],
];
const monthOf = new Map(monthForms.flatMap((forms, i) => forms.map((form) => [form, i + 1])));
const genitive = "(?:" + monthForms.map((x) => x[0]).join("|") + ")";
const dayOf = new Map([
  ["poniedziałek", "poniedziałku"], ["wtorek", "wtorku"], ["środę", "środy"], ["czwartek", "czwartku"],
  ["piątek", "piątku"], ["sobotę", "soboty"], ["niedzielę", "niedzieli"],
].flatMap((forms, i) => forms.map((form) => [form, i])));
const lastDay = [31, 0, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const yearTail = "(?:" + gap + "(\\d{4})(?![\\d.,]\\d))?(?: *(?:r\\.|roku" + edge + "|br\\.|bieżącego +roku" + edge + "))?";
// Przed liczbą nie może stać „-”, chyba że zamyka zakres: „1-31 maja”, „8:00-16:00”.
const open = "(?<![\\p{L}\\p{N}_.,:/§])(?<!(?<!(?:^|[ (*_])(?:\\d{1,2}(?:[.:]\\d{2}|\\.\\d{1,2}\\.\\d{4})?))-)";
const point = new RegExp([
  open + romanDay,
  open + "(?<day>\\d{1,2})" + gap + "(?<month>" + genitive + ")" + edge + yearTail.replace("(\\d{4})", "(?<year>\\d{4})"),
  open + "(?<d>\\d{1,2})\\.(?<m>\\d{1,2})\\.(?<y>\\d{4})(?![\\d]|[.,:/]\\d|-(?!\\d{1,2}\\.\\d{1,2}\\.\\d{4})\\d)(?: *(?:r\\.|roku" + edge + "))?",
  "końca" + gap + "(?:(?<endMonth>" + genitive + ")" + edge + yearTail.replace("(\\d{4})", "(?<endYear>\\d{4})") + "|(?<endOfYear>\\d{4}) *(?:r\\.|roku" + edge + ")|roku +(?<endOfNamed>\\d{4})(?!\\d))",
  open + "(?<hour>[01]?\\d|2[0-4])(?:(?<colon>:)|\\.)(?<minute>[0-5]\\d)(?![\\d]|[.,:/%]\\d|-(?!\\d{1,2}[.:]\\d\\d(?![\\d-]))\\d| *(?:%|zł|r\\.))",
  start + "(?<near>(?:najbliższ|przyszł|następn)\\p{L}+ +)?(?<name>" + [...dayOf.keys()].join("|") + ")" + edge,
  start + "(?<only>" + [...monthOf.keys()].join("|") + ")" + edge + yearTail.replace("(\\d{4})", "(?<onlyYear>\\d{4})"),
  "(?<![\\p{L}\\p{N}_,:/§-]|\\d\\.)(?<bare>\\d{1,2})(?![\\p{L}\\p{N}_:/%§]|[.,]\\d| ?(?:%|zł|°)| \\d{3})",
].join("|"), "gu");
const hint = /\d|(?<!\p{L})(?:poniedział|wtor|środ|czwart|piąt|sobot|niedziel)|(?:stycz|lut[ey]|mar[ck]|kwie|maj|czerw|lip|sierp|wrze|paździer|listopad|grud)\p{L}/u;

// Słowo przed dniem lub godziną. „Z dniem” oznacza „od” albo, przy „wchodzi w życie” i „wygasa”, sam dzień.
const noun = "(?:" + gap + "(?:dni(?:a|u|em|ach)?|godz\\.|godzin(?:y|ie|ę|ą|ach)?))?";
const lead = new RegExp("(?<![\\p{L}\\p{N}]|[\\p{L}\\p{N}]_{1,3})(?:"
  + "(?<until>(?:(?:nie +(?:później|dalej) +niż|najpóźniej|najdalej)(?:" + gap + "(?:do|o|we?|na|z))?|(?:aż +)?do)" + noun + ")"
  + "|(?<since>(?:(?:nie +wcześniej +niż|najwcześniej)(?:" + gap + "(?:od|o|we?|z))?|(?:(?:począwszy|poczynając) +)?od)" + noun + ")"
  + "|(?<with>z" + gap + "dniem)"
  + "|(?<between>(?:po)?między" + noun + ")"
  + "|(?<other>(?:po|przed|około|ok\\.|koło|sprzed|na|ponad|przez|za|nad|pod|z|ze|co|każd\\p{L}+|niż|najpóźniej|najwcześniej|a|§|art\\.|ust\\.|pkt|nr|poz\\.|str\\.|rozdzia\\p{L}+|punkt\\p{L}*|stron\\p{L}*)" + noun + ")"
  + "|(?<at>(?:we?|o)" + noun + "|dni(?:a|u|ach)|godz\\.|godzin(?:a|ie|ach))"
  + ")" + mark + " *" + mark + "$", "u");
const timeNoun = /(?:godz\.|godzin\p{L}*)[*_ ]*$/u;
// „Na początku maja” i „do połowy maja” to nie cały maj.
const partOfMonth = /(?<!\p{L})(?:koń|począ|poł[oó]w)\p{L}+[*_ ]+$/u;
const dash = /^ *[–—-] *$/u;
const series = new RegExp("^(?:,|,? +(?:i|oraz|lub|albo))" + gap.replace("+", "*") + "(?:(?:dni(?:a|u)|godz\\.|o|we?) +)?$", "u");
const upto = new RegExp("^" + gap + "do" + gap + "(?:(?:dnia|godz\\.|godziny) +)?$", "u");
const andTo = new RegExp("^" + gap + "a" + gap + "(?:(?:dniem|godz\\.|godziną) +)?$", "u");
// Same cyfry czytamy jak godziny tylko na końcu członu albo przed słowem, które nie jest jednostką.
const free = /^(?:$|[;:!?)»”"*_]|[.,](?!\d)| +(?:we?|i|oraz|a|lub|albo|od|rano|codziennie|bez|z|po|wieczorem|jest|są)(?!\p{L}))/u;

const closing = /(?<!\p{L})(?:(?:za|s|u)?kończ|upływ|upłyn|mija(?!\p{L}* +się)|mini[ęe]|zamyk|zamkn(?!ięt)|wyga[sś]|(?:ostateczn|ostatni)\p{L}* +(?:termin|dzień|dniem))/u;
const opening = /(?<!\p{L})(?:(?:za|roz)(?:czyn|czni|czę|czą|pocz)|rusz|start|otw(?:ier|orz)|w(?:chodz|ejdz|ejd|esz|szed)\p{L}* +w +życie|wprowadz)/u;
const closed = /(?<!\p{L})(?:termin|nab[oó]r|zgłosz|zapis|rekrutacj)/u;
// Początek lub koniec odpowiada granicy tylko przy czymś, co trwa: „kurs trwa od 3 marca”, „sklep działa do 18:00”.
const lasting = /(?<!\p{L})(?:(?:po)?trwa|działa|czynn|otwart|obowiązuj|obowiązyw|przyjmuj|pracuj|stosuj|stosowa|ważn|dostępn|mo[żg]|masz +czas|jest|są|będ)/u;
const breaks = /[;:!?()]|,(?!\d)|(?<!(?<!\p{L})(?:r|br|godz|ok|nr|np|ul|św|tj|tzw|m\.in))\.(?=\s|$)| (?:i|a|oraz|lub|albo|ale) /u;

// „Klasy od pierwszej do trzeciej” to numery, a nie godziny.
const numbered = /(?<!\p{L})(?:klas|stron|grup|lekcj|sal|lig|czę[śs]c|seri|edycj|pozycj|kategori|strof|zwrotk|warstw|stref|lini|kolejk|rund|tur|dekad|alej|brygad|dywizj|kompani|gimnazj)\p{L}*[^.;,]*$/u;
const spokenRange = /(?<!\p{L})(od +)(\p{L}+ej(?: +\p{L}+(?:ej|ści|naście|dzieścia))?)( +do +)(\p{L}+ej(?: +\p{L}+(?:ej|ści|naście|dzieścia))?)(?!\p{L})/gu;
const daytime = new RegExp("^" + gap + "(?:rano|wieczorem|nad" + gap + "ranem|po" + gap + "(?:południu|północy)|przed" + gap + "(?:południem|północą)|w" + gap + "(?:nocy|południe))" + edge, "u");
const reach = 400;
const dateKey = (y, m, d) => `${y || ""}-${m}-${d}`;

// Nowy punkt, nagłówek i komórka tabeli nie są dalszym ciągiem poprzedniego wiersza.
const fresh = /^\s*(?:[#|+–—-]|\*(?!\*|\p{L}|\p{N})|\d+[.)]\s|$)/u;
const lower = (text) => {
  const out = text.toLowerCase();
  return (out.length === text.length ? out : text.replace(/[A-ZĄĆĘŁŃÓŚŹŻ]/gu, (x) => x.toLowerCase())).replace(/[\u00a0\u202f\t]/gu, " ");
};
// Termin może być złamany w dowolnym miejscu: „Wniosek złóż do↵15 maja”. Dlatego czytamy cały akapit naraz.
function readText(rows) {
  const out = [];
  for (let i = 0; i < rows.length;) {
    const top = i;
    do i++; while (i < rows.length && !fresh.test(rows[i]) && !/^\s*(?:[#|]|$)/u.test(rows[i - 1]));
    if (rows.slice(top, i).some((row) => hint.test(row.toLowerCase()) || hourWord.test(row))) out.push(...readBlock(rows.slice(top, i), top));
  }
  return out;
}

// Zwraca granice z jednego akapitu: kierunek, dzień lub godzinę oraz miejsce razem ze słowem granicznym.
function readBlock(rows, top) {
  const raw = rows.join("\n"), starts = [0];
  for (const row of rows) starts.push(starts.at(-1) + row.length + 1);
  const line = lower(raw).replace(/\n[ >]*/gu, (x) => " ".repeat(x.length));
  // Kolumnę liczymy od poprzedniego miejsca w tym samym wierszu, bo bardzo długi wiersz ma tysiące terminów.
  let row = 0, last = 0, column = 1;
  const place = (at) => {
    const was = row;
    while (starts[row + 1] <= at) row++;
    while (starts[row] > at) row--;
    if (row !== was || at < last) { last = starts[row]; column = 1; }
    column += [...raw.slice(last, at)].length;
    last = at;
    return { row: top + row, column };
  };
  const tokens = [], clocks = new Map(readClocks(line).map((x) => [x.at, x]));
  for (const m of line.matchAll(point)) {
    const g = m.groups, x = { at: m.index, stop: m.index + m[0].length };
    if (g.day) Object.assign(x, { type: "date", y: g.year, m: monthOf.get(g.month), d: Number(g.day) });
    else if (g.romanDay) Object.assign(x, { type: "date", y: g.romanYear, m: romanMonth(g.romanMonth ?? g.romanOnly), d: Number(g.romanDay) });
    else if (g.d) Object.assign(x, { type: "date", y: g.y, m: Number(g.m), d: Number(g.d) });
    else if (g.endMonth || g.endOfYear || g.endOfNamed) {
      const month = g.endMonth ? monthOf.get(g.endMonth) : 12;
      if (lastDay[month - 1]) Object.assign(x, { type: "date", y: g.endYear ?? g.endOfYear ?? g.endOfNamed, m: month, d: lastDay[month - 1], end: true });
    } else if (g.hour) {
      if (g.colon || /(?<!\p{L})(?:o|od|do|po|przed|około|ok\.|koło|na|między|pomiędzy|godz\.|godzin\p{L}*)[*_ ]*$|\d *[–—-] *$/u.test(line.slice(Math.max(0, x.at - 20), x.at)) || /^ *[–—-] *\d{1,2}[.:]\d\d/u.test(line.slice(x.stop, x.stop + 8)))
        Object.assign(x, { type: "hour", h: Number(g.hour), min: g.minute });
    } else if (g.name) Object.assign(x, { type: "week", key: "t" + dayOf.get(g.name) + (g.near?.slice(0, 5) ?? "") });
    else if (g.only && !partOfMonth.test(line.slice(Math.max(0, x.at - 20), x.at))) Object.assign(x, { type: "month", key: "m" + monthOf.get(g.only) + (g.onlyYear ?? "") });
    else if (g.bare) Object.assign(x, { type: "bare", n: Number(g.bare) });
    // „Do 9 wieczorem” to „do 21:00”.
    const clock = clocks.get(x.at);
    if (clock && (g.hour || g.bare)) Object.assign(x, { type: "hour", h: clock.h, min: clock.m, stop: Math.max(x.stop, clock.end) });
    if (x.type === "date" && (x.m < 1 || x.m > 12 || x.d < 1 || x.d > 31)) x.type = undefined;
    tokens.push(x);
  }
  // „Od ósmej do szesnastej” to „od 8:00 do 16:00”. Pora dnia za godziną należy do niej.
  if (hourWord.test(line)) {
    for (const x of wordAmounts(line)) {
      if (x.id !== "GODZINA") continue;
      const stop = x.at + x.size, tail = daytime.exec(line.slice(stop, stop + 30));
      const [h, min] = x.key.split(":");
      tokens.push({ at: x.at, stop: stop + (tail?.[0].length ?? 0), type: "hour", h: Number(h), min });
    }
    // Bez pory dnia i słowa „godzina” to może być numer, np. klasy, więc liczy się tylko przy godzinach w drugiej wersji.
    for (const m of line.matchAll(spokenRange)) {
      if (!free.test(line.slice(m.index + m[0].length)) || numbered.test(line.slice(Math.max(0, m.index - 40), m.index))) continue;
      const pair = [m[2], m[4]].map((words) => wordAmounts("godzina " + words)), at = m.index + m[1].length;
      if (pair.some((x) => x.length !== 1 || x[0].id !== "GODZINA") || pair[0][0].size !== m[2].length || pair[1][0].size !== m[4].length) continue;
      for (const [x, from] of [[pair[0][0], at], [pair[1][0], at + m[2].length + m[3].length]]) {
        if (tokens.some((y) => y.at === from)) continue;
        const [h, min] = x.key.split(":");
        tokens.push({ at: from, stop: from + x.size, type: "hour", h: Number(h), min, loose: true, spoken: min === "00" ? [x.value] : [x.value, String(Number(min))] });
      }
    }
    tokens.sort((a, b) => a.at - b.at);
  }
  if (!tokens.length) return [];
  const between = tokens.map((x, i) => i ? line.slice(tokens[i - 1].stop, x.at) : "");
  const linked = (i) => i > 0 && i < tokens.length && (dash.test(between[i]) || series.test(between[i]) || upto.test(between[i]) || andTo.test(between[i]));
  // „1–31 maja 2026 r.” i „4, 5 i 6 maja”: miesiąc i rok stoją raz, przy ostatnim dniu.
  for (let i = tokens.length - 2; i >= 0; i--) {
    const x = tokens[i], next = tokens[i + 1];
    if (next.type !== "date" || next.end || !linked(i + 1)) continue;
    if (x.type === "bare" && x.n >= 1 && x.n < next.d) Object.assign(x, { type: "date", y: next.y, m: next.m, d: x.n });
    else if (x.type === "date" && !x.y && next.y && (x.m < next.m || x.m === next.m && x.d < next.d)) x.y = next.y;
  }
  const bareHour = (x) => x.type === "bare" && x.n <= 24;
  const asHour = (x) => Object.assign(x, { type: "hour", h: x.n, min: "00" });
  tokens.forEach((x, i) => {
    if (bareHour(x) && timeNoun.test(line.slice(Math.max(0, x.at - 20), x.at))) asHour(x);
    else if (bareHour(x) && i && tokens[i - 1].type === "hour" && linked(i) && free.test(line.slice(x.stop))) asHour(x);
  });
  for (let i = tokens.length - 2; i >= 0; i--) if (bareHour(tokens[i]) && tokens[i + 1].type === "hour" && linked(i + 1) && !series.test(between[i + 1])) asHour(tokens[i]);
  const out = [];
  tokens.forEach((x, i) => {
    const before = line.slice(Math.max(0, x.at - 48), x.at), g = lead.exec(before)?.groups ?? {};
    const from = () => x.at - before.length + lead.exec(before).index;
    const prev = tokens[i - 1], near = tokens[i + 1];
    const range = (j) => dash.test(between[j]) || upto.test(between[j]) && tokens[j - 1].dir === "od";
    if (bareHour(x)) {
      // „Od 8 do 16” i „o 16” bez jednostki: godzina, jeśli druga wersja poda ją wprost.
      const tail = free.test(line.slice(x.stop));
      const pair = near && bareHour(near) && upto.test(between[i + 1]) && free.test(line.slice(near.stop)) && /(?<!\p{L})od[*_ ]+$/u.test(before);
      const second = prev?.loose && prev.dir === "od" && upto.test(between[i]);
      if (pair || second || (tail && /(?<!\p{L})(?:o|od|do)[*_ ]+$/u.test(before))) Object.assign(asHour(x), { loose: true });
    }
    if (!x.type || x.type === "bare") return;
    if (x.type === "hour") x.key = "g" + x.h + ":" + x.min;
    if (x.type === "date") x.key = dateKey(x.y, x.m, x.d);
    x.from = x.at;
    if (prev?.type === x.type && dash.test(between[i]) && prev.dir && prev.dir !== "do") {
      if (prev.dir === "w") { prev.dir = "od"; prev.range = true; }
      x.dir = "do"; x.from = prev.stop; x.range = true;
    } else if (g.until) { x.dir = "do"; x.from = from(); x.range = prev?.dir === "od" && upto.test(between[i]); if (x.range) prev.range = true; }
    else if (g.since) { x.dir = "od"; x.from = from(); }
    else if (g.with) { x.dir = "z"; x.from = from(); }
    else if (prev?.type === "hour" && x.type === "hour" && prev.between && andTo.test(between[i])) { x.dir = "do"; x.from = prev.stop; prev.range = x.range = true; }
    else if (g.between) { x.dir = x.type === "hour" ? "od" : undefined; x.between = true; x.from = from(); }
    else if (prev?.type === x.type && series.test(between[i])) { x.dir = prev.dir === "w" ? "w" : undefined; x.listed = true; x.either = /(?:lub|albo)/u.test(between[i]); }
    else if (g.other) {
      x.dir = undefined;
      const side = /^(?:po|przed)(?!\p{L})/u.exec(g.other)?.[0];
      if (side) { x.side = side; x.from = from(); }
    }
    else { x.dir = "w"; if (g.at) x.from = from(); }
    if (x.end && x.dir !== "do" || /^ *\(?wyłącznie(?!\p{L})/u.test(line.slice(x.stop))) x.dir = undefined;
    if (!x.dir && !x.side) return;
    out.push(x);
  });
  for (const x of out) {
    const left = line.slice(Math.max(0, x.from - reach), x.from).split(breaks).at(-1), right = line.slice(x.stop, x.stop + reach).split(breaks)[0];
    const clause = left + " " + right;
    const ends = closing.test(clause), begins = opening.test(clause);
    x.clause = clause;
    if (x.dir === "z") x.dir = ends || begins ? "w" : "od";
    // „Kończy się do 15 maja” podaje najpóźniejszy dzień końca, więc to nie to samo co „trwa do 15 maja”.
    if (x.dir === "w") x.verb = ends === begins ? "" : ends ? "do" : "od";
    else if (x.dir === "do" && ends || x.dir === "od" && begins) x.dir += "!";
    const { row, column } = place(x.from);
    x.row = row;
    x.block = top;
    x.location = { line: row + 1, column, frag: raw.slice(x.from, x.stop) };
    x.text = line.slice(x.from, x.stop).replace(/[*_]/gu, "").replace(/ +/gu, " ").trim();
  }
  return out;
}

const bounds = (x, y) => x.verb === y.dir && (lasting.test(y.clause) || x.verb === "do" && closed.test(x.clause));
const equal = (x, y) => x.key === y.key && (x.dir === y.dir || x.both && y.both && x.both === y.both || x.dir === "w" && bounds(x, y) || y.dir === "w" && bounds(y, x));

// Najdłuższy wspólny ciąg: terminy stoją w obu wersjach w tej samej kolejności.
function align(a, b) {
  const best = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--)
    best[i][j] = equal(a[i], b[j]) ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const pairs = [];
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (equal(a[i], b[j]) && best[i][j] === best[i + 1][j + 1] + 1) pairs.push([a[i++], b[j++]]);
    else if (best[i + 1][j] >= best[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}

// „Jan do 5 maja, a Anna do 7 maja” i „Anna najpóźniej 5 maja, a Jan najpóźniej 7 maja”: dni stoją w tej samej
// kolejności, ale należą do kogo innego. Takich par nie uznajemy za równe.
const roots = (x) => x.roots ??= new Set((x.clause.match(/\p{L}{3,}/gu) ?? []).map((word) => word.slice(0, 4)));
const shared = (x, y) => [...roots(x)].filter((root) => roots(y).has(root)).length;
function keepOwners(pairs) {
  const moved = new Set();
  for (let i = 1; i < pairs.length; i++) {
    const [[a, b], [c, d]] = [pairs[i - 1], pairs[i]];
    if (a.key === c.key || a.block !== c.block || b.block !== d.block || a.clause === c.clause) continue;
    if (shared(a, d) + shared(c, b) > shared(a, b) + shared(c, d)) moved.add(i - 1).add(i);
  }
  return moved.size ? pairs.filter((_, i) => !moved.has(i)) : pairs;
}

// Miejsce w tekście jako dwie liczby. Fragment złamany między wierszami kończy się w ostatnim z nich.
const span = ({ line, column, frag }) => {
  const parts = frag.split("\n"), last = [...parts.at(-1)].length;
  return [line * 1e6 + column, parts.length > 1 ? (line + parts.length - 1) * 1e6 + last + 1 : line * 1e6 + column + last];
};
const overlaps = (x, location) => {
  if (!location?.frag) return false;
  const [from, to] = span(location), [start, stop] = x.span ??= span(x.location);
  return from < stop && to > start;
};

// „15–16 maja”, „od 15 do 16 maja” oraz „15 i 16 maja” to te same dwa dni, także na przełomie miesięcy.
const dayNumber = ({ type, key }) => {
  if (type === "week") return Number(key.slice(1));
  const [, year, month, day] = /^(\d*)-(\d+)-(\d+)$/u.exec(key) ?? [];
  return type === "date" && day ? Date.UTC(year || 2025, month - 1, day) / 864e5 : NaN;
};
function markTwoDays(list) {
  for (const [i, y] of list.entries()) {
    const x = list[i - 1];
    if (!x || x.type !== y.type || dayNumber(y) - dayNumber(x) !== 1) continue;
    const range = x.dir === "od" && y.dir === "do" && x.range && y.range;
    const listed = x.dir === "w" && y.dir === "w" && y.listed && !y.either && !x.listed && !list[i + 1]?.listed;
    if (range || listed) [x.both, y.both] = ["od", "do"];
  }
}

export function readBoundaries(rows) {
  const all = rows.map(readText);
  const both = all.map((list) => list.filter((x) => x.dir));
  if (!both[0].length || !both[1].length || both[0].length * both[1].length > 4e6) return { all, both: [[], []], pairs: [], used: new Set() };
  both.forEach(markTwoDays);
  const pairs = keepOwners(align(...both));
  return { all, both, pairs, used: new Set(pairs.flat()) };
}

const settledPairs = ({ pairs }) => pairs.filter(([a, b]) => a.text !== b.text || a.dir !== b.dir && a.both || a.range !== b.range && a.type === "week");
// Godziny słowne z ustalonych granic. Nie wracają potem jako liczby słowne zdania.
export const settledWords = (boundaries) => [0, 1].map((i) => settledPairs(boundaries)
  .flatMap((pair) => (pair[i].spoken ?? []).map((word) => ({ word, location: pair[i].location }))));

const signals = new Set(["GRANICA", "DATA", "LICZBA", "GODZINA", "TERMIN"]);
// Zdejmij z dalszego porównania granice, dni i godziny, które w obu wersjach znaczą to samo, a różnią się zapisem.
// Pozycje o tym samym kluczu zostają po obu stronach, bo inne reguły sprawdzają, do czego należą.
export function settleBoundaries(boundaries, sides) {
  const pairs = settledPairs(boundaries);
  if (!pairs.length) return sides;
  const settled = [0, 1].map((i) => new Set(pairs.map((pair) => pair[i])));
  const lines = boundaries.both.map((list) => {
    const out = new Map();
    for (const x of list) for (let n = x.location.frag.split("\n").length; n > 0; n--) {
      const line = x.row + n;
      out.has(line) ? out.get(line).push(x) : out.set(line, [x]);
    }
    return out;
  });
  const inside = sides.map((items, i) => {
    const out = new Map();
    for (const item of items) {
      if (!signals.has(item.id)) continue;
      const rows = (item.location?.frag ?? "").split("\n").flatMap((_, n) => lines[i].get(item.location.line + n) ?? []);
      const near = [...new Set(rows)].filter((x) => overlaps(x, item.location));
      if (near.length && near.every((x) => settled[i].has(x))) out.set(item, near);
    }
    return out;
  });
  // Klucze czytamy dla każdego terminu z pary, żeby wiedzieć, które pozycje ma też druga wersja.
  const marks = inside.map((found) => {
    const out = new Map();
    for (const [item, near] of found) for (const x of near) {
      if (!out.has(x)) out.set(x, new Set());
      out.get(x).add(item.id + item.key);
    }
    return out;
  });
  const partner = new Map(pairs.flatMap(([a, b]) => [[a, b], [b, a]]));
  return sides.map((items, i) => items.filter((item) => {
    const near = inside[i].get(item);
    return !near || near.some((x) => marks[1 - i].get(partner.get(x))?.has(item.id + item.key));
  }));
}

// „4–6 maja” i „4 i 6 maja” mają skrajne dni te same, ale inny zakres.
export function compareRanges(boundaries, changes) {
  const { both, used } = boundaries;
  for (const i of [0, 1]) for (const [j, x] of both[i].entries()) {
    const y = both[i][j + 1];
    if (!x.range || x.dir !== "od" || y?.dir !== "do" || !y.range || used.has(x) && used.has(y)) continue;
    const at = both[1 - i].findIndex((z, k) => z.key === x.key && z.dir === "w" && both[1 - i][k + 1]?.key === y.key && both[1 - i][k + 1].listed && both[1 - i][k + 1].dir === "w");
    if (at < 0) continue;
    const other = both[1 - i][at];
    if (changes.some((c) => [x, y].some((z) => overlaps(z, i ? c.after : c.before)))) continue;
    for (const z of [x, y, other, both[1 - i][at + 1]]) z.reported = true;
    changes.push({ id: "ZAKRES", before: i ? other.location : x.location, after: i ? x.location : other.location });
  }
}

// „Do dnia 15 maja” i „po 15 maja”: ten sam dzień lub godzina po innej stronie granicy. Dzień tygodnia czyta points.mjs.
const relation = (x) => x.side ?? (x.dir === "w" ? "w" : x.dir.slice(0, 2));
export function compareSides({ all }, changes) {
  const [first, second] = all.map((list) => {
    const out = new Map();
    for (const x of list) if (x.type === "date" || x.type === "hour") out.has(x.key) ? out.get(x.key).push(x) : out.set(x.key, [x]);
    return out;
  });
  for (const [key, list] of first) {
    const others = [...second.get(key) ?? []];
    const rest = list.filter((x) => {
      const at = others.findIndex((y) => relation(x) === relation(y));
      if (at >= 0) others.splice(at, 1);
      return at < 0;
    });
    for (const [i, x] of rest.entries()) {
      const y = others[i];
      // „Termin upływa 15 maja” i „do 15 maja” to ten sam dzień, gdy czasownik sam nazywa koniec lub początek.
      if (!y || x.reported || y.reported || x.both && x.both === y.both || [[x, y], [y, x]].some(([a, b]) => a.verb && (a.verb === relation(b) || b.dir === "w"))) continue;
      if (changes.some((c) => overlaps(x, c.before) || overlaps(y, c.after))) continue;
      changes.push({ id: "GRANICA", before: x.location, after: y.location });
    }
  }
}
