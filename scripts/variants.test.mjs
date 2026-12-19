import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { joinVariants, variant } from "./variants.mjs";

const changes = (a, b) => audit(a, b).changes;

const same = [
  ["Dziadek jest starszy od wujka.", "Wujek jest młodszy od dziadka."],
  ["Dodaj miód zamiast cukru.", "Zamiast cukru dodaj miód."],
  ["Samochód jest droższy od motocykla.", "Motocykl jest tańszy od samochodu."],
  ["Wybierz stół zamiast biurka.", "Zamiast biurka wybierz stół."],
  ["Podobno dyrektor zrezygnował.", "Dyrektor podobno zrezygnował."],
  ["Podobno dyrektor zrezygnował.", "Ponoć dyrektor zrezygnował."],
  ["Prawdopodobnie zdążymy.", "Przypuszczalnie zdążymy."],
  ["Zapewne chodzi o błąd.", "Prawdopodobnie chodzi o błąd."],
  ["Firma zatrudnia więcej kobiet niż mężczyzn.", "Więcej kobiet niż mężczyzn zatrudnia firma."],
  ["Firma zatrudnia więcej kobiet niż mężczyzn w Polsce.", "Firma w Polsce zatrudnia więcej kobiet niż mężczyzn."],
  ["Jan jest starszy od Piotra.", "Jan jest starszy niż Piotr."],
  ["Jan jest starszy od Piotra.", "Od Piotra starszy jest Jan."],
  ["Wynajem jest tańszy niż zakup.", "Wynajem jest tańszy od zakupu."],
  ["Najpierw wyłącz prąd, potem zdejmij obudowę.", "Najpierw wyłącz prąd, a następnie zdejmij obudowę."],
  ["Bierz lek podczas jedzenia.", "Bierz lek w trakcie jedzenia."],
  ["Bierz lek w czasie jedzenia.", "Bierz lek podczas jedzenia."],
  ["Wniosek złóż elektronicznie.", "Wniosek złóż online."],
  ["Zamiast masła użyj oleju.", "Użyj oleju zamiast masła."],
  ["Zapłać, a potem podpisz umowę.", "Podpisz umowę, ale najpierw zapłać."],
  ["Wystarczy kopia dokumentu.", "Wystarczy kserokopia dokumentu."],
  ["Kurs jest dla dzieci, a raczej dla młodzieży.", "Kurs jest dla dzieci, a raczej dla nastolatków."],
  ["Trener jest wyższy od zawodnika.", "Zawodnik jest niższy od trenera."],
  ["Nowy model zużywa mniej prądu niż stary.", "Stary model zużywa więcej prądu niż nowy."],
  ["Sprawdź olej, a następnie uruchom silnik.", "Sprawdź olej, potem uruchom silnik."],
  ["Umowa obowiązuje rok.", "Umowa obowiązuje 12 miesięcy."],
  ["W tym czasie biuro jest zamknięte.", "Biuro jest w tym czasie zamknięte."],
  ["Wyślij wniosek pocztą elektroniczną.", "Wyślij wniosek mailowo."],
  ["Wyślij wniosek przez internet.", "Wyślij wniosek online."],
  ["Zgłoś to na piśmie.", "Zgłoś to pisemnie."],
  ["Podczas zabiegu nie pij wody.", "Nie pij wody podczas zabiegu."],
  ["Kot jest szybszy od psa.", "Pies jest wolniejszy od kota."],
  ["Koszty są wyższe niż przychody.", "Przychody są niższe niż koszty."],
  ["Zamiast dzwonić, napisz do nas.", "Napisz do nas, zamiast dzwonić."],
  ["Zamień wszystkie stare filtry na nowe.", "Wszystkie stare filtry zamień na nowe."],
  ["Jest więcej pytań niż odpowiedzi w tej ankiecie.", "W tej ankiecie jest więcej pytań niż odpowiedzi."],
  ["Wolę rower niż samochód, bo lubię ruch.", "Bo lubię ruch, wolę rower niż samochód."],
  ["Najpierw umyj ręce, potem przygotuj jedzenie.", "Przed przygotowaniem jedzenia umyj ręce."],
  ["Pracował dzień w dzień bez przerwy.", "Bez przerwy pracował dzień w dzień."],
  ["Bez umowy nie pracuje.", "Nie pracuje bez umowy."],
  ["Z dnia na dzień było gorzej.", "Z dnia na dzień sytuacja się pogarszała."],
];
for (const [a, b] of same)
  test(`ten sam sens: ${a} → ${b}`, () => {
    assert.deepEqual(changes(a, b), []);
    assert.deepEqual(changes(b, a), []);
  });

const changed = [
  ["Zamiast cukru dodaj miód.", "Zamiast miodu dodaj cukier."],
  ["Zamiast zamka zamontuj rygiel.", "Zamiast rygla zamontuj zamek."],
  ["Wybierz stół zamiast biurka.", "Wybierz biurko zamiast stołu."],
  ["Samochód jest droższy niż motocykl.", "Motocykl jest droższy niż samochód."],
  ["Samochód jest droższy od motocykla.", "Motocykl jest droższy od samochodu."],
  ["Ojciec jest wyższy od syna.", "Syn jest wyższy od ojca."],
  ["Dziadek jest starszy od wujka.", "Wujek jest starszy od dziadka."],
  ["Zamień cukier na miód.", "Zamień miód na cukier."],
  ["Zwrot jest możliwy tylko w sklepie.", "Zwrot jest możliwy w sklepie."],
  ["Zwrot jest możliwy tylko w sklepie.", "Zwrot jest możliwy także w sklepie."],
  ["Każdy uczestnik dostanie dyplom.", "Niektórzy uczestnicy dostaną dyplom."],
  ["Wszystkie okna są nowe.", "Większość okien jest nowa."],
  ["Zawsze zamykaj drzwi.", "Zwykle zamykaj drzwi."],
  ["Podobno dyrektor zrezygnował.", "Dyrektor zrezygnował."],
  ["Dyrektor prawdopodobnie zrezygnuje.", "Dyrektor zrezygnuje."],
  ["Pociąg odjeżdża z Krakowa do Gdańska.", "Pociąg odjeżdża z Gdańska do Krakowa."],
  ["Przed zabiegiem weź tabletkę.", "Po zabiegu weź tabletkę."],
  ["Wpłać zaliczkę, zanim podpiszesz umowę.", "Wpłać zaliczkę, gdy podpiszesz umowę."],
  ["Firma zatrudnia więcej kobiet niż mężczyzn.", "Firma zatrudnia więcej mężczyzn niż kobiet."],
  ["Ceny wzrosły o 5%.", "Ceny wzrosły do 5%."],
  ["Ceny wzrosły o 5%.", "Ceny wzrosły o 5 punktów procentowych."],
  ["Dokument podpisuje najemca albo wynajmujący.", "Dokument podpisuje najemca i wynajmujący."],
  ["Mimo deszczu mecz się odbył.", "Z powodu deszczu mecz się odbył."],
  ["Lek działa, choć jest tani.", "Lek działa, bo jest tani."],
  ["Możesz wysłać wniosek.", "Musisz wysłać wniosek."],
  ["Umowę można wypowiedzieć.", "Umowę trzeba wypowiedzieć."],
  ["Płatność gotówką lub kartą.", "Płatność gotówką i kartą."],
  ["Dziecko może jechać bez opiekuna.", "Dziecko może jechać z opiekunem."],
  ["Cena netto wynosi 100 zł.", "Cena brutto wynosi 100 zł."],
  ["Najpierw wyłącz prąd, potem zdejmij obudowę.", "Najpierw zdejmij obudowę, potem wyłącz prąd."],
  ["Wystarczy kopia dokumentu.", "Wystarczy oryginał dokumentu."],
  ["Jan jest starszy od Piotra.", "Piotr jest starszy od Jana."],
  ["Sąd uchylił decyzję.", "Sąd utrzymał decyzję."],
  ["Zakaz wjazdu nie dotyczy rowerów.", "Zakaz wjazdu dotyczy rowerów."],
  ["Wyniki poznamy najwcześniej w maju.", "Wyniki poznamy najpóźniej w maju."],
  ["Bierz lek przed jedzeniem.", "Bierz lek podczas jedzenia."],
  ["Lek podaje się dożylnie.", "Lek podaje się domięśniowo."],
  ["Wszyscy oprócz Jana przyszli.", "Wszyscy z Janem przyszli."],
  ["Firma rzekomo zalega z płatnością.", "Firma zalega z płatnością."],
  ["Przesyłka chyba dotrze jutro.", "Przesyłka dotrze jutro."],
  ["Zapewne chodzi o błąd.", "Chodzi o błąd."],
  ["Raczej nie zdążymy.", "Nie zdążymy."],
  ["Wolimy pociąg niż samolot.", "Wolimy samolot niż pociąg."],
  ["Wynajem jest tańszy niż zakup.", "Zakup jest tańszy niż wynajem."],
  ["Kraków jest większy niż Lublin.", "Lublin jest większy niż Kraków."],
  ["Zamiast masła użyj oleju.", "Zamiast oleju użyj masła."],
  ["Kurs jest raczej dla początkujących niż dla ekspertów.", "Kurs jest raczej dla ekspertów niż dla początkujących."],
  ["Zamień stary filtr na nowy.", "Zamień nowy filtr na stary."],
  ["Najpierw zapłać, a następnie wyślij potwierdzenie.", "Najpierw wyślij potwierdzenie, a następnie zapłać."],
  ["Zapłać, a potem podpisz umowę.", "Podpisz umowę, a potem zapłać."],
  ["Bierz lek po jedzeniu.", "Bierz lek w trakcie jedzenia."],
  ["Nie otwieraj drzwi w czasie jazdy.", "Nie otwieraj drzwi po jeździe."],
  ["Zajęcia odbywają się stacjonarnie.", "Zajęcia odbywają się online."],
  ["Lek podaje się doustnie.", "Lek podaje się podskórnie."],
  ["Dołącz oryginały faktur.", "Dołącz kopie faktur."],
  ["Płać gotówką.", "Płać kartą."],
  ["Opłatę wnosi się przelewem.", "Opłatę wnosi się gotówką."],
  ["On raczej nie przyjdzie.", "On nie przyjdzie."],
  ["Kurs potrwa raczej dwa dni.", "Kurs potrwa dwa dni."],
  ["Trener jest wyższy od zawodnika.", "Zawodnik jest wyższy od trenera."],
  ["Nowy model zużywa mniej prądu niż stary.", "Stary model zużywa mniej prądu niż nowy."],
  ["Szkoła wybrała rower zamiast hulajnogi.", "Szkoła wybrała hulajnogę zamiast roweru."],
  ["Wymień żarówkę halogenową na ledową.", "Wymień żarówkę ledową na halogenową."],
  ["Sprawdź olej, potem uruchom silnik.", "Uruchom silnik, potem sprawdź olej."],
  ["Sprawdź olej, a następnie uruchom silnik.", "Uruchom silnik, a następnie sprawdź olej."],
  ["Trwa rok szkolny.", "Trwa tydzień szkolny."],
  ["Zastrzyk podskórny boli.", "Zastrzyk domięśniowy boli."],
  ["Wyślij wniosek pocztą elektroniczną.", "Wyślij wniosek pocztą."],
  ["Zgłoś to na piśmie.", "Zgłoś to ustnie."],
  ["Zapłać blikiem.", "Zapłać kartą."],
  ["Przyjmujemy płatności gotówkowe.", "Przyjmujemy płatności bezgotówkowe."],
  ["Przed zabiegiem nie pij wody.", "Po zabiegu nie pij wody."],
  ["Przed zabiegiem nie pij wody.", "W trakcie zabiegu nie pij wody."],
  ["Koszty są wyższe niż przychody.", "Przychody są wyższe niż koszty."],
  ["Wszyscy pracują bez umowy.", "Nie wszyscy pracują bez umowy."],
];
for (const [a, b] of changed)
  test(`zmieniony sens: ${a} → ${b}`, () => {
    assert.notEqual(changes(a, b).length, 0);
    assert.notEqual(changes(b, a).length, 0);
  });

for (const [word, expected] of [
  ["rocznie", ["okres", "rok"]],
  ["domięśniowo", ["podanie", "domięśniowo"]],
  ["online", ["sposób", "elektronicznie"]],
  ["kartą", ["zapłata", "karta"]],
  ["oryginału", ["egzemplarz", "oryginał"]],
  ["dziennikarz", null],
  ["rocznica", null],
  ["miesięcznik", null],
  ["godzinka", null],
])
  test(`rodzina słowa: ${word}`, () => assert.deepEqual(variant(word), expected));

test("zwrot wielowyrazowy czytamy jak jedno słowo rodziny", () => {
  assert.equal(joinVariants("wyślij pocztą elektroniczną"), "wyślij elektronicznie");
  assert.equal(joinVariants("raz w miesiącu"), "co miesiącu");
  assert.equal(joinVariants("w trakcie jazdy"), "podczas jazdy");
});

// Strony porównania ze wspólnym rzeczownikiem: liczy się pierwsze słowo, które się różni.
const sideIds = (a, b, markdown) => audit(a, b, { markdown: [markdown, markdown] }).changes.map((c) => c.id);
for (const markdown of [true, false]) {
  for (const [a, b] of [
    ["Pakiet podstawowy jest tańszy niż pakiet rozszerzony.", "Pakiet rozszerzony jest droższy niż pakiet podstawowy."],
    ["Plan roczny jest tańszy od planu miesięcznego.", "Plan miesięczny jest droższy od planu rocznego."],
    ["Bilet normalny jest droższy niż bilet ulgowy.", "Bilet ulgowy jest tańszy niż bilet normalny."],
    ["Samochód osobowy jest lżejszy niż samochód ciężarowy.", "Samochód ciężarowy jest cięższy niż samochód osobowy."],
  ])
    test(`wspólny rzeczownik, ten sam sens (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => {
      assert.deepEqual(sideIds(a, b, markdown), []);
      assert.deepEqual(sideIds(b, a, markdown), []);
    });
  for (const [a, b] of [
    ["Pakiet podstawowy jest tańszy niż pakiet rozszerzony.", "Pakiet rozszerzony jest tańszy niż pakiet podstawowy."],
    ["Bilet normalny jest droższy niż bilet ulgowy.", "Bilet ulgowy jest droższy niż bilet normalny."],
    ["Samochód osobowy jest lżejszy niż samochód ciężarowy.", "Samochód ciężarowy jest lżejszy niż samochód osobowy."],
    ["Zamiast masła solonego użyj masła klarowanego.", "Zamiast masła klarowanego użyj masła solonego."],
  ])
    test(`wspólny rzeczownik, zamiana stron (${markdown ? "md" : "txt"}): ${a} → ${b}`, () => {
      assert.ok(sideIds(a, b, markdown).includes("PRZECIWIENSTWO"));
      assert.ok(sideIds(b, a, markdown).includes("PRZECIWIENSTWO"));
    });
}
