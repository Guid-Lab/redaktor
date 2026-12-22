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

### Zmienione pojedyncze słowa

Gdy w zdaniu zmieniło się jedno słowo albo krótkie określenie, a żadna reguła
nie zgłosiła sygnału, raport podaje osobno starą i nową wersję:

- „Plik usuwamy po 30 dniach” → „Plik archiwizujemy po 30 dniach”,
- „Pokaż paszport przy wejściu” → „Pokaż dowód osobisty przy wejściu”,
- „Klient płaci karę” → „Klient płaci odsetki”.

Skrypt nie ocenia, czy nowe słowo znaczy to samo. Na liście są więc także
synonimy, np. „auto” → „samochód”. Porównaj każdą parę i sprawdź, czy zmiana
była celowa. W JSON lista ma nazwę `words`, a każdy wpis pola `before` i `after`.
Lista nie zmienia kodu wyjścia `--strict`.

Na listę nie trafiają odmiana słowa, inny szyk, zamiana „gdy” i „kiedy” ani
zdania napisane od nowa. Te ostatnie porównaj w całości.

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

Rzeczownik zamieniony na zdanie i przeczenie w słowie skrypt porównuje tylko
między zdaniami, które mają wspólne słowo. Z jednakowych zdań bierze najbliższe.
W dokumencie z kilkuset różnymi zmianami tego rodzaju liczba par może przekroczyć
milion. Skrypt pomija wtedy to porównanie i zostawia zwykłe alarmy do sprawdzenia.

## Sygnały

### Spójnik, wyjątek, odesłanie i cytat

| Sygnał | Przed | Po | Co sprawdzić |
|---|---|---|---|
| `SPOJNIK` | Podpisz umowę i aneks. | Podpisz umowę lub aneks. | czy potrzebne są oba elementy, czy jeden |
| `WYJATEK` | Pracownia działa codziennie oprócz sobót. | Pracownia działa codziennie oprócz niedziel. | kogo lub czego nie obejmuje zasada |
| `ZAKRES-WARUNKU` | Jeśli zadzwonisz, otworzę drzwi i przygotuję stół. | Otworzę drzwi, a gdy zadzwonisz, przygotuję stół. | których czynności dotyczy warunek |
| `ODWOLANIE` | Ceny podaje tabela 3. | Ceny podaje tabela 4. | czy odesłanie prowadzi do właściwej tabeli |
| `PRZEPIS` | Zgodnie z § 5 ust. 3 opłata wynosi 20 zł. | Zgodnie z § 5 ust. 2 opłata wynosi 20 zł. | numer przepisu w źródle |
| `CYTAT` | Na bilecie jest napis „bez zwrotu”. | Na bilecie jest napis „bez wymiany”. | dosłowną treść cytatu |
| `KOD` | Uruchom `npm test`. | Uruchom `npm start`. | czy polecenie zmieniono celowo |
| `GODZINA` | Otwarte od 8.00 do 16.00. | Otwarte od 8.00 do 17.00. | godzinę u autora |
| `ROZLICZENIE` | Cena netto to 100 zł. | Cena to 100 zł. | czy kwota jest netto, czy brutto |

Jedna zmiana może dać kilka sygnałów. Inny numer tabeli to także `LICZBA`.

### Możliwość i obowiązek

„Przycisk pozwala pobrać wynik” i „Przycisk pobiera wynik” różnią się
obietnicą działania. Sygnał `MODALNOSC` wskazuje też zniknięcie lub dodanie
„pozwala”, „umożliwia”, „daje możliwość” i ich odpowiedników w liczbie mnogiej.
Przy sygnale `ZAKRES-MOZLIWOSCI` sprawdź, której funkcji dotyczy opis.
„Panel pozwala zapisywać pliki. Panel wysyła raporty” po zmianie na
„Panel zapisuje pliki. Panel pozwala wysyłać raporty” opisuje inne działanie
panelu. W plikach Markdown audyt rozpoznaje też proste wyróżnienia, np.
`**Panel** _pozwala_ zapisywać pliki`. W raporcie zachowuje oryginalny zapis
zdania. Nie interpretuje w ten sposób gwiazdek i podkreślników w TXT ani DOCX.
Audyt łączy czynności z ich przedmiotami także po zmianie kolejności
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
czynności i dokumentu. Zamiana kopii decyzji na kopię raportu daje
`TRESC-WYMOGU` przy „trzeba” i „należy”, także gdy słowo obowiązku się
zmienia: „Trzeba podpisać umowę” → „Należy podpisać aneks”. Szyk nie ma
znaczenia: „Należy umowę podpisać” to ten sam wymóg. Obowiązek osoby lub roli
też ma porównywaną treść: „Klient musi podpisać umowę” → „Klient ma obowiązek
podpisać aneks” i „Musisz podpisać umowę” → „Trzeba podpisać aneks” dają
`TRESC-WYMOGU`. „Jest zobowiązany do złożenia wniosku” i „ma obowiązek
złożenia wniosku” czytamy jak „musi złożyć wniosek”, gdy czynność należy
do znanych, a przedmiot do kilku typowych (wniosek, skarga, umowa, aneks,
faktura, zgoda i inne); inne formy porównaj ręcznie. Podmiot może mieć do
czterech słów („Każdy klient banku musi…”); podmiot z warunkiem („jeśli”, „jeżeli”, „gdy”, „kiedy”) porównaj
ręcznie. Polecenie działa tak samo: „Podpisz umowę” → „Trzeba
podpisać aneks” daje `TRESC-WYMOGU`, a „Podpisz umowę” → „Trzeba podpisać
umowę” jest parafrazą. Między dwoma poleceniami, np. „Podpisz umowę” →
„Podpisz aneks”, zmienione słowo wskazuje lista słów. Inny podmiot zgłasza `PODMIOT`. Ta kontrola obejmuje
wybrane krótkie zdania zakończone kropką lub wykrzyknikiem w jednym lub dwóch
wierszach prozy i kilka znanych czynności (złożyć, podpisać, dołączyć,
opłacić, podać, wycofać, usunąć, przekazać). Punkt listy („- ”, „1. ”,
„a) ”), także zawinięty na drugi wiersz, czytamy bez znacznika: „- Trzeba
podpisać umowę” → „- Należy podpisać aneks” daje `TRESC-WYMOGU`. Pozwolenie
porównujemy tak samo, osobno od wymogu: „Możesz podpisać umowę” → „Można
podpisać aneks” i „Klient może podpisać umowę” → „Klient ma prawo podpisać
aneks” dają `TRESC-WYMOGU`, a „Możesz podpisać umowę” → „Wolno podpisać
umowę” jest parafrazą. Przy tym samym słowie pozwolenia zmianę wskazuje
lista słów. Inną czynność („wypełnić”, „wyłączyć”) porównujemy tylko przy
tym samym bezokoliczniku i innym słowie wymogu: „Trzeba wypełnić wniosek” →
„Należy wypełnić skargę” daje `TRESC-WYMOGU`, a „Trzeba wypełnić wniosek” →
„Należy uzupełnić wniosek” zostaje parafrazą. Polecenie z inną czynnością
(„Wyłącz telefon”) i zmianę czasownika przy innej treści porównaj ręcznie.
Kilka przedmiotów jednej czynności połączonych przez „i” lub „oraz” to jedna
treść, bez względu na kolejność: „Trzeba podpisać umowę” → „Trzeba podpisać
umowę i aneks” daje `TRESC-WYMOGU`, a „umowę i aneks” → „aneks oraz umowę”
nie daje. Wybór przez „lub”, „albo” lub „bądź” czytany jest tak samo:
„Trzeba podpisać umowę lub aneks” → „Trzeba podpisać umowę” daje
`TRESC-WYMOGU`, a „umowę lub aneks” → „aneks albo umowę” nie daje. Zmianę
samego spójnika („umowę i aneks” → „umowę lub aneks”) pokazuje `SPOJNIK`.
Kilka znanych czynności w jednym wymogu czytamy jako listę czynności:
„Trzeba złożyć wniosek i podać adres” → „Trzeba złożyć wniosek” daje
`TRESC-WYMOGU`, a „Złóż wniosek i podaj adres” → „Trzeba podać adres
i złożyć wniosek” nie daje. Przedmiot bez czynności należy do poprzedniej
czynności: „złożyć wniosek i skargę oraz podać adres” to złożyć wniosek,
złożyć skargę i podać adres, a „podpisać umowę i aneks” znaczy to samo co
„podpisać umowę i podpisać aneks”. Gdy wiersz ma kilka zdań, treść wymogu
pochodzi ze zdania ze słowem wymogu lub z polecenia: „Witamy. Klient musi
złożyć wniosek” → „Witamy. Klient ma obowiązek złożyć skargę” daje
`TRESC-WYMOGU` wskazujące drugie zdanie. Granicą zdania jest kropka,
wykrzyknik lub pytajnik przed wielką literą, więc skrót przed nazwą własną
może podzielić zdanie. Warunki, listę z czynnością spoza znanych i „i” razem
z „lub” w jednej liście porównaj ręcznie.

Ta sama rola w innej liczbie nie zmienia siły wypowiedzi: „Klienci banku mogą
zmienić limit” → „Klient banku może zmienić limit” i „Najemcy powinni opłacić
czynsz” → „Najemca powinien opłacić czynsz” nie dają `MODALNOSC`. Inne słowo
siły („mogą” → „musi”), przeczenie albo inna rola („Klienci mogą” →
„Pracownik może”) nadal dają alarm. Taka zmiana liczby nie daje też
`PODMIOT`: „Użytkownicy mogą usunąć konto” → „Użytkownik może usunąć konto”
i „Klienci muszą zapłacić” → „Klient musi zapłacić” mówią o tym samym
podmiocie. Inna rola („Klienci muszą” → „Pracownicy muszą”), inna płeć
(„Klient musi” → „Klientka musi”) i inne imię nadal dają `PODMIOT`.

Zdanie, które zaczyna się od słowa siły, nie nazywa wykonawcy. Usunięcie
podmiotu („Klienci mogą zmienić limit” → „Mogą zmienić limit”, „Najemca nie
może palić” → „Nie może palić”) i dopisanie go („Mogą zmienić limit” →
„Klienci mogą zmienić limit”) dają `PODMIOT`, jeśli czynność została ta sama.
Nie ma alarmu, gdy zdanie bezpośrednio wcześniej w tej samej wersji nazywa tę
samą osobę lub rolę, także w innej liczbie: „Klienci mają konto. Mogą zmienić
limit.” Audyt nie sprawdza, czy poprzednie zdanie ma kilka możliwych
wykonawców, ani nie łączy zdania bez podmiotu z inną czynnością („Mogą
zmienić próg”), bo tę zmianę pokazuje lista słów.

### Ta sama siła innymi słowami

Przejście z języka urzędowego na prosty zwykle wymienia słowa, a nie obowiązek.
Jeśli zdanie zachowało siłę wypowiedzi, para trafia do możliwych parafraz:

| Siła | Zapisy |
|---|---|
| obowiązek | należy złożyć, trzeba złożyć, złóż, masz obowiązek złożyć, wymagane jest złożenie, trzeba, żeby klient złożył |
| zgoda | można, możesz, masz prawo, posiadasz uprawnienia, dopuszcza się, istnieje możliwość, aplikacja pozwala, system umożliwia |
| zakaz | nie wolno, zabrania się, nie pal, palenie jest zabronione, regulamin nie pozwala |
| brak obowiązku | nie trzeba, nie musisz, możesz nie składać, można tego nie robić, nie ma obowiązku, jest dobrowolne, nie jest konieczne, aby klient złożył |
| warunek z przeczeniem | w przypadku braku wpłaty, w razie niedokonania wpłaty, jeśli nie wpłacisz |

Alarm zostaje, gdy zapis przechodzi do innego wiersza tabeli: „można” → „trzeba”,
„nie musisz składać” → „nie składaj”, „powinien” → „musi”. Zostaje też, gdy
jedna wersja jest pytaniem, gdy w poleceniu przybyła druga rzecz („podaj kod”
→ „podaj kod i adres”) i gdy polecenie się odwróciło („należy wyłączyć” →
„włącz”). Ta sama siła nie wystarcza też, gdy zmieniła się czynność: „należy
wypełnić formularz” → „podpisz formularz” daje `MODALNOSC`. Skrypt zna częste
pary bliskoznaczne, np. „uregulować” i „zapłać”. Nie zgłasza zamiany samego
czasownika, jeśli reszta polecenia brzmi tak samo („należy wypełnić” →
„należy podpisać”), więc czynności porównaj samodzielnie.

„Od razu” i „jak najszybciej” to możliwe parafrazy słów „niezwłocznie”
i „natychmiast”. „Najszybciej, jak się da”, „najszybciej, jak to możliwe”,
„najszybciej, jak możesz”, „możliwie najszybciej”, „jak najprędzej” i „w możliwie
najkrótszym terminie” znaczą to samo co „jak najszybciej”, więc ich zamiana nie
daje `TERMIN`. Zamiana na datę lub dzień („najszybciej, jak się da” → „jutro”)
i usunięcie terminu nadal dają `TERMIN`. Samo „możliwie szybko” nie jest
terminem, bo często opisuje sposób („działa możliwie szybko”). Zamiana „niezwłocznie” → „natychmiast” zostaje alarmem, bo
w przepisach i umowach te słowa mogą oznaczać różne terminy.

„Istnieje konieczność wymiany filtra” ma siłę obowiązku jak „Trzeba wymienić
filtr”, a „Firma zastrzega sobie prawo do zmiany cen” siłę zgody jak „Firma może
zmienić ceny”.

Ten sam podział działa w czasie przeszłym, przyszłym i w trybie
przypuszczającym. `MODALNOSC` dają „Klient musiał podpisać umowę” → „Klient mógł
podpisać umowę”, „Nie musieli czekać” → „Nie mogli czekać” i „Będziesz musiał
zapłacić” → „Będziesz mógł zapłacić”. Bez alarmu zostają „Musieliśmy czekać” →
„Trzeba było czekać”, „Nie musiał tego robić” → „Mógł tego nie robić” i prośba
„Mógłbyś zamknąć okno?” → „Czy możesz zamknąć okno?”. Skrypt porównuje zdania, które
mają co najmniej dwie trzecie wspólnych słów i tyle samo takich zwrotów. Zamiany
obowiązku na wykonanie („Musiał zapłacić” → „Zapłacił”) nie zgłasza, więc
sprawdź ją samodzielnie.

### Rzeczownik zamiast zdania

Prosty język zamienia rzeczowniki odczasownikowe na czasowniki. Gdy czynność
i siła wypowiedzi zostały, para trafia do możliwych parafraz:

| Zapis w oryginale | Prostszy zapis |
|---|---|
| „Po otrzymaniu wpłaty wyślemy towar” | „Gdy otrzymamy wpłatę, wyślemy towar” |
| „Warunkiem otrzymania zwrotu jest zachowanie paragonu” | „Otrzymasz zwrot, jeśli zachowasz paragon” |
| „Do zadań komisji należy ocena wniosków” | „Komisja ocenia wnioski” |
| „Do obowiązków najemcy należy opłacanie czynszu” | „Najemca musi opłacać czynsz” |
| „Podczas awarii zadzwoń do serwisu” | „W przypadku awarii zadzwoń do serwisu” |
| „Aplikacja umożliwia zamawianie posiłków” | „W aplikacji zamówisz posiłki” |

Alarm zostaje, gdy razem z zapisem zmienił się sens:

- „Po otrzymaniu wpłaty” → „Jeśli otrzymamy wpłatę” daje `WARUNEK`, bo pewne
  zdarzenie stało się warunkiem,
- „Do zadań komisji należy ocena wniosków” → „Komisja może ocenić wnioski” daje
  `MODALNOSC`,
- „Warunkiem otrzymania zwrotu jest zachowanie paragonu” → „Otrzymasz zwrot
  i zachowasz paragon” daje `WARUNEK`, bo warunek zniknął,
- „Po opłaceniu faktury wyślemy towar” → „Wyślemy towar, zanim opłacisz fakturę”
  daje `RELACJA-CZASU`, bo kolejność się odwróciła.

Skrypt zna rzeczowniki na „-anie” i „-enie” oraz częste nazwy czynności, np.
„wpłata”, „ocena”, „kontrola”, „odbiór”, „zwrot” i „rejestracja”. Zdanie musi
zachować większość pozostałych słów. „Aplikacja umożliwia wysyłanie plików” →
„Aplikacja wysyła pliki” zostaje alarmem `MODALNOSC`, bo możliwość stała się
stałym działaniem.

### Tekst przepisany na „ty” albo „my”

„Podatnik musi” i „musisz” mogą mówić o różnych osobach. Przy każdej roli
audyt zgłasza tylko pierwszą taką zmianę jako `MODALNOSC`. Kolejne zmiany tej
samej roli pokazuje jako możliwe parafrazy. Sprawdź raz, czy tekst trafia do
właściwego adresata.

Zwykłe czynności nie dają sygnału: „Klient składa wniosek” → „Składasz
wniosek”. Dotyczy to też warunku: „jeśli klient zapłacił kartą” → „jeśli
zapłaciłeś kartą”.

`PODMIOT` pojawia się, gdy dwie różne role zlały się w jednego odbiorcę:

| Przed | Po | Wynik |
|---|---|---|
| Najemca płaci czynsz. Wynajmujący usuwa usterki. | Płacisz czynsz. Usuwasz usterki. | `PODMIOT`: nie wiadomo, kto usuwa usterki |
| Najemca płaci czynsz. Wynajmujący usuwa usterki. | Płacisz czynsz. Usuwamy usterki. | brak sygnału: „ty” to najemca, „my” to wynajmujący |
| Kupujący płaci za przesyłkę. Klient odbiera towar. | Płacisz za przesyłkę. Odbierasz towar. | brak sygnału: to bliskie określenia |

Skrypt rozpoznaje role z listy używanej przez sygnał `STRONA`. Nie wykryje
zlania ról, jeśli czasownik zastąpiono synonimem.

### Brak i przeczenie

Audyt czyta „brak”, „braku”, „brakiem”, „brakuje” i „zabrakło” jak przeczenie.
„W przypadku braku wpłaty umowa wygasa” → „W przypadku wpłaty umowa wygasa”
daje `NEGACJA`. Gdy druga wersja mówi o tym samym braku słowem „nie” lub „bez”,
para trafia do parafraz: „z powodu braku środków” i „bo nie było środków”.
Rozpoznanie wymaga tej samej formy rzeczownika. „Brak podpisu” i „nie był
podpisany” porównaj samodzielnie, bo tu alarm zostaje.

Przeczenie bywa też częścią słowa: „nieopłacenie faktury”, „nieopłacona
faktura”, „bezpłatny wstęp”. Gdy druga wersja zachowuje je w innym zapisie,
para trafia do parafraz:

- „W przypadku nieopłacenia faktury naliczymy odsetki” i „Jeśli nie opłacisz
  faktury, naliczymy odsetki”,
- „Za niedotrzymanie terminu grozi kara” i „Jeśli nie dotrzymasz terminu, grozi
  ci kara”,
- „Nieopłacone faktury trafią do windykacji” i „Faktury, których nie opłacisz,
  trafią do windykacji”,
- „Wstęp jest bezpłatny” i „Za wstęp nie płacisz”.

Gdy przeczenie zniknęło, audyt daje `NEGACJA`: „W przypadku nieopłacenia
faktury” → „Jeśli opłacisz fakturę”, „Niezłożenie wniosku powoduje utratę
zasiłku” → „Jeśli złożysz wniosek, stracisz zasiłek”, „Wstęp jest bezpłatny” →
„Za wstęp płacisz”, „Prosimy o niepalenie” → „Prosimy palić”. Przeczenie
w przymiotniku opisane całym zdaniem, np. „niewielki ból” i „ból, który nie był
duży”, może dać zbędny alarm. Krótkie przymiotniki zapisane osobno alarmu nie
dają: „Koszt jest nieduży” i „Koszt nie jest duży”, tak samo „niemały”,
„niemiły”, „niedługi” i „nietani”. „Niezły” nie znaczy „zły”, więc „Pogoda jest
niezła” → „Pogoda jest zła” daje `NEGACJA`.

„Bez” z rzeczownikiem czynności audyt czyta jak przeczenie tej czynności:
„Technik odszedł bez wyłączenia maszyny” i „Technik odszedł i nie wyłączył
maszyny” znaczą to samo. Liczy się też para dokonana i niedokonana: „bez
wychodzenia z domu” i „nie wyjdziesz z domu”, „bez podawania hasła” i „nie
podasz hasła”. Gdy reszta zdania też jest zaprzeczona, „bez” stawia warunek:
„Bez podania hasła nie zalogujesz się” i „Jeśli nie podasz hasła, nie
zalogujesz się” przechodzą bez alarmu, tak samo z „jeżeli”, „gdy” i „o ile”.
„Bez podania hasła zalogujesz się” → „Jeśli nie podasz hasła, nie zalogujesz
się” daje alarm. Przy rzeczowniku, który nie nazywa czynności („bez zgody
rodzica” i „jeśli rodzic nie wyrazi zgody”), alarm zostaje.

W zdaniu z dwoma przeczeniami audyt łączy w parę tylko przeczenie przy tej
samej czynności. „W razie niepodania numeru zamówienia przyjmiemy zwrot” →
„Jeśli nie podasz numeru zamówienia, nie przyjmiemy zwrotu” daje `NEGACJA`,
bo drugie „nie” odwraca decyzję.

Zaimek przeczący tylko wzmacnia „nie”, więc pary „Nikt nie zgłosił uwag”
i „Uwag nie zgłoszono”, „Żaden wniosek nie został odrzucony” i „Nie
odrzuciliśmy żadnego wniosku”, „Nic nie zmieniamy” i „Niczego nie zmieniamy”,
„Nigdy nie prosimy o hasło” i „W żadnym przypadku nie prosimy o hasło”
przechodzą bez alarmu. Dwa przeczenia zapisane jako twierdzenie trafiają do
możliwych parafraz:

| Zapis z przeczeniem | Zapis prosty |
|---|---|
| Nie jest wykluczone, że termin się przesunie | Termin może się przesunąć |
| Nie można nie zgodzić się z autorem | Trzeba zgodzić się z autorem |
| Nie ma przeszkód, aby rozpocząć prace | Prace można rozpocząć |
| Regulamin nie zabrania wprowadzania psów | Wolno wprowadzać psy |
| Nie brakuje chętnych | Chętnych jest wielu |
| Decyzja nie jest nieodwołalna | Decyzja jest odwołalna |
| Wynik nie pozostaje bez wpływu na ocenę | Wynik ma wpływ na ocenę |
| Bilet nie podlega wymianie | Biletu nie można wymienić |
| Nie zapomnij zabrać dowodu | Pamiętaj, aby zabrać dowód |
| Nie ulega wątpliwości, że termin minął | Termin na pewno minął |
| Nie obyło się bez opóźnień | Były opóźnienia |
| Nie tylko kierownik, ale także zastępca podpisuje protokół | Protokół podpisują kierownik i zastępca |
| Nie wszyscy pracownicy otrzymali premię | Część pracowników nie otrzymała premii |

Alarm zostaje, gdy przeczenie naprawdę zniknęło albo zmienił się zakres:
„Nikt nie zgłosił uwag” → „Uwagi zgłoszono”, „Nie jest wykluczone, że termin
się przesunie” → „Termin się przesunie”, „Nie wszyscy otrzymali premię” →
„Wszyscy otrzymali premię”, „Nie tylko kierownik, ale także zastępca” → „tylko
kierownik”. „Urząd nie odmówił wydania zgody” → „Urząd wydał zgodę” też daje
`NEGACJA`, bo brak odmowy nie oznacza jeszcze zgody. Tak samo „Nigdy nie
prosimy o hasło” → „Nie prosimy o hasło”: zdanie traci siłę.

#### Czasownik, który sam przeczy

„Odmówił”, „zapomniał”, „przestał”, „zaniechał”, „powstrzymał się od”,
„zrezygnował z”, „unika”, „uchyla się od” i „uniemożliwia” mówią, że czynności
nie ma, choć w zdaniu nie pada „nie”. Audyt porównuje czynność, a nie samą
liczbę słów „nie”:

| Przed | Po | Wynik |
|---|---|---|
| Odmówił podpisania umowy | Nie podpisał umowy | możliwa parafraza |
| Odmówił podpisania umowy | Podpisał umowę | `NEGACJA` |
| Nie zapomniał wysłać faktury | Wysłał fakturę | możliwa parafraza |
| Nie zapomniał wysłać faktury | Nie wysłał faktury | `NEGACJA` |
| Przestał palić | Już nie pali | możliwa parafraza |
| Przestał palić | Pali | `NEGACJA` |
| Unikaj podawania hasła | Podawaj hasło | `NEGACJA` |
| Zaprzeczył, że znał ofiarę | Twierdzi, że nie znał ofiary | możliwa parafraza |

Parafraza nie zawsze oddaje wszystko. „Odmówił” mówi o decyzji, „zapomniał”
o przyczynie, a samo „nie podpisał” o żadnej z nich. Gdy to ważne, zostaw
pierwotny czasownik. „Przestał przyjmować” → „nie przyjmuje” bez słowa „już”
daje `NEGACJA`, bo znika informacja o zmianie. „Zapobiega korozji” → „Powoduje
korozję” daje `PRZECIWIENSTWO`, a „Kontynuuj leczenie” → „Przerwij leczenie”
daje `CZAS`.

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

Rozstrzygnięcia sądu i organu porównuje tak samo jak przyjęcie i odrzucenie:
„oddalił”, „uwzględnił”, „uchylił”, „zmienił”, „umorzył”, „zawiesił”
i „unieważnił”. „Sąd oddalił skargę” → „Sąd odrzucił skargę” daje `DECYZJA`,
a „Wojewoda uchylił decyzję” → „Wojewoda zmienił decyzję” również. Gdy zostaje
ten sam wynik, ale dotyczy innego pisma, pojawia się `PRZEDMIOT`: „Sąd oddalił
skargę” → „Sąd oddalił odwołanie”, „Wojewoda uchylił decyzję” → „Wojewoda
uchylił uchwałę”. Audyt zna tu skargę, odwołanie, apelację, zażalenie,
powództwo, decyzję, postanowienie, wyrok, uchwałę, postępowanie, śledztwo,
przetarg, konkurs oraz dokumenty z poprzedniego akapitu. Inny wykonawca daje
`PODMIOT` także przy zmianie rodzaju czasownika: „Sąd umorzył postępowanie” →
„Komisja umorzyła postępowanie”. Forma bezosobowa („Oddalono skargę”), szyk
(„Skargę oddalił sąd”) i „tę skargę” nie dają sygnału. W zdaniu
z wtrąceniem („Rada, na wniosek prezesa, zatwierdziła projekt”) audyt nie
porównuje dokumentu, tylko inicjatora.

„Wydał” z nazwą pisma oznacza wydanie, a nie udzielenie zgody. „Wójt wydał
decyzję” → „Wójt uchylił decyzję” daje `DECYZJA`, „Sąd wydał postanowienie” →
„Sąd wydał wyrok” daje `PRZEDMIOT`, a „Wójt wydał decyzję” → „Starosta wydał
decyzję” daje `PODMIOT`. „Podjął decyzję” znaczy tu to samo co „wydał
decyzję”, więc nie daje sygnału; „podjął uchwałę” nadal oznacza przyjęcie.
Burmistrz i prezydent należą do organów, których decyzje audyt porównuje.

Zbadanie pisma to jeszcze nie rozstrzygnięcie. „Komisja zbadała wniosek” →
„Komisja odrzuciła wniosek” albo „Komisja oceniła projekt” → „Komisja
zatwierdziła projekt” daje `DECYZJA`. Audyt traktuje jako ten sam etap:
„rozpatrzył”, „rozpoznał”, „zbadał”, „przeanalizował”, „sprawdził”, „ocenił”,
„omówił”, „przejrzał” i „zaopiniował”, także w formie niedokonanej („badał”)
i bezosobowej („sprawdzono”). Zamiana między nimi („zbadała” → „sprawdziła”)
nie daje sygnału, podobnie jak „podjął uchwałę” → „przyjął uchwałę”.
Prokurator, prokuratura i policja są rolami jak sąd i wojewoda:
„Prokurator umorzył śledztwo” → „Sąd umorzył śledztwo” daje `PODMIOT`.
Inna czynność poza decyzjami o piśmie („Klient zamówił towar” → „Klient zwrócił
towar”) nadal wymaga własnej oceny.

### Uproszczone zwroty

Audyt czyta tak samo zwroty, które skill zaleca skrócić, więc samo uproszczenie
nie daje sygnału:

| Zapis w oryginale | Prostszy zapis |
|---|---|
| „w dniu dzisiejszym”, „na chwilę obecną” | „dziś”, „teraz” |
| „jak dotąd”, „dotąd”, „do tej pory” | „dotychczas” |
| „do dziś” przy przeczeniu lub czasie przeszłym | „dotychczas” |
| „w miesiącu maju” | „w maju” |
| „w przypadku, gdy” | „gdy”, „jeśli” |
| „w temacie opłat”, „jeśli chodzi o opłaty” | „w sprawie opłat”, „co do opłat” |
| „za wyjątkiem niedziel” | „z wyjątkiem niedziel” |
| „nie ma możliwości zwrotu” | „nie można zwrócić” |
| „każdorazowo” | „za każdym razem”, „zawsze” |
| „więcej niż połowa mieszkańców” | „większość mieszkańców” |
| „obydwa”, „obydwie”, „obydwaj” | „oba”, „obie”, „obaj” |

W zdaniu z „nie” okoliczność może zmienić miejsce: „W piątek sklep nie
pracuje” i „Sklep nie pracuje w piątek” znaczą to samo. Sygnał
`ZAKRES-NEGACJI` pojawia się, gdy przeczenie dotyczy innej osoby, rzeczy lub
okoliczności, np. „W piątek sklep nie pracuje” → „W piątek biuro nie pracuje”
i „Klient bez umowy nie płaci” → „Klient nie płaci bez umowy”.

### Przeczenie przy innej czynności

Zdanie może zachować jedno „nie”, a mimo to mówić co innego, gdy przeczenie
stanie przy innej czynności. Audyt sprawdza, które słowo zaprzecza każde „nie”
i w której części zdania stoi. Części rozdzielają przecinek, średnik,
dwukropek oraz „że”, „czy”, „żeby”, „aby”, „by” i „iż”. Gdy przeczenie
zniknęło sprzed jednej czynności i stanęło przed czynnością z innej części
zdania, pojawia się sygnał `ZAKRES-NEGACJI`. Wskazuje oba „nie”.

| Przed | Po | Wynik |
|---|---|---|
| „Klient nie zgłosił, że towar jest uszkodzony” | „Klient zgłosił, że towar nie jest uszkodzony” | `ZAKRES-NEGACJI` |
| „Nie wiemy, czy dostawa dotrze w piątek” | „Wiemy, że dostawa nie dotrze w piątek” | `ZAKRES-NEGACJI` |
| „Nie polecamy tego produktu osobom, które mają alergię” | „Polecamy ten produkt osobom, które nie mają alergii” | `ZAKRES-NEGACJI` |
| „Nie ulega wątpliwości, że termin płatności minął” | „Termin płatności nie minął” | `ZAKRES-NEGACJI` |
| „Urząd nie wydał decyzji w terminie” | „Decyzja nie została wydana przez urząd w terminie” | bez alarmu |
| „Komisja nie przyjęła wniosku, który złożono po terminie” | „Wniosku, który złożono po terminie, komisja nie przyjęła” | bez alarmu |
| „Nie udało się naprawić usterki” | „Usterki nie naprawiono” | bez alarmu |
| „Nie jest prawdą, że firma zapłaciła” | „Firma nie zapłaciła” | bez alarmu |
| „Nie sądzę, że termin jest realny” | „Sądzę, że termin nie jest realny” | bez alarmu |

Alarmu nie ma po czasownikach, przy których przeniesienie „nie” nie zmienia
sensu: „sądzić”, „myśleć”, „uważać”, „wydawać się”, „przypuszczać”, „wierzyć”,
„chcieć”, „spodziewać się” i „wyglądać”. Nie ma go też, gdy w zdaniu stoi już
inny alarm o przeczeniu, warunku lub kolejności.

Ograniczenia: moduł liczy tylko słowo „nie” i dzieli zdanie po przecinkach
i spójnikach, bez rozbioru składniowego. Przeciwne słowo pod tym samym
przeczeniem („Nie zapomnij o podpisie” → „Nie pamiętaj o podpisie”) nie daje
alarmu.

Usunięte „możliwe, że” lub „niewykluczone, że” zamienia domysł w fakt i daje
sygnał `MODALNOSC`.

### Temat i podstawa

„W sprawie opłat zadzwoń do biura” i „W sprawie kar zadzwoń do biura” mówią
o dwóch różnych sprawach. „Zgodnie z umową klient płaci z góry” i „Według
cennika klient płaci z góry” powołują się na dwa różne dokumenty. Audyt porównuje
rzeczownik po takim zwrocie i daje sygnał:

| Sygnał | Zwroty | Zmiana, którą zgłasza |
|---|---|---|
| `TEMAT` | „w sprawie”, „w kwestii”, „co do”, „jeśli chodzi o”, „na temat”, „dotyczący” | inny temat |
| `PODSTAWA` | „zgodnie z”, „według”, „na podstawie”, „w myśl”, „na mocy”, „wbrew” | inny dokument lub inne kryterium, dodany albo usunięty dokument, „zgodnie z” → „wbrew” |

- „Na podstawie umowy najmu” → „na podstawie umowy dzierżawy” i „ustawa
  o VAT” → „ustawa o CIT” dają `PODSTAWA`, bo to inna umowa i inna ustawa.
- „Zgodnie z umową” → „według umowy” i „w kwestii opłat” → „co do opłat” nie dają
  sygnału. Tak samo działa przeniesienie zwrotu na koniec zdania.
- „Zgodnie z umową klient płaci” → „Umowa stanowi, że klient płaci” przechodzi bez
  sygnału, bo nazwa dokumentu została w zdaniu.
- Pominięty temat oraz pominięte „zgodnie z planem” i „zgodnie z obowiązującymi
  przepisami” też przechodzą. Sprawdź, czy czytelnik ich nie potrzebuje.

Skrót i pełną nazwę, np. „k.p.a.” i „Kodeks postępowania administracyjnego”,
audyt uznaje za zgodne, ale nie sprawdza, czy skrót oznacza ten kodeks. Rodzaj
dokumentu rozpoznaje po końcówkach i zna tylko część synonimów, dlatego zamianę
na rzadsze słowo sprawdź w obu tekstach.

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

### Liczby słownie

Audyt czyta też liczby zapisane słownie: liczebniki główne i zbiorowe, np.
„dwóch”, „pięcioro”, „dwadzieścia pięć” i „dwanaście tysięcy”, ułamki, np.
„połowa”, „jedna trzecia” i „półtora”, przybliżenia, np. „kilka”
i „kilkanaście”, oraz słowa z liczbą w środku, np. „dwuosobowy” i „trzykrotnie”.
Zmiana „w dwóch egzemplarzach” na „w trzech egzemplarzach” daje sygnał `LICZBA`.
Zapisy „pięć osób” i „5 osób”, „2 tysiące”, „2 tys.” i „2000” oraz „dwie
trzecie” i „2/3” znaczą to samo i nie dają alarmu.

Audyt zgłasza też liczby zamienione miejscami, np. „pięć krzeseł i dwa stoły” →
„dwa krzesła i pięć stołów”. Słowa „najwyżej”, „najmniej”, „najwięcej”, „od”
i „do” przed liczbą słownie traktuje jak granicę (`GRANICA`), tak jak przed
cyfrą: „do pięciu dni” → „w pięć dni” daje alarm, a „do pięciu dni” i „do 5 dni”
znaczą to samo. Granicą jest też „do” przed „jeden” z jednostką i przed samą
jednostką czasu: „do jednego kilograma” → „jeden kilogram” i „do roku” → „rok”
dają alarm, a „do roku”, „do jednego roku” i „do 1 roku” znaczą to samo.
Przyimek przy czasowniku, np. „zwrócił się do trzech firm” i „zależy od dwóch
czynników”, granicą nie jest.

Audyt czyta też liczebniki porządkowe i liczby rzymskie: „drugi wspólnik” →
„trzeci wspólnik” i „XXI wiek” → „XX wiek” dają sygnał `LICZBA`, a „drugi
kwartał”, „II kwartał” i „2. kwartał” znaczą to samo.

Numer okresu (dnia, tygodnia, miesiąca, kwartału, półrocza, roku) czyta razem
z nazwą okresu: „do 3 roku życia”, „do 3. roku życia” i „do trzeciego roku
życia” znaczą to samo, a „do 3 roku życia” → „do 3 miesiąca życia” i „w 3 dniu
roboczym” → „w 3 dniu kalendarzowym” dają sygnał `LICZBA`. Rok kalendarzowy
w zapisach „w 2019 roku”, „w 2019 r.” i „w roku 2019” to ta sama liczba.

### Przybliżenia

Audyt porównuje słowa, które zmieniają znaczenie liczby. „Prawie 500 zł” → „500
zł” i „niecałe 30 zł” → „ponad 30 zł” dają sygnał `GRANICA`, a „dopiero po
5 dniach” → „po 5 dniach” i „zaledwie 5 osób” → „5 osób” sygnał `WARUNEK`.
Słowa o tym samym znaczeniu możesz zamieniać bez alarmu, np. „prawie” i „niemal”,
„ponad” i „przeszło”, „około” i „mniej więcej”.

Lista słów jest w `references/audyt.md`, punkt „Przybliżenia i słowa »zaledwie«,
»dopiero«”.

### Stopień cechy i czynności

„Dokument jest prawie gotowy” i „Dokument jest gotowy” to dwie różne informacje.
Audyt porównuje słowa, które mówią, w jakim stopniu coś jest prawdą:

| Sygnał | Słowa | Przykład, który daje alarm |
|---|---|---|
| `GRANICA` | „prawie”, „niemal”, „omal nie”, „o mało nie”, „praktycznie”, „w zasadzie” | „Pacjent prawie wyzdrowiał.” → „Pacjent wyzdrowiał.” |
| `GRANICA` | „ledwo”, „ledwie” | „Napis jest ledwo widoczny.” → „Napis jest widoczny.” |
| `ZAKRES` | „częściowo”, „po części”, „fragmentarycznie” | „Droga jest częściowo zamknięta.” → „Droga jest zamknięta.” |
| `ZAKRES` | „nie w pełni”, „nie całkiem”, „nie do końca” | „Most nie jest w pełni sprawny.” → „Most nie jest sprawny.” |

Ten sam stopień możesz zapisać inaczej: „Omal nie zginął” → „Prawie zginął”,
„Most nie jest w pełni sprawny” → „Most jest częściowo sprawny” i „Ulica jest
częściowo zamknięta” → „Część ulicy jest zamknięta” przechodzą bez alarmu. Samo
wzmocnienie („zakończył” → „całkowicie zakończył”) też nie daje alarmu.

„Każdy uczeń” i „wszyscy uczniowie” oraz „część klientów” i „niektórzy klienci”
raport pokazuje jako możliwą parafrazę. Przy liczbie zostaje sygnał `ZAKRES`, bo
„każdy dostanie 100 zł” i „wszyscy dostaną 100 zł” mogą oznaczać inne kwoty.

### Nawet jeśli

„Zapłać nawet w razie sporu” każe płacić zawsze, a „Zapłać w razie sporu” tylko
przy sporze. Gdy „nawet” zniknie albo zostanie dopisane przed „jeśli”, „jeżeli”,
„gdy”, „kiedy”, „w razie” lub „w przypadku”, audyt daje sygnał `WARUNEK`.

- „Zapłać nawet wtedy, gdy nie dostaniesz faktury.” → „Zapłać wtedy, gdy nie
  dostaniesz faktury.” daje alarm.
- „Alarm działa nawet wtedy, gdy brak prądu.” → „Alarm działa, nawet gdy brak
  prądu.” przechodzi bez alarmu. Tak samo zamiana „nawet w przypadku” na „nawet
  w razie”.
- „Choćby padało” → „Nawet jeśli będzie padać” daje zbędny alarm.

### Chyba że, bez i tylko z

Ten sam warunek można zapisać na kilka sposobów. Takie zamiany przechodzą bez
alarmu:

- „Zapłacisz karę, chyba że odwołasz wizytę.” → „Zapłacisz karę, jeśli nie
  odwołasz wizyty.”
- „Bez biletu nie wejdziesz.” → „Wejdziesz tylko z biletem.”
- „Nie wydamy paczki, chyba że pokażesz dowód.” → „Wydamy paczkę tylko wtedy,
  gdy pokażesz dowód.”

Gdy przy zamianie zgubi się „nie”, audyt daje sygnał `WARUNEK`: „Zapłacisz karę,
chyba że odwołasz wizytę.” → „Zapłacisz karę, jeśli odwołasz wizytę.” Zdania
z dwoma warunkami oraz ze słowami „wszyscy”, „nikt” czy „zawsze” sprawdź
samodzielnie, bo w nich miejsce przeczenia zmienia sens.

### Zwroty urzędowe i ich proste odpowiedniki

Prosty zapis urzędowego zwrotu przechodzi bez alarmu, gdy sens jest ten sam:

- „Termin składania wniosków upływa 30 września.” → „Wnioski można składać do
  30 września.” albo „Wnioski składaj do 30 września.”
- „Termin płatności wynosi 14 dni.” → „Zapłać w ciągu 14 dni.”
- „W celu uzyskania zwrotu należy wypełnić formularz.” → „Jeśli chcesz dostać
  zwrot, wypełnij formularz.”
- „W razie pytań zadzwoń.” → „Masz pytania? Zadzwoń.”
- „Warunkiem otrzymania zwrotu jest zachowanie paragonu.” → „Zwrot otrzymasz
  tylko wtedy, gdy zachowasz paragon.”
- „Po wejściu ustawy w życie złóż wniosek.” → „Gdy ustawa wejdzie w życie, złóż
  wniosek.”
- „Nieuznanie reklamacji uzasadnimy na piśmie.” → „Jeśli nie uznamy
  reklamacji, uzasadnimy to na piśmie.”
- „Organizator zastrzega sobie prawo do zmiany programu.” → „Organizator może
  zmienić program.”
- „Hasło nie może być krótsze niż 12 znaków.” → „Hasło musi mieć co najmniej 12
  znaków.”

Alarm zostaje, gdy uproszczenie zmieniło sens:

| Przed | Po | Sygnał |
|---|---|---|
| „Termin składania wniosków upływa 30 września.” | „Wnioski można składać od 30 września.” | `GRANICA` |
| „Termin płatności wynosi 14 dni.” | „Możesz zapłacić w ciągu 14 dni.” | `MODALNOSC` |
| „Organizator zastrzega sobie prawo do zmiany programu.” | „Organizator zmieni program.” | `MODALNOSC` |
| „Po podpisaniu umowy zapłać zaliczkę.” | „Zanim podpiszesz umowę, zapłać zaliczkę.” | `RELACJA-CZASU` |
| „Jan zastrzega sobie prawo do zwolnienia Piotra.” | „Piotr może zwolnić Jana.” | `ROLE` |
| „Aby odzyskać dostęp, usuń konto.” | „Aby usunąć konto, odzyskaj dostęp.” | `TRESC-WARUNKU` |

„Raz dziennie” i „codziennie” to nie to samo: „codziennie” nie mówi, ile razy
w ciągu dnia. Taka zamiana nadal daje alarm. Audyt porównuje tylko zwroty, które
zna. Rzadsze sformułowania i zdania z kilkoma warunkami sprawdź samodzielnie.

### Granice po liczbie i w czasowniku

Audyt widzi granicę także wtedy, gdy stoi po liczbie („500 zł lub więcej”, „500
zł z okładem”, „65 lat i starsze”), w czasowniku („przekracza 500 zł”, „sięga
500 zł”, „ukończyły 18 lat”), w porównaniu („wyższa niż 500 zł”, „większa lub
równa 5 kg”) albo w znaku („≤ 5 mg”, „> 5 mg”). Zmiana na samo „500 zł” daje
sygnał `GRANICA`.

Zapisy o tym samym znaczeniu możesz zamieniać bez alarmu: „nie przekracza 500
zł” i „najwyżej 500 zł”, „500 zł lub więcej” i „co najmniej 500 zł”, „10 lub
więcej sztuk” i „co najmniej 10 sztuk”, „≤ 5 mg” i „nie więcej niż 5 mg”.
W zdaniu z „jeśli” działa to tak samo, także przy liczbach słownie i miarach
czasu: „jeżeli umowa trwa rok” i „jeżeli umowa trwa 12 miesięcy”. Gdy w warunku
zmieni się też szyk albo dobór słów, zostaje sygnał `TRESC-WARUNKU`. Porównaj
wtedy oba zdania samodzielnie.

### Miary czasu w odmianie i związek czasu

Jednostkę czasu audyt czyta też w miejscowniku, narzędniku i celowniku liczby
mnogiej: „po 5 dniach” → „po 5 tygodniach”, „przed 5 dniami” → „przed 5
tygodniami” i „odpowiada 14 dniom roboczym” → „odpowiada 14 dniom
kalendarzowym” dają sygnał `MIARA`, a „po 5 dniach”, „po pięciu dniach” i „po
upływie 5 dni” znaczą to samo, tak jak „odpowiada 3 latom” i „to 3 lata”.
Tak samo audyt czyta „1” z jednostką w liczbie pojedynczej: „po 1 dniu” → „po 1
tygodniu” i „przed 1 dniem” → „przed 1 tygodniem” dają sygnał `MIARA`, a „po 1
dniu”, „po jednym dniu” i „po upływie 1 dnia” znaczą to samo. „W 1 dniu kursu”
to numer dnia, nie czas trwania.

Przy mierze czasu porównuje też związek: „po 5 dniach” → „w ciągu 5 dni”, „po
upływie 14 dni” → „w ciągu dwóch tygodni” i „w 3 dni” → „po 3 dniach” dają
sygnał `RELACJA-CZASU`. „Przed 5 dniami” i „5 dni temu” znaczą to samo, a „przed
5 dniami” → „po 5 dniach” daje sygnał `TERMIN`.

„Przez 30 dni” znaczy, że coś trwa cały okres, dlatego „lek stosuj przez 30 dni”
→ „lek stosuj po 30 dniach” i „dane przetwarzamy przez okres 3 lat” → „dane
przetwarzamy po upływie 3 lat” też dają sygnał `RELACJA-CZASU`.

Zamianę „przez 30 dni” na „w ciągu 30 dni” audyt zgłasza tylko przy czynności,
która trwa: stosować, zażywać, łykać, przechowywać, trzymać, gotować, nosić
i „przyjmować” z lekiem. „Lek stosuj przez 30 dni” → „lek stosuj w ciągu 30 dni”
daje `RELACJA-CZASU`. Przy innych czasownikach, zgodzie, zakazie i rabacie oba
zwroty bywają tym samym terminem („ofertę można złożyć przez 30 dni”), więc
audyt milczy. Taką parę sprawdź samodzielnie.

Związek czasu audyt czyta też przy okresie bez liczby: „reklamację złóż w ciągu
roku” → „reklamację złóż po roku”, „zadzwoń za godzinę” → „zadzwoń w ciągu
godziny” i „przez rok płacisz mniej” → „po roku płacisz mniej” dają sygnał
`RELACJA-CZASU`. To samo dotyczy „pół roku” i „półtorej godziny”: „za pół roku
wracam” → „w pół roku wracam”. Zamiana samej jednostki, np. „wróć po tygodniu” →
„wróć po miesiącu”, daje sygnał `MIARA`. „Po roku” i „po upływie roku” znaczą to
samo, tak jak „w 5 dni po operacji” i „po 5 dniach od operacji”.

Audyt nie czyta jako okresu nazwanej chwili („po roku 2020”, „po godzinie
szesnastej”, „po I kwartale”), zwrotów stałych („rok po roku”, „dzień w dzień”),
częstości („raz w roku”) ani stawki („300 zł za dzień”).

Okres bez liczby i z liczbą to ten sam termin, gdy długość się zgadza: „wróć po
tygodniu” → „wróć po 7 dniach”, „na rok” → „na 12 miesięcy”, „w ciągu 24 godzin”
→ „w ciągu doby” i „po 1 roku” → „po roku” nie dają sygnału. Związek czasu
i reszta zdania muszą zostać te same. Miesiąc i 30 dni, rok i 365 dni oraz dzień
i 24 godziny to różne okresy, więc taka zamiana daje `MIARA`. Tak samo „w ciągu
kwartału” → „w ciągu 3 miesięcy”, bo kwartał bywa kwartałem z kalendarza,
i „w ciągu roku szkolnego” → „w ciągu 12 miesięcy”.

Gdy okres bez liczby znika albo dochodzi, audyt też zgłasza `MIARA`: „zapłać
w ciągu tygodnia” → „zapłać”, „umowa na rok” → „umowa”. Inna nazwa tego samego
okresu, np. „umowę zawarto na rok” → „zawarto umowę roczną”, nie daje sygnału.
Bez sygnału zostaje też okres z przymiotnikiem: „kurs trwa przez rok szkolny” →
„kurs trwa” sprawdź samodzielnie.

### Ten sam dzień, inny termin

„Do piątku”, „w piątek”, „po piątku” i „od piątku” to cztery różne terminy.
Audyt porównuje przyimek przed dniem tygodnia, miesiącem, datą, godziną, rokiem,
porą dnia, weekendem, świętami, wakacjami i feriami oraz przed „końcem” i
„początkiem” okresu. Sygnał `RELACJA-CZASU` dają np.:

- „odpowiedz do piątku” → „odpowiedz po piątku”,
- „zapłać do wtorku” → „zapłać we wtorek”,
- „złóż wniosek do końca roku” → „złóż wniosek po końcu roku”,
- „umowy zawarte przed 2020 r.” → „umowy zawarte w 2020 r.”,
- „zbiórka jest o ósmej” → „zbiórka jest przed ósmą”.

Ten sam termin możesz zapisać innymi słowami. Bez alarmu przechodzą „termin mija
w piątek” → „termin trwa do piątku”, „kurs zaczyna się w środę” → „kurs trwa od
środy” i „biuro będzie zamknięte do poniedziałku” → „biuro otworzymy w
poniedziałek”.

Rok po „stosuje się do” jest granicą: „Przepis stosuje się do 2026 r.” →
„Przepis stosuje się od 2026 r.” daje alarm `GRANICA`. Po innych czasownikach
„do” z rokiem może wskazywać temat („Dane odnoszą się do 2024 roku”), więc audyt
go nie ocenia. „Zadzwoń do 15.” → „Zadzwoń po 15.” daje alarm `GRANICA`, choć
„do 15” może znaczyć numer.

### Ten sam termin w innym zapisie

Termin zapisany inaczej nie daje sygnału, jeśli dzień, godzina i strona granicy
są te same:

- „do dnia 15 maja”, „do 15 maja” i „najpóźniej 15 maja”,
- „do piątku” i „najpóźniej w piątek”,
- „do godz. 16” i „do 16:00”,
- „od 1 maja do 31 maja”, „1–31 maja” i „1-31 maja”,
- „do końca maja” i „do 31 maja”,
- „nabór kończy się 15 maja” i „nabór trwa do 15 maja”.

Ten sam dzień po drugiej stronie granicy daje sygnał `GRANICA`: „wniosek złóż do
dnia 15 maja” → „wniosek złóż po 15 maja”, „umowa obowiązuje od dnia 1 marca” →
„umowa obowiązuje przed 1 marca”. „4–6 maja” → „4 i 6 maja” daje sygnał
`ZAKRES`, bo wypada 5 maja. Zamiana terminów dwóch osób też zostaje zgłoszona.

„Do dziś” i „od dziś” to granice, a samo „dziś” to jeden dzień. `GRANICA` dają
„Zapłać do dziś” → „Zapłać dziś”, „Promocja trwa od dziś” → „Promocja trwa dziś”
i „Dotąd sklep był czynny” → „Odtąd sklep był czynny”. „Dotąd”, „dotychczas” i „do
tej pory” znaczą to samo, podobnie jak „odtąd” i „od tej pory”. „Zapłać do dziś”
i „Zapłać najpóźniej dziś” podają ten sam termin. „Dziś rusza sprzedaż” i „Od
dziś trwa sprzedaż” mówią o tym samym początku.

### Miesiące i pory roku

Miesiąc i porę roku bez numeru dnia audyt czyta w każdej formie, także
w przymiotniku. „Od maja” → „od czerwca”, „raport za maj” → „raport za
czerwiec”, „majowy raport” → „czerwcowy raport” i „latem” → „zimą” dają sygnał
`TERMIN`, tak samo jak usunięty albo dopisany miesiąc.

Część miesiąca to inny termin niż cały miesiąc, dlatego „do końca maja” → „do
maja” i „w maju” → „na początku maja” też dostają sygnał. „Od początku maja”
i „od maja” znaczą to samo.

Wyliczenie i zakres audyt rozwija do listy miesięcy. „Od marca do maja”,
„marzec–maj” i „w marcu, kwietniu i maju” to ten sam termin, a „od marca do
maja” → „od marca do czerwca” nie. Miesiąc możesz przestawić w zdaniu bez
alarmu: „raport za maj wyślij do czerwca” i „do czerwca wyślij raport za maj”.

### Miesiąc zapisany liczbą

„15 III 2026 r.”, „15.III.2026 r.”, „15 marca 2026 r.” i „15.03.2026 r.” to ta
sama data. Tak samo audyt czyta miesiąc bez dnia: „za III 2026 r.”, „za
03.2026 r.”, „za 03/2026” i „za marzec 2026 r.” znaczą to samo, a „I–III 2026
r.” to „od stycznia do marca 2026 r.”. „15 III 2026 r.” → „15 kwietnia 2026 r.”
daje sygnał `DATA`, a „za 03.2026 r.” → „za kwiecień 2026 r.” sygnał `TERMIN`.

Liczba rzymska jest miesiącem tylko obok dnia, po przyimku albo w zakresie,
i tylko gdy potem stoi rok. „II kwartał 2026 r.” i „tom II 2026 r.” zostają
numerami. Miesiąc cyframi audyt czyta wyłącznie po przyimku, bo „faktura
03/2026” i „wersja 3.2026” to numery. Daty bez roku, np. „15 III” i „15 marca”,
nie łączy, więc taka zamiana daje sygnał, choć dzień jest ten sam.

### Pory dnia

Zmianę pory dnia audyt zgłasza jako `TERMIN`: „lek przyjmuj rano” → „lek
przyjmuj w nocy”, „zmiana dzienna” → „zmiana nocna”, „rano i wieczorem” → „rano
i w południe”. Tak samo zgłasza porę usuniętą albo dopisaną.

Inna forma i inna kolejność nie dają alarmu: „rano i wieczorem” i „wieczorem
oraz rano”, „do południa” i „przed południem”, „co rano” i „każdego ranka”.
Pomija też pory, które nie są terminem: „trzy noce ze śniadaniem”, „dzień
i noc”, „Wielka Noc”, „dobry wieczór”.

Przymiotnik od dnia przed porą dnia znaczy to samo co przysłówek: „dzisiejszej
nocy” to „dziś w nocy”, „jutrzejszego ranka” to „jutro rano”, a „wczorajszego
wieczoru” to „wczoraj wieczorem”. Zmiana dnia albo pory nadal daje alarm, np.
„dziś w nocy” → „wczorajszej nocy” i „dziś rano” → „dzisiejszego wieczoru”. Bez
pory dnia audyt nie czyta takiego przymiotnika jako terminu, więc parę
„dzisiejsza gazeta” → „wczorajsza gazeta” porównaj samodzielnie.

Pora przy godzinie należy do godziny. „O 8 wieczorem”, „o ósmej wieczorem” i „o
20.00” znaczą to samo, tak samo „do południa” i „do 12.00” oraz „od ósmej do
szesnastej” i „w godzinach 8–16”. Zmiana „o 3 w nocy” → „o 3 po południu” daje
alarm `GODZINA`.

Audyt przelicza też godziny liczone od pełnej: „wpół do ósmej” to 7.30,
„kwadrans po ósmej” to 8.15, a „za pięć ósma” to 7.55. Zmiana „kwadrans po
ósmej” → „za kwadrans ósma” daje alarm `GODZINA`. W wyniku widać słowa z tekstu,
a nie przeliczone cyfry. Cytatów i kodu audyt nie przelicza, więc „wpół do ósmej”
w cudzysłowie musi zostać bez zmian.

Odstęp od godziny to nie godzina: „przerwa trwa kwadrans po ósmej” i „co najmniej
15 minut przed ósmą” audyt porównuje jako czas trwania (`MIARA`). Nie przelicza
„pół godziny po ósmej” ani „trzy kwadranse na ósmą”. „Od 8 do 10 wieczorem” czyta
jako 20.00–22.00.

Godzina bez słowa „godz.” też się liczy. „Czynne 9.00–17.00” i „Czynne 9–17”,
„8.00 rejestracja” i „8:00 rejestracja” oraz „Kolacja: 7 wieczorem” i „Kolacja:
19.00” nie dają alarmu. Zmiana „zadzwoń po 8.00” → „zadzwoń do 8.00” daje
`GRANICA`. Po słowach takich jak „wersja”, „rozdział”, „punkt”, „skala” i „cena”
liczba z kropką pozostaje liczbą, więc „rozdział 8.10” → „rozdział 8:10” daje
alarm. Przy innych nazwach numerów porównaj zapis ręcznie.

### Słowa „tylko” i „dopiero”

Sygnał `ZAKRES-TYLKO` pokazuje, że „tylko”, „wyłącznie”, „jedynie” albo
„dopiero” dotyczy innego słowa niż wcześniej: „tylko w maju kupisz 3 sztuki” →
„w maju kupisz tylko 3 sztuki”. Wskaż w obu wersjach słowo, które to
ograniczenie obejmuje, i sprawdź, czy zakres jest ten sam.

### Dni tygodnia i częstotliwość

Dzień tygodnia audyt czyta w każdej formie: „w poniedziałki” → „we wtorki” i „od
poniedziałku do piątku” → „od poniedziałku do soboty” dają sygnał `TERMIN`.
„W poniedziałki”, „w każdy poniedziałek” i „co poniedziałek” znaczą to samo, ale
„w poniedziałki” → „w poniedziałek” już nie.

Tak samo działa częstotliwość. „Co miesiąc”, „każdego miesiąca”, „raz w miesiącu”
i „miesięcznie” możesz zamieniać bez alarmu. Zmiana okresu, np. „50 zł
miesięcznie” → „50 zł rocznie”, daje sygnał `PRZECIWIENSTWO`, a usunięcie, np.
„50 zł miesięcznie” → „50 zł” albo „co drugi tydzień” → „co tydzień”, sygnał
`ZAKRES`.

Okres zapisany liczbą audyt przelicza. Bez alarmu przechodzą „co 12 miesięcy” →
„co rok”, „co drugi dzień” → „co dwa dni”, „dwa razy w tygodniu” → „2 razy na
tydzień” i „co 60 minut” → „co godzinę”. Alarm pojawia się, gdy zmienia się sens:

- „raz dziennie” → „raz w miesiącu” daje `ZAKRES`,
- „co 8 godzin” → „przez 8 godzin” albo „po 8 godzinach” daje `RELACJA-CZASU`,
- „co 12 miesięcy” → „raz w roku” daje alarm, bo raz w roku może znaczyć styczeń
  jednego roku i grudzień następnego,
- „codziennie” → „raz dziennie” daje alarm, bo druga wersja ogranicza liczbę razy.

### Domysł i pewność

„Podobno”, „rzekomo”, „prawdopodobnie”, „zapewne”, „chyba” i „raczej” mówią, że
autor nie ma pewności. Gdy znikną albo zostaną dopisane, audyt daje sygnał
`MODALNOSC`: „Firma rzekomo zalega z płatnością” → „Firma zalega z płatnością”.
„Prawdopodobnie” i „przypuszczalnie” oraz „podobno” i „ponoć” znaczą to samo.

„Pewnie” liczy się jako domysł w zdaniu „On się pewnie spóźni”. „Trzymaj
kierownicę pewnie” i „Prowadzi szybko i pewnie” opisują sposób, a „Pewnie, że
przyjdę” potwierdza, więc nie dają tego sygnału. W zdaniu „Pewnie prowadzi auto”
możliwe są oba znaczenia. Audyt przyjmuje sposób, dlatego sprawdź je samodzielnie.

### Pytanie i stwierdzenie

„Czy umowa jest ważna?” pyta, a „Umowa jest ważna.” to potwierdza. Gdy to samo
zdanie traci znak zapytania albo go zyskuje, audyt daje sygnał `PYTANIE`.

- „Czy klient musi złożyć wniosek?” → „Klient musi złożyć wniosek.” daje alarm.
- „Sąd przyjął skargę?” → „Sąd przyjął skargę.” daje alarm, choć zdanie nie ma „czy”.
- „Czy umowa jest ważna? Tak.” → „Umowa jest ważna.” przechodzi bez alarmu, bo
  odpowiedź potwierdza pytanie. Tak samo, gdy to stwierdzenie stało już obok pytania.
- „Jak złożyć wniosek?” → „Jak złożyć wniosek” i „Nie wiem, czy umowa jest ważna.”
  → „Nie wiem, czy umowa jest ważna?” przechodzą bez alarmu, bo nadal pytają.

Audyt porównuje tylko zdania o tych samych słowach. Pytanie przepisane innymi
słowami („Czy umowa obowiązuje?” → „Umowa jest ważna.”) sprawdź samodzielnie.

### Słowo pytające

„Nie wiem, kiedy przyjdzie” pyta o czas, a „Nie wiem, czy przyjdzie” o to, czy
w ogóle przyjdzie. Gdy w pytaniu zależnym albo na początku pytania zmieni się
słowo pytające, a reszta zdania zostanie, audyt daje sygnał `SLOWO-PYTAJNE`.
Pytanie zależne to część zdania po przecinku i czasowniku wiedzy, pytania lub
mówienia: „nie wiem”, „nie pamiętam”, „sprawdź”, „zapytaj”, „wyjaśnij”, „podaj”.

- „Sprawdź, czy paczka dotarła.” → „Sprawdź, kiedy paczka dotarła.” daje alarm.
- „Zapytaj, kto przyjdzie.” → „Zapytaj, czy ktoś przyjdzie.” daje alarm.
- „Kiedy przyjdziesz?” → „Czy przyjdziesz?” daje alarm.
- Odpowiedniki przechodzą bez alarmu: „dlaczego”, „czemu” i „z jakiego powodu”;
  „jak” i „w jaki sposób”; „gdzie” i „w którym miejscu”; „kiedy”, „o której”
  i „w którym momencie”.
- Zdanie czasowe nie jest pytaniem: „Zadzwoń, jak dojedziesz.” → „Zadzwoń, kiedy
  dojedziesz.” nie daje `SLOWO-PYTAJNE`.

Po „napisz” albo „powiedz” „jak” bywa potoczne i znaczy „kiedy”: „Napisz, jak
dojedziesz.” → „Napisz, kiedy dojedziesz.” daje alarm. Sprawdź wtedy, czy autor
pytał o sposób, czy o czas.

### Przyczyna i skutek

„Zamknęliśmy sklep, bo brakowało towaru.” i „Zamknęliśmy sklep, więc brakowało
towaru.” mają te same słowa, ale odwrócony związek. Audyt sprawdza, który człon
jest przyczyną, i przy zmianie daje sygnał `PRZYCZYNA`:

- „Klient zrezygnował, bo cena wzrosła.” → „Cena wzrosła, bo klient zrezygnował.”:
  przyczyna i skutek zamieniły się miejscami.
- „Padał deszcz, więc odwołano mecz.” → „Odwołano mecz, więc padał deszcz.”: to samo
  z „więc”, „dlatego”, „zatem”, „toteż” i „przez co”.
- „Klient zrezygnował, bo cena wzrosła.” → „Klient zrezygnował, a cena wzrosła.”:
  związek zniknął.
- „Sprzedaż spadła i podnieśliśmy ceny.” → „Sprzedaż spadła, więc podnieśliśmy ceny.”:
  związek doszedł. Sprawdź, czy podaje go źródło.

Ten sam związek możesz zapisać inaczej. „X, bo Y”, „Ponieważ Y, X”, „Y, więc X”
i „Y. Dlatego X” przechodzą bez alarmu, tak jak „bo brakowało podpisu” → „z powodu
braku podpisu”.

„Bo” → „choć” oraz „z powodu deszczu” → „mimo deszczu” albo „niezależnie od
deszczu” to przeciwieństwa, więc audyt daje `PRZECIWIENSTWO`.

Audyt nie ocenia zdań z dwoma takimi spójnikami. Nie zgłasza też „bo”, które
połączyło dwa osobne zdania („Sprzedaż spadła. Podnieśliśmy ceny.”), ani przyczyny
usuniętej w całości. Te miejsca porównaj samodzielnie.

### Kolejność czynności

„Zanim”, „przed”, „po”, „aż”, „najpierw” i „potem” mówią, co robi się wcześniej.
Audyt odczytuje obie czynności i sprawdza ich kolejność:

| Przed | Po | Wynik |
|---|---|---|
| Zadzwoń, zanim przyjdziesz | Zanim przyjdziesz, zadzwoń | bez alarmu |
| Zapłać po odebraniu towaru | Najpierw odbierz towar, potem zapłać | bez alarmu |
| Zadzwoń, zanim przyjdziesz | Przyjdź, zanim zadzwonisz | `RELACJA-CZASU` |
| Zapłać po odebraniu towaru | Odbierz towar po zapłaceniu | `RELACJA-CZASU` |
| Zapisz plik i zamknij okno | Zanim zapiszesz plik, zamknij okno | `RELACJA-CZASU` |

Obie czynności muszą mieć w obu wersjach to samo słowo albo jego odmianę. Przy
synonimie, np. „weź tabletkę” i „zażyj tabletkę”, kolejność porównaj samodzielnie.

### Krotność i część

Tę samą zmianę wielkości możesz zapisać na kilka sposobów. „Podwoiły się”, „wzrosły
dwukrotnie” i „wzrosły dwa razy” albo „o połowę” i „o 50%” przechodzą bez alarmu,
tak jak „co drugi” i „połowa”. Inna wielkość daje `LICZBA`:

- „Firma podwoiła zyski.” → „Firma potroiła zyski.”,
- „Firma podwoiła zyski.” → „Firma zwiększyła zyski.”: zniknęła wielkość zmiany,
- „Skróć tekst o ćwierć.” → „Skróć tekst do ćwierci.”: „o” mówi, ile ubywa, „do”
  mówi, ile zostaje.

„Co drugi dzień” i „do połowy maja” to czas, więc sprawdza je inna część audytu.

### Porównanie, położenie i opłata

Przy tych zmianach audyt daje `PRZECIWIENSTWO`:

- odwrócone porównanie: „Plan A działa szybciej niż plan B.” → „Plan B działa
  szybciej niż plan A.”,
- drugie miejsce: „Zaparkuj za budynkiem.” → „Zaparkuj przed budynkiem.”,
- odwrócona transakcja: „Rodzina kupiła mieszkanie od banku.” → „Rodzina sprzedała
  mieszkanie bankowi.”,
- inny warunek opłaty: „Transport wliczono w cenę.” → „Transport doliczono do ceny.”
  albo „Kurs jest darmowy.” → „Kurs jest drogi.”

Zdanie opisane z drugiej strony znaczy to samo i przechodzi bez alarmu: „Adam jest
starszy od Ewy.” → „Ewa jest młodsza od Adama.” oraz „Gmina sprzedała działkę
spółce.” → „Spółka kupiła działkę od gminy.”

### Stan tymczasowy i stały

„Sklep jest tymczasowo zamknięty.” zapowiada, że sklep znowu się otworzy.
„Sklep jest zamknięty.” tego nie mówi. Gdy zniknie albo dojdzie słowo o tym,
jak długo trwa stan, audyt daje sygnał `TRWALOSC`.

- „Pracownik został zatrudniony na stałe.” → „Pracownik został zatrudniony.” daje alarm.
- „Opłata jest pobierana do odwołania.” → „Opłata jest pobierana.” daje alarm.
- „Na razie sklep jest zamknięty.” → „Na stałe sklep jest zamknięty.” daje alarm.
- „Tymczasowo” → „trwale” to przeciwieństwo, więc audyt daje `PRZECIWIENSTWO`.
- „Tymczasowo” → „obecnie”, „na stałe” → „stała umowa” i „prawo do odwołania”
  (odwołanie od decyzji) przechodzą bez alarmu.

Audyt szuka zdania o tych samych słowach. Gdy zdanie przepisano innymi słowami,
sprawdź samodzielnie, czy nadal wiadomo, jak długo trwa stan.

### Na czyj wniosek

„Komisja, na prośbę prezesa, podpisała umowę.” mówi, kto podpisał i kto o to
prosił. Gdy wniosek zniknie z tekstu albo wnioskodawca stanie się wykonawcą,
audyt daje sygnał `WNIOSEK`. Czyta zapisy „na wniosek”, „na prośbę”, „na żądanie”,
„na wezwanie”, „na polecenie” i „na zlecenie”, także z przymiotnikiem („na
uzasadniony wniosek”).

- „Komisja, na prośbę prezesa, podpisała umowę.” → „Komisja podpisała umowę.”
  daje alarm.
- „uzyskanie, na uzasadniony wniosek beneficjenta, zgody wojewody” → „uzyskanie
  przez beneficjenta zgody wojewody” daje alarm, nawet gdy wniosek powtórzono
  w następnym zdaniu. Źródło nie mówi, kto uzyskuje zgodę.
- „Zgodę wydaje się na wniosek rodzica.” → „Zgodę wydaje rodzic.” daje alarm.
- Dopisany wniosek („Dyrektor przedłuża termin.” → „Dyrektor przedłuża termin na
  wniosek ucznia.”) też daje alarm.
- Wniosek przeniesiony do innego zdania, „jeśli uczeń o to wystąpi”, „gdy uczeń
  o to poprosi” i „odpowiedź na wniosek” przechodzą bez alarmu.
- Gdy to samo zdanie ma już sygnał `PODMIOT`, `STRONA`, `ZAMIANA`, `WNIOSKODAWCA`
  albo `ROLE`, drugi sygnał nie powstaje.

- Inny wnioskodawca w tym samym zapisie („Na wniosek rady wójt podpisał umowę.”
  → „Na wniosek zarządu wójt podpisał umowę.”) daje `WNIOSEK`, gdy żaden inny
  sygnał nie opisał już tego zdania.

Audyt szuka zdania o tych samych słowach. Nie zgłasza samego zniknięcia
przymiotnika („na uzasadniony wniosek” → „na wniosek”). Gdy zdanie przepisano
innymi słowami, sprawdź samodzielnie, kto składa wniosek, a kto działa.

### W czyim imieniu

„W imieniu gminy wójt podpisał umowę.” mówi, kto podpisał i kogo umowa wiąże.
Gdy reprezentowany zniknie, zmieni się albo stanie się wykonawcą, audyt daje
sygnał `REPREZENTACJA`. Czyta zapisy „w imieniu”, „w swoim imieniu”, „z
upoważnienia”, „z ramienia”, „z pełnomocnictwa” i „w zastępstwie”. Działa tak
samo jak `WNIOSEK`.

- „W imieniu gminy wójt podpisał umowę.” → „Wójt podpisał umowę.” daje alarm.
- „W imieniu gminy wójt podpisał umowę.” → „W imieniu powiatu wójt podpisał
  umowę.” daje alarm.
- „Wójt w imieniu gminy podpisał umowę.” → „Gmina podpisała umowę.” daje alarm.
- Zapis przeniesiony w zdaniu („Wójt podpisał umowę w imieniu gminy.”) albo
  oddany innymi słowami („Wójt, reprezentując gminę, podpisał umowę.”)
  przechodzi bez alarmu.

### Źródło opinii

„Według producenta lek jest bezpieczny” to zdanie producenta, a „Lek jest
bezpieczny” to fakt. Gdy źródło zniknie, pojawi się albo zmieni, audyt daje sygnał
`ZRODLO`. Czyta zapisy takie jak „według producenta”, „zdaniem biegłego”, „moim
zdaniem”, „świadek twierdzi, że”, „jak podaje gazeta” i „wydaje się, że”.

- „Według sprzedawcy” → „według kupującego” daje alarm, bo mówi kto inny.
- „Świadek twierdzi, że” → „świadek udowodnił, że” daje alarm, bo relacja staje się
  dowodem.
- „Według producenta”, „zdaniem producenta” i „producent twierdzi, że” znaczą to
  samo, więc alarmu nie ma.
- „Według raportu NIK” → „według raportu GUS” daje alarm, bo raport ma innego autora.
- „Sortuj według daty” i „montuj według instrukcji” to podstawa czynności, a nie
  czyjaś opinia.
- „Badanie wykazało spadek sprzedaży” i „Badanie wykazało, że sprzedaż spadła”
  podają to samo źródło, więc alarmu nie ma.
- „Badanie wykazało spadek sprzedaży” → „Sprzedaż spadła” daje alarm, bo zniknęło
  źródło ustalenia. Tak samo „Z raportu wynika wzrost kosztów” → „Koszty wzrosły”
  i „Kontrola wykazała braki w dokumentacji” → „W dokumentacji są braki”.
- „Analiza wykazała błędy w umowie” i „W analizie znaleźliśmy błędy w umowie”
  zachowują źródło, więc alarmu nie ma.
- „Przyznał się do winy” i „Przyznał, że jest winny” mówią to samo tymi samymi
  słowami mówiącego, więc alarmu nie ma. Tak samo „Obawia się spadku cen” i
  „Obawia się, że ceny spadną” czy „Zapewnił o wsparciu” i „Zapewnił, że nas
  wesprze”. „Przyznał, że jest winny” → „Jest winny” nadal daje alarm.

Źródło ustalenia audyt rozpoznaje po zamkniętej liście słów (badanie, raport,
analiza, kontrola, audyt, pomiar, test i podobne) oraz czasowników (wykazać,
wskazywać, pokazać, ujawnić, wynikać). Inne zapisy sprawdź samodzielnie.

### Czas zdania

„Sąd przyjął skargę” mówi, co się stało, a „Sąd przyjmie skargę” tylko to
zapowiada. Gdy ten sam czasownik przejdzie z czasu przeszłego na teraźniejszy lub
przyszły albo odwrotnie, audyt daje sygnał `CZAS`.

- „Sklep był otwarty” → „Sklep jest otwarty” daje alarm.
- „Windę naprawiono” → „Winda jest naprawiana” daje alarm, bo praca jeszcze trwa.
  „Winda jest naprawiona” opisuje wynik, więc alarmu nie ma.
- „Autor twierdził, że” → „Autor twierdzi, że” przechodzi bez alarmu, bo relacja
  podaje tę samą treść.
- „Usługa jest bezpłatna” → „Usługa będzie bezpłatna” daje alarm: pierwsze zdanie
  opisuje stan dziś, drugie go zapowiada. Alarmu nie ma, gdy zdanie podaje termin
  („w niedzielę”, „od stycznia”, „za tydzień”), kolejny krok („po zalogowaniu”,
  „następnie”) albo warunek („w razie awarii”, „jeśli”).
- „Obecnie trwa nabór” → „Wkrótce rozpocznie się nabór” daje alarm, bo „obecnie”,
  „teraz” i „aktualnie” mówią o dziś, a „wkrótce”, „niebawem” i „niedługo”
  o przyszłości. Tak samo „Usługa jest dostępna” → „Usługa będzie wkrótce
  dostępna”. „Obecnie” → „teraz” i „wkrótce” → „niebawem” przechodzą bez alarmu,
  a „wkrótce po otwarciu” liczy czas od zdarzenia, nie od dziś. Gdy
  „przygotowujemy aplikację” zmieni się w „wkrótce udostępnimy aplikację”, alarmu
  nie ma. „Wkrótce” → „kiedyś” daje alarm.
- „Wniosek jest rozpatrzony” → „Wniosek zostanie rozpatrzony” daje alarm: pierwsze
  zdanie mówi, że sprawę załatwiono, drugie tylko to zapowiada.
- „Wysyłamy faktury co miesiąc” → „Będziemy wysyłać faktury co miesiąc” daje
  alarm, bo zmienia się tylko czas tej samej czynności.
- „Wysyłamy paczkę” → „Wyślemy paczkę” przechodzi bez alarmu. Oba zdania mogą
  opisywać stałą czynność albo procedurę, więc sprawdź samodzielnie, czy chodzi
  o dziś, czy o przyszłość.
- „Klient kupił mieszkanie” → „Klient nabędzie mieszkanie” daje alarm, choć
  zmienił się też czasownik. Audyt porównuje wtedy osobę obu form i resztę
  zdania, która musi zostać bez zmian.
- „Bank udzielił kredytu” → „Bank przyzna kredyt” też daje alarm. Obok czasownika
  zmieniła się tylko forma tego samego dopełnienia („kredytu” → „kredyt”). Gdy
  zmieni się samo dopełnienie („kredytu” → „pożyczkę”) albo inne słowo, sprawdź
  czas samodzielnie. „Przeprowadziła kontrolę” → „wykona kontrolę” i
  „odczytał protokół” → „przeczyta protokół” też dają alarm: „wykona”,
  „przeczyta”, „zapyta” czy „pamięta” to formy osobowe, nie imiesłowy jak
  „złożona” czy „zajęta”.
- „Firma wysłała raport” → „Firma będzie wysyłać raport” daje alarm, choć
  bezokolicznik ma drugi aspekt. Tak samo „Spółka podpisała umowę” → „Spółka
  będzie podpisywać umowę” i „Składka wyniosła 100 zł” → „Składka będzie wynosić
  100 zł”. Sama zmiana aspektu w czasie przeszłym („wysłała” → „wysyłała”) nie
  daje alarmu.
- „Składka będzie wynosić 100 zł” → „Składka wyniesie 100 zł” przechodzi bez
  alarmu: oba zdania mówią o przyszłości. Skrót „zł” nie jest formą przeszłą, choć
  kończy się na „-ł”.

Czynność może się zacząć, trwać, zatrzymać, wrócić i skończyć. Zmiana takiego
etapu też daje `CZAS`, nawet gdy czasownik jest inny:

- „Nabór trwa” → „Nabór się zakończył” i „Nabór trwa” → „Nabór wkrótce ruszy”,
- „Negocjacje wznowiono” → „Negocjacje zerwano”,
- „Sklep nadal przyjmuje zwroty” → „Sklep przestał przyjmować zwroty”,
- „Nabór już trwa” → „Nabór jeszcze trwa”,
- „Wkrótce otworzymy sklep” → „Kiedyś otworzymy sklep”.

„Rozpoczęto kontrolę szpitala” → „Trwa kontrola szpitala” przechodzi bez alarmu, bo
oba zdania mówią, że kontrola jest w toku. Skrypt porównuje zdania, w których
reszta słów jest podobna. Gdy w zdaniu zmieniły się dwa etapy naraz albo zmieniła
się ich liczba, sprawdź je samodzielnie.

Plan, zamiar i cel nie są jeszcze faktem. Sygnał `CZAS` dają też:

- „Planujemy otwarcie trzech sklepów” → „Otworzyliśmy trzy sklepy”,
- „Chcemy skrócić kolejki” → „Skróciliśmy kolejki”,
- „Pracujemy nad usunięciem awarii” → „Usunęliśmy awarię”,
- „Celem akcji było zebranie 100 podpisów” → „W akcji zebrano 100 podpisów”,
- „Obniżyliśmy ceny, aby zwiększyć sprzedaż” → „Obniżyliśmy ceny i zwiększyliśmy
  sprzedaż”,
- „Gmina zbudowała nową szkołę” → „Gmina planuje budowę nowej szkoły”.

Ten sam plan w innym zapisie przechodzi bez alarmu: „Planujemy otwarcie trzech
sklepów” i „Planujemy otworzyć trzy sklepy”, „Pracujemy nad usunięciem awarii”
i „Usuwamy awarię”.

### Daty, kwoty i miary słownie

Datę i godzinę słownie audyt czyta jak zapis cyfrowy: „piątego maja” i „5 maja”
oraz „o ósmej” i „8:00” nie dają alarmu, a „piątego maja” → „szóstego maja” daje
sygnał `DATA`.

Kwotę i procent słownie audyt czyta jak zapis cyfrowy: „sto złotych” i „100 zł”,
„dwanaście tysięcy złotych” i „12 tys. zł” oraz „dziesięć procent” i „10%”
znaczą to samo. Pełna nazwa waluty i jednostki znaczy to samo co skrót: „100
złotych”, „100 zł” i „100 PLN”, „2 promile” i „2‰”, „3 punkty procentowe” i „3
p.p.”. Zmiana „sto złotych” na „sto euro” albo „dziesięć procent” na „dziesięć
promili” daje alarm `KWOTA` albo `PROCENT`. Para „20 dolarów” i „20 USD” też
dostaje alarm, bo dolar nie musi być amerykański.

Miarę słownie audyt też czyta jak zapis cyfrowy: „pięć kilogramów”, „5
kilogramów” i „5 kg”, „sto dwadzieścia dni” i „120 dni” oraz „dwa tysiące
kilometrów”, „2 tys. km” i „2000 km” znaczą to samo. Zmiana „pięć kilogramów” na
„pięć gramów” albo „sześć kilogramów” daje alarm `MIARA`.

Dwie miary albo dwie kwoty zamienione miejscami w zdaniu też dają alarm, także
gdy razem z liczbą przeniesiono rzeczownik. Sprawdź wtedy, czy każda wartość
nadal dotyczy tej samej rzeczy. Skrótu „t” po liczbie audyt nie czyta jako tony.

### Jednostki złożone i miary z przymiotnikiem

Audyt zna też jednostki złożone i techniczne: powierzchnię i objętość („50
metrów kwadratowych”, „50 m²”, „50 m2” i „50 mkw.” znaczą to samo, a „50 m³” już
nie), prędkość („50 km/h”), temperaturę („8°C” i „8 stopni Celsjusza”), hektar
i ar, moc i napięcie („2 kW”, „2 MW”, „110 kV”, „20 mA”), dane („2 TB”, „100
Mb/s”), częstotliwość, ciśnienie i energię („50 Hz”, „1000 hPa”, „200 kcal”).
Zmiana „50 m²” na „50 m³” albo „2 kW” na „2 MW” daje alarm `MIARA`. Samych liter
„W”, „V” i „A” po liczbie audyt nie czyta jako jednostek, więc parę „60 W” i „60
V” porównaj ręcznie.

Jednostkę audyt czyta też w celowniku liczby mnogiej, np. po „równy”
i „odpowiada”: „większe lub równe 5 barom” i „co najmniej 5 barów”, „odpowiada 3
kilogramom” i „3 kg” oraz „20 metrom kwadratowym” i „20 m²” znaczą to samo.
Zmiana „3 kilogramom” na „3 gramom” daje alarm `MIARA`. Tak samo audyt czyta
kwotę: „odpowiada 5 złotym” i „5 zł” oraz „20 dolarom” i „20 dolarów” znaczą to
samo, a „5 złotym” → „5 dolarom” daje alarm `KWOTA`.

Po „1” audyt czyta jednostkę także w miejscowniku i narzędniku liczby
pojedynczej: „po 1 kilometrze” i „po 1 km” oraz „po 1 tabletce” i „po jednej
tabletce” znaczą to samo, a „po 1 kilometrze” → „po 1 metrze”, „po 1 łyżce” →
„po 1 łyżeczce” i „z 1 godziną zapasu” → „z 1 minutą zapasu” dają alarm `MIARA`.

Audyt czyta też miarę z przymiotnikiem przy liczbie, np. „5 pełnych litrów”,
„kolejne 30 dni” i „3 czubate łyżki”, oraz miarę po liczebniku nieokreślonym,
np. „kilka kilogramów” i „kilkanaście dni”. Zmiana „5 pełnych litrów” na „5
pełnych mililitrów” albo „kilka dni” na „kilka tygodni” daje alarm `MIARA`.
Przymiotnik należy do miary, więc zmiana „10 dodatkowych dni” na „10 dni” też
daje alarm. Audyt zna również miary kuchenne i dawki: łyżkę, łyżeczkę, szklankę,
kroplę, tabletkę i kapsułkę. Słowa „wiele” nie czyta jako liczby, więc parę
„wiele godzin” i „wiele dni” porównaj ręcznie.

### Przedziały i wyliczenia liczb

Przedział zapisany inaczej nie daje sygnału, gdy ma te same krańce i tę samą
jednostkę:

- „dla dzieci od 8 do 16 lat” i „dla dzieci 8–16 lat”,
- „od trzech do pięciu dni” i „3–5 dni”,
- „od 5 zł do 10 zł” i „5–10 zł”,
- „klasy od pierwszej do trzeciej”, „klasy od I do III” i „klasy 1–3”,
- „od –20°C do 40°C” i „od –20 do 40°C”.

Wyliczenie co najmniej trzech kolejnych liczb to też przedział, więc „strony 12,
13 i 14” i „strony 12–14” znaczą to samo. Dwa kolejne dni audyt czyta jako
przedział przy dacie: „od 15 do 16 maja” i „15 i 16 maja”.

Wyliczenie samych krańców daje sygnał `ZAKRES`, bo wypadają liczby ze środka:
„strony 12–15” → „strony 12 i 15”, „3–5 zł” → „3 lub 5 zł”. Zmieniony lub
usunięty kraniec daje `LICZBA` albo `GRANICA`: „8–16 lat” → „od 8 lat”.

Pary „2- do 4-osobowych” i „2–4-osobowych” oraz „lata 2020/2021–2023/2024” → „lata
2020/2021 i 2023/2024” porównaj ręcznie. Pierwsza daje zbędny alarm, a druga
przechodzi bez sygnału. Bez sygnału przechodzi też „12 i 13” → „12–13”.

### Minus, plus i tolerancja

Audyt czyta minus zapisany łącznikiem, półpauzą, znakiem minus i słowem, więc
„-5°C”, „–5°C” i „minus pięć stopni Celsjusza” znaczą to samo, tak samo „–5
stopni” i „minus pięć stopni”. Tak samo czyta „5 stopni mrozu” i „5 stopni
poniżej zera”, a także „kilka stopni mrozu”, „kilka stopni poniżej zera”
i „minus kilka stopni”. „5 stopni ciepła” i „5 stopni powyżej zera” to „5
stopni”. „5°C” i „5 stopni” bez „Celsjusza” to dla audytu różne miary,
więc ta para daje `MIARA`. Utrata minusa daje alarm: „–200 zł” → „200 zł”
sygnał `KWOTA`, a „minus 5 stopni” → „5 stopni” i „kilka stopni mrozu” →
„kilka stopni” sygnał `MIARA`.

Zapisy „±5 mm”, „+/-5 mm” i „plus minus 5 mm” to ta sama tolerancja. Plus przed
temperaturą nic nie zmienia, ale przed procentem i kwotą oznacza wzrost, dlatego
„+5%” → „5%” daje sygnał `PROCENT`.

Łącznik tuż przed liczbą to dla audytu zawsze minus, więc parę „Kawa -8 zł”
i „Kawa – 8 zł” zgłosi jako `KWOTA`.

### Wyróżnienia w Markdown

W Markdown audyt rozpoznaje też proste wyróżnienia po liczbie zapisanej cyframi,
np. `20 **zł**`, `50 _procent_`, `12 **km**` i `1 _maja_ 2026`. Sprawdza te
połączenia również po zwykłym złamaniu wiersza przed wyróżnionym słowem.

Odczytuje także wartości, w których wyróżniono samą liczbę albo całą wartość,
np. `**15** zł` i `_12 maja 2026_`, oraz wyróżnione słowa zmieniające sens, np.
`_nie_`, `__tylko__`, `_co najmniej_` i `_musi_`. Rozpoznaje takie wyróżnienie
również w nawiasie, przy myślniku, wielokropku i apostrofie, w tekście linku,
przed przypisem, ukośnikiem i znakiem procentu oraz obok znacznika HTML.
Odczytuje też wyróżnienie złożone, np. `***15*** zł`, `**_nie_**`
i `___tylko___`, wyróżnienie w wyróżnieniu, np. `**Cena *netto* to 15 zł**`, oraz
wyróżnienie rozciągnięte na kilka wierszy jednego akapitu albo punktu listy,
np. `_nie` w jednym wierszu i `wymaga_` w następnym.

Przed porównaniem zdejmuje wszystkie te znaczniki z obu wersji. Dzięki temu
wyróżnienie w środku przedziału, daty lub zwrotu nie zmienia wyniku:
`od **5** do **10** zł` to nadal „5–10 zł”, a `5 stopni **mrozu**` to „–5 stopni”.

Zapis sklejony z literą lub cyfrą, np. `**15**zł`, `_15_zł` i `plik_nie_ma`,
traktuje dosłownie. Tak samo traktuje znaczniki bez pary, np. `**15*`, oraz
wyróżnienie przerwane pustym wierszem, tabelą, nagłówkiem lub wierszem
z tabulatorem. Gwiazdka lub podkreślenie na brzegu nazwy ze słownika wyłącza
odczyt wyróżnień zapisanych tym znakiem.

Zdanie z wyróżnionym słowem audyt porównuje tak jak zdanie bez wyróżnień.
Wykrywa w nim zmianę wykonawcy, ról, początku terminu, wyjątku, spójnika
i kolejności zdarzeń, np. `14 dni od **otrzymania** faktury` i `14 dni od
**wystawienia** faktury`. W raporcie fragment zachowuje zapis z dokumentu razem
ze znacznikami. Odczytuje też „do” i „od” na końcu wiersza przed wyróżnioną
wartością w następnym wierszu.

### Przeciwieństwa

Sygnał `PRZECIWIENSTWO` wskazuje zdanie, w którym jedno słowo zastąpiono
przeciwnym, a reszta została, np. „Wynik testu był dodatni” → „Wynik testu był
ujemny”, „Ceny wzrosły” → „Ceny spadły”, „Sprzedawca płaci karę” → „Kupujący
płaci karę”. Zgłasza też odwróconą trasę, np. „z Krakowa do Warszawy” → „z
Warszawy do Krakowa”, i zamianę miejsc, np. „Przychody przewyższają koszty” →
„Koszty przewyższają przychody”.

Lista par jest zamknięta. Obejmuje też cechy, np. „wysokie ryzyko” → „niskie
ryzyko”, etapy i czynności, np. „zablokuj” → „odblokuj”, ruch do środka i na
zewnątrz, np. „wpłata” → „wypłata” i „połączenia przychodzące” → „wychodzące”,
przyczynę, np. „ponieważ” → „chociaż”, termin, np. „w ciągu 14 dni” → „po
upływie 14 dni”, oraz miejsce, np. „nad rurą” → „pod rurą”. Zdanie
przeredagowane innymi słowami sprawdź ręcznie.

Na liście są także kolory, np. „czerwona lampka” → „zielona lampka”, oraz
decyzje i stany:

- „Opłata jest zwracana” → „Opłata jest pobierana”,
- „Sąd umorzył postępowanie” → „Sąd wszczął postępowanie”,
- „Sąd skazał kierowcę” → „Sąd uniewinnił kierowcę”, także „wyrok skazujący” →
  „wyrok uniewinniający”,
- „Prezydent podpisał ustawę” → „Prezydent zawetował ustawę”,
- „Sejm uchwalił ustawę” → „Sejm odrzucił ustawę”,
- „Sąd zastosował areszt” → „Sąd uchylił areszt”,
- „Zarzut został potwierdzony” → „Zarzut został obalony”,
- „Firma zyskała klienta” → „Firma straciła klienta”,
- „Sąd zarejestrował spółkę” → „Sąd wykreślił spółkę”,
- „Kandydat zdał egzamin” → „Kandydat oblał egzamin”,
- „Badanie wykazało wirusa” → „Badanie wykluczyło wirusa”,
- „Oficer został awansowany” → „Oficer został zdegradowany”,
- „Kod jest poprawny” → „Kod jest błędny”,
- „Produkcję wstrzymano” → „Produkcję wznowiono”,
- „Pacjent został przyjęty do szpitala” → „Pacjent został wypisany ze szpitala”,
- „Ucznia zapisano do szkoły” → „Ucznia wypisano ze szkoły”,
- „Dostęp przyznano” → „Dostęp odebrano”,
- „Zezwól na dostęp” → „Zablokuj dostęp”,
- „Pracownik awansował” → „Pracownik został zdegradowany”,
- „Umowę wypowiedziano” → „Umowę przedłużono”,
- „Najemca podpisał umowę” → „Najemca wypowiedział umowę”,
- „Klient zamówił towar” → „Klient zwrócił towar”,
- „Komisja wybrała ofertę” → „Komisja odrzuciła ofertę”,
- „Pamiętaj o kluczach” → „Zapomnij o kluczach”,
- „Załóż rękawice” → „Zdejmij rękawice”,
- „Sklep jest czynny” → „Sklep jest zamknięty”.

„Skaza” to wada, a nie wyrok, więc „Na szkle widać skazę” → „Na szkle widać
rysę” nie daje sygnału `PRZECIWIENSTWO`.

„Zaliczył” i „zdał”, „wykazała” i „stwierdziła”, „poprawny” i „prawidłowy”
oraz „wstrzymano” i „zawieszono” znaczą to samo, więc nie dają tego sygnału.
„Zaliczka” to wpłata, a nie zaliczenie egzaminu.

„Zawarł” i „podpisał” umowę, „wybrała” i „przyjęła” ofertę oraz „nie zapomnij”
i „pamiętaj” też znaczą to samo. „Wypowiedział się o umowie” to opinia,
„wypowiedź” to zdanie, „Produkt zawiera mleko” mówi o składzie, a
„zamawiający” to strona umowy, więc żadne z nich nie daje alarmu. „Nie
pamiętam hasła” → „Zapomniałem hasła” daje `NEGACJA`, bo zniknęło przeczenie.

„Laureat odebrał nagrodę” mówi o odbiorze, a nie o odebraniu prawa, więc
„Nagrodę przyznano laureatowi” → „Laureat odebrał przyznaną nagrodę” nie daje
alarmu. Tak samo zamiana „zapisz” na „wpisz” albo „awansował” na „został
awansowany”. Gdy zdanie podaje wykonawcę, np. „Gmina przyznała dotację” →
„Gmina odebrała dotację”, sprawdź je samodzielnie.

Przerwa „do czwartku” kończy się wtedy, gdy działanie wraca „w czwartek” albo
„od czwartku”. Dlatego „Przyjęcia wstrzymano do czwartku” → „Przyjęcia wznowimy
w czwartek” i „Sklep jest otwarty do piątku” → „Sklep jest zamknięty od piątku”
nie dają sygnału `PRZECIWIENSTWO`. Przy tej samej granicy alarm zostaje:
„Biuro jest zamknięte do poniedziałku” → „Biuro jest otwarte do poniedziałku”.

Człony wyliczenia możesz przestawić bez alarmu: „gotówką, kartą lub przelewem”
i „przelewem, gotówką lub kartą” znaczą to samo.

Relację „przed” i „po” audyt porównuje dla tego samego rzeczownika w każdej
odmianie, np. „przed terminem” → „po terminie” i „przed świętami” → „po
świętach”. Osobno liczy też „podczas” i „w trakcie”: „przed jedzeniem” →
„podczas jedzenia”.

Przy nazwie zdarzenia „przy odbiorze”, „w dniu odbioru”, „w chwili odbioru”
i „podczas odbioru” znaczą to samo, więc możesz je zamieniać bez alarmu. Alarm
daje zmiana chwili:

- „Opłatę pobieramy przy odbiorze” → „Opłatę pobieramy przed odbiorem”,
- „Decyzję ogłosimy na spotkaniu” → „Decyzję ogłosimy po spotkaniu”,
- „Przed wizytą zadzwoń, a po wizycie napisz” → „Po wizycie zadzwoń, a przed
  wizytą napisz”.

Zmiana miejsca, np. „przy restauracji” → „przed restauracją”, nie daje alarmu.
Sprawdź ją samodzielnie. Wyjątkiem są pary przeciwne: „nad” i „pod” oraz „przed”
i „za”.

Audyt wykrywa również zamianę stron porównania i kolejności czynności, gdy
wszystkie słowa zostają:

- „Wynajem jest tańszy niż zakup” → „Zakup jest tańszy niż wynajem”,
- „Zamiast masła użyj oleju” → „Zamiast oleju użyj masła”,
- „Zamień stary filtr na nowy” → „Zamień nowy filtr na stary”,
- „Najpierw wyłącz prąd, potem zdejmij obudowę” → „Najpierw zdejmij obudowę,
  potem wyłącz prąd”.

„Wynajem jest tańszy niż zakup” i „Zakup jest droższy niż wynajem” znaczą to
samo i nie dają alarmu.
Tak samo przy wspólnym rzeczowniku: „Pakiet podstawowy jest tańszy niż pakiet
rozszerzony” → „Pakiet rozszerzony jest droższy niż pakiet podstawowy” nie
daje sygnału, a „Pakiet rozszerzony jest tańszy niż pakiet podstawowy” daje
`PRZECIWIENSTWO`. Audyt porównuje wtedy pierwsze słowo, które się różni.
Strony z jednej litery („A”, „B”) czyta słabiej.

Pora dnia, która przechodzi na drugą stronę razem z porównaniem, też nie
daje alarmu: „Lot poranny jest tańszy niż lot wieczorny” → „Lot wieczorny
jest droższy niż lot poranny” i „Kurs wieczorny jest droższy od kursu
porannego” → „Kurs poranny jest tańszy od kursu wieczornego”. Tak samo dzień:
„Dziś jest cieplej niż wczoraj” → „Wczoraj było chłodniej niż dziś”. „Lot nocny jest
droższy niż lot poranny” zmienia porę i dostaje `TERMIN`.
Odwrócone porównanie przechodzi tylko w zdaniu z jedną częścią. W zdaniu
„Wynajem jest tańszy niż zakup, ale trwa dłużej” dalsza część mówi o
pierwszej stronie. Po zmianie na „Zakup jest droższy niż wynajem, ale trwa
dłużej” mówi już o zakupie, więc audyt daje alarm.

Początek i koniec obowiązywania to też przeciwieństwa: „ustawa wchodzi w życie
1 stycznia” → „ustawa traci moc 1 stycznia”, „regulamin zaczyna obowiązywać
jutro” → „regulamin przestaje obowiązywać jutro”. „Traci moc”, „wygasa” i
„przestaje obowiązywać” możesz zamieniać bez alarmu. Trwanie stoi naprzeciw
końca: „przepis zachowuje moc” → „przepis traci moc” i „decyzja pozostaje
w mocy” → „decyzja traci moc” dają alarm, a „zachowuje moc” → „pozostaje
w mocy” znaczą to samo.

Ten sam sygnał dostaje podmiana sposobu działania: drogi podania leku
(„dożylnie” → „domięśniowo”), sposobu kontaktu („osobiście” → „online”), formy
zapłaty („gotówką” → „kartą”) oraz kopii i oryginału dokumentu. „Online”, „przez
internet” i „elektronicznie” znaczą to samo.

Alarm dają też zmiany, w których o sensie decyduje przyimek albo krótki zwrot:

- „Lek bierz na czczo.” → „Lek bierz po śniadaniu.”,
- „Skopiuj dane do arkusza.” → „Skopiuj dane z arkusza.”,
- „Sala jest na parterze.” → „Sala jest na piętrze.”,
- „Bilet jest imienny.” → „Bilet jest na okaziciela.”,
- „Płatność jest jednorazowa.” → „Płatność jest cykliczna.”,
- „Podpis musi być własnoręczny.” → „Podpis musi być elektroniczny.”,
- „Wybierz jedno: kawę albo herbatę.” → „Wybierz kawę i herbatę.”,
- „Produkt zawiera gluten.” → „Produkt jest bezglutenowy.”

„Nie zawiera cukru” i „jest bez cukru” możesz zamieniać bez alarmu. „Nie zawiera
glutenu” i „bezglutenowy” już nie. Żywność oznaczona jako „bezglutenowa” [może
mieć do 20 mg glutenu na kilogram](https://www.gov.pl/web/psse-augustow/wymagania-dla-zywnosci-znakowanej-jako-bezglutenowa-lub-o-bardzo-niskiej-zawartosci-glutenu--informacje-dla-konsumentow-i-obowiazki-przedsiebiorcy).
Podobnie napój „bezalkoholowy” może zawierać trochę alkoholu. W takich zdaniach
zostaje sygnał `NEGACJA`.

### Punkty wykazu i etykiety uwag

Znacznik punktu wykazu, np. `-`, `*`, `•`, `–`, `1)`, `a)`, `(b)` i pole wyboru
`[ ]`, oraz etykieta uwagi przed zdaniem, np. „Uwaga:”, „Ważne:” i „Wyjątek:”,
nie należą do zdania. Audyt wykrywa za nimi zmianę wykonawcy, ról i zaimka tak
jak w zwykłym zdaniu, a miejsce w raporcie zaczyna się za znacznikiem. Zmiana
samego znacznika nie jest różnicą sensu. Zmiana numeru punktu pozostaje
zgłaszana jako liczba. Inne etykiety przed dwukropkiem, np. nazwa strony umowy,
zostają częścią zdania.

### Czas trwania

W wyrażeniach takich jak „przez rok”, „obowiązuje miesiąc”, „trwa godzinę”,
„potrwa tydzień”, „zajmie tydzień” i „trwał rok” rozpoznaje czas także bez
liczebnika, m.in. na końcu zdania, przed „od” i przed spójnikiem, np. „trwał
rok i kosztował 20 tys. zł”. Okresu złożonego, np. „przez miesiąc i tydzień”,
nie przelicza. Przy zwykłym złamaniu wiersza zachowuje obie części.
Wyrażenia z dalszym określeniem, np. „przez rok szkolny”, sprawdź ręcznie.
Po „trwa”, „potrwa” i „obowiązuje” skrypt porównuje także kwartały i półrocza,
np. „kurs potrwa dwa kwartały” i „kurs potrwa pół roku”. Rozpoznaje wybrane
liczebniki słowne do dwunastu i liczby zapisane cyframi. Samo określenie
„przez kwartał” bez takiego czasownika wymaga sprawdzenia kontekstu.
W wyrażeniach takich jak „przez dwa pełne lata” i „trwa cały miesiąc”
audyt porównuje także określenia „pełny” i „cały”. Ich dodanie, usunięcie
lub zamianę sygnalizuje jako `MIARA`. Sprawdź, czy zmienił się sposób liczenia.
Wynik przeliczenia trafia do możliwych parafraz. Dni robocze pozostają osobno.

Audyt czyta okres bez przyimka jak okres po „przez”: „czekaliśmy godzinę” to
„czekaliśmy przez godzinę”, „trwa to tydzień” to „trwa to przez tydzień”, a
„pracował rok” to „pracował przez rok”. Robi to tylko do dwóch wyrazów po
czasowniku, który zwykle mówi, jak długo coś trwa (czekać, trwać, pracować,
spać, mieszkać, jechać, uczyć się i podobne), np. „czekają na lekarza godzinę”.
Po innym czasowniku godzina i dzień są dopełnieniem: „Podaj godzinę.” → „Podaj
czas.” i „Wybrał dzień.” → „Wybrał termin.” nie dają sygnału. Okresu po
przyimku, zaimku i przydawce („na tę godzinę”, „każdy dzień”) też nie czyta,
podobnie jak formy pisanej wielką literą w środku zdania („Czytałem Dzień.”), bo
to tytuł albo nazwa. Rok, miesiąc, tydzień i dzień po „zostać” czyta tylko w
trybie rozkazującym („Zostań tydzień.”), bo „Został rok.” mówi, ile zostało. Po
okresie musi stać koniec zdania albo przecinek, więc „zapisz godzinę i datę”
zostaje bez odczytu. „Czekaliśmy godzinę” → „Czekaliśmy minutę” daje `MIARA`.
Okres po czasowniku spoza listy („analizowaliśmy tydzień”), po przybliżeniu
(„prawie godzinę”), dalej niż dwa wyrazy od czasownika i w środku zdania
(„czekał tydzień na odpowiedź”) audyt czyta jak dotąd; sprawdź go ręcznie.

Różnicę czasu audyt też czyta jako miarę: „spóźnił się o godzinę”, „termin
przesunięto o tydzień”, „jest starszy o rok”, „o godzinę wcześniej” i „dzień
później”. Okres po „o” liczy tylko do dwóch wyrazów po czasowniku albo
przymiotniku zmiany (spóźnić się, opóźnić, przesunąć, wydłużyć, skrócić,
przedłużyć, cofnąć, przyspieszyć, śpieszyć się, starszy, młodszy, dłuższy,
krótszy i podobne) albo przed stopniem wyższym („wcześniej”, „później”,
„dłużej”, „krócej”). „Spóźnił się o godzinę” → „o minutę” daje `MIARA`, a „o
godzinę” → „o 60 minut” i „termin przesunięto o tydzień” → „o 7 dni” nie dają
sygnału. Czasownik może stać w każdej formie, także w trybie rozkazującym:
„przesuń spotkanie o godzinę” → „o 60 minut” nie daje sygnału, a „skróć przerwę
o tydzień” → „o miesiąc” daje `MIARA`. Bez „o” okres czyta tylko przed „wcześniej”, „później”, „dłużej” i
„krócej”, bo „Dzień dłuższy niż noc” mówi o porze dnia. „Prosił o godzinę”,
„chodzi o dzień” i „o godzinę wcześniej ustaloną” zostają bez odczytu.
Czasownik zmiany dalej niż dwa wyrazy przed „o” („przesunięto termin
zakończenia prac o tydzień”) i okres przed innym wyrazem niż koniec zdania,
przecinek, „od”, „niż” albo „względem” sprawdź ręcznie.

Okres z przymiotnikiem przed liczbą („ostatnie 3 lata”, „kolejne dwa
tygodnie”, „pełne 3 lata”) audyt porównuje po długości i przymiotniku, a nie po
formie. „Przez ostatnie 3 lata” → „W ciągu ostatnich 3 lat”, „przez ostatnie
dwa tygodnie” → „w ciągu ostatnich 14 dni” i „przez pełne 3 lata” → „w ciągu
pełnych 3 lat” nie dają sygnału. Inna długość („ostatnie 3 lata” → „ostatnie 2
lata”) albo inny przymiotnik („ostatnie” → „kolejne”, „pełne” → „całe”) daje
`MIARA`, podobnie jak usunięcie przymiotnika i zmiana „przez pierwsze 3
miesiące” na „po pierwszych 3 miesiącach”, bo to czas po okresie, a nie sam
okres.

Okres bez liczby po „przez” albo „w ciągu” („przez ostatni rok”, „w ciągu
ostatniej doby”, „przez najbliższy tydzień”) audyt czyta jak jedną jednostkę z
przymiotnikiem. „Przez ostatni rok” → „W ciągu ostatniego roku” albo „przez
ostatnie 12 miesięcy”, „przez ostatnią dobę” → „przez ostatnie 24 godziny” i
„przez ostatni tydzień” → „przez ostatnie 7 dni” nie dają sygnału. Inny
przymiotnik („ostatni” → „kolejny”, „następny”, „cały”), inna długość („rok” →
„miesiąc”, „ostatnie 2 lata”) i dopisanie przymiotnika („przez rok” → „przez
ostatni rok”) dają `MIARA`. Ten sam okres bez „przez” i „w ciągu” („Ostatni rok
był trudny”) audyt czyta jak dotąd; sprawdź go ręcznie.

Liczbę z połową („dwa i pół roku”, „dwóch i pół roku”, „2 i pół roku”, „trzy
i pół godziny”) audyt czyta jak ułamek dziesiętny z tą samą jednostką.
„Dwa i pół roku” → „2,5 roku” albo „30 miesięcy” i „trzy i pół godziny” →
„3,5 godziny” albo „210 minut” nie dają sygnału. Inna liczba („dwa i pół
roku” → „trzy lata”, „3,5 roku”), utrata połowy („dwa lata”) i inna jednostka
(„4,5 miesiąca” → „4,5 roku”) dają `MIARA`.

Ułamek zwykły ze znaku Unicode („½”, „¼”, „¾”, „⅓”, „⅛” i pozostałe) audyt
czyta jak liczbę, także po cyfrze („2½”). „2½ roku” → „2,5 roku”, „30
miesięcy” albo „dwa i pół roku”, „1½ godziny” → „półtorej godziny” albo „90
minut”, „½ szklanki” → „pół szklanki” albo „0,5 szklanki”, „2½%” → „2,5%”,
„2½ zł” → „2,50 zł” i „1½-pokojowe” → „1,5-pokojowe” nie dają sygnału. Inny
ułamek („½” → „¼”, „2⅓ roku” → „2½ roku”), inna liczba („2½ roku” → „3½
roku”) i utrata ułamka („½ roku” → „rok”) dają `MIARA`, `LICZBA`, `PROCENT`
albo `KWOTA`, wcześniej przepuszczane. Dokładny zapis dziesiętny mają tylko
„½”, „¼” i „¾”: „⅓ szklanki” wobec „0,33 szklanki” dostaje `MIARA`. Ułamek
oddzielony spacją („2 ½ kg”) i ułamek pisany ukośnikiem („3/4”) audyt dalej
zgłasza; sprawdź je ręcznie.

Przymiotnik przed ułamkiem i przed liczbą z połową należy do miary tak samo jak
przy liczbie całkowitej. „Przez ostatnie 2,5 roku” → „przez ostatnie 30
miesięcy”, „przez ostatnie dwa i pół roku” → „przez ostatnie 2,5 roku” i
„przez kolejne trzy i pół godziny” → „przez kolejne 3,5 godziny” nie dają
sygnału. Inny przymiotnik („ostatnie 2,5 roku” → „kolejne 2,5 roku”) i
usunięcie przymiotnika („przez dwa i pół roku”) dają `MIARA`.

Szyk odwrotny „do lat 3” i „od lat 3”, częsty w przepisach i regulaminach,
audyt czyta jak „do 3 lat” i „od 3 lat”. „Kara do lat 3” → „Kara do 3 lat”,
„do lat 5” → „do pięciu lat” i „dzieci do lat 18” → „dzieci do 18 lat” nie dają
sygnału. Inna liczba lub jednostka („do lat 3” → „do lat 5”, „do 3 miesięcy”,
„do roku”) daje `MIARA`, a zmiana „do” na „od” `GRANICA`. Pełne dziesiątki
(„do lat 90.”, „od lat 30”) mogą oznaczać dekadę, więc audyt ich nie czyta,
podobnie jak zakres („od lat 3 do lat 6”, „od lat 2 do 12”, „do lat 2-3”) i
ułamek („do lat 3,5”). Te zapisy dalej dają `GRANICA`, `MIARA` i `LICZBA`;
sprawdź je ręcznie.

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

### Zdania złamane między wierszami

Miejsce złamania wiersza nie jest zmianą treści. Audyt czyta akapit, punkt
listy i cytat w całości, niezależnie od tego, ile wierszy zajmują. Tekst
zapisany w jednym wierszu i ten sam tekst złamany co 60 lub 80 znaków nie dają
więc sygnałów. Dotyczy to też cytatu blokowego i kodu w grawisach.

Dalszy ciąg zdania audyt rozpoznaje po małej literze na początku następnego
wiersza. Wiersz zaczęty wielką literą lub liczbą dołącza tylko wtedy, gdy
poprzedni kończy się słowem bez dokończenia, np. „w”, „do”, „oraz”, „art.”
lub „nr”, albo gdy wiersze akapitu są zapełnione do jednej szerokości.
W raporcie fragment obejmuje wszystkie wiersze zmienionego miejsca, a numery
wierszy i kolumn odnoszą się do dokumentu, a nie do połączonego tekstu.

Audyt nie łączy wierszy przez pusty wiersz, twarde złamanie, punkt listy,
tabelę, nagłówek, wiersz w układzie „etykieta: wartość” ani po znakach `. ! ? …
: ;`. Ręcznie porównaj krótkie wiersze, których dalszy ciąg zaczyna się wielką
literą lub liczbą: `Anna przekazała` i `Piotrowi klucze do biura.` albo `10`
i `000 zł`. Tak samo wyglądają adres, wiersz i cennik, dlatego audyt zostawia je
osobno. W zwykłym tekście dalszy ciąg punktu listy musi mieć wcięcie równe
z treścią punktu. W Markdown wcięcie nie jest potrzebne.

### Szyk w zdaniu

Samo przestawienie słów nie daje alarmu `KOLEJNOSC`, np. „Przez 30 dni możesz
zwrócić towar.” → „Towar możesz zwrócić przez 30 dni.”. Warunki: człon zdania
ma w obu wersjach te same słowa i wartości, przyimki, granice, „nie” i „tylko”
stoją przy tych samych słowach, a żadna wartość nie zajęła miejsca innej.

Alarm dostają „nie może” → „może nie”, „Zwrot 500 zł po wpłacie 1000 zł.” →
„Zwrot 1000 zł po wpłacie 500 zł.”.
Fałszywy alarm zdarza się, gdy razem z szykiem zmieniono słowo albo zamieniono
miejscami człony wokół przecinka lub spójnika. Ręcznie sprawdź, czy
nazwy własne zostały przy tych samych liczbach. Pełne zasady są w `references/audyt.md`, punkt „Szyk w jednym członie zdania”.

Zdanie podrzędne przeniesione na drugą stronę zdania głównego też nie daje
alarmu: „Nie płacisz, jeśli masz kartę.” → „Jeśli masz kartę, nie płacisz.”.
Zdanie z „jeśli”, „gdy”, „dopóki”, „o ile”, „chyba że” i podobnymi spójnikami
musi mieć te same słowa w tym samym szyku, a w zdaniu głównym „nie”, przyimki
i liczby muszą stać przy tych samych słowach. To samo dotyczy „kiedy”, gdy
stawia warunek: „Zadzwoń, kiedy dojedziesz.” → „Kiedy dojedziesz, zadzwoń.”.
Po „nie wiem”, „nie mam pojęcia”, „zapytaj” albo „dzień” słowo „kiedy” zaczyna pytanie lub
określenie czasu i nie jest warunkiem. Zmianę „kiedy” na „czy” w takim pytaniu
pokazuje [`SLOWO-PYTAJNE`](#słowo-pytające). Zdania z „aby” i „żeby” porównaj ręcznie.

Potoczne „jak” w znaczeniu „kiedy” też stawia warunek: „Zadzwoń, jak
dojedziesz.” → „Zadzwoń, kiedy dojedziesz.” albo „Jak skończysz raport, wyślij
go.” → „Kiedy skończysz raport, wyślij go.” nie dają alarmu. Usunięty lub
zmieniony warunek daje `WARUNEK` albo `TRESC-WARUNKU`, tak jak przy „kiedy”.
Redaktor czyta tak „jak” tylko przed czasownikiem w czasie przyszłym: przed
„będzie”, „będziesz” i podobnymi formami albo przed czasownikiem z przedrostkiem
(„dojedziesz”, „wróci”, „przeczytam”, „wyśle”, „pójdę”). Częste czasowniki
dokonane bez przedrostka redaktor zna z listy: „jak kupię”, „jak dam znać”,
„jak trafi się okazja”, „jak padnie serwer”, „jak minie zima”. „Jak stanowi
umowa”, „jak podaje GUS”, „jak należy”, „najszybciej, jak się da”, „tak, jak”,
„zobacz, jak wyjdzie” i „pokażę ci, jak kupię” mówią o sposobie albo pytają.
„Jak” przed czasem przeszłym redaktor czyta jako „kiedy” tylko wtedy, gdy
zdanie główne też mówi o przeszłości: „Jak kupiłem auto, przestałem jeździć
autobusem.” → „Kiedy kupiłem auto, …” i „Zadzwonił, jak dojechał.” →
„Zadzwonił, kiedy dojechał.” nie dają alarmu, tak samo „jak tylko
wylądowałam”. „Jak wspomniałem”, „jak kazałeś”, „jak się okazało”, „jak
umiał”, „jak mały chłopiec” i „widziałem, jak upadł” mówią o sposobie, źródle
albo treści, więc zamiana na „kiedy” daje alarm. Inne czasowniki bez
przedrostka w czasie przyszłym sprawdź ręcznie.
Wspólny podmiot może przejść do warunku na początku zdania: „Klient płaci,
gdy odbiera towar.” → „Gdy klient odbiera towar, płaci.”. Inny podmiot albo
przeniesione „zawsze”, „tylko” czy „nie” dają alarm.
Wyjątek z „oprócz”, „poza”, „z wyjątkiem” albo „z wyłączeniem” może przejść
z początku zdania na koniec i odwrotnie: „Z wyłączeniem weekendów biuro działa
od 8 do 16.” → „Biuro działa od 8 do 16, z wyłączeniem weekendów.” nie daje
alarmu. Dotyczy to pojedynczego zdania bez drugiego członu po „i”, „oraz” czy
„a”, w którym poza przeniesieniem nie zmieniło się żadne słowo. Zmieniona
godzina albo inny wyjątek nadal dają alarm. Gdy przeniesiono tylko część
wyjątku („Butów zwrot obejmuje kurtki, z wyjątkiem przecenionych.”) albo
wstawiono go do środka wyliczenia, sprawdź zdanie ręcznie.
Usunięty lub dodany wyjątek z „poza” („Zwrot obejmuje wszystko poza butami.”
→ „Zwrot obejmuje wszystko.”) daje alarm o warunku. „Poza tym” w znaczeniu
„ponadto” nie jest wyjątkiem, tak samo jak „poza” z biernikiem („wysyłamy poza
Unię”). Po „poza tym, co” i „z wyjątkiem tego, co” skrypt
porównuje treść zdania względnego, więc „co klient zużył” → „co klient kupił”
daje alarm. „Poza butami” i „z wyjątkiem butów” znaczą to samo i nie dają
alarmu. Skrypt nie odróżnia wyjątku od miejsca: usunięte „poza biurem” też daje
alarm o warunku.
Zdanie względne po przecinku („podmiotom, które działają poza UE”) może przejść
razem z wyrazem, który określa, bez alarmu o kolejności. Zmienione słowo w tym
zdaniu nadal daje alarm.

### Przestawione zdania

Niezależne informacje mogą zmienić kolejność bez alarmu o kwotach, liczbach
i terminach, np. „Bilet kosztuje 20 zł. Parking kosztuje 10 zł.” → „Parking
kosztuje 10 zł. Bilet kosztuje 20 zł.”. Dotyczy to zdań, akapitów, punktów listy
i członów po przecinku, które zostały w tej samej sekcji i niczego nie zmieniły.

Człony jednego zdania mogą też zamienić się miejscami, gdy każdy ma własne,
inne określenie czasu, np. „Rano biega, a wieczorem czyta.” → „Wieczorem czyta,
a rano biega.” albo „W maju pada, a w czerwcu świeci słońce.” → „W czerwcu
świeci słońce, a w maju pada.”. Wtedy kolejność członów nie zmienia, co dzieje
się kiedy, nawet przy czynnościach. Zamiana samych określeń czasu („Wieczorem
biega, a rano czyta.”), liczba, „nie”, „tylko” i podobne słowa w członie dalej
dają sygnał. Ten wyjątek obejmuje tylko człony w jednym zdaniu, nie osobne zdania.

Alarm zostaje, gdy kolejność może mieć znaczenie:

- czynności i polecenia, np. „Wpłać 100 zł. Poczekaj 5 dni.”,
- zdanie bez podmiotu, np. „Firma działa od 10 lat. Zatrudnia 40 osób.”,
- „potem”, „następnie”, „ten” i podobne słowa, które wskazują na inne zdanie,
- kroki numerowane oraz zdania pod różnymi zapowiedziami, np. „W Krakowie…”,
- zmieniona wartość lub słowo w przestawionym zdaniu.

### Przestawione sekcje

W Markdown i DOCX z nagłówkami audyt łączy sekcje po nazwach i porównuje treść
tej samej sekcji, nawet gdy stoi ona w innym miejscu dokumentu. Sama zmiana
kolejności nie daje sygnału, a raport podaje wiersze przestawionych nagłówków,
np. `Wiersze nagłówków przed → po: 10 → 4`. W JSON to pole `sections`.

- Numer w nagłówku nie jest częścią nazwy, więc `## 2. Ceny` i `## 1. Ceny` to
  ta sama sekcja. Nowe numery zobaczysz jako `LICZBA` lub `PRZEPIS`.
- Zamienione same nagłówki nad niezmienioną treścią dają alarm, np. ceny dwóch
  pakietów pod nie swoimi nazwami.
- Porównanie zostaje w kolejności dokumentu, gdy nazwy się powtarzają,
  podsekcja trafiła do innego rozdziału albo tekst nie ma nagłówków.

Po przestawieniu sam sprawdź kolejność kroków i słowa „powyżej”, „poniżej”,
„poprzedni” i „następny”. `--strict` nie zmienia przez to kodu wyjścia.

### Nazwy własne

Sygnał `NAZWA` wskazuje inną osobę, miejscowość, firmę, instytucję lub program.

| Przed | Po | Wynik |
|---|---|---|
| Umowę zawarto w Krakowie. | Umowę zawarto w Gdańsku. | `NAZWA`: Krakowie → Gdańsku |
| Umowę podpisał Jan Kowalski. | Umowę podpisał Jan Nowak. | `NAZWA`: Kowalski → Nowak |
| Plik zapisz jako PDF. | Plik zapisz jako DOCX. | `NAZWA`: PDF → DOCX |
| Za projekt odpowiada Jan, a za budżet Anna. | Za projekt odpowiada Anna, a za budżet Jan. | `NAZWA`: Jan → Anna |
| Zadzwoń do Anny Kowalskiej. | Skontaktuj się z Anną Kowalską. | bez uwag |
| Zakład Ubezpieczeń Społecznych wypłaca zasiłek. | ZUS wypłaca zasiłek. | bez uwag |
| Ceny w Polsce rosną. | Polskie ceny rosną. | bez uwag |

Skrypt rozpoznaje odmianę, skrót z pierwszych liter nazwy, przymiotnik od nazwy
miejsca i wybrane pary, np. „RODO” i „GDPR”. „Panel Pro” i „PanelPro” traktuje
jako tę samą nazwę. Może zostać sama część nazwy, np. „Kowalski” zamiast
„Jan Kowalski”. Pominięcie nazwy miejsca daje sygnał,
bo „Urząd Miasta Krakowa” i „urząd miasta” mówią co innego.

Nazwa, która pojawiła się lub zniknęła, ma w raporcie tylko jedną stronę.
Sprawdź, czy ta informacja pochodzi z oryginału. Kolejne miejsca z tą samą
nazwą nie dają nowych uwag. Gdy zdanie ma już inny sygnał z tą nazwą, np. `ODBIORCA`,
skrypt jej nie powtarza.

Wyraz na początku zdania skrypt uznaje za nazwę, jeśli jest to popularne imię,
duże miasto lub państwo albo gdy ten sam wyraz ma wielką literę także w środku
innego zdania. Dlatego zmianę „Orlik odpowiedział” na „Sokół odpowiedział”
sprawdź samodzielnie. Pospolite słowa podobne do nazw, np. „Rada” (nie „Radom”),
„Tych” (nie „Tychy”), „Stan” i „Stanowi” (nie „Stanisław” ani „Stany Zjednoczone”)
czy „Polach” (nie „Polska”), nazwą nie są. „Rada Gminy” zostaje nazwą, bo ma drugi
człon z wielkiej litery. „Polska” i „Polską” na początku zdania są nazwą kraju,
choć brzmią jak przymiotnik: „Polska przyjęła ustawę.” → „Przyjęto ustawę.” daje
sygnał, tak samo „Polska firma wygrała przetarg.” → „Firma wygrała przetarg.”, bo
znika informacja o kraju. „Polska firma” → „polska firma”, „krajowa firma” czy
„firma z Polski” zostaje tą samą nazwą. Inne przymiotniki od nazw miejsc na
początku zdania, np. „Krakowska firma”, nie są nazwą. Role stron umowy, np. „Zamawiający”, i zwroty
grzecznościowe nie są tu nazwami. Nazwy w cytatach i w kodzie mają osobne
porównania. Tłumaczenie nazwy, np. „Customer Service” na „obsługa klienta”,
daje sygnał i wymaga decyzji człowieka.

### Adresy, pliki, numery i cytaty

Te fragmenty mają po redakcji zostać takie same. `ADRES` obejmuje strony, e-maile,
cele odnośników, domeny bez „www” i nazwy plików. Alarm dają zmiany „firma.pl” →
„firma.com” i „umowa.pdf” → „umowa.docx”. `CYTAT` obejmuje tekst w cudzysłowie
i blok cytatu, a `LICZBA` numery telefonów, kont, NIP i ISBN.

Sama zmiana zapisu nie daje alarmu:

| Przed | Po |
|---|---|
| `"umowa"`, `“umowa”` | „umowa” |
| `„umowa"`, `,,umowa''` | „umowa” |
| `"Idę."` | „Idę”. |
| 22 123 45 67 | 22 123-45-67 |
| NIP: 123-456-78-90 | NIP: 1234567890 |
| `https://Firma.pl/` | `https://firma.pl` |
| `**www.firma.pl**` | `www.firma.pl` |

Wielkość liter w nazwie serwera i ukośnik zaraz po niej nie zmieniają adresu
([RFC 3986](https://www.rfc-editor.org/rfc/rfc3986#section-6.2.2.1)). Wielkość liter
w dalszej części adresu ma znaczenie, więc `/A` → `/a` daje alarm. Alarm daje też
dodanie „www”, zmiana `http` na `https` oraz dodanie lub usunięcie kierunkowego +48.

Opis odnośnika może powtarzać jego cel. Zmiana `[firma.pl](https://firma.pl)` na
`[nasza strona](https://firma.pl)` nie daje alarmu, bo cel pozostał ten sam.

Audyt rozpoznaje popularne końcówki domen i plików. Rzadszą domenę bez „www”
sprawdź ręcznie. Cytaty i adresy porównuje po kolei, dlatego zgłosi dwa adresy
zamienione miejscami, nawet w wyliczeniu „a@firma.pl lub b@firma.pl”.

### Strony umowy i grupy osób

Sygnał `STRONA` wskazuje inną stronę umowy, rolę lub grupę osób, gdy reszta
zdania mówi o tym samym.

| Przed | Po | Wynik |
|---|---|---|
| Zmiana wymaga zgody inwestora. | Zmiana wymaga zgody wykonawcy. | `STRONA`: inwestora → wykonawcy |
| Bilet dla dzieci kosztuje 10 zł. | Bilet dla dorosłych kosztuje 10 zł. | `STRONA`: dzieci → dorosłych |
| Dane pacjenta widzi lekarz. | Dane pacjenta widzi pielęgniarka. | `STRONA`: lekarz → pielęgniarka |
| Zgoda klienta na wniosek sprzedawcy. | Zgoda sprzedawcy na wniosek klienta. | `STRONA`: klienta → sprzedawcy |
| Lokal odbiera najemca. | Najemca odbiera lokal. | bez uwag |
| Klient składa reklamację. | Kupujący składa reklamację. | bez uwag |

Skrypt zna zamkniętą listę około 200 ról, od stron umowy przez zawody po członków
rodziny. Rozpoznaje odmianę, formy żeńskie i liczbę mnogą. Roli spoza listy
nie porównuje.

Bliskie określenia, np. „klient” i „kupujący”, „rodzic” i „opiekun”, nie dają
sygnału. W umowie i regulaminie mogą oznaczać co innego, więc sprawdź, czy
tekst używa jednego określenia dla jednej strony. Skrypt nie zgłasza też roli,
która tylko zniknęła lub została dopisana, ani zmiany liczby („klient” i „klienci”).
„Powód” liczy się jako strona tylko w tekście o sporze sądowym.

Gdy zamianę ról pokazuje już inny sygnał, np. `ROLE`, `PODMIOT` lub `ODBIORCA`,
skrypt jej nie powtarza. Pary z dwóch stron jednej umowy, np. „zamawiający”
i „wykonawca”, zgłasza jako `PRZECIWIENSTWO`.

### Informacje zamienione między zdaniami

Sygnał `ZAMIANA` pojawia się, gdy dwa zdania, punkty listy lub człony wymieniły
się wyrazami. W tekście nadal są wszystkie słowa, ale dotyczą czegoś innego.

| Przed | Po | Wynik |
|---|---|---|
| Oddział nr 1 działa w Krakowie. Oddział nr 2 działa w Gdyni. | Oddział nr 1 działa w Gdyni. Oddział nr 2 działa w Krakowie. | `ZAMIANA`: Krakowie → Gdyni |
| Dzieci wchodzą wejściem A, a dorośli wejściem B. | Dzieci wchodzą wejściem B, a dorośli wejściem A. | `ZAMIANA`: A → B |
| Czerwona lampka oznacza błąd. Zielona lampka oznacza gotowość. | Zielona lampka oznacza gotowość, a czerwona – błąd. | bez uwag |
| Biura mamy w Krakowie, Łodzi i Gdańsku. | Biura mamy w Gdańsku, Krakowie i Łodzi. | bez uwag |

Jedna zamiana to jeden sygnał. Zamienione kwoty, daty, godziny, nazwy i przeciwieństwa
pokazuje już inny sygnał, np. `KWOTA` lub `NAZWA`, więc skrypt ich nie powtarza.
Gdy przeciwne słowa zostają na początku zdań, a wymienia się reszta („Duży zbiornik
zasila kuchnię. Mały zbiornik zasila łazienkę.” po zamianie pomieszczeń), raport podaje
jeden sygnał `ZAMIANA` zamiast dwóch `PRZECIWIENSTWO`.

Skrypt porównuje zmienione zdania, które stoją blisko siebie (do sześciu dalej).
Nie wykryje informacji przesuniętych w koło między trzema zdaniami ani zamiany
połączonej z podmianą słów na synonimy. Takie miejsca sprawdź ręcznie.

### Zdania powtórzone

Zdanie powtórzone w dokumencie audyt porównuje w każdym wystąpieniu. Gdy obie
wersje mają tyle samo jednakowych kopii, łączy je według kolejności i zgłasza
zmianę sensu przy każdej kopii z jej wierszem. Gdy liczba kopii się różni albo
kopie zmieniono każdą inaczej, porównaj je ręcznie. Raport może wtedy podać
niedopasowane czynności.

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
np. korekta. W Markdown uwzględnia proste wyróżnienia w treści punktu
i w odwołaniu pod listą. Gdy w jednym wpisie zamiast „raport nr Ł-07”
widnieje „raport nr L-07”, sygnał `OZNACZENIE-DOKUMENTU` pomoże znaleźć
oba zapisy. Osobny sygnał `LICZBA` może wskazać przesunięcie numeru.
Przy wyraźnym nagłówku, np. „Ranking ofert”, sygnał `KOLEJNOSC-WYKAZU`
wskazuje pierwszą zmianę kolejności w takim wykazie. Numerację automatyczną
i pozostałe odesłania sprawdź osobno.

Wyliczenie w jednym zdaniu też podlega tej kontroli. Po zmianie
„Zwrot obejmuje buty i kurtki, z wyjątkiem przecenionych” na „Zwrot
obejmuje buty, z wyjątkiem przecenionych, i kurtki” wyjątek może dotyczyć
już tylko butów, więc raport wskaże oba miejsca. Samo przeniesienie
zastrzeżenia z końca na początek zdania nie daje tego sygnału.
[Zakres tej kontroli](../references/audyt.md#warunek-lub-wyjątek-w-wyliczeniu).
