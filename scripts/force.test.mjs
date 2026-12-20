import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const changes = (a, b) => audit(a, b).changes;

// Ta sama siła wypowiedzi innymi słowami.
const same = [
  ["Wymagana jest zgoda rodzica.", "Wymaga się zgody rodzica."],
  ["Wymagana jest zgoda rodzica.", "Potrzebna jest zgoda rodzica."],
  ["Praca zdalna jest dozwolona.", "Wolno pracować zdalnie."],
  ["Palenie jest zabronione.", "Nie wolno palić."],
  ["Zabrania się palenia.", "Nie wolno palić."],
  ["Wstęp jest wzbroniony.", "Nie wolno wchodzić."],
  ["Mieszkanie należało do gminy.", "Mieszkanie było własnością gminy."],
  ["Mieszkanie należy do gminy.", "Właścicielem mieszkania jest gmina."],
  ["Należy złożyć wniosek.", "Złóż wniosek."],
  ["Należy dokonać wpłaty do 5 maja.", "Wpłać pieniądze do 5 maja."],
  ["Wnioskodawca jest zobowiązany do złożenia oświadczenia.", "Wnioskodawca musi złożyć oświadczenie."],
  ["Istnieje możliwość złożenia wniosku online.", "Wniosek można złożyć online."],
  ["Dokonano weryfikacji danych.", "Zweryfikowano dane."],
  ["W przypadku braku wpłaty umowa wygasa.", "Jeśli nie wpłacisz pieniędzy, umowa wygasa."],
  ["W przypadku niedostarczenia dokumentów wniosek zostanie odrzucony.", "Jeśli nie dostarczysz dokumentów, odrzucimy wniosek."],
  ["W razie pytań prosimy o kontakt telefoniczny.", "Jeśli masz pytania, zadzwoń."],
  ["Organ wydaje decyzję w terminie 30 dni.", "Decyzję wydajemy w ciągu 30 dni."],
  ["Wniosek należy złożyć nie później niż 14 dni przed terminem.", "Złóż wniosek najpóźniej 14 dni przed terminem."],
  ["Uprzejmie informujemy, że biuro będzie nieczynne 2 maja.", "2 maja biuro będzie zamknięte."],
  ["Celem uzyskania zwrotu należy wypełnić formularz.", "Aby dostać zwrot, wypełnij formularz."],
  ["Formularz dostępny jest na stronie.", "Formularz znajdziesz na stronie."],
  ["Odpowiedź zostanie udzielona w terminie 7 dni.", "Odpowiemy w ciągu 7 dni."],
  ["Brak opłaty skutkuje odrzuceniem wniosku.", "Jeśli nie zapłacisz, odrzucimy wniosek."],
  ["Zwrot kosztów nie przysługuje.", "Nie zwracamy kosztów."],
  ["Zmiana terminu jest możliwa po uprzednim kontakcie.", "Aby zmienić termin, najpierw się z nami skontaktuj."],
  ["Zaleca się wykonanie kopii zapasowej.", "Zalecamy wykonać kopię zapasową."],
  ["Warunkiem przyjęcia jest zdany egzamin.", "Aby zostać przyjętym, trzeba zdać egzamin."],
  ["Umowa zostaje zawarta na czas nieokreślony.", "Umowę zawieramy na czas nieokreślony."],
  ["Pracownik może skorzystać z urlopu wyłącznie za zgodą kierownika.", "Pracownik może wziąć urlop tylko za zgodą kierownika."],
  ["Reklamacje rozpatrywane są w ciągu 14 dni roboczych.", "Reklamacje rozpatrujemy w ciągu 14 dni roboczych."],
  ["Zgłoszenia przyjmowane są do końca marca.", "Zgłoszenia przyjmujemy do końca marca."],
  ["Cena nie obejmuje montażu.", "Cena nie zawiera montażu."],
  ["Minister Finansów wydał rozporządzenie.", "Rozporządzenie wydał Minister Finansów."],
  ["Wniosek powinien zawierać podpis.", "Na wniosku powinien być podpis."],
  ["Nie jest wymagane dołączenie zdjęcia.", "Nie musisz dołączać zdjęcia."],
  ["Nie ma konieczności dołączania zdjęcia.", "Nie trzeba dołączać zdjęcia."],
  ["Dopuszcza się możliwość przesunięcia terminu.", "Termin można przesunąć."],
  ["Opłatę uiszcza się w kasie.", "Opłatę wnosi się w kasie."],
  ["Proszę o przesłanie skanu.", "Proszę przesłać skan."],
  ["Ma Pani prawo do odwołania.", "Może się Pani odwołać."],
  ["Strona ma prawo wniesienia odwołania w terminie 14 dni.", "Strona może wnieść odwołanie w ciągu 14 dni."],
  ["Nie należy wyrzucać opakowania.", "Nie wyrzucaj opakowania."],
  ["Trzeba wypełnić ankietę i podpisać zgodę.", "Wypełnij ankietę i podpisz zgodę."],
  ["Wniosek należy złożyć do 5 maja, a opłatę wnieść w kasie.", "Złóż wniosek do 5 maja, a opłatę wnieś w kasie."],
  ["Uczestnictwo jest dobrowolne.", "Nie trzeba uczestniczyć."],
  ["Podanie numeru telefonu nie jest obowiązkowe.", "Nie musisz podawać numeru telefonu."],
  ["Zmiana terminu wymaga zgody kierownika.", "Na zmianę terminu potrzebna jest zgoda kierownika."],
  ["Nie należy parkować przed bramą.", "Nie parkuj przed bramą."],
  ["Niedopuszczalne jest parkowanie przed bramą.", "Nie wolno parkować przed bramą."],
  ["Najemca nie ma prawa podnajmować lokalu.", "Najemca nie może podnajmować lokalu."],
  ["Najemca jest obowiązany płacić czynsz.", "Najemca musi płacić czynsz."],
  ["Sprzęt winien posiadać atest.", "Sprzęt powinien mieć atest."],
  ["W razie nieopłacenia składki polisa wygasa.", "Jeżeli nie opłacisz składki, polisa wygasa."],
  ["Zezwala się na wprowadzanie psów na smyczy.", "Psy można wprowadzać na smyczy."],
  ["Musi Pani podpisać umowę.", "Trzeba podpisać umowę."],
  ["Obowiązuje zakaz fotografowania.", "Nie wolno fotografować."],
  ["Przed wysłaniem należy sprawdzić adres.", "Przed wysłaniem sprawdź adres."],
  ["Dom należał do rodziny Kowalskich, a teraz należy do miasta.", "Dom był własnością rodziny Kowalskich, a teraz jest własnością miasta."],
  ["Konieczne jest podanie numeru PESEL.", "Podaj numer PESEL."],
  ["Nie jest konieczne podawanie numeru PESEL.", "Nie musisz podawać numeru PESEL."],
  ["Klient jest uprawniony do zwrotu.", "Klient ma prawo do zwrotu."],
  ["Należy zgasić światło po wyjściu.", "Zgaś światło po wyjściu."],
  ["Zabrania się wprowadzania psów.", "Nie wolno wprowadzać psów."],
  ["Nie jest konieczne składanie wniosku.", "Nie trzeba składać wniosku."],
  ["Trzeba zachować paragon.", "Zachowaj paragon."],
  ["W przypadku niedostarczenia dokumentów sprawa zostanie zamknięta.", "Jeśli nie dostarczysz dokumentów, sprawa zostanie zamknięta."],
  ["Dopuszcza się możliwość płatności w ratach.", "Można płacić w ratach."],
  ["Należy podać imię i nazwisko.", "Podaj imię i nazwisko."],
  ["Konieczne jest podanie numeru telefonu.", "Trzeba podać numer telefonu."],
  ["Masz prawo odwołać się od decyzji.", "Możesz odwołać się od decyzji."],
  ["Należy niezwłocznie powiadomić kierownika.", "Niezwłocznie powiadom kierownika."],
  ["Wzbronione jest palenie tytoniu.", "Nie wolno palić tytoniu."],
  ["Nie ma obowiązku rejestracji.", "Rejestracja nie jest obowiązkowa."],
  ["Proszę wypełnić formularz i go podpisać.", "Wypełnij formularz i podpisz go."],
  ["Należy usunąć konto oraz wylogować się z aplikacji.", "Usuń konto i wyloguj się z aplikacji."],
  ["Czy trzeba składać wniosek?", "Czy wniosek jest wymagany?"],
  ["Brak opłaty skutkuje usunięciem konta.", "Jeśli nie opłacisz konta, usuniemy je."],
  ["Należy ustawić hasło.", "Ustaw hasło."],
  ["Trzeba naprawić usterkę.", "Napraw usterkę."],
  ["Należy umówić się na wizytę.", "Umów się na wizytę."],
  ["- Należy wystawić fakturę.", "- Wystaw fakturę."],
  ["Należy przekazać klucze portierowi.", "Przekaż klucze portierowi."],
  ["Należy odstąpić miejsce seniorom.", "Odstąp miejsce seniorom."],
  ["Istnieje konieczność wymiany filtra.", "Trzeba wymienić filtr."],
  ["Zachodzi potrzeba naprawy dachu.", "Trzeba naprawić dach."],
  ["Wymagane jest podanie numeru telefonu.", "Trzeba podać numer telefonu."],
  ["Firma zastrzega sobie prawo do zmiany cen.", "Firma może zmienić ceny."],
  ["Nie musisz przychodzić na spotkanie.", "Możesz nie przychodzić na spotkanie."],
  ["Pracownik nie musi podpisywać listy.", "Pracownik może nie podpisywać listy."],
  ["Nie muszę tego robić.", "Mogę tego nie robić."],
  ["Nie trzeba składać wniosku.", "Można nie składać wniosku."],
  // Czynność ze zdania z „aby” wykonuje nazwana w nim rola.
  ["Trzeba, żeby klient zapłacił czynsz.", "Klient musi zapłacić czynsz."],
  ["Nie jest konieczne, aby klient podpisał umowę.", "Klient nie musi podpisywać umowy."],
  ["Wymagane jest, żeby klient podpisał umowę.", "Klient musi podpisać umowę."],
  ["Trzeba, żeby klienci podpisali umowę.", "Klienci muszą podpisać umowę."],
];

// Inna siła, inny warunek albo inna treść polecenia.
const other = [
  ["Można złożyć wniosek online.", "Trzeba złożyć wniosek online."],
  ["Można złożyć wniosek online.", "Złóż wniosek online."],
  ["Należy złożyć wniosek.", "Można złożyć wniosek."],
  ["Palenie jest zabronione.", "Palenie jest dozwolone."],
  ["Palenie jest zabronione.", "Wolno palić."],
  ["Zabrania się palenia.", "Nie trzeba palić."],
  ["Nie należy wyrzucać opakowania.", "Nie trzeba wyrzucać opakowania."],
  ["Nie należy wyrzucać opakowania.", "Wyrzuć opakowanie."],
  ["Nie trzeba dołączać zdjęcia.", "Nie wolno dołączać zdjęcia."],
  ["Nie musisz dołączać zdjęcia.", "Dołącz zdjęcie."],
  ["Nie musisz dołączać zdjęcia.", "Nie dołączaj zdjęcia."],
  ["Wniosek powinien zawierać podpis.", "Wniosek musi zawierać podpis."],
  ["Wniosek winien zawierać podpis.", "Wniosek może zawierać podpis."],
  ["Dłużnik ma prawo odstąpić od umowy.", "Możesz odstąpić od umowy."],
  ["Sprzedawca musi zwrócić pieniądze.", "Musisz zwrócić pieniądze."],
  ["Sprzedawca musi zwrócić pieniądze.", "Zwróć pieniądze."],
  ["Mieszkanie należy do gminy.", "Mieszkanie należy sprzedać gminie."],
  ["Mieszkanie należy do gminy.", "Mieszkanie nie należy do gminy."],
  ["Wymagana jest zgoda rodzica.", "Dopuszczalna jest zgoda rodzica."],
  ["Wymagana jest zgoda rodzica.", "Zgoda rodzica nie jest wymagana."],
  ["Wymagana jest zgoda rodzica.", "Wymagana jest zgoda dyrektora."],
  ["W przypadku braku wpłaty umowa wygasa.", "Jeśli wpłacisz pieniądze, umowa wygasa."],
  ["Jeśli nie dostarczysz dokumentów, odrzucimy wniosek.", "W przypadku dostarczenia dokumentów odrzucimy wniosek."],
  ["Należy złożyć wniosek i należy opłacić składkę.", "Złóż wniosek."],
  ["Należy złożyć wniosek. Należy opłacić składkę.", "Złóż wniosek. Możesz opłacić składkę."],
  ["Należy złożyć wniosek. Można dołączyć zdjęcie.", "Można złożyć wniosek. Należy dołączyć zdjęcie."],
  ["Musisz złożyć wniosek, ale możesz pominąć zdjęcie.", "Możesz złożyć wniosek, ale musisz pominąć zdjęcie."],
  ["Dopuszcza się możliwość przesunięcia terminu.", "Nie dopuszcza się przesunięcia terminu."],
  ["Nie wolno parkować przed bramą.", "Parkuj przed bramą."],
  ["Parkuj przed bramą.", "Nie parkuj przed bramą."],
  ["Możesz nie podpisywać umowy.", "Nie możesz podpisywać umowy."],
  ["Musisz nie zwlekać.", "Nie musisz zwlekać."],
  ["Nie wolno wchodzić bez kasku.", "Nie wolno wchodzić w kasku."],
  ["Trzeba zapłacić 50 zł.", "Zapłać 60 zł."],
  ["Złóż wniosek do 5 maja.", "Należy złożyć wniosek do 15 maja."],
  ["Uczestnictwo jest dobrowolne.", "Uczestnictwo jest obowiązkowe."],
  ["Uczestnictwo jest dobrowolne.", "Trzeba uczestniczyć."],
  ["Nie ma obowiązku rejestracji.", "Jest obowiązek rejestracji."],
  ["Istnieje możliwość złożenia wniosku online.", "Wniosek należy złożyć online."],
  ["Istnieje możliwość złożenia wniosku online.", "Nie ma możliwości złożenia wniosku online."],
  ["Dane należy podać tylko raz.", "Dane można podać tylko raz."],
  ["Jeśli nie zapłacisz, odrzucimy wniosek.", "Jeśli zapłacisz, odrzucimy wniosek."],
  ["Brak opłaty skutkuje odrzuceniem wniosku.", "Opłata skutkuje odrzuceniem wniosku."],
  ["Zmiana wymaga zgody zarządu.", "Zmiana nie wymaga zgody zarządu."],
  ["Zmiana nie wymaga zgody zarządu.", "Na zmianę potrzebna jest zgoda zarządu."],
  ["Nie zawsze trzeba podpisać umowę.", "Podpisz umowę."],
  ["Nie tylko możesz, ale musisz zapłacić.", "Możesz zapłacić."],
  ["Wystarczy złożyć wniosek.", "Nie trzeba składać wniosku."],
  ["Zakaz wjazdu nie dotyczy mieszkańców.", "Zakaz wjazdu dotyczy mieszkańców."],
  ["Wyłącz komputer.", "Włącz komputer."],
  ["Należy wyłączyć komputer.", "Włącz komputer."],
  ["Można wejść bez biletu.", "Nie można wejść bez biletu."],
  ["Należy dołączyć zaświadczenie o zarobkach.", "Dołącz zaświadczenie o zarobkach i kopię umowy."],
  ["Nie wolno wnosić jedzenia.", "Nie należy wnosić jedzenia, ale można napoje."],
  ["Należy zgłosić szkodę w terminie 7 dni.", "Zgłoś szkodę w terminie 14 dni."],
  ["Wolno fotografować bez lampy.", "Nie wolno fotografować z lampą."],
  ["Można parkować przy bramie.", "Parkuj przy bramie."],
  ["Nie musisz składać wniosku.", "Nie składaj wniosku."],
  ["Należy zamknąć okna.", "Otwórz okna."],
  ["Proszę nie dotykać eksponatów.", "Dotykaj eksponatów."],
  ["Jeżeli nie opłacisz składki, umowa wygaśnie.", "W przypadku opłacenia składki umowa wygaśnie."],
  ["W razie niedostarczenia paczki zwrócimy pieniądze.", "W razie dostarczenia paczki zwrócimy pieniądze."],
  ["Pracownik może odmówić nadgodzin.", "Pracownik powinien odmówić nadgodzin."],
  ["Uczestnik nie ma obowiązku podawać numeru PESEL.", "Uczestnik nie może podawać numeru PESEL."],
  ["Wolno korzystać z kalkulatora.", "Trzeba korzystać z kalkulatora."],
  ["Wniosek powinien zawierać uzasadnienie.", "Wniosek może zawierać uzasadnienie."],
  ["Nie należy otwierać drzwi.", "Otwórz drzwi."],
  ["Wejście jest dozwolone tylko z opiekunem.", "Wejście jest dozwolone."],
  ["Dopuszcza się płatność kartą.", "Wymaga się płatności kartą."],
  ["Wyłącz telefon podczas seansu.", "Wyłącz telefon po seansie."],
  ["Wyłącz telefon przed seansem.", "Wyłącz telefon po seansie."],
  ["Trzeba sprawdzić projekty umów.", "Można sprawdzić projekty umów."],
  ["Wykaz ustaw może być zmieniony.", "Wykaz ustaw musi być zmieniony."],
  ["Istnieje konieczność wymiany filtra.", "Można wymienić filtr."],
  ["Firma zastrzega sobie prawo do zmiany cen.", "Firma musi zmienić ceny."],
  ["Możesz nie przychodzić na spotkanie.", "Musisz przychodzić na spotkanie."],
  ["Możesz nie przychodzić na spotkanie.", "Możesz przychodzić na spotkanie."],
  ["Nie musisz przychodzić na spotkanie.", "Musisz nie przychodzić na spotkanie."],
  ["Nie możesz nie przyjść na spotkanie.", "Możesz nie przyjść na spotkanie."],
  ["Można nie tylko płacić kartą.", "Nie trzeba płacić kartą."],
  ["Nie trzeba składać wniosku.", "Nie można składać wniosku."],
  ["Klient nie musi podawać numeru.", "Pracownik może nie podawać numeru."],
  ["Trzeba, żeby klient zapłacił czynsz.", "Pracownik musi zapłacić czynsz."],
  ["Nie jest konieczne, aby klient podpisał umowę.", "Klient musi podpisać umowę."],
  ["Trzeba, żeby klient podpisał umowę.", "Klient nie może podpisać umowy."],
  ["Trzeba, żeby klienci podpisali umowę.", "Pracownicy muszą podpisać umowę."],
  ["Klient podpisał umowę.", "Klient musi podpisać umowę."],
];

test("ta sama rola z wielkiej i z małej litery to nie zmiana osoby", () => {
  assert.deepEqual(changes("Klient musi podpisać umowę.", "Klient podpisuje umowę.").map(c => c.id), ["MODALNOSC"]);
  assert.deepEqual(changes("Klient musi podpisać umowę.", "Pracownik podpisuje umowę.").map(c => c.id), ["PODMIOT", "MODALNOSC"]);
});

for (const [a, b] of same) test("ten sam sens: " + a + " / " + b, () => {
  assert.deepEqual(changes(a, b), []);
  assert.deepEqual(changes(b, a), []);
});
for (const [a, b] of other) test("inny sens: " + a + " / " + b, () => {
  assert.notEqual(changes(a, b).length, 0);
  assert.notEqual(changes(b, a).length, 0);
});

test("zamiana słów o tej samej sile trafia do możliwych parafraz", () => {
  const r = audit("Należy złożyć wniosek.", "Złóż wniosek.");
  assert.deepEqual(r.changes, []);
  assert.deepEqual(r.paraphrases.map(x => [x.id, x.before.frag, x.after.frag]), [["MODALNOSC", "Należy", "Złóż"]]);
});
test("zakaz i warunek zachowują własną etykietę", () => {
  assert.deepEqual(audit("Zabrania się palenia.", "Nie wolno palić.").paraphrases.map(x => x.id), ["NEGACJA"]);
  assert.deepEqual(audit("W razie niezłożenia wniosku sprawę zamkniemy.", "Jeśli nie złożysz wniosku, sprawę zamkniemy.").paraphrases.map(x => x.id), ["WARUNEK"]);
});
test("pytanie, liczba i dopisany człon nie są tą samą wypowiedzią", () => {
  for (const [a, b] of [
    ["Czy trzeba złożyć wniosek?", "Złóż wniosek."],
    ["Wymagane są opinie.", "Opinia jest wymagana."],
    ["Należy podać kod.", "Podaj kod i adres."],
  ]) for (const [x, y] of [[a, b], [b, a]]) assert.ok(changes(x, y).some(c => c.id === "MODALNOSC"), x);
});
test("formy wspólne z rzeczownikiem rozkazują tylko na początku", () => {
  assert.deepEqual(changes("Należy ustawić hasło.", "Ustaw hasło."), []);
  assert.notEqual(changes("Należy sprawdzić wykaz ustaw.", "Wykaz ustaw jest gotowy.").length, 0);
});
test("własność to nie obowiązek", () => {
  assert.deepEqual(changes("Mieszkanie należy do gminy.", "Mieszkanie jest własnością gminy."), []);
});
test("ta sama czynność innym czasownikiem to parafraza", () => {
  for (const [a, b] of [
    ["Należy zapoznać się z regulaminem.", "Przeczytaj regulamin."],
    ["Należy uregulować należność do 10 maja.", "Zapłać należność do 10 maja."],
    ["Należy dokonać weryfikacji danych.", "Sprawdź dane."],
    ["Należy przedłożyć zaświadczenie.", "Dostarcz zaświadczenie."],
    ["Należy udać się do lekarza.", "Idź do lekarza."],
    ["Konieczne jest uruchomienie programu.", "Uruchom program."],
    ["Należy nacisnąć przycisk.", "Naciśnij przycisk."],
    ["Należy wcisnąć przycisk.", "Naciśnij przycisk."],
    ["Należy zachować paragon.", "Zachowaj paragon."],
    ["Należy unikać słońca.", "Unikaj słońca."],
    ["Należy wprowadzić hasło.", "Wpisz hasło."],
    ["Nie należy dotykać przewodów.", "Nie dotykaj przewodów."],
    ["Zabrania się wnoszenia broni.", "Nie wnoś broni."],
    ["Zabrania się spożywania alkoholu.", "Nie pij alkoholu."],
    ["Należy ubrać kask.", "Załóż kask."],
    ["Należy przybyć o godzinie 8.", "Przyjdź o godzinie 8."],
    ["Możesz zrezygnować z usługi.", "Masz prawo rezygnacji z usługi."],
    ["Możesz anulować zamówienie.", "Masz prawo odwołać zamówienie."],
    ["Należy umyć ręce.", "Umyj ręce."],
    ["Należy zwrócić sprzęt.", "Oddaj sprzęt."],
    ["Należy rozpocząć od kroku 2.", "Zacznij od kroku 2."],
  ]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(changes(x, y), [], x + " / " + y);
});
test("inna czynność przy tej samej sile zostaje alarmem", () => {
  for (const [a, b] of [
    ["Należy otworzyć zawór.", "Sprawdź zawór."],
    ["Należy podpisać umowę.", "Przeczytaj umowę."],
    ["Należy wydrukować fakturę.", "Wyślij fakturę."],
    ["Musisz opłacić fakturę.", "Trzeba odebrać fakturę."],
    ["Możesz kupić bilet.", "Masz prawo zwrócić bilet."],
    ["Nie wolno kopiować pliku.", "Nie usuwaj pliku."],
    ["Należy wymienić filtr.", "Wyczyść filtr."],
    ["Należy naprawić urządzenie.", "Zwróć urządzenie."],
    ["Należy zapisać dane.", "Usuń dane."],
    ["Nie wolno myć urządzenia.", "Nie otwieraj urządzenia."],
    ["Należy wypełnić formularz.", "Podpisz formularz."],
  ]) for (const [x, y] of [[a, b], [b, a]]) assert.ok(changes(x, y).some(c => ["MODALNOSC", "NEGACJA"].includes(c.id)), x + " / " + y);
});
test("ta sama rola w innej liczbie nie zmienia siły", () => {
  for (const markdown of [false, true]) {
    const ids = (x, y) => audit(x, y, markdown && { markdown: [true, true] }).changes.map(c => c.id);
    for (const [a, b] of [
      ["Klienci banku mogą zmienić limit.", "Klient banku może zmienić limit."],
      ["Najemcy powinni opłacić czynsz.", "Najemca powinien opłacić czynsz."],
    ]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(ids(x, y), [], x + " / " + y);
    for (const [a, b] of [
      ["Użytkownicy mogą usunąć konto.", "Użytkownik może usunąć konto."],
      ["Klienci muszą zapłacić.", "Klient musi zapłacić."],
      ["Klienci nie mogą wejść.", "Klient nie może wejść."],
    ]) assert.ok(!ids(a, b).includes("MODALNOSC"), a);
    for (const [a, b] of [
      ["Klienci mogą zmienić limit.", "Klient musi zmienić limit."],
      ["Klienci mogą zmienić limit.", "Pracownik może zmienić limit."],
      ["Klienci mogą zmienić limit.", "Klient nie może zmienić limitu."],
      ["Klienci muszą zapłacić.", "Klient może zapłacić."],
    ]) assert.ok(ids(a, b).some(id => ["MODALNOSC", "NEGACJA"].includes(id)), a + " / " + b);
  }
});
test("ta sama rola w innej liczbie to ten sam podmiot", () => {
  for (const markdown of [false, true]) {
    const ids = (x, y) => audit(x, y, markdown && { markdown: [true, true] }).changes.map(c => c.id);
    for (const [a, b] of [
      ["Klienci muszą zapłacić.", "Klient musi zapłacić."],
      ["Użytkownicy mogą usunąć konto.", "Użytkownik może usunąć konto."],
      ["Najemcy muszą opłacić czynsz.", "Najemca musi opłacić czynsz."],
      ["Klienci nie mogą wejść.", "Klient nie może wejść."],
      ["Pracownicy mają prawo odmówić.", "Pracownik ma prawo odmówić."],
    ]) for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(ids(x, y), [], x + " / " + y);
    for (const [a, b] of [
      ["Klienci muszą zapłacić.", "Pracownicy muszą zapłacić."],
      ["Klient musi zapłacić.", "Klientka musi zapłacić."],
      ["Jan musi zapłacić.", "Janek musi zapłacić."],
      ["Użytkownicy mogą usunąć konto.", "Administrator może usunąć konto."],
    ]) for (const [x, y] of [[a, b], [b, a]]) assert.ok(ids(x, y).includes("PODMIOT"), x + " / " + y);
  }
});
test("zdanie bez podmiotu przed słowem siły", () => {
  for (const markdown of [false, true]) {
    const ids = (x, y) => audit(x, y, markdown && { markdown: [true, true] }).changes.map(c => c.id);
    for (const [a, b] of [
      ["Klienci mogą zmienić limit.", "Mogą zmienić limit."],
      ["Najemca nie może palić.", "Nie może palić."],
      ["Jan Kowalski może podpisać umowę.", "Może podpisać umowę."],
      ["Użytkownik ma prawo usunąć konto.", "Ma prawo usunąć konto."],
      ["Sprzedawca powinien wydać paragon.", "Powinien wydać paragon."],
      ["Pracownicy mają dostęp. Klienci mogą zmienić limit.", "Pracownicy mają dostęp. Mogą zmienić limit."],
    ]) for (const [x, y] of [[a, b], [b, a]]) assert.ok(ids(x, y).includes("PODMIOT"), x + " / " + y);
    for (const [a, b] of [
      ["Klienci mają konto. Klienci mogą zmienić limit.", "Klienci mają konto. Mogą zmienić limit."],
      ["Klient ma konto. Klienci mogą zmienić limit.", "Klient ma konto. Mogą zmienić limit."],
      ["Jan Kowalski złożył wniosek. Jan Kowalski może podpisać umowę.", "Jan Kowalski złożył wniosek. Może podpisać umowę."],
      ["Najemcy płacą w terminie.\n\nNajemcy mają obowiązek opłacić czynsz.", "Najemcy płacą w terminie.\n\nMają obowiązek opłacić czynsz."],
    ]) for (const [x, y] of [[a, b], [b, a]]) assert.ok(!ids(x, y).includes("PODMIOT"), x + " / " + y);
    assert.ok(!ids("Może dojść do awarii.", "Awaria może wystąpić.").includes("PODMIOT"));
    assert.deepEqual(ids("Nie może palić.", "Nie może palić."), []);
  }
});
