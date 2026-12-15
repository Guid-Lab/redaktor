# Kontrola dokumentu po redakcji

Porównuj oryginał z samym tekstem wynikowym. Pomiń komentarze redakcyjne.
Gdy użytkownik prosi wyłącznie o audyt, zachowaj oba dokumenty bez zmian.

## Dwie wersje

1. Sprawdź, kto, komu, co i na jakich warunkach obiecuje. Oddziel możliwość
   od obowiązku, przybliżenie od wartości dokładnej i limit od ustalonej ilości.
2. Jeśli masz pliki, porównaj je skryptem `node scripts/audit-pl.mjs przed.md po.md`.
   Dla każdego sygnału przeczytaj oba zdania. Gdy element zniknął, sprawdź też,
   czy przeniesiono go w inne miejsce. Wskaż przed i po oraz możliwy skutek.
3. Porównaj liczbę z jednostką, walutą, podatkiem, wykonawcą i przedmiotem.
   Sprawdź wyjątki od reguły. Zamiana odbiorców dwóch takich samych świadczeń
   może nie zmienić żadnego z rozpoznanych elementów.
4. Porównaj nazwy i role, zaimki, kierunek relacji i kolejność wydarzeń.
   Ręcznie sprawdź również liczby słowne, złożone zakresy, tabele, przypisy,
   daty niepełne, wzory i fragmenty podzielone między wierszami.
5. Przy własnej redakcji cofnij nieuzasadnione zmiany, potem sprawdź ponownie.
   W audycie zgłoś ryzyko, bez przepisywania dokumentu. Nie przedstawiaj
   różnicy jako błędu językowego na podstawie samego raportu.

| Sygnał | Przykład | Co ustalić |
|---|---|---|
| MODALNOSC, NEGACJA | „nie musi” → „musi” | Czy obowiązek jest ten sam? |
| GRANICA, WARUNEK, ZAKRES | „do 5 osób” → „5 osób” | Czy liczba jest limitem? |
| KWOTA, ROZLICZENIE, PROCENT | „10%” → „10‰” | Czy stawka i podstawa się zgadzają? |
| DATA, TERMIN, GODZINA, MIARA | „5 dni roboczych” → „5 dni” | Jak liczony jest czas? |
| PRZEPIS, LICZBA | „art. 8a” → „art. 8” | Czy odesłanie nadal jest dokładne? |
| CYTAT, KOD, ADRES | zmiana znaku w identyfikatorze | Czy oryginał pozostał nienaruszony? |
| KOLEJNOSC | „nie może” → „może nie” | Do którego słowa odnosi się negacja? |

### Ten sam wyraz może mieć inny zakres

- Porównaj „Nie wszystkie zgłoszenia rozpatrzono” ze zdaniem „Zgłoszeń nie
  rozpatrzono”. W pierwszym przypadku część zgłoszeń mogła zostać rozpatrzona.
  W drugim czytelnik może zrozumieć, że nie rozpatrzono żadnego.
- Gdy znika „jeśli”, sprawdź, do której czynności odnosi się data. W zdaniu
  „Zwrócimy opłatę, jeśli zgłoszenie wpłynie do 1 marca” termin dotyczy zgłoszenia.
  Nie obiecuj zwrotu do 1 marca bez potwierdzenia.
- Gdy zmienia się „tylko wtedy, gdy” na „gdy”, ustal, czy autor nadal wyklucza
  pozostałe sytuacje. Przy wątpliwościach zachowaj pierwotne brzmienie i opisz ryzyko.

### Jak czytać różnice zapisu

- Przy kwocie „2.500 zł” sprawdź znaczenie kropki w źródle. Nie zgaduj,
  czy autor miał na myśli dwa i pół złotego, czy dwa i pół tysiąca złotych.
- Skrypt rozpoznaje godziny z kropką w przedziałach typu „9.00–17.00”
  i w wybranych konstrukcjach, np. „o godz. 9.00”. Samo „9.00” bez kontekstu
  traktuje jak liczbę. Przy skróceniu przedziału do „9–17” sprawdź jednostkę.
- Jednostka i wartość mogą pozostać takie same mimo błędu fleksyjnego.
  Porównanie „2 godziny” z „2 godzin” nie zgłasza zmiany czasu. Poprawność
  językową i zgodność rodzaju z podmiotem oceń osobno.

Skrypt porównuje rozpoznane elementy według kategorii i kolejności w dokumencie.
Nie interpretuje wszystkich zależności gramatycznych. Przy długich zmianach
lokalizacje mogą wymagać ręcznego dopasowania. Fragmenty w raporcie są skracane.
Porównanie uwzględnia całą rozpoznaną wartość. Raport może zawierać dane
z obu dokumentów, w tym fragmenty kodu i adresów. Traktuj go jak tekst źródłowy.

## Jeden dokument

- **NIESPOJNY-ZAPIS** porównuje wybrane formy słów „e-mail”, „online”,
  „offline” i „webinar”. Upewnij się, że warianty mają to samo znaczenie.
  Przy komunikacji produktowej respektuj zapis przyjęty w interfejsie.
- **PODWOJNE-SLOWO** wskazuje dwie takie same formy obok siebie w wierszu.
  Sprawdź, czy powtórzenie nie jest zamierzone.
- **POWTORZONY-POCZATEK** wskazuje te same trzy pierwsze słowa w sąsiednich
  akapitach. **POWTORZENIE-AKAPIT** wskazuje powtórzenie na styku akapitów
  lub pierwszy z co najmniej dwóch różnych wspólnych wyrazów. Uwzględnia
  słowa od sześciu znaków i pomija wybrane częste wyrazy. Samo wystąpienie
  nazwy tematu w środku obu akapitów nie wystarcza do zgłoszenia uwagi.
  Nie zastępuj terminów na siłę synonimami. Wymogi, definicje, równoległe
  konstrukcje i instrukcje często zyskują na powtórzeniu.
