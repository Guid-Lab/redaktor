// Rzeczownik w niewłaściwej formie po liczebniku i nazwa miesiąca w mianowniku po dniu miesiąca.
const months = "(?:styczeń|luty|marzec|kwiecień|maj|czerwiec|lipiec|sierpień|wrzesień|październik|listopad|grudzień)";
const weekday = "(?:poniedziałek|wtorek|środ[aęy]|czwartek|piątek|sobot[aęy]|niedziel[aęi])";
const day = "(?:0?[1-9]|[12]\\d|3[01])";

const plural = "(?:lata|miesiące|tygodnie|kwartały|metry|kilometry|centymetry|milimetry|kilogramy|gramy|litry|hektary|tysiące|miliony|miliardy|punkty|stopnie|grosze|egzemplarze)";
// „Do 5 godziny” to skrócone „do piątej godziny”, więc te formy sprawdza się poza dopełniaczem.
const feminine = "(?:osoby|godziny|minuty|sekundy|doby|tony|sztuki)";
const genitive = "(?:lat|miesięcy|tygodni|kwartałów|osób|godzin|minut|sekund|dób|ton|sztuk|metrów|kilometrów|centymetrów|milimetrów|kilogramów|gramów|litrów|hektarów|tysięcy|milionów|miliardów|punktów|stopni|egzemplarzy)";

// 2–4, 22–24, 32–34… łączą się z mianownikiem, a pozostałe liczby z dopełniaczem.
const few = "(?:\\d?[02-9])?[2-4]";
const many = "(?:\\d?1\\d|\\d{0,2}[05-9]|\\d{1,2}1)";
const manyWords = "(?:pięć|sześć|siedem|osiem|dziewięć|dziesięć|jedenaście|(?:dwa|trzy|czter|pięt|szes|siedem|osiem|dziewięt)naście|dwadzieścia|trzydzieści|czterdzieści|" +
  "(?:pięć|sześć|siedem|osiem|dziewięć)dziesiąt|sto|dwieście|(?:trzy|cztery)sta|(?:pięć|sześć|siedem|osiem|dziewięć)set|kilka(?:naście|dziesiąt)?|parę|wiele)";

const she = "(?:osoby|godziny|minuty|sekundy|doby|tony|sztuki|strony|umowy|firmy|kobiety|sprawy|faktury|oferty|kopie|wersje|pozycje|opcje|zmiany|części|grupy|kategorie|metody|próby|" +
  "decyzje|drogi|szkoły|klasy|książki|karty|usługi|spółki|gminy|noce|lekcje|tabele|kolumny|linie|warstwy|możliwości|propozycje|przyczyny|zasady|funkcje|instytucje|ustawy|uchwały|raty)";
const it = "(?:lata|miesiące|dni|tygodnie|kwartały|metry|kilometry|centymetry|litry|kilogramy|tysiące|miliony|miliardy|punkty|egzemplarze|dokumenty|wnioski|projekty|pliki|rozdziały|etapy|warianty|" +
  "przypadki|sposoby|powody|błędy|pokoje|domy|telefony|samochody|komputery|okna|zdania|miejsca|słowa|zadania|pytania|rozwiązania|konta|stanowiska|spotkania|pisma|sklepy|budynki|artykuły|przepisy|terminy)";

// Po „pkt 5” lub „w tabeli 5” liczba jest numerem, a nie ilością.
const label = "(?<!\\p{L})(?:(?:art|ust|pkt|lit|nr|poz|rozdz|zał|tab|rys|str?|s|vol|godz|kl)\\.?|§|(?:numer|(?:pod)?punk(?:t|ci)|artyku|ustęp|paragraf|tabel|załącznik|(?:pod)?rozdzia|etap|grup|klas|krok|poziom|modu|wiersz|kolumn|lekcj|zadani|wersj|faz|część|części|ro[kc]|zeszy(?:t|ci)|wydani|tydzień|dzień)\\p{L}{0,5})";
const apart = "\\p{N} ?[.,:/] ?|/\\p{N}{1,3}(?: \\p{N}{3}){0,5} +";
const count = `(?<![\\p{L}\\p{N}_]|${apart}|${label} +)`;
const issue = `(?<![\\p{L}\\p{N}_]|${apart}|(?:nr|numer\\p{L}*|vol\\.?|zeszyt\\p{L}*|wydani\\p{L}*|tydzień|lekcj\\p{L}|zadani\\p{L}|etap|poz\\.|pkt|s\\.) +)`;
const oblique = "(?<!(?<!\\p{L})(?:od|do|ze?|ok[oó]ło|okolo|ok ?\\.|koło|podczas|dla|bez|poza|sprzed|wobec|według|powyżej|poniżej) +)";
const B0 = "(?<![\\p{L}\\p{N}_])";
const B1 = "(?![\\p{L}\\p{N}_])";

const ordinal = "(?:pierwsz|drug|trzec|czwart|piąt|szóst|siódm|ósm|dziewiąt|dziesiąt|\\p{L}{3,10}nast|dwudziest|trzydziest)(?:y|i|ego|iego|ym|im)";

export const quantity = [
  `(?=\\d)${issue}${day} +${months}(?= +(?:(?:19|20)\\d\\d|b?r\\.|roku))`,
  `${B0}(?:dzień|dnia|dniem|dniu|dn\\.|od|do|${weekday},?) +${day} +${months}`,
  `(?=\\d)${count}${many} +${plural}`,
  `(?=\\d)${count}${oblique}${many} +${feminine}`,
  `${B0}(?=[pznctm])(?<!nie +)(?:przez|za|na|co|(?:po)?trwa(?:ją|ł[aoy]?)?|ma|mają|miał[aoy]?) +(?:\\d{1,3} *[-–] *)?${few} +${genitive}`,
  `(?=\\d)${count}${oblique}${few} +(?:lat|miesięcy|tygodni|godzin|minut|sekund) +temu`,
  `(?=1)${count}(?<!(?:[-–]|(?<!\\p{L})(?:lub|albo|i|do|niż)) *)1 +(?:${genitive}|${plural}|dni)`,
  `(?=[Ww]|[Pp]rzez)${B0}(?:w +ciągu|w +terminie|przez) +(?!1 )\\d{1,3} +(?:dzień|dnia)(?! +(?:miesiąca|każdego))`,
  `(?=\\d)(?<![\\p{L}\\p{N}_.,/])\\d{1,3},\\d{1,3} +(?:${genitive}|${plural}|dni)`,
  `${B0}(?:i +pół|półtora|półtorej) +(?:${genitive}|${plural}|dni)`,
  `${B0}(?:dwa|oba|obydwa) +${she}`,
  `${B0}(?:dwie|obie|obydwie) +${it}`,
  `${B0}(?:dwa|dwie|trzy|cztery) +${genitive}`,
  `${B0}${manyWords} +(?:${plural}|${feminine})`,
  `${B0}dwutysięczn(?:y|ego|ym) +${ordinal}`,
].map(source => new RegExp(`${source}${B1}`, "giu"));
