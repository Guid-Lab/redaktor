# Role, zasady i terminy

[redaktor](../README.md) › [dokumentacja](README.md) › role, zasady i terminy

Dalsze kontrole porównania dwóch wersji i ich ograniczenia.

## Role w krótkich zdaniach

Dla krótkich zdań skrypt sprawdza wybrane konstrukcje z wnioskodawcą,
nieobecnym i świadkiem (`WNIOSKODAWCA`, `NIEOBECNY`, `SWIADEK`).
Kiedy role się zgadzają, część zmian sposobu wyrażenia warunku trafia do
możliwych parafraz. Trzeba jeszcze porównać zakres warunku i określenia osób.

Przy dwóch osobach połączonych przez „i” lub „oraz” skrypt może wykorzystać
również imiona spoza listy. Szuka podmiotu domyślnego, odniesienia do jednej
z dwóch propozycji oraz celu przeniesienia. Końcówki bywają mylące. Mechanizm
nie zastępuje pełnej analizy składniowej. Przy powtarzających się zdaniach
może zrezygnować z przypisania. Brak alarmu nie oznacza potwierdzenia sensu.

## Odwrócenie zasady

Przy porównywaniu dwóch wersji `ZMIANA-ZASADY` wskazuje odwrócenie
prostego zapisu, np. „Wstęp jest dozwolony w środy” i „Wstęp jest zakazany
w środy”. Audyt rozróżnia też otwarcie i zamknięcie, odpłatność oraz
aktywność. Porównuje pojedyncze zapisy w tej samej sekcji. Jej granice wyznaczają nagłówki
Markdown lub poziomy konspektu w akapitach głównej treści DOCX.
Uwzględnia proste pogrubienia i wybrane zdania złamane na dwa wiersze.
W jednym dokumencie `KONFLIKT-ZASADY` sygnalizuje sprzeczne zapisy
w obrębie sekcji. Zakres wyjątków sprawdź ręcznie.

## Początek terminu przy wpłatach

Sygnał `POCZATEK-TERMINU` obejmuje też zamianę „od otrzymania wpłaty”
na „od otrzymania potwierdzenia wpłaty” i odwrotnie. To samo dotyczy
wybranych określeń przelewu, płatności i dowodu zapłaty. Audyt porównuje
też rodzaj wpłaty, gdy obie frazy kończą się pojedynczą nazwą przed kropką
lub wykrzyknikiem. Rozpoznaje zaliczkę, zadatek, kaucję, ratę i składkę.
W krótkich frazach takich jak „od otrzymania przez urząd potwierdzenia
wpłaty raty” sprawdza też, czy zmienił się odbiorca albo czy go pominięto.
Rozpoznaje wybrane określenia po słowie „przez”, gdy stoją przed nazwą
wpłaty lub dowodu. Gdy odbiorca jest na końcu, ustal ręcznie, której czynności
dotyczy. Przy wyliczeniach i dłuższych opisach sprawdź każdą wpłatę osobno.

## Terminy dla grup adresatów

W krótkich tekstach złożonych z 2–12 prostych zdań typu „Wyślij kod w ciągu
3 dni od otrzymania kaucji” skrypt może porównać liczbę dni przy tej samej
czynności i podstawie terminu. Obie części muszą pasować jednoznacznie.
Gdy w każdej sekcji jest jedno takie polecenie, skrypt uwzględnia też
wybrane nagłówki adresatów, np. „Dla rodziców” i „Dla uczniów”. Polecenie
powinno mieścić się w jednym wierszu. Końcowa fraza wskazująca początek
terminu może przejść do następnego wiersza w tym samym akapicie, jeśli
skrypt rozpoznaje ją w całości. Urwane opisy sprawdź ręcznie.
Nagłówki grup muszą mieć ten sam poziom w Markdown lub w konspekcie DOCX.
Nazwa grupy może się powtarzać w różnych miejscach. Skrypt rozpoznaje m.in.
„Czytelnię”, „Wypożyczalnię”, „Salę A” i „Filię w Opolu” w nagłówkach o jeden
poziom wyższych. Każde miejsce może mieć jeden dział, a w nim po jednym
podtytule dla każdej grupy. Jeśli czynność się nie zmieniła, a skrypt rozpoznał
całą podstawę terminu, porównuje osobno liczbę dni i zdarzenie. Sprawdza np.,
czy dla danej grupy termin nadal biegnie od otrzymania decyzji, czy już
od otrzymania wezwania.
Przy innych nagłówkach, warunkach i oznaczeniach etapów sprawdź przypisanie
terminów ręcznie. Sama zmiana szyku może wtedy dać sygnał `MIARA`.

## Konflikt liczenia

`KONFLIKT-LICZENIA` zwraca uwagę na wybrane różnice między liczbą początkową,
zużyciem i resztą albo liczbą grup, przydziałem i zamówieniem. Obsługuje
krótkie konstrukcje z liczbami całkowitymi, w tym wybrane liczebniki słowne.
Inny sposób sformułowania tej samej informacji może pozostać bez sygnału.
