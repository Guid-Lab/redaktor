import { comparative } from "./variants.mjs";
import { continuedStatement, sentencesOf } from "./prose.mjs";
import { offerName, unmarkStyle } from "./glossary.mjs";
import { duration } from "./duration.mjs";
import { countWord, governed, oneWord } from "./numerals.mjs";
import { pointChanged, readPoints } from "./points.mjs";
import { plainLimits } from "./limits.mjs";
import { sameLead } from "./leads.mjs";
import { subjectWord } from "./order.mjs";
import { roles, sameUnit } from "./parties.mjs";
// Poszlaki dla krótkich zdań. Paruj po kontekście, bez zgadywania kolejności
// powtarzających się etykiet. Treść cytatów i kodu jest już zamaskowana.
const modal =
  /^(\p{Lu}\p{Ll}+(?: +\p{Lu}\p{Ll}+)?) +(?:nie +)?(może|musi|ma prawo|ma obowiązek|jest zobowiązan[ay]|powinien|powinna|mogą|muszą|mają prawo|mają obowiązek) +(?:nie +)?(.+)$/u;
const implicit =
  /^(?:Nie +(?=\p{Ll})|(?=\p{Lu}))([Mm](?:oże|usi|ogą|uszą|a prawo|ają prawo|a obowiązek|ają obowiązek)|[Pp]owin(?:ien|na|ni|ny)) +(?:nie +)?(\p{Ll}+(?:ć|c)(?: .+)?)$/u;
// Po „wiem”, „nie mam pojęcia”, „zapytaj” albo nazwie czasu („dzień, kiedy”) „kiedy” zaczyna pytanie zależne lub określa rzeczownik,
// nie stawia warunku. Po czasowniku wiedzy mogą stać jeszcze dwa słowa („nie wiem jeszcze, kiedy”), po czasowniku
// mówienia tylko zaimek („powiedz mi, kiedy”).
const knowWhen = "wie(?:m|sz|my|cie|dzą|dzieć|dział\\p{L}*)?|wiadomo|(?:za|s)?pyt\\p{L}*|sprawd\\p{L}*|ustal\\p{L}*|z?decyd\\p{L}*|zależy|pamięt\\p{L}*|zastanaw\\p{L}*|dowi\\p{L}*|ciekaw\\p{L}*|pewn\\p{L}*|pewien|obojętn\\p{L}*|zgad\\p{L}*|pojęci[ea]|tego";
const tellWhen = "określ\\p{L}*|poda\\p{L}*|powie\\p{L}*|powiedz\\p{L}*|mówi\\p{L}*|(?:po)?inform\\p{L}*|przypom\\p{L}*|wyjaśn\\p{L}*|wskaz\\p{L}*";
const namedTime = "dzie[ńn]|dni(?:a|u|em)?|chwil\\p{L}*|moment\\p{L}*|czas\\p{L}*|okres\\p{L}*|rok\\p{L}*|lat\\p{L}*|dob\\p{L}*|godzin\\p{L}*|sytuacj\\p{L}*|wiecz[oó]r\\p{L}*|ran\\p{L}*|noc\\p{L}*|por[aęy]|epoc\\p{L}*|tydzień|tygodni\\p{L}*|miesiąc\\p{L}*|sezon\\p{L}*|etap\\p{L}*";
export const whenLead = String.raw`(?<![\p{L}\p{N}_])(?:(?:${knowWhen})(?: +[\p{L}\d]+){0,2}|(?:${tellWhen})(?: +(?:mi|nam|mu|jej|im|go|ją|ich|się|to|ci|wam))?|${namedTime})`;
// Potoczne „jak” w znaczeniu „kiedy”: „Zadzwoń, jak dojedziesz”, „Jak przyjdzie zima, wyjeżdżamy”. Liczy się tylko
// przed czasownikiem w czasie przyszłym, czyli formą „będzie” albo czasownikiem z przedrostkiem („dojedziesz”, „skończy”).
// Czasowniki dokonane bez przedrostka („kupię”, „dam znać”, „padnie”) podaje osobna lista form.
// Czas przeszły i tryb przypuszczający („jak ustaliliśmy”, „jak zrobili”, „jak zrobiłby”) zostają poza warunkiem.
// „Jak stanowi umowa”, „jak należy”, „pomaga, jak potrafi” i „tak, jak” mówią o sposobie, a „zobacz, jak wyjdzie” pyta.
// Końcówki, które w rzeczownikach i przymiotnikach zdarzają się rzadko: „-esz”, „-imy”, „-icie”, „-dzie”, „-czy”.
// „Usunięcie”, „zakończenie”, „umowy”, „wysoki” i „opinię” nie są czasownikami, więc „jak umowy” nie stawia warunku.
const futureEnding = String.raw`esz|isz|ysz|asz|emy|imy|ymy|amy|ecie|icie|acie|(?<=[cr]z)ycie|am|dę|dzie|mie|sie|zie|(?<=[^aeiouyąęó\P{L}])nie|ą|czy|rzy|ży|(?<!ś)ci|bi|wi|pi|(?<![aeiouyąę])li|[oe]ni|bię|wię|pię|nię|cę|szę|ślę|czę`;
// „Najszybciej, jak się da” mówi o sposobie, a „jak da znać” o czasie.
const bareFuture = String.raw`kup(?:ię|isz|i|imy|icie|ią)|(?<!się +)d(?:am|asz|a|amy|acie|adzą)|traf(?:ię|isz|i|imy|icie|ią)|rzuc(?:ę|isz|i|imy|icie|ą)|chwyc(?:ę|isz|i|imy|icie|ą)|puszcz(?:ę|ą)|puśc(?:isz|i|imy|icie)|rusz(?:ę|ysz|y|ymy|ycie|ą)|(?:pad|kop)n(?:ę|iesz|ie|iemy|iecie|ą)|min(?:ie|ą)|siąd(?:ę|ziesz|zie|ziemy|ziecie|ą)|(?:wy|po|prze|ze|roze|przy|do|ode|na|za)śl(?:ę|esz|e|emy|ecie|ą)|\p{L}{1,4}jd(?:ę|ziesz|zie|ziemy|ziecie|ą)`;
const futureVerb = String.raw`(?:będ(?:ę|zie|ziesz|ziemy|ziecie|ą)|(?!stanowi|należy|potraf|umie|wid|przystoi)(?!\p{L}*(?:[aeiouyąę]li|szli|śmy|ście|ły|by)(?!\p{L}))(?:do|przy|prze|wy|za|po|na|u|s|z|ze|roz|od|o|ob|w|we|nad|pod|przed)\p{L}{2,}?(?:${futureEnding})|(?:do|prze|wy|za|po|zo|o|w|ze|u)?stan(?:ę|ie|iesz|iemy|iecie|ą)|okaż(?:e|ą)|${bareFuture})`;
const showHow = String.raw`zobacz\p{L}*|patrz\p{L}*|popatrz\p{L}*|opis\p{L}*|pokaż\p{L}*|pokaz\p{L}*|wytłumacz\p{L}*|myśl\p{L}*|wyobra\p{L}*|obserw\p{L}*|tak|taki\p{L}*|tyle|podobnie|samo|sam|sama|same`;
export const howLead = String.raw`(?:${whenLead}|(?<![\p{L}\p{N}_])(?:${showHow})(?: +(?:mi|ci|nam|wam|mu|jej|im|go|ją|ich|to))?)`;
const asSubject = String.raw`(?:ją|go|je|to|mu|jej|im|ich|mi|ci|nam|wam|się|on|ona|ono|oni|one|ty|ja|my|wy) +`;
// Po „jak tylko” czasownik z przedrostkiem może kończyć się także na „-szy” („jak tylko usłyszy”).
export const asWhenAhead = String.raw` +(?:(?:tylko|już) +)?(?:${asSubject}){0,2}(?:${futureVerb}|(?<=tylko +(?:${asSubject}){0,2})(?:do|przy|prze|wy|za|po|u|s|z|ze|roz|od|o|w|nad|pod)\p{L}{1,}?szy)(?![\p{L}\p{N}_])`;
// W czasie przeszłym „Jak kupiłem auto, przestałem jeździć autobusem” to „kiedy”, ale tylko gdy zdanie główne też
// mówi o przeszłości. „Jak wspomniałem”, „jak kazałeś”, „jak się okazało” i „jak umiał” mówią o sposobie albo źródle,
// a „widziałem, jak upadł” i „opowiadał, jak uciekł” opisują przebieg. Formy „mała”, „cały”, „biali” to przymiotniki.
const pastWord = String.raw`(?<![\p{L}\p{N}_])(?!jeśli|jeżeli|czyli)\p{L}{2,}?(?:ł|łem|łam|łeś|łaś|ła|ło|li|ły|liśmy|łyśmy|liście|łyście)(?![\p{L}\p{N}_])`;
const pastManner = String.raw`\p{L}{0,4}(?:wiedzia|mówi|wspom|pisa|kaza|prosi|radzi|chcia|ustal|uzgodn|planow|spodziew|sądzi|myśla|zakłada|założy|wyjaśn|tłumacz|zauważ|zaznacz|podkreśl|informow|donos|poda|pokaza|okaza|wynik|umia|potraf|mógł|mogł|mogl|zdoła|należa|widzia|słysza|czyta|przypuszcza|przewid|obieca|obiecywa|zapowi|ogłos|twierdz|uczy|zwykł|zwykl|było|bywa|przysta|stanowi|określ|zalec|sugerow|proponow|życzy)`;
const pastAdjective = String.raw`(?:ma|ca|bia|sta|trwa|dojrza|wspania|okaza|zuchwa|doskona|śmia|opiesza|ospa|zgni|gni|przestarza|zdzicza|oszala|zgorzknia|zbutwia|zmar|umar)(?:ła|ło|li|ły)(?![\p{L}\p{N}_])`;
const pastForm = String.raw`(?!${pastAdjective})\p{L}{2,}?(?:łem|łam|łeś|łaś|liśmy|łyśmy|liście|łyście|ł|ła|ło|li|ły)`;
const pastLead = String.raw`(?:${howLead}|(?<![\p{L}\p{N}_])(?:widzi\p{L}*|widzia\p{L}*|słysz\p{L}*|czuł\p{L}*|czuj\p{L}*|zauważ\p{L}*|spostrze\p{L}*|opowi\p{L}*|opowiad\p{L}*|uczy\p{L}*|naucz\p{L}*|rozumi\p{L}*|zrozumi\p{L}*|przekona\p{L}*|dziwi\p{L}*|podziw\p{L}*)(?: +(?:mi|ci|nam|wam|mu|jej|im|go|ją|ich|to|mnie|cię|nas|was|się))?)`;
// „Jak tylko usłyszał” zawsze mówi o czasie, także przy czasownikach z listy sposobu.
const pastAhead = String.raw` +(?:tylko +(?:${asSubject}){0,2}${pastForm}|(?:już +)?(?:${asSubject}){0,2}(?!${pastManner})${pastForm})(?![\p{L}\p{N}_])`;
// „Jak kupiłem auto, przestałem…” oraz „Zadzwonił, jak dojechał”.
export const pastWhenFirst = String.raw`jak(?=${pastAhead}[^,.;:!?…]{0,100},(?=[^.;!?…]*${pastWord}))`;
export const pastWhenLast = String.raw`(?<=${pastWord}[^.;!?…]*, +(?:a +)?)(?<!${pastLead} *, +(?:a +)?)jak(?=${pastAhead}[^,.;:!?…]{0,100}(?:[.;!…]|$))`;
// „Zadzwoń, kiedy dojedziesz” stawia ten sam warunek co „Zadzwoń, gdy dojedziesz”, więc „kiedy” na końcu zdania
// też niesie treść warunku. Pytanie („Powiedz, kiedy wracasz?”) zostaje poza warunkiem.
const cond = new RegExp(String.raw`(?:^|, *(?:a +)?)(?:jeśli|jeżeli|o ile|gdy|^kiedy(?= [^,]{2,100},)|(?<!${whenLead} *, *(?:a +)?)(?<=, *(?:a +)?)kiedy(?! +indziej)(?= [^,?]{2,100}[.!;…]?$)|^jak(?=${asWhenAhead}[^,]{0,100},)|^${pastWhenFirst}|${pastWhenLast}(?=[^,?]{0,120}$)|(?<!${howLead} *, *(?:a +)?)(?<=, *(?:a +)?)jak(?=${asWhenAhead}[^,?]{0,100}[.!;…]?$)|pod warunkiem,? że) +((?:[^,]|(?<=\d),(?=\d))+)`, "iu");
export const conditionOf = (text) => text.match(cond)?.[1].toLowerCase();
const attachment =
  /(?<!\p{L})(załącznik(?:ach|iem|ów|a|u|i)?|tabel(?:a|i|ę|ą)|rozdział(?:u|em|ach)?|(?:punkt(?:u|em)?|punkcie)|sekcj[aię]) +(?:nr\.? +)?([A-Z]|\d+[a-zA-Z]?(?:\.\d+)*|[IVXLCDM]+)(?![\p{L}\d])/gu;
const clean = (s) => s.toLowerCase().replace(/ +/g, " ").trim();
const link = /(?<!\p{L})(i|oraz|lub|albo|bądź)(?!\p{L})/giu;
const logic = (s) => clean(s).replace(link, (v) => (v === "oraz" ? "i" : v));
// W warunku „jeśli wniosek jest kompletny” i „jeśli wniosek będzie kompletny” znaczą to samo. Tak samo „jeśli umowa
// jest podpisana” i „jeśli umowa zostanie podpisana”.
const futures = { będę: "jestem", będziesz: "jesteś", będzie: "jest", będziemy: "jesteśmy", będziecie: "jesteście", będą: "są", zostanę: "jestem", zostaniesz: "jesteś", zostanie: "jest", zostaniemy: "jesteśmy", zostaniecie: "jesteście", zostaną: "są" };
const present = (s) => s.replace(/(?<![\p{L}\p{N}])(?:będ(?:ę|ziesz|zie|ziemy|ziecie|ą)|zostan(?:ę|iesz|ie|iemy|iecie|ą))(?![\p{L}\p{N}])/gu, (v) => futures[v]);
const kind = (word) =>
  word.startsWith("zał")
    ? "załącznik"
    : word.startsWith("tab")
      ? "tabela"
      : word.startsWith("roz")
        ? "rozdział"
        : word.startsWith("sek")
          ? "sekcja"
          : "punkt";

const events = "wystawienia|doręczenia|dostarczenia|otrzymania|wysłania|nadania|przekazania|powiadomienia|zawiadomienia|wszczęcia|ogłoszenia|publikacji|podpisania|zakupu|odbioru|zgłoszenia|wpływu|złożenia|przyjęcia|zawarcia|rozpoczęcia|zakończenia";
const additional = "wydania|zatwierdzenia|odebrania|opłacenia|rozwiązania|uprawomocnienia +się";
const documents = "decyzji|wezwania|pisma|umowy|wniosku|faktury|protokołu|przesyłki|zawiadomienia|postanowienia|odwołania|zamówienia|zgłoszenia|zaświadczenia|pozwolenia|raportu|skargi";
const boundary = String.raw`(?![\p{L}\p{M}\p{N}_])`;
const namedDocument = `(?:(?:tej|tego) +)?(?:${documents})`;
const paymentName = "(?:zaliczki|kaucji|składki|raty|zadatku)";
const payment = `(?:wpłaty(?: +${paymentName})?|zapłaty|płatności|przelewu|${paymentName})`;
const proof = "(?:potwierdzenia|dowodu) +(?:(?:dokonania|wykonania) +)?(?:(?:tej|tego) +)?";
const paymentBasis = new RegExp(`^(${proof})?${payment}$`, "u");
const namedPayment = new RegExp(`(?:^| )(${paymentName})$`, "u");
const subject = [
  `(?:${proof})?${payment}`,
  `potwierdzenia +(?:wpływu|złożenia|odbioru|nadania|wysłania|doręczenia) +${namedDocument}`,
  `protokołu +odbioru +${namedDocument}`,
  `aneksu +do +${namedDocument}`,
  `wniosku +o +wydanie +${namedDocument}`,
  documents,
].join("|");
const deadlineDocument = `(?:(?:kopii|odpisu|oryginału) +(?:(?:tej|tego) +)?)?(?:${subject})`;
const documentKey = s => clean(s).replace(/ (?:tej|tego) /gu, " ");

// „Tego wniosku” może odsyłać do wcześniej opisanego wniosku o wydanie decyzji.
function differentDocuments(a, b, complete) {
  if (!a || !b || a === b) return false;
  const left = a.match(paymentBasis), right = b.match(paymentBasis);
  if (left && right) {
    if (Boolean(left[1]) !== Boolean(right[1])) return true;
    if (!complete) return false;
    const first = a.match(namedPayment)?.[1], second = b.match(namedPayment)?.[1];
    return Boolean(first && second && first !== second);
  }
  return !a.startsWith(b + " ") && !b.startsWith(a + " ");
}

const receivedForms = new Map([
  ["potwierdzenie","potwierdzenia"], ["kopię","kopii"], ["odpis","odpisu"],
  ["oryginał","oryginału"], ["dowód","dowodu"], ["wpłatę","wpłaty"],
  ["zaliczkę","zaliczki"], ["ratę","raty"], ["kaucję","kaucji"], ["składkę","składki"],
  ["decyzję","decyzji"], ["umowę","umowy"], ["skargę","skargi"],
  ["wniosek","wniosku"], ["przesyłkę","przesyłki"], ["pismo","pisma"], ["fakturę","faktury"],
]);
const receiptName = new RegExp("^(?:" + deadlineDocument + ")$", "u");

// Dopowiedziany odbiorca wymaga kontroli nawet przy niezmienionym przedmiocie.
function receiptPair(change, sources) {
  const side = change.before ? "after" : "before";
  const nominal = change.before ?? change.after;
  const [a,b] = side === "after" ? sources : [sources[1],sources[0]];
  if (!nominal || !a || !b || a.length > 240 || b.length > 240) return;
  const normalize = s => clean(s.replace(/[\p{Zs}\n]/gu," "));
  const text = s => s.replace(/\r\n/gu,"\n").trimEnd();
  const x = text(a), y = text(b);
  if ([x,y].some(s => s.split("\n").length > 2 || /[\t|\uFFFC]| {2}\n|^ {3}/mu.test(s))) return;
  const original = normalize(x).match(/^([\p{L} ]+ \d+ (?:dni|tygodni|godzin)) (od otrzymania ([\p{L} ]+))[.!]$/u);
  if (!original || original[2] !== normalize(nominal.frag) || !receiptName.test(original[3])) return;
  const target = y.match(/^([\p{L}\p{Zs}\d\n]+?[\p{Zs}\n])(od[\p{Zs}\n]+chwili,[\p{Zs}\n]+gdy[\p{Zs}\n]+otrzymasz[\p{Zs}\n]+([\p{L}\p{Zs}\n]+))[.!]\p{Zs}*$/iu);
  if (!target || normalize(target[1]) !== original[1]) return;
  const [,lead,frag,object] = target;
  const [noun,...rest] = normalize(object).split(" ");
  const form = receivedForms.get(noun);
  if (!form) return;
  const document = [form,...rest].join(" ");
  if (!receiptName.test(document)) return;
  const prefix = lead.split("\n");
  const line = prefix.length;
  change[side] = {line,column:[...prefix.at(-1)].length+1,frag};
  if (frag.includes("\n")) change[side].endLine = line+1;
  change.explicitRecipient = side;
  if (differentDocuments(documentKey(original[3]),documentKey(document),true)) change.objectChanged = true;
}

const trigger = new RegExp(
  `(?<!\\S)od +(?:(dnia|momentu|daty|chwili) +)?(?:jej +|jego +|ich +)?` +
  `(?:(${events})|(${additional}))${boundary}(?: +(?:(?:tej|tego) +)?(${deadlineDocument})${boundary})?`, "giu");
const receivedPayment = new RegExp(
  `^ +przez +(klienta|pracownika|fundację|biuro|urząd|nas|was|ciebie) +(?:(?:tej|tego) +)?((?:${proof})?${payment})(?=[.!](?: |$))`, "iu");
const dependency = /(?:^| )(?:zależy|zależą|zaczęli(?:śmy)?|zaczęły(?:śmy)?|zacznij(?:my)?|zaczynamy)(?: +to)? +$/iu;

function deadlines(raw, location, list, original, next, trailing) {
  if (!/(?:^| )od(?: |$)/iu.test(raw)) return;
  const text = next ? raw + " " + next.replace(/\p{Zs}/gu, " ") : raw;
  for (const match of text.matchAll(trigger)) {
    if (match.index >= raw.length) break;
    const [, marker, event, extra, document] = match;
    const prefix = raw.slice(0, match.index);
    // „Wynajem jest tańszy od zakupu” to porównanie, a nie początek terminu.
    if (!marker && comparative.test(prefix.trimEnd().split(" ").at(-1).toLowerCase())) continue;
    if (!marker && dependency.test(prefix) && !/(?:^| )termin(?:u|y|ów)? +/iu.test(prefix)) continue;
    if (extra && !document && !marker && !/(?:^| )(?:termin|dni|dzień|tygodni|godzin|miesięcy) +$/iu.test(prefix)) continue;
    let end = match.index + match[0].length;
    const receipt = !document && event?.toLowerCase() === "otrzymania"
      ? text.slice(end).match(receivedPayment) : null;
    if (receipt) end += receipt[0].length;
    const wrapped = end > raw.length;
    const rest = wrapped ? "" : raw.slice(end).replace(/[.!?;]+$/u, "");
    const place = {
      line: location.line,
      column: location.column + [...prefix].length,
      frag: original.slice(match.index, end),
    };
    if (wrapped) {
      place.endLine = location.line + 1;
      place.frag += trailing + "\n" + next.slice(0, end - raw.length - 1);
    }
    const object = receipt?.[2] ?? document;
    list.push({ id: "POCZATEK-TERMINU", value: clean(event ?? extra), document: object && documentKey(object),
      recipient: receipt?.[1].toLowerCase(),
      complete: /^[.!](?: |$)/u.test(text.slice(end)),
      context: clean(prefix + "#" + rest), location: place });
  }
}

// Łącz tylko pojedyncze zdanie z jednym warunkiem i wyraźnym zakończeniem.
export function wrappedCondition(raw, next) {
  if (!next || /[.!?;:\uFFFC]/u.test(raw)) return;
  const tail = next.match(/^\p{Zs}*[\p{Ll}\d][^.!?;:\uFFFC]*[.!](?=\s|$)/u)?.[0];
  if (!tail) return;
  const text = clean((raw + " " + tail).replace(/\p{Zs}/gu, " ")).replace(/[.!]$/u, "");
  if (text.length > 240 || !cond.test(text)) return;
  const sides = text.replace(/pod warunkiem, że/gu, "pod warunkiem że").split(/(?<!\d),|,(?!\d)/u);
  if (sides.length === 2 && sides.every(part => part.trim())) return { text, tail };
}

const openEnd = /(\d(?:[ ,.]?\d)*(?: *[%€$]| +[\p{L}²³]+\.?){0,2}) +(?:i|oraz|albo|bądź) +(więcej|mniej|dłużej|krócej|starsz\p{L}+|młodsz\p{L}+)(?= *(?:$|[.,;:)])| +(?:osób|rodzin|firm|sztuk|lat|dni|godzin)(?!\p{L}))/giu;

export function readLogic(raw, location, list, plain = plainLimits) {
  // „500 zł i więcej” to to samo co „500 zł lub więcej”.
  const lower = clean(raw.replace(/[.!?;]+$/u, "")).replace(openEnd, "$1 lub $2");
  const add = (id, context, value) => list.push({ id, context: clean(context), value, location });
  const condition = lower.match(cond);
  let parts = [lower];
  if (condition) {
    condition[1] = plain(condition[1]);
    const end = condition.index + condition[0].length;
    const consequence = [lower.slice(0, condition.index), lower.slice(end)].map(x => clean(plain(x)).trim().replace(/^, *|,$/g, ""))
      .filter(Boolean).join(" # ");
    const shared = [...consequence.matchAll(/ +(i|oraz|lub|albo|bądź|a) +/gu)].length;
    add("ZAKRES-WARUNKU", logic(condition[1]), shared + ":" + (/^, *a /u.test(condition[0]) ? "część" : "całość"));
    add("TRESC-WARUNKU", consequence, present(logic(condition[1])));
    list.at(-1).front = !condition.index;
    parts = [condition[1], ...consequence.split(" # ")];
  }
  // Spójnik liczy się i w warunku, i w skutku: „wyślemy towar i fakturę, jeśli…” wobec „towar lub fakturę, jeśli…”.
  for (const phrase of parts) {
    const leading = phrase.match(/^(i|oraz|lub|albo|bądź) +(.+)$/u);
    if (leading) add("SPOJNIK", "# " + leading[2], logic(leading[1]));
    const connectors = [...phrase.matchAll(/ +(i|oraz|lub|albo|bądź) +/gu)];
    if (connectors.length)
      add(
        "SPOJNIK",
        phrase
          .replace(/ +(i|oraz|lub|albo|bądź) +/gu, " # ")
          .split(" ")
          .sort()
          .join(" "),
        connectors.map((m) => logic(m[1])).join(" "),
      );
  }
}

// Porównujemy np. „miała przeprowadzić” z „przeprowadziła”. Samo
// „miała” może mówić o planie, obowiązku albo cudzej relacji.
const auxiliaries = ["miał", "miała", "miało", "miały", "mieli"];
const pastEndings = ["ł", "ła", "ło", "ły", "li"];
const pastForms = new Map([
  ["podjąć", ["podjął", "podjęła", "podjęło", "podjęły", "podjęli"]],
  ["znaleźć", ["znalazł", "znalazła", "znalazło", "znalazły", "znaleźli"]],
  ["wyjść", ["wyszedł", "wyszła", "wyszło", "wyszły", "wyszli"]],
  ["usunąć", ["usunął", "usunęła", "usunęło", "usunęły", "usunęli"]],
  ["zamknąć", ["zamknął", "zamknęła", "zamknęło", "zamknęły", "zamknęli"]],
]);

function execution(raw, location, list, original, next) {
  if (raw.length > 150 || !/^(?:\p{Lu}\p{Ll}+(?: |$)|Potwierdzono, )/u.test(raw)) return;
  let text = raw, place = location;
  if (!/[.!]$/u.test(raw)) {
    const tail = next.match(/^\p{Zs}*\p{Ll}[^.!?;:]*[.!](?=\s|$)/u)?.[0];
    if (!tail || raw.length + tail.length > 150) return;
    text += " " + tail.replace(/\p{Zs}/gu, " ");
    place = { ...location, endLine: location.line + 1, frag: original + "\n" + tail };
  }
  commission(text, place, list);
  const m = text.match(/^(\p{Lu}\p{Ll}+) +(?:(miał[aoy]?|mieli) +)?(\p{Ll}{3,}) +(\p{Ll}+(?: +\p{Ll}+){0,3})[.!]$/u);
  if (!m) return;
  const [, subject, auxiliary, verb, object] = m;
  if (/(?:^| )(?:i|ale|albo|lub|czy|oraz|by|żeby|jeśli|gdy|nie)(?: |$)/u.test(object)) return;
  let past = verb;
  if (auxiliary) {
    const form = auxiliaries.indexOf(auxiliary);
    const special = pastForms.get(verb);
    if (special) past = special[form];
    else if (/[aiy]ć$/u.test(verb)) past = verb.slice(0,-1) + pastEndings[form];
    else return;
  } else if (!/(?:ł[ayo]?|li)$/u.test(verb)) return;
  list.push({ id: "WYKONANIE", context: clean(subject + " " + past + " " + object), value: !!auxiliary, location: place });
}

// Połącz tylko opis funkcji. Pozostałe reguły nadal widzą oryginalne zdania.
export function readOpening(raw, location, next, openings, list, trailing, originalNext) {
  if (openings && next && !location.endLine && raw.length < 140 &&
      /^\p{Lu}\p{Ll}+(?: +\p{Ll}+)*$/u.test(raw)) {
    const joined = continuedStatement(raw,location,next,trailing,139,originalNext);
    if (joined) ({raw,location} = joined);
  }
  if (openings) {
    const word = raw.match(/^(\p{Lu}\p{L}+) +/u)?.[1].toLowerCase();
    if (word) {
      if (!openings.has(word)) openings.set(word, []);
      openings.get(word).push({ raw, location });
    }
  }
  if (raw.length > 420 || raw.includes("\uFFFC")) return;
  const lower = clean(raw.replace(/[.!?;]+$/u, ""));
  const capability = lower.match(/^(\p{L}+) +(?:pozwala(?:ją)?|umożliwia(?:ją)?|(?:daje|dają) +możliwość) +([\p{L} ]+)$/u);
  if (capability && !/^(?:to|także|teraz|dziś|nadal|czy|nie|już)$/u.test(capability[1]))
    list.push({ id:"ZAKRES-MOZLIWOSCI", context:capability[2], value:capability[1], location });
}

// „Przed” łączy się z narzędnikiem, a „po” z miejscownikiem, więc klucz musi pominąć końcówkę.
const softened = [
  [/ździe$/u, "zd"], [/ście$/u, "st"], [/śnie$/u, "sn"], [/śle$/u, "sł"], [/dzie$/u, "d"], [/dze$/u, "g"],
  [/cie$/u, "t"], [/rze$/u, "r"], [/ce$/u, "k"], [/le$/u, "ł"],
];
const alternated = [
  [/jeździe$/u, "jazd"], [/^obiedzie$/u, "obiad"], [/^lecie$/u, "lat"], [/^mieście$/u, "miast"],
  [/^kościele$/u, "kościoł"], [/^lesie$/u, "las"], [/^świecie$/u, "świat"],
];
// Te same wyrazy w innym przypadku: „butami” i „butów”, „bielizną” i „bielizny”.
function sameStems(a, b) {
  const words = s => s.split(" ").map(w => anchorStem(w.replace(/(?<=\p{L}{3})(?:ów|om)$/u, "")));
  const x = words(a), y = words(b);
  return x.length === y.length && x.every((w, i) => w === y[i]);
}
export function anchorStem(word) {
  if (/^\d/u.test(word)) return word;
  for (const [form, base] of alternated) if (form.test(word)) return word.replace(form, base);
  const hard = word.replace(/(?:ami|ymi|imi|i?em|i?ą)$/u, "");
  if (hard !== word) return hard || word;
  for (const [form, base] of softened) if (form.test(word)) return word.replace(form, base);
  return word.replace(/(?:ach|ych|ich|i?ej|ii|i?u|ie|[iy])$/u, "") || word;
}

// Związek czasu przy mierze. „Po 5 dniach”, „po upływie 5 dni”, „z upływem 5 dni” i „za 5 dni” znaczą „po”,
// a „przed upływem 5 dni”, „w ciągu 5 dni”, „w terminie 5 dni” i „w 5 dni” znaczą „przed”.
// Kontekstem jest długość okresu, więc „po 14 dniach” i „w ciągu dwóch tygodni” tworzą parę.
// Słowo przybliżenia („po około 5 dniach”) stoi między zwrotem a miarą i związku nie zmienia.
// „Przez 5 dni” znaczy „w trakcie okresu”. Zmianę zgłaszamy wobec „po”, a wobec „w ciągu” tylko przy czynności,
// która trwa („lek stosuj”), bo „przez 30 dni” i „w ciągu 30 dni” bywają tym samym terminem („ofertę można złożyć przez 30 dni”).
const leadWords = "po(?: +(?:upływie|okresie))?|z +upływem|za|przez(?: +okres)?|przed +upływem|w +(?:ciągu|przeciągu|terminie|okresie|czasie)|na +przestrzeni|w";
const leadApprox = "(?:około|ok\\.|ponad|powyżej|przeszło|niespełna|prawie|niemal(?:że)?|blisko|zaledwie|mniej +więcej|co +najmniej|minimum|więcej +niż)";
const periodLead = new RegExp("(?<![\\p{L}\\p{N}_])(" + leadWords + ")( +" + leadApprox + ")? +[*_]{0,3}$", "iu");
// „Najpóźniej po 5 dniach” znaczy prawie to samo co „w ciągu 5 dni”, więc takiej frazy nie czytamy.
const lateLimit = /(?<![\p{L}\p{N}_])(?:najpóźniej|najdalej|maksymalnie|najwyżej|nie +później +niż|nie +dłużej +niż) +$/iu;
// Klucz miary czasu bywa złożony: „14dniroboczych”, „kilka×dni”, „pełnych:3:lat”, „30dni~kolejn”.
const timeKey = /(?:^|[\d×:])(?:dni|dnia|dzień|tydzień|tygodni[ae]?|miesiąc[ae]?|miesięcy|rok|roku|lata?|godzin[ayę]?|minut[ayę]?|sekund[ayę]?|h|min|s|dob[ęay]|dób|kwadrans(?:a|e|ów)?)(?:$|~|roboczych|kalendarzowych)/u;
// „Po 5 dni urlopu” znaczy „każdemu 5 dni”, więc po samym „po” musi stać miejscownik albo skrót.
const locative = /(?:ach|dniu|tygodniu|miesiącu|roku|godzinie|minucie|sekundzie|dobie|kwadransie|\d *(?:h|min|s|godz\.?))(?: +(?:robocz|kalendarzow)\p{L}+)?$/iu;
const accusative = /(?:dni|tygodnie|tygodni|miesiące|miesięcy|lata|lat|godziny|godzin|minuty|minut|sekundy|sekund|doby|dób|kwadranse|kwadransów|\d *(?:h|min|s|godz\.?))(?: +(?:robocz|kalendarzow)\p{L}+)?$/iu;
// „Pół roku”, „półtora roku” i „półtorej godziny” stoją w dopełniaczu po każdym przyimku, więc przypadek nic nie mówi.
// „3 razy po pół godziny” i „każdemu po pół roku” rozdzielają, a nie podają chwili.
const halfMeasure = /^[*_]{0,3}(?:pół|półtora|półtorej) +\p{L}+/iu;
const shared = /(?<![\p{L}\p{N}_])(?:razy?|krotnie|każd\p{L}+|×|x)(?: +\p{L}+){0,2} +$/iu;
// „W 5 dni po operacji” i „w tydzień po zabiegu” znaczą „po 5 dniach od operacji”, a nie „w ciągu”.
const afterEvent = /^[*_]{0,3} +po +(?!\d)[\p{L}]/iu;
// Okres bez liczby znaczy jeden okres: „po tygodniu”, „w ciągu tygodnia”, „za tydzień”, „przez miesiąc”.
// Kolumny: biernik (po „za”, „przez”, „w”), dopełniacz (po zwrocie złożonym), miejscownik (po „po”), klucz miary.
const bareUnits = [
  ["dzień", "dnia", "dniu", "1dzień"], ["tydzień", "tygodnia", "tygodniu", "1tydzień"], ["miesiąc", "miesiąca", "miesiącu", "1miesiąc"],
  ["rok", "roku", "roku", "1rok"], ["kwartał", "kwartału", "kwartale", "1kwartał"], ["półrocze", "półrocza", "półroczu", "1półrocze"],
  ["godzinę", "godziny", "godzinie", "1h"], ["minutę", "minuty", "minucie", "1min"], ["sekundę", "sekundy", "sekundzie", "1s"],
  ["dobę", "doby", "dobie", "1dobę"], ["kwadrans", "kwadransa", "kwadransie", "1kwadrans"],
];
const barePeriod = new RegExp("(?<![\\p{L}\\p{N}_])(" + leadWords + ")( +" + leadApprox + ")? +[*_]{0,3}("
  + [...new Set(bareUnits.flatMap(row => row.slice(0, 3)))].join("|") + ")(?![\\p{L}\\p{N}_])", "giu");
const bareHint = /(?:dzień|dni[au]|tydzień|tygodni[au]|miesiąc|rok|kwarta[lł]|półrocz|godzin[ęyi]|minu[tc]|sekund|dob[ęyi]|kwadrans)/iu;
// „Po roku 2020”, „po dniu 15 maja” i „po godzinie szesnastej” nazywają chwilę, a nie okres.
const namedMoment = /^[*_]{0,3} +(?:\d|[IVX]+(?![\p{L}\p{N}_]))/u;
const namedHour = /^[*_]{0,3} +(?:pierwsz|drug|trzeci|czwart|piąt|szóst|siódm|ósm|dziewiąt|dziesiąt|\p{L}+nast|dwudziest)(?:ej|ą)(?![\p{L}\p{N}_])/iu;
// „Rok po roku”, „dzień w dzień” i „krok po kroku” to zwroty stałe.
const repeated = /(?<![\p{L}\p{N}_])(?:dzień|tydzień|miesiąc|rok|kwartał|godzina|minuta|sekunda|doba) +$/iu;
// „50 zł za godzinę” podaje stawkę, a nie chwilę.
const rate = /(?:\d|zł|złotych|złote|złoty|gr|groszy|euro|PLN|EUR|USD|%|procent|proc\.)[*_]{0,3} +$/iu;
const relationValue = (words, after) => /^(?:po|z|za)$/u.test(words[0]) || (words.length === 1 && words[0] === "w" && afterEvent.test(after))
  ? "po" : words[0] === "przez" ? "przez" : "przed";
// Czynność, która wypełnia cały okres, ale nie „2 lata stosowania”. Zgoda, zakaz i warunki sprzedaży dopuszczają obie formy: „rabat stosujemy przez 30 dni od zakupu”.
const lastingVerb = /(?<!\p{L})(?:(?:stosuj|stosow|zażywa|łyka|przechowuj|przechowyw|trzyma|gotuj|gotow(?:ać|an))(?!\p{L}*ania(?!\p{L}))\p{L}*|noś(?:cie|my)?|nosi(?:ć|sz|my|cie|ł\p{L}*)?|noszą)(?!\p{L})/iu;
const takenDrug = /(?<!\p{L})przyjm(?:uj|ow)\p{L}*(?!\p{L})/iu;
const drug = /(?<!\p{L})(?:lek(?:i|u|ów|iem|ami|arstw\p{L}*)?|antybiotyk\p{L}*|tablet\p{L}*|kapsuł\p{L}*|syrop\p{L}*|witamin\p{L}*|preparat\p{L}*|dawk\p{L}*)(?!\p{L})/iu;
const openTerm = /(?<!\p{L})(?:nie|bez|moż(?:na|esz|e|emy|ecie)|mog(?:ą|ę)|wolno|rabat\p{L}*|zniż\p{L}*|promocj\p{L}*|cen\p{L}{0,3}|stawk\p{L}*|opłat\p{L}*)(?!\p{L})/iu;
function lastsWhole(sentence, at) {
  const from = Math.max(...[",", ";", ":"].map(c => sentence.lastIndexOf(c, at - 1))) + 1;
  const clause = sentence.slice(from).split(/[,;:]/u, 1)[0];
  return !openTerm.test(clause) && (lastingVerb.test(clause) || (takenDrug.test(clause) && drug.test(clause)));
}
export function readPeriodRelations(text, start, end, marks, list, location, from) {
  const taken = [], measured = [];
  const replace = (first, value) => {
    const old = first ? list.findIndex((x, n) => n >= from && x.id === "RELACJA-CZASU" && x.value === value && x.context === anchorStem(first)) : -1;
    if (old >= 0) list.splice(old, 1);
  };
  for (const { item, at, size } of marks) {
    if (at < start || at >= end) continue;
    // „Przed rokiem” znaczy „rok temu”. Tę zmianę zgłasza TERMIN, a związek „przed” byłby drugim zgłoszeniem.
    if (item.id === "TERMIN" && item.key === "temu" && /^przed$/iu.test(text.slice(at, at + size)))
      replace(clean(text.slice(at + size, end)).match(/^ *([\p{L}\d]+)/u)?.[1], "przed");
    if (item.id !== "MIARA") continue;
    measured.push([at, at + size, item.key]);
    const key = duration(item.key) ?? (timeKey.test(item.key) ? item.key : undefined);
    const lead = key && periodLead.exec(text.slice(start, at));
    if (!lead || lateLimit.test(text.slice(start, start + lead.index))) continue;
    const words = lead[1].toLowerCase().split(/ +/u), measure = text.slice(at, at + size);
    if (words.length === 1 && (halfMeasure.test(measure)
      ? words[0] === "po" && shared.test(text.slice(start, start + lead.index))
      : !(words[0] === "po" ? locative : accusative).test(measure))) continue;
    // Ten sam przyimek czyta też starszy czytnik relacji. Zostaw jeden wpis, inaczej zmiana dałaby dwa zgłoszenia.
    if (words[0] === "po" || words[0] === "przed")
      replace(clean(words[1] ?? lead[2] ?? measure).match(/[\p{L}\d]+/u)?.[0], words[0]);
    taken.push([at, at + size]);
    list.push({ id: "RELACJA-CZASU", context: "okres " + key, value: relationValue(words, text.slice(at + size, end)), lasts: lastsWhole(text.slice(start, end), at - start), location });
  }
  const sentence = text.slice(start, end);
  if (!bareHint.test(sentence)) return;
  for (const m of sentence.matchAll(barePeriod)) {
    const words = m[1].toLowerCase().split(/ +/u), unit = m[3].toLowerCase();
    const at = start + m.index + m[0].length - m[3].length, before = sentence.slice(0, m.index), after = sentence.slice(m.index + m[0].length);
    const row = bareUnits.find(forms => forms[words.length > 1 ? 1 : words[0] === "po" ? 2 : 0] === unit);
    // Po podziale wiersza znak miary kończy się przed jednostką, dlatego ten sam okres tuż za znakiem też jest już odczytany.
    const inside = spans => spans.some(([a, b, key]) => at >= a && (at < b || (key === row?.[3] && at <= b + 1)));
    if (!row || inside(taken) || lateLimit.test(before) || namedMoment.test(after)) continue;
    if (row[3] === "1h" && namedHour.test(after)) continue;
    if (words.length === 1 && (repeated.test(before) || (words[0] === "w" && unit === "dzień") || (words[0] === "za" && rate.test(before)))) continue;
    // Starszy czytnik zna „po upływie” i „przed upływem”. Wpis przy samym „po” zostaje, bo „po dniu doręczenia” nazywa chwilę.
    if (words.length > 1 && (words[0] === "po" || words[0] === "przed")) replace(words[1], words[0]);
    const key = duration(row[3]);
    list.push({ id: "RELACJA-CZASU", context: "okres " + key, value: relationValue(words, after), lasts: lastsWhole(sentence, at - start), location });
    // Sam okres też może się zmienić: „po tygodniu” i „po miesiącu” w tym samym zdaniu. Okres znany audytowi miar zgłasza on sam.
    if (!inside(measured)) list.push({ id: "MIARA", context: "okres bez liczby " + clean(before + "#" + after), value: key, location });
  }
}

export function readMeaning(raw, location, entry, list, original = raw, next = "", trailing = "", unit) {
  const text = raw.replace(/[.!?;]+$/u, "").trim();
  const add = (id, context, value) => list.push({ id, context: clean(context), value, location });
  const lower = clean(text);
  for (const m of text
    .replace(/(?<!\p{L})(Załącznik|Tabel|Rozdział|Punkt|Sekcj)/gu, (w) => w.toLowerCase())
    .matchAll(attachment)) {
    const key = text.slice(0, m.index) + "#" + text.slice(m.index + m[0].length);
    add("ODWOLANIE", key, kind(m[1]) + ":" + m[2]);
  }
  if (text.includes("\uFFFC")) return;
  deadlines(raw, location, list, original, next, trailing);
  execution(raw, location, list, original, next);
  if (!entry) {
    for (const m of lower.matchAll(
      /(?<!\p{L})((?:odesła|wysła|przesła|odda|przekaza|wręczy|zwróci|dostarczy|zapłaci)(?:ł(?:a|em|am)?|li(?:śmy)?|ły(?:śmy)?|no)) +(jej|mu|im|nam|wam|mi|ci)(?!\p{L})/gu,
    ))
      add("ZAIMEK", m[1], m[2]);
  }
  const party = text.match(modal);
  if (party && !entry && !/^(?:To|Teraz|Dziś|Jutro|Wtedy|Każdy z|Czy|Tam|Tu|Wczoraj|Może|Nie)$/u.test(party[1]))
    add("PODMIOT", party[3], party[1]);
  // „Mogą zmienić limit” nie nazywa wykonawcy. Para z „Klienci mogą zmienić limit” zmienia podmiot,
  // chyba że poprzednie zdanie tej wersji nazywa tę samą osobę lub rolę.
  const bare = (!party || party[1] === "Nie") && !entry && text.match(implicit);
  if (bare) list.push({ id: "PODMIOT", context: clean(bare[2]), value: "", implicit: original, location });
  // „Poza tym” znaczy zwykle „ponadto”; wyjątek tworzy dopiero „poza tym, co…”.
  // „Z wyjątkiem tego, co klient zużył”: treść wyjątku niesie zdanie względne po zaimku.
  const except = lower.match(/(?:^| )(?:z wyjątkiem|oprócz|poza(?! +tym(?![,]? +(?:co|czego|czym|kto|kogo|któr)))(?= +(?:\p{L}*(?:ą|em|om|mi|ym|im)|\p{L}{2,3})(?!\p{L}))(?! +(?:\p{L}*ę|to|te|ten|nas|was|je|go)(?!\p{L}))|z wyłączeniem) +([^,]+)(?:, +((?:co|czego|czym|kto|kogo|któr)[^,]*))?/u);
  if (except) {
    const pointer = except[2] && /^(?:tego|tym|tych|tej|tę|te|ten|to)$/u.test(except[1].trim());
    const whole = pointer ? except[0] : except[0].slice(0, except[0].length - (except[2] ? except[2].length + 2 : 0));
    add("WYJATEK", lower.replace(whole, "#"), logic(pointer ? "to " + except[2] : except[1]));
    list.at(-1).governs = except[0].trim().startsWith("poza") ? "narzędnik" : "dopełniacz";
  }
  const points = readPoints(lower);
  for (const x of points.out) add("RELACJA-CZASU", "chwila " + x.key, x.value);
  for (const m of lower.matchAll(/(?:^| )(przed|po|od|do) +([\p{L}\d]+(?: +[\p{L}\d]+)?)/gu)) {
    if (points.taken.has(m.index + (m[0][0] === " " ? 1 : 0))) continue;
    // Granicę przed liczbą, także słownie („do stu osób”), czyta audyt liczb. Przyimek przy czasowniku zostaje tutaj.
    // To samo przed „jeden” z jednostką: „do jednego miesiąca” i „od jednego kilograma”.
    const [first, second = ""] = m[2].split(" ");
    if (["od", "do"].includes(m[1]) && (/^[0-9]/.test(m[2])
      || (countWord(first) && !governed(m[1], lower.slice(0, m.index + 1)))
      || (unit && second && oneWord(first) && unit(second)))) continue;
    add("RELACJA-CZASU", anchorStem(first), m[1]);
  }
  // Zachowana liczba „nie” może ukrywać przeniesienie przeczenia na inny podmiot.
  const neg = lower.match(/^((?:\p{L}+ +){1,3}?)nie +(\p{L}+)/u);
  if (
    neg &&
    !entry &&
    !/^nie (?:mniej|więcej|później|wcześniej) niż(?: |$)/u.test(lower.slice(neg[1].length)) &&
    !/^(?:(?:prawie|niemal|praktycznie|w zasadzie) )?(?:żad\p{L}+|nikt|nigdy|nic|bez) /u.test(neg[1]) &&
    // „Na razie nie pobieramy” i „obecnie nie pobieramy”: przed „nie” stoi tylko określenie czasu, nie podmiot.
    !/^(?:na razie|obecnie|aktualnie|teraz|chwilowo|tymczasowo|czasowo|w tej chwili|w chwili obecnej|póki co|jeszcze|wciąż|nadal)$/u.test(neg[1].trim()) &&
    !/^(?:może|musi|wolno|należy|tylko|zawsze|wszyscy)$/u.test(neg[2])
  ) {
    add("ZAKRES-NEGACJI", neg[2], neg[1].trim());
    list.at(-1).tail = lower.slice(neg[0].length);
  }
}

function index(values, key) {
  const out = new Map();
  for (const item of values) {
    const k = key(item);
    if (!out.has(k)) out.set(k, []);
    out.get(k).push(item);
  }
  return out;
}

// Porównaj całe zdanie. „Oprócz sobót po południu” ma szerszy
// opis wyjątku niż „oprócz sobót”, choć początek jest identyczny.
export function movedDay(a, b) {
  const cleanSentence = x => clean(x).replace(/[.!?;]+$/u, "");
  const first = cleanSentence(a);
  const last = cleanSentence(b);
  const match = first.match(
    /^((?:oprócz|z wyjątkiem|z wyłączeniem) (?:poniedziałków|wtorków|śród|czwartków|piątków|sobót|niedziel|świąt|dni wolnych)) ([^,;:…]+)$/u,
  );
  return match && last === match[2] + " " + match[1];
}

// „Z wyjątkiem przecenionych zwrot obejmuje buty” i „Zwrot obejmuje buty, z wyjątkiem
// przecenionych”: te same słowa, wyjątek przeniesiony z początku na koniec zdania.
// Inny przyimek zmienia przypadek: „oprócz Anny przyszli wszyscy” i „przyszli wszyscy poza Anną”.
const exceptionLead = /(?:^| )(oprócz|poza|z wyjątkiem|z wyłączeniem) /gu;
export function movedException(a, b) {
  const words = (x) => x.toLowerCase().match(/[\p{L}\d]+/gu) ?? [];
  const first = words(a).join(" "), last = words(b).join(" ");
  const [opening] = first.matchAll(exceptionLead), closing = [...last.matchAll(exceptionLead)];
  if (!opening || opening.index || closing.length !== 1 || !closing[0].index) return false;
  const body = first.slice(opening[0].length).split(" ");
  const [main, item] = [last.slice(0, closing[0].index), last.slice(closing[0].index + closing[0][0].length)].map(x => x.split(" "));
  if (body.length !== main.length + item.length || body.length > 40) return false;
  const named = body.slice(0, item.length).join(" ");
  return body.slice(item.length).join(" ") === main.join(" ") &&
    (named === item.join(" ") || (opening[1] !== closing[0][1] && sameStems(named, item.join(" "))));
}

// „Zwrot obejmuje buty i kurtki, z wyjątkiem przecenionych” i „Zwrot obejmuje
// buty, z wyjątkiem przecenionych, i kurtki”: te same słowa, ale zastrzeżenie
// stoi między członami wyliczenia, więc może dotyczyć tylko pierwszego z nich.
const qualifierLead = /^(?:z wyjątkiem|z wyłączeniem|oprócz|poza(?! tym(?= |,|$))|jeśli|jeżeli|o ile|chyba że|pod warunkiem|gdy|kiedy|w razie|w przypadku)(?= )/iu;
const nextMember = /^(?:(?:i|oraz|lub|albo|ani|a także) |[a-z]\)|\d{1,2}[.)] )/iu;

function wordSpans(text) {
  return [...text.matchAll(/[\p{L}\d]+/gu)].map(m => ({ word: m[0].toLowerCase(), index: m.index, end: m.index + m[0].length }));
}

function qualifierBetween(text) {
  const parts = [];
  for (let m, re = /[^,]+/gu; (m = re.exec(text));) parts.push({ index: m.index + m[0].length - m[0].trimStart().length, body: m[0].trim() });
  const found = [];
  for (let i = 1; i < parts.length - 1; i++)
    if (qualifierLead.test(parts[i].body) && nextMember.test(parts[i + 1].body) && /\p{L}/u.test(text.slice(0, parts[i].index)))
      found.push(parts[i]);
  return found.length === 1 ? found[0] : null;
}

export function movedQualifier(a, b) {
  const spans = [wordSpans(a), wordSpans(b)];
  if (spans.some(s => s.length > 60)) return null;
  for (const [x, y] of [[0, 1], [1, 0]]) {
    const part = qualifierBetween([a, b][x]);
    if (!part) continue;
    const own = spans[x], other = spans[y];
    const from = own.findIndex(s => s.index >= part.index);
    const size = wordSpans(part.body).length;
    const target = own.slice(from, from + size).map(s => s.word);
    const hits = [];
    for (let k = 0; k + size <= other.length; k++)
      if (target.every((w, i) => other[k + i].word === w)) hits.push(k);
    if (hits.length !== 1 || own.filter((_, k) => k + size <= own.length && target.every((w, i) => own[k + i].word === w)).length !== 1) continue;
    const at = hits[0];
    if (at === from) continue;
    const rest = s => (s === own ? own.filter((_, k) => k < from || k >= from + size) : other.filter((_, k) => k < at || k >= at + size)).map(t => t.word).join(" ");
    if (rest(own) !== rest(other)) continue;
    const here = { index: own[from].index, frag: [a, b][x].slice(own[from].index, own[from + size - 1].end) };
    const there = { index: other[at].index, frag: [a, b][y].slice(other[at].index, other[at + size - 1].end) };
    return x === 0 ? { before: here, after: there } : { before: there, after: here };
  }
  return null;
}

// Porównuj wyłącznie samodzielny komunikat. Inne zdanie może już podawać wykonawcę.
const editorialForms = new Map();
for (const [noun,stem,impersonal] of [
  ["oceny","oceni","oceniono"], ["analizy","przeanalizowa","przeanalizowano"],
  ["weryfikacji","zweryfikowa","zweryfikowano"], ["sprawdzenia","sprawdzi","sprawdzono"],
  ["zatwierdzenia","zatwierdzi","zatwierdzono"], ["aktualizacji","zaktualizowa","zaktualizowano"],
]) {
  editorialForms.set("dokonano "+noun,{noun,named:false});
  editorialForms.set(impersonal,{noun,named:false});
  for (const ending of ["liśmy","łyśmy"]) {
    editorialForms.set("dokona"+ending+" "+noun,{noun,named:true});
    editorialForms.set(stem+ending,{noun,named:true});
  }
}
editorialForms.set("nastąpi wysłanie",{noun:"wysłanie",named:false});
editorialForms.set("wyślemy",{noun:"wysłanie",named:true});

function editorialClaim(sentence) {
  const words = clean(sentence.slice(0,-1).replace(/[\u00a0\n]/gu," ")).split(" ");
  const object = words.pop();
  const form = editorialForms.get(words.join(" "));
  if (!form) return;
  const target = words.length === 2 ? editorialTargets.get(object) : object;
  if (target && editorialNames.has(target)) return {...form,target};
}

// Krótki tytuł tematyczny może poprzedzać komunikat. Nagłówek
// „Nasze czynności” sam informuje, kto wykonał pracę.
function editorialStatement(text, places) {
  const raw = text.replace(/\r\n/gu,"\n").trimEnd();
  const lines = raw.split("\n");
  const heading = places ? null : lines[0].match(/^(#{1,6}) (.+)$/u);
  const level = places?.[0]?.headingLevel ?? heading?.[1].length;
  let start = 0;
  if (level) {
    const title = heading ? heading[2] : lines[0];
    if (!/^(?:Podsumowanie|Wyniki?|Rezultaty?|Przebieg (?:prac|sprawy)|Stan (?:prac|sprawy|realizacji))$/u.test(title)) return;
    start = lines[1] === "" ? 2 : 1;
    if (places && lines.slice(start).some((_,i)=>places[start+i]?.headingLevel)) return;
  }
  const frag = lines.slice(start).join("\n");
  if (lines.length > start+2 || !/^\p{Lu}\p{Ll}+(?:[ \u00a0]+\p{Ll}+|\n\p{Ll}+){1,2}\.$/u.test(frag)) return;
  const claim = editorialClaim(frag);
  if (!claim) return;
  const location = {line:start+1,column:1,frag};
  if (lines.length === start+2) location.endLine = start+2;
  return {claim,location,level,title:start ? lines[0] : ""};
}

function compareImpersonal(sources, changes, documents) {
  if (!sources || sources.some(text => text.length > 150)) return;
  const [x,y] = sources.map((s,i)=>editorialStatement(s,documents?.[i]?.lines));
  if (!x || !y || x.title !== y.title || x.level !== y.level) return;
  const a = x.claim, b = y.claim;
  if (a.noun !== b.noun || a.target !== b.target || a.named === b.named) return;
  const before = x.location, after = y.location;
  changes.push({id:"PODMIOT",before,after});
}

// Zdanie złamane w akapicie jest tym samym zdaniem bez względu na odstępy przy końcu wiersza.
const unwrapped = text => text.replace(/\r\n/gu, "\n").trim().replace(/[^\S\n]*\n[^\S\n]*/gu, "\n");

// Inne zdanie może potwierdzać wynik. Sprawdzaj wyłącznie samodzielny opis.
function comparePaperwork(before, after, sources, changes) {
  if (!sources || sources.some(text => text.length > 240)) return;
  const [a,b] = [before,after].map((items,i) => {
    const text = unwrapped(sources[i]);
    return items.find(x => (x.id === "DOKUMENT" || (x.id === "ZLECENIE" && !x.value)) &&
      unwrapped(x.location.frag) === text);
  });
  if (!a || !b) return;
  if (a.subject && a.subject === b.subject && a.request !== b.request)
    changes.push({id:"DECYZJA", before:a.location, after:b.location});
  if ((a.work && b.id === "ZLECENIE" && a.work === b.context) ||
      (b.work && a.id === "ZLECENIE" && b.work === a.context))
    changes.push({id:"WYKONANIE", before:a.location, after:b.location});
}

// Szukaj zamiany w obu kierunkach. Sama zmiana opisu jednej funkcji
// może być parafrazą, nawet gdy podmiot występuje dokładnie dwa razy.
function functionsOf(rows) {
  if (rows?.length !== 2 || !rows.every(x => /[.!]$/u.test(x.raw))) return;
  const clauses = rows.map(x => clean(x.raw.slice(0, -1)).split(" ").slice(1));
  if (!clauses.every(words => words.length >= 2 && words.every(w => /^\p{L}+$/u.test(w)))) return;
  const i = clauses.findIndex(([word, next]) =>
    /^(?:pozwala|umożliwia)(?:ją)?$/u.test(word) ||
    (/^(?:daje|dają)$/u.test(word) && next === "możliwość"));
  if (i < 0) return;
  const possible = clauses[i];
  if (possible[0].startsWith("daj")) possible.splice(1,1);
  if (possible.length < 3) return;
  return { possible, actual: clauses[1-i], location: rows[i].location };
}

function matchesAction([modal, verb, object, ...tail], [action, noun, ...rest], morph) {
  if (tail.join(" ") !== rest.join(" ")) return false;
  const plural = modal.endsWith("ją");
  const infinitive = modal.startsWith("pozwala");
  if (infinitive && object !== noun) return false;
  if (infinitive && verb.endsWith("ać")) {
    const finite = /(?:ować|[iy]wać)$/u.test(verb)
      ? verb.slice(0, -4) + (plural ? "ują" : "uje")
      : verb.slice(0, -1) + (plural ? "ją" : "");
    if (finite === action) return true;
  }
  if (!morph) return false;
  const lemmas = infinitive
    ? new Set(morph.get(verb).filter(x => x.pos === "inf").map(x => x.lemma))
    : morph.gerunds?.(verb, modal.startsWith("daj") ? "gen" : "acc");
  if (lemmas?.size !== 1 || !morph.get(action).some(v =>
    v.thirdPerson && v.numbers.includes(plural ? "pl" : "sg") && lemmas.has(v.lemma))) return false;
  if (infinitive) return true;
  const objects = morph.get(object).filter(x => x.cases.includes("gen"));
  return morph.get(noun).some(x => x.cases.includes("acc") && objects.some(y =>
    x.lemma === y.lemma && x.numbers.some(n => y.numbers.includes(n))));
}

// Powtórzoną nazwę narzędzia rozdzielaj tylko przy pełnym zestawie
// jednoznacznych działów. Zmiana kolejności nie zmienia tożsamości działu.
function functionSections(source, places, rows) {
  const groups = new Map(), lines = [];
  let depth, group;
  for (const [i,line] of source.entries()) {
    if (!line.trim()) continue;
    const md = places ? null : line.match(/^(#{1,6}) (.+)$/u);
    const level = places ? places[i]?.headingLevel : md?.[1].length;
    if (level) {
      const title = places ? line : md[2];
      if ((depth && depth !== level) || !/^\p{Lu}[\p{L} -]{1,58}\p{L}$/u.test(title)) return;
      depth = level;
      const key = depth + ":" + clean(title);
      if (groups.has(key)) return;
      group = [];
      groups.set(key,group);
    } else {
      if (!group || !/^[\p{L}\p{Zs}.!,]+$/u.test(line)) return;
      lines[i+1] = group;
    }
  }
  if (groups.size < 2 || groups.size * 2 !== rows.length) return;
  for (const row of rows) {
    const target = lines[row.location.line];
    if (!target || target.length >= 2) return;
    target.push(row);
  }
  return groups;
}

function sectionPairs(one, two, sources, documents) {
  const first = functionSections(sources[0],documents?.[0]?.lines,one);
  const second = functionSections(sources[1],documents?.[1]?.lines,two);
  const pairs = new Map();
  if (!first || !second || [...first.keys()].some(k=>!second.has(k))) return pairs;
  for (const [key,rows] of first) {
    const a = functionsOf(rows), b = functionsOf(second.get(key));
    if (a && b) pairs.set(a.location,[a,b]);
  }
  return pairs;
}

function compareFunctions(first, second, left, right, changes, morph, sources, documents) {
  const sections = new Map();
  for (const x of left) {
    if (x.id !== "ZAKRES-MOZLIWOSCI" ||
        /^(?:on|ona|ono|oni|one|kto|co|tu|tam|tutaj|wtedy|następnie|później|potem|zawsze|często|zwykle)$/u.test(x.value)) continue;
    const one = first.get(x.value), two = second.get(x.value);
    let a, b;
    if (one?.length >= 4 && one.length === two?.length) {
      if (!sections.has(x.value)) sections.set(x.value,sectionPairs(one,two,sources,documents));
      [a,b] = sections.get(x.value).get(x.location) ?? [];
    } else {
      a = functionsOf(one);
      b = functionsOf(two);
    }
    if (!a || !b || a.location !== x.location ||
        !matchesAction(a.possible, b.actual, morph) || !matchesAction(b.possible, a.actual, morph) ||
        matchesAction(a.possible, a.actual, morph) || matchesAction(b.possible, b.actual, morph)) continue;
    const y = [...right].find(item => item.id === x.id && item.location === b.location);
    if (!y) continue;
    changes.push({id:x.id, before:x.location, after:y.location});
    left.delete(x);
    right.delete(y);
  }
}

const face = (x) => JSON.stringify({ ...x, location: undefined, tail: undefined });
const copies = (rows) => rows.every((x) => face(x) === face(rows[0]));

// Podmiot przeniesiony ze zdania głównego do warunku postawionego na początku: „Klient płaci, gdy odbiera towar.”
// i „Gdy klient odbiera towar, płaci.”. Jedno lub dwa słowa muszą otwierać zdanie główne w jednej wersji
// i warunek w drugiej, a reszta obu zdań zostaje bez zmian.
function movedSubject(x, y) {
  return [[x, y], [y, x]].some(([p, q]) => {
    if (!q.front || p.front || /#/u.test(p.context + q.context)) return false;
    const main = p.context.split(" "), n = main.length - q.context.split(" ").length;
    if (n < 1 || n > 2) return false;
    const subject = main.slice(0, n);
    return subject.every(subjectWord) &&
      main.slice(n).join(" ") === q.context && q.value === subject.join(" ") + " " + p.value;
  });
}

// Czy zdanie przed zdaniem bez podmiotu nazywa tę samą osobę lub rolę („Klienci mają konto. Mogą zmienić limit.”)?
function named(value, source, location) {
  if (!value || typeof source !== "string" || !location?.line) return false;
  const lines = source.replace(/\r\n/gu, "\n").split("\n");
  const at = lines.slice(0, location.line - 1).reduce((n, l) => n + l.length + 1, 0) + (location.column ?? 1) - 1;
  const head = source.replace(/\r\n/gu, "\n").slice(0, at).replace(/[.!?;:\s]+$/u, "");
  const last = head.slice(Math.max(...[".", "!", "?", ";", "\n\n"].map(c => head.lastIndexOf(c))) + 1);
  const words = last.toLowerCase().match(/\p{L}+/gu) ?? [];
  const own = value.toLowerCase().split(/ +/u);
  if (own.every(w => words.includes(w))) return true;
  const role = roles.get(own.join(" "));
  return Boolean(role) && words.some(w => roles.get(w)?.name === role.name);
}

export function compareMeaning(before, after, changes, startsBefore, startsAfter, sources, deadlineKeys, documents, morph) {
  comparePaperwork(before, after, sources, changes);
  compareImpersonal(sources, changes, documents);
  const left = new Set(before),
    right = new Set(after);
  function pair(key, exact = false) {
    const a = index(left, key),
      b = index(right, key);
    for (const [k, rows] of a) {
      const other = b.get(k);
      // Tyle samo kopii tego samego zdania łącz według kolejności. Każda mogła zmienić sens.
      if (!other || (!exact && (rows.length !== 1 || other.length !== 1) && !(rows.length === other.length && copies(rows) && copies(other)))) continue;
      for (let i = 0; i < Math.min(rows.length, other.length); i++) {
        const x = rows[i],
          y = other[i];
        left.delete(x);
        right.delete(y);
        const changedDocument = differentDocuments(x.document, y.document, x.complete && y.complete);
        const changedRecipient = x.recipient !== y.recipient && x.complete && y.complete &&
          paymentBasis.test(x.document) && paymentBasis.test(y.document);
        // „Klient musi podpisać” daje słowo z tekstu, a „klient podpisał” nazwę roli: wielka litera nie zmienia osoby.
        // „Klienci muszą zapłacić” i „Klient musi zapłacić” mówią o tej samej roli, tylko w innej liczbie.
        // Inna płeć („Klientka musi”) zostaje zmianą podmiotu, jak w „Klientka podpisała”.
        const plural = (v, w) => {
          const a = roles.get(v.toLowerCase()), b = roles.get(w.toLowerCase());
          return Boolean(a && b) && a.name === b.name && /N/u.test(a.cases) !== /N/u.test(b.cases);
        };
        const sameValue = x.value === y.value || (x.id === "PODMIOT" && typeof x.value === "string" && typeof y.value === "string" && (x.value.toLowerCase() === y.value.toLowerCase() || plural(x.value, y.value) || sameUnit(x.value, y.value) ||
          (y.implicit !== undefined && named(x.value, sources?.[1], y.location)) || (x.implicit !== undefined && named(y.value, sources?.[0], x.location))));
        if (sameValue && !changedDocument && !changedRecipient) continue;
        const id = x.id;
        // „Poza butami” i „z wyjątkiem butów” wyłączają to samo; przyimek zmienia tylko przypadek.
        // Przy tym samym przyimku inna forma („butem” → „butami”) zostaje zmianą.
        if (id === "WYJATEK" && x.governs !== y.governs && sameStems(String(x.value), String(y.value))) continue;
        if (id === "ZLECENIE") {
          if (x.confirmed || y.confirmed) continue;
          if ((x.passive || y.passive) &&
              !(standalone(x, sources[0]) && standalone(y, sources[1]))) continue;
        }
        // „Podpisz umowę” → „Podpisz aneks”: zmienione słowo wskazuje lista słów, a inną stronę `STRONA`.
        // „Możesz podpisać umowę” → „Możesz podpisać aneks”: to samo słowo pozwolenia, zmianę wskazuje lista słów.
        const sameCount = itemCount(String(x.value)) === itemCount(String(y.value));
        if (id === "TRESC-WYMOGU" && sameItems(String(x.value), String(y.value))) continue;
        if (id === "TRESC-WYMOGU" && sameCount && ((x.order && y.order) || (x.permit && x.permit === y.permit))) continue;
        // Inną czynność porównujemy tylko przy tym samym bezokoliczniku i innym słowie wymogu.
        // „Trzeba wypełnić wniosek” → „trzeba wypełnić skargę”: zmianę wskazuje lista słów.
        if (id === "TRESC-WYMOGU" && (x.loose || y.loose) &&
          ((x.loose === y.loose && sameCount) || x.value.split(" ")[0] !== y.value.split(" ")[0])) continue;
        if (id === "ZAKRES-NEGACJI" && sameLead({ lead: x.value, tail: x.tail }, { lead: y.value, tail: y.tail }, x.context, anchorStem)) continue;
        if (id === "WYJATEK" && [movedDay, movedException].some((f) => f(x.location.frag, y.location.frag) || f(y.location.frag, x.location.frag))) continue;
        if (id === "RELACJA-CZASU" && x.context.startsWith("chwila ")) {
          if (!pointChanged(x.context.slice(7), x.value, y.value)) continue;
        } else if (id === "RELACJA-CZASU" && !["po/przed", "przed/po", "po/przez", "przez/po", "od/do", "do/od"].includes(x.value + "/" + y.value)
          && !(x.lasts && y.lasts && ["przez/przed", "przed/przez"].includes(x.value + "/" + y.value)))
          continue;
        if (
          id === "TRESC-WARUNKU" &&
          logic(x.value).replace(link, "#") === logic(y.value).replace(link, "#") &&
          / (?:i|lub|albo|bądź) /u.test(x.value)
        )
          continue;
        if (id === "TRESC-WARUNKU" && movedSubject(x, y)) continue;
        changes.push({ id, before: x.location, after: y.location });
      }
    }
  }
  if (startsBefore && startsAfter) compareFunctions(startsBefore.byName, startsAfter.byName, left, right, changes, morph,
    [startsBefore.lines, startsAfter.lines], documents);
  if (deadlineKeys?.size) pair(x => deadlineKeys.get(x) ?? x);
  pair((x) => JSON.stringify([x.id, x.context, x.value, x.document, x.recipient]), true);
  // Kilka wymogów w jednym kontekście, np. „trzeba złożyć wniosek” i „podaj adres”: łącz według czynności.
  pair((x) => x.id === "TRESC-WYMOGU" && commonRequirement(x.value) ? JSON.stringify([x.id, x.context, x.value.split(" ")[0]]) : x);
  pair((x) => JSON.stringify([x.id, x.context]));
  // Nie alarmuj po przeniesieniu odwołania razem z opisem lub redakcji otoczenia.
  pair((x) => JSON.stringify([x.id, x.value, x.document, x.recipient]), true);
  // Przy wielu urwanych frazach nie twórz par odbiorców według kolejności.
  // Jeśli po jednej stronie widać tylko zdarzenia, porównaj ich liczebność.
  const receipts = set => [...set].filter(x => x.id === "POCZATEK-TERMINU" && x.value === "otrzymania");
  const a = receipts(left), b = receipts(right);
  if (a.length > 1 && a.length === b.length &&
      ((a.every(x=>x.recipient) && b.every(x=>!x.document)) ||
       (b.every(x=>x.recipient) && a.every(x=>!x.document)))) {
    for (const x of a) left.delete(x);
    for (const y of b) right.delete(y);
  }
  // Po dopasowaniu niezmienionych opisów i podmiotów sprawdź jedną pozostałą
  // parę, jeśli oba słowa otwierają po jednym zdaniu w każdej wersji.
  if (startsBefore && startsAfter) {
    const rest = set => [...set].filter(x=>x.id === "ZAKRES-MOZLIWOSCI");
    const a = rest(left), b = rest(right);
    if (a.length === 1 && b.length === 1 &&
        [a[0], b[0]].every(x=>startsBefore.byName.get(x.value)?.length === 1 && startsAfter.byName.get(x.value)?.length === 1))
      changes.push({id:a[0].id, before:a[0].location, after:b[0].location});
  }
  // Zdanie bez podmiotu łączymy tylko z tą samą czynnością: „Może dojść do awarii” nie ma pary w „Awaria może wystąpić”.
  // Wykonawca przy innym wnioskodawcy („Komisja na wniosek prezesa…” → „Prezes…”) nie ma pary: zmianę zgłasza `WNIOSEK`.
  // Wykonawca obok drugiej roli (`exact`) łączy się tylko z tą samą czynnością: „Klient zawarł umowę z bankiem” i
  // „Bank zawarł umowę z klientem” opisują to samo, a „Uczeń dostał pochwałę od nauczyciela” to strona bierna tej samej pochwały.
  pair((x) => (x.value !== null && x.implicit === undefined && !x.exact && ["POCZATEK-TERMINU", "WYJATEK", "PODMIOT", "KIERUNEK", "ODWOLANIE", "TRESC-WARUNKU"].includes(x.id) ? x.id + (x.request ? " / " + x.request : "") : x));
  for (const [side, items] of [
    ["before", left],
    ["after", right],
  ]) {
    for (const x of items)
      if (["ODWOLANIE", "POCZATEK-TERMINU"].includes(x.id)) {
        const change = { id: x.id, before: null, after: null, [side]: x.location };
        if (x.id === "POCZATEK-TERMINU" && x.value === "otrzymania" && sources)
          receiptPair(change, sources);
        changes.push(change);
      }
  }
}

// Tylko proste, domknięte zdania. Samo „trzeba” nie potwierdza zgodności treści.
export const requirementPattern = ["wymagan", "obowiązkow"].flatMap(stem => [
  `jest +${stem}[aye]`, `${stem}[aye] +jest`, `są +${stem}e`, `${stem}e +są`,
]).join("|");
const requirementMarker = new RegExp(`^(?:trzeba|należy|wymaga się|${requirementPattern})$`, "u");
const operations = new Map([
  ["dołączenie", "dołączyć"], ["złożenie", "złożyć"], ["podpisanie", "podpisać"],
  ["opłacenie", "opłacić"], ["podanie", "podać"], ["wycofanie", "wycofać"],
  ["usunięcie", "usunąć"], ["przekazanie", "przekazać"],
]);
const infinitives = new Set(operations.values());
const objects = new Map([
  ["wniosku", "wniosek"], ["zgłoszenia", "zgłoszenie"], ["składki", "składkę"],
  ["adresu", "adres"], ["kodu", "kod"], ["protokołu", "protokół"],
  ["pisma", "pismo"], ["umowy", "umowę"], ["decyzji", "decyzję"], ["raportu", "raport"],
]);

// Inna czynność („wypełnić”, „wyłączyć”) też ma bezokolicznik. Porównujemy ją tylko z tym samym bezokolicznikiem.
const looseInfinitive = word => !infinitives.has(word) && /^\p{Ll}{2,}ć$/u.test(word);
const isAction = word => infinitives.has(word) || looseInfinitive(word);
export const looseRequirement = content => looseInfinitive(content.split(" ")[0]);

// Treść w postaci „bezokolicznik + przedmiot” da się porównać między „trzeba”, „należy” i „wymagane jest”.
export const commonRequirement = content => isAction(content.split(" ")[0]);
// „Podpisać umowę i aneks”: kilka przedmiotów jednej czynności. „Oraz” znaczy to samo co „i”, a kolejność nie zmienia wymogu.
// „Podpisać umowę lub aneks” to wybór: „albo” i „bądź” zapisujemy jako „lub”. Zmianę samego spójnika pokazuje SPOJNIK,
// a „i” razem z „lub” w jednej liście bywa niejednoznaczne, więc takiej treści nie porównujemy.
const listed = parts => {
  const rest = parts.slice(1).join(" ");
  const links = [...rest.matchAll(/ (i|oraz|lub|albo|bądź) /gu)].map(m => /^(?:i|oraz)$/u.test(m[1]) ? " i " : " lub ");
  if (new Set(links).size > 1) return;
  const items = rest.split(/ (?:i|oraz|lub|albo|bądź) /u);
  if (items.some(x => !x || /^(?:i|oraz|lub|albo|bądź)(?: |$)|(?:^| )(?:i|oraz|lub|albo|bądź)$/u.test(x))) return;
  // „Złożyć wniosek i podać adres”: kilka czynności, każda z własnym przedmiotem. Przy znanej czynności
  // przedmiot bez czynności należy do poprzedniej: „złożyć wniosek i skargę oraz podać adres” to złożyć
  // wniosek, złożyć skargę i podać adres, a „podpisać umowę i aneks” to samo co „podpisać umowę i podpisać aneks”.
  if (infinitives.has(parts[0])) {
    let current = parts[0];
    const actions = [];
    for (const [i, x] of items.entries()) {
      const head = x.split(" ")[0];
      if (i > 0 && infinitives.has(head)) {
        if (!x.includes(" ")) return;
        current = head;
        actions.push(x);
      } else actions.push(current + " " + x);
    }
    return actions.sort().join(links[0] ?? " i ");
  }
  if (items.some(x => infinitives.has(x.split(" ")[0]))) return;
  return parts[0] + " " + items.sort().join(links[0] ?? " i ");
};
// Czynność w środku treści musi stać zaraz po spójniku: „złożyć wniosek i podać adres”.
const strayAction = parts => parts.slice(1).some((w, i) => isAction(w) && !(infinitives.has(w) && /^(?:i|oraz|lub|albo|bądź)$/u.test(parts[i])));
// Liczba przedmiotów: „podpisać umowę” → „podpisać umowę i aneks” zmienia zakres, a lista słów tego nie pokaże.
export const itemCount = content => content.split(/ (?:i|lub) /u).length;
// „Podpisać aneks i umowę” → „podpisać aneks lub umowę”: te same przedmioty, inny spójnik.
const sameItems = (a, b) => a.replace(/ lub /gu, " i ") === b.replace(/ lub /gu, " i ");

export function requirementContent(text, marker) {
  if (text.length > 150 || !requirementMarker.test(marker)) return;
  const sentence = clean(text.replace(/[\p{Zs}\n]/gu, " "));
  if (!/^\p{L}+(?: \p{L}+){1,9}[.!]$/u.test(sentence)) return;
  const words = sentence.slice(0, -1);
  const rest = words.startsWith(marker + " ") ? words.slice(marker.length + 1)
    : words.endsWith(" " + marker) ? words.slice(0, -marker.length - 1) : "";
  if (!rest || /(?:^| )(?:nie|jeśli|gdy|tylko)(?: |$)/u.test(rest)) return;
  const parts = rest.split(" ");
  if (marker === "trzeba" || marker === "należy") {
    if (parts.length < 2) return;
    if (isAction(parts.at(-1))) parts.unshift(parts.pop());
    if (!isAction(parts[0]) || strayAction(parts)) return;
    return listed(parts);
  }
  if (/(?:^| )(?:i|oraz|lub|albo|bądź)(?: |$)/u.test(rest)) return;
  const [action, ...tail] = parts;
  const object = tail.join(" ");
  const infinitive = operations.get(marker === "wymaga się" ? action.replace(/a$/u, "e") : action);
  const target = objects.get(object) ?? (object.startsWith("kopii ") ? "kopię " + object.slice(6) : null);
  if (infinitive && target) return infinitive + " " + target;
  return rest;
}

// „Klient musi podpisać umowę” i „klient ma obowiązek podpisać aneks”: ten sam podmiot, inny przedmiot obowiązku.
// Podmiot wchodzi do kontekstu, więc „umowę musi podpisać klient” nie łączy się z „klient musi podpisać umowę”.
// „Musisz” i „musicie” mówią to samo co „trzeba”, więc ich treść porównujemy z „trzeba” i „należy”.
// Rzeczownik odczasownikowy w dopełniaczu ze znanym przedmiotem: „złożenia wniosku” → „złożyć wniosek”.
// Inny przedmiot albo lista zwracają null: taką treść porównujemy ręcznie.
const genitives = new Map([...operations].map(([noun, verb]) => [noun.replace(/e$/u, "a"), verb]));
const nominalObjects = new Map([...objects, ["skargi", "skargę"], ["faktury", "fakturę"], ["aneksu", "aneks"], ["zgody", "zgodę"]]);
const nominalAction = parts => {
  const verb = genitives.get(parts[0]);
  if (!verb) return null;
  const object = parts.slice(1).join(" ");
  const target = nominalObjects.get(object) ?? (/^kopii \p{Ll}+$/u.test(object) && nominalObjects.has(parts[2]) ? "kopię " + parts[2] : null);
  return target ? [verb, ...target.split(" ")] : null;
};
const obligationMarker = /(?:^| )(mus(?:i|isz|icie|imy|zę|zą)|ma(?:m|sz|my|cie|ją)? obowiązek|jest zobowiązan[aye])(?= )/u;
export function obligationContent(text, marker) {
  if (text.length > 150) return;
  const sentence = clean(text.replace(/[\p{Zs}\n]/gu, " "));
  if (!/^\p{L}+(?: \p{L}+){1,9}[.!]$/u.test(sentence)) return;
  const words = sentence.slice(0, -1), m = words.toLowerCase().match(obligationMarker);
  const kind = m && classes.get(m[1]);
  if (!kind || kind !== classes.get(marker.toLowerCase().replace(/\s+/gu, " "))) return;
  const holder = words.slice(0, m.index).toLowerCase();
  let parts = words.slice(m.index + m[0].length + 1).split(" ");
  if (holder.split(" ").length > 4 || parts.length < 2 || holder.split(" ").some(w => isAction(w)) ||
    /(?:^| )(?:nie|i|lub|albo|oraz|jeśli|jeżeli|gdy|kiedy|tylko)(?: |$)/u.test(holder) ||
    /(?:^| )(?:nie|jeśli|gdy|tylko)(?: |$)/u.test(parts.join(" "))) return;
  // „Jest zobowiązany do złożenia wniosku” i „ma obowiązek złożenia wniosku” to „musi złożyć wniosek”.
  const nominal = /^jest zobowiązan/u.test(m[1]) ? (parts[0] === "do" ? nominalAction(parts.slice(1)) : undefined)
    : /obowiązek$/u.test(m[1]) && genitives.has(parts[0]) ? nominalAction(parts) : undefined;
  if (nominal === null) return;
  if (nominal) parts = nominal;
  if (isAction(parts.at(-1))) parts.unshift(parts.pop());
  if (!isAction(parts[0]) || strayAction(parts)) return;
  const content = listed(parts);
  if (!content) return;
  const shared = !holder && ["musisz", "musicie"].includes(kind);
  return { content, context: shared ? "wymóg" : `wymóg:${kind}:${holder}` };
}

// „Możesz podpisać umowę” i „można podpisać aneks”: to samo pozwolenie, inny przedmiot. Formy bez podmiotu
// („można”, „wolno”, „możesz”, „masz prawo”) mają wspólny kontekst. „Klient może” i „klient ma prawo” mają kontekst
// z podmiotem, jak „klient musi”. Pozwolenie nie łączy się z wymogiem: zmianę siły pokazuje MODALNOSC.
const permissions = new Map([
  ...["można", "wolno", "możesz", "możecie", "masz prawo", "macie prawo"].map(w => [w, ""]),
  ["może", "może"], ["ma prawo", "może"], ["mogą", "mogą"], ["mają prawo", "mogą"],
]);
const permissionMarker = /(?:^| )(można|wolno|może(?:sz|cie)?|mogą|ma(?:sz|cie|ją)? prawo)(?= )/u;
export function permissionContent(text, marker) {
  if (text.length > 150) return;
  const key = marker.toLowerCase().replace(/\s+/gu, " ");
  if (!permissions.has(key)) return;
  const sentence = clean(text.replace(/[\p{Zs}\n]/gu, " "));
  if (!/^\p{L}+(?: \p{L}+){1,9}[.!]$/u.test(sentence)) return;
  const words = sentence.slice(0, -1), m = words.toLowerCase().match(permissionMarker);
  if (!m || m[1] !== key) return;
  const holder = words.slice(0, m.index).toLowerCase(), parts = words.slice(m.index + m[0].length + 1).split(" ");
  const kind = permissions.get(key);
  // Dłuższa reszta, np. „w każdym momencie”, częściej zmienia się bez zmiany treści.
  if ((!kind && holder) || holder.split(" ").length > 4 || parts.length < 2 || parts.length > 4 || holder.split(" ").some(w => isAction(w)) ||
    /(?:^| )(?:nie|i|lub|albo|oraz|jeśli|jeżeli|gdy|kiedy|tylko)(?: |$)/u.test(holder) ||
    /(?:^| )(?:nie|jeśli|gdy|tylko)(?: |$)/u.test(parts.join(" "))) return;
  if (isAction(parts.at(-1))) parts.unshift(parts.pop());
  if (!isAction(parts[0]) || strayAction(parts)) return;
  const content = listed(parts);
  if (!content) return;
  return { content, context: kind ? `pozwolenie:${kind}:${holder}` : "pozwolenie", permit: key };
}

// „Podpisz umowę” mówi to samo co „trzeba podpisać umowę”, więc treść polecenia porównujemy z „trzeba” i „należy”.
// Tylko czynności z listy operacji, jak przy „trzeba”: inne czasowniki w poleceniach redaktor często zamienia na bliskoznaczne.
const orders = new Map([
  ["dołącz", "dołączyć"], ["złóż", "złożyć"], ["podpisz", "podpisać"], ["opłać", "opłacić"],
  ["podaj", "podać"], ["wycofaj", "wycofać"], ["usuń", "usunąć"], ["przekaż", "przekazać"],
].flatMap(([form, verb]) => [[form, verb], [form + "cie", verb]]));
export function orderContent(text) {
  if (text.length > 150) return;
  const sentence = clean(text.replace(/[\p{Zs}\n]/gu, " "));
  if (!/^\p{L}+(?: \p{L}+){1,9}[.!]$/u.test(sentence)) return;
  const parts = sentence.slice(0, -1).split(" ");
  const verb = w => orders.get(w.toLowerCase());
  // „Umowę podpisz”: wielka litera należała do początku zdania, nie do przedmiotu.
  if (!verb(parts[0]) && verb(parts.at(-1)))
    parts.unshift(parts.pop()), parts[1] = parts[1].replace(/^\p{Lu}(?!\p{Lu})/u, c => c.toLowerCase());
  // „Złóż wniosek i podaj adres”: polecenie po spójniku też zamieniamy na bezokolicznik.
  const action = [verb(parts[0]), ...parts.slice(1).map((w, i) => /^(?:i|oraz|lub|albo|bądź)$/u.test(parts[i]) && verb(w) || w)];
  const rest = action.slice(1);
  if (!action[0] || rest.some((w, i) => verb(w) || infinitives.has(w.toLowerCase()) && !/^(?:i|oraz|lub|albo|bądź)$/u.test(action[i])) ||
    /(?:^| )(?:nie|jeśli|gdy|tylko)(?: |$)/iu.test(rest.join(" "))) return;
  return listed(action);
}

const orderObjects = new Map([
  ...objects,
  ["projektu", "projekt"], ["regulaminu", "regulamin"], ["materiałów", "materiały"],
  ["kontroli", "kontrolę"], ["badań", "badania"], ["pomiarów", "pomiary"],
  ["pomiarów hałasu", "pomiary hałasu"], ["instalacji", "instalację"],
  ["elewacji", "elewację"], ["kanału", "kanał"], ["dachu", "dach"],
  ["usterki", "usterkę"], ["opinii", "opinię"], ["pism", "pisma"], ["mapy", "mapę"],
]);
const completedObjects = new Set(orderObjects.values());

const commissions = new Map([
  ["opracowanie", "opracowano"], ["przygotowanie", "przygotowano"],
  ["wykonanie", "wykonano"], ["przeprowadzenie", "przeprowadzono"],
  ["sprawdzenie", "sprawdzono"], ["sporządzenie", "sporządzono"],
  ["usunięcie", "usunięto"], ["odnowienie", "odnowiono"],
  ["naprawę", "naprawiono"], ["oczyszczenie", "oczyszczono"],
  ["wysyłkę", "wysłano"], ["aktualizację", "zaktualizowano"],
]);
const completed = new Set(commissions.values());

const plannedWork = new Map([
  ["naprawy dachu", "naprawiono dach"],
  ["odnowienia elewacji", "odnowiono elewację"],
  ["wykonania pomiarów hałasu", "wykonano pomiary hałasu"],
  ["aktualizacji mapy", "zaktualizowano mapę"],
  ["przeprowadzenia kontroli", "przeprowadzono kontrolę"],
  ["oczyszczenia kanału", "oczyszczono kanał"],
  ["naprawy instalacji", "naprawiono instalację"],
  ["wysyłki materiałów", "wysłano materiały"],
]);

// Pełne formy z przedmiotem. Samo „został” nie identyfikuje czynności.
const passiveResults = new Map([
  ["elewacja została odnowiona", "odnowiono elewację"],
  ["pomiary hałasu zostały wykonane", "wykonano pomiary hałasu"],
  ["kanał został oczyszczony", "oczyszczono kanał"],
  ["regulamin został opracowany", "opracowano regulamin"],
  ["projekt został przygotowany", "przygotowano projekt"],
  ["opinia została sporządzona", "sporządzono opinię"],
  ["dach został odnowiony", "odnowiono dach"],
  ["adres został sprawdzony", "sprawdzono adres"],
  ["kod został usunięty", "usunięto kod"],
  ["badania zostały wykonane", "wykonano badania"],
  ["mapa została zaktualizowana", "zaktualizowano mapę"],
  ["materiały zostały wysłane", "wysłano materiały"],
  ["elewacja została oczyszczona", "oczyszczono elewację"],
  ["instalacja została naprawiona", "naprawiono instalację"],
  ["kontrola została przeprowadzona", "przeprowadzono kontrolę"],
  ["protokół został sporządzony", "sporządzono protokół"],
  ["dach został naprawiony", "naprawiono dach"],
  ["raport został sporządzony", "sporządzono raport"],
  ["projekt został wykonany", "wykonano projekt"],
  ["usterka została usunięta", "usunięto usterkę"],
  ["umowa została przygotowana", "przygotowano umowę"],
]);

// W dłuższym opisie kolejne zdanie może potwierdzać wynik innymi słowami.
function standalone(item, source) {
  if (source.length > 240) return false;
  const text = unwrapped(source), frag = unwrapped(item.location.frag);
  if (text === frag) return true;
  return item.value && text.startsWith(frag) &&
    /^\s+(?:Zlecenie (?:odwołano|anulowano)|(?:Odwołano|Anulowano) zlecenie)\.$/u.test(text.slice(frag.length));
}

const approvalForms = new Map([
  ["planu", "plan"], ["harmonogramu", "harmonogram"], ["projektu", "projekt"],
  ["raportu", "raport"], ["aneksu", "aneks"], ["protokołu", "protokół"],
]);
const editorialTargets = new Map([...objects,...approvalForms,
  ["wyników","wyniki"], ["danych","dane"], ["ofert","oferty"], ["wniosków","wnioski"],
  ["dokumentów","dokumenty"], ["załączników","załączniki"], ["raportów","raporty"],
  ["zgłoszeń","zgłoszenia"], ["umów","umowy"], ["projektów","projekty"],
]);
const editorialNames = new Set(editorialTargets.values());
const approvalNames = new Set(approvalForms.values());

function paperwork(sentence, location) {
  const match = sentence.match(/^(?:(?:przyjęto|złożono|rozpatrzono) wniosek o zatwierdzenie|zatwierdzono|przyjęto) (\p{L}+)((?: \p{L}+){0,5})$/u);
  if (!match) return;
  const request = sentence.includes(" wniosek o ");
  const name = request ? approvalForms.get(match[1]) : match[1];
  if (!approvalNames.has(name) || / (?:lub|i|oraz|ale|albo|nie|czy|tylko|jeśli|gdy|to|jego|jej|ich)(?: |$)/u.test(match[2])) return;
  if (!request && sentence.startsWith("przyjęto ") && name !== "harmonogram") return;
  const work = name === "plan" || name === "harmonogram" ? plannedWork.get(match[2].trim()) : null;
  const subject = request || sentence.startsWith("zatwierdzono ") ? name + match[2] : null;
  return { id:"DOKUMENT", context:sentence, value:true, work, subject, request, location };
}

function commission(text, location, list) {
  const sentence = clean(text.slice(0,-1));
  const document = paperwork(sentence, location);
  if (document) {
    list.push(document);
    return;
  }
  const confirmed = sentence.startsWith("potwierdzono, że ");
  const clause = confirmed ? sentence.slice("potwierdzono, że ".length) : sentence;
  const passive = passiveResults.get(clause);
  const words = (passive ?? clause).split(" ");
  const ordered = words[0] === "zlecono";
  let action, object;
  if (ordered) {
    if (confirmed) return;
    action = commissions.get(words[1]);
    if (!action) return;
    object = orderObjects.get(words.slice(2).join(" "));
  } else {
    if (completed.has(words[0])) action = words.shift();
    else if (completed.has(words.at(-1))) action = words.pop();
    else return;
    object = words.join(" ");
    if (!completedObjects.has(object)) return;
  }
  if (object) list.push({ id: "ZLECENIE", context: action + " " + object, value: ordered, location, passive: !!passive, confirmed });
}

// Po zamianie kolejności etapów lista dat może wyglądać dokładnie tak samo.
function timedWork(source, items) {
  if (source.length > 420 || items.length !== 2 ||
      !items.every(x => ["DATA","TERMIN","GODZINA"].includes(x.id))) return;
  const text = source.replace(/\r\n/gu,"\n");
  if (/\t|^ {4}/mu.test(text)) return;
  const parts = sentencesOf(text);
  if (parts.length !== 2 || parts[0].start || text.slice(parts[1].end).trim()) return;
  const stages = [];
  for (const [i,{start,end}] of parts.entries()) {
    const frag = text.slice(start,end).trim();
    if (!frag.endsWith(".") || /  \n|\n.*\n/u.test(frag)) return;
    const prefix = text.slice(0,end-frag.length).split("\n");
    const location = {line:prefix.length, column:[...prefix.at(-1)].length+1, frag};
    if (frag.includes("\n")) location.endLine = location.line+1;
    const stamp = items[i];
    const normalize = s => clean(s.replace(/[\p{Zs}\n]/gu," "));
    let sentence = normalize(frag.slice(0,-1));
    let time = normalize(stamp.location.frag);
    if (stamp.id === "GODZINA") {
      sentence = sentence.replace(/(?:^| )o (?:godz\.|godzinie) /u, " o ").trim();
      time = "o "+time;
    }
    if (/^(?:poniedziałek|wtorek|środę|czwartek|piątek|sobotę|niedzielę)$/u.test(time))
      time = (time === "wtorek" ? "we " : "w ")+time;
    if (sentence.startsWith(time+" ")) sentence = sentence.slice(time.length+1);
    else if (sentence.endsWith(" "+time)) sentence = sentence.slice(0,-time.length-1);
    else return;
    sentence = sentence.replace(/^((?:plan|harmonogram) .+) (zatwierdzono|przyjęto)$/u, "$2 $1");
    const entries = [];
    commission(sentence+".", location, entries);
    const entry = entries[0];
    if (!entry || entry.confirmed) return;
    stages.push({ ...entry, stamp });
  }
  const plan = stages.find(x=>x.value);
  const done = stages.find(x=>!x.value);
  if (!plan || !done || (plan.work ?? plan.context) !== done.context) return;
  return [plan,done];
}

// W krótkich regulaminach to samo polecenie może mieć inny termin dla każdej grupy.
function recipientSections(text, items, places, meanings) {
  // Drugi wiersz należy do tej samej podstawy terminu tylko po odczytaniu całej frazy.
  const joined = new Set(meanings.filter(x => x.id === "POCZATEK-TERMINU" && x.complete &&
    x.document && x.location.endLine === x.location.line + 1).map(x => x.location.line));
  const lines = text.split("\n"), rows = [];
  for (let i=0; i<lines.length; i++) {
    if (!lines[i].trim()) continue;
    const start = i;
    let line = lines[i];
    if (joined.has(i+1) && (!places || (places[i]?.paragraph && places[i].paragraph === places[i+1]?.paragraph)))
      line += "\n" + lines[++i];
    rows.push({line:line.trimEnd(),i:start});
  }
  if (rows.length < 2 * items.length || rows.length > 3 * items.length) return;
  const heading = row => {
    if (!row) return;
    if (places) {
      const depth = places[row.i]?.headingLevel;
      if (depth) return {depth,label:row.line};
    } else {
      const match = row.line.match(/^(#{1,6}) (.+)$/u);
      if (match) return {depth:match[1].length,label:match[2]};
    }
  };
  const location = /^(?:Galeria|Czytelnia|Wypożyczalnia|Biblioteka|Sala \p{Lu}|(?:Filia|Oddział) (?:w |we )?\p{Lu}[\p{Ll}-]{1,39})$/u;
  const nested = rows.length > 2 * items.length;
  const parents = new Set(), labels = new Set(), sections = [];
  let level, parent = "", index = 0;
  for (const item of items) {
    let title = heading(rows[index++]);
    if (!title) return;
    if (nested && location.test(title.label)) {
      parent = clean(title.label);
      if (parents.has(parent) || (level && title.depth !== level-1)) return;
      parents.add(parent);
      level = title.depth+1;
      title = heading(rows[index++]);
    }
    if (!title || (nested && !parent) || (level && title.depth !== level)) return;
    level = title.depth;
    if (!/^(?:Dla \p{L}[\p{L} -]{0,58}\p{L}|Najemca|Wynajmujący|Pracownicy|Wolontariusze|Uczniowie|Rodzice|Nauczyciele)$/u.test(title.label)) return;
    const body = rows[index++];
    if (!body || heading(body) || body.i+1 !== item.location.line) return;
    const scope = [level,parent,clean(title.label)];
    const key = JSON.stringify(scope);
    if (labels.has(key)) return;
    labels.add(key);
    sections.push({scope,frag:body.line.trim()});
  }
  if (index === rows.length) return sections;
}

function timedInstructions(source, items, places, meanings) {
  if (items.length < 2 || items.length > 12 || source.length > 2400 || items.some(x => x.id !== "MIARA")) return;
  const text = source.replace(/\r\n/gu, "\n");
  const parts = recipientSections(text,items,places,meanings) ?? sentencesOf(text).map(({start,end}) =>
    ({scope:"",frag:text.slice(start,end).trim()}));
  if (parts.length !== items.length) return;
  const instructions = new Map();
  for (const [i, { scope, frag }] of parts.entries()) {
    if (/  \n|\n.*\n|\n\s*\p{Lu}/u.test(frag)) return;
    const sentence = frag.replace(/[\p{Zs}\n]+/gu, " ");
    const match = sentence.match(/^(\p{Lu}[\p{Ll} -]{2,80}) w ciągu (\d{1,5} (?:dni|dzień)) (od (?:dnia )?(?:otrzymania|doręczenia|złożenia|przekazania|wpływu) [\p{L} -]{2,90})\.$/u);
    if (!match || /(?:^| )(?:potem|następnie|wcześniej|najpierw|jeśli|gdy|albo|lub|i|oraz|tylko|tego|jego|jej|ich|go|ją|to|ten|tę|je|mu|im)(?: |$)/iu.test(sentence)) return;
    const [, action, limit, basis] = match;
    if (items[i].location.frag.replace(/[\p{Zs}\n]+/gu, " ") !== limit) return;
    // Przy znanej grupie i czynności można niezależnie porównać obie części terminu.
    const start = scope && meanings.find(x => x.id === "POCZATEK-TERMINU" && x.complete && x.document
      && x.location.line === items[i].location.line && x.location.frag.replace(/[\p{Zs}\n]+/gu, " ") === basis);
    const key = JSON.stringify([scope,action,start ? null : basis]);
    if (instructions.has(key)) return;
    instructions.set(key, {item:items[i],start});
  }
  return instructions;
}

export function compareDeadlines(sources, remaining, changes, documents, meanings) {
  const [a,b] = sources.map((text,i) => timedInstructions(text,remaining[i],documents[i]?.lines,meanings[i]));
  if (!a || !b || a.size !== b.size || [...a.keys()].some(key => !b.has(key))) return;
  const keys = new Map();
  for (const [key,{item,start}] of a) {
    const other = b.get(key);
    if (item.key !== other.item.key) changes.push({id:"MIARA",before:item.location,after:other.item.location});
    if (start) keys.set(start,key).set(other.start,key);
  }
  return keys;
}

export function compareWorkTimes(sources, remaining, changes) {
  const [a,b] = sources.map((s,i)=>timedWork(s,remaining[i]));
  if (!a || !b || a[0].id !== b[0].id || a[0].context !== b[0].context) return false;
  for (const [i,stage] of a.entries()) {
    const other = b[i];
    if (stage.stamp.id !== other.stamp.id || stage.stamp.key !== other.stamp.key)
      changes.push({id:"TERMIN-ETAPU",before:stage.location,after:other.location});
  }
  return true;
}

const classes = new Map();
for (const words of [
  ["jeśli", "jeżeli", "gdy", "kiedy", "jak", "w razie", "w przypadku", "o ile", "pod warunkiem że", "pod warunkiem, że"],
  ["nawet jeśli", "nawet jeżeli", "nawet gdy", "nawet kiedy", "nawet w razie", "nawet w przypadku"],
  ["tylko", "wyłącznie", "jedynie", "zaledwie", "ledwie", "ledwo", "raptem"],
  ["musi", "ma obowiązek", "ma obowiązku", "jest zobowiązany", "jest zobowiązana", "jest zobowiązane"],
  ["muszą", "mają obowiązek"],
  ["musisz", "masz obowiązek"],
  ["muszę", "mam obowiązek"],
  ["musimy", "mamy obowiązek"],
  ["musicie", "macie obowiązek"],
  ["pozwala", "umożliwia", "daje możliwość"],
  ["pozwalają", "umożliwiają", "dają możliwość"],
  ["może", "ma prawo", "ma prawa"],
  ["mogą", "mają prawo"],
  ["bezzwłocznie", "niezwłocznie", "bez zbędnej zwłoki"],
  ["najpóźniej", "nie później niż"],
  ["najwcześniej", "nie wcześniej niż"],
  ["z wyjątkiem", "oprócz", "z wyłączeniem", "poza"],
])
  for (const word of words) classes.set(word, words[0]);

// „Ostatnie 3 lata” i „ostatnich 3 lat”, „pełne 3 lata” i „pełnych 3 lat” to ten sam okres.
// Przymiotnik zostaje w kluczu: „kolejne 3 lata” to inny okres.
// „Po pierwszych 3 miesiącach” mówi o czasie po okresie, więc miejscownik i narzędnik liczą się osobno.
const describedDuration = (key, form) => {
  const whole = /^(cał|pełn)\p{L}*:(\d+):(\p{L}+)$/u.exec(key ?? "");
  const [, base, stem = ""] = whole ? [, whole[2] + whole[3], "~" + whole[1]] : /^(.*?)(~\p{L}+)?$/u.exec(key ?? "");
  if (stem && /(?:ach|ami)$/u.test(form)) return key + "~po";
  const value = duration(base);
  return value && value + stem;
};

export function possibleParaphrase({ id, before, after }, keys) {
  if (!before || !after) return false;
  const form = loc => clean(loc.frag.replace(/[\p{Zs}\t\n]/gu, " "));
  const a = form(before), b = form(after);
  if (id === "MIARA") {
    const old = describedDuration(keys.get(before), a);
    return !!old && old === describedDuration(keys.get(after), b);
  }
  // „Trzeba podpisać umowę” i „Należy podpisać aneks” mają ten sam wymóg. Zmianę treści zgłasza TRESC-WYMOGU.
  if (id === "MODALNOSC" && keys.get(before)?.startsWith("wymóg:"))
    return keys.get(before) === keys.get(after) ||
      [before, after].every(x => keys.get(x)?.startsWith("wymóg:") && commonRequirement(keys.get(x).slice(6)));
  if (id === "TRESC-WARUNKU") return logic(a) === logic(b);
  // „Niezwłocznie” i „natychmiast” to w prawie różne terminy. „Od razu” i „jak najszybciej” zastępują oba.
  // Klucz łączy „najszybciej, jak się da” z „jak najszybciej”.
  const soon = [keys.get(before) ?? a, keys.get(after) ?? b];
  if (id === "TERMIN" && soon.some((x) => /^(?:od razu|jak najszybciej)$/u.test(x)))
    return soon.every((x) => /^(?:od razu|jak najszybciej|natychmiast|(?:nie|bez)zwłocznie|bez zbędnej zwłoki)$/u.test(x));
  return ["MODALNOSC", "WARUNEK", "GRANICA", "TERMIN"].includes(id) && classes.has(a) && classes.get(a) === classes.get(b);
}

// W krótkich, płaskich wyliczeniach porównuj treść punktu, nie jego numer.
// Powtarzające się ograniczenia i różne zestawy pozycji nie wyznaczają pary.
const bullet = /^( {0,3})([-*+•]|\d{1,4}[.)]|\p{L}\))\p{Zs}+(.+)$/u;
const listMarker = "(tylko wtedy,? gdy|nawet,? (?:wtedy,? )?(?:jeśli|jeżeli|gdy|kiedy)|nawet w (?:razie|przypadku)|chyba że|jeśli|jeżeli|gdy|o ile|pod warunkiem,? że|w razie|w przypadku|z wyjątkiem|z wyłączeniem|oprócz)";
const restriction = new RegExp("(?:^|,? +)" + listMarker + " +([^,;:]+)$", "iu");
const introductory = new RegExp("^" + listMarker + " +([^,;:]+), +(.+)$", "iu");

function continues(previous, next) {
  if (previous.length === 1) return previous === next;
  if (previous.at(-1) !== next.at(-1)) return false;
  const a = previous.slice(0,-1), b = next.slice(0,-1);
  if (/^\d/u.test(a)) return Number(b) === Number(a) + 1;
  return b.codePointAt(0) === a.codePointAt(0) + 1;
}

// Wcięte dopowiedzenie przed następnym punktem. Po ostatnim punkcie
// zastrzeżenie może dotyczyć całego wyliczenia.
function continuedRestriction(lines, rows, j, item, plain, visible) {
  const head = lines[j], tail = lines[j+1];
  const next = lines[rows[j+2]?.trim() ? j+2 : j+3]?.match(bullet);
  if (!tail || !next || next[1] !== item[1] || !continues(item[2],next[2])) return;
  if (head.length + tail.length > 300 || /(?: {2}|\\)$/u.test(head) ||
      /[.;:!?]$/u.test(head.trimEnd()) || !/[,;]$/u.test(tail.trimEnd())) return;
  const indent = head.length - item[3].length;
  if (!tail.startsWith(" ".repeat(indent)) || !/^\p{Ll}/u.test(visible(tail).slice(indent)) ||
      /[.!?|\t\uFFFC]/u.test(tail)) return;
  const clause = plain(tail);
  const match = clause.match(restriction);
  if (match?.index !== 0 || !/\p{L}/u.test(match[2])) return;
  return clause;
}

const ordinals = ["pierwszej", "drugiej", "trzeciej", "czwartej", "piątej"];
const ordinalReference = /^(?:(?:ten )?(?:wymóg|warunek|wyjątek|rabat)|(?:ta )?(?:zasada|opłata|korekta)|(?:to )?ograniczenie) dotyczy (?:tylko|wyłącznie|jedynie) (\p{L}+) pozycji z powyższej listy\.$/iu;

const numberedDocument = /^((?:aneks|deklaracja|dokument|oświadczenie|pismo|porozumienie|protokół|raport|umowa|wniosek|zaświadczenie) nr) (?:(\p{Lu}{1,8})[-‐‑])?(\d{1,12}(?:\/\d{1,6})?)$/u;

const priorityTitle = /^(?:ranking(?: (?:ofert|projektów|wniosków))?|kolejność (?:rozpatrywania|realizacji|obsługi|wykonywania)(?: (?:ofert|projektów|wniosków|zadań|spraw|zgłoszeń|zamówień))?|w kolejności od (?:najpilniejsz|najważniejsz)(?:ego|ej|ych)):$/iu;

// „Pierwszej pozycji” wskazuje treść, którą można przenieść razem z odwołaniem.
// Wymagaj jednego wykazu od początku i jednego wyraźnego odwołania po nim.
function ordinalScope({lines, rows, extra}, markdown, glossary) {
  const hints = extra.get("ZAKRES-TYLKO");
  if (rows.length > 18 || (hints ? hints.length !== 1 : !markdown)) return;
  const visible = s => markdown ? unmarkStyle(s, glossary)?.text ?? s : s;
  const entries = [];
  for (const [i,raw] of rows.entries()) {
    if (!raw.trim()) continue;
    if (entries.length && i - entries.at(-1).line > 1) return;
    if (raw !== lines[i] || raw.length > 240 || /[|\t\uFFFC]|^ {3}/u.test(raw)) return;
    entries.push({line:i+1, column:raw.search(/\S/u)+1, frag:raw.trim()});
  }
  if (entries.length < 4) return;
  const header = visible(entries.shift().frag);
  if (!/^\p{Lu}[\p{L} ]+:$/u.test(header)) return;
  const reference = entries.pop();
  const ref = visible(reference.frag);
  if (hints ? reference.line !== hints[0].location.line : ref === reference.frag) return;
  const parts = ref.split(/(?<=\.) +/u);
  const statement = parts.pop();
  if (!parts.length && !bullet.test(entries.at(-1).frag)) parts.push(entries.pop().frag);
  if (parts.length > 1 || (parts.length && !/^\p{Lu}[\p{L} ]+\.$/u.test(parts[0]))) return;
  const match = statement.match(ordinalReference);
  if (!match) return;
  const index = ordinals.indexOf(match[1].toLowerCase());
  if (index < 0 || index >= entries.length || entries.length < 2 || entries.length > 5) return;
  const names = [];
  const seen = new Set();
  let previous, documents;
  for (const entry of entries) {
    const item = entry.frag.match(bullet);
    if (!item || entry.column !== entries[0].column) return;
    const [, , marker, text] = item;
    if (entry === entries.at(-1) ? !text.endsWith(".") : !/[,;]$/u.test(text)) return;
    if (previous ? !continues(previous,marker) : !/^(?:1[.)]|a\)|[-+*•])$/u.test(marker)) return;
    previous = marker;
    const name = visible(text).slice(0,-1);
    const numbered = numberedDocument.test(name);
    documents ??= numbered;
    if (numbered !== documents) return;
    if (!numbered && !/^\p{L}+(?:[ -]\p{L}+){0,4}$/u.test(name)) return;
    const key = clean(name).replace(/[‐‑]/gu, "-");
    if (seen.has(key) || restriction.test(name) ||
        /(?:^| )(?:i|albo|lub|oraz|ani|bądź|bez|poza)(?: |$)/iu.test(name)) return;
    seen.add(key);
    names.push(name);
  }
  const context = JSON.stringify([header, parts, statement.replace(" "+match[1]+" ", " # ")]);
  const ranked = priorityTitle.test(header);
  if (!ranked && documents && /^(?:ranking |kolejność (?:rozpatrywania|realizacji|obsługi|wykonywania) |w kolejności od )/iu.test(header)) return;
  return {context, reference, entry:entries[index], name:names[index], ranked, entries, names, documents};
}

// Pozostałe pozycje muszą się zgadzać niezależnie od kolejności.
function changedSeries(a, b, changes) {
  if (!a.documents || !b.documents) return;
  const missing = (x,y) => x.names.filter(name => !y.names.includes(name));
  const from = missing(a,b), to = missing(b,a);
  if (from.length !== 1 || to.length !== 1) return;
  const [,noun,series,number] = from[0].match(numberedDocument);
  const [,other,otherSeries,otherNumber] = to[0].match(numberedDocument);
  if (noun !== other || number !== otherNumber || series === otherSeries) return;
  changes.push({id:"OZNACZENIE-DOKUMENTU",
    before:a.entries[a.names.indexOf(from[0])], after:b.entries[b.names.indexOf(to[0])]});
}

export function compareOrdinalScope(first,second,changes,markdown = [],glossary) {
  const a = ordinalScope(first, markdown[0], glossary);
  if (!a) return false;
  const b = ordinalScope(second, markdown[1], glossary);
  if (!b || a.context !== b.context || a.names.length !== b.names.length) return false;
  if (a.names.some(name => !b.names.includes(name))) {
    changedSeries(a,b,changes);
    return false;
  }
  // Odwołanie może nadal wskazywać ten sam wpis mimo zmiany pierwszeństwa.
  if (a.ranked) {
    const moved = a.names.findIndex((name,i) => name !== b.names[i]);
    if (moved >= 0) changes.push({
      id:"KOLEJNOSC-WYKAZU", before:a.entries[moved], after:b.entries[moved],
    });
  }
  if (a.name !== b.name) changes.push({
    id:"ZAKRES-WYLICZENIA", before:a.reference, after:b.reference,
    previousBefore:a.entry, previousAfter:b.entry,
  });
  return [a.reference.line, b.reference.line];
}

function listScopes({ lines, rows }, markdown, glossary) {
  const exact = new Map(), related = new Map();
  const visible = s => markdown ? unmarkStyle(s, glossary)?.text ?? s : s;
  const plain = s => clean(visible(s).normalize("NFC").replace(/\p{Zs}/gu, " ")).replace(/[.,;:]+$/u, "");
  for (let i = 0; i < lines.length; i++) {
    const header = lines[i];
    if (header.length > 300 || !header.trimEnd().endsWith(":") || /[|\t\uFFFC]/u.test(header)) continue;
    const items = [];
    let indent, scope, previous, last;
    let title = plain(header);
    const lead = title.match(introductory);
    const end = title.match(restriction);
    if (lead && end || end?.index === 0) continue;
    const clause = lead ?? end;
    if (clause) {
      scope = { clause: [clause[1],clause[2]], target: null, row: i };
      title = lead ? lead[3] : title.slice(0,end.index).trim();
    }
    let valid = true;
    for (let j = i + 1; j < lines.length; j++) {
      // Pusta maska kodu lub cytatu nie jest odstępem między punktami.
      const gap = !rows[j].trim();
      if (gap && ++j === lines.length) break;
      const row = lines[j];
      const m = row.match(bullet);
      if (!m) break;
      if (gap && previous && !continues(previous,m[2])) break;
      previous = m[2];
      indent ??= m[1];
      if (items.length >= 40 || m[1] !== indent || row.length > 300 || /[|\t\uFFFC]/u.test(row)) {
        valid = false;
        break;
      }
      let value = plain(m[3]);
      const start = j;
      const continuation = continuedRestriction(lines, rows, j, m, plain, visible);
      if (continuation) {
        if (value.match(restriction)) {
          valid = false;
          break;
        }
        value += " " + continuation;
        j++;
      }
      const tail = value.match(restriction);
      if (tail) {
        if (scope || !tail.index) {
          valid = false;
          break;
        }
        value = value.slice(0,tail.index).trim();
        scope = { clause: [tail[1],tail[2]], target: value, row: start, last: j };
      }
      items.push(value);
      last = j;
    }
    if (!valid || !scope || items.length < 2 || new Set(items).size !== items.length) continue;
    const [marker, content] = scope.clause;
    const key = JSON.stringify([title,items.sort(),marker,content]);
    const family = JSON.stringify([title,items,classes.get(marker) ?? marker.replace(",",""),content]);
    const line = lines[scope.row];
    const location = { line: scope.row + 1, column: line.search(/\S/u) + 1, frag: line.trim() };
    if (scope.last > scope.row) {
      location.endLine = scope.last + 1;
      location.frag = rows.slice(scope.row, scope.last + 1).join("\n").trim();
    }
    const entry = { target: scope.target, location, family, start:i, last };
    if (!exact.has(key)) exact.set(key, []);
    exact.get(key).push(entry);
    related.set(family, related.has(family) ? null : entry);
  }
  return { exact, related };
}

// Przy powtórzeniu wymagaj całych, płaskich zestawień tych samych ofert.
function offerLists({rows}, entries, places) {
  if (entries.length > 12) return;
  const offers = new Map(), names = new Set();
  let next = 0, level;
  for (const entry of entries) {
    while (next < entry.start && !rows[next].trim()) next++;
    const title = rows[next].trimEnd();
    const match = places ? null : title.match(/^(#{1,6}) (.+)$/u);
    const depth = places?.[next]?.headingLevel ?? match?.[1].length;
    const name = (match ? match[2] : title).normalize("NFC").replace(/ +/g, " ");
    if (!depth || (level && level !== depth) || !offerName.test(name) || names.has(clean(name))) return;
    if (next + 1 !== entry.start && !(next + 2 === entry.start && !rows[next+1].trim())) return;
    if (places) {
      for (let i = entry.start; i <= entry.last; i++) if (places[i]?.headingLevel) return;
    }
    level = depth;
    names.add(clean(name));
    offers.set(name, entry);
    next = entry.last+1;
  }
  if (rows.slice(next).some(row=>row.trim())) return;
  return {level, offers};
}

export function compareListScopes(left, right, changes, sources = [], markdown = [], glossary) {
  const a = listScopes(left, markdown[0], glossary);
  if (!a.exact.size) return;
  const b = listScopes(right, markdown[1], glossary);
  function compare(x, y) {
    if (y && x.target !== y.target)
      changes.push({id:"ZAKRES-WYLICZENIA", before:x.location, after:y.location});
  }
  for (const [key, entries] of a.exact) {
    const matches = b.exact.get(key);
    if (entries.length > 1) {
      if (matches?.length !== entries.length || a.exact.size !== 1 || b.exact.size !== 1) continue;
      const from = offerLists(left, entries, sources[0]?.lines);
      const to = offerLists(right, matches, sources[1]?.lines);
      if (!from || !to || from.level !== to.level) continue;
      if ([...from.offers.keys()].some(name=>!to.offers.has(name))) continue;
      for (const [name, x] of from.offers) compare(x, to.offers.get(name));
      // Przy zmianie kolejności ofert wspólny wiersz może pochodzić z innego pakietu.
      const onlyClauses = (doc, lists) => {
        const words = doc.items.filter(x => x.id === "WARUNEK");
        return words.length === lists.length && words.every(({location, key}, i) =>
          key === words[0].key && location.line === lists[i].location.line);
      };
      return onlyClauses(left, entries) && onlyClauses(right, matches);
    }
    const [x] = entries;
    // Zmieniony zwrot porównuj tylko przy jednym kandydacie po obu stronach.
    if (!matches) compare(x, a.related.get(x.family) && b.related.get(x.family));
    else if (matches.length === 1) compare(x, matches[0]);
  }
}
