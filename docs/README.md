# Dokumentacja

[redaktor](../README.md) › dokumentacja

Szczegółowy opis skryptów i raportów. Krótki opis skilla, instalacja i przykłady użycia są w [README](../README.md).

## Strony

| Strona | Co zawiera |
|---|---|
| [Linter](linter.md) | uruchomienie, gatunki i tryby, czytanie raportu, sygnały, spójność jednego dokumentu |
| [Słownik użytkownika](slownik.md) | własne nazwy i odradzane zapisy, cenniki i oferty, ochrona nazw w skanie stylu |
| [Porównanie dwóch wersji](porownanie.md) | wynik i kody wyjścia, różnice w długim tekście, sygnały porównania, liczby, daty i miary słownie, wyróżnienia Markdown, cenniki, zakres wyliczenia |
| [Kto komu co przekazuje](czynnosci.md) | wykonawca, odbiorca, kwota i termin czynności, opcja `--events`, podpisy i zgody |
| [Role, zasady i terminy](zasady-i-terminy.md) | role w krótkich zdaniach, odwrócenie zasady, początek i liczenie terminów |
| [Tabele, DOCX i Morfeusz 2](docx-morfeusz.md) | odczyt DOCX, dodatkowe części dokumentu, rewizje, raport HTML, opcjonalny Morfeusz 2 |
| [Kontrola gotowej redakcji](kontrola-redakcji.md) | dodatkowa kontrola przy złożonych przepisach i instrukcjach |
| [Rozwój i testy](rozwoj.md) | struktura repozytorium, testy, scenariusze, budowanie paczki |

Zasady, z których korzysta model, są w katalogu [`references/`](../references/).

## Indeks sygnałów

Wszystkie sygnały lintera i porównania wraz z miejscem opisu.

| Sygnał | Opis |
|---|---|
| `ADRES` | [Porównanie: Adresy, pliki, numery i cytaty](porownanie.md#adresy-pliki-numery-i-cytaty) |
| `ARTEFAKT-asystenta` | [Linter: Sygnały stylu](linter.md#sygnały-stylu), [Linter: Pozostałości po rozmowie z modelem](linter.md#pozostałości-po-rozmowie-z-modelem) |
| `BIDI` | [Linter: Sygnały](linter.md#sygnały), [Linter: Kod, odnośniki i cytaty](linter.md#kod-odnośniki-i-cytaty) |
| `BIERNIK-TE` | [Linter: Sygnały](linter.md#sygnały) |
| `BRAK-CELU` | [Linter: Konflikty i odsyłacze](linter.md#konflikty-i-odsyłacze) |
| `CENA-POZYCJI` | [Porównanie dwóch wersji: Cenniki](porownanie.md#cenniki) |
| `CIAG-DOPELNIACZY` | [Linter: Ciąg dopełniaczy](linter.md#ciąg-dopełniaczy) |
| `CIAG-ODCZASOWNIKOWY` | [Linter: Ciąg rzeczowników odczasownikowych](linter.md#ciąg-rzeczowników-odczasownikowych) |
| `CUDZYSLOW-ang` | [Linter: Znaki i układ tekstu](linter.md#znaki-i-układ-tekstu) |
| `CUDZYSLOW-MIESZANY` | [Linter: Znaki i układ tekstu](linter.md#znaki-i-układ-tekstu) |
| `CUDZYSLOW-ZAGNIEZDZONY` | [Linter: Kod, odnośniki i cytaty](linter.md#kod-odnośniki-i-cytaty) |
| `CYTAT` | [Porównanie dwóch wersji: Spójnik, wyjątek, odesłanie i cytat](porownanie.md#spójnik-wyjątek-odesłanie-i-cytat) |
| `CZAS` | [Porównanie dwóch wersji: Czas zdania](porownanie.md#czas-zdania) |
| `CZYNNOSC` | [Kto komu co przekazuje: Zmiana czynności, kierunku i zaimka](czynnosci.md#zmiana-czynności-kierunku-i-zaimka) |
| `DATA` | [Porównanie dwóch wersji: Daty, kwoty i miary słownie](porownanie.md#daty-kwoty-i-miary-słownie), [Porównanie dwóch wersji: Miesiąc zapisany liczbą](porownanie.md#miesiąc-zapisany-liczbą) |
| `DATA-NIEISTNIEJACA` | [Linter: Daty i dni tygodnia](linter.md#daty-i-dni-tygodnia) |
| `DECYZJA` | [Porównanie dwóch wersji: Decyzje i zgody](porownanie.md#decyzje-i-zgody) |
| `DLUGIE-WTRACENIE` | [Linter: Długie wtrącenie](linter.md#długie-wtrącenie) |
| `DOPELNIACZ` | [Linter: Sygnały](linter.md#sygnały) |
| `DZIEN-TYGODNIA` | [Linter: Daty i dni tygodnia](linter.md#daty-i-dni-tygodnia) |
| `EM-DASH` | [Linter: Znaki i układ tekstu](linter.md#znaki-i-układ-tekstu) |
| `EN-DASH-jako-mysl` | [Linter: Znaki i układ tekstu](linter.md#znaki-i-układ-tekstu) |
| `ETAP` | [Porównanie dwóch wersji: Etap i sposób przekazania](porownanie.md#etap-i-sposób-przekazania) |
| `FRAZEOLOGIA` | [Linter: Frazeologia](linter.md#frazeologia) |
| `GODZINA` | [Porównanie dwóch wersji: Spójnik, wyjątek, odesłanie i cytat](porownanie.md#spójnik-wyjątek-odesłanie-i-cytat) |
| `GRANICA` | [Porównanie dwóch wersji: Przykład z oferty](porownanie.md#przykład-z-oferty), [Porównanie dwóch wersji: Liczby słownie](porownanie.md#liczby-słownie), [Porównanie dwóch wersji: Przybliżenia](porownanie.md#przybliżenia), [Porównanie dwóch wersji: Stopień cechy i czynności](porownanie.md#stopień-cechy-i-czynności), [Porównanie dwóch wersji: Granice po liczbie i w czasowniku](porownanie.md#granice-po-liczbie-i-w-czasowniku), [Porównanie dwóch wersji: Ten sam termin w innym zapisie](porownanie.md#ten-sam-termin-w-innym-zapisie), [Porównanie dwóch wersji: Zwroty urzędowe i ich proste odpowiedniki](porownanie.md#zwroty-urzędowe-i-ich-proste-odpowiedniki) |
| `HYPE/marketing-slop` | [Linter: Sygnały stylu](linter.md#sygnały-stylu) |
| `KALKA/wata` | [Linter: Sygnały stylu](linter.md#sygnały-stylu), [Słownik użytkownika: Skan stylu: ochrona nazw i dosłowne użycia](slownik.md#skan-stylu-ochrona-nazw-i-dosłowne-użycia) |
| `KIERUNEK` | [Kto komu co przekazuje: Zmiana czynności, kierunku i zaimka](czynnosci.md#zmiana-czynności-kierunku-i-zaimka) |
| `KOD` | [Porównanie dwóch wersji: Spójnik, wyjątek, odesłanie i cytat](porownanie.md#spójnik-wyjątek-odesłanie-i-cytat) |
| `KODOWANIE` | [Linter: Sygnały](linter.md#sygnały) |
| `KOLEJNOSC` | [Porównanie dwóch wersji: Szyk w zdaniu](porownanie.md#szyk-w-zdaniu) |
| `KOLEJNOSC-WYKAZU` | [Porównanie dwóch wersji: Zakres wyliczenia](porownanie.md#zakres-wyliczenia) |
| `KOMORKA-TABELI` | [Tabele, DOCX i Morfeusz 2: Sygnały w tabelach](docx-morfeusz.md#sygnały-w-tabelach) |
| `KONFLIKT-KOLEJNOSCI` | [Linter: Konflikty i odsyłacze](linter.md#konflikty-i-odsyłacze) |
| `KONFLIKT-LICZENIA` | [Role, zasady i terminy: Konflikt liczenia](zasady-i-terminy.md#konflikt-liczenia) |
| `KONFLIKT-MIEJSCA` | [Linter: Konflikty i odsyłacze](linter.md#konflikty-i-odsyłacze) |
| `KONFLIKT-OKRESU` | [Linter: Konflikty i odsyłacze](linter.md#konflikty-i-odsyłacze) |
| `KONFLIKT-SKROTU` | [Linter: Konflikty i odsyłacze](linter.md#konflikty-i-odsyłacze) |
| `KONFLIKT-WARTOSCI` | [Linter: Konflikty i odsyłacze](linter.md#konflikty-i-odsyłacze) |
| `KONFLIKT-ZASADY` | [Role, zasady i terminy: Odwrócenie zasady](zasady-i-terminy.md#odwrócenie-zasady) |
| `KONTEKST-ZDARZENIA` | [Kto komu co przekazuje: Zamiana ról i wykonawca](czynnosci.md#zamiana-ról-i-wykonawca) |
| `KONTRAST-binarny` | [Linter: Sygnały stylu](linter.md#sygnały-stylu) |
| `KWOTA` | [Kto komu co przekazuje](czynnosci.md), [Porównanie dwóch wersji: Daty, kwoty i miary słownie](porownanie.md#daty-kwoty-i-miary-słownie), [Porównanie dwóch wersji: Minus, plus i tolerancja](porownanie.md#minus-plus-i-tolerancja) |
| `LICZBA` | [Porównanie dwóch wersji: Zakres wyliczenia](porownanie.md#zakres-wyliczenia), [Porównanie dwóch wersji: Liczby słownie](porownanie.md#liczby-słownie), [Porównanie dwóch wersji: Krotność i część](porownanie.md#krotność-i-część) |
| `LICZEBNIK-ODMIANA` | [Linter: Sygnały](linter.md#sygnały) |
| `LICZEBNIK-ZAPIS` | [Linter: Znaki i układ tekstu](linter.md#znaki-i-układ-tekstu) |
| `MANIERA-bielika` | [Linter: Sygnały stylu](linter.md#sygnały-stylu) |
| `MIARA` | [Porównanie dwóch wersji: Czas trwania](porownanie.md#czas-trwania), [Role, zasady i terminy: Terminy dla grup adresatów](zasady-i-terminy.md#terminy-dla-grup-adresatów), [Porównanie dwóch wersji: Miary czasu w odmianie i związek czasu](porownanie.md#miary-czasu-w-odmianie-i-związek-czasu), [Porównanie dwóch wersji: Daty, kwoty i miary słownie](porownanie.md#daty-kwoty-i-miary-słownie), [Porównanie dwóch wersji: Jednostki złożone i miary z przymiotnikiem](porownanie.md#jednostki-złożone-i-miary-z-przymiotnikiem), [Porównanie dwóch wersji: Minus, plus i tolerancja](porownanie.md#minus-plus-i-tolerancja) |
| `MIESZANE-PISMA` | [Linter: Sygnały](linter.md#sygnały), [Linter: Pozycje i pola JSON](linter.md#pozycje-i-pola-json) |
| `MODALNOSC` | [Porównanie dwóch wersji: Przykład z oferty](porownanie.md#przykład-z-oferty), [Porównanie dwóch wersji: Możliwość i obowiązek](porownanie.md#możliwość-i-obowiązek), [Porównanie dwóch wersji: Domysł i pewność](porownanie.md#domysł-i-pewność), [Porównanie dwóch wersji: Ta sama siła innymi słowami](porownanie.md#ta-sama-siła-innymi-słowami), [Porównanie dwóch wersji: Zwroty urzędowe i ich proste odpowiedniki](porownanie.md#zwroty-urzędowe-i-ich-proste-odpowiedniki) |
| `NADAWCA` | [Kto komu co przekazuje: Frazy imiesłowowe](czynnosci.md#frazy-imiesłowowe), [Kto komu co przekazuje: Zamiana ról i wykonawca](czynnosci.md#zamiana-ról-i-wykonawca) |
| `NAZWA` | [Porównanie dwóch wersji: Nazwy własne](porownanie.md#nazwy-własne) |
| `NEGACJA` | [Porównanie dwóch wersji: Brak i przeczenie](porownanie.md#brak-i-przeczenie) |
| `NFC` | [Linter: Sygnały](linter.md#sygnały) |
| `NIEDOMKNIETY-CUDZYSLOW` | [Linter: Kod, odnośniki i cytaty](linter.md#kod-odnośniki-i-cytaty) |
| `NIEDOMKNIETY-KOD` | [Linter: Kod, odnośniki i cytaty](linter.md#kod-odnośniki-i-cytaty) |
| `NIEOBECNY` | [Role, zasady i terminy: Role w krótkich zdaniach](zasady-i-terminy.md#role-w-krótkich-zdaniach) |
| `NIESPOJNY-ZAPIS` | [Linter: Spójność jednego dokumentu](linter.md#spójność-jednego-dokumentu) |
| `NIEWIDOCZNY` | [Linter: Sygnały](linter.md#sygnały), [Linter: Kod, odnośniki i cytaty](linter.md#kod-odnośniki-i-cytaty) |
| `NORMA` | [Linter: Sygnały](linter.md#sygnały) |
| `OBCE-PISMO` | [Linter: Sygnały](linter.md#sygnały), [Linter: Pozycje i pola JSON](linter.md#pozycje-i-pola-json) |
| `ODBIORCA` | [Kto komu co przekazuje: Opcja --events](czynnosci.md#opcja---events) |
| `ODNIESIENIE` | [Kto komu co przekazuje: Zmiana czynności, kierunku i zaimka](czynnosci.md#zmiana-czynności-kierunku-i-zaimka) |
| `ODSTEP` | [Linter: Znaki i układ tekstu](linter.md#znaki-i-układ-tekstu) |
| `ODWOLANIE` | [Porównanie dwóch wersji: Spójnik, wyjątek, odesłanie i cytat](porownanie.md#spójnik-wyjątek-odesłanie-i-cytat) |
| `OTWARCIE/ZAMKNIECIE-AI` | [Linter: Sygnały stylu](linter.md#sygnały-stylu) |
| `OZNACZENIE-DOKUMENTU` | [Kto komu co przekazuje: Oznaczenie dokumentu](czynnosci.md#oznaczenie-dokumentu), [Porównanie dwóch wersji: Zakres wyliczenia](porownanie.md#zakres-wyliczenia) |
| `PELNA-SZEROKOSC` | [Linter: Sygnały](linter.md#sygnały) |
| `PERYFRAZA-analityczna` | [Linter: Peryfrazy](linter.md#peryfrazy) |
| `PLEONAZM` | [Linter: Sygnały stylu](linter.md#sygnały-stylu) |
| `POCZATEK-TERMINU` | [Porównanie dwóch wersji: Początek terminu](porownanie.md#początek-terminu), [Role, zasady i terminy: Początek terminu przy wpłatach](zasady-i-terminy.md#początek-terminu-przy-wpłatach) |
| `PODMIOT` | [Linter: Wykonawca po skróceniu zdania](linter.md#wykonawca-po-skróceniu-zdania), [Kto komu co przekazuje: Zamiana ról i wykonawca](czynnosci.md#zamiana-ról-i-wykonawca), [Porównanie: Tekst przepisany na „ty” albo „my”](porownanie.md#tekst-przepisany-na-ty-albo-my), [Porównanie: Możliwość i obowiązek](porownanie.md#możliwość-i-obowiązek) |
| `PODPIS` | [Kto komu co przekazuje: Podpis i potwierdzenie podpisu](czynnosci.md#podpis-i-potwierdzenie-podpisu) |
| `PODSTAWA` | [Porównanie dwóch wersji: Temat i podstawa](porownanie.md#temat-i-podstawa) |
| `PODWOJNA-SPACJA` | [Linter: Znaki i układ tekstu](linter.md#znaki-i-układ-tekstu) |
| `PODWOJNE-SLOWO` | [Linter: Spójność jednego dokumentu](linter.md#spójność-jednego-dokumentu) |
| `PODWOJNE-STOPNIOWANIE` | [Linter: Sygnały](linter.md#sygnały) |
| `PODWOJNY-ZNAK` | [Linter: Znaki i układ tekstu](linter.md#znaki-i-układ-tekstu) |
| `POTWIERDZENIE-PODPISU` | [Kto komu co przekazuje: Podpis i potwierdzenie podpisu](czynnosci.md#podpis-i-potwierdzenie-podpisu) |
| `POWTORZENIE-AKAPIT` | [Linter: Spójność jednego dokumentu](linter.md#spójność-jednego-dokumentu) |
| `POWTORZONY-CEL` | [Linter: Konflikty i odsyłacze](linter.md#konflikty-i-odsyłacze) |
| `POWTORZONY-POCZATEK` | [Linter: Spójność jednego dokumentu](linter.md#spójność-jednego-dokumentu) |
| `PROCENT` | [Porównanie dwóch wersji: Daty, kwoty i miary słownie](porownanie.md#daty-kwoty-i-miary-słownie), [Porównanie dwóch wersji: Minus, plus i tolerancja](porownanie.md#minus-plus-i-tolerancja) |
| `PRZECINEK-KTORY` | [Linter: Sygnały](linter.md#sygnały) |
| `PRZECINEK-PYTANIE` | [Linter: Sygnały](linter.md#sygnały) |
| `PRZECINEK-SPOJNIK` | [Linter: Sygnały](linter.md#sygnały) |
| `PRZECINEK-W-SPOJNIKU` | [Linter: Znaki i układ tekstu](linter.md#znaki-i-układ-tekstu) |
| `PRZECINEK-ZBEDNY` | [Linter: Sygnały](linter.md#sygnały) |
| `PRZECINEK-ZE` | [Linter: Sygnały](linter.md#sygnały) |
| `PRZECIWIENSTWO` | [Porównanie dwóch wersji: Przeciwieństwa](porownanie.md#przeciwieństwa), [Porównanie dwóch wersji: Dni tygodnia i częstotliwość](porownanie.md#dni-tygodnia-i-częstotliwość), [Porównanie dwóch wersji: Porównanie, położenie i opłata](porownanie.md#porównanie-położenie-i-opłata) |
| `PRZEDMIOT` | [Kto komu co przekazuje: Zmiana czynności, kierunku i zaimka](czynnosci.md#zmiana-czynności-kierunku-i-zaimka), [Porównanie dwóch wersji: Decyzje i zgody](porownanie.md#decyzje-i-zgody) |
| `PRZEPIS` | [Porównanie dwóch wersji: Spójnik, wyjątek, odesłanie i cytat](porownanie.md#spójnik-wyjątek-odesłanie-i-cytat) |
| `PRZYCZYNA` | [Porównanie dwóch wersji: Przyczyna i skutek](porownanie.md#przyczyna-i-skutek) |
| `PRZYIMEK-PRZYPADEK` | [Linter: Sygnały](linter.md#sygnały) |
| `PRZYMIOTNIK-wata` | [Linter: Sygnały stylu](linter.md#sygnały-stylu) |
| `PYTANIE` | [Porównanie dwóch wersji: Pytanie i stwierdzenie](porownanie.md#pytanie-i-stwierdzenie) |
| `PYTANIE-retoryczne` | [Linter: Sygnały stylu](linter.md#sygnały-stylu) |
| `RELACJA-CZASU` | [Porównanie dwóch wersji: Miary czasu w odmianie i związek czasu](porownanie.md#miary-czasu-w-odmianie-i-związek-czasu), [Porównanie dwóch wersji: Ten sam dzień, inny termin](porownanie.md#ten-sam-dzień-inny-termin), [Porównanie dwóch wersji: Kolejność czynności](porownanie.md#kolejność-czynności), [Porównanie dwóch wersji: Zwroty urzędowe i ich proste odpowiedniki](porownanie.md#zwroty-urzędowe-i-ich-proste-odpowiedniki) |
| `REPREZENTACJA` | [Porównanie dwóch wersji: W czyim imieniu](porownanie.md#w-czyim-imieniu) |
| `RJP-CZY-BY` | [Linter: Sygnały](linter.md#sygnały) |
| `RJP-MARKA` | [Linter: Sygnały](linter.md#sygnały) |
| `RJP-MIESZKANIEC` | [Linter: Sygnały](linter.md#sygnały) |
| `RJP-OBIEKT` | [Linter: Sygnały](linter.md#sygnały) |
| `RJP-ZLOZENIE` | [Kontrola gotowej redakcji](kontrola-redakcji.md) |
| `ROLE` | [Kto komu co przekazuje: Zamiana ról i wykonawca](czynnosci.md#zamiana-ról-i-wykonawca), [Porównanie dwóch wersji: Zwroty urzędowe i ich proste odpowiedniki](porownanie.md#zwroty-urzędowe-i-ich-proste-odpowiedniki) |
| `ROZLICZENIE` | [Porównanie dwóch wersji: Spójnik, wyjątek, odesłanie i cytat](porownanie.md#spójnik-wyjątek-odesłanie-i-cytat) |
| `SKROT-ZAPIS` | [Linter: Znaki i układ tekstu](linter.md#znaki-i-układ-tekstu) |
| `SLOWO-PYTAJNE` | [Porównanie dwóch wersji: Słowo pytające](porownanie.md#słowo-pytające) |
| `SPOJNIK` | [Porównanie dwóch wersji: Spójnik, wyjątek, odesłanie i cytat](porownanie.md#spójnik-wyjątek-odesłanie-i-cytat) |
| `SPOSOB-PRZEKAZANIA` | [Porównanie dwóch wersji: Etap i sposób przekazania](porownanie.md#etap-i-sposób-przekazania) |
| `STRONA` | [Porównanie dwóch wersji: Strony umowy i grupy osób](porownanie.md#strony-umowy-i-grupy-osób) |
| `STRONY-ZGODY` | [Porównanie dwóch wersji: Decyzje i zgody](porownanie.md#decyzje-i-zgody) |
| `STRZALKA-w-tekscie` | [Linter: Sygnały stylu](linter.md#sygnały-stylu) |
| `SWIADEK` | [Role, zasady i terminy: Role w krótkich zdaniach](zasady-i-terminy.md#role-w-krótkich-zdaniach) |
| `TEMAT` | [Porównanie dwóch wersji: Temat i podstawa](porownanie.md#temat-i-podstawa) |
| `TERMIN` | [Porównanie dwóch wersji: Miary czasu w odmianie i związek czasu](porownanie.md#miary-czasu-w-odmianie-i-związek-czasu), [Porównanie dwóch wersji: Dni tygodnia i częstotliwość](porownanie.md#dni-tygodnia-i-częstotliwość), [Porównanie dwóch wersji: Miesiące i pory roku](porownanie.md#miesiące-i-pory-roku), [Porównanie dwóch wersji: Pory dnia](porownanie.md#pory-dnia) |
| `TERMIN-CHRONIONY` | [Słownik użytkownika: Sygnały słownika](slownik.md#sygnały-słownika) |
| `TERMIN-ETAPU` | [Porównanie dwóch wersji: Wykonanie, termin etapu i zlecenie](porownanie.md#wykonanie-termin-etapu-i-zlecenie) |
| `TERMIN-WARTOSC` | [Słownik użytkownika: Sygnały słownika](slownik.md#sygnały-słownika) |
| `TITLE-CASE-naglowek` | [Linter: Sygnały stylu](linter.md#sygnały-stylu) |
| `TRESC-WARUNKU` | [Porównanie dwóch wersji: Zwroty urzędowe i ich proste odpowiedniki](porownanie.md#zwroty-urzędowe-i-ich-proste-odpowiedniki), [Porównanie dwóch wersji: Granice po liczbie i w czasowniku](porownanie.md#granice-po-liczbie-i-w-czasowniku) |
| `TRESC-WYMOGU` | [Porównanie dwóch wersji: Możliwość i obowiązek](porownanie.md#możliwość-i-obowiązek) |
| `TRWALOSC` | [Porównanie dwóch wersji: Stan tymczasowy i stały](porownanie.md#stan-tymczasowy-i-stały) |
| `UZYSKANIE` | [Kto komu co przekazuje: Uzyskanie zgody](czynnosci.md#uzyskanie-zgody) |
| `WARUNEK` | [Porównanie dwóch wersji: Przybliżenia](porownanie.md#przybliżenia), [Porównanie dwóch wersji: Nawet jeśli](porownanie.md#nawet-jeśli), [Porównanie dwóch wersji: Chyba że, bez i tylko z](porownanie.md#chyba-że-bez-i-tylko-z) |
| `WIELKA-LITERA` | [Linter: Sygnały](linter.md#sygnały) |
| `WIERSZ-TABELI` | [Tabele, DOCX i Morfeusz 2: Sygnały w tabelach](docx-morfeusz.md#sygnały-w-tabelach) |
| `WNIOSEK` | [Porównanie dwóch wersji: Na czyj wniosek](porownanie.md#na-czyj-wniosek) |
| `WNIOSKODAWCA` | [Role, zasady i terminy: Role w krótkich zdaniach](zasady-i-terminy.md#role-w-krótkich-zdaniach) |
| `WYJATEK` | [Porównanie dwóch wersji: Spójnik, wyjątek, odesłanie i cytat](porownanie.md#spójnik-wyjątek-odesłanie-i-cytat) |
| `WYKONANIE` | [Porównanie dwóch wersji: Wykonanie, termin etapu i zlecenie](porownanie.md#wykonanie-termin-etapu-i-zlecenie) |
| `ZAIMEK` | [Kto komu co przekazuje: Zmiana czynności, kierunku i zaimka](czynnosci.md#zmiana-czynności-kierunku-i-zaimka) |
| `ZAKRES` | [Porównanie dwóch wersji: Stopień cechy i czynności](porownanie.md#stopień-cechy-i-czynności), [Porównanie dwóch wersji: Dni tygodnia i częstotliwość](porownanie.md#dni-tygodnia-i-częstotliwość), [Porównanie dwóch wersji: Ten sam termin w innym zapisie](porownanie.md#ten-sam-termin-w-innym-zapisie), [Porównanie dwóch wersji: Przedziały i wyliczenia liczb](porownanie.md#przedziały-i-wyliczenia-liczb) |
| `ZAKRES-MOZLIWOSCI` | [Porównanie dwóch wersji: Możliwość i obowiązek](porownanie.md#możliwość-i-obowiązek) |
| `ZAKRES-NEGACJI` | [Porównanie dwóch wersji: Uproszczone zwroty](porownanie.md#uproszczone-zwroty), [Porównanie dwóch wersji: Przeczenie przy innej czynności](porownanie.md#przeczenie-przy-innej-czynności) |
| `ZAKRES-TYLKO` | [Porównanie dwóch wersji: Słowa „tylko” i „dopiero”](porownanie.md#słowa-tylko-i-dopiero) |
| `ZAKRES-WARUNKU` | [Porównanie dwóch wersji: Spójnik, wyjątek, odesłanie i cytat](porownanie.md#spójnik-wyjątek-odesłanie-i-cytat) |
| `ZAKRES-WYLICZENIA` | [Porównanie dwóch wersji: Zakres wyliczenia](porownanie.md#zakres-wyliczenia) |
| `ZAMIANA` | [Porównanie dwóch wersji: Informacje zamienione między zdaniami](porownanie.md#informacje-zamienione-między-zdaniami) |
| `ZAPIS-SLOWNIKA` | [Słownik użytkownika: Sygnały słownika](slownik.md#sygnały-słownika) |
| `ZDANIE-za-dlugie` | [Linter: Sygnały stylu](linter.md#sygnały-stylu) |
| `ZDARZENIE` | [Kto komu co przekazuje: Zmiana czynności, kierunku i zaimka](czynnosci.md#zmiana-czynności-kierunku-i-zaimka) |
| `ZGODA-ORZECZENIA` | [Tabele, DOCX i Morfeusz 2: Morfeusz 2](docx-morfeusz.md#morfeusz-2) |
| `ZLECENIE` | [Porównanie dwóch wersji: Wykonanie, termin etapu i zlecenie](porownanie.md#wykonanie-termin-etapu-i-zlecenie) |
| `ZMIANA-ZASADY` | [Role, zasady i terminy: Odwrócenie zasady](zasady-i-terminy.md#odwrócenie-zasady) |
| `ZNACZNIK-CZATU` | [Linter: Pozostałości po rozmowie z modelem](linter.md#pozostałości-po-rozmowie-z-modelem) |
| `ZRODLO` | [Porównanie dwóch wersji: Źródło opinii](porownanie.md#źródło-opinii) |
