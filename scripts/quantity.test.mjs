import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const marks = (text, mode = "redakcja", genre = "doc") =>
  lint(text, genre, mode).hits.filter(h => h.id === "LICZEBNIK-ODMIANA").map(h => h.frag);
const list = text => text.trim().split(/\s+/);
const each = (words, sentence, frag) => {
  for (const word of list(words)) assert.deepEqual(marks(sentence(word)), [frag(word)], sentence(word));
};
const quiet = (words, sentence) => {
  for (const word of list(words)) assert.deepEqual(marks(sentence(word)), [], sentence(word));
};

const months = "styczeń luty marzec kwiecień maj czerwiec lipiec sierpień wrzesień październik listopad grudzień";
const plural = "lata miesiące tygodnie kwartały metry kilometry centymetry milimetry kilogramy gramy litry hektary tysiące miliony miliardy punkty stopnie grosze egzemplarze";
const feminine = "osoby godziny minuty sekundy doby tony sztuki";
const genitive = "lat miesięcy tygodni kwartałów osób godzin minut sekund dób ton sztuk metrów kilometrów centymetrów milimetrów kilogramów gramów litrów hektarów tysięcy milionów miliardów punktów stopni egzemplarzy";
const she = `${feminine} strony umowy firmy kobiety sprawy faktury oferty kopie wersje pozycje opcje zmiany części grupy kategorie metody próby
  decyzje drogi szkoły klasy książki karty usługi spółki gminy noce lekcje tabele kolumny linie warstwy możliwości propozycje przyczyny zasady funkcje instytucje ustawy uchwały raty`;
const it = `lata miesiące dni tygodnie kwartały metry kilometry centymetry litry kilogramy tysiące miliony miliardy punkty egzemplarze dokumenty wnioski projekty pliki rozdziały etapy warianty
  przypadki sposoby powody błędy pokoje domy telefony samochody komputery okna zdania miejsca słowa zadania pytania rozwiązania konta stanowiska spotkania pisma sklepy budynki artykuły przepisy terminy`;
const manyWords = `pięć sześć siedem osiem dziewięć dziesięć jedenaście dwanaście trzynaście czternaście piętnaście szesnaście siedemnaście osiemnaście dziewiętnaście
  dwadzieścia trzydzieści czterdzieści pięćdziesiąt sześćdziesiąt siedemdziesiąt osiemdziesiąt dziewięćdziesiąt sto dwieście trzysta czterysta pięćset sześćset siedemset osiemset dziewięćset
  kilka kilkanaście kilkadziesiąt parę wiele`;

test("miesiąc w mianowniku po dniu miesiąca", () => {
  each(months, m => `Umowa z 5 ${m} 2026 r. wygasła.`, m => `5 ${m}`);
  each(months, m => `Wracam dnia 12 ${m}.`, m => `dnia 12 ${m}`);
  each("dzień dnia dniem dniu dn. od do poniedziałek wtorek środa środę środy czwartek piątek sobota sobotę soboty niedziela niedzielę niedzieli",
    w => `Biuro, ${w} 7 maj.`, w => `${w} 7 maj`);
  assert.deepEqual(marks("Spotkanie: poniedziałek, 7 maj."), ["poniedziałek, 7 maj"]);
  for (const end of ["1998", "br.", "r.", "roku"]) assert.deepEqual(marks(`Pismo z 31 maj ${end}`), ["31 maj"], end);
  for (const day of ["1", "09", "10", "25", "30"]) assert.deepEqual(marks(`Pismo z ${day} maj 2026`), [`${day} maj`]);
  for (const text of ["Umowa z 5 maja 2026 r.", "Czasopismo nr 5 maj 2026", "Numer 5 maj 2026", "Zeszyt 5 maj 2026", "Vol. 5 maj 2026", "Wydanie 5 maj 2026",
    "Tydzień 5 maj 2026", "Lekcja 5 maj 2026", "Zadanie 5 maj 2026", "Etap 5 maj 2026", "Poz. 5 maj 2026", "Pkt 5 maj 2026", "S. 5 maj 2026", "Kwota 45 maj 2026",
    "Wersja 2.5 maj 2026", "Mam 5 maj w zeszycie", "Maj 2026 był ciepły."]) assert.deepEqual(marks(text), [], text);
});

test("mianownik po liczbie, która wymaga dopełniacza", () => {
  each(plural, n => `To już 5 ${n}.`, n => `5 ${n}`);
  each(feminine, n => `Zostało 5 ${n}.`, n => `5 ${n}`);
  for (const n of ["0", "7", "10", "11", "12", "14", "19", "20", "21", "25", "31", "100", "112", "120", "125", "141"])
    assert.deepEqual(marks(`Zostało ${n} lata i ${n} osoby.`), [`${n} lata`, `${n} osoby`], n);
  for (const n of ["2", "3", "4", "22", "23", "34", "92", "102", "124"]) assert.deepEqual(marks(`Mijają ${n} lata, są ${n} osoby.`), [], n);
  quiet("od do z ze około okolo około koło podczas dla bez poza sprzed wobec według powyżej poniżej", p => `Czynne ${p} 5 godziny.`);
  assert.deepEqual(marks("Czynne ok. 5 godziny."), []);
  quiet(`art art. ust ust. pkt pkt. lit. nr nr. poz. rozdz. zał. tab. rys. str. st. s. vol. godz. kl. § numer punkt punkcie podpunkcie podrozdziale artykuł artykule ustęp ustępie paragraf paragrafie
    tabela tabeli załącznik załączniku rozdział rozdziale etap etapie grupa grupie klasa klasie krok kroku poziom poziomie moduł module wiersz wierszu kolumna kolumnie lekcja lekcji
    zadanie zadaniu wersja wersji faza fazie część części rok roku zeszyt zeszycie wydanie wydaniu tydzień dzień`, w => `Zob. ${w} 5 osoby.`);
  each("czas głos potok kurs", w => `Ten ${w} 5 osoby.`, () => "5 osoby");
  for (const text of ["Trwa 1,5 godziny.", "Trwa 1, 5 godziny.", "Trwa 1 , 5 godziny.", "Trwa 1.5 godziny.", "O 12:15 minuty mijały.", "To 1/5 godziny.",
    "Światło w 1/299 792 458 sekundy.", "Model A5 osoby.", "Mam 5 lat i 12 miesięcy.", "Wpisz 5 osobom zgodę."]) assert.deepEqual(marks(text), [], text);
});

test("dopełniacz po 2, 3 i 4", () => {
  each(genitive, n => `Umowa przez 3 ${n} obowiązuje.`, n => `przez 3 ${n}`);
  each("przez za na co trwa trwają trwał trwała trwało potrwa ma mają miał miała miało", v => `Projekt ${v} 24 miesięcy.`, v => `${v} 24 miesięcy`);
  assert.deepEqual(marks("Wrócę za 2–3 lat."), ["za 2–3 lat"]);
  each("lat miesięcy tygodni godzin minut sekund", n => `Było to 2 ${n} temu.`, n => `2 ${n} temu`);
  quiet("około ok. koło", p => `Było to ${p} 3 lat temu.`);
  for (const text of ["Nie trwa 3 miesięcy.", "Umowa trwa 12 miesięcy.", "Przez 3 miesiące.", "W ciągu 4 miesięcy.", "Było to 2 lata temu.", "Było to 12 lat temu.",
    "Stało się 5 lat temu."]) assert.deepEqual(marks(text), [], text);
});

test("liczba 1 i termin w dniach", () => {
  each(`${genitive} ${plural} dni`, n => `Zostało 1 ${n}.`, n => `1 ${n}`);
  quiet("lub albo i do niż", w => `Od 0 ${w} 1 lat.`);
  assert.deepEqual(marks("Ani 1 lat."), ["1 lat"]);
  for (const text of ["Od 0–1 lat.", "Od 0-1 lat.", "Został 1 miesiąc.", "Została 1 osoba.", "Brakuje 1 osoby.", "Trwa 21 dni.", "Trwa 0,1 sekundy."]) assert.deepEqual(marks(text), [], text);
  for (const start of ["w ciągu", "w terminie", "przez"])
    for (const noun of ["dzień", "dnia"]) {
      assert.deepEqual(marks(`Zapłać ${start} 14 ${noun}.`), [`${start} 14 ${noun}`]);
      assert.deepEqual(marks(`Zapłać ${start} 1 ${noun}.`), []);
    }
  for (const text of ["Zapłać w terminie 14 dni.", "Zapłać w ciągu 14 dnia miesiąca.", "Zapłać w terminie 14 dnia każdego miesiąca.", "Zapłać w terminie do 14 dnia miesiąca."])
    assert.deepEqual(marks(text), [], text);
});

test("ułamek dziesiętny, „i pół” oraz półtora", () => {
  const nouns = `${genitive} ${plural} dni`;
  each(nouns, n => `Razem 2,5 ${n}.`, n => `2,5 ${n}`);
  for (const half of ["i pół", "półtora", "półtorej"]) each(nouns, n => `Minęło trzy ${half} ${n}.`, n => `${half} ${n}`);
  for (const text of ["Razem 2,5 miesiąca.", "Razem 2,5 godziny.", "Razem 2,5 raza.", "Minęło dwa i pół roku.", "Minęło półtora miesiąca.", "Minęło półtorej godziny.",
    "Sekcja 1.2,5 lat.", "Data 12.10,5 lat."]) assert.deepEqual(marks(text), [], text);
});

test("rodzaj liczebnika „dwa” i „dwie”", () => {
  for (const two of ["dwa", "oba", "obydwa"]) each(she, n => `Mamy ${two} ${n}.`, n => `${two} ${n}`);
  for (const two of ["dwie", "obie", "obydwie"]) each(it, n => `Mamy ${two} ${n}.`, n => `${two} ${n}`);
  for (const two of ["dwa", "oba", "obydwa"]) quiet(it, n => `Mamy ${two} ${n}.`);
  for (const two of ["dwie", "obie", "obydwie"]) quiet(she, n => `Mamy ${two} ${n}.`);
});

test("liczebnik zapisany słownie", () => {
  for (const n of ["dwa", "dwie", "trzy", "cztery"]) each(genitive, g => `Mamy ${n} ${g}.`, g => `${n} ${g}`);
  each(manyWords.trim(), n => `Mamy ${n} miesiące.`, n => `${n} miesiące`);
  each(`${plural} ${feminine}`, n => `Mamy pięć ${n}.`, n => `pięć ${n}`);
  quiet(genitive, g => `Mamy pięć ${g}.`);
  quiet("pierwszy drugi trzeci czwarty piąty szósty siódmy ósmy dziewiąty dziesiąty jedenasty dwudziesty trzydziesty", o => `Rok dwa tysiące ${o}.`);
  each("pierwszy drugi trzeci czwarty piąty szósty siódmy ósmy dziewiąty dziesiąty jedenasty dziewiętnasty dwudziesty trzydziesty", o => `Rok dwutysięczny ${o}.`, o => `dwutysięczny ${o}`);
  for (const pair of ["dwutysięcznego piątego", "dwutysięcznym drugim", "dwutysięcznym piątym", "dwutysięcznego trzeciego", "dwutysięcznego drugiego"])
    assert.deepEqual(marks(`Rok ${pair}.`), [pair]);
  for (const text of ["Rok dwutysięczny był ciepły.", "Dwie trzecie osób.", "Trzy tysiące osób.", "Kilka razy lata."]) assert.deepEqual(marks(text), [], text);
});

test("sygnał działa we wszystkich trybach i gatunkach", () => {
  for (const mode of ["redakcja", "korekta", "audyt"])
    for (const genre of ["doc", "ui", "legal", "science"])
      assert.deepEqual(marks("Zostało 5 osoby.", mode, genre), ["5 osoby"], `${mode} ${genre}`);
  assert.equal(lint("Zostało 5 osoby.", "doc", "redakcja").hits.find(h => h.id === "LICZEBNIK-ODMIANA").cls, "SPRAWDŹ");
  assert.deepEqual(marks("Zostało 5 OSOBY."), ["5 OSOBY"]);
});

test("długie ciągi liczb nie spowalniają skanu", () => {
  const start = performance.now();
  for (const text of ["111 ".repeat(20000), "/123" + " 123".repeat(20000) + " osoby", "5 maj ".repeat(12000), "w ciągu 14 ".repeat(6000), "przez" + " ".repeat(60000) + "4", "5" + " ".repeat(60000) + "lat"])
    lint(text, "doc", "korekta");
  assert.ok(performance.now() - start < 3000);
});
