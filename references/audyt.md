# Kontrola dokumentu po redakcji

Porównuj oryginał z samym tekstem wynikowym. Pomiń komentarze redakcyjne.
Gdy użytkownik prosi wyłącznie o audyt, zachowaj oba dokumenty bez zmian.

To procedura kontroli wierności. Źródłem faktów jest tekst użytkownika.
Oceniaj oddzielnie pominięcia, dopiski i podmiany relacji. Przykład roboczy
„A kosztuje 80 zł, B 90 zł” po zamianie samych nazw ma te same liczby, lecz inny sens.
Sprawdź powiązania nawet przy pustej liście ostrzeżeń. Porównaj [badanie o wierności uproszczeń](https://aclanthology.org/2022.acl-long.506/).

## Jak czytać raport

Najpierw streść sobie każde twierdzenie w obu wersjach. Kto działa, co robi,
komu, kiedy, pod jakim warunkiem i z jakim stopniem pewności? Dopiero wtedy
sprawdź sygnały. Nie łącz wersji w opowieść o kolejnych zdarzeniach.

- W uzasadnieniu rozróżnij szyk wyrazów i kolejność zdań. Podaj zmianę
  kolejności tylko wtedy, gdy potrafisz wskazać przestawione zdania.
  Pole sentencePositions podaje nowe pozycje zdań według zestawów słów.
  Nawet identyczny zestaw słów może opisywać inną sytuację.
- Gdy znika wykonawca, nazwij utraconą informację. Unikaj zbędnych ocen
  gramatycznych. Osobno sprawdź, kto był adresatem i czy potwierdzono odbiór.
- Przy `ZMIANA-ZASADY` przeczytaj razem nagłówek i obie wskazane wypowiedzi.
  „Parking jest płatny w soboty” różni się od „Parking jest bezpłatny w soboty”.
  Gdy jedna zasada dotyczy gości, a druga mieszkańców, ustal najpierw adresata.
  Skrypt porównuje jednoznaczne, krótkie zapisy, również po złamaniu
  przed „jest” lub „są”, po tych słowach i przed określeniem dnia z „w”.
  W DOCX porównaj poziomy konspektu w `sources`. Sprawdź osobno powtórzenia,
  warunki, zdania rozbite na więcej wierszy i tytuły bez poziomu konspektu.
- `changes` wskazuje ryzyko zmiany. Sprawdź, czy dowodzą jej oba fragmenty.
- `paraphrases` zawiera możliwe odpowiedniki. „Może” może oznaczać przypuszczenie,
  możliwość lub uprawnienie. Sprawdź, czy „ma prawo” pasuje do tego użycia.
  Zachowaj jednostkę terminu. Zmianę sposobu liczenia zgłaszaj tylko wtedy,
  gdy wynika z tekstu.
- `words` podaje zdania, w których zmieniło się jedno słowo albo krótkie określenie,
  a żadna reguła nie zgłosiła sygnału, np. „usuwamy” → „archiwizujemy” i „wniosek” →
  „skarga”. Skrypt nie odróżnia tu synonimu od zmiany treści. Sprawdź każdą parę
  w zdaniu i przywróć słowo oryginału, jeśli nowe znaczy co innego.
- Przy `POCZATEK-TERMINU` odczytaj obie frazy. „Od wydania decyzji” i „od
  uprawomocnienia się decyzji” wskazują różne zdarzenia. W parze „od doręczenia
  pisma” i „od doręczenia wezwania” ustal, czy chodzi o ten sam dokument.
  Skan rozpoznaje wybrane nazwy po zdarzeniu i jedno złamanie wiersza w prozie.
  Sprawdź ręcznie zaimki, dłuższe opisy i terminy powtórzone w różnych punktach.
  Przy zmianie „od otrzymania” na „od chwili, gdy otrzymasz” sprawdź, czy
  adresat rzeczywiście jest odbiorcą. Porównaj też oba dopełnienia, nawet
  jeśli zgadza się liczba dni. W parze „potwierdzenie złożenia skargi”
  i „skarga” nazwy dotyczą różnych dokumentów. Sygnał `WARUNEK` przy „gdy”
  może tu dotyczyć określenia czasu.
  Przy wpłacie ustal, czy termin biegnie od otrzymania pieniędzy, czy dowodu
  wpłaty. W zdaniu „Masz 5 dni od otrzymania przez biuro potwierdzenia wpłaty”
  biuro otrzymuje potwierdzenie. Nie wiadomo, kto otrzymał pieniądze. Gdy
  wyrażenie „przez biuro” stoi po „wpłacie”, sprawdź, czy wskazuje płacącego.
  Zobacz [przykład skracania zdania](skladnia.md). Nie wyliczaj daty
  na podstawie samego sygnału.
  Jeśli kod trzeba wysłać w ciągu 5 dni od otrzymania kaucji, a bilet w ciągu
  5 dni od otrzymania zaliczki, sprawdź pary „kod i kaucja” oraz „bilet i zaliczka”.
  Po zmianie kolejności zdań obie nazwy i obie liczby mogą nadal występować
  mimo błędnego przypisania. Przy kilku wpłatach w jednym zdaniu ustal też,
  czy wystarczy jedna z nich.
  Jeśli rodzice mają 3 dni na odesłanie formularza, a uczniowie 7, po zmianie
  układu odszukaj najpierw obie grupy. Porównaj liczbę dni pod każdym tytułem.
  Przy powtórzonym podtytule „Dla czytelników” sprawdź też nazwę filii.
  Jeśli obie filie zamieniły się miejscami, termin zwrotu w Gdyni porównaj
  z terminem w Gdyni. Osobno sprawdź drugą filię. Nawet przy dwóch terminach
  po 5 dni sprawdź, kto liczy je od złożenia wniosku, a kto od doręczenia decyzji.
- Przy zmianie układu przeczytaj razem wiersze z `line` i `endLine`. Skan łączy
  m.in. „ma prawo”, „w razie”, „nie później niż”, „bez zbędnej zwłoki”, wybrane
  daty z nazwą miesiąca, kwoty i jednostki po jednym złamaniu wiersza w prozie.
  Sprawdź ręcznie liczby rozdzielone między grupami cyfr, układ kolumn,
  wypunktowania i zwroty na trzech wierszach. Sąsiednie etykiety mogą wyglądać
  jak proza. Rozpoznanie zwrotu nie przesądza, kogo dotyczy obowiązek.
- `coverage` wskazuje też fragmenty z wykrytym czasownikiem, których skrypt
  nie rozłożył na role. `unresolved` sygnalizuje brak pewnego dopasowania.
  Sprawdź te miejsca samodzielnie. Pusty raport nie potwierdza wierności.

Dla każdej uwagi ustal roboczo „zachowane”, „zmienione” lub „nie da się ustalić”.
Wskaż dowód w obu tekstach, a przy pominięciu sprawdź pozostałe akapity.
W odpowiedzi uwzględnij potwierdzone różnice i istotne wątpliwości. Pominięcie
przy zleconym skróceniu może być uzasadnione. Nie dopowiadaj skutków ani motywów.

Przy „tylko”, „wyłącznie”, „jedynie” i „część” sprawdź osobno w każdej wersji,
kto działa, kogo wykluczono i czego dotyczy ograniczenie. Wyłączność grupy
nie oznacza, że działali wszyscy jej członkowie. „Nie wszyscy” nie przesądza,
czy ktokolwiek spełnił warunek. Przy łączeniu zdań zachowaj osobno „może” i „musi”.
Odróżniaj nadanie, doręczenie, odbiór i zwrot. Ze zwrotu nie wnioskuj o własności.

Przy wielu rozdziałach zestaw oznaczenia załączników, definicje, skróty i tytuły
z miejscami, które się do nich odwołują. Przy zmianie numeracji prześledź każdy
cel. Dwa różne terminy mogą dotyczyć innych etapów, odbiorców lub wyjątków.

## Porównanie całych dokumentów

Przy drobnych różnicach dodaj do porównania `--evidence`. Pole `evidence` zawiera
bloki różnic w głównym tekście po odczycie plików. Numery wierszy w obu wersjach
liczą się osobno od 1. Pusta lista wierszy po jednej stronie oznacza wstawienie
lub usunięcie w tym miejscu. Sprawdź również przeniesienia. Blok może zawierać
więcej niż jedną zmianę lub tylko różnicę w składzie.

1. Przeczytaj każdy blok wraz z otaczającym zdaniem i nagłówkiem. Powtarzające
   się liczby lub słowa sprawdź przy odpowiednim punkcie. Zestaw oba kierunki
   zamiany. Upewnij się, że jednostka, adresat i zdarzenie rozpoczynające termin
   należą do właściwej wartości.
2. Przytocz krótki, ciągły fragment osobno z każdej wersji. Skopiuj dosłownie
   także spójnik i przeczenie, gdy to one się zmieniły. Odróżnij miejsce zmiany
   od numeru przepisu, do którego odsyła tekst.
3. Wyjaśnij różnicę jednym zdaniem, w granicach tych wycinków. Gdy data się
   zmieniła, wystarczą obie daty i nazwa zdarzenia. Nie rozstrzygaj, co działo
   się pomiędzy nimi. Przy samej zmianie brzmienia pomiń wpis, jeśli zlecono
   tylko zmiany znaczenia. Nie dodawaj informacji o odrzuconych wpisach.

## Czas trwania i kierunek przekazania

Porównaj, do jakiej czynności odnosi się czas. „Trzydniowe szkolenie” może
odpowiadać „szkoleniu, które trwało trzy dni”. Przeniesienie tych trzech dni
na okres oczekiwania zmienia sens. Nie zakładaj, że dni robocze odpowiadają
kalendarzowym, ani że miesiąc ma stałą liczbę dni.

`MIARA` może wskazać parafrazę („przez rok” → „przez 12 miesięcy”).
Czas bez liczebnika skrypt czyta po „przez” oraz po czasownikach „trwa”,
„potrwa”, „obowiązuje”, „trwał”, „potrwał”, „zajmie”, „zajmuje” i „zajął”,
np. „naprawa zajmie tydzień” → „naprawa zajmie miesiąc”. Czyta go na końcu
zdania, przed „od” i przed spójnikiem, np. „remont trwał rok i kosztował 20
tys. zł”. Okresu złożonego, np. „przez miesiąc i tydzień”, nie przelicza.
Porównaj początek i sposób liczenia. Jeśli w „dwóch pełnych miesiącach”
pominięto „pełnych”, sprawdź, czy wlicza się niepełny miesiąc.

W polu `stages` porównaj kierunek w obu wersjach. Wysyłka do tej samej osoby
i odbiór przez nią mają ten sam kierunek, lecz potwierdzają inne zdarzenia.
Przy odwróceniu kierunku opisz osobno zmianę osób i zmianę etapu.
W raporcie nazwy ról mogą wystąpić w formie podstawowej. Przytocz tekst źródłowy.

Jeżeli dołączono [słownik projektu](slownik.md), sprawdź także terminy przy liczbach.

## Pliki i tabele

Przy DOCX lub tabelach przeczytaj [zakres odczytu](pliki.md). Odnotuj pominięte
części. Najpierw porównaj nazwy pozycji i nagłówki, potem kwoty, limity, daty
i opisy. Przeniesienie całego wiersza może zmieniać kolejność, np. w rankingu.
Sprawdź, czy kolejność ma znaczenie. Przy różnych latach nie ustalaj następstwa
na podstawie samego numeru miesiąca. Przy braku roku nie dopisuj wspólnego roku.

## Ustalanie osób i odniesień

Przy zdaniu z wtrąceniem najpierw ustal wykonawcę i adresata w zdaniu
głównym. Następnie przeczytaj wtrącenie osobno i przypisz jego treść do
konkretnej osoby. Przy zmianie „Adam, który wrócił” na „Ewa, która wróciła”
sprawdź obie czynności. Sygnał `KONTEKST-ZDARZENIA` wymaga sprawdzenia,
czy zmiana dotyczy faktu, czy tylko miejsca okolicznika.

Gdy w tekście są dwie osoby pasujące do zaimka, zachowaj otwarte oba
odczytania. Przy „Ewa i Marta wróciły. Ona zadzwoniła” dodanie imienia
może podawać nowy fakt. Sama bliskość imienia nie przesądza, kto zadzwonił.
Sprawdź osobno celownik, biernik i formy dzierżawcze. W zdaniu „Kierownik
rozmawiał z praktykantką i pokazał jej plan” zaimek „jej” wskazuje adresatkę.
W zdaniu „Kierownik rozmawiał z praktykantką i pokazał jej plan zespołowi”
może natomiast wskazywać właścicielkę planu. Sprawdź odczyt przed wydaniem
werdyktu. Dodatkowa analiza ze słownikiem rozpatruje krótkie fragmenty
z najwyżej dwoma kolejnymi zdaniami w jednym wierszu. Sprawdź też osoby
z innych zdań, których krótka lista `uncertain` nie obejmuje.

Przy zmianie szyku lub strony zapisz osobno, kto wykonuje czynność, kto odbiera
jej przedmiot, kto wnioskuje i kto jest tylko obecny. „Odbiera od” może opisywać
tę samą relację co „przekazuje komuś”, lecz wysłanie nie dowodzi odbioru.
Przy analizie odmiany sprawdź, czy różne przypadki odmiany wskazują tę samą
nazwę. Przy zmianie kierunku użyj w uzasadnieniu czasownika z danej wersji.
„X wysłał Y paczkę” pozwala nazwać Y adresatem. Nie pisz, że Y paczkę dostał.
„Y dostał paczkę od X” nie mówi, jak X ją przekazał. W każdym
zdaniu ustal osobno etap i role, także gdy samo porównanie nazw nie daje ostrzeżeń.
Sprawdź też określenia stanowiska. Dyrektor i zastępca dyrektora to różne role.

Jeśli w tekście są i list, i paczka, odszukaj informację o każdym z nich.
„Po nadaniu listu” i „po odbiorze paczki” można przestawić razem z opisem
danej czynności. Zamiana samego „nadaniu” na „odbiorze” zmienia warunek.
Przy `ETAP` skrypt rozpoznaje także wybrane samodzielne zdania z jednym
złamaniem wiersza, np. między „została” a „doręczona”.

„List wysłano, a paczkę odebrano” oraz „Odebrano paczkę i wysłano list”
opisują te same etapy. W wersji „Odebrano list i wysłano paczkę” zmieniają
się oba. Skrypt porównuje w ten sposób dwa rozpoznane etapy połączone
przez „i”, „oraz” lub „, a”, gdy każdy człon składa się z formy bezosobowej
i innej nazwy przesyłki. Przy większej liczbie etapów, powtórzonych nazwach
lub informacji o kolejności przyporządkuj czynności ręcznie.

„Wniosek zwrócono wczoraj” wskazuje kierunek. „Wniosek wysłano wczoraj”
tego nie przesądza. Skrypt porównuje „zwrócono” z „nadano”, „wysłano”,
„doręczono”, „dostarczono” i „odebrano” przy tej samej nazwie przesyłki
i tym samym zakończeniu do pięciu słów. Ta dodatkowa kontrola dotyczy
pojedynczych zdań. „Odesłano” może opisywać sposób zwrotu. Sprawdź
w źródle, dokąd i w jaki sposób trafiła przesyłka.

Przy `ODNIESIENIE` przeczytaj razem zdanie z zaimkiem i zdanie poprzedzające.
Sprawdź również domyślny podmiot ukryty w końcówce czasownika. Kolejność osób
ma znaczenie przy „pierwszy” i „ostatni”. Zmiana „jej” na nazwisko może usuwać
wieloznaczność. Gdy możliwe są dwa odczytania, pokaż oba i nie wybieraj osoby za autora.
Przy „tam” sprawdź miejsce docelowe, przy „ten drugi” również kolejność rzeczy.
Zamiana jawnego wykonawcy na formę bezosobową usuwa informację o nim.
Sama nie dowodzi, że czynność wykonał ktoś inny.

Przeczytaj także nagłówek nad zdaniem. Pod tytułem „Stan sprawy” zmiana
„Oceniono raporty” na „Oceniłyśmy raporty” przypisuje komuś ocenę.
Pod tytułem „Co zrobiłyśmy” ta informacja mogła już być w tekście.
W obu wersjach porównaj tytuł, zdanie i jego otoczenie.

Przy jednym zdaniu skrypt uwzględnia wybrane identyczne nagłówki
na tym samym poziomie w Markdown lub konspekcie DOCX. Rozpoznaje
„Podsumowanie”, „Wynik”, „Wyniki”, „Rezultat”, „Rezultaty”, „Przebieg prac”,
„Przebieg sprawy”, „Stan prac”, „Stan sprawy” i „Stan realizacji”.
Może je oddzielać od zdania jeden pusty wiersz. Pozostałe tytuły,
dodatkowe zdania i wskazówki o autorze sprawdź ręcznie.

W `--events` pole `context` pokazuje wybranych kandydatów z sąsiednich zdań.
Lista jest niepełna. Nie wykluczaj innych osób tylko dlatego, że skrypt ich
nie uwzględnił. Pole `uncertain` pokazuje wybrane nierozstrzygnięte porównania.

### Co rozstrzyga składnia

Porównaj osobno warunek i główną czynność. W zdaniu „Na prośbę opiekuna
dyżurny otwiera salę” opiekun prosi, a dyżurny otwiera. Po zmianie szyku
sprawdź obie role. Samo wymienienie dwóch zdarzeń nie zachowuje związku
przyczynowego. Odróżnij „na wniosek” od informacji, że wniosek w ogóle złożono.

Przy formie „wróciła” szukaj również podmiotu po czasowniku. Przy kilku
pasujących osobach oddziel najbardziej naturalny odczyt od tego, co tekst
przesądza. Nie zakładaj rodzaju imienia wyłącznie na podstawie ostatniej litery.
Przy „drugiej” odtwórz kolejność w obu wersjach. Przy „tam” sprawdź, czy
opisano przeniesienie, czy dopiero plan albo odwołanie zmiany miejsca.

Przy `KONFLIKT-LICZENIA` odtwórz rachunek z obu zdań. Podaj liczby i jednostki.
Większe zamówienie może obejmować zapas. Bez informacji o zapasie nie dopisuj
go jako faktu. Różnica między potrzebną a zamówioną ilością wymaga sprawdzenia.

## Dwie wersje

Porównaj oba kierunki według [punktu 7](kontekst.md). Dokumenty stanowią dowód
zmiany treści. Nie szukaj dla niej reguły ortograficznej.

> Oryginał, ust. 2 „Ola zwraca kaucję Janowi”. Wynik, ust. 2 „Jan zwraca kaucję Oli”.
> Zamieniono osobę zwracającą pieniądze z odbiorcą. Kwota mogła pozostać bez zmian.

Jeśli w innym miejscu wynik nadal podaje tę samą informację, sprawdź jeszcze,
czy skreślony fragment pełnił osobną funkcję, np. definiował termin lub był
celem odsyłacza. Zgłoś utratę tej funkcji, nawet gdy sam fakt pozostał.

1. Sprawdź, kto, komu, co i na jakich warunkach obiecuje. Oddziel możliwość
   od obowiązku, przybliżenie od wartości dokładnej i limit od ustalonej ilości.
2. Jeśli masz pliki, porównaj je skryptem `node scripts/audit-pl.mjs przed.md po.md`.
   Dla każdego sygnału przeczytaj oba zdania. Gdy element zniknął, sprawdź też,
   czy przeniesiono go w inne miejsce. Wskaż fragmenty obu wersji i różnicę wynikającą z ich treści.
3. Porównaj liczbę z jednostką, walutą, podatkiem, wykonawcą i przedmiotem.
   Sprawdź wyjątki od reguły. Zamiana odbiorców dwóch takich samych świadczeń
   może nie zmienić żadnego z rozpoznanych elementów.
4. Porównaj nazwy i role, zaimki, kierunek relacji i kolejność wydarzeń.
   Ręcznie sprawdź również numery w zwrotach stałych, złożone zakresy, tabele, przypisy,
   daty niepełne, wzory i fragmenty podzielone między wierszami.
5. Przy własnej redakcji cofnij nieuzasadnione zmiany, potem sprawdź ponownie.
   W audycie zgłoś ryzyko, bez przepisywania dokumentu. Nie przedstawiaj
   różnicy jako błędu językowego na podstawie samego raportu.

| Sygnał | Przykład | Co ustalić |
|---|---|---|
| MODALNOSC, NEGACJA | „nie musi” → „musi” | Czy obowiązek jest ten sam? |
| ZLECENIE | „Zlecono sprawdzenie instalacji” → „Sprawdzono instalację” | Czy źródło potwierdza wynik? |
| WYKONANIE | „Pomiar miał potwierdzić odchylenie” → „Pomiar potwierdził odchylenie” | Czy źródło potwierdza wynik? |
| TRESC-WYMOGU | „Trzeba dołączyć kopię decyzji” → „Należy dołączyć kopię raportu” | Czy trzeba zrobić to samo z tym samym dokumentem? |
| GRANICA, WARUNEK, ZAKRES | „do 5 osób” → „5 osób” | Czy liczba jest limitem? |
| KWOTA, ROZLICZENIE, PROCENT | „10%” → „10‰” | Czy stawka i podstawa się zgadzają? |
| DATA, TERMIN, GODZINA, MIARA | „5 dni roboczych” → „5 dni” | Jak liczony jest czas? |
| PRZEPIS, LICZBA | „art. 8a” → „art. 8” | Czy odesłanie nadal jest dokładne? |
| LICZBA | „w dwóch egzemplarzach” → „w trzech egzemplarzach”, „połowa” → „jedna trzecia” | Czy liczba jest ta sama, także zapisana słownie? |
| OZNACZENIE-DOKUMENTU | „DK/IX/2025” → „DK/XI/2025” | Czy każdy człon numeru się zgadza? |
| PODPIS | „Dyrektor podpisał aneks” → „Inspektor podpisał aneks” | Kto podpisał dokument? |
| POTWIERDZENIE-PODPISU | „Prezes potwierdził podpis” → „Sekretarz potwierdził podpis” | Kto potwierdził podpis na tym dokumencie? |
| CYTAT, KOD | zmiana słowa w cytacie lub znaku w identyfikatorze | Czy oryginał pozostał nienaruszony? |
| ADRES | `mapy_(archiwum)/plan` → `mapy_(archiwum)/spis`, „firma.pl” → „firma.com”, „umowa.pdf” → „umowa.docx” | Czy ten sam tekst linku prowadzi do tego samego miejsca? |
| ETAP | „wysłano” → „odebrano” | Który etap potwierdza tekst? |
| ROLE | „Ada przekazała Piotrowi list” → „Piotr przekazał Adzie list”, „Pies goni kota” → „Kot goni psa” | Kto wykonuje czynność, kogo lub czego ona dotyczy? |
| ZAKRES-TYLKO | „tylko część rady” → „tylko rada” | Czy ograniczenie dotyczy tej samej grupy? |
| POCZATEK-TERMINU | „od podpisania” → „od doręczenia” | Od kiedy biegnie termin? |
| ZAKRES-WARUNKU | warunek przy dwóch czynnościach → przy jednej | Które czynności zależą od warunku? |
| UZYSKANIE | „uzyskano zgodę” → „gmina uzyskała zgodę” | Czy źródło wskazuje gminę? |
| ZAKRES-MOZLIWOSCI | „Panel pozwala wybrać opcję” → „Menu pozwala wybrać opcję” | Gdzie można wybrać opcję? |
| PODMIOT | „Dostawca musi” → „Klient musi” | Kogo dotyczy obowiązek? |
| PODMIOT | „Sprawdziliśmy wnioski” → „Sprawdzono wnioski” | Czy po skróceniu nadal wiadomo, kto działał? |
| PODMIOT | „Komisja odrzuciła wniosek” → „Zarząd odrzucił wniosek” | Kto podjął decyzję o dokumencie? |
| PODMIOT | „Najemca płaci. Wynajmujący usuwa usterki” → „Płacisz. Usuwasz usterki” | Czy „ty” oznacza w tekście jedną osobę? |
| SPOJNIK, WYJATEK | „i” → „lub” w warunku i w jego skutku, „oprócz sobót” → „oprócz niedziel” | Co wystarcza i jakie są wyjątki? |
| ODWOLANIE | „tabela A” → „tabela B” | Czy treść nadal odpowiada odsyłaczowi? |
| RELACJA-CZASU | „przed” → „po” | Czy relacja dotyczy tej samej czynności? |
| ZAKRES-NEGACJI | „W piątek sklep nie pracuje” → „W piątek biuro nie pracuje”, „nie zgłosił, że towar jest uszkodzony” → „zgłosił, że towar nie jest uszkodzony” | Czy „nie” dotyczy tej samej osoby, rzeczy, czynności i okoliczności? |
| PRZYCZYNA | „Zamknęliśmy sklep, bo brakowało towaru.” → „Zamknęliśmy sklep, więc brakowało towaru.” | Co jest przyczyną, a co skutkiem? Czy źródło podaje ten związek? |
| TRWALOSC | „Sklep jest tymczasowo zamknięty.” → „Sklep jest zamknięty.” | Czy stan jest tymczasowy, czy stały? |
| WNIOSEK | „uzyskanie, na wniosek beneficjenta, zgody” → „uzyskanie przez beneficjenta zgody” | Kto składa wniosek, a kto działa? |
| PYTANIE | „Czy umowa jest ważna?” → „Umowa jest ważna.” | Czy tekst pyta, czy potwierdza? |
| SLOWO-PYTAJNE | „Nie wiem, kiedy przyjdzie.” → „Nie wiem, czy przyjdzie.” | O co pyta każda wersja: o fakt, czas, miejsce, przyczynę, sposób, osobę czy liczbę? |
| PRZECIWIENSTWO | „wynik dodatni” → „wynik ujemny”, „z Krakowa do Warszawy” → „z Warszawy do Krakowa” | Czy obie wersje mówią to samo o stronie, kierunku i zmianie? |
| KOLEJNOSC | „nie może” → „może nie” | Do którego słowa odnosi się negacja? Samo przestawienie słów w zdaniu skrypt pomija, zobacz „Szyk w jednym członie zdania”. |

### Słowa przeciwne i kierunek

`PRZECIWIENSTWO` wskazuje zdanie, w którym reszta słów została, a jedno
słowo zastąpiono przeciwnym, np. „wzrosły” → „spadły”, „włącz” → „wyłącz”,
„minimalna” → „maksymalna”, „z góry” → „z dołu”, „Sprzedawca” → „Kupujący”,
„bezpośredni” → „pośredni”. Lista obejmuje także cechy, np. „wysoki” →
„niski”, „nowy” → „stary”, „tańszy” → „droższy”, „jawny” → „tajny”, etapy
i czynności, np. „rozpoczynamy” → „kończymy”, „zablokuj” → „odblokuj”,
„montaż” → „demontaż”, „zatrudniono” → „zwolniono”, przyczynę i ustępstwo, np.
„ponieważ” → „chociaż”, „z powodu” → „mimo”, termin, np. „w ciągu 14 dni” →
„po upływie 14 dni”, oraz miejsce, np. „nad rurą” → „pod rurą”. Ruch do
środka i na zewnątrz skrypt rozpoznaje dla zamkniętej listy rdzeni, np.
„wpłata” → „wypłata”, „wejście” → „wyjście”, „przyjazd” → „odjazd”,
„połączenia przychodzące” → „wychodzące”, „wkręcić” → „wykręcić”. Pary
„wkład” i „wykład” ani poprawionej literówki, np. „wkonawca” → „wykonawca”,
nie zgłasza. Słowo o dwóch znaczeniach ma dwa odczyty: „przyjąć” ofertę wobec
„odrzucić” i „przyjąć” towar wobec „wydać”, „wpływy” wobec „wydatków” i wobec
„wypływów”, „wprowadzić” wobec „znieść” i wobec „wyprowadzić”, „wnieść”
odwołanie wobec „cofnąć” i „wnieść” sprzęt wobec „wynieść”. Zgłasza też odwrócenie trasy, np. „od
poniedziałku do piątku” → „od piątku do poniedziałku”, oraz zamianę miejsc,
np. „Przychody przewyższają koszty” → „Koszty przewyższają przychody”.
Porównuje też kolory („czerwona lampka” → „zielona lampka”), zwrot i pobranie opłaty,
wszczęcie i umorzenie postępowania, zawarcie lub przedłużenie i wypowiedzenie umowy
oraz „załóż” i „zdejmij”. Przestawione człony wyliczenia, np. „kartą lub gotówką” →
„gotówką lub kartą”, nie dają alarmu.
Skrypt zna zamkniętą listę par i nie rozumie zdania. Milczy, gdy zdanie
przeredagowano innymi słowami, gdy zmieniono też inne słowa oraz gdy słowo
zastąpiono bliskim, np. „oddalił” → „odrzucił”. Przestawienie równorzędnych
części, np. „Koszty spadły, a przychody wzrosły” → „Przychody wzrosły, a koszty
spadły”, nie jest zgłaszane. Pytanie może się pojawić po przestawieniu stron
w jednej części zdania, np. „Kupujący płaci sprzedawcy” → „Sprzedawcy płaci
kupujący”. Sprawdź wtedy, kto komu płaci w obu wersjach. Gdy to samo zdanie
dostaje inny alarm, np. `DECYZJA`, `NEGACJA` albo `RELACJA-CZASU`, raport
podaje tylko tamten. Skrypt sprawdza zdania do 1500 znaków. Dłuższy ciąg bez
kropki porównaj ręcznie. Poza listą pozostają m.in. „uznanie” i „obciążenie”
rachunku. Zamianę ról ze zmianą przypadków, np. „Bank pożyczył firmie” →
„Firma pożyczyła bankowi”, zgłasza `ROLE`.

Ten sam sygnał wskazuje cztery inne zmiany, przy których pozostałe słowa zostają:

- strony porównania i zamiennik: „Wynajem jest tańszy niż zakup” → „Zakup jest
  tańszy niż wynajem”, „zamiast masła użyj oleju” → „zamiast oleju użyj
  masła”, „zamień stary filtr na nowy” → „zamień nowy filtr na stary”,
- kolejność czynności przy „potem” i „następnie”,
- „przed”, „po”, „podczas”, „między” i „przy” obok tego samego zdarzenia, np.
  „przy odbiorze” → „przed odbiorem”. „W dniu”, „w chwili”, „z chwilą”, „na
  etapie” i „na spotkaniu” liczą się jak „podczas”,
- podmianę w zamkniętej rodzinie: droga podania leku, sposób kontaktu, forma
  zapłaty, kopia i oryginał, okres („miesięcznie” → „rocznie”).

„Przy”, „przed” i „pod” obok nazwy miejsca, np. „przy bramie” → „przed bramą”,
nie dają alarmu. „Przed wejściem” i „przy wejściu” też nie, bo mogą wskazywać
miejsce. Porównaj je samodzielnie.

„Wynajem jest tańszy niż zakup” i „Zakup jest droższy niż wynajem” znaczą to
samo, więc alarmu nie ma. „Wynajem kosztuje mniej niż zakup” skrypt czyta jako
granicę i daje alarm `GRANICA`. Przy wspólnym rzeczowniku liczy się pierwsze
słowo, które się różni: „Pakiet podstawowy jest tańszy niż pakiet
rozszerzony” → „Pakiet rozszerzony jest droższy niż pakiet podstawowy”
przechodzi, a zamiana samych stron dostaje alarm. Pora dnia może przejść na
drugą stronę razem z porównaniem: „Lot poranny jest tańszy niż lot wieczorny”
→ „Lot wieczorny jest droższy niż lot poranny” nie daje `TERMIN`. Takie
odwrócenie przechodzi tylko w zdaniu z jedną częścią. „Wynajem jest tańszy
niż zakup, ale trwa dłużej” → „Zakup jest droższy niż wynajem, ale trwa
dłużej” dostaje alarm, bo dalsza część mówi teraz o zakupie. Słabiej skrypt czyta strony
z jednej litery („A jest tańszy niż B”) i przymiotnik, który po zamianie
stron zmienia przypadek („Zamiast mleka krowiego dodaj mleko owsiane.” →
„Zamiast mleka owsianego dodaj mleko krowie.”). Taką zamianę sprawdź
samodzielnie.
„Miejscowo” nie należy do dróg podania, a zmianę obu czynności przy „zamiast”
(„zamiast dzwonić, napisz” → „zamiast pisać, zadzwoń”) trzeba znaleźć samodzielnie.

### Liczby zapisane słownie

`LICZBA` obejmuje także liczby zapisane słowami. Skrypt czyta liczebniki
główne we wszystkich przypadkach, np. „dwóch”, „pięcioma”, „dwadzieścia pięć”,
„sto dwadzieścia”, „dwanaście tysięcy”, liczebniki zbiorowe, np. „dwoje”
i „pięciorga”, ułamki, np. „pół”, „połowa”, „ćwierć”, „półtora”, „jedna
trzecia” i „trzy czwarte”, przybliżenia, np. „kilka”, „kilkanaście”,
„kilkadziesiąt” i „kilkaset”, oraz słowa z liczbą w środku, np.
„dwuosobowy”, „trzyetapowy” i „trzykrotnie”. Zmiana wartości daje jeden
alarm, np. „Umowę sporządzono w dwóch egzemplarzach” → „w trzech
egzemplarzach”, „kilku klientów” → „kilkunastu klientów”, „pięć osób” →
„6 osób”.

Sam zapis nie jest zmianą. Skrypt milczy przy „pięć osób” i „5 osób”,
„2 tysiące”, „dwa tysiące”, „2 tys.” i „2000”, „dwie trzecie” i „2/3”,
„trzy razy” i „trzykrotnie”, „kilka” i „parę”, przy innym przypadku, np.
„trzy osoby” i „trzech osób”, oraz po zmianie szyku. Słowa „jeden”, „oba”
i „obie” same nie dają alarmu, bo często pełnią rolę zaimka: „jeden
z wykonawców” i „wykonawca”. Liczebnik przed jednostką czasu, np. „czternaście
dni”, ocenia sygnał `MIARA`.

Skrypt zgłasza też liczby zamienione miejscami. Gdy zdanie zostało takie
samo, a zmieniła się w nim liczba, alarm pojawia się również wtedy, gdy
dawna liczba stoi teraz w innym zdaniu, np. „u dwóch dostawców” i „u trzech
odbiorców” po zamianie liczb. W jednym zdaniu rozpoznaje zamianę także po
zmianie form, np. „pięć krzeseł i dwa stoły” → „dwa krzesła i pięć stołów”.
Zdanie „dwa stoły i pięć krzeseł” nie dostaje alarmu.

Słowa „najwyżej”, „najmniej” i „najwięcej” przed liczbą oraz zakres „od
dwóch do pięciu osób” są granicą (`GRANICA`), tak jak „co najwyżej 2”
i „od 2 do 5”. Granicą jest też samo „od” albo „do” tuż przed liczbą
słownie, tak jak przed cyfrą. Zmiana „do pięciu dni” na „w pięć dni”, „do
dwóch tysięcy złotych” na „dwa tysiące złotych” i „do stu osób” na „od stu
osób” dostaje alarm `GRANICA`. Zapisy „do pięciu dni” i „do 5 dni” znaczą
to samo. Skrypt czyta też „do” na końcu wiersza przed liczbą słownie
w następnym.

Przyimek przy czasowniku albo rzeczowniku granicą nie jest, gdy po liczbie
nie ma jednostki: „zwrócił się do trzech firm”, „doszło do czterech
kradzieży”, „zależy od dwóch czynników”, „należy do dwóch wspólników”, „ma
dostęp do 3 magazynów”. Dotyczy to liczby słownie i cyframi. Wyraz
rządzący stoi tuż przed przyimkiem albo najdalej trzy słowa wcześniej
w tym samym członie zdania, także w poprzednim wierszu akapitu. Lista
takich wyrazów jest zamknięta i krótka. Nie ma na niej „zgłosić”, „wysłać”
ani „wejść”, bo „można zgłosić do trzech osób” jest limitem. Przy
jednostce granica zostaje zawsze, np. „należy do 14 dni odesłać towar”.
Gdy czasownik ma już swój przyimek, drugi jest granicą: „do egzaminu
przystąpiło do trzydziestu osób”.

Słowo „jeden” po „od” albo „do” jest granicą tylko przed jednostką, kwotą
albo procentem: „do jednego miesiąca”, „do jednego kilograma”, „do jednego
złotego”, „do jednego procenta”. Zapisy „do jednego kilograma” i „do 1 kg”
znaczą to samo, a zmiana „do jednego kilograma” na „jeden kilogram” albo
na „od jednego kilograma” dostaje jeden alarm `GRANICA`. Bez jednostki
słowo „jeden” stoi w zwykłych zwrotach, np. „do jednego z nich”, i granicy
nie daje.

Samo „do” przed jednostką czasu w dopełniaczu znaczy „do jednego”: „do
roku”, „do miesiąca”, „do tygodnia”, „do doby”, „do godziny”, „do
kwadransa”, „do minuty”. Zmiana „Gwarancja trwa do roku.” na „Gwarancja
trwa rok.” dostaje alarm `GRANICA`, a „do roku”, „do jednego roku” i „do
1 roku” znaczą to samo. Skrypt czyta taką granicę tylko wtedy, gdy po
jednostce kończy się zdanie albo jego człon, stoi nawias, myślnik, spójnik
albo słowo z krótkiej zamkniętej listy, np. „w”, „na”, „od”, „można”,
„więzienia”, „dziennie” i czasownik na „-my”. Dzięki temu „do roku
szkolnego”, „do roku 2019”, „do godziny policyjnej” i „do miesiąca,
w którym…” zostają nazwą chwili. Granicą nie są też „co do minuty”,
„z dokładnością do godziny”, „rok do roku” ani cel po czasowniku ruchu,
np. „przejdź do tygodnia” i „wróć do roku”. Słowo „od” przed samą
jednostką („od roku”) oznacza początek i granicą nie jest. Skrypt czyta
też „do” i „do jednego” na końcu wiersza przed jednostką w następnym.

Zapisy „1 miesiąca” i „1,5 miesiąca” to miara, tak jak „jednego miesiąca”
i „półtora miesiąca”. To samo dotyczy form „dzień”, „dnia”, „tydzień”,
„tygodnia”, „miesiąc”, „rok” i „roku”: po „1” i po ułamku dziesiętnym są
miarą, np. „1 rok”, „w ciągu 1 dnia” i „1,5 roku”. Liczba całkowita od 2
przed taką formą jest numerem okresu, np. „do 3 miesiąca życia” (zob.
niżej).

Kwotę i procent słownie skrypt czyta jak zapis cyfrowy, z walutą,
jednostką i kolejnością. Zapisy „sto złotych”, „100 złotych”, „100 zł”
i „100 PLN” znaczą to samo. Tak samo „dwanaście tysięcy złotych” i „12 tys.
zł”, „pięćset złotych netto” i „500 zł netto”, „dziesięć procent”, „10 proc.”
i „10%”, „dwa promile” i „2‰” oraz „trzy punkty procentowe”, „3 pkt proc.”
i „3 p.p.”. Alarm `KWOTA` albo `PROCENT` dostają: inna wartość, np. „sto
złotych” → „200 zł”, inna waluta, np. „sto złotych” → „sto euro”, inna
jednostka, np. „dziesięć procent” → „dziesięć promili” albo „dziesięć
punktów procentowych”, oraz kwoty zamienione miejscami, także gdy jedną
zapisano słownie, a drugą cyframi. Zgłoszenie wskazuje samą kwotę, np. „sto
złotych netto”. Para „20 dolarów” i „20 USD” dostaje alarm, bo dolar nie
musi być amerykański. Zapis „pięć złotych medali” skrypt czyta jak kwotę,
więc zmiana liczby daje tu alarm `KWOTA`.

Miarę słownie skrypt też czyta jak zapis cyfrowy, z jednostką
i kolejnością. Zapisy „pięć kilogramów”, „5 kilogramów” i „5 kg” znaczą to
samo. Tak samo „pół litra” i „0,5 l”, „sto dwadzieścia dni” i „120 dni”,
„dwadzieścia gigabajtów” i „20 GB”, „siedem sztuk” i „7 szt.” oraz „dwa
tysiące kilometrów”, „2 tys. km” i „2000 km”. Pełne nazwy skrypt zna dla
jednostek: kg, dag, g, mg, tona, l, ml, szt., GB, MB, kWh, km, m, cm i mm
oraz dla jednostek czasu. Zna też jednostki złożone i techniczne:
powierzchnię i objętość (m², m³, także km, dm, cm i mm; zapisy „m2”, „mkw.”,
„m kw.” i „metr kwadratowy” znaczą to samo co „m²”), prędkość (km/h, m/s),
temperaturę (°C, °F, „stopni Celsjusza”), ha i ar, moc i energię (kW, MW,
MWh, wat), napięcie i natężenie (kV, mV, wolt, mA, amper), dane (TB, kB,
Mb/s, Gb/s, „megabitów na sekundę”), częstotliwość (Hz, kHz, MHz, GHz),
ciśnienie (hPa, bar, mbar) oraz kcal, kalorię i kJ. Zapisy „100 Mb/s” i „100
MB/s” to różne miary: bit i bajt różnią się wielkością litery. Alarm `MIARA`
dostają: inna wartość, np. „pięć
kilogramów” → „sześć kilogramów”, inna jednostka, np. „pięć kilogramów” →
„pięć gramów” albo „trzy metry” → „trzy centymetry”, oraz miary zamienione
miejscami. Zgłoszenie wskazuje samą miarę, np. „pięć kilogramów”. Zapis „7
sztuk” jest miarą, więc zmiana „7 sztuk” na „8 sztuk” daje alarm `MIARA`,
a nie `LICZBA`. Zmiana „7 sztuk” na „7 palet” daje dwa alarmy: `MIARA`
i `LICZBA`. Zapis „pięć sztuk teatralnych” skrypt też czyta jak miarę.
Jednostki tej listy skrypt czyta też w celowniku liczby mnogiej: „większe
lub równe 5 barom” i „co najmniej 5 barów”, „odpowiada 3 kilogramom” i „3 kg”, „20
metrom kwadratowym” i „20 m²” oraz „3 łyżkom” i „3 łyżki” znaczą to samo,
a „3 kilogramom” → „3 gramom” dostaje alarm `MIARA`. Przymiotnik przed
liczbą z jednostką w celowniku („równe”) rządzi przypadkiem i nie należy
do miary. Kwotę w celowniku skrypt czyta tak samo: „odpowiada 5 złotym”
i „5 zł”, „20 dolarom” i „20 dolarów” znaczą to samo, a „5 złotym” → „5
dolarom” dostaje alarm `KWOTA`.

Skrypt zna też miary kuchenne i dawki: łyżkę, łyżeczkę, szklankę, kroplę,
tabletkę i kapsułkę. Zmiana „3 łyżki” na „3 łyżeczki” albo „2 tabletki” na
„2 kapsułki” daje alarm `MIARA`.

Po „1” skrypt czyta jednostkę także w miejscowniku i narzędniku liczby
pojedynczej: „po 1 kilometrze” i „po 1 km”, „po 1 minucie” i „po 1 min”
oraz „po 1 tabletce” i „po jednej tabletce” znaczą to samo, a „po 1
kilometrze” → „po 1 metrze”, „po 1 łyżce” → „po 1 łyżeczce”, „z 1 godziną
zapasu” → „z 1 minutą zapasu” i „na 1 gigabajcie” → „na 1 megabajcie”
dostają alarm `MIARA`.

Miarę czyta także wtedy, gdy przy liczbie stoi przymiotnik, np. „5 pełnych
litrów”, „pięć pełnych litrów”, „30 kolejnych dni”, „kolejne 30 dni”, „całe
trzy dni” i „3 czubate łyżki”. Lista przymiotników jest zamknięta: pełny,
cały, dodatkowy, kolejny, następny, pierwszy, ostatni, najbliższy, okrągły,
dobry, ładny, marny, bity, równy, czubaty, kopiasty, długi, krótki i płaski. Przymiotnik należy do
miary. Zapisy „5 pełnych litrów”, „pięć pełnych litrów” i „pełne 5 litrów”
znaczą to samo. Alarm `MIARA` dostają: inna jednostka, np. „5 pełnych
litrów” → „5 pełnych mililitrów”, inny przymiotnik, np. „2 płaskie łyżki” →
„2 czubate łyżki”, oraz dodany albo usunięty przymiotnik, np. „10
dodatkowych dni” → „10 dni”. Przy ostatniej zmianie sprawdź, czy dni nadal
dochodzą do wcześniejszego okresu. Przy przymiotniku spoza listy, np. „30
słonecznych dni”, skrypt czyta samą liczbę, więc zmianę jednostki sprawdź
ręcznie.
Po „przez” i „w ciągu” skrypt czyta też okres bez liczby: „przez ostatni rok”
to jeden rok z przymiotnikiem „ostatni”, więc „w ciągu ostatniego roku” i
„przez ostatnie 12 miesięcy” przechodzą bez zgłoszenia, a „przez kolejny rok”
i „przez ostatni miesiąc” dostają alarm `MIARA`.
Przymiotnik stoi też przed ułamkiem i liczbą z połową: „przez ostatnie 2,5
roku”, „przez ostatnie dwa i pół roku” i „przez ostatnie 30 miesięcy” to ta
sama miara, a „kolejne 2,5 roku” i samo „2,5 roku” dostają alarm `MIARA`.
W nagłówku „Etap 2 Kolejne lata” liczba jest numerem, bo przymiotnik po
liczbie zaczyna się wielką literą.

Liczebnik nieokreślony przed jednostką skrypt czyta razem z nią: „kilka
kilogramów”, „kilkanaście dni”, „kilkadziesiąt litrów”, „kilkaset gramów”
i „parę dni”. Alarm `MIARA` dostają: inna jednostka, np. „kilka kilogramów”
→ „kilka gramów” albo „kilka dni” → „kilka tygodni”, inny rząd wielkości,
np. „kilka dni” → „kilkanaście dni”, oraz liczba wstawiona zamiast
przybliżenia, np. „kilka dni” → „5 dni”. Zapisy „kilka kilogramów” i „kilka
kg” oraz „kilka dni” i „parę dni” znaczą to samo. Tak samo skrypt czyta
kwotę i procent: „kilka tysięcy złotych” → „kilka tysięcy euro” daje alarm
`KWOTA`, a „kilka procent” → „kilkanaście procent” alarm `PROCENT`. Miara po
słowie „kilka” nie daje wskazówki o szyku, więc przestawienie „kilku dni”
względem terminu albo warunku nie daje alarmu `KOLEJNOSC`. Miary z cyframi
skrypt porównuje według reguły z punktu „Szyk w jednym członie zdania”.

Skrypt czyta też liczebniki porządkowe, np. „drugi”, „trzeciego”,
„dwudziesta pierwsza”, „sto piąty” i „dwa tysiące dwudziestego piątego”,
oraz liczby rzymskie od II do XXXIX. Zmiana numeru daje alarm `LICZBA`, np.
„drugi wspólnik” → „trzeci wspólnik”, „na trzecim piętrze” → „na czwartym
piętrze”, „XXI wiek” → „XX wiek”, „Etap I” → „Etap II”. Ten sam numer
w innym zapisie nie jest zmianą: „drugi kwartał”, „II kwartał” i „2.
kwartał”, „trzeci etap” i „etap 3”, „sto pierwszy uczestnik” i „101.
uczestnik”, „w roku dwa tysiące dwudziestym piątym” i „w 2025 roku”. Cyfra
zastępuje liczebnik porządkowy tylko przy tym samym słowie: po usunięciu
zdania „w drugim kwartale” dopisane „2 osoby” nadal dostaje alarm.

Numer okresu skrypt czyta razem z nazwą okresu. Okresem jest dzień,
tydzień, miesiąc, kwartał, półrocze i rok. Zapisy „3 roku”, „3. roku”,
„III roku” i „trzeciego roku” znaczą to samo, więc pary „do 3 roku życia”
i „do trzeciego roku życia”, „do 10 dnia miesiąca” i „do dziesiątego dnia
miesiąca”, „w 12 tygodniu ciąży” i „w XII tygodniu ciąży”, „na V roku”
i „na piątym roku” przechodzą bez alarmu. Zmiana numeru albo okresu
dostaje jeden alarm `LICZBA`: „do 3 roku życia” → „do 4 roku życia”, „do
3 roku życia” → „do 3 miesiąca życia”, „w pierwszym kwartale” → „w
pierwszym półroczu”. Do numeru dnia należy słowo „roboczy” albo
„kalendarzowy”: „w 3 dniu roboczym” → „w 3 dniu kalendarzowym” też
dostaje alarm `LICZBA`. Skrypt czyta numer okresu także przez koniec
wiersza i w wyróżnieniu, np. „do **10 dnia** miesiąca”.

Numer od 100 skrypt czyta przed dniem, tygodniem i miesiącem, np. „w 100
dniu wojny” i „w setnym dniu wojny”. Liczba od 100 przed „rok” i „roku”
to rok kalendarzowy i zostaje zwykłą liczbą: „w 2019 roku”, „w 2019 r.”,
„w roku 2019” i „w 2019” znaczą to samo, a „w 2019 roku” → „w 2020 roku”
dostaje alarm `LICZBA`.

Liczba „1” przed okresem jest zwykle miarą („1 rok”, „1 dnia”), także
w miejscowniku, narzędniku i celowniku („po 1 dniu”, „przed 1 tygodniem”,
„odpowiada 1 dniowi”). Numerem jest w zapisach „w 1 roku” i „na 1 roku”,
w miejscowniku po „w” i „na” („w 1 dniu”, „w 1 tygodniu”) oraz przed
słowem, które nazywa okres liczony numerami: „życia”, „studiów”, „nauki”, „ciąży”, „miesiąca”,
„kwartału”, „roku”, nazwą miesiąca („1 tygodnia stycznia”) oraz „każdego”,
„danego”, „następnego”, „kolejnego” i „bieżącego”. Dzięki temu „pierwszego
dnia miesiąca” i „1 dnia miesiąca” znaczą to samo.

Słowa „pierwszy” i „drugi” przed okresem też są numerem, ale samo ich
zniknięcie nie daje alarmu: „Pierwszy dzień urlopu był udany.” wobec
„Początek urlopu był udany.” i „Drugiego dnia wrócił.” wobec „Nazajutrz
wrócił.”. Alarm `LICZBA` pojawia się, gdy druga wersja ma inny numer
okresu, np. „w pierwszym kwartale” → „w II kwartale” albo „w pierwszym
roku działalności” → „w pierwszym miesiącu działalności”.

Numer okresu i zwykła liczba, które zamieniły się miejscami, to zmiana
szyku, a nie dwóch liczb: „W 2024 roku, w 3 kwartale” wobec „W 3 kwartale
2024 r.” przechodzi bez alarmu.
Numery okresu i zwykłe liczby skrypt porównuje osobno. Gdy numery okresu
są zgodne, zgłasza tylko różnice zwykłych liczb, i odwrotnie.

Dzień miesiąca słownie skrypt czyta jak datę, a godzinę słownie jak godzinę.
Pary „piątego maja” i „5 maja”, „do piętnastego marca 2027” i „do
15.03.2027”, „o godzinie dziewiątej” i „o 9:00”, „o siódmej trzydzieści”
i „o 7:30”, „o czwartej po południu” i „o 16:00” oraz „od ósmej do
szesnastej” i „od 8:00 do 16:00” przechodzą bez alarmu. Zmiana „piątego
maja” na „szóstego maja” albo „6 maja” daje alarm `DATA`, a „o ósmej” na
„o 9:00” alarm `GODZINA`.

Słowa „pierwszy” i „drugi” stoją w wielu zwykłych zwrotach, więc same nie
dają alarmu: „po raz pierwszy”, „z drugiej strony”, „pierwsza pomoc”. Alarm
daje dopiero zmiana numeru w tym samym zdaniu, np. „pierwszy etap” → „drugi
etap”. Skrypt pomija też „po pierwsze”, „po drugie”, „osoby trzecie”,
„państwa trzecie” i podobne zwroty oraz pojedynczą literę „I”, „V” albo „X”,
która nie stoi między dwoma wyrazami. Odwołanie do pozycji wykazu, np.
„pierwsza pozycja z powyższej listy”, sprawdza osobny sygnał
`ZAKRES-WYLICZENIA`.

Ograniczenia liczebników porządkowych: zwrot stały z numerem od trzech
wzwyż, np. „piąte koło u wozu”, dostaje alarm `LICZBA`, gdy zniknie
w redakcji. Numer jednostki redakcyjnej słownie i cyframi, np. „z punktem
trzecim regulaminu” i „z punktem 3 regulaminu”, dostaje alarm `ODWOLANIE`.
Godziny „wpół do ósmej”, „kwadrans po ósmej” i „za pięć ósma” skrypt czyta jako
7:30, 8:15 i 7:55, ale nie przelicza „pół godziny po ósmej” ani „trzy kwadranse
na ósmą”. Znak minus, słowo „minus”, „5 stopni mrozu” i „5 stopni poniżej zera”
skrypt czyta tak samo, więc utrata minusa daje alarm. Wyjątkiem jest liczba
nieokreślona: „kilka stopni mrozu” → „kilka stopni” przejdzie bez sygnału.
Roku słownie w pełnej dacie skrypt nie łączy z datą: „piątego maja
dwa tysiące dwudziestego szóstego roku” i „5 maja 2026 roku” dostają alarmy
`LICZBA` i `DATA`. Liczby rzymskiej na początku
wiersza przed kropką, np. „II. Postanowienia”, skrypt nie czyta. Nie czyta
też liczb rzymskich od XL wzwyż, zapisu „XXX” ani liczby wewnątrz
oznaczenia, np. „DK/IV/25”. W komórce tabeli „piątego maja” i „5 maja” to
nadal różne zapisy i dostają alarm `KOMORKA-TABELI`.

Ograniczenia numeru okresu: „1” przed okresem bez słowa z listy skrypt
czyta jako miarę, więc „1 dnia urlopu” wobec „pierwszego dnia urlopu”
dostaje alarm `MIARA`, a „1 rok” wobec „1. rok” w wykazie alarmy `MIARA`
i `LICZBA`. Zmiana słowa po okresie, np. „do 10 dnia miesiąca” → „do 10
dnia kwartału”, dostaje alarm `PRZECIWIENSTWO`. Litery „I” na początku zdania
przed „rok”, „dzień”, „tydzień” i „miesiąc” skrypt nie czyta jako numeru
(„I rok później…”), więc „I rok studiów jest trudny.” wobec „1 rok
studiów jest trudny.” dostaje alarm `LICZBA`; „I kwartał” i „I półrocze”
czyta zawsze. Samego „X” przed „rok”, „dzień”, „tydzień” i „miesiąc” też
nie czyta, bo częściej zastępuje nazwę („pan X rok temu wyjechał”).
Okresu pisanego wielką literą po liczbie („3 Roku”) i numeru w komórce
tabeli skrypt nie zrównuje: „3 rok” i „3. rok” w komórce dostają alarm
`KOMORKA-TABELI`. Liczebnik porządkowy w wyróżnieniu przed okresem, np.
„do **dziesiątego** dnia miesiąca” wobec „do 10 dnia miesiąca”, dostaje
alarmy `LICZBA` i `GRANICA`. Zapis „2,5 roku” wobec „dwa i pół roku” i „3,5 godziny”
wobec „trzy i pół godziny” przechodzą bez zgłoszenia, tak samo „2½ roku”
wobec „2,5 roku” i „½ szklanki” wobec „pół szklanki”. „1/2 roku” wobec
„pół roku”, „2 ½ kg” ze spacją i „⅓” wobec „0,33” dostają alarm.

Jednostki czasu skrypt czyta jako miarę także w miejscowniku, narzędniku
i celowniku liczby mnogiej: „dniach”, „dniami”, „dniom”, „tygodniach”,
„tygodniami”, „tygodniom”, „miesiącach”, „miesiącami”, „miesiącom”,
„latach”, „latami”, „laty”, „latom”, „dobach”, „dobami”, „dobom”,
„kwadransach”, „kwadransami” i „kwadransom”; „odpowiada 3 latom” i „to 3
lata” znaczą to samo. Alarm `MIARA` dostają: inna jednostka, np.
„po 5 dniach” → „po 5 tygodniach”, „po dwóch latach” → „po dwóch
miesiącach” i „przed 5 dniami” → „przed 5 tygodniami”, oraz inny rodzaj
dnia, np. „po 5 dniach roboczych” → „po 5 dniach kalendarzowych”. Ta sama
miara w innym przypadku albo zapisie nie jest zmianą: „po 5 dniach”, „po
pięciu dniach” i „po upływie 5 dni”, „po 24 miesiącach” i „po 2 latach”,
„po 14 dniach” i „po dwóch tygodniach”, „po 1,5 dniach” i „po półtora
dnia”. Tak samo skrypt czyta „1” z jednostką w liczbie pojedynczej:
„po 1 dniu” → „po 1 tygodniu”, „przed 1 dniem” → „przed 1 tygodniem”
i „z 1 rokiem opóźnienia” → „z 1 miesiącem opóźnienia” dostają alarm
`MIARA`, a „po 1 dniu” i „po upływie 1 dnia” znaczą to samo. Przymiotnik z zamkniętej listy
należy do miary jak przy dopełniaczu: „po 3 pełnych latach”, „w ostatnich
3 latach” i „w ostatnich trzech latach”. Skrypt czyta też „po kilku
dniach” → „po kilku tygodniach”.

Przy mierze czasu skrypt porównuje też związek czasu. Zwroty „po 5
dniach”, „po upływie 5 dni”, „po okresie 5 dni”, „z upływem 5 dni” i „za
5 dni” mówią, że coś nastąpi po okresie. Zwroty „w ciągu 5 dni”, „w
przeciągu 5 dni”, „w terminie 5 dni”, „w okresie 5 dni”, „w czasie 5 dni”,
„na przestrzeni 5 dni”, „przed upływem 5 dni” i „w 5 dni” mówią, że
nastąpi przed jego końcem. Zamiana zwrotu z jednej grupy na zwrot z
drugiej dostaje alarm `RELACJA-CZASU`, np. „Odpowiemy po 5 dniach.” →
„Odpowiemy w ciągu 5 dni.” i „Projekt wykonamy w 3 dni.” → „Projekt
wykonamy po 3 dniach.”. Zamiana w obrębie grupy nie jest zmianą. Okres
skrypt przelicza, więc „po upływie 14 dni” → „w ciągu dwóch tygodni” i „po
24 miesiącach” → „w ciągu 2 lat” też dostają alarm. Między zwrotem
a miarą może stać słowo przybliżenia, np. „około”, „ponad”, „niespełna”,
„prawie”, „blisko”, „zaledwie”, „co najmniej”, „minimum” i „więcej niż”.
Zwrot na końcu wiersza skrypt łączy z okresem z następnego wiersza.
Sam przyimek „po” wymaga miejscownika, a „w” i „za” biernika, dlatego
„po 5 dni urlopu” i „w 3 dniu szkolenia” nie są związkiem czasu.

Zwroty „przez 5 dni” i „przez okres 5 dni” mówią, że coś trwa cały
okres. Zamiana na zwrot z grupy „po” dostaje alarm `RELACJA-CZASU`, np.
„Lek stosuj przez 30 dni.” → „Lek stosuj po 30 dniach.” i „Dane
przetwarzamy przez okres 3 lat.” → „Dane przetwarzamy po upływie 3 lat.”.
Zamianę „przez 30 dni” na „w ciągu 30 dni” albo „w terminie 30 dni”
skrypt zgłasza tylko wtedy, gdy w tym samym członie zdania po obu
stronach jest czynność, która trwa: stosować, zażywać, łykać,
przechowywać, trzymać, gotować, nosić albo „przyjmować” z lekiem,
np. „Lek stosuj przez 30 dni.” → „Lek stosuj w ciągu 30 dni.”. Przeczenie,
„bez”, zgoda („można”, „wolno”) i warunki sprzedaży („rabat”, „cena”)
wyłączają ten alarm, bo tam oba zwroty bywają tym samym terminem.
Pozostałe pary, np. „Ofertę można złożyć przez 30 dni.” → „Ofertę można
złożyć w ciągu 30 dni.”, sprawdź samodzielnie. Samo „przez” przy czasie trwania
można pominąć: „Gotuj przez 20 minut.” i „Gotuj 20 minut.” znaczą to samo.

Związek czasu skrypt czyta też przy okresie bez liczby, czyli przy samej
jednostce: dzień, tydzień, miesiąc, rok, kwartał, półrocze, godzina,
minuta, sekunda, doba i kwadrans. „Po roku”, „po upływie roku” i „za
godzinę” należą do grupy „po”, „w ciągu tygodnia”, „w terminie miesiąca”,
„przed upływem roku” i „w tydzień” do grupy „przed końcem”, a „przez
rok” znaczy cały okres. Alarm `RELACJA-CZASU` dostają np. „Reklamację złóż
w ciągu roku.” → „Reklamację złóż po roku.”, „Zadzwoń za godzinę.” →
„Zadzwoń w ciągu godziny.” i „Przez rok płacisz mniej.” → „Po roku
płacisz mniej.”. Tak samo skrypt czyta „pół” i „półtora” po „przez”, „w”
i „za”: „Za pół roku wracam.” → „W pół roku wracam.”. Zamiana samej
jednostki dostaje alarm `MIARA`, np. „Wróć po tygodniu.” → „Wróć po
miesiącu.”. Gdy zmienia się i jednostka, i związek („Wróć po tygodniu.”
→ „Wróć w ciągu miesiąca.”), skrypt zgłasza samą `MIARA`.

Samo „w” z okresem, po którym stoi „po” ze zdarzeniem, znaczy „po
okresie”: „W 5 dni po operacji wrócił do pracy.” i „Po 5 dniach od
operacji wrócił do pracy.” to ten sam sens.

Okresem nie jest nazwana chwila („po roku 2020”, „po dniu 15 maja”, „po
godzinie szesnastej”, „po I kwartale”), zwrot stały („rok po roku”,
„dzień w dzień”), częstość („raz w roku”, „3 razy po pół godziny”) ani
stawka („300 zł za dzień”). Zamiana „po godzinie 16” na „przed godziną
16” dostaje alarm jak dotąd. Okres bez liczby i z liczbą skrypt uznaje za
ten sam, gdy zgadza się długość, związek czasu i reszta zdania: „Wróć po
tygodniu.” → „Wróć po 7 dniach.” i „po roku” → „po 12 miesiącach” nie
dostają alarmu. Miesiąc i 30 dni, rok i 365 dni, dzień i 24 godziny oraz
„w ciągu kwartału” i „w ciągu 3 miesięcy” dostają alarm `MIARA`. Alarm
dostaje też okres bez liczby, który zniknął: „Zapłać w ciągu tygodnia.” →
„Zapłać.”.

Różnicę czasu skrypt też czyta jako miarę: „spóźnił się o godzinę”,
„termin przesunięto o tydzień”, „o godzinę wcześniej” i „dzień później”.
Okres po „o” liczy do dwóch wyrazów po czasowniku albo przymiotniku
zmiany w każdej formie, także w trybie rozkazującym („przesuń”, „skróć”,
„spóźń się”). „Spóźnił się o godzinę” → „o minutę” dostaje alarm `MIARA`,
a „Przesuń spotkanie o godzinę.” → „Przesuń spotkanie o 60 minut.”
przechodzi bez zgłoszenia. „Prosił o godzinę” i „chodzi o dzień” nie
podają różnicy czasu.
Taką parę oceń samodzielnie.

„Przed 5 dniami”, „przed dwoma tygodniami”, „przed rokiem”, „przed laty”
i „przed chwilą” skrypt czyta jak „5 dni temu”, „dwa tygodnie temu”, „rok
temu”, „lata temu” i „chwilę temu”. Zamiana takiego zwrotu na „po 5
dniach” albo „w ciągu 5 dni” dostaje jeden alarm `TERMIN`.
Samo słowo „temu” nie wyznacza kolejności, więc „Rok temu kupiliśmy 3
maszyny.” → „3 maszyny kupiliśmy rok temu.” nie dostaje alarmu
`KOLEJNOSC`.

Ograniczenia tych form. „Po 30 dniach” i „za 30 dni” skrypt traktuje
jednakowo, choć liczą czas od innej chwili. Zwroty z „najpóźniej”,
„najdalej”, „maksymalnie”, „najwyżej”, „nie później niż” i „nie dłużej
niż” przed przyimkiem skrypt pomija, bo „najpóźniej po 5 dniach” znaczy
prawie to samo co „w ciągu 5 dni”. Przy okresie para z „najpóźniej”,
„maksymalnie” albo „nie później niż” dostaje alarm `GRANICA`, a para z „najdalej” albo
„najwyżej” przechodzi bez zgłoszenia.

Skrypt porównuje też przyimek przed nazwaną chwilą: dniem tygodnia,
miesiącem, datą, godziną, rokiem, porą dnia, weekendem, świętami,
wakacjami, feriami oraz końcem, początkiem i połową okresu. „Odpowiedz do
piątku.” → „Odpowiedz po piątku.”, „Zapłać do wtorku.” → „Zapłać we
wtorek.” i „Umowy zawarte przed 2020 r.” → „Umowy zawarte w 2020 r.”
dostają alarm `RELACJA-CZASU`. Przy dacie i godzinie zapisanej cyframi
„od” i „do” zgłasza `GRANICA`, także po słowie „dnia”: „Wniosek złóż do
dnia 15 maja.” → „Wniosek złóż po 15 maja.”

Granicą jest też „do dziś”, „od dziś”, „dotąd” i „odtąd”: „Zapłać do dziś.” → „Zapłać
dziś.” i „Dotąd sklep był czynny.” → „Odtąd sklep był czynny.” dają `GRANICA`.

Ten sam termin w innym zapisie nie dostaje alarmu. Skrypt czyta razem
stronę granicy i dzień albo godzinę, więc równe są „do dnia 15 maja”, „do
15 maja” i „najpóźniej 15 maja”, „do piątku” i „najpóźniej w piątek”, „do
godz. 16” i „do 16:00”, „od 1 maja do 31 maja” i „1–31 maja”, „do końca
maja” i „do 31 maja”. „Nabór kończy się 15 maja.” i „Nabór trwa do 15
maja.” też są równe, ale „Zakończ prace 15 maja.” i „Zakończ prace do 15
maja.” już nie. Gdy terminy dwóch osób zamienią się miejscami, alarm
zostaje. „4–6 maja” → „4 i 6 maja” dostaje alarm `ZAKRES`.

Ten sam przedział liczb też nie dostaje alarmu: „od trzech do pięciu dni”
i „3–5 dni”, „klasy od I do III” i „klasy 1–3”, „strony 12, 13 i 14”
i „strony 12–14”. Wyliczenie samych krańców dostaje alarm `ZAKRES`: „strony
12–15” → „strony 12 i 15”. Sprawdź wtedy, czy liczby ze środka wypadły celowo.

Miesiąc i porę roku bez numeru dnia zgłasza `TERMIN`: „do końca maja” → „do
końca czerwca”, „raport za maj” → „raport za czerwiec”, „majowy” →
„czerwcowy”, „latem” → „zimą”. Część miesiąca to inny termin niż cały
miesiąc („do końca maja” → „do maja”). Wyliczenie i zakres to ta sama lista
miesięcy, więc „od marca do maja” i „w marcu, kwietniu i maju” są równe.

Miesiąc zapisany liczbą skrypt łączy z nazwą, gdy obok stoi rok: „15 III 2026
r.”, „15 marca 2026 r.” i „15.03.2026 r.” to ta sama data, a „za III 2026 r.”,
„za 03.2026 r.” i „za marzec 2026 r.” to ten sam miesiąc. „II kwartał 2026 r.”,
„tom II 2026 r.” i „faktura 03/2026” to numery. Daty bez roku („15 III” i „15
marca”) skrypt nie łączy i zgłasza alarm mimo tego samego dnia.

Porę dnia też zgłasza `TERMIN`: „rano” → „w nocy”, „zmiana dzienna” → „zmiana
nocna”, „rano i wieczorem” → „rano i w południe”. Kolejność i forma nie mają
znaczenia, więc „co rano” i „każdego ranka” oraz „do południa” i „przed
południem” są równe. Zbędny alarm mogą dać dwa człony zamienione miejscami w całości („rano biega, a wieczorem
czyta” i „wieczorem czyta, a rano biega”).

Pora przy godzinie należy do godziny: „o 8 wieczorem”, „o ósmej wieczorem”
i „o 20.00” to ten sam termin, a „o 3 w nocy” → „o 3 po południu” daje alarm
`GODZINA`. „Od północy do 4 rano” i „od 0.00 do 4.00” oraz „do południa” i „do
12.00” też są równe. Godzinę z samą liczbą, np. „koło 8”, skrypt łączy tylko
z takim samym zapisem, bo może to być numer. „Od 8 do 10 wieczorem” czyta jako
20.00–22.00. Jeśli autor miał na myśli 8 rano, poproś o dopisanie pory.

„W” przy czasowniku końca znaczy „do”, a przy czasowniku początku „od”,
dlatego „Termin mija w piątek.” i „Termin trwa do piątku.” nie dostają
alarmu. Przerwa „do poniedziałku” to ten sam termin co otwarcie „od
poniedziałku”. Rok po „stosuje się do” też jest granicą. Po innych
czasownikach skrypt pomija „do” z rokiem, bo „Dane odnoszą się do 2024 r.”
wskazuje temat. „Zadzwoń do 15.” → „Zadzwoń po 15.” dostaje alarm `GRANICA`,
choć „do 15” może tu znaczyć numer. Takie pary sprawdź samodzielnie.
Skrót „ok.” między przyimkiem a miarą nie jest czytany. Dopisanie albo
usunięcie zwrotu przy samej mierze, np. „Kontrola trwa 3 dni.” → „Kontrola
trwa po 3 dniach.”, przechodzi bez zgłoszenia. Gdy dokument ma
dwa różne związki tego samego okresu i redakcja zamieni je miejscami, np.
„Odpowiemy po 5 dniach, a zwrot w ciągu 5 dni.” → „Odpowiemy w ciągu 5
dni, a zwrot po 5 dniach.”, zmiana przechodzi bez zgłoszenia. „Po
12 miesiącach” wobec „po roku” albo „po upływie roku” i „po 1 tygodniu”
wobec „po tygodniu” dostają alarm `MIARA`, a „w ciągu tygodnia” → „po
upływie tygodnia” alarm `RELACJA-CZASU`. Zapisy „po 1 dniu”, „po jednym
dniu” i „po upływie 1 dnia” oraz „po 2,5 latach” i „po dwóch i pół roku”
przechodzą bez zgłoszenia.
Kwartałów i półroczy jako miary skrypt nie czyta w żadnym przypadku: „po
3 kwartałach” → „po 3 półroczach” i „w ciągu 3 kwartałów” → „w ciągu 3
półroczy” przechodzą bez zgłoszenia, tak samo jak zmiana związku czasu przy
kwartałach. Te miejsca sprawdź ręcznie.
Miara przestawiona względem innej miary przy tym samym czasowniku, np. „Po
kilku dniach wyślemy 2 kg próbek” → „2 kg próbek wyślemy po kilku dniach”,
dostaje alarm `MIARA`.

Ograniczenia granicy przed liczbą, takie same dla słów i cyfr: zwykłe
„od” przy czasie i „do” przy ruchu dostają alarm `GRANICA`, gdy znikną
w redakcji, np. „Od trzech lat prowadzimy sklep.” → „Prowadzimy sklep trzy
lata.” i „Raport trafił do czterech działów.” → „Raport otrzymały cztery
działy.”. Wyrazu rządzącego po liczbie skrypt nie widzi: „Do dwóch ekspertów zwróciliśmy się wczoraj.” jest dla
niego granicą. W komórce
tabeli „do pięciu dni” i „do 5 dni” to nadal różne zapisy i dostają alarm
`KOMORKA-TABELI`.

Ograniczenia granicy przed samą jednostką: przed czasownikiem w trzeciej
osobie skrypt jej nie czyta, np. „Urlop do roku przysługuje każdemu.”.
Zmiana „do roku” na „od roku” dostaje trzy alarmy: `RELACJA-CZASU`,
`GRANICA` i `MIARA`. Gdy po usunięciu „do” zostaje sama jednostka po
czasowniku innym niż „trwać”, np. „Kara wynosi rok.”, obok alarmu
`GRANICA` pojawia się `MIARA`. Dwie granice zamienione miejscami razem
z podmiotami, np. „naprawa do tygodnia, a wymiana do miesiąca”, dostają
alarmy `MIARA`, tak jak przy liczbach. Szyk „do lat 3” wobec „do 3 lat”
nie daje sygnału, ale dekada („do lat 90.”), zakres („od lat 3 do lat 6”)
i ułamek („do lat 3,5”) dostają alarm `GRANICA`, podobnie jak zapis „do
roku 2019” albo „od roku 2019” wobec „do 2019 roku” i „od 2019 roku”. Skrót jednej litery po liczbie, np.
„2 t”, nie jest czytany jako jednostka.

Pozostałe ograniczenia: pojedynczej
litery po liczebniku, np. „pięć m”, skrypt nie czyta jako jednostki. Skrótu
„t” po liczbie też nie, bo tak samo wygląda początek skrótu „t.j.”. Para
„pięć ton” i „5 t” dostaje więc alarm. Samych liter „W”, „V” i „A” po
liczbie skrypt nie czyta jako wata, wolta i ampera, bo tak samo wygląda
przyimek na początku zdania i oznaczenie wariantu. Zmiana „60 W” na „60 V”
przechodzi więc bez alarmu, a „sześćdziesiąt watów” wobec „60 W” dostaje
alarm. Zmianę przedrostka skrypt widzi: „60 W” → „60 kW”, „16 A” → „16 mA”.
Skrót „kw.” przed rokiem, np. „2 kw. 2026”, to kwartał, a nie kilowat.
Słowa „wiele” skrypt nie czyta jako liczby, więc zmiana „wiele godzin” na
„wiele dni” przechodzi bez alarmu.
Zapisy „8 stopni” i „8°C” to dla skryptu różne miary. Dwie miary albo dwie kwoty
przestawione w zdaniu razem z rzeczownikami, np. „5 kg jabłek i 2 l mleka”
→ „2 l mleka i 5 kg jabłek”, dostają alarm, choć sens się nie zmienił.
Kwoty złożonej, np. „5 złotych i 50 groszy” wobec „5,50 zł”, skrypt
nie przelicza. Groszy po słowie „kilka” nie czyta
jako kwoty, więc „kilka złotych” → „kilka groszy” daje dwa alarmy: `LICZBA`
i `KWOTA`. Gdy zamieniono liczby bez waluty i procentu
i jednocześnie jedną zapisano cyframi albo przebudowano zdanie, alarmu może
nie być. Słów „para” i „setki” skrypt nie czyta jako liczb.

### Przybliżenia i słowa „zaledwie”, „dopiero”

„Prawie 500 zł”, „około 500 zł” i „ponad 500 zł” to trzy różne informacje.
Skrypt porównuje takie słowa, gdy stoją przy liczbie, mierze, kwocie albo
okresie bez liczby („prawie godzinę”). Dzieli je na grupy:

| Sygnał | Znaczenie | Słowa |
|---|---|---|
| GRANICA | trochę mniej | prawie, niemal, nieomal, niespełna, bez mała, niecały, blisko |
| GRANICA | więcej | ponad, powyżej, więcej niż, przeszło, z górą |
| GRANICA | mniej lub więcej | około, ok., circa, mniej więcej, w przybliżeniu, jakieś, koło, rzędu |
| GRANICA | aż tyle | nawet |
| WARUNEK | tylko tyle | zaledwie, ledwie, ledwo, raptem |
| WARUNEK | nie wcześniej, nie więcej | dopiero |

Alarm pojawia się, gdy słowo zniknie, zostanie dopisane albo przejdzie do innej
grupy, np. „niecałe 30 zł” → „ponad 30 zł”. Zamiana w obrębie grupy nie jest
zmianą. „Zaledwie” i „tylko” raport pokazuje jako możliwą parafrazę. Gdy słowo
przechodzi do innej wartości, pojawia się `KOLEJNOSC`, np. „Dopiero po 5 dniach
zapłacisz 100 zł.” → „Po 5 dniach zapłacisz dopiero 100 zł.”.

„Prawie” i „niemal” liczą się też przy słowach „wszyscy”, „każdy”, „nigdy”,
„nikt”, „cały” i „codziennie”. „Dopiero” liczy się także przy dniu tygodnia,
miesiącu i słowach „dziś”, „jutro” oraz „wczoraj”.

Te same wyrazy w innym znaczeniu skrypt pomija: „blisko 2 szkół”, „koło
ratunkowe”, „szkolenie przeszło 30 osób”, „z rzędu 5 meczów”.

Stopień cechy i czynności skrypt porównuje osobno. „Prawie”, „niemal”, „omal
nie”, „o mało nie”, „praktycznie”, „w zasadzie” i „ledwo” dają `GRANICA`:
„prawie gotowy” → „gotowy”, „omal nie spadł” → „spadł”. „Częściowo”, „nie w pełni”
i „nie całkiem” dają `ZAKRES`: „częściowo zamknięta” → „zamknięta”. „Prawie” →
„praktycznie”, „nie w pełni sprawny” → „częściowo sprawny” i „częściowo
zamknięta ulica” → „zamknięta część ulicy” znaczą dla skryptu to samo. Nie usuwaj
takich słów jako ozdobnika: pytaj autora, czy rzecz jest skończona.
„Każdy” i „wszyscy” oraz „część” i „niektórzy” raport podaje jako możliwą
parafrazę, a przy liczbie jako `ZAKRES`: ustal, czy kwota jest na osobę, czy łączna.

Przyczynę i skutek skrypt porównuje według roli członu, a nie jego miejsca. „X, bo
Y”, „Ponieważ Y, X” i „Y, więc X” znaczą to samo. „X, więc Y” albo „Y, bo X” zamiast
„X, bo Y” daje `PRZYCZYNA`, tak jak „bo” → „i”, „a” lub „zanim” oraz „i” → „więc”.
Nie dodawaj związku przyczynowego, którego źródło nie podaje. Skrypt pomija zdania
z dwoma takimi spójnikami, „bo” łączące dwa osobne zdania i przyczynę usuniętą
w całości: te miejsca porównaj samodzielnie.

Kolejność dwóch czynności skrypt odczytuje z „zanim”, „przed”, „po”, „aż”,
„najpierw” i „potem”. „Zapłać po odebraniu towaru” i „Najpierw odbierz towar,
potem zapłać” znaczą to samo, a „Odbierz towar po zapłaceniu” daje `RELACJA-CZASU`.
Przy synonimach czynności ustal kolejność samodzielnie. Strona bierna i czynna
przechodzą bez alarmu, gdy wykonawca jest ten sam: „Klient został oszukany przez
sprzedawcę” i „Sprzedawca oszukał klienta”. Odwrócenie ról daje `ROLE`. Krotność
skrypt porównuje jako wielkość: „podwoiły się” i „wzrosły dwukrotnie” oraz
„o połowę” i „o 50%” to ten sam zapis, a „o ćwierć” → „do ćwierci” daje `LICZBA`.

Ograniczenie. Skrypt nie odróżnia „niespełna” od „blisko”, choć „blisko 500 zł”
bywa używane także o kwocie trochę większej. Takie pary porównaj samodzielnie.

### Dni tygodnia, częstotliwość i domysł

| Sygnał | Co się zmieniło | Przykład |
|---|---|---|
| TERMIN | dzień tygodnia albo „zwykle w ten dzień” i „w ten jeden dzień” | „w poniedziałki” → „we wtorki”, „w poniedziałki” → „w poniedziałek” |
| TERMIN | miesiąc albo pora roku bez numeru dnia | „za maj” → „za czerwiec”, „do końca maja” → „do maja” |
| TERMIN | pora dnia albo dzień przy porze | „rano” → „w nocy”, „rano i wieczorem” → „rano i w południe”, „dziś w nocy” → „wczorajszej nocy”; „dziś w nocy” → „dzisiejszej nocy” nie daje alarmu |
| GODZINA | pora dnia przy godzinie | „o 3 w nocy” → „o 3 po południu”, „o 8 wieczorem” → „o 8.00” |
| PRZECIWIENSTWO | okres | „50 zł miesięcznie” → „50 zł rocznie”, „co rok” → „co miesiąc” |
| ZAKRES | częstotliwość zniknęła albo zmieniła się | „50 zł miesięcznie” → „50 zł”, „co drugi tydzień” → „co tydzień”, „raz dziennie” → „raz w miesiącu” |
| RELACJA-CZASU | częstotliwość stała się czasem trwania albo terminem | „co 8 godzin” → „przez 8 godzin”, „co 3 tygodnie” → „po 3 tygodniach” |
| MODALNOSC | domysł stał się faktem albo fakt domysłem | „podobno odszedł” → „odszedł” |
| ZRODLO | zniknął, pojawił się albo zmienił autor opinii lub relacji | „według producenta lek jest bezpieczny” → „lek jest bezpieczny”, „zdaniem sprzedawcy” → „zdaniem kupującego” |
| NAZWA | inna osoba, miejscowość, firma, instytucja albo program | „w Krakowie” → „w Gdańsku”, „Jan Kowalski” → „Jan Nowak”, „jako PDF” → „jako DOCX” |
| STRONA | inna strona umowy, rola albo grupa osób | „zgoda inwestora” → „zgoda wykonawcy”, „dla dzieci” → „dla dorosłych” |
| ZAMIANA | dwa zdania wymieniły się informacjami | „Faktury do księgowości, umowy do sekretariatu” → „Faktury do sekretariatu, umowy do księgowości” |
| TEMAT | zdanie dotyczy innej sprawy | „w sprawie opłat” → „w sprawie kar”, „co do terminu” → „co do ceny” |
| PODSTAWA | zmienił się, zniknął albo pojawił się dokument lub kryterium | „zgodnie z umową” → „według cennika”, „na podstawie umowy najmu” → „na podstawie umowy dzierżawy”, „zgodnie z umową” → „wbrew umowie” |
| CZAS | czynność wykonana stała się zapowiedzią lub trwa, albo odwrotnie | „przyjął” → „przyjmie”, „był otwarty” → „jest otwarty”, „jest bezpłatna” → „będzie bezpłatna”, „wysłała” → „będzie wysyłać” |

Bez alarmu przechodzą zapisy o tym samym znaczeniu: „w poniedziałki” i „w każdy
poniedziałek”, „w soboty i niedziele” i „w weekendy”, „co miesiąc”, „każdego
miesiąca”, „raz w miesiącu” i „miesięcznie”, „raz na dobę” i „raz dziennie”,
„co 12 miesięcy” i „co rok”, „co drugi dzień” i „co dwa dni”, „dwa razy
w tygodniu” i „2 razy na tydzień”, „co 24 godziny” i „co dobę”,
„prawdopodobnie” i „przypuszczalnie”, „podobno” i „ponoć”.

„Raczej” liczy się jako domysł w zdaniu „raczej nie zdążymy”. Skrypt pomija je
w porównaniu („raczej dla dzieci niż dla dorosłych”) i w poprawce („albo raczej
gadułą”). „Chyba że” to wyjątek, a nie domysł. „Pewnie” jest domysłem w zdaniu
„pewnie się spóźni”, a opisem sposobu w „trzymaj pewnie”. Zdanie „Pewnie
prowadzi auto” ma oba znaczenia, a skrypt przyjmuje sposób: oceń je sam.

Dwie pary wymagają Twojej decyzji, dlatego skrypt zawsze je zgłasza. „Co 12
miesięcy” wyznacza odstęp, a „raz w roku” liczy wykonania w roku, więc przegląd
w styczniu i następny w grudniu kolejnego roku spełnia tylko drugi zapis. „Raz
dziennie” ogranicza liczbę razy, a „codziennie” mówi tylko, że żaden dzień nie
wypada.

Ograniczenia. Miesięcy skrypt nie przelicza na dni ani tygodnie: „co miesiąc”
wobec „co 30 dni” i „co 4 tygodnie” daje alarm, bo to różne terminy. Gdy w zdaniu
stoją trzy miary czasu, zmiana ich kolejności może dać zbędny alarm `MIARA`.

Przy `CZAS` sprawdź, czy czynność już wykonano, trwa, czy dopiero nastąpi. Nie
zmieniaj zapowiedzi w informację o wykonaniu bez potwierdzenia w tekście. Skrypt
porównuje formy tego samego czasownika w odpowiadających sobie zdaniach, także
w stronie biernej i w formach na „-no” i „-to”. Jedno zdanie daje jeden alarm,
nawet gdy czas zmieniły dwa czasowniki, więc przeczytaj je do końca.

`CZAS` oznacza też zmianę etapu: „Nabór trwa” → „Nabór się zakończył”, „Negocjacje
wznowiono” → „Negocjacje zerwano”, „nadal przyjmuje” → „przestał przyjmować”.
Ustal, czy czynność się zaczęła, trwa, stoi, wróciła, czy się skończyła. Gdy
w zdaniu zmieniły się dwa etapy naraz, skrypt może tego nie zgłosić.

Bez alarmu `CZAS` przechodzą:

- czasowniki relacji: „autor twierdził” i „autor twierdzi”,
- stan jako wynik czynności: „umowę podpisano” i „umowa jest podpisana”,
- czas teraźniejszy wobec przyszłego prostego: „wysyłamy” i „wyślemy”,
  „klient składa wniosek” i „klient złoży wniosek”. Oba zapisy mogą opisywać stałą
  procedurę,
- treść po „aby”, „żeby”, „gdyby”, „jeśli”, „gdy” i „kto”. Zmianę warunku
  zgłasza `TRESC-WARUNKU`.

Alarm dają „jest rozpatrzony” wobec „zostanie rozpatrzony” oraz „wysyłamy” wobec
„będziemy wysyłać”. Przy „wysyłamy” → „wyślemy” sprawdź samodzielnie, czy
czynność trwa dziś, czy dopiero nastąpi. Alarm daje też czas przeszły zamieniony
na inny czasownik w czasie teraźniejszym lub przyszłym („kupił” → „nabędzie”),
jeśli reszta zdania się nie zmieniła. Alarm zostaje, gdy obok czasownika zmieniła
się tylko forma tego samego dopełnienia („udzielił kredytu” → „przyzna kredyt”,
„zawarła umowę” → „podpisze umowy”). Gdy redakcja zmieniła samo dopełnienie
(„kredytu” → „pożyczkę”), inne słowo albo większość zdania, sprawdź czas
samodzielnie.

Alarm `CZAS` dostaje też plan zamieniony w fakt i fakt zamieniony w plan:
„Planujemy otwarcie trzech sklepów” → „Otworzyliśmy trzy sklepy”, „Chcemy skrócić
kolejki” → „Skróciliśmy kolejki”, „Obniżyliśmy ceny, aby zwiększyć sprzedaż” →
„Obniżyliśmy ceny i zwiększyliśmy sprzedaż”. Skrypt czyta m.in. „planujemy”,
„zamierzamy”, „chcemy”, „staramy się”, „pracujemy nad”, „celem jest” i „ma na
celu”. Nie pisz, że cel osiągnięto, jeśli oryginał podaje tylko zamiar.

Przy `MODALNOSC`, `NEGACJA` i `WARUNEK` ustal, czy tekst nakazuje, pozwala,
zabrania, czy zwalnia z obowiązku. Skrypt przenosi do możliwych parafraz parę,
w której ta siła została: „Należy złożyć wniosek” i „Złóż wniosek”, „Zabrania
się palenia” i „Nie wolno palić”, „Istnieje możliwość złożenia wniosku online”
i „Wniosek można złożyć online”, „Nie musisz przychodzić” i „Możesz nie
przychodzić”, „Nie jest konieczne, aby klient podpisał umowę” i „Klient nie musi
podpisywać umowy”, „W przypadku braku wpłaty” i „Jeśli nie wpłacisz”. Siłę czyta też
w innych czasach: „Nie musieli czekać” → „Nie mogli czekać” daje `MODALNOSC`,
a „Musieliśmy czekać” → „Trzeba było czekać” nie. „Musiał zapłacić” → „Zapłacił”
przechodzi bez sygnału. W parafrazach sprawdź resztę zdania: adresata, termin, zakres i to,
czego dotyczy polecenie. Skrypt ocenia tu tylko siłę.

Alarm zostaje przy:

- zmianie siły: „można” → „trzeba”, „nie musisz” → „nie możesz”, „powinien” → „musi”,
  „nie możesz nie przyjść” → „możesz nie przyjść”,
- zmianie osoby: „Podatnik ma obowiązek” → „Musisz” (raz dla każdej roli,
  kolejne zmiany są w możliwych parafrazach), „Klient może” → „Można”,
- przejściu z pytania w stwierdzenie i z liczby pojedynczej w mnogą: „Wymagane
  są opinie” → „Opinia jest wymagana”,
- dopisanym członie: „Należy podać kod” → „Podaj kod i adres”,
- odwróconym poleceniu: „Należy wyłączyć telefon” → „Włącz telefon”,
- prośbie zamiast nakazu: „Prosimy o wypełnienie” → „Należy wypełnić”.

„Brak” we wszystkich formach liczy się jak przeczenie. „Z powodu braku środków”
→ „Z powodu środków” daje `NEGACJA`, a „Z powodu braku środków” i „bo nie było
środków” trafiają do parafraz. Pary z inną formą słowa, np. „brak podpisu”
i „nie był podpisany”, zostają alarmem.

Przeczenie w słowie liczy się tak samo: „nieopłacenie faktury”, „nieopłacona
faktura” i „bezpłatny wstęp”. „W przypadku nieopłacenia faktury” i „Jeśli nie
opłacisz faktury” trafiają do parafraz, a „Jeśli opłacisz fakturę” daje
`NEGACJA`. „Bez” z rzeczownikiem czynności też jest przeczeniem: „bez
wyłączenia maszyny” i „nie wyłączył maszyny”, „bez wychodzenia z domu” i „nie
wyjdziesz z domu”. „Bez podania hasła nie zalogujesz się” i „Jeśli nie podasz
hasła, nie zalogujesz się” stawiają ten sam warunek. W zdaniu z dwoma
przeczeniami sprawdź każde osobno: „W razie niepodania numeru przyjmiemy zwrot”
→ „Jeśli nie podasz numeru, nie przyjmiemy zwrotu” odwraca decyzję i daje
`NEGACJA`. „Nieduży” i „nie jest duży” znaczą to samo, a „niezły” nie znaczy
„zły”. Zaimek przeczący tylko wzmacnia „nie”: „Nikt nie zgłosił uwag” i „Uwag
nie zgłoszono”, „Żaden wniosek nie został odrzucony” i „Nie odrzuciliśmy
żadnego wniosku” znaczą to samo. Dwa przeczenia zapisane jako twierdzenie
trafiają do parafraz: „Nie jest wykluczone, że termin się przesunie” i „Termin
może się przesunąć”, „Nie można nie zgodzić się” i „Trzeba się zgodzić”, „Nie
ma przeszkód, aby rozpocząć” i „Można rozpocząć”, „Decyzja nie jest
nieodwołalna” i „Decyzja jest odwołalna”, „Nie wszyscy otrzymali premię”
i „Część nie otrzymała premii”. Przy takiej parafrazie sprawdź ton: podwójne
przeczenie bywa ostrożniejsze niż proste twierdzenie i autor mógł wybrać je
celowo. „Urząd nie odmówił wydania zgody” → „Urząd wydał zgodę” zostaje
alarmem, bo brak odmowy to jeszcze nie zgoda. „Odmówił”, „zapomniał”,
„przestał”, „zaniechał”, „powstrzymał się od”, „zrezygnował z”, „unika”
i „uchyla się od” przeczą czynności bez słowa „nie”: „Odmówił podpisania
umowy” i „Nie podpisał umowy” to możliwa parafraza, a „Odmówił podpisania
umowy” → „Podpisał umowę” daje `NEGACJA`. Przy takiej parafrazie sprawdź, czy
nie zginęła ważna informacja: odmowa to decyzja, a „zapomniał” podaje
przyczynę. Gdy „nie” przeszło do innej
części zdania i stanęło przy innej czynności, audyt daje `ZAKRES-NEGACJI`:
„Klient nie zgłosił, że towar jest uszkodzony” → „Klient zgłosił, że towar nie
jest uszkodzony”, „Nie ulega wątpliwości, że termin minął” → „Termin nie
minął”. Po „sądzę”, „myślę”, „wydaje się”, „chcemy” i „spodziewamy się” takie
przeniesienie nie zmienia sensu i alarmu nie ma. Audyt nie zgłosi
przeciwnego słowa pod tym samym przeczeniem („Nie zapomnij o podpisie” → „Nie
pamiętaj o podpisie”): przy zdaniach z przeczeniem porównaj sam, co jest
zaprzeczone.
Rzeczownik rozwinięty w zdanie też trafia do parafraz, gdy czynność
została: „Po otrzymaniu wpłaty” i „Gdy otrzymamy wpłatę”, „Warunkiem zwrotu jest
zachowanie paragonu” i „jeśli zachowasz paragon”, „Do zadań komisji należy ocena
wniosków” i „Komisja ocenia wnioski”. Zgubiony warunek („Otrzymasz zwrot
i zachowasz paragon”) daje `WARUNEK`, a odwrócona kolejność („Po opłaceniu
faktury wyślemy towar” → „Wyślemy towar, zanim opłacisz fakturę”) daje
`RELACJA-CZASU`.

Przy `ROLE` ustal w obu wersjach, kto wykonuje czynność, kogo lub czego ona
dotyczy i co stoi przy każdym przyimku. Skrypt porównuje zdania złożone z tych
samych słów i odczytuje role z końcówek: „Firma zleciła audyt bankowi” → „Bank
zlecił audyt firmie”, „Przelicz euro na złote” → „Przelicz złote na euro”,
„Najem jest tańszy od kredytu” → „Kredyt jest tańszy od najmu”.

Bez alarmu `ROLE` przechodzą:

- inny szyk: „Wniosek rozpatruje dyrektor” i „Dyrektor rozpatruje wniosek”,
- strona bierna: „Rada uchwaliła budżet” i „Budżet został uchwalony przez radę”,
- relacje z równymi stronami: „umowa Jana z bankiem” i „umowa banku z Janem”,
  „Jan jest bratem Piotra” i „Piotr jest bratem Jana”,
- wyliczenia: „w poniedziałki i środy” i „w środy i poniedziałki”,
- zmiana liczby: „faktura zawiera błąd” i „faktury zawierają błędy”.

Gdy obie nazwy brzmią tak samo w mianowniku i bierniku, o roli decyduje tylko
kolejność: „Samochód wyprzedził autobus”, „Moduł A wywołuje moduł B”. Skrypt
nie zgłasza tu zamiany, bo w zdaniu „Wniosek rozpatruje dyrektor” ten sam ruch
niczego nie zmienia. Wyjątkiem są dwa nieodmienne nazwiska z „pani”, np. „Pani
Nowak pożyczyła pani Wrona”: tu szyk wskazuje rolę. Skrypt nie zgłasza też
zamiany, gdy zmieniono inne słowa.

Przy `ZRODLO` sprawdź, kto mówi i jak pewnie. „Według”, „zdaniem”, „w ocenie”,
„twierdzi, że” i „jak podaje” możesz zamieniać, jeśli zostaje ta sama osoba.
„Moim zdaniem” i „uważam, że” znaczą to samo. „Udowodnił, że” i „potwierdził, że”
przedstawiają treść jako sprawdzony fakt, więc nie zastępują „twierdzi, że”.
Badania i raporty podają ustalenia: „według badań” i „badania wykazały” przechodzą
bez alarmu, a „raport NIK” → „raport GUS” daje alarm, bo zmienił się autor.
Usunięte źródło ustalenia też daje alarm: „Badanie wykazało spadek sprzedaży” →
„Sprzedaż spadła”, „Z raportu wynika wzrost kosztów” → „Koszty wzrosły”. „Według” przy podstawie czynności („według daty”, „według instrukcji”,
„według stanu na”) nie wskazuje autora.

Przy `TEMAT` i `PODSTAWA` porównaj rzeczownik, a nie przyimek. „W sprawie”,
„w kwestii” i „co do” możesz zamieniać, tak jak „zgodnie z”, „według” i „na
podstawie”. Nazwy dokumentu nie zmieniaj ani nie pomijaj bez zgody autora, bo
wskazuje, skąd wynika obowiązek. Skrypt nie zgłasza pominiętego tematu ani ogólnej
podstawy, np. „zgodnie z planem”, więc sprawdź je ręcznie.

Przy `NAZWA` zostaw nazwę z oryginału. Możesz ją odmienić, skrócić do nazwiska
albo do skrótu objaśnionego w tekście. Nie dopisuj nazwy, której autor nie podał,
i nie zgaduj, o kogo lub o jakie miejsce chodzi. Tłumaczenie nazwy wymaga
sprawdzenia, czy polska nazwa jest oficjalna.

Przy `STRONA` wróć do roli z oryginału. W umowie i regulaminie zostaw to samo
określenie strony w całym tekście, nawet gdy się powtarza. Skrypt milczy przy
bliskich określeniach, np. „klient” i „konsument”, a w prawie to różne pojęcia,
więc taką zamianę sprawdź ręcznie.

Przy `ZAMIANA` ustal w oryginale, co z czym się łączy, i przywróć te pary w obu
zdaniach. Kolejność zdań możesz zmienić. Skrypt nie zgłasza informacji przesuniętych
w koło między trzema zdaniami, więc w wykazach sprawdź każdy wiersz osobno.

Przy `ZRODLO` skrypt rozpoznaje osoby, instytucje i nazwy własne z zamkniętej
listy podstaw wyrazów. Rzadkiej nazwy funkcji po „według” może nie rozpoznać. Nie sprawdza
też, czy przytoczona treść jest zgodna z dokumentem źródłowym.

### Granice po liczbie, w czasowniku i w znaku

Granica nie musi stać przed liczbą. Skrypt sprowadza te zapisy do jednego
znaczenia i zgłasza `GRANICA`, gdy znaczenie się zmieni:

| Znaczenie | Zapisy |
|---|---|
| co najmniej | 500 zł lub więcej, 14 dni i dłużej, 65 lat i starsze, 10 lub więcej sztuk, 500+ rodzin, ukończyły 18 lat, nie niższa niż 500 zł, większa lub równa 5 kg, ≥ 5 mg |
| co najwyżej | 500 zł lub mniej, nie przekracza 500 zł, nie może przekroczyć 500 zł, nie wyższa niż 500 zł, mniejsza lub równa 5 kg, ≤ 5 mg |
| więcej | przekracza 500 zł, przewyższa 500 zł, wyższa niż 500 zł, dłużej niż 2 godziny, 500 zł z okładem, > 5 mg |
| mniej | niższa niż 500 zł, krócej niż 2 godziny, nie ukończyły 18 lat, < 5 mg |
| do | sięga 500 zł, sięga do 500 zł |

Zapisy z jednego wiersza można zamieniać bez alarmu, np. „nie przekracza 500 zł”
i „najwyżej 500 zł”. „500 zł lub więcej” i „ponad 500 zł” to różne granice:
druga nie obejmuje równych 500 zł. „Nie może przekraczać” zachowuje też sygnał
`MODALNOSC`, więc wobec „nie przekracza” daje alarm. „Nie musi przekraczać”
niczego nie ogranicza i skrypt nie czyta go jako „najwyżej”.

Skrypt pomija te same słowa w innym znaczeniu: „przekroczył prędkość o 20 km/h”,
„przekroczyli granicę 5 maja”, „zamów 5 sztuk i więcej nie dzwoń”, nazwę programu
„500+” i strzałkę „->”.

W zdaniu z „jeśli”, „gdy”, „o ile” i „pod warunkiem, że” skrypt porównuje treść
warunku po sprowadzeniu granic, liczb, kwot, miar, godzin i dat do jednego
zapisu. Bez alarmu `TRESC-WARUNKU` przechodzi więc zamiana „jeśli kupisz 10 sztuk
lub więcej” na „jeśli kupisz co najmniej 10 sztuk”, „gdy przyjdzie 20 osób” na
„gdy przyjdzie dwadzieścia osób” i „jeżeli umowa trwa rok” na „jeżeli umowa trwa
12 miesięcy”. Czasownik „wynosi” albo „jest” przed granicą nic nie dodaje:
„kwota przekracza 500 zł” i „kwota jest wyższa niż 500 zł” to ten sam warunek.
Czas przeszły i tryb przypuszczający zostają różnicą: „przekroczyło 60 minut”
wobec „przekroczy 60 minut” daje alarm.

Ograniczenia. Alarm `TRESC-WARUNKU` zostaje, gdy zmienia się też szyk albo dobór
słów w warunku: „dochód na osobę nie przekracza 2000 zł” wobec „dochód nie
przekracza 2000 zł na osobę”, „kolejka przekracza 20 osób” wobec „w kolejce jest
ponad 20 osób”. Alarm `MODALNOSC` daje „nie może być niższa niż 5°C” wobec „musi
wynosić co najmniej 5°C”, a `NEGACJA` i `GRANICA` „nie trwa dłużej niż 75 minut”
wobec „trwa najwyżej 75 minut”. Takie pary porównaj samodzielnie.

### Szyk w jednym członie zdania

Samo przestawienie słów nie daje alarmu, np. „Przez 30 dni możesz zwrócić
towar.” → „Towar możesz zwrócić przez 30 dni.”, „W 2025 r. sprzedano 300 aut
za 5 mln zł.” → „Za 5 mln zł sprzedano 300 aut w 2025 r.” i „Jedna osoba może
wypożyczyć do trzech rowerów.” → „Do trzech rowerów może wypożyczyć jedna
osoba.”. Skrypt uznaje zmianę za sam szyk, gdy spełnione są trzy warunki:

- człon zdania, czyli tekst między znakami przestankowymi i spójnikami, ma
  w obu wersjach te same słowa w tych samych formach i te same wartości,
- przyimek, granica, liczba i słowa „nie”, „tylko”, „co najmniej”, „każdy”,
  „temu” i „netto” stoją przy tym samym słowie co przedtem,
- żadna wartość nie zajęła miejsca innej wartości.

Alarm zostaje więc przy „Nie możesz zwrócić towaru przez 30 dni.” → „Możesz
zwrócić towar nie przez 30 dni.”, „Tylko przez 30 dni możesz zwrócić towar.”
→ „Przez 30 dni możesz zwrócić tylko towar.”, „Zwrot 500 zł po wpłacie 1000
zł.” → „Zwrot 1000 zł po wpłacie 500 zł.” i przy zamienionych czynnościach, np.
„Wpłać 100 zł. Poczekaj 5 dni.”. Cytaty, kod i adresy muszą zachować swoją kolejność.

Ograniczenia. Gdy razem z szykiem zmieniło się choć jedno słowo w członie,
np. „zwrócić” → „oddać”, alarm `KOLEJNOSC` może się pojawić mimo tego samego
sensu. Człony zamienione miejscami wokół przecinka albo spójnika, np. „Jan
zapłacił 100 zł, a Ewa wpłaciła 200 zł.” → „Ewa wpłaciła 200 zł, a Jan
zapłacił 100 zł.”, też dostają alarm. Skrypt nie zgłasza nazw i imion zamienionych
miejscami przy niezmienionych liczbach, np. w rozkładzie „Autobus o 8:00
jedzie do Lublina o 9:00 do Krakowa”. Takie zdania porównaj ręcznie.

Zdanie podrzędne przeniesione przed zdanie główne albo za nie nie daje
alarmu, np. „Nie płacisz, jeśli masz kartę.” → „Jeśli masz kartę, nie
płacisz.” i „Nie wydamy towaru, dopóki nie zapłacisz 100 zł.” → „Dopóki nie
zapłacisz 100 zł, nie wydamy towaru.”. Zdanie podrzędne z „jeśli”, „jeżeli”,
„gdy”, „dopóki”, „zanim”, „ponieważ”, „skoro”, „choć”, „gdyby”, „o ile”,
„chyba że” lub „mimo że” musi mieć w obu wersjach te same słowa w tym samym
szyku. W zdaniu głównym może zmienić się szyk według reguły powyżej.
„Kiedy” liczy się tak jak „gdy”, z wyjątkiem pytania zależnego („Nie wiem,
kiedy przyjdzie”, „Nie mam pojęcia, kiedy przyjdzie, ale zadzwonię”), określenia czasu („Pamiętam dzień, kiedy otwarto biuro”)
i pytania. Zamiana „kiedy” na „czy” w pytaniu zależnym nie daje alarmu:
porównaj takie zdania ręcznie. „Aby” i „żeby” skrypt pomija, bo mogą zaczynać
cel.
Wspólny podmiot może przejść ze zdania głównego do zdania podrzędnego
postawionego na początku: „Pracownik nie dostanie premii, jeśli nie wykona
planu” → „Jeśli pracownik nie wykona planu, nie dostanie premii”. Przechodzą
najwyżej dwa słowa z początku zdania głównego i muszą stanąć zaraz po
spójniku, a reszta obu zdań zostaje bez zmian. Przysłówek, partykuła ani
przyimek nie są podmiotem: „Zawsze płacisz, gdy kupujesz bilet” → „Gdy zawsze
kupujesz bilet, płacisz” daje alarm. Inny podmiot, inne „nie” albo inne słowo
w warunku też dają alarm. Przecinek między cyframi („gdy ma średnią 5,0”)
nie kończy warunku.
Wyjątek z „oprócz”, „poza”, „z wyjątkiem” lub „z wyłączeniem” może przejść
z początku pojedynczego zdania na jego koniec i odwrotnie: „Z wyjątkiem
elektroniki ubezpieczenie obejmuje bagaż.” → „Ubezpieczenie obejmuje bagaż,
z wyjątkiem elektroniki.” nie daje `WYJATEK` ani `KOLEJNOSC`. Obie wersje muszą
mieć te same słowa w tym samym szyku poza samym przeniesieniem. Gdy zdanie ma
drugi człon po „i”, „oraz”, „a” lub podobnym spójniku, wyjątek może objąć
inny człon, więc alarm zostaje. Skrypt nie odróżnia przeniesienia całego wyjątku
od przeniesienia jego części: „Z wyjątkiem przecenionych butów zwrot obejmuje
kurtki.” → „Butów zwrot obejmuje kurtki, z wyjątkiem przecenionych.” przechodzi
bez alarmu. Wyjątek przeniesiony do środka wyliczenia („buty, z wyjątkiem
przecenionych, i kurtki”) porównaj ręcznie.
Usunięty albo dodany wyjątek z „poza” daje `WARUNEK`, a inna treść wyjątku
`WYJATEK`. „Poza tym” w znaczeniu „ponadto” nie jest wyjątkiem. „Poza” z biernikiem
(„wysyłamy poza Unię”, „wyjść poza to”) też nie. Po „poza tym,
co” i „z wyjątkiem tego, co” skrypt porównuje zdanie względne: „co klient
zużył” → „co klient kupił” daje `WYJATEK`. Zamiana „poza butami” na „z wyjątkiem
butów”, „oprócz butów” lub „z wyłączeniem butów” nie daje alarmu, bo przyimek
zmienia tylko przypadek. Ta sama forma po tym samym przyimku musi zostać:
„z wyjątkiem umowy” → „z wyjątkiem umów” daje `WYJATEK`. Skrypt nie odróżnia
wyjątku od miejsca, więc usunięte „poza biurem” też daje `WARUNEK`; oceń taki
alarm w kontekście.
Zdanie względne po przecinku („podmiotom, które działają poza UE”) przeniesione
w całości razem z wyrazem, który określa, nie daje `KOLEJNOSC`. Inne słowo w tym
zdaniu albo przeniesione „nie” nadal dają alarm. Zdanie względne z drugim
przecinkiem w środku („które działają, gdy trwa umowa”) sprawdź ręcznie.

### Przestawione zdania i punkty listy

Skrypt nie zgłasza kwot, liczb ani terminów, gdy niezależne informacje zmieniły
tylko kolejność, np. „Kurs trwa 6 tygodni. Opłata wynosi 300 zł.” → „Opłata
wynosi 300 zł. Kurs trwa 6 tygodni.”. Tak samo czyta akapity, punkty listy
i człony, np. „Bilet normalny kosztuje 20 zł, a bilet ulgowy 10 zł.” → „Bilet
ulgowy kosztuje 10 zł, a bilet normalny 20 zł.”. Wszystkie warunki muszą być
spełnione:

- każde przestawione zdanie ma te same słowa i wartości w obu wersjach,
- zdanie ma podmiot i opisuje stan: co ile trwa, kosztuje, wynosi lub liczy;
  wyjątek to człony jednego zdania, z których każdy ma własne, inne określenie
  czasu, bez liczb i bez słów typu „nie”, „tylko”, np. „Rano biega, a wieczorem
  czyta.” → „Wieczorem czyta, a rano biega.”,
- zdanie nie odsyła do innego i nie wyznacza kolejności, np. słowami „ten”,
  „jego”, „potem”, „najpierw”,
- zdanie zostało w tej samej sekcji i pod tą samą zapowiedzią, np. „W Krakowie”,
- wzór zdania nie powtarza się z innymi liczbami w przestawionym fragmencie.

Alarm zostaje przy czynnościach, poleceniach, krokach numerowanych, pytaniach,
cytatach i zdaniach bez podmiotu, np. „Firma działa od 10 lat. Zatrudnia 40
osób.” po zamianie. Gdy w tym samym fragmencie zmieniło się coś jeszcze,
skrypt pokazuje wszystkie różnice. Przestawienie może też zmienić nacisk albo
tok wywodu, więc przeczytaj cały akapit.

### Przestawione sekcje

Gdy oba dokumenty mają nagłówki (Markdown albo style nagłówków w DOCX), skrypt
łączy sekcje po nazwach i porównuje je parami w kolejności oryginału. Sama
zmiana kolejności nie daje sygnałów. Raport i pole `sections` podają wiersze
przestawionych nagłówków przed i po redakcji. To informacja bez kodu 2 i 3.

Przeczytaj wtedy oba dokumenty jeszcze raz i sprawdź:

- czy kolejność ma znaczenie, np. w instrukcji krok po kroku,
- czy „powyżej”, „poniżej”, „poprzedni”, „następny” i „jak wspomniano” nadal
  wskazują właściwe miejsce,
- czy skrót i termin są objaśnione przy pierwszym użyciu,
- czy odwołania do numerów rozdziałów zgadzają się z nową numeracją.

Para sekcji wymaga tej samej nazwy w tym samym rozdziale nadrzędnym. Wielkość
liter, wyróżnienie i numer nagłówka nie mają znaczenia. Jedna sekcja bez pary
po każdej stronie uchodzi za sekcję ze zmienioną nazwą. Przy nazwach
powtórzonych, podsekcji przeniesionej do innego rozdziału, nagłówku podkreślonym
pod kilkoma wierszami i tekście bez nagłówków porównanie zostaje w kolejności
dokumentu, więc przeniesiona treść może dać zbędne alarmy.

### Szyk i granice wierszy

„Przesłano urzędowi dokument” i „Urzędowi przesłano dokument” nadal
nie wskazują nadawcy. Jeśli pojawia się wykonawca, odszukaj jego rolę
w oryginale. Porównaj też zdania z dopełnieniem na początku, np. „Aneks
podpisano” i „Aneks podpisał dyrektor”.

Po zmianie kolejności powiąż podpis z potwierdzeniem według pełnego numeru.
„Ł-008/26” i „L-008/26” mogą oznaczać różne aneksy.
Jeśli numer zaczyna wiersz, sprawdź w oryginale, czy to ciąg dalszy zdania,
czy początek listy.

Odróżnij wymóg, cel i wynik. „Trzeba podać adres” nie potwierdza, że adres
podano. „Oględziny miały ustalić miejsce przecieku” nie przesądza, czy je
ustalono. Przy zamianie rzeczownika na czasownik sprawdź, czy oryginał
potwierdza wykonanie czynności. Dotyczy to także możliwych parafraz
i fragmentów bez ostrzeżeń.

„Zlecono naprawę dachu” informuje o zleceniu pracy. Zanim napiszesz
„Dach naprawiono”, sprawdź, czy w dalszej części źródła jest potwierdzenie.
Odróżnij naprawę części dachu od ukończenia całości. Zachowaj źródło
informacji, np. „Według wykonawcy naprawa dobiegła końca”.

- „Zlecono naprawę dachu. Zlecenie anulowano.” Z tych zdań nie wynika,
  że dach został naprawiony. Nie przesądzają też, że nikt go nie naprawił.
- „Zlecono naprawę dachu. Potwierdzono, że naprawiono dach.” Jeśli zadanie
  dotyczy samego wyniku, można napisać „Dach został naprawiony”.
- „Przypuszczano, że naprawiono dach.” Zachowaj niepewność, nawet gdy
  audyt nie zgłasza zmiany.

„Miał odebrać paczkę” może opisywać umówioną czynność albo informację
z drugiej ręki. Sprawdź, kto ją podaje. Jeśli dalszy tekst potwierdza odbiór,
zachowaj zarówno pierwotne ustalenie, jak i wynik, o ile zlecenie tego wymaga.

Skrypt może połączyć dwa krótkie wiersze po czasowniku przekazania.
W drugim oczekuje dwóch wyrazów zapisanych małymi literami i kropki.
Sprawdź, czy w źródle to jeden akapit. Przy wartościach liczbowych,
zaimkach i rozbudowanych nazwach sprawdź całe zdanie ręcznie.

W parze „Anna przekazała Oli mapę” i „Mapę Anna przekazała Adzie”
porównaj „Oli” z „Adzie”. Pierwsze dwa słowa drugiego zdania mogą trafić
razem do pola `from`. Jeśli po zwykłym dopasowaniu pozostaje po jednym zdaniu
z tym samym czasownikiem i możliwym przesunięciem jednego wyrazu, sygnał
`ODBIORCA` może zawierać `possibleFronting: true`. Sprawdź obie wersje.
Nie rozdzielaj mechanicznie imienia i nazwiska. Przy zaimku, liście osób
lub kilku niedopasowanych zdaniach ustal zakres porównania samodzielnie.

### Dopasowanie czynności

Gdy występuje kilka osób lub kilka zobowiązań, użyj
`node scripts/audit-pl.mjs przed.md po.md --events`. Sprawdź każdy wpis
w `events.pairs` z oboma zdaniami. Zapis „Oli” jest formą z tekstu.
Nie odtwarzaj na tej podstawie pełnych danych osoby.

1. Dla każdej czynności ustal osobno wykonawcę, odbiorcę i przedmiot.
   Porównaj `NADAWCA`, `ODBIORCA`, `ROLE`, `PRZEDMIOT` i `CZYNNOSC`.
   Samo przeniesienie do innego akapitu nie zmienia tych relacji.
   Przy `ZAIMEK` ustal, czy chodzi o osobę, czy o przynależność rzeczy.
   „Przekazał jej kartę” może opisywać przekazanie karty tej osobie albo
   przekazanie komuś jej karty. Nie dopisuj imienia na podstawie samego zaimka.
   W stronie biernej sprawdź, czy fraza po „przez” wskazuje wykonawcę.
   Pole `from` i sygnał `NADAWCA` dotyczą wykonawcy czynności. Przy odbiorze
   jest nim odbierający. Puste pole nie upoważnia do zgadywania nazwiska.
   Przy dwóch odbiorcach sprawdź `recipients` i przypisanie kwot każdej osobie.
2. Przy `CZAS` odróżnij zapowiedź od informacji o wykonaniu.
   `ETAP` pomaga zauważyć zamianę nadania, odbioru i zwrotu.
   `TRESC-WARUNKU` wskazuje zmianę słów po „jeśli”, „jeżeli” lub „gdy”.
   Przy jednym złamaniu wiersza przeczytaj obie części krótkiego zdania
   z warunkiem. Sprawdź też spójniki i to, których czynności dotyczy warunek.
   Przy przekazaniu skrypt łączy wybrane zdania z pojedynczymi imionami,
   prostą nazwą przedmiotu i warunkiem przed lub po czynności. Listy, tabele,
   cytaty oraz złożone zdania wymagają oddzielnej kontroli.
   Porównaj, do której części zdania należą kwoty i daty.
3. Przy `ZAKRES-TYLKO` wskaż w każdej wersji osobno wyrazy po „tylko”,
   „dopiero” i „część”. Nigdy nie zastępuj „tylko zespół” przez „wszyscy w zespole”
   bez potwierdzenia w tekście.
4. `ZDARZENIE` oznacza czynność wykrytą po jednej stronie przy innych
   dopasowanych zdaniach. Sprawdź, czy odpowiednik ukrył się pod zaimkiem.
   Przejrzyj też `beforeOnly`, `afterOnly` i `unresolved`. Przy kilku możliwych
   parach wskaż brak pewności i nie przypisuj kwot według samej kolejności.

Skrypt najpierw dopasowuje identyczne dane, potem szuka unikatowych zestawień
osób, czynności i przedmiotów. Przy powtarzających się płatnościach pomaga
termin lub warunek. Przejrzyj także pominięte konstrukcje. Analiza obejmuje
proste fragmenty do 420 znaków UTF-16 w jednym wierszu. Nie obejmuje pełnej
odmiany nazw ani wszystkich sposobów wyrażania czasu, warunku i zakresu.

### Dwie daty mogą dotyczyć różnych czynności

Gdy skrypt zestawi dwa dni, znajdź czynność przy każdym z nich. Następnie
odszukaj te same czynności w drugiej wersji, nawet jeżeli zmieniła się ich kolejność.

- **Oryginał** „W poniedziałek Ewa przekazała Markowi klucze. Protokół podpisano później”.
- **Po redakcji** „Marek przekazał Ewie klucze. Protokół podpisano później, we wtorek”.

Zgłoś trzy zmiany. Zamieniono przekazującego i odbiorcę, zniknął dzień przekazania
i pojawił się dzień podpisania. Brak podstaw, by napisać, że przekazanie przeniesiono
na wtorek. Analogicznie sprawdzaj przypisanie kwot do produktów i osób.

### Możliwość i wykonanie czynności

„Program umożliwia zapis” może opisywać funkcję, której użytkownik jeszcze
nie włączył. Sprawdź, czy redakcja nie obiecuje automatycznego zapisu.
„Pozwala” może też oznaczać zgodę osoby. Odczytaj możliwe parafrazy w kontekście.

Skrypt porównuje krótkie zdania z jednym wyrazem przed „pozwala”,
„umożliwia” lub „daje możliwość”. Szuka tej samej czynności przy innym
podmiocie. W tekstach do 2400 jednostek UTF-16 sprawdza też, czy po zmianie
opisu możliwość przeszła na inny podmiot. Wymaga wtedy jednej pozostałej
pary i dwóch różnych, pojedynczo występujących początków zdań w obu wersjach.
Początek zdania może być okolicznikiem. Potwierdź role w tekście.

Przy dwóch zdaniach o tym samym narzędziu sprawdź obie funkcje. „Moduł daje
możliwość sortowania kart. Moduł drukuje wyniki” nie uzasadnia wersji
„Moduł sortuje karty. Moduł daje możliwość drukowania wyników”. W krótkich
tekstach skrypt porównuje także takie pary, jeśli jednowyrazowa nazwa
rozpoczyna dokładnie dwa zdania w całym tekście lub po dwa w każdym dziale.
Zestaw tryb nocny z nocnym, a dzienny z dziennym, nawet gdy zmieniła się
kolejność działów. Przy powtarzających się tytułach ustal też nadrzędny dział.
Dla „umożliwia” i „daje możliwość” skrypt wymaga
opcji `--morfeusz`. Sprawdź ręcznie czas, przeczenie i to, czego dotyczy czynność.
Nie wyprowadzaj z samego „drukuje” wniosku o drukowaniu bez udziału człowieka.

Przy zgodzie, zezwoleniu i pozwoleniu zestaw „uzyskano” i „otrzymano”
z formami osobowymi. W zdaniu „Po otrzymaniu zgody rady otwarto punkt”
znamy organ, który wyraził zgodę. Nie znamy odbiorcy ani osoby, która
otworzyła punkt. Wtrącenie „na wniosek fundacji” wskazuje inicjatora.
Przy sygnale `UZYSKANIE` porównaj też nazwę organu i przedmiot zgody.
Skrypt rozpoznaje wybrane nazwy ról, instytucji i proste frazy z „przez”.
Zaimki, kilka osób i dłuższe opisy wymagają osobnej kontroli.

### Wniosek i rozstrzygnięcie

Przy `DECYZJA` porównaj etap i wynik. „Złożono wniosek o pozwolenie na budowę”
nie potwierdza uzyskania pozwolenia. „Rozpatrzono wniosek” pozostawia wynik
otwarty. Tak samo „zbadano”, „sprawdzono”, „oceniono” czy „zaopiniowano” pismo:
„Komisja zbadała wniosek” → „Komisja odrzuciła wniosek” dopisuje wynik, którego
oryginał nie podaje. Sprawdź również, czy późniejsza decyzja nie cofa
wcześniejszej zgody.

Przy `STRONY-ZGODY` odszukaj osobno wydającego decyzję i drugą stronę.
„Gmina udzieliła spółce pozwolenia” i „Spółce udzieliła pozwolenia gmina”
mogą opisywać tę samą relację. W zwrocie „zgody fundacji” sprawdź w kontekście,
czy to fundacja wyraża zgodę, czy ktoś udziela jej zgody.
Przy formach „muzeum”, „centrum” czy „wnioskodawczyni” ustal rolę z całego
zdania. Odróżnij „Muzeum uzyskało zgodę” od „Muzeum udzielono zgody”.
Nie przypisuj wydania decyzji instytucji tylko dlatego, że otwiera zdanie.

We wtrąceniu oddzielonym przecinkami odszukaj osobę lub instytucję,
na której wniosek, prośbę, wezwanie, polecenie, zlecenie lub żądanie ktoś
działał. Odczytaj główną część zdania osobno. Przy tym samym zdaniu głównym
i rozpoznanej czynności sygnał `KONTEKST-ZDARZENIA` może wskazać zmianę
treści wtrącenia. Po przeniesieniu go do innego zdania lub usunięciu
sprawdź obie role ręcznie.

Skrypt porównuje krótkie zdania oznajmujące w czasie przeszłym, do ośmiu
wyrazów i 150 jednostek UTF-16. Używa wybranych nazw dokumentów i ról.
Przy zaimkach, kilku osobach, negacji, zdaniach warunkowych, podziale między
wierszami i powtórzeniach porównaj samodzielnie wszystkie zdarzenia. Wskazanie
różnych czasowników jest prośbą o kontrolę. Nie przesądza o skutkach decyzji.

### Warunek lub wyjątek w wyliczeniu

Przeczytaj wprowadzenie z każdym punktem osobno. Jeśli w jednej wersji
„oprócz świąt” stoi przy noclegu, a w drugiej przy posiłku, sprawdź, czy
ograniczenie przeniesiono celowo. Ten sam numer może oznaczać inną usługę.
`ZAKRES-WYLICZENIA` porównuje listy po dwukropku z 2–40 różnymi pozycjami
na jednym poziomie, z jednym rozpoznanym zastrzeżeniem na początku lub końcu
wstępu albo na końcu punktu. Dopuszcza po jednym pustym wierszu po wstępie
i między punktami. Po odstępie oczekuje tego samego znaku wypunktowania
albo kolejnej liczby lub litery z takim samym zakończeniem. Sprawdź ręcznie,
czy dwa bloki z identycznymi znakami rzeczywiście stanowią jedno wyliczenie.
Wymaga zgodności treści punktów po oddzieleniu oznaczeń i zastrzeżenia.
W Markdown skrypt pomija przy tym wyróżnienia we wstępie, punkcie
i wciętym zastrzeżeniu. W raporcie pozostawia oryginalny
zapis. Obowiązują [ograniczenia znaczników ze słownika](slownik.md).
Jeśli po pominięciu wyróżnień dwie pozycje mają tę samą nazwę, oceń ich
zakres ręcznie.
Najpierw szuka takiego samego zastrzeżenia. Gdy nie ma dosłownej pary,
porównuje też wybrane zwroty, np. „jeśli” i „jeżeli” lub „z wyjątkiem”
i „z wyłączeniem”. Wymaga wtedy jednej pasującej listy po każdej stronie
i identycznego dalszego ciągu zastrzeżenia. Sprawdź znaczenie tych słów
w kontekście. Ustal, czy „oprócz” wprowadza wyjątek, czy dodatkową pozycję.
Przy zwrotach takich jak „nawet jeśli”, „chyba że” i „tylko wtedy, gdy”
sprawdź całe zastrzeżenie. „Nawet jeśli” znosi warunek, a „jeśli” go stawia,
więc zgubione „nawet” daje `WARUNEK`. Zamiana
„chyba że odwołasz” na „jeśli nie odwołasz” i „bez biletu nie wejdziesz” na
„wejdziesz tylko z biletem” przechodzi bez alarmu, bo warunek jest ten sam.
„Nie zawiera glutenu” → „bezglutenowy” zostawia alarm: oznaczenie dopuszcza
małą ilość składnika. Zagnieżdżenia i inne sformułowania sprawdź samodzielnie.

Uproszczenie znanego zwrotu urzędowego przechodzi bez alarmu, jeśli zostaje ten
sam warunek, termin i obowiązek: „termin składania wniosków upływa 30 września”
i „wnioski można składać do 30 września”, „w razie pytań” i „masz pytania?”,
„zastrzega sobie prawo do zmiany” i „może zmienić”. Gdy zmieni się kolejność,
obowiązek albo wykonawca, zostaje `RELACJA-CZASU`, `MODALNOSC` lub `ROLE`.
„Raz dziennie” → „codziennie” też zostaje do sprawdzenia.

W jednym zdaniu skrypt sprawdza też wyliczenie bez podziału na wiersze.
Jeśli zastrzeżenie wydzielone przecinkami stoi przed „i”, „oraz”, „lub”,
„albo”, „ani” albo przed kolejnym oznaczeniem „b)” lub „2.”, może dotyczyć
tylko poprzedniego członu. Gdy druga wersja ma te same słowa, ale
zastrzeżenie stoi gdzie indziej, `ZAKRES-WYLICZENIA` wskazuje oba miejsca.
Przykład: „Zwrot obejmuje buty i kurtki, z wyjątkiem przecenionych” oraz
„Zwrot obejmuje buty, z wyjątkiem przecenionych, i kurtki”. Kontrola
obejmuje zwroty „z wyjątkiem”, „z wyłączeniem”, „oprócz”, „poza”, „jeśli”,
„jeżeli”, „o ile”, „chyba że”, „pod warunkiem”, „gdy”, „kiedy”,
„w razie” i „w przypadku”. Przeniesienie między początkiem a końcem zdania
nie daje tego sygnału. Jeśli zmieniono też inny wyraz, np. „kurtki”
na „czapki”, skrypt tego nie porówna. „Poza tym” w znaczeniu „ponadto”
nie jest wyjątkiem, chyba że następuje po nim „co”, „czego”, „kto”
lub „który”.

Jeśli listy się powtarzają, skrypt rozróżnia od 2 do 12 ofert w dokumencie
złożonym wyłącznie z tych wykazów. Wymaga tego samego wstępu, zbioru punktów
i zastrzeżenia. Każda nazwa musi być unikatowym nagłówkiem tego samego poziomu
w Markdown lub DOCX, np. „Pakiet Lato” i „Pakiet Zima”. Po słowie „Pakiet”,
„Plan”, „Taryfa”, „Abonament”, „Panel” lub „Karta” musi stać jedno słowo
zaczynające się wielką literą. W obu wersjach sprawdź komplet nazw. Przy
powtórzonej nazwie, dodatkowym opisie lub innej strukturze porównaj wykazy
ręcznie. Znaki `##` wpisane w zwykłym akapicie DOCX nie tworzą nagłówka.

### Odwołanie pod listą

„Oferujemy przewóz i nocleg” podzielono na dwie pozycje, najpierw przewóz,
potem nocleg. Pod listą jest zdanie „Rabat dotyczy tylko pierwszej pozycji
z powyższej listy”. Jeśli nocleg trafi na początek, utrzymanie rabatu na
przewóz wymaga wskazania drugiej pozycji. Gdy układ może się jeszcze zmienić,
rozważ „Rabat dotyczy tylko przewozu”, o ile źródło rozstrzyga tę kwestię.

W takim zestawieniu `ZAKRES-WYLICZENIA` pokazuje punkt i odwołanie po obu
stronach. W JSON `previousBefore` i `previousAfter` zawierają wskazane
punkty, a `before` i `after` wiersze z odwołaniem. Skrypt wymaga jednego
wykazu po krótkim wprowadzeniu z dwukropkiem. Sprawdza 2–5 różnych,
krótkich pozycji, po jednej w wierszu, zakończonych przecinkiem lub średnikiem
i kropką na końcu listy. Obsługuje m.in. numerację od 1, litery od a)
i jednakowe punktory. Odwołanie musi wprost wskazywać pozycję z powyższej
listy. Może je poprzedzać jedno krótkie zdanie. Treść pozycji i pozostały
tekst muszą się zgadzać. Przy kilku listach, wyjątkach, odwołaniu do numeru
punktu lub innym brzmieniu porównaj wskazane fragmenty ręcznie.
W Markdown wyróżnienie słowa lub grupy słów we wprowadzeniu, punkcie
lub odwołaniu nie zmienia przypisania. W raporcie
pozostaje oryginalny zapis, np. „Rabat dotyczy tylko **pierwszej** pozycji
z powyższej listy”.

Gdy pod wykazem czytasz „Korekta dotyczy tylko pierwszej pozycji z powyższej
listy”, porównaj całe oznaczenia dokumentów. Po przestawieniu dwóch raportów
o numerach Ł-7 i L-7 cyfra w pierwszym punkcie się zgadza, ale litera już nie.
Skrypt rozpoznaje wykaz złożony wyłącznie z krótkich nazw dokumentów z numerami,
np. „raport nr Ł-7” i „aneks nr 9/26”. Nie utożsamia wpisów na podstawie samych
cyfr. Przy powtórzeniu, zmianie zapisu numeru lub wykazie mieszanym sprawdź
odwołanie ręcznie. Jeśli w takim wykazie różni się tylko seria jednego
dokumentu, sygnał `OZNACZENIE-DOKUMENTU` wskazuje oba zapisy. Typ dokumentu,
cyfry, zera wiodące, ewentualny rok i pozostałe wpisy muszą się zgadzać.
Sprawdź, czy zmiana była zamierzona i którego dokumentu dotyczy teraz
odwołanie. Sygnały dotyczące samych liczb odczytuj osobno.

W rankingu lub kolejce sprawdź osobno, czy zachowano pierwszeństwo.
W rozpoznanym wykazie z odwołaniem pod listą i nagłówkiem takim jak
„Kolejność rozpatrywania wniosków” sygnał `KOLEJNOSC-WYKAZU` pokazuje
pierwszy punkt, w którym zmieniła się kolejność. Porównaj też następne punkty.
Przy innym nagłówku lub braku odwołania przejrzyj cały układ ręcznie.

### Ten sam wyraz może mieć inny zakres

- Porównaj „Nie wszystkie zgłoszenia rozpatrzono” ze zdaniem „Zgłoszeń nie
  rozpatrzono”. W pierwszym przypadku część zgłoszeń mogła zostać rozpatrzona.
  Pierwsze zdanie jest prawdziwe także przy zerze rozpatrzonych wniosków.
  Nie zakładaj więc, że ktoś dostał odpowiedź. W drugim zdaniu czytelnik może
  zrozumieć, że nie rozpatrzono żadnego.
- „Tylko dział zakupów widzi oferty” wyklucza inne działy. Nie przesądza,
  ilu pracowników ma dostęp. Porównaj „cały dział zakupów widzi oferty”,
  które mówi o kompletności grupy, ale nie wyklucza innych działów.
  Przed wnioskiem o wszystkich sprawdź, czy zdanie byłoby prawdziwe,
  gdyby jedna osoba z działu nie miała dostępu.
- „Wysłano zaproszenie” nie potwierdza doręczenia. „Otrzymano zaproszenie”
  nie podaje sposobu przekazania. W obu wersjach sprawdź etap, nadawcę
  i adresata. „Przekazała osobiście” i „otrzymał od niej osobiście” mogą
  opisywać to samo zdarzenie z dwóch perspektyw.
- Samo „oddać” jest wieloznaczne. Można oddać książki do biblioteki po lekturze
  albo oddać je na zbiórkę. Poszukaj w tekście potwierdzenia zwrotu.
  Por. [WSJP PAN, oddać pożyczkę](https://wsjp.pl/haslo/podglad/4124/oddac/5148500/pozyczke)
  i [mieć na zbyciu](https://wsjp.pl/haslo/podglad/82976/ktos-ma-na-zbyciu-cos).
- Gdy w źródle klient „zwrócił” rzecz, a w wyniku druga osoba ją „otrzymała”,
  sprawdź, czy inny fragment nadal potwierdza zwrot. Sam odbiór tego nie dowodzi.
  Zmiana podmiotu gramatycznego nie przesądza o tym, kto zainicjował przekazanie
  ani kto jest właścicielem rzeczy. Ktoś może przyjąć zwrot w imieniu innej osoby.
  Uzasadnienie ogranicz do tego, czy w obu wersjach mowa o zwrocie.
  Zachowaj informację o własności, gdy autor ją podał wprost.
- Gdy znika „jeśli”, sprawdź, do której czynności odnosi się data. W zdaniu
  „Zwrócimy opłatę, jeśli zgłoszenie wpłynie do 1 marca” termin dotyczy zgłoszenia.
  Nie obiecuj zwrotu do 1 marca bez potwierdzenia.
- Gdy zmienia się „tylko wtedy, gdy” na „gdy”, ustal, czy autor nadal wyklucza
  pozostałe sytuacje. Przy wątpliwościach zachowaj pierwotne brzmienie i opisz ryzyko.

### Jak czytać różnice zapisu

- Przy kwocie „2.500 zł” sprawdź znaczenie kropki w źródle. Nie zgaduj,
  czy autor miał na myśli dwa i pół złotego, czy dwa i pół tysiąca złotych.
- Skrypt rozpoznaje godziny z kropką w przedziałach typu „9.00–17.00”
  i w wybranych konstrukcjach, np. „o godz. 9.00”. Samo „9.00” uznaje za godzinę
  tylko wtedy, gdy druga wersja podaje w tym miejscu tę samą godzinę, a przed
  liczbą nie stoi nazwa numeru ani po niej jednostka. Przy skróceniu przedziału
  do „9–17” sprawdź jednostkę.
- Jednostka i wartość mogą pozostać takie same mimo błędu fleksyjnego.
  Porównanie „2 godziny” z „2 godzin” nie zgłasza zmiany czasu. Poprawność
  językową i zgodność rodzaju z podmiotem oceń osobno.

Poza dopasowanymi czynnościami skrypt porównuje elementy według kategorii i kolejności w dokumencie.
Nie interpretuje wszystkich zależności gramatycznych. Przy długich zmianach
lokalizacje mogą wymagać ręcznego dopasowania. Fragmenty przy sygnałach są skracane. W trybie `--evidence` widać całe wiersze.
Porównanie uwzględnia całą rozpoznaną wartość. Raport może zawierać dane
z obu dokumentów, w tym fragmenty kodu i adresów. Traktuj go jak tekst źródłowy.

## Jeden dokument

**Ogranicz wniosek do dostępnego materiału.** Gdy masz fragment, napisz,
że celu nie ma w tym fragmencie. Nie przesądzaj, co istnieje w pozostałej
części pliku lub w osobnym załączniku. Nawet przy dostępie do całego tekstu
sprawdź ręcznie odmienne formaty nagłówków. `BRAK-CELU` oznacza wyłącznie,
że indeks nie znalazł odpowiednika. Sam wpis w indeksie nie dowodzi też,
że zawartość załącznika odpowiada zapowiedzi.

Uruchom `node scripts/lint-pl.mjs dokument.md --mode audyt --index`.
W `index` odszukaj nazwy i skróty (`definitions`), nagłówki (`targets`),
odsyłacze (`references`), wybrane ustalenia (`facts`) oraz kandydatów do
sprawdzenia (`issues`). Sprawdź nagłówki również dla informacji z tabel i list,
których nie ma w indeksie. W długim tekście zachowaj tę samą numerację wierszy.

1. Przy `KONFLIKT-WARTOSCI` zestaw oba fragmenty, jednostki, daty i zakres.
   Cena sprzed promocji i cena po zmianie mogą się różnić. Sprawdź, której
   strony i którego [wariantu oferty](slownik.md) dotyczą. Przy `KONFLIKT-ZASADY` sprawdź tytuły części
   i ich zakres. Zakaz w jednej strefie i zgoda w innej mogą być zgodne
   z regulaminem. Oddziel zakaz od braku obowiązku.
2. Przy powtarzającym się numerze ustal, czy nowy rozdział nie rozpoczyna
   osobnej numeracji. Jeśli celu nie widać, sprawdź odwołania zewnętrzne.
3. Porównaj liczbę pozycji z wyliczeniem, przelicz sumę i sprawdź kolejność
   etapów. Wskaż brak danych, np. roku lub podstawy naliczania. Nie zakładaj
   sprzeczności na podstawie samych nazw miesięcy.
4. Przy konflikcie podaj oba miejsca i rozbieżne fakty. Nie wybieraj samodzielnie
   poprawnej wersji. W audycie dwóch wersji oddziel zastane sprzeczności od
   nowych. Pole `related` odnosi się do drugiego miejsca w tej samej wersji wynikowej.

Przy porównywaniu terminów i nazw zastosuj [punkty 3–6 i 8](kontekst.md).
Odszukaj definicję, pełną nazwę i wprowadzony skrót. Przy różnych formach
sprawdź, czy odnoszą się do tego samego obiektu. Poniższe sygnały skryptu
obejmują wyłącznie część przypadków.

- **NIESPOJNY-ZAPIS** porównuje wybrane formy słów „e-mail”, „online”,
  „offline” i „webinar”. Upewnij się, że warianty mają to samo znaczenie.
  Przy komunikacji produktowej respektuj zapis przyjęty w interfejsie.
- **PODWOJNE-SLOWO** wskazuje dwie takie same formy obok siebie albo
  powtórzoną grupę 2–4 wyrazów, np. „w sprawie w sprawie”, również
  po pojedynczym złamaniu wiersza w prozie. Gdy widzisz `previousLine`,
  odczytaj oba wiersze. Sprawdź, czy powtórzenie jest zamierzone.
- **POWTORZONY-POCZATEK** wskazuje te same trzy pierwsze słowa w sąsiednich
  akapitach. **POWTORZENIE-AKAPIT** wskazuje powtórzenie na styku akapitów
  lub pierwszy z co najmniej dwóch różnych wspólnych wyrazów. Uwzględnia
  słowa od sześciu znaków i pomija wybrane częste wyrazy. Samo wystąpienie
  nazwy tematu w środku obu akapitów nie wystarcza do zgłoszenia uwagi.
  Nie zastępuj terminów na siłę synonimami. Wymogi, definicje, równoległe
  konstrukcje i instrukcje często zyskują na powtórzeniu.
