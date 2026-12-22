import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const ids = ["PRZECINEK-ZE", "PRZECINEK-SPOJNIK", "PRZECINEK-KTORY", "PRZECINEK-PYTANIE"];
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
  "Odpowiada jako że jest kierownikiem.": "SPOJNIK: Odpowiada jako że",
  "Mogłem tam pójść ale po co?": "SPOJNIK: pójść ale",
  "Był miły lecz stanowczy.": "SPOJNIK: miły lecz",
  "Jest łyżwiarzem szybkim czyli panczenistą.": "SPOJNIK: szybkim czyli",
  "Padało toteż zostaliśmy.": "SPOJNIK: Padało toteż",
  "Nie dziw się skoro nie pytasz.": "SPOJNIK: się skoro",
  "Wyszedł mimo że padało.": "SPOJNIK: Wyszedł mimo że",
  "Wyszedł pomimo iż padało.": "SPOJNIK: Wyszedł pomimo iż",
  "Nie przyjdę chyba że zadzwonisz.": "SPOJNIK: przyjdę chyba że",
  "Lubię to miejsce zwłaszcza że jest ciche.": "SPOJNIK: miejsce zwłaszcza że",
  "Zostań tym bardziej że pada.": "SPOJNIK: Zostań tym bardziej że",
  "Jedni czekali podczas gdy inni wyszli.": "SPOJNIK: czekali podczas gdy",
  "Kupiłbym gdybym miał pieniądze.": "SPOJNIK: Kupiłbym gdybym",
  "Byłoby lepiej gdybyście przyszli.": "SPOJNIK: lepiej gdybyście",
  "Chcę abyś przyszedł.": "SPOJNIK: Chcę abyś",
  "Chcą żebyśmy przyszli.": "SPOJNIK: Chcą żebyśmy",
  "Proszę ażeby nikt nie wchodził.": "SPOJNIK: Proszę ażeby",
  "Nie wiem czy zdążę.": "PYTANIE: Nie wiem czy",
  "Nie wiem co robić.": "PYTANIE: Nie wiem co",
  "Nie wiem na czym polega błąd.": "PYTANIE: Nie wiem na czym",
  "Sprawdź czy plik istnieje.": "PYTANIE: Sprawdź czy",
  "Zapytaj ile kosztuje bilet.": "PYTANIE: Zapytaj ile",
  "Zastanawiam się czy warto.": "PYTANIE: Zastanawiam się czy",
  "Nie jestem pewna czy zdążę.": "PYTANIE: Nie jestem pewna czy",
  "Nie mam pojęcia dlaczego to działa.": "PYTANIE: Nie mam pojęcia dlaczego",
  "Daj znać kiedy wrócisz do domu.": "PYTANIE: Daj znać kiedy",
  "Zdecyduj czy chcesz jechać.": "PYTANIE: Zdecyduj czy",
  "Określ jakie dane zbierasz.": "PYTANIE: Określ jakie",
  "Ustalono czy umowa obowiązuje.": "PYTANIE: Ustalono czy",
  "Pytany czy przyjdzie, milczał.": "PYTANIE: Pytany czy",
  "Odpowiedz na pytanie czy przyjdziesz.": "PYTANIE: pytanie czy",
  "Powiedz gdzie leży klucz.": "PYTANIE: Powiedz gdzie",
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
  "Odpowiada, jako że jest kierownikiem.",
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
  "Wstał skoro świt i poszedł.",
  "Ty lecz się sam.",
  "Nie lecz objawów.",
  "Z kolei gdybyśmy chcieli to zmierzyć, trzeba czekać.",
  "Był tak miły, jak gdyby nic się nie stało.",
  "Piwo pale ale smakuje chmielem.",
  "Nie tylko mądry, ale i miły.",
  "Zrobił to wyłącznie dlatego że musiał.",
  "Nie wiem, czy zdążę.",
  "Nie wiem dlaczego.",
  "Pracuje tu od nie wiem jak dawna.",
  "Choćby nie wiem jak kręcił, stoi.",
  "Bóg wie co zrobił.",
  "Nie wiedzieć czemu przyszedł późno.",
  "Zdecydowanych jak on brakuje.",
  "Flaga powiewała jak chorągiew na wietrze.",
  "Kara w wysokości określonej jak dla zaległości.",
  "Umowa określona czy nieokreślona?",
  "Najczęściej pada tu słowo ale bez dalszego ciągu.",
  "Służy odpowiadaniu na pytania czy parafrazowaniu.",
  "Chcę sprawdzić czy poprawić tekst?",
  "Wiesz co, idę do domu.",
  "Wiesz czy nie?",
  "Sprawdź co najmniej dwa pliki.",
  "Sprawdzaj co roku stan konta.",
  "Zobacz jak zwykle pierwszy plik.",
  "Wiem co i jak.",
  "Napisał „Nie wiem czy zdążę”.",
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

const all = (hits, start, words, end) => words.split(",").forEach(word => {
  const text = `${start}${word}${end}`;
  assert.equal(marks(text).length, hits, text);
});

test("pytanie zależne po każdym czasowniku", () => {
  all(1, "Oni ", "wiem,wiesz,wie,wiemy,wiecie,wiedzą,wiedzieć,wiedział,wiedzieli,pamiętam,pamiętasz,pamiętamy,pamiętacie,pamiętają,rozumiem,rozumiesz,rozumiemy,rozumiecie,rozumieją", " gdzie leży klucz.");
  all(1, "", "Sprawdź,Sprawdzamy,Dopytaj,Zapytaj,Pytamy,Pytanie,Zobacz,Ustal,Wyjaśnij,Określ,Zdecyduj,Decyduj,Powiedz,Zastanów się,Upewnij się,Powiem,Powiesz,Powiemy,Powiecie,Daj znać,Dajcie znać,Dać znać,Dam znać,Ciekawe,Wątpię,Wątpi", " czy umowa wygasła.");
  all(1, "Nie ", "mam,masz,ma,mamy,macie,mają,miał,miała,mieli", " pojęcia co zrobić dalej.");
  all(1, "Nie ", "jestem pewien,jestem pewna,jesteś pewny,jest pewne", " czy zdążymy.");
});

test("pytanie zależne z każdym zaimkiem", () => {
  all(1, "Nie wiem ", "czy,co,gdzie,dlaczego,czemu,kiedy,jak,ile,kto,kogo,komu,skąd,dokąd,jaki,jaka,jakie,jakim,jakiego,jakiej,jaką,jakich", " tam było wczoraj.");
  all(1, "Nie wiem ", "w co,na co,do czego,z czym,od kogo,po co,za co,o kim,dla kogo,przez co,w jaki,w jaka,na jakie,w jakim,do jakiego,w jakiej,na jaką,o jakich", " tam chodziło wczoraj.");
});

test("utarte połączenia nie są pytaniem zależnym", () => {
  all(0, "Sprawdzamy to, pytamy ", "co najmniej,co nieco,co chwilę,co rok,co dzień,co tydzień,co tygodnie,co miesiąc,co godzinę,co noc,co rano,co wieczór,co jakiś,co pewien,co drugi,co trzeci,co któryś,co do,co prawda,co 5,jak najlepiej,jak zwykle,jak zawsze,jak dotąd,jak gdyby,jak nikt,jak mało,jak wyżej,jak niżej,jak wcześniej,jak wspomniano,kiedy indziej,kiedy niekiedy,gdzie indziej,gdzie niegdzie,gdzie i,gdzie lub,gdzie albo,gdzie oraz,gdzie ani,kiedy czy,gdzie inny", " raz jeszcze.");
  all(0, "", "Bóg,Licho,Diabli,Diabeł,Cholera,Kto,Czort,Pies", " wie co tam było.");
  all(0, "Zrobi to ", "choćby nie wiem jak długo trwało,od nie wiem jak dawna temu", " już.");
  all(0, "To ", "wiesz co,wiecie co", " Marek zrobił.");
  all(0, "Zakres ", "określony,określona,określone,określonego,określonej,określonemu,określonym,określonych,określonymi,określoną", " jak dla umowy.");
  all(0, "Służy pytaniu, na pytania czy ", "parafrazowanie,parafrazowania,parafrazowaniu,parafrazowaniem", " tekstu.");
  all(1, "", "Pytany,Zapytany,Dopytany", " czy przyjdzie, milczał.");
});

test("nazwa wyrazu nie otwiera zdania", () => {
  all(0, "To ", "spójnik,przecinek,partykuła,leksem,wyraz,słowo", " ale na początku.");
  all(1, "Dał ", "słowo że,słowo iż", " przyjdzie.");
  all(1, "Umowa ", "lecz sięga dalej,skoro świta", ".");
  all(0, "Nie wiem, umowa ", "którego z nich,której ze nas,którego spośród was", " dotyczy.");
});

test("każda forma zaimka „który”", () => {
  all(1, "To umowa ", "który,która,które,którą,którzy,którego,której,któremu,którym,których,którymi", " obowiązuje.");
});

test("brak przecinka wymaga sprawdzenia", () => {
  for (const text of ["Wiem że tak.", "Nie wiem czy zdążę."])
    assert.deepEqual(lint(text, "doc", "korekta").hits.map(h => h.cls), ["SPRAWDŹ"]);
});

test("przecinki działają w każdym trybie i gatunku", () => {
  for (const mode of ["redakcja", "korekta", "audyt"])
    for (const genre of ["doc", "ui", "legal", "science"])
      assert.deepEqual(marks("Wiem że tak.", mode, genre), ["ZE: Wiem że"]);
});

test("długie ciągi nie spowalniają szukania przecinków", () => {
  const start = performance.now();
  for (const text of ["a".repeat(80000), "wiem" + " ".repeat(60000) + "że", "wiem że" + " ".repeat(60000) + "x", "w ".repeat(40000), "wiem że ".repeat(10000), "umowa która ".repeat(8000), "grał jeśli nie ".repeat(6000), "nie wiem co robić ".repeat(5000), "nie " + "wiem ".repeat(16000), "nie" + " ".repeat(60000) + "wiem czy", "był ale ".repeat(10000)])
    lint(text, "doc", "korekta");
  assert.ok(performance.now() - start < 3000);
});
