import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const marks = (text, mode = "redakcja", genre = "doc") =>
  lint(text, genre, mode).hits.filter(h => h.id === "PRZECINEK-ZBEDNY").map(h => `${h.column}: ${h.frag}`);

const openings = [
  "Ponadto", "Dodatkowo", "Jednak", "Jednakże", "Natomiast", "Dlatego", "Dlatego też", "Tak więc", "Zatem", "A zatem", "Tym samym",
  "Obecnie", "Aktualnie", "Początkowo", "Następnie", "Ostatecznie", "Jednocześnie", "Równocześnie", "Podobnie",
  "Czasami", "Często", "Zazwyczaj", "Zwykle", "Dzięki temu", "Dzięki czemu", "Mimo to", "Mimo tego", "Pomimo to", "Pomimo tego",
  "W związku z tym", "W związku z powyższym", "Wobec tego", "Wobec powyższego", "W świetle powyższego", "Z uwagi na to", "Z uwagi na powyższe",
  "Z tego powodu", "Z jakiego powodu", "Poza tym", "Prócz tego", "Oprócz tego", "W rezultacie", "W efekcie", "W konsekwencji", "W praktyce",
  "W ten sposób", "W tym celu", "W tym przypadku", "W tym momencie", "W takim razie", "W takim przypadku", "W takim wypadku", "W takiej sytuacji",
];

const heads = [
  "W przypadku braku wpłaty", "W razie braku wpłaty", "W celu zawarcia umowy", "W ramach tej usługi", "W trakcie rozmowy", "W wyniku kontroli",
  "W związku z awarią", "W zakresie płatności", "W zależności od wyniku", "W oparciu o regulamin", "W odniesieniu do faktury",
  "W odróżnieniu od banku", "W porównaniu z bankiem", "W porównaniu do banku", "Zgodnie z regulaminem", "Ze względu na awarię", "Z uwagi na awarię",
  "Na skutek awarii", "Na podstawie ust. 2", "Na mocy ugody", "Z powodu awarii", "Z dniem podpisania umowy", "Z początkiem miesiąca", "Z końcem miesiąca",
  "Podczas rozmowy", "Wskutek awarii", "Dzięki dotacji", "Wraz z fakturą", "Po podpisaniu umowy", "Po przyjęciu oferty", "Przed podpisaniem umowy", "W 2020 roku", "W 1998 r.",
];

test("przecinek po krótkim okoliczniku na początku zdania", () => {
  for (const head of openings) {
    assert.deepEqual(marks(`${head}, umowa wygasa.`), [`1: ${head},`]);
    assert.deepEqual(marks(`${head}, lepszy wynik.`), [`1: ${head},`]);
    assert.deepEqual(marks(`${head} umowa wygasa.`), []);
  }
});

test("przecinek po dłuższym okoliczniku na początku zdania", () => {
  for (const head of heads) {
    assert.deepEqual(marks(`${head}, klient otrzyma pismo.`), [`1: ${head},`]);
    assert.deepEqual(marks(`${head} klient otrzyma pismo.`), []);
  }
});

const wrong = {
  "- Ponadto, klient płaci.": "3: Ponadto,",
  "2. Ponadto, klient płaci.": "4: Ponadto,",
  "Umowa trwa rok. Obecnie, klient płaci.": "17: Obecnie,",
  "Czy to koniec? Obecnie, klient płaci.": "16: Obecnie,",
  "Ponadto,\u00A0klient płaci.": "1: Ponadto,",
  "Ponadto, w 2020 r. klient płacił.": "1: Ponadto,",
  "Ponadto, klient, który płaci, ma rabat.": "1: Ponadto,",
  "Ponadto, pieniądz traci wartość.": "1: Ponadto,",
  "Ponadto, tysiąc osób czeka.": "1: Ponadto,",
  "W 2020 roku, firma rozpoczęła działalność.": "1: W 2020 roku,",
  "Zgodnie z planem, wydział zaczął remont.": "1: Zgodnie z planem,",
  "W przypadku braku wpłaty, należy zadzwonić.": "1: W przypadku braku wpłaty,",
  "W przypadku braku wpłaty, umowa jest nieważna.": "1: W przypadku braku wpłaty,",
  "Zgodnie z art. 5 ustawy, organ wydaje decyzję i może ją zmienić.": "1: Zgodnie z art. 5 ustawy,",
  "Zgodnie z art. 5 ustawy, organ może wydać decyzję i ją zmienić.": "1: Zgodnie z art. 5 ustawy,",
  "Kupiłem jabłka, gruszki, oraz śliwki.": "24: , oraz",
  "kupiłem jabłka, gruszki, oraz śliwki": "24: , oraz",
  "- umowa, załącznik nr dwa, oraz faktura": "26: , oraz",
  "- umowa, nowy załącznik, oraz faktura": "24: , oraz",
  "Kupiłem jabłka, oraz śliwki.": "15: , oraz",
  "Umowa nr 5, oraz faktura": "11: , oraz",
  "Padało! Kupiłem jabłka, oraz śliwki.": "23: , oraz",
  "W razie awarii jakości, klient zapłacił.": "1: W razie awarii jakości,",
  "Podaj datę urodzenia, oraz serię dowodu.": "21: , oraz",
  "Padało oraz wiało. Kupiłem jabłka, oraz śliwki.": "34: , oraz",
  "Orazowie kupili jabłka, oraz śliwki.": "23: , oraz",
  "Padało, wiało! Kupiłem jabłka, oraz śliwki.": "30: , oraz",
  "Padało. Kupiłem jabłka, oraz śliwki.": "23: , oraz",
  "Kościół odnowiono w latach 60. XX wieku, oraz w 1974 r.": "40: , oraz",
  "Mieszkał przy ul. Długiej, oraz pracował w Łodzi.": "26: , oraz",
};

test("miejsce zbędnego przecinka", () => {
  for (const [text, hit] of Object.entries(wrong)) assert.deepEqual(marks(text), [hit], text);
});

const correct = [
  // Zdanie podrzędne, imiesłów lub wtrącenie zaraz po przysłówku.
  "Ponadto, jeśli klient płaci, ma rabat.",
  "Ponadto, gdyby klient zapłacił, miałby rabat.",
  "Czasami, gdyśmy rozmawiali, padało.",
  "Dlatego, że padało, zostaliśmy w domu.",
  "Dlatego, żebyście wiedzieli, piszę.",
  "Ponadto, biorąc pod uwagę koszty, rezygnujemy.",
  "Ponadto, klienta uprzedziwszy, wyszedł.",
  "Ponadto, dom opuściwszy, usiadł.",
  "Ponadto, dom znalazłszy, usiadł.",
  "Ponadto, w razie potrzeby, klient dzwoni.",
  "Ponadto, w razie potrzeby klient, który",
  "Ponadto, w razie potrzeby",
  "Ponadto, zgodnie z umową, klient płaci.",
  "Ponadto, niejako przy okazji, klient płaci.",
  "Ponadto, naszym zdaniem, klient płaci.",
  "Ponadto, sądu zdaniem, klient płaci.",
  "Dlatego, panie Janie, dziękuję.",
  "Jednak, niestety, padało.",
  // Przecinek w środku zdania i małą literą.
  "Klient zapłacił, ponadto, jak wiemy, zadzwonił.",
  "To Ponadto, klient płaci.",
  "ponadto, klient płaci.",
  "Niestety, padało.",
  "Na przykład, klient płaci.",
  "Po pierwsze, klient płaci.",
  "Na szczęście, klient płaci.",
  "Według mnie, klient płaci.",
  "Moim zdaniem, klient płaci.",
  // Wyliczenie w okoliczniku.
  "W przypadku awarii, pożaru i powodzi ubezpieczyciel zapłaci.",
  "W przypadku awarii, pożaru lub powodzi ubezpieczyciel zapłaci.",
  "W przypadku awarii, pożaru, powodzi klient ma prawo do zwrotu.",
  "W przypadku awarii, pożaru (także małego) klient ma prawo do zwrotu.",
  "W przypadku awarii, w tym pożaru klient ma prawo do zwrotu.",
  "W przypadku awarii, zwłaszcza pożaru klient ma prawo do zwrotu.",
  "W przypadku awarii, pożaru",
  // Określenie z imiesłowem, zdanie podrzędne albo orzeczenie przed przecinkiem.
  "W przypadku awarii, trwającej dobę i wymagającej naprawy, klient ma prawo do zwrotu.",
  "W razie awarii, licząc od dziś klient ma dobę.",
  "Podczas rozmowy klienta, który czekał, urzędnik nie słuchał.",
  "W przypadku, o którym mowa w ust. 2, organ wydaje decyzję.",
  "W przypadku gdy klient nie płaci, umowa jest nieważna.",
  "Podczas rozmowy klient nie płakał, urzędnik nie słuchał.",
  "Po powrocie, jak zwykle, padało.",
  "Na mocy ugody Jan wygrał, Piotr jest zły.",
  "W 2018 roku biblioteki przeszły zmianę, stworzono nową stronę.",
  "Zgodnie z planem idąc, klient ma czas.",
  "Po domu, w którym mieszkał, nie ma śladu.",
  "Po zaciemnionej ulicy, klient płakał.",
  "Przed domem, sklepem jest parking.",
  "Na podstawie ustawy, wydział, kapitał i oddział",
  "W 20 osób, klient ma rację.",
  // „oraz” po wtrąceniu, zdaniu podrzędnym lub dopowiedzeniu.
  "Klient, który zapłacił, oraz jego żona czekają.",
  "Klient, który zapłacił, umowa, oraz jego żona czekają.",
  "Klient, zapłaciwszy, oraz jego żona czekają.",
  "Klient, jak sądzę, oraz jego żona czekają.",
  "Klient, niestety, oraz jego żona czekają.",
  "Klient, w domu, oraz jego żona czekają.",
  "Rządca, pan Turzycki, oraz dwie ciocie czekają.",
  "Przyspieszenie, g, oraz prędkość",
  "Klient, wskazany przez sąd, oraz jego żona czekają.",
  "Umowa podpisana przez klienta, oraz faktura",
  "Klient (zwykły), oraz jego żona czekają.",
  "Klient – zwykły człowiek, oraz jego żona czekają.",
  "Zamówienie obejmuje: jabłka, gruszki, oraz śliwki.",
  "Klient, bardzo miły i spokojny człowiek, oraz jego żona czekają.",
  "dwie osoby, oraz dziecko",
  "Przyszli Anna, inżynier, oraz Jan.",
  "To kobieta, bliska znajoma dziennikarza, oraz 40-letni rzemieślnik.",
  "Środki, o których mowa w art. 93. Kodeksu karnego, oraz przepadek",
  "Dom, stojący przy ul. Rakowieckiej, oraz ogród",
  "Kupiłem jabłka oraz śliwki.",
  "Kupiłem jabłka, oraz śliwki, oraz gruszki.",
  "Kupiłem jabłka oraz śliwki, oraz gruszki.",
  "Kupiłem jabłka, i śliwki.",
  // Kod, cytat.
  "`Ponadto, klient płaci.`",
  "> Ponadto, klient płaci.",
  "Napisał: „Ponadto, klient płaci.”",
];

test("przecinek potrzebny lub niejednoznaczny nie daje sygnału", () => {
  for (const text of correct) assert.deepEqual(marks(text), [], text);
});

test("słowo otwierające zdanie podrzędne, wtrącenie lub wyliczenie wyłącza sygnał", () => {
  const words = "a i oraz lub albo bądź czy ani ni ale lecz jednak jednakże więc zatem czyli iż by bo gdyż ponieważ jeżeli kiedy dopóki zanim nim chociaż mimo pomimo jak jako jakby niż skoro o ile gdzie skąd dokąd dlaczego czemu który która które którzy którego której którym którą których którymi jaki jaka jakie jakich to tzn tj np czytaj podobnie zwłaszcza szczególnie nawet także również tak nie proszę drodzy drogi droga szanowni pani panie panowie państwo powiedzmy owszem niestety oczywiście niewątpliwie skutkiem wskutek zapewne być może rzecz niejako moim twoim naszym jego jej ich wbrew m gdy gdyby gdyśmy żeby żebyście ażeby aby abyś jeśli jeśliby jeśliś że żeś choć choćby choćbym co kto";
  for (const word of words.split(" ")) for (const head of ["Ponadto", "W razie awarii"])
    assert.deepEqual(marks(`${head}, ${word} umowa wygasa.`).filter(hit => hit.startsWith("1:")), [], `${head}, ${word}`);
});

test("zdanie podrzędne w okoliczniku", () => {
  const words = "że iż jaki jaka jakie jakich który która które którzy którego której którym którą których którymi jeśli jeżeli gdy kiedy gdzie ponieważ gdyż bo aby żeby zanim mowa mowy jak co kto czy skoro choć chociaż";
  for (const word of words.split(" ")) assert.deepEqual(marks(`W razie awarii ${word} nowej, klient zapłacił.`), [], word);
});

test("orzeczenie po okoliczniku", () => {
  const verbs = "jest są się nie może mogą można należy trzeba musi muszą ma mają mamy będzie będą zostaną zostanie zostaje otrzyma otrzymają otrzymamy wygasa wygasają wynosi wynoszą wymaga wymagają stanowi warto udziel muszę mogę proszę wnoszę przysługuje obowiązuje stosujemy wydaje stosują stosuję czekał czekała czekało czekały był była zapłacił liczył zajął zaczęła czekali płacili liczyli zawieszono wydano płacimy został zostali działa przeszła wyszło poszły poszedł";
  for (const word of verbs.split(" ")) {
    assert.deepEqual(marks(`W razie awarii, klient ${word} dobrze.`), ["1: W razie awarii,"], word);
    assert.deepEqual(marks(`W razie awarii klient ${word} dobrze, umowa jest nowa.`), [], word);
  }
  const other = "cała małą mała biała stała pozostała pozostały trwała doskonała wspaniała dojrzała siła żyły skała chwała dział działy wydział podział oddział oddziały przedział udział rozdział kapitał sygnał kanały finał personał kryształ materiał materiały wał szał upał zapał regał tył pył sali hali fali skali stali medali metali detali lokali portali szpitali festiwali oryginali mili chwili ramy bramy tamy damy plamy reklamy programy panoramy zimy rano siano kolano grono słono czerwono zielono wrzeciono";
  for (const word of other.split(" ")) assert.deepEqual(marks(`W razie awarii, ${word} nowej umowy`), [], word);
});

test("dalszy ciąg wyliczenia w okoliczniku", () => {
  for (const word of ["i", "oraz", "lub", "albo", "bądź", "czy", "ani"])
    assert.deepEqual(marks(`W razie awarii, pożaru ${word} powodzi klient zapłacił.`), [], word);
  for (const word of ["pieniądz", "tysiąc", "miesiąc", "zając", "gorąc"])
    assert.deepEqual(marks(`Ponadto, ${word} minął.`), ["1: Ponadto,"], word);
});

test("przyimek po przecinku", () => {
  for (const word of "w we z ze na do od po przy dla u za przez bez pod nad przed między ku wobec podczas według dzięki wśród spośród obok poza oprócz zgodnie niezależnie".split(" ")) {
    assert.deepEqual(marks(`Ponadto, ${word} biurze klient płaci.`), ["1: Ponadto,"], word);
    assert.deepEqual(marks(`Ponadto, ${word} biurze, klient płaci.`), [], word);
    assert.deepEqual(marks(`Ponadto, ${word} biurze`), [], word);
    assert.deepEqual(marks(`W razie awarii, ${word} biurze klient płaci.`), [], word);
    assert.deepEqual(marks(`Klient, ${word} biurze, oraz jego żona czekają.`), [], word);
  }
});

test("sygnał działa w każdym trybie i gatunku", () => {
  for (const mode of ["korekta", "redakcja"]) for (const genre of ["doc", "ui", "legal", "science"])
    assert.deepEqual(marks("Ponadto, klient płaci.", mode, genre), ["1: Ponadto,"], `${mode} ${genre}`);
  const hit = lint("Ponadto, klient płaci.", "doc", "korekta").hits.find(h => h.id === "PRZECINEK-ZBEDNY");
  assert.equal(hit.cls, "SPRAWDŹ");
});

test("długie ciągi nie spowalniają skanu", { timeout: 20000 }, () => {
  const size = 40000, space = " ".repeat(size);
  for (const text of [
    `Ponadto${space}, klient`, `Ponadto,${space}klient`, `${space}Ponadto, klient`, `.${space}Ponadto, klient`, "W przypadku ".repeat(4000), "W przypadku a".repeat(4000),
    `W przypadku ${"a ".repeat(size / 2)}`, "Ponadto, klient ".repeat(3000), "Ponadto, klient. ".repeat(3000), "a, oraz ".repeat(3000), "Umowa, oraz faktura. ".repeat(3000),
    `Umowa ${"a".repeat(size)}, oraz b`, "W przypadku awarii, umowa trwa. ".repeat(2000), "> ".repeat(size / 2),
  ]) {
    const from = performance.now();
    lint(text, "doc", "korekta");
    assert.ok(performance.now() - from < 4000, text.slice(0, 40));
  }
});
