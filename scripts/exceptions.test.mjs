import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (x, y) => [...new Set(audit(x, y).changes.map(c => c.id))].sort().join();

// Inny warunek, kierunek, składnik albo postać dokumentu.
for (const [a, b, want] of [
  ["Lek podaje się na czczo.", "Lek podaje się po jedzeniu.", "PRZECIWIENSTWO"],
  ["Skopiuj dane do arkusza.", "Skopiuj dane z arkusza.", "PRZECIWIENSTWO"],
  ["Sala jest na parterze.", "Sala jest na piętrze.", "PRZECIWIENSTWO"],
  ["Bilet jest imienny.", "Bilet jest na okaziciela.", "PRZECIWIENSTWO"],
  ["Faktura jest w wersji papierowej.", "Faktura jest w wersji elektronicznej.", "PRZECIWIENSTWO"],
  ["Podpis musi być własnoręczny.", "Podpis musi być elektroniczny.", "PRZECIWIENSTWO"],
  ["Wybierz jedno: kawę albo herbatę.", "Wybierz kawę i herbatę.", "PRZECIWIENSTWO"],
  ["Lek bierz na czczo.", "Lek bierz w trakcie posiłku.", "PRZECIWIENSTWO"],
  ["Tabletkę połknij po posiłku.", "Tabletkę połknij na czczo.", "PRZECIWIENSTWO"],
  ["Pobierz raport do katalogu.", "Pobierz raport z katalogu.", "PRZECIWIENSTWO"],
  ["Prześlij plik do systemu.", "Pobierz plik z systemu.", "PRZECIWIENSTWO"],
  ["Biuro mieści się na parterze budynku.", "Biuro mieści się na poddaszu budynku.", "PRZECIWIENSTWO"],
  ["Szatnia znajduje się na pierwszym piętrze.", "Szatnia znajduje się w piwnicy.", "PRZECIWIENSTWO"],
  ["Bilet imienny kosztuje 50 zł.", "Bilet na okaziciela kosztuje 50 zł.", "PRZECIWIENSTWO"],
  ["Dokument opatrz podpisem elektronicznym.", "Dokument opatrz podpisem odręcznym.", "PRZECIWIENSTWO"],
  ["Złóż wniosek w wersji papierowej.", "Złóż wniosek w wersji elektronicznej.", "PRZECIWIENSTWO"],
  ["Płatność jest jednorazowa.", "Płatność jest cykliczna.", "PRZECIWIENSTWO"],
  ["Ściana jest nośna.", "Ściana jest działowa.", "PRZECIWIENSTWO"],
  ["Sprzęt jest nowy.", "Sprzęt jest używany.", "PRZECIWIENSTWO"],
  ["Grzyb jest jadalny.", "Grzyb jest trujący.", "PRZECIWIENSTWO"],
  ["Produkt zawiera gluten.", "Produkt jest bezglutenowy.", "PRZECIWIENSTWO"],
  ["Lek bierz na czczo.", "Lek bierz po śniadaniu.", "PRZECIWIENSTWO"],
  ["Lek bierz na czczo.", "Lek bierz podczas kolacji.", "PRZECIWIENSTWO"],
  ["Przelej środki na konto spółki.", "Przelej środki z konta spółki.", "PRZECIWIENSTWO"],
  ["Autobus jedzie do centrum.", "Autobus jedzie z centrum.", "PRZECIWIENSTWO"],
  ["Gabinet jest na drugim piętrze.", "Gabinet jest na parterze.", "PRZECIWIENSTWO"],
  ["Archiwum jest w piwnicy.", "Archiwum jest na poddaszu.", "PRZECIWIENSTWO"],
  ["Napój jest bezalkoholowy.", "Napój zawiera alkohol.", "PRZECIWIENSTWO"],
  ["Napój nie jest bezalkoholowy.", "Napój nie zawiera alkoholu.", "PRZECIWIENSTWO"],
  ["Chleb jest bezglutenowy.", "Chleb jest bezcukrowy.", "PRZECIWIENSTWO"],
  ["Podpis elektroniczny jest ważny.", "Podpis własnoręczny jest ważny.", "PRZECIWIENSTWO"],
  ["Wyślemy fakturę papierową.", "Wyślemy fakturę elektroniczną.", "PRZECIWIENSTWO"],
  ["Bilet jednorazowy kosztuje 5 zł.", "Bilet wielorazowy kosztuje 5 zł.", "PRZECIWIENSTWO"],
  ["Kupiliśmy nowy samochód.", "Kupiliśmy używany samochód.", "PRZECIWIENSTWO"],
  ["Akcje imienne dają głos.", "Akcje na okaziciela dają głos.", "PRZECIWIENSTWO"],
  ["Wybierz jedną opcję: A albo B.", "Wybierz opcje A i B.", "PRZECIWIENSTWO"],
  ["Można wybrać jedno danie: zupę lub sałatkę.", "Można wybrać danie: zupę i sałatkę.", "PRZECIWIENSTWO"],
]) test(`zmiana: ${a} → ${b}`, () => assert.equal(ids(a, b), want));

// Ten sam warunek albo składnik innymi słowami.
for (const [a, b, want] of [
  ["Zwrócimy pieniądze, chyba że towar był używany.", "Zwrócimy pieniądze, jeśli towar nie był używany.", ""],
  ["Bez zgody rodzica dziecko nie pojedzie.", "Dziecko pojedzie tylko za zgodą rodzica.", ""],
  ["Oddamy zaliczkę, chyba że odwołasz rezerwację.", "Oddamy zaliczkę, jeśli nie odwołasz rezerwacji.", ""],
  ["Oddamy zaliczkę, jeśli nie odwołasz rezerwacji.", "Oddamy zaliczkę, chyba że odwołasz rezerwację.", ""],
  ["Spotkanie odbędzie się w parku, chyba że będzie padać.", "Jeśli nie będzie padać, spotkanie odbędzie się w parku.", ""],
  ["Spotkanie odbędzie się w parku, chyba że będzie padać.", "Spotkanie odbędzie się w parku, o ile nie będzie padać.", ""],
  ["Umowa wygasa po roku, chyba że strony ją przedłużą.", "Umowa wygasa po roku, jeżeli strony jej nie przedłużą.", ""],
  ["Umowa wygasa po roku, jeżeli strony jej nie przedłużą.", "Umowa wygasa po roku, chyba że strony ją przedłużą.", ""],
  ["Dostęp jest bezpłatny, chyba że regulamin stanowi inaczej.", "Dostęp jest bezpłatny, jeśli regulamin nie stanowi inaczej.", ""],
  ["Dostęp jest bezpłatny, o ile regulamin nie stanowi inaczej.", "Dostęp jest bezpłatny, chyba że regulamin stanowi inaczej.", ""],
  ["Zapłacisz karę, chyba że zwrócisz książkę do piątku.", "Zapłacisz karę, jeśli nie zwrócisz książki do piątku.", ""],
  ["Nie wchodź, chyba że masz kask.", "Wchodź tylko w kasku.", ""],
  ["Nie wchodź, chyba że masz kask.", "Nie wchodź, jeśli nie masz kasku.", ""],
  ["Nie wydamy paczki, chyba że pokażesz dowód.", "Wydamy paczkę tylko wtedy, gdy pokażesz dowód.", ""],
  ["Nie wydamy paczki, chyba że pokażesz dowód.", "Nie wydamy paczki, jeśli nie pokażesz dowodu.", ""],
  ["Bez biletu nie wejdziesz.", "Wejdziesz tylko z biletem.", ""],
  ["Bez podpisu wniosek nie jest ważny.", "Wniosek jest ważny tylko z podpisem.", ""],
  ["Nie wejdziesz bez biletu.", "Wejdziesz tylko z biletem.", ""],
  ["Wejdziesz tylko z biletem.", "Bez biletu nie wejdziesz.", ""],
  ["Nie publikuj zdjęć bez zgody autora.", "Publikuj zdjęcia tylko za zgodą autora.", ""],
  ["Publikuj zdjęcia tylko za zgodą autora.", "Nie publikuj zdjęć bez zgody autora.", ""],
  ["Bez pozwolenia nie można budować.", "Można budować wyłącznie z pozwoleniem.", ""],
  ["Bez hasła nie otworzysz pliku.", "Plik otworzysz tylko z hasłem.", ""],
  ["Bez zgody dyrektora nie wyjdziesz.", "Wyjdziesz wyłącznie za zgodą dyrektora.", ""],
  ["Produkt nie zawiera cukru.", "Produkt jest bez cukru.", ""],
  ["Zapłacisz karę, chyba że odwołasz wizytę.", "Zapłacisz karę, jeśli nie odwołasz wizyty.", ""],
  ["Jeżeli nie odwołasz wizyty, zapłacisz karę.", "Zapłacisz karę, chyba że odwołasz wizytę.", ""],
  ["Umowa wygaśnie, chyba że strony ją przedłużą.", "Umowa wygaśnie, jeśli strony jej nie przedłużą.", ""],
  ["Bez karty nie otworzysz drzwi.", "Drzwi otworzysz tylko z kartą.", ""],
  ["Wniosku nie rozpatrzymy bez podpisu.", "Wniosek rozpatrzymy tylko z podpisem.", ""],
  ["Nie wchodź na budowę, chyba że masz kask.", "Wchodź na budowę tylko w kasku.", ""],
  ["Nie zawiera orzechów.", "Bez orzechów.", ""],
  ["Kwota nie zawiera podatku.", "Kwota jest bez podatku.", ""],
  ["Zadzwoń, o ile nie masz kodu.", "Zadzwoń, chyba że masz kod.", ""],
  ["Wejdziesz tylko wtedy, gdy masz bilet.", "Nie wejdziesz, jeśli nie masz biletu.", ""],
]) test(`bez zmiany: ${a} → ${b}`, () => assert.equal(ids(a, b), want));

test("miejsce przeczenia przy dwóch „bez” zostaje do oceny", () => {
  assert.equal(ids("Klient bez umowy nie płaci.", "Klient nie płaci bez umowy."), "ZAKRES-NEGACJI");
});

// „Bezglutenowy” i „bezalkoholowy” dopuszczają małą ilość składnika.
for (const [a, b] of [
  ["Produkt nie zawiera glutenu.", "Produkt jest bezglutenowy."],
  ["Napój nie zawiera alkoholu.", "Napój jest bezalkoholowy."],
  ["Napój jest bezalkoholowy.", "Napój nie zawiera alkoholu."],
]) test(`oznaczenie: ${a} → ${b}`, () => assert.equal(ids(a, b), "NEGACJA"));
