// Siła wypowiedzi: obowiązek, zakaz, zgoda, brak obowiązku i powinność.
// „Należy złożyć” i „złóż” albo „zabrania się” i „nie wolno” mówią to samo innymi słowami.
// Takie pary trafiają do możliwych parafraz, a zmiana siły („można” na „trzeba”) zostaje alarmem.
import { opposed } from "./opposites.mjs";
import { roles } from "./parties.mjs";
import { changed, locate, sentence } from "./tense.mjs";

const g = "[\\p{Zs}\\n]+", from = "(?<![\\p{L}\\p{N}_])", to = "(?![\\p{L}\\p{N}_])";
const be = "(?:jest|są|będzie|będą)";
const adjective = (stems) => `(?:${stems})[yaei]`;
const state = (stems) => `${be}${g}${adjective(stems)}|${adjective(stems)}${g}${be}`;
const denied = (stems) => `nie${g}${be}${g}${adjective(stems)}|${adjective(stems)}${g}nie${g}${be}`;
const needed = "wymagan|konieczn|niezbędn|potrzebn|obowiązkow";
const allowed = "dozwolon|dopuszczaln|możliw";
const forbidden = "zabronion|zakazan|wzbronion|niedozwolon|niedopuszczaln";
const verbs = {
  może: ["może", "3"], mogą: ["mogą", "3p"], możesz: ["możesz", "x"], możecie: ["możecie", "x"], mogę: ["mogę", "1"], możemy: ["możemy", "1p"],
  musi: ["musi", "3"], muszą: ["muszą", "3p"], musisz: ["musisz", "x"], musicie: ["musicie", "x"], muszę: ["muszę", "1"], musimy: ["musimy", "1p"],
  ma: ["ma", "3"], mają: ["mają", "3p"], masz: ["masz", "x"], macie: ["macie", "x"], mam: ["mam", "1"], mamy: ["mamy", "1p"],
  posiada: ["posiada", "3"], posiadają: ["posiadają", "3p"], posiadasz: ["posiadasz", "x"], posiadacie: ["posiadacie", "x"], posiadam: ["posiadam", "1"], posiadamy: ["posiadamy", "1p"],
  jest: ["jest", "3"], są: ["są", "3p"], jesteś: ["jesteś", "x"], jesteście: ["jesteście", "x"], jestem: ["jestem", "1"], jesteśmy: ["jesteśmy", "1p"],
};
const can = "(?:może|mogą|możesz|możecie|mogę|możemy)", must = "(?:musi|muszą|musisz|musicie|muszę|musimy)", have = "(?:ma|mają|masz|macie|mam|mamy|posiada(?:ją|sz|cie|my?)?)";
const am = "(?:jest|są|jesteś|jesteście|jestem|jesteśmy)";
// „Aplikacja pozwala sprawdzić saldo” i „w aplikacji możesz sprawdzić saldo”.
const enable = `(?:pozwala(?:ją)?|umożliwia(?:ją)?|(?:daje|dają)${g}możliwość)`;
const polite = `(?:(?:się${g})?(?:pan|pani|państwo)${g})?`;

// Tryb rozkazujący: częste formy bez końcówki oraz końcówki, których prawie nie mają rzeczowniki.
const order = "(?:z|u|od|przed|za|do|w|po)łóż|(?:w|o|za|wy|do|s)płać|złóż|(?:do|w|wy|po|za|od|przy)łącz|rozłącz|(?:za|o|wy)znacz|zobacz|(?:ob|po|za)licz"
  + "|(?:na|za|w|o|do|wy|pod|prze|s)pisz|(?:ws|p|o|prze|wy)każ|(?:wy|za|od|po|z)bierz|(?:o|u|s)twórz|(?:z|od|ob)?wróć|skróć|(?:przy|za|od|do)wieź|(?:przy|za|w|od|prze|wy)nieś"
  + "|zgłoś|ogłoś|(?:po|za)proś|kup|zrób|rób|weź|(?:zo|przed|w)staw|(?:u|w|prze|od|za)suń|(?:wy|o)?czyść|(?:u|za)mieść|(?:w|wy|o|prze)?puść|odpowiedz|powiedz|dowiedz"
  + "|(?:u|wy|pod|na|po)staw|(?:po|na)praw|(?:z|wy|za)mień|uprzedź|sprawdź|potwierdź|odwiedź|(?:do|od|prze)?prowadź|(?:w|wy|prze|po|przy|za|odej|podej|zej)?(?:jdź|ejdź)|(?:za|od)?dzwoń|zamów|zgaś|wrzuć|wyrzuć|korzystaj|daj|(?:za|po)wiadom|(?:w|wy|prze|do|od|za|przy|z)?noś|dostarcz|idź|[uz]?myj|(?:u|od|wy)mów|(?:od|wz)nów|(?:za|do)kończ|(?:s|pod|o|za)kreśl|(?:za|od|przy|w)stąp|(?:za|prze)?tłumacz|(?:u|za)bezpiecz|sporządź|zatwierdź|pomóż|uiść|oceń|chroń|usiądź|(?:z|od)rzuć|jedz|pij|pal|wchodź|wjeżdżaj|parkuj";
const endings = "\\p{L}{2,}(?:uj|aj|nij|lij|mij|bij|rzyj|żyj|kryj|myj)";
const noun = /^(?:wuj|maj|kraj|raj|gaj|skraj|zwyczaj|obyczaj|rodzaj|urodzaj|nieurodzaj|tutaj|dzisiaj|wczoraj|przedwczoraj|tramwaj|lokaj|bodaj|urugwaj|paragwaj|szwaj|buraj|najaj|jaj|zazwyczaj|nadzwyczaj|dunaj|mikołaj)$/u;
// Te formy są też dopełniaczem rzeczowników („zmiana ustaw”, „projekty umów”), więc rozkazują tylko na początku zdania lub jego części.
const twofold = /^(?:ustaw|wystaw|podstaw|nastaw|postaw|popraw|napraw|umów|odmów|wymów|odnów|zapraw)$/u;
const imperative = `(?:(?:${order}|${endings})(?:cie)?)`;
// „Możesz nie przychodzić”, „można tego nie robić”: przeczenie przy bezokoliczniku po „móc”.
const pronoun = `(?:(?:tego|go|jej|ich|tej|tych)${g})?`;
const notTo = `${pronoun}nie(?=${g}(?:\\p{L}+ć|\\p{L}*móc|\\p{L}+(?:strzec|biec|wlec|piec))${to})`;

const rules = [
  // zakaz
  ["Z", "x", `nie${g}(?:wolno|można|dopuszcza${g}się|zezwala${g}się)|zabrania${g}się|zakazuje${g}się|obowiązuje${g}zakaz`],
  ["Z", "x", `nie${g}należy`, "inf"],
  ["Z", "x", `${be}${g}${adjective(forbidden)}|${adjective(forbidden)}(?:${g}${be})?|${denied("dozwolon|dopuszczaln|możliw")}`],
  ["Z", "able", `nie${g}(?:pozwala(?:ją)?|umożliwia(?:ją)?|(?:daje|dają)${g}możliwości)`],
  ["Z", "x3", `nie${g}ma${g}możliwości`],
  ["Z", "verb", `nie${g}${can}(?!${g}nie${to})|nie${g}${have}${g}${polite}(?:prawa|możliwości|uprawnie(?:ń|nia)(?=${g}do${to}))`],
  // brak obowiązku
  ["B", "x", `nie${g}(?:trzeba|potrzeba|wymaga${g}się)|${denied(needed)}|${state("dobrowoln|nieobowiązkow|opcjonaln")}`],
  ["B", "x3", `nie${g}ma${g}(?:konieczności|potrzeby|wymogu|obowiązku)`],
  ["B", "verb", `nie${g}${must}|nie${g}${have}${g}${polite}obowiązku|nie${g}${am}${g}z?obowiązan[yaei]`],
  // „Możesz nie przychodzić” i „nie musisz przychodzić” zwalniają z tej samej czynności. „Może nie tylko” nie przeczy, a „nie możesz nie przyjść” to obowiązek.
  ["B", "verb", `(?<!(?:być|nie)${g})${can}${g}${notTo}`],
  ["B", "x", `(?<!nie${g})można${g}${notTo}`],
  // powinność
  ["N", "3", `nie${g}(?:powinien|powinna|powinno)`], ["N", "3p", `nie${g}(?:powinni|powinny)`],
  ["N", "you", `nie${g}powin(?:ieneś|naś|niście|nyście)`], ["N", "1p", `nie${g}powinn[iy]śmy`], ["N", "1", `nie${g}(?:powinienem|powinnam)`],
  ["S", "3", "powinien|powinna|powinno"], ["S", "3p", "powinni|powinny"],
  ["S", "you", "powin(?:ieneś|naś|niście|nyście)"], ["S", "1p", "powinn[iy]śmy"], ["S", "1", "powinienem|powinnam"],
  ["S", "3", "winien|winna|winno", "inf"], ["S", "3p", "winni|winny", "inf"],
  // obowiązek
  ["P", "x", "należy", "inf"],
  ["P", "x", `trzeba|wymaga${g}się|${state(needed)}`],
  ["P", "x", "wymaga|wymagają|warunkiem"],
  ["P", "x", `(?:istnieje|zachodzi|jest)${g}(?:konieczność|potrzeba|obowiązek)`],
  ["P", "verb", `${must}|${have}${g}${polite}obowiązek|${am}${g}z?obowiązan[yaei]|z?obowiązan[yaei]${g}${am}`],
  // zgoda
  ["W", "x", `wolno|można(?!${g}${notTo})|${state(allowed)}|dopuszcza${g}się(?:${g}możliwość)?|zezwala${g}się|(?:istnieje|jest)${g}możliwość`],
  ["W", "verb", `zastrzega(?:my|m|ją)?${g}sobie${g}(?:prawo|możliwość)(?:${g}do)?`],
  ["W", "able", enable],
  ["W", "verb", `(?<!być${g})${can}(?!${g}nie${to})|${have}${g}${polite}(?:prawo|możliwość|uprawnieni[ea](?=${g}do${to}))|${am}${g}uprawnion[yaei]`],
];
const all = new RegExp(rules.map(([, , source], n) => `(?<r${n}>${from}(?:${source})${to})`).join("|") + `|(?<no>${from}nie${g})?(?<order>${from}${imperative}${to})`, "giu");
// Warunek z przeczeniem: „w przypadku braku wpłaty”, „w razie niezłożenia” i „jeśli nie wpłacisz”.
const lack = "nie(?!porozumienia|szczęścia)\\p{L}{3,}(?:nia|cia)";
const unless = new RegExp(`${from}(?:(?<head>(?:w${g}sytuacji|przy)(?=${g}braku${to})|w${g}(?:przypadku|razie))${g}(?:braku|${lack})|(?<if>jeśli|jeżeli|gdy|o${g}ile)${g}(?:[\\p{L}\\p{N}]+${g}){0,6}?(?<not>nie(?!${g}(?:tylko|wolno|można|trzeba|należy|zawsze|${must}|${can})${to})${g}[\\p{L}]+|brakuje|braknie|zabraknie)|(?<none>brak)(?=${g}(?:[\\p{L}\\p{N}]+${g}){1,5}(?:skutkuje|skutkować|powoduje|spowoduje|oznacza|uniemożliwia|uniemożliwi)${to}))${to}`, "giu");
// „Trzeba, żeby klient zapłacił” i „nie jest konieczne, aby klient podpisał”: czynność wykonuje rola ze zdania z „aby”.
const purpose = new RegExp(`^,?${g}(?:aby|żeby|by)${g}(\\p{L}{3,})${g}(?:się${g})?\\p{L}+(?:(ł|ła|ło)|(li|ły))${to}`, "u");
const infinitive = /^(?!(?:\p{L}*ość|sieć|pamięć|część|chęć|pięć|dziewięć|dziesięć|sześć|płeć|treść|wieść)$)(?:\p{L}+ć|\p{L}*móc|\p{L}+(?:strzec|biec|wlec|piec))$/iu;
const hint = new RegExp(`${from}(?:należ|pozwala|umożliwia|daj[eą]|uprawni|trzeba|mus[iz]|mogą|moż|wolno|prawo|prawa|obowiąz|zobowiąz|wymag|koniecz|niezbędn|potrzeb|zabran|zabron|zakaz|wzbron|niedo|dozwol|dopuszcz|powin|win[in]|warunkiem|brak|w${g}(?:przypadku|razie)${g}nie)`, "iu");
const common = new Set("jest być oraz albo jako przez przed przy pod nad dla jeśli jeżeli gdy razie przypadku się nie tym tego ten jego jej ich które który która pani pan państwo prosimy proszę także również".split(" "));
const stem = (word) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/gu, "l").slice(0, word.length > 6 ? 4 : 3);

// Czynności, które w instrukcjach znaczą to samo. Inna para („wypełnić” i „podpisz”) to zmiana polecenia.
const same = ["zaplac|oplac|uisc|uiszcz|wplac|uregul", "wypeln|uzupeln", "przeka|dostarcz|zloz|przesl|wysl|dolacz|zalacz|przedst|przedloz|doreczy", "wskaz|podaj|podac|wpis|okresl",
  "sprawdz|zweryf|weryf|upewn", "powiadom|zawiadom|poinform|zglos", "zrob|wykona|dokona|przeprowadz", "uzyj|uzyc|uzyw|skorzyst|korzyst|zastos|stosuj|stosow|wykorzyst", "wybierz|wybrac|zaznacz",
  "usun|skasuj|skasow", "posiad|miec", "zapozna|przeczyt|czyta", "idz|isc|uda", "nacis|wcis|przycis", "wprowadz|wpis", "zaloz|ubra|ubier|nalo", "rozpocz|zaczn|zacz", "anul|odwol", "wez|wzi", "jedz|jesc", "wchodz|wejsc|wejdz|wstep", "wroc|powroc|wrac", "przyjdz|przyjsc|staw|zglos", "zwroc|odda"].map(x => new RegExp(`^(?:${x})`, "u"));
const bare = (word) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/gu, "l");
const prefix = /^(?:przed|prze|przy|pod|roz|wy|za|na|po|ob|od|do|z|s|o|u|w)(?=\p{L}{3})/u;
function akin(a, b) {
  const near = (x, y) => {
    let n = 0;
    while (n < x.length && x[n] === y[n]) n++;
    const short = Math.min(x.length, y.length);
    return n >= Math.max(Math.min(3, short - 1), short - 3);
  };
  return near(a, b) || near(a.replace(prefix, ""), b) || near(a, b.replace(prefix, "")) || same.some(x => x.test(a) && x.test(b));
}
// Obie wersje nazywają czynność, ale żadna nie powtarza się w drugiej.
const replaced = (p, q) => p.acts.length && q.acts.length && !p.acts.some(x => q.all.some(y => akin(x, y))) && !q.acts.some(x => p.all.some(y => akin(x, y)));

const joint = new RegExp(`${from}(?:i|oraz|lub|albo|także)${g}(\\p{L}{3,})`, "giu");
const several = new RegExp(`${from}(?:są|będą)${to}`, "iu"), single = new RegExp(`${from}(?:jest|będzie)${to}`, "iu");

function person(text, m, head) {
  const verb = m[0].toLowerCase().match(new RegExp(`${from}(?:${can}|${must}|${have}|${am})${to}`, "u"))?.[0];
  const own = verbs[verb]?.[1] ?? "3";
  if (own !== "3" && own !== "3p") return own;
  // „Może się Pani odwołać” zwraca się do odbiorcy, a „Pani Kowalska może” mówi o osobie.
  const next = text.slice(m.index + head, m.index + m[0].length + 24);
  return /(?<![\p{L}])(?:Pan|Pani|Państwo)(?![\p{L}])(?!\p{Zs}+\p{Lu})/u.test(next) ? "x" : own;
}

// Rola, której dotyczy czasownik: „Klient może”, „może je złożyć klient” i „pozwala klientowi”.
function actor(part, at, end, who) {
  const cases = who === "able" ? /d/iu : who === "3p" ? /N/u : /n/u;
  let best = null;
  for (const m of part.matchAll(/\p{L}{3,}/gu)) {
    const role = roles.get(m[0].toLowerCase());
    if (!role || role.name === "powód" || !cases.test(role.cases)) continue;
    if (m.index < at) {
      // „Klient składa wniosek, który może…” mówi o wniosku.
      best = who === "able" || /(?<!\p{L})któr/iu.test(part.slice(m.index, at)) ? null : role.name;
    } else if (m.index >= end) return best ?? (/[,;:]/u.test(part.slice(end, m.index)) ? null : role.name);
  }
  return best;
}

function read(text, belongs) {
  const out = [], starts = [];
  for (const m of text.matchAll(sentence)) {
    // Każdy punkt listy czytamy osobno.
    let at = m.index;
    for (const part of m[0].split(/(?<=\n)(?=\p{Zs}*(?:[-*+•]|\d{1,3}[.)]|\p{L}\))\p{Zs})/u)) { starts.push([at, part]); at += part.length; }
  }
  for (const [at, part] of starts) {
    if (part.length > 1500) continue;
    const list = [];
    const near = (end, size) => [...part.slice(end).matchAll(/[\p{L}]+/gu)].slice(0, size).some(x => infinitive.test(x[0]));
    for (const m of part.matchAll(all)) {
      const n = rules.findIndex((_, k) => m.groups["r" + k] !== undefined);
      const end = m.index + m[0].length, mark = [at + m.index, at + end];
      if (n < 0) {
        const word = m.groups.order.toLowerCase();
        if (noun.test(word) || (twofold.test(word) && !m.groups.no && !/(?:^|[,;:()–—]|(?<!\p{L})(?:i|oraz|lub|albo))[\s"„*_]*$/u.test(part.slice(0, m.index).replace(/^\s*(?:[-*+•]|\d{1,3}[.)]|\p{L}\))\s/u, "")))) continue;
        const before = list.at(-1);
        // „Złóż wniosek i opłać go” to jedno polecenie, tak jak „należy złożyć i opłacić”.
        if (!m.groups.no && before?.kind === "P" && before.who === "x") continue;
        if (m.groups.no && before?.kind === "Z" && before.who === "x") { before.marks.push(mark); continue; }
        list.push({ kind: m.groups.no ? "Z" : "P", who: "x", marks: [mark], order: true, you: true });
        continue;
      }
      const [kind, who, , need] = rules[n];
      if (need === "inf" && !near(end, 12) && !infinitive.test(part.slice(0, m.index).match(/\p{L}+(?=\P{L}*$)/u)?.[0] ?? "")) {
        if (/należy$/iu.test(m[0]) && !/obowiązk|zada(?:ń|nia)/iu.test(part)) belongs.push([mark[1] - 6, mark[1]]);
        continue;
      }
      let own = who === "verb" ? person(part, m, 0) : who === "you" ? "x" : who, role = /^(?:3p?|able)$/u.test(own) ? actor(part, m.index, end, own) : null;
      const doer = who === "x" && part.slice(end).match(purpose), named = doer && roles.get(doer[1].toLowerCase());
      if (named && (doer[2] ? /n/u : /N/u).test(named.cases)) [own, role] = [doer[2] ? "3" : "3p", named.name];
      list.push({ kind, who: own, marks: [mark], you: who === "you" || (who === "verb" && own === "x"), role });
    }
    for (const m of part.matchAll(unless)) {
      const marks = m.groups.if ? [[at + m.index, at + m.index + m.groups.if.length], [at + m.index + m[0].length - m.groups.not.length, at + m.index + m[0].length]]
        : [[at + m.index, at + m.index + m[0].length]];
      // Przeczenie warunku nie może zabrać drugiego odczytu tego samego miejsca.
      if (!list.some(x => x.marks.some(([a, b]) => marks.some(([c, d]) => a < d && c < b)))) list.push({ kind: "N?", who: "*", marks });
    }
    if (list.length) {
      list.sort((a, b) => a.marks[0][0] - b.marks[0][0]);
      const words = [...part.toLowerCase().matchAll(/\p{L}{3,}/gu)].map(x => x[0]).filter(x => !common.has(x));
      // Słowa poza znacznikami siły: „zabronione” i „dozwolone” porównuje rodzaj, a „wyłączyć” i „włącz” bieguny czynności.
      let rest = part;
      for (const [a, b] of list.filter(x => !x.order).flatMap(x => x.marks)) rest = rest.slice(0, a - at) + " ".repeat(b - a) + rest.slice(b - at);
      out.push({ list, text: part.trim().replace(/\s+/gu, " "), stems: new Set(words.map(stem)), words: rest.toLowerCase().match(/\p{L}{3,}/gu) ?? [],
        all: words.map(bare), acts: words.filter(x => infinitive.test(x)).concat(list.filter(x => x.order).map(x => text.slice(...x.marks[0]).toLowerCase().replace(/^nie\s+/u, ""))).map(bare),
        ask: /\?["”»)]*\s*$/u.test(part), joined: [...rest.toLowerCase().matchAll(joint)].map(x => stem(x[1])) });
    }
    if (list.length) out.at(-1).place = starts.findIndex(x => x[0] === at);
  }
  return [out, starts.length];
}

// Dokument przepisany z „klient może” na „możesz” albo „możemy”. Przy każdej roli zgłaszamy pierwszą taką zmianę.
const turned = (x, y) => Boolean(x.role && (y.you || y.who === "1p"));
// „Klienci mogą” i „klient może” mówią o tej samej roli, tylko w innej liczbie.
const plural = (x, y) => x.who === "3p" && y.who === "3" && Boolean(x.role) && x.role === y.role;
const agree = (x, y) => {
  const [a, b] = [x.who, y.who];
  if (a === "able" || b === "able") return a === b || (a === "able" ? reach(x, y) : reach(y, x));
  return a === "*" || b === "*" || a === b || (a === "x3" && (b === "x" || b === "3")) || (b === "x3" && (a === "x" || a === "3")) || turned(x, y) || turned(y, x) || plural(x, y) || plural(y, x);
};
// „Program pozwala klientowi zmienić hasło” i „klient może zmienić hasło”. Innej osoby parafraza nie wprowadza.
const reach = (able, other) => other.who === "x" || other.who === "x3" || (able.role && (able.role === other.role || other.who === "1p"));
const fits = (a, b) => a.length === b.length && a.every((x, n) => x.kind === b[n].kind && agree(x, b[n]));
const strict = (list) => list.filter((x) => x.who !== "able");
// Samo „pozwala” może zniknąć z jednej wersji. Pozostałe wyrazy w zdaniu nadal tworzą pary.
function match(p, q) {
  if (fits(p.list, q.list)) return [p.list, q.list];
  const [a, b] = [strict(p.list), strict(q.list)];
  return a.length && (a.length < p.list.length || b.length < q.list.length) && fits(a, b) ? [a, b] : null;
}

function align(left, right, close) {
  if (left.length * right.length > 40000) return [];
  const best = Array.from({ length: left.length + 1 }, () => new Float64Array(right.length + 1));
  const weigh = (p, q) => {
    const lists = match(p, q);
    if (!lists) return 0;
    let shared = 0;
    for (const x of p.stems) if (q.stems.has(x)) shared++;
    if (!shared && lists[0].some((x, n) => turned(x, lists[1][n]) || turned(lists[1][n], x))) return 0;
    return shared || (close && p.place === q.place) ? 1 + shared / (p.stems.size + q.stems.size + 1) : 0;
  };
  const weights = left.map(p => right.map(q => weigh(p, q)));
  for (let i = left.length - 1; i >= 0; i--) for (let j = right.length - 1; j >= 0; j--)
    best[i][j] = Math.max(best[i + 1][j], best[i][j + 1], weights[i][j] ? weights[i][j] + best[i + 1][j + 1] : 0);
  const pairs = [];
  for (let i = 0, j = 0; i < left.length && j < right.length;) {
    if (weights[i][j] && best[i][j] === weights[i][j] + best[i + 1][j + 1]) pairs.push([left[i++], right[j++]]);
    else if (best[i][j] === best[i + 1][j]) i++; else j++;
  }
  return pairs;
}

// Usuwa z porównania słowa, które w obu wersjach wyrażają tę samą siłę, i zwraca je jako możliwe parafrazy.
export function settleForces(rows, items, hints) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => hint.test(x))) return items;
  const belongs = [[], []], scans = texts.map((x, n) => read(x, belongs[n]));
  const [left, right] = [changed(scans[0][0], scans[1][0]), changed(scans[1][0], scans[0][0])];
  const places = texts.map(locate), ids = new Set(["MODALNOSC", "NEGACJA", "WARUNEK"]);
  const point = (side, at) => { const { line, column } = places[side]({ at, word: "" }); return line * 1e6 + column; };
  const gone = new Set(), known = new Set();
  const within = (side, marks) => {
    const spans = marks.map(([a, b]) => [point(side, a), point(side, b)]);
    return items[side].filter(x => ids.has(x.id) && spans.some(([a, b]) => { const p = x.location.line * 1e6 + x.location.column; return p >= a && p < b; }));
  };
  // „Mieszkanie należy do gminy” mówi o własności, nie o obowiązku.
  for (const side of [0, 1]) if (belongs[side].length) for (const x of within(side, belongs[side])) gone.add(x);
  for (const [p, q] of align(left, right, scans[0][1] === scans[1][1])) {
    // „Należy wyłączyć” i „włącz” mają tę samą siłę, ale przeciwne polecenie.
    if (opposed(p.words, q.words) || p.ask !== q.ask || replaced(p, q) || wider(p, q) || wider(q, p)) continue;
    const [list, other] = match(p, q);
    for (const [n, x] of list.entries()) {
      const y = other[n], own = [within(0, x.marks), within(1, y.marks)];
      const keys = own.map(list => list.map(z => z.id + z.key).join("|"));
      if (keys[0] === keys[1]) continue;
      const switched = turned(x, y) ? [x, y] : turned(y, x) ? [y, x] : null;
      if (switched) {
        const key = switched[0].role + (switched[1].you ? " ty" : " my");
        if (!known.has(key)) { known.add(key); continue; }
      }
      const count = [number(texts[0], x.marks), number(texts[1], y.marks)];
      if (x.kind === "P" && count[0] && count[1] && count[0] !== count[1]) continue;
      const needs = own.map(list => list.find(z => z.requirement)?.requirement);
      if (needs[0] && needs[1] && needs[0] !== needs[1] && !sameNeed(...needs)) continue;
      for (const list of own) for (const z of list) gone.add(z);
      const mark = (side, m) => places[side]({ at: m[0], word: texts[side].slice(...m) });
      hints.push({ id: x.kind === "N?" ? "WARUNEK" : x.kind === "Z" ? "NEGACJA" : "MODALNOSC", before: mark(0, x.marks[0]), after: mark(1, y.marks[0]) });
    }
  }
  return gone.size ? items.map(side => side.filter(x => !gone.has(x))) : items;
}

// „Podaj kod” i „trzeba podać kod i adres” różnią się zakresem, a „opinia jest wymagana” i „wymagane są opinie” liczbą.
function wider(p, q) {
  return p.joined.length > q.joined.length && p.joined.some(x => !q.stems.has(x));
}
function number(text, marks) {
  const part = marks.map(([a, b]) => text.slice(a, b)).join(" ");
  return several.test(part) ? 2 : single.test(part) ? 1 : 0;
}
function sameNeed(a, b) {
  const [p, q] = [a, b].map(x => [...x.slice(6).matchAll(/\p{L}{3,}/gu)].map(y => stem(y[0])).sort());
  // „Wymagane jest podanie numeru” i „trzeba podać numer”.
  return p.length === q.length && p.every((x, n) => x.startsWith(q[n]) || q[n].startsWith(x));
}
