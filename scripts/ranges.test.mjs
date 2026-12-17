import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { plainRanges } from "./ranges.mjs";
import { clock } from "./cpu-clock.mjs";

const run = (a, b, markdown) => audit(a, b, markdown && { markdown: [true, true] }).changes;
const ids = (a, b, markdown) => [...new Set(run(a, b, markdown).map((x) => x.id))].sort().join(",");
const name = (text) => text.replaceAll("\n", " ⏎ ");

// Ten sam przedział w innym zapisie.
const same = [
  ["Zajęcia są dla dzieci w wieku 8–16 lat.", "Zajęcia są dla dzieci w wieku od 8 do 16 lat."],
  ["Przechowuj w temperaturze 8–16°C.", "Przechowuj w temperaturze od 8 do 16°C."],
  ["Przechowuj w temperaturze 2–8 °C.", "Przechowuj w temperaturze od 2 do 8 °C."],
  ["Sklep działa 8–20.", "Sklep działa od 8 do 20."],
  ["Dostawa trwa 3–5 dni.", "Dostawa trwa od 3 do 5 dni."],
  ["Dostawa trwa 3–5 dni roboczych.", "Dostawa trwa od trzech do pięciu dni roboczych."],
  ["Zajęcia są dla klas od pierwszej do trzeciej.", "Zajęcia są dla klas 1–3."],
  ["Zajęcia są dla klas 1–3.", "Zajęcia są dla klas od 1 do 3."],
  ["Bilet kosztuje 10–20 zł.", "Bilet kosztuje od 10 do 20 zł."],
  ["Przerwa trwa 10-15 minut.", "Przerwa trwa 10–15 minut."],
  ["Przerwa trwa 10–15 min.", "Przerwa trwa od 10 do 15 minut."],
  ["Rabat wynosi 5–10%.", "Rabat wynosi od 5 do 10%."],
  ["Rabat wynosi 5–10%.", "Rabat wynosi od 5% do 10%."],
  ["Paczka waży 2–3 kg.", "Paczka waży od 2 do 3 kg."],
  ["Przeczytaj strony 12–15.", "Przeczytaj strony od 12 do 15."],
  ["Kurs trwa 2–3 miesiące.", "Kurs trwa od dwóch do trzech miesięcy."],
  ["Kurs trwa 2–3 miesiące.", "Kurs trwa dwa–trzy miesiące."],
  ["Kurs trwa 2–3 miesiące.", "Kurs trwa dwa do trzech miesięcy."],
  ["Temperatura wynosi od 2 do 8°C.", "Temperatura wynosi 2–8°C."],
  ["Temperatura spadnie do -5°C.", "Temperatura spadnie do –5°C."],
  ["Temperatura wyniesie od –5 do 3°C.", "Temperatura wyniesie od -5°C do 3°C."],
  ["Zajęcia dla klasy 3.", "Zajęcia dla klasy III."],
  ["Zajęcia dla klas 1–3.", "Zajęcia dla klas I–III."],
  ["Zajęcia dla klas od 1 do 3.", "Zajęcia dla klas 1–3."],
  ["Zajęcia dla klas od I do III.", "Zajęcia dla klas I–III."],
  ["Zajęcia dla klas od pierwszej do trzeciej.", "Zajęcia dla klas 1–3."],
  ["Bilet kosztuje od 10 zł do 20 zł.", "Bilet kosztuje 10–20 zł."],
  ["Bilet kosztuje od 10 zł do 20 zł.", "Bilet kosztuje od 10 do 20 zł."],
  ["Bilet kosztuje 10 zł–20 zł.", "Bilet kosztuje od 10 do 20 zł."],
  ["Budżet wynosi od 10 000 do 20 000 zł.", "Budżet wynosi 10 000–20 000 zł."],
  ["Budżet wynosi od 10 tys. do 20 tys. zł.", "Budżet wynosi 10–20 tys. zł."],
  ["Bateria działa od –20°C do 40°C.", "Bateria działa od –20 do 40°C."],
  ["Było 5–10 stopni mrozu.", "Było od 5 do 10 stopni mrozu."],
  ["Zajęcia dla klas IV–VIII.", "Zajęcia dla klas od IV do VIII."],
  ["Od dwóch do trzech osób zostaje.", "Dwie–trzy osoby zostają."],
  ["Od dwóch do trzech osób zostaje.", "Zostają 2–3 osoby."],
  ["Przyjdzie od pięciu do dziesięciu osób.", "Przyjdzie 5–10 osób."],
  ["Przyjdzie pięć do dziesięciu osób.", "Przyjdzie 5–10 osób."],
  ["Wzrost o 5–10%.", "Wzrost o od 5 do 10%."],
  ["Kurs trwa od 2 miesięcy do 4 miesięcy.", "Kurs trwa 2–4 miesiące."],
  ["Kurs trwa od jednego do trzech dni.", "Kurs trwa 1–3 dni."],
  ["Odczekaj od 5 do 10 sekund.", "Odczekaj 5 – 10 sekund."],
  ["Wiek od 18 do 65 lat.", "Wiek 18-65 lat."],
  ["W latach 2014–2020 wydano 5 mln zł.", "Od 2014 do 2020 r. wydano 5 mln zł."],
  ["Zadania 3–7 zrób w domu.", "Zadania od 3 do 7 zrób w domu."],
  ["Czynne od 8 do 16.", "Czynne 8–16."],
  ["Czynne od 8:00 do 16:00.", "Czynne 8:00–16:00."],
  ["Czynne w godz. 8–16.", "Czynne od godz. 8 do 16."],
  ["Kurs trwa od 3 do 5 maja.", "Kurs trwa 3–5 maja."],
  ["Dawka wynosi od 5 mg do 10 mg.", "Dawka wynosi 5–10 mg."],
  ["Artykuły od 12 do 15 uchylono.", "Artykuły 12–15 uchylono."],
  ["Strony 12–13 są puste.", "Strony 12 i 13 są puste."],
  ["Zostały 2–3 dni.", "Zostały 2 lub 3 dni."],
  ["Zostały dwa–trzy dni.", "Zostały dwa lub trzy dni."],
  ["Bateria działa od –20 do –5°C.", "Bateria działa od –20°C do –5°C."],
  ["Było od –10 do –5 stopni.", "Było od 5 do 10 stopni mrozu."],
  ["Czas trwania: 1–2 godz.", "Czas trwania: od 1 do 2 godzin."],
  ["W latach 1939–1945 trwała wojna.", "Wojna trwała od 1939 do 1945 roku."],
  ["W roku szkolnym 2024/2025 klasy 4–8 mają nowy plan.", "W roku szkolnym 2024/2025 klasy od 4 do 8 mają nowy plan."],
  ["Art. 12–15 ustawy uchylono.", "Od art. 12 do 15 ustawy uchylono."],
  ["Wypij 1–1,5 l wody.", "Wypij od 1 do 1,5 l wody."],
  ["Wypij 1–1,5 l wody.", "Wypij od jednego do półtora litra wody."],
  ["Zapłacisz od 1 000 do 2 000 zł.", "Zapłacisz 1000–2000 zł."],
  ["Zysk 2–3 mln zł.", "Zysk od 2 do 3 mln zł."],
  ["Zysk 2–3 mln zł.", "Zysk od 2 mln do 3 mln zł."],
  ["Zysk 2–3 mln zł.", "Zysk od dwóch do trzech milionów złotych."],
  ["Rozdziały II–IV.", "Rozdziały od II do IV."],
  ["Rozdziały II–IV.", "Rozdziały od drugiego do czwartego."],
  ["Rozdziały od drugiego do czwartego są krótkie.", "Rozdziały 2–4 są krótkie."],
  ["Od 5 do 10 proc. ankietowanych.", "5–10 proc. ankietowanych."],
  ["Od 5 do 10 proc. ankietowanych.", "5–10% ankietowanych."],
  ["Oceń w skali 1–5.", "Oceń w skali od 1 do 5."],
  ["Oceń w skali od jednego do pięciu.", "Oceń w skali od 1 do 5."],
  ["Oceń w skali od jednego do pięciu.", "Oceń w skali 1–5."],
  ["Pokój na 2–4 osoby.", "Pokój dla 2–4 osób."],
  ["Od 2 do 3 razy dziennie.", "2–3 razy dziennie."],
  ["Ćwicz 2–3 razy w tygodniu.", "Ćwicz od dwóch do trzech razy w tygodniu."],
  ["Pokoje 2–3 są wolne.", "Pokoje 2 i 3 są wolne."],
  ["Potrwa to 2–3 dni.", "Potrwa to 2 albo 3 dni."],
  ["Potrwa to dwa lub trzy dni.", "Potrwa to 2–3 dni."],
  ["Potrwa dwa, trzy dni.", "Potrwa 2–3 dni."],
  ["Strony 12, 13, 14 i 15 są puste.", "Strony 12–15 są puste."],
  ["Klasy 1, 2 i 3 jadą na wycieczkę.", "Klasy 1–3 jadą na wycieczkę."],
  ["Klasy od 1 do 3 jadą na wycieczkę.", "Klasy 1, 2 i 3 jadą na wycieczkę."],
  ["Wybory odbędą się 15 i 16 października.", "Wybory odbędą się 15–16 października."],
  ["W latach 2020–2021 firma rosła.", "W latach 2020 i 2021 firma rosła."],
  ["Zmiana dotyczy klas 7–8.", "Zmiana dotyczy klas siódmej i ósmej."],
  ["Trasa nr 5 ma 3–5 km.", "Trasa nr 5 ma od 3 do 5 km."],
  ["Wybierz pokoje 5 i 8.", "Wybierz pokój 5 i pokój 8."],
  ["Grupa 5–10 osób dostanie rabat, a 10 i 15 osób nie.", "Grupa od 5 do 10 osób dostanie rabat, a 10 i 15 osób nie."],
  ["Spotkamy się między 10 a 15 maja.", "Spotkamy się pomiędzy 10 a 15 maja."],
  ["Targi trwają od piątku do soboty.", "Targi trwają w piątek i sobotę."],
  ["Targi trwają 31 maja–1 czerwca.", "Targi trwają 31 maja i 1 czerwca."],
  ["Targi trwają od 31 maja do 1 czerwca.", "Targi trwają 31 maja i 1 czerwca."],
  ["Targi trwają od 15 do 16 maja.", "Targi trwają 15 i 16 maja."],
  ["Targi trwają 15–16 maja 2026 r.", "Targi trwają 15 i 16 maja 2026 r."],
  ["Targi: 15–16.05.2026.", "Targi: 15 i 16.05.2026."],
  ["Jan ma dyżur 15–16 maja, a Anna 17–18 maja.", "Jan ma dyżur 15 i 16 maja, a Anna 17 i 18 maja."],
  ["W sobotę i niedzielę sklep jest zamknięty.", "Sklep jest zamknięty od soboty do niedzieli."],
  ["W dniach 15–16 maja 2026 r. biuro będzie zamknięte.", "15 i 16 maja 2026 r. biuro będzie zamknięte."],
  ["Strony 12 i 13 są puste.", "Strony od 12 do 13 są puste."],
  ["Dostawa trwa 2 lub 3 dni.", "Dostawa trwa od 2 do 3 dni."],
  ["Dostawa trwa dwa lub trzy dni.", "Dostawa trwa od dwóch do trzech dni."],
  ["Klasy I, II i III jadą na wycieczkę.", "Klasy I–III jadą na wycieczkę."],
  ["Klasy 1, 2, 3 jadą na wycieczkę.", "Klasy 1–3 jadą na wycieczkę."],
  ["Wypełnij pola 4, 5, 6 i 7.", "Wypełnij pola od 4 do 7."],
  ["Mamy rozmiary 36, 37, 38 i 39.", "Mamy rozmiary 36–39."],
  ["Art. 5, 6 i 7 stosuje się odpowiednio.", "Art. 5–7 stosuje się odpowiednio."],
  ["Lata 2021, 2022 i 2023 były suche.", "Lata 2021–2023 były suche."],
  ["Lata 2021, 2022 i 2023 były suche.", "Lata od 2021 do 2023 były suche."],
  ["Ocena 4–5 jest dobra.", "Ocena od 4 do 5 jest dobra."],
  ["Dawka: 1–2 tabletki 2–3 razy dziennie.", "Dawka: od 1 do 2 tabletek od 2 do 3 razy dziennie."],
  ["Podawaj 1–2 tabletki co 6–8 godzin.", "Podawaj od jednej do dwóch tabletek co 6–8 godzin."],
  ["Kara wynosi 500–5000 zł.", "Kara wynosi od 500 zł do 5000 zł."],
  ["Kara: 500–5 000 zł.", "Kara: od 500 do 5000 zł."],
  ["Kara wynosi od pięciuset do pięciu tysięcy złotych.", "Kara wynosi 500–5000 zł."],
  ["Temperatura wyniesie od minus 5 do plus 3 stopni.", "Temperatura wyniesie od –5 do 3 stopni."],
  ["Temperatura wyniesie –5–3°C.", "Temperatura wyniesie od –5 do 3°C."],
  ["Cisza nocna: 22–6.", "Cisza nocna: od 22 do 6."],
  ["Pracujemy 8–16.", "Pracujemy od 8 do 16."],
  ["Pracujemy 8–16.", "Pracujemy od ósmej do szesnastej."],
  ["Pracujemy w godz. 8–16.", "Pracujemy od godz. 8 do 16."],
  ["Cisza nocna trwa od dwudziestej drugiej do szóstej.", "Cisza nocna trwa 22–6."],
  ["Czynne od ósmej do dwudziestej pierwszej.", "Czynne 8–21."],
  ["Czynne od dwudziestej do dwudziestej drugiej.", "Czynne 20–22."],
  ["Uczniowie od pierwszej do trzeciej klasy.", "Uczniowie klas 1–3."],
  ["Dla klas od czwartej do ósmej.", "Dla klas 4–8."],
  ["Temperatura od –5 do +3°C.", "Temperatura od –5 do 3°C."],
  ["Temperatura od minus pięciu do plus trzech stopni.", "Temperatura od –5 do 3 stopni."],
  ["Cisza trwa od 22 do 6.", "Cisza trwa 22–6."],
  ["Otwarte **od 8 do 16**.", "Otwarte **8–16**."],
  ["Pokój od drugiej do piątej.", "Pokój 2–5."],
  ["Praca od szóstej rano do czternastej.", "Praca od 6 rano do 14."],
];
for (const [a, b] of same) for (const [x, y] of [[a, b], [b, a]])
  test(`ten sam przedział: ${name(x)} → ${name(y)}`, () => {
    assert.equal(ids(x, y), "");
    assert.equal(ids(x, y, true), "");
  });

// Inny przedział albo inna granica.
const changed = [
  ["Zajęcia są dla dzieci w wieku 8–16 lat.", "Zajęcia są dla dzieci w wieku od 8 lat.", "LICZBA"],
  ["Zajęcia są dla dzieci w wieku 8–16 lat.", "Zajęcia są dla dzieci w wieku do 16 lat.", "LICZBA"],
  ["Zajęcia są dla dzieci w wieku 8–16 lat.", "Zajęcia są dla dzieci w wieku od 8 do 15 lat.", "GRANICA"],
  ["Zajęcia są dla dzieci w wieku 8–16 lat.", "Zajęcia są dla dzieci w wieku 16–18 lat.", "LICZBA"],
  ["Dostawa trwa 3–5 dni.", "Dostawa trwa 5 dni.", "LICZBA"],
  ["Dostawa trwa 3–5 dni.", "Dostawa trwa do 5 dni.", "LICZBA"],
  ["Dostawa trwa 3–5 dni.", "Dostawa trwa od 3 dni.", "LICZBA"],
  ["Dostawa trwa 3–5 dni.", "Dostawa trwa od 3 do 5 tygodni.", "MIARA"],
  ["Sklep działa 8–20.", "Sklep działa od 8 do 21.", "GRANICA"],
  ["Sklep działa 8–20.", "Sklep działa do 20.", "LICZBA"],
  ["Przeczytaj strony 12–15.", "Przeczytaj strony 12 i 15.", "ZAKRES"],
  ["Bilet kosztuje 10–20 zł.", "Bilet kosztuje 20 zł.", "LICZBA"],
  ["Bilet kosztuje 10–20 zł.", "Bilet kosztuje od 20 zł.", "LICZBA"],
  ["Rabat wynosi 5–10%.", "Rabat wynosi do 10%.", "LICZBA"],
  ["Przechowuj w temperaturze 2–8°C.", "Przechowuj w temperaturze do 8°C.", "LICZBA"],
  ["Przechowuj w temperaturze 2–8°C.", "Przechowuj w temperaturze poniżej 8°C.", "LICZBA"],
  ["Strony 12–15 są puste.", "Strony 12, 15 są puste.", "ZAKRES"],
  ["Grupa liczy od 10 do 15 osób.", "Grupa liczy 10–16 osób.", "GRANICA"],
  ["Grupa liczy od 10 do 15 osób.", "Grupa liczy 5–15 osób.", "GRANICA"],
  ["Cena wzrosła od 5 do 10 zł.", "Cena wzrosła o 5–10 zł.", "GRANICA"],
  ["Wzrost o 5–10%.", "Wzrost od 5 do 10%.", "GRANICA"],
  ["Bilet kosztuje od 10 do 20 zł.", "Bilet kosztuje 10–20 euro.", "KWOTA"],
  ["Dostawa trwa od 3 do 5 dni.", "Dostawa trwa 3–5 godzin.", "MIARA"],
  ["Dostawa trwa od 3 do 5 dni.", "Dostawa trwa 3–5 dni roboczych.", "MIARA"],
  ["Grupa liczy od 10 do 15 osób.", "Grupa liczy 15 osób.", "GRANICA"],
  ["Grupa liczy nie 10–15 osób.", "Grupa liczy od 10 do 15 osób.", "NEGACJA"],
  ["Grupa liczy ponad 10–15 osób.", "Grupa liczy od 10 do 15 osób.", "GRANICA"],
  ["Bateria działa od –20 do 40°C.", "Bateria działa 20–40°C.", "GRANICA"],
  ["Zajęcia dla klas od IV do VIII.", "Zajęcia dla klas IV–VII.", "LICZBA"],
  ["Zajęcia dla klas od pierwszej do trzeciej.", "Zajęcia dla klas 1–4.", "LICZBA"],
  ["Przyjdź od 10 do 15 osób.", "Przyjdź do 15 osób.", "GRANICA"],
  ["Strony od 12 do 15 są puste.", "Strony 12 i 15 są puste.", "GRANICA"],
  ["Strony 12–15 są puste.", "Strony 12 oraz 15 są puste.", "ZAKRES"],
  ["Strony 12–15 są puste.", "Strony 12 lub 15 są puste.", "ZAKRES"],
  ["Ceny 3–5 zł.", "Ceny 3 lub 5 zł.", "ZAKRES"],
  ["Zostały 2–5 dni.", "Zostały 2 lub 5 dni.", "ZAKRES"],
  ["Przesyłka idzie od 3 do 5 dni, a zwrot od 5 do 10 dni.", "Przesyłka idzie 5–10 dni, a zwrot 3–5 dni.", "LICZBA"],
  ["Dzieci od 3 do 6 lat płacą 10 zł, a od 7 do 12 lat płacą 20 zł.", "Dzieci 3–6 lat płacą 20 zł, a 7–12 lat płacą 10 zł.", "KWOTA"],
  ["Ćwicz 2–3 razy w tygodniu.", "Ćwicz od dwóch do trzech razy w miesiącu.", "PRZECIWIENSTWO"],
  ["Oceń w skali 1–10.", "Oceń w skali od 0 do 10.", "LICZBA"],
  ["Zysk 2–3 mln zł.", "Zysk od 2 do 3 mld zł.", "KWOTA"],
  ["Zysk 2–3 mln zł.", "Zysk od 2 do 3 tys. zł.", "KWOTA"],
  ["Wypij 1–1,5 l wody.", "Wypij od 1 do 1,5 ml wody.", "MIARA"],
  ["Rozdziały II–IV.", "Rozdziały od II do VI.", "LICZBA"],
  ["Wiek od 18 do 65 lat.", "Wiek powyżej 18–65 lat.", "GRANICA"],
  ["Wiek od 18 do 65 lat.", "Wiek do 18–65 lat.", "GRANICA"],
  ["Dostępny od 5 do 10 dni.", "Dostępny za 5–10 dni.", "GRANICA"],
  ["Przyjdzie od 5 do 10 osób.", "Przyjdzie 5 z 10 osób.", "GRANICA"],
  ["Temperatura spadła od 5 do 10 stopni.", "Temperatura spadła o 5–10 stopni.", "GRANICA"],
  ["Temperatura nie może wynosić 5–10°C.", "Temperatura może wynosić od 5 do 10°C.", "NEGACJA"],
  ["Przerwa od 10 do 15 minut.", "Przerwa co 10–15 minut.", "GRANICA"],
  ["Promocja od 5 do 10 sztuk.", "Promocja 5–10 sztuk, a od 12 sztuk rabat.", "GRANICA"],
  ["Paczki 5–10 kg kosztują 20 zł, a 10–20 kg kosztują 30 zł.", "Paczki od 10 do 20 kg kosztują 20 zł, a od 5 do 10 kg kosztują 30 zł.", "LICZBA"],
  ["Warsztaty odbędą się 10–15 maja.", "Warsztaty odbędą się 10 i 15 maja.", "ZAKRES"],
  ["Warsztaty odbędą się 10–15 maja 2026 r.", "Warsztaty odbędą się 10 i 15 maja 2026 r.", "ZAKRES"],
  ["Warsztaty odbędą się w dniach 10–15.05.2026.", "Warsztaty odbędą się w dniach 10 i 15.05.2026.", "ZAKRES"],
  ["Biuro działa w godz. 8:00–16:00.", "Biuro działa w godz. 8:00 i 16:00.", "ZAKRES"],
  ["Biuro działa w godz. 8–16.", "Biuro działa w godz. 8 i 16.", "ZAKRES"],
  ["Lata 2020–2024 były dobre.", "Lata 2020 i 2024 były dobre.", "ZAKRES"],
  ["Przepisy art. 12–15 stosuje się odpowiednio.", "Przepisy art. 12 i 15 stosuje się odpowiednio.", "ZAKRES"],
  ["Zobacz § 3–7.", "Zobacz § 3 i 7.", "ZAKRES"],
  ["Klasy IV–VIII jadą na wycieczkę.", "Klasy IV i VIII jadą na wycieczkę.", "LICZBA"],
  ["Klasy IV–VIII jadą na wycieczkę.", "Klasy czwarta i ósma jadą na wycieczkę.", "LICZBA"],
  ["Kurs trwa od stycznia do marca.", "Kurs trwa w styczniu i marcu.", "TERMIN"],
  ["Biuro działa poniedziałek–piątek.", "Biuro działa w poniedziałek i piątek.", "TERMIN"],
  ["Biuro działa od poniedziałku do piątku.", "Biuro działa w poniedziałek i piątek.", "TERMIN"],
  ["Strony 12 i 15 wymieniono.", "Strony 12–15 wymieniono.", "ZAKRES"],
  ["Wymień filtry 1 i 4.", "Wymień filtry 1–4.", "ZAKRES"],
  ["Dzieci mają pięć i dziesięć lat.", "Dzieci mają 5–10 lat.", "ZAKRES"],
  ["Targi trwają od 15 do 17 maja.", "Targi trwają 15 i 17 maja.", "GRANICA"],
  ["Targi trwają od piątku do niedzieli.", "Targi trwają w piątek i niedzielę.", "TERMIN"],
  ["Targi trwają 31 maja–2 czerwca.", "Targi trwają 31 maja i 2 czerwca.", "ZAKRES"],
  ["Dyżur jest w godz. 8–9.", "Dyżur jest o godz. 8 i 9.", "ZAKRES"],
  ["Dyżur jest od 8 do 9.", "Dyżur jest o 8 i 9.", "GRANICA"],
  ["Targi trwają 15–16 maja.", "Targi trwają 15 i 17 maja.", "GRANICA"],
  ["Targi trwają 15–16 maja.", "Targi trwają 15 lub 16 maja.", "ZAKRES"],
  ["Targi trwają od 15 do 16 maja.", "Targi trwają 15 albo 16 maja.", "GRANICA"],
  ["Targi trwają od 15 do 16 maja.", "Targi trwają 15, 16 i 18 maja.", "GRANICA"],
  ["Targi trwają od 15 do 16 maja.", "Targi trwają 16 i 17 maja.", "GRANICA"],
  ["Wnioski składaj od 15 do 16 maja.", "Wnioski składaj do 15 i 16 maja.", "GRANICA"],
  ["Wnioski składaj po 15 i 16 maja.", "Wnioski składaj 15–16 maja.", "GRANICA"],
  ["Jan ma dyżur 15–16 maja, a Anna 17–18 maja.", "Jan ma dyżur 17 i 18 maja, a Anna 15 i 16 maja.", "LICZBA"],
  ["Wypełnij pola 4, 5 i 7.", "Wypełnij pola 4–7.", "LICZBA"],
  ["Wypełnij pola 4, 5, 6 i 7.", "Wypełnij pola 4–8.", "LICZBA"],
  ["Wypełnij pola 4, 5, 6 i 7.", "Wypełnij pola 4, 6 i 7.", "LICZBA"],
  ["Wypełnij pole 12 i 13.", "Wypełnij pole 12 lub 13.", "SPOJNIK"],
  ["Wypełnij pola 1, 2, 3 i 7.", "Wypełnij pola 1–3.", "LICZBA"],
  ["Wypełnij pola 1, 2, 3 i 7.", "Wypełnij pola 1–7.", "LICZBA"],
  ["Wypełnij pola 1, 2 i 3.", "Wypełnij pola 1–3 i 7.", "LICZBA"],
  ["Lata 2021 i 2023 były suche.", "Lata 2021–2023 były suche.", "ZAKRES"],
  ["Mam 1, 2 i 3 dzieci.", "Mam 1, 3 i 2 dzieci.", "LICZBA"],
  ["Cisza nocna: 22–6.", "Cisza nocna: od 6 do 22.", "LICZBA"],
  ["Pracujemy 8–16.", "Pracujemy od 9 do 16.", "LICZBA"],
  ["Kara wynosi od 500 do 5000 zł.", "Kara wynosi od 500 do 50 000 zł.", "KWOTA"],
  ["Kara wynosi od 500 do 5000 zł.", "Kara wynosi od 5000 zł.", "LICZBA"],
  ["Podawaj 1–2 tabletki co 6–8 godzin.", "Podawaj 6–8 tabletek co 1–2 godziny.", "LICZBA"],
  ["Podawaj od 1 do 2 tabletek co 6 godzin.", "Podawaj 1–2 tabletki co 8 godzin.", "MIARA"],
  ["Podawaj od 1 do 2 tabletek.", "Podawaj 1–2 łyżki.", "MIARA"],
  ["Wyrok: od 2 do 5 lat więzienia.", "Wyrok: 2–5 miesięcy więzienia.", "MIARA"],
  ["Dawka od 1 do 2 tabletek, maksymalnie 4.", "Dawka 1–2 tabletki, minimalnie 4.", "GRANICA"],
  ["Rabat dostaną od 2 do 5 osób najpóźniej w maju.", "Rabat dostanie 2–5 osób najwcześniej w maju.", "GRANICA"],
  ["Cena od 5 do 10 zł netto.", "Cena 5–10 zł brutto.", "KWOTA"],
  ["Czynne od ósmej do dwudziestej pierwszej.", "Czynne 8–20.", "LICZBA"],
  ["Czynne od ósmej do dwudziestej pierwszej.", "Czynne 8–22.", "LICZBA"],
  ["Temperatura od –5 do +3°C.", "Temperatura od –5 do –3°C.", "MIARA"],
  ["Cisza trwa od 22 do 6.", "Cisza trwa 6–22.", "GRANICA"],
  ["Wygrali 3–2.", "Wygrali 2–3.", "LICZBA"],
  ["Przegrali 2–3 w setach.", "Wygrali 3–2 w setach.", "LICZBA"],
  ["Idziemy od pierwszej do trzeciej.", "Idziemy od pierwszej do czwartej.", "LICZBA"],
];
for (const [a, b, id] of changed) for (const [x, y] of [[a, b], [b, a]])
  test(`${id}: ${name(x)} → ${name(y)}`, () => {
    assert.ok(ids(x, y).split(",").includes(id), ids(x, y));
    assert.ok(ids(x, y, true).split(",").includes(id), ids(x, y, true));
  });

// Wyróżnienie podkreślnikami działa tylko w dokumencie Markdown.
const emphasisSame = [
  ["Dla dzieci _od 8 do 16 lat_.", "Dla dzieci _8–16 lat_."],
  ["Dla dzieci w wieku __8–16__ lat.", "Dla dzieci w wieku od 8 do 16 lat."],
  ["Rozdziały __12–14__ omówimy później.", "Rozdziały 12, 13 i 14 omówimy później."],
];
const emphasisChanged = [
  ["Rozdziały __12–14__ omówimy później.", "Rozdziały 12 i 14 omówimy później."],
];
for (const [a, b] of emphasisSame) for (const [x, y] of [[a, b], [b, a]])
  test(`wyróżniony przedział: ${name(x)} → ${name(y)}`, () => assert.equal(ids(x, y, true), ""));
for (const [a, b] of emphasisChanged) for (const [x, y] of [[a, b], [b, a]])
  test(`wyróżniona zmiana: ${name(x)} → ${name(y)}`, () => assert.notEqual(ids(x, y, true), ""));

const literal = [
  ["Wstęp od 8 do 16 lat.", "Wstęp od 8 do 16 lat."], ["Wygrali 3–2.", "Przegrali."], ["Cena od 5 zł do 10 kg.", "Cena 5–10 zł."],
  ["Kod `od 8 do 16` i „od 8 do 16” w cytacie.", "Kod 8–16."], ["```\nod 8 do 16\n```", "8–16"], ["Od 8\n\ndo 16.", "8–16."],
  ["Strony 12 i 13.", "Strony 12 lub 13."], ["Plik_5 do 10 osób.", "Grupa 5–10 osób."], ["Termin od 3 do 5 maja.", "Termin 3–5 maja."],
];
for (const [a, b] of literal) test(`zostaje bez zmian: ${name(a)} przy ${name(b)}`, () => assert.equal(plainRanges(a, b).texts[0].text, a));

test("wynik pokazuje zapis autora i jego miejsce", () => {
  const places = [
    ["Dla 😀 dzieci od 8 do 16 lat i opiekunów.", "Dla 😀 dzieci 8–16 miesięcy i opiekunów.", ["od 8 do 16 lat", 1, 14], ["8–16 miesięcy", 1, 14]],
    ["Strony 12–15 są puste.", "Puste są strony 12 i 15.", ["12–15", 1, 8], ["12 i 15", 1, 17]],
    ["Strony 12–15 są puste.", "Puste są strony 12\ni 15.", ["12–15", 1, 8], ["12\ni 15", 1, 17]],
  ];
  for (const [a, b, ...sides] of places) {
    const [change] = run(a, b);
    for (const [i, side] of ["before", "after"].entries())
      assert.deepEqual([change[side].frag, change[side].line, change[side].column], sides[i]);
  }
});

test("przedział złamany między wierszami", () => {
  for (const a of ["Kurs trwa od 8\ndo 16 dni roboczych.", "Kurs trwa od\n8 do 16 dni roboczych.", "Kurs trwa od 8 do\n16 dni roboczych.", "Kurs trwa 8–16\ndni roboczych."]) {
    assert.equal(ids(a, "Kurs trwa 8–16 dni roboczych."), "");
    assert.equal(ids("Kurs trwa od 8 do 16 dni roboczych.", a), "");
    assert.notEqual(ids(a, "Kurs trwa 8–15 dni roboczych."), "");
  }
});

test("liczba wierszy się nie zmienia", () => {
  for (const [a, b] of same) assert.deepEqual(plainRanges(a, b).texts.map((x) => x.text.split("\n").length), [1, 1]);
});

test("bardzo długi wiersz nie zatrzymuje audytu", () => {
  for (const [a, b] of [["od 8 do 16 lat ", "8–16 lat "], ["strony 12, 13, 14 i 15 ", "strony 12–15 "], ["strony 12 i 15 ", "strony 12–15 "], ["trzy ", "od trzech "], ["_", "–"]]) {
    const start = clock();
    plainRanges(a.repeat(3000), b.repeat(3000));
    assert.ok(clock() - start < 3000, a);
  }
});
