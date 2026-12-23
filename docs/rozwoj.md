# Rozwój i testy

[redaktor](../README.md) › [dokumentacja](README.md) › rozwój i testy

## Struktura repozytorium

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
├── docs/                    opis skryptów i raportów dla użytkownika
├── scripts/
│   ├── audit-pl.mjs         porównanie tekstu przed i po redakcji
│   ├── duration.mjs         długość zdarzeń i jednostki czasu
│   ├── numerals.mjs         liczby zapisane słownie
│   ├── approx.mjs           słowa przybliżenia przy liczbach
│   ├── days.mjs             nazwy dni tygodnia we wszystkich formach
│   ├── months.mjs           miesiące i pory roku bez numeru dnia: „od maja”, „majowy raport”, „latem”
│   ├── dates.mjs            miesiąc zapisany liczbą: „15 III 2026 r.”, „za 03.2026 r.”
│   ├── dayparts.mjs         pory dnia: „rano”, „po południu”, „w nocy”
│   ├── clock.mjs            godzina z porą dnia: „o 8 wieczorem” i „o 20.00”
│   ├── quarters.mjs         godzina liczona od pełnej: „wpół do ósmej”, „kwadrans po ósmej”
│   ├── signs.mjs            znak liczby: „–5”, „minus pięć”, „5 stopni mrozu”, „±5”
│   ├── ranges.mjs           przedział liczb: „od 8 do 16 lat”, „8–16 lat”, „12, 13 i 14”
│   ├── emphasis.mjs         porównanie bez znaczników `**` i `_`, raport z zapisem autora
│   ├── sections.mjs         sekcje przestawione razem z nagłówkami, Markdown i DOCX
│   ├── rewrite.mjs          zamiana zapisu przed porównaniem i powrót do słów autora
│   ├── variants.mjs         okresy, sposoby, strony porównania i kolejność czynności
│   ├── periods.mjs          częstotliwość: „co miesiąc”, „raz na dobę”, „rocznie”
│   ├── rhythm.mjs           częstotliwość z liczbą: „co 12 miesięcy” i „co rok”
│   ├── sources.mjs          źródło opinii i relacji: „według producenta”, „świadek twierdzi, że”
│   ├── tense.mjs            czas zdania: „przyjął” wobec „przyjmie”
│   ├── swaps.mjs            zamiana ról: „pies goni kota” wobec „kot goni psa”
│   ├── force.mjs            siła wypowiedzi: „należy złożyć” i „złóż”, „zabrania się” i „nie wolno”, „nie musisz” i „możesz nie”
│   ├── absence.mjs          ten sam brak: „z powodu braku środków” i „bo nie było środków”
│   ├── phrases.mjs          uproszczone zwroty: „na chwilę obecną” i „teraz”
│   ├── topics.mjs           temat i podstawa: „w sprawie opłat”, „zgodnie z umową”
│   ├── names.mjs            osoby, miejscowości, firmy i programy
│   ├── parties.mjs          strony umowy, role i grupy osób
│   ├── reader.mjs           role zapisane jako „ty” albo „my”: „najemca płaci” i „płacisz”
│   ├── exchange.mjs         informacje zamienione między zdaniami
│   ├── words.mjs            zdania, w których zmieniło się jedno słowo: „wniosek” i „skarga”
│   ├── hidden.mjs           przeczenie w słowie: „nieopłacenie faktury” i „jeśli nie opłacisz”
│   ├── sequence.mjs         kolejność dwóch czynności: „zanim”, „po”, „najpierw” i „potem”
│   ├── voice.mjs            wykonawca w stronie biernej i czynnej, „od kogo” i „komu”
│   ├── ratios.mjs           krotność i część: „podwoić” i „dwukrotnie”, „o połowę” i „o 50%”
│   ├── mirrors.mjs          odwrócone porównanie, „nad” i „pod”, „przed” i „za”, kupno i sprzedaż
│   ├── costs.mjs            opłata: w cenie, osobno, za darmo
│   ├── exceptions.mjs       ten sam warunek w innej postaci: „chyba że odwołasz” i „jeśli nie odwołasz”
│   ├── contrasts.mjs        „na czczo” i „po posiłku”, „do” i „z”, piętra, składniki, jedno z dwóch
│   ├── plain.mjs            zwroty urzędowe i proste: „termin upływa” i „można składać do”, „w razie pytań” i „masz pytania?”
│   ├── refusals.mjs         czasowniki, które przeczą: „odmówił podpisania” i „nie podpisał” albo „podpisał”
│   ├── litotes.mjs          dwa przeczenia zamiast twierdzenia: „nie jest wykluczone” i „możliwe”, „nikt nie zgłosił” i „nie zgłoszono”
│   ├── scope.mjs            przeczenie przeniesione do innej części zdania: „nie zgłosił, że jest” i „zgłosił, że nie jest”
│   ├── clauses.mjs          rzeczownik zamiast zdania: „po otrzymaniu wpłaty” i „gdy otrzymamy wpłatę”
│   ├── literals.mjs         adresy, nazwy plików, numery i cytaty, które mają zostać bez zmian
│   ├── reorder.mjs          niezależne informacje w innej kolejności, bez zmiany treści
│   ├── leads.mjs            słowa przed „nie” i przestawiona okoliczność
│   ├── points.mjs           związek z chwilą: „do piątku”, „w piątek” i „po piątku”
│   ├── boundaries.mjs       ten sam termin w innym zapisie: „do dnia 15 maja” i „najpóźniej 15 maja”
│   ├── limits.mjs           granice po liczbie, w czasowniku i w znaku
│   ├── order.mjs            szyk słów w jednym członie zdania, przestawione zdanie podrzędne i podmiot przeniesiony do warunku
│   ├── opposites.mjs        słowa o przeciwnym znaczeniu
│   ├── evidence.mjs         obszary zmian w długim tekście
│   ├── glossary.mjs         ochrona terminologii użytkownika
│   ├── meaning.mjs          kontekst, odwołania, możliwe parafrazy i treść warunku, także „kiedy” na końcu zdania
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
│   ├── assistant.mjs        zwroty asystenta i znaczniki z czatu
│   ├── headings.mjs         wielkie litery w nagłówkach
│   ├── layout.mjs           wcięcia, tabele i znaczniki poza sygnałami TYPO
│   ├── prose.mjs            Markdown, cytaty i zdania
│   ├── unicode.mjs          pisma i znaki Unicode
│   ├── cpu-clock.mjs        zegar do testów szybkości
│   ├── *.test.mjs           testy lintera i danych wejściowych
│   ├── validate-skill.mjs   walidacja frontmatter i linków w SKILL.md
│   └── package.sh           buduje paczkę .skill/.zip do dist/
├── evals/                   przypadki testowe skilla i zapytania do testu wyzwalania
└── .github/workflows/       GitHub Actions, testy i wydania
```

## Testy

```bash
node --test scripts/*.test.mjs
node scripts/validate-skill.mjs
```

Nowy sygnał wymaga opisu na jednej ze stron `docs/` i wiersza w [indeksie](README.md#indeks-sygnałów). Bez nich zatrzyma się `docs.test.mjs`. Ten sam test uruchamia przykłady z tabel w dokumentacji i porównuje wynik z opisem.

W CI na GitLabie testy idą z `--test-reporter=dot`: jedna kropka na test, a opis każdego błędu na końcu dziennika. Pełny dziennik TAP ma ponad 4 MB, więc GitLab ucinał go przed opisem błędu.

Zadanie `test` w CI ma jedną automatyczną powtórkę (`retry: max: 1`). V8 w Node 20 i 22 czasem pada w kompilatorze JIT, gdy plik testów zaliczył już wszystkie podtesty: proces kończy się komunikatem „Fatal error in , line 0” i „Check failed: has_pending_exception()”, a dziennik pokazuje cały plik jako `'test failed'` bez błędnego podtestu. W grudniu 2026 tak padły pierwsze testy tagów v1.17.185 i v1.17.186 (`long-text.test.mjs` na `node:20-alpine`), a po ponowieniu przeszły. W tym samym obrazie lokalnie padł jeden z trzech pełnych biegów, a sam plik przeszedł trzy razy z rzędu. Prawdziwy błąd testu wywraca też powtórkę, więc zadanie dalej kończy się błędem. Gdy zadanie przeszło dopiero za drugim razem, sprawdź w pierwszym dzienniku, czy to ta awaria.

Testy szybkości mierzą czas procesora przez `scripts/cpu-clock.mjs`, a nie czas zegarowy. Mimo to na runnerze CI, gdzie pliki testów idą równolegle, porównanie długiego tekstu bywa prawie trzy razy wolniejsze niż lokalnie: test ról trwał tam 6,1 s przy około 2,1 s lokalnie. Dlatego testy długich tekstów (`parties`, `exchange`, `reader`, `reorder`) mają limit 9 s.

Zegar przelicza czas na tempo maszyny według dwóch wzorców. Wyrażenie regularne pokazuje wolniejszy procesor, ale pod obciążeniem prawie nie zwalnia (31 → 30 ms przy 26 innych procesach). Tworzenie wielu krótkich napisów zwalnia wtedy tak samo jak audyt (361 → 813 ms, audyt długiego cennika 4,1 → 9,3 s czasu procesora). Dlatego tempo mierzymy oboma wzorcami przy każdym odczycie zegara, a odcinek między dwoma odczytami dzielimy przez wolniejsze z temp na jego końcach. Czas samego pomiaru tempa nie wlicza się do wyniku. Test długiego cennika na Node 20 pod takim obciążeniem daje teraz około 3 s zamiast 7–9 s.

W `evals/evals.json` jest 19 scenariuszy w schemacie [skill-creatora](https://github.com/anthropics/skills).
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

Wspólny wzorzec w `scripts/audit-pl.mjs` może mieć najwyżej 20 480 znaków. Dłuższego wyrażenia V8 nie optymalizuje, więc na Node 20 i 22 porównanie trwa trzy razy dłużej. Długości pilnuje test w `scripts/dates.test.mjs`.

V8 ma też limit na cały proces. Gdy skompilowane wyrażenia zajmą razem ponad 1 MB, a kod wykonywalny ponad 16 MB, silnik przestaje je optymalizować. Pełny zestaw testów przekracza ten próg i wtedy wychodzą na jaw wzorce, które wcześniej tylko wydawały się szybkie, np. `(?<!nie +)` sprawdzane przy każdej spacji. Przed takim wzorcem postaw tani warunek, np. `(?=\p{L})`. Ten stan odtwarza `node --no-regexp-optimization`, a pilnuje go `scripts/speed.test.mjs`.

Każde użycie `\p{L}` rozwija się w kodzie do setek zakresów, więc długie wyrażenie z wieloma takimi klasami zajmuje nawet ponad 1 MB. W nowym wzorcu użyj w środku `[a-ząćęłńóśźż]`, a `\p{L}` zostaw na granicach wyrazu. Listę wyjątków wstaw raz, zamiast powtarzać ją w kilku alternatywach.

Przed wysłaniem taga uruchom cały zestaw w obrazie z CI, bo testy puszczane plik po pliku nie dochodzą do tego limitu:

```bash
docker run --rm --network none -v "$PWD":/repo:ro -w /repo node:20-alpine node --test --test-reporter=dot scripts/
```

## Paczka

`scripts/package.sh` tworzy `dist/redaktor-<wersja>.skill` i `.zip` oraz plik z sumami SHA-256.
