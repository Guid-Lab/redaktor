# Changelog

Format według [Keep a Changelog](https://keepachangelog.com/pl/1.1.0/). Wersjonowanie semantyczne.

## [1.17.235] - 2026-12-23

### Added
- `PRZYIMEK-PRZYPADEK` wskazuje formę, której przyimek nie dopuszcza, np. „do firmę”, „dzięki pomocą”, „przez firma”, „w pomieszczeniami”.

Szczegóły: [Sygnały](docs/linter.md#sygnały) i [Norma, §3](references/norma.md#3-przypadki-i-rekcja-lista-qa).

## [1.17.234] - 2026-12-23

Wersja 1.17.233 nie miała wydania, więc jej zmiana jest opisana tutaj.

### Added
- `DOPELNIACZ` wskazuje biernik w miejscu dopełniacza po czasowniku lub przeczeniu, np. „szukam pracę”, „nie mam czas”, „nie można otworzyć plik”.

### Fixed
- Linter nie zwalnia na bardzo długim ciągu spacji ani na wierszu z tysiącami nawiasów, kresek lub skrótów „nr”.

Szczegóły: [Sygnały](docs/linter.md#sygnały) i [Testy](docs/rozwoj.md#testy).

## [1.17.232] - 2026-12-23

### Changed
- `NORMA` rozpoznaje błędy ortograficzne także po ciągach liter, których nie ma w polskich wyrazach, np. „placuwka”, „nómer”, „spżedaż”, „cięrzki”, „fszystko”.

Szczegóły: [Sygnały](docs/linter.md#sygnały).

## [1.17.231] - 2026-12-23

### Changed
- `NORMA` wskazuje kolejne błędne końcówki, np. „osiągła”, „prowadzią”, „biegem”, „armi”.

Szczegóły: [Sygnały](docs/linter.md#sygnały).

## [1.17.230] - 2026-12-22

### Added
- `PRZECINEK-PYTANIE` wskazuje brak przecinka przed pytaniem zależnym („Sprawdź czy plik istnieje”, „Nie wiem co robić”).

### Changed
- `PRZECINEK-SPOJNIK` obejmuje także „ale”, „lecz”, „czyli”, „toteż”, „gdyby”, „skoro”, „mimo że”, „chyba że”, „zwłaszcza że”, „tym bardziej że”, „podczas gdy” oraz formy „abyś” i „żebyśmy”.
- Porównanie dwóch wersji długiego dokumentu trwa krócej.

Szczegóły: [Sygnały](docs/linter.md#sygnały).

## [1.17.229] - 2026-12-22

### Added
- `PRZECINEK-ZBEDNY` wskazuje zbędny przecinek po okoliczniku na początku zdania („Ponadto, klient…”, „W przypadku awarii, należy…”) i przed pojedynczym „oraz”.

Szczegóły: [Sygnały](docs/linter.md#sygnały).

## [1.17.228] - 2026-12-22

### Changed
- `SKROT-ZAPIS` wskazuje więcej błędów w skrótach, np. „ok 5”, „ul Długa”, „t.zw.”, „w/w umowy”, „sp. z.o.o.”, „Umowa nr. 12”, „5 mln. złotych” i „dr. Nowak”.

Szczegóły: [Znaki i układ tekstu](docs/linter.md#znaki-i-układ-tekstu).

## [1.17.227] - 2026-12-22

### Added
- `LICZEBNIK-ODMIANA` wskazuje niezgodność liczby z formą następnego wyrazu, np. „5 osoby”, „przez 4 miesięcy”, „2,5 godzin”, „dwa umowy” i „5 maj 2026 r.”.

Szczegóły: [Sygnały](docs/linter.md#sygnały).

## [1.17.226] - 2026-12-22

### Changed
- `NORMA` rozpoznaje błędne końcówki odmiany, np. „zaczęłem”, „jesteźmy”, „użytkowniką” zamiast „użytkownikom”, „którom”, „muszem”, „sytuaci”, „drugego” i „obowiązywuje”.

Szczegóły: [Sygnały](docs/linter.md#sygnały).

## [1.17.225] - 2026-12-22

### Changed
- `NORMA` rozpoznaje częste błędy ortograficzne wraz z odmianą, np. „ktury”, „urzywać”, „hyba”, „nadzieji”, „bendzie”, „zaczoł”, „bespieczny” i „pierszy”.

Szczegóły: [Sygnały](docs/linter.md#sygnały).

## [1.17.224] - 2026-12-22

### Added
- `PODWOJNE-STOPNIOWANIE` wskazuje połączenia typu „bardziej lepszy” i „najbardziej łatwiejsze”.

### Changed
- `PLEONAZM` rozpoznaje odmianę i więcej zwrotów, np. „rok czasu”, „wrócić z powrotem”, „kontynuować dalej”, „pełny komplet” i „wzajemna współpraca”. Pomija „godziny czasu pracy” i podobne.
- `KALKA/wata` wskazuje „w dniu dzisiejszym”, „wczorajszym” i „jutrzejszym”.

Szczegóły: [Sygnały](docs/linter.md#sygnały), [Sygnały stylu](docs/linter.md#sygnały-stylu).

## [1.17.223] - 2026-12-22

### Added
- `WIELKA-LITERA` wskazuje nazwy dni, miesięcy i języków zapisane wielką literą w środku zdania, np. „w Poniedziałek”, „5 Marca 2026 r.” i „po Polsku”.

Szczegóły: [Sygnały](docs/linter.md#sygnały).

## [1.17.222] - 2026-12-22

### Added
- `PRZECINEK-SPOJNIK` wskazuje brak przecinka przed „bo”, „ponieważ”, „gdyż”, „gdy”, „jeśli”, „jeżeli”, „aby”, „żeby”, „zanim” i „dopóki”, np. „Zadzwoń jeśli zdążysz”.

### Changed
- `PRZECINEK-ZE` działa po dowolnym wyrazie i przed „iż”, a nie tylko po czterech czasownikach. Pomija połączenia typu „mimo że” i „chyba że”.
- `PRZECINEK-KTORY` działa po dowolnym wyrazie, także przed przyimkiem, np. „dom w którym mieszkam”.

Szczegóły: [Sygnały](docs/linter.md#sygnały).

## [1.17.221] - 2026-12-22

### Added
- `ODSTEP` wskazuje brak spacji między liczbą a jednostką lub walutą, np. „5kg”, „20°C”, „30m2”, „5mln” i „100zł”.

Szczegóły: [Znaki i układ tekstu](docs/linter.md#znaki-i-układ-tekstu).

## [1.17.220] - 2026-12-22

### Added
- `CUDZYSLOW-ZAGNIEZDZONY` wskazuje cytat w cytacie z tymi samymi znakami, np. „Firma „Alfa” działa od roku”, i nie działa w gatunku `legal`.

### Fixed
- Linter nie zgłasza już `NIEDOMKNIETY-CUDZYSLOW` przy takim cytacie i traktuje całość jak cytat. Porównanie wersji wykrywa zmianę także poza jego wewnętrzną częścią.

Szczegóły: [Kod, odnośniki i cytaty](docs/linter.md#kod-odnośniki-i-cytaty).

## [1.17.219] - 2026-12-22

### Added
- `DATA-NIEISTNIEJACA` wskazuje datę, której nie ma w kalendarzu, np. „31 czerwca”, „29 lutego 2026” i „31.04.2026”.
- `DZIEN-TYGODNIA` wskazuje dzień tygodnia niezgodny z datą, np. „we wtorek 24 grudnia 2026 r.”, i podaje właściwy. W JSON zawiera go pole `expected`.

Szczegóły: [Daty i dni tygodnia](docs/linter.md#daty-i-dni-tygodnia).

## [1.17.218] - 2026-12-22

### Added
- `ODSTEP` wskazuje zbędną spację przed znakiem i w nawiasie oraz brak spacji po znaku, np. „jutro , a”, „Wiem,że” i „2019r.”.
- `PODWOJNY-ZNAK` wskazuje „itd..”, „złożono,,” i „zdążymy?.”.
- `SKROT-ZAPIS` wskazuje „m. in.”, „np” bez kropki, „wg.”, „d/s” i „100 zł. i”.
- `LICZEBNIK-ZAPIS` wskazuje „5-go”, „lat 30-tych”, „7. kwietnia” i „XX. wieku”.
- `PRZECINEK-W-SPOJNIKU` wskazuje „mimo, że”, „chyba, że” i „podczas, gdy”.

Szczegóły: [Znaki i układ tekstu](docs/linter.md#znaki-i-układ-tekstu).

## [1.17.217] - 2026-12-22

### Added
- `NORMA` rozpoznaje znacznie więcej błędnych form: zapis łączny i rozdzielny, np. „napewno”, „wogóle”, „z pod” i „chciał by”, odmianę, np. „rozumię”, oraz „półtorej roku” i „półtora godziny”. Pomija zapisy zależne od znaczenia, np. „na raz”.
- `references/norma.md` podaje źródła i poprawne odpowiedniki tych form.

Szczegóły: [Sygnały](docs/linter.md#sygnały).

## [1.17.216] - 2026-12-22

### Added
- `PODWOJNE-SLOWO` wykrywa też powtórzoną grupę 2–4 wyrazów, np. „w sprawie w sprawie” i „umowy najmu umowy najmu”, także na złamaniu wiersza.

### Fixed
- `PODWOJNE-SLOWO` nie łączy już takich samych słów z sąsiednich kolumn tabeli skopiowanej z PDF. Pomija też nazwy gatunków, np. „(Bison bison)”, nazwy własne, np. „Bora Bora”, i naśladowanie dźwięków, np. „la la la”.

Szczegóły: [Spójność jednego dokumentu](docs/linter.md#spójność-jednego-dokumentu).

## [1.17.215] - 2026-12-22

### Fixed
- `RJP-OBIEKT` obejmuje wszystkie rodzaje obiektów z zasad RJP, np. „cmentarz Rakowicki”, „kopiec Kościuszki”, „kościół Mariacki”, „pałac Staszica” i „zamek Ujazdowski”. Rozpoznaje też „na moście Poniatowskiego”, „aleje Jerozolimskie” i „rondo im. Kresowiaków”.
- `RJP-OBIEKT` nie bierze już angielskiego „most” za nazwę mostu, np. w „most Polish examples”.

Szczegóły: [Sygnały](docs/linter.md#sygnały).

## [1.17.214] - 2026-12-22

### Fixed
- `KONTRAST-binarny` nie zgłasza już zdań „To nie jest to samo” i „Jeśli to nie pomoże, to zadzwoń”. Nie łączy też „nie tylko” z „ale” w następnym zdaniu.
- `KONTRAST-binarny` rozpoznaje „To nie jest koszt, to inwestycja”, zapis z pauzą „To nie koszt – to inwestycja” oraz „Nie chodzi o cenę, chodzi o jakość”.
- `MANIERA-bielika` zgłasza „świadczy o” tylko w dopowiedzeniu, np. „Sprzedaż wzrosła, co świadczy o sile marki”. Zwykłe „wynik świadczy o…” przechodzi bez sygnału.

Szczegóły: [Sygnały stylu](docs/linter.md#sygnały-stylu).

## [1.17.213] - 2026-12-22

### Fixed
- `PERYFRAZA-analityczna` nie podpowiada już skrótu przy „udzielić”, gdy nie ma krótszego czasownika o tym samym znaczeniu, np. „udzielić kredytu”, „udzielić pracownikowi urlopu” i „udzielić zamówienia”. Przy informacji, odpowiedzi, pomocy i zgodzie sygnał zostaje.

Szczegóły: [Peryfrazy](docs/linter.md#peryfrazy).

## [1.17.212] - 2026-12-22

### Fixed
- `PRZYMIOTNIK-wata` nie zgłasza już przymiotnika w nazwie własnej, np. „Fundusze Europejskie dla Nowoczesnej Gospodarki” i „Kompleksowa Lista Ewaluacji Językowych (KLEJ)”. Przy „Naszej Innowacyjnej Platformie” sygnał zostaje.
- `PRZYMIOTNIK-wata` pomija terminy, np. „sztuka nowoczesna”, „umowa kompleksowa” i „partnerstwo innowacyjne”. Przy „kompleksowej umowie” sygnał zostaje.

Szczegóły: [Sygnały stylu](docs/linter.md#sygnały-stylu).

## [1.17.211] - 2026-12-22

### Fixed
- `KALKA/wata` nie zgłasza już „na poziomie” przy poziomie znajomości języka, np. „na poziomie B1”, ani przy nazwie poziomu egzaminu, np. „matura na poziomie rozszerzonym”. Przed wartością, np. „na poziomie 8%”, sygnał zostaje.
- `KALKA/wata` pomija dedykację utworu lub książki konkretnej osobie, np. „Księga dedykowana Jerzemu Święchowi”. Przy „książce dedykowanej rodzicom” sygnał zostaje.

Szczegóły: [Ochrona nazw i dosłowne użycia](docs/slownik.md#skan-stylu-ochrona-nazw-i-dosłowne-użycia).

## [1.17.210] - 2026-12-22

### Fixed
- `PERYFRAZA-analityczna` nie podpowiada już skrótu, gdy „przeprowadzić” łączy się z nazwą procedury lub wydarzenia, np. „przeprowadzić egzamin”, „przeprowadzenie mediacji” i „czynności sprawdzające przeprowadza się”. Przy analizie, ocenie, kontroli i aktualizacji sygnał zostaje.

Szczegóły: [Peryfrazy](docs/linter.md#peryfrazy).

## [1.17.209] - 2026-12-22

### Fixed
- `EM-DASH` i `EN-DASH-jako-mysl` nie zgłaszają już kreski, która otwiera wypowiedź w dialogu lub punkt wyliczenia, ani numeru strony, np. „– 7 –”.
- `EN-DASH-jako-mysl` pomija zakresy i pary nazw bez odstępów, np. „A–E”, „Kraków–Łódź” i „maj–lipiec”.
- `EN-DASH-jako-mysl` wykrywa myślnik na początku i na końcu wiersza w złamanym zdaniu.

Szczegóły: [Znaki i układ tekstu](docs/linter.md#znaki-i-układ-tekstu).

## [1.17.208] - 2026-12-22

### Fixed
- `POWTORZONY-POCZATEK` i `POWTORZENIE-AKAPIT` nie porównują już podpisów, np. „Tabela 2. …”, nagłówków z numerem, np. „2.3.1. …”, ani powtarzanych nagłówków stron, w których zmienia się tylko numer.
- `PODWOJNE-SLOWO` nie zgłasza już oznaczeń „I i II” oraz „H i I” ani skrótów w liczbie mnogiej, np. „mjr mjr Nowak i Kowalczyk”.

Szczegóły: [Spójność jednego dokumentu](docs/linter.md#spójność-jednego-dokumentu).

## [1.17.207] - 2026-12-22

### Added
- Sygnał `ZNACZNIK-CZATU` wskazuje zapis skopiowany z okna czatu, np. `oaicite`, `turn0search0`, `[cite: 2]` lub `utm_source=chatgpt.com`. Działa we wszystkich trybach.
- `ARTEFAKT-asystenta` wykrywa też „Daj znać, jeśli chcesz…”, „Jeśli chcesz, mogę…”, „Czy chcesz, żebym…”, „Jako model językowy nie mam…” oraz „Jasne!” i „Oczywiście!” na początku pliku.

### Fixed
- `ARTEFAKT-asystenta` nie zgłasza już każdego „Oto”, np. „Oto cztery poziomy ryzyka”, ani „masz rację” w dialogu.

Szczegóły: [Pozostałości po rozmowie z modelem](docs/linter.md#pozostałości-po-rozmowie-z-modelem).

## [1.17.206] - 2026-12-22

### Fixed
- `TITLE-CASE-naglowek` nie zgłasza już nagłówków z jedną nazwą własną, np. „Dokumenty Word”, „Pisma i znaki Unicode” lub „Redaktor 1.2.0 • Naturalna polszczyzna”. Pomija też zwroty Pan, Pani i Państwo oraz nazwy, które mają wielką literę w treści.
- Sygnał nadal obejmuje nagłówki z wielkimi literami w kolejnych słowach oraz krótkie, takie jak „Nasza Oferta” i „Jak Czytać”.

Szczegóły: [Sygnały stylu](docs/linter.md#sygnały-stylu).

## [1.17.205] - 2026-12-22

### Added
- Sygnał `CUDZYSLOW-MIESZANY` wskazuje parę złożoną z różnych znaków: „oferta", "oferta”, ”oferta” lub ,,oferta''. Działa we wszystkich trybach, bo to błąd zapisu, a nie preferencja.

### Fixed
- Taka para nie daje już dwóch mylących sygnałów `NIEDOMKNIETY-CUDZYSLOW` i `CUDZYSLOW-ang`. Linter pomija jej treść tak samo jak w innych cytatach.
- Porównanie dwóch wersji nie zgłasza `CYTAT`, gdy redakcja poprawiła tylko znaki, np. „Zapisz zmiany" na „Zapisz zmiany”. Zgłasza za to zmianę treści między takimi znakami.
- Znak cala w cytacie, np. „Monitor 27" z matrycą”, nie zamyka cytatu.

Szczegóły: [Znaki i układ tekstu](docs/linter.md#znaki-i-układ-tekstu).

## [1.17.204] - 2026-12-22

### Fixed
- `ZDANIE-za-dlugie` nie łączy już w jedno zdanie nagłówka z akapitem, kolejnych akapitów bez kropki, punktów listy ani komórek tabeli. To samo dotyczy `DLUGIE-WTRACENIE` i `CIAG-DOPELNIACZY`.
- Sygnał w punkcie listy, nagłówku i komórce wskazuje pierwsze słowo zdania, a nie znak `-`, `#` lub `|`.
- `DLUGIE-WTRACENIE` wykrywa też wtrącenie po krótkim początku zdania w punkcie listy: „- Umowa, która obejmuje…, wygasa jutro.”
- Liczba zdań w metrykach pomija nagłówki, numery punktów i etykiety komórek.

Szczegóły: [Sygnały stylu](docs/linter.md#sygnały-stylu).

## [1.17.203] - 2026-12-22

### Added
- Indeks w dokumentacji zawiera wszystkie 130 sygnałów lintera i porównania. Doszły 42 wiersze oraz opisy z przykładami: sygnały stylu i progi długości zdania, konflikty w jednym dokumencie, słownik, tabele, spójniki, wyjątki, odesłania i cytaty.
- Test `docs.test.mjs` pilnuje, aby każdy sygnał z kodu miał wiersz w indeksie, odnośniki prowadziły do sekcji z jego opisem, a przykłady z tabel dawały wynik podany w dokumentacji.

### Fixed
- Indeks jest ułożony alfabetycznie, a wiersze `PROCENT`, `PRZEDMIOT` i `WARUNEK` prowadzą do sekcji, które opisują te sygnały.

Działanie skryptów się nie zmieniło.

## [1.17.202] - 2026-12-22

### Added
- Odwrócona kolejność przy „po”, „zanim” i „gdy” daje `RELACJA-CZASU` także po zmianie rzeczownika na czasownik: „Po podpisaniu umowy zapłać zaliczkę.” → „Zanim podpiszesz umowę, zapłać zaliczkę.”
- Zapowiedź zamiast zastrzeżonej możliwości daje `MODALNOSC`: „Organizator zastrzega sobie prawo do zmiany programu.” → „Organizator zmieni program.”
- Zamiana osób przy „zastrzega sobie prawo” daje `ROLE`, a zamiana celu z poleceniem `TRESC-WARUNKU`: „Aby odzyskać dostęp, usuń konto.” → „Aby usunąć konto, odzyskaj dostęp.”

### Fixed
- Uproszczenie zwrotu urzędowego nie daje już zbędnego alarmu, gdy sens jest ten sam: „termin składania wniosków upływa 30 września” i „wnioski można składać do 30 września”, „w razie pytań” i „masz pytania?”, „w celu uzyskania zwrotu” i „jeśli chcesz dostać zwrot”, „nie może być krótsze niż 12 znaków” i „musi mieć co najmniej 12 znaków”.
- Tabela sygnałów w dokumentacji zawiera `TRESC-WARUNKU`.

Szczegóły: [Zwroty urzędowe i ich proste odpowiedniki](docs/porownanie.md#zwroty-urzędowe-i-ich-proste-odpowiedniki).

Wszystkie 274 nowe pary kontrolne dają oczekiwany wynik, a w poprzedniej wersji dawały go 194. Sonda na 14077 parach pokazuje 474 niezgodności zamiast 750 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych nie zgubił żadnego alarmu.

## [1.17.201] - 2026-12-22

### Added
- `PRZECIWIENSTWO` obejmuje zmiany, w których o sensie decyduje przyimek albo krótki zwrot: „na czczo” → „po śniadaniu”, „do arkusza” → „z arkusza”, „na parterze” → „na piętrze”, „jedno: kawę albo herbatę” → „kawę i herbatę”.
- Nowe pary przeciwieństw: „imienny” i „na okaziciela”, „jednorazowa” i „cykliczna”, „nośna” i „działowa”, „jadalny” i „trujący”, „nowy” i „używany” oraz postać papierowa, elektroniczna i odręczna.
- „Zawiera gluten” → „bezglutenowy” daje `PRZECIWIENSTWO`.

### Fixed
- Ten sam warunek w innej postaci nie daje już zbędnego alarmu: „chyba że odwołasz” i „jeśli nie odwołasz”, „Bez biletu nie wejdziesz.” i „Wejdziesz tylko z biletem.”, „Nie wydamy paczki, chyba że pokażesz dowód.” i „Wydamy paczkę tylko wtedy, gdy pokażesz dowód.”
- „Nie zawiera cukru” i „jest bez cukru” przechodzą bez alarmu. „Nie zawiera glutenu” → „bezglutenowy” zostaje do sprawdzenia, bo oznaczenie dopuszcza małą ilość składnika.

Szczegóły: [Chyba że, bez i tylko z](docs/porownanie.md#chyba-że-bez-i-tylko-z), [Przeciwieństwa](docs/porownanie.md#przeciwieństwa).

Wszystkie 226 nowych par kontrolnych daje oczekiwany wynik, a w poprzedniej wersji dawały go 152. Sonda na 13299 parach pokazuje 512 niezgodności zamiast 590 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał różnic.

## [1.17.200] - 2026-12-22

### Added
- Audyt sprawdza kolejność dwóch czynności. „Zadzwoń, zanim przyjdziesz.” → „Przyjdź, zanim zadzwonisz.” i „Zapłać po odebraniu towaru.” → „Odbierz towar po zapłaceniu.” dają `RELACJA-CZASU`, także w serii podobnych zdań.
- Zamiana ról w stronie biernej i przy „od” daje `ROLE`: „Klient został oszukany przez sprzedawcę.” → „Klient oszukał sprzedawcę.”, „Pożyczyłem książkę od siostry.” → „Pożyczyłem książkę siostrze.”
- Inna krotność albo część daje `LICZBA`: „podwoiła” → „potroiła”, „o ćwierć” → „do ćwierci”.
- `PRZECIWIENSTWO` obejmuje odwrócone porównanie („Plan A działa szybciej niż plan B.” → „Plan B działa szybciej niż plan A.”), „za” → „przed” przy miejscu, „kupiła od” → „sprzedała” oraz warunki opłaty („wliczono w cenę” → „doliczono do ceny”).

### Fixed
- Ten sam sens nie daje już zbędnego alarmu: „o połowę” i „o 50%”, „co drugi” i „połowa”, „podwoiły się” i „wzrosły dwukrotnie”, „Adam jest starszy od Ewy.” i „Ewa jest młodsza od Adama.”, „Gmina sprzedała działkę spółce.” i „Spółka kupiła działkę od gminy.”

Szczegóły: [porownanie.md](docs/porownanie.md#kolejność-czynności), [czynnosci.md](docs/czynnosci.md#zamiana-ról-i-wykonawca).

## [1.17.199] - 2026-12-22

### Fixed
- Czasownik, który sam przeczy, jest porównywany z czynnością. „Odmówił podpisania umowy.” → „Podpisał umowę.”, „Zapomniał wysłać fakturę.” → „Wysłał fakturę.” i „Przestał palić.” → „Pali.” dają `NEGACJA`. Wcześniej takie zmiany przechodziły bez sygnału.
- Ten sam sens nie daje już zbędnego alarmu: „Odmówił podpisania umowy.” → „Nie podpisał umowy.”, „Nie zapomnij zabrać dowodu.” → „Zabierz dowód.”, „Nie przerywaj leczenia.” → „Kontynuuj leczenie.”, „Sprawa nie jest zakończona.” → „Sprawa trwa.” i „nadal nie działa” → „wciąż nie działa”.
- „Zapobiega korozji” → „powoduje korozję” i „hamuje” → „przyspiesza” dają `PRZECIWIENSTWO`, a „Kontynuuj leczenie” → „Przerwij leczenie” i „Wznów” → „Zakończ” dają `CZAS`.

Szczegóły: [porownanie.md](docs/porownanie.md#czasownik-który-sam-przeczy).

Z 251 nowych par kontrolnych 238 jest zgodnych, a w poprzedniej wersji było ich 79. Sonda na 12586 parach daje 513 niezgodności zamiast 677 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych pokazał dwie różnice, obie to poprawna dodatkowa `NEGACJA` przy dopisanym lub usuniętym „nie”.

## [1.17.198] - 2026-12-22

### Added
- Sygnał `PRZYCZYNA`: „Zamknęliśmy sklep, bo brakowało towaru.” → „Zamknęliśmy sklep, więc brakowało towaru.” i „Klient zrezygnował, bo cena wzrosła.” → „Cena wzrosła, bo klient zrezygnował.” Audyt zgłasza też związek, który zniknął („bo” → „a”) albo doszedł („i” → „więc”). Wcześniej takie zmiany przechodziły bez sygnału.
- Zdania z dwoma spójnikami przyczyny i „bo” łączące dwa osobne zdania sprawdź samodzielnie.

### Fixed
- „Z powodu deszczu” → „niezależnie od deszczu” daje `PRZECIWIENSTWO`.
- „X, bo Y”, „Ponieważ Y, X”, „Y, więc X” i „Y. Dlatego X” nadal przechodzą bez alarmu.

Szczegóły: [porownanie.md](docs/porownanie.md#przyczyna-i-skutek).

Ze 172 nowych par kontrolnych 169 jest zgodnych, a w poprzedniej wersji było ich 108. Sonda na 12335 parach daje 505 niezgodności zamiast 641 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał różnic. Jeden wcześniejszy test uznawał zamianę przyczyny ze skutkiem za poprawną. Teraz wymaga sygnału `PRZYCZYNA`.

## [1.17.197] - 2026-12-22

### Fixed
- Usunięte lub dopisane słowo stopnia daje sygnał: „Dokument jest prawie gotowy.” → „Dokument jest gotowy.” i „Omal nie spadł z drabiny.” → „Spadł z drabiny.” `GRANICA`, a „Droga jest częściowo zamknięta.” → „Droga jest zamknięta.” `ZAKRES`. Wcześniej takie zmiany przechodziły bez sygnału.
- Ten sam sens innymi słowami nie daje już zbędnego alarmu: „Żaden wniosek nie wpłynął.” → „Nie wpłynął żaden wniosek.”, „za każdym razem” → „zawsze”, „więcej niż połowa” → „większość”, „obydwie” → „obie” i „oprócz niedziel” → „z wyjątkiem niedziel” na drugim końcu zdania.
- „Każdy uczeń” → „wszyscy uczniowie” i „część klientów” → „niektórzy klienci” raport pokazuje jako możliwą parafrazę. Przy liczbie („każdy dostanie 100 zł”) zostaje `ZAKRES`.
- `ZRODLO` rozpoznaje więcej instytucji i funkcji, m.in. gminę, starostę, wojewodę, sanepid, szkołę, Sejm i Senat.
- Zamianę przyczyny ze skutkiem, np. „bo brakowało towaru” → „więc brakowało towaru”, sprawdź samodzielnie.

Szczegóły: [porownanie.md](docs/porownanie.md#stopień-cechy-i-czynności).

Z 222 nowych par kontrolnych 220 jest zgodnych, a w poprzedniej wersji było ich 141. Sonda na 11751 parach daje 499 niezgodności zamiast 580 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych pokazał sześć nowych sygnałów, wszystkie w zdaniach zepsutych przez dopisanie „nie” i obok poprawnego sygnału `NEGACJA`.

## [1.17.196] - 2026-12-22

### Fixed
- Zmiana etapu czynności daje `CZAS`: „Nabór trwa.” → „Nabór się zakończył.”, „Negocjacje wznowiono.” → „Negocjacje zerwano.” i „Sklep nadal przyjmuje zwroty.” → „Sklep przestał przyjmować zwroty.”. Wcześniej wiele takich zmian przechodziło bez sygnału.
- `CZAS` dają też zamiany „już” na „jeszcze” i „wkrótce” na „kiedyś”: „Nabór już trwa.” → „Nabór jeszcze trwa.”, „Wkrótce otworzymy sklep.” → „Kiedyś otworzymy sklep.”.
- „Na razie sklep jest zamknięty.” → „Na stałe sklep jest zamknięty.” daje `TRWALOSC`.
- Zdania, w których zmieniły się dwa etapy naraz, sprawdź samodzielnie.

Szczegóły: [porownanie.md](docs/porownanie.md).

Ze 198 nowych par kontrolnych 182 są zgodne. Pozostałe 16 nie zgadzało się już w poprzedniej wersji. Sonda na 11520 parach daje 499 niezgodności zamiast 552 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał różnic.

## [1.17.195] - 2026-12-22

### Fixed
- Zmiana obowiązku na możliwość daje `MODALNOSC` także w czasie przeszłym, przyszłym i w trybie przypuszczającym: „Klient musiał podpisać umowę.” → „Klient mógł podpisać umowę.” i „Nie musieli czekać.” → „Nie mogli czekać.”. Wcześniej część takich zmian przechodziła bez sygnału.
- Ta sama siła innymi słowami nie daje już zbędnego alarmu: „Musieliśmy czekać.” → „Trzeba było czekać.”, „Nie musiał tego robić.” → „Mógł tego nie robić.” i „Mógłbyś zamknąć okno?” → „Czy możesz zamknąć okno?”.
- „Zapłać do dziś.” → „Zapłać dziś.”, „Promocja trwa od dziś.” → „Promocja trwa dziś.” i „Dotąd sklep był czynny.” → „Odtąd sklep był czynny.” dają `GRANICA`. „Zapłać do dziś.” → „Zapłać najpóźniej dziś.” przechodzi bez alarmu.
- Zamiany obowiązku na wykonanie, np. „Musiał zapłacić.” → „Zapłacił.”, sprawdź samodzielnie.

Szczegóły: [porownanie.md](docs/porownanie.md).

Ze 157 nowych par kontrolnych 154 są zgodne. Pozostałe trzy to znane wcześniej zbędne alarmy przy zmianie kolejności części zdania. Sonda na 11322 parach daje 487 niezgodności zamiast 543 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych pokazał dwa nowe sygnały, oba poprawne: „Mogłem tam pójść” → „Mogłem tam nie pójść” i odwrotnie.

## [1.17.194] - 2026-12-22

### Fixed
- Okres bez liczby i z liczbą nie daje już zbędnej `MIARA`, gdy długość, związek czasu i reszta zdania się zgadzają: „Wróć po tygodniu.” → „Wróć po 7 dniach.”, „Umowa na rok.” → „Umowa na 12 miesięcy.” i „w ciągu 24 godzin” → „w ciągu doby”.
- Okres bez liczby, który zniknął albo doszedł, daje `MIARA`: „Zapłać w ciągu tygodnia.” → „Zapłać.” i „Umowa na rok.” → „Umowa.”. Wcześniej taka zmiana przechodziła bez sygnału.
- Miesiąc i 30 dni, rok i 365 dni, dzień i 24 godziny oraz „w ciągu kwartału” i „w ciągu 3 miesięcy” nadal dają `MIARA`. Zniknięcie okresu z przymiotnikiem, np. „przez rok szkolny”, sprawdź samodzielnie.

Szczegóły: [porownanie.md](docs/porownanie.md).

Ze 127 nowych par kontrolnych 125 jest zgodnych. Pozostałe dwie to znane wcześniej zbędne alarmy: „po roku” → „rok później” i „po upływie roku” → „gdy minie rok”. Sonda na 11162 parach daje 487 niezgodności zamiast 545 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.193] - 2026-12-22

### Fixed
- Zamiana „przez” na „w ciągu” przy czynności, która trwa cały okres, daje `RELACJA-CZASU`: „Lek stosuj przez 30 dni.” → „Lek stosuj w ciągu 30 dni.” i „Dokumenty przechowujemy przez 5 lat.” → „Dokumenty przechowujemy w ciągu 5 lat.”. Wcześniej przechodziła bez sygnału. Dotyczy to stosowania, zażywania, przechowywania, trzymania, gotowania, noszenia i przyjmowania leków.
- „Ofertę można złożyć przez 30 dni.” → „w ciągu 30 dni” nadal nie daje sygnału, tak samo jak zakaz, zgoda i warunki sprzedaży. Taką parę sprawdź samodzielnie.
- „Zwrot przyjmujemy przez rok.” → „Zwrot przyjmujemy w ciągu roku.” nie daje już zbędnej `MIARA`. „Lek działa przez dobę.” → „Lek działa po dobie.” daje jeden sygnał zamiast dwóch.

Szczegóły: [porownanie.md](docs/porownanie.md).

Z 81 nowych par kontrolnych 80 jest zgodnych. Pozostała to znany wcześniej zbędny alarm: „przechowuj przez rok” → „przechowuj rok”. Sonda na 11035 parach daje 493 niezgodności zamiast 520 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.192] - 2026-12-22

### Fixed
- „Jak dotąd”, „dotąd”, „do tej pory” i „dotychczas” możesz zamieniać bez alarmu: „Jak dotąd nie było skarg.” → „Do tej pory nie było skarg.”. Wcześniej taka zamiana dawała zbędny sygnał.
- „Do dziś” działa tak samo przy przeczeniu i czasie przeszłym: „Do dziś nie otrzymałem odpowiedzi.” → „Do tej pory nie otrzymałem odpowiedzi.”. W „Raport trzeba oddać do dziś.” i „Do dziś miał oddać raport.” to termin, więc zmiana nadal daje `TERMIN`. „Mieszaj dotąd, aż zgęstnieje.” zostaje bez zmian.

Szczegóły: [porownanie.md](docs/porownanie.md#uproszczone-zwroty).

Z 52 nowych par kontrolnych 46 jest zgodnych (poprzednia wersja myliła się w 16). Cztery z sześciu pozostałych to nadal ciche zmiany, na przykład „Dotąd nie płaciliśmy.” → „Odtąd nie płacimy.” i „Zapłać do dziś.” → „Zapłać dziś.”, a dwie to znane wcześniej zbędne alarmy. Sonda na 10954 parach daje 496 niezgodności zamiast 507 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.191] - 2026-12-22

### Fixed
- Zmiana „obecnie” na „wkrótce” daje `CZAS`: „Obecnie sklep jest zamknięty.” → „Wkrótce sklep będzie zamknięty.”, „Obecnie trwa nabór.” → „Wkrótce rozpocznie się nabór.” i „Usługa jest dostępna.” → „Usługa będzie wkrótce dostępna.”. Wcześniej przechodziła bez sygnału. Tak samo działają „teraz”, „aktualnie” i „w tej chwili” wobec „niebawem”, „niedługo” i „w najbliższym czasie”.
- „Obecnie” i „teraz” oraz „wkrótce” i „niebawem” możesz zamieniać bez alarmu. „Wkrótce po otwarciu” i „Obecnie przygotowujemy aplikację.” → „Wkrótce udostępnimy aplikację.” nie dają tego sygnału. „Wkrótce” → „kiedyś” sprawdź samodzielnie.

Szczegóły: [porownanie.md](docs/porownanie.md#czas-zdania).

Z 89 nowych par kontrolnych 82 są zgodne (poprzednia wersja myliła się w 33). Dwie z siedmiu pozostałych to nadal ciche zmiany („wkrótce” → „kiedyś”, „Nabór trwa.” → „Nabór wkrótce ruszy.”), a pięć to znane wcześniej zbędne alarmy. Sonda na 10902 parach daje 491 niezgodności zamiast 518 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.190] - 2026-12-22

### Added
- Zasady podziału na akapity: kiedy zacząć nowy akapit, kiedy podzielić długi blok, co zostawić razem i kiedy połączyć krótkie akapity. Podstawą jest standard prostego języka („jeden akapit = jeden wątek”). W tekście prasowym akapit niesie zwykle jedną informację ze szczegółem i źródłem. W umowach i aktach prawnych podział na ustępy zostaje bez zmian. Szczegóły: [anty-ai.md](references/anty-ai.md#7b-budowa-tekstu) i [rejestr.md](references/rejestr.md#teksty-informacyjne-i-prasowe).

### Fixed
- Zgubione „nawet” daje `WARUNEK`: „Zapłać nawet w razie sporu.” → „Zapłać w razie sporu.” i „Zapłać nawet wtedy, gdy nie dostaniesz faktury.” → „Zapłać wtedy, gdy nie dostaniesz faktury.”. „Nawet wtedy, gdy”, „nawet gdy” i „nawet jeśli” możesz zamieniać bez alarmu.
- Zgubione „pewnie” daje `MODALNOSC`, gdy znaczy domysł: „On się pewnie spóźni.” → „On się spóźni.”. „Trzymaj kierownicę pewnie” i „Pewnie, że przyjdę” nie dają tego sygnału.
- „Przepis stosuje się do 2026 r.” → „Przepis stosuje się od 2026 r.” daje `GRANICA`. Wcześniej przechodziło bez sygnału. „Dane odnoszą się do 2024 roku” wskazuje temat, więc nie jest granicą.

Szczegóły: [porownanie.md](docs/porownanie.md#nawet-jeśli) i [porownanie.md](docs/porownanie.md#domysł-i-pewność).

Z 45 nowych par kontrolnych 41 jest zgodnych (poprzednia wersja myliła się w 16). Cztery pozostałe to znane wcześniej zbędne alarmy przy „bez trudu” i „choćby”. Sonda na 10813 parach daje 485 niezgodności zamiast 507 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych nie zgubił żadnego sygnału.

## [1.17.189] - 2026-12-20

### Fixed
- Więcej umów, zamówień, wyborów i poleceń daje `PRZECIWIENSTWO`: „Najemca podpisał umowę.” → „Najemca wypowiedział umowę.”, „Spółka zawiera umowę z bankiem.” → „Spółka rozwiązuje umowę z bankiem.”, „Umowa została wypowiedziana w marcu.” → „Umowa została podpisana w marcu.”, „Klient zamówił towar.” → „Klient zwrócił towar.”, „Komisja wybrała ofertę.” → „Komisja odrzuciła ofertę.” i „Pamiętaj o kluczach.” → „Zapomnij o kluczach.”. Wcześniej przechodziły bez sygnału. „Prezydent podpisał ustawę.” → „Prezydent zawetował ustawę.” i „Opłatę zwracamy.” → „Opłatę pobieramy.” działają jak dotąd.
- „Zawarł” i „podpisał” umowę, „wybrała” i „przyjęła” ofertę oraz „Nie zapomnij” i „Pamiętaj” możesz zamieniać bez alarmu. „Wypowiedział się o umowie”, „wypowiedź”, „Produkt zawiera mleko” i „zamawiający” nie dają tego sygnału. „Nie pamiętam hasła.” → „Zapomniałem hasła.” nadal daje `NEGACJA`, bo zniknęło przeczenie.

Szczegóły: [porownanie.md](docs/porownanie.md#przeciwieństwa).

Z 58 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 20). Sonda na 10748 parach daje 484 niezgodności zamiast 493 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych (52826 zdań) nie pokazał zmian.

## [1.17.188] - 2026-12-20

### Fixed
- Więcej uprawnień i zapisów daje `PRZECIWIENSTWO`: „Dostęp przyznano.” → „Dostęp odebrano.”, „Ucznia zapisano do szkoły.” → „Ucznia wypisano ze szkoły.”, „Zezwól na dostęp.” → „Zablokuj dostęp.” i „Pracownik awansował.” → „Pracownik został zdegradowany.”. Wcześniej przechodziły bez sygnału. „Zezwól” z „ó” jest teraz czytane tak samo jak „zezwolić”.
- „Laureat odebrał przyznaną nagrodę”, „Zapisz nazwisko” → „Wpisz nazwisko” i „Pracownik awansował” → „Pracownik został awansowany” nie dają alarmu. Czynne „odebrał” często znaczy odbiór, więc „Gmina przyznała dotację.” → „Gmina odebrała dotację.” nadal sprawdź samodzielnie.
- „Przyznał się do winy.” → „Przyznał, że jest winny.” nie daje już `ZRODLO`. Tak samo „Obawia się spadku cen.” → „Obawia się, że ceny spadną.”, „Zapewnił o wsparciu.” → „Zapewnił, że nas wesprze.” i podobne pary: mówiący i jego czasownik zostają w tekście. „Przyznał, że jest winny.” → „Jest winny.” nadal daje alarm.

Szczegóły: [porownanie.md](docs/porownanie.md#przeciwieństwa) i [porownanie.md](docs/porownanie.md#źródło-opinii).

Z 73 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 28). Sonda na 10719 parach daje 493 niezgodności zamiast 506 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych (52664 zdania) zgubił jeden sygnał `ZRODLO` w zdaniu z losowo przestawionym czasownikiem „mówią”, który został w zdaniu.

## [1.17.187] - 2026-12-20

### Fixed
- Więcej wyników i stanów daje `PRZECIWIENSTWO`: „Kandydat zdał egzamin.” → „Kandydat oblał egzamin.”, „Badanie wykazało obecność wirusa.” → „Badanie wykluczyło obecność wirusa.”, „Oficer został awansowany.” → „Oficer został zdegradowany.”, „Kod jest poprawny.” → „Kod jest błędny.”, „Produkcję wstrzymano.” → „Produkcję wznowiono.” i „Pacjent został przyjęty do szpitala.” → „Pacjent został wypisany ze szpitala.”. Wcześniej przechodziły bez sygnału.
- „Zaliczył” i „zdał”, „wykazała” i „stwierdziła”, „poprawny” i „prawidłowy” oraz „wstrzymano” i „zawieszono” możesz zamieniać bez alarmu. „Wpisz” → „Wypisz” nadal daje sygnał.
- „Sklep jest otwarty do piątku.” → „Sklep jest zamknięty od piątku.” i „Biuro jest zamknięte do poniedziałku.” → „Biuro jest otwarte od poniedziałku.” nie dają już `PRZECIWIENSTWO`. Przerwa kończy się wtedy, gdy wraca działanie, więc obie wersje wskazują tę samą chwilę. Przy tej samej granicy („zamknięte do poniedziałku” → „otwarte do poniedziałku”) alarm zostaje.

### Changed
- Zadanie `test` w CI ma jedną automatyczną powtórkę. V8 w Node 20 czasem pada w kompilatorze po zaliczeniu wszystkich podtestów pliku, przez co testy tagów v1.17.185 i v1.17.186 trzeba było ponawiać ręcznie. Prawdziwy błąd testu wywraca też powtórkę. Opis: [rozwoj.md](docs/rozwoj.md).

Szczegóły: [porownanie.md](docs/porownanie.md#przeciwieństwa).

Z 77 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 22). Sonda na 10682 parach daje 493 niezgodności zamiast 496 i nie dodaje żadnej nowej. Fuzz różnicowy na dokumentacji i materiałach badawczych (52498 zdań) nie pokazał zmian.

## [1.17.186] - 2026-12-20

### Fixed
- Więcej decyzji i stanów daje `PRZECIWIENSTWO`: „Sejm uchwalił ustawę.” → „Sejm odrzucił ustawę.”, „Sąd zastosował areszt.” → „Sąd uchylił areszt.”, „Zarzut został potwierdzony.” → „Zarzut został obalony.”, „Firma zyskała klienta.” → „Firma straciła klienta.”, „Sąd zarejestrował spółkę.” → „Sąd wykreślił spółkę.” i „Zarejestruj konto.” → „Usuń konto.”. Wcześniej przechodziły bez sygnału.
- Trwanie mocy stoi naprzeciw jej utraty: „Przepis zachowuje moc.” → „Przepis traci moc.” i „Decyzja pozostaje w mocy.” → „Decyzja traci moc.” dają `PRZECIWIENSTWO`. „Zachowuje moc” i „pozostaje w mocy”, „uchwalił” i „przyjął” oraz „straciła” i „utraciła” możesz zamieniać bez alarmu.

Szczegóły: [porownanie.md](docs/porownanie.md#przeciwieństwa).

Z 38 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 22). Sonda na 10664 parach daje tę samą listę 494 niezgodności co 1.17.185. Fuzz różnicowy na dokumentacji i materiałach badawczych (52073 zdania) nie pokazał zmian.

## [1.17.185] - 2026-12-20

### Fixed
- Wyrok i weto są przeciwieństwami: „Sąd skazał kierowcę.” → „Sąd uniewinnił kierowcę.”, „Oskarżona została skazana.” → „…uniewinniona.”, „Zapadł wyrok skazujący.” → „Zapadł wyrok uniewinniający.”, „Prezydent podpisał ustawę.” → „Prezydent zawetował ustawę.” i „Prezydent podpisze ustawę.” → „…zawetuje ustawę.” dają `PRZECIWIENSTWO`. Wcześniej przechodziły bez sygnału. „Skaza” jako wada („Na szkle widać skazę.” → „…rysę.”), zmiana szyku i strona bierna tej samej czynności nadal nie dają sygnału.

Szczegóły: [porownanie.md](docs/porownanie.md#przeciwieństwa).

Z 15 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 8). Sonda na 10648 parach daje tę samą listę 494 niezgodności co 1.17.184. Fuzz różnicowy na dokumentacji i materiałach badawczych (52073 zdania) nie pokazał zmian.

## [1.17.184] - 2026-12-20

### Fixed
- „Wydał” z nazwą pisma jest teraz wydaniem rozstrzygnięcia, a nie zgodą: „Wójt wydał decyzję.” → „Wójt uchylił decyzję.” i „Decyzję wydano w marcu.” → „Decyzję uchylono w marcu.” dają `DECYZJA`, „Sąd wydał postanowienie.” → „Sąd wydał wyrok.” daje `PRZEDMIOT`. Wcześniej przechodziły bez sygnału. „Podjął decyzję” i „wydał decyzję” liczą się jako to samo. Burmistrz i prezydent są organami decyzji („Burmistrz wydał decyzję.” → „Burmistrz uchylił decyzję.”). Szyk, forma bezosobowa i „wydało książkę” nadal nie dają sygnału.

Szczegóły: [porownanie.md](docs/porownanie.md#decyzje-i-zgody).

Z 20 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 10). Sonda na 10640 parach daje tę samą listę 494 niezgodności co 1.17.183. Fuzz różnicowy na dokumentacji i materiałach badawczych (52073 zdania) nie pokazał zmian.

## [1.17.183] - 2026-12-20

### Fixed
- Inny wykonawca w stronie biernej daje `PODMIOT`: „Plan został zatwierdzony przez wójta.” → „Plan został zatwierdzony przez starostę.”, „Dyrektor szkoły został odwołany przez burmistrza.” → „…przez radę.”, „Wniosek zostanie rozpatrzony przez komisję.” → „…przez zarząd.”, „Uchwała została przyjęta przez radę gminy.” → „…przez radę powiatu.” i „Plan zatwierdzony przez radę obowiązuje od maja.” → „Plan zatwierdzony przez wójta obowiązuje od maja.”. Zniknięcie wykonawcy („Plan został zatwierdzony przez wójta.” → „Plan został zatwierdzony.”) też daje `PODMIOT`, chyba że poprzednie zdanie nazywa tę samą rolę. Wcześniej te pary przechodziły bez sygnału. Zmiana strony przy tym samym wykonawcy („Plan zatwierdził wójt.”) nadal nie daje sygnału.
- Audyt zna powiat i województwo jako wykonawców: „Gmina zatwierdziła plan.” → „Powiat zatwierdził plan.” i „Szkoła jest prowadzona przez gminę.” → „…przez powiat.” dają `PODMIOT`.

Szczegóły: [czynnosci.md](docs/czynnosci.md#szyk-warunek-i-strona-bierna).

Z 41 nowych par kontrolnych z określonym wynikiem 40 jest zgodnych (poprzednia wersja myliła się w 14). Jedna to opisana granica: imiesłów bez słowa posiłkowego i bez wykonawcy („Plan zatwierdzony obowiązuje od maja.”) nie daje sygnału. W sondzie na 10632 parach lista niezgodnych jest taka sama jak w 1.17.182. Fuzz różnicowy na dokumentacji i materiałach badawczych (52073 zdania) nie pokazał zmian.

## [1.17.182] - 2026-12-20

### Fixed
- Inny wykonawca obok drugiej roli w dopełnieniu daje `PODMIOT`: „Burmistrz odwołał dyrektora szkoły.” → „Rada odwołała dyrektora szkoły.”, „Dyrektora szkoły odwołał burmistrz.” → „Dyrektora szkoły odwołała rada.” i „Starosta odwołał dyrektora szpitala.” → „Wojewoda odwołał dyrektora szpitala.”. Wcześniej przechodziły bez sygnału. Audyt zna też Sejm, Senat i wspólnotę jako wykonawców („Sejm uchwalił ustawę.” → „Senat uchwalił ustawę.”, „Spółdzielnia zatwierdziła regulamin.” → „Wspólnota zatwierdziła regulamin.”). Ten sam wykonawca po zmianie szyku, zamiana stron w umowie („Klient zawarł umowę z bankiem.” → „Bank zawarł umowę z klientem.”) i strona bierna tej samej czynności nadal nie dają sygnału.

Szczegóły: [czynnosci.md](docs/czynnosci.md#zamiana-ról-i-wykonawca).

Z 20 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 10). W sondzie na 10625 parach nie doszła żadna nowa niezgodność, a jedna ubyła („Policja zatrzymała sprawcę.” → „Prokurator zatrzymał sprawcę.” daje teraz `PODMIOT`); zostało 495 niezgodnych. Fuzz różnicowy na dokumentacji i materiałach badawczych (51927 zdań) nie pokazał zmian.

## [1.17.181] - 2026-12-20

### Fixed
- Zmiana wójta przy zatwierdzeniu daje `PODMIOT` zamiast ogólnego `STRONA`: „Wójt zatwierdził plan.” → „Starosta zatwierdził plan.”, „Na wniosek rady wójt zatwierdził plan.” → „Na wniosek rady starosta zatwierdził plan.”, „Wójt na wniosek rady zatwierdził plan.” → „Starosta na wniosek rady zatwierdził plan.” i „W imieniu gminy wójt zatwierdził plan.” → „W imieniu gminy starosta zatwierdził plan.”. Tak samo inne organy z listy decyzji bez form osobowych: „Klub zatwierdził regulamin.” → „Stowarzyszenie zatwierdziło regulamin.” i „Na wniosek komisji muzeum zatwierdziło regulamin.” → „…centrum zatwierdziło regulamin.” dają `PODMIOT`; wcześniej przechodziły bez sygnału. Szyk („Plan zatwierdził wójt.”) i przeniesienie wnioskodawcy na koniec zdania nadal nie dają sygnału.

Szczegóły: [czynnosci.md](docs/czynnosci.md#zamiana-ról-i-wykonawca).

Z 33 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 16). W sondzie na 10591 parach nie doszła żadna nowa niezgodność; zostało 495 niezgodnych, ta sama lista co w 1.17.180. Fuzz różnicowy na dokumentacji i materiałach badawczych (51863 zdania) nie pokazał zmian.

## [1.17.180] - 2026-12-20

### Added
- Sygnał `REPREZENTACJA`: działanie w czyimś imieniu. „W imieniu gminy wójt podpisał umowę.” → „Wójt podpisał umowę.”, → „W imieniu powiatu wójt podpisał umowę.” i → „Gmina podpisała umowę.” dają alarm. Czyta „w imieniu”, „w swoim imieniu”, „z upoważnienia”, „z ramienia”, „z pełnomocnictwa” i „w zastępstwie”. Zapis przeniesiony w zdaniu albo oddany innymi słowami („Wójt, reprezentując gminę, podpisał umowę.”) nie daje sygnału.

### Fixed
- Inny wnioskodawca w tym samym zapisie („Na wniosek rady wójt podpisał umowę.” → „Na wniosek zarządu wójt podpisał umowę.”) daje `WNIOSEK`. Wcześniej przechodził bez sygnału. Gdy zdanie opisał już inny sygnał (`STRONA`, `KONTEKST-ZDARZENIA`, `PODMIOT`), drugi nie powstaje.

Szczegóły: [porownanie.md](docs/porownanie.md#w-czyim-imieniu).

Z 15 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 7). Cztery znane luki z 1.17.179 („w imieniu gminy”) są teraz zgodne. Na 10567 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 495 niezgodnych, ta sama lista co w 1.17.178. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.179] - 2026-12-20

### Fixed
- Podstawa prawna i zwroty łączące nie zasłaniają już wykonawcy: „Na podstawie art. 18 ust. 2 pkt 4 ustawy rada przyjęła uchwałę.” → „Na podstawie art. 18 ust. 2 pkt 4 ustawy wójt przyjął uchwałę.”, „Rada przyjęła uchwałę na podstawie art. 18 ustawy.” → „Wójt przyjął uchwałę na podstawie art. 18 ustawy.”, „Na tej podstawie komisja odrzuciła wniosek.” → „Na tej podstawie zarząd odrzucił wniosek.” oraz zdania z „w związku z tym”, „w tej sprawie” i „w trybie pilnym” dają `PODMIOT`. Wcześniej przechodziły bez sygnału. Inny przepis nadal zgłasza `PRZEPIS`, a przeniesienie zwrotu na koniec zdania nie daje sygnału.
- „W imieniu gminy wójt podpisał umowę.” → „W imieniu gminy starosta podpisał umowę.” i „Na wniosek rady wójt podpisał umowę.” → „Na wniosek rady starosta podpisał umowę.” dają `PODMIOT` zamiast ogólnego `STRONA`.

Szczegóły: [czynnosci.md](docs/czynnosci.md#zamiana-ról-i-wykonawca).

Z 34 nowych par kontrolnych 30 jest zgodnych (poprzednia wersja: 22). Cztery pozostałe to zniknięcie lub zmiana „w imieniu gminy” („W imieniu gminy wójt podpisał umowę.” → „Wójt podpisał umowę.”), które nadal nie dają sygnału. Na 10533 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 495 niezgodnych, ta sama lista co w 1.17.178. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.178] - 2026-12-20

### Fixed
- Wnioskodawca i powtórzenie nie zasłaniają już wykonawcy: „Na wniosek wójta rada przyjęła plan.” → „Na wniosek wójta zarząd przyjął plan.”, „Rada przyjęła plan na wniosek wójta.” → „Zarząd przyjął plan na wniosek wójta.”, „Po raz drugi rada przyjęła plan.” → „Po raz drugi wójt przyjął plan.” i „Po raz kolejny komisja odrzuciła wniosek.” → „Po raz kolejny zarząd odrzucił wniosek.” dają `PODMIOT`. Wcześniej przechodziły bez sygnału. „Na wniosek rady gminy wójt przyjął plan.” → „Na wniosek rady gminy starosta przyjął plan.” daje `PODMIOT` zamiast ogólnego `STRONA`. Przeniesienie zwrotu („Rada przyjęła plan na wniosek wójta.”, „Rada po raz drugi przyjęła plan.”) nadal nie daje sygnału, a inny wnioskodawca zgłasza `STRONA`. Gdy wnioskodawca staje się wykonawcą („Komisja na wniosek prezesa zmieniła termin.” → „Prezes zmienił termin.”), zostaje `WNIOSEK`.

Szczegóły: [czynnosci.md](docs/czynnosci.md#zamiana-ról-i-wykonawca).

Z 20 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 7, a w 2 dawała ogólne `STRONA`). Na 10512 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 495 niezgodnych, ta sama lista co w 1.17.177. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.177] - 2026-12-20

### Fixed
- Zwroty z protokołów na początku zdania nie zasłaniają już wykonawcy: „Po dyskusji rada przyjęła plan.” → „Po dyskusji wójt przyjął plan.”, „Większością głosów rada przyjęła uchwałę.” → „Większością głosów zarząd przyjął uchwałę.”, „Po analizie komisja odrzuciła wniosek.” → „Po analizie zarząd odrzucił wniosek.” i „W głosowaniu rada przyjęła uchwałę.” → „W głosowaniu wójt przyjął uchwałę.” dają `PODMIOT`. Wcześniej przechodziły bez sygnału. Przeniesienie zwrotu („Rada przyjęła plan po dyskusji.”) nadal nie daje sygnału.
- Pełna data i słowa porządkujące zdarzenia też nie zasłaniają już wykonawcy: „5 marca rada przyjęła plan.” → „5 marca wójt przyjął plan.”, „Dnia 5 marca 2025 r. rada przyjęła plan.” → „Dnia 5 marca 2025 r. wójt przyjął plan.”, „Rada przyjęła plan 5 marca.” → „Wójt przyjął plan 5 marca.”, „Następnie rada przyjęła plan.” → „Następnie wójt przyjął plan.”, „Tego dnia komisja odrzuciła wniosek.” → „Tego dnia zarząd odrzucił wniosek.” i „Bez dyskusji rada przyjęła plan.” → „Bez dyskusji wójt przyjął plan.” dają `PODMIOT`. Wcześniej cyfry dnia wyłączały porównanie, a słowo na początku zdania je zasłaniało. Inny dzień nadal zgłasza `DATA`, a „Następnie rada odrzuciła plan.” daje `DECYZJA` jak zdanie bez „następnie”.

Szczegóły: [czynnosci.md](docs/czynnosci.md#zamiana-ról-i-wykonawca).

Z 77 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 39). Na 10435 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 495 niezgodnych, ta sama lista co w 1.17.176. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.176] - 2026-12-20

### Fixed
- Miesiąc i pora dnia na początku zdania nie zasłaniają już wykonawcy: „W marcu rada przyjęła plan.” → „W marcu wójt przyjął plan.”, „Rano komisja odrzuciła wniosek.” → „Rano zarząd odrzucił wniosek.” i „W listopadzie rada gminy uchwaliła budżet.” → „W listopadzie rada powiatu uchwaliła budżet.” dają `PODMIOT`. Wcześniej przechodziły bez sygnału. „W grudniu sąd oddalił skargę.” → „W grudniu wojewoda oddalił skargę.” daje `PODMIOT` zamiast ogólnego `STRONA`, tak jak bez miesiąca. Przeniesienie miesiąca („Rada przyjęła plan w marcu.”) nadal nie daje sygnału, a zmieniony miesiąc zgłasza `TERMIN`.
- Rok zapisany cyframi też nie zasłania już wykonawcy: „W 2025 r. rada przyjęła plan.” → „W 2025 r. wójt przyjął plan.”, „W 2024 roku komisja odrzuciła wniosek.” → „W 2024 roku zarząd odrzucił wniosek.”, „Rada przyjęła plan w 2025 r.” → „Wójt przyjął plan w 2025 r.” i „W marcu 2025 r. rada przyjęła plan.” → „W marcu 2025 r. wójt przyjął plan.” dają `PODMIOT`. Wcześniej cyfry w zdaniu wyłączały porównanie. Przeniesienie roku i zapis „r.” zamiast „roku” nadal nie dają sygnału, a inny rok zgłasza `LICZBA`.

Szczegóły: [czynnosci.md](docs/czynnosci.md#zamiana-ról-i-wykonawca).

Z 48 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 16). Na 10387 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 495 niezgodnych, ta sama lista co w 1.17.175. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.175] - 2026-12-20

### Fixed
- Inne dopowiedzenie przy tej samej roli to inny organ: „Rada gminy uchwaliła budżet.” → „Rada powiatu uchwaliła budżet.”, „Komisja rewizyjna odrzuciła wniosek.” → „Komisja przetargowa odrzuciła wniosek.” i „Zarząd spółki podpisał umowę.” → „Zarząd banku podpisał umowę.” dają `PODMIOT`, także gdy rola stoi na końcu zdania („Budżet uchwaliła rada gminy.”). Wcześniej przechodziły bez sygnału.
- Podpis i zatwierdzenie stosują tę samą regułę co decyzje: „Dyrektor szkoły podpisał świadectwo.” → „Dyrektor podpisał świadectwo.” nie daje już fałszywego `PODMIOT`, tak jak „Rada gminy” → „Rada”.

„Rada miasta”, „Rada miejska” i „Rada gminy” audyt traktuje jak jeden organ, tak samo „Zarząd firmy” i „Zarząd spółki”. Szczegóły: [czynnosci.md](docs/czynnosci.md#zamiana-ról-i-wykonawca).

Z 33 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 12). Na 10354 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 495 niezgodnych, ta sama lista co w 1.17.174. Jedno starsze oczekiwanie („Zarząd spółki zatwierdził plan.” → „Zarząd zatwierdził plan.” z sygnałem) poprawiono, bo przeczyło regule „Rada gminy” → „Rada” bez sygnału. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

### Changed
- Testy szybkości mierzą tempo procesora przy każdym odczycie zegara dwoma wzorcami (wyrażenia regularne i krótkie napisy), więc obciążony komputer nie przekracza już limitu 9 s. Szczegóły: [rozwoj.md](docs/rozwoj.md).

## [1.17.174] - 2026-12-20

### Fixed
- „Polska” i „Polską” na początku zdania są nazwą kraju: „Polska przyjęła ustawę.” → „Przyjęto ustawę.”, „Polską rządzi koalicja.” → „Rządzi koalicja.” i „Polska i Czechy podpisały umowę.” → „Czechy podpisały umowę.” dają `NAZWA`. Wcześniej filtr przymiotników („Krakowska firma”) odrzucał też nazwę kraju i usunięcie przechodziło bez sygnału. „Polska firma wygrała przetarg.” → „Firma wygrała przetarg.” też daje `NAZWA`, bo znika informacja o kraju. „Polska firma” → „polska firma”, „krajowa firma”, „firma z Polski” czy „RP” zostaje tą samą nazwą, a inne przymiotniki od nazw miejsc na początku zdania nadal nie są nazwą.

Szczegóły: [porownanie.md](docs/porownanie.md#nazwy-własne).

Z 41 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 8). Na 10313 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 495 niezgodnych z oczekiwaniem na 10354 parach, ta sama lista co w 1.17.173. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.173] - 2026-12-20

### Fixed
- Pospolite słowa na początku zdania nie dają już fałszywego `NAZWA`, gdy redakcja je usuwa lub zmienia: „Rada przyjęła uchwałę.” → „Przyjęto uchwałę.” (to nie „Radom”), „Tych danych używamy do rozliczeń.” → „Danych używamy do rozliczeń.” (nie „Tychy”), „Stan konta sprawdzisz w aplikacji.” → „Saldo sprawdzisz w aplikacji.” i „Stanowi to naruszenie umowy.” → „To naruszenie umowy.” (nie „Stanisław” ani „Stany Zjednoczone”), a także „Polach” (nie „Polska”). „Radom”, „Tychy”, „Stanisław” i „Rada Gminy” z wielkiej litery nadal są nazwami. „Stany Zjednoczone” ↔ „USA” i „Polacy” ↔ „Polska” to ta sama nazwa.
- Rola z dopowiedzeniem („Rada gminy”, „Zarząd spółki”, „Komisja rewizyjna”, „Rada nadzorcza”) liczy się jak sama rola: „Rada gminy uchwaliła budżet.” → „Wójt uchwalił budżet.” i „Komisja rewizyjna odrzuciła wniosek.” → „Zarząd odrzucił wniosek.” dają `PODMIOT`, a „Rada gminy przyjęła wniosek.” → „Rada gminy odrzuciła wniosek.” daje `DECYZJA`. Wcześniej dopowiedzenie blokowało porównanie, a pierwszy przykład łapał tylko fałszywy `NAZWA`. „Rada gminy” → „Rada” zostaje bez sygnału.

Zmiana samego dopowiedzenia („Rada gminy” → „Rada miasta”) zostaje poza audytem. Szczegóły: [czynnosci.md](docs/czynnosci.md#zamiana-ról-i-wykonawca), [porownanie.md](docs/porownanie.md#nazwy-własne).

Z 47 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 12). Na 10266 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 495 niezgodnych z oczekiwaniem na 10313 parach. Na 9938 słowach z dokumentacji i materiałów badawczych fałszywy `NAZWA` na początku zdania dawało 17 słów, teraz 7 (to rzeczywiste nazwy lub słowa obce). Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.172] - 2026-12-20

### Fixed
- Zbadanie pisma i rozstrzygnięcie to różne etapy: „Komisja zbadała wniosek.” → „Komisja odrzuciła wniosek.”, „Komisja oceniła projekt.” → „Komisja zatwierdziła projekt.” i „Wojewoda sprawdził decyzję.” → „Wojewoda uchylił decyzję.” dają `DECYZJA`. Wcześniej przechodziły bez sygnału. Ten sam etap obejmuje „rozpatrzył”, „rozpoznał”, „zbadał”, „przeanalizował”, „sprawdził”, „ocenił”, „omówił”, „przejrzał” i „zaopiniował”, też w formie niedokonanej i bezosobowej; zamiana między nimi nie daje sygnału. „Podjął uchwałę” znaczy to samo co „przyjął uchwałę”.
- Prokurator, prokuratura i policja są rolami: „Prokurator umorzył śledztwo.” → „Sąd umorzył śledztwo.” daje `PODMIOT` zamiast ogólnego `STRONA`, a „Prokurator wszczął śledztwo.” → „Policja wszczęła śledztwo.” daje `PODMIOT` zamiast braku sygnału.

Inna czynność poza decyzjami o piśmie („Klient zamówił towar.” → „Klient zwrócił towar.”) zostaje poza audytem. Szczegóły: [porownanie.md](docs/porownanie.md#decyzje-i-zgody).

Z 51 nowych par kontrolnych 48 jest zgodnych (poprzednia wersja myliła się w 19); trzy pozostałe to opisane granice: inna czynność poza decyzjami i zdanie z dwiema rolami naraz. Na 10215 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 495 niezgodnych z oczekiwaniem na 10266 parach. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.171] - 2026-12-20

### Fixed
- Rozstrzygnięcia sądu i organu („oddalił”, „uwzględnił”, „uchylił”, „zmienił”, „umorzył”, „zawiesił”, „unieważnił”) audyt porównuje jak przyjęcie i odrzucenie wniosku. „Sąd oddalił skargę.” → „Sąd odrzucił skargę.” i „Sąd umorzył postępowanie.” → „Sąd zawiesił postępowanie.” dają `DECYZJA`, a „Sąd oddalił skargę.” → „Sąd oddalił odwołanie.” i „Wojewoda uchylił decyzję.” → „Wojewoda uchylił uchwałę.” dają `PRZEDMIOT`. Wcześniej te zmiany przechodziły bez sygnału. Audyt zna skargę, odwołanie, apelację, zażalenie, powództwo, decyzję, postanowienie, wyrok, uchwałę, postępowanie, śledztwo, przetarg i konkurs.
- Inny wykonawca rozstrzygnięcia daje `PODMIOT` także po zmianie rodzaju czasownika: „Sąd umorzył postępowanie.” → „Komisja umorzyła postępowanie.”, „Zarząd unieważnił przetarg.” → „Komisja unieważniła przetarg.”.
- Przy czasowniku spoza list audyt porównuje wykonawcę w krótkim zdaniu w czasie przeszłym: „Komisja zbadała wniosek.” → „Zarząd zbadał wniosek.” i „Klient odebrał paczkę.” → „Sprzedawca odebrał paczkę.” dają `PODMIOT`. Szyk, końcówka rodzaju i bliskie określenia tej samej strony („Klient” → „Kupujący”, „Firma” → „Spółka”) nie dają sygnału.

Forma bezosobowa („Oddalono skargę.”), „tę skargę” i zdanie z wtrąceniem o inicjatorze nie dają `PRZEDMIOT`. Inna czynność przy czasowniku spoza list („zbadała” → „odrzuciła”) zostaje poza audytem. Szczegóły: [porownanie.md](docs/porownanie.md#decyzje-i-zgody), [czynnosci.md](docs/czynnosci.md#zamiana-ról-i-wykonawca).

Z 46 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 10). Na 10169 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 492 niezgodnych z oczekiwaniem na 10215 parach. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.170] - 2026-12-20

### Fixed
- Inny wykonawca tej samej decyzji o dokumencie daje teraz `PODMIOT`: „Komisja odrzuciła wniosek.” → „Zarząd odrzucił wniosek.”, „Komisja przyjęła raport.” → „Zarząd przyjął raport.”, „Komisja rozpatrzyła skargę.” → „Sąd rozpatrzył skargę.”. Wcześniej rola stała tylko w kontekście wpisu `DECYZJA`, więc oba zdania nie tworzyły pary i zmiana przechodziła bez sygnału. Dzień („w piątek”) i przysłówki „wczoraj”, „ponownie”, „jednogłośnie” nie przeszkadzają w porównaniu; zmieniony dzień nadal daje `TERMIN`, a inny wynik `DECYZJA`. Audyt zna też role „sąd”, „wojewoda” i „starosta”.

Forma bezosobowa („Odrzucono wniosek.”, „Skargę przyjęto.”) nie wskazuje wykonawcy, więc przejście na nią nie daje `PODMIOT`, tak jak dotąd. Szczegóły: [czynnosci.md](docs/czynnosci.md#zamiana-ról-i-wykonawca).

Z 36 nowych par kontrolnych wszystkie są zgodne (poprzednia wersja myliła się w 5). Na 10133 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 492 niezgodnych z oczekiwaniem na 10169 parach. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.169] - 2026-12-20

### Fixed
- Usunięty lub dodany wyjątek z „poza” daje teraz `WARUNEK`: „Zwrot obejmuje wszystko poza butami.” → „Zwrot obejmuje wszystko.”, „Biuro działa codziennie poza niedzielami.” → „Biuro działa codziennie.”. Wcześniej taka zmiana przechodziła bez sygnału. „Poza tym” w znaczeniu „ponadto” i „poza” z biernikiem („Dane wysyłamy poza Unię.”) nie są wyjątkiem.
- Po „poza tym, co” i „z wyjątkiem tego, co” audyt porównuje treść zdania względnego: „Zwracamy wszystko poza tym, co klient zużył.” → „…co klient kupił.” daje `WYJATEK`. Wcześniej wartością wyjątku był sam zaimek „tym” lub „tego”.
- „Poza butami” zamienione na „z wyjątkiem butów”, „oprócz butów” lub „z wyłączeniem butów” nie daje już fałszywego `WYJATEK`. Ta sama forma po tym samym przyimku nadal jest porównywana: „z wyjątkiem umowy” → „z wyjątkiem umów” daje `WYJATEK`.
- Zdanie względne po przecinku przeniesione w całości razem z wyrazem, który określa, nie daje fałszywego `KOLEJNOSC`: „Nie udostępniamy danych podmiotom, które działają poza UE.” → „Podmiotom, które działają poza UE, danych nie udostępniamy.”. Inne słowo w tym zdaniu i przeniesione „nie” nadal dają alarm.

Usunięte „poza biurem” też daje `WARUNEK`, bo skrypt nie odróżnia wyjątku od miejsca. Zdanie względne z drugim przecinkiem w środku zostaje poza regułą. Szczegóły: [porownanie.md](docs/porownanie.md#szyk-w-zdaniu).

Z 38 nowych par kontrolnych 37 jest zgodnych (poprzednia wersja myliła się w 21); 1 pozostała to opisana granica audytu. Na 10103 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 492 niezgodnych z oczekiwaniem na 10141 parach. Fuzz różnicowy na dokumentacji i materiałach badawczych nie zgubił żadnego alarmu; doszedł 1 `WARUNEK` po przeniesieniu fragmentu z „poza” w zdaniu. Testy przechodzą na Node 20, 22, 24 i 26.

## [1.17.168] - 2026-12-20

### Fixed
- Audyt zgłasza `ZAKRES-WYLICZENIA`, gdy warunek lub wyjątek w jednym zdaniu przechodzi między człony wyliczenia: „Zwrot obejmuje buty i kurtki, z wyjątkiem przecenionych.” → „Zwrot obejmuje buty, z wyjątkiem przecenionych, i kurtki.”, „Rabat dotyczy laptopów, jeśli zamówisz do piątku, i tabletów.” → „Jeśli zamówisz do piątku, rabat dotyczy laptopów i tabletów.”, „a) noclegi, b) wyżywienie, chyba że wybierzesz pakiet” → „a) noclegi, chyba że wybierzesz pakiet, b) wyżywienie”. Wcześniej zastrzeżenie, które zaczynało dotyczyć jednego członu albo całej listy, przechodziło bez sygnału. Reguła wymaga tych samych słów i zastrzeżenia wydzielonego przecinkami przed „i”, „oraz”, „lub”, „albo”, „ani” albo kolejnym oznaczeniem punktu. Przeniesienie między początkiem a końcem zdania, nawiasy zamiast przecinków i samo przesunięcie wtrącenia przed orzeczenie nie dają alarmu. Zmiana innego wyrazu w tym samym zdaniu („kurtki” → „czapki”) zostaje poza audytem. Szczegóły: [porownanie.md](docs/porownanie.md#zakres-wyliczenia).
- „Poza tym” w znaczeniu „ponadto” nie daje już fałszywego `WYJATEK` po przesunięciu w zdaniu: „Poza tym zwrot obejmuje kurtki.” → „Zwrot obejmuje poza tym kurtki.”. „Poza tym, co…” nadal jest wyjątkiem.

Z 16 nowych par kontrolnych 15 jest zgodnych (poprzednia wersja myliła się w 9); 1 pozostała to opisana granica audytu. Naprawione jest też 5 par z poprzedniej wersji, które opisywała jako granicę. Na wszystkich 10103 parach ubyło 13 niezgodności i nie doszła żadna nowa; zostało 491 niezgodnych z oczekiwaniem. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian. Testy przechodzą na Node 20, 22, 24 i 26.

## [1.17.167] - 2026-12-20

### Fixed
- Wyjątek z „oprócz”, „poza”, „z wyjątkiem” lub „z wyłączeniem” przeniesiony z początku zdania na koniec albo odwrotnie nie daje już fałszywego `WYJATEK` ani `KOLEJNOSC`: „Z wyjątkiem elektroniki ubezpieczenie obejmuje bagaż.” → „Ubezpieczenie obejmuje bagaż, z wyjątkiem elektroniki.”, „Oprócz faktur przechowuj umowy przez 5 lat.” → „Przechowuj umowy przez 5 lat, oprócz faktur.”. Wcześniej wartość wyjątku na początku zdania obejmowała resztę zdania. Reguła wymaga tych samych słów w tym samym szyku poza przeniesieniem. Zmieniona liczba, inny wyjątek, dodane „nie” i zdanie z drugim członem po „i” nadal dają alarm. Przeniesienie części wyjątku i wyjątek wstawiony do środka wyliczenia zostają poza audytem. Szczegóły: [porownanie.md](docs/porownanie.md#szyk-w-zdaniu).

Z 22 nowych par kontrolnych 16 jest zgodnych (poprzednia wersja myliła się w 13); 6 pozostałych to opisane granice audytu. Na wszystkich 10087 parach ubyło 7 niezgodności i nie doszła żadna nowa; zostało 495 niezgodnych z oczekiwaniem.

## [1.17.166] - 2026-12-20

### Fixed
- Audyt zgłasza `ROLE`, gdy adresat czynności bez wykonawcy staje się jej wykonawcą: „Przekazano Annie raport.” → „Anna przekazała raport.”, „Decyzję doręczono wnioskodawcy.” → „Decyzję doręczył wnioskodawca.”, „Zapłacono Adamowi zaliczkę.” → „Adam zapłacił zaliczkę.” i odwrotnie. Wcześniej taka zmiana przechodziła bez sygnału. Reguła wymaga krótkiego zdania z jedną osobą w celowniku, tej samej czynności i tych samych pozostałych słów. Sam szyk („Przekazano raport Annie”), inna czynność („Anna otrzymała raport”) i zdanie z drugą osobą przechodzą bez `ROLE`. Lista czynności obejmuje teraz „doręczyć”. Zamiana ról we wtrąceniu lub zdaniu względnym i zamiana wykonawcy przy czasowniku spoza listy zostają poza audytem. Szczegóły: [czynnosci.md](docs/czynnosci.md#zamiana-ról-i-wykonawca).
- Limit czasu w testach długich tekstów wynosi 15 s zamiast 5 s, więc wolniejsza maszyna nie daje fałszywego błędu.

Z 55 nowych par kontrolnych 52 jest zgodnych (poprzednia wersja myliła się w 11); 3 pozostałe to opisane granice audytu. Na 10010 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 486 niezgodnych z oczekiwaniem. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.165] - 2026-12-20

### Fixed
- Potoczne „jak” w czasie przeszłym znaczy „kiedy”, gdy zdanie główne też mówi o przeszłości: „Jak kupiłem auto, przestałem jeździć autobusem.” → „Kiedy kupiłem auto, …”, „Zadzwonił, jak dojechał.” → „Zadzwonił, kiedy dojechał.” i „jak tylko wylądowałam” → „kiedy tylko wylądowałam” nie dają już fałszywego `WARUNEK`. Usunięty warunek nadal daje `WARUNEK`. „Jak wspomniałem”, „jak kazałeś”, „jak się okazało”, „jak umiał”, „jak mały chłopiec” i „widziałem, jak upadł” mówią o sposobie, źródle albo treści, więc zamiana na „kiedy” daje alarm. Szczegóły: [porownanie.md](docs/porownanie.md#szyk-w-zdaniu).

Wszystkie 56 nowych par kontrolnych jest zgodnych (poprzednia wersja myliła się w 22). Na 9954 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 486 niezgodnych z oczekiwaniem. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.164] - 2026-12-20

### Fixed
- „Najszybciej, jak się da”, „najszybciej, jak to możliwe”, „najszybciej, jak możesz” (też „mógł”, „umiał”, „potrafił”), „możliwie najszybciej”, „jak najprędzej” i „w możliwie najkrótszym terminie” mają ten sam klucz `TERMIN` co „jak najszybciej”. „Zrób to najszybciej, jak się da.” → „Zrób to jak najszybciej.” nie daje już fałszywego `TERMIN`, a zamiana na „od razu”, „natychmiast” lub „niezwłocznie” jest możliwą parafrazą jak dla „jak najszybciej”. Zamiana na dzień („→ jutro”) i usunięcie terminu nadal dają `TERMIN`. Samo „możliwie szybko” zostaje poza terminem. Szczegóły: [porownanie.md](docs/porownanie.md).

Wszystkie 27 nowych par kontrolnych jest zgodnych (poprzednia wersja myliła się w 20). Na 9927 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 486 niezgodnych z oczekiwaniem. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.163] - 2026-12-20

### Fixed
- Potoczne „jak” w znaczeniu „kiedy” działa też przed częstymi czasownikami dokonanymi bez przedrostka i przed formami typu „wyśle”, „pośle”, „pójdę”: „Jak kupię bilety, dam znać.” → „Kiedy kupię bilety, dam znać.”, „Jak dam radę, przyjdę.” → „Kiedy dam radę, przyjdę.”, „Jak padnie serwer, …”, „Jak minie zima, …” nie dają już fałszywego `WARUNEK`. Usunięty albo zmieniony warunek („Jak kupię bilety, dam znać.” → „Dam znać.”) daje `WARUNEK` lub `TRESC-WARUNKU`. „Najszybciej, jak się da” i „Pokażę ci, jak kupię bilet” zostają poza warunkiem. Szczegóły: [porownanie.md](docs/porownanie.md#szyk-w-zdaniu).

Wszystkie 38 nowych par kontrolnych jest zgodnych (poprzednia wersja myliła się w 19). Na 9889 wcześniejszych parach nie doszła żadna nowa niezgodność; zostało 486 niezgodnych z oczekiwaniem. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.162] - 2026-12-20

### Fixed
- Porównanie dwóch wersji czyta potoczne „jak” w znaczeniu „kiedy” jako warunek: „Zadzwoń, jak dojedziesz.” → „Zadzwoń, kiedy dojedziesz.” i „Jak przyjdzie zima, wyjeżdżamy.” → „Kiedy przyjdzie zima, wyjeżdżamy.” nie dają już fałszywego `WARUNEK`. Usunięty warunek („Zadzwoń, jak dojedziesz.” → „Zadzwoń.”) daje `WARUNEK`, a zmieniony („jak dojedziesz” → „jak wyjedziesz”) `TRESC-WARUNKU`. Liczy się tylko „jak” przed czasownikiem w czasie przyszłym („będziesz”, „dojedziesz”, „wróci”, „przeczytam”). „Jak ustaliliśmy”, „jak stanowi umowa”, „tak, jak należy”, „zobacz, jak wyjdzie” i „jak umowy i faktury” zostają poza warunkiem. Szczegóły: [porownanie.md](docs/porownanie.md#szyk-w-zdaniu).

Wszystkie 46 nowych par kontrolnych jest zgodnych (poprzednia wersja myliła się w 19). Na 9843 wcześniejszych parach ubyły 2 niezgodności, żadna nowa nie doszła. Zostało 486 niezgodnych z oczekiwaniem. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.161] - 2026-12-20

### Added
- Porównanie dwóch wersji ma sygnał `SLOWO-PYTAJNE`: zmiana słowa pytającego w pytaniu zależnym albo na początku pytania, gdy reszta zdania została. „Nie wiem, kiedy przyjdzie.” → „Nie wiem, czy przyjdzie.”, „Sprawdź, czy paczka dotarła.” → „Sprawdź, kiedy paczka dotarła.”, „Zapytaj, kto przyjdzie.” → „Zapytaj, czy ktoś przyjdzie.”, „Kiedy przyjdziesz?” → „Czy przyjdziesz?”. Wcześniej audyt milczał. Odpowiedniki („dlaczego”, „czemu”, „z jakiego powodu”; „jak”, „w jaki sposób”; „gdzie”, „w którym miejscu”; „kiedy”, „o której”) i zdania czasowe („Zadzwoń, jak dojedziesz.” → „Zadzwoń, kiedy dojedziesz.”) przechodzą bez tego sygnału. Szczegóły: [porownanie.md](docs/porownanie.md#słowo-pytające).

Na 36 nowych parach kontrolnych zostały 2 niezgodności, obie dawne: fałszywy `WARUNEK` przy potocznym „jak” w znaczeniu „kiedy” (poprzednia wersja myliła się w 16). Na 9807 wcześniejszych parach ubyła 1 niezgodność, żadna nowa nie doszła. Zostało 488 niezgodnych z oczekiwaniem. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał zmian.

## [1.17.160] - 2026-12-20

### Fixed
- Porównanie dwóch wersji czyta liczebnik nieokreślony przy mrozie tak jak liczbę: „kilka stopni mrozu”, „kilka stopni poniżej zera” i „minus kilka stopni” znaczą to samo, także w przedziale („od kilku do kilkunastu stopni mrozu”). Utrata mrozu („kilka stopni mrozu” → „kilka stopni” albo „kilka stopni ciepła”) daje teraz `MIARA`. Wcześniej audyt milczał, a dokumentacja kazała porównać taką parę ręcznie.
- „5 stopni ciepła” i „5 stopni powyżej zera” to dla audytu „5 stopni”. Wcześniej „powyżej” w tej parze dawało fałszywy alarm `GRANICA`. „O 2 stopnie powyżej normy” → „o 2 stopnie” nadal daje `GRANICA`. Szczegóły: [porownanie.md](docs/porownanie.md#minus-plus-i-tolerancja).

Wszystkie 19 nowych par kontrolnych jest zgodnych (poprzednia wersja myliła się w 7). Na 9788 wcześniejszych parach ubyła 1 niezgodność, żadna nowa nie doszła. Zostało 487 niezgodnych z oczekiwaniem. Fuzz różnicowy na dokumentacji i materiałach badawczych pokazał tylko nowy sygnał `MIARA` przy „kilka stopni mrozu”.

## [1.17.159] - 2026-12-20

### Fixed
- Porównanie dwóch wersji zgłasza `PODMIOT`, gdy zdanie ze słowem siły traci lub zyskuje wykonawcę: „Klienci mogą zmienić limit.” → „Mogą zmienić limit.”, „Najemca nie może palić.” → „Nie może palić.”, „Sprzedawca powinien wydać paragon.” → „Powinien wydać paragon.”, także w drugą stronę. Wcześniej audyt milczał, bo zdanie bez podmiotu nie dawało wpisu do porównania. Alarmu nie ma, gdy poprzednie zdanie tej samej wersji nazywa tę samą osobę lub rolę („Klienci mają konto. Mogą zmienić limit.”). Przy okazji „Nie” na początku zdania („Nie może palić.”) nie jest już brane za nazwę podmiotu. Szczegóły: [porownanie.md](docs/porownanie.md#możliwość-i-obowiązek).

Wszystkie 18 nowych par kontrolnych jest zgodnych (poprzednia wersja myliła się w 6). Na 9770 wcześniejszych parach ubyła 1 niezgodność, żadna nowa nie doszła. Zostało 488 niezgodnych z oczekiwaniem. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

## [1.17.158] - 2026-12-20

### Changed
- Teksty informacyjne i prasowe mają osobny opis w [rejestr.md](references/rejestr.md#teksty-informacyjne-i-prasowe). Lead odpowiada możliwie na 5W (kto, co, kiedy, gdzie, dlaczego, a gdy materiał to podaje, także jak). Brakującej odpowiedzi skill nie wymyśla, tylko pyta autora. Śródtytuł stoi tam, gdzie tekst wprowadza nowy wątek, a nie co stałą liczbę akapitów. Tryb „Pisanie z zarysu” i punkt 7b w `anty-ai.md` odsyłają do tych zasad. Uwagi mają werdykt [STYL], bo to zasady warsztatu, a nie norma.
- [kontekst.md](references/kontekst.md#4-forma-i-znaczenie-w-zdaniu) opisuje zasięg przysłówka w „Wskazywaliśmy szczególnie niebezpieczne fragmenty drogi” i każe zostawić pytanie zależne autora: „Wskazywaliśmy, które fragmenty drogi są szczególnie niebezpieczne – między innymi…”.

## [1.17.157] - 2026-12-20

### Fixed
- Porównanie dwóch wersji nie daje fałszywego alarmu `PODMIOT`, gdy zdanie ze słowem siły zmienia tylko liczbę tej samej roli: „Klienci muszą zapłacić.” → „Klient musi zapłacić.”, „Użytkownicy mogą usunąć konto.” → „Użytkownik może usunąć konto.”, „Pracownicy mają prawo odmówić.” → „Pracownik ma prawo odmówić.”, także w drugą stronę. Wcześniej audyt porównywał samo słowo przed „musi” lub „może” i brał „Klienci” i „Klient” za różne podmioty, choć „Klienci banku muszą” → „Klient banku musi” i „Klienci płacą” → „Klient płaci” przechodziły bez sygnału. Inna rola, inna płeć („Klient musi” → „Klientka musi”) i inne imię nadal dają `PODMIOT`. Szczegóły: [porownanie.md](docs/porownanie.md#możliwość-i-obowiązek).

Wszystkie 15 nowych par kontrolnych jest zgodnych (poprzednia wersja myliła się w 9). Na 9755 wcześniejszych parach ubyły 4 niezgodności, żadna nowa nie doszła; jedną parę z 1.17.156 („Klient może zwrócić towar.” → „Klienci mogą zwrócić towar.”) oznaczono jako tę samą treść. Zostało 489 niezgodnych z oczekiwaniem. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

## [1.17.156] - 2026-12-20

### Fixed
- Porównanie dwóch wersji nie daje fałszywego alarmu `MODALNOSC`, gdy ta sama rola zmienia tylko liczbę przy tym samym słowie siły: „Klienci banku mogą zmienić limit.” → „Klient banku może zmienić limit.”, „Najemcy powinni opłacić czynsz.” → „Najemca powinien opłacić czynsz.”, także w drugą stronę. Wcześniej audyt uznawał trzecią osobę liczby mnogiej i pojedynczej za różne podmioty siły i pytał, czy możliwość stała się pewnością. Inne słowo siły („mogą” → „musi”), przeczenie i inna rola nadal dają alarm, a `PODMIOT` zostaje tam, gdzie był. Szczegóły: [porownanie.md](docs/porownanie.md#możliwość-i-obowiązek).

Z 13 nowych par kontrolnych 8 jest zgodnych (poprzednia wersja: 5). Pozostałe to `PODMIOT` przy zmianie liczby, którego ta wersja nie zmienia, i „Klienci mogą zmienić limit.” → „Mogą zmienić limit.”, które nadal nie daje sygnału. Na 9742 wcześniejszych parach ubyły 2 niezgodności, żadna nowa nie doszła: zostało 488 niezgodnych z oczekiwaniem. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

## [1.17.155] - 2026-12-20

### Fixed
- Porównanie dwóch wersji nie daje fałszywego alarmu `CZAS` przy kwotach w złotych: „Składka nie będzie przekraczać 100 zł.” → „Składka nie przekroczy 100 zł.”, „Składka będzie wynosić 100 zł.” → „Składka wyniesie 100 zł.”, „Klient będzie wpłacać 200 zł.” → „Klient wpłaci 200 zł.”. Wcześniej audyt brał skrót „zł” za formę przeszłą (jak „szedł”) i zgłaszał zmianę czasu na samym „zł”. Forma przeszła musi teraz mieć samogłoskę w temacie.
- Forma przeszła wobec bezokolicznika drugiego aspektu po „będzie” daje alarm `CZAS` na czasownikach: „Firma wysłała raport.” → „Firma będzie wysyłać raport.”, „Spółka podpisała umowę.” → „Spółka będzie podpisywać umowę.”, „Gmina kupiła działkę.” → „Gmina będzie kupować działkę.”, „Składka wyniosła sto złotych.” → „Składka będzie wynosić sto złotych.”. Wcześniej takie pary przechodziły bez sygnału, a „Składka wyniosła 100 zł.” → „Składka będzie wynosić 100 zł.” dostawała go tylko przypadkiem, na „zł”. Sama zmiana aspektu w czasie przeszłym („wysłała” → „wysyłała”) nadal nie daje alarmu. Szczegóły: [porownanie.md](docs/porownanie.md#czas-zdania).

Wszystkie 22 nowe pary kontrolne są zgodne (poprzednia wersja myliła się w 11). Na 9720 wcześniejszych parach ubyła 1 niezgodność, żadna nowa nie doszła: zostało 490 niezgodnych z oczekiwaniem. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

## [1.17.154] - 2026-12-20

### Fixed
- Porównanie dwóch wersji nie daje alarmu `TERMIN`, gdy przysłówek dnia z porą dnia zastąpiono przymiotnikiem: „Dziś w nocy padało.” → „Dzisiejszej nocy padało.”, „Jutro rano wyjeżdżamy.” → „Jutrzejszego ranka wyjeżdżamy.”, „Wczoraj wieczorem był koncert.” → „Wczorajszego wieczoru był koncert.”. Wcześniej audyt widział tylko „dziś” po jednej stronie. Przymiotniki „dzisiejszy”, „jutrzejszy”, „pojutrzejszy”, „wczorajszy” i „przedwczorajszy” liczą się teraz jako termin, gdy stoją przed porą dnia, więc zmiana dnia lub pory dalej daje alarm: „dziś w nocy” → „wczorajszej nocy”, „dziś rano” → „dzisiejszego wieczoru”, „dzisiejszy wieczór” → „jutrzejszy wieczór”. Bez pory dnia przymiotnik nie jest terminem („dzisiejsza gazeta”), a „w dzisiejszych czasach” → „obecnie” nadal nie daje alarmu. Szczegóły: [porownanie.md](docs/porownanie.md#pory-dnia).

Wszystkie 22 nowe pary kontrolne są zgodne (poprzednia wersja myliła się w 13). Na 9698 wcześniejszych parach ubyły 2 niezgodności, żadna nowa nie doszła: zostało 491 niezgodnych z oczekiwaniem. Zniknęły dwie fałszywe zmiany terminu z pliku kontrolnego pór dnia. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

## [1.17.153] - 2026-12-20

### Fixed
- Porównanie dwóch wersji nie daje alarmu `TERMIN`, gdy człony jednego zdania zamieniły się miejscami, a każdy ma własne, inne określenie czasu: „Rano biega, a wieczorem czyta.” → „Wieczorem czyta, a rano biega.”, „W maju pada, a w czerwcu świeci słońce.” → „W czerwcu świeci słońce, a w maju pada.”, „Dziś pada, a jutro będzie słońce.” → „Jutro będzie słońce, a dziś pada.”. Wcześniej takie pary dostawały dwa sygnały `TERMIN`, bo człony z czynnością („biega”, „pada”) nie mogły zmienić miejsca bez alarmu. Zamiana samych określeń czasu („Wieczorem biega, a rano czyta.”), liczba, „nie” lub „tylko” w członie i zdanie odsyłające do sąsiada („Potem będzie mróz.”) dalej dają sygnał. Osobne zdania („Rano biega. Wieczorem czyta.”) wciąż muszą opisywać stan. Szczegóły: [porownanie.md](docs/porownanie.md#przestawione-zdania).

Wszystkie 16 nowych par kontrolnych jest zgodnych (poprzednia wersja myliła się w 7). Na 9682 wcześniejszych parach ubyły 4 niezgodności, żadna nowa nie doszła: zostało 493 niezgodnych z oczekiwaniem. Zniknęły cztery zamienione człony z pliku kontrolnego pór dnia. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

## [1.17.152] - 2026-12-20

### Fixed
- Porównanie dwóch wersji nie daje alarmu `TERMIN` za porę dnia, gdy porównanie odwrócono razem ze stronami („Lot poranny jest tańszy niż lot wieczorny.” → „Lot wieczorny jest droższy niż lot poranny.”, „Zmiana nocna jest dłuższa niż zmiana poranna.” → „Zmiana poranna jest krótsza niż zmiana nocna.”, „Dziś jest cieplej niż wczoraj.” → „Wczoraj było chłodniej niż dziś.”). Zamiana samej pory dnia („Lot nocny jest droższy niż lot poranny.”) i zamiana samych stron dalej dostają sygnał. Odwrócenie przechodzi bez sygnału tylko w zdaniu z jednej części: w „Wynajem jest tańszy niż zakup, ale trwa dłużej.” → „Zakup jest droższy niż wynajem, ale trwa dłużej.” dalsza część mówi już o innej stronie, więc audyt daje `PRZECIWIENSTWO`. Wcześniej ta para przechodziła bez sygnału. Szczegóły: [porownanie.md](docs/porownanie.md#przeciwieństwa).

Wszystkie 17 nowych par kontrolnych jest zgodnych (poprzednia wersja myliła się w 8). Na 9665 wcześniejszych parach ubyły 2 niezgodności, żadna nowa nie doszła: zostało 497 niezgodnych z oczekiwaniem. Zniknęły „Lot poranny jest tańszy niż lot wieczorny.” → „Lot wieczorny jest droższy niż lot poranny.” z wersji 1.17.151 i „Dziś jest cieplej niż wczoraj.” → „Wczoraj było chłodniej niż dziś.”. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

### Changed
- Test szybkości „Długi tekst z wieloma rolami porównujemy szybko” ma limit 9 s zamiast 6 s, jak pozostałe testy długich tekstów. Na runnerze CI trwał 6,1 s (lokalnie około 2,1 s) i był przyczyną nieudanych pierwszych przebiegów CI. Przyczynę pokazał dopiero nowy dziennik z wersji 1.17.151. Szczegóły: [rozwoj.md](docs/rozwoj.md#testy).

## [1.17.151] - 2026-12-20

### Fixed
- Porównanie dwóch wersji czyta strony porównania ze wspólnym rzeczownikiem („pakiet podstawowy” i „pakiet rozszerzony”, „plan roczny” i „plan miesięczny”). Wcześniej „Pakiet podstawowy jest tańszy niż pakiet rozszerzony.” → „Pakiet rozszerzony jest droższy niż pakiet podstawowy.” dawało fałszywy alarm `PRZECIWIENSTWO`, a zamiana samych stron („Pakiet rozszerzony jest tańszy niż pakiet podstawowy.”, „Zamiast masła klarowanego użyj masła solonego.”) przechodziła bez sygnału. Teraz pierwsze nie daje sygnału, a drugie daje `PRZECIWIENSTWO`. Audyt porównuje pierwsze słowo, które się różni, jeśli po drugiej stronie stoi ono zaraz po tym samym rzeczowniku. Strony z jednej litery („A jest tańszy niż B”) i przymiotnik, który po zamianie zmienia przypadek, dalej trzeba sprawdzić samodzielnie. Szczegóły: [porownanie.md](docs/porownanie.md#przeciwieństwa).

Z 15 nowych par kontrolnych 14 jest zgodnych (poprzednia wersja myliła się w 11). Niezgodna zostaje „Lot poranny jest tańszy niż lot wieczorny.” → „Lot wieczorny jest droższy niż lot poranny.”, która dostaje alarm `TERMIN` za porę dnia. Na 9650 wcześniejszych parach wynik się nie zmienił: 498 niezgodnych z oczekiwaniem, te same co wcześniej. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

### Changed
- CI na GitLabie wypisuje wyniki testów kropkami, a opis każdego błędu w całości na końcu dziennika. Dotąd pełny dziennik TAP (ponad 4 MB) przekraczał limit GitLaba i przyczyna błędu była ucięta. Szczegóły: [rozwoj.md](docs/rozwoj.md#testy).

## [1.17.150] - 2026-12-20

### Fixed
- Porównanie dwóch wersji czyta różnicę czasu także po czasowniku zmiany w trybie rozkazującym („przesuń”, „przesuńmy”, „skróć”, „skróćcie”, „nie spóźń się”, „wyprzedź”). Wcześniej „Przesuń spotkanie o godzinę.” → „Przesuń spotkanie o 60 minut.” i „Skróć przerwę o tydzień.” → „Skróć przerwę o 7 dni.” dawały fałszywy alarm `MIARA`, a „Przesuń spotkanie o godzinę.” → „o minutę” i „Skróć przerwę o tydzień.” → „o miesiąc” przechodziły bez sygnału. Teraz pierwsze nie dają sygnału, a drugie dają `MIARA`. Szczegóły: [porownanie.md](docs/porownanie.md#czas-trwania).
- Opis audytu w `references/audyt.md` i [porownanie.md](docs/porownanie.md) zgadza się z działaniem skryptu: „do 10 dnia miesiąca” → „kwartału” dostaje `PRZECIWIENSTWO`, „Zadzwoń do 15.” → „Zadzwoń po 15.” dostaje `GRANICA`, okres bez liczby („po roku” → „po 12 miesiącach”) dostaje `MIARA`, „–5°C” i „minus pięć stopni Celsjusza” znaczą to samo, a przykłady porównania stron używają rzeczowników zamiast liter („Wynajem jest tańszy niż zakup”). Usunięte nieaktualne zdanie o „przez 30 dni” → „po 30 dniach”.

Wszystkie 18 nowych par kontrolnych jest zgodnych (poprzednia wersja myliła się w 5). Na 9632 wcześniejszych parach wynik się nie zmienił: 498 niezgodnych z oczekiwaniem, te same co wcześniej. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

## [1.17.149] - 2026-12-20

### Fixed
- Porównanie dwóch wersji czyta „1” z jednostką w miejscowniku, narzędniku i celowniku liczby pojedynczej („po 1 dniu”, „przed 1 tygodniem”, „z 1 rokiem opóźnienia”, „odpowiada 1 dniowi”, „po 1 kilometrze”, „po 1 tabletce”, „z 1 godziną zapasu”) jak tę samą miarę w dopełniaczu. Wcześniej „po 1 dniu” → „po upływie 1 dnia” i „po 1 dniu” → „po jednym dniu” dawały fałszywy alarm `LICZBA`, a „po 1 kilometrze” → „po 1 metrze”, „po 1 łyżce” → „po 1 łyżeczce”, „po 1 minucie” → „po 1 sekundzie” i „na 1 gigabajcie” → „na 1 megabajcie” przechodziły bez sygnału. Teraz pierwsze nie dają sygnału, a drugie dają `MIARA`. „W 1 dniu kursu” i „w 1 tygodniu ciąży” dalej są numerem dnia albo tygodnia. Poprawione też formy miejscownika „gigabajcie”, „kilowacie” i „wolcie”. Szczegóły: [porownanie.md](docs/porownanie.md#miary-czasu-w-odmianie-i-związek-czasu).

Wszystkie 24 nowe pary kontrolne są zgodne (poprzednia wersja myliła się w 16). Na 9608 wcześniejszych parach ubyło 5 niezgodności, żadna nowa nie doszła: zostało 498 niezgodnych z oczekiwaniem, w tym „Po 1 tygodniu” → „Po tygodniu”, która dostaje teraz `MIARA` zamiast `LICZBA`. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

## [1.17.148] - 2026-12-20

### Fixed
- Porównanie dwóch wersji czyta też czas i kwotę w celowniku liczby mnogiej („5 dniom”, „14 dniom roboczym”, „3 latom”, „24 miesiącom”, „5 złotym”, „20 dolarom”) jak tę samą miarę w dopełniaczu. Wcześniej „Okres odpowiada 5 dniom” → „Okres to 5 dni”, „Kara odpowiada 3 latom” → „Kara to 3 lata” i „Kwota odpowiada 5 złotym” → „Kwota to 5 zł” dawały fałszywy alarm, a „14 dniom roboczym” → „14 dniom kalendarzowym”, „5 złotym” → „5 dolarom” i „20 dolarom” → „20 euro” przechodziły bez sygnału. Teraz pierwsze nie dają sygnału, a drugie dają `MIARA` albo `KWOTA`. Szczegóły: [porownanie.md](docs/porownanie.md#miary-czasu-w-odmianie-i-związek-czasu).

Wszystkie 26 nowych par kontrolnych z czasem lub kwotą w celowniku są zgodne (poprzednia wersja myliła się w 14). Na 9582 wcześniejszych parach wynik się nie zmienił: 502 niezgodne z oczekiwaniem, te same co wcześniej, żadna nowa. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

## [1.17.147] - 2026-12-19

### Fixed
- Porównanie dwóch wersji czyta jednostkę w celowniku liczby mnogiej („5 barom”, „3 kilogramom”, „20 metrom kwadratowym”, „15 arom”, „3 łyżkom”) jak tę samą miarę w dopełniaczu. Wcześniej „Ciśnienie jest równe 5 barom” → „wynosi co najmniej 5 barów” i „Masa odpowiada 3 kilogramom” → „Masa to 3 kg” dawały fałszywy alarm, a „3 kilogramom” → „3 gramom” przechodziło bez sygnału. Teraz pierwsze nie dają sygnału, a drugie daje `MIARA`. Przymiotnik przed liczbą („równe 5 barom”) nie wchodzi do miary, bo rządzi przypadkiem. Czas i kwota w celowniku („5 dniom”, „5 złotym”) dalej dostają alarm. Szczegóły: [porownanie.md](docs/porownanie.md#jednostki-złożone-i-miary-z-przymiotnikiem).

Wszystkie 24 nowe pary kontrolne z jednostką w celowniku są zgodne (poprzednia wersja myliła się w 21). Na 9558 wcześniejszych parach niezgodnych z oczekiwaniem było 503, teraz 502: 1 para naprawiona, żadna nowa. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

## [1.17.146] - 2026-12-19

### Fixed
- Porównanie dwóch wersji czyta ułamek zwykły ze znaku Unicode („½”, „¼”, „¾”, „⅓” i pozostałe) jak liczbę, także po cyfrze („2½ roku”). Wcześniej audyt go nie czytał: „2½ roku” → „2,5 roku”, „30 miesięcy” albo „dwa i pół roku”, „1½ godziny” → „półtorej godziny”, „½ szklanki” → „pół szklanki”, „2½%” → „2,5%” i „2½ zł” → „2,50 zł” dawały fałszywy alarm, a „2½ roku” → „3½ roku”, „½” → „¼ szklanki” i „½ roku” → „rok” przechodziły bez sygnału. Teraz pierwsze nie dają sygnału, a drugie dają `MIARA`, `LICZBA`, `PROCENT` albo `KWOTA`. Dokładny zapis dziesiętny mają tylko „½”, „¼” i „¾”. Szczegóły i granice: [porownanie.md](docs/porownanie.md#czas-trwania).

Wszystkie 43 nowe pary kontrolne z ułamkiem zwykłym są zgodne (poprzednia wersja myliła się w 35). Na 9515 wcześniejszych parach wynik bez zmian: żadna nowa niezgodność. Wzorzec przymiotników czasu trwania jest krótszy przy tym samym odczycie (sprawdzone na 68 850 słowach), więc główny wzorzec audytu dalej mieści się w granicy optymalizacji V8.

## [1.17.145] - 2026-12-19

### Fixed
- Porównanie dwóch wersji wiąże przymiotnik przed ułamkiem i przed liczbą z połową z miarą tak samo jak przy liczbie całkowitej. „Przez ostatnie 2,5 roku” → „przez ostatnie 30 miesięcy”, „przez ostatnie dwa i pół roku” → „przez ostatnie 2,5 roku”, „przez kolejne trzy i pół godziny” → „przez kolejne 3,5 godziny” i „w ciągu ostatnich 2,5 roku” → „w ciągu ostatnich 30 miesięcy” nie dają już fałszywego `MIARA`. Zmiana „ostatnie 2,5 roku” na „kolejne 2,5 roku” albo samo „2,5 roku”, wcześniej przepuszczana, daje `MIARA`. Szczegóły: [porownanie.md](docs/porownanie.md#czas-trwania).

Wszystkie 20 nowych par kontrolnych z przymiotnikiem przy ułamku są zgodne (poprzednia wersja myliła się w 16). Na 9495 wcześniejszych parach wynik bez zmian: żadna nowa niezgodność. Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

## [1.17.144] - 2026-12-19

### Fixed
- Porównanie dwóch wersji czyta okres bez liczby po „przez” i „w ciągu” („przez ostatni rok”, „w ciągu ostatniej doby”, „przez najbliższy tydzień”) jak jedną jednostkę z przymiotnikiem. „Przez ostatni rok” → „W ciągu ostatniego roku” albo „przez ostatnie 12 miesięcy” i „przez ostatnią dobę” → „przez ostatnie 24 godziny” nie dają już fałszywego `MIARA`. Zmiana „przez ostatni rok” na „przez kolejny rok”, „następny rok” albo „cały rok”, wcześniej przepuszczana, daje `MIARA`, podobnie jak „rok” → „miesiąc” i dopisanie „ostatni”. Szczegóły: [porownanie.md](docs/porownanie.md#czas-trwania).

Na 9475 wcześniejszych parach kontrolnych niezgodnych z oczekiwaniem było 505, teraz 503: 2 pary naprawione, żadna nowa. Wszystkie 20 nowych par z okresem bez liczby są zgodne (poprzednia wersja myliła się w 12). Fuzz różnicowy na dokumentacji i materiałach badawczych nie pokazał innych zmian.

## [1.17.143] - 2026-12-19

### Fixed
- Porównanie dwóch wersji czyta liczbę z połową („dwa i pół roku”, „dwóch i pół roku”, „2 i pół roku”, „trzy i pół godziny”) jak ułamek dziesiętny z tą samą jednostką czasu. „Dwa i pół roku” → „2,5 roku” albo „30 miesięcy”, „trzy i pół godziny” → „3,5 godziny” albo „210 minut” i „po dwóch i pół roku” → „po 2,5 latach” nie dają już fałszywych `LICZBA` i `MIARA`. Inna liczba („trzy lata”, „3,5 roku”), utrata połowy („dwa lata”) i inna jednostka („4,5 miesiąca” → „4,5 roku”) dają `MIARA`. Zapis „2½ roku” zostaje bez odczytu. Szczegóły: [porownanie.md](docs/porownanie.md#czas-trwania).

Na 9475 parach kontrolnych (w tym 20 nowych z liczbą z połową) niezgodnych z oczekiwaniem było 508, teraz 505: 3 wcześniejsze pary naprawione, żadna nowa. Fuzz różnicowy na dokumentacji i materiałach badawczych (ponad 46 tys. par) nie pokazał innych zmian.

## [1.17.142] - 2026-12-19

### Fixed
- Porównanie dwóch wersji czyta szyk odwrotny „do lat 3” i „od lat 3” jak „do 3 lat” i „od 3 lat”. „Kara do lat 3.” → „Kara do 3 lat.”, „do lat 5” → „do pięciu lat”, „Dzieci od lat 3” → „Dzieci od 3 lat” i „Dzieci do lat 18” → „Dzieci do 18 lat” nie dają już fałszywych `GRANICA`, `MIARA` i `LICZBA`. „Do lat 3” → „do lat 5”, „do 3 miesięcy” albo „do roku” daje `MIARA`, a „do lat 3” → „od lat 3” `GRANICA`. Pełne dziesiątki („do lat 90.”, „od lat 30”), zakres („od lat 3 do lat 6”, „do lat 2-3”) i ułamek („do lat 3,5”) zostają bez odczytu. Szczegóły i granice: [porownanie.md](docs/porownanie.md#czas-trwania).

Na 9455 parach kontrolnych (w tym 20 nowych z „do lat N” i „od lat N”) niezgodnych z oczekiwaniem było 518, teraz 508: 10 par naprawionych, żadna nowa. Fuzz różnicowy na dokumentacji i materiałach badawczych (ponad 46 tys. par) nie pokazał innych zmian.

## [1.17.141] - 2026-12-19

### Fixed
- Porównanie dwóch wersji czyta okres z przymiotnikiem przed liczbą po długości, a nie po formie. „Przez ostatnie 3 lata” → „W ciągu ostatnich 3 lat”, „przez ostatnie dwa tygodnie” → „w ciągu ostatnich dwóch tygodni”, „przez ostatnie 2 tygodnie” → „w ciągu ostatnich 14 dni”, „przez kolejne 3 lata” → „w ciągu kolejnych 3 lat” i „przez pełne 3 lata” → „w ciągu pełnych 3 lat” nie dają już fałszywego `MIARA`. Przymiotnik zostaje w porównaniu: „ostatnie 3 lata” → „kolejne 3 lata”, „pełne 3 lata” → „całe 3 lata” i „ostatnie 3 lata” → „3 lata” nadal dają `MIARA`, podobnie jak „przez pierwsze 3 miesiące” → „po pierwszych 3 miesiącach”, bo to czas po okresie. Szczegóły i granice: [porownanie.md](docs/porownanie.md#czas-trwania).

Na 9435 parach kontrolnych (w tym 41 nowych z okresem z przymiotnikiem, „do lat 3” i „dwa i pół roku”) niezgodnych z oczekiwaniem było 524, teraz 510: 14 par naprawionych, żadna nowa. Pozostałe nowe niezgodności („przez ostatni rok” bez liczby, „do lat 3”, „dwa i pół roku”) czekają na osobne poprawki. Fuzz różnicowy na dokumentacji i materiałach badawczych (ponad 45 tys. par) nie pokazał innych zmian.

## [1.17.140] - 2026-12-19

### Fixed
- Porównanie dwóch wersji czyta różnicę czasu jako miarę. „Spóźnił się o godzinę.” → „Spóźnił się o 60 minut.”, „Termin przesunięto o tydzień.” → „Termin przesunięto o 7 dni.”, „Przyszedł o godzinę wcześniej.” → „Przyszedł godzinę wcześniej.” i „W rok później wrócił do kraju.” → „Rok później wrócił do kraju.” nie dają już fałszywego `MIARA`. Okres po „o” audyt czyta tylko do dwóch wyrazów po czasowniku albo przymiotniku zmiany (spóźnić się, opóźnić, przesunąć, wydłużyć, skrócić, cofnąć, starszy, młodszy i podobne) albo przed „wcześniej”, „później”, „dłużej”, „krócej”. „Prosił o godzinę.”, „Chodzi o dzień.” i „o godzinę wcześniej ustaloną” zostają bez odczytu. Szczegóły i granice: [porownanie.md](docs/porownanie.md#czas-trwania).

### Changed
- „Spóźnił się o godzinę.” → „Spóźnił się o minutę.”, „Pociąg ma opóźnienie o godzinę.” → „o minutę”, „Zegar śpieszy się o minutę.” → „o sekundę” i „Spóźnił się o godzinę.” → „Spóźnił się o chwilę.” dają teraz `MIARA` (wcześniej brak sygnału). „Termin przesunięto o tydzień.” → „o miesiąc”, „Jest starszy o rok od brata.” → „o miesiąc” i „Rok później wyjechał.” → „Miesiąc później wyjechał.” dają `MIARA` zamiast `PRZECIWIENSTWO`.

Na 9394 parach kontrolnych (w tym 24 nowych z różnicą czasu) niezgodnych z oczekiwaniem było 518, teraz 507: 11 par naprawionych, żadna nowa. Fuzz różnicowy na dokumentacji i materiałach badawczych (ponad 45 tys. par) nie pokazał innych zmian.

## [1.17.139] - 2026-12-19

### Fixed
- Porównanie dwóch wersji czyta okres bez przyimka jak okres po „przez”. „Czekaliśmy przez godzinę.” → „Czekaliśmy godzinę.”, „Trwa to przez tydzień.” → „Trwa to tydzień.”, „Pracował przez rok.” → „Pracował rok.”, „Spał godzinę.” → „Spał przez godzinę.” i „Jeśli czekasz godzinę, zadzwoń.” → „Jeśli czekasz przez godzinę, zadzwoń.” nie dają już fałszywego `MIARA` (ostatnia para także `TRESC-WARUNKU`). Audyt robi to tylko do dwóch wyrazów po czasowniku, który zwykle mówi, jak długo coś trwa (czekać, trwać, pracować, spać, mieszkać, jechać i podobne), i nie po przyimku, zaimku, przydawce ani przybliżeniu („na tę godzinę”, „każdy dzień”, „prawie godzinę”). Po innym czasowniku godzina i dzień są dopełnieniem, więc „Podaj godzinę.” → „Podaj czas.” i „Wybrał dzień.” → „Wybrał termin.” zostają bez sygnału. Po okresie musi stać koniec zdania albo przecinek. Forma wielką literą w środku zdania („Czytałem Dzień.”) to tytuł, nie okres. Szczegóły i granice: [porownanie.md](docs/porownanie.md#czas-trwania).

### Changed
- „Czekaliśmy godzinę.” → „Czekaliśmy minutę.” i „Czekała godzinę, a potem wyszła.” → „Czekała minutę, a potem wyszła.” dają teraz `MIARA` (wcześniej brak sygnału). „Pracował rok.” → „Pracował miesiąc.” daje `MIARA` zamiast `PRZECIWIENSTWO`.

Na 9370 parach kontrolnych niezgodnych z oczekiwaniem było 520, teraz 507: 13 par naprawionych, żadna nowa. Fuzz różnicowy na dokumentacji i materiałach badawczych (ponad 45 tys. par) pokazał jedną inną zmianę: po przestawieniu obcego wyrazu przed okres („Naprawa zajmie tydzień.” → „Naprawa zajmie Alarm tydzień.”) znika `MIARA`, bo okres się nie zmienił.

## [1.17.138] - 2026-12-18

### Fixed
- Porównanie dwóch wersji znów działa tak szybko jak przed 1.17.137. Sygnał `WNIOSEK` porównywał każde zdanie z wnioskiem z każdym zdaniem drugiej wersji i wydłużył audyt długiego tekstu o około 45%. Przez to w CI taga v1.17.137 test szybkości ról (1200 akapitów) przekroczył limit: 6172 ms przy limicie 6000 ms, a wydanie nie powstało. Teraz zdania bez zmian są pomijane, liczba wniosków w tekście jest liczona raz, a wspólne wyrazy są liczone bez kopiowania listy. Wyniki się nie zmieniają: na 170 parach z materiałów badawczych są te same 4 trafienia. Nowy test sprawdza 3000 wierszy z wnioskiem: 37 ms zamiast około 1,8 s.

## [1.17.137] - 2026-12-18

### Added
- `WNIOSEK` w porównaniu dwóch wersji wskazuje zdanie, z którego zniknęło „na wniosek X” (także „na prośbę”, „na żądanie”, „na wezwanie”, „na polecenie”, „na zlecenie”, z przymiotnikiem albo bez), albo w którym wnioskodawca stał się wykonawcą. Przykłady: „Komisja, na prośbę prezesa, podpisała umowę.” → „Komisja podpisała umowę.”, „Zgodę wydaje się na wniosek rodzica.” → „Zgodę wydaje rodzic.” oraz przypadek z badań A4: „uzyskanie, na uzasadniony wniosek beneficjenta programu, zgody wojewody” → „uzyskanie przez beneficjenta programu zgody wojewody”. Wcześniej audyt nie zgłaszał tu nic, choć [SKILL.md](SKILL.md) zakazuje dopisywania wykonawcy, a [audyt.md](references/audyt.md) odróżnia tego, kto prosi, od tego, kto działa. Alarm działa w obu kierunkach. Bez alarmu zostaje wniosek przeniesiony do innego zdania, zapis innymi słowami („jeśli uczeń o to wystąpi”, „gdy o to poprosi”) i „odpowiedź na wniosek”. Gdy to samo zdanie ma już `PODMIOT`, `STRONA`, `ZAMIANA`, `WNIOSKODAWCA` albo `ROLE`, drugi sygnał nie powstaje.

### Changed
- „Komisja, na prośbę koordynatorki projektu, podpisała protokół.” → „Komisja podpisała protokół.” daje teraz `WNIOSEK` (wcześniej brak sygnału).

Na 170 parach źródło–wynik z materiałów badawczych sygnał dał 4 trafienia. Wszystkie to odpowiedzi do A4, w których recenzenci zgłosili dopisany podmiot („przez beneficjenta programu”). Fałszywych alarmów nie było.

## [1.17.136] - 2026-12-18

### Added
- `CIAG-DOPELNIACZY` (wskazówka `STYL`, tylko z `--morfeusz`) wskazuje co najmniej cztery rzeczowniki, z których każdy po pierwszym może stać w dopełniaczu, np. „w przypadku braku zgody rodzica dziecka” albo „organów jednostek pomocniczych jednostek samorządu terytorialnego”. Wcześniej linter nie zgłaszał tu nic, choć [skladnia.md](references/skladnia.md) radzi skracać długi ciąg dopełniaczy, a Jasnopis mierzy długość takich łańcuchów ([źródła](references/zrodla.md)). Próg czterech rzeczowników to decyzja projektu. Przymiotniki w dopełniaczu nie przerywają ciągu. Przerywają go interpunkcja, czasownik, przyimek, spójnik, zaimek, liczebnik, imiesłów czynny, wyraz wielką literą w środku zdania, hasło słownika, cytat i kod. Pole `nouns` w JSON podaje liczbę rzeczowników. Gdy fragment wskazuje już `CIAG-ODCZASOWNIKOWY`, druga wskazówka nie powstaje. Korekta jej nie pokazuje, a w tekstach prawnych i naukowych jest wyłączona.

### Changed
- Most do Morfeusza zwraca też informację, czy forma może być przyimkiem, spójnikiem, zaimkiem, liczebnikiem albo imiesłowem czynnym („do”, „od”, „bez” mają też odczytania rzeczownikowe).

Na 2476 plikach materiałów badawczych (gatunek `doc`, z Morfeuszem) wskazówka dała 1062 trafienia: 314 w aktach prawnych, gdzie gatunek `legal` ją wyłącza, i 54 w literaturze. Wśród 371 różnych fragmentów z pozostałych tekstów około 12 to fałszywe alarmy (zdania angielskie i hiszpańskie oraz zniekształcony tekst z PDF). Pozostałe to rzeczywiste ciągi, głównie w tekstach naukowych i urzędowych.

## [1.17.135] - 2026-12-18

### Added
- `DLUGIE-WTRACENIE` (wskazówka `STYL`) wskazuje wtrącenie od 12 słów w środku zdania: w nawiasie, między myślnikami albo w zdaniu względnym tuż po krótkim początku zdania, np. „Wniosek, który zgodnie z obowiązującymi przepisami należy złożyć w terminie czternastu dni …, rozpatruje dyrektor”. Wcześniej linter nie zgłaszał tu nic, choć [skladnia.md](references/skladnia.md) radzi przenieść długie wtrącenie, a [strona Służby Cywilnej o prostym języku](https://www.gov.pl/web/sluzbacywilna/prosty-jezyk) zaleca unikać wtrąceń. Próg 12 słów to decyzja projektu. Skan pomija przypisy, wyliczenia krótkich pozycji, dialog, listy punktowane, cytaty i kod. Pola `words` i `kind` w JSON podają długość i postać wtrącenia. Korekta nie pokazuje tej wskazówki, a w tekstach prawnych i naukowych jest wyłączona.

Na 2476 plikach materiałów badawczych (gatunek `doc`) wskazówka dała 361 trafień, głównie w literaturze i tekstach angielskich. Wśród 75 różnych trafień w polskiej prozie użytkowej 5 to fałszywe alarmy (wstawka kodu, angielskie zdania i zniekształcony tekst z PDF). Około 20 pochodzi z aktów prawnych, gdzie gatunek `legal` wskazówkę wyłącza.

## [1.17.134] - 2026-12-18

### Added
- `CIAG-ODCZASOWNIKOWY` (wskazówka `STYL`) wskazuje co najmniej trzy rzeczowniki odczasownikowe z rzędu, np. „od otrzymania potwierdzenia złożenia skargi”. Wcześniej linter nie zgłaszał tu nic, choć [kontekst.md](references/kontekst.md) wymienia taki ciąg jako przeszkodę, a Redakcyjne ABC radzi unikać rzeczowników odczasownikowych. Ciąg przechodzi przez zwykłe złamanie wiersza. Przecinek, liczba, cudzysłów, kod, nazwa ze słownika i nowy punkt listy go przerywają. Pole `words` w JSON podaje liczbę rzeczowników. Korekta nie pokazuje tej wskazówki, a w tekstach prawnych i naukowych jest wyłączona.

Na 2476 plikach materiałów badawczych (gatunek `doc`) wskazówka dała 22 trafienia. Wszystkie to prawdziwe ciągi, 19 z nich w aktach prawnych, gdzie gatunek `legal` ją wyłącza.

## [1.17.133] - 2026-12-18

### Fixed
- `CZAS` rozpoznaje formy osobowe „wykona”, „dokona”, „pokona”, „przeczyta”, „odczyta”, „zapyta”, „chwyta”, „pamięta” i „powita”. Wcześniej audyt brał je za imiesłowy („złożona”, „zajęta”), więc „Komisja przeprowadziła kontrolę.” → „Komisja wykona kontroli.” i „Sekretarz odczytał protokół.” → „Sekretarz przeczyta protokoły.” przechodziły bez alarmu.

Na 22 nowych parach niezgodności było 7 (6 bez alarmu i 1 błędna para w samej sondzie), nie została żadna. Imiesłowy „złożona”, „zajęta” i „wykonana” oraz rzeczownik „ikona” nadal nie dają alarmu.

## [1.17.132] - 2026-12-18

### Added
- `CZAS` obejmuje zmianę czasu z innym czasownikiem, gdy obok zmieniła się tylko forma tego samego dopełnienia. „Bank udzielił kredytu.” → „Bank przyzna kredyt.”, „Spółka zawarła umowę.” → „Spółka podpisze umowy.” i „Klient wniósł opłatę.” → „Klient uiści opłaty.” dają alarm w obu kierunkach (wcześniej audyt nie zgłaszał nic).
- Czas przeszły rozpoznaje też formy „-arł”, „-ósł”, „-ógł”, „-ekł” („zawarła”, „wniósł”, „pomógł”). Rzeczowniki „perła”, „wiosło”, „osioł”, „orzeł” nie dają alarmu.

Bez alarmu zostaje zmiana samego dopełnienia („udzielił kredytu” → „przyzna pożyczkę”) i zdanie względne („Klienci, którzy wnieśli opłatę…”). Na 24 nowych parach niezgodności było 12, została 1: „Komisja przeprowadziła kontrolę.” → „Komisja wykona kontroli.”, bo „wykona” wygląda jak przymiotnik.

## [1.17.131] - 2026-12-18

### Added
- `CZAS` obejmuje zmianę czasu razem ze zmianą czasownika. „Klient kupił mieszkanie.” → „Klient nabędzie mieszkanie.” i „Ministerstwo ogłosiło konkurs.” → „Ministerstwo rozpisze konkurs.” dają alarm w obu kierunkach (wcześniej audyt nie zgłaszał nic). Reszta zdania musi zostać bez zmian, a osoba obu form musi się zgadzać.
- Bez alarmu zostają rzeczowniki i przymiotniki o końcówce czasu przeszłego („źródło” → „pochodzenie”, „trwała zmiana” → „istotna zmiana”, „sygnał” → „komunikat”) oraz czasowniki relacji („autor opisał” → „autor przedstawia”).

Na 20 nowych parach ze zmianą czasu niezgodności było 11, została 1: „Bank udzielił kredytu.” → „Bank przyzna kredyt.”, gdzie zmieniło się też dopełnienie.

## [1.17.130] - 2026-12-18

### Added
- `CZAS` obejmuje zmianę „jest” na „zostanie” i odwrotnie. „Wniosek jest rozpatrzony.” → „Wniosek zostanie rozpatrzony.” i „Dane są usunięte.” → „Dane zostaną usunięte.” dają alarm w obu kierunkach (wcześniej audyt nie zgłaszał nic). Bez alarmu zostaje zdanie z terminem, kolejnym krokiem albo warunkiem, tak jak przy „będzie”.
- `CZAS` obejmuje czas przyszły złożony tego samego czasownika: „Wysyłamy faktury co miesiąc.” → „Będziemy wysyłać faktury co miesiąc.” i „Bank pobiera opłatę.” → „Bank będzie pobierać opłatę.” dają alarm w obu kierunkach. „Wysyłamy paczkę.” → „Wyślemy paczkę.” nadal przechodzi bez alarmu, bo oba zdania mogą opisywać stałą procedurę.

### Fixed
- „Wysłaliśmy paczkę.” → „Wysyłamy paczkę.” i „Przysłał list.” → „Przysyła list.” dają `CZAS`. Wcześniej audyt nie łączył „wysłał” z „wysyła”.
- „Jeśli umowa jest podpisana” → „Jeśli umowa zostanie podpisana” nie daje już fałszywego `TRESC-WARUNKU`.

Na 32 nowych parach niezgodności było 13, została 0.

## [1.17.129] - 2026-12-18

### Added
- `CZAS` obejmuje zmianę „jest” na „będzie” i odwrotnie. „Usługa jest bezpłatna.” → „Usługa będzie bezpłatna.”, „Są dostępne trzy terminy.” → „Będą dostępne trzy terminy.” i „Wniosek jest rozpatrywany.” → „Wniosek będzie rozpatrywany.” dają alarm w obu kierunkach (wcześniej audyt nie zgłaszał nic). Bez alarmu zostaje zdanie z terminem („w niedzielę”, „jutro”, „od stycznia”, „za tydzień”, „w przyszłym roku”), kolejnym krokiem („po zalogowaniu”, „następnie”) albo warunkiem („w razie awarii”, „jeśli”, „gdy”).

### Fixed
- „Jeśli wniosek jest kompletny” → „Jeśli wniosek będzie kompletny” nie daje już fałszywego `TRESC-WARUNKU`: w warunku oba czasy znaczą to samo. Zmiana treści warunku nadal daje alarm.

Na 25 nowych parach niezgodności było 14, została 0.

## [1.17.128] - 2026-12-18

### Added
- Sygnał `TRWALOSC`: zniknęło albo doszło słowo o tym, jak długo trwa stan. „Sklep jest tymczasowo zamknięty.” → „Sklep jest zamknięty.”, „Pracownik został zatrudniony na stałe.” → „Pracownik został zatrudniony.” i „Opłata jest pobierana do odwołania.” → „Opłata jest pobierana.” dają alarm w obu kierunkach (wcześniej audyt nie zgłaszał nic). Słowa: „tymczasowo”, „czasowo”, „chwilowo”, „przejściowy”, „prowizoryczny”, „na razie”, „do odwołania”, „na czas określony”, „na stałe”, „trwale”, „bezterminowo”, „dożywotnio”, „na zawsze”, „na czas nieokreślony”. Bez alarmu zostaje „prawo do odwołania” i „do odwołania się”, zamiana na „obecnie” lub „w tej chwili”, ten sam czas trwania zapisany przymiotnikiem („na stałe” → „stała umowa”) i słowo przeniesione do sąsiedniego zdania.

### Fixed
- „Tymczasowo” → „trwale” i „chwilowo” → „dożywotnio” dają `PRZECIWIENSTWO` (wcześniej tylko lista zmienionych słów).
- „Na razie nie pobieramy opłat.” → „Obecnie nie pobieramy opłat.” nie daje już fałszywego `ZAKRES-NEGACJI`: przed „nie” stoi tylko określenie czasu, a nie podmiot.

Na 25 nowych parach niezgodności było 15, została 0.

## [1.17.127] - 2026-12-18

### Added
- Sygnał `PYTANIE`: to samo zdanie raz jest pytaniem, a raz stwierdzeniem. „Czy umowa jest ważna?” → „Umowa jest ważna.”, „Czy klient musi złożyć wniosek?” → „Klient musi złożyć wniosek.” i „Sąd przyjął skargę?” → „Sąd przyjął skargę.” dają alarm w obu kierunkach (wcześniej audyt nie zgłaszał nic). Bez alarmu zostaje pytanie z „jak”, „kto” i podobnymi, pytanie zależne („Nie wiem, czy…”), pytanie z odpowiedzią „Tak” oraz pytanie, obok którego stało już to samo stwierdzenie. Na 20 nowych parach niezgodności było 10, nie została żadna.

## [1.17.126] - 2026-12-18

### Fixed
- `TRESC-WYMOGU` czyta obowiązek zapisany rzeczownikiem czynności: „Klient jest zobowiązany do złożenia wniosku” → „Klient musi złożyć skargę”, „Klient ma obowiązek złożenia wniosku” → „Klient musi złożyć skargę” i „Klient ma obowiązek opłacenia składki” → „Klient jest zobowiązany do opłacenia faktury” dają alarm (wcześniej tylko możliwa parafraza `MODALNOSC`, bez śladu zmiany treści). „Klient jest zobowiązany do złożenia wniosku” → „Klient musi złożyć wniosek” zostaje parafrazą. Porównujemy tylko osiem znanych czynności i kilka typowych przedmiotów; lista przedmiotów i inna czynność („do zapłaty”, „do wyrażenia zgody”) nie są porównywane. Na 20 nowych parach niezgodności było 8, nie została żadna.

## [1.17.125] - 2026-12-18

### Fixed
- `TRESC-WYMOGU` czyta wymóg w wierszu z kilkoma zdaniami. Treść pochodzi ze zdania ze słowem wymogu albo z polecenia, nie z całego wiersza: „Witamy. Klient musi złożyć wniosek” → „Witamy. Klient ma obowiązek złożyć skargę”, „Trzeba podpisać umowę. Potem wyślij ją” → „Należy podpisać aneks. Potem wyślij ją” i „Witamy. Podpisz umowę” → „Witamy. Trzeba podpisać aneks” dają alarm (wcześniej tylko możliwa parafraza `MODALNOSC`, bez śladu zmiany treści). Wskazanie zaczyna się od tego zdania. Ta sama treść innym słowem wymogu zostaje parafrazą. Na 20 nowych parach niezgodności było 11, nie została żadna.

## [1.17.124] - 2026-12-18

### Fixed
- `TRESC-WYMOGU` porównuje obowiązek i pozwolenie z dłuższym podmiotem, do czterech słów: „Każdy klient banku musi złożyć wniosek” → „Każdy klient banku ma obowiązek złożyć skargę”, „Najemca lokalu mieszkalnego musi opłacić czynsz” → „Najemca lokalu mieszkalnego ma obowiązek opłacić fakturę” i „Każdy klient banku może złożyć wniosek” → „Każdy klient banku ma prawo złożyć skargę” dają alarm (wcześniej tylko możliwa parafraza `MODALNOSC`, bez śladu zmiany treści). Ta sama treść innym słowem wymogu zostaje parafrazą. Podmiot z „jeżeli” lub „kiedy” nie jest porównywany, tak jak wcześniej z „jeśli” i „gdy”. Na 20 nowych parach niezgodności było 10, nie została żadna.

## [1.17.123] - 2026-12-18

### Fixed
- Lista czynności w `TRESC-WYMOGU` ma jedną postać. Przedmiot bez czynności należy do poprzedniej czynności, więc „Trzeba złożyć wniosek i skargę oraz podać adres” → „Trzeba złożyć wniosek oraz podać adres” i „Złóż wniosek i skargę oraz podaj adres” → „Złóż wniosek oraz podaj adres” dają alarm (wcześniej brak alarmu i pusta lista słów). Powtórzony czasownik nie zmienia treści: „Trzeba podpisać umowę i aneks” → „Trzeba podpisać umowę i podpisać aneks” nie daje już fałszywego alarmu z 1.17.122, a „Trzeba złożyć wniosek i skargę oraz podać adres” → „Trzeba podać adres oraz złożyć wniosek i skargę” zostaje bez alarmu. Lista z czynnością spoza ośmiu znanych nadal nie jest porównywana.

## [1.17.122] - 2026-12-18

### Fixed
- `TRESC-WYMOGU` widzi dodaną lub usuniętą czynność, gdy wymóg wymienia kilka znanych czynności: „Trzeba złożyć wniosek i podać adres” → „Trzeba złożyć wniosek”, „Złóż wniosek i podaj adres” → „Złóż wniosek”, „Podpisz umowę” → „Podpisz umowę i opłać fakturę” i „Musisz podpisać umowę i dołączyć zdjęcie” → „Musisz dołączyć zdjęcie” dają alarm (wcześniej brak alarmu i pusta lista słów). Kolejność czynności i zmiana słowa wymogu nie zmieniają treści, więc „Złóż wniosek i podaj adres” → „Trzeba podać adres i złożyć wniosek” zostaje bez alarmu. Wcześniejszy test uznawał „Złóż wniosek” → „Złóż wniosek i opłać go” za brak zmiany; dodana czynność zmienia wymóg, więc ta para daje teraz alarm. Lista z czynnością spoza ośmiu znanych albo z samym przedmiotem między czynnościami nadal nie jest porównywana. Na 20 nowych parach niezgodności było 9, nie została żadna.

## [1.17.121] - 2026-12-18

### Fixed
- `TRESC-WYMOGU` widzi dodaną lub usuniętą możliwość wyboru: „Trzeba podpisać umowę lub aneks” → „Trzeba podpisać umowę”, „Podaj adres lub telefon” → „Podaj adres”, „Musisz złożyć wniosek lub skargę” → „Musisz złożyć skargę” i „Można złożyć wniosek lub skargę” → „Można złożyć wniosek” dają alarm (wcześniej brak alarmu i pusta lista słów). „Albo” i „bądź” znaczą tu to samo co „lub”, a kolejność nie zmienia wymogu, więc „umowę lub aneks” → „aneks lub umowę” zostaje bez alarmu. Zmianę samego spójnika („i” → „lub”) nadal pokazuje tylko `SPOJNIK`. Lista z „i” razem z „lub” nie jest porównywana. Na 20 nowych parach niezgodności było 9, nie została żadna.

## [1.17.120] - 2026-12-18

### Fixed
- `TRESC-WYMOGU` widzi dodany lub usunięty przedmiot wymogu: „Trzeba podpisać umowę” → „Trzeba podpisać umowę i aneks”, „Podaj adres” → „Podaj adres i numer telefonu”, „Klient musi opłacić fakturę” → „Klient musi opłacić fakturę i odsetki” i „Możesz wycofać zgodę” → „Możesz wycofać zgodę i wniosek” dają alarm (wcześniej brak alarmu i pusta lista słów). Kilka przedmiotów połączonych przez „i” lub „oraz” to jedna treść bez względu na kolejność, więc „Trzeba podpisać umowę i aneks” → „Należy podpisać aneks oraz umowę” zostaje parafrazą. Kilka czynności w jednym zdaniu oraz „lub” i „albo” nadal porównuje się ręcznie. Na 20 nowych parach niezgodności było 9, nie została żadna.

## [1.17.119] - 2026-12-17

### Fixed
- `TRESC-WYMOGU` porównuje też czynności spoza ośmiu znanych, gdy bezokolicznik zostaje, a zmienia się słowo wymogu: „Trzeba wypełnić wniosek” → „Należy wypełnić skargę”, „Klient musi wypełnić wniosek” → „Klient ma obowiązek wypełnić skargę”, „Możesz wyłączyć telefon” → „Można wyłączyć komputer” i „Należy wyłączyć telefon podczas seansu” → „Trzeba wyłączyć telefon po seansie” dają alarm (wcześniej tylko możliwa parafraza `MODALNOSC`, bez śladu zmiany treści). „Trzeba wypełnić wniosek” → „Należy wypełnić wniosek” i „Należy uzupełnić wniosek” zostają parafrazą. Przy tym samym słowie wymogu zmienione słowo nadal wskazuje lista słów. Polecenie z inną czynnością i zmiana czasownika przy innej treści zostają poza tą kontrolą.

## [1.17.118] - 2026-12-17

### Fixed
- `TRESC-WYMOGU` porównuje też treść pozwolenia: „Możesz podpisać umowę” → „Można podpisać aneks”, „Masz prawo podpisać umowę” → „Możesz podpisać aneks”, „Wolno złożyć wniosek” → „Można złożyć skargę” i „Klient może podpisać umowę” → „Klient ma prawo podpisać aneks” dają alarm (wcześniej tylko możliwa parafraza `MODALNOSC`). „Możesz podpisać umowę” → „Można podpisać umowę” i „Klient może” → „Klient ma prawo” przy tej samej treści zostają parafrazą. Przy tym samym słowie, np. „Można podpisać umowę” → „Można podpisać aneks”, zmienione słowo nadal wskazuje lista słów. Pozwolenie nie łączy się z wymogiem: „Można podpisać umowę” → „Trzeba podpisać aneks” daje samo `MODALNOSC`. Obejmuje te same czynności co przy „trzeba” i krótką treść (czynność i do trzech słów). Na 20 nowych parach niezgodności było 10, została 1 spoza tej poprawki (`PODMIOT` przy szyku).

## [1.17.117] - 2026-12-17

### Fixed
- `TRESC-WYMOGU` działa w punktach listy („- ”, „* ”, „• ”, „1. ”, „1) ”, „a) ”), także zawiniętych na drugi wiersz: „- Trzeba podpisać umowę” → „- Należy podpisać aneks”, „1) Podpisz umowę” → „1) Trzeba podpisać aneks” i „a) Należy złożyć wniosek” → „a) Złóż skargę” dają alarm (wcześniej tylko możliwa parafraza `MODALNOSC`). Znacznik nie należy do treści, więc „- Podpisz umowę” → „- Trzeba podpisać umowę” zostaje parafrazą, a „a) …” → „b) …” przy tej samej treści nie daje alarmu. Na 20 nowych parach niezgodności było 12, zostały 3 spoza tej poprawki (`LICZBA` przy zmianie numeru punktu, `PODMIOT` przy szyku).

## [1.17.116] - 2026-12-17

### Fixed
- `TRESC-WYMOGU` porównuje polecenie w trybie rozkazującym z „trzeba”, „należy” i „musisz”: „Podpisz umowę” → „Trzeba podpisać aneks”, „Dołącz kopię decyzji” → „Należy dołączyć kopię raportu” i „Musisz podpisać umowę” → „Podpisz aneks” dają alarm (wcześniej tylko możliwa parafraza `MODALNOSC`). „Podpisz umowę” → „Trzeba podpisać umowę” i „Umowę podpisz” nie dają tego alarmu. Między dwoma poleceniami, np. „Podpisz umowę” → „Podpisz aneks”, zmienione słowo nadal wskazuje lista słów. Obejmuje to te same czynności co przy „trzeba”.
- Kilka zmienionych wymogów w jednym tekście łączy się w pary według czynności: „Trzeba złożyć wniosek. Podaj adres.” → „Trzeba złożyć raport. Trzeba podać kod.” daje dwa alarmy zamiast żadnego. Na 20 nowych parach niezgodności było 7, nie została żadna.

## [1.17.115] - 2026-12-17

### Fixed
- `TRESC-WYMOGU` działa też przy obowiązku osoby lub roli: „Klient musi podpisać umowę” → „Klient musi podpisać aneks”, „Klient ma obowiązek podpisać umowę” → „Klient musi podpisać aneks”, „Klientka jest zobowiązana podpisać umowę” → „Klientka musi podpisać aneks” i „Musimy złożyć wniosek” → „Musimy wycofać wniosek” dają alarm (wcześniej brak alarmu). Podmiot należy do porównania, więc „Umowę musi podpisać klient” → „Klient musi podpisać umowę” nie daje tego alarmu.
- „Musisz” i „masz obowiązek” porównują treść z „trzeba” i „należy”: „Musisz podpisać umowę” → „Trzeba podpisać aneks” i „Masz obowiązek podpisać umowę” → „Należy podpisać aneks” dają `TRESC-WYMOGU` (wcześniej tylko możliwa parafraza `MODALNOSC`). „Musisz podpisać umowę” → „Trzeba podpisać umowę” zostaje parafrazą. Na 20 nowych parach niezgodności było 12, nie została żadna.

## [1.17.114] - 2026-12-17

### Fixed
- `TRESC-WYMOGU` działa też przy „należy”: „Należy podpisać umowę” → „Należy podpisać aneks”, „Należy złożyć wniosek” → „Należy wycofać wniosek” i „Należy dołączyć kopię decyzji” → „Należy dołączyć kopię raportu” dają alarm (wcześniej brak alarmu). „Należy umowę podpisać” i „Trzeba podpisać umowę” zostają tym samym wymogiem.
- Zmiana treści wymogu przy zmianie słowa obowiązku daje `TRESC-WYMOGU` zamiast braku alarmu albo samego `MODALNOSC`: „Trzeba podpisać umowę” → „Należy podpisać aneks”, „Wymagane jest złożenie wniosku” → „Należy złożyć skargę”. Wspólne porównanie obejmuje tylko treść w postaci „bezokolicznik + przedmiot”; inne zapisy, np. „Wymagana jest zgoda rodzica” → „Wymaga się zgody rodzica”, porównuje się jak dotąd. Na 17 nowych parach niezgodności było 10, nie została żadna.

## [1.17.113] - 2026-12-17

### Fixed
- „Trzeba, żeby klient zapłacił” i „Nie jest konieczne, aby klient podpisał” przypisują obowiązek roli ze zdania z „aby”, więc para z „Klient musi zapłacić” albo „Klient nie musi podpisywać” trafia do możliwych parafraz zamiast fałszywego `MODALNOSC` i `PODMIOT`. Rola musi pasować liczbą do czasownika („klienci podpisali”). Alarm zostaje przy innej roli („Pracownik musi zapłacić”), innej sile („Klient nie może podpisać”) i przy samym fakcie („Klient podpisał umowę” → „Klient musi podpisać umowę”).
- `PODMIOT` nie porównuje wielkości liter: „klient” z nazwy roli i „Klient” z początku zdania to ta sama osoba. „Klient musi podpisać umowę” → „Klient podpisuje umowę” daje już tylko `MODALNOSC` (od 1.17.50 dawało też fałszywe `PODMIOT`), a „Pracownik podpisuje umowę” nadal daje `PODMIOT`. Na 27 nowych parach niezgodności było 13, nie została żadna. Znika też ostatnia niezgodność z 1.17.111.

## [1.17.112] - 2026-12-17

### Fixed
- „Nie mam pojęcia, kiedy” zaczyna pytanie zależne tak jak „nie wiem, kiedy”, więc nie daje fałszywego `WARUNEK`: „Nie wiem, kiedy przyjdzie” → „Nie mam pojęcia, kiedy przyjdzie”.
- Pytanie zależne z przecinkiem za nim też nie jest warunkiem: „Nie wiem, kiedy przyjdzie” → „Nie wiem, kiedy przyjdzie, ale zadzwonię” i „Zapytaj, kiedy przyjdzie, i daj znać” → „Zapytaj, kiedy przyjdzie, a potem daj znać” nie dają `WARUNEK`. Alarm zostaje przy usuniętym warunku: „Kiedy przyjdzie, zadzwonię” → „Zadzwonię”. Na 14 nowych parach niezgodności były 4, została 1 („Nikt nie ma pojęcia” → „Nie wiadomo” zmienia przeczenie).

## [1.17.111] - 2026-12-17

### Fixed
- „Możesz nie X” i „nie musisz X” mówią to samo: zwalniają z czynności, nie zabraniają jej. Taka para trafia do możliwych parafraz zamiast fałszywego `MODALNOSC`: „Nie musisz przychodzić na spotkanie” → „Możesz nie przychodzić na spotkanie”, „Pracownik nie musi podpisywać listy” → „Pracownik może nie podpisywać listy”, „Nie muszę tego robić” → „Mogę tego nie robić”, „Nie trzeba składać wniosku” → „Można nie składać wniosku”. Na 27 nowych parach niezgodności było 12, została 1: „Nie jest konieczne, aby klient podpisał umowę” → „Klient nie musi podpisywać umowy”.

### Changed
- „Może nie” liczy się jako brak obowiązku tylko wtedy, gdy zaraz po „nie” stoi bezokolicznik (dopuszczalny jest jeden zaimek przed „nie”, np. „tego”, „go”). Alarm zostaje przy „nie możesz nie przyjść” (to obowiązek), „można nie tylko płacić kartą”, „możesz nie przychodzić” → „musisz przychodzić” lub „możesz przychodzić” oraz przy zmianie osoby („Klient nie musi” → „Pracownik może nie”).

## [1.17.110] - 2026-12-17

### Fixed
- Liczba z przecinkiem dziesiętnym nie ucina już treści warunku: „gdy ma średnią 5,0” to cały warunek, a nie „gdy ma średnią 5” i reszta „0”. Przestawienie takiego zdania nie daje fałszywego `TRESC-WARUNKU`: „Uczeń dostaje nagrodę, gdy ma średnią 5,0” → „Gdy uczeń ma średnią 5,0, dostaje nagrodę”, „Kierowca nie może prowadzić, jeśli ma 0,2 promila” → „Jeśli kierowca ma 0,2 promila, nie może prowadzić”. Warunek złamany między wierszami też łączy się przy takiej liczbie. Na 15 nowych parach niezgodności były 2, nie została żadna.

### Changed
- Test przeniesionego podmiotu ma nową nazwę `scripts/condition-move.test.mjs` i obejmuje też liczby z przecinkiem.

## [1.17.109] - 2026-12-17

### Fixed
- Wspólny podmiot przeniesiony ze zdania głównego do warunku postawionego na początku nie daje już fałszywego `TRESC-WARUNKU` ani `KOLEJNOSC`: „Klient płaci, gdy odbiera towar” i „Gdy klient odbiera towar, płaci”, „Pracownik nie dostanie premii, jeśli nie wykona planu” i „Jeśli pracownik nie wykona planu, nie dostanie premii”. Dotyczy „jeśli”, „jeżeli”, „gdy”, „kiedy”, „o ile” i innych spójników z `scripts/order.mjs`. Na 28 nowych parach niezgodności było 10, została 1.

### Changed
- Przechodzą najwyżej dwa słowa z początku zdania głównego. Muszą stanąć zaraz po spójniku, a reszta obu zdań musi zostać bez zmian. Przysłówki, partykuły, przyimki i spójniki nie są podmiotem, więc „Zawsze płacisz, gdy kupujesz bilet” → „Gdy zawsze kupujesz bilet, płacisz” daje alarm. Wspólny test słowa jest w `scripts/order.mjs` i służy obu sygnałom.

### Known limitations
- Gdy warunek ma liczbę z przecinkiem („Uczeń dostaje nagrodę, gdy ma średnią 5,0” → „Gdy uczeń ma średnią 5,0, dostaje nagrodę”), zostaje `TRESC-WARUNKU`.

## [1.17.108] - 2026-12-17

### Fixed
- Zdanie z „kiedy” przeniesione przed zdanie główne albo za nie nie daje już fałszywego `WARUNEK` ani `KOLEJNOSC`: „Nie otwieraj obudowy, kiedy urządzenie jest włączone” i „Kiedy urządzenie jest włączone, nie otwieraj obudowy”, „Zadzwoń, kiedy dojedziesz” i „Kiedy dojedziesz, zadzwoń”. Zamiana „kiedy” na „gdy” w tym samym miejscu i „tylko wtedy, kiedy” na „tylko wtedy, gdy” też przechodzą bez alarmu. Na 55 nowych parach niezgodności było 38, zostały 2.
- Zmieniona treść warunku z „kiedy” na końcu zdania daje `TRESC-WARUNKU`, tak jak przy „gdy”: „Zadzwoń, kiedy dojedziesz” → „Zadzwoń, kiedy wyjedziesz”.

### Changed
- „Kiedy” po przecinku na końcu zdania liczy się jako warunek. Nie liczy się po słowach wiedzy i pytania („nie wiem, kiedy”, „zapytaj, kiedy”, „nie jestem pewien, kiedy”), po słowach mówienia z zaimkiem („powiedz mi, kiedy”), po nazwie czasu („dzień, kiedy”, „chwila, kiedy”), w pytaniu i w „kiedy indziej”. Wzorzec tych słów jest w `scripts/meaning.mjs` i służy obu sygnałom.
- `scripts/order.mjs` przy przestawionym zdaniu podrzędnym bierze też pod uwagę „kiedy”.

### Known limitations
- „Nie wiem, kiedy przyjdzie” → „Nie wiem, czy przyjdzie” nie daje alarmu. Pytanie zależne porównaj ręcznie.
- Gdy podmiot przeszedł do zdania podrzędnego („Klient płaci, kiedy odbiera towar” → „Kiedy klient odbiera towar, płaci”), zostaje `TRESC-WARUNKU`, tak jak przy „gdy” i „jeśli”.

## [1.17.107] - 2026-12-17

### Fixed
- Zdanie podrzędne przeniesione przed zdanie główne albo za nie nie daje już fałszywego `KOLEJNOSC`, gdy sens został ten sam: „Nie płacisz, jeśli masz kartę” i „Jeśli masz kartę, nie płacisz”, „Nie pobieramy opłat, gdy konto jest nieaktywne” i „Gdy konto jest nieaktywne, opłat nie pobieramy”, „Nie wydamy towaru, dopóki nie zapłacisz 100 zł” i „Dopóki nie zapłacisz 100 zł, nie wydamy towaru”. Na 83 nowych parach fałszywych alarmów było 40, zostały 3.
- Dotyczy zdań z „jeśli”, „jeżeli”, „gdy”, „dopóki”, „zanim”, „ponieważ”, „skoro”, „chociaż”, „choć”, „gdyby”, „o ile”, „chyba że” i „mimo że”, także z „to” lub „wtedy” po przecinku, po dwukropku, na liście, w Markdown i po złamaniu wiersza.

### Changed
- `scripts/order.mjs` rozpoznaje zdanie, które różni się od zdania pierwszej wersji tylko miejscem zdania podrzędnego. Zdanie podrzędne musi mieć te same słowa w tym samym szyku. W zdaniu głównym może zmienić się szyk, gdy każde „nie”, przyimek i liczba stoją przy tym samym słowie. Wartości przestawionego zdania wracają wtedy na miejsce z pierwszej wersji, a dalsze porównanie kolejności działa jak dotąd.
- Zamienione kwoty, przeczenie przy innym słowie i inny warunek nadal dają alarm: „Jeśli masz kartę, zapłać 10 zł” zamiast „Zapłać 5 zł, jeśli masz kartę”, „Jeśli nie masz karty, płacisz”, „Nie masz karty, jeśli płacisz”.

### Known limitations
- „Kiedy”, „aby” i „żeby” są pominięte, bo „Powiedz, kiedy wracasz” to pytanie, a „Nie przyszedłem, żeby się kłócić” przeczy celowi. „Nie otwieraj obudowy, kiedy urządzenie jest podłączone” → „Kiedy urządzenie jest podłączone, nie otwieraj obudowy” nadal daje `WARUNEK`.
- Gdy podmiot przeszedł ze zdania głównego do podrzędnego („Pracownik nie dostanie premii, jeśli nie wykona planu” → „Jeśli pracownik nie wykona planu, nie dostanie premii”), alarm zostaje.
- Przecinek w cytacie lub nawiasie zdania podrzędnego, tabele oraz zdanie przestawione razem z innym zdaniem nadal mogą dawać alarm.

## [1.17.106] - 2026-12-17

### Added
- Sygnał `ZAKRES-NEGACJI` zgłasza przeczenie przeniesione do innej części zdania przy tej samej liczbie przeczeń. Dotąd taka zmiana przechodziła bez alarmu: „Klient nie zgłosił, że towar jest uszkodzony” → „Klient zgłosił, że towar nie jest uszkodzony”, „Nie wiemy, czy dostawa dotrze w piątek” → „Wiemy, że dostawa nie dotrze w piątek”, „Nie polecamy tego produktu osobom, które mają alergię” → „Polecamy ten produkt osobom, które nie mają alergii”, „Nie ulega wątpliwości, że termin płatności minął” → „Termin płatności nie minął”, „Nie ma dowodów, że urządzenie było uszkodzone” → „Urządzenie nie było uszkodzone”.
- Alarm wskazuje oba „nie”: to, które zniknęło sprzed pierwszej czynności, i to, które stanęło przed drugą.

### Changed
- Nowy moduł `scripts/scope.mjs` porównuje, które słowo zaprzecza każde „nie” i w której części zdania stoi. Części rozdzielają przecinek, średnik, dwukropek oraz „że”, „czy”, „żeby”, „aby”, „by” i „iż”. Po „jest”, „został”, „będzie” i „powinien” przeczenie obejmuje też następne słowo: „nie została wydana”.
- Alarmu nie ma, gdy przeczenie zostało przy tej samej czynności, a zmienił się szyk lub strona: „Urząd nie wydał decyzji” i „Decyzja nie została wydana przez urząd”, „Komisja nie przyjęła wniosku, który złożono po terminie” i „Wniosku, który złożono po terminie, komisja nie przyjęła”. Nie ma go też, gdy obie czynności stoją w tej samej części zdania („Nie udało się naprawić usterki” i „Usterki nie naprawiono”), po „nie jest prawdą, że”, „nie jest tak, że” i „nie zdarzyło się, żeby” oraz po czasownikach, przy których przeniesienie „nie” nie zmienia sensu: „Nie sądzę, że termin jest realny” i „Sądzę, że termin nie jest realny”.
- Gdy w zdaniu stoi już inny alarm o przeczeniu, warunku lub kolejności, drugiego alarmu nie ma.
- W spisie sygnałów w `docs/README.md` przybył brakujący wiersz `ZAKRES-NEGACJI`.

### Known limitations
- Moduł liczy tylko słowo „nie”. Przeczenia zapisane przez „bez”, „ani”, „brak” i przedrostek „nie-” czytają inne sygnały.
- Przeciwne słowo pod tym samym przeczeniem nadal nie daje alarmu: „Nie zapomnij o podpisie” → „Nie pamiętaj o podpisie”.
- Część zdania wyznaczają przecinki i spójniki, bez rozbioru składniowego. Przeczenia przeniesionego między dwiema czynnościami bez przecinka („Nie próbował naprawić usterki” → „Próbował nie naprawić usterki”) ten moduł nie zgłasza. Taką parę wychwytują tylko inne sygnały, w tym przykładzie `PRZECIWIENSTWO`.
- Lista czasowników, przy których przeniesienie „nie” nie zmienia sensu, jest zamknięta: „sądzić”, „myśleć”, „uważać”, „wydawać się”, „przypuszczać”, „wierzyć”, „chcieć”, „spodziewać się”, „wyglądać”. Przy innych czasownikach skrypt pyta o zakres przeczenia.
- Przestawione zdanie podrzędne z „jeśli” lub „gdy” obok „nie” nadal bywa zgłaszane jako `KOLEJNOSC`, choć sens jest ten sam: „Nie pobieramy opłat, gdy konto jest nieaktywne” i „Gdy konto jest nieaktywne, opłat nie pobieramy”. Tak było też przed tą wersją.

## [1.17.105] - 2026-12-17

### Fixed
- Zaimek przeczący obok „nie” nie daje już zbędnego alarmu `NEGACJA`, gdy drugie zdanie mówi to samo inaczej: „Nikt nie zgłosił uwag” i „Uwag nie zgłoszono”, „Żaden wniosek nie został odrzucony” i „Nie odrzuciliśmy żadnego wniosku”, „Żadna oferta nie wpłynęła” i „Nie wpłynęła ani jedna oferta”, „Nic nie zmieniamy” i „Niczego nie zmieniamy”, „Nigdy nie prosimy o hasło” i „W żadnym przypadku nie prosimy o hasło”. „Nikt nie może wejść” i „Nie można wejść” nie dają też alarmu `MODALNOSC`.
- Dwa przeczenia zapisane jako twierdzenie trafiają do możliwych parafraz zamiast alarmów `NEGACJA` i `MODALNOSC`: „Nie jest wykluczone, że termin się przesunie” i „Termin może się przesunąć”, „Nie można nie zgodzić się z autorem” i „Trzeba zgodzić się z autorem”, „Nie ma przeszkód, aby rozpocząć prace” i „Prace można rozpocząć”, „Regulamin nie zabrania wprowadzania psów” i „Wolno wprowadzać psy”, „Nie brakuje chętnych” i „Chętnych jest wielu”, „Decyzja nie jest nieodwołalna” i „Decyzja jest odwołalna”, „Wynik nie pozostaje bez wpływu na ocenę” i „Wynik ma wpływ na ocenę”.
- Trzy utarte zwroty z przeczeniem też trafiają do możliwych parafraz: „Nie zapomnij zabrać dowodu” i „Pamiętaj, aby zabrać dowód”, „Nie ulega wątpliwości, że termin minął” i „Termin na pewno minął” albo „Bez wątpienia termin minął”, „Nie obyło się bez opóźnień” i „Były opóźnienia”. Alarm zostaje, gdy pewność słabnie („Termin chyba minął”) albo sens się odwraca („Obyło się bez opóźnień”, „Zapomnij o podpisie”).
- „Nie podlega” z nazwą czynności i „nie można” z tą czynnością znaczą to samo: „Bilet nie podlega wymianie” i „Biletu nie można wymienić”, „Zaliczka nie podlega zwrotowi” i „Zaliczki nie można zwrócić”.
- „Nie tylko kierownik, ale także zastępca podpisuje protokół” i „Protokół podpisują kierownik i zastępca” nie dają alarmów `NEGACJA` i `WARUNEK`, gdy obie osoby zostały, a „tylko” nie wróciło.
- „Nie wszyscy pracownicy otrzymali premię” i „Część pracowników nie otrzymała premii” nie dają alarmów `NEGACJA` i `ZAKRES`. Tak samo „nie każdy” i „niektóre”.

### Changed
- Nowy moduł `scripts/litotes.mjs` uzgadnia te pary po przeczeniach ukrytych w słowie. Gdy przeczenie naprawdę zniknęło albo doszło, alarm zostaje: „Nikt nie zgłosił uwag” → „Uwagi zgłoszono”, „Nie jest wykluczone, że termin się przesunie” → „Termin się przesunie”, „Nie wszyscy otrzymali premię” → „Wszyscy otrzymali premię” albo „Pracownicy nie otrzymali premii”, „Nie tylko kierownik, ale także zastępca” → „tylko kierownik”.
- W `evals/audit.json` para „Nikt nie zgłaszał uwag” → „Nie zgłaszano uwag” przeszła do par bez alarmu. Alarm `NEGACJA` sprawdza teraz para „Nikt nie zgłaszał uwag” → „Kierownik nie zgłaszał uwag”.

### Known limitations
- „Urząd nie odmówił wydania zgody” → „Urząd wydał zgodę” nadal daje `NEGACJA`. To celowe: brak odmowy nie oznacza jeszcze zgody.
- „Nigdy nie prosimy o hasło” → „Nie prosimy o hasło” oraz „Nikt z zarządu nie podpisał umowy” → „Umowy nie podpisano” dają alarm, bo zmienia się siła albo zakres zdania.
- Pary są rozpoznawane po zamkniętej liście konstrukcji. Inne zapisy nadal dają alarm `NEGACJA`, choć sens jest ten sam: „Trudno się nie zgodzić z autorem” i „Trzeba zgodzić się z autorem”, „Nie da się ukryć, że koszty wzrosły” i „Koszty wyraźnie wzrosły”, „Nie jest tajemnicą, że koszty wzrosły” i „Wiadomo, że koszty wzrosły”, „Nie ukrywamy, że projekt jest trudny” i „Przyznajemy, że projekt jest trudny”, „Nie bez powodu wybraliśmy ten termin” i „Mieliśmy powód, aby wybrać ten termin”. Samo „To nie jest niemożliwe” i „To jest możliwe” też daje alarm, bo zdania nie mają innego wspólnego słowa.
- Przeczenie przeniesione na inne słowo przy tej samej liczbie przeczeń nie daje alarmu: „Nie ulega wątpliwości, że termin minął” → „Termin nie minął”, „Nie zapomnij o podpisie” → „Nie pamiętaj o podpisie”. Tak było też przed tą wersją.

## [1.17.104] - 2026-12-17

### Added
- Sygnał `ZRODLO` zgłasza usunięte źródło ustalenia zapisane rzeczownikiem, np. „Badanie wykazało spadek sprzedaży” → „Sprzedaż spadła”, „Z raportu wynika wzrost kosztów” → „Koszty wzrosły” i „Kontrola wykazała braki w dokumentacji” → „W dokumentacji są braki”. Gdy źródło zostało w innym zapisie („W analizie znaleźliśmy błędy”), alarmu nie ma.
- Sygnał `NEGACJA` czyta „bez” z rzeczownikiem czynności jak przeczenie tej czynności, np. „Technik odszedł bez wyłączenia maszyny” i „Technik odszedł i nie wyłączył maszyny”. Zna też pary dokonane i niedokonane: „bez wychodzenia z domu” i „nie wyjdziesz z domu”, „bez podawania hasła” i „nie podasz hasła”.
- „Pogoda jest niezła” → „Pogoda jest zła” daje teraz `NEGACJA`.

### Fixed
- „Bez podania hasła nie zalogujesz się” i „Jeśli nie podasz hasła, nie zalogujesz się” stawiają ten sam warunek, więc nie dają alarmu `WARUNEK`. Dotyczy to też „jeżeli”, „gdy” i „o ile”.
- W zdaniu z dwoma przeczeniami skrypt łączy w parę tylko przeczenie przy tej samej czynności. „W razie niepodania numeru zamówienia przyjmiemy zwrot” → „Jeśli nie podasz numeru zamówienia, nie przyjmiemy zwrotu” daje teraz `NEGACJA`, a para z „nie przyjmiemy zwrotu” w obu wersjach nie daje już zbędnego alarmu.
- Krótkie przymiotniki z „nie” zapisane osobno nie dają już alarmu: „Koszt jest nieduży” i „Koszt nie jest duży”, tak samo „niemały”, „niemiły”, „niedługi” i „nietani”.

### Known limitations
- „Bez” z rzeczownikiem, który nie nazywa czynności, np. „bez zgody rodzica” i „jeśli rodzic nie wyrazi zgody”, nadal daje alarmy `NEGACJA` i `WARUNEK`.
- „To nieprawda” i „To nie jest prawda” dają zbędny alarm `NEGACJA`.
- Źródło ustalenia skrypt rozpoznaje po zamkniętej liście słów (badanie, raport, analiza, kontrola, audyt, pomiar, test i podobne) oraz czasowników (wykazać, wskazywać, pokazać, ujawnić, wynikać).

## [1.17.103] - 2026-12-17

### Added
- Sygnał `CZAS` odróżnia plan od faktu, np. „Planujemy otwarcie trzech sklepów” → „Otworzyliśmy trzy sklepy”, „Chcemy skrócić kolejki” → „Skróciliśmy kolejki” i „Obniżyliśmy ceny, aby zwiększyć sprzedaż” → „Obniżyliśmy ceny i zwiększyliśmy sprzedaż”. Wcześniej taka zmiana przechodziła bez uwag.
- Sygnał `NEGACJA` czyta przeczenie ukryte w słowie, np. „W przypadku nieopłacenia faktury” → „Jeśli opłacisz fakturę”, „Wstęp jest bezpłatny” → „Za wstęp płacisz” i „Prosimy o niepalenie” → „Prosimy palić”.
- Sygnał `WARUNEK` zgłasza zgubiony warunek, np. „Warunkiem otrzymania zwrotu jest zachowanie paragonu” → „Otrzymasz zwrot i zachowasz paragon”.
- Sygnał `RELACJA-CZASU` zgłasza odwróconą kolejność czynności, np. „Po opłaceniu faktury wyślemy towar” → „Wyślemy towar, zanim opłacisz fakturę”.
- Moduły `scripts/clauses.mjs` i `scripts/hidden.mjs` z testami i opis w dokumentacji.

### Fixed
- Rzeczownik zamieniony na zdanie z czasownikiem nie daje już alarmu, gdy czynność i siła wypowiedzi zostały. Dotyczy to par takich jak „Po otrzymaniu wpłaty” i „Gdy otrzymamy wpłatę”, „Warunkiem zwrotu jest zachowanie paragonu” i „jeśli zachowasz paragon”, „Do zadań komisji należy ocena wniosków” i „Komisja ocenia wnioski”, „Podczas awarii” i „W przypadku awarii”. Para trafia do możliwych parafraz.
- Zachowane przeczenie w innym zapisie trafia do możliwych parafraz: „Za niedotrzymanie terminu grozi kara” i „Jeśli nie dotrzymasz terminu, grozi ci kara”, „Nieopłacone faktury” i „Faktury, których nie opłacisz”, „Wstęp jest bezpłatny” i „Za wstęp nie płacisz”.
- „Istnieje konieczność wymiany filtra” i „Trzeba wymienić filtr” oraz „Firma zastrzega sobie prawo do zmiany cen” i „Firma może zmienić ceny” mają tę samą siłę, więc nie dają alarmu `MODALNOSC`.
- „Badanie wykazało spadek sprzedaży” i „Badanie wykazało, że sprzedaż spadła” nie dają już alarmu `ZRODLO`.

### Known limitations
- „Aplikacja umożliwia wysyłanie plików” → „Aplikacja wysyła pliki” i „Termin płatności wynosi 14 dni” → „Zapłać w ciągu 14 dni” nadal dają alarm `MODALNOSC`.
- Usunięte źródło zapisane rzeczownikiem, np. „Badanie wykazało spadek sprzedaży” → „Sprzedaż spadła”, przechodzi bez alarmu `ZRODLO`.
- Przeczenie w przymiotniku opisane zdaniem, np. „niewielki ból” i „ból, który nie był duży”, daje zbędny alarm `NEGACJA`.
- W bardzo długim dokumencie, w którym zmieniono kilkaset różnych zdań tego rodzaju, skrypt pomija porównanie rzeczownika ze zdaniem i przeczenia w słowie. Zostają wtedy zwykłe alarmy do sprawdzenia. Granica to milion par zdań o wspólnym słowie.

## [1.17.102] - 2026-12-17

### Added
- Raport porównania podaje zdania, w których zmieniło się jedno słowo albo krótkie określenie, np. „Plik usuwamy” → „Plik archiwizujemy” i „wniosek” → „skargę”. Wcześniej taka zmiana przechodziła bez śladu. W JSON lista ma nazwę `words` i nie wpływa na kod wyjścia `--strict`.
- Sygnał `PRZECIWIENSTWO` zna kolory oraz kolejne pary, np. zwrot i pobranie opłaty, wszczęcie i umorzenie postępowania, przedłużenie i wypowiedzenie umowy, „załóż” i „zdejmij”, „czynny” i „zamknięty”.
- Moduł `scripts/words.mjs` z testami i opis w dokumentacji.

### Fixed
- Przestawione człony wyliczenia, np. „gotówką, kartą lub przelewem” → „przelewem, gotówką lub kartą”, nie dają już alarmu `PRZECIWIENSTWO`.
- Wymiana informacji między zdaniami o przeciwnych cechach, np. o dużym i małym zbiorniku, to jeden sygnał `ZAMIANA`. Wcześniej raport podawał dwa razy `PRZECIWIENSTWO`.

### Known limitations
- Lista zmienionych słów zawiera też synonimy, a zdania napisane od nowa trzeba porównać w całości.

## [1.17.101] - 2026-12-17

### Added
- Porównanie dwóch wersji zgłasza `PODMIOT`, gdy po przepisaniu na „ty” dwie różne role stały się jedną osobą, np. „Najemca płaci czynsz. Wynajmujący usuwa usterki.” → „Płacisz czynsz. Usuwasz usterki.”. Wcześniej taka zmiana przechodziła bez uwag.
- Sygnał `STRONA` zna kolejne role, np. członka, posiadacza, obywatela, kontrahenta, laureata, wypożyczającego i zwiedzającego.
- Porównanie czyta formy „powinieneś”, „powinniśmy” i „powinniście” oraz terminy „od razu” i „jak najszybciej”.
- Moduł `scripts/reader.mjs` z testami i opis w dokumentacji.

### Fixed
- Tekst przepisany z „klient może” na „możesz” daje jeden alarm `MODALNOSC` dla każdej roli. Wcześniej alarm pojawiał się przy każdym zdaniu. Kolejne zmiany są na liście możliwych parafraz.
- „Aplikacja pozwala”, „system umożliwia” i „posiada uprawnienia” to ta sama zgoda co „można” i „możesz”, więc taka zamiana nie daje alarmu.
- „W każdym czasie”, „w każdej chwili” i „w dowolnym momencie” nie dają już alarmu `ZAKRES`.
- Warunek, w którym zmieniła się tylko osoba, nie daje alarmu `TRESC-WARUNKU`, np. „jeśli klient zapłacił kartą” → „jeśli zapłaciłeś kartą”.

### Known limitations
- Skrypt nie wykryje dwóch ról zapisanych jako „ty”, jeśli czasownik zastąpiono synonimem. „Posiadacz” i „właściciel” oraz „obywatel” i „mieszkaniec” celowo dają alarm.

## [1.17.100] - 2026-12-17

### Added
- Porównanie dwóch wersji zgłasza jako `ADRES` zmianę domeny bez „www” i nazwy pliku, np. „firma.pl” → „firma.com” i „umowa.pdf” → „umowa.docx”. Wcześniej taka zmiana przechodziła bez uwag.
- Moduł `scripts/literals.mjs` z testami i opis w dokumentacji.

### Fixed
- Zamiana prostego cudzysłowu na polski nie daje już alarmu `CYTAT`. Dotyczy też kropki przeniesionej za cudzysłów, apostrofu i twardej spacji. Linter sam zalecał taką poprawkę, a audyt zgłaszał ją jako zmianę cytatu.
- Inny podział na grupy w numerze telefonu, konta, NIP i ISBN nie daje alarmu. Zmieniona cyfra to jedna uwaga z całym numerem, a nie osobna dla każdej grupy.
- Wyróżnienie, nawias i kropka przy adresie nie należą już do adresu, np. `**https://firma.pl/a**` i `_biuro@firma.pl_`. Wielkość liter w nazwie serwera też nie daje alarmu.
- „Zadzwoń pod numer 112 dziś” i „Dziś zadzwoń pod numer 112” nie dają już sygnału `KOLEJNOSC`.
- „Od 2024 m.in. w Łodzi” nie jest już czytane jako „2024 m”.

### Known limitations
- Skrypt zna popularne końcówki domen i plików. Dwa adresy zamienione miejscami w wyliczeniu nadal dają alarm.

## [1.17.99] - 2026-12-17

### Fixed
- Porównanie dwóch wersji nie zgłasza już kwot, liczb i terminów, gdy niezależne informacje tylko zmieniły kolejność, np. „Bilet kosztuje 20 zł. Parking kosztuje 10 zł.” po zamianie zdań. Dotyczy też akapitów, punktów listy i członów po przecinku.
- Alarm nadal pojawia się przy zamienionych czynnościach, krokach numerowanych, zdaniach bez podmiotu i zdaniach, które odsyłają do innych.
- Porównanie długich tekstów przyspieszyło. W 1.17.98 tekst z wieloma określeniami częstotliwości mógł zająć ponad 4 razy więcej czasu niż w 1.17.97.

### Added
- Moduł `scripts/reorder.mjs` z testami i opis w dokumentacji.

## [1.17.98] - 2026-12-17

### Added
- Sygnał `ZAMIANA` w porównaniu dwóch wersji: dwa zdania, punkty listy lub człony wymieniły się informacjami, np. „Oddział nr 1 działa w Krakowie. Oddział nr 2 działa w Gdyni.” po zamianie miast. Wcześniej taka zmiana przechodziła bez uwag, bo wszystkie słowa zostały w tekście.
- Sygnał nie obejmuje kolejności zdań, szyku, wyliczeń ani podziału i łączenia zdań. Nie powtarza też zamiany, którą pokazuje już dokładniejszy sygnał, np. `KWOTA`, `GODZINA` lub `NAZWA`.
- Moduł `scripts/exchange.mjs` z testami i opis w dokumentacji.

### Known limitations
- Skrypt nie wykrywa informacji przesuniętych w koło między trzema zdaniami ani zamiany połączonej z użyciem synonimów.

## [1.17.97] - 2026-12-17

### Added
- Sygnał `STRONA` w porównaniu dwóch wersji: inna strona umowy, rola lub grupa osób. Wcześniej zmiana „zgoda inwestora” na „zgoda wykonawcy” albo „dla dzieci” na „dla dorosłych” przechodziła bez uwag.
- Sygnał obejmuje też role zamienione miejscami, np. „zgoda klienta na wniosek sprzedawcy”. Nie zgłasza odmiany, szyku, liczby ani bliskich określeń, np. „klient” i „kupujący”.
- Moduł `scripts/parties.mjs` z testami i opis w dokumentacji.

### Fixed
- `NAZWA` wykrywa zmianę w jednym z kilku zdań o tym samym wzorze, np. w wykazie „Punkt 3 w mieście prowadzi Anna Nowak”. Wcześniej skrypt porównywał takie zdanie z sąsiednim i nic nie zgłaszał.
- „Umowa wynajmującego z najemcą” i „Umowa najemcy z wynajmującym” nie dają już sygnału `PRZECIWIENSTWO`.
- Przy sygnale `NAZWA` raport podaje pytanie kontrolne.

### Known limitations
- Skrypt zna zamkniętą listę ról. Nie zgłasza roli, która tylko zniknęła lub została dopisana. Zamianę bliskich określeń, np. „klient” na „konsument”, sprawdź ręcznie.

## [1.17.96] - 2026-12-17

### Added
- Sygnał `NAZWA` w porównaniu dwóch wersji: inna osoba, miejscowość, firma, instytucja lub program. Wcześniej zmiana „w Krakowie” na „w Gdańsku” albo „Jan Kowalski” na „Jan Nowak” przechodziła bez uwag.
- Sygnał obejmuje nazwy dodane, pominięte i zamienione miejscami. Nie zgłasza odmiany, skrótu z pierwszych liter nazwy, przymiotnika od nazwy miejsca ani wielkiej litery z grzeczności.
- Moduł `scripts/names.mjs` z testami i opis w dokumentacji.

### Known limitations
- Mniej znana nazwa na początku zdania wymaga ręcznej kontroli, jeśli nie występuje też w środku innego zdania. Przetłumaczona nazwa, np. „Customer Service” → „obsługa klienta”, daje sygnał.

## [1.17.95] - 2026-12-17

### Fixed
- Linter nie zgłasza już wcięć, wyrównania kolumn w tabeli i dwóch spacji łamiących wiersz Markdown jako `PODWOJNA-SPACJA`. W plikach z zagnieżdżonymi listami takie fałszywe sygnały zasłaniały prawdziwe uwagi.
- `CUDZYSLOW-ang`, `EM-DASH` i `EN-DASH-jako-mysl` pomijają nagłówek YAML, znaczniki i komentarze HTML, tytuły odnośników oraz kreskę w pustej komórce tabeli.
- `SKILL.md` i pliki w `references/` mają w całości polskie cudzysłowy „…”. Wcześniej 230 par kończył prosty znak.

### Added
- Moduł `scripts/layout.mjs` z testami i opis sygnałów `TYPO` w dokumentacji.

### Changed
- Testy szybkości mierzą czas procesora i uwzględniają tempo komputera. Obciążona maszyna w CI nie daje już fałszywego błędu.

### Known limitations
- Komentarz lub znacznik HTML rozłożony na kilka wierszy wymaga ręcznej kontroli. W DOCX wcięcie ze spacji nadal daje sygnał.

## [1.17.94] - 2026-12-17

### Added
- Sygnał `TEMAT`: zmiana sprawy, której dotyczy zdanie, np. „W sprawie opłat zadzwoń do biura” wobec „W sprawie kar zadzwoń do biura”. Wcześniej taka zmiana przechodziła bez sygnału.
- Sygnał `PODSTAWA`: zmieniony, usunięty lub dodany dokument albo inne kryterium, np. „Zgodnie z umową klient płaci z góry” wobec „Według cennika klient płaci z góry”, „umowa najmu” wobec „umowa dzierżawy”, „zgodnie z umową” wobec „wbrew umowie”.
- Moduł `scripts/topics.mjs` z testami. Zamiana przyimka („w kwestii” i „w sprawie”, „zgodnie z” i „według”) oraz przestawienie zwrotu nie dają sygnału.

### Fixed
- `ZRODLO` wykrywa zmianę autora raportu lub badań, np. „według raportu NIK” wobec „według raportu GUS”.
- „Według badań nastąpił wzrost” i „Na podstawie badań stwierdzono wzrost” oraz „według wytycznych ministerstwa” i „zgodnie z wytycznymi ministerstwa” nie dają już sygnału `ZRODLO`.

### Known limitations
- Pominięty temat i pominięta ogólna podstawa, np. „zgodnie z planem”, wymagają ręcznej kontroli. Skrypt nie sprawdza, czy skrót odpowiada pełnej nazwie dokumentu.

## [1.17.93] - 2026-12-17

### Fixed
- Uproszczenia, które zaleca skill, nie dają już sygnałów audytu, np. „w dniu dzisiejszym” → „dziś”, „na chwilę obecną” → „teraz”, „w przypadku, gdy” → „gdy”, „w temacie” → „w sprawie” i „nie ma możliwości zwrotu” → „nie można zwrócić”.
- `ZAKRES-NEGACJI` nie reaguje na przestawioną okoliczność, np. „W piątek sklep nie pracuje” i „Sklep nie pracuje w piątek”. Nadal zgłasza zmianę osoby, rzeczy i okoliczności.
- `MODALNOSC` wykrywa usunięte „możliwe, że” i „niewykluczone, że”, które zamienia domysł w fakt. Wcześniej taka zmiana przechodziła bez sygnału.
- „Według umowy klient płaci” i „Zgodnie z umową klient płaci” nie dają już sygnału `ZRODLO`.

### Added
- Moduły `scripts/phrases.mjs` i `scripts/leads.mjs` z testami.

### Known limitations
- Zmiana tematu, np. „W sprawie opłat zadzwoń” wobec „W sprawie kar zadzwoń”, i usunięcie „pewnie” wymagają ręcznej kontroli.

## [1.17.92] - 2026-12-17

### Fixed
- `PRZECIWIENSTWO` wykrywa zmianę chwili względem zdarzenia, np. „Opłatę pobieramy przy odbiorze” wobec „Opłatę pobieramy przed odbiorem”, „Decyzję ogłosimy na spotkaniu” wobec „Decyzję ogłosimy po spotkaniu” i „Zaliczkę wpłać w dniu podpisania umowy” wobec „Zaliczkę wpłać po podpisaniu umowy”. Wcześniej większość takich zmian przechodziła bez sygnału.
- Sygnał obejmuje też zamianę „przed” i „po” między dwiema czynnościami: „Przed wizytą zadzwoń, a po wizycie napisz” wobec „Po wizycie zadzwoń, a przed wizytą napisz”.

### Added
- Moduł `scripts/moments.mjs` z testami. „Przy odbiorze”, „w dniu odbioru”, „w chwili odbioru” i „podczas odbioru” czyta jako tę samą chwilę, więc takie uproszczenie nie daje sygnału.

### Known limitations
- Zmiana miejsca, np. „przy bramie” wobec „przed bramą”, oraz „przy wejściu” wobec „przed wejściem” wymaga ręcznej kontroli.

## [1.17.91] - 2026-12-17

### Fixed
- Samo złamanie wiersza w akapicie, punkcie listy, cytacie blokowym, cytacie w cudzysłowie i kodzie w grawisach nie daje już sygnałów. Wcześniej cytat rozdzielony między dwa wiersze wyglądał jak dwie zmiany `CYTAT`, a „w terminie 14” i „dni” w kolejnym wierszu jak zmiana liczby. Na akapitach własnej dokumentacji zawijanych do 60, 78 i 100 znaków liczba fałszywych różnic spadła z 492 do 1 na 1168 porównań.
- Zmiana w zdaniu złamanym na trzy wiersze lub więcej jest jednym sygnałem, a fragment, `line`, `column` i `endLine` wskazują miejsce w dokumencie autora.

### Added
- Moduł `scripts/wraps.mjs` z testami.

### Known limitations
- Krótkie wiersze, w których dalszy ciąg zaczyna się wielką literą lub liczbą, np. „10” i „000 zł”, audyt nadal czyta osobno, bo tak samo wyglądają adres i cennik. W zwykłym tekście punkt listy złamany bez wcięcia także wymaga ręcznej kontroli.

## [1.17.90] - 2026-12-17

### Fixed
- `GRANICA` wykrywa zmianę przyimka przy godzinie z kropką bez słowa „godz.”, np. „Zadzwoń po 8.00” wobec „Zadzwoń do 8.00” i „Wyjdź około 8.00” wobec „Wyjdź po 8.00”. Wcześniej taka zmiana przechodziła bez sygnału. To samo dotyczy „Zadzwoń do 15.” wobec „Zadzwoń po 15.”.
- Ta sama godzina w planie dnia i w godzinach otwarcia nie daje już fałszywych alarmów: „8.00 rejestracja” i „8:00 rejestracja”, „Czynne 9.00–17.00” i „Czynne 9–17”, „Kolacja: 7 wieczorem” i „Kolacja: 19.00”, „Przyjdź do 15.” i „Przyjdź do godz. 15.”.
- „O 18.00 gramy mecz” nie jest już czytane jak miara w gramach.

### Known limitations
- Numery i stosunki, np. „wersja 9.00”, „rozdział 8.10” i „skala 1.50”, audyt odróżnia od godzin po słowie przed liczbą. Przy nazwie spoza listy zmiana kropki na dwukropek może przejść bez sygnału.

## [1.17.89] - 2026-12-17

### Fixed
- `ROLE` wykrywa zamianę osób o nazwiskach na „-ska” i „-cka”, np. „Pan Nowak zapłacił pani Kowalskiej 100 zł” wobec „Pani Kowalska zapłaciła panu Nowakowi 100 zł”. Wcześniej taka zmiana przechodziła bez sygnału.
- Sygnał obejmuje też „Kowalscy” i „Kowalskim”, „Szewczenko” i „Szewczenkę”, „sąsiedzi” i „sąsiadów”, „uprawnieni” i „uprawnionym” oraz „sprzedawczyni” i „sprzedawczynię”.
- Nazwy osób związanych, np. `brat`, `sąsiad`, `partner`, `konkurent` i `wspólnik`, nie wyłączają już kontroli ról. „Brat oszukał Annę” wobec „Anna oszukała brata” daje `ROLE`, a „Jan jest bratem Piotra” wobec „Piotr jest bratem Jana” nadal przechodzi bez alarmu.
- Przy dwóch nieodmiennych nazwiskach z „pani” rolę wskazuje szyk: „Pani Nowak pożyczyła pani Wrona” wobec „Pani Wrona pożyczyła pani Nowak” daje `ROLE`.

### Known limitations
- Bez „pani” dwie nazwy o jednakowej formie wykonawcy i przedmiotu nadal wymagają ręcznej kontroli, np. „Czeskie przepisy zastąpiły polskie”.

## [1.17.88] - 2026-12-17

### Added
- Audyt porównuje treść tej samej sekcji, także gdy w redakcji zmieniła się kolejność sekcji. Działa w Markdown i w DOCX ze stylami nagłówków. Raport i pole `sections` wskazują przestawione nagłówki.
- Moduł `scripts/sections.mjs` z testami.

### Fixed
- Przestawienie sekcji razem z nagłówkami nie daje już fałszywych alarmów, np. `MODALNOSC`, `KWOTA` i `KOLEJNOSC`.
- Zamienione same nagłówki nad niezmienioną treścią, np. ceny dwóch pakietów pod nie swoimi nazwami, dają alarm. Wcześniej taka zmiana w prozie przechodziła bez sygnału.

### Known limitations
- Sekcje o powtórzonych nazwach, podsekcje przeniesione do innego rozdziału i akapity przestawione w tekście bez nagłówków nadal porównuje się w kolejności dokumentu.

## [1.17.87] - 2026-12-17

### Added
- Moduł `scripts/emphasis.mjs` z testami. W Markdown audyt porównuje teksty bez znaczników wyróżnienia, a w raporcie nadal pokazuje zapis autora.

### Fixed
- `Od **5** do **10** zł` wobec `5–10 zł`, `5 stopni **mrozu**` wobec `–5 stopni` i `**wpół** do ósmej` wobec `7.30` nie dają już fałszywych alarmów.
- Wyróżnienie w wyróżnieniu zapisane tym samym znakiem, np. `**Cena *netto***`, nie zmienia wyniku porównania, także po złamaniu wiersza.
- Nazwa ze słownika zapisana jako `Strefa ***próbna***` lub `**Strefa *próbna***` jest rozpoznawana.
- Bardzo długi akapit z wieloma wyróżnieniami bada się szybciej. Testy czasu mają osobny plik `scripts/long-text.test.mjs`, bo na Node 20 wynik zależał od liczby wcześniejszych testów.

## [1.17.86] - 2026-12-17

### Added
- `Strony 12–15` wobec `strony 12 i 15` oraz `3–5 zł` wobec `3 lub 5 zł` dają alarm `ZAKRES`, bo wypadają liczby ze środka. Wcześniej takie zmiany przechodziły bez sygnału.
- Moduł `scripts/ranges.mjs` z testami.

### Fixed
- `Od 8 do 16 lat` i `8–16 lat`, `od trzech do pięciu dni` i `3–5 dni` oraz `klasy od I do III` i `klasy 1–3` to ten sam przedział i nie dają już fałszywych alarmów.
- `Strony 12, 13 i 14` wobec `strony 12–14` i `15 i 16 maja` wobec `od 15 do 16 maja` nie dają alarmu.
- `Od –20°C do 40°C` wobec `od –20 do 40°C` i `5–10 stopni mrozu` wobec `od 5 do 10 stopni mrozu` nie dają już alarmów z listy ograniczeń wersji 1.17.85.

### Known limitations
- `2- do 4-osobowych` wobec `2–4-osobowych` nadal daje zbędny alarm.
- `Lata 2020/2021–2023/2024` wobec `lata 2020/2021 i 2023/2024` przechodzi bez sygnału.
- `Dopłata od 5 do 10 zł` wobec `dopłata 5–10 zł za osobę` przechodzi bez sygnału.
- `Biuro działa 9.00–17.00` wobec `biuro działa 9–17` daje alarm, bo przedział bez jednostki może oznaczać strony lub lata. Poprawione w 1.17.90.

## [1.17.85] - 2026-12-17

### Added
- Audyt widzi minus w każdym zapisie: `-5`, `–5`, `−5` i `minus pięć`. Zmiany `–200 zł` na `200 zł` i `minus 5 stopni` na `5 stopni` przechodziły wcześniej bez sygnału.
- `5 stopni mrozu` i `5 stopni poniżej zera` to dla audytu `–5 stopni`, także w przedziale `od 5 do 10 stopni mrozu`.
- `±5 mm`, `+/-5 mm` i `plus minus 5 mm` to ta sama tolerancja, a zmiana na `5 mm` daje alarm `MIARA`.
- Moduł `scripts/signs.mjs` z testami i wspólny `scripts/rewrite.mjs`, z którego korzysta też `quarters.mjs`.

### Fixed
- Inny zapis minusa i `+5°C` wobec `5°C` nie dają już fałszywych alarmów.

### Known limitations
- `Od –20°C do 40°C` wobec `od –20 do 40°C` oraz `5–10 stopni mrozu` wobec `od 5 do 10 stopni mrozu` nadal dają zbędne alarmy. Poprawione w 1.17.86.
- `Kilka stopni mrozu` wobec `kilka stopni` przechodzi bez sygnału.
- Łącznik przed liczbą zawsze oznacza minus, więc `Kawa -8 zł` wobec `Kawa – 8 zł` daje alarm `KWOTA`.

## [1.17.84] - 2026-12-17

### Added
- Audyt czyta godziny liczone od pełnej: `wpół do ósmej`, `kwadrans po ósmej`, `za pięć ósma`, `dziesięć minut przed północą`. Zmiany `o wpół do ósmej` na `do ósmej` i `kwadrans po ósmej` na `za kwadrans ósma` przechodziły wcześniej bez sygnału, a teraz dają alarm `GODZINA`.
- Moduł `scripts/quarters.mjs` z testami.

### Fixed
- `Wpół do ósmej` i `7.30`, `kwadrans po ósmej wieczorem` i `20.15` oraz `za kwadrans ósma` i `7.45` to ta sama godzina i nie dają już fałszywych alarmów. W wyniku audytu widać słowa z tekstu, a nie przeliczone cyfry.

### Known limitations
- `Pół godziny po ósmej` i `trzy kwadranse na ósmą` nie są przeliczane.
- Godzina rozbita na trzy wiersze, po jednym słowie w każdym, nie jest przeliczana.
- `O 18.00 gramy mecz` jest czytane jak miara w gramach, więc inny zapis tej godziny daje zbędny alarm `MIARA`. Poprawione w 1.17.90.

## [1.17.83] - 2026-12-17

### Added
- Alarm `GODZINA` obejmuje porę dnia przy godzinie. `O 3 w nocy` wobec `o 3 po południu` i `wyjazd o 5 rano` wobec `wyjazd o 5 po południu` przechodziły wcześniej bez sygnału.
- Moduł `scripts/clock.mjs` z testami.

### Fixed
- `O 8 wieczorem`, `o ósmej wieczorem` i `o 20.00` to ta sama godzina i nie dają już fałszywych alarmów. To samo dotyczy zakresów, np. `od 3 do 5 po południu` wobec `15.00–17.00`.
- Południe i północ łączą się z godziną: `do południa` wobec `do 12.00` i `od północy do 4 rano` wobec `od 0.00 do 4.00` nie dają alarmu.
- Godziny słownie bez słowa `godzina`, np. `od ósmej do szesnastej` wobec `w godzinach 8–16`, nie dają już alarmu `GRANICA`. Dotyczy to też pary `do godziny szesnastej` wobec `do 16:00`.

### Known limitations
- `Wpół do piątej` i `kwadrans po ósmej` wobec `16.30` i `20.15` nadal dają zbędny alarm. Poprawione w 1.17.84.
- `Od 8 do 10 wieczorem` jest czytane jako 20.00–22.00, więc wobec `8.00–22.00` pojawia się alarm.
- Sama liczba, np. `koło 8`, nie łączy się z `około 20.00` ani `około 8`, bo może być numerem.

## [1.17.82] - 2026-12-17

### Added
- Alarm `TERMIN` obejmuje porę dnia. `Lek przyjmuj rano` wobec `Lek przyjmuj w nocy` i `Mierz ciśnienie rano i wieczorem` wobec `Mierz ciśnienie rano i w południe` przechodziły wcześniej bez sygnału.
- Moduł `scripts/dayparts.mjs` z testami.

### Changed
- `rano` wobec `wieczorem` oraz `zmiana dzienna` wobec `zmiana nocna` dostają `TERMIN` zamiast `PRZECIWIENSTWO`, tak jak każda inna zmiana pory.

### Fixed
- `Co rano`, `każdego ranka` i `codziennie rano` znaczą to samo i nie dają już fałszywego alarmu `ZAKRES`. To samo dotyczy wieczoru i nocy.

### Known limitations
- Pora przy godzinie nie jest porównywana: `o 3 w nocy` wobec `o 3 po południu` przechodzi bez sygnału, a `o 8 wieczorem` wobec `o 20.00` daje alarm, choć godzina jest ta sama. Poprawione w 1.17.83.
- Dwa człony zamienione miejscami w całości, np. `Rano biega, a wieczorem czyta` wobec `Wieczorem czyta, a rano biega`, dają zbędny alarm `TERMIN`.

## [1.17.81] - 2026-12-17

### Added
- Moduł `scripts/dates.mjs` z testami: miesiąc zapisany liczbą rzymską albo cyframi.

### Fixed
- Data z miesiącem rzymskim jest już czytana jak każda inna data. `Umowę podpisano 15 III 2026 r.` wobec `15 marca 2026 r.`, `15.III.2026 r.` albo `15.03.2026 r.` dawało fałszywe alarmy `LICZBA` i `DATA`. To samo dotyczy zakresu i wyliczenia, np. `od 15 III do 3 IV 2026 r.` i `5 i 12 II 2026 r.`.
- Pojedynczy miesiąc zapisany liczbą nie daje już alarmu po zamianie na nazwę: `za III 2026 r.`, `za 03.2026 r.`, `za 03/2026` i `za marzec 2026 r.` znaczą to samo.
- Zmiana takiej daty daje jeden dokładny alarm zamiast dwóch, np. `15 III 2026 r.` wobec `15 kwietnia 2026 r.` tylko `DATA`.
- Zmiana przyimka przed miesiącem zapisanym liczbą daje alarm `RELACJA-CZASU`, np. `od 03.2026 r.` wobec `do marca 2026 r.`.
- Koniec wiersza w środku daty, np. `15 III` i w następnym wierszu `2026 r.`, nie rozdziela już jej na dwie części.

### Known limitations
- Data bez roku, np. `15 III` wobec `15 marca`, nadal daje alarm, choć dzień jest ten sam.

## [1.17.80] - 2026-12-17

### Added
- Alarm `TERMIN` obejmuje miesiąc i porę roku bez numeru dnia. `Od maja pracujemy zdalnie` wobec `Od czerwca pracujemy zdalnie`, `Raport za maj` wobec `Raport za czerwiec`, `Majowy raport` wobec `Czerwcowy raport`, `do końca maja` wobec `do maja` i `Latem biuro jest czynne krócej` wobec `Zimą biuro jest czynne krócej` przechodziły wcześniej bez sygnału.
- Alarm `ZAKRES-TYLKO` czyta „tylko” przed liczbą oraz słowo „dopiero”, np. `Tylko w domu kupisz 3 sztuki` wobec `W domu kupisz tylko 3 sztuki`.
- Moduł `scripts/months.mjs` z testami.

### Fixed
- Audyt nie przerywa już pracy, gdy oba zdania mają po dwa słowa „tylko”, które dotyczą innych wyrazów niż wcześniej, np. `Tylko w domu kupisz książkę, a tylko w biurze gazetę` wobec `W domu kupisz tylko książkę, a w biurze tylko gazetę`. Taka para dostaje teraz alarm `ZAKRES-TYLKO` dla każdego z nich.
- Wyliczenie i zakres tych samych miesięcy nie dają już alarmu: `od marca do maja` i `w marcu, kwietniu i maju`, `w lipcu i w sierpniu` i `w lipcu oraz sierpniu`, `w maju lub czerwcu` i `w maju albo w czerwcu`.
- Przestawienie miesiąca w zdaniu nie daje już alarmu `KOLEJNOSC`, np. `W maju zapłacisz 10 zł mniej` i `Zapłacisz 10 zł mniej w maju`.
- `Biuro działa w lipcu` wobec `Biuro działa od lipca` dostaje dokładniejszy alarm `RELACJA-CZASU` zamiast `TERMIN`, tak jak dzień tygodnia.

### Known limitations
- Pojedynczy miesiąc zapisany liczbą rzymską, np. `za III 2026 r.` wobec `za marzec 2026 r.`, daje alarm, choć termin jest ten sam. Zakres `I–III 2026 r.` audyt czyta poprawnie. Poprawione w 1.17.81.
- Pora dnia zmieniona z `rano` na `w nocy` albo `w południe` przechodzi bez sygnału, tak jak w poprzednich wersjach. Poprawione w 1.17.82.

## [1.17.79] - 2026-12-17

### Added
- Alarm `GRANICA` obejmuje datę po słowie „dnia” i „dniem”. `Wniosek złóż do dnia 15 maja` wobec `Wniosek złóż po 15 maja`, `Umowa obowiązuje od dnia 1 marca` wobec `Umowa obowiązuje przed 1 marca` i `Zadzwoń do godziny 15` wobec `Zadzwoń o 15` przechodziły wcześniej bez sygnału.
- Alarm `ZAKRES` odróżnia `4–6 maja` od `4 i 6 maja`.
- Moduł `scripts/boundaries.mjs` z testami.

### Fixed
- Ten sam termin w innym zapisie nie daje już alarmu: `do dnia 15 maja` i `najpóźniej 15 maja`, `do piątku` i `najpóźniej w piątek`, `do godz. 16` i `do 16:00`, `od 1 maja do 31 maja`, `1–31 maja` i `1-31 maja`, `8:00-16:00` i `od 8:00 do 16:00`, `Nabór kończy się 15 maja` i `Nabór trwa do 15 maja`. Alarm zostaje, gdy zmienia się dzień, godzina, strona granicy albo osoba, której termin dotyczy.
- Złamanie wiersza przed dniem lub godziną nie zasłania już zmiany, np. `Nabór kończy się` i w następnym wierszu `15 maja` wobec `Nabór zaczyna się 15 maja`, ani nie wywołuje fałszywego alarmu po słowach „po dniu” i „przed dniem”.

### Known limitations
- Zamiana samego miesiąca bez dnia, np. `do końca maja` wobec `do końca czerwca`, przechodzi bez sygnału, tak jak w poprzednich wersjach. Poprawione w 1.17.80.
- `Biuro jest zamknięte od 3 do 7 czerwca` wobec `między 3 a 7 czerwca` oraz terminy przestawione w zdaniu nadal dają alarm. To samo dotyczy zakresu bez godziny i daty, np. `8–16 lat` wobec `od 8 do 16 lat`.

## [1.17.78] - 2026-12-17

### Added
- Alarm `RELACJA-CZASU` obejmuje przyimek przed nazwaną chwilą. `Odpowiedz do piątku` wobec `Odpowiedz po piątku`, `Zapłać do wtorku` wobec `Zapłać we wtorek`, `Złóż wniosek do końca roku` wobec `Złóż wniosek po końcu roku` i `Umowy zawarte przed 2020 r.` wobec `Umowy zawarte w 2020 r.` przechodziły wcześniej bez sygnału. Ten sam termin innymi słowami nie daje alarmu, np. `Termin mija w piątek` i `Termin trwa do piątku`.
- Alarm `PRZECIWIENSTWO` rozróżnia początek i koniec obowiązywania: `wchodzi w życie` wobec `traci moc`, `zaczyna obowiązywać` wobec `przestaje obowiązywać`.
- Moduł `scripts/points.mjs` z testami.

### Known limitations
- Audyt nie rozpoznaje „do”, którego wymaga sam czasownik. `Przepis stosuje się do 2026 r.` wobec `Przepis stosuje się po 2026 r.` i `Zadzwoń do 15.` wobec `Zadzwoń po 15.` przechodzą bez sygnału.
- `Najpóźniej w piątek` wobec `do piątku` nadal daje alarm `GRANICA`.

## [1.17.77] - 2026-12-17

### Added
- Nowe możliwe parafrazy przy upraszczaniu pism. `Należy złożyć wniosek` i `Złóż wniosek`, `Zabrania się palenia` i `Nie wolno palić`, `Nie ma obowiązku rejestracji` i `Rejestracja nie jest obowiązkowa`, `W przypadku braku wpłaty` i `Jeśli nie wpłacisz` nie dają już alarmu. Alarm zostaje, gdy zmienia się siła wypowiedzi, osoba, liczba albo czynność. `Należy wypełnić formularz` i `Podpisz formularz` to nadal zmiana.
- `Z powodu braku środków` i `bo nie było środków` trafiają do możliwych parafraz.
- Moduły `scripts/force.mjs` i `scripts/absence.mjs` z testami.

### Fixed
- Odmienione „brak” liczy się jak przeczenie. Zmiana `W przypadku braku wpłaty umowa wygasa` na `W przypadku wpłaty umowa wygasa` przechodziła wcześniej bez sygnału.
- „Należy do” w znaczeniu własności nie jest już czytane jako obowiązek.

### Known limitations
- `Podatnik ma obowiązek` wobec `Musisz`, `powinien` wobec `musi` i `brak podpisu` wobec `nie był podpisany` nadal dają alarm. Opis jest w `references/audyt.md`.
- `Należy wypełnić formularz` wobec `Należy podpisać formularz` przechodzi bez sygnału, tak jak w poprzednich wersjach. Czynności trzeba porównać samodzielnie.

## [1.17.76] - 2026-12-17

### Added
- Alarm `ROLE` obejmuje teraz każdą czynność, a nie tylko przekazanie rzeczy. Pojawia się, gdy zdanie ma te same słowa, ale odwrócone role: `Pies goni kota` wobec `Kot goni psa`, `Anna pożyczyła Janowi` wobec `Jan pożyczył Annie`, `Sól dodaj do wody` wobec `Wodę dodaj do soli`, `Zamiast dzwonić, napisz` wobec `Zamiast pisać, zadzwoń`.
- Alarm `PRZECIWIENSTWO` rozróżnia podanie leku `miejscowo` i `ogólnoustrojowo`.
- Moduł `scripts/swaps.mjs` z testami.

### Changed
- Pytanie przy `ROLE` dotyczy wszystkich ról w zdaniu, a nie tylko nadawcy i odbiorcy.

### Known limitations
- Audyt nie zgłasza zamiany, gdy o roli decyduje sama kolejność słów (`Samochód wyprzedził autobus`), ani zamiany połączonej z wymianą innych słów. Opis jest w `references/audyt.md`.

## [1.17.75] - 2026-12-17

### Added
- Audyt zauważa zmianę częstotliwości, w której zostały te same słowa lub liczby. `Raz dziennie` wobec `raz w miesiącu` daje alarm `ZAKRES`, a `co 8 godzin` wobec `przez 8 godzin` i `co 3 tygodnie` wobec `po 3 tygodniach` alarm `RELACJA-CZASU`.
- Moduł `scripts/rhythm.mjs` z testami.

### Fixed
- Ta sama częstotliwość w innym zapisie nie daje już alarmu: `co 12 miesięcy` i `co rok`, `co drugi dzień` i `co dwa dni`, `dwa razy w tygodniu` i `2 razy na tydzień`, `co 24 godziny` i `co dobę`.

### Known limitations
- Audyt nadal zgłasza `co 12 miesięcy` wobec `raz w roku` i `raz dziennie` wobec `codziennie`, bo te zapisy nie zawsze znaczą to samo. Wyjaśnienie jest w `references/audyt.md`.

## [1.17.74] - 2026-12-17

### Added
- Alarm `CZAS` obejmuje teraz każde zdanie, a nie tylko przekazanie rzeczy. Pojawia się, gdy czynność wykonana staje się zapowiedzią albo trwa dalej: `Sąd przyjął skargę` wobec `Sąd przyjmie skargę`, `Sklep był otwarty` wobec `Sklep jest otwarty`, `Windę naprawiono` wobec `Winda jest naprawiana`.
- Moduł `scripts/tense.mjs` z testami.

### Known limitations
- Audyt nie zgłasza zmiany czasu teraźniejszego na przyszły (`wysyłamy` wobec `wyślemy`) ani zmiany czasu połączonej z wymianą czasownika (`kupił` wobec `nabędzie`). Opis jest w `references/audyt.md`.

## [1.17.73] - 2026-12-17

### Added
- Nowy alarm `ZRODLO`: zniknął, pojawił się albo zmienił autor opinii lub relacji. `Według producenta lek jest bezpieczny` wobec `Lek jest bezpieczny`, `Świadek twierdzi, że drzwi były otwarte` wobec `Drzwi były otwarte`, `Zdaniem sprzedawcy` wobec `Zdaniem kupującego`.
- Ten sam alarm pojawia się, gdy relacja staje się dowodem (`świadek twierdzi, że` wobec `świadek udowodnił, że`) i gdy dwie osoby zamienią się opiniami.
- Moduł `scripts/sources.mjs` z testami.

### Fixed
- Wtrącenie `Należy podkreślić, że` na początku zdania nie liczy się już jako obowiązek, więc jego usunięcie nie daje alarmu `MODALNOSC`.
- Odczyt dni tygodnia nie zwalnia już na bardzo długim akapicie. Tekst z 4000 powtórzeń nazw dni czyta się w ułamku sekundy zamiast w 11 sekund.

### Known limitations
- Audyt nie zgłasza zmiany czasu (`przyjął` wobec `przyjmie`). Rzadkiej nazwy funkcji po `według` może nie rozpoznać. Opis jest w `references/audyt.md`.

## [1.17.72] - 2026-12-17

### Added
- Audyt czyta dzień tygodnia w każdej formie. `Lekarz przyjmuje w poniedziałki` wobec `Lekarz przyjmuje we wtorki` i `Zamknięte od poniedziałku do piątku` wobec `Zamknięte od poniedziałku do soboty` dają alarm `TERMIN`.
- Zmiana okresu daje alarm `PRZECIWIENSTWO` (`50 zł miesięcznie` wobec `50 zł rocznie`), a usunięta częstotliwość alarm `ZAKRES` (`50 zł miesięcznie` wobec `50 zł`, `co drugi tydzień` wobec `co tydzień`).
- Słowa domysłu dają alarm `MODALNOSC`, gdy znikną albo zostaną dopisane: `podobno`, `rzekomo`, `domniemany`, `zapewne`, `chyba`, `raczej`.
- Zamiana stron daje alarm `PRZECIWIENSTWO`, choć wszystkie słowa zostają: `Wynajem jest tańszy niż zakup` wobec `Zakup jest tańszy niż wynajem`, `Zamiast masła użyj oleju` wobec `Zamiast oleju użyj masła`, `Najpierw wyłącz prąd, potem zdejmij obudowę` wobec `Najpierw zdejmij obudowę, potem wyłącz prąd`.
- Podmiana drogi podania leku, sposobu kontaktu, formy zapłaty oraz kopii i oryginału daje alarm `PRZECIWIENSTWO`: `dożylnie` wobec `domięśniowo`, `osobiście` wobec `online`, `gotówką` wobec `kartą`. To samo dotyczy `przed jedzeniem` wobec `podczas jedzenia`.
- Moduły `scripts/days.mjs`, `scripts/periods.mjs` i `scripts/variants.mjs` z testami.

### Fixed
- Zapisy o tym samym znaczeniu nie dają już alarmu: `w poniedziałki` i `w każdy poniedziałek`, `każdego miesiąca` i `co miesiąc`, `raz na dobę` i `raz dziennie`, `prawdopodobnie` i `przypuszczalnie`.
- `Wynajem jest tańszy niż zakup` i `Zakup jest droższy niż wynajem` znaczą to samo i nie dają już alarmu `PRZECIWIENSTWO`.
- Audyt rozpoznaje to samo słowo mimo wymiany głosek w odmianie: `miód` i `miodu`, `cukier` i `cukru`.

### Known limitations
- `Co rok` wobec `co 12 miesięcy`, `co drugi dzień` wobec `co dwa dni` i `raz dziennie` wobec `codziennie` nadal dają alarm, choć znaczą to samo.
- Audyt nie zgłasza usuniętego źródła opinii (`według producenta`) ani zmiany czasu (`przyjął` wobec `przyjmie`). Opis jest w `references/audyt.md`.

## [1.17.71] - 2026-12-16

### Fixed
- Zmiana samego zapisu granicy, liczby, kwoty, miary, godziny lub daty w zdaniu z warunkiem nie daje już alarmu `TRESC-WARUNKU` ani `ZAKRES-WARUNKU`: `Jeśli kupisz 10 sztuk lub więcej` wobec `Jeśli kupisz co najmniej 10 sztuk`, `Jeśli kwota przekracza 500 zł` wobec `Jeśli kwota jest wyższa niż 500 zł`, `Gdy przyjdzie 20 osób` wobec `Gdy przyjdzie dwadzieścia osób`, `Jeżeli umowa trwa rok` wobec `Jeżeli umowa trwa 12 miesięcy`.
- To samo dotyczy zdań z wykonawcą i odbiorcą: `Bank wysyła klientowi pismo, jeśli zaległość przekracza 30 dni` wobec `jeśli zaległość jest dłuższa niż 30 dni`.
- Audyt czyta granicę po liczbie także przed spójnikiem: `10 osób lub więcej i sala jest wolna`.
- Audyt widzi zamianę `i` na `lub` także w skutku warunku, a nie tylko w samym warunku: `Jeśli wpłacisz zaliczkę, wyślemy towar i fakturę` wobec `wyślemy towar lub fakturę` daje alarm `SPOJNIK`.

### Added
- Testy `scripts/condition-values.test.mjs`.

### Known limitations
- Zmiana szyku albo doboru słów w warunku nadal daje alarm `TRESC-WARUNKU`. Opis jest w `references/audyt.md`.

## [1.17.70] - 2026-12-16

### Added
- Audyt widzi granicę po liczbie, w czasowniku, w porównaniu i w znaku. Jej dopisanie, usunięcie albo zmiana daje alarm `GRANICA`: `Koszt to 500 zł lub więcej` wobec `Koszt to 500 zł`, `Opóźnienie przekracza 14 dni` wobec `Opóźnienie wynosi 14 dni`, `Dawka ≤ 5 mg` wobec `Dawka < 5 mg`, `Osoby, które ukończyły 18 lat` wobec `Osoby, które nie ukończyły 18 lat`.
- Moduł `scripts/limits.mjs` i testy `scripts/limits.test.mjs`.

### Fixed
- Różne zapisy tej samej granicy nie dają już alarmu: `nie przekracza 500 zł` i `najwyżej 500 zł`, `500 zł lub więcej` i `co najmniej 500 zł`, `10 lub więcej sztuk` i `co najmniej 10 sztuk`, `wyższa niż 500 zł` i `ponad 500 zł`, `500 zł i więcej` i `500 zł lub więcej`.
- `50 osób lub więcej` i `nie mniej niż 50 osób` nie dają już alarmu `PRZECIWIENSTWO`.

### Known limitations
- W zdaniu z warunkiem zamiana zapisu granicy nadal daje alarm `TRESC-WARUNKU`. Opis jest w `references/audyt.md`.

## [1.17.69] - 2026-12-16

### Added
- Audyt czyta słowa przybliżenia przy liczbie, mierze i dacie. Ich dopisanie, usunięcie albo zamiana daje alarm `GRANICA`: `prawie`, `niemal`, `niespełna`, `bez mała`, `niecałe`, `blisko`, `przeszło`, `z górą`, `mniej więcej`, `w przybliżeniu`, `ok`, `circa`, `jakieś`, `koło`, `rzędu` i `nawet`. Przykłady: `Koszt to prawie 500 zł` wobec `Koszt to 500 zł`, `Bilet kosztuje niecałe 30 zł` wobec `Bilet kosztuje ponad 30 zł`, `Prawie wszyscy głosowali` wobec `Wszyscy głosowali`.
- Słowa `zaledwie`, `ledwie`, `ledwo`, `raptem` i `dopiero` przy liczbie, dniu i godzinie dają alarm `WARUNEK`: `Zapłacisz dopiero po 5 dniach` wobec `Zapłacisz po 5 dniach`.
- Moduł `scripts/approx.mjs` i testy `scripts/approx.test.mjs`.

### Fixed
- `Dopiero po 5 dniach zapłacisz 100 zł` wobec `Po 5 dniach zapłacisz dopiero 100 zł` daje alarm `KOLEJNOSC`. Poprzednia wersja przepuszczała taką zamianę.
- Zamiana słów o tym samym znaczeniu nie daje alarmu: `ponad`, `powyżej`, `więcej niż` i `przeszło`, `prawie`, `niemal` i `niespełna`, `około`, `circa` i `mniej więcej`.
- `Przed prawie rokiem` i `Prawie rok temu` znaczą to samo i nie dają już alarmu `TERMIN`.
- `OK.` na końcu zdania nie jest już czytane jako skrót od `około`, a `bez mała` jako przeczenie.

### Known limitations
- Audyt nie widzi granicy po liczbie ani w czasowniku: `500 zł lub więcej` i `Koszt przekracza 500 zł` wobec `Koszt to 500 zł` przechodzą bez alarmu. Opis jest w `references/audyt.md`.

## [1.17.68] - 2026-12-16

### Fixed
- Samo przestawienie słów w członie zdania nie daje już alarmu `KOLEJNOSC`, `MIARA`, `KWOTA` ani `LICZBA`: `Przez 30 dni możesz zwrócić towar` wobec `Towar możesz zwrócić przez 30 dni`, `W 2025 r. sprzedano 300 aut za 5 mln zł` wobec `Za 5 mln zł sprzedano 300 aut w 2025 r.`, `Wniosek przeszedł przez 3 komisje w 5 dni` wobec `W 5 dni wniosek przeszedł przez 3 komisje`. Człon musi mieć te same słowa i wartości, przyimki, granice, `nie` i `tylko` muszą stać przy tych samych słowach, a żadna wartość nie może zająć miejsca innej.
- Gdy zdanie ma nowy szyk, a w tekście zmieniła się też wartość, raport pokazuje tylko tę wartość.

### Added
- Moduł `scripts/order.mjs` z regułą szyku i testy `scripts/word-order.test.mjs`.

### Known limitations
- `Dopiero po 5 dniach zapłacisz 100 zł` wobec `Po 5 dniach zapłacisz dopiero 100 zł` przechodzi bez zgłoszenia, tak jak w poprzednich wersjach. Człony zamienione wokół przecinka albo spójnika nadal dają alarm. Opis jest w `references/audyt.md`.

## [1.17.67] - 2026-12-16

### Added
- Audyt czyta związek czasu także przy okresie bez liczby: `po roku`, `po upływie roku`, `za godzinę`, `w ciągu tygodnia`, `w terminie miesiąca`, `w tydzień`, `przed upływem roku`, `przez rok`. Zamiana między grupami daje alarm `RELACJA-CZASU`: `Reklamację złóż w ciągu roku` wobec `Reklamację złóż po roku`, `Zadzwoń za godzinę` wobec `Zadzwoń w ciągu godziny`, `Po kwadransie zdejmij garnek z ognia` wobec `W ciągu kwadransa zdejmij garnek z ognia`, `Przez rok płacisz mniej` wobec `Po roku płacisz mniej`. Jednostki: dzień, tydzień, miesiąc, rok, kwartał, półrocze, godzina, minuta, sekunda, doba i kwadrans. Działa też przy słowie przybliżenia, w wyróżnieniu i w wierszu listy.
- Związek czasu przy `pół` i `półtora` po `przez`, `w` i `za`: `Przez pół godziny mieszaj` wobec `Po pół godziny mieszaj`, `Za pół roku wracam` wobec `W pół roku wracam`, `Po półtora roku wrócił` wobec `W półtora roku wrócił`.
- Zamiana jednostki w okresie bez liczby daje alarm `MIARA`: `Wróć po tygodniu` wobec `Wróć po miesiącu`, `W ciągu tygodnia odpowiemy` wobec `W ciągu miesiąca odpowiemy`, `Wróć za godzinę` wobec `Wróć za minutę`.

### Fixed
- `W 5 dni po operacji wrócił do pracy` i `Po 5 dniach od operacji wrócił do pracy` znaczą to samo i nie dają już alarmu `RELACJA-CZASU`. Samo `w` z okresem i następującym po nim `po` ze zdarzeniem audyt czyta jak „po okresie”.

### Known limitations
- Okresu bez liczby audyt nie zrównuje z okresem z liczbą: `Wróć po tygodniu` wobec `Wróć po 7 dniach` i `po roku` wobec `po 12 miesiącach` nadal dają alarm `MIARA`. To zachowanie sprzed tej wersji. `references/audyt.md` i `docs/porownanie.md` każą ocenić taką parę samodzielnie.

## [1.17.66] - 2026-12-16

### Added
- Audyt czyta `przez 5 dni` i `przez okres 5 dni` jako związek czasu „przez cały okres”. Zamiana na `po 5 dniach`, `po upływie 5 dni`, `po okresie 5 dni`, `z upływem 5 dni` albo `za 5 dni` daje alarm `RELACJA-CZASU`: `Lek stosuj przez 30 dni` wobec `Lek stosuj po 30 dniach`, `Gotuj przez 20 minut` wobec `Gotuj po 20 minutach`, `Dane przetwarzamy przez okres 3 lat` wobec `Dane przetwarzamy po upływie 3 lat`, `Gwarancja działa przez 24 miesiące` wobec `Gwarancja działa po 2 latach`. Działa też przy dniach roboczych, przy `kilku`, przy słowie przybliżenia, w wyróżnieniu i w wierszu listy.
- Zamiany `przez 30 dni` na `w ciągu 30 dni` albo `w terminie 30 dni` audyt nie zgłasza, bo bywa neutralna (`Ofertę można złożyć przez 30 dni`). `references/audyt.md` i `docs/porownanie.md` każą sprawdzić ją samodzielnie.
- Katalog `docs/` z ośmioma stronami i spisem `docs/README.md`: linter, słownik, porównanie dwóch wersji, czynności, zasady i terminy, DOCX i Morfeusz, kontrola redakcji, rozwój. Spis zawiera tabelę wszystkich sygnałów z odsyłaczem do strony, która dany sygnał opisuje. Paczka skilla zawiera ten katalog.

### Changed
- `README.md` jest krótkie: opis skilla, instalacja, użycie, krótko o skryptach i spis dokumentacji. Szczegóły skryptów i opisy sygnałów z wersji 1.17.45–1.17.65 są na stronach `docs/`, głównie w `docs/porownanie.md`.

## [1.17.65] - 2026-12-16

### Added
- Audyt porównuje związek czasu przy mierze. `Po 5 dniach`, `po upływie 5 dni`, `po okresie 5 dni`, `z upływem 5 dni` i `za 5 dni` znaczą, że coś nastąpi po okresie. `W ciągu 5 dni`, `w przeciągu 5 dni`, `w terminie 5 dni`, `w okresie 5 dni`, `w czasie 5 dni`, `na przestrzeni 5 dni`, `przed upływem 5 dni` i `w 5 dni` znaczą, że nastąpi przed jego końcem. Zamiana jednej grupy na drugą daje alarm `RELACJA-CZASU`: `Odpowiemy po 5 dniach` wobec `Odpowiemy w ciągu 5 dni`, `Umowa wygasa po 30 dniach` wobec `Umowa wygasa przed upływem 30 dni`, `Projekt wykonamy w 3 dni` wobec `Projekt wykonamy po 3 dniach`. Dotąd przy tej samej mierze takie zmiany przechodziły bez zgłoszenia.
- Okres w innej jednostce to ten sam okres: `po upływie 14 dni` wobec `w ciągu dwóch tygodni`, `po 24 miesiącach` wobec `w ciągu 2 lat` i `po 30 minutach` wobec `w ciągu pół godziny` też dają alarm `RELACJA-CZASU`.
- Związek czyta się także przy dniach roboczych, przy `kilku`, przy przymiotniku z zamkniętej listy (`po 3 pełnych latach`, `w ciągu kolejnych 30 dni`), przy słowie przybliżenia (`po około 5 dniach`, `po co najmniej 5 dniach`), w wyróżnieniu, w wierszu listy, w komórce tabeli i w zdaniu zawiniętym do następnego wiersza.
- `Przed 5 dniami`, `przed dwoma tygodniami`, `przed rokiem`, `przed laty` i `przed chwilą` znaczą to samo co `5 dni temu`, `dwa tygodnie temu`, `rok temu`, `lata temu` i `chwilę temu`. Zamiana na `po 5 dniach` albo `w ciągu 5 dni` daje jeden alarm `TERMIN`.

### Fixed
- `Przed 5 dniami` wobec `5 dni temu` i `przed 3 laty` wobec `3 lata temu` nie dają już alarmu `TERMIN`.
- Zdanie, którego wiersz kończy się zwrotem `w ciągu`, `w przeciągu`, `na przestrzeni`, `po upływie`, `przed upływem` albo `z upływem`, audyt czyta razem z następnym wierszem także wtedy, gdy ten zaczyna się liczbą albo wielką literą. To samo dotyczy `w terminie` przed liczbą.
- Zwrot z `temu` przestawiony w zdaniu względem liczby albo miary nie daje już alarmu `KOLEJNOSC`: `Rok temu kupiliśmy 3 maszyny` wobec `3 maszyny kupiliśmy rok temu`, `Kilka dni temu wysłaliśmy fakturę na 500 zł` wobec `Fakturę na 500 zł wysłaliśmy kilka dni temu`. Gdy przed `temu` stoi liczba cyframi, a obok druga liczba, alarm zostaje.
- W tym pliku wrócił nagłówek wersji 1.17.63, który zniknął przy wydaniu 1.17.64.

### Changed
- `W ciągu 14 dni` wobec `po upływie 14 dni` oraz `w terminie 14 dni` wobec `po upływie 14 dni` dają alarm `RELACJA-CZASU` zamiast `PRZECIWIENSTWO`. Przy okresie bez liczby, np. `w ciągu tygodnia` wobec `po upływie tygodnia`, zostaje `PRZECIWIENSTWO`.
- `Po roku` wobec `przed rokiem` i `po tygodniu` wobec `przed tygodniem` dają alarm `TERMIN` zamiast `RELACJA-CZASU`.

## [1.17.64] - 2026-12-16

### Added
- Audyt czyta jednostki czasu w miejscowniku i narzędniku liczby mnogiej jako miarę: `dniach`, `dniami`, `tygodniach`, `tygodniami`, `miesiącach`, `miesiącami`, `latach`, `latami`, `laty`, `dobach`, `dobami`, `kwadransach` i `kwadransami`. Zmiana jednostki daje alarm `MIARA`: `po 5 dniach` wobec `po 5 tygodniach`, `po dwóch latach` wobec `po dwóch miesiącach`, `przed 5 dniami` wobec `przed 5 tygodniami`. Dotąd takie zmiany przechodziły bez zgłoszenia.
- Słowo `roboczych` albo `kalendarzowych` należy do miary także w tych przypadkach: `po 5 dniach roboczych` wobec `po 5 dniach kalendarzowych` daje alarm `MIARA`.
- Ta sama miara w innym przypadku nie jest zmianą: `po 5 dniach` i `po upływie 5 dni`, `po 5 dniach` i `po pięciu dniach`, `przed dwoma tygodniami` i `przed 2 tygodniami`, `po 24 miesiącach` i `po 2 latach`, `po 14 dniach` i `po dwóch tygodniach`.
- Przymiotnik z zamkniętej listy czyta się jak przy dopełniaczu: `po 3 pełnych latach`, `w ostatnich 3 latach` i `w ostatnich trzech latach`.
- Liczebnik nieokreślony przed taką jednostką: `po kilku dniach` wobec `po kilku tygodniach` daje alarm `MIARA`.

### Fixed
- `Po 1,5 dniach` i `Po półtora dnia` to ta sama miara.

### Changed
- Miara w miejscowniku albo narzędniku przestawiona w zdaniu względem innej miary dostaje alarm `MIARA` tak jak miara w dopełniaczu, np. `Po kilku dniach wyślemy 2 kg próbek` wobec `2 kg próbek wyślemy po kilku dniach`. Dotąd takie przestawienie dawało `KOLEJNOSC` albo przechodziło bez zgłoszenia.

## [1.17.63] - 2026-12-16

### Added
- Audyt czyta numer okresu razem z nazwą okresu. Okresem jest dzień, tydzień, miesiąc, kwartał, półrocze i rok. Zapisy `3 roku`, `3. roku`, `III roku` i `trzeciego roku` znaczą to samo, więc `do 3 roku życia` wobec `do trzeciego roku życia`, `do 10 dnia miesiąca` wobec `do dziesiątego dnia miesiąca` i `w 12 tygodniu ciąży` wobec `w dwunastym tygodniu ciąży` nie dają już alarmów `MIARA` i `LICZBA`.
- Zmiana okresu po numerze daje alarm `LICZBA`: `do 3 roku życia` wobec `do 3 miesiąca życia`, `do drugiego roku życia` wobec `do drugiego miesiąca życia`, `w pierwszym kwartale` wobec `w pierwszym półroczu`. Dotąd takie zmiany po liczbie od 2 i po liczebniku porządkowym przechodziły bez zgłoszenia.
- Słowo `roboczy` albo `kalendarzowy` należy do numeru dnia: `w 3 dniu roboczym` wobec `w 3 dniu kalendarzowym` daje alarm `LICZBA`.
- Numer od 100 przed dniem, tygodniem i miesiącem: `w 100 dniu` wobec `w setnym dniu` to ten sam numer, a `w 100 dniu` wobec `w 100 tygodniu` daje alarm `LICZBA`.
- Liczba lat i numer roku to różne rzeczy: `Po upływie 3 roku` wobec `Po upływie 3 lat` daje alarm, dotąd przechodziło bez zgłoszenia.

### Fixed
- Rok kalendarzowy w innym zapisie nie daje już alarmów `MIARA` i `LICZBA`: `w 2019 roku`, `w 2019 r.`, `w roku 2019` i `w 2019`, `na 2025 rok` i `na rok 2025`, `Rok 2019` i `2019 rok`, `W 3 kwartale 2024 roku` i `W III kwartale 2024 r.`.
- `Pierwszego dnia miesiąca` i `1 dnia miesiąca`, `w pierwszym roku działalności` i `w 1 roku działalności`, `na I roku` i `na 1 roku` znaczą to samo.

### Changed
- Formy `dzień`, `dnia`, `tydzień`, `tygodnia`, `miesiąc`, `rok` i `roku` po liczbie całkowitej od 2 są numerem okresu z alarmem `LICZBA`, a nie miarą. Miarą zostają po `1` i po ułamku dziesiętnym, np. `1 rok`, `w ciągu 1 dnia`, `1,5 roku`.
- Słowa `pierwszy` i `drugi` przed okresem są numerem, ale samo ich zniknięcie nie daje alarmu, np. `Pierwszy dzień urlopu` wobec `Początek urlopu`. Alarm pojawia się, gdy druga wersja ma inny numer okresu.
- Numer okresu i zwykła liczba, które zamieniły się miejscami, to zmiana szyku: `W 2024 roku, w 3 kwartale` wobec `W 3 kwartale 2024 r.` nie daje alarmu, a zamienione akapity dostają `KOLEJNOSC`. Numery okresu i zwykłe liczby audyt porównuje osobno, więc niezmieniony numer okresu nie podwaja zgłoszeń o zwykłych liczbach.
- Samego `X` przed `rok`, `dzień`, `tydzień` i `miesiąc` audyt nie czyta jako liczby rzymskiej, np. `pan X rok temu wyjechał`.

## [1.17.62] - 2026-12-16

### Added
- Słowo `do` przed `jeden` z jednostką, kwotą albo procentem jest granicą. Alarm `GRANICA` dostają np. `Czekamy do jednego miesiąca.` wobec `Czekamy jeden miesiąc.`, `Paczka waży do jednego kilograma.` wobec `Paczka waży jeden kilogram.`, `do jednego złotego` wobec `jeden złoty` i `do jednego procenta` wobec `1%`. Dotąd takie zmiany przechodziły bez zgłoszenia.
- Samo `do` przed jednostką czasu znaczy `do jednego` i też jest granicą: `do roku`, `do miesiąca`, `do tygodnia`, `do doby`, `do godziny`, `do kwadransa`, `do minuty`. Alarm `GRANICA` dostają np. `Gwarancja trwa do roku.` wobec `Gwarancja trwa rok.` i `Spotkanie potrwa do kwadransa.` wobec `Spotkanie potrwa kwadrans.`. Zapisy `do roku`, `do jednego roku` i `do 1 roku` znaczą to samo.
- Audyt czyta `do` i `do jednego` na końcu wiersza przed jednostką w następnym wierszu.

### Fixed
- Ta sama granica w innym zapisie nie daje już alarmu: `do jednego kilograma` i `do 1 kg`, `do jednego miesiąca` i `do 1 miesiąca`, `do jednego złotego` i `do 1 zł`.
- Zapisy `1 miesiąca` i `1,5 miesiąca` są miarą, tak jak `jednego miesiąca` i `półtora miesiąca`. Para `1,5 miesiąca` i `półtora miesiąca` nie daje już alarmów `LICZBA` i `MIARA`.

### Changed
- Zmiana `do jednego kilograma` na `od jednego kilograma` i `do jednego miesiąca` na `od jednego miesiąca` daje jeden alarm `GRANICA` zamiast `RELACJA-CZASU`.
- Granicę przed samą jednostką audyt czyta tylko wtedy, gdy po jednostce kończy się zdanie albo jego człon, stoi nawias, myślnik, spójnik albo słowo z zamkniętej listy, m.in. `w`, `na`, `od`, `można`, `więzienia`, `dziennie` i czasownik na `-my`. Zwroty `do roku szkolnego`, `do roku 2019`, `do godziny policyjnej`, `co do minuty`, `rok do roku`, `przejdź do tygodnia` i `od roku` granicą nie są.
- Liczba całkowita od 2 przed formą `miesiąca` zostaje numerem, np. `do 3 miesiąca życia` i `do 3. miesiąca życia` znaczą to samo.
- Znane ograniczenia: przed czasownikiem w trzeciej osobie audyt nie czyta granicy przed samą jednostką, np. `Urlop do roku przysługuje każdemu.`. Zmiana `do roku` na `od roku` daje trzy alarmy. Pary `do 3 roku życia` i `do 3. roku życia`, `do 10 dnia miesiąca` i `do dziesiątego dnia miesiąca`, `do lat 3` i `do 3 lat` oraz `do roku 2019` i `do 2019 roku` nadal dostają alarm, choć zmienił się tylko zapis. Skrót jednej litery po liczbie, np. `2 t`, nie jest czytany jako jednostka.

## [1.17.61] - 2026-12-16

### Added
- Słowo `od` albo `do` tuż przed liczbą słownie jest granicą, tak jak przed cyfrą. Alarm `GRANICA` dostają np. `Reklamację rozpatrujemy do pięciu dni.` wobec `Reklamację rozpatrujemy w pięć dni.`, `do dwóch tysięcy złotych` wobec `dwa tysiące złotych`, `W sali zmieści się do stu osób.` wobec `W sali zmieści się sto osób.`, `do pół roku` wobec `pół roku` i `do kilku tygodni` wobec `kilka tygodni`. Dotąd takie zmiany przechodziły bez zgłoszenia.
- Audyt czyta `do` na końcu wiersza przed liczbą słownie w następnym wierszu.

### Fixed
- Ta sama granica w innym zapisie nie daje już alarmu: `do pięciu dni` i `do 5 dni`, `do dwóch tysięcy złotych` i `do 2000 zł`, `od stu pięćdziesięciu złotych` i `od 150 zł`, `do półtorej godziny` i `do 1,5 godziny`.
- Przyimek przy czasowniku albo rzeczowniku przed cyfrą nie daje już alarmu `GRANICA`: `Zwrócił się do 3 firm.` wobec `Poprosił 3 firmy.`, `Klient ma dostęp do 3 magazynów.` wobec `Klient może korzystać z 3 magazynów.`, `Cena zależy od 2 czynników.` wobec `Cenę wyznaczają 2 czynniki.`.

### Changed
- Zmiana `do stu osób` na `od stu osób` daje alarm `GRANICA` zamiast `RELACJA-CZASU`. Zamiana przyimka przed liczbą słownie daje zawsze jeden alarm.
- Przyimek przy czasowniku rozpoznaje zamknięta lista wyrazów, m.in. `zwrócić się`, `dojść`, `przystąpić`, `zadzwonić`, `należeć`, `dostęp`, `prawo`, `zależeć`, `odstąpić`, `różnić się`. Wyraz stoi tuż przed przyimkiem albo najdalej trzy słowa wcześniej w tym samym członie zdania. Po liczbie z jednostką granica zostaje zawsze, np. `należy do 14 dni odesłać towar`. Gdy czasownik ma już swój przyimek, drugi jest granicą: `Do egzaminu przystąpiło do trzydziestu osób.`.
- Słowo `jeden` po `do` bez jednostki granicy nie daje, bo stoi w zwykłych zwrotach, np. `do jednego z nich`.
- Znane ograniczenia, takie same dla słów i cyfr: zwykłe `od` przy czasie i `do` przy ruchu dostają alarm `GRANICA`, gdy znikną w redakcji, np. `Od trzech lat prowadzimy sklep.` wobec `Prowadzimy sklep trzy lata.` i `Raport trafił do czterech działów.` wobec `Raport otrzymały cztery działy.`. Para `od trzech do pięciu dni` i `3–5 dni` dostaje alarm, choć zmienił się tylko zapis. Wyrazu rządzącego po liczbie audyt nie widzi. Przeniesienie granicy na początek zdania przed inną liczbę dostaje alarm `KOLEJNOSC`. Granicy przed `jeden` z jednostką, np. `do jednego miesiąca`, i przed samą jednostką, np. `do roku`, audyt nie czyta. W komórce tabeli `do pięciu dni` i `do 5 dni` to nadal różne zapisy.

## [1.17.60] - 2026-12-16

### Added
- Audyt czyta liczebniki porządkowe. Alarm `LICZBA` dostają np. `Drugi wspólnik odpowiada za długi.` wobec `Trzeci wspólnik odpowiada za długi.`, `na trzecim piętrze` wobec `na czwartym piętrze`, `sto pierwszy uczestnik` wobec `sto drugi uczestnik` i `w roku dwa tysiące dwudziestym piątym` wobec `w roku dwa tysiące dwudziestym szóstym`. Dotąd takie zmiany przechodziły bez zgłoszenia.
- Audyt czyta liczby rzymskie od II do XXXIX oraz pojedyncze `I`, `V` i `X` między dwoma wyrazami. Alarm `LICZBA` dostają np. `XXI wiek` wobec `XX wiek`, `w II kwartale` wobec `w III kwartale` i `Etap I` wobec `Etap II`.
- Dzień miesiąca słownie jest datą. Zmiana `piątego maja` na `szóstego maja`, `piątego czerwca` albo `6 maja` daje alarm `DATA`.
- Godzina słownie jest godziną. Zmiana `o godzinie dziewiątej` na `o godzinie dziesiątej`, `o siódmej trzydzieści` na `o siódmej czterdzieści` i `o ósmej` na `o 9:00` daje alarm `GODZINA`.

### Fixed
- Ten sam numer w innym zapisie nie daje alarmu: `drugi kwartał`, `II kwartał` i `2. kwartał`, `trzeci etap` i `etap 3`, `do piątego dnia` i `do 5. dnia`, `sto pierwszy uczestnik` i `101. uczestnik`, `w dwudziestym pierwszym wieku` i `w XXI wieku`, `w roku dwa tysiące dwudziestym piątym` i `w 2025 roku`.
- Ta sama data i godzina w innym zapisie nie dają alarmu: `piątego maja` i `5 maja`, `do piętnastego marca 2027` i `do 15.03.2027`, `o godzinie dziewiątej` i `o 9:00`, `o siódmej trzydzieści` i `o 7:30`, `o czwartej po południu` i `o 16:00`, `od ósmej do szesnastej` i `od 8:00 do 16:00`, `o dziesiątej rano` i `o 10 rano`.

### Changed
- Słowa `pierwszy` i `drugi` same nie dają alarmu, bo stoją w wielu zwykłych zwrotach, np. `po raz pierwszy`, `z drugiej strony` i `pierwsza pomoc`. Alarm daje zmiana numeru w tym samym zdaniu, np. `pierwszy etap` na `drugi etap`. Audyt pomija `po pierwsze`, `po drugie`, `osoby trzecie` i `państwa trzecie`.
- Numer porządkowy wyróżnia zdanie dla pozostałych liczb. Zamiana `siedmiu` z `ośmiu` między zdaniami `W pierwszej turze wybrano siedmiu radnych.` i `W drugiej turze wybrano ośmiu radnych.` nadal daje dwa alarmy `LICZBA`.
- Cyfra zastępuje liczebnik porządkowy tylko przy tym samym słowie. Po usunięciu zdania `Wyniki podano w drugim kwartale.` dopisane `Zgłosiły się 2 osoby.` dostaje alarm `LICZBA`.
- Zapis `sto piąta` audyt czyta jako numer 105, a nie ułamek. Ułamek wymaga zgodnych form, jak w `jedna trzecia`.
- Znane ograniczenia: zwrot stały z numerem od trzech wzwyż, np. `piąte koło u wozu`, dostaje alarm `LICZBA`, gdy zniknie w redakcji. Pary `z punktem trzecim regulaminu` i `z punktem 3 regulaminu`, `do godziny szesnastej` i `do 16:00` oraz `o ósmej wieczorem` i `o 8 wieczorem` dostają alarm, choć zmienił się tylko zapis. Liczby rzymskiej na początku wiersza przed kropką, liczb od XL wzwyż i zapisu `XXX` audyt nie czyta. W komórce tabeli `piątego maja` i `5 maja` to nadal różne zapisy.

## [1.17.59] - 2026-12-16

### Added
- Sygnał `MIARA` czyta miarę z przymiotnikiem przy liczbie. Alarm dostają np. `Wlej 5 pełnych litrów wody.` wobec `Wlej 5 pełnych mililitrów wody.`, `pięć pełnych litrów` wobec `pięć pełnych mililitrów`, `30 kolejnych dni` wobec `30 kolejnych tygodni`, `całe trzy dni` wobec `całe trzy tygodnie` i `dwadzieścia długich kilometrów` wobec `dwadzieścia długich metrów`. Dotąd takie zmiany przechodziły bez zgłoszenia. Alarm dostaje też `30 ostatnich dni` wobec `30 ostatnich tygodni`. Lista przymiotników jest zamknięta: pełny, cały, dodatkowy, kolejny, następny, pierwszy, ostatni, najbliższy, okrągły, dobry, ładny, marny, bity, równy, czubaty, kopiasty, długi, krótki i płaski.
- Audyt czyta jednostkę po liczebniku nieokreślonym. Alarm `MIARA` dostają np. `kilka kilogramów` wobec `kilka gramów`, `kilka dni` wobec `kilka tygodni` i `kilka dni` wobec `kilkanaście dni`. Alarm `KWOTA` dostaje `kilka tysięcy złotych` wobec `kilka tysięcy euro`, a alarm `PROCENT` `kilka procent` wobec `kilkanaście procent` i `kilka punktów procentowych`.
- Sygnał `MIARA` zna miary kuchenne i dawki: łyżkę, łyżeczkę, szklankę, kroplę, tabletkę i kapsułkę. Alarm dostają np. `3 łyżki` wobec `3 łyżeczki`, `2 tabletki` wobec `2 kapsułki` i `2 szklanki` wobec `2 łyżki`.
- Czas bez liczebnika audyt czyta także po czasownikach `trwał`, `potrwał`, `zajmie`, `zajmuje` i `zajął` oraz przed spójnikiem. Alarm dostają np. `Naprawa zajmie tydzień.` wobec `Naprawa zajmie miesiąc.` i `Remont trwał rok i kosztował 20 tys. zł.` wobec `Remont trwał miesiąc i kosztował 20 tys. zł.`.

### Fixed
- Ta sama miara z przymiotnikiem w innym zapisie nie daje już alarmu: `5 pełnych litrów`, `pięć pełnych litrów` i `pełne 5 litrów`, `kolejne 30 dni` i `kolejne trzydzieści dni` oraz `całe trzy dni` i `trzy całe dni`.
- Ta sama miara po liczebniku nieokreślonym nie daje już alarmu: `kilka kilogramów` i `kilka kg`, `kilkaset gramów` i `kilkaset g`, `kilka dni` i `parę dni` oraz `kilka tysięcy złotych` i `kilka tys. zł`.
- Kwota ze skrótem mnożnika po liczebniku słownym ma tę samą wartość co pełna liczba: `pięć tys. zł` i `5000 zł`.
- Para `Naprawa potrwa tydzień.` i `Naprawa zajmie tydzień.` nie daje już alarmu `MIARA`.

### Changed
- Przymiotnik należy do miary. Zmiana `5 pełnych litrów` na `5 litrów` daje jeden alarm `MIARA` zamiast alarmów `LICZBA` i `MIARA`, a zmiana `10 dodatkowych dni` na `10 dni` też daje alarm `MIARA`. Zmiana `kilka dni` na `5 dni` daje jeden alarm `MIARA`.
- Zapis `2 szklanki` jest sygnałem `MIARA`, a nie `LICZBA`.
- Miara po słowie `kilka` nie daje wskazówki o szyku. Przestawienie `kilku dni` względem terminu albo warunku nie daje alarmu `KOLEJNOSC`.
- W nagłówku `Etap 2 Kolejne lata` liczba jest numerem, bo przymiotnik po liczbie zaczyna się wielką literą. Okresu złożonego, np. `przez miesiąc i tydzień`, audyt nadal nie przelicza.
- Słowa `wiele` audyt nie czyta jako liczby. Para `wiele godzin` i `wiele dni` przechodzi bez alarmu, tak samo zmiana jednostki po przymiotniku spoza listy, np. `30 słonecznych dni` wobec `30 słonecznych tygodni`. Zmiana `kilka złotych` na `kilka groszy` daje alarmy `LICZBA` i `KWOTA`.

## [1.17.58] - 2026-12-16

### Added
- Sygnał `MIARA` czyta powierzchnię i objętość. Alarm dostają np. `Lokal ma 50 m².` wobec `Lokal ma 50 m³.`, `50 m²` wobec `50 m` i `50 cm²`, `Gmina ma 100 km².` wobec `Gmina ma 100 km.` oraz `pięćdziesiąt metrów kwadratowych` wobec `pięćdziesiąt metrów sześciennych`. Dotąd takie zmiany przechodziły bez zgłoszenia, także w zapisie cyfrowym.
- Sygnał `MIARA` zna dalsze jednostki, skrótem i pełną nazwą: km/h i m/s, °C i °F, hektar i ar, kW, MW, MWh, wat, kV, mV, wolt, mA, amper, TB, kB, megabit i gigabit, Mb/s i Gb/s, Hz, kHz, MHz, GHz, hPa, bar, mbar, kcal, kaloria i kJ. Alarm dostają np. `2 kW` wobec `2 MW`, `110 kV` wobec `110 kW`, `50 km/h` wobec `50 m/s`, `8°C` wobec `8°F`, `2 ha` wobec `2 ary`, `16 A` wobec `16 mA`, `100 Mb/s` wobec `100 MB/s` i `200 kcal` wobec `200 kJ`.

### Fixed
- Ta sama powierzchnia albo objętość w innym zapisie nie daje już alarmu: `50 m²`, `50 m2`, `50 mkw.`, `50 m kw.`, `50 metrów kwadratowych` i `pięćdziesiąt metrów kwadratowych` oraz `12 m³`, `12 m3` i `dwanaście metrów sześciennych`.
- Ta sama miara skrótem i pełną nazwą nie daje już alarmu: `2 kW` i `dwa kilowaty`, `50 km/h` i `pięćdziesiąt kilometrów na godzinę`, `8°C`, `8 °C` i `osiem stopni Celsjusza`, `100 Mb/s`, `100 Mbps` i `sto megabitów na sekundę`, `50 Hz` i `pięćdziesiąt herców`, `2 TB` i `dwa terabajty`, `20 mA` i `dwadzieścia miliamperów`.

### Changed
- Samych liter `W`, `V` i `A` po liczbie audyt nadal nie czyta jako jednostek. Para `60 W` i `60 V` przechodzi bez alarmu, a `sześćdziesiąt watów` wobec `60 W` dostaje alarm. Skrót `kw.` przed rokiem, np. `2 kw. 2026`, zostaje kwartałem.
- Zapis `2 stopnia` i `5 barów` audyt czyta jak miarę. Zapisy `8 stopni` i `8°C` to różne miary.

## [1.17.57] - 2026-12-16

### Added
- Audyt czyta miary zapisane słownie tak jak zapis cyfrowy, z jednostką i kolejnością. Alarm `MIARA` dostają np. `Paczka waży pięć kilogramów.` wobec `Paczka waży pięć gramów.`, `Dolej pół litra wody.` wobec `Dolej pół mililitra wody.`, `Odcinek ma trzy metry.` wobec `Odcinek ma trzy centymetry.` oraz `Limit to dwadzieścia gigabajtów.` wobec `Limit to dwadzieścia megabajtów.`. Dotąd takie zmiany przechodziły bez zgłoszenia.
- Sygnał `MIARA` zna pełne nazwy jednostek: kilogram, dekagram, gram, miligram, tona, litr, mililitr, sztuka, gigabajt, megabajt i kilowatogodzina, oraz skrót `dag`. Alarm dostają np. `5 kilogramów` wobec `5 gramów` i `2 tony` wobec `2 kilogramy`.
- Audyt zgłasza miary słowne zamienione miejscami, także w zapisie mieszanym, np. `Kup pięć kilogramów jabłek i 2 kg gruszek.` wobec `Kup 2 kg jabłek i pięć kilogramów gruszek.`. Zgłoszenie wskazuje samą miarę, np. `dwadzieścia pięć sztuk`.

### Fixed
- Ta sama miara w innym zapisie nie daje już alarmu: `Paczka waży pięć kilogramów.` wobec `Paczka waży 5 kg.`, `5 kilogramów` wobec `5 kg`, `pół litra` wobec `0,5 l`, `dwadzieścia gigabajtów` wobec `20 GB`, `sto kilowatogodzin` wobec `100 kWh` i `siedem sztuk` wobec `7 szt.`.
- Liczba słowna złożona z kilku słów przed jednostką czasu jest czytana w całości: `sto dwadzieścia dni` i `120 dni` znaczą to samo, a `sto dwadzieścia dni` wobec `sto trzydzieści dni` daje jeden alarm `MIARA`.
- Miara ze skrótem mnożnika ma tę samą wartość co pełna liczba: `2 tys. km`, `2000 km` i `dwa tysiące kilometrów`.

### Changed
- Zapis `7 sztuk` jest sygnałem `MIARA`, a nie `LICZBA`. Zmiana `7 sztuk` na `8 sztuk` daje alarm `MIARA`, zmiana na `7 palet` daje alarmy `MIARA` i `LICZBA`, a `7 sztuk` i `7 szt.` znaczą to samo.
- Miary słowne przestawione w zdaniu razem z rzeczownikami, np. `Kup pięć kilogramów jabłek i dwa litry mleka.` wobec `Kup dwa litry mleka i pięć kilogramów jabłek.`, dostają alarm tak jak zapis cyfrowy. Tak samo miara słowna przestawiona względem terminu.
- Pojedynczej litery po liczebniku, np. `pięć m`, oraz skrótu `t` audyt nie czyta jako jednostki. Para `o połowę` i `o 50%` nadal dostaje alarm.

## [1.17.56] - 2026-12-16

### Added
- Audyt czyta kwoty i procenty zapisane słownie tak jak zapis cyfrowy, z walutą, jednostką i kolejnością. Alarm dostają np. `Kara wynosi sto złotych.` wobec `Kara wynosi sto euro.`, `Dotacja wynosi dwanaście tysięcy złotych.` wobec `Dotacja wynosi dwanaście tysięcy euro.`, `Rabat wynosi dziesięć procent.` wobec `Rabat wynosi dziesięć promili.` oraz `Marża spadła o trzy punkty procentowe.` wobec `Marża spadła o trzy procent.`. Dotąd takie zmiany przechodziły bez zgłoszenia.
- Sygnały `KWOTA` i `PROCENT` znają pełne nazwy: `złoty`, `złote`, `złotych`, `dolar`, `dolary`, `dolarów`, `promil`, `promile`, `punkty procentowe` i `pkt proc.`. Alarm dostają np. `100 złotych` wobec `100 dolarów`, `10 procent` wobec `10 promili` i `2 punkty procentowe` wobec `2%`.
- Audyt zgłasza kwoty słowne zamienione miejscami, także w zapisie mieszanym, np. `Kara to sto złotych, a opłata 200 zł.` wobec `Kara to 200 zł, a opłata sto złotych.`, oraz w wykazie i w tabeli. Zgłoszenie wskazuje samą kwotę, np. `sto złotych netto`.

### Fixed
- Ta sama kwota w innym zapisie nie daje już alarmu: `Kara wynosi sto złotych.` wobec `Kara wynosi 100 zł.`, `12 000 złotych` wobec `12 000 zł`, `100 złotych` wobec `100 PLN`, `pięćset złotych netto` wobec `500 zł netto`, `półtora tysiąca złotych` wobec `1500 zł` i `dwa miliony euro` wobec `2 mln euro`.
- Ten sam procent w innym zapisie nie daje już alarmu: `dziesięć procent` wobec `10 proc.` i `10%`, `pół procent` wobec `0,5%`, `dwa promile` wobec `2‰` oraz `trzy punkty procentowe` wobec `3 p.p.`.
- Komórka tabeli `sto złotych` ma tę samą wartość co `100 zł`, a `100 złotych` tę samą co `100 zł`.
- Sygnał `GRANICA` rozpoznaje liczbę słowną, która zaczyna się od słowa `tysiąc`, `milion`, `pół` albo `półtora`. Zapisy `najwyżej tysiąc złotych` i `najwyżej 1000 zł` oraz `od tysiąca do dwóch tysięcy złotych` i `od 1000 do 2000 zł` nie dają już alarmu.
- Sygnał `GRANICA` rozpoznaje też liczebnik zbiorowy. Zapisy `najwyżej dwoje dzieci` i `najwyżej 2 dzieci` oraz `od dwojga do pięciorga osób` i `od 2 do 5 osób` nie dają już alarmu, a usunięcie słowa `najwyżej` sprzed `dwoje dzieci` dostaje alarm.

### Changed
- Para `20 dolarów` i `20 USD` dostaje alarm `KWOTA`, bo dolar nie musi być amerykański. Miara słownie wobec cyfr, np. `pięć kilogramów` i `5 kg`, oraz `o połowę` i `o 50%` nadal dostają alarm. Zapis `pięć złotych medali` audyt czyta jak kwotę.
- Wzorzec liczb słownych jest zapisany jako drzewo wspólnych początków słów. Lista słów jest dłuższa, a czas audytu zostaje na poziomie wersji 1.17.55.

## [1.17.55] - 2026-12-16

### Added
- Sygnał `LICZBA` czyta liczby zapisane słownie. Alarm dostają np. `Umowę sporządzono w dwóch egzemplarzach.` wobec `Umowę sporządzono w trzech egzemplarzach.`, `dwoje dzieci` wobec `troje dzieci`, `dwanaście tysięcy osób` wobec `dwadzieścia tysięcy osób`, `Zwrócono połowę zaliczki.` wobec `Zwrócono jedną trzecią zaliczki.`, `kilku klientów` wobec `kilkunastu klientów` oraz `pokój dwuosobowy` wobec `pokój trzyosobowy`. Jedna zmiana daje jeden alarm, także gdy nową liczbę zapisano cyframi, np. `pięć osób` wobec `6 osób`.
- Audyt zgłasza liczby słowne zamienione miejscami: między zdaniami, np. `u dwóch dostawców` i `u trzech odbiorców` po zamianie liczb, oraz w jednym zdaniu, np. `Zamów pięć krzeseł i dwa stoły.` wobec `Zamów dwa krzesła i pięć stołów.`. Zdanie `Zamów dwa stoły i pięć krzeseł.` nie dostaje alarmu.
- Sygnał `GRANICA` rozpoznaje `najwyżej`, `najmniej` i `najwięcej` przed liczbą oraz zakres zapisany słownie, np. `od dwóch do pięciu osób`. Para `najwyżej dwie osoby` i `najmniej dwie osoby` dostaje alarm.

### Fixed
- Ta sama liczba słownie i cyframi nie daje już alarmu: `Na szkolenie przyjdzie pięć osób.` wobec `Na szkolenie przyjdzie 5 osób.`, `dwie trzecie głosów` wobec `2/3 głosów`, `od dwóch do trzech tygodni` wobec `od 2 do 3 tygodni`.
- Pełne słowo skali po liczbie jest odczytywane tak jak skrót. `12 tysięcy` znaczy teraz to samo co `12 tys.` i `12 000`, a `2 tysiące` to samo co `2000`. Dotąd audyt zgłaszał tu zmianę liczby.

## [1.17.54] - 2026-12-16

### Added
- Sygnał `PRZECIWIENSTWO` zna więcej par. Doszły cechy, np. `Inwestycja wiąże się z wysokim ryzykiem.` wobec `Inwestycja wiąże się z niskim ryzykiem.`, `nowa` i `stara`, `tańszy` i `droższy`, `jawne` i `tajne`, `prawdziwe` i `fałszywe`, `krajowych` i `zagranicznych`. Doszły etapy i czynności, np. `Prace rozpoczynamy 1 czerwca.` wobec `Prace kończymy 1 czerwca.`, `Zablokuj konto.` wobec `Odblokuj konto.`, `montaż` i `demontaż`, `zatrudniono` i `zwolniono`, `nadanie` i `odebranie` przesyłki.
- Audyt zgłasza zmianę przyczyny na ustępstwo, np. `Wniosek odrzucono, ponieważ był kompletny.` wobec `Wniosek odrzucono, chociaż był kompletny.` oraz `z powodu opóźnień` wobec `mimo opóźnień`. Zgłasza też zmianę terminu, np. `w ciągu 14 dni` wobec `po upływie 14 dni`, i miejsca, np. `Kabel prowadź nad rurą.` wobec `Kabel prowadź pod rurą.`.
- Audyt zgłasza odwrócony ruch do środka i na zewnątrz, np. `Urząd zarejestrował wpłatę.` wobec `Urząd zarejestrował wypłatę.`, `przy wejściu` wobec `przy wyjściu`, `Przylot zaplanowano na 14.30.` wobec `Odlot zaplanowano na 14.30.` oraz `połączenia przychodzące` wobec `połączenia wychodzące`. Lista rdzeni jest zamknięta. Para `wkład` i `wykład`, poprawiona literówka, np. `wkonawca` na `wykonawca`, oraz `wdech` i `oddech` nie dostają alarmu.
- Słowo może mieć dwa odczyty. `Komisja przyjęła ofertę.` dostaje alarm wobec `Komisja odrzuciła ofertę.`, a `Magazyn przyjął 40 palet.` wobec `Magazyn wydał 40 palet.`. Tak samo `wpływy` wobec `wydatków` i wobec `wypływów` oraz `wprowadzono` wobec `zniesiono` i wobec `wyprowadzono`. Para `wniósł odwołanie` i `cofnął odwołanie` też dostaje alarm. Jedna zmiana daje jeden alarm.

### Fixed
- Słowa `przychodzące`, `dochodzenie` i `przychodnia` nie są już odczytywane jako „przychód” i „dochód”.
- Forma `w koszcie` jest odczytywana jak `koszt`, więc `Kwotę ujęto w przychodzie spółki.` wobec `Kwotę ujęto w koszcie spółki.` dostaje alarm.

### Changed
- Poza listą pozostają m.in. `uznanie` i `obciążenie` rachunku, `słońce wschodzi` wobec `zachodzi` oraz zamiana ról ze zmianą przypadków, np. `Bank pożyczył firmie 2 mln zł.` wobec `Firma pożyczyła bankowi 2 mln zł.`. Takie zdania porównaj ręcznie.

## [1.17.53] - 2026-12-16

### Added
- Nowy sygnał audytu `PRZECIWIENSTWO`. Wskazuje zdanie, w którym jedno słowo zastąpiono przeciwnym, a reszta została, np. `Wynik testu był dodatni.` wobec `Wynik testu był ujemny.`, `Ceny energii wzrosły w marcu.` wobec `Ceny energii spadły w marcu.`, `Sprzedawca płaci karę umowną.` wobec `Kupujący płaci karę umowną.` oraz `Płatność następuje z góry.` wobec `Płatność następuje z dołu.`. Wcześniej takie zmiany przechodziły bez alarmu, bo liczby, daty i nazwy zostawały te same.
- Ten sam sygnał zgłasza odwróconą trasę, np. `z Krakowa do Warszawy` wobec `z Warszawy do Krakowa` i `od poniedziałku do piątku` wobec `od piątku do poniedziałku`, oraz zamianę miejsc w jednej części zdania, np. `Przychody przewyższają koszty.` wobec `Koszty przewyższają przychody.`.

### Fixed
- Zmiana „przed” na „po” jest zgłaszana jako `RELACJA-CZASU` dla każdego rzeczownika, np. `przed terminem` wobec `po terminie`, `przed świętami` wobec `po świętach`, `przed rozprawą` wobec `po rozprawie`. Wcześniej audyt rozpoznawał tylko część form i wiele takich zmian pomijał.

### Changed
- Lista par przeciwnych jest zamknięta. Audyt milczy, gdy zdanie przeredagowano innymi słowami, gdy zmieniono też inne słowa albo gdy słowo zastąpiono bliskim, np. „oddalił” na „odrzucił”. Takie zdania porównaj ręcznie.
- Przestawienie równorzędnych części zdania, np. `Koszty spadły, a przychody wzrosły.` wobec `Przychody wzrosły, a koszty spadły.`, oraz par „Sprzedawca i kupujący” nie jest różnicą sensu. Po przestawieniu stron w jednej części zdania, np. `Kupujący płaci sprzedawcy.` wobec `Sprzedawcy płaci kupujący.`, audyt może zadać pytanie.
- Gdy to samo zdanie dostaje już inny alarm, np. `DECYZJA`, `NEGACJA` albo `RELACJA-CZASU`, raport podaje tylko tamten. W zwykłym tekście słowo ze znakiem wyróżnienia, np. `_nie_`, pozostaje dosłowne.
- Sygnał `PRZECIWIENSTWO` obejmuje także długie zdania urzędowe do 1500 znaków, np. przepis z „nie później niż” zmienionym na „nie wcześniej niż”. Dłuższy ciąg bez kropki porównaj ręcznie.

## [1.17.52] - 2026-12-16

### Fixed
- Audyt zgłasza zmianę sensu w każdej kopii zdania powtórzonego w dokumencie, np. gdy `Najemca musi zapłacić czynsz do 10 dnia miesiąca.` występuje trzy razy i w każdym miejscu zmieniono „Najemca” na „Wynajmujący”. Dotyczy to wykonawcy, ról, zaimka, wyjątku, spójnika i kolejności zdarzeń. Wcześniej taka zmiana w powtórzonym zdaniu mogła przejść bez alarmu.
- Znacznik punktu wykazu i etykieta uwagi nie zasłaniają już zmiany wykonawcy, ról ani zaimka, np. `- Najemca musi zapłacić czynsz` wobec `- Wynajmujący musi zapłacić czynsz` oraz `Uwaga: Anna przekazała Piotrowi klucze` wobec `Uwaga: Piotr przekazał Annie klucze`. Dotyczy to znaczników `-`, `*`, `+`, `•`, `–`, `—`, `·`, `1)`, `a)`, `(b)`, pól wyboru `[ ]` i `[x]` oraz etykiet „Uwaga”, „Ważne”, „Pamiętaj”, „Zastrzeżenie”, „Wyjątek”, „Ostrzeżenie”, „Wskazówka”, „Przypomnienie”, „Informacja” i „Przykład”.
- Przestawienie punktów wykazu numerowanego zapisem `1)`, `2)` nie daje już fałszywych alarmów o zmianie liczby w zdaniach tych punktów.

### Changed
- Jednakowe kopie zdania audyt łączy według kolejności, gdy obie wersje mają ich tyle samo. Raport podaje osobną różnicę z wierszem dla każdej kopii. Gdy liczba kopii się różni albo kopie zmieniono każdą inaczej, pozostają do ręcznego porównania, a raport może podać niedopasowane czynności.
- Miejsce i fragment w raporcie zaczynają się za znacznikiem punktu i za etykietą uwagi. Zmiana samego znacznika, np. `-` na `*`, nie jest różnicą sensu. Zmiana numeru punktu, np. `1)` na `2)`, pozostaje zgłaszana jako liczba.
- Liczba na początku punktu, np. `- 5 osób`, zostaje wartością. Inne etykiety przed dwukropkiem, np. nazwa strony umowy, zostają częścią zdania.
- Po przestawieniu punktów wykazu audyt może zgłosić zmianę kolejności albo odwołania tam, gdzie wcześniej milczał, np. gdy zaimek „mu” po etykiecie „Uwaga:” wskazuje teraz inną osobę.

## [1.17.51] - 2026-12-16

### Fixed
- Audyt odczytuje zdanie złamane między wierszami akapitu tak samo jak zdanie w jednym wierszu. Dotyczy to wykonawcy, ról, wyjątku, kolejności zdarzeń i odwołania, np. `Najemca musi zapłacić` w jednym wierszu i `czynsz do 10 dnia miesiąca.` w następnym wobec tej samej treści z „Wynajmujący”. Wcześniej takie zmiany mogły przejść bez alarmu.
- Samo złamanie wiersza w zdaniu nie wywołuje już alarmu przy przedmiocie ani przy odwołaniu, np. `załącznik nr` w jednym wierszu i `2 do umowy.` w następnym.

### Changed
- Fragment złamanego zdania w raporcie obejmuje wszystkie jego wiersze, także więcej niż dwa. Raport podaje pierwszy i ostatni wiersz oraz zachowuje odstępy i wcięcia z dokumentu.
- Wiersz bez znaku kończącego i następny wiersz zaczęty małą literą audyt czyta jako jedno zdanie. Wiersz zaczęty wielką literą lub liczbą dołącza tylko wtedy, gdy poprzedni kończy się słowem bez dokończenia, np. „w”, „do”, „oraz” lub „nr”, albo gdy wiersz jest zapełniony do szerokości akapitu.
- Audyt nie łączy wierszy przez pusty wiersz, twarde złamanie, punkt listy, tabelę, nagłówek, wiersz w układzie „etykieta: wartość” ani po znakach `. ! ? … : ;`. W DOCX łączy tylko wiersze jednego akapitu.
- Zdanie złamane w dwuwierszowym akapicie przed nazwą własną, np. `Anna przekazała` i `Piotrowi klucze do biura.`, pozostaje do ręcznego porównania.

## [1.17.50] - 2026-12-16

### Fixed
- Audyt wykrywa zmianę sensu w zdaniu z wyróżnionym słowem w Markdown tak samo jak w zdaniu bez wyróżnień. Dotyczy to wykonawcy, ról, początku terminu, wyjątku, spójnika, treści warunku i kolejności zdarzeń, np. `14 dni od **otrzymania** faktury` wobec `14 dni od **wystawienia** faktury` oraz `__Najemca__ musi zapłacić` wobec `__Wynajmujący__ musi zapłacić`. Wcześniej takie zmiany mogły przejść bez alarmu.
- Audyt odczytuje „do”, „od” i „kiedy” na końcu wiersza także wtedy, gdy wartość lub słowo w następnym wierszu jest wyróżnione, np. `do` i `*3* marca 2027 r.` Samo dodanie takiego wyróżnienia nie wywołuje już alarmu.

### Changed
- Przy zdaniu z wyróżnionym słowem audyt zgłasza teraz te same różnice co przy zdaniu bez wyróżnień. Przykład: zmiana `Klient *musi* podpisać umowę.` na `Klient podpisuje umowę.` daje dwie różnice: wykonawcy i obowiązku, a nie jedną.
- Fragment zdania w raporcie zachowuje zapis z dokumentu razem ze znacznikami wyróżnienia wewnątrz fragmentu. Gdy wyróżnione jest całe zdanie, fragment zaczyna się po znaczniku otwierającym.
- Wyróżnienie złożone przy nazwie narzędzia, np. `***Serwer*** pozwala wysyłać faktury`, jest teraz odczytywane jako wyróżnienie, a nie jako zapis dosłowny.
- Porównanie tekstu Markdown z wieloma wyróżnieniami trwa o około 10–20% dłużej. Czas nadal rośnie proporcjonalnie do długości tekstu.

## [1.17.49] - 2026-12-16

### Fixed
- Audyt nie pomija już usunięcia ani zmiany słów i wartości w wyróżnieniu złożonym w Markdown, np. `**_nie_**`, `___tylko___`, `*__co najmniej__*` i `_**15**_ zł`.
- Audyt odczytuje wyróżnienie rozciągnięte na kilka wierszy jednego akapitu albo punktu listy, np. `_nie` w jednym wierszu i `wymaga_` w następnym. Wcześniej usunięcie takiego „nie”, „tylko” lub „co najmniej” mogło przejść bez alarmu.
- Dotyczy to także wyróżnienia złożonego rozciągniętego na kilka wierszy, np. `***Umowa` w jednym wierszu i `nie***` w następnym, oraz wyróżnienia zapisanego drugim znakiem w jego wnętrzu, np. `_nie_` między gwiazdkami.
- Wyróżnienie jest rozpoznawane także przy myślniku, wielokropku i apostrofie, w tekście linku, przed przypisem oraz obok znacznika HTML, np. `5–**10** dni`, `[_nie_](adres)` i `<u>**15**</u> zł`.

### Changed
- Potrójne gwiazdki są teraz odczytywane jako wyróżnienie, więc `***15*** zł` daje tę samą kwotę co `15 zł`, a `12 ***km***` tę samą miarę co `12 km`. Znaczniki bez pary, np. `**15*`, oraz zapis sklejony z literą lub cyfrą, np. `_15_zł`, pozostają dosłowne.
- Gdy wyróżnienie rozciągnięte na kilka wierszy zawiera wyróżnienie zapisane tym samym znakiem, np. `*netto*` między podwójnymi gwiazdkami, audyt może zgłosić różnicę przy wartości na jego brzegu. Takie miejsce wymaga ręcznego porównania.
- Porównanie bardzo długich akapitów z wyróżnieniami rozciągniętymi na kilka wierszy trwa do około dwóch razy dłużej. Czas nadal rośnie proporcjonalnie do długości tekstu.

## [1.17.48] - 2026-12-16

### Fixed
- Audyt nie pomija już usunięcia ani zmiany słów wyróżnionych podkreślnikami w Markdown, np. `_nie_`, `__tylko__`, `_jutro_`, `_co najmniej_`, `_musi_` i `_art. 12_`.
- Audyt odczytuje wartość, w której wyróżniono samą liczbę albo całą wartość, np. `**15** zł`, `_7_ %` i `**2 tys.** zł`. Zachowuje też „od” i „do” przed wyróżnioną liczbą. Samo dodanie, usunięcie lub przeniesienie wyróżnienia nie wywołuje alarmu.
- Takie wyróżnienie jest rozpoznawane również w nawiasie, przed ukośnikiem i przed znakiem procentu, np. `(_nie_ dotyczy)` i `**7**%`.

## [1.17.47] - 2026-12-16

### Fixed
- Audyt wykrywa zmianę wyróżnionej waluty, jednostki miary i nazwy miesiąca po liczbie zapisanej cyframi w Markdown. Samo wyróżnienie w zapisach takich jak `20 **zł**` i `50 _procent_` nie wywołuje już alarmu.

## [1.17.46] - 2026-12-16

### Fixed
- Audyt wykrywa zamianę „pozwala zapisać” na „zapisuje” także wtedy, gdy w Markdown zmieniono wyróżnienia i przeniesiono „pozwala” do opisu innej funkcji. Samo dodanie kursywy do słowa „pozwala” nie wywołuje już alarmu.

## [1.17.45] - 2026-12-16

### Fixed
- Słownik w Markdown nie łączy już sąsiedniego słowa z nazwą pliku w rodzaju `_Pro_.pdf` w jedno hasło. Kropka na końcu zdania nadal pozwala rozpoznać wyróżnienie.

## [1.17.44] - 2026-12-16

### Fixed
- Przy odwołaniu do pozycji pod listą audyt rozpoznaje zmianę wskazanego punktu i kolejności w rankingu także po zmianie wyróżnień w Markdown.
- W krótkim wykazie z takim odwołaniem audyt wskazuje zmianę liter przed numerem jednego dokumentu, nawet gdy cyfry się zgadzają.

## [1.17.43] - 2026-12-16

### Fixed
- W Markdown audyt wskazuje przeniesienie warunku lub wyjątku między punktami także po zmianie prostych wyróżnień. Zachowuje pisownię i położenie obu fragmentów.

## [1.17.42] - 2026-12-16

### Fixed
- Po złamaniu wiersza wewnątrz prostego wyróżnienia w akapicie Markdown słownik nadal rozpoznaje nazwę i zachowuje jej zapis w raporcie. Skan stylu uwzględnia ochronę nazwy oraz kontekst dedykacji.

## [1.17.41] - 2026-12-16

### Fixed
- W Markdown podpowiedzi `KALKA/wata` uwzględniają proste wyróżnienia wewnątrz wiersza. Skan zachowuje pozycje w oryginale i respektuje ochronę terminów ze słownika.

## [1.17.40] - 2026-12-16

### Fixed
- Skan stylu pomija dosłowne dedykacje także w wybranych formach odmienionych, np. „w sonacie dedykowanej matce”. Nadal wskazuje podobne sformułowania w opisach usług.

## [1.17.39] - 2026-12-16

### Fixed
- Przy porównaniu wysyłki i odbioru audyt sprawdza rozpoznane nazwiska nadawcy i odbiorcy. Gdy nazwiska nie pasują, nadal sygnalizuje zmianę etapu, ale pomija wskazanie kierunku dla tej pary.

## [1.17.38] - 2026-12-16

### Fixed
- Przy rozpoznanych nazwiskach audyt sprawdza obie osoby przed zgłoszeniem zamiany ról. Odwrócenie samych imion przy różnych nazwiskach pozostawia do ręcznego porównania. Tak samo działa z opcjonalnym Morfeuszem.

## [1.17.37] - 2026-12-16

### Fixed
- Przy krótkiej frazie imiesłowowej audyt porównuje wykonawcę i adresata przekazania także po przeniesieniu frazy. Zachowuje położenie kwot. Dla prostego przekazania rzeczy łączy dwa wiersze i pokazuje pełny cytat również w DOCX.
- W zdaniach z wyraźnie wskazanym przedmiotem audyt rozpoznaje wybrane imiona w celowniku z nazwiskiem. Dodatkowy odstęp między nimi nie wywołuje alarmu.

## [1.17.36] - 2026-12-16

### Fixed
- Przy porównywaniu kart ofert ze słownika audyt wiąże ceny i limity z nagłówkami także przy grupowaniu cyfr pojedynczą spacją. Zachowuje oryginalny zapis w cytacie. Nie łączy cyfr przez tabulator lub kilka odstępów.

## [1.17.35] - 2026-12-16

### Fixed
- W krótkich kartach ofert ze słownika audyt wykrywa zamianę cen z groszami między pakietami. Przestawienie całych ofert z zachowaniem tych samych cen nie wywołuje alarmu.

## [1.17.34] - 2026-12-16

### Fixed
- Przy wyróżnionych nazwach ofert i grup w plikach Markdown audyt odróżnia przestawienie całych ofert od zamiany cen lub limitów. Sprawdza wartość pod właściwym nagłówkiem ze słownika.

## [1.17.33] - 2026-12-16

### Fixed
- Słownik w plikach Markdown zachowuje nazwę również po wyróżnieniu podkreśleniami jednego słowa lub całej frazy. Przy zniknięciu nazwy raport wskazuje jej zapis w źródle. Podkreślenie wewnątrz identyfikatora pozostaje dosłowne.

## [1.17.32] - 2026-12-16

### Fixed
- W plikach Markdown pogrubienie lub kursywa w jednym słowie nazwy, np. `Panel **Pro**`, nie powoduje już zgłoszenia utraty terminu. Raport zachowuje gwiazdki i pozycję w źródle. Gdy słownik zawiera gwiazdkę, nadal obowiązuje dopasowanie dosłowne.

## [1.17.31] - 2026-12-16

### Fixed
- Przy porównywaniu dodatków DOCX skrypt liczy CR i LF w parze jako jedno złamanie wiersza w akapicie. Różny zapis tego samego podziału nie przesuwa już łączy, komentarzy i odsyłaczy przypisów w raporcie. Widać też rzeczywiste przesunięcie łącza o znak.

## [1.17.30] - 2026-12-16

### Fixed
- Pojedyncze ręczne złamanie wiersza między literami w komórce prostej tabeli DOCX nie zatrzymuje już audytu. Czytnik oznacza miejsce podziału w `cellBreaks`, ostrzega o odczytaniu go jako spacji i zachowuje pozycje łączy.

## [1.17.29] - 2026-12-16

### Changed
- W instrukcji głównej kontrola długości okresu trafiła do audytu sensu. Moduł audytu pokazuje, jak odróżnić przeliczenie okresu od zmiany wymogu oraz jak czytać trzy sygnały dotyczące dokumentu i podpisu.

## [1.17.28] - 2026-12-16

### Fixed
- Przy rozwinięciu „od otrzymania” do „od chwili, gdy otrzymasz” audyt może pokazać oba cytaty początku terminu. Wskazuje, gdzie pojawił się odbiorca, i osobno sygnalizuje możliwą zmianę tego, co ma otrzymać.

## [1.17.27] - 2026-12-16

### Fixed
- Audyt wykrywa zamianę „przez cały rok” na „przez cały miesiąc” oraz usunięcie określenia „pełny”. Porównuje też wybrane liczebniki zapisane słownie lub cyframi. W cytacie zachowuje liczbę, określenie i jednostkę.

## [1.17.26] - 2026-12-16

### Fixed
- Przy porównywaniu czasu trwania audyt odróżnia „kurs trwa kwartał” od „kurs trwa półrocze”. Przeliczenia na miesiące pokazuje jako możliwe parafrazy. Zachowuje cytat także wtedy, gdy liczba i jednostka są w osobnych wierszach.

## [1.17.25] - 2026-12-16

### Fixed
- Audyt wskazuje zmianę „przez rok” na „przez miesiąc”, także przy przeniesieniu jednostki do kolejnego wiersza. Zmianę „przez rok” na „przez 12 miesięcy” pokazuje wśród możliwych parafraz.

## [1.17.24] - 2026-12-16

### Fixed
- Przy złożonych numerach dokumentów audyt odróżnia zmianę podpisującego od zmiany osoby potwierdzającej podpis. Uwzględnia zwykłe złamanie wiersza przy „nr” i zachowuje położenie kolejnego zdania.

## [1.17.23] - 2026-12-16

### Fixed
- Audyt wykrywa zmianę liter w złożonych oznaczeniach dokumentów, np. „DK/IX/2025” na „DK/XI/2025”. Przy podziale wiersza przed „nr” lub po nim zachowuje oba wiersze w cytacie i uwzględnia powtórzenia przy dopasowaniu.

## [1.17.22] - 2026-12-16

### Fixed
- Skan pomija sugestię skrócenia „podjąć decyzję” przed wybranymi numerami dokumentów. W dwuwyrazowych połączeniach objętych regułą `PERYFRAZA-analityczna` uwzględnia też ochronę jednego członu przez słownik.

## [1.17.21] - 2026-12-16

### Fixed
- Przy porównywaniu początku terminu audyt uwzględnia wybrane nazwy odbiorców między „od otrzymania” a nazwą wpłaty lub jej potwierdzenia. W cytatach zachowuje spację przed końcem wiersza.

## [1.17.20] - 2026-12-16

### Fixed
- Przy dodaniu lub usunięciu jednego wystąpienia hasła audyt potrafi wskazać jego miejsce również wtedy, gdy w innym akapicie zmieniono odstęp lub złamano wiersz wewnątrz tej samej nazwy. W razie wątpliwości nadal pokazuje przykłady.

## [1.17.19] - 2026-12-16

### Fixed
- Gdy opis narzędzia powtarza się w kilku działach, audyt sprawdza zamianę możliwości i działania osobno dla każdego z nich. Rozpoznaje jednoznaczne nagłówki na tym samym poziomie w Markdown i DOCX, także po zmianie kolejności działów.

## [1.17.18] - 2026-12-16

### Fixed
- Po złamaniu wiersza w opisie funkcji audyt sprawdza zamianę możliwości i działania także w DOCX. Wskazuje obie części zdania w jednym akapicie. W opisach funkcji i zgód zachowuje oryginalne odstępy po obu stronach podziału.

## [1.17.17] - 2026-12-16

### Fixed
- Przy porównywaniu dwóch funkcji tego samego narzędzia audyt z opcją `--morfeusz` uwzględnia „daje możliwość” i „dają możliwość”. Rozpoznaje też m.in. pary „pozwala tworzyć” i „tworzy”. Instrukcja audytu wyjaśnia ograniczenia tej kontroli oraz rozróżnia role przy uzyskaniu zgody.

## [1.17.16] - 2026-12-16

### Fixed
- Linter pomija sugestię skrótu w opisach takich jak „przeprowadzić kabel przez ścianę” i „przeprowadzić pacjenta przez korytarz”. Przy sprawdzaniu stylu nadal wskazuje „przeprowadzić kontrolę przewodu”.

## [1.17.15] - 2026-12-16

### Fixed
- W linku Markdown z nawiasami audyt wskazuje zmianę także na końcu adresu. Linter pomija cały cel linku, więc nie zgłasza błędów słownikowych w ścieżce. Nadal sprawdza widoczną etykietę i tekst po odnośniku.

## [1.17.14] - 2026-12-16

### Fixed
- Przy dzieleniu zdania audyt sprawdza, czy redakcja wskazała, kto otrzymał zgodę, pozwolenie lub zezwolenie. Rozróżnia m.in. zgodę rady i zgodę prezesa. Uwzględnia wybrane wtrącenia i zmianę szyku. W tekście i DOCX wskazuje oba wiersze po złamaniu krótkiej wypowiedzi.

## [1.17.13] - 2026-12-16

### Fixed
- Audyt wykrywa zamianę możliwości i działania między dwiema funkcjami jednego narzędzia. Sprawdza czasownik i przedmiot obu czynności także po przestawieniu zdań. Z Morfeuszem rozpoznaje również wybrane opisy z „umożliwia” i rzeczownikiem odczasownikowym.

## [1.17.12] - 2026-12-16

### Fixed
- Po skróceniu jednego zdania pod nagłówkiem „Stan sprawy” lub podobnym audyt wskazuje dopisanie lub utratę wykonawcy. W Markdown i DOCX wskazuje wiersze zdania. Przy tytule takim jak „Nasze czynności” pozostawia ocenę czytelnikowi.

## [1.17.11] - 2026-12-16

### Fixed
- Przy porównywaniu cen i limitów audyt rozróżnia grupy odbiorców. Gdy w działach „Dla firm” i „Dla szkół” powtarza się nazwa pakietu ze słownika, skrypt sprawdza każdą ofertę w jej dziale. Obejmuje to nagłówki Markdown i konspekt DOCX.
- Określenie czasu w chronionej nazwie, np. „Taryfa Jutro”, nie zakłóca dopasowania cen, gdy nazwa jest identyczna w obu nagłówkach.

## [1.17.10] - 2026-12-16

### Fixed
- Wskazówki stylu pomijają wybrane połączenia, m.in. „ulec presji” i „radość może udzielić się dzieciom”. Zachowano podpowiedź w zdaniu „Powinno się udzielić odpowiedzi”.
- W zwykłym tekście skrypt rozpoznaje też „ulec zmianie” i pięć podobnych zwrotów po złamaniu wiersza. Uwzględnia chronione nazwy ze słownika.

## [1.17.9] - 2026-12-16

### Fixed
- Przy identycznych listach usług w kilku ofertach audyt wskazuje, w której ofercie warunek lub wyjątek przeszedł na inny punkt. Rozpoznaje nagłówki Markdown i DOCX. Sama zmiana kolejności pakietów z jednym takim samym warunkiem nie oznacza jego usunięcia.

## [1.17.8] - 2026-12-16

### Fixed
- Przy skracaniu zdań o ocenie, analizie lub sprawdzaniu audyt wykrywa też utratę wykonawcy. Porównuje wybrane formy w liczbie mnogiej, m.in. „wyników” i „wyniki”. Nie przypisuje tej samej czynności do jednego wniosku i wielu wniosków.
- Poradnik wyjaśnia sygnały `PERYFRAZA-analityczna` i `KONFLIKT-WARTOSCI` na przykładach.

## [1.17.7] - 2026-12-16

### Fixed
- Po przestawieniu ofert w Markdown i DOCX audyt porównuje cenę lub limit przy właściwej nazwie ze słownika. W jednoznacznych ofertach różne wartości pod etykietą „W cenie” nie powodują ostrzeżenia o sprzeczności.

## [1.17.6] - 2026-12-16

### Fixed
- Linter wskazuje wybrane połączenia odmienionych form „dokonać” z nazwami czynności. Uwzględnia zwykłe złamanie wiersza i pomija chronione nazwy.
- Przy skracaniu pojedynczych komunikatów audyt sprawdza, czy zamiast formy bezosobowej pojawiło się „my” lub odwrotnie. Przykłady w poradniku zachowują informację o wykonawcy.

## [1.17.5] - 2026-12-16

### Fixed
- Przy powtarzającym się podtytule grupy audyt uwzględnia też miejsce, np. filię biblioteki. W Markdown i DOCX rozróżnia przeniesienie całego działu i zamianę liczby dni między działami.
- W krótkich sekcjach dla różnych grup audyt przypisuje początek terminu do adresata i czynności. Wykrywa np. zamianę decyzji z wezwaniem, nawet gdy obie grupy mają po 5 dni. Nie zgłasza dodatkowo zmiany etapu między grupami, gdy porównał już oba zdarzenia w pełnych podstawach terminów.

## [1.17.4] - 2026-12-16

### Fixed
- Po przestawieniu krótkich sekcji audyt porównuje liczbę dni przy właściwym adresacie. Rozpoznaje wybrane nagłówki tego samego poziomu w Markdown i konspekcie DOCX, gdy pod każdym jest jedno proste polecenie.

## [1.17.3] - 2026-12-16

### Fixed
- Przy tej samej długości terminu skrypt wskazuje zamianę nazw wpłat, np. kaucji i zaliczki. Sprawdza pojedynczą nazwę na końcu zdania również po złamaniu wiersza. Pomija samo przestawienie pełnych zdań przy porównaniu nazw.
- W krótkich zestawach poleceń audyt wiąże liczbę dni z czynnością i początkiem terminu. Wykrywa zmianę po przestawieniu zdań nawet wtedy, gdy kolejność liczb się zgadza.

## [1.17.2] - 2026-12-16

### Fixed
- Przy sprawdzaniu początku terminu audyt odróżnia otrzymanie pieniędzy od otrzymania dowodu lub potwierdzenia wpłaty. Zachowuje lokalizację całej rozpoznanej frazy także po złamaniu wiersza.
- Instrukcja audytu uwzględnia zakres sekcji przy ocenie sprzecznych zasad oraz wskazania powtórzeń na granicy wierszy.

## [1.17.1] - 2026-12-16

### Fixed
- Przy porównywaniu zasad w DOCX skrypt korzysta z poziomów konspektu akapitów i ich stylów. Rozróżnia podrozdziały o tym samym tytule w różnych działach. Zachowuje treść i położenie odwołań do rozdziałów.

## [1.17.0] - 2026-12-16

### Added
- Audyt dwóch wersji wskazuje zmianę zgody na zakaz i odwrotnie, także przy przestawieniu zdań. Porównuje też odpłatność, otwarcie i aktywność w krótkich, jednoznacznych zapisach, w tym po pogrubieniu lub złamaniu zdania na dwa wiersze.

### Fixed
- Przy sprawdzaniu sprzeczności w jednym dokumencie skrypt odróżnia sekcje wyznaczone nagłówkami Markdown. Traktuje „zakazany”, „zabroniony” i „niedozwolony” jako ten sam zakaz.

## [1.16.2] - 2026-12-16

### Fixed
- Czytnik DOCX zatrzymuje odczyt, gdy użyty styl znaku lub akapitu może ukrywać słowa, także w rewizjach i analizowanych dodatkach. Wcześniej ukryte „nie” mogło trafić do odczytu i odwrócić sens widocznego zdania.
- Jawne wyłączenie ukrycia w danym fragmencie nie blokuje już odczytu samo w sobie.

## [1.16.1] - 2026-12-16

### Fixed
- Czytnik DOCX ostrzega o numeracji list nadanej przez styl akapitu, także dziedziczony. Pomija nieużywane style i uwzględnia wyłączenie numeracji.
- Przy `--parts` czytnik ostrzega również o numeracji, nieprzeliczonych polach i pominiętych obiektach w nagłówkach, stopkach, przypisach i komentarzach.

## [1.16.0] - 2026-12-16

### Added
- W krótkich wykazach z odwołaniem do pozycji i wyraźnym nagłówkiem, np. „Ranking ofert”, audyt wskazuje pierwszą zmianę kolejności. Robi to także wtedy, gdy odwołanie nadal wskazuje tę samą ofertę.

### Fixed
- Po przestawieniu załączników audyt sprawdza, do którego dokumentu odsyła np. „Korekta dotyczy tylko pierwszej pozycji z powyższej listy”. Uwzględnia litery serii, zera wiodące i rok. Zachowuje osobne sygnały dotyczące liczb.

## [1.15.0] - 2026-12-16

### Added
- Audyt wskazuje zmianę liter w oznaczeniu dokumentu, nawet gdy cyfry się nie zmieniły. Po przestawieniu zdań porównuje oznaczenia przy tych samych czynnościach.

### Fixed
- Przy porównywaniu podpisów i potwierdzeń podpisu audyt uwzględnia też polskie wielkie litery i nierozdzielające łączniki w numerach dokumentów.

## [1.14.3] - 2026-12-16

### Fixed
- Po zmianie kolejności krótkiej listy audyt sprawdza, do czego odsyła np. „tylko pierwszej pozycji z powyższej listy”. Pokazuje obie pozycje i zdania z odwołaniami. Zmiana „pierwszej” na „drugiej” nie wywołuje alarmu, gdy odwołanie nadal wskazuje tę samą usługę w rozpoznanym wykazie.

## [1.14.2] - 2026-12-16

### Fixed
- Sygnał `ZAKRES-WYLICZENIA` uwzględnia warunek lub wyjątek przeniesiony do wciętego wiersza przed kolejnym punktem. Raport zachowuje oba wiersze. W DOCX rozróżnia złamanie wiersza wewnątrz punktu i odrębny akapit.

## [1.14.1] - 2026-12-16

### Fixed
- Przy zmianie liczby powtarzanych nazw audyt wskazuje pojedyncze wystąpienie bez pary, jeśli wszystkie pozostałe można dopasować według treści wierszy i położenia. Dotyczy też nowych wystąpień odradzanego zapisu.
- Skan stylu pomija wybrane opisy celu, np. „Celem badania jest ocena wyników”, także po przestawieniu lub złamaniu wiersza. Zachowuje sugestię uproszczenia w zdaniach typu „Przyszli celem omówienia sprawy”.

## [1.14.0] - 2026-12-16

### Added
- W zestawieniach dokumentów z numerami audyt rozróżnia zmianę podpisującego (`PODPIS`) i osoby potwierdzającej podpis (`POTWIERDZENIE-PODPISU`). Przy pełnych, jednoznacznych parach porównuje funkcje według rodzaju i numeru dokumentu także po zmianie kolejności zdań.
- W DOCX opcja `--parts` sprawdza cele zwykłych hiperłączy także w nagłówkach, stopkach, przypisach i komentarzach. Gdy cel i tekst danej części się nie zmieniły, wskazuje też zmianę zakresu łącza.

## [1.13.0] - 2026-12-16

### Added
- Audyt wskazuje sygnałem `PODPIS` zmianę podpisującego przy rozwijaniu określenia dokumentu w zdanie względne. Sprawdza opisy w obu kierunkach i rozpoznaje wybrane nazwy osób według funkcji oraz nazwy instytucji.

## [1.12.3] - 2026-12-16

### Fixed
- Skan stylu uwzględnia kontekst po obu stronach wyrażenia także po kilku zwykłych złamaniach wiersza. Lepiej rozpoznaje m.in. dosłowną wysokość, dedykację utworu, adresowanie koperty i miarę kąta. Nie łączy kontekstu przez granicę akapitu, nagłówek ani nowy punkt listy.

## [1.12.2] - 2026-12-16

### Fixed
- Przy porównywaniu cenników ze słownikiem audyt wykrywa zamianę nazw usług nawet po zmianie zapisu ceny z „1 200 zł” na „1200,00 PLN”. Samo przestawienie pełnych pozycji o równoważnych cenach nie daje ostrzeżenia o zmianie kwot.
- Audyt zachowuje całą cenę rozbitą między grupami cyfr w rozpoznanym zdaniu cennika. Wskazuje również różnicę jednego grosza.
- Gdy ta sama cena występuje przy kilku usługach, audyt sprawdza zmianę kwoty według nazwy. Wymaga pełnego dopasowania cennika do słownika.

## [1.12.1] - 2026-12-16

### Fixed
- Po redakcji innej części DOCX audyt `--parts` wykrywa przeniesienie odsyłacza przypisu, łącza lub komentarza między dwoma niezmienionymi akapitami. Rozpoznaje też zmianę komórki tabeli i przesunięcie między słowami o tej samej długości.

## [1.12.0] - 2026-12-16

### Added
- Sygnał `TERMIN-ETAPU` wykrywa zamianę terminów decyzji lub zlecenia i wykonania pracy, nawet gdy daty występują w tej samej kolejności.

### Fixed
- Przy rozpoznanych etapach przestawienie pełnych zdań z datami, także w osobnych akapitach DOCX, nie wywołuje już ostrzeżeń o zmianie dat.
- Godzina w zapisie „o 9.40” pozostaje godziną po przeniesieniu liczby do nowego wiersza.

## [1.11.3] - 2026-12-16

### Fixed
- Audyt odróżnia złożenie, przyjęcie lub rozpatrzenie wniosku o zatwierdzenie dokumentu od zatwierdzenia samego dokumentu.
- Przy porównaniu samodzielnych zdań audyt wskazuje zmianę planu prac, harmonogramu lub wniosku w stwierdzenie, że prace wykonano. Sprawdza czynność i jej przedmiot.
- Przy porównywaniu zlecenia z wynikiem audyt rozpoznaje też odnowienie elewacji, wykonanie pomiarów hałasu i oczyszczenie kanału w stronie biernej.

## [1.11.2] - 2026-12-16

### Fixed
- Skan stylu pomija „pod kątem” przy wybranych zakresach i przybliżonych miarach kąta. Odróżnia je od oznaczeń temperatury i określeń takich jak „trzy stopnie ochrony”.

## [1.11.1] - 2026-12-16

### Fixed
- Po złamaniu wiersza w prostym cudzysłowie audyt wykrywa zmianę tekstu także wtedy, gdy cytat zawiera adres, link lub kod w grawisach. Linter i słownik pomijają cytat, a sprawdzają tekst za nim.
- Prosty cudzysłów nie zasłania już tekstu za separatorem Markdown lub podkreśleniem nagłówka.

## [1.11.0] - 2026-12-16

### Added
- Sygnał `SPOSOB-PRZEKAZANIA` wskazuje słowa „pocztą”, „kurierem” i „osobiście”, gdy po redakcji zmienia się sposób przekazania konkretnej przesyłki.

### Fixed
- Przy dwóch różnych przesyłkach audyt dopasowuje etapy także w dwóch krótkich zdaniach i przy podanym sposobie przekazania. Rozpoznaje zmianę zwrotu osobistego na odesłanie. Pomija zamianę „zwrócono” na „odesłano”, gdy obie wersje podają ten sam sposób wysyłki.

## [1.10.25] - 2026-12-16

### Fixed
- Przy porównaniu samodzielnych zdań audyt wskazuje zmianę zwrotu na inny etap także po przestawieniu nazwy przesyłki przed „zwrócono”, np. „Wniosek zwrócono wczoraj” i „Wniosek odebrano wczoraj”.

## [1.10.24] - 2026-12-16

### Fixed
- Przy dwóch przesyłkach w prostym zdaniu audyt porównuje etapy według nazwy przesyłki. Rozpoznaje też „zwrócono” przy wybranych nazwach.
- Przy porównywaniu etapów przesyłki audyt uwzględnia obie części krótkiego zdania rozdzielonego złamaniem wiersza. Dzięki temu lepiej rozpoznaje zmianę nadania na odbiór i przestawienie całych zdań o różnych przesyłkach.
- W takim zdaniu podział wyrażeń „zwróciła uwagę” i „dostał się” nie wywołuje już fałszywego sygnału o zwrocie lub odbiorze.

## [1.10.23] - 2026-12-16

### Fixed
- Skan stylu odróżnia formy „supermocarstwa” od „supermocy”, a „rolkę” i „rolnika” od „roli”. Rozpoznaje też „kluczowych ról” i „kluczowym elemencie”.
- Wskazania dotyczące przymiotników pomijają pokrewne rzeczowniki i przysłówki. Skan uwzględnia formę „nowocześni”.

## [1.10.22] - 2026-12-16

### Fixed
- Audyt wykrywa zmianę treści między prostymi cudzysłowami także po złamaniu wiersza wewnątrz akapitu. Linter i słownik pomijają rozpoznany cytat. Nadal sprawdzają tekst za nim.

## [1.10.21] - 2026-12-16

### Fixed
- Audyt wykrywa zamianę samego zlecenia lub zlecenia odwołanego na wynik w 18 krótkich sformułowaniach w stronie biernej, także w odwrotnym kierunku.
- Przy skróceniu opisu do wyniku audyt uwzględnia rozpoznane potwierdzenie wykonania w sąsiednim zdaniu.

## [1.10.20] - 2026-12-16

### Fixed
- Przy porównaniu ze słownikiem audyt wykrywa zamianę nazw przy cenach również wtedy, gdy po nazwie przełamano zdanie z „kosztuje” lub „kosztują”. Raport pokazuje cały fragment wraz z kwotą i walutą.
- Przeniesienie pełnych pozycji takiego cennika bez zmiany cen nie powoduje już alarmu o zamianie kwot przy jednoznacznym przypisaniu ich do haseł.

## [1.10.19] - 2026-12-16

### Fixed
- Audyt sygnalizuje zamianę zlecenia na informację o wykonaniu pracy i odwrotnie. Porównuje wybrane czynności i ich przedmioty, także po zmianie szyku lub złamaniu wiersza.

## [1.10.18] - 2026-12-16

### Fixed
- Audyt wskazuje zmianę „miała wykryć” na „wykryła” i odwrotną w krótkich zdaniach o tej samej czynności. Uwzględnia wybrane czasowniki o zmiennym temacie i jedno złamanie wiersza. Znaczenie słowa „miała” trzeba ustalić z kontekstu.

## [1.10.17] - 2026-12-16

### Fixed
- Audyt wykrywa zamianę wyraźnego wymogu na informację o wykonaniu, także przy zmianie szyku lub złamaniu zwrotu „wymagane jest”.
- W krótkich zdaniach porównuje także treść obowiązku. Odróżnia skrócenie „wymaga się opłacenia składki” do „trzeba opłacić składkę” od zmiany czynności lub przedmiotu.

## [1.10.16] - 2026-12-16

### Fixed
- Skan stylistyczny pomija wybrane dosłowne określenia wysokości i pory, np. „na poziomie oczu” i „na koniec dnia pracy”.
- Przy ocenie zwrotów o dedykacji, adresowaniu przesyłek, przeprowadzaniu osób i mierze kąta skan uwzględnia sąsiedni wiersz prozy. Zachowuje położenie pozostałych wskazówek.

## [1.10.15] - 2026-12-16

### Fixed
- Przy porównaniu początku terminu audyt sprawdza też wybrane złożone nazwy dokumentów, w tym kopie wniosków, aneksy i potwierdzenia odbioru. Pokazuje całą rozpoznaną frazę.
- W krótkich zdaniach o podpisie lub zatwierdzeniu dokumentu audyt odróżnia wykonawcę od osoby udzielającej zgody. Wskazuje też dopisanie wspólnego podmiotu po połączeniu czynności. Rozpoznaje wybrane zdania z jednym miękkim złamaniem wiersza, także w DOCX.
- W DOCX z tabelą audyt `--parts` odróżnia przeniesienie przypisu, komentarza lub łącza od zmiany podziału akapitów przy identycznym odczycie tekstu.

## [1.10.14] - 2026-12-16

### Fixed
- Przy krótkich wtrąceniach takich jak „na prośbę dyrektora” audyt rozróżnia osobę proszącą, wykonawcę i odbiorcę. Sprawdza też etap decyzji i jej strony.
- Przy tym samym zdaniu głównym o podpisie lub decyzji audyt wskazuje zmianę treści takiego wtrącenia. Zmiana samych odstępów nie wywołuje tego sygnału.

## [1.10.13] - 2026-12-16

### Fixed
- Audyt wykrywa przeniesienie warunku lub wyjątku na inną pozycję listy także przy wybranych zmianach sformułowania, np. z „jeśli” na „jeżeli”. Przy kilku możliwych parach zachowuje pierwszeństwo dosłownego dopasowania.
- W wyliczeniach uwzględnia pełne zwroty „tylko wtedy, gdy”, „nawet jeśli”, „chyba że” oraz „pod warunkiem że”. Porównuje też warunki wprowadzone przez „w razie” i „w przypadku”.
- Kontrola decyzji odróżnia wystąpienie o zgodę od jej uzyskania także dla wnioskodawczyni i wybranych instytucji, w tym stowarzyszenia, miasta i muzeum.

## [1.10.12] - 2026-12-16

### Fixed
- Po dodaniu lub usunięciu akapitu opcja `--parts` wykrywa przesunięcia łączy, komentarzy i odsyłaczy przypisów w innym, niezmienionym akapicie, jeśli jego treść występuje raz w każdej wersji DOCX.
- Przy identycznym tekście bez tabel audyt odróżnia przesunięcie znacznika od zamiany granicy akapitów na dwa złamania wiersza. Gdy numer akapitu i pozycja w nim nie wystarczają, raport podaje też odległość od początku tekstu.

## [1.10.11] - 2026-12-16

### Fixed
- Po jednym złamaniu wiersza w krótkim zdaniu audyt porównuje treść warunku i spójniki. Rozpoznaje też wybrane zdania rozpoczynające się od „kiedy”.
- W prostych zdaniach o przekazaniu przedmiotu rozpoznaje uczestników i warunek po obu stronach podziału. Sam podział po imieniu odbiorcy nie oznacza już zmiany przedmiotu.

## [1.10.10] - 2026-12-16

### Fixed
- Audyt krótkich zdań sygnalizuje zmianę etapu rozpatrywania wniosku lub wyniku decyzji. Odróżnia m.in. wystąpienie o zgodę od jej uzyskania, a także udzielenie zgody od odmowy i cofnięcia.
- W wybranych zdaniach o zgodzie i pozwoleniu sprawdza zamianę stron lub zmianę odbiorcy. Zachowuje rozróżnienie między zmianą ról i zmianą szyku.

## [1.10.9] - 2026-12-16

### Fixed
- Przy jednym złamaniu wiersza w prozie audyt rozpoznaje wybrane obowiązki, uprawnienia, warunki i ograniczenia. Zachowuje obie części wyrażenia w raporcie.
- Przy podziale daty, kwoty lub miary skrypt sprawdza m.in. zmianę miesiąca, waluty, jednostki i oznaczenia netto lub brutto. Uwzględnia też granice liczbowe po „od” i „do”.
- Skan odróżnia „nie mniej niż” od przeczenia dotyczącego czynności. Sam znak plus lub minus po „od” i „do” nie wyznacza granicy liczbowej.

## [1.10.8] - 2026-12-16

### Fixed
- Przy porównaniu początków terminów skrypt wskazuje też podmianę dokumentu. Rozpoznaje kolejne zdarzenia, kilka wyrażeń w zdaniu i jedno złamanie wiersza w prozie. Raport pokazuje miejsce wyrażenia.
- W DOCX zmiana tekstu w innym akapicie nie wyłącza już całej kontroli pozycji odsyłaczy, komentarzy i łączy. Porównanie obejmuje pojedyncze niezmienione akapity o tym samym numerze przy stałej liczbie akapitów.

## [1.10.7] - 2026-12-16

### Fixed
- Skan chroni nazwy ze słownika przed sugestiami zmiany słów, także po złamaniu wiersza. Uwzględnia je również przy ocenie nagłówków i spójności zapisu. Pozostałe wystąpienia nadal sprawdza.
- Mniej zbędnych uwag stylistycznych przy adresowaniu korespondencji i dedykacjach utworów.

## [1.10.6] - 2026-12-16

### Fixed
- Skan stylu odróżnia „w miesiącu zakupu” od połączeń z nazwami miesięcy. Uwzględnia także luty i listopad.
- Mniej zbędnych sugestii przy przeprowadzce, przeprowadzaniu osób przez ulicę i dosłownych opisach kąta. Uwagi pozostają wskazówkami do sprawdzenia w kontekście.

## [1.10.5] - 2026-12-16

### Fixed
- Przy niezmienionym tekście głównym `--parts` wykrywa przesunięcie zakresu lub odsyłacza komentarza w DOCX. Niepełne i powtórzone znaczniki kieruje do ręcznej kontroli.
- W opisach zaznaczeń i łączy raport podaje rzeczywisty akapit i położenie w tekście. Usunięto mylący numer wiersza przy zakresach.

## [1.10.4] - 2026-12-16

### Fixed
- Audyt sygnalizuje zmianę możliwości w faktyczny skutek, np. „umożliwia eksport” na „eksportuje”. Sprawdza też wybrane zamiany funkcji między podmiotami.
- Przy porównaniu prostych zdań o zgodzie, zezwoleniu i pozwoleniu skrypt ostrzega o wskazaniu lub zmianie osoby bądź instytucji, która je uzyskała.
- Rozpoznaje wnioskodawczynię jako wykonawczynię i adresatkę. Przy odczycie wyrażenia „daje możliwość” uwzględnia miękkie złamanie wiersza w prozie.

## [1.10.3] - 2026-12-16

### Fixed
- Audyt wykrywa przesunięcie warunku lub wyjątku także przy pojedynczych pustych wierszach, w tym między akapitami DOCX z ręcznie wpisanymi oznaczeniami. Uwzględnia zastrzeżenie na końcu wstępu.
- Słownik i kontrola powtórzeń rozpoznają granice punktów oznaczonych literą z nawiasem lub znakiem „•”.
- Przy niezmienionym tekście głównym i celu łącza `--parts` sygnalizuje przesunięcie, skrócenie lub rozszerzenie klikalnego fragmentu w DOCX.

## [1.10.2] - 2026-12-16

### Fixed
- Przy przeniesieniu nazwy przedmiotu przed imię audyt ostrzega o możliwej zmianie odbiorcy. Zachowuje niepewność dopasowania i nie rozdziela automatycznie nazwisk.

## [1.10.1] - 2026-12-16

### Fixed
- Przy zmianie szyku audyt rozpoznaje wybranych adresatów (także referenta i petenta) przed formą bezosobową i wykonawcę po czasowniku podpisania lub zatwierdzenia dokumentu.
- W krótkich zdaniach o przekazaniu dokumentu audyt sprawdza zamianę ról także po złamaniu wiersza bezpośrednio za czasownikiem.
- Mniej fałszywych alarmów po przeniesieniu wybranych określeń czasu i wyjątków kalendarzowych.

## [1.10.0] - 2026-12-16

### Added
- Sygnał `ZAKRES-WYLICZENIA` wskazuje możliwe przeniesienie warunku lub wyjątku między punktami albo ze wstępu do punktu.
- Audyt DOCX z `--parts` porównuje kolejność odsyłaczy przypisów dolnych i końcowych, a przy niezmienionym tekście głównym również ich pozycje.
- Audyt wybranych zdań z wtrąceniem lub formą bezosobową wskazuje dopisanego wykonawcę, zmianę decydenta i zamianę ról przy przekazaniu dokumentu.

### Fixed
- Skan i audyt rozpoznają terminy rozdzielone złamaniem wiersza w prozie. Raport JSON podaje ostatni wiersz dopasowania. Kolumny uwzględniają emoji w zamaskowanych cytatach.
- Mniej fałszywych sugestii stylistycznych przy nazwach posiadaczy, dedykacjach i adresowaniu przesyłek.

## [1.9.3] - 2026-12-15

### Fixed
- Audyt i redakcja wskazują możliwe podwojenie słowa przy zwykłym złamaniu wiersza w akapicie. Raport podaje oba wiersze. Reguła pomija m.in. listy, samodzielne nagłówki i typowe kolumny tabel.

## [1.9.2] - 2026-12-15

### Added
- Opcjonalna kontrola składni po redakcji. Obejmuje wtrącenia, wspólne orzeczenie, ciągi dopełniaczy i brak wykonawcy w oryginale.

### Fixed
- Przy porównaniu dokumentów instrukcja łączy wycinki różnic z możliwymi parafrazami, sygnałami ryzyka i zakresem analizy.

## [1.9.1] - 2026-12-15

### Added
- Oddzielna instrukcja kontroli gotowej redakcji dokumentów technicznych i przepisów.
- Sygnał `RJP-ZLOZENIE` do sprawdzania wybranych przymiotników z łącznikiem.

### Fixed
- Przy prośbie o same różnice instrukcja każe pominąć niezmienione fragmenty i usunąć odwołane uwagi.

## [1.9.0] - 2026-12-15

### Added
- Opcja `--evidence` pokazuje zmienione wiersze z obu wersji tekstu także w formatach JSON i HTML.
- Kontrola usunięcia określeń pilności i zmiany spójnika na początku wiersza.
- Stała kolejność plików, uprawnienia i czas w archiwum. GitLab weryfikuje zbudowaną paczkę przed wydaniem.

### Fixed
- Przy powtarzanych kwotach, terminach i przeczeniach skrypt wykorzystuje niezmienione wiersze do lokalizacji zmian.
- Instrukcja prostego języka uwzględnia zakres terminu fachowego, warunki po podziale zdań i rozróżnienie możliwości od obowiązku.
- Audyt na żądanie samych różnic pomija rozważania o skutkach poza tekstem.

## [1.8.0] - 2026-12-15

### Added
- Opcjonalny słownik projektu w skanie i porównaniu. Obsługuje podane formy odmiany oraz przypisania nazw do wartości.
- Osobny opis kierunku przekazania przy zmianie wysyłki na odbiór.
- Rozpoznawanie wybranych przymiotników określających czas i liczebników złożonych do 99.

### Fixed
- Porównanie czasu we wtrąceniu z czasem wyrażonym przymiotnikiem.
- Nazwa jednostki i wybrane określenia odbiorcy pozostają przy stanowisku po zmianie szyku.
- Więcej form zawodów, odniesień i czasowników bez dodatkowego słownika.
- Rozróżnienie wybranych homonimów przy badaniu zgody orzeczenia z Morfeuszem.

## [1.7.1] - zmiany włączone do 1.8.0

### Fixed
- Rozpoznawanie wykonawcy po „przez” w wybranych zdaniach z wtrąceniem.
- Podstawowe rozpoznanie zamiany ról bez słownika oraz form nazw zawodów w celowniku.
- Wyłączenie odczytów ograniczonych do wołacza z dodatkowej kontroli osób.

## [1.7.0] - zmiany włączone do 1.7.1

### Added
- Porównanie dwóch widoków tekstu z prostych rewizji DOCX.
- Osobna kontrola nagłówków, stopek, przypisów, komentarzy i celów hiperłączy.
- Lokalny raport HTML oraz wskazania kandydatów przy niepewnym zaimku.

### Fixed
- Analiza wstępów, wtrąceń oraz położenia okolicznika w wybranych zdaniach.
- Wybrane odniesienia do naboru, rekrutacji, otrzymania i wysłania dokumentów.

## [1.6.3] - zmiany włączone do 1.7.0

### Fixed
- Osobne porównanie określenia adresata i przekazywanego przedmiotu przy zmianie szyku.
- Odniesienia do dwóch przedmiotów, nieregularnej formy „poszedł” i oznaczonych numerem etapów.
- Kontrola wybranych form korespondencji.

## [1.6.2] - zmiany włączone do 1.6.3

### Fixed
- Podpowiedź o kolejności zdań przy jednoznacznym dopasowaniu zestawów słów.
- Porównanie nazw czynności w korespondencji oraz wybranych dat ogłoszenia wyników.
- Lepsze rozpoznawanie ról z przymiotnikiem w celowniku i grup osób po nazwie dnia tygodnia.

## [1.6.1] - zmiany włączone do 1.6.2

### Fixed
- Rozpoznawanie wybranych form odbioru, wysyłki i doręczenia, również w stronie biernej.
- Dopasowanie odmienionych nazw etapów przy porównaniu miesięcy.

## [1.6.0] - zmiany włączone do 1.6.1

### Added
- Opcjonalna lokalna analiza odmiany przez Morfeusza 2 w audycie i w kontroli zgody orzeczenia.
- Porównanie etykiet wierszy i nagłówków prostych tabel, także po sortowaniu.
- Odczyt tekstu głównego i prostych tabel z DOCX, wraz z mapą akapitów.
- Kontrola wybranych konfliktów chronologii, rachunków i odniesień do osób, przedmiotów oraz miejsc.

### Fixed
- Uruchomienie skryptów przez dowiązanie symboliczne do katalogu.

## [1.5.0] - zmiany włączone do 1.6.0

### Added
- Rozpoznawanie wybranych ról w zdaniu, w tym wnioskodawcy, nieobecnego i świadka.
- Porównanie podmiotu domyślnego i wybranych par imion spoza listy.
- Odwołania do dwóch wymienionych rzeczy oraz miejsca docelowego.
- Sprawdzanie prostych rachunków w sąsiednich zdaniach.

## [1.4.0] - zmiany włączone do 1.5.0

### Added
- Rozpoznawanie wybranych stanowisk, kierunku przekazania i zaimków w sąsiednich zdaniach.
- Indeks nagłówków, odsyłaczy, skrótów i faktów w `lint-pl.mjs --mode audyt --index`.
- Kontrola możliwych konfliktów w jednym dokumencie oraz nowych konfliktów między wersjami.
- Raport niejednoznacznych odniesień i wskazówki do weryfikacji obu fragmentów.

## [1.3.0] - zmiany włączone do 1.4.0

### Added
- Rozpoznawanie wybranych zamian ról między stroną czynną a bierną, dwóch odbiorców i form bez podanego wykonawcy.
- Porównanie podmiotu przy obowiązku i uprawnieniu, spójników, wyjątków, kolejności zdarzeń i odwołań.
- Osobne zestawienia możliwych parafraz i nieporównanych fragmentów wraz z lokalizacjami.
- Testy zestawiające bezpieczną redakcję z podobną zmianą faktu.

### Changed
- W trybie `--strict` kod 3 informuje o niepełnej analizie wybranych czynności bez innych sygnałów ryzyka.
- Krótsza instrukcja główna i procedura sprawdzania raportu w `references/audyt.md`.

## [1.2.0] - zmiany włączone do 1.3.0

### Added
- Dopasowanie kilku czynności po zmianie kolejności zdań i raport JSON `--events`.
- Kontrola wykonawcy, odbiorcy, przedmiotu, czasu i treści warunku przy przekazaniu lub płatności.
- Sprawdzanie wspólnego dopełnienia, znaczenia utartych zwrotów i zakresu wyłączności.
- Sygnały FRAZEOLOGIA, ETAP, ROLE i ZAKRES-TYLKO oraz trzy scenariusze oceny modelu.
- Porównanie cen według jednoliterowych oznaczeń oraz dodatkowe formy uprawnień i obowiązków.
- Kontrola składni po tłumaczeniu, zakresu negacji i dwuznacznych notatek.
- Osiem wskazówek do pracy z kontekstem, z przykładami, wyjątkami i źródłami.
- Kontrola dopisków i ubytków w obu kierunkach oraz osobne raportowanie zmian treści.
- Osiem dodatkowych scenariuszy do oceny odpowiedzi modelu.
- Porównanie oryginału z redakcją w `audit-pl.mjs`, raport tekstowy i JSON, opcja `--strict`.
- Kontrola wybranych zmian liczb, dat, jednostek, przepisów, warunków, negacji i zobowiązań.
- Rozpoznawanie zwrotów „nie wszystkie”, „większość”, „tylko wtedy, gdy” i wybranych słownych zapisów terminów.
- Porównanie chronionych cytatów, kodu i adresów oraz wskazanie położenia zmian.
- Sygnały niespójnego zapisu, podwojeń i powtórzeń w sąsiednich akapitach.
- Zestaw scenariuszy porównawczych oraz testy działania skryptów po rozpakowaniu.

### Fixed
- Po dodaniu długiej listy wartości skaner dopasowuje dalsze pozycje bez limitu 16 elementów.
- Porównanie uwzględnia alternatywne zapisy godzin i miar oraz niejednoznaczne separatory kwot.
- Pojedynczy wspólny wyraz poza stykiem akapitów nie wywołuje uwagi o powtórzeniu.

## [1.1.0] - zmiany włączone do 1.2.0

### Added
- Wybrane nazwy mieszkańców, marek i obiektów, pisownia „czy by” oraz brak przecinka przed „który”.
- Odczyt UTF-16 z BOM i ostrzeżenia o niedomkniętym bloku kodu lub cudzysłowie.
- Tryby lintera `korekta`, `audyt` i `redakcja`, pomoc `--help` oraz sygnały biernika i brakującego przecinka przed „że”.
- Rozpoznawanie pism Unicode, znaków niewidocznych, kierunku tekstu, pełnej szerokości, NFC i typowych uszkodzeń kodowania.
- Kolumny w raporcie i JSON, wybrane błędy z bazy, testy plików przykładowych i paczki.

### Changed
- Zamiast automatycznego błędu dla cyrylicy linter zwraca MIESZANE-PISMA lub OBCE-PISMO do oceny w kontekście.
- Korekta zachowuje preferencje typograficzne autora. Audyt zwraca same uwagi.
- Linter pomija kod oraz słowa w adresach i cytatach. Niewidoczne znaki w cytatach i adresach zgłasza do sprawdzenia.
- Puste wejście, nieznane opcje i nadmiarowe źródła tekstu zgłasza jako błędy.

### Fixed
- Nazwy geograficzne po wycofaniu pkt 8b RJP, nazwy placów i imiesłowy uprzednie.
- Polskie cudzysłowy, skróty, nierozdzielające spacje i lokalizacja długich zdań.
- Po oznaczeniu cali i niedomkniętym bloku kodu linter nadal sprawdza tekst.
- Skan uwzględnia cienkie spacje, wielowierszowy kod w grawisach i wybrane wzory naukowe.
- Tekst między cytatami niemieckimi i angielskimi jest znów sprawdzany.
- Ujednolicono wytyczne dla zdań z „który”, pisowni „czy by” i wariantów po reformie.
- Zwroty „na przestrzeni lat” i „wydaje się być” podlegają ocenie stylistycznej.

## [1.0.1] - 2026-10-14

### Added
- Publikacja na GitHubie (Guid-Lab/redaktor) z workflow CI i release (plik `.skill` jako asset releasu).

## [1.0.0] - 2026-10-13

Pierwsza publiczna wersja.

### Added
- README, LICENSE (MIT), NOTICE z atrybucją źródeł, CHANGELOG.
- CI: testy lintera, walidacja frontmatter i linków w SKILL.md; na tagu `v*` release z plikami `redaktor-<wersja>.skill` i `.zip` do „Add skills” w claude.ai i do rozpakowania w `~/.claude/skills/`.
- `scripts/package.sh`: buduje paczkę `.skill`/`.zip` lokalnie.
- `scripts/validate-skill.mjs`: walidator SKILL.md bez zależności.
- Testy lintera (`node --test scripts/`).
- Linter: gatunki `legal` i `science` oraz wyjście `--json`.
- `evals/evals.json` z pięcioma przypadkami testowymi i plikami wejściowymi, `evals/trigger-eval.json` z zapytaniami do testu wyzwalania.
- Spis treści w `references/interpunkcja.md` i `references/wielkie-litery.md`.

### Changed
- Preferencje stylu (myślniki, cudzysłowy, diakrytyki) opisane jako konfigurowalne ustawienia domyślne, nie reguły twarde.
- Ujednolicony werdykt dla „tak długo, jak”: forma poprawna według PWN, „dopóki” to tylko oszczędniejsza alternatywa.

### Fixed
- Linter: granice słów dla polskich liter. Wzorce kończące się na ą, ć, ę, ł, ń, ó, ś, ź, ż nie trafiały, bo `\b` w JavaScript zna tylko ASCII.

### Removed
- Niestandardowe pole `when_to_use` z frontmatter SKILL.md (treść jest w `description`).
