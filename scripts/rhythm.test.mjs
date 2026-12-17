import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { clock } from "./cpu-clock.mjs";

const changes = (a, b) => audit(a, b).changes;

const same = [
  ["Przegląd wykonujemy co 12 miesięcy.", "Przegląd wykonujemy co rok."],
  ["Przegląd wykonujemy co 12 miesięcy.", "Przegląd wykonujemy raz na rok."],
  ["Lek podawaj co drugi dzień.", "Lek podawaj co dwa dni."],
  ["Lek podawaj co 2 dni.", "Lek podawaj co drugi dzień."],
  ["Raport wysyłamy co 3 miesiące.", "Raport wysyłamy co kwartał."],
  ["Raport wysyłamy co trzy miesiące.", "Raport wysyłamy raz na kwartał."],
  ["Raport wysyłamy co pół roku.", "Raport wysyłamy co 6 miesięcy."],
  ["Raport wysyłamy dwa razy w roku.", "Raport wysyłamy dwa razy do roku."],
  ["Spotykamy się co 7 dni.", "Spotykamy się co tydzień."],
  ["Spotykamy się co 14 dni.", "Spotykamy się co dwa tygodnie."],
  ["Spotykamy się co drugi tydzień.", "Spotykamy się co dwa tygodnie."],
  ["Spotykamy się raz na dwa tygodnie.", "Spotykamy się co dwa tygodnie."],
  ["Kopię robimy co 24 godziny.", "Kopię robimy raz na dobę."],
  ["Kopię robimy codziennie.", "Kopię robimy każdego dnia."],
  ["Kopię robimy co godzinę.", "Kopię robimy co 60 minut."],
  ["Czujnik mierzy temperaturę co 15 minut.", "Czujnik mierzy temperaturę co kwadrans."],
  ["Czujnik mierzy temperaturę co 30 minut.", "Czujnik mierzy temperaturę co pół godziny."],
  ["Licznik odczytujemy dwa razy w miesiącu.", "Licznik odczytujemy dwukrotnie w ciągu miesiąca."],
  ["Składkę płacisz raz w miesiącu.", "Składkę płacisz co miesiąc."],
  ["Składkę płacisz co miesiąc.", "Składkę płacisz miesięcznie."],
  ["Filtr wymieniaj co pół roku.", "Filtr wymieniaj co sześć miesięcy."],
  ["Filtr wymieniaj co półrocze.", "Filtr wymieniaj co pół roku."],
  ["Filtr wymieniaj co dwa lata.", "Filtr wymieniaj co 24 miesiące."],
  ["Filtr wymieniaj co drugi rok.", "Filtr wymieniaj co dwa lata."],
  ["Filtr wymieniaj raz na dwa lata.", "Filtr wymieniaj co drugi rok."],
  ["Filtr wymieniaj co drugi miesiąc.", "Filtr wymieniaj co dwa miesiące."],
  ["Zastrzyk podajemy co trzy tygodnie.", "Zastrzyk podajemy co trzeci tydzień."],
  ["Zastrzyk podajemy co 3 tygodnie.", "Zastrzyk podajemy co 21 dni."],
  ["Tabletkę weź dwa razy dziennie.", "Tabletkę weź dwa razy na dobę."],
  ["Tabletkę weź 2 razy dziennie.", "Tabletkę weź dwukrotnie w ciągu dnia."],
  ["Tabletkę weź dwa razy w ciągu dnia.", "Tabletkę weź dwa razy dziennie."],
  ["Opłatę pobieramy co kwartał.", "Opłatę pobieramy kwartalnie."],
  ["Opłatę pobieramy co trzy miesiące.", "Opłatę pobieramy kwartalnie."],
  ["Opłatę pobieramy co 12 miesięcy.", "Opłatę pobieramy corocznie."],
  ["Opłatę pobieramy co roku.", "Opłatę pobieramy corocznie."],
  ["Opłatę pobieramy co rok.", "Opłatę pobieramy rokrocznie."],
  ["Opłatę pobieramy co roku.", "Co 12 miesięcy pobieramy opłatę."],
  ["Autobus kursuje co pół godziny.", "Autobus kursuje co 30 min."],
  ["Autobus kursuje co kwadrans.", "Autobus kursuje co 15 min."],
  ["Autobus kursuje co 60 min.", "Autobus kursuje co godzinę."],
  ["Autobus kursuje co godzina.", "Autobus kursuje co godzinę."],
  ["Lek bierz trzy razy na tydzień.", "Lek bierz trzy razy w tygodniu."],
  ["Zebranie jest cztery razy do roku.", "Zebranie jest 4 razy w roku."],
  ["Zebranie jest raz do roku.", "Zebranie jest raz w roku."],
  ["Zebranie odbywa się co dwa tygodnie.", "Zebranie odbywa się co 14 dni."],
  ["Umowę odnawiamy co rok, a limit co 3 miesiące.", "Umowę odnawiamy co 12 miesięcy, a limit co kwartał."],
  ["Maść stosuj przez dwa dni co 8 godzin.", "Maść stosuj co 8 godzin przez dwa dni."],
  ["Maść stosuj co 8 godzin przez dwa dni.", "Przez dwa dni stosuj maść co 8 godzin."],
  ["Maść stosuj przez dwa tygodnie.", "Maść stosuj dwa tygodnie."],
  ["Po miesiącu wyślij raport.", "Wyślij raport po miesiącu."],
  ["Po upływie 3 tygodni podaj zastrzyk.", "Podaj zastrzyk po 3 tygodniach."],
  ["Przez pierwszy miesiąc sprawdzaj wagę co tydzień.", "Wagę sprawdzaj co tydzień przez pierwszy miesiąc."],
  ["Płacisz 50 zł co miesiąc.", "Płacisz 50 zł za miesiąc."],
  ["Płacisz sto złotych co miesiąc.", "Płacisz sto złotych za miesiąc."],
  ["Co miesiąc składasz raport.", "W każdym miesiącu składasz raport."],
  ["Raport składasz co dzień.", "Raport składasz dzień w dzień."],
  ["Filtr wymieniaj co półtora roku.", "Filtr wymieniaj co 18 miesięcy."],
  ["Serwis robimy co dziesięć lat.", "Serwis robimy co 10 lat."],
  ["Serwis robimy co dziesięć lat.", "Serwis robimy raz na 10 lat."],
  ["Serwis robimy raz na dekadę.", "Serwis robimy co 10 lat."],
  ["Mycie odbywa się dwa razy w ciągu tygodnia.", "Mycie odbywa się dwukrotnie w tygodniu."],
  ["Krople wpuszczaj cztery razy na dobę.", "Krople wpuszczaj 4 razy dziennie."],
  ["Krople wpuszczaj 4 x dziennie.", "Krople wpuszczaj 4 razy dziennie."],
  ["Płacisz co miesiąc przez dwa lata.", "Przez dwa lata płacisz co miesiąc."],
  ["Kontrola jest co rok, najpóźniej do końca maja.", "Kontrola jest co 12 miesięcy, najpóźniej do końca maja."],
  ["Kopię robimy codziennie o 22:00.", "Każdego dnia o 22:00 robimy kopię."],
  ["Co drugi dzień biegam, a co tydzień pływam.", "Co dwa dni biegam, a raz na tydzień pływam."],
  ["Co dwa dni biegam 5 km.", "Co drugi dzień biegam 5 km."],
  ["Dwa razy w roku organizujemy zjazd dla dwustu osób.", "Dwa razy do roku organizujemy zjazd dla 200 osób."],
  ["Co drugi dzień biorę dwie tabletki.", "Co dwa dni biorę 2 tabletki."],
  ["Filtr wymieniaj co rok.", "Filtr wymieniaj raz do roku."],
  ["Serwer restartujemy co 24 h.", "Serwer restartujemy co 24 godziny."],
  ["Serwer restartujemy co 24 h.", "Serwer restartujemy co dobę."],
  ["Pensję wypłacamy co miesiąc do 10. dnia.", "Pensję wypłacamy miesięcznie do 10. dnia."],
];
for (const [a, b] of same)
  test(`ta sama częstotliwość w innym zapisie: ${a} → ${b}`, () => {
    assert.deepEqual(changes(a, b), []);
    assert.deepEqual(changes(b, a), []);
  });

const changed = [
  ["Przegląd wykonujemy co 12 miesięcy.", "Przegląd wykonujemy raz w roku."],
  ["Kopię robimy raz dziennie.", "Kopię robimy codziennie."],
  ["Przegląd wykonujemy co 12 miesięcy.", "Przegląd wykonujemy co pół roku."],
  ["Przegląd wykonujemy co rok.", "Przegląd wykonujemy co 6 miesięcy."],
  ["Przegląd wykonujemy co rok.", "Przegląd wykonujemy co dwa lata."],
  ["Przegląd wykonujemy dwa razy w roku.", "Przegląd wykonujemy co dwa lata."],
  ["Lek podawaj co drugi dzień.", "Lek podawaj co dzień."],
  ["Lek podawaj co drugi dzień.", "Lek podawaj co trzy dni."],
  ["Lek podawaj co drugi dzień.", "Lek podawaj dwa razy dziennie."],
  ["Lek podawaj co 8 godzin.", "Lek podawaj co 6 godzin."],
  ["Lek podawaj co 8 godzin.", "Lek podawaj 8 razy dziennie."],
  ["Raport wysyłamy co kwartał.", "Raport wysyłamy co miesiąc."],
  ["Raport wysyłamy co kwartał.", "Raport wysyłamy co 4 miesiące."],
  ["Spotykamy się co tydzień.", "Spotykamy się co dwa tygodnie."],
  ["Spotykamy się dwa razy w tygodniu.", "Spotykamy się co dwa tygodnie."],
  ["Spotykamy się co drugi tydzień.", "Spotykamy się dwa razy w tygodniu."],
  ["Kopię robimy raz dziennie.", "Kopię robimy raz w tygodniu."],
  ["Kopię robimy codziennie.", "Kopię robimy co tydzień."],
  ["Kopię robimy raz dziennie.", "Kopię robimy dwa razy dziennie."],
  ["Czujnik mierzy temperaturę co kwadrans.", "Czujnik mierzy temperaturę co kwartał."],
  ["Czujnik mierzy temperaturę co kwadrans.", "Czujnik mierzy temperaturę co godzinę."],
  ["Składkę płacisz raz w miesiącu.", "Składkę płacisz raz w roku."],
  ["Umowę odnawiamy co rok, a limit co 3 miesiące.", "Umowę odnawiamy co kwartał, a limit co 12 miesięcy."],
  ["Umowę odnawiamy co 12 miesięcy, a limit co 2 lata.", "Umowę odnawiamy co 2 lata, a limit co rok."],
  ["Filtr wymieniaj co dwa lata.", "Filtr wymieniaj dwa razy w roku."],
  ["Filtr wymieniaj co drugi rok.", "Filtr wymieniaj co rok."],
  ["Filtr wymieniaj co drugi miesiąc.", "Filtr wymieniaj dwa razy w miesiącu."],
  ["Filtr wymieniaj co pół roku.", "Filtr wymieniaj co 5 miesięcy."],
  ["Filtr wymieniaj co pół roku.", "Filtr wymieniaj co rok."],
  ["Filtr wymieniaj co pół roku.", "Filtr wymieniaj po pół roku."],
  ["Filtr wymieniaj co 12 miesięcy.", "Filtr wymieniaj po roku."],
  ["Filtr wymieniaj co rok.", "Filtr wymieniaj po 12 miesiącach."],
  ["Zastrzyk podajemy co trzy tygodnie.", "Zastrzyk podajemy przez trzy tygodnie."],
  ["Zastrzyk podajemy co 3 tygodnie.", "Zastrzyk podajemy co 20 dni."],
  ["Zastrzyk podajemy co 3 tygodnie.", "Zastrzyk podajemy co miesiąc."],
  ["Tabletkę weź dwa razy dziennie.", "Tabletkę weź dwa razy w tygodniu."],
  ["Tabletkę weź raz na dobę.", "Tabletkę weź raz na tydzień."],
  ["Tabletkę weź raz dziennie.", "Tabletkę weź raz w miesiącu."],
  ["Tabletkę weź jedną dziennie.", "Tabletkę weź jedną w tygodniu."],
  ["Tabletkę weź trzy razy dziennie.", "Tabletkę weź co trzy dni."],
  ["Tabletkę weź trzy razy dziennie.", "Tabletkę weź co trzy godziny."],
  ["Opłatę pobieramy co kwartał.", "Opłatę pobieramy rocznie."],
  ["Opłatę pobieramy miesięcznie.", "Opłatę pobieramy co 2 miesiące."],
  ["Opłata wynosi 20 zł miesięcznie.", "Opłata wynosi 20 zł rocznie."],
  ["Autobus kursuje co kwadrans.", "Autobus kursuje co 20 minut."],
  ["Autobus kursuje co godzinę.", "Autobus kursuje co 30 minut."],
  ["Autobus kursuje co godzinę.", "Autobus kursuje co dwie godziny."],
  ["Zebranie jest cztery razy w roku.", "Zebranie jest cztery razy w miesiącu."],
  ["Zebranie jest cztery razy w roku.", "Zebranie jest co cztery lata."],
  ["Kurs trwa 12 miesięcy i odbywa się co rok.", "Kurs trwa rok i odbywa się co 2 lata."],
  ["Filtr wymieniaj co 12 miesięcy.", "Filtr wymieniaj po 12 miesiącach."],
  ["Filtr wymieniaj co dwa lata.", "Filtr wymieniaj przez dwa lata."],
  ["Zastrzyk podajemy co 3 tygodnie.", "Zastrzyk podajemy po 3 tygodniach."],
  ["Zastrzyk podajemy co 3 tygodnie.", "Zastrzyk podajemy za 3 tygodnie."],
  ["Zastrzyk podajemy co 3 tygodnie.", "Zastrzyk podajemy w ciągu 3 tygodni."],
  ["Maść stosuj co 8 godzin.", "Maść stosuj przez 8 godzin."],
  ["Maść stosuj co 8 godzin.", "Maść stosuj do 8 godzin."],
  ["Maść stosuj co dwa dni.", "Maść stosuj przez dwa dni."],
  ["Maść stosuj co dwa dni.", "Maść stosuj dwa dni."],
  ["Maść stosuj co miesiąc.", "Maść stosuj przez miesiąc."],
  ["Maść stosuj co tydzień.", "Maść stosuj przez tydzień."],
  ["Maść stosuj co tydzień.", "Maść stosuj za tydzień."],
  ["Raport wyślij co kwartał.", "Raport wyślij po kwartale."],
  ["Raport wyślij co miesiąc.", "Raport wyślij po miesiącu."],
  ["Lek A przez 2 dni, a lek B przez 3 dni co 8 godzin.", "Lek A przez 2 dni co 8 godzin, a lek B przez 3 dni."],
  ["Nie jedz przez 2 dni, a lek bierz co 8 godzin.", "Nie jedz co 8 godzin, a lek bierz przez 2 dni."],
  ["Maść stosuj co 8 godzin przez dwa dni.", "Maść stosuj co dwa dni przez 8 godzin."],
  ["Abonament płacisz co 2 tygodnie, a składkę co 3 tygodnie.", "Abonament płacisz co 3 tygodnie, a składkę co 2 tygodnie."],
  ["Abonament płacisz co drugi tydzień, a składkę co kwartał.", "Abonament płacisz co 3 miesiące, a składkę co dwa tygodnie."],
  ["Płacisz co miesiąc przez dwa lata.", "Płacisz co dwa lata przez miesiąc."],
  ["Raport składasz raz w tygodniu.", "Raport składasz raz na dwa tygodnie."],
  ["Raport składasz raz w tygodniu.", "Raport składasz w tygodniu."],
  ["Raport składasz raz w roku.", "Raport składasz w ciągu roku."],
  ["Lek podawaj trzy razy dziennie.", "Lek podawaj przez trzy dni."],
  ["Lek podawaj dwa razy dziennie przez 5 dni.", "Lek podawaj pięć razy dziennie przez 2 dni."],
  ["Opłata co kwartał, a raport co miesiąc.", "Opłata co miesiąc, a raport co kwartał."],
  ["Kontrola co 2 lata.", "Kontrola po 2 latach."],
  ["Kontrola co 2 lata.", "Kontrola za 2 lata."],
  ["Szczepienie powtarzaj co 5 lat.", "Szczepienie powtórz po 5 latach."],
  ["Dwa razy w roku organizujemy zjazd dla dwustu osób.", "Dwa razy do roku organizujemy zjazd dla trzystu osób."],
  ["Co drugi dzień biorę dwie tabletki.", "Co dwa dni biorę trzy tabletki."],
];
for (const [a, b] of changed)
  test(`inna częstotliwość lub czas trwania: ${a} → ${b}`, () => {
    assert.notEqual(changes(a, b).length, 0);
    assert.notEqual(changes(b, a).length, 0);
  });

const ids = (a, b) => changes(a, b).map((c) => [c.id, c.before?.frag, c.after?.frag]);

test("zmieniony okres przy tej samej liczbie wskazuje oba zapisy", () => {
  assert.deepEqual(ids("Tabletkę weź raz dziennie.", "Tabletkę weź raz w miesiącu."), [["ZAKRES", "raz dziennie", "raz w miesiącu"]]);
});

test("odstęp zamieniony na czas trwania lub termin to relacja czasu", () => {
  assert.deepEqual(ids("Maść stosuj co 8 godzin.", "Maść stosuj przez 8 godzin."), [["RELACJA-CZASU", "co 8 godzin", "przez 8 godzin"]]);
  assert.deepEqual(ids("Zastrzyk podaj po 3 tygodniach.", "Zastrzyk podaj co 3 tygodnie."), [["RELACJA-CZASU", "po 3 tygodniach", "co 3 tygodnie"]]);
});

test("zgodna częstotliwość nie zasłania zmiany innej liczby w zdaniu", () => {
  assert.deepEqual(ids("Co drugi dzień wypij 2 litry wody.", "Co dwa dni wypij 3 litry wody.").map(([id]) => id), ["MIARA"]);
});

test("długi tekst z częstotliwościami nie spowalnia audytu", () => {
  const text = "Filtr wymieniaj co 12 miesięcy, a wkład co drugi tydzień.\n".repeat(400);
  const before = clock();
  assert.deepEqual(changes(text, text.replaceAll("co 12 miesięcy", "co rok").replaceAll("co drugi tydzień", "co dwa tygodnie")), []);
  assert.ok(clock() - before < 6000);
});
