# Changelog

Format według [Keep a Changelog](https://keepachangelog.com/pl/1.1.0/). Wersjonowanie semantyczne.

## [1.2.0] - w przygotowaniu

### Added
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
