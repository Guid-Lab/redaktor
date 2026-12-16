# Porównanie dwóch wersji

[redaktor](../README.md) › [dokumentacja](README.md) › porównanie dwóch wersji

Przygotuj dwa pliki tekstowe z samą treścią dokumentu. Porównanie działa lokalnie,
bez zależności zewnętrznych. Kolejność plików ma znaczenie.

```bash
node scripts/audit-pl.mjs oryginal.md wynik.md
node scripts/audit-pl.mjs oryginal.md wynik.md --json --strict
```

## Przykład z oferty

| Wersja | Zdanie |
|---|---|
| Przed | Wykonawca może dostarczyć do 150 urządzeń w ciągu 30 dni. |
| Po | Wykonawca dostarczy 150 urządzeń w ciągu 30 dni. |

Raport wskaże brak „może” (`MODALNOSC`) i „do” (`GRANICA`). Sprawdź, czy
autor chciał obiecać dostawę dokładnie 150 urządzeń. Termin pozostał ten sam.

## Wynik i kody wyjścia

W JSON tablica `changes` zawiera identyfikator reguły `id`
oraz pola `before` i `after` z numerem wiersza, kolumny i fragmentem.
Wartość `null` oznacza brak elementu po danej stronie. `checked` zlicza rozpoznane
elementy. Kod wyjścia 1 oznacza problem z wejściem. Poprawne wykonanie zwraca 0,
a przy `--strict` sygnał ryzyka zwraca 2. Jeśli zabrakło dopasowania czynności
lub rozpoznano czasownik przekazania bez ustalenia ról, sam ten brak zwraca 3.
Kod 3 dotyczy również nierozstrzygniętego odniesienia, nieporównanej
tabeli lub uwag o zakresie odczytu DOCX. Pierwszeństwo ma kod 2.

### Możliwe parafrazy

Raport pokazuje oddzielnie możliwe parafrazy (`paraphrases`), np. „musi” i „ma obowiązek”
albo „1,5 godziny” i „90 minut”. Same parafrazy nie zmieniają kodu wyjścia.
Sprawdź kontekst także w tej grupie. Algorytm szuka podmiany podmiotu, zmiany
spójnika, wyjątku, relacji czasowej i wskazanych odwołań do załączników,
tabel, punktów, sekcji i rozdziałów. Sygnał odwołania wymaga sprawdzenia celu.

## Różnice w długim tekście

```bash
node scripts/audit-pl.mjs przed.txt po.txt --evidence --html > porownanie.html
node scripts/audit-pl.mjs przed.txt po.txt --evidence --json
```

Opcja `--evidence` pokazuje całe bloki różniących się wierszy tekstu głównego.
W JSON każda strona bloku ma numer pierwszego wiersza `line` (od 1) i tablicę
`lines`. Pusta tablica oznacza brak fragmentu w tym miejscu. Program traktuje
LF i CRLF jednakowo. Przy DOCX widzisz wynik odczytu akapitów i tabel.
Raport może zawierać cały dokument, jeżeli zmieni się układ wszystkich akapitów.
Przechowuj go tak samo jak źródła.

Niezmienione wiersze pomagają umiejscowić sygnały, gdy w wielu punktach
powtarzają się te same słowa lub liczby. Skrypt zwraca uwagę też na pominięcie
„niezwłocznie” i na spójnik rozpoczynający wiersz. Bloki pokazują różnice zapisu.
Przeniesienie akapitu może dać dwa bloki, a kilka zmian w akapicie jeden.
Opcja nie zmienia kodu zakończenia `--strict`.

## Sygnały

### Możliwość i obowiązek

„Przycisk pozwala pobrać wynik” i „Przycisk pobiera wynik” różnią się
obietnicą działania. Sygnał `MODALNOSC` wskazuje też zniknięcie lub dodanie
„pozwala”, „umożliwia”, „daje możliwość” i ich odpowiedników w liczbie mnogiej.
Przy sygnale `ZAKRES-MOZLIWOSCI` sprawdź, której funkcji dotyczy opis.
„Panel pozwala zapisywać pliki. Panel wysyła raporty” po zmianie na
„Panel zapisuje pliki. Panel pozwala wysyłać raporty” opisuje inne działanie
panelu. Audyt łączy czynności z ich przedmiotami także po zmianie kolejności
zdań. Wskazuje w obu wersjach zdanie mówiące o możliwości.

Ta kontrola dotyczy krótkich tekstów (do 2400 jednostek UTF-16), w których ta sama
jednowyrazowa nazwa rozpoczyna dokładnie dwa pełne zdania w tekście albo po
dwa w każdym dziale. W drugim przypadku skrypt szuka tych samych nazw działów
na jednym poziomie. Rozpoznaje proste nagłówki Markdown z `#` i nagłówki
konspektu DOCX. Zmiana kolejności całych działów nie wywołuje tego sygnału.
Numery, powtarzające się tytuły i zagnieżdżone działy sprawdź ręcznie.

Audyt rozpoznaje wybrane
formy z „pozwala” i „pozwalają”. Opcja `--morfeusz` rozszerza listę czasowników
i pozwala zestawić „umożliwia drukowanie etykiet” lub „daje możliwość
drukowania etykiet” z „drukuje etykiety”. Skrypt szuka potwierdzenia zamiany
obu funkcji. Krótki opis może zajmować dwa wiersze prozy w jednym akapicie.
Jeśli drugie zdanie zaczyna się w tym samym wierszu, wskazanie kończy się
na kropce lub wykrzykniku pierwszego. Złożone opisy, zaimki i zmianę nazwy
czynności sprawdź ręcznie.

„Wymagane jest dołączenie kopii decyzji” wyraża obowiązek. „Dołączono kopię
decyzji” opisuje wykonanie. Audyt sygnalizuje tę różnicę jako `MODALNOSC`.
„Trzeba dołączyć kopię decyzji” może trafić do parafraz po sprawdzeniu
czynności i dokumentu. Przy niezmienionym słowie „trzeba” zamiana kopii
decyzji na kopię raportu daje `TRESC-WYMOGU`. Ta kontrola obejmuje wybrane
krótkie zdania zakończone kropką lub wykrzyknikiem w jednym lub dwóch
wierszach prozy. Warunki, listy i złożone obowiązki porównaj ręcznie.

### Etap i sposób przekazania

Sygnał `ETAP` pozwala wychwycić np. zmianę „Po nadaniu listu” na
„Po odbiorze listu”. W krótkim zdaniu podzielonym na dwa wiersze prozy
audyt uwzględnia obie części i wskazuje słowo w oryginalnym wierszu.
W prostym opisie dwóch różnych przesyłek, np. „List wysłano, a paczkę
odebrano”, skrypt dopasowuje wybrane nazwy po przestawieniu członów.
W samodzielnych zdaniach porównuje też „List zwrócono wczoraj” i „Wysłano
list wczoraj”. Wymaga tej samej nazwy i tego samego krótkiego zakończenia.

Sygnał `SPOSOB-PRZEKAZANIA` wskazuje zmianę między określeniami „osobiście”,
„pocztą” i „kurierem” przy tym samym etapie. Na przykład w zdaniu
„Umowę zwrócono pocztą, a pismo zwrócono osobiście” sprawdza, czy po redakcji
to nadal umowę zwrócono pocztą. Porównuje jedną lub dwie różne nazwy
w krótkich opisach z czasownikiem bezosobowym i sposobem na końcu członu.
Jeśli zmienił się etap, sprawdź też sposób przy sygnale `ETAP`.
„Zwrócono pismo pocztą” i „Odesłano pismo pocztą” zachowują informację o zwrocie.
Przy zaimkach, powtórzonych nazwach lub pominięciu sposobu porównaj teksty ręcznie.

Przy wykrytej zmianie wysyłki na odbiór i rozpoznanej parze osób pole `stages`
pokazuje kierunek obu relacji. To wskazówka wymagająca sprawdzenia w zdaniu.
Jeśli Jan Nowak wysłał list Oli Lis, a odbiór od Jana Nowaka potwierdziła
Ola Kłos, nie zakładaj, że odebrała go adresatka. Audyt może wskazać zmianę
etapu (`ETAP`) bez ustalania kierunku. Porównuje tylko wybrane formy imion
i nazwisk, m.in. „Jan Nowak” i „od Jana Nowaka”.

### Wykonanie, termin etapu i zlecenie

Sygnał `WYKONANIE` zwraca uwagę na różnicę między „Kontrola miała wykryć
błędy” a „Kontrola wykryła błędy”. Pierwsza wersja może opisywać cel albo
przytaczać cudzą relację. Poszukaj potwierdzenia wyniku w źródle. Skrypt
porównuje krótkie zdania z tym samym pierwszym słowem, rozpoznaną parą form
czasownika i takim samym zakończeniem. Obsługuje jedno zwykłe złamanie wiersza.
Zmiany szyku, rozbudowane opisy i wypowiedzi przytoczone sprawdź ręcznie.

`WYKONANIE` wskazuje też, że zatwierdzenie planu, przyjęcie harmonogramu
lub przyjęcie wniosku o zatwierdzenie planu zastąpiono informacją o wyniku,
np. „Zatwierdzono plan naprawy dachu” i „Dach został naprawiony”.
Ta kontrola działa w obie strony dla ośmiu wybranych nazw prac w samodzielnych
zdaniach. W dłuższym tekście sprawdź, czy inne zdanie potwierdza wykonanie.

`TERMIN-ETAPU` wiąże datę, dzień lub godzinę z etapem tej samej pracy.
W zdaniach „3 maja zatwierdzono plan naprawy dachu. 8 maja naprawiono dach.”
można przestawić całe zdania. Jeśli po przestawieniu naprawa przypada na
3 maja, a decyzja na 8 maja, raport pokaże oba zdania przy właściwych etapach.
Kontrola obejmuje dwa krótkie zdania (łącznie do 420 znaków), każde z jednym
określeniem czasu na początku lub końcu. Zdania mogą zajmować osobne
akapity, także w rewizjach DOCX. Kontrola działa dla wybranych planów,
harmonogramów, wniosków i zleceń z jednoznacznym wynikiem. W innych
opisach porównaj terminy ręcznie. Audyt rozpoznaje też godzinę z kropką
po zwykłym złamaniu wiersza, np. „o godz.” i „9.40” w kolejnym wierszu.

Sygnał `ZLECENIE` wskazuje zamianę „Zlecono sporządzenie protokołu” na
„Sporządzono protokół” albo „Protokół sporządzono”, również w drugą stronę.
Skrypt rozpoznaje wybrane nazwy czynności i ich przedmioty w krótkich
zdaniach bezosobowych. Rozpoznaje też 21 sformułowań w stronie biernej,
np. „Protokół został sporządzony”. W tym przypadku zgłasza zmianę tylko
przy porównaniu samodzielnych zdań. Po zleceniu może wystąpić jeszcze
„Zlecenie odwołano” lub „Zlecenie anulowano”, także w odwrotnym szyku.
W dłuższym tekście sprawdź ręcznie, czy i kto potwierdził wynik oraz czy
wykonano całą pracę. Przy skracaniu tekstu audyt uwzględnia też wybrane
potwierdzenia typu „Potwierdzono, że sporządzono protokół”.

### Decyzje i zgody

W krótkich zdaniach `DECYZJA` sygnalizuje m.in. zmianę „wystąpił o zgodę”
na „uzyskał zgodę” i „przyjęto wniosek” na „odrzucono wniosek”.
Przy porównywaniu samodzielnych zdań skrypt odróżnia „Przyjęto wniosek
o zatwierdzenie projektu ogrodu” od „Zatwierdzono projekt ogrodu”.
Sprawdza złożenie, przyjęcie lub rozpatrzenie wniosku dotyczącego planu,
harmonogramu, projektu, raportu, aneksu lub protokołu. Po nazwie dokumentu
wymaga tego samego krótkiego określenia w obu tekstach.
Sprawdza też wybrane nazwy instytucji, np. „stowarzyszenie” i „ministerstwo”.
Przy `STRONY-ZGODY` ustal, kto udzielił zgody lub jej odmówił i kogo dotyczyła
decyzja. Wynik wymaga sprawdzenia w obu tekstach.
W zdaniu „Komisja, na prośbę prezesa, podpisała umowę” zamiana komisji
na radę zmienia podpisującego. Zamiana prezesa na dyrektora zmienia osobę,
która o to poprosiła. Audyt rozróżnia te zmiany w krótkich zdaniach.

### Kwoty, daty i jednostki

Program porównuje także kwoty, procenty, daty, jednostki, numery przepisów,
cytaty, adresy i kod. Pomija wybrane różnice zapisu, np. „1 200,50 zł”
i „1200,5 PLN”, „w dniu dzisiejszym” i „dziś”. Uwzględnia wybrane nazwy
miesięcy oraz wybrane liczebniki słowne do 99 przy jednostkach czasu.
Porównuje też czas wyrażony przymiotnikiem z liczbą, np. „dwugodzinna przerwa” i „120 minut”.

Skrypt rozróżnia
„nie wszystkie” i samo „nie”. Rozpoznaje m.in. „10 km” i „10 kilometrów” oraz
przedziały „9.00–17.00” i „9:00–17:00”. Gdy zmieniono kwotę z kropką przed
trzema cyframi, np. „2.500 zł”, raport zaleca sprawdzenie separatora.

### Czas trwania

W wyrażeniach takich jak „przez rok”, „obowiązuje miesiąc”, „trwa godzinę”
i „potrwa tydzień” rozpoznaje czas także bez liczebnika, m.in. na końcu
zdania i przed „od”. Przy zwykłym złamaniu wiersza zachowuje obie części.
Wyrażenia z dalszym określeniem, np. „przez rok szkolny”, sprawdź ręcznie.
Po „trwa”, „potrwa” i „obowiązuje” skrypt porównuje także kwartały i półrocza,
np. „kurs potrwa dwa kwartały” i „kurs potrwa pół roku”. Rozpoznaje wybrane
liczebniki słowne do dwunastu i liczby zapisane cyframi. Samo określenie
„przez kwartał” bez takiego czasownika wymaga sprawdzenia kontekstu.
W wyrażeniach takich jak „przez dwa pełne lata” i „trwa cały miesiąc”
audyt porównuje także określenia „pełny” i „cały”. Ich dodanie, usunięcie
lub zamianę sygnalizuje jako `MIARA`. Sprawdź, czy zmienił się sposób liczenia.
Wynik przeliczenia trafia do możliwych parafraz. Dni robocze pozostają osobno.

### Początek terminu

Przy sygnale `POCZATEK-TERMINU` porównaj zdarzenie i dokument. Skrypt rozróżnia
np. „od doręczenia pisma” i „od doręczenia wezwania”. Obsługuje wybrane nazwy
i jedno zwykłe złamanie wiersza w takim wyrażeniu. Sprawdza także, czego
dotyczy kopia, odpis, oryginał, aneks lub potwierdzenie. W zdaniu „Masz 5 dni
od otrzymania potwierdzenia wpływu wniosku” liczy się otrzymanie potwierdzenia.
Przy zmianie „Masz 7 dni od otrzymania potwierdzenia złożenia skargi” na
„Masz 7 dni od chwili, gdy otrzymasz skargę” audyt pokazuje oba cytaty.
Pole `explicitRecipient` wskazuje stronę z „otrzymasz” (`before` lub `after`).
Pole `objectChanged` o wartości `true` zwraca uwagę na różnicę w nazwie
przedmiotu odbioru. Brak tego pola nie potwierdza zgodności.
Dotyczy to jednego krótkiego zdania z takim samym początkiem i terminem
w obu tekstach, także po jednym zwykłym złamaniu wiersza.
Gdy w drugiej wersji zostaje tylko „tego wniosku”, sprawdź jego odniesienie ręcznie.

### Wartości złamane między wierszami

Audyt rozpoznaje też wybrane zwroty, daty i wartości rozdzielone między dwa
wiersze prozy, np. „ma obowiązek”, „co najmniej”, „5 maja” i „20 zł netto”.
W JSON pole `endLine` wskazuje drugi wiersz dopasowania. Typowe wypunktowania,
granice akapitów i tabele wymagają osobnego sprawdzenia.

### Cenniki

W krótkich cennikach skrypt łączy kwotę z oznaczeniem, np. „A kosztuje 80 zł,
B 90 zł”. Jeśli A i B zamienią się cenami, raport pokaże obie pozycje
(`CENA-POZYCJI`). Przestawienie całych pozycji z cenami zachowa powiązania.
Mechanizm wymaga co najmniej dwóch kwot, każdej poprzedzonej unikatową wielką
literą, i tego samego zestawu liter w obu tekstach. W innych przypadkach
skrypt porównuje kwoty w kolejności wystąpienia. Sprawdź również nazwy
wielowyrazowe i powtarzające się oznaczenia.

### Zakres wyliczenia

Jeśli w dwóch wersjach te same punkty występują w innej kolejności, sprawdź,
czy zastrzeżenie nadal dotyczy tej samej pozycji. Sygnał `ZAKRES-WYLICZENIA`
obejmuje też przeniesienie warunku z wprowadzenia do jednego punktu.
Przykładowo, po zmianie „kajaki, jeśli minie burza” na „rowery, jeżeli minie
burza” skrypt wskazuje zmianę przypisania, o ile obie listy zawierają te
same pozycje i można je jednoznacznie połączyć.
W Markdown audyt rozpozna też tę samą pozycję po zmianie wyróżnienia.
Jeśli np. wyjątek przeszedł z „przewozu rowerów” na „dowóz sprzętu”,
raport wskaże oba punkty, nawet gdy nazwę usługi pogrubiono.
Jeśli kilka pakietów ma te same usługi i zastrzeżenie, audyt rozróżnia
krótkie wykazy po nagłówkach. Na przykład w ofercie „Pakiet Lato”
wyjątek „z wyjątkiem piątków” mógł przejść z transportu na serwis.
Sprawdź tę ofertę, nawet jeśli „Pakiet Zima” zawiera taki sam wyjątek.
[Warunki dopasowania wykazów](../references/audyt.md#warunek-lub-wyjątek-w-wyliczeniu).
Między wstępem a punktami i między punktami może być jeden pusty wiersz.
Skrypt uwzględnia też zastrzeżenie w kolejnym wierszu wewnątrz punktu.

~~~text
Udostępniamy:
1. taras,
   jeśli jest ciepło;
2. ogród.
~~~

W tym przykładzie po przeniesieniu warunku do punktu o ogrodzie raport
pokaże obie linie pierwszego punktu. Wcięcie musi wyrównywać początek
zastrzeżenia do treści punktu. Po przecinku lub średniku kończącym ten
wiersz musi następować kolejny punkt tej samej listy. Kontynuację po ostatnim
punkcie sprawdź ręcznie, bo może dotyczyć całego wyliczenia.
W DOCX działa to przy oznaczeniach wpisanych w tekst, np. „1)” albo „•”.
Przy odwołaniu „Rabat dotyczy tylko pierwszej pozycji z powyższej listy”
skrypt porównuje treść wskazanych pozycji. Jeśli przewóz i nocleg zamienią się
miejscami, sprawdź, która usługa nadal ma być tańsza. Kontrola obejmuje
jeden samodzielny wykaz z 2–5 różnymi pozycjami i wybrane zdania końcowe.
[Zakres kontroli](../references/audyt.md) opisuje również przypadki niejednoznaczne.
W wykazie dokumentów z numerami sprawdza również, którego załącznika dotyczy
np. korekta. Osobny sygnał `LICZBA` może wskazać przesunięcie numeru.
Przy wyraźnym nagłówku, np. „Ranking ofert”, sygnał `KOLEJNOSC-WYKAZU`
wskazuje pierwszą zmianę kolejności w takim wykazie. Numerację automatyczną
i pozostałe odesłania sprawdź osobno.
