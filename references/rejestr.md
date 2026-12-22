# Rejestr i architektura tekstu

Poniższe profile i progi to wskazówki redakcyjne. Dopasuj je do odbiorcy i polecenia.
W komunikacji urzędowej przydają się [zalecenia dla administracji](https://www.gov.pl/attachment/46035b5d-eda4-4c68-a177-fbe1e6648c11).
Wymogi gatunku i precyzja terminów mają pierwszeństwo przed uproszczeniem.

## Tabela KEEP / CUT per gatunek
Linter: `--genre doc|ui|legal|science` ustawia próg długości zdania i gęstości „który”
oraz wycisza klasy, które dany rejestr każe zostawić (tabela GENRES w scripts/lint-pl.mjs).
Prawniczy/naukowy = `legal`/`science`; UI/microcopy = `ui`; reszta = `doc`.

- **Dokument / spec / README**: Nazwij wykonawcę, jeśli jest znany. W innym razie zachowaj formę bezosobową. KEEP: terminy,
  spójne nazewnictwo. CUT: wata wstępów, inflacja przymiotników, kalki, puste ramy.
- **UI / microcopy**: tryb rozkazujący (Dodaj zlecenie, Wybierz kategorię), bez
  grzecznościowej waty. Próg 12 słów jest sygnałem do lektury. Zachowaj warunki i nazwy przycisków.
- **E-mail / powiadomienie**: najważniejsza informacja w pierwszym zdaniu. Użyj „wysłaliśmy”
  tylko wtedy, gdy materiał wskazuje nadawcę jako wykonawcę i pasuje to do jego głosu. CUT: formuły otwierające typu „Mam nadzieję, że…”.
- **B2B / oferta**: „Państwo” lub bezosobowo; „Ty” tylko jeśli taki głos marki. KEEP:
  konkret produktu, CTA. CUT: superlatywy, sztuczna pilność, reguła trójki.
- **Artykuł / informacja prasowa / komunikat**: lead z odpowiedziami 5W, śródtytuł na
  początku nowego wątku. Patrz [teksty informacyjne](#teksty-informacyjne-i-prasowe).
- **Blog / marketing**: bezpośrednie „ty”, pytania; emoji wyjątkowo. Korzyść musi
  wynikać z cechy (nie zmyślaj); oceny zastępuj dowodem (liczba/warunek/przykład).
- **Naukowy**: KEEP hedging, strona bierna w metodach, terminologia. CUT: wata wstępów,
  inflacja przymiotników, kalki.
- **Prawniczy / urzędowy**: patrz niżej — osobny tryb.

## Dokumenty prawne i urzędowe

Zachowaj zdefiniowane terminy, zakresy, odsyłacze oraz wymagane formuły.
W umowie nie zastępuj „niezwłocznie” liczbą dni ani „najlepszych starań”
innym standardem staranności. Jeżeli autor chce doprecyzować zobowiązanie,
wskaż kwestię do decyzji. Nie proponuj treści zobowiązania bez podstawy w materiale.

W piśmie dla mieszkańca zacznij od rozstrzygnięcia i dalszych kroków.
Możesz objaśnić trudny termin obok jego pełnego brzmienia. Nie usuwaj wyjątków.
Zachowaj formę bezosobową, gdy tekst nie wskazuje wykonawcy czynności.
Przed skróceniem sprawdź [wykonawcę i zakres warunku](kontekst.md), pkt 1–2.

## Układ informacji w tekście użytkowym

- Zacznij od informacji, której odbiorca potrzebuje do działania.
- Podziel tekst na wątki. W instrukcji zachowaj kolejność kroków.
- Przed podziałem zdania sprawdź, do których czynności odnosi się warunek.
  Limit słów z programu służy wyłącznie do wyszukania zdań do lektury.
- Ujednolicaj budowę list i nagłówków, jeśli pełnią tę samą funkcję.
- Skracaj bez narzuconego procentu. Zachowaj przeczenie, gdy wyraża zakaz.
- Stosuj [zasady prostego języka dla Gov.pl](https://www.gov.pl/web/redakcyjne-abc/najwazniejsze-zasady-prostego-jezyka)
  w ich kontekście. Forma „ty” w interfejsie nie przesądza o tonie pisma.

## Teksty informacyjne i prasowe

To zasady warsztatu dziennikarskiego, nie norma językowa. Uwagi o leadzie
i śródtytułach mają werdykt [STYL].

- **Lead** (pierwszy akapit) odpowiada możliwie na 5W: kto, co, kiedy, gdzie,
  dlaczego, a gdy materiał to podaje, także jak. Najważniejsza informacja
  stoi na początku. Odpowiedzi bierz tylko z materiału. Brakującej odpowiedzi
  nie wymyślaj: wypisz ją poza tekstem jako pytanie do autora. W redakcji
  przenieś do leadu fakt, który już jest w tekście, zamiast dopisywać nowy.
- **Akapit** w tekście prasowym jest zwykle krótszy niż w raporcie: jedna
  informacja ze szczegółem i źródłem. Reakcję drugiej strony zacznij od nowego
  akapitu. Kiedy dzielić, a kiedy łączyć: [anty-ai.md](anty-ai.md#7b-budowa-tekstu).
- **Śródtytuł** wstaw tam, gdzie tekst wprowadza nowy wątek: inny temat,
  inne miejsce lub czas, inną stronę sporu albo przejście od faktów do reakcji.
  Nie wstawiaj go co stałą liczbę akapitów ani nad jednym akapitem, który
  kontynuuje poprzedni wątek. Śródtytuł nazywa treść sekcji, np. „Mieszkańcy
  chcą chodnika”, a nie „Kontekst” czy „Podsumowanie”.
- W redakcji, gdy polecenie nie pozwala zmieniać układu, wskaż miejsce nowego
  wątku i zaproponuj śródtytuł w uwagach.

## Oferty i opisy produktu

Połącz cechę z korzyścią, tylko gdy ta wynika z materiału. Informacja o szybszym
przetwarzaniu nie wystarcza do obietnicy obniżenia kosztów. Przy ogólnej deklaracji
doświadczenia nie dopisuj liczby klientów ani projektów. Nie twórz gwarancji,
terminów i porównań z konkurencją. Zachowaj niezbędny żargon i wyjaśnij go,
gdy odbiorca potrzebuje objaśnienia.
