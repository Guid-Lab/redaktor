import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { compareScope } from "./scope.mjs";
import { clock } from "./cpu-clock.mjs";

const run = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] });

// Jedno „nie” w obu zdaniach, ale przy innej czynności w innej części zdania.
const moved = [
  ["Klient nie zgłosił, że towar jest uszkodzony.", "Klient zgłosił, że towar nie jest uszkodzony."],
  ["Kierownik nie powiedział, że projekt jest opóźniony.", "Kierownik powiedział, że projekt nie jest opóźniony."],
  ["Nie twierdzę, że raport zawiera błędy.", "Twierdzę, że raport nie zawiera błędów."],
  ["Nie wiemy, czy dostawa dotrze w piątek.", "Wiemy, że dostawa nie dotrze w piątek."],
  ["Nie polecamy tego produktu osobom, które mają alergię.", "Polecamy ten produkt osobom, które nie mają alergii."],
  ["Nie ulega wątpliwości, że termin płatności minął.", "Termin płatności nie minął."],
  ["Nie jest wykluczone, że termin dostawy się przesunie.", "Termin dostawy nie przesunie się."],
  ["Nie ma dowodów, że urządzenie było uszkodzone.", "Urządzenie nie było uszkodzone."],
  ["Nie jest tajemnicą, że koszty rosną.", "Koszty nie rosną."],
  ["Lekarz nie stwierdził, że pacjent jest zdolny do pracy.", "Lekarz stwierdził, że pacjent nie jest zdolny do pracy."],
  ["Nie wiadomo, czy zamówienie zostało wysłane.", "Wiadomo, że zamówienie nie zostało wysłane."],
  ["Nie ustalono, czy pracownik znał procedurę.", "Ustalono, że pracownik nie znał procedury."],
  ["Świadek nie zeznał, że oskarżony był na miejscu.", "Świadek zeznał, że oskarżonego nie było na miejscu."],
  ["Regulamin nie mówi, że zwrot jest płatny.", "Regulamin mówi, że zwrot nie jest płatny."],
  ["Nie pamiętam, czy drzwi zostały zamknięte.", "Pamiętam, że drzwi nie zostały zamknięte."],
  ["Producent nie deklaruje, że urządzenie jest wodoodporne.", "Producent deklaruje, że urządzenie nie jest wodoodporne."],
  ["Nie sprawdziliśmy, czy pliki zostały usunięte.", "Sprawdziliśmy, że pliki nie zostały usunięte."],
];
// Przeczenie stoi przy tej samej czynności albo przenosi się bez zmiany sensu.
const same = [
  ["Nie możesz zwrócić towaru po 30 dniach.", "Po 30 dniach towaru nie możesz zwrócić."],
  ["Nie jest wymagane zgłoszenie zmiany adresu.", "Zgłoszenie zmiany adresu nie jest wymagane."],
  ["Sprzedawca nie odpowiada za szkody, których nie zgłoszono.", "Za szkody, których nie zgłoszono, sprzedawca nie odpowiada."],
  ["Nie sądzę, że termin jest realny.", "Sądzę, że termin nie jest realny."],
  ["Nie wydaje mi się, żeby termin był realny.", "Wydaje mi się, że termin nie jest realny."],
  ["Nie wydaje się, żeby projekt był gotowy.", "Wydaje się, że projekt nie jest gotowy."],
  ["Urząd nie wydał decyzji w terminie.", "Decyzja nie została wydana przez urząd w terminie."],
  ["Klient nie odebrał paczki.", "Paczka nie została odebrana przez klienta."],
  ["Kto nie złoży wniosku, nie otrzyma dopłaty.", "Dopłaty nie otrzyma ten, kto nie złoży wniosku."],
  ["Nie udało się naprawić usterki.", "Usterki nie naprawiono."],
  ["Nie doszło do podpisania umowy.", "Umowy nie podpisano."],
  ["Nie jest prawdą, że firma zapłaciła.", "Firma nie zapłaciła."],
  ["Nie jest tak, że system działa bez zarzutu.", "System nie działa bez zarzutu."],
  ["Nie zdarzyło się, żeby dostawca spóźnił się z dostawą.", "Dostawca nie spóźnił się z dostawą."],
  ["Nie zdarza się, żeby kurier zgubił paczkę.", "Kurier nie gubi paczek."],
  ["Klient nie zapłacił, choć dostał fakturę.", "Klient dostał fakturę, ale nie zapłacił."],
  ["Nie wysłaliśmy towaru, bo klient nie zapłacił.", "Klient nie zapłacił, więc nie wysłaliśmy towaru."],
  ["Urząd nie odpowiedział na pismo, które wysłaliśmy w maju.", "Na pismo, które wysłaliśmy w maju, urząd nie odpowiedział."],
  ["Pracownik nie otrzymał premii, ponieważ nie wykonał planu.", "Ponieważ pracownik nie wykonał planu, nie otrzymał premii."],
  ["Zgłoszenie nie zostało rozpatrzone, bo wniosek był niepełny.", "Wniosek był niepełny, więc zgłoszenie nie zostało rozpatrzone."],
  ["Komisja nie przyjęła wniosku, który złożono po terminie.", "Wniosku, który złożono po terminie, komisja nie przyjęła."],
  ["Nie wolno otwierać obudowy, dopóki urządzenie jest podłączone.", "Dopóki urządzenie jest podłączone, obudowy otwierać nie wolno."],
  ["Klient nie zapłacił za towar, który zamówił.", "Klient zamówił towar, za który nie zapłacił."],
  ["Nie otrzymaliśmy odpowiedzi, chociaż wysłaliśmy pismo.", "Wysłaliśmy pismo, ale odpowiedzi nie otrzymaliśmy."],
  ["Urząd nie wydał decyzji, choć złożyliśmy wniosek.", "Urząd nie podjął decyzji, mimo że wniosek złożyliśmy."],
  ["Nie wiemy, kiedy dostawa dotrze.", "Dostawa dotrze, ale nie wiemy kiedy."],
  ["Klient, który nie zapłacił, otrzyma wezwanie.", "Wezwanie otrzyma klient, który nie zapłacił."],
  ["Nie zmieniamy cen, które obowiązują od stycznia.", "Ceny, które obowiązują od stycznia, się nie zmieniają."],
  ["Nie przetwarzamy danych, które podałeś w formularzu, w celach marketingowych.", "Danych, które podałeś w formularzu, nie przetwarzamy w celach marketingowych."],
  ["Wykonawca nie ponosi odpowiedzialności za opóźnienia, które wynikły z winy zamawiającego.", "Za opóźnienia, które wynikły z winy zamawiającego, wykonawca nie odpowiada."],
  ["Nie udostępniamy danych podmiotom, które działają poza UE.", "Podmiotom, które działają poza UE, danych nie udostępniamy."],
  ["System nie zapisuje hasła, które wpisujesz przy logowaniu.", "Hasło, które wpisujesz przy logowaniu, nie jest zapisywane przez system."],
  ["Sąd nie uwzględnił wniosku, ponieważ strona złożyła go po terminie.", "Strona złożyła wniosek po terminie, dlatego sąd go nie uwzględnił."],
  ["Nie trzeba zgłaszać, że adres się zmienił.", "Zmiany adresu nie trzeba zgłaszać."],
];

for (const [a, b] of moved) test("przeczenie przy innej czynności: " + a + " / " + b, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) {
    assert.deepEqual(run(x, y, markdown).changes.map(c => c.id), ["ZAKRES-NEGACJI"]);
  }
});
for (const [a, b] of same) test("przeczenie przy tej samej czynności: " + a + " / " + b, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(run(x, y, markdown).changes, []);
});

test("alarm wskazuje oba „nie” w ich zdaniach", () => {
  const before = "Regulamin bez zmian.\n\nKlient nie zgłosił, że towar jest uszkodzony.";
  const after = "Regulamin bez zmian.\n\nKlient zgłosił, że towar nie jest uszkodzony.";
  const [change] = run(before, after).changes;
  assert.equal(change.id, "ZAKRES-NEGACJI");
  assert.deepEqual([change.before.line, change.before.column, change.before.frag], [3, 8, "nie"]);
  assert.deepEqual([change.after.line, change.after.column, change.after.frag], [3, 26, "nie"]);
});

test("sąsiednie zdania z własnym przeczeniem nie zasłaniają zmiany i same jej nie tworzą", () => {
  const before = "Nie przyjmujemy zwrotów bez paragonu. Klient nie zgłosił, że towar jest uszkodzony. Kurier nie odebrał paczki.";
  const calm = "Zwrotów bez paragonu nie przyjmujemy. Klient nie zgłosił, że towar jest uszkodzony. Paczka nie została odebrana przez kuriera.";
  assert.deepEqual(run(before, calm).changes, []);
  const changes = run(before, "Zwrotów bez paragonu nie przyjmujemy. Klient zgłosił, że towar nie jest uszkodzony. Paczka nie została odebrana przez kuriera.").changes;
  assert.deepEqual(changes.map(c => c.id), ["ZAKRES-NEGACJI"]);
});

test("inny sygnał w tym samym zdaniu wystarcza, drugiego alarmu nie ma", () => {
  const changes = run("Jeśli nie zapłacisz w terminie, naliczymy odsetki.", "Jeśli zapłacisz w terminie, nie naliczymy odsetek.").changes;
  assert.ok(changes.length);
  assert.ok(!changes.some(c => c.id === "ZAKRES-NEGACJI"));
});

test("bez zmiany w tekście i bez „nie” po obu stronach lista zostaje pusta", () => {
  for (const [a, b] of [["Klient nie zgłosił uwag.", "Klient nie zgłosił uwag."], ["Termin mija w piątek.", "Termin nie mija w piątek."], ["Termin mija w piątek.", "Termin mija w sobotę."]]) {
    const changes = [];
    compareScope([[a], [b]], changes, new Set());
    assert.deepEqual(changes, []);
  }
});

test("długi dokument z przeczeniami nie spowalnia porównania", () => {
  const long = (make, n) => Array.from({ length: n }, (_, i) => make(i)).join(" ");
  const start = clock();
  const result = run(long(i => "Klient nr " + i + " nie zgłosił, że towar jest uszkodzony.", 400), long(i => "Klient nr " + i + " zgłosił, że towar nie jest uszkodzony.", 400));
  assert.ok(clock() - start < 6000);
  assert.equal(result.changes.filter(x => x.id === "ZAKRES-NEGACJI").length, 400);
  const again = clock();
  const repeated = run("Nie przyjmujemy zwrotów, których nie zgłoszono w punkcie 7. ".repeat(600), "Zwrotów, których nie zgłoszono w punkcie 7, nie przyjmujemy. ".repeat(600));
  assert.ok(clock() - again < 6000);
  assert.deepEqual(repeated.changes.filter(x => x.id === "ZAKRES-NEGACJI"), []);
});
