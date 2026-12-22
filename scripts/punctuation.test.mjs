import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const ids = ["ODSTEP", "PODWOJNY-ZNAK", "SKROT-ZAPIS", "LICZEBNIK-ZAPIS", "PRZECINEK-W-SPOJNIKU"];
const marks = (text, mode = "redakcja", genre = "doc") =>
  lint(text, genre, mode).hits.filter(x => ids.includes(x.id)).map(x => `${x.id}: ${x.frag}`);

const wrong = {
  "Umowa wygasa jutro , a aneks w piątek.": "ODSTEP: jutro ,",
  "Czy umowa wygasa jutro ?": "ODSTEP: jutro ?",
  "Umowa wygasa jutro .": "ODSTEP: jutro .",
  "Potrzebne są : dowód i wniosek.": "ODSTEP: są :",
  "Umowę zawarto w 2019 , a rozwiązano rok później.": "ODSTEP: 2019 ,",
  "Dołącz wniosek (druk nr 3) , a potem go podpisz.": "ODSTEP: ) ,",
  "Dołącz wniosek ,podpis i pełnomocnictwo.": "ODSTEP: wniosek ,",
  "Dołącz wniosek ( druk nr 3).": "ODSTEP: ( druk",
  "Dołącz wniosek (druk główny ).": "ODSTEP: główny )",
  "Wiem,że zdążymy.": "ODSTEP: Wiem,że",
  "Czekamy;potem dzwonimy.": "ODSTEP: Czekamy;potem",
  "Zdążymy?Tak, na pewno.": "ODSTEP: Zdążymy?Tak",
  "Wniosek złożono.Decyzja zapadnie jutro.": "ODSTEP: złożono.Decyzja",
  "Umowę zawarto w 2019r. w Krakowie.": "ODSTEP: 2019r.",
  "Umowę zawarto w 2019roku.": "ODSTEP: 2019roku",
  "Kupiono papier, tusz itd..": "PODWOJNY-ZNAK: itd..",
  "Wniosek złożono,, a decyzji brak.": "PODWOJNY-ZNAK: złożono,,",
  "Wniosek złożono,. Decyzji brak.": "PODWOJNY-ZNAK: złożono,.",
  "Czy zdążymy?. Tak.": "PODWOJNY-ZNAK: zdążymy?.",
  "Nie wiem….": "PODWOJNY-ZNAK: wiem….",
  "Nie wiem.... Może jutro.": "PODWOJNY-ZNAK: wiem....",
  "Kupiono m. in. papier.": "SKROT-ZAPIS: m. in.",
  "Kupiono m.in papier.": "SKROT-ZAPIS: m.in",
  "Kupiono m,in. papier.": "SKROT-ZAPIS: m,in.",
  "Rozmawiano m.in. z min. innymi osobami.": "SKROT-ZAPIS: min. innymi",
  "Kupiono sprzęt, np drukarkę.": "SKROT-ZAPIS: np",
  "Kupiono papier, tusz itd": "SKROT-ZAPIS: itd",
  "Kupiono papier (tusz itp) i drukarkę.": "SKROT-ZAPIS: itp",
  "Postępuj wg. instrukcji.": "SKROT-ZAPIS: wg.",
  "Opłata wynosi 100 zł. i jest stała.": "SKROT-ZAPIS: zł.",
  "Specjalista d/s kadr odpowie jutro.": "SKROT-ZAPIS: d/s",
  "Postępuj w/g instrukcji.": "SKROT-ZAPIS: w/g",
  "Wniosek złóż do 5-go maja.": "LICZEBNIK-ZAPIS: 5-go",
  "Budynek z lat 30-tych.": "LICZEBNIK-ZAPIS: 30-tych",
  "To budynek 5-cio kondygnacyjny.": "LICZEBNIK-ZAPIS: 5-cio",
  "To pokój 5-cioosobowy.": "LICZEBNIK-ZAPIS: 5-cioosobowy",
  "Urząd działa od 7. kwietnia.": "LICZEBNIK-ZAPIS: 7. kwietnia",
  "Zamek z XX. wieku.": "LICZEBNIK-ZAPIS: XX. wieku",
  "Zamek z XX. w. stoi do dziś.": "LICZEBNIK-ZAPIS: XX. w.",
  "Zapłacił, mimo, że nie musiał.": "PRZECINEK-W-SPOJNIKU: mimo, że",
  "Podczas, gdy jedni czekali, inni wyszli.": "PRZECINEK-W-SPOJNIKU: Podczas, gdy",
  "Poczekamy, chyba, że zadzwonisz.": "PRZECINEK-W-SPOJNIKU: chyba, że",
  "W miarę, jak rosły koszty, malał zysk.": "PRZECINEK-W-SPOJNIKU: W miarę, jak",
};

const correct = [
  "Umowa wygasa jutro, a aneks w piątek (druk nr 3).",
  "Zamki, np. w Krakowie, itd. Kupiono m.in. papier, tusz itp.",
  "Kupiono papier, tusz itd., a potem drukarkę.",
  "Opłata wynosi 100 zł. Jest stała.",
  "Pomiar wykonano według dr. Nowaka, wg instrukcji nr 5.",
  "Poczekaj... Może jutro. Nie wiem… Kto to wie?! Naprawdę?",
  "Wejdź na onet.pl, plik.txt i node.js.",
  "Zapis x , y oraz f(a , b ) to wzór.",
  "Odstęp . . . . . 12",
  "Zaznacz pole ( x ) albo ( ).",
  "Funkcje f(x) , g(y) są ciągłe.",
  "7. kwietnia podpisano umowę.",
  "Zob. Praca nad tekstem : zarys, Kraków : Universitas, 2019.",
  "Zob. Kowalska, Składnia : zarys, Kraków : Universitas, 2019.",
  "Przelicznik 1:2, godzina 12:30, stosunek a:b.",
  "Czytaj 12,5 kg i 3,14 oraz 1,2,3.",
  "Spotkamy się 7 kwietnia. Kwiecień będzie chłodny.",
  "Sąd wskazał punkt 7. Maja nie było.",
  "Budynek 5-kondygnacyjny z lat 30. XX wieku.",
  "Pokój 12-osobowy, dawka 5-mg i 3-krotnie.",
  "W XX w. powstał zamek. Karol II. Kwartał minął.",
  "Zapłacił, mimo że nie musiał, chyba że się mylę.",
  "Wiem tyle, że zdążymy, a mimo to, że pada, idę.",
  "Zapraszamy na Yahoo!. Portal działa.",
  "Adres jan,ewa@example.com i ścieżka /dane/plik,wersja.",
  "Parametr ?a=b;c=d oraz encja a&nbsp;b.",
];

for (const [text, hit] of Object.entries(wrong))
  test(`zgłasza: ${text}`, () => assert.deepEqual(marks(text), [hit]));

for (const text of correct)
  test(`pomija: ${text}`, () => assert.deepEqual(marks(text), []));

test("wiersze danych nie są zdaniami", () => {
  for (const text of ["kod,nazwa towaru,cena", "restrukturyzacyjny;restrukturalizacyjny", "imię;nazwisko rodowe;miasto", "0041..005A ; Common"])
    assert.deepEqual(marks(text), []);
  assert.deepEqual(marks("Wiem,że zdążymy"), ["ODSTEP: Wiem,że"]);
  assert.deepEqual(marks("Wiem,że zdążymy,bo mamy czas."), ["ODSTEP: Wiem,że", "ODSTEP: zdążymy,bo"]);
});

test("kod i adresy są pomijane", () => {
  assert.deepEqual(marks("Uruchom `a ,b` teraz."), []);
  assert.deepEqual(marks("```\nwynik , kod\n```"), []);
  assert.deepEqual(marks("Zob. https://example.com/a,b;c?d=1 na stronie."), []);
});

test("znaki działają w korekcie i w każdym gatunku", () => {
  for (const genre of ["doc", "ui", "legal", "science"])
    assert.deepEqual(marks("Wiem , że mimo, że pada, idziesz.", "korekta", genre), ["ODSTEP: Wiem ,", "PRZECINEK-W-SPOJNIKU: mimo, że"]);
});

test("długie ciągi nie spowalniają skanu znaków", () => {
  const start = performance.now();
  for (const text of ["a".repeat(80000), "słowo" + " ".repeat(60000) + ",", " ,".repeat(20000), "( ".repeat(20000), "7. ".repeat(20000), "mimo," + " ".repeat(60000) + "że", "są : a ".repeat(8000), "5" + " ".repeat(60000) + "zł. i", "od" + " ".repeat(200000) + "7. maja"])
    lint(text, "doc", "korekta");
  assert.ok(performance.now() - start < 3000);
});
