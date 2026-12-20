import { continuedStatement, proseRow, sentencesOf } from "./prose.mjs";
import { frame, extendedGroup, inferredRole, otherReference } from "./syntax.mjs";
// Formy są wskazówkami do porównania tekstów. Nie stanowią słownika poprawności.
import { morphPair } from "./morphology.mjs";
import { roles as partyRoles, loose, unitOf, unitName } from "./parties.mjs";
const people = new Map();

function person(name, gender, forms, role = false) {
  const who = { name, gender, role };
  for (const [i, form] of [name, ...forms].entries()) {
    if (!people.has(form)) people.set(form, []);
    people.get(form).push({ who, form, case: i });
  }
}
for (const name of "biznesmen przedsiębiorca wnioskodawca referent petent matematyk kierowca leśniczy audytor notariusz prawnik prawodawca spadkobierca dzierżawca właściciel wolontariusz doradca przewoźnik lektor kursant trener sołtys mecenas reporter fotograf ilustrator ratownik architekt dyrygent badacz geolog ogrodnik konsultant aktor reżyser scenograf choreograf bramkarz chemik analityk strażak praktykant pomocnik recenzent autor mechanik dyspozytor inwestor tłumacz producent dziennikarz dyrektor kierownik pracownik portier konserwator prezes skarbnik sekretarz lekarz ordynator koordynator kontroler klient kurier inspektor redaktor operator dyżurny technik administrator nauczyciel przewodnik kronikarz przełożony pełnomocnik sprzedawca odbiorca nadawca dostawca wykonawca pracodawca najemca wynajmujący zamawiający przewodniczący zastępca członek opiekun laborant student uczeń monter asystent prokurent rzecznik".split(
  " ",
)) {
  const stem = name.replace(/ek$/u, "k");
  const forms =
    name === "uczeń"
      ? ["uczniowi", "ucznia"]
      : name.endsWith("ca")
        ? [name.slice(0, -1) + "y", name.slice(0, -1) + "ę"]
        : name.endsWith("y")
          ? [name.slice(0, -1) + "emu", name.slice(0, -1) + "ego"]
          : [stem + "owi", stem + "a"];
  person(name, "m", forms, true);
}
person("wnioskodawczyni", "f", ["wnioskodawczyni", "wnioskodawczynię"], true);
for (const name of "fizjoterapeutka farmaceutka referentka petentka fotografka astronomka rzeźbiarka koleżanka wokalistka skrzypaczka lektorka prawniczka konsultantka specjalistka ratowniczka wolontariuszka architektka właścicielka praktykantka pianistka chemiczka polonistka aktorka choreografka reżyserka ekonomistka strażaczka biolożka weterynarka ilustratorka sąsiadka ciotka córka babka dziennikarka autorka recenzentka tłumaczka mechaniczka rzeczniczka pielęgniarka dyrektorka kierowniczka pracowniczka kasjerka sekretarka lekarka koordynatorka klientka redaktorka nauczycielka bibliotekarka stażystka studentka asystentka prezeska techniczka inspektorka portierka administratorka opiekunka uczennica".split(
  " ",
)) {
  person(
    name,
    "f",
    [name.endsWith("ka") ? name.slice(0, -2) + "ce" : name.slice(0, -1) + "y", name.slice(0, -1) + "ę"],
    true,
  );
}
for (const [plural, gender, other] of [
  ["lekarze", "mp", "lekarzom"],
  ["pracownicy", "mp", "pracownikom"],
  ["nauczyciele", "mp", "nauczycielom"],
  ["kierownicy", "mp", "kierownikom"],
  ["uczniowie", "mp", "uczniom"],
  ["studenci", "mp", "studentom"],
  ["pielęgniarki", "np", "pielęgniarkom"],
  ["studentki", "np", "studentkom"],
  ["uczennice", "np", "uczennicom"],
  ["pracowniczki", "np", "pracowniczkom"],
])
  person(plural, gender, [other], true);
for (const name of ["krawcowa", "księgowa", "przewodnicząca", "przełożona", "dyżurna", "główna księgowa"])
  person(name, "f", [name.slice(0, -1) + "ej", name.slice(0, -1) + "ą"], true);
for (const row of [
  "dział kadr|działowi kadr|dział kadr",
  "dział płac|działowi płac|dział płac",
  "organ|organowi|organ",
  "zarząd|zarządowi|zarząd",
  "zespół|zespołowi|zespół",
  "urząd|urzędowi|urząd",
  "sąd|sądowi|sąd",
  "wojewoda|wojewodzie|wojewodę",
  "starosta|staroście|starostę",
  "prokurator|prokuratorowi|prokuratora",
  "prokuratura|prokuraturze|prokuraturę",
  "policja|policji|policję",
  "bank|bankowi|bank",
  "firma|firmie|firmę",
  "spółka|spółce|spółkę",
  "spółdzielnia|spółdzielni|spółdzielnię",
  "gmina|gminie|gminę",
  "rada|radzie|radę",
  "komisja|komisji|komisję",
  "fundacja|fundacji|fundację",
  "szkoła|szkole|szkołę",
  "babcia|babci|babcię",
  "wnuk|wnukowi|wnuka",
  "wnuczka|wnuczce|wnuczkę",
  "krawiec|krawcowi|krawca",
  "geodeta|geodecie|geodetę",
  "gość|gościowi|gościa",
  "majster|majstrowi|majstra",
  "brat|bratu|brata",
  "siostra|siostrze|siostrę",
  "ojciec|ojcu|ojca",
  "matka|matce|matkę",
]) {
  const [name, ...forms] = row.split("|");
  person(name, name.endsWith("a") && !["geodeta", "wojewoda", "starosta"].includes(name) ? "f" : "m", forms, true);
}
for (const name of "Jan Marek Adam Karol Jakub Tomek Szymon Piotr Paweł Tomasz Robert Filip Michał Maciej Kamil Artur Marcin Wojtek Stefan Roman Leon Damian Aleksander Kuba".split(
  " ",
)) {
  const stem = name
    .toLowerCase()
    .replace(/ek$/u, "k")
    .replace(/eł$/u, "ł")
    .replace(/ander$/u, "andr");
  person(
    name.toLowerCase(),
    "m",
    name === "Kuba" ? ["kubie", "kubę", "kubą"] : [stem + "owi", stem + "a", stem + "em"],
  );
}
for (const name of "Hanna Anna Ania Ewa Marta Ada Ola Maria Maja Zofia Natalia Dorota Agata Iga Monika Karolina Lena Alicja Nina Julia Joanna Irena Kasia Eliza Zuzanna Katarzyna Magda Justyna Barbara Emilia".split(
  " ",
)) {
  const w = name.toLowerCase(),
    ending = {
      ta: "cie",
      da: "dzie",
      la: "li",
      ra: "rze",
      ia: "ii",
      ja: "i",
      ka: "ce",
      ga: "dze",
      na: "nie",
      wa: "wie",
      za: "zie",
    }[w.slice(-2)];
  person(w, "f", [
    w.slice(0, -2) + (/([sn])ia$/u.test(w) ? "i" : ending),
    w.slice(0, -1) + "ę",
    w.slice(0, -1) + "ą",
  ]);
}

for (const name of [
  "pianista",
  "wokalista",
  "gitarzysta",
  "solista",
  "specjalista",
  "brygadzista",
  "stażysta",
  "turysta",
  "artysta",
]) {
  const root = name.slice(0, -3);
  person(name, "m", [root + "ście", root + "stę", root + "stą"], true);
}
for (const name of ["naukowczyni", "zastępczyni", "wychowawczyni"])
  person(name, "f", [name, name + "ę", name + "ą"], true);
const multi = [...people.keys()].filter((w) => w.includes(" ")).join("|");
const tokens = new RegExp("(?<![\\p{L}-])(?:" + multi + "|[\\p{L}-]+)(?![\\p{L}-])", "giu");
export function lookup(raw) {
  return people.get(raw.toLowerCase())?.find((x) => x.who.role || /^\p{Lu}/u.test(raw))?.who;
}
export function basicPerson(word) {
  const who = lookup(word);
  if (
    !who ||
    !["f", "m"].includes(who.gender) ||
    /^(?:bank|organ|zarząd|urząd|zespół|rada|komisja|szkoła|firma|gmina|spółka|spółdzielnia|fundacja)$/u.test(
      who.name,
    )
  )
    return;
  const cases = people
    .get(word.toLowerCase())
    .filter((x) => x.who.name === who.name)
    .map((x) => ["nom", "dat", "acc", "inst"][x.case]);
  return { name: who.name, gender: who.gender, cases: new Set(cases) };
}
// Wspólny klucz dla zaobserwowanych form imienia i nazwiska w dwóch rolach.
export function personalKey(raw, form) {
  const [name, surname, extra] = raw.split(" ");
  const person = basicPerson(name);
  if (!surname || extra || !person || lookup(name).role || lookup(surname)) return;
  const key = person.name + " ";
  if (form === "gen") {
    // Męskie imię po „od” ma tu tę samą postać co w bierniku.
    if (person.gender !== "m" || !person.cases.has("acc")) return;
    if (/(?:sk|ck|dzk)iego$/u.test(surname)) return key + surname.slice(0,-3) + "emu";
    if (/[^aąeęiouóy]a$/u.test(surname)) return key + surname.slice(0,-1) + "owi";
    return;
  }
  if (!person.cases.has(form)) return;
  if (form === "dat") return key + surname;
  const female = person.gender === "f";
  if (female && /(?:sk|ck|dzk)a$/u.test(surname)) return key + surname.slice(0,-1) + "iej";
  if (!female && /(?:sk|ck|dzk)i$/u.test(surname)) return key + surname + "emu";
  if (/[^aąeęiouóy]$/u.test(surname)) return key + surname + (female ? "" : "owi");
}

function participants(text, infer = false) {
  const hits = [];
  for (const m of text.matchAll(tokens)) {
    const value = m[0].toLowerCase();
    const options = people.get(value);
    if (!options) {
      const role = infer && inferredRole(m[0]);
      if (role) hits.push({ raw: m[0], at: m.index, ...role });
      continue;
    }
    const forms = options.filter((o) => o.who.role || /^\p{Lu}/u.test(m[0]));
    if (!forms.length) continue;
    hits.push({ raw: m[0], at: m.index, who: forms[0].who, cases: forms.map((f) => f.case) });
  }
  return hits;
}

const permissions = new Map([
  ["zgodę","zgoda"], ["zgody","zgoda"],
  ["pozwolenie","pozwolenie"], ["pozwolenia","pozwolenie"],
  ["zezwolenie","zezwolenie"], ["zezwolenia","zezwolenie"],
]);

const grantor = "(?:rady|komisji|zarządu|prezesa|dyrektora|dyrektorki|kierownika)(?: spółki| szkoły)?";
const permissionSource = "(?: (?<source>" + grantor + "))?";
const permissionObject = "(?<object>zgodę|pozwolenie|zezwolenie)" + permissionSource;
const permissionVerb = "(?:uzyska|otrzyma)";
const permissionHolder = "(?<actor>\\p{L}+)";
const directPermission = new RegExp("^(?:" + permissionHolder + " " + permissionVerb + "ł[ao]?|" +
  permissionVerb + "no) " + permissionObject + "$", "iu");
const frontedPermission = new RegExp("^" + permissionObject + " " + permissionVerb +
  "(?:ł[ao]? " + permissionHolder + "|no)$", "iu");
const afterPermission = "po " + permissionVerb + "niu (?<object>zgody|pozwolenia|zezwolenia)" +
  permissionSource + "(?: przez " + permissionHolder + ")?";
const impersonalStep = "(?:przyjęto|wydano|otwarto|zatwierdzono|podpisano|wysłano|złożono|rozpoczęto)(?: \\p{L}+){1,5}";
const initialPermission = new RegExp("^" + afterPermission + "(?: " + impersonalStep + ")?$", "iu");
const finalPermission = new RegExp("^" + impersonalStep + " " + afterPermission + "$", "iu");

function permissionActor(raw, list, location, next, trailing) {
  if (!location.endLine && !/[.!?;]$/u.test(raw) && /^\p{Zs}*\p{Ll}/u.test(next)) {
    const joined = continuedStatement(raw,location,next,trailing,150);
    if (!joined) return;
    ({raw,location} = joined);
  }
  const text = raw.toLowerCase().replace(/[.!;]+$/u, "").replace(/ +/g," ");
  const statement = text.match(directPermission) ?? text.match(frontedPermission);
  const match = statement ?? text.match(initialPermission) ?? text.match(finalPermission);
  if (!match) return;
  const { object, source = "", actor } = match.groups;
  const who = actor ? decisionRole(actor, statement ? 0 : 2) : null;
  if (actor && !who) return;
  list.push({ id:"UZYSKANIE", context:permissions.get(object) + "/" + source, value:who, location });
}

const outcomes = new Map();
for (const [stage, form, variants] of [
  ["wniosek", "o", "wystąpił wystąpiła wystąpiło wystąpiono"],
  ["uzyskanie", "zgodę", "uzyskał uzyskała uzyskało uzyskano otrzymał otrzymała otrzymało otrzymano"],
  ["udzielenie", "zgody", "udzielił udzieliła udzieliło udzielono"],
  ["udzielenie", "zgodę", "wyraził wyraziła wyraziło wyrażono wydał wydała wydało wydano"],
  ["udzielenie", "się", "zgodził zgodziła zgodziło zgodzono"],
  ["odmowa", "zgody", "odmówił odmówiła odmówiło odmówiono"],
  ["cofnięcie", "zgodę", "cofnął cofnęła cofnęło cofnięto"],
  ["złożenie", "dokument", "złożył złożyła złożyło złożono"],
  ["przyjęcie", "dokument", "przyjął przyjęła przyjęło przyjęto podjął podjęła podjęło podjęto"],
  ["rozpatrzenie", "dokument", "rozpatrzył rozpatrzyła rozpatrzyło rozpatrzono rozpatrywał rozpatrywała rozpatrywało rozpatrywano " +
    "rozpoznał rozpoznała rozpoznało rozpoznano zbadał zbadała zbadało zbadano badał badała badało badano " +
    "przeanalizował przeanalizowała przeanalizowało przeanalizowano analizował analizowała analizowało analizowano " +
    "sprawdził sprawdziła sprawdziło sprawdzono sprawdzał sprawdzała sprawdzało sprawdzano " +
    "ocenił oceniła oceniło oceniono oceniał oceniała oceniało oceniano omówił omówiła omówiło omówiono " +
    "przejrzał przejrzała przejrzało przejrzano zaopiniował zaopiniowała zaopiniowało zaopiniowano opiniował opiniowała opiniowało opiniowano"],
  ["akceptacja", "dokument", "zaakceptował zaakceptowała zaakceptowało zaakceptowano zatwierdził zatwierdziła zatwierdziło zatwierdzono"],
  ["odrzucenie", "dokument", "odrzucił odrzuciła odrzuciło odrzucono"],
  ["oddalenie", "dokument", "oddalił oddaliła oddaliło oddalono"],
  ["uwzględnienie", "dokument", "uwzględnił uwzględniła uwzględniło uwzględniono"],
  ["uchylenie", "dokument", "uchylił uchyliła uchyliło uchylono"],
  ["zmiana", "dokument", "zmienił zmieniła zmieniło zmieniono"],
  ["umorzenie", "dokument", "umorzył umorzyła umorzyło umorzono"],
  ["zawieszenie", "dokument", "zawiesił zawiesiła zawiesiło zawieszono"],
  ["unieważnienie", "dokument", "unieważnił unieważniła unieważniło unieważniono"],
]) for (const word of variants.split(" ")) outcomes.set(word, { stage, form });
const documents = new Set(("wniosek projekt uchwałę raport plan protokół aneks regulamin ofertę skargę odwołanie " +
  "decyzję postanowienie wyrok apelację zażalenie powództwo postępowanie śledztwo przetarg konkurs").split(" "));
const requestTargets = new Set("zgodę pozwolenie zezwolenie zwrot dopłatę dofinansowanie".split(" "));

const decisionRoles = new Map();
for (const [subject, recipient, accusative = subject] of [
  ["klub", "klubowi"], ["wójt", "wójtowi", "wójta"],
  ["stowarzyszenie", "stowarzyszeniu"], ["miasto", "miastu"],
  ["ministerstwo", "ministerstwu"], ["starostwo", "starostwu"],
  ["biuro", "biuru"], ["przedsiębiorstwo", "przedsiębiorstwu"],
  ["przedszkole", "przedszkolu"], ["nadleśnictwo", "nadleśnictwu"],
  ["muzeum", "muzeum"], ["centrum", "centrum"],
  ["sejm", "sejmowi"], ["senat", "senatowi"], ["wspólnota", "wspólnocie", "wspólnotę"],
  ["powiat", "powiatowi"], ["województwo", "województwu"],
  ["burmistrz", "burmistrzowi", "burmistrza"], ["prezydent", "prezydentowi", "prezydenta"],
]) {
  decisionRoles.set(subject, [subject, subject === recipient ? subject : null, subject === accusative ? subject : null]);
  if (subject !== accusative) decisionRoles.set(accusative, [null, null, subject]);
  if (subject !== recipient) decisionRoles.set(recipient, [null, subject]);
}

// „Na wniosek rady wójt zatwierdził plan”: wójta zna tylko lista organów decyzji.
const organs = (text) => [...text.matchAll(tokens)].flatMap((m) => {
  const name = decisionRoles.get(m[0].toLowerCase())?.[0];
  return name ? [{ raw: m[0], at: m.index, who: { name, role: true }, cases: [0] }] : [];
});

function decisionRole(word, grammaticalCase) {
  if (decisionRoles.has(word)) return decisionRoles.get(word)[grammaticalCase];
  const role = people.get(word)?.find(x => x.who.role && x.case === grammaticalCase);
  return role?.who.name;
}

const monthIn = "styczniu|lutym|marcu|kwietniu|maju|czerwcu|lipcu|sierpniu|wrześniu|październiku|listopadzie|grudniu";
const dayOrMonth = new RegExp(`^(?:poniedziałek|wtorek|środę|czwartek|piątek|sobotę|niedzielę|${monthIn})$`, "u");
const yearAt = new RegExp(`(?:^| )[Ww] (?:(?:${monthIn}) )?\\d{4} (?:r\\.|roku)(?= |$)`, "gu");
const monthOf = "stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia";
const dateAt = new RegExp(`(?:^| )(?:(?:[Dd]nia|[Ww] dniu) )?\\d{1,2} (?:${monthOf})(?: \\d{4} (?:r\\.|roku))?(?= |\\.?$)`, "gu");
const requestBy = new RegExp(`(?:^| )(?:[Nn]a (?:wniosek|prośbę|polecenie|żądanie)|[Ww] imieniu) (?!o )\\p{L}+(?: ${unitOf.source.slice(1,-1)})?(?= |\\.?$)`, "gu");
const legalBasis = /(?:^| )[Nn]a podstawie art\. \d+[a-z]?(?: ust\. \d+[a-z]?)?(?: pkt \d+[a-z]?)?(?: (?:ustawy|kodeksu|statutu|regulaminu))?(?= |\.?$)/gu;
// „Komisja odrzuciła wniosek w piątek”, „W marcu rada przyjęła plan”, „Po dyskusji rada przyjęła plan”, „Większością głosów rada przyjęła uchwałę”, „Następnie rada przyjęła plan”, „W związku z tym rada przyjęła plan”: dzień, miesiąc, przebieg obrad, przysłówek i zwrot łączący nie zmieniają tego, kto decyduje. Termin porównuje osobny wpis.
function dropTime(words) {
  for (let i = words.length - 1; i >= 0; i--) {
    if (/^(?:dziś|dzisiaj|wczoraj|jutro|rano|wieczorem|ponownie|ostatecznie|jednogłośnie|następnie|potem|później|wcześniej|najpierw|wreszcie|niezwłocznie)$/u.test(words[i])) words.splice(i,1);
    else if (dayOrMonth.test(words[i]) && /^we?$/u.test(words[i-1] ?? "")) words.splice(--i,2);
    else if (/^(?:dyskusji|analizie|głosowaniu|naradzie|przerwie|konsultacjach|namyśle|kontroli|sprawdzeniu|weryfikacji)$/u.test(words[i]) && words[i-1] === "po") words.splice(--i,2);
    else if ((words[i] === "głosów" && words[i-1] === "większością") || (words[i] === "głosowaniu" && words[i-1] === "w")) words.splice(--i,2);
    else if ((words[i] === "dnia" && words[i-1] === "tego") || (words[i] === "końcu" && words[i-1] === "w")) words.splice(--i,2);
    else if (/^(?:dyskusji|sprzeciwu|głosowania|zastrzeżeń|uwag)$/u.test(words[i]) && words[i-1] === "bez") words.splice(--i,2);
    else if (/^(?:pierwszy|drugi|trzeci|kolejny|ostatni)$/u.test(words[i]) && words[i-1] === "raz" && words[i-2] === "po") words.splice(i-=2,3);
    else if ((words[i] === "podstawie" && words[i-1] === "tej" && words[i-2] === "na") || (words[i] === "sprawie" && words[i-1] === "tej" && words[i-2] === "w") || (words[i] === "pilnym" && words[i-1] === "trybie" && words[i-2] === "w")) words.splice(i-=2,3);
    else if (words[i] === "tym" && words[i-1] === "z" && words[i-2] === "związku" && words[i-3] === "w") words.splice(i-=3,4);
  }
  return words;
}

// „W 2025 r. rada przyjęła plan”, „W marcu 2025 r. wójt…”, „Wójt przyjął plan w 2025 roku”, „5 marca rada…”, „Na wniosek wójta rada…”, „Na podstawie art. 18 ustawy rada…”: data, wnioskodawca i podstawa prawna nie zmieniają tego, kto decyduje. Inny rok zgłasza `LICZBA`, inny dzień `DATA`, inny wnioskodawca `STRONA`, inny przepis `PRZEPIS`.
const dropDate = (raw) => raw.replace(yearAt, "").replace(dateAt, "").replace(requestBy, "").replace(legalBasis, "").trim();
// „Komisja na wniosek prezesa zmieniła termin” → „Prezes zmienił termin”: wnioskodawca zostaje w kontekście, więc jego zniknięcie zgłasza `WNIOSEK`, nie `PODMIOT`.
const requestKey = (raw) => [...raw.matchAll(requestBy)].map((m) => m[0].trim().toLowerCase()).join(" ");
function keepRequest(raw, list, run) {
  const n = list.length, key = requestKey(raw);
  run();
  if (key) for (const x of list.slice(n)) { x.context += " / " + key; x.request = key; }
}

// Dopasowanie wymaga tego samego przedmiotu i jawnych ról lub dwóch form bezosobowych.
function decisionResult(raw, list, location, aside = "") {
  raw = dropDate(raw);
  if (raw.length > 150 || /[^\p{L} .]/u.test(raw)) return;
  const text = raw.toLowerCase().replace(/\.$/u,"").replace(/ +/gu," ");
  const words = text.split(" ");
  if (words.length < 2 || words.length > 8) return;
  const at = words.findIndex(word => outcomes.has(word));
  if (at < 0) return;
  const verb = words.splice(at,1)[0];
  let { stage, form } = outcomes.get(verb);
  // „Wójt wydał decyzję” to wydanie pisma, a nie zgoda; „wydał” bez pisma zostaje przy zgodzie.
  if (/^wyda(?:ł|ła|ło|no)$/u.test(verb) && !words.some(x => permissions.has(x)) && words.some(x => documents.has(x))) {
    stage = "wydanie"; form = "dokument";
  }
  const unnamed = /(?:no|to)$/u.test(verb);
  let topic = "", object, request;
  const na = words.indexOf("na");
  if (na >= 0) {
    if (!words[na+1] || /^(?:to|nią|niego|nich|nie|ją|nas|was)$/u.test(words[na+1])) return;
    topic = words.splice(na,2)[1];
  }
  if (form === "dokument") {
    const index = words.findIndex(x => documents.has(x));
    if (index < 0) return;
    object = words.splice(index,1)[0];
    // „Podjął decyzję” i „wydał decyzję” opisują to samo rozstrzygnięcie; „podjął uchwałę” zostaje przyjęciem.
    if (object === "decyzję" && /^podj/u.test(verb)) stage = "wydanie";
    if (object === "wniosek" && words[index] === "o" && requestTargets.has(words[index+1])) {
      const target = words.splice(index,2)[1];
      object += " o " + target;
      if (stage === "złożenie") request = permissions.get(target);
    }
  } else if (form === "się") {
    if (!topic || !words.includes("się")) return;
    words.splice(words.indexOf("się"),1);
    object = "zgoda";
  } else {
    const index = words.findIndex(x => permissions.has(x));
    if (index < 0) return;
    const word = words[index];
    const genitive = /^(?:zgody|pozwolenia|zezwolenia)$/u.test(word);
    if ((form === "zgody") !== genitive) return;
    if (form === "o") {
      if (words[index-1] !== "o") return;
      words.splice(index-1,2);
    } else words.splice(index,1);
    object = permissions.get(word);
  }
  let who = "", other = "", unit = "";
  // „Wnioskodawczyni” może też być adresatką udzielonej zgody.
  const applicant = stage === "wniosek" || stage === "uzyskanie";
  dropTime(words);
  for (let i = 0; i < words.length; i++) {
    const word = words[i], subject = decisionRole(word,0), recipient = decisionRole(word,1);
    // „Rada gminy” i „Komisja rewizyjna” decydują jak „rada” i „komisja”; dopowiedzenie nie jest drugą stroną.
    if (!unnamed && !who && subject && (!recipient || applicant)) { who = subject; if (unitOf.test(words[i+1] ?? "") && ` ${text} `.includes(` ${word} ${words[i+1]} `)) unit = words[++i]; }
    else if (!other && recipient && !subject && form === "zgody") other = recipient;
    else return;
  }
  if (!unnamed && !who) return;
  const context = [object, topic, who, other].join("/");
  list.push({ id:"DECYZJA", context, value:stage, location });
  // Rola stoi w kontekście DECYZJA, więc „Komisja odrzuciła wniosek” i „Zarząd odrzucił wniosek” nie tworzą pary.
  // Wykonawcę tej samej decyzji porównuje osobny wpis. Podpis i zatwierdzenie ma własny wpis w signatureInfo.
  // Forma bezosobowa („Skargę przyjęto”) nie wskazuje wykonawcy, więc nie przeczy nazwanemu (evals/pary.json).
  if (who && !other && form === "dokument" && !/^(?:zatwierdz|podpis)/u.test(verb))
    list.push({ id:"PODMIOT", context:[stage, object, topic].filter(Boolean).join(" "), value:unitName(synonyms.get(who) ?? who, unit), location });
  // „Sąd oddalił skargę” i „Sąd oddalił odwołanie” dotyczą innego pisma. Dopisek „o zgodę” porównuje wpis wniosku.
  // Przy wtrąceniu („na wniosek prezesa”) zostaje pytanie o inicjatora z KONTEKST-ZDARZENIA albo STRONA.
  if (form === "dokument" && !other && !aside)
    list.push({ id:"PRZEDMIOT", context:["decyzja", stage, topic, who].join("/"), value:object.split(" ")[0], location });
  if (request) list.push({ id:"DECYZJA", context:[request,topic,who,other].join("/"), value:"wniosek", location });
  if (who && other) list.push({ id:"STRONY-ZGODY", context:[object,topic,stage].join("/"),
    value:[who,other].join("/"), location });
}

// W „po uzyskaniu zgody prezesa” nie ma informacji o tym, kto podpisał dokument.
const approval = "po (?:uzyskaniu|otrzymaniu) (?:zgody|pozwolenia|zezwolenia)" +
  "(?: " + grantor + ")?";
const aroundSignature = new RegExp(`^${approval} | ${approval}$`, "iu");

const unitAfter = `(?: ${unitOf.source.slice(1, -1)})?`;
function signatureClause(text) {
  if (!/(?:podpis|zatwierdz)/iu.test(text) || text.includes("?")) return {};
  const words = text.replace(/ +/gu, " ").replace(/[.!;]+$/u, "");
  const shared = words.match(
    new RegExp(`^(\\p{L}+${unitAfter}) (?:uzyskał[ao]?|otrzymał[ao]?) (?:zgodę|pozwolenie|zezwolenie) (?:i|oraz) ((?:podpisał[ao]?|zatwierdził[ao]?) \\p{L}+)$`, "iu"),
  );
  if (shared) return { signature: shared[1] + " " + shared[2], withApproval: true };
  const phrase = words.match(aroundSignature)?.[0];
  const grantor = phrase?.trim().toLowerCase().split(" ").slice(3).join(" ");
  return { signature: phrase ? words.replace(phrase, "") : words, grantor, withApproval: !!phrase };
}

function signatureInfo(text) {
  const { signature = "", grantor, withApproval } = signatureClause(text);
  const fronted = signature.match(
    new RegExp(`^(zgodę|aneks|wniosek|projekt|umowę|protokół|decyzję|plan|raport|porozumienie) +(zatwierdz(?:ono|ił[ao]?)|podpis(?:ano|ał[ao]?))(?: +(\\p{L}+${unitAfter}))?$`, "iu"),
  );
  const past = fronted ?? signature.match(
    new RegExp(`^(?:(\\p{L}+${unitAfter}) +)?(zatwierdz(?:ono|ił[ao]?)|podpis(?:ano|ał[ao]?)) +([\\p{L} ]+)$`, "iu"),
  );
  if (past) {
    const [, first, verb, last] = past;
    const [actor, object] = fronted ? [last, first] : [first, last];
    const stem = verb.toLowerCase().startsWith("podpis") ? "podpis" : "zatwierdz";
    const unnamed = /no$/iu.test(verb);
    const [title, unit] = actor?.split(" ") ?? [];
    // „Wójt zatwierdził plan”: wójta zna tylko lista organów decyzji.
    const role = title && participants(title, true)[0];
    const own = title && !role && decisionRole(title.toLowerCase(), 0);
    if ((!actor && unnamed) || (!unnamed && ((role?.who.role && role.cases.includes(0)) || own))) {
      const context = (stem + " " + object).toLowerCase();
      const value = unnamed ? null : unitName(own || role.who.name, unit?.toLowerCase());
      return { context, value, grantor, object, withApproval };
    }
  }
}

export function wrappedSignature(head, tail) {
  if (head.length + tail.length > 150 || !/^\p{Lu}[\p{Ll} ]*$/u.test(head) ||
      !/^ *\p{Ll}[\p{Ll} ]*[.!]$/u.test(tail)) return false;
  const info = signatureInfo(head + " " + tail);
  return !!info?.withApproval && !info.object.includes(" ");
}

const signedObjects = new Map([
  ...["protokół","aneks","wniosek","raport","dokument","list"].map(s=>[s,["podpisany","który"]]),
  ...["umowę","decyzję","uchwałę","opinię","deklarację"].map(s=>[s,["podpisaną","którą"]]),
  ...["porozumienie","oświadczenie","pismo","zaświadczenie"].map(s=>[s,["podpisane","które"]]),
]);

const onDocument = new Map([
  ["protokole", "protokół"], ["aneksie", "aneks"], ["wniosku", "wniosek"],
  ["raporcie", "raport"], ["dokumencie", "dokument"],
  ["umowie", "umowę"], ["decyzji", "decyzję"], ["uchwale", "uchwałę"],
  ["opinii", "opinię"], ["deklaracji", "deklarację"], ["porozumieniu", "porozumienie"],
  ["oświadczeniu", "oświadczenie"], ["piśmie", "pismo"], ["zaświadczeniu", "zaświadczenie"],
]);

// Zmiana liter przy tym samym numerze nie daje sygnału LICZBA.
// Porównaj tylko pełne zdania z jednym oznaczeniem i identyczną resztą.
const documentNumber = /^((?:\p{Lu}{1,8}[\p{Pd}−/.]){0,3})(\d{1,12}(?:\/\d{1,6})?)$/u;

function splitNumber(code) {
  const match = code.match(documentNumber);
  if (!match) return;
  const series = match[1].replace(/[‐‑]/gu,"-");
  const format = series.replace(/\p{Lu}+/gu,"");
  return {series,format,number:match[2],valid:!/[^./-]/u.test(format)};
}

function seriesContinuation(lines, rows, i, head) {
  const next = lines[i+1];
  if (!next || next.length > 2000 || next !== rows[i+1] || !proseRow(lines,i) || !proseRow(lines,i+1) ||
      / {2}$/u.test(lines[i]) || !/\p{L}$/u.test(head)) return;
  const tail = next.match(/^\p{Zs}*(?:nr\p{Zs}+)?[\p{Lu}\d][\p{Lu}\d\p{Pd}−/.]*\.(?=\p{Zs}|$)/u)?.[0];
  if (!tail || (!/\p{Zs}nr$/u.test(head) && !/^\p{Zs}*nr/u.test(tail))) return;
  return tail;
}

function documentSeries({lines, rows}) {
  const groups = new Map();
  for (const [i,line] of lines.entries()) {
    if ((!line.includes("nr") && !/^\p{Zs}*nr\p{Zs}/u.test(lines[i+1] ?? "")) ||
        line !== rows[i] || line.length > 2000 || /[|\t\uFFFC]|^ {3}/u.test(line)) continue;
    let column = 1, last = 0;
    for (const {start,end} of sentencesOf(line)) {
      let frag = line.slice(start,end).trim();
      const at = line.indexOf(frag,start);
      column += [...line.slice(last,at)].length;
      last = at;
      if (frag.length > 160) continue;
      const tail = end === line.length && seriesContinuation(lines,rows,i,frag);
      if (tail) frag = line.slice(at) + "\n" + tail;
      if (frag.length > 160) continue;
      const match = frag.replace(/[\p{Zs}\n]+/gu," ").match(/^(\p{Lu}[\p{L} ]*?) (\p{L}+) nr (\S+)\.$/u);
      if (!match) continue;
      const [,lead,noun,code] = match;
      const parsed = splitNumber(code);
      if (!parsed) continue;
      const {series,format,number,valid} = parsed;
      if (!signedObjects.has(noun) && !onDocument.has(noun)) continue;
      const key = lead+" "+noun+" "+number;
      const location = {line:i+1,column,frag,...(tail && {endLine:i+2})};
      const ambiguous = groups.has(key) || !valid;
      groups.set(key, ambiguous ? null : {series,format,location});
    }
  }
  return groups;
}

export function compareDocumentSeries(first,second,changes) {
  const a = documentSeries(first);
  if (!a.size) return;
  const b = documentSeries(second);
  for (const [key,x] of a) {
    const y = b.get(key);
    if (x && y && x.series !== y.series && (x.format === y.format ||
        (!x.format && y.format === "-") || (!y.format && x.format === "-")))
      changes.push({id:"OZNACZENIE-DOKUMENTU",before:x.location,after:y.location});
  }
}

// Każdy dokument musi mieć jeden jawny podpis i jedno potwierdzenie.
// Zachowaj prefiks, zera wiodące i rok. Nie łącz wpisów z różnych rejestrów.
function signatureRecords({ rows, lines }) {
  if (rows.length > 200 || !lines.some(line => /potwierdziła?\p{Zs}+podpis/u.test(line))) return;
  const records = new Map();
  let consumed = 0;
  for (const [i, row] of lines.entries()) {
    const offset = consumed;
    consumed = 0;
    const line = row.slice(offset);
    if (!rows[i].trim()) continue;
    if (row !== rows[i] || row.length > 2400 || /[\t\uFFFC]|^ {3}/u.test(row)) return;
    let column = 1;
    for (const {start, end} of sentencesOf(line)) {
      if (start !== column - 1) return;
      const part = line.slice(start,end);
      const head = part.trim();
      const tail = end === line.length && seriesContinuation(lines,rows,i,head);
      const frag = tail ? part.trimStart() + "\n" + tail : head;
      if (tail) consumed = tail.length;
      const entry = frag.replace(/[\p{Zs}\n]+/gu," ").match(
        /^(\p{L}+) (podpisała?|potwierdziła? podpis na) (\p{L}+) nr (\S+)\.$/u,
      );
      if (!entry) return;
      const [, subject, action, noun, code] = entry;
      const parsed = splitNumber(code);
      if (!parsed?.valid) return;
      const actor = people.get(subject.toLowerCase())?.find(x => x.case === 0 && x.who.role)?.who;
      if (!actor || actor.gender !== (action.split(" ")[0].endsWith("a") ? "f" : "m")) return;
      const signed = action.startsWith("podpisał");
      const object = signed ? noun : onDocument.get(noun);
      if (!signedObjects.has(object)) return;
      const key = object + " " + parsed.series + parsed.number;
      if (!records.has(key)) records.set(key, {});
      const record = records.get(key);
      const id = signed ? "PODPIS" : "POTWIERDZENIE-PODPISU";
      if (record[id]) return;
      record[id] = { actor: actor.name, location: { line: i+1, column: offset + column + part.indexOf(head), frag, ...(tail && {endLine:i+2}) } };
      column += part.length;
    }
    if (line.slice(column - 1).trim()) return;
  }
  for (const record of records.values())
    if (!record.PODPIS || !record["POTWIERDZENIE-PODPISU"]) return;
  return records;
}

export function compareSignatureRecords(first, second, changes) {
  const a = signatureRecords(first);
  if (!a) return false;
  const b = signatureRecords(second);
  if (!b || a.size !== b.size || [...a.keys()].some(key => !b.has(key))) return false;
  for (const [key, record] of a) {
    for (const [id, before] of Object.entries(record)) {
      const after = b.get(key)[id];
      if (before.actor !== after.actor)
        changes.push({id, before: before.location, after: after.location});
    }
  }
  return true;
}

// Porównaj wykonawcę tylko w samodzielnym opisie jednego dokumentu.
// W „potwierdzeniu podpisania umowy przez ...” przyimek może dotyczyć potwierdzenia.
function signer({lines,rows}) {
  if (rows.length > 12) return;
  let start=0, end=rows.length;
  while (start<end && !rows[start].trim()) start++;
  while (end>start && !rows[end-1].trim()) end--;
  if (start===end || end-start>2) return;
  const body = lines.slice(start,end);
  if (body.some(s=>s.length>160 || /^(?: {3}|\s*$)|[\t\uFFFC]|  $/u.test(s))) return;
  const text = body.join(" ").trim().replace(/\p{Zs}+/gu," ").toLowerCase();
  const match = text.match(/^(pokazano|okazano|przedstawiono|przesłano|otrzymano|dołączono|odczytano) (\p{L}+)(.+)\.$/u);
  if (!match) return;
  const [,verb,object,tail] = match;
  const forms = signedObjects.get(object);
  if (!forms) return;
  const description = " "+forms[0]+" przez ";
  const relative = ", "+forms[1]+" ";
  const passive = tail.startsWith(description);
  let name, past;
  if (passive) name = tail.slice(description.length);
  else {
    if (!tail.startsWith(relative)) return;
    const clause = tail.slice(relative.length);
    const active = clause.match(/^(?:(podpisała?) (\p{L}+)|(\p{L}+) (podpisała?))$/u);
    if (!active) return;
    name = active[2] ?? active[3];
    past = active[1] ?? active[4];
  }
  const who = people.get(name)?.find(x=>x.who.role && x.case === (passive ? 2 : 0))?.who;
  if (!who || !["m","f"].includes(who.gender) || (!passive && past !== (who.gender==="f" ? "podpisała" : "podpisał"))) return;
  const column = rows[start].length-rows[start].trimStart().length+1;
  const location = {line:start+1,column,frag:rows.slice(start,end).join("\n").trim()};
  if (body.length === 2) location.endLine = end;
  return {verb,object,actor:who.name,location};
}

export function compareSigners(a,b,changes) {
  const x = signer(a);
  if (!x) return;
  const y = signer(b);
  if (y && x.verb === y.verb && x.object === y.object && x.actor !== y.actor &&
      !changes.some(c=>c.id==="PODMIOT"))
    changes.push({id:"PODPIS",before:x.location,after:y.location});
}

const decisions =
  /(?<!\p{L})(zatwierdza|zatwierdził[ao]?|zatwierdzi|otwiera|sporządza|zgłasza|wzywa|nadaje|podpisuje|podpisał[ao]?|podpisze|sprawdza|weryfikuje|rejestruje|rozpatruje|przyjmuje|odnotowuje|opłaca|akceptuje|wykonuje|prowadzi|nadzoruje|pokrywa|ponosi)(?!\p{L})/giu;
export function decisionActor(text, list, location, next = "", trailing = "") {
  const { main, gap, start, initiative, aside } = frame(text);
  const simple = initiative && !start && text.length <= 150 && !/[,?!:]/u.test(main);
  const initial = list.length;
  keepRequest(simple ? main : text, list, () => decisionResult(simple ? main : text, list, location, simple ? aside : ""));
  if (simple && (list.length > initial || main.match(decisions)?.length === 1)) {
    const normalize = s => s.toLowerCase().replace(/ +/gu, " ").trim();
    list.push({ id: "KONTEKST-ZDARZENIA", context: normalize(main), value: normalize(aside), location });
  }
  if (/(?:uzyska|otrzyma)/iu.test(text) || (next && /(?:uzyska|otrzyma)/iu.test(next)))
    permissionActor(simple ? main : text, list, location, next, trailing);
  const statement = (gap ? main : text).replace(/[.!?;]+$/u, "");
  const signature = signatureInfo(gap ? main : text);
  if (signature) {
    const { context, value, grantor } = signature;
    list.push({ id: "PODMIOT", context, value, location });
    if (grantor) list.push({ id: "KONTEKST-ZDARZENIA", context: context + "/" + (value ?? ""), value: grantor, location });
    return;
  }
  for (const clause of statement.split(/, */u)) {
    const transfer = clause.match(
      /(?<!\p{L})(przekazuje|przesyła|wysyła|dostarcza|otrzymuje|odbiera|dostaje)(?!\p{L})/iu,
    );
    if (transfer) {
      const named = participants(clause);
      const subject = named.filter((x) => x.who.role && x.cases.includes(0));
      const inverse = /^(?:otrzymuje|odbiera|dostaje)$/iu.test(transfer[1]);
      const complement = named.filter(
        (x) => x.who.role && (inverse ? /(?:^| )od $/iu.test(clause.slice(0, x.at)) : x.cases.includes(1)),
      );
      if (subject.length === 1 && complement.length === 1 && subject[0] !== complement[0]) {
        const [from, to] = inverse ? [complement[0], subject[0]] : [subject[0], complement[0]];
        list.push({
          id: "KIERUNEK",
          context: [from.who.name, to.who.name].sort().join("/"),
          value: from.who.name,
          location,
        });
      }
    }
    const matches = [...clause.matchAll(decisions)];
    if (matches.length !== 1) continue;
    const roles = participants(clause).filter((h) => h.cases.includes(0));
    if (!roles.length) roles.push(...participants(clause, true).filter((h) => h.cases.includes(0)));
    if (!roles.length) roles.push(...organs(clause));
    if (roles.length !== 1 || !roles[0].who.role) continue;
    const action = matches[0][0].toLowerCase().replace(/^(?:pokrywa|ponosi)$/u, "koszt");
    const unit = clause.slice(roles[0].at + roles[0].raw.length).match(/^ (\p{L}+)/u)?.[1].toLowerCase();
    const entry = { id: "PODMIOT", context: action, value: unitName(roles[0].who.name, unitOf.test(unit ?? "") ? unit : ""), location };
    const key = requestKey(clause);
    if (key) Object.assign(entry, { context: action + " / " + key, request: key });
    list.push(entry);
  }
  if (list.length === initial && passiveAgent(simple ? main : text, list, location)) return;
  if (list.length === initial) keepRequest(simple ? main : text, list, () => ownActor(simple ? main : text, list, location));
}

// „Plan został zatwierdzony przez wójta” i „…przez starostę”: wykonawcę strony biernej wskazuje „przez”.
// „Plan został zatwierdzony” nie nazywa wykonawcy. Para z wersją, która go nazywa, zmienia podmiot,
// chyba że poprzednie zdanie tej wersji nazywa tę samą rolę.
const auxiliary = /^(?:został[aoy]?|zostali|zostanie|zostaną|był[aoy]?|byli|będzie|będą|jest|są)$/u;
const participle = /^\p{L}{3,}(?:n[yaei]|on[yaei]|t[yaei]|ci)$/u;
const agentName = (word) => {
  const own = decisionRole(word, 2);
  if (own) return own;
  const role = partyRoles.get(word);
  return role && /a/iu.test(role.cases) && !loose(role.name) ? role.name : null;
};
function passiveAgent(raw, list, location) {
  const text = dropDate(raw).replace(/\.$/u, "");
  if (text.length > 100 || /[^\p{L} ]/u.test(text)) return false;
  const words = dropTime(text.toLowerCase().split(/ +/u));
  if (words.length < 3 || words.length > 9 || words.some((w) => /^(?:i|oraz|lub|albo|ani|czy|nie|się|któr\p{L}+)$/u.test(w))) return false;
  const by = words.indexOf("przez");
  if (by >= 0 && words.indexOf("przez", by + 1) >= 0) return false;
  const verbs = words.map((w, i) => i).filter((i) => participle.test(words[i]) && (auxiliary.test(words[i - 1] ?? "") || (by < 0 ? i === 1 : by === i + 1)));
  if (verbs.length !== 1) return false;
  const at = verbs[0];
  if (by < 0) {
    // Bez „przez” imiesłów musi stać po posiłkowym („został zatwierdzony”): „Rada gminy przyjęła budżet” ma wykonawcę w mianowniku.
    if (!auxiliary.test(words[at - 1] ?? "")) return false;
    list.push({ id: "PODMIOT", context: "bierna: " + words.join(" "), value: "", implicit: raw, location });
    return true;
  }
  if (by !== at + 1) return false;
  const who = agentName(words[by + 1] ?? "");
  if (!who) return false;
  const unit = unitOf.test(words[by + 2] ?? "") ? words[by + 2] : "";
  const rest = words.filter((_, i) => i < by || i > by + (unit ? 2 : 1));
  list.push({ id: "PODMIOT", context: "bierna: " + rest.join(" "), value: unitName(who, unit), location, exact: true });
  return true;
}

const roleName = (word) =>
  people.get(word)?.find((x) => x.who.role)?.who.name ?? partyRoles.get(word)?.name ?? decisionRoles.get(word)?.find(Boolean);
// „Kupujący” zna tylko lista stron, a bliskie określenia klienta porównuje compareParties.
const subjectName = (word) => {
  const own = decisionRole(word, 0);
  if (own) return own;
  const role = partyRoles.get(word);
  return role && /n/u.test(role.cases) && !loose(role.name) ? role.name : null;
};
// „Komisja zbadała wniosek” i „Zarząd zbadał wniosek”: czasownik spoza list, jedna rola w mianowniku na początku albo na końcu zdania.
// Końcówka rodzaju czasownika nie zmienia czynności, więc „zbadała” i „zbadał” dają ten sam kontekst.
// „Firma” i „Spółka” to w tekstach użytkowych zwykle ten sam podmiot.
const synonyms = new Map([["spółka", "firma"]]);
function ownActor(raw, list, location) {
  const text = dropDate(raw).replace(/\.$/u, "");
  if (text.length > 80 || /[^\p{L} ]/u.test(text)) return;
  const words = dropTime(text.toLowerCase().split(/ +/u));
  let unit = "";
  // Jednostka należy do wykonawcy, a nie do roli w dopełnieniu („odwołał dyrektora szkoły”).
  if (words.length > 3 && subjectName(words[0]) && unitOf.test(words[1])) unit = words.splice(1, 1)[0];
  else if (words.length > 3 && subjectName(words.at(-2)) && unitOf.test(words.at(-1))) unit = words.pop();
  if (words.length < 3 || words.length > 6 || words.some((w) => /^(?:i|oraz|lub|albo|ani|czy|się|nie|ten|ta|to|ci|te|go|ją|je|mu|im|jej|ich)$/u.test(w))) return;
  let found = words.map((w, i) => [i, roleName(w)]).filter(([, name]) => name);
  const other = found.length > 1;
  // „Burmistrz odwołał dyrektora szkoły”: druga rola nie stoi w mianowniku, więc nie wykonuje czynności.
  if (other) found = found.filter(([i]) => subjectName(words[i]));
  if (found.length !== 1) return;
  const [at] = found[0];
  if (at !== 0 && at !== words.length - 1) return;
  const who = synonyms.get(subjectName(words[at])) ?? subjectName(words[at]);
  if (!who) return;
  const rest = words.filter((_, i) => i !== at);
  // Czasownik stoi tuż przy roli. „Protokół” i „artykuł” kończą się na „ł”, ale nie są czasownikami.
  const verbs = rest.filter((w) => /^\p{L}{3,}(?:ł|ła|ło)$/u.test(w) && !/[óu]ł$/u.test(w) && !people.has(w));
  if (verbs.length !== 1 || words[at ? at - 1 : 1] !== verbs[0]) return;
  const action = rest.map((w) => (w === verbs[0] ? w.replace(/(?:ła|ło)$/u, "ł") : w)).toSorted().join(" ");
  list.push({ id: "PODMIOT", context: "czynność: " + action, value: unitName(who, unit), location, ...(other && { exact: true }) });
}

export function roleEvent(text, location, fields, verbs, tense, participles, morph) {
  if (/[,;:!?](?!\d)|(?:^| )(?:od|dla|albo|lub|i|oraz|jeśli|jeżeli|gdy) /iu.test(text)) return;
  // Nie dodawaj trzeciej osoby na podstawie końcówki przedmiotu.
  const known = participants(text);
  // Odbiorca bezpośrednio przed formą bezosobową lub po niej. W „wydano decyzję komisji”
  // ostatnie słowo może też wskazywać autora decyzji.
  const unnamed = text.match(/^(\p{L}+) +(\p{L}+)(?= +\p{Ll})/u);
  if (unnamed && known.length === 1) {
    const [receiver] = known;
    const [recipientAt, verbAt] = receiver.at === 0 ? [1, 2] : [2, 1];
    const verb = unnamed[verbAt].toLowerCase();
    if (receiver.who.role && receiver.cases.includes(1) && receiver.raw === unnamed[recipientAt]
        && verb.endsWith("no") && verbs.has(verb)) {
      const end = unnamed[0].length;
      const rest = text.slice(end);
      if (rest.split(" ").some(word => verbs.has(word)) || /\p{Lu}/u.test(rest) || participants(rest, true).length || rest.trim().split(/ +/u).length > 7)
        return;
      const blank = text.split("");
      blank.fill(" ", 0, end);
      for (const m of fields) blank.fill(" ", m.offset, m.offset + m.size);
      return {
        from: null, to: receiver.raw, recipientKey: receiver.who.name,
        verb, action: verbs.get(verb), time: tense.get(verb), voice: "active",
        object: blank.join("").trim().replace(/ +/g, " ").toLowerCase(),
        when: "", fields: fields.map(x => x.item), conditions: [], location, role: location,
      };
    }
  }
  const words = [...text.matchAll(/\p{L}+/gu)];
  const inferred = known.length < 2 && morph ? morphPair(text, words, verbs, morph) : null;
  const persons = inferred ?? (known.length >= 2 ? known : participants(text, true));
  if (persons.length !== 2 || !persons.some((p) => p.who.role)) return;
  const receivers = persons.filter(
    (p) =>
      p.cases.includes(1) && persons.some((q) => q !== p && (q.cases.includes(0) || q.cases.includes(2))),
  );
  if (receivers.length !== 1) return;
  const receiver = receivers[0],
    sender = persons.find((p) => p !== receiver);
  const passive = text.match(/(?:^| )(został[ayo]?|zostanie|zostaną|jest|są) +(\p{Ll}+[aye]) /u);
  const blank = text.split("");
  const erase = (at, size) => blank.fill(" ", at, at + size);
  let verb, action, time;
  if (passive) {
    if (!sender.cases.includes(2) || !text.slice(0, sender.at).endsWith("przez ")) return;
    action = participles.get(passive[2].slice(0, -1));
    if (!action) return;
    verb = passive[0].trim();
    time = passive[1].startsWith("zostan") ? "future" : /^(jest|są)$/u.test(passive[1]) ? "present" : "past";
    erase(passive.index, passive[0].length);
    erase(sender.at - 6, 6);
  } else {
    const matches = words.filter((m) => verbs.has(m[0].toLowerCase()));
    if (matches.length !== 1 || !sender.cases.includes(0) || /(?:^| )przez /u.test(text)) return;
    const m = matches[0];
    verb = m[0].toLowerCase();
    if (/(?:no|śmy|ście|łem|łam|łeś|łaś|li|ły)$/u.test(verb)) return;
    action = verbs.get(verb);
    time = tense.get(verb);
    erase(m.index, m[0].length);
  }
  let qualifier;
  if (!morph && !passive && receiver.who.role) {
    const word = text.slice(0, receiver.at).match(/(\p{L}+) +$/u);
    const modifier = word?.[1].toLowerCase();
    if (
      modifier &&
      /^(?:lokaln|now|młod|starsz|główn|swoj|nasz|wasz|pierwsz|drug|dyżurn|obecn|był|miejscow)(?:ej|iej|emu|iemu)$/u.test(
        modifier,
      ) &&
      (receiver.who.gender === "f"
        ? modifier.endsWith("ej")
        : receiver.who.gender === "m" && modifier.endsWith("emu"))
    ) {
      qualifier = modifier;
      erase(word.index, word[1].length);
    }
  }
  if (morph && !passive) {
    const word = text.slice(0, receiver.at).match(/(\p{L}+) +$/u);
    const nouns = morph.get(receiver.raw).filter((x) => x.cases.includes("dat") && x.numbers.includes("sg"));
    if (
      word &&
      morph
        .get(word[1])
        .some(
          (x) =>
            x.adjDat &&
            x.numbers.includes("sg") &&
            nouns.some((n) => x.genders.some((g) => n.genders.includes(g))),
        )
    ) {
      qualifier = word[1].toLowerCase();
      erase(word.index, word[1].length);
    }
  }
  // Jednostka organizacyjna podąża za funkcją, nawet przy zmianie szyku.
  const unit = (p) => {
    if (
      !/^(?:kierownik|dyrektor|pracownik|koordynator|kierowniczka|dyrektorka|pracownica|koordynatorka|szef|szefowa|zastępca)$/u.test(
        p.who.name,
      )
    )
      return "";
    const end = p.at + p.raw.length;
    const suffix = text
      .slice(end)
      .match(
        /^ +(magazynu|biura|oddziału|zakładu|działu|sekcji|zespołu|wydziału|sklepu|szkoły|katedry|placówki|produkcji|sprzedaży|projektu|laboratorium|archiwum)(?= |$)/u,
      );
    if (!suffix || persons.some((x) => x.at === end + suffix[0].length - suffix[1].length)) return "";
    erase(end, suffix[0].length);
    return " " + suffix[1];
  };
  const senderUnit = unit(sender),
    receiverUnit = unit(receiver);
  for (const p of persons) {
    if (/(?:^| )(?:do|na|u|w|z|o|po|przed|pod|za) $/iu.test(text.slice(0, p.at))) return;
    erase(p.at, p.raw.length);
  }
  for (const m of fields) erase(m.offset, m.size);
  const object = blank.join("").trim().replace(/ +/g, " ").toLowerCase();
  if (object.split(" ").length > 7) return;
  return {
    from: sender.raw + senderUnit,
    ...(inferred && { morphology: true }),
    to: receiver.raw + receiverUnit,
    subjectKey: sender.who.name + senderUnit,
    recipientKey: receiver.who.name + receiverUnit,
    ...(qualifier && { qualifier }),
    verb,
    action,
    object,
    voice: passive ? "passive" : "active",
    time,
    when: "",
    fields: fields.map((x) => x.item),
    conditions: [],
    location,
    role: location,
  };
}

// Śledź wyłącznie sąsiednie zdania. Kandydat jest hipotezą, nie dowodem tożsamości.
const subject =
  /^(?:(?:potem|następnie|później|wtedy|nazajutrz|po chwili|na koniec) +)?(ten ostatni|ta ostatnia|ten pierwszy|ta pierwsza|ona|on|ci|oni|one|ta druga|ten drugi|pierwszy z nich|drugi z nich|pierwsza z nich|druga z nich) +/iu;
const normalize = (s) =>
  s
    .toLowerCase()
    .replace(/[.!?;]+$/u, "")
    .replace(/^(?:potem|następnie|później|wtedy|nazajutrz|po chwili|na koniec) +/u, "")
    .replace(/^(?:weszła|wszedł)(?= |$)/u, "wejść")
    .replace(/^(?:poszła|poszedł)(?= |$)/u, "pójść")
    .replace(/^(?:wyszła|wyszedł)(?= |$)/u, "wyjść")
    .replace(/ł[a]?(?= |$)/u, "ł")
    .replace(/[.!?;]+$/u, "")
    .trim();
// Krótki dopełniacz lub rzeczownik w bierniku może stać przed czasownikiem.
// Nie sortuj całego zdania, bo to zgubiłoby relacje przy kilku dopełnieniach.
function predicateKey(text) {
  const predicate = text
    .replace(/[.!?;]+$/u, "")
    .toLowerCase()
    .replace(/nęła(?!\p{L})/gu, "nął");
  const reversed = predicate.match(/^(\p{L}+) (\p{L}{2,}ła?)$/u);
  return normalize(reversed && !/ła?$/u.test(reversed[1]) ? reversed[2] + " " + reversed[1] : predicate);
}
export function trackReferences() {
  let prior;
  const records = [];
  function read(text, location, entry) {
    if (text.length > 420) {
      prior = null;
      return;
    }
    const candidates = prior?.people;
    if (prior && location.line - prior.location.line <= 1 && !/[\uFFFC#]/u.test(text)) {
      const reference = otherReference(prior.text, text);
      if (reference) records.push({ ...reference, previous: prior.location, location });
      const pronouns = [...text.toLowerCase().matchAll(/(?<!\p{L})(ją|go|ich|jego|jej|mu|im)(?!\p{L})/gu)];
      if (pronouns.length === 1 && !entry?.reference) {
        const p = pronouns[0];
        const context = normalize(text)
          .replace(/(?<!\p{L})(ją|go|ich|jego|jej|mu|im)(?!\p{L})/gu, " ")
          .split(/ +/u)
          .filter(Boolean)
          .sort()
          .join(" ");
        records.push({
          context: "forma " + context,
          raw: p[1],
          implicit: true,
          form: true,
          choices: [p[1]],
          previous: prior.location,
          location,
        });
      }
    }
    if (
      candidates?.length &&
      location.line - prior.location.line <= 1 &&
      !text.includes("\uFFFC") &&
      !/^#/.test(text)
    ) {
      if (entry && ["jej", "mu"].includes(entry.reference)) {
        const choices = candidates.filter((o) => o.gender === (entry.reference === "mu" ? "m" : "f"));
        records.push({
          context: "odbiór " + normalize(text),
          raw: entry.reference,
          implicit: true,
          choices: choices.map((o) => o.name),
          previous: prior.location,
          location,
        });
      }
      const initialText = text;
      // Nie odcinaj kontekstu z dodatkową osobą.
      const window = frame(text);
      if (window.start && !/ \p{Lu}/u.test(window.intro) && !participants(window.intro).length)
        text = text.slice(window.start);
      const subjectMatch = text.match(subject);
      const action = text.match(/(?:^| )(\p{L}{3,})ł(a?) +(mu|jej)(?!\p{L})/iu);
      if (action && action.index === 0) {
        const gender = action[2] ? "f" : "m";
        const choices = candidates.filter((c) => c.gender === gender);
        records.push({
          context: "osoba " + action[1].toLowerCase(),
          raw: action[0],
          implicit: true,
          choices: choices.map((o) => o.name),
          previous: prior.location,
          location,
        });
      }
      if (!subjectMatch) {
        const named = text.match(/^\p{L}+ +(\p{L}{3,})ła?(?!\p{L})/iu);
        const actor = participants(text).find((p) => p.at === 0 && p.cases.includes(0));
        if (named && actor)
          records.push({
            context: "osoba " + named[1].toLowerCase(),
            raw: actor.raw,
            implicit: false,
            choices: [actor.who.name],
            previous: prior.location,
            location,
          });
      }
      const lead = text.match(
        /^(?:(?:potem|następnie|później|wtedy|nazajutrz|po chwili|na koniec) +)?(\p{L}+)(?= )/iu,
      );
      const word = lead?.[1];
      const member = (raw) =>
        candidates.find((c) => c.name === raw?.toLowerCase() && (c.role || /^\p{Lu}/u.test(raw)));
      const known = participants(text).find((p) => p.cases.includes(0) && p.at === 0);
      const namedMember = lead && member(word);
      const stated = namedMember ? { raw: word, who: namedMember } : known;
      // Podmiot domyślny tylko przy parze osób i formie czasu przeszłego.
      // W porównaniu dopuszczamy przeniesienie podmiotu na koniec zdania.
      const phrase = text
        .replace(/[.!?]+$/u, "")
        .replace(/^(?:potem|następnie|później|wtedy|nazajutrz|po chwili|na koniec) +/iu, "");
      const last = phrase.split(" ").at(-1);
      const trailing = member(last);
      const past = phrase.match(/^(\p{L}{2,}ła?)(?!\p{L})/iu)?.[1];
      const omitted =
        !subjectMatch &&
        !stated &&
        !action &&
        candidates.length === 2 &&
        past &&
        !trailing &&
        !/ \p{Lu}/u.test(phrase);
      if (omitted || (!subjectMatch && !stated && trailing && /\p{L}{2,}ła? /iu.test(phrase))) {
        const predicate = trailing ? phrase.slice(0, -last.length).trim() : phrase;
        const choices = trailing
          ? [trailing]
          : candidates.filter((o) => o.gender === (past.toLowerCase().endsWith("ła") ? "f" : "m"));
        records.push({
          context: predicateKey(predicate),
          raw: trailing ? last : past,
          implicit: omitted,
          choices: choices.map((o) => o.name),
          previous: prior.location,
          location,
        });
      }
      if (subjectMatch || stated) {
        const raw = subjectMatch?.[1] ?? stated.raw;
        const form = raw.toLowerCase();
        const gender = ["ci", "oni"].includes(form)
          ? "mp"
          : form === "one"
            ? "np"
            : /^(?:on|ten |pierwszy|drugi)/u.test(form) && form !== "ona"
              ? "m"
              : "f";
        let choices = subjectMatch ? candidates.filter((o) => o.gender === gender) : [stated.who];
        if (subjectMatch && form.includes(" ")) {
          if (!prior.ordered || candidates.length !== 2) choices = [];
          else {
            const pos = /ostat|drug/u.test(form) ? 1 : 0;
            choices = candidates[pos].gender === gender ? [candidates[pos]] : [];
          }
        }
        const tail = text
          .slice(subjectMatch?.[0].length ?? (namedMember ? lead[0].length : stated.raw.length))
          .trim()
          .replace(/^(\p{L}{3,})(?:li|ły) (?:je|te \p{L}+) /iu, "$1li ");
        if (tail)
          records.push({
            context: predicateKey(tail),
            raw,
            implicit: !!subjectMatch,
            choices: choices.map((o) => o.name),
            previous: prior.location,
            location,
          });
      }
      text = initialText;
    }
    const list = participants(text);
    const group = extendedGroup(text, list, lookup);
    const names = [...new Map(list.map((p) => [p.who.name, p.who])).values()];
    prior =
      text.length <= 420 && !/[\uFFFC#]/u.test(text)
        ? {
            text,
            people: group?.people ?? names,
            location,
            ordered:
              group?.ordered ??
              (list.length === 2 &&
                /^(?:i|oraz)$/iu.test(text.slice(list[0].at + list[0].raw.length, list[1].at).trim())),
          }
        : null;
  }
  return { read, records };
}

export function compareReferences(first, second, changes) {
  const uncertain = [],
    hints = [];
  const sender = new Map(changes.filter((c) => c.id === "NADAWCA").map((c) => [c.before, c]));
  const unmatched = new Map(changes.filter((c) => c.id === "ZDARZENIE").map((c) => [c.before ?? c.after, c]));
  const redundant = new Set();
  const already = new Set(changes.filter((c) => c.id === "ZAIMEK").map((c) => c.before));
  function unique(rows) {
    const map = new Map();
    for (const r of rows) map.set(r.context, map.has(r.context) ? null : r);
    return map;
  }
  const a = unique(first),
    b = unique(second);
  for (const [key, x] of a) {
    const y = b.get(key);
    if (!x || !y || (!x.implicit && !y.implicit)) continue;
    const alarm = sender.get(x.location);
    if (alarm?.after === y.location) redundant.add(alarm);
    if (x.choices.length !== 1 || y.choices.length !== 1) {
      const sameChoices =
        x.choices.length > 1 &&
        x.choices.length === y.choices.length &&
        x.choices.every((choice) => y.choices.includes(choice));
      if (x.implicit && y.implicit && sameChoices && x.raw.toLowerCase() === y.raw.toLowerCase()) continue;
      if (x.raw !== y.raw || x.previous.frag !== y.previous.frag || x.location.frag !== y.location.frag)
        uncertain.push({ before: x, after: y });
      continue;
    }
    // Zmiana sformułowania z domyślną osobą na zdanie z podmiotem może
    // tłumaczyć jednostronne dopasowanie. Zostaw tę informację do weryfikacji.
    if (key.startsWith("osoba ") && x.implicit !== y.implicit) {
      const only = unmatched.get(x.implicit ? y.location : x.location);
      if (only) redundant.add(only);
    }
    if (x.choices[0] === y.choices[0] && x.raw !== y.raw)
      hints.push({ id: "ODNIESIENIE", before: x.location, after: y.location });
    if (x.choices[0] !== y.choices[0] && (!x.form || !already.has(x.location)))
      changes.push({
        id: x.form ? "ZAIMEK" : "ODNIESIENIE",
        before: x.location,
        after: y.location,
        previousBefore: x.previous,
        previousAfter: y.previous,
      });
  }
  return { uncertain, hints, redundant };
}
