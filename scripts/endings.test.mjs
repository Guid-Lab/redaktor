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
  "zgubione „nę” w czasie przeszłym": `
    osiągła osiągły osiągło osiągłam osiągłem osiągłaś osiągłeś osiągłyśmy osiągłyście zamkła zamkły zamkło zamkłam
    zamkłem zamkłaś zamkłeś zamkłyśmy zamkłyście sięgła sięgło odemkła odemkło kopła kopło wykopła wykopło odkopła
    odkopło wkopła wkopło przekopła przekopło rozkopła rozkopło skopła skopło cofła cofło wycofła wycofło przecofła
    przecofło krzykła krzykło zakrzykła zakrzykło wykrzykła wykrzykło odkrzykła odkrzykło skrzykła skrzykło machła
    machło wymachła wymachło odmachła odmachło zamachła zamachło popchła popchło dopchła dopchło upchła upchło
    wepchła wepchło odepchła odepchło rozepchła rozepchło dotkła dotkło zatkła zatkło wetkła wetkło potkła potkło
    spotkła spotkło wytkła wytkło przytkła przytkło utkła utkło przetkła przetkło natkła natkło zapłyła zapłyło
    popłyła popłyło wypłyła wypłyło przypłyła przypłyło dopłyła dopłyło odpłyła odpłyło upłyła upłyło przepłyła
    przepłyło rozpłyła rozpłyło napłyła napłyło wpłyła wpłyło spłyła spłyło podpłyła podpłyło zagiła zagiło pogiła
    pogiło przegiła przegiło wygiła wygiło nagiła nagiło zgiła zgiło zaciągła zaciągło wyciągła wyciągło dociągła
    dociągło uciągła uciągło naciągła naciągło wciągła wciągło dźwigła dźwigło podźwigła podźwigło wydźwigła
    wydźwigło udźwigła udźwigło kichła kichło mrugła mrugło przymrugła przymrugło odmrugła odmrugło szarpła szarpło
    wyszarpła wyszarpło drgła drgło zadrgła zadrgło przylgła przylgło kiwła kiwło odkiwła odkiwło sprzątła sprzątło
    pragła pragło zapragła zapragło upragła upragło wspomła wspomło zapomła zapomło dmuchła dmuchło zadmuchła
    zadmuchło wydmuchła wydmuchło zdmuchła zdmuchło rozdmuchła rozdmuchło przedmuchła przedmuchło ziewła ziewło
    fruła fruło zafruła zafruło wyfruła wyfruło odfruła odfruło przefruła przefruło sfruła sfruło osiągli sięgli
    zamkli cofli wycofli pragli zapragli upragli dotkli spotkli potkli zapłyli popłyli wypłyli przypłyli dopłyli
    odpłyli upłyli przepłyli rozpłyli napłyli wpłyli spłyli zgili osiągliśmy zamkliście`,
  "zbędne i w 3. osobie liczby mnogiej": `
    chodzią widzią siedzią radzią twierdzią prowadzią szkodzią żądzią sprawdzią budzią nudzią płacią tracią wrócią
    rzucią kłócią skrócią kręcią świecią przychodzią doradzią potwierdzią poświęcią rodzią urodzią narodzią odrodzią
    porodzią godzią pogodzią zgodzią dogodzią ugodzią pędzią napędzią popędzią rozpędzią wypędzią zapędzią będzią
    błądzią zabłądzią zbłądzią pobłądzią idzią odidzią naidzią przyidzią wyidzią poidzią uidzią jedzią odjedzią
    najedzią przyjedzią wyjedzią pojedzią ujedzią powiedzią wiedzią chcią musią lecią polecią przylecią odlecią
    wylecią dolecią nosią zanosią ponosią przynosią donosią odnosią wynosią unosią przenosią roznosią znosią nanosią
    wnosią prosią poprosią przyprosią wyprosią uprosią przeprosią sprosią głosią ogłosią wygłosią zgłosią zagłosią
    ugłosią rozgłosią kosią skosią wykosią wozią zawozią powozią przywozią dowozią odwozią wywozią przewozią
    rozwozią zwozią nawozią wwozią grozią zagrozią odgrozią łazią włazią wyłazią złazią wyrazią obrazią narazią
    zarazią wyobrazią przerazią jeździą przyjeździą jeżdzą jeżdzią wyjeżdzą`,
  "-kem, -gem zamiast -kiem, -giem": `
    rokem krokem wzrokem bokem tokem sokem skokem tłokem okem wiekem lekem mlekem człowiekem językem brakem znakem
    ptakem hakem szlakem smakem chłopakem dzieciakem jabłkem zamkem kubkem wojskem dzieckem nazwiskem środowiskem
    stanowiskem lotniskem boiskem zjawiskem ryzykem rynkem budynkem wizerunkem warunkem kierunkem stosunkem
    rachunkem ratunkem gatunkem ładunkem pakunkem podarunkem szacunkem porządkem początkem wyjątkem majątkem wątkem
    piątkem czwartkem wtorkem podatkem dodatkem wydatkem przypadkem wypadkem spadkem upadkem środkem ośrodkem
    wnioskem związkem obowiązkem skutkem smutkem zabytkem użytkem pożytkem ułamkem krzykem wynikem dziennikem
    pracownikem kierownikem urzędnikem przewodnikem zawodnikem użytkownikem uczestnikem składnikem załącznikem
    czynnikem silnikem słownikem podręcznikem cennikem stolikem plikem przyciskem naciskem zyskem blaskem wrzaskem
    półrokem biegem ciągem rogem wrogem długem brzegem śniegem szeregem zasięgem okręgem krągem kręgem posągem
    drągem pociągem zabiegem przebiegem pstrągem nałogem połogem psychologem pedagogem dialogem katalogem wybiegem
    rozbiegem obiegem dobiegem odbiegem
    półrokem przeskokem zaskokem wyskokem podskokem odskokem widokem wyciągem przeciągem zaciągem pociągem okręgem`,
  "-i zamiast -ii w wyrazach obcych": `
    armi angli chemi autonomi anatomi astronomi japoni estoni macedoni dysleksi komedi parodi melodi ewangeli fobi
    alergi nostalgi trylogi wigili terapi harmoni symfoni rebeli serbi artyleri kawaleri loteri biżuteri arytmi
    anemi peryferi premi`,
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
  osiągnęła zamknęły dosięgła zasięgła uklękła zastygła rozwiła pchła wypchły pociągła biegła mogła spadła rosła zbladła zwykła
  tkali tkały płynęli pływali ginęli mijali wykopały kopała machała
  chodzą widzą prowadzą płacą wrócą noszą muszą będą jeżdżą wożą idą jadą
  odpowiedzią zapowiedzią opowiedzią powodzią grodzią gładzią częścią złością młodzią sprzedażą więzią gałęzią kością ością osią
  biegiem wrogiem rokiem człowiekiem językiem dzieckiem psychologiem przeglądem okrętem problemem kremem totemem haremem
  armii chemii harmonii premii ziemi rękojmi stułbi kopalni pani babci
`.trim().split(/\s+/);

test("bez NORMA: poprawne wyrazy o podobnym zakończeniu", () => {
  assert.deepEqual(correct.filter(word => norma(`Zapis ${word}, tutaj.`).length), []);
});

test("bez NORMA: „dokonywuje” nie ma potwierdzonej oceny", () => {
  assert.deepEqual(norma("Kto dokonywuje i niedokonywuje?"), []);
});

test("bez NORMA: nazwiska i nazwy", () => {
  const names = `Dudziom Koziom Rusin Weznel Polakom Niemcom Partyka Komisarek Opinogóra Kampinos Gracja Koalicki Rozumski
    Nawojowa Mogielnica Rilkem Waregem Święcią Domkem`.split(/\s+/);
  assert.deepEqual(names.filter(name => norma(`Zapis ${name}, tutaj.`).length), []);
});

test("„parti” jest błędem tylko po polskim określeniu", () => {
  for (const word of "do z w od dla tej jej żadnej swojej naszej innej nowej jednej".split(" "))
    assert.deepEqual(norma(`Zapis ${word} parti, tutaj.`), ["parti"], word);
  assert.deepEqual(norma("Rozdział „Delle parti” zna każdy włoski kucharz. Tre parti."), []);
});

test("„sądzią” jest błędem tylko przed „że” i „się”", () => {
  assert.deepEqual(norma("Oni sądzią, że zdążą. Oni sądzią się od lat. Sądzią, iż warto."), ["sądzią", "sądzią", "Sądzią"]);
  assert.deepEqual(norma("Rozmawiam z Sądzią. Z panią Sądzią żegnam się jutro."), []);
});

test("końcówki działają w korekcie i pomijają kod", () => {
  assert.deepEqual(norma("Zaczęłem pisać, bo użytkowniką trzeba pomóc.", "ui", "korekta"), ["Zaczęłem", "użytkowniką"]);
  assert.deepEqual(norma("Pole `sytuaci` i plik sytuaci_nowe."), []);
});

test("długi wyraz nie spowalnia listy końcówek", () => {
  const start = performance.now();
  for (const part of ["a", "ą", "ią", "pły", "olog", "je", "ął", "ęłe", "ywuj", "aci", "uj", "ź", "szedł"]) norma(part.repeat(20000));
  assert.ok(performance.now() - start < 3000);
});
