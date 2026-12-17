import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { plainLimits } from "./limits.mjs";
import { clock } from "./cpu-clock.mjs";

const changes = (a, b) => audit(a, b, { markdown: [true, true] }).changes;

const same = [
  ["Jeśli kupisz 10 sztuk lub więcej, dostaniesz rabat.", "Jeśli kupisz co najmniej 10 sztuk, dostaniesz rabat."],
  ["Jeśli kupisz 10 lub więcej sztuk, dostaniesz rabat.", "Jeśli kupisz przynajmniej 10 sztuk, dostaniesz rabat."],
  ["Jeżeli opóźnienie przekracza 14 dni, naliczamy odsetki.", "Jeżeli opóźnienie wynosi ponad 14 dni, naliczamy odsetki."],
  ["Jeżeli opóźnienie przekroczy 14 dni, naliczamy odsetki.", "Jeżeli opóźnienie przekracza 14 dni, naliczamy odsetki."],
  ["Jeśli kwota nie przekracza 500 zł, wystarczy paragon.", "Jeśli kwota wynosi najwyżej 500 zł, wystarczy paragon."],
  ["Jeśli kwota nie przekracza 500 zł, wystarczy paragon.", "Jeśli kwota nie jest wyższa niż 500 zł, wystarczy paragon."],
  ["Jeśli kwota jest niższa niż 500 zł, wystarczy paragon.", "Jeśli kwota wynosi mniej niż 500 zł, wystarczy paragon."],
  ["Jeśli kwota jest niższa niż 500 zł, wystarczy paragon.", "Jeśli kwota wynosi poniżej 500 zł, wystarczy paragon."],
  ["Jeśli temperatura jest wyższa niż 30°C, przerwij pracę.", "Jeśli temperatura przekracza 30°C, przerwij pracę."],
  ["Jeśli dziecko ma więcej niż 3 lata, płaci za bilet.", "Jeśli dziecko ma ponad 3 lata, płaci za bilet."],
  ["Jeśli klient ukończył 18 lat, może zawrzeć umowę.", "Jeśli klient ma co najmniej 18 lat, może zawrzeć umowę."],
  ["Jeżeli zużycie przekroczyło 200 kWh, rachunek rośnie.", "Jeżeli zużycie wyniosło ponad 200 kWh, rachunek rośnie."],
  ["Jeżeli zużycie przekroczyło 200 kWh, rachunek rośnie.", "Jeżeli zużycie było wyższe niż 200 kWh, rachunek rośnie."],
  ["Paczkę wyślemy kurierem, jeśli waży co najmniej 5 kg.", "Paczkę wyślemy kurierem, jeśli waży 5 kg lub więcej."],
  ["Paczkę wyślemy kurierem, jeśli waży maksymalnie 5 kg.", "Paczkę wyślemy kurierem, jeśli waży nie więcej niż 5 kg."],
  ["Rabat przysługuje, o ile zamówienie obejmuje minimum 20 sztuk.", "Rabat przysługuje, o ile zamówienie obejmuje co najmniej 20 sztuk."],
  ["Gdy ciśnienie spadnie poniżej 2 barów, wyłącz pompę.", "Gdy ciśnienie spadnie poniżej 2 barów, wyłącz pompę."],
  ["Jeśli wynik ≥ 5, zapisz go w karcie.", "Jeśli wynik wynosi co najmniej 5, zapisz go w karcie."],
  ["Jeśli faktura opiewa na ponad 10 000 zł, potrzebna jest zgoda dyrektora.", "Jeśli faktura opiewa na więcej niż 10 000 zł, potrzebna jest zgoda dyrektora."],
  ["Jeżeli w kursie weźmie udział 12 osób lub więcej, podzielimy grupę.", "Jeżeli w kursie weźmie udział co najmniej 12 osób, podzielimy grupę."],
  ["Jeżeli liczba zgłoszeń przewyższy 100, uruchomimy drugi termin.", "Jeżeli liczba zgłoszeń przekroczy 100, uruchomimy drugi termin."],
  ["Jeśli zamówisz pięć lub więcej książek, wysyłka jest bezpłatna.", "Jeśli zamówisz co najmniej pięć książek, wysyłka jest bezpłatna."],
  ["Jeśli spóźnisz się ponad 15 minut, wizyta przepada.", "Jeśli spóźnisz się więcej niż 15 minut, wizyta przepada."],
  ["Jeśli masz 65 lat lub więcej, zapłacisz mniej.", "Jeśli masz co najmniej 65 lat, zapłacisz mniej."],
  ["Jeśli zamówisz catering, zapłacisz 500 zł lub więcej.", "Jeśli zamówisz catering, zapłacisz co najmniej 500 zł."],
  ["Rabat wynosi 10% lub więcej, jeśli zamówisz z wyprzedzeniem.", "Rabat wynosi co najmniej 10%, jeśli zamówisz z wyprzedzeniem."],
  ["Jeśli zgłosi się 10 osób lub więcej i sala będzie wolna, ruszymy w maju.", "Jeśli zgłosi się co najmniej 10 osób i sala będzie wolna, ruszymy w maju."],
  ["Jeśli zgłosi się co najmniej 10 osób oraz wpłyną zaliczki, ruszymy w maju.", "Jeśli zgłosi się 10 osób lub więcej i wpłyną zaliczki, ruszymy w maju."],
  ["Jeżeli dochód nie przekracza 2000 zł na osobę, rodzina dostanie zasiłek.", "Jeżeli dochód nie jest większy niż 2000 zł na osobę, rodzina dostanie zasiłek."],
  ["Jeżeli powierzchnia przekracza 50 metrów, doliczamy opłatę.", "Jeżeli powierzchnia wynosi powyżej 50 metrów, doliczamy opłatę."],
  ["Jeżeli przerwa trwa krócej niż 3 lata, staż się liczy.", "Jeżeli przerwa trwa poniżej 3 lat, staż się liczy."],
  ["Jeżeli przerwa trwa dłużej niż 3 lata, staż się nie liczy.", "Jeżeli przerwa trwa ponad 3 lata, staż się nie liczy."],
  ["Gdy w kolejce stoi więcej niż dwadzieścia osób, otwieramy drugą kasę.", "Gdy w kolejce stoi ponad 20 osób, otwieramy drugą kasę."],
  ["Jeśli **kwota przekracza 500 zł**, dołącz fakturę.", "Jeśli kwota wynosi ponad 500 zł, dołącz fakturę."],
  ["Jeśli kwota przekracza\n500 zł, dołącz fakturę.", "Jeśli kwota wynosi ponad 500 zł, dołącz fakturę."],
  ["Nie wpuszczamy dzieci, chyba że mają 12 lat lub więcej.", "Nie wpuszczamy dzieci, chyba że mają co najmniej 12 lat."],
  ["Nie wpuszczamy dzieci, chyba że ukończyły 12 lat.", "Nie wpuszczamy dzieci, chyba że mają co najmniej 12 lat."],
  ["Jeśli drukujesz więcej niż 100 stron, użyj drukarki w holu.", "Jeśli drukujesz powyżej 100 stron, użyj drukarki w holu."],
  ["Jeśli auto ma 10 lat lub więcej, składka rośnie.", "Jeśli auto ma 10 i więcej lat, składka rośnie."],
  ["Jeśli awaria trwa pół godziny lub dłużej, zadzwoń.", "Jeśli awaria trwa co najmniej pół godziny, zadzwoń."],
  ["Jeśli przychód jest równy 100 tys. zł lub wyższy, potrzebny jest audyt.", "Jeśli przychód wynosi co najmniej 100 tys. zł, potrzebny jest audyt."],
  ["Jeśli przychód przekroczy 100 tys. zł, potrzebny jest audyt.", "Jeśli przychód będzie wyższy niż 100 tys. zł, potrzebny jest audyt."],
  ["Jeśli przyjdzie dwadzieścia osób, otworzymy drugą salę.", "Jeśli przyjdzie 20 osób, otworzymy drugą salę."],
  ["Jeśli zapłacisz w ciągu siedmiu dni, dostaniesz rabat.", "Jeśli zapłacisz w ciągu 7 dni, dostaniesz rabat."],
  ["Jeśli zapłacisz w ciągu 14 dni, dostaniesz rabat.", "Jeśli zapłacisz w ciągu dwóch tygodni, dostaniesz rabat."],
  ["Jeśli kwota wynosi 1000 zł, dołącz fakturę.", "Jeśli kwota wynosi 1 000 złotych, dołącz fakturę."],
  ["Jeśli spotkanie zacznie się o 9.00, przyjdź wcześniej.", "Jeśli spotkanie zacznie się o 9:00, przyjdź wcześniej."],
  ["Jeśli masz dwie recepty, pokaż obie.", "Jeśli masz 2 recepty, pokaż obie."],
  ["Jeżeli odczyn przekroczy 5 proc., przerwij.", "Jeżeli odczyn przekroczy 5%, przerwij."],
  ["Jeżeli umowa trwa 12 miesięcy, rabat rośnie.", "Jeżeli umowa trwa rok, rabat rośnie."],
  ["Jeżeli umowa trwa rok, rabat rośnie.", "Jeżeli umowa trwa 12 miesięcy, rabat rośnie."],
  ["Jeśli naprawa potrwa dłużej niż 14 dni, dostaniesz auto zastępcze.", "Jeśli naprawa potrwa ponad 14 dni, dostaniesz auto zastępcze."],
  ["Jeśli naprawa potrwa dłużej niż 14 dni, dostaniesz auto zastępcze.", "Jeśli naprawa potrwa dłużej niż czternaście dni, dostaniesz auto zastępcze."],
  ["Dostaniesz zwrot, jeśli opóźnienie przekroczy 60 minut.", "Dostaniesz zwrot, jeśli opóźnienie będzie większe niż 60 minut."],
  ["Jeśli pacjent ma 65 lat lub więcej, szczepienie jest bezpłatne.", "Jeśli pacjent ma co najmniej 65 lat, szczepienie jest bezpłatne."],
  ["Gdy temperatura przekroczy 30 stopni, skracamy zajęcia o 15 minut.", "Gdy temperatura będzie wyższa niż 30 stopni, skracamy zajęcia o 15 minut."],
  ["Dopłacisz 12 zł, jeżeli paczka waży więcej niż 5 kg.", "Dopłacisz 12 zł, jeżeli paczka waży ponad 5 kg."],
  ["Jeśli sklep nie odpowie w ciągu 14 dni, uznaje reklamację.", "Jeśli sklep nie odpowie w ciągu czternastu dni, uznaje reklamację."],
  ["Odsetki naliczamy, gdy zaległość przekracza 3 miesiące.", "Odsetki naliczamy, gdy zaległość jest dłuższa niż 3 miesiące."],
  ["Jeśli w grupie jest 15 osób lub więcej, przewodnik ma pomocnika.", "Jeśli w grupie jest przynajmniej 15 osób, przewodnik ma pomocnika."],
  ["Możesz odebrać dzień wolny, jeśli przepracujesz ponad 8 godzin.", "Możesz odebrać dzień wolny, jeśli przepracujesz więcej niż osiem godzin."],
  ["Kierownik zatwierdza wniosek, jeżeli kwota przekracza 500 zł.", "Kierownik zatwierdza wniosek, jeżeli kwota jest wyższa niż 500 zł."],
  ["Jeżeli kwota przekracza 500 zł, kierownik zatwierdza wniosek.", "Kierownik zatwierdza wniosek, jeżeli kwota jest wyższa niż 500 zł."],
  ["Serwis wymienia baterię, jeśli pojemność spadnie poniżej 80%.", "Serwis wymienia baterię, jeśli pojemność spadnie poniżej 80 procent."],
  ["Serwis wymienia telefon, jeśli naprawa trwa dłużej niż 14 dni.", "Jeśli naprawa trwa ponad 14 dni, serwis wymienia telefon."],
  ["Anna wyśle raport, jeśli zbierze 10 ankiet lub więcej.", "Anna wyśle raport, jeśli zbierze co najmniej 10 ankiet."],
  ["Wysyłamy przypomnienie, gdy zaległość przekracza 30 dni.", "Przypomnienie wysyłamy, gdy zaległość jest dłuższa niż 30 dni."],
  ["Anna wyśle Janowi raport, jeśli zbierze 10 ankiet lub więcej.", "Anna wyśle Janowi raport, jeśli zbierze co najmniej 10 ankiet."],
  ["Bank wysyła klientowi pismo, jeśli zaległość przekracza 30 dni.", "Bank wysyła klientowi pismo, jeśli zaległość jest dłuższa niż 30 dni."],
  ["Sprzedawca zwraca kupującemu pieniądze, jeżeli opóźnienie przekroczy 14 dni.", "Sprzedawca zwraca kupującemu pieniądze, jeżeli opóźnienie będzie dłuższe niż czternaście dni."],
  ["Jeżeli opóźnienie przekroczy 14 dni, sprzedawca zwraca kupującemu pieniądze.", "Sprzedawca zwraca kupującemu pieniądze, jeżeli opóźnienie przekroczy 14 dni."],
];
for (const [a, b] of same)
  test(`ten sam warunek: ${a} → ${b}`, () => {
    assert.deepEqual(changes(a, b), []);
    assert.deepEqual(changes(b, a), []);
  });

const changed = [
  ["Jeśli kupisz 10 sztuk lub więcej, dostaniesz rabat.", "Jeśli kupisz 10 sztuk, dostaniesz rabat."],
  ["Jeśli kupisz 10 sztuk lub więcej, dostaniesz rabat.", "Jeśli kupisz ponad 10 sztuk, dostaniesz rabat."],
  ["Jeśli kupisz 10 sztuk lub więcej, dostaniesz rabat.", "Jeśli kupisz 10 sztuk lub mniej, dostaniesz rabat."],
  ["Jeżeli opóźnienie przekracza 14 dni, naliczamy odsetki.", "Jeżeli opóźnienie wynosi 14 dni, naliczamy odsetki."],
  ["Jeżeli opóźnienie przekracza 14 dni, naliczamy odsetki.", "Jeżeli opóźnienie nie przekracza 14 dni, naliczamy odsetki."],
  ["Jeżeli opóźnienie przekracza 14 dni, naliczamy odsetki.", "Jeżeli opóźnienie wynosi co najmniej 14 dni, naliczamy odsetki."],
  ["Jeśli kwota nie przekracza 500 zł, wystarczy paragon.", "Jeśli kwota jest niższa niż 500 zł, wystarczy paragon."],
  ["Jeśli kwota nie przekracza 500 zł, wystarczy paragon.", "Jeśli kwota nie przekracza 600 zł, wystarczy paragon."],
  ["Jeśli klient ukończył 18 lat, może zawrzeć umowę.", "Jeśli klient ma ponad 18 lat, może zawrzeć umowę."],
  ["Jeżeli zużycie przekroczyło 200 kWh, rachunek rośnie.", "Jeżeli zużycie przekroczyłoby 200 kWh, rachunek rośnie."],
  ["Jeżeli zużycie przekroczyło 200 kWh, rachunek rośnie.", "Jeżeli zużycie przekroczy 200 kWh, rachunek rośnie."],
  ["Jeśli kwota przekracza 500 zł, wystarczy paragon.", "Jeśli masa przekracza 500 zł, wystarczy paragon."],
  ["Jeśli najemca przekracza 14 dni zwłoki, płaci karę.", "Jeśli wynajmujący przekracza 14 dni zwłoki, płaci karę."],
  ["Jeśli kupisz co najmniej 10 sztuk, dostaniesz rabat.", "Jeśli sprzedasz 10 sztuk lub więcej, dostaniesz rabat."],
  ["Paczkę wyślemy kurierem, jeśli waży co najmniej 5 kg.", "Paczkę wyślemy kurierem, jeśli waży mniej niż 5 kg."],
  ["Jeśli przychód przekroczy 100 tys. zł, potrzebny jest audyt.", "Jeśli przychód osiągnie 100 tys. zł, potrzebny jest audyt."],
  ["Jeśli zgłosi się 10 osób lub więcej i sala będzie wolna, ruszymy w maju.", "Jeśli zgłosi się co najmniej 10 osób lub sala będzie wolna, ruszymy w maju."],
  ["Jeśli zamówisz catering, zapłacisz 500 zł lub więcej.", "Jeśli zamówisz catering, zapłacisz 500 zł."],
  ["Jeśli zgłosi się ponad 10 lekarzy, ruszymy w maju.", "Jeśli zgłosi się więcej niż 10 lekarek i pielęgniarek, ruszymy w maju."],
  ["Jeśli zgłosi się ponad 10 punktów, ruszymy w maju.", "Jeśli zgłosi się więcej niż 10 procent, ruszymy w maju."],
  ["Jeśli umowa ma ponad 3 strony, parafuj każdą.", "Jeśli umowa miała ponad 3 strony, parafuj każdą."],
  ["Jeśli kupisz co najmniej 10 sztuk, dostaniesz rabat.", "Jeśli kupisz co najmniej 10 sztuk i zapłacisz z góry, dostaniesz rabat."],
  ["Jeśli przedsiębiorca ma ponad 5 pracowników, prowadzi rejestr.", "Jeśli przedsiębiorca miał więcej niż 5 pracowników, prowadzi rejestr."],
  ["Jeśli firma zatrudnia ponad 50 pracowników, tworzy fundusz.", "Jeśli firma zatrudnia więcej niż 50 pracodawców, tworzy fundusz."],
  ["Jeśli dostawa jest opóźniona ponad 5 dni, zadzwoń.", "Jeśli dostawa nie jest opóźniona ponad 5 dni, zadzwoń."],
  ["Jeśli kwota nie wynosi ponad 500 zł, wystarczy paragon.", "Jeśli kwota wynosi ponad 500 zł, wystarczy paragon."],
  ["Jeśli nie ma co najmniej 5 chętnych, odwołaj zajęcia.", "Jeśli jest co najmniej 5 chętnych, odwołaj zajęcia."],
  ["Jeśli klient ma ponad 18 lat, podpisuje sam.", "Jeśli klient będzie ponad 18 lat w Polsce, podpisuje sam."],
  ["Jeśli faktura przekraczająca 500 zł wpłynie w maju, zapłać.", "Jeśli faktura na 500 zł wpłynie w maju, zapłać."],
  ["Jeśli przyjdzie dwadzieścia osób, otworzymy drugą salę.", "Jeśli przyjdzie 12 osób, otworzymy drugą salę."],
  ["Jeśli zapłacisz w ciągu siedmiu dni, dostaniesz rabat.", "Jeśli zapłacisz w ciągu 7 tygodni, dostaniesz rabat."],
  ["Jeśli masz dwie recepty, pokaż obie.", "Jeśli masz 2 skierowania, pokaż obie."],
  ["Jeżeli umowa trwa rok, rabat rośnie.", "Jeżeli umowa obowiązuje rok, rabat rośnie."],
  ["Jeśli naprawa potrwa dłużej niż 14 dni, dostaniesz auto zastępcze.", "Jeśli naprawa potrwa co najmniej 14 dni, dostaniesz auto zastępcze."],
  ["Jeśli naprawa potrwa dłużej niż 14 dni, dostaniesz auto zastępcze.", "Jeśli dostawa potrwa dłużej niż 14 dni, dostaniesz auto zastępcze."],
  ["Dopłacisz 12 zł, jeżeli paczka waży więcej niż 5 kg.", "Dopłacisz 12 zł, jeżeli list waży więcej niż 5 kg."],
  ["Jeśli pacjent ma 65 lat lub więcej, szczepienie jest bezpłatne.", "Jeśli opiekun ma 65 lat lub więcej, szczepienie jest bezpłatne."],
  ["Jeśli pacjent ma 65 lat lub więcej, szczepienie jest bezpłatne.", "Jeśli pacjent ma 65 lat lub mniej, szczepienie jest bezpłatne."],
  ["Jeśli zamówisz 3 pizze i 2 napoje, dowóz jest za darmo.", "Jeśli zamówisz 2 pizze i 3 napoje, dowóz jest za darmo."],
  ["Jeśli zamówisz 3 pizze i 2 napoje, dowóz jest za darmo.", "Jeśli zamówisz 3 pizze lub 2 napoje, dowóz jest za darmo."],
  ["Jeśli opóźnienie przekroczyło 60 minut, dostaniesz zwrot.", "Jeśli opóźnienie przekroczy 60 minut, dostaniesz zwrot."],
  ["Jeśli zapłacisz przez 7 dni, dostaniesz rabat.", "Jeśli zapłacisz po 7 dniach, dostaniesz rabat."],
  ["Kierownik zatwierdza wniosek, jeżeli kwota przekracza 500 zł.", "Kierownik zatwierdza wniosek, jeżeli kwota przekracza 800 zł."],
  ["Kierownik zatwierdza wniosek, jeżeli kwota przekracza 500 zł.", "Kierownik zatwierdza wniosek, jeżeli kwota wynosi co najmniej 500 zł."],
  ["Anna wyśle raport, jeśli zbierze 10 ankiet lub więcej.", "Anna wyśle raport, jeśli odda co najmniej 10 ankiet."],
  ["Bank wysyła klientowi pismo, jeśli zaległość przekracza 30 dni.", "Bank wysyła klientowi pismo, jeśli zaległość przekracza 300 zł."],
  ["Bank wysyła klientowi pismo, jeśli zaległość przekracza 30 dni.", "Bank wysyła klientowi pismo, jeśli umowa przekracza 30 dni."],
  ["Anna wyśle Janowi raport, jeśli zbierze 10 ankiet lub więcej.", "Anna wyśle Janowi raport, jeśli odda co najmniej 10 ankiet."],
];
for (const [a, b] of changed)
  test(`zmieniony warunek: ${a} → ${b}`, () => {
    assert.notEqual(changes(a, b).length, 0);
    assert.notEqual(changes(b, a).length, 0);
  });

const forms = [
  ["kupisz 10 sztuk lub więcej", "kupisz co najmniej 10 sztuk"],
  ["cena przekracza 500 zł", "cena ponad 500 zł"],
  ["cena jest wyższa niż 500 zł", "cena ponad 500 zł"],
  ["waga nie przekracza 20 kg", "waga co najwyżej 20 kg"],
  ["waga wynosi maksymalnie 20 kg", "waga co najwyżej 20 kg"],
  ["opóźnienie przekroczyło 60 minut", "opóźnienie był ponad 60 minut"],
  ["po przekroczeniu 60 minut", "po przekroczeniu 60 minut"],
  ["nie trwa rok", "nie trwa rok"],
];
for (const [text, expected] of forms)
  test(`zapis granicy w warunku: ${text}`, () => assert.equal(plainLimits(text), expected));

test("warunek z dużą liczbą granic nie spowalnia odczytu", () => {
  const text = "cena przekracza 500 zł i termin wynosi 14 dni lub więcej ".repeat(2000);
  const before = clock();
  plainLimits(text);
  assert.ok(clock() - before < 3000);
});

const connectorSame = [
  ["Jeśli wpłacisz zaliczkę, wyślemy towar i fakturę.", "Wyślemy towar i fakturę, jeśli wpłacisz zaliczkę."],
  ["Jeśli wpłacisz zaliczkę, wyślemy towar i fakturę.", "Jeśli wpłacisz zaliczkę, wyślemy towar oraz fakturę."],
  ["Gdy pada, zabierz kurtkę i parasol.", "Gdy pada, weź kurtkę i parasol."],
  ["Gdy pada, zabierz kurtkę i parasol.", "Zabierz kurtkę i parasol, gdy pada."],
  ["Jeśli masz pytania, napisz lub zadzwoń.", "Jeśli masz pytania, zadzwoń lub napisz."],
  ["Jeśli masz pytania, napisz albo zadzwoń.", "Jeśli masz pytania, zadzwoń albo napisz."],
  ["Jeśli towar ma wadę, żądaj naprawy lub wymiany.", "Żądaj naprawy lub wymiany, jeśli towar ma wadę."],
  ["Jeśli towar ma wadę, możesz żądać naprawy lub wymiany.", "Gdy towar ma wadę, możesz żądać naprawy lub wymiany."],
  ["Jeżeli spóźnisz się z ratą, bank naliczy odsetki i opłatę.", "Jeżeli spóźnisz się z ratą, bank naliczy opłatę i odsetki."],
  ["Jeżeli spóźnisz się z ratą, bank naliczy odsetki i opłatę.", "Jeżeli spóźnisz się z ratą, bank naliczy odsetki oraz opłatę."],
  ["Jeśli zgubisz kartę i dokument, zadzwoń.", "Jeśli zgubisz kartę oraz dokument, zadzwoń."],
  ["Jeśli zgubisz kartę lub dokument, zadzwoń i napisz.", "Zadzwoń i napisz, jeśli zgubisz kartę lub dokument."],
  ["Wypełnij wniosek i wyślij go, gdy zbierzesz dokumenty.", "Gdy zbierzesz dokumenty, wypełnij wniosek i wyślij go."],
  ["Jeśli chcesz zrezygnować, napisz do nas lub zadzwoń.", "Jeśli chcesz zrezygnować, zadzwoń lub napisz do nas."],
];
for (const [a, b] of connectorSame)
  test(`ten sam spójnik w zdaniu z warunkiem: ${a} = ${b}`, () => {
    assert.deepEqual(changes(a, b), []);
    assert.deepEqual(changes(b, a), []);
  });

const connectorChanged = [
  ["Jeśli zgłosi się 10 osób, zaczynamy i robimy zdjęcia.", "Jeśli zgłosi się 10 osób, zaczynamy lub robimy zdjęcia."],
  ["Jeśli wpłacisz zaliczkę, wyślemy towar i fakturę.", "Jeśli wpłacisz zaliczkę, wyślemy towar lub fakturę."],
  ["Wyślemy towar i fakturę, jeśli wpłacisz zaliczkę.", "Wyślemy towar lub fakturę, jeśli wpłacisz zaliczkę."],
  ["Wyślemy towar i fakturę.", "Wyślemy towar lub fakturę."],
  ["Jeśli wpłacisz zaliczkę i podpiszesz umowę, wyślemy towar.", "Jeśli wpłacisz zaliczkę lub podpiszesz umowę, wyślemy towar."],
  ["Wyślemy towar i fakturę, o ile wpłacisz zaliczkę.", "Wyślemy towar albo fakturę, o ile wpłacisz zaliczkę."],
  ["Pracownik, jeśli jest chory, dzwoni do kierownika i wysyła zwolnienie.", "Pracownik, jeśli jest chory, dzwoni do kierownika lub wysyła zwolnienie."],
  ["Gdy pada, zabierz kurtkę i parasol.", "Gdy pada, zabierz kurtkę lub parasol."],
  ["Jeżeli wybierzesz kurs, zapłacisz kartą lub przelewem i dostaniesz fakturę.", "Jeżeli wybierzesz kurs, zapłacisz kartą i przelewem i dostaniesz fakturę."],
  ["Jeśli towar ma wadę, żądaj naprawy lub wymiany.", "Jeśli towar ma wadę, żądaj naprawy i wymiany."],
  ["Jeżeli spóźnisz się z ratą, bank naliczy odsetki i opłatę.", "Jeżeli spóźnisz się z ratą, bank naliczy odsetki lub opłatę."],
  ["Bank naliczy odsetki i opłatę, chyba że zapłacisz ratę.", "Bank naliczy odsetki lub opłatę, chyba że zapłacisz ratę."],
  ["Jeśli zgubisz kartę i dokument, zadzwoń.", "Jeśli zgubisz kartę lub dokument, zadzwoń."],
  ["Jeśli zgubisz kartę lub dokument, zadzwoń i napisz.", "Jeśli zgubisz kartę i dokument, zadzwoń lub napisz."],
];
for (const [a, b] of connectorChanged)
  test(`zmieniony spójnik w zdaniu z warunkiem: ${a} → ${b}`, () => {
    for (const items of [changes(a, b), changes(b, a)]) assert.ok(items.some((c) => c.id === "SPOJNIK"));
  });
