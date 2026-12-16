import { proseRow, sentencesOf } from "./prose.mjs";

const fold = (s) => s.normalize("NFC").toLowerCase().trim().replace(/\s+/gu, " ");
const section =
  /(?<!\p{L})(załącznik(?:a|u|iem)?|tabel[aięą]|rozdział(?:u|em)?|sekcj[aię]|punkt(?:u|em)?|punkcie|§)\s*(?:nr\.?\s*)?(\d+(?:\.\d+)*(?:[a-z])?|[ivxlcdm]+|[a-z])(?![\p{L}\d])/giu;
function sectionType(raw) {
  const name = fold(raw);
  if (name === "§") return name;
  return ["załącznik", "tabela", "rozdział", "sekcja", "punkt"].find((x) => x.slice(0, 4) === name.slice(0, 4));
}
const months =
  "stycznia lutego marca kwietnia maja czerwca lipca sierpnia września października listopada grudnia".split(" ");
const amount =
  /^(\d+(?: \d{3})*(?:[.,]\d+)?) *(zł|pln|eur|usd|%|godzin(?:a|y)?|h|minut(?:a|y)?|min|dni(?: robocze| roboczych| kalendarzowe| kalendarzowych)?|dzień(?: roboczy| kalendarzowy)?|tygodni(?:e)?|tydzień|miesięcy|miesiące|miesiąc|osób|osoby|sztuk|sztuki|kg|km|cm|m|mb|gb)(?: (netto|brutto))?$/u;
function typedValue(value) {
  const numeric = value.match(amount);
  if (numeric) {
    const [, count, unit, tax = ""] = numeric;
    if (/\.\d{3}$/u.test(count)) return;
    const number = count
      .replaceAll(" ", "")
      .replace(",", ".")
      .replace(/(\.\d*?)0+$/u, "$1")
      .replace(/\.$/u, "");
    const kind = unit
      .replace(/^pln$/, "zł")
      .replace(/^godzin.*$/, "h")
      .replace(/^minut.*$/, "min")
      .replace(/^(?:dzień|dni)(?: (robocz|kalendarzow).*)?$/u, "dni$1")
      .replace(/^ty(?:dzień|godni.*)$/u, "tyg")
      .replace(/^mies.*$/u, "mies")
      .replace(/^os[oó].*$/u, "osób")
      .replace(/^sztuk.*$/u, "sztuk");
    const units = { h: 60, min: 1, tyg: 7, dni: 1 };
    if (Object.hasOwn(units, kind) && /^\d{1,12}$/u.test(number))
      return [
        tax || "liczba",
        String(Number(number) * units[kind]) + (kind === "h" || kind === "min" ? "min" : "dni"),
      ];
    return [tax || "liczba", number + kind];
  }
  const date = value.match(/^(\d{1,2})[. /](\d{1,2}|\p{L}+)[. /](\d{4})(?: r)?$/u);
  if (date) {
    const month = Number(date[2]) || months.indexOf(date[2]) + 1;
    if (month && month <= 12) return ["data", [date[3], month, Number(date[1])].join("-")];
  }
  const iso = value.match(/^(\d{4})-(\d\d)-(\d\d)$/u);
  if (iso) return ["data", [iso[1], Number(iso[2]), Number(iso[3])].join("-")];
  if (/^\d{1,2}:\d\d$/u.test(value)) return ["godzina", value.padStart(5, "0")];
  return null;
}
const opposites = [
  ["dozwolon", "zabronion"],
  ["wymagan", "niewymagan"],
  ["obowiązkow", "dobrowoln"],
  ["otwart", "zamknięt"],
  ["bezpłatn", "płatn"],
  ["aktywn", "nieaktywn"],
];
const rule =
  /^(.{2,85}?) (?:jest |są )?((?:dozwolon|niedozwolon|zabronion|zakazan|wymagan|niewymagan|obowiązkow|dobrowoln|otwart|zamknięt|bezpłatn|płatn|aktywn|nieaktywn)[aye])( w .+)?$/u;
const compared = new Set(["dozwolon", "zabronion", "otwart", "zamknięt", "bezpłatn", "płatn", "aktywn", "nieaktywn"]);

function uniqueRules({ facts }) {
  const rules = new Map();
  for (const item of facts) {
    if (item.section?.some(title => title?.includes("\uFFFC"))) continue;
    if (!compared.has(item.value) || /^(?:on|ona|ono|oni|one|to|ten|ta|te)(?: |$)/u.test(item.label)) continue;
    if (/[|:#]|(?:^| )(?:albo|lub|lecz|ale|natomiast|jednak)(?: |$)/u.test(item.label)) continue;
    const key = JSON.stringify([item.section, item.label, item.group]);
    rules.set(key, rules.has(key) ? null : item);
  }
  return rules;
}

export function changedRules(previous, next) {
  const changes = [];
  const before = uniqueRules(previous);
  for (const [key, item] of uniqueRules(next)) {
    const old = before.get(key);
    if (item && old && old.value !== item.value)
      changes.push({ id: "ZMIANA-ZASADY", before: old.location, after: item.location });
  }
  return changes;
}

const modal =
  /^(.{2,55}?) (może|nie może|musi|nie musi|ma obowiązek|nie ma obowiązku|ma prawo|nie ma prawa) (\p{L}+ć(?: .{1,80})?)$/u;

function fact(raw) {
  const text = fold(raw)
    .replace(/[.!]+$/u, "")
    .replace(/^[-*] /u, "");
  if (
    /[?;\uFFFC]|(?:^| )(?:jeśli|jeżeli|przed|po|w przypadku|w razie|gdy|chyba że|pod warunkiem|do dnia|od dnia|z wyjątkiem|zwykle|około|co najmniej|co najwyżej|obecnie|wcześniej|dawniej|poprzednio|teraz|od jutra|wczoraj|np\.)(?: |$)/u.test(
      text,
    )
  )
    return;
  const policy = text.replace(/\*\*([^*\n]+)\*\*/gu, "$1").replace(/[.!]+$/u, "").match(rule);
  if (policy) {
    const [, label, state, suffix = ""] = policy;
    if (/^(?:jest|są)$/u.test(label) || text.includes(",") || /(?:^| )nie(?: |$)/u.test(text)) return;
    if (suffix && rule.test(suffix.trim())) return;
    const stem = state.slice(0, -1);
    const value = ["zakazan", "niedozwolon"].includes(stem) ? "zabronion" : stem;
    const group = opposites.findIndex(options => options.includes(value));
    if (group >= 0) return ["KONFLIKT-ZASADY", label + suffix, "stan" + group, value];
  }
  const permission = text.match(modal);
  if (permission && !text.includes(",")) {
    const [, actor, verb, action] = permission;
    const object = action.replace(/ (umow|faktur|kart|opłat|decyzj|deklaracj|zgod|ofert|list|prac)[ęyi]$/u, " $1");
    return [
      "KONFLIKT-ZASADY",
      actor + " / " + object,
      /musi|obowiąz/u.test(verb) ? "obowiązek" : "możliwość",
      verb.startsWith("nie ") ? "nie" : "tak",
    ];
  }
  const statement = text.match(
    /^(.{2,90}?)(?: *: *| +(?:wynosi|wynoszą|kosztuje|trwa|to|jest równ[ay]|ustalono na|przypada na|kończy się|rozpoczyna się o|ma) +)(.+)$/u,
  );
  if (
    !statement ||
    statement[1].includes(",") ||
    /^(?:on|ona|to|przykład|np|razem|suma|łącznie|cena|koszt|czas|termin|limit)$/u.test(statement[1])
  )
    return;
  const value = typedValue(statement[2]);
  if (value) return ["KONFLIKT-WARTOSCI", statement[1], ...value];
}

const isState = parsed => parsed?.[0] === "KONFLIKT-ZASADY" && compared.has(parsed[3]);

function continues(lines, row, str) {
  return lines[row + 1] && !/[.!?](?:\*\*)?$/u.test(str)
    && proseRow(lines, row) && proseRow(lines, row + 1)
    && /^\s*(?:\*\*)?\p{Ll}/u.test(lines[row + 1]);
}

function factAt(lines, row, str, last) {
  const parsed = fact(str);
  const single = { parsed };
  if (!last || !continues(lines, row, str)) return single;
  const next = lines[row + 1];
  if (!isState(parsed) && !/\s(?:jest|są)$/iu.test(str) && !/^\s*(?:jest|są)\s/u.test(next)) return single;
  // Urwana zasada bez dalszego ograniczenia mogłaby odwrócić sens porównania.
  const fallback = isState(parsed) ? {} : single;
  const size = sentencesOf(next)[0]?.end;
  if (!size || str.length + size > 419 || (size === next.length && continues(lines, row + 1, next.trim()))) return fallback;
  const full = fact(str + " " + next.slice(0, size));
  return isState(full) ? { parsed: full, size } : fallback;
}

// Porównania lokalne wymagają dwóch sąsiednich stwierdzeń, bez zmiany sekcji.
const numerals = new Map(
  "jeden dwa trzy cztery pięć sześć siedem osiem dziewięć dziesięć jedenaście dwanaście"
    .split(" ")
    .map((n, i) => [n, i + 1]),
);
for (const [i, w] of [
  "jednym",
  "dwóch",
  "trzech",
  "czterech",
  "pięciu",
  "sześciu",
  "siedmiu",
  "ośmiu",
  "dziewięciu",
  "dziesięciu",
  "jedenastu",
  "dwunastu",
].entries())
  numerals.set(w, i + 1);
const number = (w) => (/^\d{1,6}$/u.test(w) ? Number(w) : numerals.get(w));
function span(raw) {
  const match = raw.match(
    /(?:^| )(?:na|przez|po|wynosi|trwa) (?:okres |upływie )?(?:([\p{L}\d]+) )?(rok|roku|lata|lat|latach|miesiąc|miesiące|miesięcy|miesiącach|tydzień|tygodnie|tygodni|tygodniach|dni|dniach|dzień)(?!\p{L})/u,
  );
  if (!match) return;
  const [, n, unit] = match;
  const count = n ? number(n) : 1;
  if (!count || /(?:robocz|kalendarzow|co najmniej|około |nie dłużej)/u.test(raw)) return;
  return /^(rok|lat)/u.test(unit)
    ? count * 12 + "mies"
    : unit.startsWith("mies")
      ? count + "mies"
      : unit.startsWith("ty")
        ? count * 7 + "dni"
        : count + "dni";
}
// Tylko zamknięte działania na liczbach całkowitych w sąsiednich zdaniach.
// Nie zgaduj sumy dla oszacowań, różnych jednostek ani dodatkowych zakupów.
const counts = new Map(numerals);
for (const [i, w] of [
  "zero",
  "jedną",
  "dwie",
  "trzy",
  "cztery",
  "pięć",
  "sześć",
  "siedem",
  "osiem",
  "dziewięć",
  "dziesięć",
  "jedenaście",
  "dwanaście",
  "trzynaście",
  "czternaście",
  "piętnaście",
  "szesnaście",
  "siedemnaście",
  "osiemnaście",
  "dziewiętnaście",
].entries())
  counts.set(w, i);
for (const [i, w] of [
  "dwadzieścia",
  "trzydzieści",
  "czterdzieści",
  "pięćdziesiąt",
  "sześćdziesiąt",
  "siedemdziesiąt",
  "osiemdziesiąt",
  "dziewięćdziesiąt",
  "sto",
].entries())
  counts.set(w, (i + 2) * 10);
function countOf(w) {
  return /^\d{1,6}$/u.test(w) ? Number(w) : counts.get(w);
}
function balance(first, second) {
  const a = first.replace(/[.]$/u, ""),
    b = second.replace(/[.]$/u, "");
  const unit = a.match(
    /^(?:\p{L}+ ma|kupiono|kupiliśmy|zakupiono|mamy|było|były|przygotowano|dostarczono) ([\p{L}\d]+) (\p{L}+)$/u,
  );
  const rest =
    b.match(
      /^(?:zużyliśmy|wydaliśmy|sprzedaliśmy|zjedliśmy|oddaliśmy|wykorzystaliśmy|rozdaliśmy) ([\p{L}\d]+)(?:, (?:więc|zatem|czyli)| i) (?:pozostał[yoa]|został[yoa]) ([\p{L}\d]+)(?: sztuk[ia]?)?$/u,
    ) ??
    b.match(
      /^po (?:zużyciu|wydaniu|wykorzystaniu|oddaniu|sprzedaniu) ([\p{L}\d]+) (?:pozostał[yoa]|został[yoa]) ([\p{L}\d]+)(?: sztuk[ia]?)?$/u,
    );
  if (unit && rest) {
    const [total, used, left] = [unit[1], rest[1], rest[2]].map(countOf);
    if ([total, used, left].every(Number.isInteger) && total - used !== left)
      return [unit[2], total, "-", used, left];
  }
  const group = a.match(/(?:^| )(?:uczestniczą|biorą udział|są|mamy) ([\p{L}\d]+) (\p{L}{3,})(?:: .+)?$/u);
  const sum = b.match(
    /^każd[ay] (\p{L}{3,}) (?:dostanie|otrzyma|otrzymuje|dostaje) ([\p{L}\d]+) (\p{L}+), (?:dlatego|więc|czyli|zatem) (?:zamawiamy|potrzebujemy|zamówiono|kupujemy) (?:ich |łącznie )?([\p{L}\d]+)(?: sztuk[ia]?)?$/u,
  );
  if (group && sum && group[2].slice(0, -1) === sum[1].slice(0, -1)) {
    const [groups, each, all] = [group[1], sum[2], sum[4]].map(countOf);
    if ([groups, each, all].every(Number.isInteger) && groups * each !== all)
      return [group[2], sum[3], groups, "*", each, all];
  }
}

// Porządek miesięcy ma znaczenie tylko dla powiązanych etapów ze wspólnym rokiem.
const monthOrder =
  "styczniu lutym marcu kwietniu maju czerwcu lipcu sierpniu wrześniu październiku listopadzie grudniu".split(" ");
function moment(sentence) {
  const found = [
    ...sentence.matchAll(
      /(?:^| )we? (\p{L}+)(?: (\d{4}|tego samego roku|tym samym roku|następnego roku|kolejnego roku))?(?!\p{L})/gu,
    ),
  ].filter((m) => monthOrder.includes(m[1]));
  if (found.length !== 1) return;
  const [, month, year] = found[0];
  return { month: monthOrder.indexOf(month) + 1, year };
}
function chronology(a, b) {
  if (
    !/(?:^| )(?:po|przed) /u.test(b) ||
    !/(?:zakończ|zakończy|skończy|zakończenie|dobieg|ukończ)/u.test(a) ||
    !/(?:rozpocz|rozpoczę|ruszy|zaczę|zaczyn|start|ogłoszono|ogłoszon[aeoy]|opublikowano)/u.test(b)
  )
    return;
  if (/(?:^| )(?:nie|lub|albo|między|może|ewentualnie|planowan\p{L}*) /u.test(a + " " + b)) return;
  const x = moment(a),
    y = moment(b);
  if (!x || !y) return;
  const dated = /^\d{4}$/u;
  const same = /^(?:tego samego roku|tym samym roku)$/u.test(y.year);
  if (!same && !(dated.test(x.year) && dated.test(y.year))) return;
  const months = (same ? 0 : (Number(y.year) - Number(x.year)) * 12) + y.month - x.month;
  const relation = b.match(
    /(?:^| )(po|przed) (?:zakończeni[ue]m? |ukończeni[ue]m? )?(?:(?:pierwsz|drug|trzec)\p{L}* (?=etap))?(montaż\p{L}*|remon\p{L}*|budow\p{L}*|demontaż\p{L}*|szkoleni\p{L}*|kontrol\p{L}*|przegląd\p{L}*|egzamin\p{L}*|konkurs\p{L}*|nabor(?:ze|em|u)|rekrutacj\p{L}*|test\p{L}*|etap\p{L}*)(?!\p{L})/u,
  );
  if (!relation) return;
  const stem = relation[2].match(/^(?:montaż|remon|budow|demontaż|szkoleni|kontrol|przegląd|egzamin|konkurs|nabor|rekrutacj|test|etap)/u)[0];
  if (!a.split(/[^\p{L}]+/u).some((w) => w.startsWith(stem) || (stem === "nabor" && w === "nabór"))) return;
  if (stem === "etap") {
    const number = s => {
      const parts = [...s.matchAll(/(?:^| )(?:(pierwsz|drug|trzec)\p{L}* etap\p{L}*|etap\p{L}* (pierwsz|drug|trzec)\p{L}*)/gu)];
      if (parts.length === 1) return parts[0][1] ?? parts[0][2];
    };
    const n = number(a);
    if (!n || number(b.slice(relation.index)) !== n) return;
  }
  if ((relation[1] === "po" && months < 0) || (relation[1] === "przed" && months > 0))
    return [stem, x, y, relation[1]];
}
function nearby(previous, current, warn) {
  const a = previous.text,
    b = current.text;
  if (
    /(?:jeśli|gdy |chyba że|wyjątkiem|zamiast|wcześniej|dawniej|uprzednio|zmianie|przedłuż|odnowi|w przypadku|nie dotyczy)/u.test(
      a + " " + b,
    )
  )
    return;
  const order = chronology(a, b);
  if (order) warn("KONFLIKT-KOLEJNOSCI", JSON.stringify(order), previous, current);
  const equation = balance(a, b);
  if (equation) warn("KONFLIKT-LICZENIA", JSON.stringify(equation), previous, current);
  const term = span(a),
    end = span(b);
  if (
    term &&
    end &&
    term !== end &&
    /(?:umow|gwarancj|abonament|subskrypcj|ważnoś|licencj)/u.test(a) &&
    /(?:wygasa|wygasają|traci ważność|kończy się|przestaje obowiązywać)/u.test(b)
  ) {
    const category = /(umow|gwarancj|abonament|subskrypcj|licencj)/u;
    if (!b.match(category) || a.match(category)?.[1] === b.match(category)[1])
      warn("KONFLIKT-OKRESU", term + "/" + end, previous, current);
  }
  const place =
    /(?:^| )(bram(?:a|y|ę|ie)|sal(?:a|i|ę)|stanowisk(?:o|a|u)|wejści(?:e|em|a|u)|okienk(?:o|u|a)|peron(?:ie|u)?) (?:nr )?(\d+[a-z]?)(?!\p{L})/u;
  const x = a.match(place),
    y = b.match(place);
  if (
    x &&
    y &&
    x[1].slice(0, 3) === y[1].slice(0, 3) &&
    x[2] !== y[2] &&
    /(?:tylko|wyłącznie|jedynie)/u.test(a) &&
    /(?:tam|w tym miejscu|tej samej|tego samego)/u.test(b)
  )
    warn("KONFLIKT-MIEJSCA", x[0] + "/" + y[0], previous, current);
}

// Zachowaj pierwsze wystąpienie i po jednym przykładzie każdej odmiennej wartości.
// Klucz rozróżnia przedmiot, typ stwierdzenia i kwalifikator (np. netto/brutto).
export function register(lines, original, places, cards) {
  let previous;
  const facts = [],
    targets = [],
    references = [],
    definitions = [],
    issues = [];
  const trail = [];
  const seen = new Map(),
    headings = new Map(),
    types = new Set();
  function warn(id, key, first, last) {
    issues.push({ id, key, first: first?.location ?? null, location: last.location });
  }
  function record(id, label, group, value, location) {
    const item = { label, group, value, location };
    const scoped = trail.length && (id === "KONFLIKT-ZASADY" ||
      (cards && id === "KONFLIKT-WARTOSCI" && label === "w cenie"));
    if (scoped) item.section = trail.slice();
    const key = JSON.stringify(scoped ? [id, label, group, trail] : [id, label, group]);
    (id === "KONFLIKT-SKROTU" ? definitions : facts).push(item);
    if (!seen.has(key)) seen.set(key, new Map());
    const bucket = seen.get(key);
    if (bucket.has(value)) return;
    if (bucket.size)
      warn(
        id,
        JSON.stringify([key, ...[bucket.keys().next().value, value].sort()]),
        bucket.values().next().value,
        item,
      );
    bucket.set(value, item);
  }
  for (const [row, line] of lines.entries()) {
    const source = places?.[row];
    if (source?.headingLevel) {
      if (places[row - 1]?.paragraph !== source.paragraph) {
        let end = row + 1;
        while (places[end]?.paragraph === source.paragraph) end++;
        trail.length = source.headingLevel;
        trail[trail.length - 1] = fold(lines.slice(row, end).join(" ")) || "\uFFFC";
      }
      previous = null;
    }
    if (!line.trim()) continue;
    const heading = line.match(/^ {0,3}(#{1,6})\s+(.+)$/u);
    if (heading && !source?.headingLevel) {
      trail.length = heading[1].length;
      trail[trail.length - 1] = fold(heading[2]);
    }
    let pos = 0,
      column = 1;
    function loc(at, size) {
      while (pos < at) {
        pos += line.codePointAt(pos) > 0xffff ? 2 : 1;
        column++;
      }
      return {
        line: row + 1,
        column,
        frag: [...original[row].slice(at, at + Math.min(size, 336))].slice(0, 168).join(""),
      };
    }
    for (const { start, end } of sentencesOf(line)) {
      const str = line.slice(start, end).trim();
      const at = start + line.slice(start, end).indexOf(str);
      if (source?.headingLevel || str.length > 420 || /[\uFFFC#]/u.test(str)) previous = null;
      else {
        const current = { text: fold(str), location: loc(at, str.length) };
        if (previous && current.location.line - previous.location.line <= 2) nearby(previous, current, warn);
        previous = current;
      }
      if (str.length <= 420) {
        const { parsed, size } = factAt(lines, row, str, end === line.length);
        if (parsed && (!source?.headingLevel || parsed[0] !== "KONFLIKT-ZASADY")) {
          const place = loc(at, str.length);
          if (size) {
            place.endLine = row + 2;
            place.frag = original[row].slice(at) + "\n" + original[row + 1].slice(0, size);
          }
          record(...parsed, place);
        }
        const acronym = str.match(
          /^(?:#{1,6}\s+)?(\p{Lu}[\p{L}-]+(?:\s+(?:[\p{L}-]+)){1,7})\s+\((?:dalej:?\s*)?(\p{Lu}{2,10})\)/u,
        );
        if (acronym && !acronym[1].includes("\uFFFC")) {
          const words = acronym[1].split(/\s+/u);
          const initials = words
            .filter((w) => !/^(?:i|w|z|na|do|oraz|dla)$/u.test(w))
            .map((w) => w[0])
            .join("")
            .toUpperCase();
          if (initials === acronym[2] || acronym[0].includes("dalej"))
            record("KONFLIKT-SKROTU", acronym[2], "nazwa", fold(acronym[1]), loc(at, acronym[0].length));
        }
      }
      for (const m of str.matchAll(section)) {
        const type = sectionType(m[1]);
        if (!type || /^\p{Ll}$/u.test(m[2])) continue;
        const key = type + " " + m[2].toUpperCase();
        const prefix = str.slice(0, m.index);
        const label =
          /^(?:#{1,6}\s+)?$/u.test(prefix) &&
          at === line.search(/\S/u) &&
          (prefix.includes("#") || /^(?:\s*$|[.:]|\s+[-–—]\s+)/u.test(str.slice(m.index + m[0].length)));
        const item = { key, type, location: loc(at + m.index, m[0].length) };
        if (label) {
          targets.push(item);
          types.add(type);
          if (headings.has(key)) warn("POWTORZONY-CEL", key, headings.get(key), item);
          else headings.set(key, item);
        } else references.push(item);
      }
    }
  }
  for (const ref of references) {
    ref.targetLine = headings.get(ref.key)?.location.line ?? null;
    if (!ref.targetLine && types.has(ref.type)) warn("BRAK-CELU", ref.key, null, ref);
  }
  return { facts, targets, references, definitions, issues };
}

export function introduced(previous, next) {
  const counts = new Map();
  for (const item of previous.issues) counts.set(item.id + item.key, (counts.get(item.id + item.key) ?? 0) + 1);
  // Po skasowaniu ostatniego nagłówka danego rodzaju nadal znamy dawny cel.
  const former = new Set(previous.targets.map((t) => t.key));
  const types = new Set(next.targets.map((t) => t.type));
  const orphaned = next.references
    .filter((r) => !types.has(r.type) && former.has(r.key))
    .map((r) => ({ id: "BRAK-CELU", key: r.key, first: null, location: r.location }));
  return [...next.issues, ...orphaned].filter((item) => {
    const count = counts.get(item.id + item.key) ?? 0;
    if (count) counts.set(item.id + item.key, count - 1);
    return !count;
  });
}
