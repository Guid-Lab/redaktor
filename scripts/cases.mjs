// Biernik zamiast dopełniacza tuż po czasowniku lub przeczeniu, np. „szukam pracę” i „nie mam czas” (references/norma.md, §3).
// Celowo pominięto „dostarczać” i „odmówić”, które łączą się też z biernikiem, oraz „boleć” i „obchodzić”.
const L = "[a-ząćęłńóśźż]";
const END = `(?!${L})`;
const any = (...items) => `(?:${items.join("|")})`;
const S = " {1,2}";

// Czasowniki z dopełniaczem. Końcówka nie obejmuje imiesłowów, np. „wymaganą zmianę”.
const stem = any(
  "(?:po)?szuka", "poszuk(?:uj|iwa)", "potrzeb(?:uj|owa)", "(?:nad)?uży(?=[ćłjw]|to)", "(?:po)?słucha", "unik(?:a|n)",
  "piln(?:uj|owa)", "przestrzega", "wymaga", "dotycz[yą]", "udziel", "dokon(?:a|uj|ywa)", "oczek(?:uj|iwa)", "(?:za)?żąda",
);
const governed = any(
  `(?!przestrzega${L}*${S}(?:${L}+${S}){1,3}przed |${L}*(?:n(?:[yaeią]|ego|emu|ych|ymi?|ej|iach)|cą)${END})${stem}${L}*`,
  "broni(?:ć|ę|my|cie|sz|ł[aoy]?|li|ł[ea][mś]|ąc)", "(?:za)?brak(?:uje|ło|owało|nie)",
  `(?:(?:na)?ucz(?:yć|ę|y|ysz|ymy|ycie|ą|ył[aoy]?|yli|ył[ea][mś])|(?:obawia|domaga|spodziewa|pozby)(?!n)${L}*|podj(?:ąć|ął|ęł[aoy]|ęli))${S}się`,
);

// Podmiot stoi zwykle przed czasownikiem, więc „nie boi się zwierzę” i „nie ma cię” pomijamy listą wyjątków.
const denied = any(
  "ma", "(?:prze)?czyta", "otrzyma", "dosta(?:je|nie)", "pod(?:a|aje)", "zawiera", "posiada", "zmieni[ai]?", "ponosi", "określa", "pobiera", "z?robi", "widzi", "zna", "lubi", "kupi", "spełnia", "zwraca", "stanowi", "zapewnia",
  `(?!(?:swo|mo|two)ją|[nstw]am${END}|(?:za)?bol|obchodzi|stać|kosztow)${L}+(?:am|em|my|sz|cie|ją|[aeiyąźś]ć|uj[eę]|[aeiyąę]ł[aoy]?|ł[ae]ś|[aeiy]li|[aęy]to|[ao]no|[aeu]jąc)`,
);
const infinitive = `${L}+(?:ć|[óeu]c)`;
const manage = `uda(?:je|ło)?${S}się`;
const modal = any(`mog${L}{1,3}`, `moż${L}+`, "mógł", `chc${L}+`, `umi${L}+`, `potrafi${L}*`, `mus${L}+`, "wolno", "należy", "trzeba", `zamierza${L}*`, manage);
const negated = `nie${S}(?:${modal}${S}${infinitive}|${denied})(?:${S}się)?`;

const never = any(
  "[sz]ię", "cię", "mię", "troch[ęe]", "troszkę", "troszeczkę", "odrobinę", "naprawdę", "proszę", "parę", "połowę", "chwil(?:k|eczk)?ę", "godzin(?:k)?ę", "minut(?:k)?ę", "sekundę", "dobę", "zimę", "wiosnę", "sobotę", "niedzielę", "środę", "drogę", "milę", "tonę", "złotówkę", "stówę",
  "imię", "ramię", "plemię", "znamię", "brzemię", "strzemię", "siemię", "ciemię", "wymię", "zwierzę", "dziecię", "niemowlę", "pisklę", "szczenię", "kocię", "cielę", "prosię", "źrebię", "jagnię", "kurczę", "książę", "dziewczę", "pacholę", "bliźnię",
  "mogę", "chcę", "muszę", "idę", "będę",
);
const person = "(?:(?:mi|ci|mu|jej|nam|wam|im|sobie|już|też|jeszcze) {1,2})?";
const object = `${person}(?:(?:tę|${L}+ą)${S})?(?!${never}${END})${L}{2,}ę`;

// Dopełnienie bez końcówki -ę wygląda jak podmiot („Nie działa internet”), więc wymagamy formy, która go tu nie ma, np. „nie mam czas”.
const plural = "(?:[aeiy]my|[aeiy]sz|[aeij]cie|ł[ae][mś]|[aeiy]li(?:śmy|ście)?|ły(?:śmy|ście)|[ao]no|[aęy]to|[aeu]jąc?|[au]j|uję|am)";
const seek = `(?!dotycz|wymaga)(?=${L}+(?:${plural}|[aioy]ć|ąć|ę|yj)(?:${S}się)?${END})${governed}`;
const able = any("mogę", "moż(?:esz|emy|ecie|na)", "mog(?:łem|łam|liśmy)", "chc(?:ę|esz|emy|ecie|ą|iał[ae][mś])", "potrafi(?:ę|sz|my|cie|ą)", "musz?(?:ę|isz|imy|icie)", "wolno", "należy", "trzeba", manage);
const lack = any(
  "ma", "mieć", "widzę", "robię",
  `(?!(?:[nw]asz|sam|tam|program|rodzimy|zimy|czyli|święto|rodzaj|kraj|zwyczaj|klawisz|afisz)${END}|czeka)${L}+${plural}`,
  `${able}${S}${infinitive}`,
);
const quality = `(?:(?:żaden|ten|to|swój|mój|twój|nasze?|wasze?|swoje|moje|twoje|jego|ich|${L}+(?:[nłwtr]y|[kg]i|[nłwtrg]e|kie|ą)) {1,2})?`;
export const thing = any(
  "czas", "kontakt", "dostęp", "telefon", "komputer", "laptop", "internet", "program", "system", "plik", "klucz", "kod", "adres", "sprzęt", "samochód", "język", "numer", "formularz", "dokument", "przycisk", "szablon", "skrypt", "moduł", "serwer", "tekst", "obraz", "link", "folder", "katalog", "raport", "wniosek", "problem", "wpływ", "sens", "powód", "wybór", "termin", "budżet", "projekt", "produkt", "profil", "certyfikat", "token", "login", "parametr", "argument", "element", "lakier", "krem", "szampon",
  "pomoc", "odpowiedź", "treść", "możliwość", "pewność", "wiadomość", "umiejętność", "świadomość", "zdolność", "płatność", "wartość", "prawo", "hasło", "konto", "zdjęcie", "wsparcie", "słowo", "pole", "miejsce", "narzędzie",
);
const action = `(?!${L}*mianie|wycenie|wstanie)${L}{3,}[ae]nie`;
const granted = any("kredyt", "rabat", "urlop", "głos", "wywiad", "ślub", "patronat", "upust", "zakup", "wybór", "wpis", "zwrot", "przelew", "podział", "odbiór", "przegląd", "pomiar");

// Łącznik na końcu oznacza wyraz podzielony między wiersze, np. „nie użyłeś wię-cej”.
export const genitiveObject = `(?:${[
  `(?:${governed}|${negated})${S}${object}`,
  `(?:${seek}|nie${S}${lack})${S}${person}${quality}${any(thing, action)}(?! (?:i|oraz|albo|lub) )`,
  `(?=udziel|dokon)${governed}${S}${person}${granted}`,
].join("|")})(?!-)`;
