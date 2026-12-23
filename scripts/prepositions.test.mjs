import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";
import { clock } from "./cpu-clock.mjs";

const found = (text, genre = "doc", mode = "redakcja") =>
  lint(text, genre, mode).hits.filter(hit => hit.id === "PRZYIMEK-PRZYPADEK").map(hit => hit.frag);
const list = text => text.trim().split(/\s*[|\n]\s*/);
const missed = phrases => phrases.filter(phrase => found(`Idzie ${phrase} dalej.`)[0] !== phrase);
const flagged = phrases => phrases.filter(phrase => found(`Idzie ${phrase} dalej.`).length);
const pairs = (prepositions, words) => list(prepositions).flatMap(item => list(words).map(word => `${item} ${word}`));

test("PRZYIMEK-PRZYPADEK: przyimki z dopełniaczem", () => {
  assert.deepEqual(missed(pairs(
    "do|od|ode|bez|beze|dla|według|oprócz|prócz|podczas|wskutek|wobec|spośród|wśród|spod|znad|zza|sprzed",
    "firmę|kuchnią|swojemu|klientami|drogimi|biurkach|klientom|umowa|stacja|która|powiedzialność|dokument|przygotowanie",
  )), []);
  assert.deepEqual(missed(pairs("u", "koleżankę|klientami|stopach|klientom|firma|problem|młodość")), []);
  assert.deepEqual(missed(pairs("z|ze", "takiemu|komórkach|sytuacjom|sytuację|umowę|umowa|która|złość|telefon|miejsce|przygotowanie")), []);
});

test("PRZYIMEK-PRZYPADEK: przyimki z celownikiem i miejscownikiem", () => {
  assert.deepEqual(missed(pairs("dzięki|wbrew|ku", "firmę|pomocą|klientami|klientów|umowa|stacja|nasza|zdolność|internet")), []);
  assert.deepEqual(missed(pairs("przy", "budowę|umową|dużemu|topolami|klientom|klientów|umowa|granica|każda|młodość|komputer")), []);
  assert.deepEqual(missed(pairs("po", "zakupami|wielkimi|umowa|stacja|taka")), []);
});

test("PRZYIMEK-PRZYPADEK: przyimki z biernikiem lub dwoma przypadkami", () => {
  assert.deepEqual(missed(pairs("przez|poprzez", "takiemu|represjami|stolikach|klientom|firma|stacja|która|umową|stacją|młodością")), []);
  assert.deepEqual(missed(pairs("w|we|na|o", "swojemu|pomieszczeniami|takimi|sytuacjom|definicja|firma|która|sytuacją|umową|jakością")), []);
  assert.deepEqual(missed(pairs("nad|pod|przed|między|pomiędzy", "naszemu|domach|klientom|umowa|stacja|moja")), []);
});

test("PRZYIMEK-PRZYPADEK: rzeczowniki na -a z listy", () => {
  const nouns = list(`firma|umowa|ustawa|faktura|szkoła|praca|osoba|strona|sprawa|cena|usługa|rodzina|zasada|metoda|głowa|książka|baza|lista|kwota|opłata|oferta|kampania|technologia|historia|energia|wiedza|zgoda|ochrona|zmiana
    grupa|norma|reguła|obsługa|liczba|nazwa|kontrola|różnica|woda|wizyta|granica|ocena|ulica|analiza|tabela|jednostka|godzina|rozmowa|procedura|nagroda|spółka|współpraca|struktura|biblioteka|opinia|kopia|tablica|maszyna
    wymiana|kategoria|stawka|księga|drużyna|strategia|kolumna|platforma|dyrektywa|gmina|reklama|gazeta|przyczyna|przerwa|klauzula|aplikacja|decyzja|informacja|pasja`);
  assert.deepEqual(missed(nouns.map(noun => `do ${noun}`)), []);
  assert.deepEqual(missed(list("każda|taka|która|nasza|wasza|twoja|moja|swoja").map(word => `dla ${word}`)), []);
  assert.deepEqual(found("Do firmę wszedł gość. Dzięki pomocą zdążył."), ["Do firmę", "Dzięki pomocą"]);
});

test("PRZYIMEK-PRZYPADEK: wyrazy podobne do wyjątków", () => {
  assert.deepEqual(missed(pairs("przez", "domach|normach|firmach|umowach|sprawach|szkołach|zasadach|szafach|stronom|cenom|zmianom|szkołom|kwotom|danom|osobom|włosom|dobremu|takiemu|mokremu")), []);
});

test("bez PRZYIMEK-PRZYPADEK: poprawny przypadek", () => {
  assert.deepEqual(flagged(list(`
    do firmy | od klientów | dla klienta | bez umowy | u stóp | z firmą | z firmy | ze szkoły | z klientami | z godzinę | według umowy | dzięki pomocy | wbrew klientom | ku klientom | dzięki temu | dzięki firmie
    przez firmę | przez klientów | przez cały tydzień | przy budowie | przy klientach | w firmie | w firmę | w klientach | na klientów | na miejsce | o miejsce | o klientach | o pomoc | w system | na telefon
    nad głową | nad głowę | pod umową | przed klientami | między klientami | po umowie | po klientach | po klientów | po pomoc | po firmę | przed zebranie | w zebranie | na przygotowanie | przez miejsce
    za firma | obok firma | zamiast firmę | około firma | do Miami | przez Anna | w Panorama | od A do Z | do gimnazja | w apotecja | do pole position | do telefon-aparatu | nie-do firmę | na-do firmę
  `)), []);
});

test("bez PRZYIMEK-PRZYPADEK: wyrazy, które tylko wyglądają na błędną formę", () => {
  assert.deepEqual(flagged(pairs("do", `się|zasię|trochę|troszkę|parę|cię|mię|naprawdę|zaprawdę|będę|widzimisię|są|będą|zresztą`)), []);
  assert.deepEqual(flagged(pairs("przez|w", `temu|memu|czemu|niczemu|problemu|systemu|kremu|leksemu|haremu|krzemu|dżemu|modemu|fonemu|grafemu|morfemu|tandemu|diademu|totemu|ekstremu|ksylemu|eremu|teremu|szlemu|peemu|cekaemu|angstremu|podziemu`)), []);
  assert.deepEqual(flagged(pairs("do", `tsunami|origami|tatami|salami|pastrami|umami|surimi|kami|rami|mami|hipopotami|olbrzymi|pielgrzymi`)), []);
  assert.deepEqual(flagged(pairs("przez", `dach|poddach|stropodach|szyberdach|mach|zamach|wymach|rozmach|przedmach|gmach|szarmach|stelmach|strach|postrach|przestrach|trach|ciach|obciach|fach|zapach|piach|krach|łach|patałach|fatałach|wałach|blach|almanach|wach|odwach|rejwach|szyldwach|zach|cach|pach|szach|czach|halach|coach`)), []);
  assert.deepEqual(flagged(pairs("przez", `poziom|podpoziom|symptom|from|room|newsroom|chatroom|grom|pogrom|ogrom|prom|eprom|syndrom|hipodrom|kosmodrom|autodrom|aerodrom|welodrom|motodrom|palindrom|dyplom|półdyplom
    łom|przełom|załom|wyłom|złom|ołom|odłom|połom|murołom|wiatrołom|śniegołom|kamieniołom|oszołom|biom|mikrobiom|genom|idiom|slalom|strom|golfstrom|golfsztrom|maelstrom|malstrom
    ekonom|astronom|agronom|ergonom|gastronom|metronom|telekom|telecom|kondom|random|zoom|boom|sitcom|ziom|uziom|srom|brom|gnom|majordom|fandom|interkom|fantom|anatom|świadom|nieświadom
    chromosom|autosom|lizosom|rybosom|liposom|centrosom|mikrosom|atom|gramoatom|chrom|cytochrom`)), []);
  assert.deepEqual(flagged(pairs("przy", "znów|rów|ołów|połów")), []);
  assert.deepEqual(flagged(pairs("do", "dość|gość|jegomość|jejmość|ichmość|waszmość")), []);
  assert.deepEqual(flagged(pairs("na", "armistycja|beneficja|gimnazja|hospicja|konsorcja|oficja|progimnazja|sympozja")), []);
});

test("PRZYIMEK-PRZYPADEK działa w korekcie i pomija kod", () => {
  assert.deepEqual(found("Zapisz do firmę. Dane od klientom.", "ui", "korekta"), ["do firmę", "od klientom"]);
  assert.deepEqual(found("Pole `do firmę` pokazuje błąd."), []);
});

test("długi tekst nie spowalnia PRZYIMEK-PRZYPADEK", () => {
  const start = clock();
  for (const part of ["do ", "przez ", "do a", "przy ości ", "w cja ", "emu", "problemu ", "do problem"]) found(part.repeat(8000));
  assert.ok(clock() - start < 6000);
});
