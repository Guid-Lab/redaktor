// Strony umowy, role i grupy osób: „zgoda Zamawiającego” i „zgoda Wykonawcy”, „dla dzieci” i „dla dorosłych”.
// Rolę można odmienić, przestawić, pominąć i zastąpić bliskim określeniem. Inna rola to inny fakt.
import { location } from "./sources.mjs";
import { partner, read } from "./names.mjs";
import { mutual } from "./opposites.mjs";

// Końcówki z przypadkiem: mała litera to liczba pojedyncza, wielka to mnoga.
const women = "ka:n ki:gNA kę:a ką:i ce:dl ek:GA kom:D kami:I kach:L";
const kinds = {
  // wykonawca
  ca: "ca:n cy:gdlN cę:a cą:i co:v ców:GA com:D cami:I cach:L czyni:ngdl czynię:a czynią:i czynie:NA czyń:G",
  // pracownik
  k: "k:n ka:ga kowi:d kiem:i ku:l cy:N ków:GA kom:D kami:I kach:L czka:n czki:gNA czkę:a czką:i czce:dl czek:GA czkom:D czkami:I czkach:L",
  // klient
  t: "t:n ta:ga towi:d tem:i cie:l ci:N tów:GA tom:D tami:I tach:L tka:n tki:gNA tkę:a tką:i tce:dl tek:GA tkom:D tkami:I tkach:L",
  // operator
  r: "r:n ra:ga rowi:d rem:i rze:l rzy:N rowie:N rów:GA rom:D rami:I rach:L " + women.replace(/(?<=^| )/gu, "r"),
  // nauczyciel, lekarz, rodzic
  l: ":n a:ga owi:d em:i u:l e:N i:GA y:GA ów:GA om:D ami:I ach:L " + women,
  // zamawiający
  y: "y:nN a:n ego:ga emu:d ym:il ych:GAL ymi:I ej:gdl ą:ai e:NA",
  // artysta, kobieta
  sta: "sta:n sty:gNA ście:dl stę:a stą:i ści:N stów:GA stom:D stami:I stach:L stka:n stki:gNA stkę:a stką:i stce:dl stek:GA stkom:D stkami:I stkach:L",
};
export const roles = new Map();
const add = (name, forms) => {
  for (const item of forms.trim().split(/\s+/u)) {
    const [form, cases] = item.split(":");
    if (!roles.has(form)) roles.set(form, { name, cases });
  }
};
const family = (kind, names) => {
  for (const item of names.trim().split(/\s+/u)) {
    const [name, alias] = item.split("=");
    const stem = { ca: 2, k: 1, t: 1, r: 1, l: 0, y: 1, sta: 3 }[kind];
    add(alias ?? name, kinds[kind].split(" ").map((x) => name.slice(0, name.length - stem) + x).join(" "));
  }
};
family("ca", `wykonawca podwykonawca zleceniodawca zleceniobiorca usługodawca usługobiorca sprzedawca nabywca zbywca najemca dzierżawca pracodawca licencjodawca licencjobiorca pożyczkodawca pożyczkobiorca kredytodawca kredytobiorca
  leasingodawca leasingobiorca sprawca spadkodawca spadkobierca mocodawca przedsiębiorca dostawca odbiorca nadawca wnioskodawca grantodawca grantobiorca zarządca wykładowca wychowawca kierowca wydawca radca krwiodawca zwycięzca`);
family("k", `dłużnik pełnomocnik pracownik użytkownik uczestnik przewoźnik płatnik podatnik ratownik kierownik czytelnik urzędnik zawodnik rolnik wspólnik komornik współpracownik=pracownik rzecznik ogrodnik budownik robotnik naukownik`);
family("t", `klient konsument producent abonent adresat beneficjent emeryt prelegent projektant pacjent student absolwent kandydat policjant adwokat architekt asystent konsultant dyrygent agent emitent kontrahent kursant laureat subskrybent`);
family("r", `importer dystrybutor prokurator kurier spedytor operator administrator moderator organizator sponsor inwestor dyrektor senior junior autor redaktor senator rektor inspektor trener inżynier lektor reżyser kontroler pasażer premier minister doktor windykator lokator`);
family("l", `ubezpieczyciel wierzyciel poręczyciel oskarżyciel właściciel nauczyciel lekarz pielęgniarz notariusz wolontariusz dziennikarz rodzic opiekun tłumacz akcjonariusz żołnierz piekarz kucharz burmistrz sekretarz weterynarz rzemieślnik posiadacz słuchacz gracz obywatel`);
family("y", `zamawiający kupujący sprzedający zbywający=zbywca wynajmujący wydzierżawiający zlecający=zleceniodawca ubezpieczony ubezpieczający poszkodowany obdarowany pozwany oskarżony biegły dorosły podwładny przełożony radny zatrudniony=pracownik kredytowany=kredytobiorca małoletni=dziecko niepełnoletni=dziecko wypożyczający zgłaszający zwiedzający odwiedzający głosujący`);
family("sta", "rencista stażysta rowerzysta dentysta programista specjalista turysta ekonomista artysta maszynista");
add("ubezpieczony", "ubezpieczeni:N"); add("poszkodowany", "poszkodowani:N"); add("obdarowany", "obdarowani:N"); add("pozwany", "pozwani:N"); add("oskarżony", "oskarżeni:N"); add("pracownik", "zatrudnieni:N"); add("dorosły", "dorośli:N"); add("przełożony", "przełożeni:N"); add("radny", "radni:N"); add("podwładny", "podwładni:N");
add("burmistrz", "burmistrzowie:N"); add("żołnierz", "żołnierzy:GA"); add("właściciel", "właścicieli:GA właścicielka:n"); add("opiekun", "opiekunowie:N opiekunie:l opiekunce:dl opiekunek:GA"); add("tłumacz", "tłumaczka:n"); add("lekarz", "lekarce:dl lekarek:GA lekarka:n lekarki:gNA lekarkę:a lekarką:i");
add("pielęgniarz", "pielęgniarka:n pielęgniarki:gNA pielęgniarkę:a pielęgniarką:i pielęgniarce:dl pielęgniarek:GA pielęgniarkom:D pielęgniarkami:I pielęgniarkach:L");
add("rodzic", "rodziciel:n rodzicielka:n rodziców:GA");
add("księgowy", "księgowy:n księgowa:n księgowego:ga księgowej:gdl księgowemu:d księgową:ai księgowych:GAL księgowi:N");
add("darczyńca", "darczyńca:n darczyńcy:gdlN darczyńcę:a darczyńcą:i darczyńców:GA darczyńcom:D darczyńcami:I darczyńcach:L");
add("prezes", "prezes:n prezesa:ga prezesowi:d prezesem:i prezesie:l prezesi:N prezesów:GA prezeska:n prezeski:g prezeskę:a prezeską:i");
add("sędzia", "sędzia:n sędziego:ga sędziemu:d sędzią:ai sędzią:i sędziowie:N sędziów:GA sędziom:D sędziami:I sędziach:L");
add("świadek", "świadek:n świadka:ga świadkowi:d świadkiem:i świadku:l świadkowie:N świadków:GA świadkom:D świadkami:I świadkach:L");
add("sąd", "sąd:na sądu:g sądowi:d sądem:i sądzie:l sądy:NA sądów:G sądom:D sądami:I sądach:L");
add("widz", "widz:n widza:ga widzowi:d widzem:i widzowie:N widzów:GA widzom:D widzami:I widzach:L");
add("gość", "gość:n gościa:ga gościowi:d gościem:i goście:N gości:GA gościom:D gośćmi:I gościach:L");
add("mieszkaniec", "mieszkaniec:n mieszkańca:ga mieszkańcowi:d mieszkańcem:i mieszkańcu:l mieszkańcy:N mieszkańców:GA mieszkańcom:D mieszkańcami:I mieszkańcach:L mieszkanka:n mieszkanki:gNA mieszkankę:a mieszkanką:i mieszkanek:GA mieszkankom:D");
add("sąsiad", "sąsiad:n sąsiada:ga sąsiadowi:d sąsiadem:i sąsiedzie:l sąsiedzi:N sąsiadów:GA sąsiadom:D sąsiadami:I sąsiadach:L sąsiadka:n sąsiadki:gNA sąsiadkę:a sąsiadką:i sąsiadce:dl");
add("farmaceuta", "farmaceuta:n farmaceuty:g farmaceucie:dl farmaceutę:a farmaceutą:i farmaceuci:N farmaceutów:GA farmaceutom:D farmaceutami:I farmaceutka:n farmaceutki:g farmaceutkę:a farmaceutką:i farmaceutce:dl");
add("uczeń", "uczeń:n ucznia:ga uczniowi:d uczniem:i uczniu:l uczniowie:N uczniów:GA uczniom:D uczniami:I uczniach:L uczennica:n uczennicy:gdl uczennicę:a uczennicą:i uczennice:NA uczennic:GA uczennicom:D uczennicami:I");
add("dziecko", "dziecko:na dziecka:g dziecku:dl dzieckiem:i dzieci:NGA dzieciom:D dziećmi:I dzieciach:L");
add("członek", "członek:n członka:ga członkowi:d członkiem:i członku:l członkowie:N członków:GA członkom:D członkami:I członkach:L członkini:n członkinie:NA członkinią:i");
add("młodzież", "młodzież:na młodzieży:gdl młodzieżą:i"); add("niemowlę", "niemowlę:na niemowlęcia:g niemowlęciu:dl niemowlęciem:i niemowlęta:NA niemowląt:G niemowlętom:D niemowlętami:I");
add("pieszy", "pieszy:n pieszego:ga pieszemu:d piesi:N pieszych:GAL pieszymi:I");
add("starosta", "starosta:n starosty:g staroście:dl starostę:a starostą:i starostowie:N starostów:GA"); add("wójt", "wójt:n wójta:ga wójtowi:d wójtem:i wójcie:l wójtowie:N wójtów:GA"); add("wojewoda", "wojewoda:n wojewody:g wojewodzie:dl wojewodę:a wojewodą:i wojewodowie:N"); add("prezydent", "prezydent:n prezydenta:ga prezydentowi:d prezydentem:i prezydencie:l prezydenci:N");
add("minister", "minister:n ministra:ga ministrowi:d ministrem:i ministrze:l ministrowie:N ministrów:GA ministrom:D"); add("poseł", "poseł:n posła:ga posłowi:d posłem:i posłowie:N posłów:GA posłom:D posłanka:n posłanki:gNA"); add("strażak", "strażak:n strażaka:ga strażakowi:d strażakiem:i strażacy:N strażaków:GA strażakom:D");
add("udziałowiec", "udziałowiec:n udziałowca:ga udziałowcowi:d udziałowcem:i udziałowcy:N udziałowców:GA udziałowcom:D"); add("psycholog", "psycholog:n psychologa:ga psychologowi:d psychologiem:i psychologowie:N psychologów:GA psycholożka:n"); add("dziekan", "dziekan:n dziekana:ga dziekanowi:d dziekanem:i dziekani:N dziekanów:GA");
add("kobieta", "kobieta:n kobiety:gNA kobiecie:dl kobietę:a kobietą:i kobiet:GA kobietom:D kobietami:I kobietach:L"); add("mężczyzna", "mężczyzna:n mężczyzny:g mężczyźnie:dl mężczyznę:a mężczyzną:i mężczyźni:N mężczyzn:GA mężczyznom:D mężczyznami:I mężczyznach:L");
add("chłopiec", "chłopiec:n chłopca:ga chłopcu:dl chłopcem:i chłopcy:N chłopców:GA chłopcom:D chłopcami:I chłopak:n chłopaka:ga chłopaki:N chłopaków:GA"); add("dziewczyna", "dziewczyna:n dziewczyny:gNA dziewczynie:dl dziewczynę:a dziewczyną:i dziewczyn:GA dziewczynom:D dziewczynka:n dziewczynki:gNA dziewczynkę:a dziewczynce:dl dziewczynką:i dziewczynek:GA dziewczynkom:D dziewczęta:NA dziewcząt:GA");
add("matka", "matka:n matki:gNA matce:dl matkę:a matką:i matek:GA matkom:D mama:n mamy:g mamie:dl mamę:a mamą:i"); add("ojciec", "ojciec:n ojca:ga ojcu:dl ojcem:i ojcowie:N ojców:GA ojcom:D tata:n taty:g tacie:dl tatę:a tatą:i");
add("syn", "syn:n syna:ga synowi:d synem:i synu:l synowie:N synów:GA synom:D"); add("córka", "córka:n córki:gNA córce:dl córkę:a córką:i córek:GA córkom:D"); add("brat", "brat:n brata:ga bratu:d bratem:i bracie:l bracia:N braci:GA braciom:D"); add("siostra", "siostra:n siostry:gNA siostrze:dl siostrę:a siostrą:i sióstr:GA siostrom:D");
add("żona", "żona:n żony:gNA żonie:dl żonę:a żoną:i"); add("mąż", "mąż:n męża:ga mężowi:d mężem:i mężu:l mężowie:N"); add("babcia", "babcia:n babci:gdl babcię:a babcią:i"); add("dziadek", "dziadek:n dziadka:ga dziadkowi:d dziadkiem:i dziadku:l");
// „Powód” to też przyczyna, więc liczy się tylko w tekście o procesie.
add("powód", "powód:n powoda:ga powodowi:d powodem:i powodowie:N powodów:GA powodom:D powódka:n powódki:gNA powódce:dl powódkę:a powódką:i");
const trial = /(?<!\p{L})(?:pozwan|powoda(?!\p{L})|powództw|powódk|sąd(?:u|em|owi)?(?!\p{L}))/iu;

// Bliskie określenia jednej osoby. Zamiana w grupie nie daje sygnału. Przy „gracz: zawodnik uczestnik” liczą się tylko pary ze słowem przed dwukropkiem.
const groups = (text) => text.trim().split("\n").flatMap((x) => {
  const [first, rest] = x.trim().split(": ");
  return rest ? rest.split(" ").map((y) => new Set([first, y])) : [new Set(first.split(/\s+/u))];
});
const near = groups(`klient kupujący nabywca konsument zamawiający usługobiorca abonent użytkownik odbiorca gość
  sprzedawca sprzedający zbywca dostawca przedsiębiorca
  wykonawca usługodawca zleceniobiorca przedsiębiorca dostawca podwykonawca
  zamawiający zleceniodawca usługobiorca klient inwestor
  najemca lokator mieszkaniec użytkownik
  wynajmujący właściciel
  dzierżawca najemca
  wydzierżawiający właściciel wynajmujący
  kredytobiorca pożyczkobiorca klient dłużnik leasingobiorca
  kredytodawca pożyczkodawca wierzyciel
  ubezpieczony ubezpieczający klient poszkodowany
  wnioskodawca beneficjent grantobiorca
  wnioskodawca klient kandydat
  wnioskodawca autor
  rodzic opiekun
  rodzic matka
  rodzic ojciec
  dziecko uczeń młodzież niemowlę chłopiec
  dziecko dziewczyna syn
  dziecko córka
  nauczyciel wychowawca opiekun
  nauczyciel wykładowca trener lektor
  student uczeń
  uczestnik gość widz kandydat klient zawodnik
  odbiorca adresat czytelnik użytkownik widz
  nadawca zleceniodawca klient
  przewoźnik kurier dostawca spedytor
  przewoźnik kierowca
  importer dystrybutor dostawca sprzedawca
  przełożony kierownik
  przełożony dyrektor
  przełożony prezes
  przełożony pracodawca
  emeryt rencista senior
  pracownik podwładny urzędnik konsultant specjalista robotnik
  administrator operator moderator
  podatnik płatnik
  autor wydawca
  lekarz doktor specjalista
  lekarz dentysta
  lekarz weterynarz
  powód klient
  usługodawca operator administrator przedsiębiorca właściciel
  pasażer klient
  pacjent klient
  adwokat radca pełnomocnik
  akcjonariusz wspólnik udziałowiec właściciel
  kobieta dziewczyna
  mężczyzna chłopiec
  kobieta matka żona pacjent
  organizator usługodawca
  prokurator oskarżyciel
  zawodnik uczeń
  gracz: zawodnik uczestnik użytkownik
  kursant: uczestnik uczeń student słuchacz
  słuchacz: odbiorca uczestnik student uczeń
  subskrybent: abonent odbiorca klient użytkownik czytelnik
  posiadacz: użytkownik klient
  zwiedzający: odwiedzający gość klient widz uczestnik
  odwiedzający: gość użytkownik klient widz uczestnik
  wypożyczający: klient użytkownik najemca czytelnik
  zgłaszający: wnioskodawca nadawca autor klient użytkownik
  kontrahent: klient dostawca odbiorca przedsiębiorca wykonawca zleceniodawca
  autor redaktor dziennikarz`);
// Te wyrazy znaczą to samo także wtedy, gdy wskazują, kto wykonuje czynność.
const same = groups("najemca lokator\nkupujący nabywca\nsprzedający sprzedawca zbywca\npracownik zatrudniony\nodbiorca adresat");
// Dopowiedzenie po roli, które nie zmienia rodzaju organu: „Rada gminy”, „Zarząd spółki”, „Komisja rewizyjna”.
export const unitOf = /^(?:gminy|miasta|miejska|powiatu|województwa|osiedla|sołectwa|spółki|firmy|stowarzyszenia|szkoły|wydziału|instytutu|banku|klubu|nadzorcza|rewizyjna|konkursowa|przetargowa|egzaminacyjna|dyscyplinarna|wyborcza|pedagogiczna)$/u;
// „Rada miasta” i „Rada miejska” to w gminie miejskiej rada gminy, a „Zarząd firmy” to zarząd spółki.
const units = new Map([["miasta", "gminy"], ["miejska", "gminy"], ["firmy", "spółki"]]);
export const unitName = (who, unit) => unit ? `${who} ${units.get(unit) ?? unit}` : who;
// „Rada gminy” i „Rada” to ten sam organ, a „Rada gminy” i „Rada powiatu” już nie.
export const sameUnit = (a, b) => {
  const [x, y] = a.length < b.length ? [a, b] : [b, a];
  return y.startsWith(x + " ") && unitOf.test(y.slice(x.length + 1));
};
export const loose = (name) => near.some((x) => x.size > 1 && x.has(name));
export const close = (a, b, sets = near) => a === b || sets.some((x) => x.has(a) && x.has(b));

export function collect(doc, legal) {
  for (const word of doc.words) {
    const found = word.visible && roles.get(word.low);
    if (found && (found.name !== "powód" || legal)) word.role = found;
  }
}
const inRow = (row) => row?.words.filter((x) => x.role) ?? [];
const shares = (a, b) => [...a.role.cases].some((x) => b.role.cases.includes(x));

const preposition = /^(?:na|do|od|dla|z|ze|w|we|o|za|po|przez|przed|u|bez|pod|nad|przeciw|przeciwko|wobec)$/u;

// Dwie role zamieniły się miejscami, a reszta zdania jest ta sama.
function swapped(a, b) {
  const sides = [a, b].map(inRow);
  if (a.words.length !== b.words.length || sides.some((x) => x.length !== 2 || x[0].role.name === x[1].role.name)) return null;
  const rest = [a, b].map((row) => row.words.filter((x) => !x.role).map((x) => x.low));
  if (rest[0].toSorted().join(" ") !== rest[1].toSorted().join(" ")) return null;
  const [x, y] = sides[0], [p, q] = x.role.name === sides[1][0].role.name ? sides[1] : sides[1].toReversed();
  if (x.role.name !== p.role.name || y.role.name !== q.role.name || !shares(x, q) || !shares(y, p)) return null;
  // „Umowa najemcy z wynajmującym” wiąże obie strony tak samo w obu zapisach.
  const start = a.words.indexOf(x);
  if (start && [...a.words.slice(start - 1, a.words.indexOf(y) + 1).map((w) => w.low).join(" ").matchAll(mutual)].length) return null;
  if (x.low === p.low && y.low === q.low) {
    // Przy tych samych formach liczy się miejsce: „od klienta do sprzedawcy” i „od sprzedawcy do klienta”.
    const order = (row, one) => row.words.map((w) => (w.role ? "#" : w.low)).join(" ") + row.words.indexOf(one);
    if (order(a, x) !== order(b, q)) return null;
    const between = a.words.slice(a.words.indexOf(x) + 1, a.words.indexOf(y));
    // „Rodziców słuchają dzieci” to ten sam układ ról w innym szyku.
    if (/n/iu.test(x.role.cases) !== /n/iu.test(y.role.cases) && !between.some((w) => preposition.test(w.low))) return null;
    // „Klient i sprzedawca” to ta sama para co „sprzedawca i klient”.
    if (between.every((w) => /^(?:i|oraz|lub|albo|bądź|czy|ani|a|z|ze|między|jak|także|również)$/u.test(w.low))) return null;
  }
  return [x, q, y, p];
}

// „Jan jest bratem Anny” i „Anna jest siostrą Jana” opisują tę samą relację z dwóch stron.
function mirrored(a, x, b, y) {
  const subjects = [[a, x], [b, y]].map(([row, word]) => {
    const i = row.words.indexOf(word);
    return word.role.cases.includes("i") && /^(?:jest|był[aoy]?|będzie|został[aoy]?|są|byli)$/u.test(row.words[i - 1]?.low ?? "") ? row.words[i - 2]?.low : null;
  });
  return Boolean(subjects[0] && subjects[1] && subjects[0] !== subjects[1]);
}

export function compareParties(rows, changes, redundant = new Set()) {
  const texts = rows.map((lines) => lines.join("\n"));
  if (texts[0] === texts[1]) return;
  const docs = texts.map(read), legal = texts.some((x) => trial.test(x));
  for (const doc of docs) collect(doc, legal);
  // „Lokator opłaca” i „Najemca opłaca” wskazują tę samą osobę.
  const named = (x) => [...(x?.frag ?? "").toLowerCase().matchAll(/\p{L}+/gu)].flatMap((m) => roles.get(m[0])?.name ?? []);
  for (const c of changes) {
    if (c.id !== "PODMIOT" || !c.before || !c.after) continue;
    const [a, b] = [named(c.before), named(c.after)];
    if (a.length && a.length === b.length && a.every((x, i) => close(x, b[i], same)) && a.some((x, i) => x !== b[i])) redundant.add(c);
  }
  const covered = (n, x) => {
    const { line, column, frag } = location(texts[n], x), [side, previous] = n ? ["after", "previousAfter"] : ["before", "previousBefore"];
    return changes.some((c) => !redundant.has(c) && [c[side], c[previous]].some((y) => y?.line <= line && line <= (y.endLine ?? y.line) &&
      // „Według zaleceń lekarza”: zmianę podstawy zgłoszono już przy poprzednim wyrazie.
      (y.frag?.includes(frag) || (c.id === "PODSTAWA" && y.line === line && y.column + [...y.frag].length + 1 === column))));
  };
  const report = (x, y, p = x, q = y) => {
    if ([x, p].some((z) => covered(0, z)) || [y, q].some((z) => covered(1, z))) return;
    changes.push({ id: "STRONA", before: location(texts[0], x), after: location(texts[1], y) });
  };
  const pairs = [new Map(), new Map()];
  const pairOf = (side, i) => {
    if (!pairs[side].has(i)) pairs[side].set(i, partner(docs[side], docs[1 - side], i));
    return pairs[side].get(i);
  };
  docs[0].rows.forEach((row, i) => {
    const own = inRow(row);
    if (!own.length) return;
    const j = pairOf(0, i), other = docs[1].rows[j];
    if (!other || !inRow(other).length) return;
    const pair = swapped(row, other);
    if (pair) return report(...pair);
    // Sąsiednie zdanie przejmuje rolę tylko wtedy, gdy jego własna para jej nie miała: w umowie obie strony powtarzają się co zdanie.
    const around = (side, k, home) => [k - 1, k, k + 1].flatMap((n) => {
      const list = inRow(docs[side].rows[n]), back = n === k || !list.length ? home : pairOf(side, n);
      if (back === home || back < 0) return list;
      const had = new Set(inRow(docs[1 - side].rows[back]).map((x) => x.role.name));
      return list.filter((x) => !had.has(x.role.name));
    });
    const names = [own, inRow(other)].map((list) => new Set(list.map((x) => x.role.name)));
    // Rola zapisana w obu zdaniach nie zastępuje innej: „uczniom i studentom” i „uczniom i emerytom”.
    const kept = (name) => names[0].has(name) && names[1].has(name);
    const missing = (list, nearby) => list.filter((x) => !nearby.some((y) => x.role.name === y.role.name || (!kept(y.role.name) && close(x.role.name, y.role.name))));
    const gone = missing(own, around(1, j, i)), fresh = missing(inRow(other), around(0, i, j)), seen = new Set();
    for (const x of gone) {
      if (seen.has(x.role.name)) continue;
      seen.add(x.role.name);
      const y = fresh.shift();
      if (y && !mirrored(row, x, other, y)) report(x, y);
    }
  });
}
