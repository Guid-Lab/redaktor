import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { monthEntries, opensWithMonth, isMonth } from "./months.mjs";

const ids = (a, b) => [...new Set(audit(a, b).changes.map(x => x.id))].sort().join(",");
const keys = (text, ...rest) => monthEntries(text, ...rest).map(x => (x.use + " " + x.key).trim());

const same = [
  ["Wniosek złóż do końca maja.", "Złóż wniosek do końca maja."],
  ["Przerwa trwa od lipca do sierpnia.", "Od lipca do sierpnia trwa przerwa."],
  ["Raport za maj jest gotowy.", "Gotowy jest raport za maj."],
  ["Wyniki ogłosimy w lipcu.", "W lipcu ogłosimy wyniki."],
  ["Wyniki ogłosimy w połowie lipca.", "W połowie lipca ogłosimy wyniki."],
  ["Raport majowy jest gotowy.", "Raport za maj jest gotowy."],
  ["Wyniki ogłosimy w miesiącu lipcu.", "Wyniki ogłosimy w lipcu."],
  ["Wyniki ogłosimy pod koniec lipca.", "Wyniki ogłosimy w końcu lipca."],
  ["Wniosek złóż do końca czerwca br.", "Wniosek złóż do końca czerwca bieżącego roku."],
  ["W maju i czerwcu biuro jest zamknięte.", "Biuro jest zamknięte w maju i w czerwcu."],
  ["Raport za maj jest gotowy.", "Majowy raport jest gotowy."],
  ["W maju 2026 r. otworzymy biuro.", "Biuro otworzymy w maju 2026 roku."],
  ["Od początku maja działa nowy system.", "Od maja działa nowy system."],
  ["Do końca maja złóż wniosek.", "Złóż wniosek do 31 maja."],
  ["Przez cały maj biuro jest zamknięte.", "Biuro jest zamknięte przez cały maj."],
  ["W miesiącach lipiec i sierpień biuro jest zamknięte.", "W lipcu i sierpniu biuro jest zamknięte."],
  ["Latem biuro jest czynne krócej.", "W lecie biuro jest czynne krócej."],
  ["Na wiosnę wymienimy okna.", "Wiosną wymienimy okna."],
  ["Jesienią wymienimy okna.", "Na jesieni wymienimy okna."],
  ["Zimą biuro jest czynne krócej.", "W zimie biuro jest czynne krócej."],
  ["W okresie letnim biuro jest czynne krócej.", "Latem biuro jest czynne krócej."],
  ["Urlop: lipiec–sierpień.", "Urlop: od lipca do sierpnia."],
  ["W lipcu i w sierpniu biuro jest zamknięte.", "W lipcu oraz sierpniu biuro jest zamknięte."],
  ["W okresie od marca do maja sprzedaż rosła.", "Od marca do maja sprzedaż rosła."],
  ["Na początku lipca podamy wyniki.", "Wyniki podamy z początkiem lipca."],
  ["Adam Maj złożył wniosek.", "Wniosek złożył Adam Maj."],
  ["Na lata 2024–2030 zaplanowano remont.", "Remont zaplanowano na lata 2024–2030."],
  ["Od lat pracujemy razem.", "Pracujemy razem od lat."],
  ["15 maja podamy wyniki.", "Wyniki podamy 15 maja."],
  ["5-letni kredyt.", "Kredyt pięcioletni."],
  ["Posiedzenie odbędzie się w miesiącu maju br.", "Posiedzenie odbędzie się w maju br."],
  ["Wniosek złóż w maju lub czerwcu.", "Wniosek złóż w maju albo w czerwcu."],
  ["Raport za maj wyślij do czerwca.", "Do czerwca wyślij raport za maj."],
  ["Raport za maj wyślij w czerwcu.", "W czerwcu wyślij majowy raport."],
  ["Do końca maja zapłać 100 zł.", "Zapłać 100 zł do końca maja."],
  ["Za maj zapłacisz 100 zł.", "Zapłacisz 100 zł za maj."],
  ["Niezwłocznie wyślij raport za maj.", "Raport za maj wyślij niezwłocznie."],
  ["Latem zapłacisz 10 zł mniej.", "Zapłacisz 10 zł mniej latem."],
  ["Maja złożyła wniosek.", "Wniosek złożyła Maja."],
  ["Pani Maja złożyła wniosek.", "Wniosek złożyła pani Maja."],
  ["Wniosek Mai Marzec odrzucono.", "Odrzucono wniosek Mai Marzec."],
  ["Od Maja pracujemy zdalnie.", "Od maja pracujemy zdalnie."],
  ["W Maju biuro jest zamknięte.", "W maju biuro jest zamknięte."],
  ["Umowa trwa od piątego maja.", "Umowa trwa od 5 maja."],
  ["Kurs trwa od marca do maja.", "Kurs trwa w marcu, kwietniu i maju."],
  ["Kurs trwa od listopada do stycznia.", "Kurs trwa w listopadzie, grudniu i styczniu."],
  ["Biuro działa od początku marca do końca maja.", "Biuro działa od marca do maja."],
  ["Biuro mieści się przy ul. 3 Maja 5.", "Siedziba biura mieści się przy ul. 3 Maja 5."],
  ["W dniach 4, 5 i 6 maja biuro jest zamknięte.", "Biuro jest zamknięte w dniach 4, 5 i 6 maja."],
  ["Spotkania odbędą się 10 maja i 15 czerwca.", "Spotkania odbędą się 10 maja oraz 15 czerwca."],
  ["Kredyt na 5 lat.", "Pięcioletni kredyt."],
  ["Zeszłego lata sprzedaliśmy więcej.", "Sprzedaliśmy więcej zeszłego lata."],
  ["W marcu br. otworzymy sklep.", "Sklep otworzymy w marcu tego roku."],
  ["Składki za lipiec, sierpień i wrzesień wpłać razem.", "Składki za lipiec, sierpień oraz wrzesień wpłać razem."],
  ["Wyniki ogłosimy po zakończeniu lipca.", "Wyniki ogłosimy po lipcu."],
  ["Semestr letni trwa od lutego do czerwca.", "Semestr letni trwa od lutego do końca czerwca."],
  ["Wniosek złóż do maja włącznie.", "Wniosek złóż do końca maja."],
  ["Przetwory lipcowe i sierpniowe są gotowe.", "Gotowe są przetwory z lipca i sierpnia."],
  ["Zmieniamy opony na zimowe.", "Zmieniamy opony na zimowe i już."],
  ["Rozliczenie za okres styczeń–marzec złóż w kwietniu.", "W kwietniu złóż rozliczenie za okres od stycznia do marca."],
  ["Rozliczenie za okres I–III 2026 r.", "Rozliczenie za okres od stycznia do marca 2026 r."],
  ["Faktura z dnia 15 maja dotyczy kwietnia.", "Faktura z 15 maja dotyczy kwietnia."],
  ["Sklep działa sezonowo: wiosna, lato.", "Sklep działa sezonowo: wiosną i latem."],
  ["MAJ 2026", "Maj 2026"],
  ["Termin: maj 2026 r.", "Termin: maj 2026"],
  ["Raport obejmuje okres od maja 2025 r. do czerwca 2026 r.", "Raport obejmuje okres maj 2025 – czerwiec 2026."],
  ["Termin mija w maju.", "Termin jest do maja."],
  ["Od maja działa nowy sklep.", "Nowy sklep zaczyna działać w maju."],
  ["W maju zapłacisz 10 zł mniej.", "Zapłacisz 10 zł mniej w maju."],
  ["W maju zapłacisz 10 zł.", "Zapłacisz 10 zł w maju."],
  ["W maju tylko członkowie płacą 10 zł.", "Tylko członkowie płacą w maju 10 zł."],
  ["Tylko w maju kupisz 3 sztuki.", "3 sztuki kupisz tylko w maju."],
  ["Nowe ceny wprowadzimy w maju.", "Nowe ceny będą obowiązywać od maja."],
  ["Zadzwoń w dniu 3 maja.", "Zadzwoń 3 maja."],
  ["Umowę podpisano w 3 dniu maja.", "Umowę podpisano w trzecim dniu maja."],
  ["Kupisz tylko 3 sztuki.", "Kupisz wyłącznie trzy sztuki."],
  ["Bilet kosztuje tylko 20 zł.", "Za bilet zapłacisz tylko 20 zł."],
  ["Tylko 3 osoby złożyły wniosek.", "Wniosek złożyły tylko 3 osoby."],
  ["Zostały tylko 2 dni.", "Zostały tylko dwa dni."],
  ["Tylko w 2026 r. rabat wynosi 10%.", "Rabat wynosi 10% tylko w 2026 r."],
  ["Oferta jest ważna tylko 3 dni.", "Oferta jest ważna tylko przez 3 dni."],
  ["Na sali zostało tylko 5 miejsc.", "Na sali pozostało jedynie 5 wolnych miejsc."],
  ["Dopiero w maju kupiliśmy auto.", "Auto kupiliśmy dopiero w maju."],
  ["Umowę podpiszemy dopiero po kontroli.", "Dopiero po kontroli podpiszemy umowę."],
  ["Paczka dotarła dopiero wczoraj.", "Dopiero wczoraj dotarła paczka."],
  ["Odpowiedź przyszła dopiero po 5 dniach.", "Odpowiedź przyszła dopiero 5 dni później."],
  ["Wyniki będą dopiero jutro.", "Wyniki będą znane dopiero jutro."],
  ["Decyzję poznamy dopiero po posiedzeniu.", "Decyzję poznamy dopiero na posiedzeniu."],
  ["Z początkiem maja zmieniamy adres.", "Od początku maja mamy nowy adres."],
  ["Dane za I–III 2026 r. są gotowe.", "Dane za styczeń–marzec 2026 r. są gotowe."],
  ["Dane za X–XII 2025 r. są gotowe.", "Dane za październik, listopad i grudzień 2025 r. są gotowe."],
  ["Tom II 2026 r. jest w druku.", "Tom drugi 2026 r. jest w druku."],
  ["Raport za I kwartał 2026 r. jest gotowy.", "Raport za pierwszy kwartał 2026 r. jest gotowy."],
  ["Towar wyślemy dopiero po zapłacie.", "Dopiero po zapłacie wyślemy towar."],
  ["Tylko w domu kupisz książkę, a tylko w biurze gazetę.", "Książkę kupisz tylko w domu, a gazetę tylko w biurze."],
];
for (const [a, b] of same)
  test(`te same miesiące: ${a} → ${b}`, () => {
    assert.equal(ids(a, b), "");
    assert.equal(ids(b, a), "");
  });

const changed = [
  ["Od maja pracujemy zdalnie.", "Od czerwca pracujemy zdalnie.", "TERMIN"],
  ["Wniosek złóż do maja.", "Wniosek złóż do czerwca.", "TERMIN"],
  ["Wniosek złóż do końca maja.", "Wniosek złóż do końca czerwca.", "TERMIN"],
  ["Wniosek złóż na początku maja.", "Wniosek złóż na początku czerwca.", "TERMIN"],
  ["Wniosek złóż na początku maja.", "Wniosek złóż na końcu maja.", "PRZECIWIENSTWO"],
  ["Wniosek złóż na początku maja.", "Wniosek złóż pod koniec maja.", "PRZECIWIENSTWO"],
  ["Wniosek złóż do końca roku.", "Wniosek złóż do końca miesiąca.", "PRZECIWIENSTWO"],
  ["Wniosek złóż do końca tygodnia.", "Wniosek złóż do końca miesiąca.", "PRZECIWIENSTWO"],
  ["Wyniki ogłosimy w połowie lipca.", "Wyniki ogłosimy w połowie sierpnia.", "TERMIN"],
  ["Wyniki ogłosimy po lipcu.", "Wyniki ogłosimy po sierpniu.", "TERMIN"],
  ["Wyniki ogłosimy przed lipcem.", "Wyniki ogłosimy przed sierpniem.", "TERMIN"],
  ["Wyniki ogłosimy w lipcu.", "Wyniki ogłosimy w sierpniu.", "TERMIN"],
  ["Wyniki ogłosimy do lipca.", "Wyniki ogłosimy w lipcu.", "RELACJA-CZASU"],
  ["Wyniki ogłosimy do lipca.", "Wyniki ogłosimy po lipcu.", "RELACJA-CZASU"],
  ["Wyniki ogłosimy od lipca.", "Wyniki ogłosimy do lipca.", "RELACJA-CZASU"],
  ["Przerwa trwa od lipca do sierpnia.", "Przerwa trwa od lipca do września.", "TERMIN"],
  ["Dane za maj wyślij teraz.", "Dane za czerwiec wyślij teraz.", "TERMIN"],
  ["Raport za maj 2026 r. jest gotowy.", "Raport za czerwiec 2026 r. jest gotowy.", "TERMIN"],
  ["Faktura za styczeń jest opłacona.", "Faktura za luty jest opłacona.", "TERMIN"],
  ["Majowy raport jest gotowy.", "Czerwcowy raport jest gotowy.", "TERMIN"],
  ["Składka z marca wpłynęła.", "Składka z kwietnia wpłynęła.", "TERMIN"],
  ["Wniosek złóż do końca maja.", "Wniosek złóż do maja.", "TERMIN"],
  ["Wniosek złóż do końca I kwartału.", "Wniosek złóż do końca II kwartału.", "LICZBA"],
  ["Sezon trwa od wiosny do jesieni.", "Sezon trwa od lata do jesieni.", "TERMIN"],
  ["Zapłać w pierwszej połowie maja.", "Zapłać w drugiej połowie maja.", "LICZBA"],
  ["Wyślij raport rano.", "Wyślij raport wieczorem.", "PRZECIWIENSTWO"],
  ["Raport za maj 2026 r. jest gotowy.", "Raport za maj 2027 r. jest gotowy.", "LICZBA"],
  ["Raport za maj jest gotowy.", "Raport jest gotowy.", "TERMIN"],
  ["Zapłać do końca marca.", "Zapłać do końca kwietnia.", "TERMIN"],
  ["Kurs zaczyna się w październiku.", "Kurs zaczyna się w listopadzie.", "TERMIN"],
  ["Semestr zimowy kończy się w lutym.", "Semestr letni kończy się w lutym.", "TERMIN"],
  ["Latem biuro jest czynne krócej.", "Zimą biuro jest czynne krócej.", "TERMIN"],
  ["Na wiosnę wymienimy okna.", "Na jesieni wymienimy okna.", "TERMIN"],
  ["W lecie biuro jest zamknięte.", "W zimie biuro jest zamknięte.", "TERMIN"],
  ["Do lata skończymy remont.", "Do zimy skończymy remont.", "TERMIN"],
  ["Wyniki podamy po południu.", "Wyniki podamy przed południem.", "RELACJA-CZASU"],
  ["Na początku roku podamy plan.", "Pod koniec roku podamy plan.", "PRZECIWIENSTWO"],
  ["W połowie roku podamy plan.", "Pod koniec roku podamy plan.", "LICZBA"],
  ["W maju i czerwcu biuro jest zamknięte.", "W maju i lipcu biuro jest zamknięte.", "TERMIN"],
  ["Biuro działa od marca do maja.", "Biuro działa od marca do czerwca.", "TERMIN"],
  ["Biuro działa od marca do maja.", "Biuro działa w marcu i maju.", "TERMIN"],
  ["Urlop: lipiec–sierpień.", "Urlop: lipiec–wrzesień.", "TERMIN"],
  ["Urlop w lipcu lub sierpniu.", "Urlop w lipcu i sierpniu.", "SPOJNIK"],
  ["Czynsz za styczeń i luty wpłać teraz.", "Czynsz za styczeń i marzec wpłać teraz.", "TERMIN"],
  ["Co roku w maju składamy raport.", "Co roku w czerwcu składamy raport.", "TERMIN"],
  ["Majowe szkolenie odwołano.", "Lipcowe szkolenie odwołano.", "TERMIN"],
  ["Od początku maja działa nowy system.", "Od końca maja działa nowy system.", "TERMIN"],
  ["Do końca lipca przyjmujemy wnioski.", "Do połowy lipca przyjmujemy wnioski.", "LICZBA"],
  ["Zbiory przypadają na sierpień.", "Zbiory przypadają na wrzesień.", "TERMIN"],
  ["Termin przesunięto z maja na czerwiec.", "Termin przesunięto z czerwca na maj.", "TERMIN"],
  ["Sprzedaż w maju była wyższa niż w czerwcu.", "Sprzedaż w czerwcu była wyższa niż w maju.", "TERMIN"],
  ["Anna ma urlop w maju, a Jan w lipcu.", "Anna ma urlop w lipcu, a Jan w maju.", "TERMIN"],
  ["W maju płacisz 10 zł, w czerwcu 20 zł.", "W czerwcu płacisz 10 zł, w maju 20 zł.", "TERMIN"],
  ["Składki za lipiec, sierpień i wrzesień wpłać razem.", "Składki za lipiec i wrzesień wpłać razem.", "TERMIN"],
  ["Wniosek złóż do czerwca, a opłatę wnieś do lipca.", "Wniosek złóż do lipca, a opłatę wnieś do czerwca.", "TERMIN"],
  ["Kurs trwa od listopada do lutego.", "Kurs trwa od lutego do listopada.", "RELACJA-CZASU,TERMIN"],
  ["Biuro działa od połowy marca do maja.", "Biuro działa od marca do maja.", "LICZBA,TERMIN"],
  ["Biuro działa od marca do maja.", "Biuro działa od marca do połowy maja.", "LICZBA,TERMIN"],
  ["Wiosenna wyprzedaż trwa tydzień.", "Letnia wyprzedaż trwa tydzień.", "TERMIN"],
  ["Wniosek złóż w maju.", "Wniosek złóż na początku maja.", "TERMIN"],
  ["Wniosek złóż w maju.", "Wniosek złóż do maja.", "RELACJA-CZASU"],
  ["Wniosek złóż w maju.", "Wniosek złóż po maju.", "RELACJA-CZASU"],
  ["Umowa wygasa w maju.", "Umowa wygasa w czerwcu.", "TERMIN"],
  ["Opony zimowe leżą w magazynie.", "Opony letnie leżą w magazynie.", "TERMIN"],
  ["Termin mija w maju.", "Termin mija w marcu.", "TERMIN"],
  ["Tylko w maju kupisz 3 sztuki.", "W maju kupisz tylko 3 sztuki.", "ZAKRES-TYLKO"],
  ["Bilety sprzedajemy tylko do maja.", "Tylko bilety sprzedajemy do maja.", "ZAKRES-TYLKO"],
  ["Nowe ceny obowiązują w maju.", "Nowe ceny obowiązują od maja.", "RELACJA-CZASU"],
  ["Tylko w domu kupisz 3 sztuki.", "W domu kupisz tylko 3 sztuki.", "ZAKRES-TYLKO"],
  ["Tylko uczniowie dostaną 2 bilety.", "Uczniowie dostaną tylko 2 bilety.", "ZAKRES-TYLKO"],
  ["Dopiero w maju kupiliśmy 3 auta.", "W maju kupiliśmy dopiero 3 auta.", "ZAKRES-TYLKO"],
  ["Od początku maja mamy nowy adres.", "Z początkiem czerwca mamy nowy adres.", "TERMIN"],
  ["Zapłać do końca maja.", "Zapłać do końca maja lub czerwca.", "TERMIN"],
  ["Dane za I–III 2026 r. są gotowe.", "Dane za I–IV 2026 r. są gotowe.", "TERMIN"],
  ["Dane za I–III 2026 r. są gotowe.", "Dane od stycznia do kwietnia 2026 r. są gotowe.", "TERMIN"],
  ["Dane za III 2026 r. są gotowe.", "Dane za IV 2026 r. są gotowe.", "LICZBA,TERMIN"],
  ["Umowę podpisano 15 III 2026 r.", "Umowę podpisano 15 kwietnia 2026 r.", "DATA,LICZBA"],
  ["Dopiero po zapłacie wyślemy 3 sztuki.", "Po zapłacie wyślemy dopiero 3 sztuki.", "WARUNEK"],
  ["Tylko w domu kupisz książkę, a tylko w biurze gazetę.", "W domu kupisz tylko książkę, a w biurze tylko gazetę.", "ZAKRES-TYLKO"],
  ["Tylko w domu kupisz 3 sztuki, a tylko w biurze 5 sztuk.", "W domu kupisz tylko 3 sztuki, a w biurze tylko 5 sztuk.", "ZAKRES-TYLKO"],
  ["Tylko kierownik podpisuje umowę, a tylko prezes umowę zatwierdza.", "Kierownik tylko podpisuje umowę, a prezes tylko umowę zatwierdza.", "ZAKRES-TYLKO"],
];
for (const [a, b, signal] of changed)
  test(`inne miesiące: ${a} → ${b}`, () => {
    assert.equal(ids(a, b), signal);
    assert.notEqual(ids(b, a), "");
  });

test("wyliczenie i zakres mają ten sam klucz", () => {
  assert.deepEqual(keys("od marca do maja"), ["zakres marzec+kwiecień+maj"]);
  assert.deepEqual(keys("marzec–maj"), ["zakres marzec+kwiecień+maj"]);
  assert.deepEqual(keys("w maju, kwietniu i w marcu"), ["w marzec+kwiecień+maj"]);
  assert.deepEqual(keys("od listopada do stycznia"), ["zakres styczeń+listopad+grudzień"]);
});

test("część miesiąca to inny termin niż cały miesiąc", () => {
  assert.deepEqual(keys("do maja"), ["do maj"]);
  assert.deepEqual(keys("do końca maja"), ["do maj (część)"]);
  assert.deepEqual(keys("do maja włącznie"), ["do maj (część)"]);
  assert.deepEqual(keys("od początku maja"), ["od maj"]);
  assert.deepEqual(keys("z początkiem maja"), ["z początkiem maj (część)"]);
});

test("data, imię i wiek to nie miesiąc", () => {
  for (const text of ["15 maja", "piątego maja", "w 3 dniu maja", "Adam Maj złożył wniosek", "Maja złożyła wniosek", "dwa lata", "5-letni chłopiec", "majątek", "listopadowicz"])
    assert.deepEqual(keys(text), [], text);
  for (const text of ["w Maju", "MAJ 2026", "Maj 2026 r.", "Majowy raport"])
    assert.equal(keys(text).length, 1, text);
});

test("miesiąc z wyliczenia w poprzednim wierszu", () => {
  assert.equal(opensWithMonth("maju biuro jest zamknięte"), true);
  assert.equal(opensWithMonth("biuro jest zamknięte"), false);
  assert.deepEqual(keys("maja zamknięte", 14, "dnia 15 "), []);
});

test("klucz miesiąca", () => {
  assert.equal(isMonth("maj (część)"), true);
  assert.equal(isMonth("temu"), false);
});
