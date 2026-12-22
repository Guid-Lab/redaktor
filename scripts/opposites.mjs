// Podmiana słowa na przeciwne przy zachowanej reszcie zdania odwraca sens,
// choć liczby, daty i nazwy pozostają bez zmian.
import { joinMoments, momentAt, movedMoment } from "./moments.mjs";
import { anchorStem } from "./meaning.mjs";
import { variant, joinVariants, sides, swapped } from "./variants.mjs";
import { readPoints, pointChanged } from "./points.mjs";

// Każda grupa ma dwa bieguny. „binary” oznacza, że przeczenie jednego bieguna daje drugi.
const groups = [
  { name: "strona",
    a: /^(?:sprzedawc|sprzedając|zbywc|wynajmując|wydzierżawiając|\p{L}+odawc|zamawiając|wierzyciel|nadawc|dostawc|pow[oó]d(?:[auy]|em|om|zie|ow(?:a|e|i|ie|ych|ym|ej)|ów|ami|ach|k(?:[aioąę]|ami|ach|om)|ce|ek)?$|darczyńc|ubezpieczyciel)/u,
    b: /^(?:kupując|nabywc|najemc|dzierżawc|\p{L}+obiorc|wykonawc|pracowni[kc]|dłużni[kc]|odbiorc|adresa[tc]|pozwan|obdarowan|ubezpieczon)/u },
  { name: "zgoda", binary: true,
    a: /^(?:zgod[ayęąz]|zgód|zezw[oaó]l|pozw[oaó]l|dozw[oaó]l|dopuszcz|dopuści|zatwierdz|zaakcept|akcept|uwzględni|udziel|przyzna[ćłnj]|aprob|uzna[ćłnjw]|nakaz|przyję|przyją|przyjm|uchwal|wybra[ćłn]|wybier)/u,
    // „Zablokuj dostęp” odmawia go tak jak „zakaż”, a wobec „odblokuj” zostaje blokadą.
    b: /^(?:odm[oó]w|odmawia|odrzuc|oddal|zakaz|sprzeciw|zabr[oa]n|wzbr[oa]n|(?:za)?blok(?:uj|ow))/u },
  { name: "zmiana",
    a: /^(?:wzr[oó]s|wzrast|rośnie|rosn|rósł|rosł|zwiększ|podwyż|zwyżk|przyrost|przyby[łw]|podnos|podni[eoó][sś]|zawyż)/u,
    b: /^(?:spad|malej|malał|zmalał|zmniejsz|obniż|opuść|opuszcz|opuści|zniżk|ubyt|uby[łw]|zaniż)/u },
  { name: "zasilanie", a: /^włącz(?!n)/u, b: /^wyłącz(?!n)/u },
  { name: "otwarcie", a: /^(?:otw[oó]rz|otwier|otwar|czynn(?:[yaeią]|ego|ej|ym|ych|ymi)$)/u, b: /^(?:zamkn|zamyka|zamknię|nieczynn)/u },
  { name: "znak", a: /^(?:dodatni|pozytywn|korzystn|plus(?:em|ie)?$)/u, b: /^(?:ujemn|negatywn|niekorzystn|minus(?:em|ie)?$)/u },
  { name: "granica", a: /^(?:minimaln|minimum|najniższ)/u, b: /^(?:maksymaln|maksimum|najwyższ)/u },
  { name: "wynik", a: /^(?:zysk|wygra|sukces|zwycię)/u, b: /^(?:strat(?:$|[ayęąn]|om|ami|ach)|strac(?:i|ą|ę|on)|przegra|porażk|klęsk)/u },
  { name: "handel", a: /^(?:kupi|kupuj|kupn|naby[łwćt]|zakup)/u, b: /^(?:sprzeda|zby[łwćt]|zbyci)/u },
  { name: "poziom",
    a: /^(?:wyższ|wyżej|górn(?!i[kc])|powyżej|większ|więcej|wysok(?:[iaąo]|ie|iego|iej|im|ich|imi)$|duż(?:[yaeąo]|ego|ej|ym|ych|ymi)$|gór(?:[ęąay]|ze)$)/u,
    b: /^(?:niższ|niżej|doln|poniżej|mniejsz|mniej$|nisk(?:[iaąo]|ie|iego|iej|im|ich|imi)$|mał(?:[yaeąo]|ego|ej|ym|ych|ymi)$|d[oó]ł$|doł(?:u|em)$|dole$)/u },
  { name: "kierunek", a: /^lew(?:[aoyąe]|ego|ej|ym)$/u, b: /^praw(?:[aoyąe]|ego|ej|ym)$/u },
  { name: "pora", a: /^(?:rano|rankiem|porann)/u, b: /^wieczor/u },
  { name: "kolejność", a: /^(?:wcześni|najwcześni)/u, b: /^(?:późni|najpóźni)/u },
  { name: "rozliczenie", a: /^zgóry$/u, b: /^zdołu$/u },
  { name: "głos", a: /^za$/u, b: /^przeciw(?:ko)?$/u },
  { name: "bilans", a: /^(?:(?:przy|do)ch[oó]d(?:$|[uy]|em|zie$|ów|om|ami|ach|ow)|eksport|wpływ[yuó]|należnoś)/u, b: /^(?:kosz(?:t|cie$)|wydat|import|zobowiąza)/u },
  { name: "kwantyfikator", a: /^(?:zawsze|wszys[ct]|każd)/u, b: /^(?:nigdy|nikt|nikogo|nikomu|żad[ne])/u },
  // Dalsze pary zachowują resztę zdania, a odwracają cechę, etap albo czynność.
  { name: "wiek", a: /^(?:młod(?!zież)|najmłod|now(?:[yaeąi]|ego|ej|ym|ych|ymi|emu)$|nowsz|najnowsz)/u,
    b: /^(?:(?:star|używan)(?:[yaeą]|ego|ej|ym|ych|ymi|emu)$|starzy$|starsz|najstarsz)/u },
  { name: "długość", a: /^(?:dług(?:[iaąo]|ie|iego|iej|im|ich|imi)$|długo\p{L}{4,}|dłuż|najdłuż|przedłuż|wydłuż)/u, b: /^(?:krót|najkrót|króc|skróc|skrac)/u },
  { name: "waga", a: /^(?:cięż(?!ar)|najcięż)/u, b: /^(?:lekk|lżej|najlżej)/u },
  { name: "jakość", a: /^(?:lepsz|lepiej|najlep|dobrze$|dobr(?:[yaeą]|ego|ej|ym|ych|ymi)$)/u, b: /^(?:gorsz|gorzej|najgor|źle$|zł(?:[yaeą]|ego|ej|ym|ych|ymi)$)/u },
  { name: "tempo", a: /^(?:szybsz|szybciej|szybk|najszyb|przy[sś]piesz)/u, b: /^(?:wolniej|najwolniej|powoln|powoli$|opóźni|spowolni|spowaln|(?:za|wy|po)?ham(?:uj|ow))/u },
  { name: "cena", a: /^(?:tańsz|taniej|najtań|tani(?:[aeoą]|ego|ej|m|ch|mi)?$|potani|stani(?:eć|ej|ał|el))/u,
    b: /^(?:droższ|drożej|najdroż|drog(?:[aiąo]|ie|iego|iej|im|ich|imi)$|podroż|zdroż)/u },
  { name: "częstość", a: /^(?:częst|częściej|najczęś)/u, b: /^(?:rzadk|rzadziej|rzadsz|najrzad|nieczęst)/u },
  { name: "temperatura", a: /^(?:zimn|chłod|schł[oa]dz|schłodź|ochł[oa]dz|zamr[oa]|mroż|mroź)/u,
    b: /^(?:ciepł|ciepl|gorąc|goręt|podgrz|ogrz|rozgrz|zagrz|nagrz|grzej|rozmr|odmr)/u },
  { name: "pełność", a: /^(?:pełn(?:[yaeą]|ego|ej|ym|ych|ymi)$|napełn|zapełn)/u, b: /^(?:pust|opróżn)/u },
  { name: "całość", a: /^(?:całkowi|całoś|cał(?:[yaeą]|ego|ej|ym|ych|ymi)$|zupełn)/u, b: /^(?:częściow|część$|części$|częścią$)/u },
  { name: "jawność", binary: true, a: /^jawn/u, b: /^(?:tajn|poufn)/u },
  { name: "własność", a: /^(?:publiczn|państwow)/u, b: /^prywatn/u },
  { name: "trwałość", a: /^(?:(?:stał|trwał)(?:[yaeą]|ego|ej|ym|ych|ymi)$|trwale$|bezterminow|dożywotni)/u, b: /^(?:tymczasow|zmienn|przejściow|doraźn|okresow|czasowo$|chwilow)/u },
  { name: "wnętrze", a: /^(?:wewnętrzn|wewnątrz)/u, b: /^(?:zewnętrzn|zewnątrz|nazewnątrz)/u },
  { name: "południk", a: /^północ/u, b: /^połudn/u },
  { name: "równoleżnik", a: /^wsch[oó]d(?:$|[uy]|em|zie$|ni|ów|om|ami|ach)/u, b: /^zach[oó]d(?:$|[uy]|em|zie$|ni|ów|om|ami|ach)/u },
  { name: "przód", a: /^(?:przedni|prz[oó]d(?:$|u|em|zie)|naprzód$)/u, b: /^(?:tyln|tył(?:$|u|em)|wstecz)/u },
  { name: "aktywa", a: /^aktyw(?:a|ów|om|ami|ach)$/u, b: /^pasyw(?:a|ów|om|ami|ach)$/u },
  { name: "prawda", binary: true, a: /^(?:prawdziw|prawd(?:[aęyą]|zie)$)/u, b: /^(?:fałsz|kłam)/u },
  { name: "zasięg", a: /^krajow/u, b: /^(?:zagraniczn|międzynarodow)/u },
  { name: "tryb", a: /^(?:ręczn|manualn)/u, b: /^(?:automat|samoczynn)/u },
  { name: "osoba", a: /^fizyczn/u, b: /^prawn(?:[aąey]|ej|ych|ym|ymi)$/u },
  { name: "siła", a: /^(?:siln(?!i[kc])|mocn|najsiln|najmocn)/u, b: /^(?:słab|najsłab)/u },
  { name: "trudność", a: /^(?:łatw|najłatw|ułatw)/u, b: /^(?:trudn|najtrudn|utrudn)/u },
  { name: "sprzedaż", a: /^hurt/u, b: /^detal/u },
  { name: "ocena", a: /^(?:zalet|korzyś|atut)/u, b: /^(?:wad(?:$|[ayęąo]|om|ami|ach|zie)|mankament)/u },
  { name: "saldo", a: /^(?:nadwyżk|nadpłat|nadpłac|nadmiar)/u, b: /^(?:niedob[oó]r|niedopłat|niedopłac|deficyt)/u },
  { name: "doba", a: /^(?:dzień$|dzienn(?:[yaeą]|ego|ej|ym|ych|ymi|ie)$)/u, b: /^(?:noc[yą]?$|nocn(?:[yaeą]|ego|ej|ym|ych|ymi|ie)$)/u },
  { name: "etap", a: /^(?:począt|wstępn|pierwsz|rozpocz|zacz(?:yn|n|ą|ę))/u, b: /^(?:koniec$|końc|ostateczn|ostatni(?!o)|(?:za|s|u)?kończ|upływa|upłyn|mija|minie$)/u },
  { name: "czas", a: /^(?:przyszł|następn|kolejn)/u, b: /^(?:przeszł|ubiegł|minion|zeszł|poprzedn)/u },
  { name: "ruch", a: /^(?:(?:przy|do|we?)(?:jazd|jeźdz|jecha|jeżdż|lot|lec|latuj|pływ|płyn|w[oó]z|wie[źz]|woż|chodz|szed|szł|jś[ćc]|jd)|napływ)/u,
    b: /^(?:ode?|wy)(?:jazd|jeźdz|jecha|jeżdż|lot|lec|latuj|pływ|płyn|w[oó]z|wie[źz]|woż|chodz|szed|szł|jś[ćc]|jd)/u },
  { name: "łączenie", a: /^(?:pod|przy|do|za|po)łącz(?!n)/u, b: /^(?:od|roz)łącz(?!n)/u },
  { name: "blokada", a: /^(?:za)?blok(?:uj|ow|ad)/u, b: /^odblok/u },
  { name: "szyfr", a: /^(?:za)?(?:szyfr|kod(?:uj|ow))/u, b: /^(?:od|roz|de)(?:szyfr|kod)/u },
  { name: "instalacja", a: /^(?:za|z|po)?instal/u, b: /^(?:od|de)instal/u },
  { name: "rejestr", a: /^za(?:log|rejestr|meld)/u, b: /^wy(?:log|rejestr|meld)/u },
  { name: "ładunek", a: /^(?:za|na)?ład(?:uj|ow|un)/u, b: /^(?:roz|wy)ład/u },
  { name: "opakowanie", a: /^(?:za|s|o)?pak(?:uj|ow)/u, b: /^(?:roz|wy|od)pak/u },
  { name: "gwint", a: /^(?:do|przy|w|za|s)krę[cć]/u, b: /^(?:od|wy|roz)krę[cć]/u },
  { name: "montaż", a: /^(?:z|za|w|przy)?mont(?:aż|uj|ow)/u, b: /^(?:de|roz|wy|od)mont/u },
  { name: "aktywacja", a: /^aktyw(?:uj|ow|acj)/u, b: /^dez?aktyw/u },
  { name: "zatrudnienie", a: /^zatrudni/u, b: /^zw[oa]lni/u },
  { name: "magazyn", a: /^(?:przyję|przyją|przyjm)/u, b: /^(?:wyda[ćłnj]|wyda$|wydan|wydaw(?:a|an)|wypis(?:a[ćłn]|z|uj|yw))/u },
  { name: "skład", a: /^(?:u?tw[oó]rz|założ|zarejestr|zapis(?:a|z|yw)|doda[ćłnj]|doda$|dodan|dodaw|dolicz|dopis)/u, b: /^(?:usu[ńn]|usunię|usuw|odejm|odję|odlicz|skreśl|wykreśl)/u },
  { name: "moc", a: /^(?:potwierdz|potwierdź|powoł|zwoł|utrzym|podtrzym|zachow(?:a|uj)|wprowadz|wprowadź|ustan[oa]w|zastos)/u,
    b: /^(?:anul|odwoł|unieważ|wycof|uchyl|znie[sś]|zni[oó]s|utrat|u?trac[iąę]|obal[aeio])/u },
  { name: "postępowanie", a: /^wszcz/u, b: /^um[oa]rz/u },
  // „Skaza” i „skazy” to wada, więc biegun wymaga form czasownika „skazać”.
  { name: "wyrok", a: /^skaz(?:a[ćłln]|uj|ywa)/u, b: /^uniewinni/u },
  { name: "weto", a: /^podpi(?:s(?:a[ćłln]|uj|ywa)|sz)/u, b: /^(?:zawet(?:ow|uj)|wet(?:o|a|em|ow(?:a|ał|ała|ało|uje)?)$)/u },
  { name: "nauka", a: /^początkując/u, b: /^zaawansowan/u },
  { name: "opłata", a: /^(?:zwr[oó][tcć]|zwraca)/u, b: /^(?:pobier|pobra|nalicz)/u },
  // „Podpisać umowę” i „zawierać umowę” ją zawierają. „Wypowiedział” i „wypowie” też ją kończą, a „wypowiedź” jest zdaniem.
  { name: "umowa", a: /^(?:przedłuż|odn[oa]wi|zawar[tcł]|zawrz|zawier(?:a|ać|ał|aj|an)|podpi(?:s(?:a[ćłln]|uj|ywa)|sz))/u,
    b: /^(?:wypowi(?:edz|edzia|ada|e$|esz$|emy$|ecie$)|rozwiąz(?:a|u)|zerwa)/u },
  { name: "ubiór", a: /^(?:załóż|założ|zakłada)/u, b: /^zd(?:ejm|ję[tcł]|jął|jąć)/u },
  { name: "budowa", a: /^(?:z|wy|od)?budow(?:a[ćłn]|uj)/u, b: /^(?:z|wy)burz/u },
  { name: "pismo", a: /^wni(?:eść|ós[lł]|os[lł]|esi|os[ąę]$)/u, b: /^(?:wy)?cof(?:n|a[ćłnj])/u },
  { name: "rygor", a: /^(?:zaostrz|obostrz)/u, b: /^(?:z?łagodz|łagodn|poluz|rozluźn)/u },
  { name: "przesyłka", a: /^(?:odda(?:[ćłnj]|$|w)|nada[ćłnjw]|nadan|wysła|wyśl|wysył|przesła|prześl|przesyła)/u, b: /^(?:odebra|odbier|odbi[oó]r(?!c)|otrzym)/u },
  { name: "przyczyna", a: /^(?:ponieważ|gdyż|bo|dlatego|skoro|zpowodu|dzięki|wskutek|naskutek)$/u, b: /^(?:chociaż|choć|mimo|pomimo|wbrew|niezależnie)$/u },
  { name: "zależność", a: /^zależnie$/u, b: /^niezależnie$/u },
  // „Wchodzi w życie” i „zaczyna obowiązywać” otwierają obowiązywanie, a „traci moc” i „przestaje obowiązywać” je kończą.
  { name: "obowiązywanie", a: /^moc(?:start|trwa)$/u, b: /^(?:mockoniec$|wygas)/u },
  { name: "egzamin", a: /^(?:zda(?:[ćł]|ł[aoy]|li|n[yaeo]|nego|nej|nych|wa\p{L}*)$|zalicz(?!k))/u, b: /^obl(?:a(?:[ćł]|ł[aoy]|li|n[yaeo]|nego|nej|nych)$|ew)/u },
  { name: "dowód", a: /^(?:wykaz(?:a[ćłln]|uj|yw)|stwierdz|stwierdź)/u, b: /^wyklucz/u },
  { name: "stanowisko", a: /^awans/u, b: /^z?degrad/u },
  { name: "poprawność", binary: true, a: /^(?:poprawn|prawidłow)/u, b: /^(?:błędn|niepoprawn|nieprawidłow|wadliw)/u },
  { name: "skutek", a: /^(?:powoduj|spowodowa|wywołuj|wywoła[łln])/u, b: /^zapobie(?:g|ż)/u },
  { name: "przerwa", a: /^wzn[oóa]w/u, b: /^(?:zawie[sś]|zawiesz|wstrzym)/u },
  // „Przyznano zasiłek” i „odebrano zasiłek”. „Laureat odebrał nagrodę” mówi jednak o odbiorze,
  // więc biegun obejmuje tylko formy bez wykonawcy: „odebrano”, „odebrany”, „odebrać”.
  { name: "uprawnienie", a: /^przyzna[ćłnj]/u, b: /^(?:odebra(?:no|ć|n[yaeio]\p{L}*)|odbiera(?:no|ć|n[yaeio]\p{L}*))$/u },
  // „Zamówił towar” i „zwrócił towar”. „Zwrot” opłaty stoi też naprzeciw „pobrania”, więc zostaje drugim odczytem.
  { name: "zamówienie", a: /^zam(?:ów|awia(?!ją?c))/u, b: /^(?:zwr[oó][tcć]|zwraca)/u },
  // „Pamiętaj” i „nie zapomnij” znaczą to samo, a „nie pamiętaj” odwraca polecenie.
  { name: "pamięć", binary: true, a: /^pamięt/u, b: /^zapom(?:n|ina)/u },
  { name: "ściana", a: /^nośn(?:[yaeą]|ego|ej|ym|ych|ymi)$/u, b: /^działow(?:[yaeą]|ego|ej|ym|ych|ymi)$/u },
  { name: "jadalność", a: /^jadaln/u, b: /^trując/u },
  { name: "krotność", a: /^jednorazow/u, b: /^(?:cykliczn|wielorazow|wielokrotn|powtarzaln)/u },
  { name: "dokument", a: /^imienn(?!i[kc])/u, b: /^okaziciel/u },
  { name: "upływ", a: /^(?:wciągu|wterminie|przedupływem)$/u, b: /^poupływie$/u },
];
// Spójniki i przyimki nie niosą bieguna. Ich zmiany sprawdzają inne reguły.
const joints = new Set("i a oraz lub albo bądź ani ale lecz zaś natomiast".split(" "));
const skipped = new Set(("w we z ze na do od o u po przed pod nad przy dla się wobec czy niż jak to jest są " +
  "był była było były podczas").split(" ").concat([...joints]));

// Rdzenie ruchu do środka i na zewnątrz: „wpłata” i „wypłata”, „przyjazd” i „odjazd”. Lista jest zamknięta,
// bo „wkład” i „wykład” nie są przeciwne, a dowolna para „w-” i „wy-” objęłaby też poprawioną literówkę.
const turning = new RegExp("^(?:pła[tcć]|pły[nw]|jś[cć]|jd|sz(?:ed|ł|l)|chod[zź]|jazd|jech|jeżdż|jeźdz|jedzi|pis|prowad|" +
  "nie[sś]|nos|ni[oó]s|w(?:ie[zź]|i?[oó][zźż])|lot|dech|dych|lew|la[ćłn]|pu(?:ś|szcz)|su[nw]|syp|pomp|mont|kręc|" +
  "tł[ao]cz|pi(?:ą[ćłw]|ęt|na)|si(?:ą[śd]|ad)|ciąg[na])", "u");
// Niektóre słowa mają dwa odczyty: „przyjąć” ofertę (wobec „odrzucić”) i „przyjąć” towar (wobec „wydać”),
// „wpływy” wobec „wydatków” i wobec „wypływów”, „wprowadzić” wobec „znieść” i wobec „wyprowadzić”.
// Drugi odczyt daje osobny wiersz zdania, więc każda para zachowuje własne porównanie.
const second = { zgoda: ["magazyn", "blokada", "uprawnienie"], bilans: ["ruch"], moc: ["pismo"], etap: ["nauka"], "długość": ["umowa"],
  "skład": ["ubiór"], rejestr: ["skład"], "przesyłka": ["uprawnienie"], weto: ["umowa"], "opłata": ["zamówienie"], przyczyna: ["zależność"] };
// Słowa w dokumencie się powtarzają, więc odczyt jednego słowa wystarczy zapamiętać.
const known = new Map();
function bared(word) {
  const stem = anchorStem(word);
  return stem.length > 3 ? stem.replace(/[aąeęioóuy]$/u, "") : stem;
}
// Wymiana głosek w odmianie krótkich słów: „miód” i „miodu”, „cukier” i „cukru”, „zamek” i „zamka”, „ojciec” i „ojca”.
const steady = (stem) => stem.replace(/ó/gu, "o")
  .replace(/^(?=.{5,6}$)(.*[aeiouy].*[^aeiouy])ie([ckłlnr])$|^(?=.{4,5}$)(.*[aeiouy].*[^aeiouy])e([ckłlnr])$/u, "$1$2$3$4").replace(/cc$/u, "c");
function read(word) {
  let entry = known.get(word);
  if (entry) return entry;
  const bare = bared(word);
  entry = { key: steady(bare).slice(0, 5), pole: null, turn: null, other: null };
  for (const group of groups) {
    const side = group.a.test(word) ? "a" : group.b.test(word) ? "b" : "";
    if (!side) continue;
    if (!entry.pole) entry.pole = [group, side];
    else if (second[entry.pole[0].name].includes(group.name)) entry.other = { pole: [group, side] };
    if (entry.other || !second[entry.pole[0].name]) break;
  }
  // „Dzień” ma przeciwny biegun „noc” i jest też jednym z okresów: „raz dziennie” i „raz w tygodniu”.
  const value = variant(word);
  if (value && !entry.pole) entry.value = value;
  else if (value && !entry.other) entry.other = { value };
  // „Wpłata” i „wypłata”, „połączenia przychodzące” i „wychodzące”: ten sam rdzeń, a kierunek do środka albo na zewnątrz.
  // „Oddech” nie jest ruchem na zewnątrz: „weź wdech” i „weź oddech” znaczą to samo.
  // „Wypisać” pacjenta stoi naprzeciw „przyjąć”, a „wypisać” nazwisko naprzeciw „wpisać”, więc zachowuje oba odczyty.
  // „Zapisać” ucznia do szkoły też stoi naprzeciw „wypisać” go ze szkoły.
  const inward = word.match(/^(wy|we|w|przy|ode|od(?!d))(\p{L}{3,})$/u) ?? word.match(/^(za)(pis\p{L}*)$/u);
  if (inward && turning.test(inward[2])) {
    const turn = ["~" + bared(inward[2]).slice(0, 5), /^(?:wy|od)/u.test(inward[1]) ? "wy" : "w"];
    if (!entry.pole && !value) entry.turn = turn;
    else if (!entry.other && entry.pole && /^(?:moc|pismo|magazyn|skład)$/u.test(entry.pole[0].name)) entry.other = { turn };
  }
  if (known.size > 20000) known.clear();
  known.set(word, entry);
  return entry;
}
// Bieguny słów bez oceny zdania: „wyłączyć” daje „zasilanie: b”, a „wypłacić” ruch na zewnątrz.
export function poles(words) {
  const out = new Map();
  const put = (name, side) => out.set(name, (out.get(name) ?? "") + side);
  for (const word of words) {
    const { pole, turn } = read(word);
    if (pole) put(pole[0].name, pole[1]);
    else if (turn) put(turn[0].slice(0, 4), turn[1] === "wy" ? "b" : "a");
  }
  return out;
}
export function opposed(left, right) {
  const [p, q] = [left, right].map(poles);
  const only = (x, side) => x && !x.includes(side);
  return [...p].some(([name, x]) => (only(x, "a") && only(q.get(name), "b")) || (only(x, "b") && only(q.get(name), "a")));
}
const key = (word) => read(word).key;
const pole = (word) => read(word).pole;
// Przyimek miejsca albo czasu pozostaje poza odczytem reszty zdania. Liczy się tylko jego zamiana na inny.
const above = { nad: "a", ponad: "a", pod: "b", przed: "c", po: "d", podczas: "e" };

// Trasa „z X do Y” zachowuje wszystkie słowa po odwróceniu, więc wymaga osobnego odczytu.
const word = "[\\p{L}\\d]+";
const forward = new RegExp(`(?:^| )(?:z|ze|od) +((?:${word} +){1,3}?)(?:do|na) +(${word}(?: +${word})?)`, "giu");
const backward = new RegExp(`(?:^| )(?:do|na) +((?:${word} +){1,3}?)(?:z|ze|od) +(${word}(?: +${word})?)`, "giu");
function routes(text) {
  const out = [];
  // Drugie słowo końca trasy bywa już spójnikiem następnej części zdania. Wielka litera „A” w „systemu A” jest nazwą.
  const inner = (part) => part.trim().split(/ +/u);
  const tail = (part) => inner(part).filter((x, i) => !i || /^\p{Lu}$/u.test(x) || !skipped.has(x.toLowerCase()));
  const add = (from, to) => {
    if (!/^\d/u.test(from[0]) && !/^\d/u.test(to[0])) out.push([from, to].map((side) => side.map((x) => key(x.toLowerCase()))));
  };
  for (const m of text.matchAll(forward)) add(inner(m[1]), tail(m[2]));
  for (const m of text.matchAll(backward)) add(tail(m[2]), inner(m[1]));
  return out;
}

// „50 osób lub więcej” i „nie mniej niż 50 osób” to granice liczby. Porównuje je sygnał GRANICA.
const bound = /(?<![\p{L}\d])nie +(?:mniej|więcej) +niż +(?=\d)|(\d(?:[ ,.]?\d)*(?: *[%€$]| +[\p{L}²³]+\.?){0,2}) +(?:lub|albo|bądź|i) +(?:więcej|mniej)(?![\p{L}\d])/giu;

// Zwroty z kilku słów o początku i końcu obowiązywania czytamy jak jedno słowo.
const force = /(?<![\p{L}\d])(?:(w(?:chodz|ejd|ejś|esz|szed)\p{L}* +w +życie|w +życie +w(?:chodz|ejd|ejś|esz|szed)\p{L}*|(?:zaczyna|zaczną|zacznie|zacz[ęą])\p{L}* +obowiązywać)|(?:u|s)?tra(?:c|t)\p{L}* +mocy?|przesta(?:j|n|ł)\p{L}* +obowiązywać)(?![\p{L}\d])/giu;
// „Wejście umowy w życie” rozdziela zwrot nazwą aktu.
// „Zachowuje moc” i „pozostaje w mocy” mówią, że przepis dalej obowiązuje, więc stoją naprzeciw „traci moc”.
const lasting = /(?<![\p{L}\d])(?:zachow\p{L}* +mocy?|pozosta\p{L}* +w +mocy)(?![\p{L}\d])/giu;
// „Awansował” i „został awansowany” znaczą to samo, więc posiłkowe „został” przy awansie nie wchodzi do odczytu.
const rank = /(?<![\p{L}\d])zosta(?:ł[aoy]?|li|nie|ną|ć) +(?=(?:z?degrad|awans)\p{L}*(?![\p{L}\d]))/giu;
const entry = /(?<![\p{L}\d])wejści\p{L}* +((?:\p{L}+ +){0,4}?)w +życie(?![\p{L}\d])/giu;

// „Umowa najemcy z wynajmującym” wiąże obie strony tak samo jak „umowa wynajmującego z najemcą”.
export const mutual = /(?<![\p{L}\d])((?:umow|porozumieni|ug[oó]d|sp[oó]r|rozm[oó]w|spotkani|współprac|negocjacj|konflikt)\p{L}* +\p{L}+(?:a|ego|[iy]|ów|[iy]ch) +)ze?(?= +\p{L}+(?:em|ą|[iy]m|mi)(?!\p{L}))/giu;

// „Nie później niż w piątek” i „najpóźniej w piątek” to ta sama granica, nie dwa bieguny.
const latest = /(?<![\p{L}\d])nie +(później|wcześniej) +niż(?![\p{L}\d])/giu;

export function readOpposites(raw, location, list) {
  // Długie zdanie urzędowe też ma jeden sens. Granica chroni tylko przed tekstem bez kropek.
  if (raw.length > 1500) return;
  const joined = joinVariants(joinMoments(raw)).replace(rank, "").replace(mutual, "$1i").replace(entry, "mocstart $1").replace(lasting, "moctrwa").replace(force, (all, start) => start ? "mocstart" : "mockoniec").replace(/(?<![\p{L}\d])(?:(z) +(góry|dołu|powodu)|(na) +(skutek)|(w) +(ciągu|terminie)|(przed) +(upływem)|(po) +(upływie))(?![\p{L}\d])/giu,
    (...m) => m.slice(1, 11).join("")).replace(bound, "$1").replace(latest, "naj$1");
  const lower = joined.toLowerCase();
  // Znak wyróżnienia przy słowie może być dosłowny, więc „_nie_” nie liczy się jako przeczenie.
  const tokens = lower.match(/[\p{L}\d_*`~\\]+|[,;:()–—]/gu) ?? [];
  // „Najpierw zapłać, a następnie wyślij” i „najpierw zapłać, potem wyślij” znaczą to samo.
  const words = tokens.map((x) => x.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, "")).map((x) => x === "następnie" ? "potem" : x);
  if (!words.length || words.length > 250) return;
  if (build(words, tokens, joined, location, list, false)) build(words, tokens, joined, location, list, true);
}

// „alt” wybiera drugi odczyt słów, które go mają. Wynik mówi, czy zdanie ma takie słowo.
function build(words, tokens, joined, location, list, alt) {
  const frame = [], poles = [], line = [], places = [], seats = [], moments = [];
  let dual = false;
  const put = (mark, read, group = "", kin = group) => {
    frame.push(mark);
    line.push({ read, group, kin });
  };
  for (let i = 0; i < words.length; i++) {
    let word = words[i], negated = "";
    if (!word || joints.has(word)) {
      if (line.length && line.at(-1) && (word || /[,;:()–—]/u.test(tokens[i]))) line.push(null);
      continue;
    }
    if (/[^\p{L}\d]/u.test(word) || (word === "nie" && tokens[i] !== word)) {
      put("_" + word, "_" + word);
      continue;
    }
    if (word === "nie" && words[i + 1] && !/[^\p{L}\d]/u.test(words[i + 1]) && !skipped.has(words[i + 1])) {
      negated = "nie";
      word = words[++i];
    } else {
      const prefix = word.match(/^(nie(?=.{4})|bez(?=.{5}))/u);
      if (prefix && !pole(word)) {
        negated = prefix[1];
        word = word.slice(negated.length);
      }
    }
    const moment = !negated && momentAt(words, i);
    // „Przed wizytą i po wizycie” to para równorzędna, więc jej kolejność nic nie zmienia.
    const paired = i > 2 && joints.has(words[i - 1]) && (above[words[i - 3]] || momentAt(words, i - 3)) && key(words[i - 2]) === key(words[i + 1] ?? "");
    const seat = (list, side, name) => {
      if (paired && list.length) list.at(-1)[1] = [...list.at(-1)[1] + side].sort().join("");
      else list.push([name, side]);
    };
    if (moment) seat(moments, moment[1], moment[0]);
    if (!negated && above[word]) {
      places.push(above[word]);
      seat(seats, above[word], "");
    }
    // „Między posiłkami” wskazuje chwilę, a „między 5 a 10” granice liczby.
    if (moment?.[1] === "g") continue;
    if (!negated && skipped.has(word)) continue;
    const entry = read(word), other = alt && entry.other;
    if (entry.other) dual = true;
    const found = other ? other.pole : entry.pole, turn = other ? other.turn : entry.turn;
    const value = other ? other.value : entry.value;
    if (found) {
      const [group, side] = found;
      const value = !negated ? side : group.binary ? (side === "a" ? "b" : "a") : negated + ":" + side;
      poles.push(group.name + ":" + value);
      put("#" + group.name, group.name + ":" + value, group.name);
    } else if (value) {
      const full = (negated && negated + ":") + value.join(":");
      poles.push(full);
      put("#" + value[0], full, "", value[0]);
    } else if (turn) {
      const value = (negated && negated + ":") + turn.join(":");
      poles.push(value);
      put("#" + turn[0], value);
    } else {
      if (negated) poles.push(negated + ":" + key(word));
      put(key(word), (negated && negated + ":") + key(word));
    }
  }
  if (!frame.length) return false;
  // Bieguny różnych grup w jednej części zdania wiążą się ze sobą: „koszty spadły”. Samotny biegun wiąże się z resztą słów.
  // Części równorzędne można przestawiać, dlatego ich kolejność nie wchodzi do odczytu.
  // „Sprzedawca i kupujący” to para równorzędna: orzeczenie dotyczy obu stron w każdej kolejności.
  const parts = [[]];
  for (let i = 0; i < line.length; i++) {
    const item = line[i], last = parts.at(-1).at(-1);
    if (item) parts.at(-1).push(item);
    else if (last?.kin && last.kin === line[i + 1]?.kin) {
      // „Gotówką, kartą lub przelewem” to też człony równorzędne.
      last.read = [...last.read.split("+"), line[++i].read].sort().join("+");
    } else parts.push([]);
  }
  const full = parts.filter((x) => x.length);
  const order = full.map((part) => {
    const bound = part.filter((x) => x.group);
    return (new Set(bound.map((x) => x.group)).size > 1 ? bound : part).map((x) => x.read).join(" ");
  }).sort().join(" / ");
  const row = {
    context: [...new Set(frame)].sort().join(" "),
    value: [...new Set(poles)].sort().join(" "),
    frame: frame.join(" "),
    order,
    shape: full.map((x) => x.length).sort().join(" "),
    routes: routes(joined),
    // „Przed wizytą zadzwoń, a po wizycie napisz”: przy tym samym szyku liczy się też kolejność przyimków.
    seats: seats.join(""),
    places: places.sort().join(""),
    moments,
    sides: sides(words, key, (x) => joints.has(x) || skipped.has(x) || x === "nie"),
    digits: /\d/u.test(joined),
    joined,
    location,
  };
  row.whole = [row.value, row.seats, row.moments.join(), row.frame, row.order, row.sides.map((x) => x.mark + ":" + x.first[0]).join(","), row.routes.map((x) => x[0].join(" ") + ">" + x[1].join(" ")).join(";")].join("|");
  list.push(row);
  return dual;
}

const fits = (p, q) => p.every((x, i) => i >= q.length || x === q[i]);
// Dodany przecinek zmienia podział na części, a nie sens. Porównanie wymaga tego samego podziału.
const reversed = (x, y) => x.frame === y.frame && x.shape === y.shape && x.order !== y.order;
// „Z Krakowa do Gdańska” i „z Gdańska do Krakowa” to odwrócona trasa.
function turned(x, y) {
  const back = (a, b) => fits(a[0], b[1]) && fits(a[1], b[0]) && !fits(a[0], a[1]);
  const kept = (a, b) => fits(a[0], b[0]) && fits(a[1], b[1]);
  return x.routes.some((a) => y.routes.some((b) => back(a, b)) && !y.routes.some((b) => kept(a, b)) &&
    !x.routes.some((b) => back(a, b)));
}

// „Przyjęcia wstrzymano do czwartku” i „przyjęcia wznowimy w czwartek” wskazują tę samą chwilę: przerwa kończy się wtedy,
// gdy wraca działanie. Odwrócony biegun idzie wtedy w parze z „do” po jednej stronie i „w” albo „od” po drugiej.
function handover(x, y) {
  const [p, q] = [x, y].map((row) => row.value.split(" ")), left = p.filter((v) => !q.includes(v)), right = q.filter((v) => !p.includes(v));
  if (left.length !== 1 || right.length !== 1 || left[0].slice(0, -2) !== right[0].slice(0, -2) || !/^[^:]+:[ab]$/u.test(left[0])) return false;
  // Poza biegunem szyk zostaje ten sam.
  if (x.frame !== y.frame || x.order.split(left[0]).join(right[0]) !== y.order) return false;
  const [a, b] = [x, y].map((row) => readPoints(row.joined.toLowerCase()).out), lead = (value) => value.replace(/[!<>…]+$/u, "");
  return a.some((m) => b.some((n) => n.key === m.key && lead(n.value) !== lead(m.value) && (m.value.endsWith("!") || n.value.endsWith("!")) &&
    !pointChanged(m.key, m.value, n.value)));
}

// „Wynajem jest tańszy niż zakup” i „zakup jest droższy niż wynajem” znaczą to samo: zmieniły się strony i biegun.
// Dalsza część zdania („, ale trwa dłużej”) mówi o pierwszej stronie, która po zamianie jest inna, więc liczy się tylko zdanie z jedną częścią.
function mirrored(x, y) {
  if (x.digits || / /u.test(x.shape) || / /u.test(y.shape) || !swapped(x.sides, y.sides)) return false;
  const [p, q] = [x, y].map((row) => row.value.split(" ")), left = p.filter((v) => !q.includes(v)), right = q.filter((v) => !p.includes(v));
  return left.length === 1 && right.length === 1 && left[0].slice(0, -2) === right[0].slice(0, -2) && /^[^:]+:[ab]$/u.test(left[0]);
}

// Zwraca pary zdań, w których porównanie odwrócono razem ze stronami, do mirroredParts.
export function compareOpposites(before, after, changes) {
  const mirrors = [];
  const index = (rows) => {
    const out = new Map();
    for (const row of rows) {
      if (!out.has(row.context)) out.set(row.context, []);
      out.get(row.context).push(row);
    }
    return out;
  };
  const left = index(before), right = index(after), seen = new Set();
  for (const [context, all] of left) {
    const other = right.get(context);
    if (!other) continue;
    // Najpierw odłóż zdania bez zmiany. Pozostałe łącz tylko w parze albo jako równe kopie.
    const count = new Map();
    for (const y of other) count.set(y.whole, (count.get(y.whole) ?? 0) + 1);
    const rows = all.filter((x) => {
      const left = count.get(x.whole) ?? 0;
      if (left) count.set(x.whole, left - 1);
      return !left;
    });
    const rest = other.filter((y) => {
      const left = count.get(y.whole) ?? 0;
      if (left) count.set(y.whole, left - 1);
      return left;
    });
    if (!rows.length || rows.length !== rest.length) continue;
    if (rows.length > 1 && !(rows.every((x) => x.whole === rows[0].whole) && rest.every((y) => y.whole === rest[0].whole))) continue;
    for (let i = 0; i < rows.length; i++) {
      if (mirrored(rows[i], rest[i])) {
        mirrors.push([rows[i].location, rest[i].location]);
        continue;
      }
      const moved = turned(rows[i], rest[i]) || swapped(rows[i].sides, rest[i].sides) ||
          movedMoment(rows[i].moments, rest[i].moments, rows[i].frame === rest[i].frame) ||
          (rows[i].frame === rest[i].frame && rows[i].seats.length === rest[i].seats.length && rows[i].seats !== rest[i].seats) ||
          (rows[i].places !== rest[i].places && rows[i].places.length === rest[i].places.length);
      if (moved || ((rows[i].value !== rest[i].value || reversed(rows[i], rest[i])) && !handover(rows[i], rest[i]))) {
        // Oba odczyty tego samego zdania wskazują jedną zmianę.
        if (seen.has(rows[i].location)) continue;
        seen.add(rows[i].location);
        changes.push({ id: "PRZECIWIENSTWO", before: rows[i].location, after: rest[i].location });
      }
    }
  }
  return mirrors;
}

const inside = (outer, inner) => outer && inner && inner.line >= outer.line && inner.line <= (outer.endLine ?? outer.line) &&
  (inner.line !== outer.line || (inner.column + [...inner.frag].length > outer.column && inner.column < outer.column + [...outer.frag].length));

// „Lot poranny jest tańszy niż lot wieczorny” → „Lot wieczorny jest droższy niż lot poranny”: pory dnia przeszły
// na drugą stronę razem z porównaniem, więc dwa krzyżowe alarmy TERMIN nie wskazują zmiany sensu.
// „Key” sprowadza formę do pory dnia, więc „kursu porannego” krzyżuje się z „kurs poranny”.
export function mirroredParts(mirrors, changes, redundant, key = (frag) => frag.toLowerCase()) {
  const low = (x) => key(x.frag);
  for (const [p, q] of mirrors) {
    const own = changes.filter((c) => c.id === "TERMIN" && !redundant.has(c) && inside(p, c.before) && inside(q, c.after));
    const crossed = own.filter((c) => own.some((d) => d !== c && low(d.before) === low(c.after) && low(d.after) === low(c.before)));
    for (const c of crossed) redundant.add(c);
  }
}

// Inny alarm w tym samym zdaniu już wskazuje podmianę. Drugi sygnał byłby powtórzeniem.
export function repeatedOpposites(changes, redundant) {
  // Indeks po wierszu: przy wielu alarmach każdy sygnał ogląda tylko swoje zdanie.
  const sides = (c) => [c.before, c.after];
  const lines = [new Map(), new Map()];
  for (const d of changes) {
    if (d.id === "PRZECIWIENSTWO" || redundant.has(d)) continue;
    sides(d).forEach((place, k) => {
      if (!place) return;
      if (!lines[k].has(place.line)) lines[k].set(place.line, []);
      lines[k].get(place.line).push(place);
    });
  }
  const covered = (outer, k) => {
    if (!outer) return false;
    for (let line = outer.line; line <= (outer.endLine ?? outer.line); line++)
      if (lines[k].get(line)?.some((inner) => inside(outer, inner))) return true;
    return false;
  };
  for (const c of changes)
    if (c.id === "PRZECIWIENSTWO" && sides(c).some(covered)) redundant.add(c);
}
