import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { clock } from "./cpu-clock.mjs";

const changes = (a, b) => audit(a, b).changes;

const same = [
  ["Przegląd robimy co roku.", "Przegląd robimy co rok."],
  ["Przegląd robimy co rok.", "Przegląd robimy raz w roku."],
  ["Przegląd robimy co roku.", "Przegląd robimy corocznie."],
  ["Przegląd robimy codziennie.", "Przegląd robimy co dzień."],
  ["Przegląd robimy każdego dnia.", "Przegląd robimy co dzień."],
  ["Opłata wynosi 50 zł miesięcznie.", "Opłata wynosi 50 zł na miesiąc."],
  ["Opłata wynosi 50 zł miesięcznie.", "Opłata wynosi 50 zł za miesiąc."],
  ["Raport wysyłamy raz w miesiącu.", "Raport wysyłamy raz na miesiąc."],
  ["Raport wysyłamy co miesiąc.", "Raport wysyłamy raz w miesiącu."],
  ["Opłata miesięczna wynosi 50 zł.", "Miesięczna opłata wynosi 50 zł."],
  ["Przegląd odbywa się raz na rok.", "Przegląd odbywa się raz w roku."],
  ["Przegląd odbywa się raz w roku.", "Przegląd odbywa się co rok."],
  ["Spotkania odbywają się co miesiąc.", "Spotkania odbywają się każdego miesiąca."],
  ["Lek bierz raz na dobę.", "Lek bierz raz dziennie."],
  ["Umowa obowiązuje 24 godziny.", "Umowa obowiązuje dobę."],
  ["Mieszkanie w centrum jest droższe niż dom pod miastem.", "Dom pod miastem jest tańszy niż mieszkanie w centrum."],
  ["Biuro czynne jest codziennie.", "Biuro jest czynne dzień w dzień."],
  ["Pracował codziennie bez przerwy.", "Bez przerwy pracował codziennie."],
  ["Codziennie wychodzi bez śniadania.", "Bez śniadania wychodzi codziennie."],
  ["Składkę płacisz co miesiąc.", "Składkę płacisz każdego miesiąca."],
  ["Składkę płacisz co miesiąc.", "Składkę płacisz w każdym miesiącu."],
  ["Co roku składamy raport.", "Każdego roku składamy raport."],
  ["Co tydzień mamy zebranie.", "W każdym tygodniu mamy zebranie."],
  ["Zapis robimy co godzinę.", "Zapis robimy każdej godziny."],
  ["Tabletkę bierz raz na dobę.", "Tabletkę bierz raz dziennie."],
  ["Tabletkę bierz raz na dobę.", "Tabletkę bierz raz na dzień."],
  ["Tabletkę bierz dwa razy na dobę.", "Tabletkę bierz dwa razy dziennie."],
  ["Tabletkę bierz 2 razy na dobę.", "Tabletkę bierz 2 razy dziennie."],
  ["Zapis robimy co godzinę.", "Zapis robimy raz na godzinę."],
  ["Każdego miesiąca płacisz 50 zł składki.", "Płacisz 50 zł składki miesięcznie."],
  ["Raz na dobę sprawdzaj ciśnienie, a raz w tygodniu wagę.", "Sprawdzaj ciśnienie raz dziennie, a wagę raz w tygodniu."],
  ["Składkę płacisz co miesiąc.", "Płacisz miesięczną składkę."],
  ["Składkę płacisz co miesiąc.", "Płacisz comiesięczną składkę."],
  ["Co roku składasz roczny raport.", "Co roku składasz raport roczny."],
  ["Raport składasz co rok.", "Składasz coroczny raport."],
  ["Zebrania odbywają się co tydzień.", "Zebrania są cotygodniowe."],
  ["Raport wysyłamy raz w tygodniu.", "Wysyłamy cotygodniowy raport."],
  ["Spotykamy się co dwa tygodnie.", "Spotykamy się co 2 tygodnie."],
  ["Płacisz 50 zł miesięcznie.", "Płacisz 50 zł/mies."],
  ["Płacisz 50 zł miesięcznie.", "Płacisz 50 zł za miesiąc."],
  ["Zużywamy 10 ton rocznie.", "Zużywamy 10 ton na rok."],
  ["Zużywamy 10 ton rocznie.", "W skali roku zużywamy 10 ton."],
  ["Abonament płacisz co miesiąc, a składkę co rok.", "Składkę płacisz co rok, a abonament co miesiąc."],
  ["Stawka to 40 zł za godzinę.", "Stawka to 40 zł/h."],
  ["Stawka to 40 zł za godzinę.", "Stawka godzinowa to 40 zł."],
  ["Wracam za miesiąc.", "Za miesiąc wracam."],
  ["Co trzeci pracownik choruje.", "Choruje co trzeci pracownik."],
];
for (const [a, b] of same)
  test(`ta sama częstotliwość: ${a} → ${b}`, () => {
    assert.deepEqual(changes(a, b), []);
    assert.deepEqual(changes(b, a), []);
  });

const changed = [
  ["Sklep jest czynny codziennie.", "Sklep jest czynny co tydzień."],
  ["Raport wysyłamy co miesiąc.", "Raport wysyłamy co kwartał."],
  ["Raport wysyłamy raz w miesiącu.", "Raport wysyłamy dwa razy w miesiącu."],
  ["Opłata obejmuje VAT.", "Opłata nie obejmuje VAT."],
  ["Bilet jest ważny do końca miesiąca.", "Bilet jest ważny od końca miesiąca."],
  ["Przegląd robimy co rok.", "Przegląd robimy co miesiąc."],
  ["Przegląd robimy co tydzień.", "Przegląd robimy co dwa tygodnie."],
  ["Przegląd robimy co drugi dzień.", "Przegląd robimy co trzeci dzień."],
  ["Przegląd robimy co drugi dzień.", "Przegląd robimy codziennie."],
  ["Przegląd robimy raz w roku.", "Przegląd robimy raz w miesiącu."],
  ["Opłata wynosi 50 zł miesięcznie.", "Opłata wynosi 50 zł rocznie."],
  ["Raporty wysyłamy kwartalnie.", "Raporty wysyłamy miesięcznie."],
  ["Coroczny przegląd jest płatny.", "Comiesięczny przegląd jest płatny."],
  ["Lek bierz dwa razy dziennie.", "Lek bierz dwa razy w tygodniu."],
  ["Opłata za godzinę wynosi 10 zł.", "Opłata za dobę wynosi 10 zł."],
  ["Opłata miesięczna wynosi 50 zł.", "Opłata roczna wynosi 50 zł."],
  ["Stawka dzienna wynosi 200 zł.", "Stawka godzinowa wynosi 200 zł."],
  ["Stawka dobowa wynosi 200 zł.", "Stawka tygodniowa wynosi 200 zł."],
  ["Mieszkanie w centrum jest droższe niż dom pod miastem.", "Dom pod miastem jest droższy niż mieszkanie w centrum."],
  ["Nie pracuje codziennie.", "Codziennie nie pracuje."],
  ["Składkę płacisz co miesiąc.", "Składkę płacisz każdego roku."],
  ["Składkę płacisz każdego miesiąca.", "Składkę płacisz."],
  ["Składkę płacisz co miesiąc.", "Składkę płacisz."],
  ["Tabletkę bierz raz na dobę.", "Tabletkę bierz raz na tydzień."],
  ["Tabletkę bierz raz na dobę.", "Tabletkę bierz dwa razy na dobę."],
  ["Tabletkę bierz co 6 godzin.", "Tabletkę bierz co 8 godzin."],
  ["Każdego miesiąca płacisz składkę, a raport składasz co rok.", "Co miesiąc płacisz składkę, a raport składasz."],
  ["Każdego miesiąca płacisz składkę.", "Każdego tygodnia płacisz składkę."],
  ["Każdego miesiąca płacisz każdą składkę.", "Co miesiąc płacisz składkę."],
  ["Przez dobę nie jedz, a lek bierz raz na dobę.", "Nie jedz, a lek bierz raz dziennie."],
  ["Każdego roku płacisz 100 zł.", "W tym roku płacisz 100 zł."],
  ["Pracownik składa raport każdego miesiąca.", "Pracownik składa raport w tym miesiącu."],
  ["Płacisz 50 zł miesięcznie.", "Płacisz 50 zł."],
  ["Filtr wymieniaj co kwartał.", "Filtr wymieniaj."],
  ["Lek przyjmuj co godzinę.", "Lek przyjmuj."],
  ["Raport wysyłamy raz w tygodniu.", "Raport wysyłamy."],
  ["Zebrania odbywają się cotygodniowo.", "Zebrania odbywają się."],
  ["Umowa przedłuża się co rok.", "Umowa przedłuża się."],
  ["Kontrola odbywa się corocznie.", "Kontrola odbywa się."],
  ["Wypłatę dostajesz raz na miesiąc.", "Wypłatę dostajesz."],
  ["Spotykamy się co drugi tydzień.", "Spotykamy się co tydzień."],
  ["Spotykamy się co dwa tygodnie.", "Spotykamy się co tydzień."],
  ["Spotykamy się co drugi dzień.", "Spotykamy się."],
  ["Lek bierz 2 razy dziennie.", "Lek bierz 2 razy."],
  ["Płacisz 50 zł miesięcznie, a umowa trwa miesiąc.", "Płacisz 50 zł, a umowa trwa miesiąc."],
  ["Abonament płacisz co miesiąc, a składkę co rok.", "Abonament płacisz, a składkę co rok."],
  ["Spotykamy się co drugi miesiąc.", "Spotykamy się co trzeci miesiąc."],
  ["Spotykamy się co 2 tygodnie.", "Spotykamy się."],
  ["Co trzeci pracownik choruje.", "Pracownik choruje."],
  ["Co trzeci pracownik choruje.", "Co drugi pracownik choruje."],
];
for (const [a, b] of changed)
  test(`inna częstotliwość: ${a} → ${b}`, () => {
    assert.notEqual(changes(a, b).length, 0);
    assert.notEqual(changes(b, a).length, 0);
  });

test("usunięta częstotliwość wskazuje właściwe miejsce", () => {
  const found = changes("Abonament płacisz co miesiąc, a składkę co rok.", "Abonament płacisz co miesiąc, a składkę.");
  assert.deepEqual(found.map(c => [c.id, c.before?.frag, c.before?.column]), [["ZAKRES", "co rok", 41]]);
});

test("długi tekst z okresami nie spowalnia audytu", () => {
  const text = "Płacisz 50 zł miesięcznie.\n".repeat(500);
  const before = clock();
  assert.deepEqual(changes(text, text), []);
  assert.ok(clock() - before < 6000);
});
