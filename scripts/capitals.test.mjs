import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const marks = (text, mode = "redakcja", genre = "doc") =>
  lint(text, genre, mode).hits.filter(h => h.id === "WIELKA-LITERA").map(h => h.frag);

const wrong = {
  "Spotkanie jest w Poniedziałek o 9.": "w Poniedziałek",
  "We Wtorek odpiszę.": "We Wtorek",
  "Zadzwonię w Środę.": "w Środę",
  "Zadzwonię w Czwartek.": "w Czwartek",
  "Zadzwonię w najbliższy Piątek.": "w najbliższy Piątek",
  "Byli tu w przyszłą Sobotę.": "w przyszłą Sobotę",
  "Kościół był pełny w ostatnią Niedzielę.": "w ostatnią Niedzielę",
  "Zadzwonię w ten Piątek.": "w ten Piątek",
  "Zadzwonię w tę Sobotę.": "w tę Sobotę",
  "Zadzwonię w ostatni Piątek.": "w ostatni Piątek",
  "Zadzwonię w następny Piątek.": "w następny Piątek",
  "Padało w ubiegły Piątek.": "w ubiegły Piątek",
  "Padało w zeszły Piątek.": "w zeszły Piątek",
  "Zajęcia są w każdy Piątek.": "w każdy Piątek",
  "Zajęcia są w Piątki.": "w Piątki",
  "Zajęcia są w Niedziele.": "w Niedziele",
  "Sprzątamy co Sobotę.": "co Sobotę",
  "Od Poniedziałku do Piątku pracujemy.": "Od Poniedziałku do Piątku",
  "Czynne od Środy do Niedzieli.": "od Środy do Niedzieli",
  "Czynne od Wtorku do Soboty.": "od Wtorku do Soboty",
  "Wracam we Wrześniu.": "we Wrześniu",
  "W Marcu 2026 było zimno.": "W Marcu",
  "W Grudniu 1918 roku wrócił.": "W Grudniu",
  "W Grudniu 1970 roku podrożało mięso.": "W Grudniu",
  "Otwarte od Maja do Września.": "od Maja do Września",
  "Do końca Marca oddam.": "końca Marca",
  "Na początku Stycznia zadzwoń.": "początku Stycznia",
  "W połowie Lutego był mróz.": "połowie Lutego",
  "Wyjeżdżam z końcem Lipca.": "końcem Lipca",
  "Pismo z dnia 5 Marca wpłynęło.": "dnia 5 Marca",
  "Pismo z dnia 3 Maja br. wpłynęło.": "dnia 3 Maja",
  "Spotkamy się 5 Marca 2026 r.": "5 Marca 2026 r.",
  "Spotkamy się 15 Marca 2026.": "15 Marca 2026",
  "Pismo wysłano 3 Maja 2026 r.": "3 Maja 2026 r.",
  "Pismo wysłano 11 Listopada 2025 roku.": "11 Listopada 2025 roku",
  "Mówi po Polsku.": "po Polsku",
  "Po Angielsku mówi słabo.": "Po Angielsku",
  "Piszę w języku Polskim.": "języku Polskim",
  "Zna język Polski.": "język Polski",
  "Uczę języka Angielskiego.": "języka Angielskiego",
  "Przyjrzyj się językowi Czeskiemu.": "językowi Czeskiemu",
  "Mówi językiem Śląskim.": "językiem Śląskim",
  "Wracam\u00A0w\u00A0Piątek.": "w\u00A0Piątek",
  "Wracam w  Piątek.": "w  Piątek",
};

const correct = [
  "Spotkanie jest w poniedziałek o 9.",
  "Od poniedziałku do piątku pracujemy, a we wrześniu mamy urlop.",
  "Poniedziałek jest wolny. Wrzesień też.",
  "Spotkamy się 5 marca 2026 r.",
  "Mówi po polsku i uczy języka angielskiego.",
  "Post obowiązuje w Środę Popielcową i w Wielki Piątek.",
  "W Niedzielę Palmową padało, a w Poniedziałek Wielkanocny nie.",
  "Zginął w Grudniu 1970 w Gdyni.",
  "W Marcu 1968 studiował w Warszawie.",
  "W Maju 1968 był w Paryżu.",
  "Brał udział w Czerwcu 1956 i w Czerwcu 1976.",
  "W Sierpniu 1980 strajkował.",
  "We Wrześniu 1939 walczył pod Kutnem.",
  "W Październiku 1917 i w Październiku 1956 był w Moskwie.",
  "W Marcu ’68 studiował.",
  "W Sierpniu '80 strajkował.",
  "Obchody dnia 3 Maja odwołano.",
  "Manifestacja z dnia 11 Listopada przeszła przez centrum.",
  "Obchody 1 Maja 2026 odwołano.",
  "Obchody 3 Maja 2026 odwołano.",
  "Mieszka przy ulicy 3 Maja 12.",
  "Mieszka przy ulicy 22 Lipca 5.",
  "Słuchała językoznawcy z Polskiego Radia.",
  "Oceniono język Polskiego Radia.",
  "Oceniono język Polski Ludowej.",
  "Nowy język Polski Lubelskiej.",
  "Projekt „Prosto po Polsku” trwa od 2017 roku.",
  "Czasopismo „W Piątek” zamknięto.",
  "SPOTKANIE W PONIEDZIAŁEK 5 MARCA 2026 R.",
  "Rozmawiał z panem Marcem i z panią Sobotą.",
  "Plik `w Piątek` usuń.",
  "Kod 105 Maja 2026 odrzucono.",
];

test("wielka litera w nazwach dni, miesięcy i języków", () => {
  for (const [text, frag] of Object.entries(wrong)) assert.deepEqual(marks(text), [frag], text);
});

test("wszystkie dni, miesiące i przysłówki językowe", () => {
  for (const day of ["Poniedziałek", "Wtorek", "Środę", "Czwartek", "Piątek", "Sobotę", "Niedzielę",
    "Poniedziałki", "Wtorki", "Środy", "Czwartki", "Piątki", "Soboty", "Niedziele"])
    assert.deepEqual(marks(`Pracuję w ${day}.`), [`w ${day}`]);
  const days = ["Poniedziałku", "Wtorku", "Środy", "Czwartku", "Piątku", "Soboty", "Niedzieli"];
  for (const day of days) assert.deepEqual(marks(`Pracuję od ${day} do ${day}.`), [`od ${day} do ${day}`]);
  for (const month of ["Styczniu", "Lutym", "Marcu", "Kwietniu", "Maju", "Czerwcu", "Lipcu", "Sierpniu", "Wrześniu",
    "Październiku", "Listopadzie", "Grudniu"]) assert.deepEqual(marks(`Pracuję w ${month}.`), [`w ${month}`]);
  for (const month of ["Stycznia", "Lutego", "Marca", "Kwietnia", "Maja", "Czerwca", "Lipca", "Sierpnia", "Września",
    "Października", "Listopada", "Grudnia"]) assert.deepEqual(marks(`Umowa z 7 ${month} 2026 r.`), [`7 ${month} 2026 r.`]);
  for (const stem of ["Polsk", "Angielsk", "Niemieck", "Francusk", "Hiszpańsk", "Włosk", "Portugalsk", "Rosyjsk",
    "Ukraińsk", "Białorusk", "Czesk", "Słowack", "Litewsk", "Szwedzk", "Norwesk", "Duńsk", "Fińsk", "Holendersk",
    "Niderlandzk", "Węgiersk", "Rumuńsk", "Bułgarsk", "Chorwack", "Serbsk", "Greck", "Tureck", "Chińsk", "Japońsk",
    "Koreańsk", "Arabsk", "Hebrajsk", "Śląsk", "Kaszubsk"])
    assert.deepEqual(marks(`Mówi po ${stem}u.`), [`po ${stem}u`]);
});

test("poprawne zdania, święta, ulice i nazwy wydarzeń", () => {
  for (const text of correct) assert.deepEqual(marks(text), [], text);
});

test("sygnał działa we wszystkich trybach i gatunkach", () => {
  for (const mode of ["redakcja", "korekta", "audyt"])
    for (const genre of ["doc", "ui", "legal", "science"])
      assert.deepEqual(marks("Wracam w Piątek.", mode, genre), ["w Piątek"], `${mode} ${genre}`);
  assert.equal(lint("Wracam w Piątek.", "doc", "redakcja").hits.find(h => h.id === "WIELKA-LITERA").cls, "SPRAWDŹ");
});
