import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const marks = (text, mode = "redakcja", genre = "doc") =>
  lint(text, genre, mode).hits.filter(h => h.id === "SKROT-ZAPIS").map(h => h.frag);
const list = text => text.trim().split(/\s+/);
const found = pairs => { for (const [text, frag] of pairs) assert.deepEqual(marks(text), [frag], text); };
const quiet = texts => { for (const text of texts) assert.deepEqual(marks(text), [], text); };

test("zbędne odstępy, kropki i ukośniki", () => {
  found([
    ["Zysk, t.j. nadwyżka, rośnie.", "t.j."], ["Zysk, t. j. nadwyżka, rośnie.", "t. j."],
    ["Zysk, t.zn. nadwyżka, rośnie.", "t.zn."], ["Zysk, t. zn. nadwyżka, rośnie.", "t. zn."],
    ["To t.zw. zysk.", "t.zw."], ["To t. zw. zysk.", "t. zw."], ["To tz.w. zysk.", "tz.w."], ["To tz. w. zysk.", "tz. w."],
    ["Weź n.p. jabłko.", "n.p."], ["Weź n. p. jabłko.", "n. p."],
    ["Jabłka i.t.d. leżą.", "i.t.d."], ["Jabłka i. t. p. leżą.", "i. t. p."], ["Jabłka i.t.d leżą.", "i.t.d"],
    ["Jabłka itd. i tp. leżą.", "itd. i tp."], ["Jabłka itp. i td. leżą.", "itp. i td."],
    ["Zasady w/w umowy.", "w/w"], ["W/w umowa wygasła.", "W/w"], ["Zasady w.w. umowy.", "w.w."], ["W.w. umowa wygasła.", "W.w."],
    ["Zasady ww umowy.", "ww"], ["Ww umowa wygasła.", "Ww"],
    ["Mamy M in. jabłka.", "M in."], ["Mamy m in. jabłka.", "m in."],
  ]);
  quiet(["Zysk, tj. nadwyżka, rośnie.", "To tzw. zysk, tzn. nadwyżka.", "Weź np. jabłko itd.", "Zasady ww. umowy.",
    "Ustawa (t.j. Dz.U. z 2024 r. poz. 1).", "Ustawa (t. j. Dz. U. z 2024 r.).", "Ustawa (t.j. M.P. z 2024 r.).", "Tekst t.j. z dnia 5 maja.",
    "Tekst t.j. z 5 maja.", "Tekst t.j. w Dz.U. z 2024 r.", "Tekst (t.j.) ustawy.", "Tekst t.j.: ustawa.", "Zapis w/w.", "Zapis w/w A.", "Zapis w.w. A.", "Zapis ww A.", "Szczyt ma 912 m n.p.m.", "Szczyt ma 912 m n.p. m."]);
});

test("forma prawna spółki", () => {
  found([
    ["Firma sp. z.o.o. działa.", "sp. z.o.o."], ["Firma Sp. z. o. o. działa.", "Sp. z. o. o."], ["Firma spółka z.o.o. działa.", "spółka z.o.o."],
    ["Firma sp. z.o.o działa.", "sp. z.o.o"],
    ["Firma sp z o.o. działa.", "sp z o.o."], ["Firma Sp z o. o. działa.", "Sp z o. o."],
    ["Firma sp. zoo działa.", "sp. zoo"], ["Firma sp zoo działa.", "sp zoo"], ["Firma Sp. z oo działa.", "Sp. z oo"],
    ["Firma Alfa S.A działa.", "S.A"], ["Firma Alfa SA. działa.", "SA."],
  ]);
  quiet(["Firma sp. z o.o. działa.", "Firma Sp. z o.o. działa.", "Firma Alfa S.A. działa.", "Firma Alfa SA działa.", "To firma Alfa SA. Działa.",
    "Wrócił z U.S.A do domu.", "Firma S.A1 działa.", "Mam bilet do zoo.", "Firma sp. z.o.ogród.", "Klasa sp. zoologia."]);
});

test("brak kropki po odciętym skrócie", () => {
  for (const a of list("Art art Ust ust Poz poz Rozdz rozdz Str str Godz godz Tel tel ok Rys rys Zał zał"))
    assert.deepEqual(marks(`Zobacz ${a} 5 tutaj.`), [a], a);
  for (const a of list("Art. art. ust. poz. rozdz. str. godz. tel. ok. rys. zał."))
    assert.deepEqual(marks(`Zobacz ${a} 5 tutaj.`), [], a);
  for (const p of list("przy na z ze do od")) assert.deepEqual(marks(`Idę ${p} ul Długiej.`), ["ul"], p);
  found([
    ["ul Długa 5", "ul"], ["Adres: ul Długa 5", "ul"], ["Biuro, ul Długa 5", "ul"], ["Biuro (ul Długa 5)", "ul"], ["Biuro\nul Długa 5", "ul"],
    ["Kościół św Anny.", "św"], ["Św Anna.", "Św"], ["Wykład prof Nowaka.", "prof"], ["Prof Nowak przyszedł.", "Prof"],
    ["Wykład prof dr. Nowaka.", "prof"], ["Wykład prof hab. Nowaka.", "prof"],
    ["Pani dr hab Anna Nowak.", "hab"], ["Pani dr hab inż. Anna Nowak.", "hab"], ["Pani dr hab n. med. Anna Nowak.", "hab"],
    ["Koszt to 20 tys złotych.", "tys"], ["Praca trwa 5 godz dziennie.", "godz"], ["Mamy 5 szt towaru.", "szt"],
    ["Specjalista ds marketingu.", "ds"], ["Artykuł nt zdrowia.", "nt"],
  ]);
  for (const m of list("stycznia lutego marca kwietnia maja czerwca lipca sierpnia września października listopada grudnia"))
    assert.deepEqual(marks(`Pismo z 5 ${m} br wpłynęło.`), ["br"], m);
  quiet(["The art 5 is here.", "See the art 5 here.", "Mówi przyul Anna.", "Dzielnica Harakat ul Ansar.", "Kościół św. Anny.", "Wykład prof. Nowaka.", "Dr hab. Anna Nowak.",
    "Koszt to 20 tys. złotych.", "Mamy tys pomysłów.", "Specjalista ds. marketingu.", "To ds marketingu.", "Specjalista ds http adres.",
    "Artykuł nt. zdrowia.", "Dla nt zdrowia.", "Pismo z 5 maja br. wpłynęło.", "Pismo z 5 maja br .", "Pismo z 5 maja brat wysłał.", "Plik br wpłynął.",
    "Dolina ul Ansar.", "Patrzę na ul pszczeli.", "Praca trwa 5 godz A.", "Specjalista ds A.", "Artykuł nt A.", "Nasz prof drugi rok choruje.", "Nasz prof habit nosi."]);
});

test("zbędna kropka po skrócie z ostatnią literą", () => {
  for (const n of ["Umowa", "umowy", "Aneks", "Uchwała", "Zarządzenie", "Załącznik", "Decyzja", "Faktura", "Rachunek", "Polisa", "Wniosek", "Druk", "Projekt",
    "Lokal", "Mieszkanie", "Pokój", "Pokoje", "Sala", "Działka", "Budynek", "Szkoła", "szkole", "Przedszkole", "Paragon", "Zlecenie", "Sygnatura",
    "Tabela", "Wykres", "Rysunek", "Zadanie", "Pytanie", "Punkt", "Rozdział", "Część", "Tom", "Konto", "konta", "Księga", "ksiąg"])
    assert.deepEqual(marks(`${n} nr. 12 jest tutaj.`), ["nr."], n);
  found([["Koszt to 5 mln. złotych.", "mln."], ["Koszt to 5 mld. złotych.", "mld."]]);
  quiet(["Koszt to 5 mln złotych.", "Zarobił 5 mln. Potem wyjechał.", "Mamy mln. pomysłów.", "Umowa nr 12.", "Piszą o tym w nr. 5.", "Zdanie z 2. nr. pisma.",
    "Podał zły nr. Umowa wygasła.", "Atom nr. 5."]);
});

test("„dr” i „mgr” w mianowniku i przy nazwisku kobiety", () => {
  for (const m of list("Adam Andrzej Artur Bartosz Dariusz Grzegorz Henryk Jacek Jakub Jan Janusz Jerzy Józef Kazimierz Krzysztof Leszek Łukasz Maciej Marcin Marek Mariusz Michał Paweł Piotr Rafał Robert Ryszard Stanisław Stefan Tadeusz Tomasz Wiesław Witold Wojciech Zbigniew"))
    assert.deepEqual(marks(`Przyszedł dr. ${m} Malec.`), [`dr. ${m}`], m);
  for (const w of list("Agata Agnieszka Alicja Anna Barbara Beata Bożena Dorota Elżbieta Ewa Grażyna Halina Hanna Iwona Izabela Jadwiga Joanna Jolanta Karolina Katarzyna Krystyna Magdalena Małgorzata Maria Marta Monika Natalia Renata Teresa Urszula Wanda Zofia"))
    assert.deepEqual(marks(`Przyszła dr. ${w} Malec.`), [`dr. ${w}`], w);
  for (const w of list("Anny Marii Annę Anną Annie Hannie")) assert.deepEqual(marks(`Wykład dr. ${w} Malec.`), [`dr. ${w}`], w);
  for (const n of list("Nowak Pasek Wójcik Kryk Kruczuk Mickiewicz Kowalski Kowalska Kowalską Kowalskiej Makowski Kwaśniewska Zieliński Wolska Wyspiańska Wyrzyska Nowicki Nowicka Nowicką Nowickiej Sawecki"))
    for (const t of ["dr.", "Dr.", "mgr.", "Mgr."]) assert.deepEqual(marks(`Oto ${t} ${n}.`), [`${t} ${n}`], n);
  for (const t of ["dr.", "Dr.", "mgr.", "Mgr."]) {
    assert.deepEqual(marks(`Oto ${t} Anna Malec.`), [`${t} Anna`]);
    assert.deepEqual(marks(`Oto ${t} inż. Nowak.`), [`${t} inż. Nowak`]);
  }
  for (const t of ["hab.", "inż.", "n. med.", "n. praw.", "hab. inż."]) assert.deepEqual(marks(`Oto dr. ${t} Anna Malec.`), [`dr. ${t} Anna`], t);
  found([["Oto dr. Kamil Nowak.", "dr. Kamil Nowak"]]);
  quiet(["Oto dr Nowak i mgr Kowalska.", "Wykład dr. Adama Kowalskiego.", "Wykład dr. Kamila Nowaka.", "Wykład dr. Aleksandra Malca.", "Rozmowa z dr. Kowalskim.",
    "Wykład dr. Paska.", "Rozmowa z dr. Nowakiem.", "Wykład dr. Bielika.", "Zebranie dr. Kowalskich.", "Wykład dr. Janickiego.", "Wykład dr. Mariana Malca."]);
});

test("sygnał działa we wszystkich trybach i gatunkach", () => {
  for (const mode of ["redakcja", "korekta", "audyt"])
    for (const genre of ["doc", "ui", "legal", "science"]) assert.deepEqual(marks("Umowa nr. 12.", mode, genre), ["nr."], `${mode} ${genre}`);
});

test("długie ciągi skrótów nie spowalniają skanu", () => {
  const start = performance.now();
  for (const text of ["dr. ".repeat(20000), "dr. " + "Nowa".repeat(20000), "dr. hab. ".repeat(9000), "umowa" + " ".repeat(60000) + "nr. 5", "maja" + " ".repeat(60000) + "br",
    "5" + " ".repeat(60000) + "tys zł", "Umowa nr ".repeat(8000), "," + " ".repeat(60000) + "ul Długa", "sp. ".repeat(20000)]) lint(text, "doc", "korekta");
  assert.ok(performance.now() - start < 3000);
});
