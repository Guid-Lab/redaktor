import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const found = (text, genre = "doc", mode = "redakcja") =>
  lint(text, genre, mode).hits.filter(hit => hit.id === "DOPELNIACZ").map(hit => hit.frag);
const list = text => text.trim().split(/\s*[|\n]\s*/);
const missed = phrases => phrases.filter(phrase => found(`Dziś ${phrase}.`)[0] !== phrase);
const flagged = phrases => phrases.filter(phrase => found(`Dziś ${phrase}.`).length);

test("DOPELNIACZ: czasowniki łączące się z dopełniaczem", () => {
  assert.deepEqual(missed(list(`
    szukam pracę | poszukasz firmę | poszukujemy firmę | poszukiwał drogocenną monetę | potrzebuję zgodę | potrzebowała kartę
    używam tę funkcję | nadużywał władzę | używaj tą metodę | użyć nazwę | użyła nazwę | użyjesz opcję | użyto metodę
    słucham muzykę | posłuchaj piosenkę | unikam rozmowę | unikniesz karę | pilnuję córkę | pilnować bramę
    przestrzegają zasadę | wymaga zgodę | dotyczy umowę | dotyczą umowę | udzielić pożyczkę | dokonał przebudowę
    dokonuje zmianę | dokonywać zmianę | oczekujemy zapłatę | oczekiwać zapłatę | żądam zapłatę | zażądał zapłatę
    bronić drużynę | bronię drużynę | bronimy drużynę | bronicie drużynę | bronisz drużynę | bronił drużynę | broniła drużynę | bronili drużynę
    broniłem drużynę | broniąc drużynę | brakuje wodę | zabrakło wodę | brakowało wodę | zabraknie wodę
    uczyć się matematykę | nauczyć się matematykę | uczę się matematykę | uczy się matematykę | uczysz się matematykę | uczymy się matematykę
    uczycie się matematykę | uczą się matematykę | uczyła się matematykę | uczyli się matematykę | uczyłem się matematykę
    obawiam się karę | domaga się zapłatę | spodziewam się zapłatę | pozbyć się wadę | podjąć się pracę | podjął się pracę | podjęła się pracę | podjęli się pracę
  `)), []);
});

test("DOPELNIACZ: przeczenie i rzeczownik na -ę", () => {
  assert.deepEqual(missed(list(`
    nie ma rację | nie mam rację | nie masz rację | nie mamy rację | nie macie rację | nie mają rację | nie mając rację | nie mieć rację | nie mieli rację | nie mieliśmy rację
    nie miał rację | nie miała rację | nie miałem rację | nie miały rację | nie miałyśmy rację
    nie czyta książkę | nie przeczyta książkę | nie otrzyma pensję | nie dostaje pensję | nie dostanie pensję | nie poda nazwę | nie podaje nazwę
    nie zawiera nazwę | nie posiada licencję | nie zmieni nazwę | nie zmienia nazwę | nie ponosi winę | nie określa datę | nie obejmuje usługę | nie pobiera opłatę
    nie robi przerwę | nie zrobi przerwę | nie widzi różnicę | nie zna mapę | nie lubi szkołę | nie kupi szafę | nie spełnia normę
    nie zwraca uwagę | nie stanowi przeszkodę | nie zapewnia ochronę
    nie dam książkę | nie kupiłeś szafę | nie kupiłaś szafę | nie kupiłyśmy szafę | nie wziął kurtkę | nie wykryto usterkę | nie obejmuje nazwę | nie mogąc znaleźć pracę | nie znam sprawę | nie rozumiem sprawę | nie kupimy szafę | nie kupisz szafę | nie kupicie szafę | nie kupują szafę | nie robić przerwę | nie zakończyć pracę
    nie buduję szkołę | nie buduje szkołę | nie kupiła szafę | nie kupiło szafę | nie kupił szafę | nie kupili szafę | nie zamknięto szkołę | nie wysłano paczkę | nie kupując szafę
    nie mam jeszcze pracę | nie mam już pracę | nie podam ci książkę | nie podam mi książkę | nie podam mu książkę | nie podam jej książkę | nie podam nam książkę
    nie podam wam książkę | nie podam im książkę | nie kupimy sobie szafę | nie mam też pracę | nie mam żadną pracę | nie znam tę osobę | nie znam tą osobę
  `)), []);
});

test("DOPELNIACZ: czasownik pomocniczy z przeczeniem", () => {
  assert.deepEqual(missed(list(`
    nie mogę znaleźć pracę | nie mogą znaleźć pracę | nie mogła znaleźć pracę | nie mógł znaleźć pracę | nie może znaleźć pracę | nie możesz znaleźć pracę | nie możemy znaleźć pracę
    nie możecie znaleźć pracę | nie można znaleźć pracę | nie chcę zmienić pracę | nie chce zmienić pracę | nie chcesz zmienić pracę | nie chcemy zmienić pracę | nie chcecie zmienić pracę
    nie chcą zmienić pracę | nie chciał zmienić pracę | nie chciała zmienić pracę | nie chcieli zmienić pracę | nie umiem znaleźć pracę | nie umie znaleźć pracę | nie umiał znaleźć pracę
    nie potrafi znaleźć pracę | nie potrafię znaleźć pracę | nie potrafiła znaleźć pracę | nie muszę zmieniać pracę | nie musi zmieniać pracę | nie musisz zmieniać pracę
    nie musiał zmieniać pracę | nie wolno zmieniać nazwę | nie należy zmieniać nazwę | nie trzeba zmieniać nazwę | nie zamierzam zmieniać nazwę | nie zamierza zmieniać nazwę
    nie uda się znaleźć pracę | nie zamierzają zmieniać nazwę | nie udaje się znaleźć pracę | nie udało się znaleźć pracę | nie mogę strzec bramę | nie mogę tłuc szybę
  `)), []);
});

test("DOPELNIACZ: dopełnienie bez końcówki -ę", () => {
  assert.deepEqual(missed(list(`
    używam telefon | używasz telefon | używają telefon | używali telefon | używać telefon | używaj telefon | używając telefon | użyto telefon | użyć telefon | użyj telefon | użyjcie telefon
    potrzebuję czas | uczę się język | uczymy się język | słucham pańskie gadanie | oczekuję odpowiedź | spodziewam się odpowiedź | podjąć się zadanie | potrzebuję twoją pomoc | potrzebujemy nowy sprzęt
    nie ma czas | nie mieć czas | nie mamy czas | nie mam czas | nie masz czas | nie macie czas | nie mają czas | nie mając czas | nie miałem czas | nie miałam czas | nie miałeś czas | nie mieli czas | nie mieliśmy czas
    nie mieliście czas | nie miałyśmy czas | nie miałyście czas | nie podano adres | nie wykryto problem | nie widzę problem | nie robię problem | nie kupuję samochód | nie kupuj samochód | nie otwieraj plik
    nie wybrano plik | nie widzimy problem | nie widzisz problem | nie widzicie problem | nie robicie wniosek
    nie mogę otworzyć plik | nie możesz otworzyć plik | nie możemy otworzyć plik | nie możecie otworzyć plik | nie można otworzyć plik | nie mogłem otworzyć plik | nie mogłam otworzyć plik | nie mogliśmy otworzyć plik
    nie chcę otworzyć plik | nie chcesz otworzyć plik | nie chcemy otworzyć plik | nie chcecie otworzyć plik | nie chcą otworzyć plik | nie chciałem otworzyć plik | nie chciałam otworzyć plik
    nie potrafię otworzyć plik | nie potrafisz otworzyć plik | nie potraficie otworzyć plik | nie potrafimy otworzyć plik | nie potrafią otworzyć plik | nie muszę otwierać plik | nie musisz otwierać plik | nie musimy otwierać plik | nie musicie otwierać plik
    nie wolno otwierać plik | nie należy otwierać plik | nie trzeba otwierać plik | nie udało się otworzyć plik | nie udaje się otworzyć plik | nie uda się otworzyć plik | nie mogę tłuc element
    nie mam żaden dokument | nie mam ten dokument | nie mam to zdjęcie | nie mam swój dokument | nie mam twój dokument | nie mam mój dokument | nie mam nasz dokument | nie mam wasz dokument | nie mam nasze zdjęcie
    nie mam swoje zdjęcie | nie mam twoje zdjęcie | nie mam moje zdjęcie | nie mam jego adres | nie mam jej adres | nie mam ich adres | nie mam nowy adres | nie mam pełny adres | nie mam krótki adres | nie mam drogi samochód | nie mam nowe hasło
    nie mam wielkie pole | nie mam pewną odpowiedź | nie mam jeszcze czas | nie mam uprawnienie | nie mam ubranie
  `)), []);
});

test("DOPELNIACZ: rzeczowniki o równym mianowniku i bierniku", () => {
  const nouns = list(`czas|kontakt|dostęp|telefon|komputer|laptop|internet|program|system|plik|klucz|kod|adres|sprzęt|samochód|język|numer|formularz|dokument|przycisk|szablon|skrypt|moduł
    serwer|tekst|obraz|link|folder|katalog|raport|wniosek|problem|wpływ|sens|powód|wybór|termin|budżet|projekt|produkt|profil|certyfikat|token|login|parametr|argument|element|lakier|krem|szampon
    pomoc|odpowiedź|treść|możliwość|pewność|wiadomość|umiejętność|świadomość|zdolność|płatność|wartość|prawo|hasło|konto|zdjęcie|wsparcie|słowo|pole|miejsce|narzędzie|mieszkanie|urządzenie`);
  assert.deepEqual(missed(nouns.map(noun => `nie mam ${noun}`)), []);
  const granted = list("kredyt|rabat|urlop|głos|wywiad|ślub|patronat|upust");
  assert.deepEqual(missed(granted.map(noun => `bank udzielił ${noun}`)).length, granted.length);
  assert.deepEqual(granted.filter(noun => found(`Bank udzielił ${noun}.`)[0] !== `udzielił ${noun}`), []);
  const done = list("zakup|wybór|wpis|zwrot|przelew|podział|odbiór|przegląd|pomiar");
  assert.deepEqual(done.filter(noun => found(`Klient dokonał ${noun}.`)[0] !== `dokonał ${noun}`), []);
});

test("bez DOPELNIACZ: poprawny przypadek", () => {
  assert.deepEqual(flagged(list(`
    szukam pracy | używam telefonu | nie mam czasu | nie mam racji | nie można otworzyć pliku | dostarczam paczkę | odmówię pomoc | oglądam książkę | mam rację | mam czas
    wymaganą zmianę | oczekiwaną zmianę | brakującą część i mapę | dokonaną zmianę | udzielony kredyt | dokonany wybór | dokonane zmiany i pracę | używane konto | używana kartę | używanego kartę | używanemu kartę | używanych kartę | używanym kartę | używanymi kartę | używanej kartę | używaniach kartę | wymagającą kartę | używanego auta połowę | żądaniach wynajdę
    użytkownikowi lokalizację | użytkowanie ziemię | przestrzegać matkę przed chorobą | przestrzegam nową klientkę przed ryzykiem | uczę się godzinę | nie czekam całą godzinę | potrzebuję trochę | potrzebuję parę
    nie boi się zwierzę | nie ma cię | nie rusza się niemowlę | nie obawiam się | nie mam tę | nie wiem chcę | nie mam proszę | nie moją pracę | nie swoją ofiarę | nie twoją pracę
    nie boli głowę | nie bolało głowę | nie obchodzi żonę | nie stać żonę | nie trwa minutkę | nie kosztowało fortunę | nie obchodziło żonę | nie nam nagrodę | nie sam nazwę | nie tam nagrodę | nie wam nagrodę | nie mają całą dobę
    nie tylko pracę | nie samą pracę | nie działa internet | może nie działać internet | nie może wystąpić połączenie | nie mogą powstać mieszkanie
    nie nasz problem | nie wasz problem | nie sam problem | nie tam problem | nie program system | nie rodzimy język | nie zimy termin | nie czyli problem | nie święto termin | nie rodzaj sprzęt | nie kraj problem
    nie zwyczaj język | nie klawisz numer | nie afisz tekst | nie swoją treść | nie moją treść | nie twoją treść | nie aplikacją system | nie czekałaś czas zbyt długi
    nie ulegają zmianie | nie podlegają wycenie | nie byłam wstanie | nie mają telefon i komputer | nie mają telefon oraz komputer | nie mają telefon albo komputer | nie mają telefon lub komputer
    nie jest to problem | ma dotyczyć sprawdzenie | może wymagać potwierdzenie | nie ma prawa część osób | nie arkusz plik | nie użyłeś wię-\ncej
  `)), []);
});

test("bez DOPELNIACZ: wyrazy na -ę, które nie są biernikiem tego zdania", () => {
  const words = list(`się|zię|cię|mię|trochę|troche|troszkę|troszeczkę|odrobinę|naprawdę|proszę|parę|połowę|chwilę|chwilkę|chwileczkę|godzinę|godzinkę|minutę|minutkę|sekundę|dobę|zimę|wiosnę|sobotę|niedzielę|środę|drogę|milę|tonę|złotówkę|stówę
    imię|ramię|plemię|znamię|brzemię|strzemię|siemię|ciemię|wymię|zwierzę|dziecię|niemowlę|pisklę|szczenię|kocię|cielę|prosię|źrebię|jagnię|kurczę|książę|dziewczę|pacholę|bliźnię|mogę|chcę|muszę|idę|będę`);
  assert.deepEqual(flagged(words.map(word => `nie mam ${word}`)), []);
});

test("DOPELNIACZ działa w korekcie i pomija kod", () => {
  assert.deepEqual(found("Nie znaleziono plik. Szukam pracę.", "ui", "korekta"), ["Nie znaleziono plik", "Szukam pracę"]);
  assert.deepEqual(found("Pole `szukam pracę` pokazuje błąd."), []);
});

test("długi tekst nie spowalnia DOPELNIACZ", () => {
  const start = performance.now();
  for (const part of ["nie mogę ", "nie ma ", "szukam ", "przestrzegam nową ", "nieć", "szuka", "udziela"]) found(part.repeat(8000));
  assert.ok(performance.now() - start < 5000);
});
