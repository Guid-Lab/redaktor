#!/usr/bin/env node
import { fileURLToPath } from "node:url";
import { readText } from "./lint-pl.mjs";
import { maskCode, proseLines, protectQuotes } from "./prose.mjs";
import { visible } from "./unicode.mjs";

const months = "stycznia lutego marca kwietnia maja czerwca lipca sierpnia września października listopada grudnia".split(" ");
const date = String.raw`\d{4}-\d{2}-\d{2}|\d{1,2}[./]\d{1,2}[./]\d{4}|\d{1,2} (?:${months.join("|")})(?: \d{4})?`;
const legal = String.raw`(?:art\.?|§|ust\.?|pkt\.?|par\.) *\d+[a-z]?|lit(?:\. *| +)[a-z]`;
const number = String.raw`[+−-]?(?:\d{1,3}(?: \d{3})+|\d+)(?:[.,]\d+)?`;
const scale = String.raw`tys\.?|tysiąc(?:a|em)?|tysięc(?:y|e|ach|ami)|mln|milion(?:a|y|ów|ach|ami)?|mld|miliard(?:a|y|ów|ach|ami)?`;
const unitForms = {
  h: "h|godz|godzin(?:y|ę|a|ie|ach|ami)?",
  min: "min|minut(?:y|ę|a|ach|ami)?",
  s: "s|sekund(?:ę|y|a|ach|ami)?",
  km: "km|kilometr(?:y|ów|a|em|ach|ami)?",
  m: "m|metr(?:y|ów|a|em|ach|ami)?",
  cm: "cm|centymetr(?:y|ów|a|em|ach|ami)?",
  mm: "mm|milimetr(?:y|ów|a|em|ach|ami)?",
};
const aliases = Object.entries(unitForms).map(([key, forms]) => [key, new RegExp("^(?:" + forms + ")$", "u")]);
const units = [
  "dni robocz(?:ych|e)|dni kalendarzow(?:ych|e)|dni|dzień roboczy|dzień kalendarzowy|dzień|dnia|dób",
  "tygodni(?:e|a)?|tydzień|miesięcy|miesiące|miesiąc|lat|rok|lata|kg|mg|g|ml|l|GB|MB|kWh|szt",
  ...Object.values(unitForms),
].join("|");
const dayNumbers = "jeden dwa trzy cztery pięć sześć siedem osiem dziewięć dziesięć jedenaście dwanaście".split(" ");
const dayWords = `(?:${dayNumbers.join("|")}) +(?:dnia?|dzień)(?: +(?:robocz(?:ych|e|y)|kalendarzow(?:ych|e|y)))?`;
const monthName = "we? +(?:styczniu|lutym|marcu|kwietniu|maju|czerwcu|lipcu|sierpniu|wrześniu|październiku|listopadzie|grudniu)";
const quantifier = "każd(?:y|a|e|ego|emu|ej|ą|ym|ych|ymi)|wszyscy|wszystk(?:ie|ich|im|imi|o)|zawsze";
const rules = {
  DATA: date,
  TERMIN: monthName + "|w +dniu +dzisiejszym|temu|dziś|dzisiaj|jutro|pojutrze|wczoraj|przedwczoraj|poniedziałek|wtorek|środ[ęa]|czwartek|piątek|sobot[ęa]|niedziel[ęa]",
  PRZEPIS: legal,
  GODZINA: String.raw`\d{1,2}:\d{2}(?::\d{2})?`,
  KWOTA: String.raw`${number} *(?:(?:${scale}) *)?(?:zł|pln|eur|euro|usd|[$€])(?: (?:netto|brutto))?`,
  PROCENT: String.raw`${number} *(?:%|‰|proc|procent(?:y|ów)?|p\.p)`,
  MIARA: String.raw`${number} *(?:${units})|${dayWords}`,
  ROZLICZENIE: "netto|brutto",
  LICZBA: String.raw`${number}(?: (?:${scale}))?`,
  GRANICA: "nie mniej niż|nie więcej niż|nie później niż|nie wcześniej niż|co najmniej|co najwyżej|najpóźniej|najwcześniej|minimum|maksimum|maksymalnie|minimalnie|około|ok\\.|ponad|powyżej|poniżej|mniej niż|więcej niż|(?:od|do)(?= [−+\\d-])",
  WARUNEK: "tylko wtedy,? gdy|pod warunkiem(?:,? że)?|o ile|jeśli|jeżeli|chyba że|z wyjątkiem|w razie|w przypadku|wyłącznie|tylko",
  MODALNOSC: "prawdopodobnie|przypuszczalnie|być może|może|mogą|można|mógłby|mogłaby|mogliby|powinien|powinna|powinni|powinno|powinny|musi|muszą|należy|trzeba|wolno|ma obowiązek|jest zobowiązan[aye]|zobowiązuje się|dopuszcza się|wymaga się|zakazuje się",
  NEGACJA: `nie +(?:${quantifier})|nie|nigdy|bez|brak|żaden|żadna|żadne|nikt|nic`,
  ZAKRES: quantifier + "|większość|większości|mniejszość|mniejszości|co do zasady|niektórzy|niektóre|czasami|zwykle|zazwyczaj|część|dowolny|dowolna|dowolne",
};
const alternatives = Object.entries(rules).map(([id, pattern]) => '(?<' + id + '>' + pattern + ')');
const pattern = new RegExp('(?<![\\p{L}\\p{N}_])(?:' + alternatives.join('|') + ')(?![\\p{L}\\p{N}_])', 'giu');

function dateKey(value) {
  if (value.includes("-")) return value;
  let [day, month, year] = value.split(/[ ./]/);
  if (months.includes(month)) month = String(months.indexOf(month) + 1);
  return [year ?? "", month.padStart(2, "0"), day.padStart(2, "0")].join("-");
}

const quantity = new RegExp(String.raw`^([+−-]?)(\d+)(?:[.,](\d+))?(${scale})?(.*)$`, "u");

function quantityKey(value) {
  const compact = value.replace(/ /g, "");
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
  const suffix = alias?.[0] ?? unit.replace("pln", "zł").replace(/euro|€/u, "eur").replace(/^proc(?:ent(?:y|ów)?)?$/, "%");
  return sign.replace("−", "-") + whole + (tail ? "." + tail : "") + suffix;
}

function keyOf(id, raw) {
  const lower = raw.toLowerCase().replace(/ +/g, " ");
  if (id === "DATA") return dateKey(lower);
  if (id === "MIARA" && /[GM]b$/i.test(raw)) return raw.replace(/ /g, "");
  if (id === "MIARA" && !/^[+−0-9-]/.test(lower)) {
    const [numeral, ...unit] = lower.split(" ");
    return String(dayNumbers.indexOf(numeral) + 1) + unit.join("");
  }
  if (id === "TERMIN") return ["dzisiaj", "w dniu dzisiejszym"].includes(lower) ? "dziś" : lower;
  if (id === "ZAKRES" && lower === "zazwyczaj") return "zwykle";
  if (id === "PRZEPIS") return lower.replace(/[. ]/g, "").replace(/^par/, "§");
  if (id === "MODALNOSC" && lower.startsWith("jest zobowiązan")) return "jest zobowiązany";
  if (id === "GODZINA") return lower.replace(".", ":").replace(/^(\d):/, "0$1:");
  if (["KWOTA", "LICZBA", "MIARA", "PROCENT"].includes(id)) return quantityKey(lower);
  if (id === "WARUNEK") return lower === "jeżeli" ? "jeśli" : lower.replace(",", "");
  if (id === "GRANICA") {
    if (["minimum", "minimalnie", "nie mniej niż"].includes(lower)) return "co najmniej";
    if (["maksimum", "maksymalnie", "nie więcej niż"].includes(lower)) return "co najwyżej";
    if (lower === "ok.") return "około";
  }
  return lower;
}

// Kwoty i jednostki wyodrębniono już wcześniej. Samo „9.00” jest niejednoznaczne.
function recognizeTimes(line, items) {
  function pair(a, b) {
    return a && b && (a.id === "GODZINA" || dotted(a)) && (b.id === "GODZINA" || dotted(b))
      && /^ *[–—-] *$/u.test(line.slice(a.at + a.raw.length, b.at));
  }
  function dotted(item) {
    return item.id === "LICZBA" && /^(?:[01]?\d|2[0-3])\.[0-5]\d$/.test(item.raw);
  }
  for (const [i, item] of items.entries()) {
    if (!dotted(item)) continue;
    const prefix = line.slice(Math.max(0, item.at - 32), item.at);
    if (!/(?:^|[^\p{L}])(?:godz\.?|godzinie|godziny|o|od|do) +$/iu.test(prefix)
        && !pair(items[i - 1], item) && !pair(item, items[i + 1])) continue;
    item.id = "GODZINA";
    item.key = keyOf(item.id, item.raw);
  }
}

// Z każdej warstwy bierzemy tylko nowo zasłonięte fragmenty, z oryginalną pisownią.
function extract(text) {
  const rows = text.split(/\r?\n/);
  const items = [];
  const code = maskCode(rows, () => {});
  const prose = proseLines(code);
  const plain = protectQuotes(prose, true);
  for (const [i, line] of rows.entries()) {
    const found = [];
    function add(id, at, raw, key = raw) {
      found.push({ id, at, raw, key });
    }
    function protectedParts(input, masked, id) {
      if (masked === input) return;
      if (!masked) return add(id, 0, input);
      for (const m of masked.matchAll(/\uFFFC+/g)) {
        const part = input.slice(m.index, m.index + m[0].length);
        if (part !== m[0]) add(id, m.index, line.slice(m.index, m.index + m[0].length));
      }
    }
    protectedParts(line, code[i], "KOD");
    protectedParts(code[i], prose[i], /^ {0,3}>/.test(code[i]) ? "CYTAT" : "ADRES");
    protectedParts(prose[i], plain[i], "CYTAT");
    const normalized = plain[i].replace(/[\p{Zs}\t]/gu, " ");
    for (const m of normalized.matchAll(pattern)) {
      const id = Object.keys(m.groups).find(k => m.groups[k] !== undefined);
      add(id, m.index, line.slice(m.index, m.index + m[0].length), keyOf(id, m[0]));
    }
    found.sort((a, b) => a.at - b.at);
    recognizeTimes(normalized, found);
    let previous = 0, column = 1;
    for (const { id, at, raw, key } of found) {
      while (previous < at) {
        previous += line.codePointAt(previous) > 0xFFFF ? 2 : 1;
        column++;
      }
      const frag = raw.length > 100 ? [...raw.slice(0, 192)].slice(0, 96).join("") + "…" : raw;
      items.push({ id, key, location: { line: i + 1, column, frag } });
    }
  }
  return items;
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

export function audit(before, after) {
  const left = extract(before), right = extract(after), changes = [];
  for (const id of new Set([...left, ...right].map(x => x.id))) {
    compare(id, left.filter(x => x.id === id), right.filter(x => x.id === id), changes);
  }
  // Te same sygnały, ale w innej kolejności, np. „nie może” i „może nie”.
  if (!changes.length) {
    // Miesiąc i czas trwania mogą wystąpić w dowolnym szyku. Obie wartości
    // porównaliśmy osobno, więc nie gubimy np. zmiany trzech dni na cztery.
    const role = x => (x.id === "TERMIN" && /^we? /.test(x.key))
      || (x.id === "MIARA" && /^\d+(?:dni|dzień)/.test(x.key)) ? "KALENDARZ" : x.id;
    const moved = left.findIndex((x, i) => role(x) !== role(right[i]));
    if (moved >= 0) changes.push({ id: "KOLEJNOSC", before: left[moved].location, after: right[moved].location });
  }
  changes.sort((a, b) => {
    const x = a.before ?? a.after, y = b.before ?? b.after;
    return x.line - y.line || x.column - y.column;
  });
  return { changes, checked: { before: left.length, after: right.length } };
}

const prompts = {
  MODALNOSC: "Czy możliwość stała się pewnością lub obowiązkiem?",
  NEGACJA: "Czego dotyczy przeczenie w każdej wersji?",
  ZAKRES: "Czy zdanie nadal dotyczy tej samej grupy i częstotliwości?",
  WARUNEK: "Czy zachowano warunek i termin przypisany do właściwej czynności?",
  GRANICA: "Czy zachowano limit lub przybliżenie?",
};

export function reportAudit({ changes, checked }) {
  const describe = x => x ? x.line + ":" + x.column + " „" + visible(x.frag) + "”" : "brak";
  return [
    "Elementy przed i po: " + checked.before + " / " + checked.after + ". Do sprawdzenia: " + changes.length + ".",
    ...changes.map(c => "[" + c.id + "] " + describe(c.before) + " → " + describe(c.after)),
    ...new Set(changes.map(c => prompts[c.id]).filter(Boolean)),
    ...(changes.some(c => c.id === "KWOTA" && [c.before, c.after].some(x => /\.\d{3}(?!\d)/.test(x?.frag ?? "")))
      ? ["Sprawdź, czy kropka w kwocie oddziela tysiące, czy część dziesiętną."] : []),
    "Porównano wybrane sygnały. Sprawdź również sens całych zdań i powiązania między danymi.",
  ].join("\n");
}

function main(args) {
  if (args.includes("--help") || args.includes("-h")) {
    console.log("Użycie: node scripts/audit-pl.mjs oryginał.md wynik.md [--json] [--strict]\n--strict zwraca kod 2 przy różnicach. Pliki pozostają bez zmian.");
    return;
  }
  const paths = args.filter(arg => arg !== "--json" && arg !== "--strict");
  if (paths.length !== 2 || paths.some(p => p.startsWith("-")))
    throw new Error("Podaj dwa pliki i wyłącznie obsługiwane opcje. Zobacz --help.");
  const texts = paths.map(readText);
  if (texts.some(t => !t.trim() || t.includes("\uFFFD"))) throw new Error("Sprawdź zawartość i kodowanie plików.");
  const result = audit(...texts);
  console.log(args.includes("--json") ? JSON.stringify(result) : reportAudit(result));
  if (args.includes("--strict") && result.changes.length) process.exitCode = 2;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
