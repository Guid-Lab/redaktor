// Nazwy dni tygodnia w pozostałych formach: „w poniedziałki”, „od środy”, „sobotnie popołudnia”.
// Mianownik i biernik liczby pojedynczej czyta też główny wzorzec w audit-pl.mjs i daje im ten sam klucz.
// „W każdy poniedziałek” i „co poniedziałek” znaczą „w poniedziałki”, a „w soboty i niedziele” znaczy „w weekendy”.
const start = "(?<![\\p{L}\\p{N}_-])", edge = "(?![\\p{L}\\p{N}_])";
const forms = [
  ["poniedziałek", "poniedziałki", "poniedziałk(?:u|iem|owi)", "poniedziałk(?:i|ów|om|ami|ach)", "poniedziałkow"],
  ["wtorek", "wtorki", "wtork(?:u|iem|owi)", "wtork(?:i|ów|om|ami|ach)", "wtorkow"],
  ["środa", "środy", "środ(?:a|ę|ą|zie)", "(?:śród|środ(?:om|ami|ach))", "środow"],
  ["czwartek", "czwartki", "czwartk(?:u|iem|owi)", "czwartk(?:i|ów|om|ami|ach)", "czwartkow"],
  ["piątek", "piątki", "piątk(?:u|iem|owi)", "piątk(?:i|ów|om|ami|ach)", "piątkow"],
  ["sobota", "soboty", "sobo(?:ta|tę|tą|cie)", "(?:sobót|sobot(?:om|ami|ach))", "sobotni"],
  ["niedziela", "niedziele", "niedziel(?:a|ę|ą|i)", "niedziel(?:e|om|ami|ach)?", "niedzieln"],
  ["weekend", "weekendy", "weekend(?:u|em|owi|zie)?", "weekend(?:y|ów|om|ami|ach)", "weekendow"],
];
// Dzień blisko początku wiersza może należeć do wyliczenia albo wyjątku z poprzedniego wiersza.
export const opensWithDay = (text) => hint.test(text.trimStart().slice(0, 40));
const hint = /(?:poniedział|wtor|środ|śród|czwart|piąt|sob[oó]t|soboc|niedziel|weekend)/iu;
const simple = "(?:poniedziałek|wtorek|środę|czwartek|piątek|sobotę|niedzielę|weekend)";
const any = "(?:" + forms.map(([one, , singular, plural, adjective]) => [one, singular, plural, adjective + "\\p{L}+"].join("|")).join("|") + "|środy|soboty)";
const part = new RegExp(start + "(?:((?:w +)?każd(?:y|ą)|co) +)?(" + any + ")" + edge, "giu");
const readers = forms.map(([one, many, singular, plural, adjective]) => ({
  one, many,
  singular: new RegExp("^(?:" + one + "|" + singular + ")$", "u"),
  plural: new RegExp("^(?:" + plural + ")$", "u"),
  adjective: new RegExp("^" + adjective + "(?:[yaeąi]|ego|ej|emu|ym|im|ych|ich|ymi|imi|iego|iej|iemu|ia|ie|ią)$", "u"),
}));
const both = { "środy": ["środa", "środy"], soboty: ["sobota", "soboty"] };
const accusative = new RegExp("^" + simple + "$", "u");
// „Od środy”, „tej soboty” i „do najbliższej soboty” to jeden dzień. „W środy” i „środy są wolne” to wiele dni.
const singularBefore = /(?<!\p{L})(?:od|do|dnia|koło|około|sprzed|podczas|zamiast|połow\p{L}+|\p{L}+ej) +$/iu;
const link = /^(?:,|,? +(?:i|oraz|lub|albo|a|ani|bądź))(?: +(?:także|też|również))?( +we?)? +$/iu;
// „Oprócz sobót” i „z wyjątkiem niedziel” czyta porównanie wyjątków, ale nie w nawiasie.
const except = /(?<![\p{L}(])(?:o?prócz|poza|wyjąwszy|wyjątkiem|wyłączeniem)(?: +\p{L}+(?:ch|mi|ej|ego))?[ *_]+$/iu;
// Wyrazy przed nazwą dnia czytamy z krótkiego odcinka, więc czas rośnie razem z długością tekstu.
const reach = 100;
const short = { pn: 0, pon: 0, wt: 1, "śr": 2, cz: 3, czw: 3, pt: 4, so: 5, sb: 5, sob: 5, nd: 6, ndz: 6, niedz: 6 };
const shortName = "(" + Object.keys(short).join("|") + ")";
const shortRange = new RegExp(start + shortName + "\\.? ?[-–—] ?" + shortName + "(?:\\." + "|" + edge + ")", "giu");

function read(text) {
  const tokens = [];
  for (const m of text.matchAll(part)) {
    const name = m[2].toLowerCase(), stop = m.index + m[0].length, prev = tokens.at(-1);
    const every = Boolean(m[1] && accusative.test(name)), at = every ? m.index : stop - m[2].length;
    const gap = prev ? text.slice(prev.stop, at) : "", joined = prev && link.exec(gap);
    let day, many;
    if (both[name]) {
      day = readers.findIndex(x => x.many === name);
      many = joined ? prev.many : !singularBefore.test(text.slice(Math.max(0, at - reach), at));
    } else {
      day = readers.findIndex(x => x.singular.test(name) || x.plural.test(name) || x.adjective.test(name));
      if (day < 0) continue;
      const row = readers[day];
      // „W każdy poniedziałek i środę”: „każdy” obejmuje też następny dzień.
      many = row.plural.test(name) || (row.adjective.test(name) ? /(?:ych|ich|ymi|imi)$/u.test(name)
        : every || Boolean(joined && prev.every && accusative.test(name)));
    }
    tokens.push({ day, many, at, stop, joined, every: every || Boolean(joined && prev?.every),
      range: prev && (/^ *[-–—] *$/u.test(gap) || (/^ +do +$/iu.test(gap) && /(?<!\p{L})od +$/iu.test(text.slice(Math.max(0, prev.at - reach), prev.at)))) });
  }
  return tokens;
}

// Zwraca nazwy dni, które zaczynają się przed znakiem o numerze „end”. Dni wymienione po kolei tworzą jeden wpis,
// więc „w poniedziałki i środy” i „w środy i poniedziałki” mają ten sam klucz, a „od poniedziałku do piątku” ma własny.
// „Before” to koniec poprzedniego wiersza. Dzień, który należy do wpisu z tamtego wiersza, ma pole „skip”.
export function weekdays(text, end = text.length, before = "") {
  if (!hint.test(text) && !shortRange.test(text)) return [];
  shortRange.lastIndex = 0;
  const full = before + text, list = [];
  for (const token of read(full)) {
    const last = list.at(-1), name = readers[token.day][token.many ? "many" : "one"];
    if (token.range && last.days.length === 1) Object.assign(last, { range: name, stop: token.stop });
    else if (token.joined && !last.range) {
      last.days.push(token);
      last.loose &&= !token.joined[1];
      last.and &&= /^,? +(?:i|oraz) /iu.test(token.joined[0]);
      last.stop = token.stop;
    } else {
      list.push({ days: [token], at: token.at, stop: token.stop, loose: true, and: true, skip: except.test(full.slice(Math.max(0, token.at - reach), token.at)) && !(full.lastIndexOf("(", token.at - 1) > full.lastIndexOf(")", token.at - 1)) });
      continue;
    }
    last.parts = [...(last.parts ?? []), token];
  }
  const out = [], from = before.length;
  for (const x of list) {
    const key = (token) => readers[token.day][token.many ? "many" : "one"];
    const days = x.loose ? x.days.toSorted((a, b) => a.day - b.day) : x.days;
    let name = days.map(key).join("+") + (x.range ? "–" + x.range : "");
    if (x.and && ["sobota+niedziela", "soboty+niedziele"].includes(days.map(key).join("+"))) name = x.days[0].many ? "weekendy" : "weekend";
    if (x.at >= from) { if (!x.skip && x.at < from + end) out.push({ id: "TERMIN", key: name, at: x.at - from, size: x.stop - x.at }); }
    else for (const token of x.parts ?? []) if (token.at >= from) out.push({ skip: true, at: token.at - from, size: token.stop - token.at });
  }
  for (const m of full.matchAll(shortRange)) if (m.index >= from && m.index < from + end)
    out.push({ id: "TERMIN", key: readers[short[m[1].toLowerCase()]].one + "–" + readers[short[m[2].toLowerCase()]].one, at: m.index - from, size: m[0].length });
  return out;
}
