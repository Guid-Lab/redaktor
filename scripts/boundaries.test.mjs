import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { clock } from "./cpu-clock.mjs";

const changes = (a, b) => audit(a, b).changes;

// Ten sam termin, dzień albo godzina w innym zapisie.
const same = [
  ["Oddaj książki do piątku.", "Oddaj książki najpóźniej w piątek."],
  ["Wniosek złóż do 15 maja.", "Wniosek złóż najpóźniej 15 maja."],
  ["Wniosek złóż do 15 maja 2026 r.", "Wniosek złóż nie później niż 15 maja 2026 r."],
  ["Nabór trwa do 15 maja.", "Nabór kończy się 15 maja."],
  ["Termin płatności mija 10 maja.", "Zapłać do 10 maja."],
  ["Ostateczny termin to 15 maja.", "Masz czas do 15 maja."],
  ["Sklep zamykamy o 18:00.", "Sklep działa do 18:00."],
  ["Sklep otwieramy o 8:00.", "Sklep działa od 8:00."],
  ["Wystawa będzie otwarta od 15 maja.", "Wystawę otworzymy 15 maja."],
  ["Ustawa wchodzi w życie 1 stycznia.", "Ustawa obowiązuje od 1 stycznia."],
  ["Ustawa wchodzi w życie z dniem 1 stycznia 2026 r.", "Ustawa obowiązuje od 1 stycznia 2026 r."],
  ["Z dniem 1 stycznia 2026 r. zmieniają się stawki.", "Od 1 stycznia 2026 r. stawki się zmieniają."],
  ["Umowa obowiązuje do 31 grudnia 2026 r.", "Umowa wygasa 31 grudnia 2026 r."],
  ["Umowa obowiązuje od dnia 1 maja 2026 r. do dnia 31 maja 2026 r.", "Umowa obowiązuje od 1 do 31 maja 2026 r."],
  ["Wróci do godz. 16.", "Wróci do 16:00."],
  ["Zgłoś się do godziny 16.", "Zgłoś się najpóźniej o 16."],
  ["Kurs rozpoczyna się 3 marca.", "Kurs trwa od 3 marca."],
  ["Remont potrwa do czerwca.", "Remont skończymy w czerwcu."],
  ["Nowe ceny wprowadzimy w maju.", "Nowe ceny będą obowiązywać od maja."],
  ["Szkolenie zacznie się w poniedziałek i potrwa do środy.", "Szkolenie potrwa od poniedziałku do środy."],
  ["Dokumenty wyślij w terminie do 15 maja.", "Dokumenty wyślij do 15 maja."],
  ["Dokumenty wyślij w nieprzekraczalnym terminie do dnia 15 maja.", "Dokumenty wyślij najpóźniej 15 maja."],
  ["Zapłać do końca maja.", "Zapłać do 31 maja."],
  ["Zadzwoń o godz. 16.", "Zadzwoń o 16:00."],
  ["Zadzwoń o godz. 16:30.", "Zadzwoń o 16.30."],
  ["Biuro jest czynne od godz. 8 do godz. 16.", "Biuro jest czynne od 8:00 do 16:00."],
  ["Biuro jest czynne w godz. 8–16.", "Biuro jest czynne od 8:00 do 16:00."],
  ["Biuro jest czynne w godzinach 8:00–16:00.", "Biuro jest czynne od 8:00 do 16:00."],
  ["Nabór trwa od 1 maja 2026 r. do 31 maja 2026 r.", "Nabór trwa od 1 do 31 maja 2026 r."],
  ["Nabór trwa od 1 maja do 30 czerwca 2026 r.", "Nabór trwa od 1 maja 2026 r. do 30 czerwca 2026 r."],
  ["Nabór trwa w dniach 1–31 maja 2026 r.", "Nabór trwa od 1 do 31 maja 2026 r."],
  ["Nabór trwa od dnia 1 maja do dnia 31 maja.", "Nabór trwa 1–31 maja."],
  ["Szkolenie odbędzie się w dniach 4 maja i 5 maja.", "Szkolenie odbędzie się 4 i 5 maja."],
  ["Szkolenie odbędzie się w dniach od 4 do 6 maja 2026 r.", "Szkolenie odbędzie się 4–6 maja 2026 r."],
  ["Szkolenie odbędzie się 4 maja, 5 maja i 6 maja 2026 r.", "Szkolenie odbędzie się 4, 5 i 6 maja 2026 r."],
  ["Złóż wniosek do dnia 15 maja br.", "Złóż wniosek do 15 maja."],
  ["Złóż wniosek do 15.05.2026 r.", "Złóż wniosek do 15 maja 2026 r."],
  ["Złóż wniosek nie później niż do 15 maja.", "Złóż wniosek do 15 maja."],
  ["Złóż wniosek najpóźniej do 15 maja.", "Złóż wniosek do 15 maja."],
  ["Złóż wniosek do 15 maja włącznie.", "Złóż wniosek do 15 maja."],
  ["Możesz złożyć wniosek nie wcześniej niż 1 maja.", "Możesz złożyć wniosek od 1 maja."],
  ["Możesz złożyć wniosek najwcześniej 1 maja.", "Możesz złożyć wniosek od 1 maja."],
  ["Począwszy od 1 maja stosujemy nowe stawki.", "Od 1 maja stosujemy nowe stawki."],
  ["Począwszy od dnia 1 maja 2026 r. stosujemy nowe stawki.", "Od 1 maja 2026 r. stosujemy nowe stawki."],
  ["Ustawa obowiązuje z dniem 1 maja 2026 r.", "Ustawa obowiązuje od 1 maja 2026 r."],
  ["Umowa trwa aż do 15 maja.", "Umowa trwa do 15 maja."],
  ["Wniosek należy złożyć w terminie do dnia 15 maja 2026 r.", "Wniosek złóż do 15 maja 2026 r."],
  ["Wniosek należy złożyć najpóźniej w dniu 15 maja 2026 r.", "Wniosek złóż do 15 maja 2026 r."],
  ["Opłatę należy wnieść do dnia 31 marca 2026 r.", "Opłatę należy wnieść najpóźniej 31 marca 2026 r."],
  ["Wnioski przyjmujemy do 20 lutego włącznie.", "Wnioski przyjmujemy najpóźniej do 20 lutego."],
  ["Biuro jest czynne od 8:00 do 16:00.", "Biuro jest czynne w godz. 8–16."],
  ["Biuro jest czynne od godz. 8.00 do godz. 16.00.", "Biuro jest czynne w godzinach 8:00–16:00."],
  ["Konferencja potrwa od 12 do 14 września.", "Konferencja potrwa od 12 września do 14 września."],
  ["Konferencja odbędzie się 12–14 września 2026 r.", "Konferencja odbędzie się w dniach 12–14 września 2026 roku."],
  ["Rekrutacja kończy się 30 czerwca.", "Rekrutacja trwa do 30 czerwca."],
  ["Zapisy zamykamy 10 maja o godz. 12.", "Zapisy trwają do 10 maja do godz. 12:00."],
  ["Nowy cennik obowiązuje od dnia 1 lipca.", "Nowy cennik obowiązuje od 1 lipca."],
  ["Nowy cennik obowiązuje z dniem 1 lipca 2026 r.", "Nowy cennik obowiązuje od 1 lipca 2026 r."],
  ["Dokumenty dostarcz nie później niż w piątek.", "Dokumenty dostarcz najpóźniej w piątek."],
  ["Dokumenty dostarcz najpóźniej w piątek.", "Dokumenty dostarcz do piątku."],
  ["Sklep otwieramy o 9.", "Sklep otwieramy o 9:00."],
  ["Spotkanie zaczyna się o godz. 17.30.", "Spotkanie zaczyna się o 17:30."],
  ["Promocja trwa od 1.05.2026 do 31.05.2026.", "Promocja trwa od 1 do 31 maja 2026 r."],
  ["Promocja trwa od 1 maja 2026 r. do 31 maja 2026 r.", "Promocja trwa 1–31 maja 2026 r."],
  ["Zwroty przyjmujemy do końca maja.", "Zwroty przyjmujemy do 31 maja."],
  ["Umowa wygasa 31 grudnia 2026 r.", "Umowa obowiązuje do 31 grudnia 2026 r."],
  ["Ustawa wchodzi w życie 1 stycznia 2027 r.", "Ustawa wchodzi w życie z dniem 1 stycznia 2027 r."],
  ["Remont prowadzimy między 8:00 a 16:00.", "Remont prowadzimy od 8:00 do 16:00."],
  ["Kurs zaczyna się 3 marca i kończy 5 maja.", "Kurs trwa od 3 marca do 5 maja."],
  ["Sklep otwieramy o 9, a zamykamy o 17.", "Sklep działa od 9 do 17."],
  ["Zapisy ruszają 3 marca.", "Zapisy trwają od 3 marca."],
  ["Gwarancja wygasa 3 marca 2027 r.", "Gwarancja obowiązuje do 3 marca 2027 r."],
  ["Zgłoś udział do 5 maja, a opłatę wnieś do 7 maja.", "Zgłoś udział najpóźniej 5 maja, a opłatę wnieś najpóźniej 7 maja."],
  ["Dyżur trwa od godz. 22:00 do godz. 6:00.", "Dyżur trwa w godzinach 22:00–6:00."],
  ["Zwrot jest możliwy do 14 maja 2026 r.", "Zwrot jest możliwy najpóźniej w dniu 14 maja 2026 r."],
  ["W dniach od 4 do 8 maja biuro będzie zamknięte.", "W dniach 4–8 maja biuro będzie zamknięte."],
  ["Praktyki odbywają się od 15 czerwca do 10 lipca 2026 r.", "Praktyki odbywają się od 15 czerwca 2026 r. do 10 lipca 2026 r."],
  ["Faktury przyjmujemy od poniedziałku do piątku w godz. 8–15.", "Faktury przyjmujemy od poniedziałku do piątku od 8:00 do 15:00."],
  ["Faktury przyjmujemy od poniedziałku do piątku.", "Faktury przyjmujemy w dniach poniedziałek–piątek."],
  ["Przelej opłatę w terminie do 10 maja 2026 r.", "Przelej opłatę do 10 maja 2026 r."],
  ["Otwarcie ofert nastąpi 12 maja o godz. 10.15.", "Otwarcie ofert nastąpi 12 maja o godz. 10:15."],
  ["Przepis stosuje się począwszy od 1 stycznia 2027 r.", "Przepis stosuje się od 1 stycznia 2027 r."],
  ["Odpady odbieramy do godz. 18.", "Odpady odbieramy najpóźniej o 18:00."],
  ["Wniosek złóż po dniu 15 maja.", "Wniosek złóż po 15 maja."],
  ["Wniosek złóż przed dniem 15 maja.", "Wniosek złóż przed 15 maja."],
  ["Wniosek złóż w dniu 15 maja.", "Wniosek złóż 15 maja."],
  ["Wniosek złóż dnia 15 maja.", "Wniosek złóż 15 maja."],
  ["Umowa obowiązuje od dnia 1 marca.", "Umowa obowiązuje z dniem 1 marca."],
  ["Wniosek złóż do dnia 15 maja włącznie.", "Wniosek złóż do 15 maja włącznie."],
  ["Zadzwoń po godzinie 15:30.", "Zadzwoń po 15:30."],
  ["Zadzwoń przed godziną 15:30.", "Zadzwoń przed 15:30."],
  ["Zadzwoń około godziny 15:30.", "Zadzwoń około 15:30."],
  ["Zadzwoń ok. 15:30.", "Zadzwoń koło 15:30."],
  ["Zapłać do dnia 10 maja lub po 10 maja z odsetkami.", "Zapłać do 10 maja lub z odsetkami po 10 maja."],
  ["Wydarzenia po dniu 15 maja 2026 r. opiszemy w kolejnym raporcie.", "Wydarzenia, które nastąpią po 15 maja 2026 r., opiszemy w kolejnym raporcie."],
  ["Umowa wygasa z dniem 31 grudnia 2026 r.", "Umowa obowiązuje do 31 grudnia 2026 r."],
  ["Umowa wygaśnie 31 grudnia 2026 r.", "Umowa obowiązuje do dnia 31 grudnia 2026 r."],
  ["Regulamin wchodzi w życie w dniu 1 lipca 2026 r.", "Regulamin obowiązuje od 1 lipca 2026 r."],
  ["Przed dniem 1 lipca stosuje się stare stawki.", "Stare stawki stosuje się przed 1 lipca."],
  ["Dokumenty z dnia 5 marca należy dostarczyć do dnia 12 marca.", "Dokumenty z 5 marca należy dostarczyć do 12 marca."],
  ["Spotkanie odbędzie się w dniu 3 czerwca o godzinie 17:00.", "Spotkanie odbędzie się 3 czerwca o 17:00."],
  ["Nieobecność trwała od dnia 3 czerwca do dnia 7 czerwca.", "Nieobecność trwała od 3 do 7 czerwca."],
  ["Stan na dzień 31 grudnia 2025 r.", "Stan na 31 grudnia 2025 r."],
  ["Nowy cennik obowiązuje począwszy od dnia 1 stycznia.", "Nowy cennik obowiązuje od 1 stycznia."],
  ["Zwolnienie lekarskie kończy się 8 marca.", "Zwolnienie lekarskie jest ważne do dnia 8 marca."],
  ["Szkoła zostanie otwarta w dniu 2 września.", "Szkoła zostanie otwarta 2 września."],
  ["Urząd przyjmuje wnioski do dnia 5 maja. 5 maja odbędzie się też losowanie.", "Urząd przyjmuje wnioski do 5 maja. Losowanie odbędzie się 5 maja."],
  ["Dyżur 08.00 - 15.30.", "Dyżur 8:00 - 15:30."],
  ["Dyżur 8.00–15.30.", "Dyżur 8:00 - 15:30."],
  ["Dyżur 8.00-15.30", "Dyżur od 8.00 do 15.30"],
  ["Pracujemy pon.–pt. 8.00–16.00, sob. 9.00–13.00.", "Pracujemy pon.–pt. 8:00–16:00, sob. 9:00–13:00."],
  ["12.05.2026–15.05.2026", "od 12.05.2026 do 15.05.2026"],
  ["Wystawa 3 marca – 5 maja 2026 r.", "Wystawa od 3 marca do 5 maja 2026 r."],
  ["Przerwa: 12.00-12.30.", "Przerwa w godz. 12.00–12.30."],
  ["Wersja 1.10 - 2.30", "Wersja 1.10–2.30"],
  ["Nabór trwa 1-31 maja.", "Nabór trwa od 1 do 31 maja."],
  ["Nabór trwa 1-31 maja 2026 r.", "Nabór trwa 1–31 maja 2026 r."],
  ["Biuro czynne 8:00-16:00.", "Biuro czynne od 8:00 do 16:00."],
  ["Biuro czynne 8.00-16.00.", "Biuro czynne od 8.00 do 16.00."],
  ["Urlop 12.05.2026-15.05.2026.", "Urlop od 12.05.2026 do 15.05.2026."],
  ["Zadzwoń pod numer 22-15-30.", "Zadzwoń pod nr 22-15-30."],
];
for (const [a, b] of same) test(`ten sam termin: ${a} ↔ ${b}`, () => {
  assert.deepEqual(changes(a, b), []);
  assert.deepEqual(changes(b, a), []);
});

// Inny termin, inna granica albo inny właściciel terminu.
const different = [
  ["Wniosek złóż do 15 maja.", "Wniosek złóż 15 maja."],
  ["Wniosek złóż do 15 maja.", "Wniosek złóż po 15 maja."],
  ["Wniosek złóż do 15 maja.", "Wniosek złóż od 15 maja."],
  ["Wniosek złóż do 15 maja.", "Wniosek złóż przed 15 maja."],
  ["Wniosek złóż najpóźniej 15 maja.", "Wniosek złóż najwcześniej 15 maja."],
  ["Wniosek złóż najpóźniej 15 maja.", "Wniosek złóż 15 maja."],
  ["Wniosek złóż najpóźniej w piątek.", "Wniosek złóż w piątek."],
  ["Wniosek złóż najpóźniej w piątek.", "Wniosek złóż po piątku."],
  ["Nabór kończy się 15 maja.", "Nabór zaczyna się 15 maja."],
  ["Nabór kończy się 15 maja.", "Nabór trwa od 15 maja."],
  ["Nabór kończy się 15 maja.", "Nabór kończy się do 15 maja."],
  ["Nabór kończy się 15 maja.", "Nabór kończy się 16 maja."],
  ["Sklep zamykamy o 18:00.", "Sklep działa od 18:00."],
  ["Sklep otwieramy o 8:00.", "Sklep działa do 8:00."],
  ["Sklep zamykamy o 18:00.", "Sklep działa do 19:00."],
  ["Ustawa wchodzi w życie 1 stycznia.", "Ustawa obowiązuje do 1 stycznia."],
  ["Ustawa wchodzi w życie 1 stycznia.", "Ustawa obowiązuje od 2 stycznia."],
  ["Umowa wygasa 31 grudnia 2026 r.", "Umowa obowiązuje od 31 grudnia 2026 r."],
  ["Zgłoś się do godziny 16.", "Zgłoś się o godzinie 16."],
  ["Zgłoś się do godziny 16.", "Zgłoś się najwcześniej o 16."],
  ["Zapłać do końca maja.", "Zapłać do 30 maja."],
  ["Nabór trwa od 1 maja 2026 r. do 31 maja 2026 r.", "Nabór trwa od 1 do 30 maja 2026 r."],
  ["Nabór trwa od 1 maja 2026 r. do 31 maja 2026 r.", "Nabór trwa od 2 do 31 maja 2026 r."],
  ["Nabór trwa od 1 maja 2026 r. do 31 maja 2026 r.", "Nabór trwa 1 i 31 maja 2026 r."],
  ["Nabór trwa od 1 maja 2026 r. do 31 maja 2026 r.", "Nabór trwa od 1 do 31 maja 2027 r."],
  ["Nabór trwa od 1 kwietnia do 31 maja.", "Nabór trwa od 1 do 31 maja."],
  ["Nabór trwa od 1 maja 2025 r. do 30 czerwca 2026 r.", "Nabór trwa od 1 maja do 30 czerwca 2026 r."],
  ["Szkolenie odbędzie się 4 maja i 6 maja.", "Szkolenie odbędzie się od 4 do 6 maja."],
  ["Szkolenie odbędzie się 4–6 maja.", "Szkolenie odbędzie się 4 i 6 maja."],
  ["Biuro jest czynne od godz. 8 do godz. 16.", "Biuro jest czynne od 8:00 do 16:30."],
  ["Zadzwoń o godz. 16.", "Zadzwoń o 16:30."],
  ["Zadzwoń do godz. 16.", "Zadzwoń o 16:00."],
  ["Zakończ remont 15 maja.", "Zakończ remont do 15 maja."],
  ["Otworzymy sklep 15 maja.", "Otworzymy sklep do 15 maja."],
  ["Złóż wniosek do 15 maja włącznie.", "Złóż wniosek do 15 maja wyłącznie."],
  ["Możesz złożyć wniosek najwcześniej 1 maja.", "Możesz złożyć wniosek do 1 maja."],
  ["Opłatę należy wnieść do dnia 31 marca 2026 r.", "Opłatę należy wnieść najpóźniej 30 marca 2026 r."],
  ["Opłatę należy wnieść do 31 marca.", "Opłatę należy wnieść 31 marca."],
  ["Opłatę należy wnieść do 31 marca.", "Opłatę należy wnieść po 31 marca."],
  ["Opłatę należy wnieść najpóźniej 31 marca.", "Opłatę należy wnieść najwcześniej 31 marca."],
  ["Biuro jest czynne od 8:00 do 16:00.", "Biuro jest czynne w godz. 8–18."],
  ["Biuro jest czynne od 8:00 do 16:00.", "Biuro jest czynne o 8:00 i 16:00."],
  ["Konferencja potrwa od 12 do 14 września.", "Konferencja potrwa od 12 września do 14 października."],
  ["Konferencja odbędzie się 12–14 września.", "Konferencja odbędzie się 12 i 14 września."],
  ["Nabór trwa do 30 czerwca 2026 r.", "Nabór trwa do 30 czerwca 2027 r."],
  ["Nabór trwa do 30 czerwca.", "Nabór rusza 30 czerwca."],
  ["Nabór kończy się 30 czerwca.", "Nabór trwa od 30 czerwca."],
  ["Umowa obowiązuje od 1 maja do 31 maja.", "Umowa obowiązuje do 1 maja i od 31 maja."],
  ["Sklep otwieramy o 9.", "Sklep zamykamy o 9."],
  ["Sklep otwieramy o 9.", "Sklep otwieramy o 19."],
  ["Dokumenty dostarcz do piątku.", "Dokumenty dostarcz w piątek."],
  ["Dokumenty dostarcz do piątku.", "Dokumenty dostarcz przed piątkiem."],
  ["Remont prowadzimy między 8:00 a 16:00.", "Remont prowadzimy do 8:00 i od 16:00."],
  ["Promocja trwa od 1 do 31 maja 2026 r.", "Promocja trwa od 1 maja 2025 r. do 31 maja 2026 r."],
  ["Jan przyjedzie do 5 maja, a Anna do 7 maja.", "Jan przyjedzie do 7 maja, a Anna do 5 maja."],
  ["Wypłać dietę do 5 maja i rozlicz ją do 7 maja.", "Wypłać dietę do 7 maja i rozlicz ją do 5 maja."],
  ["Wpłać zaliczkę do 15 maja włącznie.", "Wpłać zaliczkę do 15 maja wyłącznie."],
  ["Zakończ prace 15 maja.", "Zakończ prace do 15 maja."],
  ["Lokal działa od 18:00.", "Lokal działa do 18:00."],
  ["Jan przyjedzie do 5 maja, a Anna do 7 maja.", "Anna przyjedzie najpóźniej 5 maja, a Jan najpóźniej 7 maja."],
  ["Zgłoś udział do 5 maja, a opłatę wnieś do 7 maja.", "Zgłoś udział najpóźniej 7 maja, a opłatę wnieś najpóźniej 5 maja."],
  ["Kurs zaczyna się 3 marca i kończy 5 maja.", "Kurs trwa od 5 marca do 3 maja."],
  ["Kurs zaczyna się 3 marca i kończy 5 maja.", "Kurs trwa do 3 marca."],
  ["Sklep otwieramy o 9, a zamykamy o 17.", "Sklep działa od 9 do 18."],
  ["Zapisy ruszają 3 marca.", "Zapisy trwają do 3 marca."],
  ["Gwarancja wygasa 3 marca 2027 r.", "Gwarancja obowiązuje od 3 marca 2027 r."],
  ["Nabór trwa od 1 do 5 maja.", "Nabór trwa 1 maja i 5 maja."],
  ["Przyjmujemy w godz. 8–16.", "Przyjmujemy od 8:30 do 16:00."],
  ["Sprawozdanie złóż do 5. dnia miesiąca.", "Sprawozdanie złóż 5. dnia miesiąca."],
  ["Warsztaty trwają 3 dni, od 5 do 7 maja.", "Warsztaty trwają 2 dni, od 5 maja do 7 maja."],
  ["Zapłać 5 zł do 7 maja.", "Zapłać 7 zł najpóźniej 5 maja."],
  ["Zapłać do 5 maja 100 zł.", "Zapłać najpóźniej 5 maja 200 zł."],
  ["Po 15 maja nie przyjmujemy wniosków.", "Do 15 maja nie przyjmujemy wniosków."],
  ["Nie wchodź do 15 maja.", "Nie wchodź od 15 maja."],
  ["Lek podawaj od 8 do 16.", "Lek podawaj o 8 i 16."],
  ["Zadanie ma od 8 do 16 punktów.", "Zadanie ma od 8 do 18 punktów."],
  ["Pomieszczenie ma od 8 do 16 m².", "Pomieszczenie ma 8 i 16 m²."],
  ["Wyrób dojrzewa od 8 do 16 godzin.", "Wyrób dojrzewa do 16:00."],
  ["Termin upływa w piątek o 12:00.", "Termin upływa w piątek o 24:00."],
  ["Nabór kończy się w piątek.", "Nabór trwa od piątku."],
  ["Umowa wchodzi w życie 1 maja.", "Umowa wygasa 1 maja."],
  ["Umowa wchodzi w życie 1 maja 2026 r.", "Umowa obowiązuje do 1 maja 2026 r."],
  ["Zwrot jest możliwy do 14 maja 2026 r.", "Zwrot jest możliwy od 14 maja 2026 r."],
  ["Wniosek złóż do dnia 15 maja.", "Wniosek złóż po 15 maja."],
  ["Wniosek złóż do 15 maja.", "Wniosek złóż po dniu 15 maja."],
  ["Wniosek złóż do 15.05.2026 r.", "Wniosek złóż po 15.05.2026 r."],
  ["Wniosek złóż od 15 maja.", "Wniosek złóż po 15 maja."],
  ["Wniosek złóż przed 15 maja.", "Wniosek złóż do 15 maja."],
  ["Wniosek złóż do godz. 15.", "Wniosek złóż po godz. 15."],
  ["Wniosek złóż do piątku.", "Wniosek złóż po piątku."],
  ["Wniosek złóż najpóźniej 15 maja.", "Wniosek złóż po 15 maja."],
  ["Wniosek złóż najwcześniej 15 maja.", "Wniosek złóż najpóźniej 15 maja."],
  ["Wniosek złóż do dnia 15 maja.", "Wniosek złóż w dniu 15 maja."],
  ["Wniosek złóż do dnia 15 maja.", "Wniosek złóż 15 maja."],
  ["Wniosek złóż do dnia 15 maja.", "Wniosek złóż od dnia 15 maja."],
  ["Wniosek złóż do dnia 15 maja.", "Wniosek złóż od 15 maja."],
  ["Wniosek złóż do dnia 15 maja.", "Wniosek złóż przed dniem 15 maja."],
  ["Wniosek złóż do dnia 15 maja.", "Wniosek złóż po dniu 15 maja."],
  ["Wniosek złóż w dniu 15 maja.", "Wniosek złóż po dniu 15 maja."],
  ["Wniosek złóż w dniu 15 maja.", "Wniosek złóż po 15 maja."],
  ["Wniosek złóż w dniu 15 maja.", "Wniosek złóż przed 15 maja."],
  ["Wniosek złóż 15 maja.", "Wniosek złóż po 15 maja."],
  ["Wniosek złóż 15 maja.", "Wniosek złóż przed 15 maja."],
  ["Wniosek złóż 15 maja.", "Wniosek złóż przed dniem 15 maja."],
  ["Umowa obowiązuje od dnia 1 marca.", "Umowa obowiązuje po 1 marca."],
  ["Umowa obowiązuje od dnia 1 marca.", "Umowa obowiązuje przed 1 marca."],
  ["Umowa obowiązuje od dnia 1 marca.", "Umowa obowiązuje 1 marca."],
  ["Umowa obowiązuje z dniem 1 marca.", "Umowa obowiązuje do 1 marca."],
  ["Umowa obowiązuje z dniem 1 marca.", "Umowa obowiązuje przed 1 marca."],
  ["Wniosek złóż do dnia 15.05.2026 r.", "Wniosek złóż po 15.05.2026 r."],
  ["Wniosek złóż do dnia 15.05.2026 r.", "Wniosek złóż 15.05.2026 r."],
  ["Zmiany zgłoś do dnia 15 maja 2026 r.", "Zmiany zgłoś po 15 maja 2026 r."],
  ["Zadzwoń do godziny 15.", "Zadzwoń o 15."],
  ["Zadzwoń do godziny 15.", "Zadzwoń od godziny 15."],
  ["Zadzwoń do godziny 15:30.", "Zadzwoń po 15:30."],
  ["Zadzwoń do godziny 15:30.", "Zadzwoń o godzinie 15:30."],
  ["Zadzwoń przed godziną 15:30.", "Zadzwoń po godzinie 15:30."],
  ["Zadzwoń o 15:30.", "Zadzwoń po 15:30."],
  ["Zadzwoń około 15:30.", "Zadzwoń o 15:30."],
  ["Zapłać do dnia 10 każdego miesiąca.", "Zapłać po 10 każdego miesiąca."],
  ["Zapłać do 10. dnia miesiąca.", "Zapłać po 10. dniu miesiąca."],
  ["Faktury wystawione do dnia 10 marca zapłacimy w marcu.", "Faktury wystawione po dniu 10 marca zapłacimy w marcu."],
  ["Reklamacje zgłoszone przed dniem 1 lipca rozpatrujemy według starych zasad.", "Reklamacje zgłoszone od dnia 1 lipca rozpatrujemy według starych zasad."],
  ["Dostawa nastąpi do dnia 20 września.", "Dostawa nastąpi w dniu 20 września."],
  ["Prawo do zwrotu przysługuje osobom zatrudnionym w dniu 30 czerwca.", "Prawo do zwrotu przysługuje osobom zatrudnionym do dnia 30 czerwca."],
  ["Dostęp wyłączymy z dniem 1 listopada.", "Dostęp wyłączymy przed 1 listopada."],
  ["Pociąg przyjedzie przed godziną 12:40.", "Pociąg przyjedzie o godzinie 12:40."],
  ["Płatności zaksięgowane do godziny 14:00 trafią dziś do banku.", "Płatności zaksięgowane po godzinie 14:00 trafią dziś do banku."],
  ["Sklep jest otwarty do godz. 20.", "Sklep jest otwarty od godz. 20."],
  ["Faktury wystawione do dnia 10 marca zapłacimy 20 marca.", "Faktury wystawione 10 marca zapłacimy do 20 marca."],
  ["Termin upływa w dniu 15 maja.", "Termin upływa po 15 maja."],
  ["Termin upływa w dniu 15 maja.", "Termin upływa przed 15 maja."],
  ["Nabór rozpoczyna się z dniem 1 marca.", "Nabór rozpoczyna się po dniu 1 marca."],
  ["Dyżur 08.00 - 15.30.", "Dyżur 8:00 i 15:30."],
  ["Dyżur 08.00 - 15.30.", "Dyżur 8:00 - 16:30."],
  ["Nabór trwa 1-31 maja.", "Nabór trwa od 1 do 30 maja."],
  ["Biuro czynne 8:00-16:00.", "Biuro czynne o 8:00 i 16:00."],
  ["Urlop 12.05.2026-15.05.2026.", "Urlop 12.05.2026 i 15.05.2026."],
];
for (const [a, b] of different) test(`inny termin: ${a} ↔ ${b}`, () => {
  assert.notEqual(changes(a, b).length, 0);
  assert.notEqual(changes(b, a).length, 0);
});

test("ten sam dzień po drugiej stronie granicy to jeden sygnał GRANICA", () => {
  for (const [a, b] of [
    ["Wniosek złóż do dnia 15 maja.", "Wniosek złóż po 15 maja."],
    ["Umowa obowiązuje od dnia 1 marca 2026 r.", "Umowa obowiązuje przed dniem 1 marca 2026 r."],
    ["Nabór rozpoczyna się z dniem 1 marca.", "Nabór rozpoczyna się po dniu 1 marca."],
  ]) for (const pair of [[a, b], [b, a]]) assert.deepEqual(changes(...pair).map((x) => x.id), ["GRANICA"]);
});

test("sam zakres dni wskazuje sygnał ZAKRES", () => {
  const [change, ...rest] = changes("Szkolenie odbędzie się 4–6 maja.", "Szkolenie odbędzie się 4 i 6 maja.");
  assert.equal(change.id, "ZAKRES");
  assert.equal(rest.length, 0);
});

test("równy termin nie zasłania innej zmiany w zdaniu", () => {
  const ids = changes("Zapłać 100 zł do dnia 5 maja 2026 r.", "Zapłać 200 zł najpóźniej 5 maja 2026 r.").map((x) => x.id);
  assert.ok(ids.length > 0);
  assert.ok(!ids.includes("GRANICA"));
});

test("termin z wyróżnieniem i twardą spacją", () => {
  assert.deepEqual(changes("Wniosek złóż do dnia **15\u00a0maja**.", "Wniosek złóż najpóźniej **15 maja**."), []);
});

// Akapit można złamać po dowolnym słowie. Wynik ma być taki sam jak dla jednego wiersza.
for (const [a, b] of [
  ["Wniosek złóż do dnia 15 maja 2026 r.", "Wniosek złóż najpóźniej 15 maja 2026 r."],
  ["Wniosek złóż do dnia 15 maja.", "Wniosek złóż po 15 maja."],
  ["Wniosek złóż po dniu 15 maja.", "Wniosek złóż po 15 maja."],
  ["Umowa obowiązuje od dnia 1 maja 2026 r. do dnia 31 maja 2026 r.", "Umowa obowiązuje od 1 do 31 maja 2026 r."],
  ["Nabór kończy się 15 maja.", "Nabór trwa do 15 maja."],
  ["Nabór kończy się 15 maja.", "Nabór zaczyna się 15 maja."],
  ["Umowa wchodzi w życie 1 maja.", "Umowa wygasa 1 maja."],
  ["Zadzwoń do godziny 15.", "Zadzwoń po godzinie 15."],
  ["Sklep zamykamy o 18:00.", "Sklep działa do 18:00."],
  ["Jan przyjedzie do 5 maja, a Anna do 7 maja.", "Anna przyjedzie najpóźniej 5 maja, a Jan najpóźniej 7 maja."],
]) for (const [x, y] of [[a, b], [b, a]]) test(`złamanie wiersza: ${x} / ${y}`, () => {
  const expected = changes(x, y).length > 0, words = x.split(" ");
  for (let i = 1; i < words.length; i++) {
    const wrapped = words.slice(0, i).join(" ") + "\n" + words.slice(i).join(" ");
    assert.equal(changes(wrapped, y).length > 0, expected, JSON.stringify(wrapped));
    assert.equal(changes(y, wrapped).length > 0, expected, JSON.stringify(wrapped));
  }
});

test("miejsce zmiany obejmuje oba wiersze złamanego terminu", () => {
  const [change] = changes("Wniosek złóż do\ndnia 15 maja.", "Wniosek złóż po 15 maja.");
  assert.deepEqual(change.before, { line: 1, column: 14, endLine: 2, frag: "do\ndnia 15 maja" });
});

test("granica w osobnym punkcie listy nie przechodzi do następnego", () => {
  assert.ok(changes("- Wniosek złóż do\n- 15 maja zebranie", "- Wniosek złóż\n- do 15 maja zebranie").length);
});

test("wyróżnienie podkreślnikiem tuż przed słowem granicznym", () => {
  for (const x of ["_do 12 maja 2026 r._", "**_do 12 maja 2026 r._**", "__do 12 maja 2026 r.__"])
    assert.deepEqual(audit(`Termin: ${x}`, "Termin: do 12 maja 2026 r.", { markdown: [true, true] }).changes, []);
});

test("dwa kolejne dni jako przedział i wyliczenie", () => {
  for (const [a, b] of [
    ["Targi trwają 15–16 maja.", "Targi trwają 15 i 16 maja."],
    ["Targi trwają od 15 do 16 maja.", "Targi trwają 15 oraz 16 maja."],
    ["Targi trwają od 31 maja do 1 czerwca.", "Targi trwają 31 maja i 1 czerwca."],
    ["Targi trwają od piątku do soboty.", "Targi trwają w piątek i sobotę."],
  ]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(changes(x, y), [], `${x} → ${y}`);
  for (const [a, b] of [
    ["Targi trwają od 15 do 16 maja.", "Targi trwają 15 lub 16 maja."],
    ["Targi trwają od 15 do 17 maja.", "Targi trwają 15 i 17 maja."],
    ["Targi trwają od 30 maja do 1 czerwca.", "Targi trwają 30 maja i 1 czerwca."],
    ["Targi trwają od piątku do soboty.", "Targi trwają w piątek lub sobotę."],
    ["Targi trwają od piątku do niedzieli.", "Targi trwają w piątek i niedzielę."],
  ]) for (const [x, y] of [[a, b], [b, a]]) assert.notDeepEqual(changes(x, y), [], `${x} → ${y}`);
});

test("wiele terminów w długim tekście", () => {
  const line = (i, word) => `Etap ${i}: prace zakończ ${word} ${i % 28 + 1} maja 2026 r.`;
  const text = (word) => Array.from({ length: 1500 }, (_, i) => line(i, word)).join("\n");
  const start = clock();
  assert.deepEqual(changes(text("do dnia"), text("najpóźniej")), []);
  assert.ok(clock() - start < 20000);
});

test("wiele terminów w jednym akapicie bez podziału na punkty", () => {
  const text = (word) => Array.from({ length: 400 }, (_, i) => `prace zakończ ${word} ${i % 28 + 1} maja 2026 r. oraz`).join("\n");
  const start = clock();
  assert.deepEqual(changes(text("do dnia"), text("najpóźniej")), []);
  assert.ok(clock() - start < 20000);
});
