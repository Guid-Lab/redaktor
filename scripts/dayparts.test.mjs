import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { dayParts } from "./dayparts.mjs";

const ids = (a, b, markdown) => [...new Set(audit(a, b, markdown && { markdown: [true, true] }).changes.map(x => x.id))].sort().join(",");
const name = (text) => text.replaceAll("\n", " ⏎ ");
const keys = (text) => dayParts(text).map(x => x.key).join(" | ");

const same = [
  ["Lek przyjmuj rano.", "Lek przyjmuj z rana."],
  ["Lek przyjmuj rano.", "Rano przyjmuj lek."],
  ["Lek przyjmuj rano i wieczorem.", "Lek przyjmuj wieczorem i rano."],
  ["Lek przyjmuj rano i wieczorem.", "Przyjmuj lek rano oraz wieczorem."],
  ["W nocy pada deszcz.", "Nocą pada deszcz."],
  ["Dostawa będzie w godzinach porannych.", "Dostawa będzie rano."],
  ["Praca w nocy jest płatna dodatkowo.", "Praca nocna jest płatna dodatkowo."],
  ["Wieczorem odbył się koncert.", "Odbył się wieczorny koncert."],
  ["Spotkanie odbędzie się w piątek rano.", "W piątek rano odbędzie się spotkanie."],
  ["Spotkanie odbędzie się w piątek rano.", "Spotkanie odbędzie się w piątkowy poranek."],
  ["Miasto leży na południe od Krakowa.", "Na południe od Krakowa leży miasto."],
  ["Dobry wieczór, piszę w sprawie umowy.", "Dzień dobry, piszę w sprawie umowy."],
  ["W ciągu dnia biuro jest czynne.", "Biuro jest czynne w ciągu dnia."],
  ["Na wieczór zaplanowano koncert.", "Koncert zaplanowano na wieczór."],
  ["Nad ranem spadł śnieg.", "Śnieg spadł nad ranem."],
  ["Dom stoi na północy kraju.", "Dom stoi w północnej części kraju."],
  ["Dostawa będzie po południu.", "Dostawa będzie w godzinach popołudniowych."],
  ["Przyjdź o 8 rano.", "Przyjdź o 8.00."],
  ["Przyjdź o 8 rano.", "Przyjdź rano o 8."],
  ["Przyjdź o ósmej wieczorem.", "Przyjdź o 20.00."],
  ["Przyjdź o godz. 7 rano.", "Przyjdź o godz. 7.00."],
  ["Przyjdź rano, o 8.00.", "Przyjdź o 8 rano."],
  ["Film zaczyna się o 22.00 w nocy.", "Film zaczyna się o 22.00."],
  ["Zadzwoń o 15.00 po południu.", "Zadzwoń o 15.00."],
  ["Koszt to 200 zł za noc.", "Za noc zapłacisz 200 zł."],
  ["Zarezerwuj trzy noce.", "Zarezerwuj 3 noce."],
  ["Pobyt trwa dwie noce.", "Pobyt obejmuje dwie noce."],
  ["Pracujemy dzień i noc.", "Pracujemy dniem i nocą."],
  ["Pracujemy w dzień i w nocy.", "Pracujemy dniem i nocą."],
  ["Pracujemy w dzień i w nocy.", "Pracujemy w nocy i w dzień."],
  ["W południe i wieczorem karmimy zwierzęta.", "Zwierzęta karmimy w południe i wieczorem."],
  ["Rany opatrz opatrunkiem.", "Opatrz rany opatrunkiem."],
  ["Od rana pada.", "Pada od samego rana."],
  ["Wczesnym rankiem wyruszyliśmy w drogę.", "Wyruszyliśmy wcześnie rano."],
  ["Późnym wieczorem wrócił do domu.", "Wrócił do domu późno wieczorem."],
  ["Wieczorem obejrzeliśmy film.", "Obejrzeliśmy film wieczorem."],
  ["Każdego ranka biega.", "Biega co rano."],
  ["Każdego wieczoru czyta.", "Czyta co wieczór."],
  ["Co noc budzi się kilka razy.", "Każdej nocy budzi się kilka razy."],
  ["Apteka pełni dyżur nocny.", "Apteka pełni dyżur w nocy."],
  ["Wieczór autorski odbędzie się w piątek.", "W piątek odbędzie się wieczór autorski."],
  ["Bal trwał do białego rana.", "Bal trwał do rana."],
  ["Dobranoc, do zobaczenia jutro.", "Do zobaczenia jutro, dobranoc."],
  ["Miłego wieczoru.", "Dobrego wieczoru."],
  ["Wiatr wieje z południa.", "Wiatr wieje z kierunku południowego."],
  ["Pojedziemy na północ.", "Na północ pojedziemy."],
  ["Od południa miasto otaczają góry.", "Miasto otaczają góry od południa."],
  ["Odpowiadamy w ciągu dnia.", "W ciągu dnia odpowiadamy."],
  ["Lek przyjmuj rano i wieczorem.", "Lek przyjmuj zarówno rano, jak i wieczorem."],
  ["Spektakl poranny jest tańszy.", "Poranny spektakl jest tańszy."],
  ["Przyjdź rano lub po południu.", "Przyjdź po południu lub rano."],
  ["Maść nakładaj na noc.", "Na noc nakładaj maść."],
  ["Jutro wieczorem zadzwonię.", "Wieczorem jutro zadzwonię."],
  ["Wieczór odbędzie się w piątek.", "W piątek odbędzie się wieczór."],
  ["Odbiór paczek w poniedziałkowe popołudnie.", "Odbiór paczek w poniedziałek po południu."],
  ["Przyjmujemy od rana do wieczora.", "Od rana do wieczora przyjmujemy."],
  ["W godzinach porannych ruch jest większy.", "Rano ruch jest większy."],
  ["Nad ranem spadł śnieg.", "O świcie spadł śnieg."],
  ["W nocy z 5 na 6 maja zamkniemy most.", "Most zamkniemy w nocy z 5 na 6 maja."],
  ["W nocy z soboty na niedzielę zmieniamy czas.", "Czas zmieniamy w nocy z soboty na niedzielę."],
  ["Pracuje na nocnej zmianie.", "Pracuje na nocną zmianę."],
  ["Dziś wieczorem zadzwonię.", "Zadzwonię dzisiaj wieczorem."],
  ["Wykonano zabiegi na ranach ciętych.", "Na ranach ciętych wykonano zabiegi."],
  ["Zadzwoń do nocnego portiera.", "Zadzwoń do portiera nocnego."],
  ["Leki nasenne podaje się wieczorem, przed snem.", "Wieczorem, przed snem, podaje się leki nasenne."],
  ["Ranking opublikujemy wieczorem.", "Wieczorem opublikujemy ranking."],
  ["Cena noclegu obejmuje śniadanie.", "Śniadanie jest wliczone w cenę noclegu."],
  ["Wybrzeże północne jest chłodniejsze.", "Północne wybrzeże jest chłodniejsze."],
  ["Przyjdź w samo południe.", "Przyjdź w południe."],
  ["Lekcje są po południu, a treningi wieczorem.", "Lekcje odbywają się po południu, a treningi wieczorem."],
  ["Zapisz się do południa.", "Zapisz się przed południem."],
  ["**Rano** wietrz pokój.", "Rano wietrz pokój."],
  ["Biuro czynne jest rano (8.00–12.00).", "Rano (8.00–12.00) biuro jest czynne."],
  ["Zadzwoń rano między 8 a 10.", "Zadzwoń między 8 a 10 rano."],
  ["Przyjdź rano od 8 do 10.", "Przyjdź od 8 do 10 rano."],
  ["Każdego ranka biega.", "Biega co rano."],
  ["Każdego wieczoru czyta.", "Czyta co wieczór."],
  ["Co noc budzi się kilka razy.", "Każdej nocy budzi się kilka razy."],
  ["Co rano biega.", "Codziennie rano biega."],
  ["Biega każdego ranka.", "Biega codziennie rano."],
  ["Co rano biega 5 km.", "Biega 5 km co rano."],
  ["Codziennie biega 5 km.", "Biega 5 km codziennie."],
  ["Każdego ranka i wieczoru mierz ciśnienie.", "Codziennie rano i wieczorem mierz ciśnienie."],
  ["Mierz ciśnienie każdego dnia rano.", "Mierz ciśnienie codziennie rano."],
  ["Nie wiem, co noc przyniesie.", "Nie wiadomo, co przyniesie noc."],
  ["**Każdego ranka** biega.", "**Co rano** biega."],
];
for (const [a, b] of same) test("ta sama pora dnia: " + name(a) + " → " + name(b), () => {
  assert.equal(ids(a, b), "");
  assert.equal(ids(b, a), "");
});

const changed = [
  ["Lek przyjmuj rano.", "Lek przyjmuj w nocy.", "TERMIN"],
  ["Lek przyjmuj rano.", "Lek przyjmuj na noc.", "TERMIN"],
  ["Lek przyjmuj rano.", "Lek przyjmuj wieczorem.", "TERMIN"],
  ["Lek przyjmuj rano i wieczorem.", "Lek przyjmuj rano i w południe.", "TERMIN"],
  ["Lek przyjmuj rano i wieczorem.", "Lek przyjmuj rano.", "TERMIN"],
  ["Dostawa będzie rano.", "Dostawa będzie po południu.", "TERMIN"],
  ["Dostawa będzie przed południem.", "Dostawa będzie po południu.", "RELACJA-CZASU"],
  ["Zadzwoń w południe.", "Zadzwoń o północy.", "TERMIN"],
  ["Zadzwoń przed północą.", "Zadzwoń po północy.", "RELACJA-CZASU"],
  ["Spotkanie jest jutro rano.", "Spotkanie jest jutro wieczorem.", "TERMIN"],
  ["Pociąg odjeżdża nad ranem.", "Pociąg odjeżdża późnym wieczorem.", "TERMIN"],
  ["Biuro sprzątamy wieczorami.", "Biuro sprzątamy rankami.", "TERMIN"],
  ["Poranna zmiana zaczyna pracę.", "Wieczorna zmiana zaczyna pracę.", "TERMIN"],
  ["Praca w nocy jest płatna dodatkowo.", "Praca w dzień jest płatna dodatkowo.", "TERMIN"],
  ["Nocny dyżur pełni lekarz.", "Dzienny dyżur pełni lekarz.", "TERMIN"],
  ["Sklep jest otwarty od rana do wieczora.", "Sklep jest otwarty od rana do południa.", "TERMIN"],
  ["Sklep jest otwarty do południa.", "Sklep jest otwarty do wieczora.", "TERMIN"],
  ["Wizyta w piątek rano.", "Wizyta w piątek po południu.", "TERMIN"],
  ["Odbiór paczek o świcie.", "Odbiór paczek o zmierzchu.", "TERMIN"],
  ["Maść nakładaj na noc.", "Maść nakładaj na dzień.", "TERMIN"],
  ["Przez całą noc obowiązuje cisza.", "Przez cały dzień obowiązuje cisza.", "TERMIN"],
  ["Dostawa będzie wieczorem.", "Dostawa będzie po południu.", "TERMIN"],
  ["Dostawa będzie rano.", "Dostawa będzie w południe.", "TERMIN"],
  ["Kontrola odbywa się w nocy.", "Kontrola odbywa się wieczorem.", "TERMIN"],
  ["Nocna zmiana trwa 8 godzin.", "Wieczorna zmiana trwa 8 godzin.", "TERMIN"],
  ["Sklep jest czynny do wieczora.", "Sklep jest czynny do nocy.", "TERMIN"],
  ["Pracujemy od rana.", "Pracujemy od południa.", "TERMIN"],
  ["Pracujemy od rana.", "Pracujemy od wieczora.", "TERMIN"],
  ["Alarm włącza się o północy.", "Alarm włącza się w południe.", "TERMIN"],
  ["Popołudniowe zajęcia są odwołane.", "Poranne zajęcia są odwołane.", "TERMIN"],
  ["Bierz tabletkę rano, w południe i wieczorem.", "Bierz tabletkę rano, po południu i wieczorem.", "RELACJA-CZASU"],
  ["Bierz tabletkę rano, a wieczorem syrop.", "Bierz tabletkę wieczorem, a rano syrop.", "TERMIN"],
  ["Rano odbierz paczkę, wieczorem zadzwoń.", "Wieczorem odbierz paczkę, rano zadzwoń.", "TERMIN"],
  ["Przyjdź jutro o świcie.", "Przyjdź jutro o zmroku.", "TERMIN"],
  ["Wizyta odbędzie się przed południem.", "Wizyta odbędzie się wieczorem.", "TERMIN"],
  ["Zajęcia są w godzinach popołudniowych.", "Zajęcia są w godzinach wieczornych.", "TERMIN"],
  ["Przyjmij lek wieczorem.", "Przyjmij lek.", "TERMIN"],
  ["Przyjmij lek.", "Przyjmij lek na noc.", "TERMIN"],
  ["Rano biega, a wieczorem czyta.", "Wieczorem biega, a rano czyta.", "TERMIN"],
  ["Dziś pada, a jutro będzie słońce.", "Jutro pada, a dziś będzie słońce.", "TERMIN"],
  ["W poniedziałek gramy, a w piątek śpiewamy.", "W piątek gramy, a w poniedziałek śpiewamy.", "TERMIN"],
  ["Rano i wieczorem mierz temperaturę.", "Rano i w południe mierz temperaturę.", "TERMIN"],
  ["Dyżur nocny pełni apteka przy rynku.", "Dyżur dzienny pełni apteka przy rynku.", "TERMIN"],
  ["Poranny autobus nie kursuje.", "Wieczorny autobus nie kursuje.", "TERMIN,ZAKRES-NEGACJI"],
  ["Mierz ciśnienie co rano.", "Mierz ciśnienie co wieczór.", "TERMIN"],
  ["Przyjmujemy od rana do wieczora.", "Przyjmujemy od rana do południa.", "TERMIN"],
  ["Przyjmujemy od rana do wieczora.", "Przyjmujemy od południa do wieczora.", "TERMIN"],
  ["Opiekun zostaje na noc.", "Opiekun zostaje do wieczora.", "TERMIN"],
  ["Odbiór paczek w poniedziałek po południu.", "Odbiór paczek w poniedziałek przed południem.", "RELACJA-CZASU"],
  ["Odbiór paczek w poniedziałek po południu.", "Odbiór paczek w poniedziałek.", "TERMIN"],
  ["Odbiór paczek jutro rano.", "Odbiór paczek jutro.", "TERMIN"],
  ["Zapisz się do południa.", "Zapisz się po południu.", "RELACJA-CZASU"],
  ["Zapisz się do południa.", "Zapisz się do wieczora.", "TERMIN"],
  ["**Rano** wietrz pokój.", "**Wieczorem** wietrz pokój.", "TERMIN"],
  ["Biega rano.", "Biega co rano.", "ZAKRES"],
  ["Biega co rano.", "Biega co wieczór.", "TERMIN"],
  ["Biega co rano.", "Biega co drugi dzień rano.", "ZAKRES"],
  ["Każdego ranka biega.", "Każdego wieczoru biega.", "TERMIN"],
  ["Zadzwoń rano.", "Dzwoń co rano.", "ZAKRES"],
];
for (const [a, b, signal] of changed) test("inna pora dnia: " + name(a) + " → " + name(b), () => {
  assert.equal(ids(a, b), signal);
  assert.equal(ids(b, a), signal);
});

const lines = [
  ["Dostawa przyjedzie jutro\nrano przed szkołą.", "Dostawa przyjedzie jutro rano przed szkołą.", ""],
  ["Lek przyjmuj rano\ni wieczorem.", "Lek przyjmuj rano i wieczorem.", ""],
  ["Lek przyjmuj rano i\nwieczorem.", "Lek przyjmuj wieczorem i rano.", ""],
  ["Wyniki podamy po\npołudniu.", "Wyniki podamy po południu.", ""],
  ["Przyjdź o 8\nrano.", "Przyjdź o 8 rano.", ""],
  ["Lek przyjmuj rano\ni wieczorem.", "Lek przyjmuj rano\ni w południe.", "TERMIN"],
  ["Dostawa przyjedzie jutro\nrano przed szkołą.", "Dostawa przyjedzie jutro\nwieczorem przed szkołą.", "TERMIN"],
];
for (const [a, b, signal] of lines) test("pora dnia w dwóch wierszach: " + name(a) + " → " + name(b), () => {
  assert.equal(ids(a, b), signal);
  assert.equal(ids(b, a), signal);
});

for (const [a, b, signal] of [
  ["**Rano** wietrz pokój.", "Rano wietrz pokój.", ""],
  ["Wyniki podamy **po południu**.", "Wyniki podamy po południu.", ""],
  ["Wyniki podamy po **południu**.", "Wyniki podamy po południu.", ""],
  ["Przyjdź o **8** rano.", "Przyjdź o 8 rano.", ""],
  ["- Rano: 2 tabletki", "- Wieczorem: 2 tabletki", "TERMIN"],
  ["| Rano | 2 tabletki |\n|---|---|\n| Wieczorem | 1 tabletka |", "| Rano | 2 tabletki |\n|---|---|\n| W południe | 1 tabletka |", "WIERSZ-TABELI"],
]) test("pora dnia w Markdown: " + name(a) + " → " + name(b), () => {
  assert.equal(ids(a, b, true), signal);
  assert.equal(ids(b, a, true), signal);
});

for (const [text, expected] of [
  ["Lek przyjmuj wieczorem i rano.", "rano+wieczór"],
  ["Rano odbierz paczkę, a wieczorem zadzwoń.", "rano | wieczór"],
  ["Przyjdź o 8 rano.", ""],
  ["Rano o 8.00 ruszamy.", ""],
  ["Trzy noce ze śniadaniem.", ""],
  ["Dzień i noc na nogach.", ""],
  ["W nocy i w dzień na nogach.", ""],
  ["Wielka Noc wypada w kwietniu.", ""],
  ["Dobry wieczór, mówi Anna.", ""],
  ["Opatrz rany. Rana się goi.", ""],
  ["Na południe od miasta jest las.", ""],
  ["Na północy kraju pada.", ""],
  ["Ranking i nocleg.", ""],
  ["Od samego rana do południa.", "rano | przedpołudnie"],
  ["Przed południem i po południu.", "przedpołudnie+popołudnie"],
]) test("odczyt pory dnia: " + text, () => assert.equal(keys(text), expected));

// „Dzisiejszej nocy” to „dziś w nocy”: przymiotnik od dnia razem z porą dnia podaje ten sam termin.
for (const [a, b] of [
  ["Dziś w nocy padało.", "Dzisiejszej nocy padało."],
  ["Dziś wieczorem zadzwonię.", "Dzisiejszego wieczoru zadzwonię."],
  ["Dziś rano zadzwonił kurier.", "Dzisiejszym rankiem zadzwonił kurier."],
  ["Dziś po południu spotkanie.", "Dzisiejszego popołudnia spotkanie."],
  ["Dziś przed południem wyślę raport.", "Dzisiejszego przedpołudnia wyślę raport."],
  ["Jutro rano wyjeżdżamy.", "Jutrzejszego ranka wyjeżdżamy."],
  ["Pojutrze w nocy będzie przymrozek.", "Pojutrzejszej nocy będzie przymrozek."],
  ["Wczoraj w nocy spadł śnieg.", "Wczorajszej nocy spadł śnieg."],
  ["Przedwczoraj wieczorem był koncert.", "Przedwczorajszego wieczoru był koncert."],
  ["Dzisiejszy wieczór spędzimy w domu.", "Dziś wieczorem zostaniemy w domu."],
  ["W dzisiejszych czasach mało kto pisze listy.", "Obecnie mało kto pisze listy."],
]) test("ten sam dzień i pora: " + a + " → " + b, () => {
  for (const markdown of [false, true]) {
    assert.equal(ids(a, b, markdown), "");
    assert.equal(ids(b, a, markdown), "");
  }
});
for (const [a, b] of [
  ["Dziś w nocy padało.", "Wczorajszej nocy padało."],
  ["Dziś w nocy padało.", "Dzisiejszego wieczoru padało."],
  ["Dziś wieczorem zadzwonię.", "Jutrzejszego wieczoru zadzwonię."],
  ["Dziś rano zadzwonił kurier.", "Dzisiejszego wieczoru zadzwonił kurier."],
  ["Jutro rano wyjeżdżamy.", "Jutrzejszego wieczoru wyjeżdżamy."],
  ["Pojutrze w nocy będzie przymrozek.", "Jutrzejszej nocy będzie przymrozek."],
  ["Wczoraj w nocy spadł śnieg.", "Przedwczorajszej nocy spadł śnieg."],
  ["Wczoraj wieczorem był koncert.", "Dzisiejszego wieczoru był koncert."],
  ["Dzisiejszy wieczór spędzimy w domu.", "Jutrzejszy wieczór spędzimy w domu."],
]) test("inny dzień lub pora: " + a + " → " + b, () => {
  for (const markdown of [false, true]) {
    assert.equal(ids(a, b, markdown), "TERMIN");
    assert.equal(ids(b, a, markdown), "TERMIN");
  }
});

test("zmiana przyimka przy południu daje jeden alarm", () => {
  assert.equal(audit("Wyniki podamy po południu.", "Wyniki podamy przed południem.").changes.length, 1);
});
