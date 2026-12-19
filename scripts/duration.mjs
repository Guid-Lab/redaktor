// Jednostka i liczba muszą być jawne. Nie traktuj „tygodniowy” ani „dzienny”
// jako liczby, bo mogą opisywać częstotliwość.
const stems = new Map(
  "jedno dwu trzy cztero pięcio sześcio siedmio ośmio dziewięcio dziesięcio jedenasto dwunasto trzynasto czternasto piętnasto szesnasto siedemnasto osiemnasto dziewiętnasto dwudziesto"
    .split(" ")
    .map((word, i) => [word, i + 1]),
);
for (const [stem, value] of [
  ["trzydziesto", 30],
  ["czterdziesto", 40],
  ["pięćdziesięcio", 50],
  ["sześćdziesięcio", 60],
  ["siedemdziesięcio", 70],
  ["osiemdziesięcio", 80],
  ["dziewięćdziesięcio", 90],
  ["pół", 0.5],
  ["półtora", 1.5],
])
  stems.set(stem, value);
const initial = [...stems];
for (const [tens, n] of initial)
  if (n >= 20)
    for (const [ones, v] of initial)
      if (v >= 1 && v <= 9 && Number.isInteger(v)) stems.set(tens + ones, n + v);
const units = new Map(
  Object.entries({
    dniow: "dni",
    tygodniow: "tygodni",
    godzinn: "h",
    minutow: "min",
    sekundow: "s",
    miesięczn: "miesięcy",
    letni: "lat",
  }),
);
// Złożenia dziesiątek z jednościami („trzydziestojedno”) zapisujemy jako dziesiątkę z opcjonalną jednością, a nie listą
// 72 słów: wzorzec trafia do głównego wzorca audytu, który musi zmieścić się w granicy optymalizacji V8.
const tensWords = initial.filter(([, n]) => n >= 20).map(([w]) => w);
const onesWords = initial.filter(([, v]) => v >= 1 && v <= 9 && Number.isInteger(v)).map(([w]) => w);
const count = "(?:(?:" + tensWords.join("|") + ")(?:" + onesWords.join("|") + ")?|" +
  initial.filter(([, n]) => n < 20).map(([w]) => w).join("|") + "|[1-9][0-9]{0,5}[-‐‑])";
const regular = [...units.keys()].filter((w) => w !== "letni").join("|");
export const durationPattern =
  count + "(?:(?:" + regular + ")(?:ego|emu|ym|ych|ymi|ej|y|a|ą|e)|letni(?:ego|emu|m|ch|mi|ej|a|ą|e)?)";
const adjective = new RegExp("^(" + count + ")(" + [...units.keys()].join("|") + ")", "u");
export function adjectiveKey(raw) {
  const match = raw.match(adjective);
  if (!match) return;
  const [, prefix, unit] = match;
  const value = stems.get(prefix) ?? Number(prefix.slice(0, -1));
  return "adj:" + value + units.get(unit);
}

// Znormalizuj tylko zamknięte okoliczniki. Sam czas trwania pozostaje
// w warunkach porównywanych osobno, z oryginalnym tekstem i pozycją.
const activities = new Map(
  [
    "kontroli kontroli",
    "próby próbie",
    "narady naradzie",
    "przerwy przerwie",
    "inspekcji inspekcji",
    "wizyty wizycie",
    "konferencji konferencji",
    "szkolenia szkoleniu",
    "spotkania spotkaniu",
    "badania badaniu",
    "postępowania postępowaniu",
    "remontu remoncie",
    "audytu audycie",
    "testu teście",
    "dyżuru dyżurze",
    "kursu kursie",
    "warsztatów warsztatach",
    "obrad obradach",
    "zajęć zajęciach",
  ].map((s) => s.split(" ")),
);
export function durationIntro(raw, tokens) {
  if (!/^po +/iu.test(raw)) return;
  const measure = tokens.find((x) => x.item.id === "MIARA");
  if (!measure) return;
  const before = raw.slice(0, measure.offset).toLowerCase();
  const after = raw.slice(measure.offset + measure.size);
  let name, rest;
  if (/^po +$/u.test(before) && measure.item.key.startsWith("adj:")) {
    rest = after.match(/^ +(\p{L}+) +/u);
    name = rest?.[1];
    if (!name || ![...activities.values()].includes(name)) return;
  } else {
    const long = before.match(/^po +zakończeniu +(\p{L}+), +któr(?:a|y|e) +trwa(?:ła|ł|ło|ły) +$/u);
    if (!long || !duration(measure.item.key)) return;
    name = activities.get(long[1]);
    rest = after.match(/^, +/u);
    if (!name || !rest) return;
  }
  return { length: measure.offset + measure.size + rest[0].length, frame: "po " + name };
}

// Drugi poziom zawsze zachowuje oba zapisy. Jednostki robocze pozostają osobne.
export function duration(key) {
  const calendar = key?.match(/^(\d{1,6})(kwartał|półrocze)$/u);
  if (calendar) key = Number(calendar[1]) * (calendar[2] === "kwartał" ? 3 : 6) + "miesięcy";
  const parts = key
    ?.replace(/^adj:/u, "")
    .match(
      /^(\d{1,12})(?:\.(\d{1,6}))?(h|min|s|dni|dnia|dzień|tydzień|tygodni[ae]?|kwadrans(?:a|e|ów)?|dob[ęy]|dób|miesiąc(?:a|e)?|miesięcy|rok(?:u)?|lat(?:a)?)$/u,
    );
  if (!parts) return;
  const [, whole, decimal = "", unit] = parts;
  let family = "days",
    factor = 1;
  if (unit.startsWith("ty")) factor = 7;
  else if (/^(rok|lat|mies)/u.test(unit)) {
    family = "months";
    factor = unit.startsWith("mies") ? 1 : 12;
  } else if (!["dni", "dnia", "dzień"].includes(unit)) {
    family = "seconds";
    factor = { h: 3600, min: 60, s: 1 }[unit] ?? (unit.startsWith("kwadrans") ? 900 : 86400);
  }
  return family + String(BigInt(whole + decimal.padEnd(6, "0")) * BigInt(factor));
}
