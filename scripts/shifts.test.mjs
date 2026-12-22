import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const run = (x, y) => audit(x, y).changes;

// Obowiązek, jego brak, możliwość i jej brak w czasie przeszłym, przyszłym i w trybie przypuszczającym.
for (const [a, b] of [
  ["Pracownicy nie musieli podpisać listy.", "Pracownicy nie mogli podpisać listy."],
  ["Nie musieli czekać.", "Nie mogli czekać."],
  ["Nie musiała odpowiadać.", "Nie mogła odpowiadać."],
  ["Nie musieliśmy płacić.", "Nie mogliśmy płacić."],
  ["Nie będzie musiał płacić.", "Nie będzie mógł płacić."],
  ["Musieli zapłacić.", "Mogli zapłacić."],
  ["Musiał zapłacić.", "Mógł zapłacić."],
  ["Musielibyśmy zapłacić.", "Moglibyśmy zapłacić."],
  ["Klient musiał podpisać umowę.", "Klient mógł podpisać umowę."],
  ["Klientka musiała podpisać umowę.", "Klientka mogła podpisać umowę."],
  ["Musiałem czekać.", "Mogłem czekać."],
  ["Musiałam czekać.", "Mogłam czekać."],
  ["Musieliśmy czekać.", "Mogliśmy czekać."],
  ["Będziesz musiał zapłacić.", "Będziesz mógł zapłacić."],
  ["Klient będzie musiał zapłacić.", "Klient będzie mógł zapłacić."],
  ["Nie mógł zapłacić.", "Nie musiał zapłacić."],
  ["Był zobowiązany zapłacić.", "Mógł zapłacić."],
  ["Miał obowiązek zapłacić.", "Miał prawo zapłacić."],
  ["Klient będzie mógł zwrócić towar.", "Klient będzie musiał zwrócić towar."],
  ["Uczestnicy byli zobowiązani podać adres.", "Uczestnicy byli uprawnieni podać adres."],
  ["Najemca nie był zobowiązany naprawiać dachu.", "Najemca nie mógł naprawiać dachu."],
  ["Musieliśmy wyjść wcześniej, a oni mogli zostać.", "Mogliśmy wyjść wcześniej, a oni musieli zostać."],
  ["Pracownicy musieli podpisać listę. Goście mogli wejść bez podpisu.", "Pracownicy mogli podpisać listę. Goście musieli wejść bez podpisu."],
  ["Klient nie mógł tego podpisać.", "Klient mógł tego nie podpisać."],
  ["Musiał to zrobić sam.", "Mógł tego nie zrobić sam."],
  ["Nie miał obowiązku złożyć odwołania.", "Nie miał możliwości złożyć odwołania."],
]) {
  test(`inna siła: ${a} → ${b}`, () => {
    const found = run(a, b).filter(c => c.id === "MODALNOSC");
    assert.ok(found.length > 0 && found.every(c => c.before && c.after), JSON.stringify(run(a, b)));
  });
}

// Początek, koniec i jeden dzień.
for (const [a, b] of [
  ["Zapłać do dziś.", "Zapłać dziś."],
  ["Raport trzeba oddać do dziś.", "Raport trzeba oddać dziś."],
  ["Oferta jest ważna do dziś.", "Oferta jest ważna dziś."],
  ["Sklep był do wczoraj zamknięty.", "Sklep był wczoraj zamknięty."],
  ["Od dziś obowiązuje nowy cennik.", "Dziś obowiązuje nowy cennik."],
  ["Dotąd nie płaciliśmy.", "Odtąd nie płacimy."],
  ["Dotychczas sklep był czynny.", "Odtąd sklep jest czynny."],
  ["Dotąd działało.", "Od teraz działa."],
  ["Wniosek można złożyć do dziś.", "Wniosek można złożyć dziś."],
  ["Wniosek można złożyć do dzisiaj.", "Wniosek można złożyć dzisiaj."],
  ["Oferta jest ważna do dziś.", "Oferta jest ważna od dziś."],
  ["Oferta obowiązywała do wczoraj.", "Oferta obowiązywała wczoraj."],
  ["Oferta obowiązywała do wczoraj.", "Oferta obowiązywała od wczoraj."],
  ["Promocja trwa od dziś.", "Promocja trwa do dziś."],
  ["Promocja trwa od dziś.", "Promocja trwa dziś."],
  ["Dotąd sklep był czynny.", "Odtąd sklep jest czynny."],
  ["Dotychczas sklep był czynny.", "Odtąd sklep był czynny."],
  ["Dotąd sklep był czynny.", "Odtąd sklep był czynny."],
  ["Do tej pory biuro działało zdalnie.", "Od tej pory biuro działało zdalnie."],
  ["Od tej pory biuro działa zdalnie.", "Do tej pory biuro działa zdalnie."],
  ["Odtąd nikt nie dzwonił.", "Dotąd nikt nie dzwonił."],
  ["Dotąd biuro było otwarte w soboty.", "Odtąd biuro było otwarte w soboty."],
  ["Bilety można kupić od dziś.", "Bilety można kupić dziś."],
  ["Do tego czasu sklep był zamknięty.", "Od tego czasu sklep był zamknięty."],
]) {
  test(`inna granica: ${a} → ${b}`, () => {
    const found = run(a, b).filter(c => c.id === "GRANICA");
    assert.equal(found.length, 1, JSON.stringify(run(a, b)));
    assert.ok(found[0].before && found[0].after);
  });
}

// Ta sama treść innymi słowami albo w innej kolejności.
for (const [a, b] of [
  ["Od tej pory płacimy przelewem.", "Odtąd płacimy przelewem."],
  ["Zapłać dzisiaj.", "Zapłać dziś."],
  ["Do dziś nie odpowiedział.", "Dotąd nie odpowiedział."],
  ["Raport oddaj do dziś.", "Do dziś oddaj raport."],
  ["Musieli zapłacić.", "Musiano zapłacić."],
  ["Musiał zapłacić.", "Był zmuszony zapłacić."],
  ["Musiał zapłacić.", "Miał obowiązek zapłacić."],
  ["Musieliśmy czekać.", "Trzeba było czekać."],
  ["Nie mógł przyjść.", "Nie był w stanie przyjść."],
  ["Mógł wybrać kolor.", "Miał możliwość wyboru koloru."],
  ["Mógł wybrać kolor.", "Wolno mu było wybrać kolor."],
  ["Będzie mógł zapłacić kartą.", "Będzie miał możliwość zapłacić kartą."],
  ["Musiał zapłacić.", "Musiała zapłacić."],
  ["Musiałem zapłacić.", "Musieliśmy zapłacić."],
  ["Kto musiał, ten zapłacił.", "Ten, kto musiał, zapłacił."],
  ["Mogło być gorzej.", "Bywa gorzej."],
  ["Mógłbyś zamknąć okno?", "Czy możesz zamknąć okno?"],
  ["Moglibyśmy się spotkać?", "Czy możemy się spotkać?"],
  ["Prosiłbym o odpowiedź.", "Proszę o odpowiedź."],
  ["Do dziś nikt nie odpisał.", "Dotąd nikt nie odpisał."],
  ["Do dziś nie wiadomo, kto wygrał.", "Dotychczas nie wiadomo, kto wygrał."],
  ["Zapłać do dziś.", "Zapłać najpóźniej dziś."],
  ["Zapłać do dziś włącznie.", "Zapłać do dzisiaj włącznie."],
  ["Dotąd nikt nie dzwonił.", "Do tej pory nikt nie dzwonił."],
  ["Odtąd biuro działa zdalnie.", "Od tej pory biuro działa zdalnie."],
  ["Od teraz biuro działa zdalnie.", "Odtąd biuro działa zdalnie."],
  ["Od dziś obowiązuje nowy cennik.", "Nowy cennik obowiązuje od dziś."],
  ["Od dziś obowiązuje nowy cennik.", "Od dzisiaj obowiązuje nowy cennik."],
  ["Dziś zaczyna obowiązywać nowy cennik.", "Od dziś obowiązuje nowy cennik."],
  ["Musiał zapłacić karę.", "Był zmuszony zapłacić karę."],
  ["Nie musiał składać wniosku.", "Nie miał obowiązku składać wniosku."],
  ["Klient będzie mógł zwrócić towar.", "Klient będzie miał prawo zwrócić towar."],
  ["Nie można było wejść.", "Nie wolno było wejść."],
  ["Można było wejść bez biletu.", "Wolno było wejść bez biletu."],
  ["Trzeba było złożyć wniosek.", "Należało złożyć wniosek."],
  ["Mógł nie przychodzić na zebranie.", "Nie musiał przychodzić na zebranie."],
  ["Nie mógł nie zapłacić rachunku.", "Musiał zapłacić rachunek."],
  ["Musieliśmy wyjść wcześniej, a oni mogli zostać.", "Oni mogli zostać, a my musieliśmy wyjść wcześniej."],
  ["Pracownicy musieli podpisać listę. Goście mogli wejść bez podpisu.", "Goście mogli wejść bez podpisu. Pracownicy musieli podpisać listę."],
  ["Regulamin obowiązuje od dziś.", "Od dzisiaj obowiązuje regulamin."],
  ["Dotąd biuro było otwarte w soboty.", "Do tej pory biuro było otwarte w soboty."],
  ["Od tej pory biuro jest zamknięte w soboty.", "Odtąd biuro jest zamknięte w soboty."],
  ["Dziś rusza sprzedaż biletów.", "Sprzedaż biletów rusza dziś."],
  ["Dziś rusza sprzedaż biletów.", "Od dziś trwa sprzedaż biletów."],
  ["Przeczytaj tekst dotąd, aż go zrozumiesz.", "Czytaj tekst, aż go zrozumiesz."],
  ["Spotkanie odbyło się dziś.", "Dzisiaj odbyło się spotkanie."],
  ["Mogła to być pomyłka.", "To mogła być pomyłka."],
  ["Wielkomiejskie życie mogło go zmęczyć.", "Życie w wielkim mieście mogło go zmęczyć."],
  ["Nie musiał tego robić.", "Mógł tego nie robić."],
  ["Klient nie musiał tego wtedy podpisywać.", "Klient mógł tego wtedy nie podpisywać."],
  ["Nie mogli przyjść na spotkanie.", "Nie byli w stanie przyjść na spotkanie."],
  ["Mógłby pan podejść do okienka?", "Czy może pan podejść do okienka?"],
  ["Pacjent musiał czekać dwie godziny.", "Dwie godziny musiał czekać pacjent."],
  ["Pracownik mógł wziąć urlop, ale musiał złożyć wniosek.", "Pracownik musiał złożyć wniosek, ale mógł wziąć urlop."],
  ["Gdyby musiał zapłacić, zrezygnowałby z umowy.", "Zrezygnowałby z umowy, gdyby musiał zapłacić."],
  ["Można było to zrobić szybciej.", "To można było zrobić szybciej."],
  ["Do dziś nie otrzymaliśmy odpowiedzi.", "Nie otrzymaliśmy dotąd odpowiedzi."],
  ["Od dziś do jutra biuro jest zamknięte.", "Biuro jest zamknięte od dziś do jutra."],
  ["Dziś kończy się nabór wniosków.", "Nabór wniosków trwa do dziś."],
  ["Dziś upływa termin składania wniosków.", "Termin składania wniosków upływa dziś."],
  ["Umowa wygasła wczoraj.", "Wczoraj wygasła umowa."],
  ["Od tego czasu sklep jest zamknięty.", "Sklep jest od tego czasu zamknięty."],
  ["Komisja mogła odrzucić wniosek i wezwać stronę. Strona musiała odpowiedzieć na wezwanie.", "Komisja mogła wezwać stronę i odrzucić wniosek. Strona musiała odpowiedzieć na wezwanie."],
  ["Książki trzeba oddać jutro.", "Jutro trzeba oddać książki."],
  ["Musiałby Pan wypełnić formularz.", "Trzeba by wypełnić formularz."],
  ["Zostali zmuszeni opuścić mieszkanie.", "Musieli opuścić mieszkanie."],
  ["Nie było można tam zaparkować.", "Nie można było tam zaparkować."],
  ["Nie miał możliwości złożyć odwołania.", "Nie mógł złożyć odwołania."],
]) {
  test(`bez alarmu: ${a} → ${b}`, () => assert.deepEqual(run(a, b), []));
}

test("wskazanie podaje wiersz zwrotu w obu wersjach", () => {
  const [force] = run("Witamy.\nKlient nie musiał podpisywać umowy.", "Witamy.\nKlient nie mógł podpisywać umowy.");
  assert.deepEqual([force.id, force.before.line, force.after.line], ["MODALNOSC", 2, 2]);
  const [edge] = run("Witamy.\nZapłać do dziś.", "Witamy.\nZapłać dziś.");
  assert.deepEqual([edge.id, edge.before.line, edge.after.line], ["GRANICA", 2, 2]);
});

// Ten sam zwrot w obu wersjach nie wycisza przeczenia dopisanego w innym miejscu zdania.
for (const [a, b] of [
  ["Wcześniej takie pary nie mogły zmienić miejsca bez alarmu.", "Wcześniej nie takie pary nie mogły zmienić miejsca bez alarmu."],
  ["Klient nie musiał podpisywać umowy w oddziale.", "Klient nie musiał podpisywać umowy nie w oddziale."],
  ["Rodzice nie mogli wejść na salę po rozpoczęciu egzaminu.", "Nie rodzice nie mogli wejść na salę po rozpoczęciu egzaminu."],
  ["Uczeń musiał oddać pracę w terminie.", "Nie uczeń musiał oddać pracę w terminie."],
]) {
  test(`dopisane przeczenie: ${a} → ${b}`, () => assert.ok(run(a, b).some(c => c.id === "NEGACJA"), JSON.stringify(run(a, b))));
}
for (const [a, b] of [
  ["Klient nie musiał tego robić w oddziale.", "Klient mógł tego nie robić w oddziale."],
  ["Klient nie musiał płacić, bo nie podpisał umowy.", "Klient nie był zobowiązany płacić, bo nie podpisał umowy."],
]) {
  test(`to samo przeczenie: ${a} → ${b}`, () => assert.deepEqual(run(a, b), []));
}
