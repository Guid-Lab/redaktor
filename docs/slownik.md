# Słownik użytkownika

[redaktor](../README.md) › [dokumentacja](README.md) › słownik użytkownika

Własne nazwy, formy odmiany i odradzane zapisy możesz wskazać w [pliku JSON](../references/slownik.md).
Przykład do skopiowania znajduje się w [slownik-przyklad.json](../references/slownik-przyklad.json).

~~~bash
node scripts/lint-pl.mjs tekst.md --glossary moj-slownik.json
node scripts/audit-pl.mjs tekst.md wynik.md --glossary moj-slownik.json --strict
~~~

Słownik działa lokalnie i tylko po podaniu opcji.

## Sygnały słownika

Przykłady korzystają ze [słownika do skopiowania](../references/slownik-przyklad.json).

| Sygnał | Przed | Po | Co sprawdzić |
|---|---|---|---|
| `ZAPIS-SLOWNIKA` | Panel Pro działa. | PanelPro działa. | czy użyć zapisu ze słownika |
| `TERMIN-CHRONIONY` | Panel Pro ma nowy ekran. | Program ma nowy ekran. | czy nazwa zniknęła celowo |
| `TERMIN-WARTOSC` | Panel Pro kosztuje 16 zł. | Karta Serwisowa kosztuje 16 zł. | czy cena nadal dotyczy tej samej pozycji |

`ZAPIS-SLOWNIKA` pokazuje też linter, gdy podasz mu słownik i sprawdzasz jeden
tekst.

## Nazwy w Markdown

W plikach `.md` i `.markdown` słownik rozpoznaje np. `Panel **Pro**`,
`*Panel* Pro` i `__Panel Pro__` jako „Panel Pro”. Podkreślenie w środku
nazwy, np. `Panel_Pro`, pozostaje częścią zapisu. W tekście `Panel _Pro_.pdf`
słownik zachowa podkreślenia i nie połączy obu słów w nazwę „Panel Pro”.
Sprawdź wyjątki dla słowników z dosłownymi znacznikami.

## Cenniki i oferty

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
Dokładne warunki opisuje [instrukcja słownika](../references/slownik.md).

## Powtórzenia nazw

Gdy wśród powtórzeń jedno wystąpienie zostaje bez pary, raport wskazuje
jego pozycję, jeśli pozostałe wystąpienia zachowały te same wiersze i kolumny.
W osobnych akapitach rozpoznaje też zmianę spacji lub złamanie wiersza
wewnątrz zachowanej nazwy. Tekst przed nazwą i po niej musi pozostać taki sam.
W razie wątpliwości podaje przykłady. Porównaj wtedy całe zdania.

## Nazwy i ceny w prozie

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

## Skan stylu: ochrona nazw i dosłowne użycia

Jeśli chronisz „serwer dedykowany”, skan pominie sugestię zastąpienia słowa
„dedykowany” w tej nazwie. To samo słowo poza nazwą nadal podlega ocenie.

Skan pomija też wybrane dosłowne użycia, np. „zaadresować pocztówkę”,
„wiersz dedykowany babci”, „na poziomie oczu” i „na koniec dnia roboczego”.
Skan uwzględnia też wybrane formy po odmianie. W zdaniu „Rozmawiamy o wierszu
dedykowanym babci” pomija sugestię stylistyczną przy dedykacji. Przy „pakiecie
dedykowanym rodzicom” nadal podpowiada, by ocenić dobór słów.

Skan pomija dedykację książki lub utworu, gdy odbiorcę wskazuje imię i nazwisko
albo tytuł z nazwiskiem, np. „Praca jest dedykowana profesorowi Waleremu
Pisarkowi”. „Książka dedykowana rodzicom” może być po prostu dla rodziców,
więc sygnał zostaje. Poradnia PWN opisuje [oba znaczenia słowa „dedykować”](https://sjp.pwn.pl/poradnia/haslo/dedykowac;25010.html).

Skan pomija też nazwy poziomów: [znajomości języka](https://certyfikatpolski.pl/o-egzaminie/kto-moze-zdawac-egzamin),
np. „egzamin na poziomie B1”, oraz [egzaminu maturalnego](https://cke.gov.pl/egzamin-maturalny/egzamin-maturalny-w-formule-2015/o-egzaminie),
np. „matura z biologii na poziomie rozszerzonym”. Przy „usługach na poziomie
podstawowym” i „zysku na poziomie 8%” sygnał zostaje.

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
