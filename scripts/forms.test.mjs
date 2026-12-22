import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const norma = (text, genre = "doc", mode = "redakcja") =>
  lint(text, genre, mode).hits.filter(hit => hit.id === "NORMA").map(hit => hit.frag);

const wrong = [
  ["Napewno zdążymy.", "Napewno"], ["Tego wogóle nie widać.", "wogóle"], ["Narazie czekamy.", "Narazie"],
  ["Przyszło conajmniej sto osób.", "conajmniej"], ["Tymbardziej warto spróbować.", "Tymbardziej"],
  ["Wróciła spowrotem do biura.", "spowrotem"], ["Stał wkółko w tym samym miejscu.", "wkółko"],
  ["Nie jest wstanie tego sprawdzić.", "wstanie"], ["Leży przedemną na biurku.", "przedemną"],
  ["Zrobili to bezemnie.", "bezemnie"], ["Tego jeszcze niewiem.", "niewiem"],
  ["Wyjął list z pod sterty.", "z pod"], ["Zdjęcie zrobiono z nad jeziora.", "z nad"],
  ["Plan z przed roku upadł.", "z przed"], ["Wrócił z za granicy.", "z za granicy"],
  ["Nie wiem, od kąd to trwa.", "od kąd"], ["Spóźnił się na wskutek awarii.", "na wskutek"],
  ["Nie mniej jednak plan działa.", "Nie mniej jednak"], ["Opóźnienie powstało w skutek awarii.", "w skutek"],
  ["Wyszli po mimo deszczu.", "po mimo"], ["Stoją na przeciwko szkoły.", "na przeciwko"],
  ["Umowę wysłał w raz z załącznikiem.", "w raz"], ["Mówi w prost o kosztach.", "w prost"],
  ["Dostali za równo premię, jak i urlop.", "za równo"], ["Koszty są co raz większe.", "co raz"],
  ["Koszty są co raz to nowe.", "co raz"], ["Raport wysyła co dziennie rano.", "co dziennie"],
  ["To na prawdę ważne.", "na prawdę"], ["Wybrał naj lepszy wariant.", "naj lepszy"],
  ["Nie których danych brakuje.", "Nie których"], ["Przyjdzie w krótce.", "w krótce"],
  ["Chciał bym to sprawdzić.", "Chciał bym"], ["Mógł by przyjść jutro.", "Mógł by"],
  ["Było by lepiej poczekać.", "Było by"], ["Mogli byśmy zacząć jutro.", "Mogli byśmy"], ["Gdy by wiedział, przyszedłby.", "Gdy by"],
  ["Trzeba wziąść urlop.", "wziąść"], ["Wczoraj wzięłem urlop.", "wzięłem"], ["Wieczorem poszłem do domu.", "poszłem"],
  ["Proszę włanczać światło.", "włanczać"], ["To przekonywujący argument.", "przekonywujący"],
  ["Ja tego nie rozumię.", "rozumię"], ["Przyszły bierzące faktury.", "bierzące"],
  ["Zachowaj orginalny plik.", "orginalny"], ["Taki jest standart.", "standart"],
  ["Trwało to półtorej roku.", "półtorej roku"], ["Czekał półtora godziny.", "półtora godziny"],
  ["Wszyscy za wyjątkiem Anny.", "za wyjątkiem"], ["Szedł po najmniejszej linii oporu.", "najmniejszej linii oporu"],
];

for (const [text, fragment] of wrong)
  test(`NORMA: ${fragment}`, () => assert.deepEqual(norma(text), [fragment]));

const correct = [
  "Na pewno w ogóle na razie od razu po prostu co najmniej na co dzień.",
  "Wrócił z powrotem z daleka, a nade mną i przede mną nikogo nie było.",
  "Wyszła z nad wyraz trudnego spotkania.", "Pamięta to z przed chwilą otwartego pliku.",
  "Ma nie mniej jednak niż dwa argumenty.", "Zapłacił za równo sto złotych.",
  "Zapłacił za równo ułożone płytki. Są takie jak dawniej.",
  "Wierzyć w skutek tej kary trudno.", "Zmieniło się to w skutek odwrotny.",
  "Czytał raz w raz z tej samej kartki.", "Dali mu jeszcze co raz obiecali.",
  "To, co dziennie robimy, wystarcza.", "Co dziennie zużywa ta pompa?", "Tyle, co dziennie.",
  "Postawił na prawdę i uczciwość.", "Postawił na prawdę trudną do przyjęcia.",
  "Uznano umowę za niebyłą.", "Standartenführer podpisał rozkaz.",
  "Chciałbym, żeby mógłby przyjść.", "Cała bym drżała.", "Jeśli byśmy zdążyli, zadzwoń.",
  "Można by to skrócić, a zrobiono by to wcześniej.", "Chciał, by przyszła.", "Powinna byś odpocząć.",
  "Rano wstanie i pójdzie do pracy.", "Kto był pierwszy, wstanie.",
  "Czekał półtorej godziny, a remont trwał półtora roku.", "Wybrał linię najmniejszego oporu.",
  "Trzeba wziąć urlop. Wziąłem go, poszedłem do domu i wyłączyłem telefon.",
  "Ja to rozumiem, oni też rozumieją.", "Oryginalny standard i bieżące faktury.",
  "Trzeba na raz spróbować, bo nie długo, lecz krótko działa.",
];

for (const text of correct)
  test(`bez NORMA: ${text}`, () => assert.deepEqual(norma(text), []));

test("NORMA obejmuje korektę i każdy gatunek", () => {
  for (const genre of ["doc", "ui", "legal", "science"])
    assert.deepEqual(norma("Napewno zdążymy.", genre, "korekta"), ["Napewno"]);
});

test("NORMA pomija kod i części dłuższych wyrazów", () => {
  assert.deepEqual(norma("Uruchom `napewno` teraz."), []);
  assert.deepEqual(norma("```\nwogóle\n```"), []);
  assert.deepEqual(norma("Nazwa xnarazie i narazieX."), []);
});

test("długi ciąg spacji nie spowalnia NORMA", () => {
  const start = performance.now();
  for (const [a, b] of [["raz", "w raz z"], ["jest", "wstanie"], ["wierzy", "w skutek"], ["to", "co dziennie"]])
    norma(a + " ".repeat(60000) + b);
  assert.ok(performance.now() - start < 3000);
});
