# redaktor

> **English summary.** `redaktor` is an [Agent Skill](https://docs.claude.com/en/docs/agents-and-tools/agent-skills) for Claude Code and claude.ai that proofreads and copy-edits Polish text. It works in five modes (proofreading, copy-editing, audit, translation, writing from an outline), grades every remark as BŁĄD / WARIANT / STYL, runs a meaning-preservation audit after every edit, and relies on a bundled rule base with verbatim quotes and URLs from PWN and the Polish Language Council, including the 2026 spelling reform. A zero-dependency Node linter (`scripts/lint-pl.mjs`) gives a quick pre-scan. Everything below is in Polish.

Skill do korekty i redakcji polskich tekstów dla Claude Code i claude.ai. Poprawia to, co jest błędem, upraszcza to, co da się uprościć, i usuwa maniery „języka AI”, nie zmieniając sensu ani głosu autora.

## Co robi

- **Pięć trybów**: korekta (tylko błędy normy), redakcja (poprawność, jasność, usunięcie manier), audyt (lista uwag bez zmiany tekstu), tłumaczenie (ma czytać się jak napisane po polsku) i pisanie z zarysu (nowy tekst z listą „Dopowiedzenia do akceptacji”).
- **Werdykt dla każdej uwagi**: `[BŁĄD]` (niezgodne z normą), `[WARIANT]` (dopuszczalne potocznie, nietrafione w normie wzorcowej), `[STYL]` (poprawne, zmiana z innego powodu). Bez źródła normatywnego nigdy nie pada `[BŁĄD]`.
- **Audyt semantyczny** po każdej redakcji: tabela twierdzeń, liczb, warunków i nazw przed i po. Wierność jest ważniejsza niż czystość.
- **Rejestr wygrywa z prostotą**: tekst prawniczy zachowuje stronę bierną i powtarzane terminy, tekst naukowy zachowuje hedging.
- **Baza reguł z cytatami i URL**: Poradnia Językowa PWN, Zasady pisowni PWN, komunikat Rady Języka Polskiego, w tym blok „Zmiany 2026” (mieszkańcy miast wielką literą, egzemplarze marek, pisownia „nie” z imiesłowami i inne).
- **Lista „nie poprawiać”**: formy poprawne, które automaty i nadgorliwi redaktorzy błędnie flagują („tak długo, jak”, „pani dyrektor”, zdanie od „ale”).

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
adresy HTTP(S) i e-mail, cele prostych linków Markdown i tekst w parach cudzysłowów.
Cytaty w cudzysłowach wlicza do długości zdań. Poza kodem zgłasza **BIDI**
i **NIEWIDOCZNY** również w cytatach i adresach. Takie miejsca sprawdź osobno
bez ingerencji w oryginał. Zagnieżdżenia Markdown, granice zdań i skróty
rozpoznaje w przybliżeniu.

Uruchomiony na własnych plikach `references/` linter zgłasza setki trafień. To nie błąd: te pliki są listami złych zwrotów.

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

Program porównuje także kwoty, procenty, daty, jednostki, numery przepisów,
cytaty, adresy i kod. Pomija wybrane różnice zapisu, np. „1 200,50 zł”
i „1200,5 PLN”, „w dniu dzisiejszym” i „dziś”. Uwzględnia wybrane nazwy
miesięcy oraz liczbę dni zapisaną słownie od jednego do dwunastu. Rozróżnia
„nie wszystkie” i samo „nie”. Rozpoznaje m.in. „10 km” i „10 kilometrów” oraz
przedziały „9.00–17.00” i „9:00–17:00”. Gdy zmieniono kwotę z kropką przed
trzema cyframi, np. „2.500 zł”, raport zaleca sprawdzenie separatora.

W JSON tablica `changes` zawiera identyfikator reguły `id`
oraz pola `before` i `after` z numerem wiersza, kolumny i fragmentem.
Wartość `null` oznacza brak elementu po danej stronie. `checked` zlicza rozpoznane
elementy. Kod wyjścia 1 oznacza problem z wejściem. Poprawne wykonanie zwraca 0,
a przy `--strict` i wykrytych różnicach 2.

**Ograniczenia.** To kontrola wybranych słów i danych. Zmiana „Anna płaci Janowi”
na „Jan płaci Annie” może pozostać niezauważona. Przestawienie akapitów może
wywołać ostrzeżenie mimo zachowania faktów. Zobacz [zasady audytu](references/audyt.md).

### Spójność jednego dokumentu

Uruchom `node scripts/lint-pl.mjs tekst.md --mode audyt`. Tryby `audyt`
i `redakcja` wskazują różne zapisy tego samego terminu, np. „e-mail”, „email”
i „mail”, podwojone słowa oraz powtórzenia w sąsiednich akapitach. Kandydaci
mają klasę `STYL`. Skan pomija cytaty, adresy i kod. W gatunkach `science`
i `legal` pomija porównywanie sąsiednich akapitów. Tryb `korekta` zachowuje
dotychczasowe działanie.

## Struktura

```
redaktor/
├── SKILL.md                 instrukcje główne (ładowane po włączeniu skilla)
├── references/              baza reguł, czytana na żądanie per kategoria
│   ├── audyt.md             porównanie dokumentów i spójność
│   ├── norma.md             twarde błędy, fleksja, rekcja, ortografia 2026
│   ├── interpunkcja.md      przecinek, spójniki, wtrącenia, mity
│   ├── wielkie-litery.md    wielka i mała litera, blok „Zmiany 2026”
│   ├── kalki.md             kalki składniowe, anglicyzmy, kolokacje widmo
│   ├── anty-ai.md           maniery leksykalne i strukturalne, czego nie flagować
│   ├── typografia.md        myślniki, cudzysłowy, liczby, NBSP
│   ├── rejestr.md           tabela KEEP/CUT per gatunek, wyjątek prawniczy
│   └── zrodla.md            baza uźródłowiona z wagami i listą „nie poprawiać”
├── scripts/
│   ├── audit-pl.mjs         porównanie tekstu przed i po redakcji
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

W `evals/evals.json` jest siedem przypadków testowych w schemacie [skill-creatora](https://github.com/anthropics/skills) (mail z błędami normy, audyt tekstu AI, tryb prawniczy, pisanie z zarysu, fałszywe alarmy, Unicode i norma, ortografia i cytaty). Pliki wejściowe leżą w `evals/files/`. W `evals/trigger-eval.json` jest 20 zapytań do sprawdzenia, kiedy skill powinien się włączać, a kiedy nie.

W `evals/audit.json` są dodatkowe scenariusze automatyczne. W `compare` każdy
wiersz zawiera oryginał, wynik i oczekiwane identyfikatory różnic. W `style`
zawiera tekst, gatunek i oczekiwane uwagi o spójności lub powtórzeniach.
Testy sprawdzają linter, porównanie, oba interfejsy wiersza poleceń i kompletność danych. Ocenę odpowiedzi modelu oraz aktywacji skilla wykonuje się osobno.

## Źródła i licencja

Kod i instrukcje: licencja MIT (plik `LICENSE`). Cytaty normatywne pochodzą z PWN, Rady Języka Polskiego i NCK i są przytaczane w ramach prawa cytatu z podaniem adresu. Pełna lista źródeł i inspiracji: [NOTICE.md](NOTICE.md).

## Współpraca

Zgłaszaj błędne werdykty jako issue z tekstem, oczekiwanym werdyktem i źródłem (najlepiej URL do PWN lub RJP). Nowa reguła bez źródła normatywnego może dostać najwyżej wagę `[STYL]`. Przed PR uruchom `node --test scripts/*.test.mjs` i `node scripts/validate-skill.mjs`.
