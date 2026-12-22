# Kto komu co przekazuje

[redaktor](../README.md) › [dokumentacja](README.md) › kto komu co przekazuje

W krótkich zdaniach skrypt łączy czynność z wykonawcą, odbiorcą, przedmiotem,
kwotą, terminem i warunkiem. Porównuje takie zdania również po zmianie kolejności.

| Przed | Po |
|---|---|
| Jan płaci Oli 40 zł. Ewa płaci Adzie 20 zł. | Ewa płaci Adzie 40 zł. Jan płaci Oli 20 zł. |

Kolejność kwot pozostała ta sama, lecz obie osoby płacą inne kwoty.
Raport pokazuje dwie różnice `KWOTA`. Samo przeniesienie pełnych zdań zachowuje
obie płatności i nie powoduje alarmu.

## Opcja `--events`

```bash
node scripts/audit-pl.mjs oryginal.md wynik.md --events
```

Opcja `--events` zwraca JSON. W `events.pairs` porównaj `from`, `to`, `verb`,
`object`, `when` (treść warunku), `markers` (np. kwota, data, negacja) oraz
`conditionMarkers` (dane wewnątrz warunku). Pola `beforeOnly` i `afterOnly`
zawierają nierozpoznane po drugiej stronie czynności. Przy niepewnym dopasowaniu
`unresolved` podaje ich liczbę. Pole `coverage` podaje liczbę par i lokalizacje
fragmentów bez dopasowania (`unmatchedBefore`, `unmatchedAfter`) lub bez rozpoznanych
ról (`skippedBefore`, `skippedAfter`). Obejmuje tylko wybrane czasowniki.
Liczby `contextBefore` i `contextAfter` dotyczą dodatkowych relacji w krótkich zdaniach.
Przy sygnale `ODBIORCA` z `possibleFronting: true` sprawdź, czy pierwszy wyraz
jest nazwą przekazywanej rzeczy. Skrypt zachowuje wtedy oba zdania wśród
niedopasowanych. Początek pola `from` może zawierać także dopełnienie.

## Frazy imiesłowowe

W zdaniu „Sprawdziwszy dane, Anna przekazała Ewie Nowak raport” audyt
porównuje osobno nadawcę, adresatkę i raport. Przeniesienie „sprawdziwszy dane”
po imieniu Anny zachowuje te role. Zmiana Anny na Igę daje sygnał `NADAWCA`.
Sprawdź wtedy również, kto sprawdził dane. Pole `frame` zawiera rozpoznaną
frazę, a cytat zachowuje jej miejsce w zdaniu. Gdy krótkie zdanie z takim
imiesłowem i nazwą rzeczy zajmuje dwa wiersze, sprawdź też pole `endLine`.

## Zmiana czynności, kierunku i zaimka

| Sygnał | Przed | Po | Co sprawdzić |
|---|---|---|---|
| `CZYNNOSC` | Jan wysłał Oli aparat. | Jan zwrócił Oli aparat. | co wykonawca naprawdę zrobił |
| `PRZEDMIOT` | Jan wysłał Oli aparat. | Jan wysłał Oli książkę. | co przekazano |
| `ZDARZENIE` | Ewa wysłała Janowi list. Ola wysłała Adzie umowę. | Ewa wysłała Janowi list. | czy druga czynność zniknęła celowo |
| `KIERUNEK` | W piątek kierownik przekazuje raport dyrektorowi, a potem wychodzi. | W piątek kierownik otrzymuje raport od dyrektora, a potem wychodzi. | kto przekazuje, a kto odbiera |
| `ZAIMEK` | Organ wydał wnioskodawcy zgodę. | Organ wydał mu zgodę. | czy wiadomo, o kogo chodzi |
| `ODNIESIENIE` | Marta i Paweł czekali. Wysłano jej kartę. | Marta i Paweł czekali. Wysłano mu kartę. | do której osoby prowadzi zaimek |

## Granice analizy

Skrypt rozpoznaje wybrane polskie czasowniki przekazania
i płatności, wybrane formy bezosobowe, wykonawcę z nazwą jedno- lub dwuwyrazową
i maksymalnie dwóch odbiorców połączonych „i” lub „oraz”.
Obsługuje wybrane krótkie frazy imiesłowowe. Imię z nazwiskiem adresata
łączy tylko przy znanej formie imienia w celowniku i osobno wskazanej rzeczy
z krótkiej listy, np. „plan” lub „raport”. Sprawdź odmianę nazwiska w tekście.
Sam zapis „Ewie Atlas” może też zawierać tytuł.

## Zamiana ról i wykonawca

Porównaj „Ewa Maj podała Ninie Lis list” z „Nina Lis podała Ewie Maj list”.
Tu obie osoby zamieniły się rolami. Gdy w drugim zdaniu pojawia się Nina Kłos,
samo odwrócenie imion nie wystarcza do zgłoszenia `ROLE`. Odczytaj wtedy
niedopasowane fragmenty. Audyt porównuje tylko wybrane pary form nazwisk,
np. „Wolski” i „Wolskiemu”. Nie ocenia poprawności odmiany.

`ROLE` obejmuje też inne czynności, gdy zdanie zachowało te same słowa, a role
się odwróciły:

- wykonawca i przedmiot: „Pies goni kota” → „Kot goni psa”,
- osoba i odbiorca: „Anna pożyczyła Janowi” → „Jan pożyczył Annie”,
- słowa przy przyimkach: „Sól dodaj do wody” → „Wodę dodaj do soli”,
- nazwy: „Firma Alfa kupiła firmę Beta” → „Firma Beta kupiła firmę Alfa”,
- „ja” i „ty”: „Zapłacisz mi” → „Zapłacę ci”,
- „zamiast”: „Zamiast dzwonić, napisz” → „Zamiast pisać, zadzwoń”.

O roli decydują końcówki, dlatego sam szyk i strona bierna przechodzą bez
alarmu: „Kota goni pies”, „Kot jest goniony przez psa”. Alarmu nie ma też
w relacjach, w których obie strony są równe, np. „Anna spotkała Jana”
i „Jan spotkał Annę” albo „Jan jest bratem Piotra” i „Piotr jest bratem Jana”.
Gdy brat, sąsiad, partner lub wspólnik coś robi, role się liczą: „Brat oszukał
Annę” → „Anna oszukała brata” daje `ROLE`.

Audyt porównuje też stronę bierną z czynną. „Klient został oszukany przez
sprzedawcę” → „Sprzedawca oszukał klienta” przechodzi bez alarmu, a „Klient
oszukał sprzedawcę” daje `ROLE`. Tak samo z „od” i odbiorcą: „Dowiedziałem się od
szefa o zmianach” → „Szef powiedział mi o zmianach” znaczy to samo, a „Pożyczyłem
książkę od siostry” → „Pożyczyłem książkę siostrze” daje `ROLE`.

Sprawdź samodzielnie zdania, w których obie nazwy mają tę samą formę jako
wykonawca i jako przedmiot. W parze „Samochód wyprzedził autobus” → „Autobus
wyprzedził samochód” o roli mówi tylko kolejność, a skrypt jej nie zgłasza.
Wyjątkiem są dwa nieodmienne nazwiska z „pani”: „Pani Nowak pożyczyła pani
Wrona” → „Pani Wrona pożyczyła pani Nowak” daje `ROLE`.
Nie zgłasza też zamiany połączonej z wymianą słów.

W zdaniu „Wydano wnioskodawcy decyzję” audyt zna adresata, a pole `from`
pozostawia puste. Dopisanie wykonawcy może dać sygnał `NADAWCA`.
Gdy adresat staje się wykonawcą tej samej czynności, audyt zgłasza `ROLE`:
„Przekazano Annie raport” → „Anna przekazała raport”, „Decyzję doręczono
wnioskodawcy” → „Decyzję doręczył wnioskodawca” i odwrotnie. Wymaga krótkiego
zdania z jedną osobą w celowniku, tą samą czynnością i tymi samymi pozostałymi
słowami. Zdanie z drugą osobą („raport o Ewie”), przeczenie, inna czynność
(„Anna otrzymała raport”) i sam szyk („Przekazano raport Annie”) przechodzą bez
tego sygnału. Audyt nie zgłasza zamiany ról we wtrąceniu lub zdaniu
względnym („Organ, co podkreślił skarżący, nie wezwał go” → „Skarżący, co
podkreślił organ, …”).

Przy czasowniku spoza list audyt porównuje wykonawcę w krótkim zdaniu
w czasie przeszłym. „Komisja zbadała wniosek” → „Zarząd zbadał wniosek” albo
„Klient odebrał paczkę” → „Sprzedawca odebrał paczkę” daje `PODMIOT`.
Zdanie ma 3–6 słów, bez przecinka, przeczenia, „się” i spójnika. Jedna rola
w mianowniku stoi na początku lub na końcu zdania. Tuż przy niej stoi jedyny
czasownik zakończony na „-ł”, „-ła” albo „-ło”. Pozostałe słowa muszą zostać
te same. Drugie słowo z taką końcówką („Komisja zbadała materiał”) wyłącza
porównanie. Końcówka rodzaju czasownika nie ma znaczenia, a szyk („Wniosek
zbadała komisja”) nie daje sygnału. Bliskie określenia tej samej strony
(„Klient” → „Kupujący”, „Lokator” → „Najemca”, „Firma” → „Spółka”) zostają
bez alarmu. Imiona i nazwiska oraz zdania z dwiema rolami wymagają własnej
oceny. Przejście od zbadania pisma do rozstrzygnięcia („zbadała” → „odrzuciła”)
daje `DECYZJA`, opisany w [porównaniu](porownanie.md#decyzje-i-zgody). Inna
czynność poza decyzjami o piśmie („zamówił” → „zwrócił”) zostaje bez sygnału.

Inny wykonawca tej samej decyzji o dokumencie daje `PODMIOT`: „Komisja
odrzuciła wniosek” → „Zarząd odrzucił wniosek”, „Komisja rozpatrzyła skargę” →
„Sąd rozpatrzył skargę”, „Klient złożył wniosek” → „Pełnomocnik złożył
wniosek”. Dzień („w piątek”), miesiąc („W marcu rada przyjęła plan” →
„W marcu wójt przyjął plan”) i przysłówki „wczoraj”, „rano”, „wieczorem”,
„ponownie”, „jednogłośnie” nie przeszkadzają w porównaniu, a zmieniony dzień
lub miesiąc zgłasza osobno `TERMIN`. Tak samo rok zapisany cyframi („W 2025 r.”,
„w 2024 roku”, „W marcu 2025 r.”), a inny rok zgłasza `LICZBA`. Nie przeszkadzają
też zwroty z protokołów: „po dyskusji”, „po analizie”, „po głosowaniu”, „po przerwie”,
„w głosowaniu”, „większością głosów” („Po dyskusji rada przyjęła plan” →
„Po dyskusji wójt przyjął plan” daje `PODMIOT`). Tak samo pełna data („5 marca”, „Dnia 5 marca 2025 r.”,
„W dniu 5 marca”; inny dzień zgłasza `DATA`) i słowa porządkujące zdarzenia: „następnie”,
„potem”, „wcześniej”, „tego dnia”, „w końcu”, „bez dyskusji”, „bez sprzeciwu”, „po raz drugi”.
Nie przeszkadza też wnioskodawca („Na wniosek wójta rada przyjęła plan” → „Na wniosek wójta
zarząd przyjął plan” daje `PODMIOT`); inny wnioskodawca zgłasza `STRONA`, a wnioskodawca
w roli wykonawcy („Komisja na wniosek prezesa zmieniła termin” → „Prezes zmienił termin”)
`WNIOSEK`. To samo dotyczy podstawy prawnej („Na podstawie art. 18 ust. 2 ustawy”, „Na tej
podstawie”; inny przepis zgłasza `PRZEPIS`), zwrotów „w imieniu gminy”, „w związku z tym”,
„w tej sprawie” i „w trybie pilnym”. Zniknięcie lub zmiana „w imieniu gminy” zgłasza
`REPREZENTACJA` ([W czyim imieniu](porownanie.md#w-czyim-imieniu)). Przy zatwierdzeniu
audyt zna też wójta i organy, które nie mają listy form osobowych (klub, stowarzyszenie,
muzeum, centrum): „Na wniosek rady wójt zatwierdził plan” → „Na wniosek rady starosta
zatwierdził plan” daje `PODMIOT`, a nie ogólne `STRONA`. Wykonawcę widać też obok drugiej
roli w dopełnieniu: „Burmistrz odwołał dyrektora szkoły” → „Rada odwołała dyrektora szkoły”
i „Dyrektora szkoły odwołał burmistrz” → „Dyrektora szkoły odwołała rada” dają `PODMIOT`;
tak samo „Sejm” → „Senat”, „Spółdzielnia” → „Wspólnota” i „Przedszkole” → „Szkoła”.
Ten sam wykonawca po zmianie szyku, zamiana stron w umowie („Klient zawarł umowę z bankiem” →
„Bank zawarł umowę z klientem”) i strona bierna tej samej czynności nie dają sygnału. Szyk („Wniosek odrzuciła komisja”) i „ten wniosek” nie
dają sygnału. Rola z dopowiedzeniem („Rada gminy”, „Zarząd spółki”, „Komisja
rewizyjna”) liczy się jak sama rola, także w krótkim zdaniu: „Rada gminy
uchwaliła budżet” → „Wójt uchwalił budżet” daje `PODMIOT`, a „Rada gminy” →
„Rada” zostaje bez sygnału. Inne dopowiedzenie przy tej samej roli to inny
organ i też daje `PODMIOT`: „Rada gminy” → „Rada powiatu”, „Komisja
rewizyjna” → „Komisja przetargowa”, „Zarząd spółki” → „Zarząd banku”.
„Rada miasta”, „Rada miejska” i „Rada gminy” audyt traktuje jak jeden organ,
bo w gminie miejskiej to ta sama rada; tak samo „Zarząd firmy” i „Zarząd
spółki”. Jeśli w tekście chodzi o różne organy, sprawdź to sam. Forma bezosobowa („Odrzucono wniosek”, „Skargę przyjęto”) nie
wskazuje wykonawcy, więc przejście z nazwanego wykonawcy na nią i odwrotnie
nie daje `PODMIOT`. Sprawdź wtedy sam, czy po redakcji nadal wiadomo, kto
zdecydował. Przy podpisaniu lub
zatwierdzeniu dokumentu sprawdź też `PODMIOT` i przeczytaj wtrącenia.
Przykładowo „Po uzyskaniu zgody prezesa podpisano umowę” pozostawia
podpisującego bez nazwy. Audyt ostrzega, gdy redakcja przypisuje podpis
prezesowi. Rozpoznaje też krótkie zdania tego typu po jednym zwykłym
złamaniu wiersza, jeśli przedmiot to jedno słowo. Przy tym samym podpisującym i dokumencie zmiana „zgody prezesa”
na „zgody rady” może dać sygnał `KONTEKST-ZDARZENIA`.

## Podpis i potwierdzenie podpisu

Sygnał `PODPIS` wskazuje zmianę osoby lub instytucji podanej przy podpisie.
Przykładowo „Okazano protokół podpisany przez komisję” i „Okazano protokół,
który podpisała rada” różnią się nazwą organu. Sprawdź tę zmianę w źródle.
Nazwy ról nie wystarczą do ustalenia tożsamości osób. Kontrola obejmuje
samodzielne, krótkie zdania z tą samą czynnością i nazwą dokumentu, także
po jednym zwykłym złamaniu wiersza. Rozpoznaje wybrane nazwy dokumentów
i ról. Zaimek, rozbudowany tytuł lub potwierdzenie podpisania dokumentu
wymagają ręcznego porównania.

W krótkim zestawieniu „Dyrektor podpisał aneks nr 7/2026. Sekretarz potwierdził
podpis na aneksie nr 7/2026” audyt rozróżnia `PODPIS` i `POTWIERDZENIE-PODPISU`.
Porównuje funkcje także po przestawieniu zdań. Oba teksty muszą składać się
z takich pełnych par z rozpoznanymi nazwami ról i dokumentów. W każdym zdaniu
dopuszcza jedno zwykłe złamanie wiersza przed „nr” lub po nim. Gdy dalsza
część wygląda jak punkt listy (np. „075. Komisja…”), sprawdź podział ręcznie.
Rodzaj i pełny numer (np. R-7/2026 lub RM.IX.08) muszą
wyznaczać tę samą, jedyną parę w obu wersjach. Przy powtórzeniach, nagłówkach
lub brakach pozostaje ogólny audyt. Sprawdź wtedy rejestr i wykonawców ręcznie.

W [tabeli sygnałów](../references/audyt.md) znajdziesz osobne przykłady
dla oznaczenia dokumentu, podpisu i potwierdzenia podpisu.

## Oznaczenie dokumentu

Przy zmianie „Przesłano aneks nr Ł-008/26.” na „Przesłano aneks nr L-008/26.”
audyt zgłasza `OZNACZENIE-DOKUMENTU`. Sprawdza dodanie, usunięcie lub zmianę
wielkich liter przed łącznikiem, również nierozdzielającym z DOCX.
Porównuje też do trzech członów literowych przy takim samym układzie kropek,
ukośników i łączników, np. „DK/IX/2025” i „DK/XI/2025”. W prozie uwzględnia
jedno zwykłe złamanie wiersza przed „nr” lub po nim. Pomija połączenie
wierszy, gdy drugi wygląda jak punkt listy.
Rozpoznaje wybrane nazwy dokumentów w krótkich
zdaniach zakończonych numerem i kropką. Pozostałe słowa i cyfry muszą się
zgadzać, a zdanie bez liter serii musi być jednoznaczne w obu tekstach.
Przy kilku możliwych dopasowaniach lub innej budowie numeru porównaj go ręcznie.

## Uzyskanie zgody

Sygnał `UZYSKANIE` pomaga zauważyć dopisanego wykonawcę po podziale zdania.
Z „po uzyskaniu zgody” nie wynika jeszcze, że uzyskała ją wnioskodawczyni.
W zdaniu „Po otrzymaniu zgody rady otwarto salę” wiadomo, kto wyraził
zgodę. Nie wiadomo, kto ją otrzymał. Audyt porównuje także wybrane nazwy
organów i wtrącenia takie jak „na wniosek komisji”. Przy zwykłym złamaniu
wiersza czyta obie części krótkiego zdania. Gdy zgody dotyczą różnych spraw
lub pojawiają się w osobnych akapitach, sprawdź ich powiązania w źródle.

## Szyk, warunek i strona bierna

Audyt rozpoznaje również wybrane zdania z odwróconym szykiem, np.
„Klientowi wysłano fakturę” i „Zgodę podpisała przewodnicząca”.

W krótkim zdaniu z jednym warunkiem audyt porównuje także dalszy ciąg
po zwykłym złamaniu wiersza. W zdaniu „Ola przekaże Ewie plan, jeśli dostanie
zgodę” zamiana „zgodę” na „klucz” zmienia warunek, a zamiana „plan” na „list”
zmienia przedmiot przekazania. Przy kilku złamaniach, wtrąceniach i wyliczeniach
sprawdź te powiązania ręcznie.

Przy prostym przekazaniu złamanym po czasowniku pole `endLine` wskazuje
drugi wiersz. Odczyt obejmuje pojedyncze określenie odbiorcy i przedmiotu,
np. „Inspektor przekazał” oraz „kierownikowi notatkę”.
W prostych zdaniach biernych, np. „Plan został przekazany Ewie przez Jana”,
wskazuje wykonawcę po „przez”. Łączy wybrane formy czynne i bierne na podstawie
czasownika, przedmiotu i odmiany nazw. Inny wykonawca po „przez” daje `PODMIOT`
(„Plan został zatwierdzony przez wójta” → „…przez starostę”), tak samo jego
zniknięcie („Plan został zatwierdzony”), chyba że poprzednie zdanie nazywa tę samą rolę.
Imiesłów bez słowa posiłkowego i bez „przez” („Plan zatwierdzony obowiązuje od maja”)
nie wskazuje wykonawcy i nie daje sygnału. Przy odbiorze pole `from` opisuje odbierającego. Przy zaimku na początku dopełnienia zwraca
`pronoun` oraz puste `to` (null). Sprawdź ręcznie odniesienia zaimków, zmianę
strony, listy odbiorców i zdania złamane między wierszami. Skrypt zachowuje kontrolę
pojedynczych liczb i innych sygnałów także poza rozpoznanymi czynnościami.
Zobacz [zasady audytu](../references/audyt.md).
