// Chwila wobec zdarzenia: „przy odbiorze”, „w dniu odbioru” i „podczas odbioru” wskazują to samo,
// a „przed odbiorem” i „po odbiorze” już nie. Miejsce („przy bramie”, „przed restauracją”) zostaje poza odczytem,
// dlatego liczy się tylko rzeczownik, który nazywa zdarzenie.

// Zdarzenia, na których się jest: „na wizycie”, „na spotkaniu”. Trzecie pole otwiera odczyt po „w”: „w pracy”, „w podróży”.
const named = [
  ["odbiór", /^odbi[oó]r(?![cn])/u], ["zakup", /^zakup(?!i)/u, "na"], ["wizyta", /^wizy[tc]/u, "na"], ["kontrola", /^kontrol(?!e?r)/u, "na"],
  ["rozmowa", /^rozm[oó]w(?:$|[aęyi]|ą|om|ie)/u, "na"], ["narada", /^nara[dz]/u, "na"], ["egzamin", /^egzamin(?!a[tc])/u, "na"],
  ["zabieg", /^zabieg(?!a)/u, "na"], ["poród", /^por[oó]d/u], ["wypis", /^wypis(?:$|u|em|ie|ó|ach)/u], ["zwrot", /^zwro[tc](?!n)/u],
  ["dostawa", /^dostaw(?!c)/u], ["wysyłka", /^wysył[ke]/u], ["przyjazd", /^przyj(?:azd|eździ)/u], ["odjazd", /^odj(?:azd|eździ)/u],
  ["sprzedaż", /^sprzedaż/u], ["wymiana", /^wymian/u], ["montaż", /^montaż(?!y)/u], ["demontaż", /^demontaż(?!y)/u], ["naprawa", /^napraw(?:$|[aęyą]|ie|om|ach)/u],
  ["przegląd", /^przegląd(?!a|ar)/u, "na"], ["płatność", /^płatnoś/u], ["wpłata", /^wpła(?:t(?!n)|cie$)/u], ["wypłata", /^wypła(?:t(?!n)|cie$)/u],
  ["zapłata", /^zapła(?:t|cie$)/u], ["rozprawa", /^rozpraw/u, "na"], ["odprawa", /^odpraw(?:$|[aęyą]|ie|om|ach)/u, "na"], ["lekcja", /^lekcj/u, "na"],
  ["próba", /^prób(?:$|[aęyą]|ie|om|ach)/u, "na"], ["konferencja", /^konferencj/u, "na"], ["sesja", /^sesj/u, "na"], ["aukcja", /^aukcj/u, "na"],
  ["transakcja", /^transakcj/u], ["prezentacja", /^prezentacj/u, "na"], ["konsultacja", /^konsultacj/u, "na"], ["licytacja", /^licytacj/u, "na"],
  ["koncert", /^koncer[tc]/u, "na"], ["seans", /^seans/u, "na"], ["mecz", /^mecz/u, "na"], ["trening", /^trening/u, "na"], ["zajęcia", /^zajęci/u, "na"],
  ["warsztaty", /^warszta(?:t(?:y|ów|om|ami|ach))$/u, "na"], ["wykład", /^wykład(?:$|[uóy]|em|zie|ach|ami|om)/u, "na"], ["ślub", /^ślub(?:$|[uóy]|em|ie|ach)/u, "na"],
  ["pogrzeb", /^pogrzeb(?:$|[uóy]|em|ie|ach)/u, "na"], ["posiłek", /^posił(?:ek|k)/u], ["śniadanie", /^śniada/u, "na"], ["obiad", /^obi(?:ad|edzi)/u, "na"],
  ["kolacja", /^kolacj/u, "na"], ["kawa", /^kaw(?:a|y|ie|ą|ę)$/u], ["herbata", /^herba[tc]/u], ["praca", /^prac(?:a|y|ę|ą)$/u, "w"], ["jazda", /^ja(?:zd|ździe)/u],
  ["lot", /^lo(?:t(?:$|u|em|y|ów|ach|ami)|cie$)/u, "w"], ["podróż", /^podróż(?:$|[yąe]|ach|ami|om)/u, "w"], ["śmierć", /^śmier[cć]/u], ["rozruch", /^rozruch/u],
  ["zmiana", /^zmian/u], ["obsługa", /^obsłu[gd]/u],
  ["kąpiel", /^kąpiel(?!o|i?s)/u], ["mycie", /^myci(?:u|em|a|e)$/u], ["szycie", /^szyci(?:u|em|a|e)$/u], ["picie", /^pici(?:u|em|a|e)$/u],
  ["wynajem", /^wynaj(?:em(?:$|u|em|ie)|m)/u], ["najem", /^naj(?:em(?:$|u|em|ie)$|m(?:u|em|ie)$)/u], ["meldunek", /^meldun(?:ek|k)/u],
  ["wyjazd", /^wyj(?:azd|eździ)/u],
  // Przy wejściu i wyjściu stoi się też „przed wejściem”, więc „przy” obejmuje tu miejsce. „Po wyjściu” jest już tylko chwilą.
  ["wejście", /^wejści/u, "", "ce"], ["wyjście", /^wyjści/u, "", "ce"],
  ["spotkanie", /^spotkani/u, "na"], ["zebranie", /^zebrani/u, "na"], ["szkolenie", /^szkoleni/u, "na"], ["posiedzenie", /^posiedzeni/u, "na"],
  ["badanie", /^badani/u, "na"], ["przesłuchanie", /^przesłuchani/u, "na"], ["głosowanie", /^głosowani/u, "na"], ["zgromadzenie", /^zgromadzeni/u, "na"],
];
// Nazwy czynności na „-anie”, „-enie”, „-cie” i „-acja”. Wyjątki nazywają rzecz albo miejsce.
const gerund = /^(?=.{6})(\p{L}*(?:[ae]ni|[ęiyur]ci|(?:przyj|odej|nadej|zaj)ści))(?:e|u|em|a|om|ami|ach)$/u;
const action = /^(\p{L}{3,}acj)(?:a|i|ę|ą|e|om|ami|ach)$/u;
const thing = new RegExp("^(?:mieszka|ubra|zda|pyta|da|kamie|pierście|korze|jele|strumie|ramie|promie|płomie|grzebie|krzemie|siedze|urządze|" +
  "ogrodze|pomieszcze|wzniesie|skrzyżowa|rozwidle|zabudowa|zagłębie|wgłębie|rusztowa|oświetle|nagłośnie|schronie|stworze|otocze|zadasze|" +
  "obramowa|obrzeże|zgrubie|oparze|przedramie|brzmie|pokole|sumie)ni|^(?:zdję|uję|poję|życ|wcię|prze?cię|rozcię|opa?rci|kici)|" +
  "^(?:restaur|deko?r|fund|organiz|administr|plant|form|ilustr|inform|dokument|feder|korpor|deleg|gener|wentyl|elew|lokaliz|sytu|popul|" +
  "kombin|publik|konstel|aplik|kan?aliz|de?klar|rel|specyfik|kwalifik|motyw|narr|proporc|reput|stac|st|podst)acj", "u");
const known = new Map();
function event(word) {
  if (known.has(word)) return known.get(word);
  let found = named.find((x) => x[1].test(word)) ?? null;
  if (!found && !thing.test(word)) {
    const stem = (word.match(gerund) ?? word.match(action))?.[1];
    if (stem) found = [stem];
  }
  if (known.size > 20000) known.clear();
  known.set(word, found);
  return found;
}

// Między przyimkiem a zdarzeniem może stać określenie zgodne w przypadku albo słowo „dzień”: „przed pierwszą wizytą”, „przed dniem odbioru”.
const modifier = /(?:ym|im|ej|ych|ich|ymi|imi|ego|jego|jej)$/u, day = /^(?:dni(?:em|u)|chwilą|momen(?:tem|cie)|dat(?:ą)|dacie|termin(?:em|ie))$/u;
export function eventAfter(words, i) {
  for (let k = i + 1; k < words.length && k <= i + 3; k++) {
    const word = words[k];
    if (!word) return null;
    const found = event(word);
    if (found) return { name: found[0], place: found[2], near: found[3], word };
    if (modifier.test(word) || day.test(word)) continue;
    // „Przed pierwszą wizytą” ma zgodne końcówki, a „przed kasą odbioru” nie.
    if (/ą$/u.test(word) && /ą$/u.test(words[k + 1] ?? "")) continue;
    return null;
  }
  return null;
}

const fixed = { przed: "c", po: "d", podczas: "e", przy: "e", między: "g", pomiędzy: "g" };
const locative = /(?:iu|ie|ji|li|cy|rze|ży|ach|ku|zu|czu|gu)$/u, accusative = /[nc]ie$/u;
// Zwraca zdarzenie i chwilę przy przyimku na pozycji „i” albo null.
export function momentAt(words, i) {
  const word = words[i];
  let side = fixed[word];
  if (!side && word !== "na" && word !== "w") return null;
  const found = eventAfter(words, i);
  if (!found) return null;
  if (!side) {
    // „Na spotkaniu” to chwila, a „na spotkanie” to cel.
    if (found.place !== word || !locative.test(found.word)) return null;
    if (accusative.test(found.word) && !/^(?:wizy|koncer|lo)cie$|^egzaminie$/u.test(found.word)) return null;
    side = "e";
  }
  if (word === "przy" && found.near) side = found.near;
  return [found.name, side];
}

// „W dniu odbioru”, „w chwili odbioru” i „na etapie rekrutacji” czytamy jak „podczas”. Przy „dzień” i „na etapie” potrzebna jest nazwa zdarzenia,
// a pozostałe zwroty wystarczy odróżnić od „w dniu dzisiejszym” i „w chwili, gdy”.
const phrase = /(?<![\p{L}\d])(?:we? +(chwili|momencie|dniu|dzień)|z +(chwilą|momentem|dniem)|na +(etapie)) +(?=((?:\p{L}+ +){0,2}\p{L}+))/giu;
const hint = /chwil|momen|dni(?:u|em)|dzień|etapie/iu, other = /^(?:gdy|kiedy|jak|\p{L}+(?:ej|ym|im))(?!\p{L})/iu;
export function joinMoments(text) {
  if (!hint.test(text)) return text;
  return text.replace(phrase, (all, at, from, stage, next) => {
    const loose = from || (at && !/^dzień$/iu.test(at));
    return (loose && !other.test(next)) || eventAfter(["podczas", ...next.toLowerCase().split(/ +/u)], 0) ? "podczas " : all;
  });
}

// To samo zdarzenie z rozłączną chwilą: „przy odbiorze” i „po odbiorze”. Wejściem są listy par [zdarzenie, chwila].
const apart = (p, q) => ![...p].some((side) => q.includes(side));
export function movedMoment(x, y, aligned) {
  // Przy tym samym szyku każde zdarzenie ma stałe miejsce: „przed wizytą zadzwoń, a po wizycie napisz”.
  if (aligned && x.length === y.length && x.every((m, i) => m[0] === y[i][0])) return x.some((m, i) => apart(m[1], y[i][1]));
  const sides = (list, name) => list.filter((m) => m[0] === name).map((m) => m[1]).join("");
  return x.some(([name]) => y.some((m) => m[0] === name) && apart(sides(x, name), sides(y, name)));
}
