import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { clock } from "./cpu-clock.mjs";

const run = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] });
const ids = (x, y, markdown) => run(x, y, markdown).changes.map((c) => c.id);
const title = (a, b) => `${a} → ${b}`.replaceAll("\n", " / ");
const both = (a, b, check) => { for (const [x, y] of [[a, b], [b, a]]) for (const markdown of [true, false]) check(ids(x, y, markdown), title(x, y)); };

// Dwie różne role w tej samej osobie: z tekstu nie wynika, kto co robi.
for (const [a, b] of [
  ["Najemca płaci czynsz. Wynajmujący usuwa usterki.", "Płacisz czynsz. Usuwasz usterki."],
  ["Najemca płaci czynsz, a wynajmujący usuwa usterki.", "Płacisz czynsz i usuwasz usterki."],
  ["Najemcy płacą czynsz. Wynajmujący usuwają usterki.", "Płacicie czynsz. Usuwacie usterki."],
  ["Pracownik składa wniosek. Pracodawca wypłaca premię.", "Składasz wniosek. Wypłacasz premię."],
  ["Sprzedawca wysyła towar. Kupujący płaci za przesyłkę.", "Wysyłamy towar. Płacimy za przesyłkę."],
  ["Klient składa wniosek. Klient opłaca składkę.", "Składasz wniosek. Opłacamy składkę."],
  ["Klient podpisał umowę. Doradca odebrał dokumenty. Kierownik zatwierdził wniosek.", "Podpisałeś umowę. Doradca odebrał dokumenty. Zatwierdziłeś wniosek."],
  ["Najemca musi zapłacić czynsz. Wynajmujący musi usunąć usterki.", "Musisz zapłacić czynsz. Musisz usunąć usterki."],
  ["Wykonawca powinien oddać dzieło. Zamawiający powinien zapłacić.", "Powinieneś oddać dzieło. Powinieneś zapłacić."],
  ["Uczestnik może zgłosić projekt. Organizator może odwołać konkurs.", "Możesz zgłosić projekt. Możesz odwołać konkurs."],
]) test(`Zgłaszamy dwie role zapisane jako jeden odbiorca: ${title(a, b)}`, () =>
  both(a, b, (list, name) => assert.equal(list.filter((id) => id === "PODMIOT").length, 1, `${name}: ${list}`)));

// Jedna rola jako „ty”, druga jako „my” albo nazwana: wiadomo, kto co robi.
for (const [a, b] of [
  ["Najemca płaci czynsz. Wynajmujący usuwa usterki.", "Płacisz czynsz. Usuwamy usterki."],
  ["Klient składa wniosek. Klient opłaca składkę.", "Składasz wniosek. Opłacasz składkę."],
  ["Kupujący płaci za przesyłkę. Klient odbiera towar.", "Płacisz za przesyłkę. Odbierasz towar."],
  ["Najemca płaci czynsz. Wynajmujący usuwa usterki.", "Najemca płaci czynsz. Usterki usuwa wynajmujący."],
  ["Najemca płaci czynsz. Wynajmujący usuwa usterki.", "Płacisz czynsz. Jako wynajmujący usuwasz usterki."],
  ["Klient składa wniosek. Urząd wydaje decyzję.", "Składasz wniosek. Urząd wydaje decyzję."],
]) test(`Nie zgłaszamy czytelnej zmiany odbiorcy: ${title(a, b)}`, () =>
  both(a, b, (list, name) => assert.deepEqual(list, [], name)));

test("Nagłówek z nazwą roli wskazuje nowego odbiorcę", () => {
  const list = ids("Najemca płaci czynsz. Wynajmujący usuwa usterki.", "## Najemca\n\nPłacisz czynsz.\n\n## Wynajmujący\n\nUsuwasz usterki.");
  assert.ok(!list.includes("PODMIOT"), String(list));
});

// Warunek zapisany w drugiej osobie pozostaje tym samym warunkiem.
for (const [a, b] of [
  ["Towar można zwrócić, jeśli klient zapłacił kartą.", "Towar można zwrócić, jeśli zapłaciłeś kartą."],
  ["Towar można zwrócić, jeśli klient ma paragon.", "Towar można zwrócić, jeśli masz paragon."],
  ["Jeśli klient nie odbierze paczki, wraca ona do nadawcy.", "Jeśli nie odbierzesz paczki, wraca ona do nadawcy."],
  ["Jeżeli użytkownik zapomni hasła, system wyśle link.", "Jeśli zapomnisz hasła, system wyśle link."],
  ["Gdy pracownik zachoruje, przełożony szuka zastępstwa.", "Gdy zachorujesz, przełożony szuka zastępstwa."],
  ["Jeśli uczestnicy zrezygnują, zwracamy opłatę.", "Jeśli zrezygnujecie, zwracamy opłatę."],
  ["Jeśli klientka zapłaciła kartą, zwracamy pieniądze na konto.", "Jeśli zapłaciłaś kartą, zwracamy pieniądze na konto."],
  ["Jeśli pracownik chce wziąć urlop, składa wniosek.", "Jeśli chcesz wziąć urlop, składasz wniosek."],
  ["Jeśli najemca sam usunie usterkę, zwrócimy mu koszty.", "Jeśli sam usuniesz usterkę, zwrócimy ci koszty."],
  ["Składkę opłaca pracodawca, jeśli pracownik zarabia mniej niż płaca minimalna.", "Składkę opłaca pracodawca, jeśli zarabiasz mniej niż płaca minimalna."],
  ["Jeśli klient jest niezadowolony z usługi, wymieniamy towar.", "Jeśli jesteś niezadowolony z usługi, wymieniamy towar."],
]) test(`Nie zgłaszamy warunku zapisanego w drugiej osobie: ${title(a, b)}`, () =>
  both(a, b, (list, name) => assert.deepEqual(list, [], name)));

for (const [a, b, id = "TRESC-WARUNKU"] of [
  ["Jeśli klient nie odbierze paczki, wraca ona do nadawcy.", "Jeśli odbierzesz paczkę, wraca ona do nadawcy.", "NEGACJA"],
  ["Towar można zwrócić, jeśli klient zapłacił kartą.", "Towar można zwrócić, jeśli zapłaciłeś gotówką."],
  ["Towar można zwrócić, jeśli klient ma paragon.", "Towar można zwrócić, jeśli masz fakturę."],
  ["Umowa wygasa, jeżeli najemca przestanie płacić czynsz.", "Umowa wygasa, jeśli zaczniesz płacić czynsz."],
  ["Umowa wygasa, jeśli przestanie płacić czynsz.", "Umowa wygasa, jeśli przestaniesz płacić czynsz."],
  ["Składkę opłaca pracodawca, jeśli pracownik zarabia mniej niż płaca minimalna.", "Składkę opłaca pracodawca, jeśli zarabiasz więcej niż płaca minimalna."],
]) test(`Zgłaszamy inny warunek w drugiej osobie: ${title(a, b)}`, () =>
  both(a, b, (list, name) => assert.ok(list.includes(id), `${name}: ${list}`)));

// „Pozwala”, „umożliwia” i „posiada uprawnienia” to zgoda, tak jak „można” i „możesz”.
for (const [a, b] of [
  ["Aplikacja pozwala na sprawdzenie salda.", "W aplikacji możesz sprawdzić saldo."],
  ["Program umożliwia eksport danych.", "W programie można eksportować dane."],
  ["Regulamin nie pozwala na palenie w pokojach.", "Nie wolno palić w pokojach."],
  ["System nie umożliwia zmiany loginu.", "W systemie nie można zmienić loginu."],
  ["Karta pozwala płacić za granicą.", "Kartą możesz płacić za granicą."],
  ["Ustawienia pozwalają na zmianę języka.", "W ustawieniach można zmienić język."],
  ["Administrator posiada uprawnienia do usuwania kont.", "Administrator może usuwać konta."],
  ["Moderatorzy mają uprawnienia do edycji wpisów.", "Moderatorzy mogą edytować wpisy."],
  ["Użytkownik nie posiada uprawnień do edycji.", "Użytkownik nie może edytować."],
  ["Wnioskodawca posiada prawo do odwołania.", "Wnioskodawca może się odwołać."],
  ["Zgodę można wycofać w każdym czasie.", "Zgodę można wycofać w każdej chwili."],
  ["Możesz wycofać zgodę w każdym momencie.", "Możesz wycofać zgodę w dowolnym momencie."],
  ["Umowę można rozwiązać w każdym czasie.", "Umowę można rozwiązać w dowolnej chwili."],
  ["Powinieneś zmienić hasło.", "Powinnaś zmienić hasło."],
  ["Powinniśmy zmienić plan.", "Plan powinniśmy zmienić."],
  ["Zadzwoń od razu po awarii.", "Zadzwoń zaraz po awarii."],
  ["Od razu widać różnicę.", "Widać różnicę."],
]) test(`Nie zgłaszamy tej samej zgody innymi słowami: ${title(a, b)}`, () =>
  both(a, b, (list, name) => assert.deepEqual(list, [], name)));

for (const [a, b, id = "MODALNOSC"] of [
  ["Aplikacja pozwala na sprawdzenie salda.", "W aplikacji trzeba sprawdzić saldo."],
  ["System umożliwia generowanie raportów.", "Musisz generować raporty."],
  ["Administrator posiada uprawnienia do usuwania kont.", "Administrator musi usuwać konta."],
  ["Klient może zrezygnować z umowy.", "Możesz zrezygnować z umowy."],
  ["Zgodę można wycofać w każdym czasie.", "Zgodę można wycofać w tym czasie.", "ZAKRES"],
  ["Powinieneś zmienić hasło.", "Musisz zmienić hasło."],
  ["Powinniście wysłać raport.", "Możecie wysłać raport."],
  ["Nie powinieneś zmieniać hasła.", "Powinieneś zmieniać hasło.", "NEGACJA"],
  ["Zadzwoń od razu.", "Zadzwoń.", "TERMIN"],
  ["Zadzwoń od razu.", "Zadzwoń jutro.", "TERMIN"],
  ["Zadzwoń niezwłocznie.", "Zadzwoń natychmiast.", "TERMIN"],
]) test(`Zgłaszamy inną siłę lub osobę: ${title(a, b)}`, () =>
  both(a, b, (list, name) => assert.ok(list.includes(id), `${name}: ${list}`)));

for (const [a, b] of [
  ["Regulamin nie pozwala na palenie w pokojach.", "Wolno palić w pokojach."],
  ["System umożliwia zmianę loginu.", "W systemie nie można zmienić loginu."],
  ["Użytkownik nie posiada uprawnień do edycji.", "Użytkownik może edytować."],
]) test(`Zgłaszamy zgodę zamienioną na zakaz: ${title(a, b)}`, () =>
  both(a, b, (list, name) => assert.notDeepEqual(list, [], name)));

test("Zmianę roli na „ty” zgłaszamy raz, a kolejne trafiają do możliwych parafraz", () => {
  const { changes, paraphrases } = run(
    "Klient może zrezygnować z umowy. Klient musi zapłacić fakturę. Klient nie może przenieść umowy.",
    "Możesz zrezygnować z umowy. Musisz zapłacić fakturę. Nie możesz przenieść umowy.");
  assert.deepEqual(changes.map((c) => [c.id, c.before?.frag, c.after?.frag]), [["MODALNOSC", "może", "Możesz"]]);
  assert.ok(paraphrases.length >= 2, JSON.stringify(paraphrases));
});

test("Przy zmianie roli na „ty” nadal zgłaszamy zmienioną siłę", () => {
  const { changes } = run(
    "Klient może zrezygnować z umowy. Klient może zapłacić kartą.",
    "Możesz zrezygnować z umowy. Musisz zapłacić kartą.");
  assert.ok(changes.some((c) => c.id === "MODALNOSC" && c.after?.frag === "Musisz"), JSON.stringify(changes));
});

for (const [a, b] of [
  ["Zadzwoń niezwłocznie.", "Zadzwoń od razu."],
  ["Wyślij dokumenty natychmiast.", "Wyślij dokumenty jak najszybciej."],
  ["Zadzwoń od razu.", "Zadzwoń jak najszybciej."],
  ["Zadzwoń najszybciej, jak się da.", "Zadzwoń natychmiast."],
]) test(`Pilny termin innymi słowami to możliwa parafraza: ${title(a, b)}`, () => {
  for (const [x, y] of [[a, b], [b, a]]) {
    const { changes, paraphrases } = run(x, y);
    assert.deepEqual(changes, []);
    assert.deepEqual(paraphrases.map((p) => p.id), ["TERMIN"]);
  }
});

for (const [a, b] of [
  ["Zrób to najszybciej, jak się da.", "Zrób to jak najszybciej."],
  ["Odpowiedz najszybciej, jak to możliwe.", "Odpowiedz jak najszybciej."],
  ["Biegł najszybciej, jak mógł.", "Biegł jak najszybciej."],
  ["Załatw to możliwie najszybciej.", "Załatw to jak najszybciej."],
  ["Zgłoś usterkę w możliwie najkrótszym terminie.", "Zgłoś usterkę jak najprędzej."],
]) test(`„Najszybciej, jak się da” to ten sam termin co „jak najszybciej”: ${title(a, b)}`, () => {
  for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(run(x, y).changes, []);
});

for (const [a, b] of [
  ["Zrób to najszybciej, jak się da.", "Zrób to jutro."],
  ["Prześlij raport w możliwie najkrótszym terminie.", "Prześlij raport."],
]) test(`Zmieniony lub usunięty pilny termin to alarm: ${title(a, b)}`, () => {
  for (const [x, y] of [[a, b], [b, a]]) assert.ok(run(x, y).changes.some((c) => c.id === "TERMIN"));
});

test("Regulamin przepisany na „ty” zgłasza jedną zmianę siły, a pozostałe pokazuje jako możliwe parafrazy", () => {
  const { changes, paraphrases } = run(
    "1. Wypożyczający jest zobowiązany okazać dokument.\n2. Wypożyczający nie może przekazywać roweru innym osobom.\n3. Wypożyczający ma prawo zrezygnować z rezerwacji.\n4. Wypożyczający powinien oddać czysty rower.",
    "1. Musisz okazać dokument.\n2. Nie możesz przekazywać roweru innym osobom.\n3. Możesz zrezygnować z rezerwacji.\n4. Powinieneś oddać czysty rower.");
  assert.deepEqual(changes.map((c) => [c.id, c.after?.frag]), [["MODALNOSC", "Musisz"]]);
  assert.equal(paraphrases.length, 3, JSON.stringify(paraphrases));
});

test("Długi tekst przepisany na „ty” porównujemy w rozsądnym czasie", () => {
  const things = ["czynsz", "fakturę", "opłatę", "składkę", "rachunek", "karę", "ratę", "kaucję"];
  const rows = Array.from({ length: 400 }, (_, i) => [`Najemca płaci ${things[i % 8]} numer ${i + 1}, jeśli najemca ma konto ${i + 1}.`, `Płacisz ${things[i % 8]} numer ${i + 1}, jeśli masz konto ${i + 1}.`]);
  const start = clock();
  const list = ids(rows.map((x) => x[0]).join("\n\n"), rows.map((x) => x[1]).join("\n\n"));
  const spent = clock() - start;
  assert.ok(spent < 9000, `${Math.round(spent)} ms`);
  assert.deepEqual(list, []);
});
