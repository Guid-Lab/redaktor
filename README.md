# redaktor

> **English summary.** `redaktor` is an [Agent Skill](https://docs.claude.com/en/docs/agents-and-tools/agent-skills) for Claude Code and claude.ai that proofreads and copy-edits Polish text. It works in five modes (proofreading, copy-editing, audit, translation, writing from an outline), grades each linguistic remark as BŁĄD / WARIANT / STYL, runs a meaning-preservation audit after every edit, and relies on a bundled rule base with verbatim quotes and URLs from PWN and the Polish Language Council, including the 2026 spelling reform. A zero-dependency Node linter (`scripts/lint-pl.mjs`) gives a quick pre-scan. Everything below is in Polish.

Skill do korekty i redakcji polskich tekstów dla Claude Code i claude.ai. Poprawia to, co jest błędem, upraszcza to, co da się uprościć, i usuwa maniery „języka AI”, nie zmieniając sensu ani głosu autora.

## Co robi

- **Pięć trybów**: korekta (tylko błędy normy), redakcja (poprawność, jasność, usunięcie manier), audyt (lista uwag bez zmiany tekstu), tłumaczenie (ma czytać się jak napisane po polsku) i pisanie z zarysu (nowy tekst z listą „Dopowiedzenia do akceptacji”).
- **Werdykt dla każdej uwagi językowej**: `[BŁĄD]` (niezgodne z normą), `[WARIANT]` (dopuszczalne potocznie, nietrafione w normie wzorcowej), `[STYL]` (poprawne, zmiana z innego powodu). Bez źródła normatywnego nigdy nie pada `[BŁĄD]`.
- **Kontrola sensu w obu kierunkach.** Model porównuje wynik z oryginałem, szuka dopisków i ubytków, sprawdza, kto co robi i na jakich warunkach. Zmiany treści opisuje osobno, z dowodem w obu wersjach.
- **[Osiem decyzji w kontekście](references/kontekst.md)** pomaga sprawdzić m.in. kompletność nazw, znaczenie i odmianę skrótów oraz różnice między zdefiniowanymi pojęciami. To instrukcje dla modelu. Skrypt nie wykonuje pełnej analizy znaczenia.
- **Rejestr wygrywa z prostotą**: tekst prawniczy zachowuje stronę bierną i powtarzane terminy, tekst naukowy zachowuje hedging.
- **[Baza wiedzy](references/zrodla.md)** rozdziela zasady pisowni i interpunkcji RJP, hasła WSJP PAN, porady eksperckie, konwencje branżowe i wskazówki stylistyczne. Skill działa z modelem użytkownika. Nie wymaga trenowania modelu ani wczytywania zbiorów badawczych.
- **Lista „nie poprawiać”**: formy poprawne, które automaty i nadgorliwi redaktorzy błędnie flagują („tak długo, jak”, „pani dyrektor”, zdanie od „ale”).

## Kontrola gotowej redakcji

Przy złożonych przepisach i instrukcjach można użyć [dodatkowej kontroli](references/kontrola.md).
Do polecenia i oryginału dołącz jedną gotową propozycję. Opcjonalnie dołącz wyniki
`node scripts/lint-pl.mjs projekt.txt --mode korekta --json`.
Sygnał `RJP-ZLOZENIE` wskazuje wybrane przymiotniki do sprawdzenia, np. „wielo-liniowy”.
Model sprawdza m.in. wyjątki, zakres warunków i bieg terminów, a następnie zwraca jedną wersję.
Skrypty same nie wysyłają dokumentów ani nie wywołują kolejnego modelu.
W osobnej sesji kontrola wymaga dodatkowego wywołania. Nie gwarantuje zachowania sensu.

Jeżeli kontrola przywróciła zawiłe zdanie, skorzystaj z [kontroli składni](references/skladnia.md).
Sprawdź, czy podział na punkty zachowuje wspólny warunek. Przy zdaniach bezosobowych
odróżnij osobę wymienioną we wniosku od wykonawcy czynności. Nie zgaduj, kogo
dotyczy niejednoznaczny zaimek. Zmiany układu są pomocnicze.

## Instalacja

**Z releasu (najprościej).** Każdy release ma plik `redaktor-<wersja>.skill` (ten sam plik jako `.zip` i suma SHA-256 obok).

- **claude.ai**: Ustawienia, sekcja Skills, przycisk „Add skills”, wskaż pobrany plik `.skill`.
- **Claude Code**: rozpakuj do katalogu skilli, globalnie albo w projekcie:

```bash
unzip redaktor-<wersja>.skill -d ~/.claude/skills/
# albo tylko w jednym projekcie:
unzip redaktor-<wersja>.skill -d .claude/skills/
```

**Z repozytorium (wersja rozwojowa):**

```bash
git clone https://github.com/Guid-Lab/redaktor.git ~/.claude/skills/redaktor
```

Zgłoszenia i pull requesty są mile widziane.

Paczkę można też zbudować lokalnie: `scripts/package.sh` tworzy `dist/redaktor-<wersja>.skill` i `.zip`.

**Plugin:** katalog można też dołączyć do własnego pluginu Claude Code jako `skills/redaktor/`. Nie wymaga to żadnych zmian w plikach.

## Użycie

Skill włącza się sam, gdy prosisz o pracę nad polskim tekstem. Przykłady:

- „Zrób korektę tego maila do klienta.”
- „Audyt językowy pliku `docs/oferta.md`, nie zmieniaj tekstu, tylko wypisz uwagi.”
- „OdAI-uj ten tekst, ma brzmieć jak napisany przez człowieka.”
- „Przetłumacz ten fragment README na polski tak, żeby nie brzmiał jak przekład.”
- „Napisz artykuł z tego zarysu, w moim głosie, bez dopisywania faktów.”

Domyślny tryb to redakcja z audytem semantycznym. Tryb możesz wskazać w prompcie („tylko korekta”, „tylko audyt”).

### Linter

Szybki pre-skan tekstu. Zwraca **kandydatów do oceny, nie werdykty**. Ostateczną decyzję podejmuje redaktor, czytając `references/`.

```bash
node scripts/lint-pl.mjs plik.md
node scripts/lint-pl.mjs --text "Warto zauważyć, że posiadamy dedykowany zespół."
node scripts/lint-pl.mjs plik.md --genre ui
node scripts/lint-pl.mjs plik.md --mode korekta
node scripts/lint-pl.mjs plik.md --mode audyt --json
node scripts/lint-pl.mjs --help
node scripts/lint-pl.mjs plik.md --json
```

Podaj jeden niepusty tekst lub plik. Jeśli tekst zaczyna się od `--`, użyj
`--text="--przykład"`. Pliki mogą być zapisane w UTF-8 lub UTF-16 (LE albo BE
ze znacznikiem BOM). Przy braku wartości program kończy pracę z kodem 1.

Gatunki (`--genre`): `doc` (domyślny), `ui` (krótsze zdania), `legal` i `science` (wyłączają klasy stylistyczne, które w tych rejestrach są normą). `--json` daje wynik do dalszego przetwarzania.

Tryb skanowania (`--mode`) jest niezależny od gatunku tekstu.

- `redakcja` uruchamia pełny skan. To ustawienie domyślne.
- `korekta` pomija uwagi stylistyczne oraz preferencje dotyczące pauz i cudzysłowów.
- `audyt` zachowuje uwagi o stylu, ale pomija te same preferencje typograficzne.

Wszystkie tryby sygnalizują podejrzane znaki Unicode. Pole `mode` w JSON podaje
wybrany tryb. Przy imporcie skryptu użyj np. `lint(tekst, "doc", "korekta")`.

Wskazania stylu wymagają lektury zdania. „W miesiącu zakupu” określa okres,
a „pod kątem 30°” opisuje położenie. Skan rozpoznaje wybrane takie użycia
i pomija je przy szukaniu zbędnych słów. Rozróżnia „supermoc” i „supermocarstwo”
oraz „kluczowy element” i „kluczowy elementarz”. Wskazanie przy przymiotniku
„innowacyjny” nie obejmuje rzeczownika „innowacyjność”.

### Jak czytać raport

Linter działa lokalnie w Node.js 20 lub nowszym. Nie zmienia plików. Przykład zawiera
cyrylickie „а” (U+0430) zamiast łacińskiego „a” w słowie „praca”.

```bash
node scripts/lint-pl.mjs --text 'Moja prаca. Nazwa „東京”.'
```

```text
1:8  [SPRAWDŹ] MIESZANE-PISMA (Latin, Cyrillic, U+0430): „prаca”
```

- **MIESZANE-PISMA** wskazuje pierwszą literę innego pisma w słowie zawierającym
  łacinkę. **OBCE-PISMO** sygnalizuje cały wyraz poza łacinką. Nazwy własne,
  symbole i wielojęzyczne fragmenty mogą być zamierzone. Pismo Han występuje
  w różnych językach. Pojedyncze greckie litery traktujemy jako możliwe symbole.
  W gatunku `science` pomijamy też wybrane zapisy wzorów, np. ΔE, βmax i αmin.
- **NIEWIDOCZNY**, **BIDI**, **PELNA-SZEROKOSC**, **KODOWANIE** i **NFC**
  pomagają znaleźć m.in. niewidoczne separatory, sterowanie kierunkiem tekstu,
  znaki pełnoszerokie, uszkodzenia kodowania i litery złożone z kilku znaków.
  Nie usuwaj ich automatycznie. Łączniki bywają potrzebne w emoji i obcych pismach.
- **NORMA** wskazuje wybrane formy z bazy, np. „wziąść”. Reguły są wybiórcze.
  **PRZECINEK-ZE** wskazuje wybrane połączenia typu „myślę że”, a **BIERNIK-TE**
  zwraca uwagę na „tą” przed wyrazem kończącym się na „ę”. Sprawdź przypadek
  i rejestr w zdaniu. **PRZECINEK-KTORY** sprawdza wybrane połączenia rzeczownika
  z formą zaimka „który”, np. „umowa którą”.
- **RJP-MIESZKANIEC**, **RJP-MARKA**, **RJP-OBIEKT** i **RJP-CZY-BY** pomagają
  sprawdzić [pisownię od 2026 r.](https://rjp.pan.pl/komunikat-rady-jezyka-polskiego-przy-prezydium-pan-z-dnia-7-listopada-2025-r/).
  Skaner zna krótką listę nazw mieszkańców i marek aut. Wyszukuje też wybrane
  określenia przed wielką literą, np. „placu Zbawiciela”, i formy „czyby” po
  przecinku. Sprawdź, czy chodzi o nazwę własną i jaką funkcję pełni „czy”.
  Brak trafień nie potwierdza poprawności tekstu.

Pozycje w formacie `wiersz:kolumna` liczymy od 1 w punktach kodowych Unicode.
W JSON pole `column` uzupełnia `line`. Przy wykryciu innego pisma dostępne są też
`scripts` i `codePoint`. Dawne `CYRYLICA` i `BŁĄD-HARD` zastępują sygnały
`MIESZANE-PISMA` lub `OBCE-PISMO` w klasie `SPRAWDŹ`.

Linter pomija domknięte bloki kodu wydzielone co najmniej trzema grawisami
lub tyldami. Traktuje jako kod też blok wcięty o cztery spacje lub tabulator
na początku pliku lub po pustej linii. Kod w grawisach może obejmować kilka
wierszy jednego akapitu. **NIEDOMKNIETY-KOD** wskazuje otwarcie bez zamknięcia.
Sprawdź wtedy granicę kodu, bo linter analizuje dalsze wiersze jako tekst.
**NIEDOMKNIETY-CUDZYSLOW** sygnalizuje dolny znak otwierający bez pary.

Przy szukaniu słów i mieszanych alfabetów linter pomija cytaty Markdown (`>`),
adresy HTTP(S) i e-mail, cele linków Markdown i tekst w parach cudzysłowów.
W odnośniku `[Wykaz](mapy_(archiwum)/plan)` linter czyta słowo „Wykaz”.
Zmianę końcówki `/plan` audyt oznaczy jako `ADRES`. Skrypt obsługuje
pojedynczy wiersz z parami nawiasów, znakami poprzedzonymi ukośnikiem
odwrotnym i tytułem po adresie. Odnośniki wielowierszowe, uszkodzone
i zapisane przez oddzielną definicję sprawdź ręcznie.

Proste cudzysłowy (`"`) mogą obejmować kilka wierszy jednego akapitu prozy.
Wstawiony adres, prosty link lub kod w grawisach nie przerywa takiego cytatu.
Pusty wiersz, separator Markdown lub początek kolejnego punktu listy wyznacza
granicę. Sprawdź ręcznie zakończenia po cyfrze (możliwy zapis cali),
zagnieżdżenia i granice list. Audyt porównuje cytowane fragmenty
wierszami, więc samo przeniesienie słowa do innego wiersza może dać sygnał.
Cytaty w cudzysłowach wlicza do długości zdań. Poza kodem zgłasza **BIDI**
i **NIEWIDOCZNY** również w cytatach i adresach. Takie miejsca sprawdź osobno
bez ingerencji w oryginał. Zagnieżdżenia Markdown, granice zdań i skróty
rozpoznaje w przybliżeniu.

W redakcji i audycie zwykłego tekstu lub interfejsu `PERYFRAZA-analityczna`
wskazuje też wybrane połączenia, np. „dokonała analizy” i „po dokonaniu oceny”.
Przy zwykłym złamaniu wiersza w „ulec zmianie” wskazuje sam czasownik.
Pomija m.in. „ulec pokusie” i „nastrój może się udzielić”. W zdaniu
„Powinno się udzielić odpowiedzi” nadal podpowiada, że warto rozważyć skrót.
Rozróżnia też wybrane dosłowne użycia czasownika „przeprowadzić”.
W zdaniu „Monter przeprowadził kabel przez ścianę” pomija sugestię skrótu.
W zdaniu „Monter przeprowadził kontrolę kabla” nadal ją wyświetla.
Przy „podjąć decyzję nr DK/IX/2025” pomija sugestię skrótu. Szuka oznaczenia
po „nr” lub „numer”, także po zwykłym złamaniu wiersza w prozie. Nie sprawdza
poprawności numeru. Bez oznaczenia sam oceń, czy mowa o dokumencie.
To wskazówka stylistyczna. Zachowaj nazwę czynności, gdy stanowi nazwę
procedury lub pola. W tekstach prawnych i naukowych ta wskazówka jest wyłączona.

W porównaniu dwóch samodzielnych zdań `PODMIOT` sygnalizuje też dopisanie
lub usunięcie wykonawcy „my”, np. „Dokonano oceny projektu” i „Oceniliśmy
projekt”. Sprawdza też, czy po skróceniu „dokonałyśmy analizy wyników”
do „przeanalizowano wyniki” zniknęła informacja o tym, kto je analizował.
Rozpoznaje wybrane nazwy w liczbie pojedynczej i mnogiej oraz jedno
zwykłe złamanie wiersza. Zdanie może stać pod tym samym krótkim nagłówkiem,
np. „Podsumowanie” albo „Stan sprawy” w Markdown lub DOCX.
W dłuższym tekście ustal, kto działa, na podstawie
całego opisu. Zobacz [przykłady skracania](references/anty-ai.md).

Reguła `FRAZEOLOGIA` wskazuje wybrane formy połączeń „odnieść porażkę”,
„odegrać wpływ” i „odgrywać pierwsze skrzypce”. Sprawdź znaczenie i rejestr
w [przykładach z poradni i słownika](references/kalki.md). Cytaty i kod pozostają
chronione. Przy dwóch czasownikach sprawdź też ręcznie [formę wspólnego
dopełnienia](references/norma.md).

### Słownik użytkownika

Własne nazwy, formy odmiany i odradzane zapisy możesz wskazać w [pliku JSON](references/slownik.md).
Przykład do skopiowania znajduje się w [slownik-przyklad.json](references/slownik-przyklad.json).
W plikach `.md` i `.markdown` słownik rozpoznaje np. `Panel **Pro**`,
`*Panel* Pro` i `__Panel Pro__` jako „Panel Pro”. Podkreślenie w środku
nazwy, np. `Panel_Pro`, pozostaje częścią zapisu. W tekście `Panel _Pro_.pdf`
słownik zachowa podkreślenia i nie połączy obu słów w nazwę „Panel Pro”.
Sprawdź wyjątki dla słowników z dosłownymi znacznikami.
Skrypt sygnalizuje też zmiany liczby wystąpień i wybrane zamiany nazw w wierszach cennika.
W krótkich ofertach porównuje także wartość pod chronionym nagłówkiem,
np. „Pakiet Leśny” i „Limit: 20 GB”. Uwzględnia też grosze w cenach zapisanych
jako „49,90 zł” lub „49,90 PLN”. Rozpoznaje też grupy cyfr w cenach
i limitach, np. „1 299,99 zł” i „1 200 GB”. W Markdown i DOCX rozpoznaje wybrane
dwuwyrazowe nazwy na tym samym poziomie i jedną wartość pod każdą z nich.
Ten sam pakiet może mieć różne ceny w działach „Dla szkół” i „Dla firm”.
Po przestawieniu działów skrypt porównuje wartości w obrębie tej samej grupy.
W plikach Markdown uwzględnia też wyróżnienia w nagłówkach,
np. `# Dla **firm**` i `## Pakiet _Leśny_`.
W niezmienionym nagłówku ze słownika, np. „Taryfa Jutro”, słowo „Jutro”
nie przeszkadza w dopasowaniu ceny.
Dokładne warunki opisuje [instrukcja słownika](references/slownik.md).

Gdy wśród powtórzeń jedno wystąpienie zostaje bez pary, raport wskazuje
jego pozycję, jeśli pozostałe wystąpienia zachowały te same wiersze i kolumny.
W osobnych akapitach rozpoznaje też zmianę spacji lub złamanie wiersza
wewnątrz zachowanej nazwy. Tekst przed nazwą i po niej musi pozostać taki sam.
W razie wątpliwości podaje przykłady. Porównaj wtedy całe zdania.
W prozie rozpoznaje nazwy rozdzielone zwykłym złamaniem wiersza. W zdaniu
„Panel Pro kosztuje 14 zł” sprawdzi też zamianę nazw po przeniesieniu
czasownika, kwoty lub waluty do kolejnego wiersza. Jeśli wszystkie ceny
mają jednoznaczne przypisania do różnych haseł, samo przestawienie takich
pozycji nie powoduje ostrzeżenia o zmianie kwot. W takich zdaniach
„1 200 zł” i „1200,00 PLN” oznaczają tę samą cenę. Audyt łączy też grupy
cyfr rozdzielone przejściem do kolejnego wiersza, jeśli odczytał pełną
cenę po chronionej nazwie i słowie „kosztuje” lub „kosztują”.
Gdy kilka usług ma tę samą cenę, audyt sprawdza każdą według nazwy,
o ile wszystkie pozycje mają jednoznaczne przypisania w obu wersjach.
Słownik działa lokalnie i tylko po podaniu opcji.
Jeśli chronisz „serwer dedykowany”, skan pominie sugestię zastąpienia słowa
„dedykowany” w tej nazwie. To samo słowo poza nazwą nadal podlega ocenie.
Skan pomija też wybrane dosłowne użycia, np. „zaadresować pocztówkę”,
„wiersz dedykowany babci”, „na poziomie oczu” i „na koniec dnia roboczego”.
Skan uwzględnia też wybrane formy po odmianie. W zdaniu „Rozmawiamy o wierszu
dedykowanym babci” pomija sugestię stylistyczną przy dedykacji. Przy „pakiecie
dedykowanym rodzicom” nadal podpowiada, by ocenić dobór słów.
W plikach Markdown przy podpowiedziach `KALKA/wata` skan czyta też proste
wyróżnienia, np. `o **wierszu** dedykowanym babci` i `W _oparciu_ o`.
Jeśli edytor złamie wiersz wewnątrz `_serwera dedykowanego_`, skan nadal
rozpozna nazwę ze słownika i uwzględni jej ochronę. Dotyczy to jednego
zwykłego podziału w akapicie. Dłuższe wyróżnienia sprawdź ręcznie.
W zdaniu „Celem badania jest pomiar odległości” skan rozpoznaje opis celu.
W zdaniu „Przyjechali celem omówienia projektu” nadal proponuje ocenę stylu.
Gdy podpowiedź dotyczy słów z jednego wiersza, skan może rozpoznać ich sens
w kilku kolejnych wierszach tego samego akapitu prozy. Na przykład
w zdaniu „Ustaw lustro pod kątem około 45°” przybliżenie i wartość
kąta mogą trafić do dwóch kolejnych wierszy. Skan rozpoznaje też wybrane
zakresy i przybliżenia, np. „pod kątem 20–30°” oraz „pod kątem około 45 stopni”.
Przy „stopniach trudności” i „stopniach ochrony” zostawia ocenę stylu
redaktorowi. Granica akapitu, nagłówek i nowy punkt listy przerywają tę kontrolę.

~~~bash
node scripts/lint-pl.mjs tekst.md --glossary moj-slownik.json
node scripts/audit-pl.mjs tekst.md wynik.md --glossary moj-slownik.json --strict
~~~

### Porównanie dwóch wersji

Przygotuj dwa pliki tekstowe z samą treścią dokumentu. Porównanie działa lokalnie,
bez zależności zewnętrznych. Kolejność plików ma znaczenie.

```bash
node scripts/audit-pl.mjs oryginal.md wynik.md
node scripts/audit-pl.mjs oryginal.md wynik.md --json --strict
```

Przykład z oferty

| Wersja | Zdanie |
|---|---|
| Przed | Wykonawca może dostarczyć do 150 urządzeń w ciągu 30 dni. |
| Po | Wykonawca dostarczy 150 urządzeń w ciągu 30 dni. |

Raport wskaże brak „może” (`MODALNOSC`) i „do” (`GRANICA`). Sprawdź, czy
autor chciał obiecać dostawę dokładnie 150 urządzeń. Termin pozostał ten sam.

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
czynności i dokumentu. Przy niezmienionym słowie „trzeba” zamiana kopii
decyzji na kopię raportu daje `TRESC-WYMOGU`. Ta kontrola obejmuje wybrane
krótkie zdania zakończone kropką lub wykrzyknikiem w jednym lub dwóch
wierszach prozy. Warunki, listy i złożone obowiązki porównaj ręcznie.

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

Program porównuje także kwoty, procenty, daty, jednostki, numery przepisów,
cytaty, adresy i kod. Pomija wybrane różnice zapisu, np. „1 200,50 zł”
i „1200,5 PLN”, „w dniu dzisiejszym” i „dziś”. Uwzględnia wybrane nazwy
miesięcy oraz wybrane liczebniki słowne do 99 przy jednostkach czasu.
Audyt czyta też liczby zapisane słownie: liczebniki główne i zbiorowe, np.
„dwóch”, „pięcioro”, „dwadzieścia pięć” i „dwanaście tysięcy”, ułamki, np.
„połowa”, „jedna trzecia” i „półtora”, przybliżenia, np. „kilka”
i „kilkanaście”, oraz słowa z liczbą w środku, np. „dwuosobowy”
i „trzykrotnie”. Zmiana „w dwóch egzemplarzach” na „w trzech egzemplarzach”
daje sygnał `LICZBA`. Zapisy „pięć osób” i „5 osób”, „2 tysiące”, „2 tys.”
i „2000” oraz „dwie trzecie” i „2/3” znaczą to samo i nie dają alarmu.
Audyt zgłasza też liczby zamienione miejscami, np. „pięć krzeseł i dwa stoły”
→ „dwa krzesła i pięć stołów”. Słowa „najwyżej”, „najmniej”, „najwięcej”,
„od” i „do” przed liczbą słownie traktuje jak granicę (`GRANICA`), tak jak
przed cyfrą: „do pięciu dni” → „w pięć dni” daje alarm, a „do pięciu dni”
i „do 5 dni” znaczą to samo. Granicą jest też „do” przed „jeden”
z jednostką i przed samą jednostką czasu: „do jednego kilograma” → „jeden
kilogram” i „do roku” → „rok” dają alarm, a „do roku”, „do jednego roku”
i „do 1 roku” znaczą to samo. Przyimek przy czasowniku, np. „zwrócił się
do trzech firm” i „zależy od dwóch czynników”, granicą nie jest. Audyt czyta też liczebniki porządkowe i liczby rzymskie:
„drugi wspólnik” → „trzeci wspólnik” i „XXI wiek” → „XX wiek” dają sygnał
`LICZBA`, a „drugi kwartał”, „II kwartał” i „2. kwartał” znaczą to samo.
Numer okresu (dnia, tygodnia, miesiąca, kwartału, półrocza, roku) czyta
razem z nazwą okresu: „do 3 roku życia”, „do 3. roku życia” i „do
trzeciego roku życia” znaczą to samo, a „do 3 roku życia” → „do 3 miesiąca
życia” i „w 3 dniu roboczym” → „w 3 dniu kalendarzowym” dają sygnał
`LICZBA`. Rok kalendarzowy w zapisach „w 2019 roku”, „w 2019 r.” i „w roku
2019” to ta sama liczba.
Jednostkę czasu czyta też w miejscowniku i narzędniku liczby mnogiej: „po 5
dniach” → „po 5 tygodniach” i „przed 5 dniami” → „przed 5 tygodniami” dają
sygnał `MIARA`, a „po 5 dniach”, „po pięciu dniach” i „po upływie 5 dni”
znaczą to samo.
Przy mierze czasu porównuje też związek: „po 5 dniach” → „w ciągu 5 dni”,
„po upływie 14 dni” → „w ciągu dwóch tygodni” i „w 3 dni” → „po 3 dniach”
dają sygnał `RELACJA-CZASU`. „Przed 5 dniami” i „5 dni temu” znaczą to
samo, a „przed 5 dniami” → „po 5 dniach” daje sygnał `TERMIN`.
Datę i godzinę słownie czyta jak zapis cyfrowy: „piątego maja” i „5 maja”
oraz „o ósmej” i „8:00” nie dają alarmu, a „piątego maja” → „szóstego maja”
daje sygnał `DATA`. Kwotę i procent słownie audyt czyta jak zapis cyfrowy:
„sto złotych” i „100 zł”, „dwanaście tysięcy złotych” i „12 tys. zł” oraz
„dziesięć procent” i „10%” znaczą to samo. Pełna nazwa waluty i jednostki
znaczy to samo co skrót: „100 złotych”, „100 zł” i „100 PLN”, „2 promile”
i „2‰”, „3 punkty procentowe” i „3 p.p.”. Zmiana „sto złotych” na „sto euro”
albo „dziesięć procent” na „dziesięć promili” daje alarm `KWOTA` albo
`PROCENT`. Para „20 dolarów” i „20 USD” też dostaje alarm, bo dolar nie musi
być amerykański. Miarę słownie audyt też czyta jak zapis cyfrowy: „pięć
kilogramów”, „5 kilogramów” i „5 kg”, „sto dwadzieścia dni” i „120 dni” oraz
„dwa tysiące kilometrów”, „2 tys. km” i „2000 km” znaczą to samo. Zmiana
„pięć kilogramów” na „pięć gramów” albo „sześć kilogramów” daje alarm
`MIARA`. Dwie miary albo dwie kwoty zamienione miejscami w zdaniu też dają
alarm, także gdy razem z liczbą przeniesiono rzeczownik. Sprawdź wtedy, czy
każda wartość nadal dotyczy tej samej rzeczy. Para „o połowę” i „o 50%”
nadal dostaje alarm, a skrótu „t” po liczbie audyt nie czyta jako tony.
Audyt zna też jednostki złożone i techniczne: powierzchnię i objętość („50
metrów kwadratowych”, „50 m²”, „50 m2” i „50 mkw.” znaczą to samo, a „50 m³”
już nie), prędkość („50 km/h”), temperaturę („8°C” i „8 stopni Celsjusza”),
hektar i ar, moc i napięcie („2 kW”, „2 MW”, „110 kV”, „20 mA”), dane („2
TB”, „100 Mb/s”), częstotliwość, ciśnienie i energię („50 Hz”, „1000 hPa”,
„200 kcal”). Zmiana „50 m²” na „50 m³” albo „2 kW” na „2 MW” daje alarm
`MIARA`. Samych liter „W”, „V” i „A” po liczbie audyt nie czyta jako
jednostek, więc parę „60 W” i „60 V” porównaj ręcznie.
Audyt czyta też miarę z przymiotnikiem przy liczbie, np. „5 pełnych litrów”,
„kolejne 30 dni” i „3 czubate łyżki”, oraz miarę po liczebniku
nieokreślonym, np. „kilka kilogramów” i „kilkanaście dni”. Zmiana „5 pełnych
litrów” na „5 pełnych mililitrów” albo „kilka dni” na „kilka tygodni” daje
alarm `MIARA`. Przymiotnik należy do miary, więc zmiana „10 dodatkowych dni”
na „10 dni” też daje alarm. Audyt zna również miary kuchenne i dawki: łyżkę,
łyżeczkę, szklankę, kroplę, tabletkę i kapsułkę. Słowa „wiele” nie czyta
jako liczby, więc parę „wiele godzin” i „wiele dni” porównaj ręcznie.
W Markdown audyt rozpoznaje też proste wyróżnienia po liczbie zapisanej cyframi,
np. `20 **zł**`, `50 _procent_`, `12 **km**` i `1 _maja_ 2026`. Sprawdza te
połączenia również po zwykłym złamaniu wiersza przed wyróżnionym słowem.
Odczytuje także wartości, w których wyróżniono samą liczbę albo całą wartość,
np. `**15** zł` i `_12 maja 2026_`, oraz wyróżnione słowa zmieniające sens,
np. `_nie_`, `__tylko__`, `_co najmniej_` i `_musi_`. Rozpoznaje takie wyróżnienie
również w nawiasie, przy myślniku, wielokropku i apostrofie, w tekście linku,
przed przypisem, ukośnikiem i znakiem procentu oraz obok znacznika HTML.
Odczytuje też wyróżnienie złożone, np. `***15*** zł`, `**_nie_**` i `___tylko___`,
oraz wyróżnienie rozciągnięte na kilka wierszy jednego akapitu albo punktu listy,
np. `_nie` w jednym wierszu i `wymaga_` w następnym. Wewnątrz wyróżnienia
rozciągniętego na kilka wierszy odczytuje też wyróżnienie zapisane drugim znakiem,
np. `_nie_` między gwiazdkami. Zapis sklejony
z literą lub cyfrą, np. `**15**zł`, `_15_zł` i `plik_nie_ma`, traktuje dosłownie.
Tak samo traktuje znaczniki bez pary, np. `**15*`, oraz wyróżnienie przerwane
pustym wierszem, tabelą, nagłówkiem lub wierszem z tabulatorem. Gdy wyróżnienie
rozciągnięte na kilka wierszy zawiera wyróżnienie zapisane tym samym znakiem,
np. `*netto*` między podwójnymi gwiazdkami, audyt może zgłosić różnicę przy
wartości na jego brzegu. Takie miejsca porównaj ręcznie.
Zdanie z wyróżnionym słowem audyt porównuje tak jak zdanie bez wyróżnień. Wykrywa
w nim zmianę wykonawcy, ról, początku terminu, wyjątku, spójnika i kolejności
zdarzeń, np. `14 dni od **otrzymania** faktury` i `14 dni od **wystawienia** faktury`.
W raporcie fragment zachowuje zapis z dokumentu razem ze znacznikami. Odczytuje też
„do” i „od” na końcu wiersza przed wyróżnioną wartością w następnym wierszu.
Zdanie złamane między wierszami akapitu audyt czyta w całości, tak jak zdanie
w jednym wierszu. Dalszy ciąg rozpoznaje po małej literze na początku następnego
wiersza. Wiersz zaczęty wielką literą lub liczbą dołącza tylko wtedy, gdy poprzedni
kończy się słowem bez dokończenia, np. „w”, „do”, „oraz” lub „nr”, albo gdy
wiersz jest zapełniony do szerokości akapitu. W raporcie fragment obejmuje
wszystkie wiersze zdania i zachowuje odstępy z dokumentu. Audyt nie łączy
wierszy przez pusty wiersz, twarde złamanie, punkt listy, tabelę, nagłówek,
wiersz w układzie „etykieta: wartość” ani po znakach `. ! ? … : ;`. Zdanie
złamane w dwuwierszowym akapicie przed nazwą własną, np. `Anna przekazała`
i `Piotrowi klucze do biura.`, porównaj ręcznie.
Zdanie powtórzone w dokumencie audyt porównuje w każdym wystąpieniu. Gdy obie
wersje mają tyle samo jednakowych kopii, łączy je według kolejności i zgłasza
zmianę sensu przy każdej kopii z jej wierszem. Gdy liczba kopii się różni albo
kopie zmieniono każdą inaczej, porównaj je ręcznie. Raport może wtedy podać
niedopasowane czynności.
Sygnał `PRZECIWIENSTWO` wskazuje zdanie, w którym jedno słowo zastąpiono
przeciwnym, a reszta została, np. „Wynik testu był dodatni” → „Wynik testu był
ujemny”, „Ceny wzrosły” → „Ceny spadły”, „Sprzedawca płaci karę” → „Kupujący
płaci karę”. Zgłasza też odwróconą trasę, np. „z Krakowa do Warszawy” → „z
Warszawy do Krakowa”, i zamianę miejsc, np. „Przychody przewyższają koszty” →
„Koszty przewyższają przychody”. Lista par jest zamknięta. Obejmuje też cechy,
np. „wysokie ryzyko” → „niskie ryzyko”, etapy i czynności, np. „zablokuj” →
„odblokuj”, ruch do środka i na zewnątrz, np. „wpłata” → „wypłata” i „połączenia
przychodzące” → „wychodzące”, przyczynę, np. „ponieważ” → „chociaż”, termin,
np. „w ciągu 14 dni” → „po upływie 14 dni”, oraz miejsce, np. „nad rurą” → „pod
rurą”. Zdanie przeredagowane innymi słowami sprawdź ręcznie. Relację „przed” i „po” audyt
porównuje dla tego samego rzeczownika w każdej odmianie, np. „przed
terminem” → „po terminie” i „przed świętami” → „po świętach”.
Znacznik punktu wykazu, np. `-`, `*`, `•`, `–`, `1)`, `a)`, `(b)` i pole wyboru
`[ ]`, oraz etykieta uwagi przed zdaniem, np. „Uwaga:”, „Ważne:” i „Wyjątek:”,
nie należą do zdania. Audyt wykrywa za nimi zmianę wykonawcy, ról i zaimka tak
jak w zwykłym zdaniu, a miejsce w raporcie zaczyna się za znacznikiem. Zmiana
samego znacznika nie jest różnicą sensu. Zmiana numeru punktu pozostaje
zgłaszana jako liczba. Inne etykiety przed dwukropkiem, np. nazwa strony
umowy, zostają częścią zdania.
Porównuje też czas wyrażony przymiotnikiem z liczbą, np. „dwugodzinna przerwa” i „120 minut”.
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
Audyt rozpoznaje też wybrane zwroty, daty i wartości rozdzielone między dwa
wiersze prozy, np. „ma obowiązek”, „co najmniej”, „5 maja” i „20 zł netto”.
W JSON pole `endLine` wskazuje drugi wiersz dopasowania. Typowe wypunktowania,
granice akapitów i tabele wymagają osobnego sprawdzenia.
Przy wykrytej zmianie wysyłki na odbiór i rozpoznanej parze osób pole `stages`
pokazuje kierunek obu relacji. To wskazówka wymagająca sprawdzenia w zdaniu.
Jeśli Jan Nowak wysłał list Oli Lis, a odbiór od Jana Nowaka potwierdziła
Ola Kłos, nie zakładaj, że odebrała go adresatka. Audyt może wskazać zmianę
etapu (`ETAP`) bez ustalania kierunku. Porównuje tylko wybrane formy imion
i nazwisk, m.in. „Jan Nowak” i „od Jana Nowaka”.

Skrypt rozróżnia
„nie wszystkie” i samo „nie”. Rozpoznaje m.in. „10 km” i „10 kilometrów” oraz
przedziały „9.00–17.00” i „9:00–17:00”. Gdy zmieniono kwotę z kropką przed
trzema cyframi, np. „2.500 zł”, raport zaleca sprawdzenie separatora.

### Jak znaleźć różnicę w długim tekście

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

### Cenniki

W krótkich cennikach skrypt łączy kwotę z oznaczeniem, np. „A kosztuje 80 zł,
B 90 zł”. Jeśli A i B zamienią się cenami, raport pokaże obie pozycje
(`CENA-POZYCJI`). Przestawienie całych pozycji z cenami zachowa powiązania.
Mechanizm wymaga co najmniej dwóch kwot, każdej poprzedzonej unikatową wielką
literą, i tego samego zestawu liter w obu tekstach. W innych przypadkach
skrypt porównuje kwoty w kolejności wystąpienia. Sprawdź również nazwy
wielowyrazowe i powtarzające się oznaczenia.

W JSON tablica `changes` zawiera identyfikator reguły `id`
oraz pola `before` i `after` z numerem wiersza, kolumny i fragmentem.
Wartość `null` oznacza brak elementu po danej stronie. `checked` zlicza rozpoznane
elementy. Kod wyjścia 1 oznacza problem z wejściem. Poprawne wykonanie zwraca 0,
a przy `--strict` sygnał ryzyka zwraca 2. Jeśli zabrakło dopasowania czynności
lub rozpoznano czasownik przekazania bez ustalenia ról, sam ten brak zwraca 3.
Kod 3 dotyczy również nierozstrzygniętego odniesienia, nieporównanej
tabeli lub uwag o zakresie odczytu DOCX. Pierwszeństwo ma kod 2.

Raport pokazuje oddzielnie możliwe parafrazy (`paraphrases`), np. „musi” i „ma obowiązek”
albo „1,5 godziny” i „90 minut”. Same parafrazy nie zmieniają kodu wyjścia.
Sprawdź kontekst także w tej grupie. Algorytm szuka podmiany podmiotu, zmiany
spójnika, wyjątku, relacji czasowej i wskazanych odwołań do załączników,
tabel, punktów, sekcji i rozdziałów. Sygnał odwołania wymaga sprawdzenia celu.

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
[Warunki dopasowania wykazów](references/audyt.md#warunek-lub-wyjątek-w-wyliczeniu).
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
[Zakres kontroli](references/audyt.md) opisuje również przypadki niejednoznaczne.
W wykazie dokumentów z numerami sprawdza również, którego załącznika dotyczy
np. korekta. W Markdown uwzględnia proste wyróżnienia w treści punktu
i w odwołaniu pod listą. Gdy w jednym wpisie zamiast „raport nr Ł-07”
widnieje „raport nr L-07”, sygnał `OZNACZENIE-DOKUMENTU` pomoże znaleźć
oba zapisy. Osobny sygnał `LICZBA` może wskazać przesunięcie numeru.
Przy wyraźnym nagłówku, np. „Ranking ofert”, sygnał `KOLEJNOSC-WYKAZU`
wskazuje pierwszą zmianę kolejności w takim wykazie. Numerację automatyczną
i pozostałe odesłania sprawdź osobno.

### Kto komu co przekazuje

W krótkich zdaniach skrypt łączy czynność z wykonawcą, odbiorcą, przedmiotem,
kwotą, terminem i warunkiem. Porównuje takie zdania również po zmianie kolejności.

| Przed | Po |
|---|---|
| Jan płaci Oli 40 zł. Ewa płaci Adzie 20 zł. | Ewa płaci Adzie 40 zł. Jan płaci Oli 20 zł. |

Kolejność kwot pozostała ta sama, lecz obie osoby płacą inne kwoty.
Raport pokazuje dwie różnice `KWOTA`. Samo przeniesienie pełnych zdań zachowuje
obie płatności i nie powoduje alarmu.

```bash
node scripts/audit-pl.mjs oryginal.md wynik.md --events
```

Opcja `--events` zwraca JSON. W `events.pairs` porównaj `from`, `to`, `verb`,
`object`, `when` (treść warunku), `markers` (np. kwota, data, negacja) oraz
`conditionMarkers` (dane wewnątrz warunku). Pola `beforeOnly` i `afterOnly`
zawierają nierozpoznane po drugiej stronie czynności. Przy niepewnym dopasowaniu
`unresolved` podaje ich liczbę. Pole `coverage` podaje liczbę par i lokalizacje
fragmentów bez dopasowania (`unmatchedBefore`, `unmatchedAfter`) lub bez rozpoznanych
ról (`skippedBefore`, `skippedAfter`). Obejmuje tylko wybrane czasowniki.
Liczby `contextBefore` i `contextAfter` dotyczą dodatkowych relacji w krótkich zdaniach.
Przy sygnale `ODBIORCA` z `possibleFronting: true` sprawdź, czy pierwszy wyraz
jest nazwą przekazywanej rzeczy. Skrypt zachowuje wtedy oba zdania wśród
niedopasowanych. Początek pola `from` może zawierać także dopełnienie.

W zdaniu „Sprawdziwszy dane, Anna przekazała Ewie Nowak raport” audyt
porównuje osobno nadawcę, adresatkę i raport. Przeniesienie „sprawdziwszy dane”
po imieniu Anny zachowuje te role. Zmiana Anny na Igę daje sygnał `NADAWCA`.
Sprawdź wtedy również, kto sprawdził dane. Pole `frame` zawiera rozpoznaną
frazę, a cytat zachowuje jej miejsce w zdaniu. Gdy krótkie zdanie z takim
imiesłowem i nazwą rzeczy zajmuje dwa wiersze, sprawdź też pole `endLine`.

**Granice analizy.** Skrypt rozpoznaje wybrane polskie czasowniki przekazania
i płatności, wybrane formy bezosobowe, wykonawcę z nazwą jedno- lub dwuwyrazową
i maksymalnie dwóch odbiorców połączonych „i” lub „oraz”.
Obsługuje wybrane krótkie frazy imiesłowowe. Imię z nazwiskiem adresata
łączy tylko przy znanej formie imienia w celowniku i osobno wskazanej rzeczy
z krótkiej listy, np. „plan” lub „raport”. Sprawdź odmianę nazwiska w tekście.
Sam zapis „Ewie Atlas” może też zawierać tytuł.

Porównaj „Ewa Maj podała Ninie Lis list” z „Nina Lis podała Ewie Maj list”.
Tu obie osoby zamieniły się rolami. Gdy w drugim zdaniu pojawia się Nina Kłos,
samo odwrócenie imion nie wystarcza do zgłoszenia `ROLE`. Odczytaj wtedy
niedopasowane fragmenty. Audyt porównuje tylko wybrane pary form nazwisk,
np. „Wolski” i „Wolskiemu”. Nie ocenia poprawności odmiany.
W zdaniu „Wydano wnioskodawcy decyzję” zna adresata, a pole `from` pozostawia
puste. Dopisanie wykonawcy może dać sygnał `NADAWCA`. Przy podpisaniu lub
zatwierdzeniu dokumentu sprawdź też `PODMIOT` i przeczytaj wtrącenia.
Przykładowo „Po uzyskaniu zgody prezesa podpisano umowę” pozostawia
podpisującego bez nazwy. Audyt ostrzega, gdy redakcja przypisuje podpis
prezesowi. Rozpoznaje też krótkie zdania tego typu po jednym zwykłym
złamaniu wiersza, jeśli przedmiot to jedno słowo. Przy tym samym podpisującym i dokumencie zmiana „zgody prezesa”
na „zgody rady” może dać sygnał `KONTEKST-ZDARZENIA`.
Sygnał `PODPIS` wskazuje zmianę osoby lub instytucji podanej przy podpisie.
Przykładowo „Okazano protokół podpisany przez komisję” i „Okazano protokół,
który podpisała rada” różnią się nazwą organu. Sprawdź tę zmianę w źródle.
Nazwy ról nie wystarczą do ustalenia tożsamości osób. Kontrola obejmuje
samodzielne, krótkie zdania z tą samą czynnością i nazwą dokumentu, także
po jednym zwykłym złamaniu wiersza. Rozpoznaje wybrane nazwy dokumentów
i ról. Zaimek, rozbudowany tytuł lub potwierdzenie podpisania dokumentu
wymagają ręcznego porównania.

W krótkim zestawieniu „Dyrektor podpisał aneks nr 7/2026. Sekretarz potwierdził
podpis na aneksie nr 7/2026” audyt rozróżnia `PODPIS` i `POTWIERDZENIE-PODPISU`.
Porównuje funkcje także po przestawieniu zdań. Oba teksty muszą składać się
z takich pełnych par z rozpoznanymi nazwami ról i dokumentów. W każdym zdaniu
dopuszcza jedno zwykłe złamanie wiersza przed „nr” lub po nim. Gdy dalsza
część wygląda jak punkt listy (np. „075. Komisja…”), sprawdź podział ręcznie.
Rodzaj i pełny numer (np. R-7/2026 lub RM.IX.08) muszą
wyznaczać tę samą, jedyną parę w obu wersjach. Przy powtórzeniach, nagłówkach
lub brakach pozostaje ogólny audyt. Sprawdź wtedy rejestr i wykonawców ręcznie.

W [tabeli sygnałów](references/audyt.md) znajdziesz osobne przykłady
dla oznaczenia dokumentu, podpisu i potwierdzenia podpisu.

Przy zmianie „Przesłano aneks nr Ł-008/26.” na „Przesłano aneks nr L-008/26.”
audyt zgłasza `OZNACZENIE-DOKUMENTU`. Sprawdza dodanie, usunięcie lub zmianę
wielkich liter przed łącznikiem, również nierozdzielającym z DOCX.
Porównuje też do trzech członów literowych przy takim samym układzie kropek,
ukośników i łączników, np. „DK/IX/2025” i „DK/XI/2025”. W prozie uwzględnia
jedno zwykłe złamanie wiersza przed „nr” lub po nim. Pomija połączenie
wierszy, gdy drugi wygląda jak punkt listy.
Rozpoznaje wybrane nazwy dokumentów w krótkich
zdaniach zakończonych numerem i kropką. Pozostałe słowa i cyfry muszą się
zgadzać, a zdanie bez liter serii musi być jednoznaczne w obu tekstach.
Przy kilku możliwych dopasowaniach lub innej budowie numeru porównaj go ręcznie.

Sygnał `UZYSKANIE` pomaga zauważyć dopisanego wykonawcę po podziale zdania.
Z „po uzyskaniu zgody” nie wynika jeszcze, że uzyskała ją wnioskodawczyni.
W zdaniu „Po otrzymaniu zgody rady otwarto salę” wiadomo, kto wyraził
zgodę. Nie wiadomo, kto ją otrzymał. Audyt porównuje także wybrane nazwy
organów i wtrącenia takie jak „na wniosek komisji”. Przy zwykłym złamaniu
wiersza czyta obie części krótkiego zdania. Gdy zgody dotyczą różnych spraw
lub pojawiają się w osobnych akapitach, sprawdź ich powiązania w źródle.
Audyt rozpoznaje również wybrane zdania z odwróconym szykiem, np.
„Klientowi wysłano fakturę” i „Zgodę podpisała przewodnicząca”.
W krótkim zdaniu z jednym warunkiem audyt porównuje także dalszy ciąg
po zwykłym złamaniu wiersza. W zdaniu „Ola przekaże Ewie plan, jeśli dostanie
zgodę” zamiana „zgodę” na „klucz” zmienia warunek, a zamiana „plan” na „list”
zmienia przedmiot przekazania. Przy kilku złamaniach, wtrąceniach i wyliczeniach
sprawdź te powiązania ręcznie.
Przy prostym przekazaniu złamanym po czasowniku pole `endLine` wskazuje
drugi wiersz. Odczyt obejmuje pojedyncze określenie odbiorcy i przedmiotu,
np. „Inspektor przekazał” oraz „kierownikowi notatkę”.
W prostych zdaniach biernych, np. „Plan został przekazany Ewie przez Jana”,
wskazuje wykonawcę po „przez”. Łączy wybrane formy czynne i bierne na podstawie
czasownika, przedmiotu i odmiany nazw. Przy odbiorze pole `from` opisuje odbierającego. Przy zaimku na początku dopełnienia zwraca
`pronoun` oraz puste `to` (null). Sprawdź ręcznie odniesienia zaimków, zmianę
strony, listy odbiorców i zdania złamane między wierszami. Skrypt zachowuje kontrolę
pojedynczych liczb i innych sygnałów także poza rozpoznanymi czynnościami.
Zobacz [zasady audytu](references/audyt.md).

### Spójność jednego dokumentu

Uruchom `node scripts/lint-pl.mjs tekst.md --mode audyt`. Tryby `audyt`
i `redakcja` wskazują różne zapisy tego samego terminu, np. „e-mail”, „email”
i „mail”, podwojone słowa oraz powtórzenia w sąsiednich akapitach. Kandydaci
mają klasę `STYL`. Przy podwojeniu na styku wierszy pole `previousLine` wskazuje
poprzedni wiersz. Skrypt szuka takich powtórzeń w ciągłej prozie, np. na końcu
„Wyślij dokumenty” i na początku „dokumenty pocztą”. Pomija m.in. samodzielne
etykiety, kolumny oddzielone tabulatorem lub co najmniej trzema spacjami oraz
wymuszone łamanie wiersza w Markdown. Skan pomija cytaty, adresy i kod. W gatunkach `science`
i `legal` pomija porównywanie sąsiednich akapitów. Tryb `korekta` zachowuje
dotychczasowe działanie.

### Sprawdzanie ustaleń w całym pliku

```bash
node scripts/lint-pl.mjs dokument.md --mode audyt --index
```

W trybie audytu skrypt wskazuje możliwe konflikty także między odległymi
akapitami. Opcja `--index` zwraca JSON ze spisem odsyłaczy i nagłówków,
deklaracji skrótów, wybranych faktów i ostrzeżeń. Porównuje m.in. wartości
przy tej samej etykiecie, daty, uprawnienia oraz obowiązki. W dwóch sąsiednich
zdaniach sprawdza też wybrane terminy wygaśnięcia i numery miejsc.
Przy braku celu wymaga co najmniej jednego rozpoznanego nagłówka tego rodzaju
albo celu znanego z wcześniejszej wersji. Brak ręcznie numerowanego nagłówka
w indeksie nie przesądza o jego usunięciu.

W porównaniu wersji `changes` uwzględnia nowo wykryte konflikty. Ich `after`
i `related` wskazują miejsca w wyniku. Pełne listy obu wersji są w `--events`
w polach `context.issuesBefore` oraz `context.issuesAfter`. Dla wybranych
stanowisk skrypt sprawdza kierunek przekazania, również przy zmianie szyku.
W sąsiednich zdaniach szuka możliwych odniesień zaimków. Rozpatruje wybrane
formy imion i stanowisk. Nie rozpoznaje dowolnych nazw ani całej składni.
`uncertain` wymaga sprawdzenia i podnosi kod wyjścia do 3 przy `--strict`,
o ile inny sygnał nie nadał już kodu 2. Indeks i raporty zawierają fragmenty dokumentu.

### Składnia i ograniczenia

Dla krótkich zdań skrypt sprawdza wybrane konstrukcje z wnioskodawcą,
nieobecnym i świadkiem (`WNIOSKODAWCA`, `NIEOBECNY`, `SWIADEK`).
Kiedy role się zgadzają, część zmian sposobu wyrażenia warunku trafia do
możliwych parafraz. Trzeba jeszcze porównać zakres warunku i określenia osób.

Przy dwóch osobach połączonych przez „i” lub „oraz” skrypt może wykorzystać
również imiona spoza listy. Szuka podmiotu domyślnego, odniesienia do jednej
z dwóch propozycji oraz celu przeniesienia. Końcówki bywają mylące. Mechanizm
nie zastępuje pełnej analizy składniowej. Przy powtarzających się zdaniach
może zrezygnować z przypisania. Brak alarmu nie oznacza potwierdzenia sensu.

Przy porównywaniu dwóch wersji `ZMIANA-ZASADY` wskazuje odwrócenie
prostego zapisu, np. „Wstęp jest dozwolony w środy” i „Wstęp jest zakazany
w środy”. Audyt rozróżnia też otwarcie i zamknięcie, odpłatność oraz
aktywność. Porównuje pojedyncze zapisy w tej samej sekcji. Jej granice wyznaczają nagłówki
Markdown lub poziomy konspektu w akapitach głównej treści DOCX.
Uwzględnia proste pogrubienia i wybrane zdania złamane na dwa wiersze.
W jednym dokumencie `KONFLIKT-ZASADY` sygnalizuje sprzeczne zapisy
w obrębie sekcji. Zakres wyjątków sprawdź ręcznie.

Sygnał `POCZATEK-TERMINU` obejmuje też zamianę „od otrzymania wpłaty”
na „od otrzymania potwierdzenia wpłaty” i odwrotnie. To samo dotyczy
wybranych określeń przelewu, płatności i dowodu zapłaty. Audyt porównuje
też rodzaj wpłaty, gdy obie frazy kończą się pojedynczą nazwą przed kropką
lub wykrzyknikiem. Rozpoznaje zaliczkę, zadatek, kaucję, ratę i składkę.
W krótkich frazach takich jak „od otrzymania przez urząd potwierdzenia
wpłaty raty” sprawdza też, czy zmienił się odbiorca albo czy go pominięto.
Rozpoznaje wybrane określenia po słowie „przez”, gdy stoją przed nazwą
wpłaty lub dowodu. Gdy odbiorca jest na końcu, ustal ręcznie, której czynności
dotyczy. Przy wyliczeniach i dłuższych opisach sprawdź każdą wpłatę osobno.

W krótkich tekstach złożonych z 2–12 prostych zdań typu „Wyślij kod w ciągu
3 dni od otrzymania kaucji” skrypt może porównać liczbę dni przy tej samej
czynności i podstawie terminu. Obie części muszą pasować jednoznacznie.
Gdy w każdej sekcji jest jedno takie polecenie, skrypt uwzględnia też
wybrane nagłówki adresatów, np. „Dla rodziców” i „Dla uczniów”. Polecenie
powinno mieścić się w jednym wierszu. Końcowa fraza wskazująca początek
terminu może przejść do następnego wiersza w tym samym akapicie, jeśli
skrypt rozpoznaje ją w całości. Urwane opisy sprawdź ręcznie.
Nagłówki grup muszą mieć ten sam poziom w Markdown lub w konspekcie DOCX.
Nazwa grupy może się powtarzać w różnych miejscach. Skrypt rozpoznaje m.in.
„Czytelnię”, „Wypożyczalnię”, „Salę A” i „Filię w Opolu” w nagłówkach o jeden
poziom wyższych. Każde miejsce może mieć jeden dział, a w nim po jednym
podtytule dla każdej grupy. Jeśli czynność się nie zmieniła, a skrypt rozpoznał
całą podstawę terminu, porównuje osobno liczbę dni i zdarzenie. Sprawdza np.,
czy dla danej grupy termin nadal biegnie od otrzymania decyzji, czy już
od otrzymania wezwania.
Przy innych nagłówkach, warunkach i oznaczeniach etapów sprawdź przypisanie
terminów ręcznie. Sama zmiana szyku może wtedy dać sygnał `MIARA`.

`KONFLIKT-LICZENIA` zwraca uwagę na wybrane różnice między liczbą początkową,
zużyciem i resztą albo liczbą grup, przydziałem i zamówieniem. Obsługuje
krótkie konstrukcje z liczbami całkowitymi, w tym wybrane liczebniki słowne.
Inny sposób sformułowania tej samej informacji może pozostać bez sygnału.

## Tabele, DOCX i opcjonalny Morfeusz 2

Zwykły tekst i Markdown wymagają tylko Node.js 20+. Obok dotychczasowych
poleceń działają następujące warianty.

```bash
node scripts/audit-pl.mjs stara-oferta.md nowa-oferta.md --events
node scripts/lint-pl.mjs dokument.docx --mode audyt --index
node scripts/audit-pl.mjs przed.docx po.docx --json --strict
node scripts/audit-pl.mjs --parts przed.docx po.docx --html > porownanie.html
node scripts/audit-pl.mjs --revisions tekst.docx --json
```

DOCX wymaga Pythona 3. Domyślnie odczytywany jest tekst główny i proste tabele.
Gdy w jednej komórce słowa „Panel” i „Pro” rozdziela pojedyncze ręczne
złamanie wiersza, czytnik może odczytać „Panel Pro”. Ostrzega o zamianie
na spację. Sprawdź [miejsce podziału w tabeli](references/pliki.md#tabele).
Jeżeli styl znaku lub akapitu może ukrywać tekst, czytnik zatrzymuje odczyt.
Na przykład „Wejście nie jest dozwolone” z ukrytym „nie” wygląda na wydruku
jak zgoda na wejście. Sprawdź treść z autorem przed korektą.

Czytnik ostrzega o automatycznej numeracji ustawionej w akapicie lub
odziedziczonej ze stylu. Nie dopisuje numerów do tekstu. Gdy po punktach
1 i 2 następny ma numer 7, sprawdź w edytorze, czy to zamierzone.
W trybie `--parts` uwagi o numeracji, polach i ilustracjach obejmują też dodatki.

W raporcie `--parts` para znaków CR i LF w jednym akapicie zajmuje jedno
miejsce. Jeśli zmieniła się pozycja łącza, porównaj zaznaczone słowa,
nawet gdy cel i tekst dokumentu są takie same.

Opcja `--parts` porównuje także tekst w dodatkowych częściach, cele hiperłączy
oraz kolejność odsyłaczy przypisów dolnych i końcowych. W nagłówkach,
stopkach, przypisach i komentarzach wykrywa zmianę celu łącza także przy
niezmienionym napisie. Przy tym samym celu i identycznym tekście danej
części sprawdza również, które słowa można kliknąć. Przy identycznym
tekście głównym sprawdza również położenie tych odsyłaczy, zakresy
hiperłączy prowadzących w to samo miejsce i fragmenty objęte komentarzami.
Przy identycznym odczycie tekstu zmiana dwóch złamań wiersza na granicę
akapitów nie przesuwa tych oznaczeń, także gdy w dokumencie jest tabela.
Po zmianie innego fragmentu skrypt nadal porównuje pozycje w jednym
niezmienionym akapicie. Jeżeli zmienił się jego numer lub liczba akapitów,
treść tego akapitu musi wystąpić dokładnie raz w każdej wersji.
Po korekcie wstępu audyt wykryje też przeniesienie przypisu, komentarza
lub łącza z jednego zachowanego akapitu do drugiego. Oba muszą mieć różną,
niepowtarzającą się treść i zachować swoje numery w obu wersjach. Liczba akapitów
musi być taka sama. Powyżej 5000 akapitów (wliczając komórki tabel)
skrypt porównuje tylko akapity ze znacznikami w obu wersjach. Powtórzenia
i zaznaczenia w poprawionym tekście sprawdź w edytorze.
Opcja `--revisions` czyta jeden plik z prostymi wstawieniami i skreśleniami.
Raport `--html` zawiera cytaty, także usunięte fragmenty. Działa offline.
W trybie `--strict` różnica w dodatkach daje kod 2. Jeśli nie ma sygnałów
ryzyka, ale są rewizje do przeczytania lub uwagi o zakresie, kod wynosi 3.
Skrypty nie zapisują zmian w dokumentach. Zakres, mapę wierszy i wyłączenia
opisuje [procedura odczytu](references/pliki.md).

**Opcjonalna analiza fleksyjna** wykorzystuje [Morfeusza 2](https://morfeusz.sgjp.pl/)
i [pakiet morfeusz2](https://pypi.org/project/morfeusz2/). Przykładowa konfiguracja
dla powłoki Bash w katalogu projektu. Instalacja biblioteki pobiera zależność.
Sam audyt korzysta wyłącznie z lokalnego słownika.

```bash
python3.12 -m venv .venv-redaktor
.venv-redaktor/bin/python -m pip install --only-binary=:all: morfeusz2==1.99.16
export REDAKTOR_PYTHON="$PWD/.venv-redaktor/bin/python"
node scripts/audit-pl.mjs przed.md po.md --morfeusz --events
node scripts/lint-pl.mjs tekst.md --morfeusz --mode korekta
```

Domyślnie program używa `python3` z PATH. Zmienna `REDAKTOR_PYTHON` wskazuje
zaufany interpreter dla obu funkcji. Skrypt nie instaluje pakietów, nie łączy
się z usługą zewnętrzną i nie zapisuje treści w słowniku. Brak wybranego narzędzia
powoduje błąd z kodem 1. Usuń opcję `--morfeusz`, aby uruchomić zwykłą analizę.
Przy imporcie funkcji `audit` i `lint` użyj opcji `{morfeusz: true}`.
Testy rozszerzenia w repozytorium uruchamia się poleceniem
`REDAKTOR_TEST_MORFEUSZ=1 node --test scripts/*.test.mjs`.

## Struktura

```
redaktor/
├── SKILL.md                 instrukcje główne (ładowane po włączeniu skilla)
├── references/              baza reguł, czytana na żądanie per kategoria
│   ├── slownik.md           opcjonalny słownik projektu i przykład JSON
│   ├── pliki.md             zakres obsługi DOCX i tabel
│   ├── audyt.md             porównanie dokumentów i spójność
│   ├── kontekst.md          wskazówki do redakcji i porównania wersji
│   ├── norma.md             twarde błędy, fleksja, rekcja, ortografia 2026
│   ├── interpunkcja.md      przecinek, spójniki, wtrącenia, mity
│   ├── wielkie-litery.md    wielka i mała litera, blok „Zmiany 2026”
│   ├── kalki.md             kalki składniowe, anglicyzmy, połączenia wyrazów
│   ├── anty-ai.md           maniery leksykalne i strukturalne, czego nie flagować
│   ├── typografia.md        myślniki, cudzysłowy, liczby, NBSP
│   ├── rejestr.md           tabela KEEP/CUT per gatunek, wyjątek prawniczy
│   └── zrodla.md            dobór źródeł, wyjątki i przykłady „nie poprawiać”
├── scripts/
│   ├── audit-pl.mjs         porównanie tekstu przed i po redakcji
│   ├── duration.mjs         długość zdarzeń i jednostki czasu
│   ├── glossary.mjs         ochrona terminologii użytkownika
│   ├── meaning.mjs          kontekst, odwołania i możliwe parafrazy
│   ├── docx-text.py         odczyt DOCX i prostych rewizji
│   ├── relations.mjs        przypadki zależne i zaimki przy kilku czynnościach
│   ├── review-doc.mjs       porównanie dodatków i bezpieczny zapis raportu HTML
│   ├── tables.mjs           porównanie komórek tabel
│   ├── morphology.mjs       analiza form i zgody orzeczenia
│   ├── morfologia.py        połączenie z lokalnym Morfeuszem 2
│   ├── syntax.mjs           role w zdaniu i odwołania do rzeczy oraz miejsc
│   ├── people.mjs           stanowiska i odniesienia zaimków
│   ├── register.mjs         indeks dokumentu i możliwe konflikty
│   ├── events.mjs           rozpoznawanie i dopasowanie czynności
│   ├── document.mjs         spójność i powtórzenia
│   ├── lint-pl.mjs          pre-skan, zero zależności
│   ├── prose.mjs            Markdown, cytaty i zdania
│   ├── unicode.mjs          pisma i znaki Unicode
│   ├── *.test.mjs           testy lintera i danych wejściowych
│   ├── validate-skill.mjs   walidacja frontmatter i linków w SKILL.md
│   └── package.sh           buduje paczkę .skill/.zip do dist/
├── evals/                   przypadki testowe skilla i zapytania do testu wyzwalania
└── .github/workflows/       GitHub Actions, testy i wydania
```

## Preferencje domyślne

Skill ma kilka ustawień stylu, które stosuje, jeśli nie powiesz inaczej:

- bez długich myślników (`—`); półpauza `–` tylko w zakresach bez spacji (1939–1945),
- polskie cudzysłowy „ ” w prozie, proste `"` w kodzie i plain-text,
- zawsze diakrytyki, także w wersalikach.

Każdą z nich wyłączysz jednym zdaniem w prompcie, np. „zostaw myślniki” albo „cudzysłowy ASCII”.

## Testy

```bash
node --test scripts/*.test.mjs
node scripts/validate-skill.mjs
```

W `evals/evals.json` jest 18 scenariuszy w schemacie [skill-creatora](https://github.com/anthropics/skills).
Scenariusze 8–15 odpowiadają kolejno ośmiu punktom przewodnika o kontekście.
Scenariusze 16–18 sprawdzają składnię, frazeologię i zakres ograniczeń.
Podaj modelowi tylko polecenie i wskazane pliki z `evals/files/`, w kolejności przed i po.
Porównaj odpowiedź z kryteriami po wykonaniu zadania. Uwzględnij inne równoważne
sformułowania, chyba że polecenie wymaga dosłownego zachowania fragmentu.

W `evals/trigger-eval.json` jest 20 zapytań do sprawdzenia, kiedy skill powinien się włączać, a kiedy nie.

W `evals/audit.json` są dodatkowe scenariusze automatyczne. W `compare` każdy
wiersz zawiera oryginał, wynik i oczekiwane identyfikatory różnic. W `style`
zawiera tekst, gatunek i oczekiwane uwagi o spójności lub powtórzeniach.
Testy sprawdzają linter, porównanie, oba interfejsy wiersza poleceń i kompletność danych. Ocenę odpowiedzi modelu oraz aktywacji skilla wykonuje się osobno.

## Źródła i licencja

Kod i instrukcje: licencja MIT (plik `LICENSE`). Cytaty normatywne pochodzą z PWN, Rady Języka Polskiego i NCK i są przytaczane w ramach prawa cytatu z podaniem adresu. Pełna lista źródeł i inspiracji: [NOTICE.md](NOTICE.md).

## Współpraca

Zgłaszaj błędne werdykty jako issue z tekstem, oczekiwanym werdyktem i źródłem (najlepiej URL do PWN lub RJP). Nowa reguła bez źródła normatywnego może dostać najwyżej wagę `[STYL]`. Przed PR uruchom `node --test scripts/*.test.mjs` i `node scripts/validate-skill.mjs`.
