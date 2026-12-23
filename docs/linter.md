# Linter

[redaktor](../README.md) › [dokumentacja](README.md) › linter

Szybki pre-skan tekstu. Zwraca **kandydatów do oceny, nie werdykty**. Ostateczną decyzję podejmuje redaktor, czytając `references/`.

## Uruchomienie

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

## Gatunki i tryby

Gatunki (`--genre`): `doc` (domyślny), `ui` (krótsze zdania), `legal` i `science` (wyłączają klasy stylistyczne, które w tych rejestrach są normą). `--json` daje wynik do dalszego przetwarzania.

Tryb skanowania (`--mode`) jest niezależny od gatunku tekstu.

- `redakcja` uruchamia pełny skan. To ustawienie domyślne.
- `korekta` pomija uwagi stylistyczne oraz preferencje dotyczące pauz i cudzysłowów.
- `audyt` zachowuje uwagi o stylu, ale pomija te same preferencje typograficzne.

Wszystkie tryby sygnalizują podejrzane znaki Unicode. Pole `mode` w JSON podaje
wybrany tryb. Przy imporcie skryptu użyj np. `lint(tekst, "doc", "korekta")`.

## Jak czytać raport

Linter działa lokalnie w Node.js 20 lub nowszym. Nie zmienia plików. Przykład zawiera
cyrylickie „а” (U+0430) zamiast łacińskiego „a” w słowie „praca”.

```bash
node scripts/lint-pl.mjs --text 'Moja prаca. Nazwa „東京”.'
```

```text
1:8  [SPRAWDŹ] MIESZANE-PISMA (Latin, Cyrillic, U+0430): „prаca”
```

### Sygnały

- **MIESZANE-PISMA** wskazuje pierwszą literę innego pisma w słowie zawierającym
  łacinkę. **OBCE-PISMO** sygnalizuje cały wyraz poza łacinką. Nazwy własne,
  symbole i wielojęzyczne fragmenty mogą być zamierzone. Pismo Han występuje
  w różnych językach. Pojedyncze greckie litery traktujemy jako możliwe symbole.
  W gatunku `science` pomijamy też wybrane zapisy wzorów, np. ΔE, βmax i αmin.
- **NIEWIDOCZNY**, **BIDI**, **PELNA-SZEROKOSC**, **KODOWANIE** i **NFC**
  pomagają znaleźć m.in. niewidoczne separatory, sterowanie kierunkiem tekstu,
  znaki pełnoszerokie, uszkodzenia kodowania i litery złożone z kilku znaków.
  Nie usuwaj ich automatycznie. Łączniki bywają potrzebne w emoji i obcych pismach.
- **NORMA** wskazuje formy niezgodne z normą z zamkniętej listy:
  zapis łączny lub rozdzielny („napewno”, „wogóle”, „z pod”, „na przeciwko”, „chciał by”),
  częste błędy ortograficzne („ktury”, „urzywać”, „hyba”, „nadzieji”, „bendzie”, „bespieczny”),
  ciągi liter, których nie ma w polskich wyrazach („placuwka”, „spżedaż”, „fszystko”, „słuh”),
  odmianę („wziąść”, „poszłem”, „rozumię”, „włanczać”), błędne końcówki („zaczęłem”, „osiągła”,
  „jesteźmy”, „wchodzią”, „którom”, „muszem”, „biegem”, „sytuaci”, „drugego”), „półtorej roku” i „półtora godziny”
  oraz zwroty („za wyjątkiem”, „w każdym bądź razie”).
  Lista jest wybiórcza. Pomija zapisy zależne od znaczenia, np. „na raz” i „w prawdzie”,
  wyrazy bez polskich znaków oraz zapisy będące też nazwiskiem
  albo inną formą, np. „kolegą” i „majom”.
  Cytat i dawną pisownię zostaw bez zmian. Źródła: [Norma, §1](../references/norma.md#1-formy-z-potwierdzeniem).
  **BIERNIK-TE** zwraca uwagę na „tą” przed wyrazem kończącym się na „ę”.
  Sprawdź przypadek i rejestr w zdaniu.
- **DOPELNIACZ** wskazuje biernik tam, gdzie czasownik lub przeczenie wymaga dopełniacza:
  „szukam pracę”, „używam telefon”, „nie mam czas”, „nie mogę znaleźć pracę”, „nie można otworzyć plik”.
  Obejmuje m.in. „szukać”, „potrzebować”, „używać”, „słuchać”, „unikać”, „wymagać”, „udzielić”, „dokonać”
  i „uczyć się”. Dopełnienie musi stać tuż po czasowniku. Rzeczowniki bez końcówki „-ę”
  pochodzą z krótkiej listy, bo ich biernik wygląda jak mianownik.
  Skan pomija „dostarczać”, które łączy się z oboma przypadkami, oraz określenia czasu („nie czekam godzinę”).
  Źródła: [Norma, §3](../references/norma.md#3-przypadki-i-rekcja-lista-qa).
- **PRZYIMEK-PRZYPADEK** wskazuje formę, której przyimek nie dopuszcza:
  „do firmę”, „dla klientom”, „dzięki pomocą”, „przez firma”, „przy budowę”, „w pomieszczeniami”.
  Obejmuje przyimki „do”, „od”, „bez”, „dla”, „u”, „z”, „według”, „podczas”, „dzięki”, „przez”, „przy”, „w”, „na”, „o”,
  „nad”, „pod”, „przed”, „między”, „po” i kilka rzadszych. Wyraz musi stać tuż po przyimku i zaczynać się małą literą.
  Skan nie zgłasza form dwuznacznych, np. „do szkole” i „na stole”, a mianownik na „-a” zna tylko z krótkiej listy.
  Pomija „za”, „obok” i „zamiast”, które mają też inne funkcje („Co za historia!”).
  Popraw formę wyrazu albo sam przyimek, bo błąd bywa w jednym lub drugim: „na głową” → „nad głową”.
  Fałszywy alarm zdarza się w gwarze. Źródła: [Norma, §3](../references/norma.md#3-przypadki-i-rekcja-lista-qa).
- **PRZECINEK-ZE**, **PRZECINEK-SPOJNIK** i **PRZECINEK-KTORY** wskazują brak przecinka
  przed zdaniem podrzędnym: „myślę że”, „zadzwoń jeśli zdążysz”, „dom w którym mieszkam”.
  Drugi sygnał obejmuje „bo”, „ponieważ”, „gdyż”, „gdy”, „jeśli”, „jeżeli”, „aby”, „żeby”,
  „gdyby”, „zanim”, „dopóki” i „skoro” oraz „ale”, „lecz”, „czyli” i „toteż”.
  W „mimo że”, „chyba że”, „zwłaszcza że”, „tym bardziej że” i „podczas gdy”
  przecinek stoi przed całym połączeniem.
  Norma: [RJP, 12.1.1, pkt 1 i 3](https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=62).
  Skan pomija połączenia typu „nawet jeśli”, „dopiero gdy”, „dlatego że” i „oraz który”.
  Nie sprawdza spójników „choć”, „więc” i „a” ani spójnika na początku wiersza.
  Pomija też „który”, gdy przecinek lub myślnik stoi najwyżej dwa wyrazy przed badanym
  połączeniem, bo może już wydzielać zdanie („umowa, na podstawie której”).
  Fałszywy alarm zdarza się w dawnej prozie, gwarze i poezji („on bo ma…”, „daj że mi”).
- **PRZECINEK-PYTANIE** wskazuje brak przecinka przed pytaniem zależnym:
  „nie wiem czy zdążę”, „sprawdź czy plik istnieje”, „zapytaj ile kosztuje bilet”.
  Norma: [RJP, 12.1.1, pkt 1](https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=62).
  Skan zna zamkniętą listę czasowników i zwrotów: „wiedzieć”, „pamiętać”, „rozumieć”, „sprawdzić”,
  „zapytać”, „ustalić”, „daj znać”, „nie mam pojęcia” i podobne. Pomija sam zaimek
  („nie wiem dlaczego”), wybór („sprawdzić czy poprawić”) i utarte zwroty
  („choćby nie wiem jak”, „Bóg wie co”, „co najmniej”).
- **PRZECINEK-ZBEDNY** wskazuje przecinek po okoliczniku na początku zdania:
  „Ponadto, klient…”, „W związku z tym, umowa…”, „W przypadku awarii, należy…”.
  Wskazuje też przecinek przed pojedynczym „oraz”: „jabłka, gruszki, oraz śliwki”.
  Norma: [RJP, 12.1.1, pkt 5](https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=63)
  i [RJP, 12.2, pkt 1](https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=67).
  Skan pomija miejsca, w których przecinek otwiera lub zamyka wtrącenie, zdanie podrzędne
  albo wyliczenie: „Ponadto, jeśli…”, „Klient, który zapłacił, oraz jego żona…”.
  Nie ocenia przecinka po „niestety”, „na przykład”, „po pierwsze” i „moim zdaniem”
  ani przed „i”, „lub”, „albo”.
- **WIELKA-LITERA** wskazuje nazwę dnia, miesiąca lub języka zapisaną wielką literą
  w środku zdania: „w Poniedziałek”, „5 Marca 2026 r.”, „po Polsku”, „języka Angielskiego”.
  Norma: [RJP, 8.2, pkt 1 i 4](https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=51).
  Skan pomija święta i nazwy wydarzeń („w Środę Popielcową”, „1 Maja”, „w Grudniu 1970”)
  oraz tekst w cudzysłowie i cały zapisany wielkimi literami.
  Nie sprawdza samej nazwy bez przyimka, np. „Poniedziałek jest wolny” lub „do Soboty”,
  bo może to być początek zdania, nazwisko albo miejscowość.
- **LICZEBNIK-ODMIANA** wskazuje niezgodność liczby z formą następnego wyrazu:
  „5 osoby”, „przez 4 miesięcy”, „2,5 godzin”, „dwa umowy”, „5 maj 2026 r.”.
  Po 2, 3 i 4 (też 22, 33) stoi mianownik liczby mnogiej, po pozostałych liczbach dopełniacz,
  a po ułamku dopełniacz liczby pojedynczej
  ([RJP](https://rjp.pan.pl/skladnia-liczebnikow), [Poradnia PWN](https://sjp.pwn.pl/poradnia/haslo/liczebniki-ulamkowe;21837.html)).
  W dacie nazwa miesiąca ma dopełniacz ([Poradnia PWN](https://sjp.pwn.pl/poradnia/haslo/forma-nazwy-miesiaca-w-dacie;23298.html)).
  Skan pomija numery („pkt 5”, „nr 5 maj 2026”) i godziny („do 5 godziny”). Sprawdza tylko
  najczęstsze jednostki, osoby i nazwy dokumentów. Fałszywy alarm zdarza się w dawnej prozie („trzy lat”).
- **PODWOJNE-STOPNIOWANIE** wskazuje „bardziej” lub „najbardziej” przed wyrazem,
  który już jest w stopniu wyższym lub najwyższym: „bardziej lepszy”, „najbardziej łatwiejsze”.
  Zostaw jeden sposób: „lepszy” albo „bardziej wygodny”
  ([opis błędu](https://polszczyzna.pl/stopniowanie-przymiotnikow-zasady)).
  Skan pomija „tym bardziej”. Fałszywy alarm zdarza się, gdy „bardziej” dotyczy czasownika:
  „Interesuje mnie bardziej większy model”.
- **RJP-MIESZKANIEC**, **RJP-MARKA**, **RJP-OBIEKT** i **RJP-CZY-BY** pomagają
  sprawdzić [pisownię od 2026 r.](https://rjp.pan.pl/komunikat-rady-jezyka-polskiego-przy-prezydium-pan-z-dnia-7-listopada-2025-r/).
  Skaner zna krótką listę nazw mieszkańców i marek aut. Wyszukuje też wybrane
  określenia przed wielką literą, np. „placu Zbawiciela”, i formy „czyby” po
  przecinku. Sprawdź, czy chodzi o nazwę własną i jaką funkcję pełni „czy”.
  Lista obiektów pochodzi z [zasad RJP, pkt 16](https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=47).
  Przy bramie, willi, świątyni, ogrodzie i stadionie skan wymaga przymiotnika
  („stadion Narodowy”) lub „im.”, bo „stadion Legii” zwykle mówi tylko, czyj to obiekt.
  Brak trafień nie potwierdza poprawności tekstu.

### Pozycje i pola JSON

Pozycje w formacie `wiersz:kolumna` liczymy od 1 w punktach kodowych Unicode.
W JSON pole `column` uzupełnia `line`. Przy wykryciu innego pisma dostępne są też
`scripts` i `codePoint`, a przy `DZIEN-TYGODNIA` pole `expected` z właściwym dniem.
Dawne `CYRYLICA` i `BŁĄD-HARD` zastępują sygnały
`MIESZANE-PISMA` lub `OBCE-PISMO` w klasie `SPRAWDŹ`.

### Kod, odnośniki i cytaty

Linter pomija domknięte bloki kodu wydzielone co najmniej trzema grawisami
lub tyldami. Traktuje jako kod też blok wcięty o cztery spacje lub tabulator
na początku pliku lub po pustej linii. Kod w grawisach może obejmować kilka
wierszy jednego akapitu. **NIEDOMKNIETY-KOD** wskazuje otwarcie bez zamknięcia.
Sprawdź wtedy granicę kodu, bo linter analizuje dalsze wiersze jako tekst.
**NIEDOMKNIETY-CUDZYSLOW** sygnalizuje dolny znak otwierający bez pary.
Para złożona z różnych znaków, np. „oferta", ma osobny sygnał
[`CUDZYSLOW-MIESZANY`](#znaki-i-układ-tekstu), a jej treść linter traktuje jak cytat.

**CUDZYSLOW-ZAGNIEZDZONY** (klasa `SPRAWDŹ`) wskazuje cytat w cytacie z tymi
samymi znakami, np. „Firma „Alfa” działa od roku”. Wewnątrz użyj znaków »Alfa«
lub «Alfa», a zewnętrzne zostaw. Oba cytaty muszą się zamknąć w jednym akapicie
lub punkcie. Sygnał działa tylko w trybie `redakcja`. Pomija gatunek `legal`,
bo przepisy zmieniające przytaczają tekst ustaw z jego cudzysłowami. Gdy cytat
w cytacie zawiera kolejny, sprawdź znaki ręcznie.

Przy szukaniu słów i mieszanych alfabetów linter pomija cytaty Markdown (`>`),
adresy HTTP(S) i e-mail, cele linków Markdown i tekst w parach cudzysłowów.
W odnośniku `[Wykaz](mapy_(archiwum)/plan)` linter czyta słowo „Wykaz”.
Zmianę końcówki `/plan` audyt oznaczy jako `ADRES`, tak samo jak zmianę domeny
lub nazwy pliku ([opis](porownanie.md#adresy-pliki-numery-i-cytaty)). Skrypt obsługuje
pojedynczy wiersz z parami nawiasów, znakami poprzedzonymi ukośnikiem
odwrotnym i tytułem po adresie. Odnośniki wielowierszowe, uszkodzone
i zapisane przez oddzielną definicję sprawdź ręcznie.

Proste cudzysłowy (`"`) mogą obejmować kilka wierszy jednego akapitu prozy.
Wstawiony adres, prosty link lub kod w grawisach nie przerywa takiego cytatu.
Pusty wiersz, separator Markdown lub początek kolejnego punktu listy wyznacza
granicę. Sprawdź ręcznie zakończenia po cyfrze (możliwy zapis cali),
zagnieżdżenia i granice list. Audyt porównuje cytat w całości, także gdy
w drugiej wersji jest złamany w innym miejscu.
Cytaty w cudzysłowach wlicza do długości zdań. Poza kodem zgłasza **BIDI**
i **NIEWIDOCZNY** również w cytatach i adresach. Takie miejsca sprawdź osobno
bez ingerencji w oryginał. Zagnieżdżenia Markdown, granice zdań i skróty
rozpoznaje w przybliżeniu.

### Znaki i układ tekstu

Klasa `TYPO` obejmuje siedem sygnałów, które dotyczą zapisu zdania:

- **PODWOJNA-SPACJA** wskazuje co najmniej dwie spacje między wyrazami.
- **ODSTEP** wskazuje zbędną spację przed znakiem („jutro , a”), w nawiasie
  („( druk nr 3)”) oraz brak spacji po znaku („Wiem,że”), po roku („2019r.”) i przed jednostką
  lub walutą („5kg”, „100zł”).
- **PODWOJNY-ZNAK** wskazuje znak powtórzony lub zbędny: „itd..”, „złożono,,”,
  „zdążymy?.”, „wiem….”.
- **CUDZYSLOW-MIESZANY** wskazuje cytat, który otwiera inny znak, niż zamyka:
  „oferta", "oferta”, ”oferta” lub ,,oferta''. Popraw oba znaki na „oferta”.
- **CUDZYSLOW-ang** wskazuje prosty lub angielski cudzysłów, np. "oferta".
- **EM-DASH** wskazuje pauzę (—), a **EN-DASH-jako-mysl** półpauzę w roli myślnika.

Trzy ostatnie działają tylko w trybie `redakcja`, bo są preferencją stylu.

Trzy sygnały klasy `SPRAWDŹ` dotyczą zapisu skrótów, liczebników i spójników:

- **SKROT-ZAPIS** wskazuje „m. in.”, „np” bez kropki, „wg.” i „zł.” z kropką
  oraz „d/s” i „w/g”. Na końcu zdania „100 zł.” jest poprawne.
  Zgłasza też brak kropki („ok 5”, „ul Długa”, „prof Nowak”), zbędną kropkę
  („Umowa nr. 12”, „5 mln. złotych”, „dr. Nowak”, „dr. Anny”) i błędny podział
  („t.zw.”, „w/w umowy”, „sp. z.o.o.”). Pomija poprawne „dr. Adama Kowalskiego”,
  „w nr. 5” oraz „t.j. Dz.U.”.
- **LICZEBNIK-ZAPIS** wskazuje końcówkę po cyfrze („5-go”, „lat 30-tych”) oraz
  zbędną kropkę w „7. kwietnia” i „XX. wieku”.
- **PRZECINEK-W-SPOJNIKU** wskazuje przecinek wewnątrz spójnika złożonego:
  „mimo, że”, „podczas, gdy”. Zwykle stawia się go przed całością. Przecinek
  zostaje, gdy pierwszy wyraz należy do poprzedniego zdania: „Orientujesz się
  chyba, że to żart”.

Znaki, które budują układ pliku, nie dają tych sygnałów. Dotyczy to:

- wcięcia na początku wiersza, także przy punkcie listy i przypisie,
- wyrównania kolumn w tabeli oraz kreski w pustej komórce,
- dwóch spacji na końcu wiersza Markdown, które wymuszają złamanie,
- cudzysłowów w nagłówku YAML, w tytule odnośnika i w znacznikach HTML,
- kreski na początku wypowiedzi w dialogu i punktu wyliczenia,
- numeru strony między kreskami, np. „– 7 –”, i wierszy z samymi liczbami.

`ODSTEP` pomija też wzory z pojedynczymi literami („f(x) , g(y)”), wiersze danych
rozdzielonych przecinkami oraz opis książki z rokiem („Kraków : Universitas, 2019”).

Między liczbą a jednostką lub walutą jest odstęp: „5 kg”, „20 °C”, „100 zł”. Tak
zalecają [GUM](https://www.gum.gov.pl/download/1/12939/8ZasadyzapisuwielkosciwyrazonychwjednostkachSIdst.pdf)
i [Poradnia PWN](https://sjp.pwn.pl/poradnia/haslo/symbole-walut;21668.html).
`ODSTEP` nie obejmuje „80%” i „30°” ani jednostek „g”, „l”, „m”, „h” i „ha”, bo tak
samo wyglądają oznaczenia „art. 96h” i „tabela 3m”. Te jednostki sprawdź ręcznie.
We wzorze „4m2” sygnał jest fałszywy.

Półpauza bez odstępów nie daje sygnału w zakresach i parach nazw: „A–E”,
„Kraków–Łódź”, „maj–lipiec”. W zakresie ze spacjami („1618 – 1648”) i między
wyrazami pisanymi małą literą („klient–serwer”) sygnał zostaje. Zasady użycia
myślnika i półpauzy opisuje
[RJP, rozdział 18](https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=78).

Kreska na początku lub na końcu wiersza, która rozdziela myśl w złamanym
zdaniu, daje sygnał. Wtrącenie narratora w dialogu też („— Tak — odparł”),
bo skan nie odróżnia go od wtrącenia w zwykłym zdaniu.

W DOCX wcięcie ze spacji nadal daje sygnał, bo w edytorze służy do tego
ustawienie akapitu. W pliku `.txt` sygnał dają też zbędne spacje na końcu wiersza.
Komentarz lub znacznik HTML rozłożony na kilka wierszy sprawdź ręcznie.

### Daty i dni tygodnia

Oba sygnały mają klasę `SPRAWDŹ`, bo skan nie wie, która część zapisu jest błędna.

- **DATA-NIEISTNIEJACA** wskazuje datę, której nie ma w kalendarzu: „31 czerwca”,
  „29 lutego 2026”, „31.04.2026”, „31 IV 2026”, „2026-02-30”. W latach 1700, 1800
  i 1900 dopuszcza 29 lutego, bo taki dzień był w kalendarzu juliańskim.
- **DZIEN-TYGODNIA** wskazuje dzień tygodnia niezgodny z datą, np. „we wtorek
  24 grudnia 2026 r.”, i podaje właściwy: „(to czwartek)”. Wymaga daty z rokiem
  późniejszym niż 1918. Nazwa musi stać tuż przed datą albo tuż po niej.

Skan pomija:

- datę bez roku przy sprawdzaniu dnia tygodnia i datę rozdzieloną końcem wiersza,
- zakresy i listy dni, np. „od poniedziałku do piątku”, oraz „w nocy z soboty na niedzielę”,
- nazwiska, np. „Magdalena Środa, 5 maja 2025”,
- skróty „pt.” i „pn.” bez nawiasu, bo znaczą też „pod tytułem” i „pod nazwą”,
- daty w zapisie miesiąc/dzień/rok, np. „12/31/2026”.

## Wskazówki stylu

Wskazania stylu wymagają lektury zdania. „W miesiącu zakupu” określa okres,
a „pod kątem 30°” opisuje położenie. Skan rozpoznaje wybrane takie użycia
i pomija je przy szukaniu zbędnych słów. Rozróżnia „supermoc” i „supermocarstwo”
oraz „kluczowy element” i „kluczowy elementarz”. Wskazanie przy przymiotniku
„innowacyjny” nie obejmuje rzeczownika „innowacyjność”.

### Sygnały stylu

Tryby `redakcja` i `audyt` pokazują poniższe wskazania. Tryb `korekta` je pomija.

| Sygnał | Przykład | Co sprawdzić |
|---|---|---|
| `KALKA/wata` | W oparciu o umowę wypłacimy zaliczkę. | czy prostszy zwrot mówi to samo, np. „na podstawie umowy” |
| `PLEONAZM` | Wybierz okres czasu. Wrócił z powrotem. | czy jedno słowo powtarza sens drugiego |
| `PRZYMIOTNIK-wata` | Oferujemy innowacyjne i kompleksowe rozwiązania. | czy za przymiotnikiem stoi fakt |
| `HYPE/marketing-slop` | To zmiana reguł gry. | co dokładnie się zmienia |
| `OTWARCIE/ZAMKNIECIE-AI` | Warto podkreślić, że biuro działa. | czy zdanie traci coś bez wstępu |
| `KONTRAST-binarny` | To nie tylko aplikacja, ale także społeczność. | czy przeciwstawienie coś wnosi |
| `PYTANIE-retoryczne` | A gdyby można było płacić mniej? | czy da się od razu podać odpowiedź |
| `MANIERA-bielika` | Sprawdź umowę pod kątem błędów. | czy wystarczy „sprawdź, czy umowa ma błędy” |
| `ARTEFAKT-asystenta` | Oto poprawiona wersja tekstu. | czy to pozostałość po rozmowie z modelem |
| `STRZALKA-w-tekscie` | Umowa → podpis → wpłata. | czy w zdaniu nie lepiej zapisać kolejność słowami |
| `TITLE-CASE-naglowek` | # Jak Działa Dom | czy wielkie litery należą do nazwy własnej |

`ZDANIE-za-dlugie` podaje liczbę słów, gdy zdanie przekracza próg gatunku:
12 w `ui`, 25 w `doc`, 30 w `science` i 40 w `legal`. Długie zdanie może być
poprawne. Sprawdź, czy da się je podzielić bez utraty warunku lub wyjątku.
Skrypt liczy słowa osobno w każdym akapicie, nagłówku, punkcie listy i komórce
tabeli. Długie wyliczenie zapisane jako lista nie daje więc sygnału, o ile żaden
punkt nie przekracza progu. W pliku tekstowym bez pustych wierszy między
akapitami zdanie kończy się dopiero kropką.

`TITLE-CASE-naglowek` sprawdza nagłówki zaczynające się od `#`. Wielka litera
w pierwszym słowie, także po numerze, dwukropku, myślniku, `|` lub nawiasie,
nie wystarcza do sygnału. Skrypt pomija też słowo, które w zdaniu poniżej ma
wielką literę, np. „Umowa chroni Klienta”, oraz zwroty Pan, Pani i Państwo.
Przy jednej wielkiej literze zgłasza nagłówek po pytaniu („Jak Czytać”) i przy
zwykłym słowie („Nasza Oferta”), a pomija „Dokumenty Word”. Rzadsze słowo,
np. „Materiały Robocze”, może więc przejść bez sygnału. Wielowyrazowa nazwa,
której nie ma w treści, może dać fałszywy alarm.

`PRZYMIOTNIK-wata` pomija przymiotnik, który należy do nazwy własnej, np.
„Fundacja Nowoczesna Polska” lub
[„Fundusze Europejskie dla Nowoczesnej Gospodarki”](https://www.funduszeeuropejskie.gov.pl/strony/o-funduszach/fundusze-2021-2027/feng).
Nazwę rozpoznaje po wielkich literach i sąsiednich słowach, a na początku zdania
po słowie takim jak „program” lub „instytut” albo po skrótowcu w nawiasie.
„Nasza Innowacyjna Platforma” i nagłówek pisany wielkimi literami nadal dają sygnał.
Skan pomija też terminy: „sztuka nowoczesna”, „taniec nowoczesny”, „pięciobój
nowoczesny”, [„umowa kompleksowa”](https://www.ure.gov.pl/pl/urzad/informacje-ogolne/komunikaty-prezesa-ure/3040,Informacja.html)
na dostawę energii, [„partnerstwo innowacyjne”](https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20190002019)
w zamówieniach publicznych oraz „trybunał rewolucyjny” i podobne nazwy historyczne.
W odwrotnym szyku, np. „kompleksowa umowa”, sygnał zostaje.

`KONTRAST-binarny` szuka trzech układów: „To nie koszt, to inwestycja”, „Nie chodzi
o cenę, ale o jakość” i „nie tylko cena, ale też jakość”. Obie części muszą
stać w jednym zdaniu i w jednym wierszu. „To nie jest to samo” i warunek „Jeśli to nie
pomoże, to zadzwoń” nie dają sygnału. Kontrastu rozbitego na dwa zdania
(„To nie koszt. To inwestycja.”) skan nie zgłasza, więc poszukaj go w lekturze.

`MANIERA-bielika` zgłasza „co świadczy o” i „co przekłada się na” jako
dopowiedzenie po przecinku. Zwykłe „wynik świadczy o…” pomija.

W gatunku `legal` skan pomija `OTWARCIE/ZAMKNIECIE-AI`, `PRZYMIOTNIK-wata`
i `KONTRAST-binarny`, a w `science` samo `OTWARCIE/ZAMKNIECIE-AI`.

### Pozostałości po rozmowie z modelem

**ZNACZNIK-CZATU** wskazuje zapis, który zostaje po skopiowaniu odpowiedzi
z okna czatu, np. `:contentReference[oaicite:1]`, `turn0search0`, `[cite: 2, 6]`,
`【85†L261-269】` lub `utm_source=chatgpt.com` w adresie. Sygnał ma klasę
`SPRAWDŹ` i działa we wszystkich trybach. Znajdź źródło, do którego odsyłał
znacznik, zanim go usuniesz. Linter pomija takie zapisy w kodzie.
Lista znaczników pochodzi z [opisu w Wikipedii](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing/Markup).
Sam znacznik nie dowodzi, że tekst napisał model.

**ARTEFAKT-asystenta** wskazuje zwroty skierowane do osoby, która zleciła tekst:

- zapowiedź, np. „Oto poprawiona wersja”, „Oto kilka propozycji”,
- odpowiedź na początku pliku: „Jasne!”, „Oczywiście!”,
- pochwałę: „Świetne pytanie!”, „Masz całkowitą rację.”,
- zakończenie, np. „Mam nadzieję, że to pomoże”, „Daj znać, jeśli chcesz…”,
  „Jeśli chcesz, mogę przygotować…”, „Czy chcesz, żebym…”,
- zastrzeżenie, np. „Jako model językowy nie mam…”.

Samo „Oto” nie daje sygnału, np. „Oto cztery poziomy ryzyka”. Skrypt pomija też
cytaty i akapity zaczynające się od pauzy. W mailu taki zwrot może być na miejscu.

### Peryfrazy

W redakcji i audycie zwykłego tekstu lub interfejsu `PERYFRAZA-analityczna`
wskazuje też wybrane połączenia, np. „dokonała analizy” i „po dokonaniu oceny”.
Przy zwykłym złamaniu wiersza w „ulec zmianie” wskazuje sam czasownik.
Pomija m.in. „ulec pokusie” i „nastrój może się udzielić”. W zdaniu
„Powinno się udzielić odpowiedzi” nadal podpowiada, że warto rozważyć skrót.
Nie robi tego przy kredycie, urlopie, zamówieniu publicznym, licencji
i podobnych, np. „udzielić pracownikowi urlopu”, bo krótszego czasownika tu nie ma.
Rozróżnia też wybrane dosłowne użycia czasownika „przeprowadzić”.
W zdaniu „Monter przeprowadził kabel przez ścianę” pomija sugestię skrótu.
W zdaniu „Monter przeprowadził kontrolę kabla” nadal ją wyświetla.

Skrótu nie podpowiada też, gdy „przeprowadzić” łączy się z nazwą procedury
lub wydarzenia, bo tam zwykle nie ma krótszego czasownika o tym samym znaczeniu:

- dowód, postępowanie, dochodzenie, śledztwo, rozprawa, mediacja, oględziny,
  czynności, np. „czynności sprawdzające przeprowadza się”,
- przetarg, licytacja, aukcja, konkurs, wybory, referendum, inwestycja,
- egzamin, lekcja, zajęcia, warsztaty, ankieta, wywiad, eksperyment,
- strajk, akcja, kampania, zbiórka.

Rzeczownik musi stać obok czasownika. Między nimi mogą być przymiotniki lub
liczba, np. „przeprowadziła dwa publiczne przetargi”. W zdaniu „Urząd przeprowadził
kontrolę egzaminu” sygnał zostaje, bo chodzi o kontrolę. Podobnie przy
analizie, ocenie, aktualizacji, badaniu i szkoleniu. Lista jest wyborem
redakcyjnym. [Wielki słownik języka polskiego PAN](https://wsjp.pl/haslo/podglad/6421/przeprowadzic/3062126)
notuje takie połączenia, także z analizą i kontrolą, więc sygnał nie oznacza błędu.

Przy „podjąć decyzję nr DK/IX/2025” pomija sugestię skrótu. Szuka oznaczenia
po „nr” lub „numer”, także po zwykłym złamaniu wiersza w prozie. Nie sprawdza
poprawności numeru. Bez oznaczenia sam oceń, czy mowa o dokumencie.
To wskazówka stylistyczna. Zachowaj nazwę czynności, gdy stanowi nazwę
procedury lub pola. W tekstach prawnych i naukowych ta wskazówka jest wyłączona.

### Wykonawca po skróceniu zdania

W porównaniu dwóch samodzielnych zdań `PODMIOT` sygnalizuje też dopisanie
lub usunięcie wykonawcy „my”, np. „Dokonano oceny projektu” i „Oceniliśmy
projekt”. Sprawdza też, czy po skróceniu „dokonałyśmy analizy wyników”
do „przeanalizowano wyniki” zniknęła informacja o tym, kto je analizował.
Rozpoznaje wybrane nazwy w liczbie pojedynczej i mnogiej oraz jedno
zwykłe złamanie wiersza. Zdanie może stać pod tym samym krótkim nagłówkiem,
np. „Podsumowanie” albo „Stan sprawy” w Markdown lub DOCX.
W dłuższym tekście ustal, kto działa, na podstawie
całego opisu. Zobacz [przykłady skracania](../references/anty-ai.md).

### Frazeologia

Reguła `FRAZEOLOGIA` wskazuje wybrane formy połączeń „odnieść porażkę”,
„odegrać wpływ” i „odgrywać pierwsze skrzypce”. Sprawdź znaczenie i rejestr
w [przykładach z poradni i słownika](../references/kalki.md). Cytaty i kod pozostają
chronione. Przy dwóch czasownikach sprawdź też ręcznie [formę wspólnego
dopełnienia](../references/norma.md).

### Ciąg rzeczowników odczasownikowych

`CIAG-ODCZASOWNIKOWY` wskazuje co najmniej trzy rzeczowniki odczasownikowe
z rzędu, np. „od otrzymania potwierdzenia złożenia skargi”. Pierwszy może
stać w dowolnym przypadku, kolejne w dopełniaczu („-nia”, „-cia”, „-ści”).
Ciąg może przechodzić przez zwykłe złamanie wiersza w prozie. Przecinek, liczba,
cudzysłów, kod, nazwa ze słownika projektu albo nowy punkt listy przerywają ciąg.
Pole `words` w JSON podaje liczbę rzeczowników.

Taki ciąg utrudnia ustalenie, kto ma działać i w jakiej kolejności. Rozważ
czasownik lub zdanie podrzędne: „od chwili, gdy otrzymasz potwierdzenie,
że skarga wpłynęła”. Zalecenie „Unikaj rzeczowników odczasownikowych” podają
[Redakcyjne ABC i rekomendacje KPRM](../references/zrodla.md). Skan nie zna
znaczenia słów: „zdjęcia” czy „pojęcia” mogą nazywać rzeczy, a nie czynności.
To wskazówka stylu, więc korekta jej nie pokazuje. W tekstach prawnych
i naukowych jest wyłączona.

### Długie wtrącenie

`DLUGIE-WTRACENIE` wskazuje wtrącenie w środku zdania, które ma co najmniej
12 słów. Skan rozpoznaje trzy postacie:

- nawias, np. „Komisja (w skład której wchodzą przedstawiciele zarządu, …)
  ocenia oferty”;
- parę myślników, np. „Zespół – po wielu tygodniach analiz … – wybrał system”;
- zdanie względne tuż po krótkim początku zdania (najwyżej cztery słowa),
  zamknięte przecinkiem, np. „Wniosek, który … należy złożyć …, rozpatruje
  dyrektor”.

Przed wtrąceniem musi stać co najmniej jedno słowo, a po nim zdanie musi
toczyć się dalej od małej litery. Dlatego dopowiedzenie na końcu zdania
nie jest wskazywane. Skan pomija przypisy w nawiasie (rok z „i in.”,
„et al.”, średnikiem albo stroną), wyliczenia krótkich pozycji, np.
„(np. więc, dlatego, toteż, zatem)”, cele odnośników Markdown, dialog
zaczynający się od myślnika, parę myślników ze średnikiem w środku, listę
punktowaną oraz cytaty i kod. Zdanie względne, po którym następuje „i”, „a”,
„oraz”, „lub” i podobne spójniki, nie jest wskazywane. Pole `words` w JSON
podaje liczbę słów wtrącenia, a pole `kind` jego postać: `nawias`,
`myślniki` albo `zdanie względne`.

Długie wtrącenie oddala podmiot od orzeczenia, więc czytelnik musi zapamiętać
początek zdania. Zalecenie „Unikaj wtrąceń” podaje
[strona Służby Cywilnej o prostym języku](https://www.gov.pl/web/sluzbacywilna/prosty-jezyk).
Krótki nawias zwykle nie przeszkadza, dlatego skan wskazuje tylko długie
wtrącenia. Próg 12 słów to decyzja projektu, nie norma. Przenieś wtrącenie
do osobnego zdania albo na koniec ([składnia, punkt 1](../references/skladnia.md)).
Zachowaj wszystkie ograniczenia i warunki. To wskazówka stylu, więc korekta
jej nie pokazuje. W tekstach prawnych i naukowych jest wyłączona.

### Ciąg dopełniaczy

`CIAG-DOPELNIACZY` wskazuje co najmniej cztery rzeczowniki, z których każdy
po pierwszym może stać w dopełniaczu, np. „w przypadku braku zgody rodzica
dziecka” albo „organów jednostek pomocniczych jednostek samorządu
terytorialnego”. Przymiotniki w dopełniaczu nie przerywają ciągu, ale nie są
liczone. Sygnał działa tylko z opcją `--morfeusz`, bo bez analizy fleksyjnej
skan nie rozpozna przypadka ([Morfeusz 2](docx-morfeusz.md#morfeusz-2)).

Ciąg przerywają: znak interpunkcyjny, czasownik, przyimek, spójnik, zaimek,
liczebnik, imiesłów czynny, wyraz pisany wielką literą w środku zdania
(np. „Urzędu Miasta”), hasło słownika użytkownika, cytat i kod. Słowo, które
może być przymiotnikiem albo rzeczownikiem („polskiego”, „starego”), jest
traktowane jak przymiotnik. Gdy ten sam fragment wskazuje już
`CIAG-ODCZASOWNIKOWY`, skan nie dodaje drugiej wskazówki. Pole `nouns` w JSON
podaje liczbę rzeczowników.

Długość łańcuchów dopełniaczowych mierzy Jasnopis, a badania prostego języka
wymieniają je wśród przeszkód w zrozumieniu tekstu
([źródła](../references/zrodla.md#źródła-o-ograniczonym-zastosowaniu)).
Próg czterech rzeczowników to decyzja projektu, nie norma. Rozwiń ciąg
w zdanie z czasownikiem tylko wtedy, gdy związek wyrazów jest pewny
([składnia, punkt 3](../references/skladnia.md)). To wskazówka stylu, więc
korekta jej nie pokazuje. W tekstach prawnych i naukowych jest wyłączona.

## Spójność jednego dokumentu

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

| Sygnał | Przykład | Co sprawdzić |
|---|---|---|
| `NIESPOJNY-ZAPIS` | Wyślij e-mail. Podaj adres email. | który zapis zostawić w całym tekście |
| `PODWOJNE-SLOWO` | Wyślij dokumenty dokumenty pocztą. | czy słowo powtórzono celowo |
| `POWTORZENIE-AKAPIT` | Ukończyłam projekt.<br>Projekt trwał rok. | czy powtórzenie pomaga zrozumieć tekst |
| `POWTORZONY-POCZATEK` | Na tej podstawie wydano decyzję.<br>Na tej podstawie obliczono opłatę. | czy akapity muszą zaczynać się tak samo |

Skrypt nie porównuje podpisów, np. „Tabela 2. …”, nagłówków „2.3.1. …” bez
znaku na końcu ani nagłówków strony, w których zmienia się tylko numer. Zdanie
„Tabela 3 pokazuje…” nadal sprawdza. `PODWOJNE-SLOWO` pomija oznaczenia
„I i II” oraz skróty w liczbie mnogiej, np. „mjr mjr Nowak i Kowalczyk”.
Taki zapis podaje [RJP w zasadach pisowni](https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=36).

`PODWOJNE-SLOWO` obejmuje również grupę 2–4 wyrazów powtórzoną bez znaku
między wystąpieniami, np. „Uchwała w sprawie w sprawie klimatu”. Pomija:

- grupę, która za drugim razem zaczyna się wielką literą, np. „Ulica Długa Ulica Długa”,
- zwroty takie jak „i tak i tak” oraz „sam na sam na sali”, a przy okazji każdą
  dwuwyrazową grupę, która zaczyna się od „i”, „ani” lub „czy” albo kończy przyimkiem „na”, „w” lub „po”,
- dwa takie same wiersze, bo to zwykle lista lub komórki tabeli,
- słowa rozdzielone tabulatorem lub co najmniej trzema spacjami, czyli układ kolumn,
- nazwy gatunków w nawiasie lub kursywie, np. „żubr (Bison bison)”,
- nazwy „Bora Bora” i „Duran Duran” oraz naśladowanie dźwięków, np. „la la la”.

## Sprawdzanie ustaleń w całym pliku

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

### Konflikty i odsyłacze

Skrypt pokazuje oba miejsca, ale nie wie, które jest poprawne. Ustal to
z autorem albo w źródle.

| Sygnał | Przykład | Co sprawdzić |
|---|---|---|
| `KONFLIKT-WARTOSCI` | Cena biletu: 5 zł.<br>Cena biletu: 6 zł. | która wartość obowiązuje |
| `KONFLIKT-SKROTU` | Rada Szkoły (RS) zbiera wnioski.<br>Rada Sportu (RS) przyznaje nagrody. | czy skrót nie oznacza dwóch rzeczy |
| `KONFLIKT-KOLEJNOSCI` | Remont zakończono w maju 2029. Testy rozpoczęto w lutym 2029 po remoncie. | która data lub kolejność jest błędna |
| `KONFLIKT-OKRESU` | Licencja obowiązuje przez 6 miesięcy. Po roku licencja wygasa. | jak długo trwa okres |
| `KONFLIKT-MIEJSCA` | Spotkania wyłącznie w sali nr 24. Przyjdź do sali nr 42 i tam oddaj bilet. | dokąd ma pójść czytelnik |
| `BRAK-CELU` | Zobacz załącznik B.<br># Załącznik A | czy załącznik, tabela lub punkt istnieje |
| `POWTORZONY-CEL` | # Tabela 3<br>Ceny.<br># Tabela 3<br>Rabaty. | do której tabeli prowadzi odesłanie |
