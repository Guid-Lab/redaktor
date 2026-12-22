// Błędne końcówki i tematy odmiany: zapisy, których nie ma w żadnym wzorze (references/norma.md, §1).
// Celowo pominięto formy będące innym wyrazem, np. „kolegą”, „majom”, „widzem” i „energi”.
// Polskie litery zamiast \p{L}: kod wyrażenia jest kilka razy mniejszy, a Node 20 nie zwalnia na długich wierszach.
const L = "[a-ząćęłńóśźż]";
const any = (...items) => `(?:${items.join("|")})`;

const past = any(
  `${L}+ęłe[mś]|${L}{2,}[bchkpstu]nełe[mś]|(?:za|po|rozpo|wsz)czełe[mś]|(?:za|przy|pod|ob|od|u|wy|prze|zd|na)jełe[mś]`, `${L}+ął(?:[aoy]|am|aś|yśmy|yście)`, `${L}+ąli(?:śmy|ście)?`,
  `${L}*szedł(?:am?|aś|[yo]|yśmy|yście)`, `${L}+źł(?:[aoy]|[ea][mś]|yśmy|yście)`, `${L}*(?:li|ły|jeste)ź(?:my|cie)`,
);

const infinitive = any(
  `(?:za|roz|rozpo|wsz)czoć|(?:za|przy|pod|ob|od|u|wy|prze|zd|na|w)joć|(?:krzyk|kop|(?:po|wy|ze)?pch|dotk|zamk|cof|osiąg|ciąg|ruszy?|(?:o|po)?mi|ru|zgi|usu|pły|bieg|rozwi|mach|drgn?|tk)noć`,
  "(?:przy|do|od|wy|w|roz|za|z|prze|u|wz)?nieźć", "(?:po|prze|u|wy|na|za|od|pod|ob|roz)?gryść", "weś(?:że)?|weżcie|wezn(?:ę|ą|iesz|iemy|iecie)",
);

const ywuje = `(?!(?:nie)?dokonywuj)${L}*(?:kaz|kon|pis|równ|wiąz|trzym|chow|najd|woł|cow|dow|row|tow|now|zyst)ywuj${L}*|(?:oczek|obsług|${L}+zysk|${L}+szuk)iwuj${L}*`;

const dative = `(?:${any(
  "rodzic", "nauczyciel", "przyjaci[oe]ł", "obywatel", "właściciel", "przedstawiciel", "wielbiciel", "(?:nie)?przyjaciel", "czytelnik", "(?:współ)?pracownik", "(?:współ)?użytkownik", "(?:współ)?uczestnik",
  "przeciwnik", "zawodnik", "rolnik", "robotnik", "urzędnik", "kierownik", "polak", "chłopak", "dzieciak", "klient", "pacjent", "student", "konsument", "prezydent", "kontrahent", "abonent", "agent",
  "uczni", "gości", "mieszkańc", "chłopc", "naukowc", "sportowc", "kibic", "niemc", "sąsiedzi", "kandydat", "(?:współ)?autor", "dyrektor", "redaktor", "operator", "administrator", "inwestor", "lekarz", "dziennikarz", "żołnierz", "partner", "funkcjonariusz",
  "dokument", "problem", "system", "program", "przepis", "produkt", "termin", "warunk", "wynik", "obowiązk", "skutk", "błęd", "koszt", "organ", "pomysł", "projekt", "punkt", "samochod", "dom",
)})ą`;

const instrumental = any(
  "któr|nasz|wasz|twoj|jedn|każd|inn|żadn|pewn|kolejn|pierwsz|now|duż|wielk|mał|jedyn|własn|główn|pełn|większ|ni|sob|tob|(?:z?roz)?umi",
  "musz|dotycz|należ|pochodz|wchodz|przychodz|chodz|siedz|prowadz|stoj|robi|potrafi|rosn|zostan|bior|bend",
  "(?:posiad|pozost|zost|dział|wymag|pozwal|pomag|zawier|uważ|wrac|czek|szuk|podleg|odpowiad|korzyst|mieszk|zaczyn)aj|istniej", `${L}{2,}(?:[bdfgłmprwz]|[^s]n|[^at]t)uj`,
) + "om";

const first = any(
  "mog", "pomog", "b[ęe]nd|będ", "musz", "chc", "prosz|poprosz", "(?:z|na|po)?robi", "myśl", "widzi", "sądz", "wezm", "wróc", "pójd|przyjd|znajd|wyjd", "bior", "stoj", "zobacz", "życz", "napisz", "pokaż", "kup(?:i)?", "zostan", "pojad",
  "(?:dzięku|pracu|potrzebu|proponu|spróbu|próbu|żału|informu|oczeku|studiu|gotu|planu|kupu|przyjmu)j",
) + "em";

const irregular = any(
  "ludziami", "dzieciami", "przyjaciel(?:ami|om|ach|i)", "pieni[ęą]dzami", "gościami", "ksi[ęą]dz(?:ami|owi)", "psowi", "chłopcowi", "(?:ludzi|dzieci|pieniędz|przyjaciel)ów", "jezde[mś]",
);

const numeral = any(
  "jedynaści(?:e|oro)", "dziewietnaści(?:e|oro)", "(?:trzy|czter)dześci", "szejdziesią?t", "pińce?t|pińćset", `dziewiećdziesiąt${L}*`,
);

const genitive = any(
  `(?!(?:mul|potent|skrupul|(?:nie)?pyz|wydelik)aci)(?:${L}*(?:i|y)z|${L}+ik|${L}+(?:ent|ant|ul|ltr)|admini?str|rejestr|demonstr|sytu|rel|restaur|oper|kol|atr|kre|integr|gener|inspir|form|negocj|infl|medi|konfront|instal|innow|transform|adapt|obserw|cywil|rezerw|rezygn|nawig|koordyn|don|dekor|modern)aci`,
  "(?:informa|deklara|konsulta|reklama|motywa|rekomenda|akcepta|funda|migra|emigra|ota)ci",
  "(?:ak|re?ak|sek|lek|funk|produk|konstruk|instruk|transak|atrak|kolek|selek|infek|inspek|dyrek|redak|korek|obiek|ewolu|rewolu|instytu|konstytu|dystrybu|reduk)ci",
  "(?:poli|pozy|opozy|kompozy|dyspozy|propozy|trady|kondy|ambi|edy|ekspedy|recep|koncep|op|promo|emo|inwesty|defini|amuni|koali|licen|konferen|inten|preferen|konsekwen|kompeten|konwen|instan|substan|gre|szwe|kaden|tenden|interpunk)ci",
  "(?:okaz|decyz|telewiz|rewiz|prowiz|poez|precyz|wers|dyskus|komis|emis|transmis|pres|agres|depres|ses|proces|pretens|dywiz)i",
  "(?:histor|opin|kwest|kategor|akadem|kampan|ortograf|terap|teor|kancelar|filozof|paraf|geograf|fotograf|biograf|traged|chem|epidem|ceremon|dynast|hierarch|monarch|empat|sympat|awar|bater|bakter|hiszpan|brazyl|austral|bułgar)i",
);

const softened = any(
  "(?:drug|dług|drog|tak|jak|wielk|niewielk|wszystk|wszelk|wysok|nisk|krótk|lekk|ciężk|szybk|głębok|szerok|blisk|dalek|ludzk|męsk|miejsk|polsk|niemieck|rosyjsk|francusk|angielsk|europejsk)(?:ego|ej|emu)",
  `(?!glediczi|welwiczi)${L}+(?:[cs]z|rz|(?<!d)ż)ią`, "(?:po|wy|prze|z|w|u|na|od|za)?(?:mog|bior|jad|kład|rosn)ią",
);

// Zgubione „nę”: „osiągła”, „zamkły”, „wpłyło”. Wzory z formą krótką są poprawne: „dosięgła”, „uklękła”, „zastygła”, „rozwiła”.
const short = any(
  `(?:${any(
    "osiąg|sięg|zamk|odemk", "(?:wy|od|w|prze|roz|s)?kop", "(?:wy|prze)?cof", "(?:za|wy|od|s)?krzyk", "(?:wy|od|za)?mach", "(?:po|do|u|we|ode|roze)pch", "(?:do|za|we|po|spo|wy|przy|u|prze|na)tk",
    "(?:za|po|wy|przy|do|od|u|prze|roz|na|w|s|pod)pły", "(?:za|po|prze|wy|na)gi|zgi", "(?:za|wy|do|u|na|w)ciąg", "(?:po|wy|u)?dźwig", "kich", "(?:przy|od)?mrug", "(?:wy)?szarp", "(?:za)?drg", "przylg",
    "(?:od)?kiw", "sprząt", "(?:za|u)?prag", "(?:ws|za)pom", "(?:za|wy|z|roz|prze)?dmuch", "ziew", "(?:za|wy|od|prze|s)?fru",
  )})ł(?:[aoy]|[ea][mś]|yśmy|yście)`, "(?:osiąg|sięg|zamk|(?:wy)?cof|(?:za|u)?prag|(?:do|spo|po)tk|(?:za|po|wy|przy|do|od|u|prze|roz|na|w|s)pły|zgi)li(?:śmy|ście)?",
);

const third = any(
  `${L}*(?:chodz|widz|siedz|radz|twierdz|prowadz|szkodz|żądz|sprawdz|budz|nudz|płac|trac|wróc|rzuc|kłóc|skróc|kręc|świec)ią`, "(?:u|na|od|po)?rodzią|(?:po|z|do|u)?godzią|(?:na|po|roz|wy|za)?pędzią|poświęcią|sądzią(?=,? (?:że|iż|się)(?!\\p{L}))|będzią|(?:za|z|po)?błądzią|(?:od|na|przy|wy|po|u)?(?:idz|jedz)ią|powiedzią|wiedzią|(?:po|przy|od|wy|do)?lecią|chcią",
  "(?:za|po|przy|do|od|wy|u|prze|roz|z|na|w)?nosią|(?:po|przy|wy|u|prze|s)?prosią|musią|(?:o|wy|z|za|u|roz)?głosią|(?:s|wy)?kosią", "(?:za|po|przy|do|od|wy|prze|roz|z|na|w)?wozią|(?:za|od)?grozią|(?:w|wy|z)?łazią|(?:wy|ob|na|za|wyob|prze)razią", `${L}*je(?:ździ|żdzi?)ą`,
);

const hard = any(
  "(?:pół|prze|za|wy|pod|od)?(?:rok|krok|wzrok|widok|bok|tok|sok|skok|tłok|ok|wiek|lek|mlek|człowiek|język|brak|znak|ptak|hak|szlak|smak|chłopak|dzieciak|jabłk|zamk|kubk|wojsk|dzieck|nazwisk|środowisk|stanowisk|lotnisk|boisk|zjawisk|ryzyk|rynk|budynk|wizerunk|warunk|kierunk|stosunk|rachunk|ratunk|gatunk|ładunk|pakunk|podarunk|szacunk|porządk|początk|wyjątk|majątk|wątk|piątk|czwartk|wtork|podatk|dodatk|wydatk|przypadk|wypadk|spadk|upadk|środk|ośrodk|wniosk|związk|obowiązk|skutk|smutk|zabytk|użytk|pożytk|ułamk|krzyk|wynik|dziennik|pracownik|kierownik|urzędnik|przewodnik|zawodnik|użytkownik|uczestnik|składnik|załącznik|czynnik|silnik|słownik|podręcznik|cennik|stolik|plik|przycisk|nacisk|zysk|blask|wrzask)em",
  "(?:wy|prze|za|po|roz|o|do|od)?(?:bieg|ciąg|rog|wrog|dług|brzeg|śnieg|szereg|zasięg|krąg|kręg|posąg|drąg|pstrąg|nałog|połog)em", `${L}+(?:olog|agog|ialog|atalog)em`,
);

const lost = any(
  "(?<=(?<!\\p{L})(?:do|z|w|od|dla|tej|jej|żadnej|swojej|naszej|innej|nowej|jednej) )parti|(?:arm|angl|autonom|anatom|astronom|japon|eston|macedon|dysleks|komed|parod|melod|ewangel|fob|alerg|nostalg|trylog|wigil|harmon|symfon|rebel|serb|artyler|kawaler|loter|biżuter|arytm|anem|peryfer|prem)i",
);

export const endings = any(past, infinitive, ywuje, dative, instrumental, first, irregular, numeral, genitive, softened, short, third, hard, lost);
