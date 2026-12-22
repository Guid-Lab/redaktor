# Tabele, DOCX i Morfeusz 2

[redaktor](../README.md) › [dokumentacja](README.md) › tabele, DOCX i Morfeusz 2

Zwykły tekst i Markdown wymagają tylko Node.js 20+. Obok dotychczasowych
poleceń działają następujące warianty.

```bash
node scripts/audit-pl.mjs stara-oferta.md nowa-oferta.md --events
node scripts/lint-pl.mjs dokument.docx --mode audyt --index
node scripts/audit-pl.mjs przed.docx po.docx --json --strict
node scripts/audit-pl.mjs --parts przed.docx po.docx --html > porownanie.html
node scripts/audit-pl.mjs --revisions tekst.docx --json
```

## Odczyt DOCX

DOCX wymaga Pythona 3. Domyślnie odczytywany jest tekst główny i proste tabele.
Gdy w jednej komórce słowa „Panel” i „Pro” rozdziela pojedyncze ręczne
złamanie wiersza, czytnik może odczytać „Panel Pro”. Ostrzega o zamianie
na spację. Sprawdź [miejsce podziału w tabeli](../references/pliki.md#tabele).
Jeżeli styl znaku lub akapitu może ukrywać tekst, czytnik zatrzymuje odczyt.
Na przykład „Wejście nie jest dozwolone” z ukrytym „nie” wygląda na wydruku
jak zgoda na wejście. Sprawdź treść z autorem przed korektą.

### Sygnały w tabelach

Audyt porównuje proste tabele w DOCX i Markdown komórka po komórce.

- `KOMORKA-TABELI`: zmieniła się treść komórki, np. cena pakietu „Mini”
  z „90 zł” na „80 zł”. Sprawdź wiersz i nagłówek kolumny.
- `WIERSZ-TABELI`: wiersz zniknął albo doszedł, np. z tabeli dawek usunięto
  „Wieczorem”. Sprawdź, czy tej informacji nie ma w innym miejscu.

### Numeracja automatyczna

Czytnik ostrzega o automatycznej numeracji ustawionej w akapicie lub
odziedziczonej ze stylu. Nie dopisuje numerów do tekstu. Gdy po punktach
1 i 2 następny ma numer 7, sprawdź w edytorze, czy to zamierzone.
W trybie `--parts` uwagi o numeracji, polach i ilustracjach obejmują też dodatki.

## Dodatkowe części dokumentu (`--parts`)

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

## Rewizje, raport HTML i kody wyjścia

Opcja `--revisions` czyta jeden plik z prostymi wstawieniami i skreśleniami.
Raport `--html` zawiera cytaty, także usunięte fragmenty. Działa offline.
W trybie `--strict` różnica w dodatkach daje kod 2. Jeśli nie ma sygnałów
ryzyka, ale są rewizje do przeczytania lub uwagi o zakresie, kod wynosi 3.
Skrypty nie zapisują zmian w dokumentach. Zakres, mapę wierszy i wyłączenia
opisuje [procedura odczytu](../references/pliki.md).

## Morfeusz 2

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
Tylko z tą opcją linter wskazuje
[ciąg dopełniaczy](linter.md#ciąg-dopełniaczy).
W każdym trybie wskazuje też `ZGODA-ORZECZENIA`, gdy forma czasownika nie pasuje
do podmiotu, np. „Szkolenie trwały.” lub „Kierowniczka pracowali.”
Testy rozszerzenia w repozytorium uruchamia się poleceniem
`REDAKTOR_TEST_MORFEUSZ=1 node --test scripts/*.test.mjs`.
