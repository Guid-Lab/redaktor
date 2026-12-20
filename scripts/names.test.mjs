import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { sameName } from "./names.mjs";
import { clock } from "./cpu-clock.mjs";

const names = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes.filter((c) => c.id === "NAZWA");
const title = (a, b) => a.replaceAll("\n", " / ") + " → " + b.replaceAll("\n", " / ");

// Inna osoba, miejscowość, firma lub program.
for (const [a, b] of [
  ["Umowę zawarto w Krakowie.", "Umowę zawarto w Gdańsku."],
  ["Biuro w Warszawie jest otwarte.", "Biuro w Łodzi jest otwarte."],
  ["Umowę podpisał Jan Kowalski.", "Umowę podpisał Jan Nowak."],
  ["Spotkanie poprowadzi Anna.", "Spotkanie poprowadzi Ewa."],
  ["Zadzwoń do Anny Kowalskiej.", "Zadzwoń do Ewy Kowalskiej."],
  ["Konto prowadzi PKO.", "Konto prowadzi mBank."],
  ["Serwer stoi w Niemczech.", "Serwer stoi we Francji."],
  ["Przesyłkę dostarczy InPost.", "Przesyłkę dostarczy DPD."],
  ["Program działa w systemie Linux.", "Program działa w systemie Windows."],
  ["Dostawca ma siedzibę w Poznaniu.", "Dostawca ma siedzibę we Wrocławiu."],
  ["Pociąg z Krakowa do Gdańska odjeżdża rano.", "Pociąg z Gdańska do Krakowa odjeżdża rano."],
  ["Dane przekazujemy firmie Alfa.", "Dane przekazujemy firmie Beta."],
  ["Wniosek rozpatruje ZUS.", "Wniosek rozpatruje NFZ."],
  ["Szkolenie odbędzie się w Katowicach i Łodzi.", "Szkolenie odbędzie się w Katowicach."],
  ["Szkolenie odbędzie się w Katowicach.", "Szkolenie odbędzie się w Katowicach i Łodzi."],
  ["Faktury wystawia spółka Orlik.", "Faktury wystawia spółka Sokół."],
  ["Autorem projektu jest Piotr Zieliński.", "Autorem projektu jest Paweł Zieliński."],
  ["Jan przekazał klucze Annie.", "Jan przekazał klucze Ewie."],
  ["Mieszkam przy ulicy Długiej.", "Mieszkam przy ulicy Krótkiej."],
  ["Kraków odpowiedział na pismo.", "Gdańsk odpowiedział na pismo."],
  ["Anna prowadzi szkolenie.", "Ewa prowadzi szkolenie."],
  ["Urząd Miasta Krakowa wydaje decyzję.", "Urząd miasta wydaje decyzję."],
  ["Serwer stoi w Krakowie. Biuro jest w Łodzi.", "Serwer stoi w Łodzi. Biuro jest w Krakowie."],
  ["Jan podpisał umowę. Anna odebrała klucze.", "Anna podpisała umowę. Jan odebrał klucze."],
  ["Plik zapisz jako PDF.", "Plik zapisz jako DOCX."],
  ["Używamy GitLaba.", "Używamy GitHuba."],
  ["Strona działa w przeglądarce Chrome.", "Strona działa w przeglądarce Firefox."],
  ["Adres: ul. Długa 5, Kraków.", "Adres: ul. Długa 5, Gdańsk."],
  ["Zadzwoń do Marka Wójcika.", "Zadzwoń do Marka Wójtowicza."],
  ["Wykład poprowadzi prof. Zaręba.", "Wykład poprowadzi prof. Dudek."],
  ["- Kraków\n- Łódź", "- Kraków\n- Poznań"],
  ["Reprezentują nas Kowalski i Nowak.", "Reprezentuje nas Kowalski."],
  ["Lot do Austrii trwa godzinę.", "Lot do Australii trwa godzinę."],
  ["Faktury wysyła Comarch.", "Faktury wysyła Asseco."],
  ["Film nakręcił Wajda.", "Film nakręcił Polański."],
  ["Pismo wysłano do ministra Kowalskiego.", "Pismo wysłano do ministra."],
  ["Zespół Orlik wygrał z zespołem Sokół.", "Zespół Sokół wygrał z zespołem Orlik."],
  ["Danone kupił spółkę Nutricia.", "Nutricia kupiła spółkę Danone."],
  ["Za projekt odpowiada Jan, a za budżet Anna.", "Za projekt odpowiada Anna, a za budżet Jan."],
  ["Faktury wysyła Alfa, a paczki wysyła Beta.", "Faktury wysyła Beta, a paczki wysyła Alfa."],
  ["Pozew złożył Kowalski przeciwko spółce Orlik.", "Pozew złożył Orlik przeciwko spółce Kowalski."],
  ["Jan mieszka w Łodzi, a Anna w Krakowie.", "Jan mieszka w Krakowie, a Anna w Łodzi."],
  ["Jan płaci, a faktura trafia do Anny.", "Anna płaci, a faktura trafia do Jana."],
  ["Ola wróciła z pracy.", "Marta wróciła z pracy."],
  ["Daj klucz Ewie.", "Daj klucz Adzie."],
  ["Ania prowadzi projekt.", "Kasia prowadzi projekt."],
  ["Tomek zamknął biuro.", "Jurek zamknął biuro."],
]) test("inna nazwa: " + title(a, b), () => {
  assert.ok(audit(a, b).changes.length, "brak sygnału");
  assert.ok(audit(b, a).changes.length, "brak sygnału po odwróceniu");
});

// Odmiana, skrót, przymiotnik, szyk i wielka litera z grzeczności.
for (const [a, b] of [
  ["Umowę zawarto w Krakowie.", "Umowę podpisano w Krakowie."],
  ["W Krakowie zawarto umowę.", "Umowę zawarto w Krakowie."],
  ["Program Windows działa.", "Windows działa."],
  ["Firma ma siedzibę w Krakowie.", "Siedziba firmy znajduje się w Krakowie."],
  ["Siedzibą firmy jest Kraków.", "Firma ma siedzibę w Krakowie."],
  ["Zadzwoń do Anny Kowalskiej.", "Skontaktuj się z Anną Kowalską."],
  ["Wniosek składa Pan Kowalski.", "Wniosek składa pan Kowalski."],
  ["Zakład Ubezpieczeń Społecznych wypłaca zasiłek.", "ZUS wypłaca zasiłek."],
  ["Urząd Miasta Krakowa wydaje decyzję.", "Krakowski urząd miasta wydaje decyzję."],
  ["Opiekunem jest Anna Nowak.", "Opiekunką jest Anna Nowak."],
  ["Klient podpisuje Umowę.", "Klient podpisuje umowę."],
  ["Zapraszamy do Naszego Sklepu.", "Zapraszamy do naszego sklepu."],
  ["Spotkamy się w Łodzi. Łódź leży w centrum Polski.", "Spotkamy się w Łodzi, która leży w centrum Polski."],
  ["Rozmawiałem z Markiem Nowakiem.", "Rozmawiałem z panem Markiem Nowakiem."],
  ["Produkt kupisz w Niemczech.", "Produkt kupisz w niemieckim sklepie."],
  ["Dziękujemy za kontakt. Państwa wniosek czeka.", "Dziękujemy za kontakt. Wniosek czeka."],
  ["Jan Kowalski podpisał umowę. Jan odebrał klucze.", "Jan Kowalski podpisał umowę. Odebrał klucze."],
  ["Najwyższa Izba Kontroli wydała raport.", "Izba wydała raport."],
  ["Wniosek podpisuje Jan Kowalski.", "Wniosek podpisuje Kowalski."],
  ["Trasa Kraków–Gdynia ma 600 km.", "Trasa z Krakowa do Gdyni ma 600 km."],
  ["Zgłoszenia przyjmuje Marek Nowak.", "Zgłoszenia przekaż Markowi Nowakowi."],
  ["Pracuję z Magdą i Olgą.", "Magda i Olga pracują ze mną."],
  ["Jedziemy do Pragi.", "Będziemy w Pradze."],
  ["Spotkałem Agatę w Kielcach.", "Agacie pokazałem Kielce."],
  ["Lecę do Ameryki.", "Spotkamy się w Ameryce."],
  ["Książkę wydano we Włoszech.", "Książka ukazała się w włoskim wydawnictwie."],
  ["Ceny w Polsce rosną.", "Polskie ceny rosną."],
  ["Polacy kupują więcej.", "Mieszkańcy Polski kupują więcej."],
  ["Sprawę prowadzi Urząd Ochrony Danych Osobowych.", "Sprawę prowadzi UODO."],
  ["Sprawę prowadzi Urząd Ochrony Danych Osobowych.", "Sprawę prowadzi Urząd Ochrony Danych Osobowych (UODO)."],
  ["Opłatę pobiera Narodowy Fundusz Zdrowia. NFZ wysyła fakturę.", "NFZ pobiera opłatę i wysyła fakturę."],
  ["Warunki Dostawy i Płatności", "Warunki dostawy i płatności"],
  ["Warunki Dostawy i Płatności", "Dostawa i zapłata"],
  ["Złóż wniosek w Dziale Obsługi Klienta.", "Złóż wniosek w dziale obsługi klientów."],
  ["Złóż wniosek w Dziale Obsługi Klienta.", "Złóż wniosek w biurze obsługi."],
  ["Zapytaj naszego Konsultanta.", "Zapytaj nas."],
  ["Witamy w Naszej Galerii.", "Witamy w naszej galerii."],
  ["Aplikacja działa na telefonach z systemem Android.", "Aplikacja działa na telefonach z Androidem."],
  ["Otwórz plik w programie Microsoft Word.", "Otwórz plik w Wordzie."],
  ["Plik otworzysz w Excelu.", "Otwórz plik w programie Excel."],
  ["Wyszukaj w Google.", "Wyszukaj w Google'u."],
  ["Profil na Facebooku", "Profil w serwisie Facebook"],
  ["Kup na Allegro.", "Zakup zrób w serwisie Allegro."],
  ["Wydarzenie odbędzie się w Bielsku-Białej.", "Wydarzenie w Bielsku-Białej."],
  ["Mieszka w Zielonej Górze.", "Pochodzi z Zielonej Góry."],
  ["Biuro mieści się w Białymstoku.", "Biuro mieści się w mieście Białystok."],
  ["Jadę do Wielkiej Brytanii.", "Brytyjska podróż trwa."],
  ["Oddział w Lublinie", "Oddział lubelski"],
  ["Rozmowa z dr. Janem Nowakiem.", "Rozmowa z doktorem Janem Nowakiem."],
  ["Rozmowa z Andrzejem Dudą.", "Rozmowę z Dudą nagrano."],
  ["Wiersz Adama Mickiewicza.", "Wiersz Mickiewicza."],
  ["Dzień dobry, Panie Marku!", "Dzień dobry, Panie Marku,"],
  ["Pozdrawiam serdecznie\nAnna Nowak", "Z poważaniem\nAnna Nowak"],
  ["Zobacz FAQ.", "Zobacz odpowiedzi na pytania."],
  ["Spotkajmy się na kawę w Galerii Krakowskiej.", "Zapraszam na kawę do Galerii Krakowskiej."],
  ["Wakacje na Mazurach", "Mazurskie wakacje"],
  ["Jedź nad Morze Bałtyckie.", "Jedź nad Bałtyk."],
  ["Na Boże Narodzenie damy rabat.", "Damy rabat na święta."],
  ["Serwis jest dostępny w Unii Europejskiej.", "Serwis jest dostępny w UE."],
  ["Zgodnie z RODO masz prawo do wglądu.", "Na podstawie RODO możesz obejrzeć swoje dane."],
  ["Wyślij SMS.", "Wyślij wiadomość SMS."],
  ["UWAGA! Nie dotykać.", "Nie dotykać."],
  ["Sprawdź to TERAZ.", "Sprawdź to teraz."],
  ["To WIELKA okazja.", "To okazja."],
  ["Cena zawiera VAT.", "Cena zawiera podatek VAT."],
  ["Napisz do Działu HR.", "Napisz do działu kadr."],
  ["Zarząd Spółki podjął decyzję.", "Zarząd podjął decyzję."],
  ["Dyrektor Szkoły podpisuje pismo.", "Dyrektor podpisuje pismo."],
  ["Prezydent RP podpisał ustawę.", "Prezydent podpisał ustawę."],
  ["Umowę podpisali Jan i Anna.", "Umowę podpisali Anna i Jan."],
  ["Jan zna Annę.", "Annę zna Jan."],
  ["Kowalskiego pozwał Nowak.", "Nowak pozwał Kowalskiego."],
  ["Jana zawiadomił Piotr.", "Piotr zawiadomił Jana."],
  ["Jan mieszka w Łodzi, a Anna w Krakowie.", "Anna mieszka w Krakowie, a Jan w Łodzi."],
  ["Biura mamy w Krakowie, Łodzi i Gdańsku.", "Biura mamy w Gdańsku, Krakowie i Łodzi."],
  ["Kasa jest nieczynna.", "Okienko jest nieczynne."],
  ["Ale to nie wszystko.", "To jednak nie wszystko."],
  ["Olej wymieniamy co rok.", "Wymieniamy olej co rok."],
  ["Olej wymieniamy co rok.", "Co rok wymieniamy płyn."],
  ["Ani sklep, ani magazyn nie działa.", "Sklep i magazyn nie działają."],
  ["Tom drugi zawiera tabele.", "Drugi wolumin zawiera tabele."],
  ["Kubek stoi na stole.", "Na stole stoi naczynie."],
  ["Asia kupiła bilety.", "Bilety kupiła Asia."],
  ["Daj to Basi.", "Basia ma to dostać."],
  ["Basy brzmią dobrze.", "Niskie tony brzmią dobrze."],
  ["Ule stoją w sadzie.", "W sadzie stoją pasieki."],
  ["Tomek ma klucz.", "Klucz jest u Tomka."],
  ["Daj klucz Oli.", "Ola dostaje klucz."],
]) test("ta sama nazwa: " + title(a, b), () => {
  assert.deepEqual(names(a, b), []);
  assert.deepEqual(names(a, a), []);
});

for (const [a, b] of [
  ["Kraków", "Krakowie"], ["Łódź", "Łodzi"], ["Gdańsk", "Gdańsku"], ["Paweł", "Pawła"], ["Marek", "Markiem"], ["Marta", "Marcie"], ["Praga", "Pradze"],
  ["Ameryka", "Ameryce"], ["Piotr", "Piotrze"], ["Wójcik", "Wójcikowi"], ["Kowalski", "Kowalskiego"], ["Kowalska", "Kowalskiej"], ["Dudek", "Dudka"],
  ["Niemcy", "niemiecki"], ["Francja", "francuski"], ["Polska", "polskiej"], ["Włochy", "Italia"], ["UE", "Unia"], ["RODO", "GDPR"], ["Excel", "Excelu"],
]) test("odmiana nazwy: " + a + " i " + b, () => {
  assert.ok(sameName(a, b));
  assert.ok(sameName(b, a));
});
for (const [a, b] of [
  ["Kraków", "Gdańsku"], ["Austria", "Australia"], ["Adam", "Ada"], ["Ewa", "Anna"], ["Wójcik", "Wójtowicz"], ["Jan", "Janusz"], ["PKO", "PZU"], ["PDF", "DOCX"],
  ["Nowak", "Kowalski"], ["Maria", "Marek"], ["Marta", "Marek"], ["Beta", "Beata"], ["GitHub", "GitLab"], ["Słowacja", "Słowenia"], ["Chrome", "Firefox"],
]) test("różne nazwy: " + a + " i " + b, () => assert.ok(!sameName(a, b)));

test("raport pokazuje obie nazwy i ich miejsce", () => {
  const a = "Dzień dobry.\n\nUmowę zawarto w Krakowie.", b = a.replace("Krakowie", "Gdańsku");
  const [change, ...rest] = audit(a, b).changes;
  assert.deepEqual(rest, []);
  assert.equal(change.id, "NAZWA");
  assert.deepEqual([change.before.frag, change.after.frag, change.before.line, change.before.column], ["Krakowie", "Gdańsku", 3, 17]);
  assert.match(reportAudit(audit(a, b)), /NAZWA/);
});
test("imię i nazwisko tworzą jedną uwagę", () => {
  const found = names("Umowę podpisał Jan Kowalski.", "Umowę podpisała Ewa Nowak.");
  assert.deepEqual(found.map((x) => [x.before?.frag, x.after?.frag]), [["Jan Kowalski", "Ewa Nowak"]]);
});
test("ta sama zmiana nazwy w wielu miejscach to jedna uwaga bez pary", () => {
  const a = "Serwer działa.\n\nKopie też działają.", b = "Serwer w Krakowie działa.\n\nKopie w Krakowie też działają.";
  assert.equal(names(a, b).length, 1);
});
test("inny sygnał z tą samą nazwą nie ma powtórzenia", () => {
  for (const [a, b, id] of [
    ["Ola odda\n  Ewie plan, o ile dostanie zgodę.", "Ola odda\n  Adzie plan, o ile dostanie zgodę.", "ODBIORCA"],
    ["Ola wróciła z pracy. Jan oddał jej klucz.", "Marta wróciła z pracy. Jan oddał jej klucz.", "ODNIESIENIE"],
  ]) assert.deepEqual(audit(a, b).changes.map((x) => x.id), [id]);
});
test("jednostki i waluty nie są nazwami", () => {
  assert.deepEqual(names("Radio odbiera fale.", "Radio odbiera fale 100 MHz przy 1013 hPa za 20 PLN."), []);
});
test("kod, adresy, cytaty i pola do wypełnienia nie są nazwami", () => {
  for (const [a, b] of [
    ["Uruchom `Kraków`.", "Uruchom `Gdańsk`."],
    ["```\nKraków\n```", "```\nGdańsk\n```"],
    ["Zobacz https://example.com/Krakow.", "Zobacz https://example.com/Gdansk."],
    ["Klient: [Imię i Nazwisko]", "Klient: [Nazwa Firmy]"],
    ["Napisał: „Kraków czeka”.", "Napisał: „Gdańsk czeka”."],
  ]) assert.deepEqual(names(a, b), [], a);
});
test("wyróżnienie w Markdown i złamany wiersz nie zmieniają nazwy", () => {
  assert.deepEqual(names("Umowę podpisał **Jan** Kowalski.", "Umowę podpisał Jan Kowalski."), []);
  assert.deepEqual(names("Umowę podpisał Jan Kowalski.", "Umowę podpisał Jan\nKowalski."), []);
  assert.equal(names("Umowę podpisał Jan\nKowalski.", "Umowę podpisał Jan\nNowak.").length, 1);
});
test("końce wierszy CRLF i rozłożone znaki nie zmieniają wyniku", () => {
  const a = "Biuro działa w Łodzi.\nMagazyn działa w Krakowie.";
  assert.deepEqual(names(a, a.replaceAll("\n", "\r\n")), []);
  assert.deepEqual(names(a, a.normalize("NFD")), []);
  assert.equal(names(a.replaceAll("\n", "\r\n"), a.replace("Krakowie", "Gdyni")).length, 1);
});
test("długie teksty z nazwami mieszczą się w limicie czasu", () => {
  const people = ["Jan Kowalski", "Ewa Nowak", "Piotr Zieliński", "Anna Wójcik"], towns = ["Krakowie", "Gdańsku", "Łodzi", "Poznaniu"];
  const text = Array.from({ length: 1500 }, (_, i) => `W ${towns[i % 4]} umowę nr ${i} podpisał ${people[(i * 7) % 4]}.`).join("\n\n");
  const start = clock();
  assert.deepEqual(names(text, text), []);
  assert.ok(names(text, text.replaceAll("Kowalski", "Malinowski")).length);
  assert.ok(clock() - start < 20000);
});
test("nazwy na -el w odmianie i zapisane razem zostają tą samą nazwą", () => {
  for (const [a, b] of [["Panel", "Panelu"], ["Panel", "Paneli"], ["Hotel", "Hotelu"], ["Wawel", "Wawelem"], ["Intel", "Intela"], ["Opel", "Opla"], ["Excel", "Excela"], ["Paweł", "Pawła"]])
    assert.ok(sameName(a, b) && sameName(b, a), a + " " + b);
  for (const [a, b] of [["Panel", "Panama"], ["Opel", "Opole"], ["Michel", "Michał"]]) assert.ok(!sameName(a, b) && !sameName(b, a), a + " " + b);
  assert.deepEqual(names("Otwórz Panel Pro.", "Użyj Panelu Pro."), []);
  assert.deepEqual(names("Otwórz Panel Pro.", "Otwórz PanelPro."), []);
  assert.deepEqual(names("Film jest w serwisie You Tube.", "Film jest w YouTube."), []);
  assert.equal(names("Otwórz Panel Pro.", "Otwórz PanelLite.").length, 1);
  assert.equal(names("Otwórz Panel Pro.", "Użyj Panelu Lite.").length, 1);
});
test("zmiana w jednym z kilku zdań o tym samym wzorze jest widoczna", () => {
  const before = Array.from({ length: 5 }, (_, i) => `Punkt ${i + 1} w mieście prowadzi Anna Nowak.`).join("\n\n");
  const after = before.replace("Punkt 3 w mieście prowadzi Anna", "Punkt 3 w mieście prowadzi Ewa");
  const found = names(before, after);
  assert.deepEqual(found.map((c) => [c.before.line, c.before.frag, c.after.line, c.after.frag]), [[5, "Anna", 5, "Ewa"]]);
  assert.match(reportAudit(audit(before, after)), /tę samą osobę, miejsce, firmę lub instytucję/u);
});
test("pospolite słowa na początku zdania nie są brane za miasto ani imię", () => {
  for (const [a, b] of [["Rada podjęła uchwałę.", "Podjęto uchwałę."], ["Radę zwołuje przewodniczący.", "Zwołuje ją przewodniczący."], ["Rady nie zwołano w terminie.", "Nie zwołano jej w terminie."],
    ["Tych danych używamy do rozliczeń.", "Danych używamy do rozliczeń."], ["Stan konta sprawdzisz w aplikacji.", "Saldo sprawdzisz w aplikacji."], ["Stanowi to naruszenie umowy.", "To naruszenie umowy."],
    ["Stanu licznika szukaj na fakturze.", "Odczytu licznika szukaj na fakturze."], ["Polach z gwiazdką trzeba coś wpisać.", "W pola z gwiazdką trzeba coś wpisać."]])
    assert.deepEqual(names(a, b), [], a);
  for (const [a, b] of [["Stany Zjednoczone nałożyły cło.", "USA nałożyły cło."], ["W Stanach Zjednoczonych działa biuro.", "W USA działa biuro."], ["Polacy głosowali w niedzielę.", "Polaków poproszono o głos."]])
    assert.deepEqual(names(a, b), [], a);
  for (const [a, b] of [["Radom przyjął uchwałę.", "Przyjęto uchwałę."], ["W Radomiu działa biuro.", "W Kielcach działa biuro."], ["Tychy przyjęły budżet.", "Przyjęto budżet."],
    ["W Tychach działa biuro.", "W Gliwicach działa biuro."], ["Stanisław podpisał umowę.", "Umowę podpisano."], ["Stany Zjednoczone nałożyły cło.", "Nałożono cło."], ["Rada Gminy podjęła uchwałę.", "Podjęto uchwałę."]])
    assert.ok(names(a, b).length, a);
  assert.ok(!sameName("Stanowi", "Stanisław") && !sameName("Polach", "Polska") && sameName("Stanach", "USA") && sameName("Polacy", "Polska"));
});
test("„Polska” na początku zdania to nazwa kraju, a przymiotnik w innym miejscu zostaje tą samą nazwą", () => {
  for (const [a, b] of [["Polska przyjęła ustawę.", "Przyjęto ustawę."], ["Polską rządzi koalicja.", "Rządzi koalicja."], ["Polska i Czechy podpisały umowę.", "Czechy podpisały umowę."],
    ["Polska firma wygrała przetarg.", "Firma wygrała przetarg."]])
    assert.ok(names(a, b).length, a);
  for (const [a, b] of [["Polska firma wygrała przetarg.", "Przetarg wygrała polska firma."], ["Polska gospodarka rośnie.", "Krajowa gospodarka rośnie."], ["Polska przyjęła ustawę.", "RP przyjęła ustawę."],
    ["Polską rządzi koalicja.", "Koalicja rządzi Polską."], ["Polska wieś się wyludnia.", "Wieś w Polsce się wyludnia."], ["Krakowska firma wygrała przetarg.", "Firma z Krakowa wygrała przetarg."]])
    assert.deepEqual(names(a, b), [], a);
});
