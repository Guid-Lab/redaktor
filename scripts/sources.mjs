// Źródło opinii: „według producenta”, „zdaniem biegłego”, „świadek twierdzi, że”, „moim zdaniem”.
// Bez źródła opinia albo relacja staje się faktem, a inna osoba to inne źródło.
import { anchorStem } from "./meaning.mjs";

const edge = "(?![\\p{L}\\d])", start = "(?<![\\p{L}\\d])";
// Odstęp obejmuje przejście do następnego wiersza, ale nie pusty wiersz między akapitami.
const gap = "(?:[\\p{Zs}\\t]+|[\\p{Zs}\\t]*\\n[\\p{Zs}\\t]*(?!\\n))";
const word = "[\\p{L}\\d][\\p{L}\\d.-]*[\\p{L}\\d]|\\p{L}";
const opinion = "opini[iąę]|ocen(?:ie|y|ą)|przekonani[ue]|mniemani[ue]|odczuciu|zdaniem";

// Orzeczenia relacji i opinii w trzeciej osobie. „Informuje, że” pomijamy, bo tak nadawca pisze o sobie.
const said = "twierdz(?:i|ą)|twierdzi(?:ł[aoy]?|eli)|utrzymuj[eą]|utrzymywa(?:ł[aoy]?|li)|uważa(?:ją|ł[aoy]?|li)?|sądz(?:i|ą)|sądzi(?:ł[aoy]?|li)|" +
  "zapewnia(?:ją|ł[aoy]?|li)?|zapewni(?:ł[aoy]?|li)|deklaruj[eą]|deklarowa(?:ł[aoy]?|li)|zadeklarowa(?:ł[aoy]?|li)|podaj[eą]|poda(?:ł[aoy]?|li)|podawa(?:ł[aoy]?|li)|" +
  "poinformowa(?:ł[aoy]?|li)|oświadcz(?:a|ają|ył[aoy]?|yli)|zezna(?:ł[aoy]?|li|je|ją)|zeznawa(?:ł[aoy]?|li)|szacuj[eą]|oszacowa(?:ł[aoy]?|li)|podejrzewa(?:ją|ł[aoy]?|li)?|" +
  "przypuszcza(?:ją|ł[aoy]?|li)?|zarzuca(?:ją|ł[aoy]?|li)?|zarzuci(?:ł[aoy]?|li)|uzna(?:ł[aoy]?|li|je|ją)|ocenia(?:ją|ł[aoy]?|li)?|oceni(?:ł[aoy]?|li)|przekonuj[eą]|przekonywa(?:ł[aoy]?|li)|" +
  "podkreśla(?:ją|ł[aoy]?|li)?|podkreśli(?:ł[aoy]?|li)|przyzna(?:je|ją|ł[aoy]?|li)|tłumacz(?:y|ą|ył[aoy]?|yli)|wyjaśnia(?:ją|ł[aoy]?|li)?|wyjaśni(?:ł[aoy]?|li)|" +
  "mówi(?:ą|ł[aoy]?|li)?|powiedzia(?:ł[aoy]?)|powiedzieli|pisz[eą]|pisa(?:ł[aoy]?|li)|napisa(?:ł[aoy]?|li)|stwierdz(?:a|ają|ił[aoy]?|ili)|doda(?:je|ją|ł[aoy]?|li)|" +
  "zaznacz(?:a|ają|ył[aoy]?|yli)|zauważ(?:a|ają|ył[aoy]?|yli)|relacjonuj[eą]|relacjonowa(?:ł[aoy]?|li)|donos(?:i|ą)|donios(?:ł[aoy]?)|donieśli|prognozuj[eą]|przewiduj[eą]|sugeruj[eą]|" +
  "myśl(?:i|ą)|wierz(?:y|ą)|obawia(?:ją)?|skarż(?:y|ą|ył[aoy]?|yli)|alarmuj[eą]|ostrzega(?:ją|ł[aoy]?|li)?";
// Czasowniki, które przedstawiają treść jako sprawdzony fakt.
const proven = "udowodni(?:ł[aoy]?|li)|dowi(?:ódł|odł[aoy])|dowiedli|dowodz(?:i|ą)|wykaza(?:ł[aoy]?|li)|wykazuj[eą]|potwierdzi(?:ł[aoy]?|li)|potwierdza(?:ją|ł[aoy]?|li)?";
const mine = "uważam|sądzę|myślę|twierdzę|przypuszczam|podejrzewam|jestem" + gap + "(?:zdania|przekonan[ya]|pewi?en|pewna)|wydaje" + gap + "mi" + gap + "się|mam" + gap + "wrażenie";
const ours = "uważamy|sądzimy|myślimy|twierdzimy|przypuszczamy|podejrzewamy|jesteśmy" + gap + "(?:zdania|przekonan[ie])";

// „Według instrukcji” i „według alfabetu” podają podstawę czynności, nie autora opinii, więc lista jest zamknięta.
export const people = new RegExp("^(?:klien[tc]|producen[tc]|pacjen[tc]|konsumen[tc]|studen[tc]|konkuren[tc]|prezyden[tc]|oponen[tc]|asysten[tc]|agen[tc]|respond?en[tc]|" +
  "auto(?:r[aóo]|rki)|inwesto|audyto|kurato|prokurato|senato|redakto|doktor|profeso|dyrekto|inspekto|operato|administrato|rekto|lekto|minist[er]|inżynie|szef|prezes|członk|" +
  "rzeczni|kierowni|prawni|świadk|urzędni|pracowni|przeciwni|zwolenni|polity[kc]|kryty[kc]|techni[kc]|mechani[kc]|ratowni|uczestni|użytkowni|czytelni|najemc|dłużni|pełnomocni|" +
  "\\p{L}{2,}(?:ciel(?:a|i|e|ka|ki|ek)?|[wdrżl]c[ay]|[wdrżl]ców|[wdrżl]czyni|log(?:a|ów|dzy)?|ist[ay]|istów|iści|yst[ay]|ystów|iatr[ay]?|iatrów)$|" +
  "lekar|pisar|dziennikar|gospodar|bada[cw]|znaw|bieg(?:łego|łej|łych)|sędzi|sąd(?:u|ów)|świad|ekspert|adwoka|radc|psycholo|architek|księgow|najem|właściciel|" +
  "pow(?:oda|ódki)|pozwan|oskarżon|obwinion|poszkodowan|pokrzywdzon|podejrzan|badan(?:ych|ego|ej)|ankietowan|zainteresowan|wnioskodawc|skarżąc|zarządu|rządu|rady|komisji|policji|prokuratury|" +
  "straży|gminy|starost|kuratori|dewelop|wojewod|burmistr|wójt|marszał|sanepidu|parafii|szkoły|przychodni|schroniska|klubu|sejmu|senatu|parlamentu|wojska|urzędu|ministerstwa|resortu|firmy|spółki|banku|szpitala|instytutu|uczelni|związku|związków|fundacji|stowarzyszenia|agencji|redakcji|gazety|dziennika|portalu|mediów|prasy|" +
  "komitetu|partii|opozycji|spółdzielni|wspólnoty|sąsiad|mieszkań|kole(?:gi|gów|żan)|żony|męża|matki|ojca|syna|córki|brata|siostry|rodzic|dziec|szefostwa|kobiet|mężczyz|ludzi|ofiar|" +
  "przewodnicząc|nadawcy|odbiorcy|strony|stron|zamawiając|wykonawc|kierowc|sprzedając|kupując|wynajmując|naukow|specjalist|analityk|ekonomist|uczonych|kierując)", "u");
// Raport i badania są źródłem, ale przedstawiają ustalenia: „według badań” i „badania wykazały” znaczą to samo.
export const reports = /^(?:rapor[tc]|badani(?:a|e|u|em)$|badań$|badaniach$|badaniami$|dan(?:e|ych|ymi)$|statystyk|szacunk|szacunek|prognoz|sondaż|ankiet|ekspertyz|opini|zezna|relacj|doniesie|informacj|źród|analiz|protoko?[łó]|notatk|artykuł|autopsj|sekcj|wywiad)/u;
const pronouns = { mnie: "ja", mną: "ja", nas: "my", niego: "", niej: "", nich: "", ciebie: "ty", was: "wy", pana: "ty", pani: "ty", państwa: "wy" };
const owners = [[/^m(?:oim|ojej|ojego|ym|ej)$/u, "ja"], [/^nasz(?:ym|ej|ego)$/u, "my"], [/^(?:twoim|twojej|twym|twej)$/u, "ty"], [/^wasz(?:ym|ej)$/u, "wy"], [/^(?:jego|jej|ich|swoim|swojej|własn\p{L}+)$/u, ""]];
// Dokument albo program nie ma opinii: „regulamin podaje, że” opisuje jego treść.
const documents = /^(?:regulamin|ustaw|umow|przepis|kodeks|norm|instrukcj|rozporządzeni|konstytucj|paragraf|artykuł|punkt|system|program|aplikacj|urządzen|komunikat|ekran|licznik|serwer|formularz)/u;
// „Według umowy klient płaci”: „umowy” to rzeczownik, a nie określenie następnego wyrazu.
const basis = /^(?:umow|ustaw|norm|ofert|kart|list[ayę]$|taryf|polis|map|uchwał|dyrektyw|specyfikacj|klauzul|procedur|wytyczn|zalece|wskazów)/u;
export const loose = new Set(("ten ta to ci te tego tej tych tą temu tym nasz nasza nasi nasze naszego naszej naszych wasz wasza wasi waszego waszej waszych mój moja mojego mojej jego jej ich swój swojego " +
  "sam sama sami samego samej pan pani panu państwo pana państwa on ona ono oni one który która które którzy kto kto? ktoś również także też już jednak natomiast zaś więc dlatego ponadto dodatkowo " +
  "i a oraz ale lecz że iż bo gdy kiedy jeśli jeżeli jak nie się nawet tylko zresztą stale ciągle wciąż nadal stanowczo wyraźnie teraz dziś wczoraj wtedy potem następnie najpierw " +
  "wszyscy niektórzy część wielu większość jeden jedna drugi druga inni inny inna").split(" "));
const relational = new Set("w we z ze na do od o u po przed pod nad przy dla wobec podczas przez bez za".split(" "));
const descriptive = /(?:[nwkgłtzs]y|[sc]ki|ni|[sc]ka|[sc]cy|[nw]a|ne|we|[sc]kie|ego|ej|ych|ich|ów)$/u;

const before = "(?:^|(?<=[.!?;:,()„”\"\\n–—•|]))[\\p{Zs}\\t]*((?:(?:" + word + ")" + gap + "){0,7})";
const that = "(?:" + gap + "(?:" + word + ")){0,4}," + gap + "?(?:że|iż|jakoby|by|aby|żeby)" + edge;
const noun = "[„«\"]?((?:(?:" + word + ")" + gap + "?){1,5})";
const patterns = [
  ["own", new RegExp(start + "(" + mine + "|" + ours + ")(?=[,.\\p{Zs}\\n]|$)", "giu")],
  ["owner", new RegExp(start + "(?:(?:według|podług|wedle)" + gap + "(mnie|nas|niego|niej|nich|ciebie|was|pana|pani|państwa)|(?:we?" + gap + ")?(" + word + ")" + gap + "(?:" + opinion + "))" + edge, "giu")],
  ["holder", new RegExp(start + "(?:według|wedle|zdaniem|we?" + gap + "(?:" + opinion + "))" + gap + noun, "giu")],
  ["holder", new RegExp(start + "jak" + gap + "(?:" + "się" + gap + ")?(?:" + said + "|" + proven + "|informuj[eą]|wynika" + gap + "ze?|wskazuj[eą]|pokazuj[eą])" + gap + noun, "giu")],
  ["unnamed", new RegExp(start + "jak" + gap + "sam[aio]?" + gap + "(?:" + said + ")" + edge, "giu")],
  ["holder", new RegExp("(?<=[,–—”\"-][\\p{Zs}\\n]*)(?:" + said + ")" + gap + noun, "giu")],
  ["found", new RegExp(start + "ze?" + gap + noun + "wynika(?:ło)?" + that, "giu")],
  ["found", new RegExp(start + "we?" + gap + noun + "(?:podano|napisano|wskazano|stwierdzono|czytamy)" + that, "giu")],
  ["impersonal", new RegExp(start + "(?:wydaje|mówi|uważa|przypuszcza|podejrzewa|twierdzi|szacuje)" + gap + "się" + that, "giu")],
  ["subject", new RegExp(before + "(" + said + "|" + proven + "|informuj[eą](?=" + gap + "|,)|wskazuj[eą]|pokazuj[eą]|pokaza(?:ł[aoy]|li))" + that, "giu")],
];
// Ustalenie nazwane rzeczownikiem: „badanie wykazało spadek sprzedaży”, „z raportu wynika wzrost kosztów”.
const shown = "wskazuj[eą]|wskaza(?:ł[aoy]?|li)|pokazuj[eą]|pokaza(?:ł[aoy]?|li)|ujawni(?:a|ają|ł[aoy]?|li)";
patterns.push(
  ["result", new RegExp(start + "ze?" + gap + noun + "wynika(?:ł[aoy]?|ją)?" + gap + "(?=[\\p{L}\\d])", "giu")],
  ["nominal", new RegExp(before + "(" + proven + "|" + shown + ")" + gap + "(na" + gap + ")?(?=[\\p{L}\\d])", "giu")],
);
// Kontrola i pomiar też coś ustalają, ale „według kontroli” nie podaje autora opinii.
const findings = /^(?:kontrol|audyt|pomiar|test(?:y|ów|u)?$|wynik|przegląd|inspekcj|oględzin|obserwacj|eksperyment|symulacj)/u;
const authors = /^(?:autor(?:zy|ka|ki)?|badacze|naukowcy|eksperci|analitycy|specjaliści|ekonomiści)$/u;
const fact = new RegExp("^(?:" + proven + ")$", "iu");
const shows = /^(?:informuj|wskazuj|pokaz)/iu;
const hint = new RegExp("według|podług|wedle|zdani|opini|oceni|przekonani|mniemani|odczuciu|wynika|wydaje|wrażenie|(?:że|iż|jakoby|jak)(?!\\p{L})|" + start + "(?:" + said + "|" + proven + "|wskaz(?:uj[eą]|a(?:ł[aoy]?|li))|pokaz(?:uj[eą]|a(?:ł[aoy]?|li))|ujawni(?:a|ają|ł[aoy]?|li))" + edge, "iu");
const notOpinion = /^(?:przed|pod|z|ze|za|nad|między|jednym|każdym|pełnym|tym|tamtym|ostatnim|pierwszym|drugim|następnym|poprzednim|krótkim|kolejnym)$/iu;

// Podstawa wyrazu bez końcówki i bez wymiany głosek: „lekarza” i „lekarz”, „świadka” i „świadek”, „sądu” i „sąd”.
export function stem(text) {
  const bare = text.toLowerCase().replace(/(?:ami|ach|owie|owi|iem|em|ów|om|ego|emu|ych|ymi|ym|ej|[aąeęioóuy])$/u, "");
  const base = bare.length > 2 ? bare : anchorStem(text.toLowerCase());
  return base.replace(/ó/gu, "o").replace(/ą/gu, "ę").replace(/ń/gu, "n").replace(/i?e([kcł])$/u, "$1").replace(/[ćc]$/u, "k").replace(/ś/gu, "s").replace(/([^i])i$/u, "$1").slice(0, 6);
}
export const split = (text) => text.match(/[\p{L}\d][\p{L}\d.-]*/gu)?.map(x => x.replace(/[.-]+$/u, "")) ?? [];
const proper = (text) => /^\p{Lu}/u.test(text);

// Nazwa źródła: pierwszy rzeczownik, poprzedzające go określenie i nazwisko albo nazwa własna.
function holder(words, following) {
  while (words.length && loose.has(words[0].toLowerCase())) words = words.slice(1);
  if (!words.length) return null;
  let take = 1;
  // „Kowalskiej” to nazwisko, a nie określenie następnego wyrazu.
  while (take < Math.min(3, words.length) && (!proper(words[take - 1]) || proper(words[take])) && descriptive.test(words[take - 1]) &&
    !people.test(words[take - 1].toLowerCase()) && !basis.test(words[take - 1].toLowerCase())) take++;
  const names = words.slice(0, take);
  for (const x of words.slice(take)) if (proper(x)) names.push(x); else if (following) break;
  return names;
}

// Autor raportu lub badań: „raport NIK”, „badania producenta”. Określenie „najnowsze badania” go nie wskazuje.
const short = /^\p{Lu}{2,}$/u;
function holders(words, names) {
  const at = words.indexOf(names[0]), found = [];
  for (const x of words.slice(at)) {
    if (reports.test(x.toLowerCase()) && !proper(x)) continue;
    if (/^\p{Lu}/u.test(x) ? !reports.test(x.toLowerCase()) : people.test(x.toLowerCase())) { found.push(short.test(x) ? x : stem(x)); if (!proper(x)) break; }
    else if (found.length || !names.includes(x)) break;
  }
  return found;
}

function read(text) {
  const list = [], taken = [];
  if (!hint.test(text)) return list;
  for (const [kind, rx] of patterns) for (const m of text.matchAll(rx)) {
    let names = null, key = "", sure = false, proof = false, owned = [], at = m.index, size = m[0].length, nominal = false, around = [], act = "";
    if (kind === "own") key = /my(?!\p{L})|^jesteśmy/iu.test(m[1]) ? "my" : "ja";
    else if (kind === "owner") {
      const owner = owners.find(([r]) => r.test((m[2] ?? "").toLowerCase()));
      if (m[1]) key = pronouns[m[1].toLowerCase()];
      else if (owner) key = owner[1];
      else continue;
      if (key === "ty" && m[1] && /^\p{Zs}*\p{L}/u.test(text.slice(at + size))) continue;
    } else if (kind === "impersonal") key = "?";
    else if (kind === "unnamed") key = "";
    else if (kind === "holder" || kind === "found" || kind === "result") {
      const words = split(m[1]), lead = text.slice(Math.max(0, at - 30), at), prior = lead.match(/(\p{L}+)\p{Zs}*$/u)?.[1];
      if (/^zdaniem/iu.test(m[0]) && prior && notOpinion.test(prior)) continue;
      // „Zdaniem „Gazety”” podaje autora, a „zastąp zdaniem „Plan może się zmienić”” cytuje zdanie.
      const quoted = m[0].search(/[„«"]/u);
      if (quoted >= 0 && !/^.[^”»"\s]+(?:\s+[^”»"\s]+){0,2}[”»"]/u.test(text.slice(at + quoted, at + quoted + 80))) continue;
      names = holder(words, true);
      if (!names) { if (kind === "found") continue; } else {
        const known = names.some(x => people.test(x.toLowerCase()) || reports.test(x.toLowerCase()) || (proper(x) && !/^(?:Art|Ust|Pkt|Par)$/u.test(x)));
        // „Jak twierdzi zarząd” zawsze podaje autora, „według planu” już nie.
        if (!known && !(/^jak/iu.test(m[0]) && !documents.test(names[0].toLowerCase()))) continue;
        sure = names.some(x => reports.test(x.toLowerCase()));
        if (sure) owned = holders(words, names);
      }
      if (kind === "result") {
        if (!sure || names.some(x => documents.test(x.toLowerCase()))) continue;
        nominal = true;
      }
      // Zakres zgłoszenia kończy się na nazwie źródła.
      // „Firma dodaje wykonawcę” ma dopełnienie, a nie autora wypowiedzi.
      if (!/^(?:według|wedle|zdaniem|we?|jak|ze?)(?!\p{L})/iu.test(m[0]) && /[ęą]$/u.test(names?.[0] ?? "")) continue;
      const last = names?.at(-1);
      // W „z raportu wynika, że” nazwa stoi w środku dopasowania, a nie na końcu.
      const stop = last ? m[0].indexOf(last, kind === "holder" ? m[0].length - m[1].length : m[0].indexOf(m[1])) : -1;
      if (stop >= 0) size = stop + last.length;
    } else {
      const words = split(m[1]), verb = m[2];
      act = stem(verb);
      if (/^się$/iu.test(split(m[0].slice(m[0].indexOf(verb) + verb.length))[0] ?? "") && !/^(?:skarż|obawia)/iu.test(verb)) continue;
      let own = words.filter((x, i) => !loose.has(x.toLowerCase()) || i === words.length);
      if (own.length && relational.has(own[0].toLowerCase())) own = own.slice(2).filter(x => !relational.has(x.toLowerCase())).slice(-2);
      names = holder(own, false);
      sure = Boolean(names?.some(x => reports.test(x.toLowerCase())));
      if (kind === "nominal") {
        // „Wyniki badań wykazały spadek”: źródłem jest badanie, a nie pierwszy wyraz.
        const basis = own.find(x => (!proper(x) || x === own[0]) && (reports.test(x.toLowerCase()) || findings.test(x.toLowerCase())));
        if (!sure && basis) { names = [basis, ...own.slice(own.indexOf(basis) + 1).filter(proper)]; sure = true; }
        // „Autorzy wskazują na wzrost cen” podaje ich ustalenie, „świadek wskazał sprawcę” już nie.
        if (!sure && !(m[3] && /^wskaz/iu.test(verb) && names?.some(x => people.test(x.toLowerCase()) || authors.test(x.toLowerCase())))) continue;
        nominal = true;
        around = own.filter(x => x.length > 3).map(stem);
      }
      if (sure) owned = holders(own, names);
      if (shows.test(verb) && !sure && !nominal) continue;
      if (names?.some(x => documents.test(x.toLowerCase()))) continue;
      proof = fact.test(verb);
      if (proof && !sure) {
        // „To nie dowodzi, że” pilnuje alarm NEGACJA.
        if (/^nie$/iu.test(words.at(-1) ?? "")) continue;
        key = "!";
      }
      at += m[0].search(/\S/u);
      size = m[0].indexOf(verb, m[1].length) + verb.length - (at - m.index);
    }
    if (taken.some(x => at < x.stop && x.at < at + size)) continue;
    taken.push({ at, stop: at + size });
    list.push({ at, size, key, sure, proof, owned, nominal, around, act, names: names?.map(stem) ?? [] });
  }
  return list.sort((a, b) => a.at - b.at);
}

export const alike = (a, b) => a.length >= 3 && b.length >= 3 ? a.startsWith(b) || b.startsWith(a) : a === b;
// Puste źródło („twierdzi, że”, „jego zdaniem”) pasuje do każdej nazwanej osoby, ale nie do „moim zdaniem”.
function same(a, b) {
  // „Według raportu NIK” i „według raportu GUS” mówią o dwóch raportach. Skrót pasuje do pełnej nazwy.
  if (a.owned?.length && b.owned?.length && !a.owned.some(x => b.owned.some(y => short.test(x) !== short.test(y) || alike(x, y)))) return false;
  if (a.key || b.key) return a.key === b.key && (a.key !== "!" || !a.names.length || !b.names.length || a.names.some(x => b.names.some(y => alike(x, y))));
  return !a.names.length || !b.names.length || a.names.some(x => b.names.some(y => alike(x, y)));
}
const near = /(?<!\p{L})(?:opini|zdani|s?twierdz|uważa|ocen|relacj|zezna|zarzu[ct]|skarż|skarg|mówi|powiedz|pisa|pisz|poda[jłwn]|zapewni|zgłosi|zgłasza|oświadcz|deklar|szac|podejrz|przypuszcz|przekona|informac|poinform|przyzna|wskaz|uzna|sugeru|donos|doni[eo]|wyjaśn|tłumacz|stanowisk|wątpliw|obaw|podkreśl|cytat|cytuj|zapowi|opis|ogłos|oznajm|jako +(?:błęd|wad)|słow)/iu;
// „Na podstawie badań stwierdzono wzrost” podaje to samo źródło co „według badań”.
const grounds = /(?<!\p{L})(?:(?:na\s+podstawie|w\s+świetle|w\s+oparciu\s+o|zgodnie\s+ze?)(?!\p{L}))/iu;
const firm = new RegExp("(?<!(?<!\\p{L})nie\\s+)" + start + "(?:" + proven + ")" + edge, "iu");
// „Uważa się, że metoda jest skuteczna” i „metodę uważa się za skuteczną”.
const general = /(?<!\p{L})(?:(?:wydaje|mówi|uważa|przypuszcza|podejrzewa|twierdzi|szacuje|uznaje)\s+się|się\s+(?:wydaje|mówi|uważa|przypuszcza|podejrzewa|twierdzi|szacuje|uznaje))(?!\p{L})/iu;
// Inny zapis źródła: „opinia klienta jest taka”, „klient zgłosił błąd”.
function mentioned(source, stems) {
  return source.names.length > 0 && stems.some(x => source.names.some(y => alike(x, y)));
}
export const sentence = /[^.!?\n]+(?:[.!?](?!\p{Zs}|\n|$)[^.!?\n]*|\n(?!\n)[^.!?\n]*)*/gu;
export function location(text, { at, size }) {
  const from = text.lastIndexOf("\n", at - 1) + 1;
  let line = 1;
  for (let i = text.indexOf("\n"); i >= 0 && i < at; i = text.indexOf("\n", i + 1)) line++;
  return { line, column: [...text.slice(at ? from : 0, at)].length + 1, frag: text.slice(at, at + size).split("\n")[0].trimEnd() };
}
// Treść przypisana źródłu: wyrazy aż do następnego źródła lub końca zdania, a gdy ich brak, wyrazy przed nim.
export function content(text, list, i) {
  const from = list[i].at + list[i].size, rest = text.slice(from, list[i + 1]?.at ?? text.length).split(/[.!?](?=\s|$)|\n\n/u)[0];
  const words = split(rest).filter(x => x.length > 3).map(stem);
  return words.length ? words : split(text.slice(list[i - 1] ? list[i - 1].at + list[i - 1].size : 0, list[i].at)).filter(x => x.length > 3).map(stem);
}

export function compareSources(rows, changes) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => hint.test(x))) return;
  const both = texts.map(read);
  if (!both[0].length && !both[1].length) return;
  const free = both.map(x => [...x]), pairs = [];
  // Najpierw źródła z tą samą nazwą, potem źródła bez nazwy.
  for (const named of [true, false]) for (const x of [...free[0]]) {
    const y = free[1].find(z => same(x, z) && (!named || (x.names.length > 0) === (z.names.length > 0)));
    if (!y) continue;
    free[0].splice(free[0].indexOf(x), 1);
    free[1].splice(free[1].indexOf(y), 1);
    pairs.push([x, y]);
  }
  if (!free[0].length && !free[1].length && pairs.length < 2) return;
  const sentences = texts.map(x => x.match(sentence) ?? []);
  const told = sentences.map(x => [...new Set(x.filter(y => near.test(y)).flatMap(split).map(stem))]);
  const based = sentences.map(x => [...new Set(x.filter(y => grounds.test(y)).flatMap(split).map(stem))]);
  // „Badanie wykazało spadek” i „badanie wykazało, że sprzedaż spadła”.
  const stated = sentences.map(x => x.filter(y => firm.test(y)).map(y => split(y).map(stem)));
  const every = texts.map(x => [...new Set(split(x).map(stem))]);
  const spoken = texts.map(x => split(x).map(stem));
  const left = free.map((list, i) => list.filter(x => {
    // „Analiza wykazała błędy” i „w analizie znaleźliśmy błędy”: źródło zostało w tekście.
    // Tak samo „opinia biegłego potwierdziła” i „biegły potwierdził”.
    if (x.nominal && (mentioned(x, every[1 - i]) || x.around.some(y => every[1 - i].some(z => alike(y, z))))) return false;
    if (x.sure && x.key !== "!" && mentioned(x, based[1 - i])) return false;
    if (x.proof && stated[1 - i].some(y => mentioned(x, y))) return false;
    // „Świadek twierdzi” i „świadek udowodnił”: ta sama osoba, ale inna pewność.
    if (free[1 - i].some(y => (x.key === "!") !== (y.key === "!") && mentioned(x, y.names))) return true;
    if (x.key === "?" && general.test(texts[1 - i])) return false;
    // „Przyznał się do winy” i „przyznał, że jest winny”: ten sam mówiący, a czasownik wypowiedzi został w tekście poza innym źródłem.
    if (x.act && !x.names.length && !x.key && spoken[1 - i].filter(y => y === x.act).length > both[1 - i].filter(y => y.act === x.act).length) return false;
    if (mentioned(x, told[1 - i])) {
      // To samo źródło nadal jest w tekście. Mniej wskazań przy mniejszej liczbie zdań to ich połączenie.
      const kept = both[1 - i].some(y => same(x, y));
      if (!kept || sentences[1 - i].length < sentences[i].length) return false;
    }
    return !(both[1 - i].some(y => same(x, y)) && sentences[1 - i].length < sentences[i].length);
  }));
  const count = Math.max(left[0].length, left[1].length);
  for (let i = 0; i < count; i++)
    changes.push({ id: "ZRODLO", before: left[0][i] ? location(texts[0], left[0][i]) : null, after: left[1][i] ? location(texts[1], left[1][i]) : null });
  // Te same dwa źródła z zamienioną treścią: „według A wzrosła, według B spadła”.
  if (count || pairs.length < 2 || pairs.length > 40) return;
  const words = pairs.map(([x, y]) => [content(texts[0], both[0], both[0].indexOf(x)), content(texts[1], both[1], both[1].indexOf(y))]);
  const shared = (a, b) => a.filter(x => b.includes(x)).length;
  for (let i = 0; i < pairs.length; i++) for (let j = i + 1; j < pairs.length; j++) {
    if (same(pairs[i][0], pairs[j][0])) continue;
    const straight = shared(words[i][0], words[i][1]) + shared(words[j][0], words[j][1]);
    const crossed = shared(words[i][0], words[j][1]) + shared(words[j][0], words[i][1]);
    if (crossed <= straight) continue;
    changes.push({ id: "ZRODLO", before: location(texts[0], pairs[i][0]), after: location(texts[1], pairs[i][1]) });
    return;
  }
}
