# Typografia polska

## Myślniki: trzy znaki, trzy role
- Łącznik (dywiz) łączy człony wyrazów, np. „biało-czerwony”.
- Myślnik może wydzielać wtrącenie. W druku używa się m.in. pauzy i półpauzy.
- W zakresach preferuj w składzie półpauzę bez odstępów („2020–2024”).
  Zostaw inne konsekwentne konwencje, jeśli zadanie nie obejmuje ujednolicania.
  Sama obecność spacji nie wystarcza do [BŁĄD]. [RJP, rozdz. 18 pkt 7](https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=79).
  Sprawdź sens konstrukcji z „od”. Zamiast „od 2020–2024” zaproponuj
  „od 2020 do 2024” lub „2020–2024”, jeśli chodzi o ten sam przedział.

**Zakres preferencji.** W korekcie zachowaj poprawne pauzy i cudzysłowy autora.
W audycie nie zgłaszaj samego wyboru tych znaków, chyba że użytkownik prosi
o ocenę typografii. Audyt nie zmienia tekstu. Dotyczy to też poleceń poniżej.

Przy redakcji, tłumaczeniu i pisaniu z zarysu można zastąpić pauzę lub półpauzę
we wtrąceniu przecinkami albo nawiasem. Uwzględnij preferencje autora.
Sam wybór pauzy nie stanowi błędu ani dowodu na pochodzenie tekstu.

## Cudzysłowy
- Proza: polskie „…” (U+201E i U+201D). Angielskie “…” i proste "..."
  oceń w kontekście. Sam znak zamykający ” nie przesądza o rodzaju cudzysłowu.
- Cudzysłów drugiego stopnia (zagnieżdżony): »…« lub «…».
- Plain-text / kod / terminal / pliki, gdzie znaki Unicode się psują: ASCII `"`.

## Wielkie litery i wyróżnienia
- Bez Title Case w nagłówkach (to kalka angielska): wielka tylko pierwszy wyraz i nazwy
  własne. Zachowaj hashtagi i identyfikatory.
- Bez zdań WERSALIKAMI. Diakrytyki także w wersalikach (ŚWIĘTO, nie SWIETO).
- Bez mechanicznego pogrubiania (markdown bold co drugie zdanie). W plain-text/mailu/
  formularzu bez markdownu `**` (renderuje się dosłownie). Bez „eyebrow microcaps”
  (małe wersaliki jako etykieta nad nagłówkiem).
- Emoji: nie w tekście biznesowym/naukowym, nie w nagłówkach i punktach list.

## Liczby, jednostki, spacje
- Separator dziesiętny: przecinek (1,5 mln; 3,14).
- Tysiące: spacja nierozdzielająca (10 000; 1 500 000).
- W zapisie SI stosuj odstęp między wartością a symbolem („5 kg”, „20 °C”, „80 %”).
  Przy symbolach kąta płaskiego zachowaj zapis „30°”. [GUM, 8.2 pkt 7 i 8.3 pkt 4](https://www.gum.gov.pl/download/1/12939/8ZasadyzapisuwielkosciwyrazonychwjednostkachSIdst.pdf).
  Tak samo zapisuj walutę: „100 zł”, „5 $”. [Poradnia PWN](https://sjp.pwn.pl/poradnia/haslo/symbole-walut;21668.html).
  W tekście ogólnym nie zmieniaj automatycznie „80%” na „80 %” ani odwrotnie.
  Przy niejednoznacznym separatorze liczbowym nie przeliczaj wartości.
- Spacja nierozdzielająca pomaga w składzie. W miarę potrzeb wiąż przyimki z wyrazem
  i liczby z jednostką. Nie narzucaj takiej zmiany w korekcie, kodzie ani cytatach.
  [Poradnia PWN o końcu wiersza](https://sjp.pwn.pl/poradnia/haslo/sieroty-na-koncu-wiersza;8893.html).
- Liczebniki porządkowe zwykle mają kropkę, np. „na 5. miejscu”. Gdy funkcja jest
  jednoznaczna, można ją pominąć. [RJP, 11.3.4](https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=61).
- Nie dodawaj końcówek do cyfr: nie „5-go maja”, „lat 30-tych”, „5-cio osobowy”,
  lecz „5 maja”, „lat 30.”, „5-osobowy”. [NCK](https://nck.pl/projekty-kulturalne/projekty/ojczysty-dodaj-do-ulubionych/ciekawostki-jezykowe/czy-pamietacie-jak-zapisujemy-liczebniki-porzadkowe-,c,930931639)
- W dacie z nazwą miesiąca i po liczbie rzymskiej nie ma kropki: „7 kwietnia”,
  „XX wiek”. [RJP, 11.2.5 i 11.3](https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=61)
- Bez kropki piszemy „zł”, „gr” i symbole jednostek, np. „kg”, „km”. Kropka po nich
  może tylko kończyć zdanie. [RJP, 6.1](https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=36)
- Nie używaj zapisu „d/s” ani „w/g”. Pisz „ds.” i „wg”. [RJP, 6.3](https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=38)
- W składzie preferuj znak wielokropka …, zachowaj konwencję pliku źródłowego.

## Strzałki (→, ->, ⇒) [STYL/SYGNAŁ, nie błąd normy]
- Schematy i technika: strzałka OK (diagramy, tabele, „wejście → wyjście”, przepływy UI,
  zapis reakcji). Nie ruszać.
- Proza/tekst ciągły: strzałka brzmi notatkowo i jak AI/LinkedIn. Zamień na słowa wg sensu:
  skutek/wynik „→” → „prowadzi do / daje / w efekcie / zatem”; przejście/zmiana „→” →
  „zmienia się w / staje się”; „przed → po” → „z … na …” albo opis.
- W kodzie i zapisie technicznym zachowaj oryginalny operator `->`.
