// Rodziny słów z wieloma wartościami: „co rok” i „co miesiąc”, „dożylnie” i „domięśniowo”, „gotówką” i „kartą”.
// Podmiana wartości przy zachowanej reszcie zdania zmienia fakt, choć słowa nie są przeciwne.
const families = [
  ["okres", [
    ["rok", /^(?:rok(?:$|u$|iem$|owi$)|lat(?:$|a$|ach$|ami$|om$)|(?:co)?roczn(?!i[ck])|rokrocznie$)/u],
    ["kwartał", /^(?:kwartał|kwartaln(?!ik))/u],
    ["miesiąc", /^(?:miesiąc|miesięcy$|(?:co)?miesięczn(?!ik))/u],
    ["tydzień", /^(?:tydzień$|tygodni(?!k)|(?:co)?tygodniow)/u],
    ["doba", /^(?:dzień$|dni(?:$|a$|u$|em$|ach$|ami$|om$)|dob(?:a|ę|y|ą|ie|o|om|ach|ami)$|dób$|dzienn(?!ik)|codzienn|dobow)/u],
    ["godzina", /^(?:godzin(?!k)|cogodzinn)/u],
  ]],
  ["podanie", [
    ["dożylnie", /^dożyln/u], ["domięśniowo", /^domięśniow/u], ["podskórnie", /^podskórn/u],
    ["doustnie", /^doustn/u], ["wziewnie", /^wziewn/u], ["donosowo", /^donosow/u], ["podjęzykowo", /^podjęzykow/u],
    ["doodbytniczo", /^doodbytnicz/u], ["dotętniczo", /^dotętnicz/u], ["śródskórnie", /^śródskórn/u], ["miejscowo", /^miejscowo$/u], ["ogólnoustrojowo", /^ogólnoustrojow/u],
  ]],
  ["sposób", [
    ["osobiście", /^(?:osobiście|stacjonarnie)$/u],
    ["elektronicznie", /^(?:elektronicznie|online|mailowo|mailem|zdalnie|internetowo)$/u],
    ["telefonicznie", /^telefonicznie$/u], ["listownie", /^(?:listownie|pocztą)$/u], ["kurierem", /^kurierem$/u],
    ["pisemnie", /^(?:pisemnie|napiśmie)$/u], ["ustnie", /^ustnie$/u],
  ]],
  ["zapłata", [
    ["gotówka", /^gotówk(?:ą|ow)/u], ["karta", /^kartą$/u], ["przelew", /^przelew(?:em|ami)$/u],
    ["blik", /^blikiem$/u], ["czek", /^czekiem$/u], ["raty", /^(?:ratami|wratach)$/u],
  ]],
  // „Elektronicznie” należy do sposobu złożenia, a „elektroniczny” podpis albo dokument do jego postaci.
  ["postać", [
    ["elektroniczny", /^(?:elektroniczn(?!ie$)|cyfrow(?!o$))/u], ["papierowy", /^(?:papierow|drukowan)/u], ["odręczny", /^(?:odręczn|własnoręczn)/u],
  ]],
  ["egzemplarz", [
    ["kopia", /^(?:ksero)?kopi(?:a|ę|i|ą|e|om|ami|ach)$/u], ["oryginał", /^oryginał(?:$|[uy]|em|owi|ów|om|ami|ach)$/u],
  ]],
  ["kolor", [
    ["czerwony", /^czerwon(?!k)/u], ["zielony", /^zielon(?!k)/u], ["niebieski", /^niebiesk/u], ["żółty", /^żółt(?!k)/u],
    ["biały", /^biał(?:[yaeąo]|ego|ej|ym|ych|ymi|emu)$/u], ["czarny", /^czarn(?:[yaeąo]|ego|ej|ym|ych|ymi|emu)$/u],
    ["szary", /^szar(?:[yaeąo]|ego|ej|ym|ych|ymi|emu)$/u], ["pomarańczowy", /^pomarańczow/u], ["brązowy", /^brązow/u],
    ["fioletowy", /^fioletow/u], ["różowy", /^różow/u],
  ]],
];

// Zwraca nazwę rodziny i wartość słowa.
export function variant(word) {
  for (const [name, values] of families)
    for (const [value, rx] of values) if (rx.test(word)) return [name, value];
  return null;
}

const edge = "(?![\\p{L}\\d])", start = "(?<![\\p{L}\\d])";
const unit = "(rok(?:u)?|kwartał(?:u|ale)?|miesiąc(?:a|u)?|tydzień|tygodni(?:a|u)|dzień|dnia|dniu|dob(?:a|ę|y|ie)|godzin(?:a|ę|y|ie))";
const joins = [
  // „Co miesiąc”, „raz w miesiącu” i „każdego miesiąca” znaczą „co miesiąc”.
  [new RegExp(start + "(?:co|raz +(?:we?|na|do)|(?:we? +)?każd(?:y|ą|ego|ej|ym)) +" + unit + edge, "giu"), "co $1"],
  [new RegExp(start + "(?:pocztą +elektroniczną|drogą +(?:elektroniczną|mailową)|(?:przez|za +pośrednictwem) +(?:internetu?|e-?maila?)|e-mail(?:em|owo)|on-line)" + edge, "giu"), "elektronicznie"],
  [new RegExp(start + "(?:drogą +pocztową|za +pośrednictwem +poczty)" + edge, "giu"), "listownie"],
  [new RegExp(start + "(?:przez +telefon|drogą +telefoniczną)" + edge, "giu"), "telefonicznie"],
  [new RegExp(start + "na +piśmie" + edge, "giu"), "napiśmie"],
  [new RegExp(start + "w +ratach" + edge, "giu"), "wratach"],
  // „W trakcie jazdy” i „w czasie jazdy” znaczą „podczas jazdy”.
  [new RegExp(start + "w +(?:trakcie|czasie)" + edge, "giu"), "podczas"],
];
const hint = /(?:co|raz|każd|poczt|drog|przez|pośred|mail|line|piśmie|ratach|trakcie|czasie)/iu;

// Skleja zwroty, które znaczą to samo co jedno słowo rodziny.
export function joinVariants(text) {
  if (!hint.test(text)) return text;
  for (const [rx, to] of joins) text = text.replace(rx, to);
  return text;
}

// Strony porównania i kolejność czynności: „więcej kobiet niż mężczyzn”, „zamiast masła”, „potem zdejmij obudowę”.
// Zamiana stron zachowuje wszystkie słowa, więc liczy się słowo, które stoi zaraz po takim zwrocie.
export const comparative = /(?:sz(?:y|a|e|ego|ej|emu|ym|ych|ą|ymi)|(?:st|rz|ż|c|l|dz|n|b|w|p|m)(?:si|iej|ej))$/u;
const exchange = /^(?:za|wy|pod|prze)?(?:mie[nń]|mian)/u;

export function sides(words, key, passed) {
  const marks = [];
  for (let i = 0; i < words.length; i++) {
    const word = words[i], near = words[i + 1] ?? "";
    let mark = "";
    if (word === "niż") mark = "niż";
    else if (word === "od" && near && !/^\d/u.test(near) && [1, 2].some((n) => comparative.test(words[i - n] ?? ""))) mark = "niż";
    else if (word === "zamiast") mark = "zamiast";
    else if (word === "na" && words.slice(0, i).some((x) => exchange.test(x))) mark = "na";
    else if (word === "potem") mark = "potem";
    if (!mark || /^\d/u.test(near)) continue;
    const first = [];
    let at = i + 1;
    for (; at < words.length && first.length < 2; at++) {
      if (!words[at] ? first.length : false) break;
      if (words[at] && !passed(words[at])) first.push(key(words[at]));
    }
    if (!first.length) continue;
    const other = words.filter((x, n) => x && n !== i && (n < i || n >= at) && !passed(x)).map(key);
    marks.push({ mark, first, other });
  }
  return marks;
}

// Pierwsze słowo po zwrocie stoi teraz po drugiej stronie, a na jego miejsce weszło słowo stamtąd.
// Przy wspólnym rzeczowniku („niż pakiet rozszerzony” → „niż pakiet podstawowy”) liczy się pierwsze słowo, które się różni,
// ale tylko wtedy, gdy po drugiej stronie stoi ono zaraz po tym samym rzeczowniku („pakiet podstawowy jest tańszy”).
const follows = (list, head, word) => list.some((x, n) => x === word && head.every((h, k) => list[n - head.length + k] === h));

export function swapped(a, b) {
  return a.length === b.length && a.some((x, i) => {
    const y = b[i], at = x.first.findIndex((word, n) => word !== y.first[n]);
    if (x.mark !== y.mark || at < 0 || at >= y.first.length) return false;
    const head = x.first.slice(0, at), u = x.first[at], v = y.first[at];
    return follows(y.other, head, u) && follows(x.other, head, v) && !x.first.includes(v) && !y.first.includes(u);
  });
}
