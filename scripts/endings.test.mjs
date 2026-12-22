import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const norma = (text, genre = "doc", mode = "redakcja") =>
  lint(text, genre, mode).hits.filter(hit => hit.id === "NORMA").map(hit => hit.frag);

const wrong = {
  "czas przeszły": `
    kopnęłem zamknęłeś minęłem kopnełem dotknełeś zagrzebnełem ogłuchnełem zmoknełem krzyknełem ochrypnełem zasnełem
     zaczęłem zaczełem zaczełeś poczełem rozpoczełem wszczełem zajełem
    przyjełem podjełeś objełem odjełem ujełem wyjełem przejełem zdjełem najełem
    zacząła zacząło zacząły zacząłam zacząłaś zacząłyśmy zacząłyście wziąłam zacząli zacząliśmy zacząliście
    szedła szedłam przyszedłaś poszedły poszedło wyszedłyśmy przyszedłyście
    znaleźła znaleźło znaleźły znaleźłem znaleźłeś wieźłam wieźłaś znaleźłyśmy znaleźłyście
    zrobiliźmy byliźcie byłyźmy byłyźcie jesteźmy jesteźcie`,
  "bezokolicznik i tryb rozkazujący": `
    zaczoć rozczoć rozpoczoć wszczoć zajoć przyjoć podjoć objoć odjoć ujoć wyjoć przejoć zdjoć najoć wjoć
    krzyknoć kopnoć pchnoć popchnoć wypchnoć zepchnoć dotknoć zamknoć cofnoć osiągnoć ciągnoć runoć rusznoć minoć ominoć pominoć zginoć usunoć płynoć
    biegnoć rozwinoć machnoć drgnoć tknoć
    nieźć przynieźć donieźć odnieźć wynieźć wnieźć roznieźć zanieźć znieźć przenieźć unieźć wznieźć
    gryść pogryść przegryść ugryść wygryść nagryść zagryść odgryść podgryść obgryść rozgryść
    weś weśże weżcie weznę wezną wezniesz wezniemy wezniecie`,
  "-ywuje zamiast -uje": `
    pokazywuje wykonywuje opisywuje porównywuje związywuje otrzymywuje zachowywuje znajdywuje wywoływuje pracowywuje
    zdecydowywuje budowywuje kierowywuje traktowywuje planowywuje korzystywuje obowiązywuje zachowywujący
    oczekiwuje obsługiwuje uzyskiwuje poszukiwuje`,
  "-ą zamiast -om w celowniku": `
    rodzicą nauczycielą przyjaciołą przyjaciełą obywatelą właścicielą przedstawicielą wielbicielą przyjacielą
    nieprzyjacielą czytelniką pracowniką współpracowniką użytkowniką współużytkowniką uczestniką współuczestniką
    przeciwniką zawodniką rolniką robotniką urzędniką kierowniką polaką chłopaką dzieciaką klientą pacjentą studentą
    konsumentą prezydentą kontrahentą abonentą agentą ucznią gością mieszkańcą chłopcą naukowcą sportowcą kibicą
    niemcą sąsiedzią kandydatą autorą współautorą dyrektorą redaktorą operatorą administratorą inwestorą lekarzą
    dziennikarzą żołnierzą partnerą funkcjonariuszą dokumentą problemą systemą programą przepisą produktą terminą
    warunką wyniką obowiązką skutką błędą kosztą organą pomysłą projektą punktą samochodą domą`,
  "-om zamiast -ą": `
    którom naszom waszom twojom jednom każdom innom żadnom pewnom kolejnom pierwszom nowom dużom wielkom małom jedynom
    własnom głównom pełnom większom niom sobom tobom umiom rozumiom zrozumiom muszom dotyczom należom pochodzom
    wchodzom przychodzom chodzom siedzom prowadzom stojom robiom potrafiom rosnom zostanom biorom bendom posiadajom
    pozostajom zostajom działajom wymagajom pozwalajom pomagajom zawierajom uważajom wracajom czekajom szukajom
    podlegajom odpowiadajom korzystajom istniejom mieszkajom zaczynajom kupujom planujom kosztujom`,
  "-em zamiast -ę": `
    mogem pomogem bendem będem bęndem muszem chcem proszem poproszem robiem zrobiem narobiem porobiem myślem widziem
    sądzem wezmem wrócem pójdem przyjdem znajdem wyjdem biorem stojem zobaczem życzem napiszem pokażem kupem
    kupiem zostanem pojadem dziękujem pracujem potrzebujem proponujem spróbujem próbujem żałujem informujem oczekujem
    studiujem gotujem planujem kupujem przyjmujem`,
  "odmiana nieregularna": `
    ludziami dzieciami przyjacielami przyjacielom przyjacielach przyjacieli pieniędzami pieniądzami gościami
    księdzami księdzowi ksiądzami psowi chłopcowi ludziów dzieciów pieniędzów przyjacielów jezdem jezdeś`,
  liczebniki: `
    jedynaście jedynaścioro dziewietnaście dziewietnaścioro trzydześci czterdześci szejdziesiąt pińcet
    pińćset dziewiećdziesiąt dziewiećdziesiąty`,
  "-aci, -ci, -si, -i zamiast -acji, -cji, -sji, -ii": `
    realizaci cywilizaci motoryzaci organizaci komunikaci publikaci prezentaci plantaci dokumentaci konsultaci regulaci
    filtraci administraci adminstraci rejestraci demonstraci sytuaci relaci restauraci operaci kolaci atraci kreaci
    integraci populaci generaci inspiraci formaci negocjaci inflaci mediaci konfrontaci instalaci innowaci
    transformaci adaptaci obserwaci cywilaci rezerwaci rezygnaci nawigaci koordynaci donaci dekoraci modernaci
    informaci aplikaci deklaraci reklamaci motywaci orientaci rekomendaci akceptaci fundaci migraci emigraci otaci
    akci reakci rakci sekci lekci funkci produkci konstrukci instrukci transakci atrakci kolekci selekci infekci
    inspekci dyrekci redakci korekci obiekci ewoluci rewoluci instytuci konstytuci dystrybuci redukci
    polici pozyci opozyci kompozyci dyspozyci propozyci tradyci kondyci ambici edyci ekspedyci recepci koncepci opci
    promoci emoci inwestyci definici amunici koalici licenci konferenci intenci preferenci konsekwenci kompetenci
    konwenci instanci substanci greci szweci kadenci tendenci interpunkci
    okazi decyzi telewizi rewizi prowizi poezi precyzi wersi dyskusi komisi emisi transmisi presi agresi depresi
    sesi procesi pretensi dywizi
    histori opini kwesti kategori akademi kampani ortografi terapi teori kancelari filozofi parafi geografi
    fotografi biografi tragedi chemi epidemi ceremoni dynasti hierarchi monarchi empati sympati awari bateri bakteri
    hiszpani brazyli australi bułgari`,
  "twardy temat przed -ego, -ej, -emu": `
    drugego długej drogemu takego jakej wielkego niewielkej wszystkego wszelkej wysokego niskej krótkego lekkej
    ciężkego szybkej głębokego szerokej bliskego dalekej ludzkego męskej miejskego polskej niemieckego rosyjskej
    francuskego angielskej europejskego`,
  "zbędne i przed -ą": `
    piszią liczią marzią ważią mogią pomogią biorią pojadią kładią rosnią wyrosnią przekładią zbiorią wjadią
    ubiorią nakładią odkładią zabiorią`,
};

for (const [name, words] of Object.entries(wrong))
  test(`NORMA: ${name}`, () => {
    const list = words.trim().split(/\s+/);
    assert.deepEqual(list.filter(word => norma(`Zapis ${word}, tutaj.`)[0] !== word), []);
  });

// „żyjem” to dawna forma „żyjemy”, a „parti” – wyraz włoski.
const correct = `
  kopnąłem kopnęłam zamknąłeś minął zacząłem zaczęłam zaczęli przyjąłem przyjęłam zdjęła wziąłem wzięłam szedł szła przyszedł
  wiózł znalazł znalazła znaleźli źle zrobiliśmy byliście jesteśmy jesteście więźmy weźmy weźcie
  zacząć zająć ponoć północ krzyknąć nieść przynieść gryźć ugryźć weź weźże wezmę
  pokazuje wykonuje opisuje pokazywać wykonywać oczekuje obsługuje przeżywa
  rodzicom użytkownikom klientom koleżanką kolegą sąsiadą polityką klientką pracownicą nauczycielką autorką lekarką partnerką domeną
  którą naszą mają nową wielką dużą umieją rozumieją muszą robią potrafią kupują istnieją majom wujom rodzinom nowinom
  mogę chcę proszę robię umiem rozumiem wiem jem jadem widzem miodem chłopem kupcem
  ludźmi dziećmi przyjaciółmi pieniędzmi gośćmi księżmi psu chłopcu ludzi dzieci pieniędzy przyjaciół jestem jesteś
  jedenaście dziewiętnaście trzydzieści czterdzieści sześćdziesiąt pięćset dziewięćdziesiąt
  sytuacji informacji akcji policji okazji historii partii mulaci potentaci skrupulaci pyzaci wydelikaci kandydaci adwokaci
  konkurenci interwenci klienci studenci konsumenci producenci dyrygenci bogaci skrzydlaci braci postaci stateczni
  żyjem parti kopalni profesi wersjami misi pasi drugiego takiej wielkiemu długiej tego tej temu
  piszą liczą marzą ważą łodzią odwiedzią miedzią rzeczą nocą mogą biorą jadą kładą rosną glediczią welwiczią lodżią radżą
`.trim().split(/\s+/);

test("bez NORMA: poprawne wyrazy o podobnym zakończeniu", () => {
  assert.deepEqual(correct.filter(word => norma(`Zapis ${word}, tutaj.`).length), []);
});

test("bez NORMA: „dokonywuje” nie ma potwierdzonej oceny", () => {
  assert.deepEqual(norma("Kto dokonywuje i niedokonywuje?"), []);
});

test("bez NORMA: nazwiska i nazwy", () => {
  const names = `Dudziom Koziom Rusin Weznel Polakom Niemcom Partyka Komisarek Opinogóra Kampinos Gracja Koalicki Rozumski
    Nawojowa Mogielnica`.split(/\s+/);
  assert.deepEqual(names.filter(name => norma(`Zapis ${name}, tutaj.`).length), []);
});

test("końcówki działają w korekcie i pomijają kod", () => {
  assert.deepEqual(norma("Zaczęłem pisać, bo użytkowniką trzeba pomóc.", "ui", "korekta"), ["Zaczęłem", "użytkowniką"]);
  assert.deepEqual(norma("Pole `sytuaci` i plik sytuaci_nowe."), []);
});

test("długi wyraz nie spowalnia listy końcówek", () => {
  const start = performance.now();
  for (const part of ["a", "ą", "ął", "ęłe", "ywuj", "aci", "uj", "ź", "szedł"]) norma(part.repeat(20000));
  assert.ok(performance.now() - start < 3000);
});
