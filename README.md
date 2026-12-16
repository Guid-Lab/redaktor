# redaktor

[![CI](https://github.com/Guid-Lab/redaktor/actions/workflows/ci.yml/badge.svg)](https://github.com/Guid-Lab/redaktor/actions/workflows/ci.yml)

> **English summary.** `redaktor` is an [Agent Skill](https://docs.claude.com/en/docs/agents-and-tools/agent-skills) for Claude Code and claude.ai that proofreads and copy-edits Polish text. It works in five modes (proofreading, copy-editing, audit, translation, writing from an outline), grades each linguistic remark as BŁĄD / WARIANT / STYL, runs a meaning-preservation audit after every edit, and relies on a bundled rule base with verbatim quotes and URLs from PWN and the Polish Language Council, including the 2026 spelling reform. A zero-dependency Node linter (`scripts/lint-pl.mjs`) gives a quick pre-scan. Everything below is in Polish.

Skill do korekty i redakcji polskich tekstów dla Claude Code i claude.ai. Poprawia to, co jest błędem, upraszcza to, co da się uprościć, i usuwa maniery „języka AI”, nie zmieniając sensu ani głosu autora.

**Spis treści:** [Co robi](#co-robi) · [Instalacja](#instalacja) · [Użycie](#użycie) · [Skrypty](#skrypty) · [Dokumentacja](#dokumentacja) · [Preferencje domyślne](#preferencje-domyślne) · [Testy](#testy)

## Co robi

- **Pięć trybów**: korekta (tylko błędy normy), redakcja (poprawność, jasność, usunięcie manier), audyt (lista uwag bez zmiany tekstu), tłumaczenie (ma czytać się jak napisane po polsku) i pisanie z zarysu (nowy tekst z listą „Dopowiedzenia do akceptacji”).
- **Werdykt dla każdej uwagi językowej**: `[BŁĄD]` (niezgodne z normą), `[WARIANT]` (dopuszczalne potocznie, nietrafione w normie wzorcowej), `[STYL]` (poprawne, zmiana z innego powodu). Bez źródła normatywnego nigdy nie pada `[BŁĄD]`.
- **Kontrola sensu w obu kierunkach.** Model porównuje wynik z oryginałem, szuka dopisków i ubytków, sprawdza, kto co robi i na jakich warunkach. Zmiany treści opisuje osobno, z dowodem w obu wersjach.
- **[Osiem decyzji w kontekście](references/kontekst.md)** pomaga sprawdzić m.in. kompletność nazw, znaczenie i odmianę skrótów oraz różnice między zdefiniowanymi pojęciami. To instrukcje dla modelu. Skrypt nie wykonuje pełnej analizy znaczenia.
- **Rejestr wygrywa z prostotą**: tekst prawniczy zachowuje stronę bierną i powtarzane terminy, tekst naukowy zachowuje hedging.
- **[Baza wiedzy](references/zrodla.md)** rozdziela zasady pisowni i interpunkcji RJP, hasła WSJP PAN, porady eksperckie, konwencje branżowe i wskazówki stylistyczne. Skill działa z modelem użytkownika. Nie wymaga trenowania modelu ani wczytywania zbiorów badawczych.
- **Lista „nie poprawiać”**: formy poprawne, które automaty i nadgorliwi redaktorzy błędnie flagują („tak długo, jak”, „pani dyrektor”, zdanie od „ale”).

## Instalacja

**Z releasu (najprościej).** Każdy release ma plik `redaktor-<wersja>.skill` (ten sam plik jako `.zip` i suma SHA-256 obok). Pliki są na stronie [najnowszego wydania](https://github.com/Guid-Lab/redaktor/releases/latest).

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

Przy złożonych przepisach i instrukcjach można użyć [dodatkowej kontroli gotowej redakcji](docs/kontrola-redakcji.md).

## Skrypty

W paczce są dwa narzędzia wiersza poleceń. Działają lokalnie i zwracają **kandydatów do oceny, nie werdykty**. Zwykły tekst i Markdown wymagają tylko Node.js 20+, a DOCX także Pythona 3.

**Linter** to szybki pre-skan jednego tekstu. Nie zmienia plików.

```bash
node scripts/lint-pl.mjs plik.md
node scripts/lint-pl.mjs plik.md --mode korekta
node scripts/lint-pl.mjs plik.md --mode audyt --json
```

**Porównanie dwóch wersji** wskazuje różnice między oryginałem a wynikiem, które trzeba sprawdzić. Kolejność plików ma znaczenie.

```bash
node scripts/audit-pl.mjs oryginal.md wynik.md
node scripts/audit-pl.mjs oryginal.md wynik.md --json --strict
```

| Wersja | Zdanie |
|---|---|
| Przed | Wykonawca może dostarczyć do 150 urządzeń w ciągu 30 dni. |
| Po | Wykonawca dostarczy 150 urządzeń w ciągu 30 dni. |

Raport wskaże brak „może” (`MODALNOSC`) i „do” (`GRANICA`). Sprawdź, czy
autor chciał obiecać dostawę dokładnie 150 urządzeń. Termin pozostał ten sam.

Brak alarmu nie oznacza potwierdzenia sensu. Opcje, sygnały i ograniczenia obu skryptów opisuje dokumentacja.

## Dokumentacja

| Strona | Co zawiera |
|---|---|
| [Linter](docs/linter.md) | uruchomienie, gatunki i tryby, czytanie raportu, sygnały, spójność jednego dokumentu |
| [Słownik użytkownika](docs/slownik.md) | własne nazwy i odradzane zapisy, cenniki i oferty, ochrona nazw w skanie stylu |
| [Porównanie dwóch wersji](docs/porownanie.md) | wynik i kody wyjścia, różnice w długim tekście, sygnały porównania, cenniki, zakres wyliczenia |
| [Kto komu co przekazuje](docs/czynnosci.md) | wykonawca, odbiorca, kwota i termin czynności, opcja `--events`, podpisy i zgody |
| [Role, zasady i terminy](docs/zasady-i-terminy.md) | role w krótkich zdaniach, odwrócenie zasady, początek i liczenie terminów |
| [Tabele, DOCX i Morfeusz 2](docs/docx-morfeusz.md) | odczyt DOCX, dodatkowe części dokumentu, rewizje, raport HTML, opcjonalny Morfeusz 2 |
| [Kontrola gotowej redakcji](docs/kontrola-redakcji.md) | dodatkowa kontrola przy złożonych przepisach i instrukcjach |
| [Rozwój i testy](docs/rozwoj.md) | struktura repozytorium, testy, scenariusze, budowanie paczki |

Sygnał z raportu znajdziesz w [indeksie sygnałów](docs/README.md#indeks-sygnałów). Zasady, z których korzysta model, są w katalogu [`references/`](references/), a historia zmian w [CHANGELOG.md](CHANGELOG.md).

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

Scenariusze oceny i budowanie paczki opisuje strona [Rozwój i testy](docs/rozwoj.md).

## Źródła i licencja

Kod i instrukcje: licencja MIT (plik `LICENSE`). Cytaty normatywne pochodzą z PWN, Rady Języka Polskiego i NCK i są przytaczane w ramach prawa cytatu z podaniem adresu. Pełna lista źródeł i inspiracji: [NOTICE.md](NOTICE.md).

## Współpraca

Zgłaszaj błędne werdykty jako issue z tekstem, oczekiwanym werdyktem i źródłem (najlepiej URL do PWN lub RJP). Nowa reguła bez źródła normatywnego może dostać najwyżej wagę `[STYL]`. Przed PR uruchom `node --test scripts/*.test.mjs` i `node scripts/validate-skill.mjs`. Zgłoszenia i pull requesty są mile widziane.
