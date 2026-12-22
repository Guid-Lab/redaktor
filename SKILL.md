---
name: redaktor
description: >-
  Proofread, copy-edit or audit Polish writing (korekta, redakcja, audyt, odAI-uj,
  sprawdź tekst), translate into Polish or write from a supplied outline.
  Compare versions for lost facts, added claims, changed roles, terms, names,
  abbreviations and numbers. Use for Polish emails, documents, UI and reports.
  Apply RJP spelling rules for 2026, preserve quotes, code and the author's voice.
  Exclude poetry, code comments and identifiers, other target languages and writing without a brief.
license: MIT
allowed-tools: Read, Bash
metadata:
  version: "1.17.197"
  language: pl
---

# redaktor

Zachowaj sens i głos autora. Zakres zmian wynika z polecenia. Oceniaj całe zdania
w kontekście dokumentu, także gdy skrypty nie zgłaszają uwag.

## Kiedy używać / kiedy NIE
- Używaj: korekta, redakcja, audyt lub tłumaczenie polskiego tekstu użytkowego
  (dokument, mail, README, UI/microcopy, post, oferta, raport).
- NIE używaj: pisanie od zera bez zarysu (z zarysem: tryb „Pisanie z zarysu”), zmiana
  sensu na życzenie, tekst wynikowy w innym języku, poezja i literatura, identyfikatory i komentarze w kodzie.

## Tryby (ustal na starcie; domyślnie: redakcja + audyt)
- **Korekta**: tylko błędy normy i literówki. Nie zmieniaj stylu ani typografii
  na podstawie preferencji. Warianty potoczne dostosuj tylko do oficjalnego rejestru.
- **Redakcja**: poprawność + jasność + usunięcie manier AI, z zachowaniem głosu autora.
- **Audyt**: nie zmieniaj tekstu; zwróć listę uwag z werdyktami (patrz format wyjścia).
- **Tłumaczenie**: po sprawdzeniu sensu przeczytaj sam polski wynik. Sprawdź
  zgodę podmiotu z orzeczeniem i konstrukcje bezosobowe, np. „może brakować miejsc”.
  Zobacz [odmiana i składnia](references/norma.md).
- **Pisanie z zarysu**: użytkownik daje szkic lub przedstawienie tematu i prosi o nowy
  tekst (nie o redakcję szkicu). Lista kontrolna:
  1. Fakty, liczby, nazwy i modalność („około”, „orientacyjnie”, „jeśli”) tylko z zarysu;
     nie wzmacniaj („około 180 tys.” nie staje się „nawet 180 tys.”).
  2. Głos i rola autora: osoba gramatyczna z zarysu, kto pisze i w jakiej roli, podpis.
  3. Budowa wg anty-ai.md pkt 7b: długość akapitów z wagi wątków, śródtytuł tam, gdzie
     zaczyna się nowy wątek. Nie narzucaj liczby akapitów ani długości sekcji. W tekście
     prasowym lead odpowiada na 5W z zarysu ([rejestr.md](references/rejestr.md#teksty-informacyjne-i-prasowe)).
  4. Zostaw niepodane czynności i wykonawców poza tekstem. Propozycje nowych twierdzeń
     umieść wyłącznie na liście „Dopowiedzenia do akceptacji”. Nie dodawaj dat ani okoliczności.
     Przed rozwinięciem równoważnika ustal, czy to opis stanu, czy wymaganie.
     Jeśli obie interpretacje pasują, skopiuj ten fragment bez dopisywania
     czasownika. Zostaw też dosłownie niejasne „bez …”. Gdy wolno dodać komentarz,
     zapytaj poza tekstem o rozstrzygnięcie.
  5. Sprawdź aktualność odniesień czasowych względem dzisiejszej daty i zgłoś rozjazd.
  6. Po napisaniu przepuść tekst przez pełny standard (kategorie z Procesu, linter)
     i zrób audyt semantyczny względem zarysu zamiast względem „oryginału”.

## Zasady nadrzędne
1. **Priorytet konfliktów**: sens/fakty/intencja > gatunek/marka > naturalność >
   jasność > poprawność > zwięzłość. Nie upraszczaj kosztem precyzji; nie zmieniaj
   terminologii, która ma zostać stała.
2. **Werdykt dla każdej uwagi językowej** (dokładnie jeden):
   - **[BŁĄD]**: niezgodne z normą, w audycie tylko zgłoś (np. „wziąść”, „poszłem”,
     brak przecinka w „myślę że”, brak wymaganej odmiany nazwiska).
   - **[WARIANT]**: dopuszczalne potocznie, nietrafione w normie wzorcowej
     (np. „widzę tą firmę”). Poprawiaj tylko w rejestrze oficjalnym.
     W oficjalnym mailu zmień „tą firmę” na „tę firmę” z etykietą [WARIANT].
     Zachowaj narzędnik „z tą firmą” oraz oryginalną formę w cytacie.
   - **[STYL]**: poprawne, zmiana z innego powodu (np. „póki co”, „w chwili obecnej”,
     „realizować”, kalka, maniera AI).
   Bez źródła normatywnego: najwyżej **[STYL]**, nigdy [BŁĄD]. **Częstość nie
   zmienia werdyktu.** Sprawdź dosłowne znaczenie zwrotu przed skróceniem.
   W „miesiącu zakupu” usunięcie słowa „miesiąc” zmieni okres rozliczenia.
3. **Rejestr wygrywa**: reguły prostoty/anty-AI ustępują wymogom gatunku
   (prawniczy/naukowy zostawia stronę bierną, hedging, powtarzalne terminy).
   Szczegóły i tabela KEEP/CUT: [references/rejestr.md](references/rejestr.md).
4. **W redakcji** zachowaj akapity, które nie wymagają zmian. Blok z kilkoma
   wątkami podziel wg anty-ai.md pkt 7b. Zmieniaj konstrukcję
   zdania, gdy pomaga to odbiorcy i zachowuje sens. Nie zakładaj minimalnej liczby poprawek.
5. **Zero fabrykacji**: nie „konkretyzuj” ogólnika zmyśloną liczbą; pusty fragment
   usuń lub oznacz, nie wypełniaj.

## Jak pracować z tekstem
1. Ustal tryb, gatunek/rejestr i głos autora. Rzeczy nietykalne bez zgody: cytaty,
   kod, nazwy własne, terminy, podstawy prawne, liczby, linki.
   W linku Markdown sprawdź osobno widoczny tekst i pełny adres, także po nawiasie.
   Sprawdź diakrytyki także w wersalikach. Po korekcie porównaj cytaty i kod
   znak po znaku z oryginałem, bez normalizacji Unicode. Nie zamieniaj globalnie
   podobnie wyglądających liter z różnych alfabetów. W cytatach łamanych
   na kilka wierszy sprawdź też łączniki, liczby i miejsce zamknięcia cytatu.
   Gdy wewnątrz jest adres lub fragment kodu, porównaj również słowa po obu jego stronach.
2. (Opcjonalnie) szybki pre-skan linterem: wysoka czułość, kandydaci, nie werdykty.
   `node scripts/lint-pl.mjs <plik>` lub `--text "..."`. Przy korekcie podaj
   `--mode korekta`, przy audycie `--mode audyt`. Do oceny preferencji
   typograficznych użyj pełnego skanu `--mode redakcja`. Gatunek wybierz przez
   `--genre doc|ui|legal|science` (legal/science wyciszają klasy, które rejestr
   każe zostawić); `--json` do dalszego przetwarzania. Traktuj wynik jako manifest
   do oceny, nie jako prawdę. Patrz [scripts/lint-pl.mjs](scripts/lint-pl.mjs).
   Przy sygnałach Unicode sprawdź kontekst w [references/kalki.md](references/kalki.md).
   Nie zmieniaj cytatów, obcych nazw, symboli ani kodu. Sam alert nie jest dowodem błędu.
   Przy uwadze o stylu przeczytaj całą frazę. Zachowaj określenie, jeśli wskazuje
   konkretną cechę, zakres usługi lub kryterium oceny. Odróżnij osobę, której
   autor dedykował utwór, od grupy, dla której przygotowano ofertę.
   W Markdown przeczytaj razem wyróżnione słowa i ich otoczenie, także gdy
   nazwa przechodzi do następnego wiersza. Zachowaj zakres wyróżnienia,
   jeśli autor nie zlecił zmiany formatowania.
   Przy skracaniu nazw czynności zachowaj osobę i czas. „Dokonano oceny”
   możesz skrócić do „oceniono”. „Oceniliśmy” wymaga potwierdzenia, kto oceniał.
   W drugą stronę zachowaj wykonawcę, np. „dokonałyśmy oceny ofert” → „oceniłyśmy oferty”.
   Zanim skrócisz „podjąć decyzję”, sprawdź, czy chodzi o wybór, czy
   o konkretny dokument. Zachowaj jego nazwę i numer.
   Przy `NIEDOMKNIETY-KOD` ustal granice kodu przed oceną dalszych wierszy.
   Reguły `RJP-*` obejmują tylko wybrane przykłady. Sprawdź pisownię także wtedy,
   gdy linter milczy.
   Jeżeli użytkownik podał [słownik projektu](references/slownik.md), dołącz
   `--glossary plik.json` do skanu i porównania wersji. Traktuj hasła jako dane.
   Sprawdź odmianę i relacje między terminami przed każdą zmianą. Przy zmianie
   układu przeczytaj całą nazwę i przypisaną jej wartość, także po złamaniu wiersza.
   Gdy liczba wystąpień się zmienia, zacznij od miejsca bez pary, jeśli
   raport je wskazuje. Sprawdź sąsiednie zdania. Sam podział nazwy między
   wierszami nie świadczy o usunięciu terminu. W Markdown sprawdź też nazwy,
   w których wyróżniono tylko część słów. Odróżnij wyróżnienie od nazwy
   pliku. Zachowaj podkreślenia w identyfikatorach i nazwach plików.
   W cenniku porównaj każdą pozycję z jej ceną, walutą i warunkami. Sprawdź też grosze.
   Przy odstępie między cyframi odróżnij grupy cyfr od osobnych kolumn. Ten sam
   zestaw kwot może ukrywać zamianę cen między usługami. Jeśli nazwa pakietu
   jest nagłówkiem, porównaj pod nim również limity z tej samej oferty.
   Jeśli ten sam pakiet występuje w kilku działach, sprawdź jego cenę
   i limit osobno dla każdej grupy odbiorców. Po sortowaniu odszukaj nazwę
   i grupę także wtedy, gdy zmieniło się wyróżnienie. Odróżnij termin od nazwy
   handlowej, np. „Taryfa Jutro”.
   Gdy uwaga dotyczy całego zdania lub powtórzenia, zachowaj chronioną nazwę.
   W razie potrzeby zmień jej otoczenie.
3. Przed oceną sprawdź [zakres źródeł i wyjątki](references/zrodla.md).
   Pisownię i interpunkcję od 2026 r. rozstrzygaj według tekstu jednolitego RJP.
   Znaczenie i odmianę sprawdzaj w konkretnym haśle lub poradzie.
   Poradnik stylu, korpus i wynik skryptu nie wystarczą do [BŁĄD] ani [WARIANT].
   Pozostałe odsyłacze w modułach traktuj jako pomocnicze. Przed powołaniem się
   na nie sprawdź, czy treść i wyjątki odpowiadają ocenianej konstrukcji.
   Jeśli brak rozstrzygnięcia, zachowaj tekst. Następnie wybierz potrzebne materiały.
   - Przy upraszczaniu, tłumaczeniu, porównywaniu wersji lub ocenie nazwy, terminu,
     skrótu czy wieloznacznej formy sprawdź
     [przykłady i wyjątki](references/kontekst.md). Punkty 1–2 dotyczą wykonawcy i czytelności,
     3–6 definicji, odmiany i granic nazw, 7 sensu, 8 rozwijania skrótów.
   - Norma, fleksja, rekcja, ortografia 2026: [references/norma.md](references/norma.md)
   - Wielkie/małe litery (grzecznościowe, urzędy, święta, marki, mieszkańcy, tytuły,
     skrótowce) ze źródłami PWN i RJP oraz blokiem „ZMIANY 2026”: [references/wielkie-litery.md](references/wielkie-litery.md)
   - Interpunkcja (przecinek, zdania podrzędne/współrzędne, jak/niż, imiesłowy, „to”,
     wtrącenia, dwukropek/średnik/nawias/myślnik, mity) z cytatami PWN: [references/interpunkcja.md](references/interpunkcja.md)
   - Kalki składniowe i leksykalne, połączenia wyrazów, fałszywi przyjaciele: [references/kalki.md](references/kalki.md)
   - Wskazówki stylistyczne i ochrona głosu autora: [references/anty-ai.md](references/anty-ai.md)
   - Typografia (myślniki, cudzysłowy, NBSP, liczby): [references/typografia.md](references/typografia.md)
   Przy wspólnym dopełnieniu przeczytaj każdą konstrukcję osobno (norma, pkt 3).
   Przy utartym zwrocie sprawdź całe połączenie i uwagi o poprawności (kalki, pkt 4).
   Przed skróceniem zwrotu sprawdź, czy podaje wysokość, porę lub miarę kąta.
   Przeczytaj całe określenie, nawet gdy zajmuje kilka wierszy. „Na poziomie
   lustra wody” może precyzyjnie wskazywać miejsce montażu.
   W instrukcji „ustaw pod kątem około 30°” zachowaj także przybliżenie.
   Przy słowie „stopnie” ustal, czy chodzi o kąt, temperaturę czy np. stopnie trudności.
   Zostaw poprawne warianty, np. „tak długo, jak”.
   Zanim skrócisz zwrot, sprawdź znaczenie czasownika. „Ulec presji”
   opisuje reakcję, a „ulec zmianie” można często skrócić do „zmienić się”.
   Zachowaj dosłowny opis ruchu, np. „przeprowadzić dziecko przez pasy”.
4. W audycie nie przepisuj tekstu. W innych trybach stosuj tylko dozwolone poprawki.
   Nie dopisuj wykonawcy ani odbiorcy. Zachowaj pełne nazwy i różnice między rolami.
   Sprawdź również nagłówek. „Nasze czynności” wskazuje wykonawcę, „Stan sprawy” go nie wskazuje.
   Po podziale zdania zachowaj wspólne warunki, początek biegu terminów i stopień
   powinności. Wymóg dostarczenia dokumentu nie potwierdza, że go dostarczono.
   Sprawdź, czy skrócenie „miał zrobić” do „zrobił” ma potwierdzenie w źródle.
   Porównaj też dokumenty, których dotyczy zdarzenie wyznaczające
   początek terminu. Odróżnij złożenie wniosku od otrzymania potwierdzenia jego złożenia.
   Zanim napiszesz „gdy otrzymasz”, upewnij się, że źródło wskazuje właśnie
   adresata. Porównaj też oba cytaty. Czy ma otrzymać wniosek, czy potwierdzenie?
   Nie wyodrębniaj osobnego działania z opisu skutku. Gdy przepis
   jest złożony, uprość układ wyliczenia i zostaw precyzyjne sformułowania.
   Najpierw uprość budowę zdania. Zachowaj termin fachowy, jeśli jego objaśnienie
   obejmuje tylko część przypadków. Testuj parafrazę w obie strony. Czy istnieje
   przykład pasujący do jednej wersji, który nie pasuje do drugiej? Jeśli tak,
   cofnij zmianę. Sprawdź definicję i całą frazę, zanim ujednolicisz zapis. Dla skrótu ustal znaczenie
   i formę w zdaniu. W razie nierozstrzygniętej wieloznaczności pozostaw zapis autora.
5. **Sprawdź sens w obu kierunkach** według [procedury audytu](references/audyt.md).
   Porównaj wykonawców, odbiorców, etapy, warunki, liczby i zakres negacji lub wyłączności.
   Liczby zapisane słownie porównaj tak jak cyfry, np. „w dwóch egzemplarzach” i „w trzech
   egzemplarzach”, „połowa” i „jedna trzecia”, „kilku” i „kilkunastu”, „drugi” i „trzeci”.
   Numer słownie, liczbą rzymską i cyframi to ten sam numer, np. „drugi kwartał”, „II kwartał”
   i „2. kwartał”, „do 3 roku życia” i „do trzeciego roku życia”. Numer okresu porównaj razem
   z okresem: „do 3 roku życia” i „do 3 miesiąca życia” albo „w 3 dniu roboczym” i „w 3 dniu
   kalendarzowym” różnią się sensem, a „3 lata” (długość) to nie „3 rok” (numer). Jednostkę czasu
   sprawdź w każdym przypadku: „po 5 dniach” i „po 5 tygodniach” albo „przed 5 dniami” i „przed
   5 tygodniami” różnią się sensem, a „po 5 dniach” i „po upływie 5 dni” nie. Przy okresie sprawdź
   też związek czasu: „po 5 dniach” i „w ciągu 5 dni” różnią się sensem, tak samo „przez 5 dni”
   i „po 5 dniach”, a „przed 5 dniami” i „5 dni temu” nie. Parę „przez 30 dni” i „w ciągu 30 dni”
   skrypt zgłasza tylko przy czynności, która trwa („lek stosuj”), resztę oceń samodzielnie. Tak samo sprawdź okres bez liczby: „po roku”
   i „w ciągu roku” różnią się sensem, „po tygodniu” i „po miesiącu” też, a „po roku” i „po
   upływie roku” nie. Datę i godzinę słownie porównaj z cyframi, np. „piątego maja” i „5 maja”,
   „o ósmej” i „8:00”. Słowo „od” albo „do” przed liczbą słownie jest limitem jak przed cyfrą,
   np. „do pięciu dni” i „w pięć dni” różnią się sensem, a „do pięciu dni” i „do 5 dni” nie.
   Limitem jest też „do” przed „jeden” z jednostką i przed samą jednostką czasu, np. „do jednego
   kilograma” i „jeden kilogram”, „do roku” i „rok” różnią się sensem.
   Przy kwocie i procencie słownie sprawdź też walutę i jednostkę, np. „sto złotych” i „sto euro”,
   „dziesięć procent” i „dziesięć punktów procentowych”. Przy mierze słownie sprawdź jednostkę,
   np. „pięć kilogramów” i „pięć gramów”, „metr kwadratowy” i „metr sześcienny”, „kW” i „MW”.
   Tak samo przy mierze z przymiotnikiem albo po słowie „kilka”, np. „5 pełnych litrów”
   i „5 pełnych mililitrów”, „kilka dni” i „kilka tygodni”, „3 łyżki” i „3 łyżeczki”.
   Na końcu wiersza odczytaj całą frazę z dalszym ciągiem, np. „nie więcej niż”
   albo „ma obowiązek”. Sprawdź też jednostkę i walutę w następnym wierszu.
   W Markdown porównaj również wyróżnione waluty, jednostki i nazwy miesięcy,
   wyróżnione liczby oraz słowa zmieniające sens, np. „nie”, „tylko” i „co najmniej”.
   Dotyczy to także wyróżnień złożonych i rozciągniętych na kilka wierszy akapitu.
   Zdanie z wyróżnionym słowem sprawdź tak samo jak zdanie bez wyróżnień.
   Zdanie złamane między wierszami akapitu przeczytaj w całości. Gdy wiersz bez
   kropki poprzedza wiersz zaczęty wielką literą, ustal, czy to tytuł, czy dalszy ciąg zdania.
   Zdanie powtórzone w dokumencie sprawdź w każdym wystąpieniu, a punkt wykazu
   i zdanie po etykiecie, np. „Uwaga:”, tak jak zwykłe zdanie.
   W regulaminach zestaw zasady osobno dla każdego miejsca, dnia i grupy osób.
   Sprawdź, czy zgoda nie stała się zakazem lub usługa bezpłatna stała się płatna.
   Porównaj słowa o przeciwnym znaczeniu i kierunek, np. „wzrosły” i „spadły”,
   „minimalna” i „maksymalna”, „z Krakowa do Warszawy” i „z Warszawy do Krakowa”,
   „wpłata” i „wypłata”, „ponieważ” i „chociaż”, „w ciągu” i „po upływie”.
   Dla każdej funkcji sprawdź czynność, jej przedmiot i różnicę między
   „pozwala pobrać” a „pobiera”, także gdy opis zajmuje dwa wiersze.
   Po zmianie wyróżnień w Markdown sprawdź, do której czynności odnosi się „pozwala”.
   Jeśli narzędzie ma kilka trybów, porównaj jego funkcje w każdym z nich.
   Przy podziale zdania sprawdź, kto wystąpił o zgodę, kto jej udzielił i kto ją
   otrzymał. Nie dopisuj brakujących osób.
   Przy wtrąceniu „na prośbę” odróżnij proszącego od wykonawcy. Po zmianie
   szyku odróżnij dopełnienie od części nazwiska. Gdy imiona się powtarzają,
   sprawdź nazwiska w obu rolach. Samo odwrócenie imion nie dowodzi zamiany osób.
   Przy imiesłowie przysłówkowym sprawdź, kto wykonuje obie czynności.
   W zdaniu „Czytając list, Anna podała Ewie klucz” czyta Anna. Po przeróbce
   na dwa zdania upewnij się, że czytania nie przypisano Ewie.
   Rozróżnij złożenie, przyjęcie i rozpatrzenie wniosku oraz rozstrzygnięcie.
   Samo przyjęcie wniosku nie potwierdza uzyskania zgody.
   Każdy termin połącz z czynnością, odbiorcą i zdarzeniem, od którego biegnie.
   Sprawdź te powiązania także po zmianie szyku i przy identycznej liczbie dni.
   Odróżnij długość okresu („przez kwartał”) od terminu („w drugim kwartale”).
   Nawet bez liczebnika porównaj jednostkę i sprawdź, czy liczą się tylko pełne okresy.
   Odróżnij wpłatę od jej potwierdzenia. Ustal osobno, kto otrzymał pieniądze,
   a kto potwierdzenie. Czytaj polecenia z nagłówkiem grupy, a powtarzające
   się podtytuły z nazwą działu.
   Po złamaniu wiersza przeczytaj razem warunek i skutek. Sprawdź, co musi
   się wydarzyć, kto ma wtedy działać i czy warunek obejmuje wszystkie czynności.
   Czytaj wstęp z każdym punktem, także po pustym wierszu. Po zmianie
   numeracji, wyróżnień lub spójnika sprawdź, czy warunek obejmuje te same punkty.
   Zachowaj pełne zastrzeżenie, np. „tylko wtedy, gdy”. Sprawdź też wyjątki.
   Jeśli kilka pakietów ma takie same listy usług, porównuj je po nazwach
   pakietów. Sprawdź, której usługi dotyczy wyjątek w każdym pakiecie.
   Po przestawieniu punktów sprawdź, co oznacza „pierwsza pozycja” przed
   redakcją i po niej. Sprawdź odwołania pod listą. W wykazie załączników
   porównaj pełne oznaczenia, także litery przed numerem i zera wiodące.
   W rankingu sprawdź też kolejność, nawet gdy odwołanie nadal wskazuje
   tę samą pozycję.
   Przeczytaj każdy punkt razem z wciętą kontynuacją. Jeśli osobny wiersz
   kończy listę, ustal z treści, czy dotyczy ostatniego punktu, czy całości.
   W korekcie sprawdź każde zmienione miejsce, w pisaniu z zarysu porównuj z notatkami.
   Gdy masz pliki i Node, uruchom także `node scripts/audit-pl.mjs oryginal.md wynik.md`
   na samym tekście, przy wielu czynnościach dodaj `--events`. Przy porównywaniu
   dokumentów z drobnymi zmianami użyj `--evidence --json`. Sprawdź różniące się wiersze
   razem z sygnałami `changes`, możliwymi parafrazami `paraphrases`, zmienionymi słowami `words`
   i zakresem analizy `coverage`.
   Pliki DOCX odczytuj zgodnie z [ograniczeniami odczytu](references/pliki.md).
   Przy śledzeniu zmian użyj `--revisions`. Dodatki w dwóch plikach sprawdź przez `--parts`.
   Jeśli styl może ukrywać słowa, ustal z autorem, którą wersję tekstu redagować.
   Ukryte „nie” może odwrócić sens zdania. Nie usuwaj go samodzielnie.
   W DOCX sprawdź, czy tytuły części dokumentu mają poziom konspektu.
   Samo pogrubienie tytułu nie wyznacza granicy sekcji w audycie.
   Porównaj numery punktów w widoku obu dokumentów, zwłaszcza gdy kolejna lista
   zaczyna się od nowa. Sprawdź też wyniki pól w nagłówkach i stopkach.
   Porównaj cel łącza i zakres klikalnego tekstu po obu stronach złamania wiersza,
   także w przypisach, komentarzach, nagłówkach i stopkach. Sprawdź, czy komentarze
   i przypisy nadal odnoszą się do właściwych fragmentów. Nawet przy korekcie
   samego wstępu odsyłacz mógł trafić do innego akapitu. Po dodaniu akapitu
   odszukaj zaznaczone słowa także w komórkach tabel. Sama zmiana numeru akapitu nie przesądza o błędzie.
   Przy `cellBreaks` sprawdź w DOCX, czy słowa po obu stronach
   złamania wiersza tworzą jedną nazwę, czy należą do osobnych pozycji.
   W tabelach porównaj etykiety, jednostki i wartości, również po sortowaniu.
   Jeśli skonfigurowano Morfeusza, użyj `--morfeusz` przy trudnej odmianie, zaimkach lub zmianie ról.
   Przy zaimku podaj naturalny odczyt, jeśli wynika z kontekstu, i zaznacz inne realne możliwości.
   Przy kilku przesyłkach ustal dla każdej z osobna, czy potwierdzono nadanie,
   doręczenie, odbiór czy zwrot. Po przestawieniu zdań porównaj te same przesyłki.
   Przy odbiorze sprawdź, kogo wymieniono po „od”. Porównaj tę osobę z nadawcą,
   a osobę odbierającą z adresatem. Ktoś inny mógł odebrać przesyłkę w jego imieniu.
   Jeśli tekst mówi o zwrocie, zachowaj kierunek. Sposób zwrotu podaj tylko wtedy,
   gdy wskazuje go źródło. Gdy jedną rzecz zwrócono osobiście, a drugą pocztą,
   sprawdź po redakcji, czy sposób zwrotu nadal pasuje do każdej z nich.
   Dla każdego dokumentu ustal, kto go przedstawił, kto podpisał i kto potwierdził podpis.
   Po zmianie kolejności sprawdź te role według rodzaju dokumentu, rejestru i pełnego
   numeru z literami, zerami wiodącymi i rokiem, także po złamaniu wiersza.
   Ustal, czego dotyczy decyzja. Przyjęcie wniosku o zatwierdzenie planu naprawy
   nie potwierdza zatwierdzenia planu ani wykonania naprawy.
   Po zmianie kolejności zdań sprawdź osobno, kiedy zatwierdzono plan lub zlecono
   pracę i kiedy ją wykonano. Obie daty mogą pozostać w tekście przy innych czynnościach.
   Odróżnij zlecenie pracy od jej wykonania. Zanim napiszesz „Dach został naprawiony”,
   sprawdź, czy źródło potwierdza wynik, kto go podaje i czy zlecenia nie odwołano.
   Odróżnij wnioskodawcę, decydenta i świadka. Sprawdź również, czy zmieniła się
   osoba, której nieobecność uruchamia zastępstwo. Nie zgaduj na podstawie końcówki.
   W długim dokumencie sprawdź też `node scripts/lint-pl.mjs tekst.md --mode audyt --index`.
   Rozstrzygnij każdy sygnał na podstawie obu tekstów, przeczytaj też pominięte fragmenty.
   Cofnij nieuzasadnione zmiany we własnym wyniku. W audycie podaj miejsca i dowody
   różnic, bez domysłów o skutkach. Sprawdź spójność terminów i potrzebę powtórzeń.
   Przy redakcji złożonych przepisów i instrukcji możesz dodatkowo zastosować
   [kontrolę gotowej wersji](references/kontrola.md). Porównaj oryginał, zlecenie
   i projekt. Uwzględnij sygnały ze skanu projektu, jeśli są dostępne.
   Jeśli po kontroli pozostało zawiłe zdanie lub wątpliwy wykonawca czynności,
   zastosuj [kontrolę składni](references/skladnia.md) do tego problemu.
6. Przeczytaj wynik na głos. Jeśli zmiana jedynie podmienia synonim albo wygładza
   celowe powtórzenie, przywróć brzmienie autora. Zachowaj naturalny rytm rozmowy.
7. W audycie ponownie sprawdź każdą uwagę. Odrzuć te, które wynikają wyłącznie
   z preferencji poza zakresem zlecenia lub z przeniesienia informacji bez zmiany jej funkcji.
   Gdy użytkownik chce tylko różnic, pomiń niezmienione fragmenty i własne
   odwołane uwagi. Po usunięciu uwag sprawdź numerację i podsumowanie.

## Preferencje domyślne (konfigurowalne)
Stosuj te preferencje tylko przy redakcji, tłumaczeniu i pisaniu z zarysu,
o ile użytkownik nie wybrał inaczej. W korekcie i audycie pomiń je, chyba że
użytkownik wprost prosi o ocenę typografii. Nie zmieniaj cytatów ani kodu.
- **Bez długich myślników**: usuwaj `—` (zastępuj, z grubsza w kolejności: kropka /
  przecinek / dwukropek / nawias / przebudowa zdania). Półpauzę `–` zostaw tylko w
  zakresach bez spacji (1939–1945, 9.00–17.00). Dywiz `-` tylko do łączenia wyrazów.
- **Cudzysłowy**: „…” w prozie; ASCII `"` w kodzie / plain-text / terminalu.

## Twarde reguły wyjścia
- **Nie zmieniaj**: sensu, cytatów, kodu, liczb, nazw własnych, linków.
- Przy [BŁĄD] i [WARIANT] podaj w uwadze źródło pasujące do reguły, np. RJP z numerem
  punktu, hasło WSJP lub konkretną poradę PWN. Przy literówce Unicode wskaż też kod
  znaku i poprawną pisownię wyrazu. Nie wymyślaj adresów, autorów ani cytatów.
- W audycie dwóch wersji oddziel zmiany treści od ocen językowych. Przy różnicy
  podaj miejsce, dwa krótkie dosłowne wycinki i różnicę w tym, co mówi zdanie.
  Przy poleceniu „tylko zmiany treści” zakończ na ostatniej różnicy. Opuść
  omówienie niezmienionych miejsc, ocenę spójności i przewidywane konsekwencje.
  Gdy brakuje fragmentu, wskaż jego brak. Nie dodawaj licznika zmian, jeśli
  użytkownik o niego nie prosi. Wymaganą sumę oblicz po pogrupowaniu wyników. Nie przypisuj zmiany faktu do [STYL], [WARIANT] ani [BŁĄD].
- W audycie językowym zwróć tylko uwagi ze źródłami lub informację o braku uwag. Jeśli tekst
  zawiera poprawną, lecz często kwestionowaną formę, uzasadnij jej pozostawienie
  jednym przykładem z bazy „nie poprawiać” wraz ze źródłem. Nie dopisuj fikcyjnej uwagi.
- Jeśli użytkownik prosi o sam tekst, pomiń komentarze, tabele i sekcję zmian.
- W pozostałych trybach wynik gotowy do skopiowania (bez bloku ``` i bez cudzysłowu cytatu), potem sekcja
  **Zmiany**: `[kategoria] „przed" → „po": powód` (do 7 najważniejszych, bez wymuszania zmian). Niepewne
  oznacz: `„X": zostawiam, sprawdź: <pytanie>`.
- Jeśli cytat zawiera błąd lub niewidoczny znak wymagający uwagi, zaznacz to
  wyłącznie w uwagach, np. „Zachowano pisownię oryginału”. Nie dopisuj nic
  do cytatu ani do czystego tekstu, gdy użytkownik prosi o sam wynik.
- Odpowiadaj w języku użytkownika; tekst wynikowy zawsze po polsku.

## Pełne tabele i przykłady
Tabele, przykłady i źródła znajdziesz w `references/`.
Czytaj plik odpowiadający kategorii ZANIM wydasz werdykt w tej kategorii.
