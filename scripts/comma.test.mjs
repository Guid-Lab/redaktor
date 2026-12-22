import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const ids = ["PRZECINEK-ZE", "PRZECINEK-SPOJNIK", "PRZECINEK-KTORY"];
const marks = (text, mode = "redakcja", genre = "doc") =>
  lint(text, genre, mode).hits.filter(h => ids.includes(h.id)).map(h => `${h.id.slice(10)}: ${h.frag}`);

const wrong = {
  "Myślę że masz rację.": "ZE: Myślę że",
  "MYŚLĘ ŻE TO BŁĄD": "ZE: MYŚLĘ ŻE",
  "Sądził iż zdąży.": "ZE: Sądził iż",
  "Wiem\u00A0że tak.": "ZE: Wiem\u00A0że",
  "Wiemy  że tak.": "ZE: Wiemy  że",
  "Wiemy że  tak.": "ZE: Wiemy że",
  "Dobrze że": "ZE: Dobrze że",
  "Myślę że — mimo wszystko — warto.": "ZE: Myślę że",
  "Wiem że (niestety) masz rację.": "ZE: Wiem że",
  "Nie przyszedł bo był chory.": "SPOJNIK: przyszedł bo",
  "Zostali ponieważ padało.": "SPOJNIK: Zostali ponieważ",
  "Czekał gdyż padało.": "SPOJNIK: Czekał gdyż",
  "Zadzwoń gdy dojedziesz.": "SPOJNIK: Zadzwoń gdy",
  "Zadzwoń jeśli zdążysz.": "SPOJNIK: Zadzwoń jeśli",
  "Zapłać jeżeli możesz.": "SPOJNIK: Zapłać jeżeli",
  "Kliknij aby pobrać plik.": "SPOJNIK: Kliknij aby",
  "Chcę żeby przyszedł.": "SPOJNIK: Chcę żeby",
  "Zapisz plik zanim zamkniesz okno.": "SPOJNIK: plik zanim",
  "Poczekam dopóki nie wrócisz.": "SPOJNIK: Poczekam dopóki",
  "Zadzwoń jeśli nie zdążysz.": "SPOJNIK: Zadzwoń jeśli",
  "To firma która działa od lat.": "KTORY: firma która",
  "Dom w którym mieszkam, ma ogród.": "KTORY: Dom w którym",
  "- Lekarze którzy przyjmują": "KTORY: Lekarze którzy",
  "Oto lista osób z którymi rozmawiałem.": "KTORY: osób z którymi",
  "Jak wiemy, wczoraj podpisano nową umowę której nie znam.": "KTORY: umowę której",
  "Zna wszystkie te które działają.": "KTORY: te które",
  "Jak wiemy, Unia Europejska która go przyjęła, liczy 27 państw.": "KTORY: Europejska która",
};

const correct = [
  "Przyjdę dopiero gdy skończę pracę.",
  "Kupię to nawet jeśli zdrożeje.",
  "Nie idę, chyba że przestanie padać.",
  "To był jeśli nie najlepszy, przynajmniej dobry mecz.",
  "Zebrał jeśli nie wszystkie, co najmniej połowę głosów.",
  "Zapytaj którego spośród nich wybrać.",
  "Zapytaj które z was zostanie.",
  "Zapytaj która z tych osób zostanie.",
  "Przepis, na mocy którego lub na podstawie którego działa urząd, uchylono.",
  "PRZEPIS, NA MOCY KTÓREGO LUB NA PODSTAWIE KTÓREGO DZIAŁA URZĄD, UCHYLONO.",
  "UMOWA, NA PODSTAWIE KTÓREJ DZIAŁA FIRMA, WYGASŁA.",
  "Umowa – na podstawie której działa firma – wygasła.",
  "Umowa; na podstawie której działa firma.",
  "Wyszedł, mimo że padało.",
  "Lubię to miejsce, zwłaszcza że jest ciche.",
  "Tym bardziej że nikt nie pytał.",
  "Odpowiada jako że jest kierownikiem.",
  "Zgodził się pod warunkiem że dostanie premię.",
  "Jedni czekali, podczas gdy inni wyszli.",
  "W przypadku gdy termin minął, złóż wniosek.",
  "W momencie gdy zadzwonił telefon, wychodziłem.",
  "Wskazał, że umowa wygasła, a ponadto że nie zapłacono kary.",
  "Ustalono, że firma działa oraz że płaci podatki.",
  "Dodał, że zna sprawę, ale że nie pomoże.",
  "Zrobił to po to, żeby zdążyć, a nie żeby się popisać.",
  "Nie żeby mi zależało, ale pytam.",
  "Umowa, na podstawie której działamy, wygasła.",
  "Osoba, w imieniu której składasz wniosek, musi podpisać pełnomocnictwo.",
  "Usługa, za pośrednictwem której wysyłasz pliki, nie działa.",
  "Dokument, który podpisał i który zachował, zaginął.",
  "Firma, z którą współpracujemy i której ufamy, rośnie.",
  "Raport – którego nie czytałem – leży na biurku.",
  "Ludzie, dla których pracuję, są mili.",
  "To już nie wiadomo po raz który.",
  "Wybierz jeden z filmów, z których każdy trwa godzinę.",
  "Do którego lekarza idziesz?",
  "Jutro o której się widzimy?",
  "Która godzina?",
  "O której i w którym miejscu się spotkamy?",
  "Wiem, ile kosztuje bilet i od której godziny jeżdżą tramwaje.",
  "Zapisz plik, zanim zamkniesz okno.",
  "Na długo zanim powstała firma, istniał warsztat.",
  "Tuż zanim wyszedł, zadzwonił telefon.",
  "Tylko że nikt tego nie sprawdził.",
  "Tyle że nikt nie przyszedł.",
  "Pracował tak długo, dopóki miał siły.",
  "A jeśli nie zdążysz, zadzwoń.",
  "Ale gdy nadejdzie zima, zamkniemy taras.",
  "Uważam więc, że masz rację, i to nie tylko dlatego że cię lubię.",
  "Zdarza się to najczęściej wtedy, gdy pada, a przede wszystkim gdy wieje.",
  "Zadbał o wszystko, między innymi żeby nikt nie zmarzł.",
  "Zakres obejmuje zlecenia, przede wszystkim które wymagają podpisu.",
  "Poza tym że jest drogi, działa wolno.",
  "Raz że drogo, dwa że daleko.",
  "Ustaw tak aby światło nie raziło.",
  "Czy ktoś, kto pyta, bo nie wie, jest głupi?",
  "Nie wiem, czy i który wariant wybrać.",
  "Spójnik że łączy zdania.",
  "Wyraz bo występuje dwa razy.",
  "Był to jeśli nie najlepszy, to jeden z lepszych meczów.",
  "Każdy z nas, bez względu na to który to raz, się stresuje.",
  "Ani że przyjdzie, ani że zadzwoni, nie powiedział.",
  "Właśnie dlatego że padało, zostaliśmy.",
  "Czyli jeśli kupisz teraz, zapłacisz mniej.",
  "Dzieci, rodzice których pracują, zostają w świetlicy.",
  "Zarówno gdy pada, jak i gdy świeci słońce, biegam.",
  "Kwoty, od wysokości których zależy składka, podano niżej.",
  "Klient, o ile że tak powiem, zrezygnował.",
  "Sprawa, w toku rozpoznawania której zapadł wyrok, wróciła.",
  "Projekt zakończono na rok przed terminem, bo zespół był zgrany.",
  "Obojętnie który wariant wybierzesz, zapłacisz tyle samo.",
  "Nie wcześniej niż gdy skończysz.",
  "Mówię, co wiem, i proszę, aby mnie wysłuchano.",
  "Potrzebuję czegoś więcej niż żeby mi współczuto.",
  "Sprawdzę, jak i gdzie, a także które dane zapisano.",
  "Zapytaj, kto, kiedy i którego dnia dzwonił.",
  "Przyszła LETTER BO nazwa.",
  "Książka Dom Który Czeka leży.",
  "Nie wiem, bo którego z nich pytać?",
  "Zapytaj którego z nich wolisz.",
  "Wybierz którąś z opcji.",
  "Grał jeżeli nie najlepiej, to przynajmniej równo.",
  "Wpisz `wiem że` w polu.",
  "Napisał „Wiem że tak”.",
  "> Wiem że tak.",
  "Wartość; na podstawie której liczymy.",
  "umowa która",
  "Jak wiemy, podpisano umowę której nie znam.",
  "Otwórz https://example.com/wiem że tak",
];

for (const [text, hit] of Object.entries(wrong))
  test(`zgłasza: ${text}`, () => assert.deepEqual(marks(text), [hit]));

for (const text of correct)
  test(`pomija: ${text}`, () => assert.deepEqual(marks(text), []));

test("każde zdanie podrzędne ma własny sygnał", () => {
  assert.deepEqual(marks("Oferta nie wiąże jeśli klient odstąpił od umowy zanim ją przyjęto."), ["SPOJNIK: wiąże jeśli", "SPOJNIK: umowy zanim"]);
});

test("przecinki działają w każdym trybie i gatunku", () => {
  for (const mode of ["redakcja", "korekta", "audyt"])
    for (const genre of ["doc", "ui", "legal", "science"])
      assert.deepEqual(marks("Wiem że tak.", mode, genre), ["ZE: Wiem że"]);
});

test("długie ciągi nie spowalniają szukania przecinków", () => {
  const start = performance.now();
  for (const text of ["a".repeat(80000), "wiem" + " ".repeat(60000) + "że", "wiem że" + " ".repeat(60000) + "x", "w ".repeat(40000), "wiem że ".repeat(10000), "umowa która ".repeat(8000), "grał jeśli nie ".repeat(6000)])
    lint(text, "doc", "korekta");
  assert.ok(performance.now() - start < 3000);
});
