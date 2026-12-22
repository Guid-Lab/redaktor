// Błędne końcówki i tematy odmiany: zapisy, których nie ma w żadnym wzorze (references/norma.md, §1).
// Celowo pominięto formy będące innym wyrazem, np. „kolegą”, „majom”, „widzem” i „energi”.
const L = "\\p{L}";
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

export const endings = any(past, infinitive, ywuje, dative, instrumental, first, irregular, numeral, genitive, softened);
