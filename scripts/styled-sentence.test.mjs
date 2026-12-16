import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const options = { markdown: [true, true] };
const changes = (a, b) => audit(a, b, options).changes;
const ids = (a, b) => changes(a, b).map(x => x.id).sort();
const place = (line, column, frag) => ({ line, column, frag });

// Zdanie A, zdanie B, słowa do wyróżnienia w A i odpowiadające im słowa w B.
const cases = [
  ["Termin wynosi 14 dni od otrzymania faktury.", "Termin wynosi 14 dni od wystawienia faktury.", ["POCZATEK-TERMINU"],
    ["otrzymania", "od otrzymania", "od", "otrzymania faktury", "14 dni od otrzymania"],
    ["wystawienia", "od wystawienia", "od", "wystawienia faktury", "14 dni od wystawienia"]],
  ["Zamawiający zapłaci w ciągu 14 dni od odbioru.", "Zamawiający zapłaci w ciągu 14 dni od zamówienia.", ["POCZATEK-TERMINU"],
    ["odbioru", "od odbioru", "odbioru."], ["zamówienia", "od zamówienia", "zamówienia."]],
  ["Najemca musi zapłacić czynsz do 10 dnia miesiąca.", "Wynajmujący musi zapłacić czynsz do 10 dnia miesiąca.", ["PODMIOT"],
    ["Najemca", "Najemca musi"], ["Wynajmujący", "Wynajmujący musi"]],
  ["Sklep jest otwarty codziennie z wyjątkiem niedziel.", "Sklep jest otwarty codziennie z wyjątkiem sobót.", ["WYJATEK"],
    ["niedziel", "z wyjątkiem niedziel", "wyjątkiem"], ["sobót", "z wyjątkiem sobót", "wyjątkiem"]],
  ["Szczegóły opisuje załącznik nr 2 do umowy.", "Szczegóły opisuje załącznik nr 3 do umowy.", ["LICZBA", "ODWOLANIE"],
    ["załącznik nr 2", "nr 2", "2", "załącznik"], ["załącznik nr 3", "nr 3", "3", "załącznik"]],
  ["Dokumenty należy złożyć przed podpisaniem umowy.", "Dokumenty należy złożyć po podpisaniu umowy.", ["RELACJA-CZASU"],
    ["przed podpisaniem", "przed", "podpisaniem umowy"], ["po podpisaniu", "po", "podpisaniu umowy"]],
  ["Anna przekazała Piotrowi klucze do biura.", "Piotr przekazał Annie klucze do biura.", ["ROLE"],
    ["Anna", "Piotrowi", "Anna przekazała Piotrowi"], ["Piotr", "Annie", "Piotr przekazał Annie"]],
  ["Jeśli klient zapłaci w terminie, otrzyma rabat.", "Jeśli klient nie zapłaci w terminie, otrzyma rabat.", ["NEGACJA", "TRESC-WARUNKU"],
    ["zapłaci", "klient zapłaci", "w terminie"], ["nie zapłaci", "klient nie zapłaci", "w terminie"]],
  ["Zwrot jest możliwy, jeśli towar jest nieużywany i ma metkę.", "Zwrot jest możliwy, jeśli towar jest nieużywany lub ma metkę.", ["SPOJNIK"],
    ["i", "nieużywany i ma", "jeśli"], ["lub", "nieużywany lub ma", "jeśli"]],
  ["Pracownik powinien zgłosić awarię przełożonemu.", "Pracownik może zgłosić awarię przełożonemu.", ["MODALNOSC"],
    ["powinien", "powinien zgłosić", "Pracownik"], ["może", "może zgłosić", "Pracownik"]],
  ["Opłata dotyczy tylko klientów indywidualnych.", "Opłata dotyczy klientów indywidualnych.", ["WARUNEK"],
    ["tylko", "tylko klientów", "klientów indywidualnych"], ["dotyczy", "klientów", "klientów indywidualnych"]],
  ["Wykonawca zrealizuje prace w terminie 30 dni od dnia zawarcia umowy.",
    "Wykonawca zrealizuje prace w terminie 30 dni od dnia przekazania placu budowy.", ["POCZATEK-TERMINU"],
    ["od dnia zawarcia umowy", "zawarcia umowy", "dnia zawarcia"], ["od dnia przekazania placu budowy", "przekazania placu", "dnia przekazania"]],
  ["Reklamację rozpatrujemy w ciągu 14 dni od jej otrzymania.", "Reklamację rozpatrujemy w ciągu 14 dni od jej zgłoszenia.", ["POCZATEK-TERMINU"],
    ["otrzymania", "jej otrzymania", "od jej otrzymania."], ["zgłoszenia", "jej zgłoszenia", "od jej zgłoszenia."]],
];
const marks = [["*", "*"], ["**", "**"], ["_", "_"], ["__", "__"], ["***", "***"], ["**_", "_**"]];
const styled = (text, word, [open, close]) => {
  const at = text.indexOf(word);
  assert.notEqual(at, -1);
  return text.slice(0, at) + open + word + close + text.slice(at + word.length);
};

for (const [a, b, expected, wordsA, wordsB] of cases) test("wyróżnienie nie zmienia odczytu sensu: " + a, () => {
  assert.deepEqual(ids(a, b), expected);
  for (const [n, word] of wordsA.entries()) for (const mark of marks) {
    const x = styled(a, word, mark), y = styled(b, wordsB[n], mark);
    assert.deepEqual(ids(x, y), expected, x + " → " + y);
    assert.deepEqual(ids(x, b), expected, x + " → " + b);
    assert.deepEqual(ids(a, y), expected, a + " → " + y);
    assert.deepEqual(changes(x, a), [], x);
    assert.deepEqual(changes(b, y), [], y);
  }
});

test("raport pokazuje fragment zdania z wyróżnieniem tak jak w dokumencie", () => {
  assert.deepEqual(changes("Termin wynosi 14 dni od **otrzymania** faktury.", "Termin wynosi 14 dni od **wystawienia** faktury."),
    [{ id: "POCZATEK-TERMINU", before: place(1, 22, "od **otrzymania** faktury"), after: place(1, 22, "od **wystawienia** faktury") }]);
  assert.deepEqual(changes("🧰 Opis. *Anna* przekazała **Piotrowi** klucze do biura.", "🧰 Opis. Piotr przekazał Annie klucze do biura."),
    [{ id: "ROLE", before: place(1, 9, "*Anna* przekazała **Piotrowi**"), after: place(1, 9, "Piotr przekazał Annie") }]);
  assert.deepEqual(changes("__Najemca__ musi zapłacić czynsz do 10 dnia miesiąca.", "***Wynajmujący*** musi zapłacić czynsz do 10 dnia miesiąca."),
    [{ id: "PODMIOT", before: place(1, 1, "__Najemca__ musi zapłacić czynsz do 10 dnia miesiąca."),
      after: place(1, 1, "***Wynajmujący*** musi zapłacić czynsz do 10 dnia miesiąca.") }]);
  assert.deepEqual(changes("Opłata dotyczy _tylko_ klientów indywidualnych.", "Opłata dotyczy klientów indywidualnych."),
    [{ id: "WARUNEK", before: place(1, 17, "tylko"), after: null }]);
});

test("zdanie wyróżnione w całości ma fragment bez znaczników zewnętrznych", () => {
  assert.deepEqual(changes("**Klient _musi_ podpisać umowę do _12 maja_ 2026 r.**", "Klient podpisuje umowę do 13 maja 2026 r."), [
    { id: "PODMIOT", before: place(1, 3, "Klient _musi_ podpisać umowę do _12 maja_ 2026 r."), after: place(1, 1, "Klient podpisuje umowę do 13 maja 2026 r.") },
    { id: "MODALNOSC", before: place(1, 11, "musi"), after: null },
    { id: "DATA", before: place(1, 35, "_12 maja_ 2026"), after: place(1, 27, "13 maja 2026") },
  ]);
});

test("etap w wyróżnionym początku terminu nie tworzy drugiej różnicy", () => {
  const a = "Termin: 7 dni od **otrzymania** faktury, etap _odbioru_.";
  const b = "Termin: 7 dni od **wystawienia** faktury, etap _odbioru_.";
  assert.deepEqual(changes(a, b),
    [{ id: "POCZATEK-TERMINU", before: place(1, 15, "od **otrzymania** faktury"), after: place(1, 15, "od **wystawienia** faktury") }]);
  assert.deepEqual(ids(a.replace(/[*_]/gu, ""), b.replace(/[*_]/gu, "")), ["POCZATEK-TERMINU"]);
});

test("granica na końcu wiersza przed wyróżnioną wartością", () => {
  const plain = "Raport należy złożyć do\n3 marca 2027 r.";
  for (const [text, column] of [
    ["Raport należy złożyć do\n*3* marca 2027 r.", 22],
    ["Raport należy złożyć do\n**3 marca** 2027 r.", 22],
    ["Raport należy złożyć __do\n3__ marca 2027 r.", 24],
    ["Raport należy złożyć *do*\n3 marca 2027 r.", 23],
    ["Raport należy złożyć do\n***3*** marca 2027 r.", 22],
  ]) {
    assert.deepEqual(changes(text, plain), [], text);
    assert.deepEqual(changes(plain, text), [], text);
    assert.deepEqual(changes(text, "Raport należy złożyć\n3 marca 2027 r."),
      [{ id: "GRANICA", before: place(1, column, "do"), after: null }], text);
  }
  assert.deepEqual(changes("Raport należy złożyć do\n*3* marca 2027 r.", "Raport należy złożyć od\n*3* marca 2027 r."),
    [{ id: "GRANICA", before: place(1, 22, "do"), after: place(1, 22, "od") }]);
  assert.deepEqual(changes("Zapłać, *kiedy*\n**klient** podpisze umowę.", "Zapłać, kiedy\nklient podpisze umowę."), []);
});

test("znaki dosłowne nie są wyróżnieniem zdania", () => {
  for (const [a, b] of [
    ["Najemca_musi* zapłacić czynsz.", "Wynajmujący_musi* zapłacić czynsz."],
    ["Plik **Najemca**.pdf musi trafić do biura.", "Plik **Wynajmujący**.pdf musi trafić do biura."],
  ]) assert.deepEqual(changes(a, b), audit(a, b).changes, a);
  const marked = "Klient *musi* podpisać umowę.", plain = "Klient musi podpisać umowę.";
  assert.deepEqual(changes(marked, plain), []);
});
