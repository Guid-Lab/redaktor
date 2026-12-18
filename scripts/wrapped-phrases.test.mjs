import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { compileGlossary } from "./glossary.mjs";

for (const [phrase, id, alternative] of [
  ["ma obowiązek", "MODALNOSC", "musi"],
  ["ma prawo", "MODALNOSC", "może"],
  ["mają obowiązek", "MODALNOSC", "muszą"],
  ["jest zobowiązana", "MODALNOSC", "musi"],
  ["daJe możliwość", "MODALNOSC", "umożliwia"],
  ["zobowiązuje się", "MODALNOSC"],
  ["zakazuje się", "MODALNOSC"],
  ["dopuszcza się", "MODALNOSC"],
  ["wymaga się", "MODALNOSC"],
  ["wymagane jest", "MODALNOSC"],
  ["jest wymagana", "MODALNOSC"],
  ["są wymagane", "MODALNOSC"],
  ["obowiązkowe są", "MODALNOSC"],
  ["jest obowiązkowy", "MODALNOSC"],
  ["być może", "MODALNOSC"],
  ["w razie", "WARUNEK", "w przypadku"],
  ["o ile", "WARUNEK", "jeśli"],
  ["z wyjątkiem", "WARUNEK", "oprócz"],
  ["pod warunkiem że", "WARUNEK", "jeśli"],
  ["chyba że", "WARUNEK"],
  ["tylko wtedy, gdy", "WARUNEK"],
  ["w miarę możliwości", "WARUNEK"],
  ["co najmniej", "GRANICA", "minimum"],
  ["co najwyżej", "GRANICA", "maksimum"],
  ["nie więcej niż", "GRANICA", "maksymalnie"],
  ["nie wcześniej niż", "GRANICA", "najwcześniej"],
  ["nie później niż", "GRANICA", "najpóźniej"],
  ["bez zbędnej zwłoki", "TERMIN", "niezwłocznie"],
  ["w dniu dzisiejszym", "TERMIN", "dziś"],
]) test("zachowanie zwrotu przy łamaniu wiersza " + phrase, () => {
  const full = value => "📎 Zapis " + value + ".";
  const words = phrase.split(" ");
  for (let i=1; i<words.length; i++) {
    const wrapped = words.slice(0,i).join(" ") + "\r\n  " + words.slice(i).join(" ");
    const a = full(phrase), b = full(wrapped);
    assert.deepEqual(audit(a,b).changes, []);
    assert.deepEqual(audit(b,a).changes, []);
    if (alternative) assert.deepEqual(audit(b,full(alternative)).changes, []);
    const r = audit(b,"📎 Zapis.");
    assert.deepEqual(r.changes.map(c=>c.id), [id]);
    assert.deepEqual(r.changes[0].before, {line:1, column:9, endLine:2, frag:wrapped.replace("\r","")});
    assert.ok(reportAudit(r).includes(phrase));
  }
});
for (const sep of ["\n\n","  \n","\\\n","\n- ","\n> ","\n# ","\n12) ","\n\t","\n   ","\n| "])
  test("granica bloków " + JSON.stringify(sep), () => {
    const a = "Spółka ma" + sep + "obowiązek zapłaty.";
    assert.ok(!audit(a,"Spółka.").changes.some(c=>c.id==="MODALNOSC"));
  });
for (const [a,b,id] of [
  ["Czytelnik ma\nprawo wycofać zgodę.", "Czytelnik wycofał zgodę.", "MODALNOSC"],
  ["Tu zakazuje\nsię postoju.", "Tu dopuszcza się postój.", "MODALNOSC"],
  ["W\nrazie awarii zadzwoń.", "Zadzwoń.", "WARUNEK"],
  ["Opłata wynosi nie\nmniej niż 4 zł.", "Opłata wynosi mniej niż 4 zł.", "GRANICA"],
  ["Limit to co\nnajwyżej 5 dni.", "Limit to co najmniej 5 dni.", "GRANICA"],
  ["Zwróć sprzęt bez zbędnej\nzwłoki.", "Zwróć sprzęt jutro.", "TERMIN"],
  ["Kurier nie ma\nobowiązku wejść.", "Kurier ma obowiązek wejść.", "NEGACJA"],
]) test("zmiana treści " + a.replace("\n"," "), () => {
  assert.ok(audit(a,b).changes.some(c=>c.id===id));
});
test("drugie może pozostaje widoczne", () => {
  const r = audit("Być\nmoże może zostać.", "Być może zostanie.");
  assert.deepEqual(r.changes.map(c=>c.id), ["MODALNOSC"]);
  assert.equal(r.changes[0].before.column, 6);
});

for (const [prefix,number,unit,other,id] of [
  ["📌 Koszt to ", "125", "zł", "EUR", "KWOTA"],
  ["Stawka wynosi ", "1 230,50", "PLN netto", "PLN brutto", "KWOTA"],
  ["Wpłać ", "2 tys.", "zł", "euro", "KWOTA"],
  ["Wartość ", "12 zł", "brutto", "netto", "KWOTA"],
  ["Zostaw ", "5", "metrów", "centymetrów", "MIARA"],
  ["Odczekaj ", "dwa", "dni", "tygodnie", "MIARA"],
  ["Termin to ", "7 dni", "roboczych", "kalendarzowych", "MIARA"],
  ["Zasilanie przez ", "12", "godzin", "minut", "MIARA"],
  ["Rozmiar to ", "24", "GB", "MB", "MIARA"],
  ["Wzrost o ", "7", "%", "‰", "PROCENT"],
]) test("wartość z jednostką " + number + " " + unit, () => {
  const full = prefix + number + " " + unit + ".";
  const wrapped = prefix + number + "\n " + unit + ".";
  assert.deepEqual(audit(full,wrapped).changes,[]);
  const r = audit(wrapped,prefix + number + "\n " + other + ".");
  assert.deepEqual(r.changes.map(c=>c.id),[id]);
  assert.deepEqual(r.changes[0].before,{line:1,column:[...prefix].length+1,endLine:2,frag:number+"\n "+unit});
});
test("złamanie ceny w cenniku z dwiema etykietami", () => {
  const a = "A kosztuje 20\nzł, B 30 zł.";
  const b = "A kosztuje 30\nzł, B 20 zł.";
  const r = audit(a,b);
  assert.deepEqual(r.changes.map(c=>c.id),["CENA-POZYCJI","CENA-POZYCJI"]);
  assert.equal(r.changes[0].before.frag,"A kosztuje 20\nzł");
  assert.equal(r.changes[0].before.endLine,2);
});
for (const [left,right] of [
  ["Liczba 5", "000 zł"], ["Kwota 9", "złotnik"], ["Numer art. 5", "dni"],
  ["Numer A125", "zł"], ["Nazwa 10", "GB_pl"], ["Tekst 5", "minuta2"],
]) test("granica liczb " + left + " / " + right, () => {
  const r = audit(left+"\n"+right, "Tekst.");
  assert.ok(!r.changes.some(c=>c.before?.endLine));
});
test("pełna nazwa waluty w następnym wierszu należy do kwoty", () => {
  const r = audit("Kwota 9\nzłotych.", "Kwota 8 zł.");
  assert.deepEqual(r.changes.map(c=>c.id),["KWOTA"]);
  assert.equal(r.changes[0].before.endLine,2);
  assert.deepEqual(audit("Kwota 9\nzłotych.", "Kwota 9 zł.").changes,[]);
});
test("nie mniej niż nie wyznacza podmiotu przeczenia",()=>{
  const text = "Opłata wynosi nie mniej niż 4 zł.";
  assert.deepEqual(audit(text,text.replace("Opłata ","Opłata\n")).changes,[]);
});

for (const text of [
  "Kara wynosi nie mniej niż 50 zł.", "Odpowiedź nie później niż jutro.",
  "Firma ma obowiązek naprawy.", "W razie awarii wydaj bilet.",
  "Bez zbędnej zwłoki.", "W dniu dzisiejszym.",
  "Sąd jest zobowiązany sprawdzić dane.", "Zadzwoń, chyba że jest późno.",
]) test("dodatkowy odstęp w wyrażeniu " + text, () => {
  assert.deepEqual(audit(text,text.replaceAll(" ","  ")).changes,[]);
});
for (const text of [
  "Bilet kosztuje od 5 zł do 10 zł.", "Termin to od 2 do 4 dni.",
  "Wystawa trwa od 1 maja do 1 czerwca.", "Ferie kończą się 18 lutego 2027.",
]) test("złamania w zakresie lub dacie " + text, () => {
  for (const {index} of text.matchAll(/ /gu)) {
    const other = text.slice(0,index) + "\n" + text.slice(index+1);
    assert.deepEqual(audit(text,other).changes,[],other);
  }
});
test("zmiana dnia lub miesiąca przy podziale daty", () => {
  const a = "Wyjazd 18\nlutego 2027.";
  for (const b of ["Wyjazd 16 lutego 2027.", "Wyjazd 18 marca\n2027."]) {
    const r = audit(a,b);
    assert.deepEqual(r.changes.map(c=>c.id),["DATA"]);
    assert.equal(r.changes[0].before.frag,"18\nlutego 2027");
  }
});
test("zmiana granicy nie usuwa wartości", () => {
  const r = audit("Limit od\n8 do 12 dni.","Limit do\n9 do 12 dni.");
  assert.deepEqual(r.changes.map(c=>c.id),["GRANICA","LICZBA"]);
});
test("sam myślnik nie jest liczbą, znak przed liczbą należy do zapisu",()=>{
  for (const mark of ["-","−","+"]) {
    assert.ok(!audit("Od "+mark+" szkoły.", "Ze szkoły.").changes.some(c=>c.id==="GRANICA"));
    const r = audit("Od\n"+mark+"4 stopni.", "Do "+mark+"4 stopni.");
    assert.deepEqual(r.changes.map(c=>c.id),["GRANICA"]);
  }
});
test("kolejne złamania w osobnych wyrażeniach i maska po kwocie",()=>{
  const text="📚 Koszt 2 zł netto i 4 zł brutto. Zobacz `plik`.";
  assert.deepEqual(audit(text,text.replaceAll("zł ","zł\n")).changes,[]);
});

for (const [a,b] of [
  ["Wymagany jest podpis opiekuna.", "Opiekun podpisał formularz."],
  ["Zgoda jest wymagana.", "Zgodę uzyskano."],
  ["Wymagane są opinie.", "Opinie zebrano."],
  ["Wymagane jest dołączenie kopii decyzji.", "Dołączono kopię decyzji."],
  ["Podanie kodu jest obowiązkowe.", "Podano kod."],
  ["Zebrania są obowiązkowe.", "Zebrania są dobrowolne."],
  ["Obowiązkowa jest obecność.", "Obecność jest zalecana."],
  ["Wymagane jest opłacenie składki.", "Można opłacić składkę."],
]) test("obowiązek a wykonanie lub możliwość " + a, () => {
  for (const [x,y] of [[a,b],[b,a]]) {
    assert.equal(audit(x,y).changes.filter(c=>c.id==="MODALNOSC").length,1);
  }
});
for (const text of [
  "Skompletuj wymagane dokumenty.", "Wymagane pola oznaczono kolorem.",
  "Jest wymagającą osobą.", "Wymagane_jest pole.", "Projekt jest wymagający.",
  "„Wymagane jest potwierdzenie”.", "`zgoda jest wymagana`", "Jest obowiązkowym przedmiotem.",
  "Wymagane\n\njest zdjęcie.", "Wymagane  \njest zdjęcie.", "Wymagane\n- jest zdjęcie.",
]) test("bez orzeczenia o wymogu " + text, () => {
  assert.ok(!audit(text,"Tekst.").changes.some(c=>c.id==="MODALNOSC"));
});

for (const [a,b] of [
  ["Wymagane jest dołączenie kopii decyzji.", "Trzeba dołączyć kopię decyzji."],
  ["Wymagane\n  jest opłacenie składki.", "Trzeba opłacić składkę."],
  ["Złożenie zgłoszenia jest wymagane.", "Trzeba złożyć zgłoszenie."],
  ["Podanie kodu jest obowiązkowe.", "Trzeba podać kod."],
  ["Wymaga się usunięcia kopii raportu.", "Trzeba usunąć kopię raportu."],
  ["Wymaga się dołączenia kopii decyzji.", "Trzeba dołączyć kopię decyzji."],
  ["Wymaga się opłacenia składki.", "Trzeba opłacić składkę."],
  ["Wymaga się podania adresu.", "Trzeba podać adres."],
  ["Wymagana jest zgoda rodziców.", "Zgoda rodziców jest wymagana."],
  ["Wymagane są opinie.", "Opinie są obowiązkowe."],
  ["Wymagane jest podpisanie protokołu.", "Trzeba podpisać protokół."],
  ["Należy podpisać protokół.", "Trzeba podpisać protokół."],
  ["Wymaga się złożenia wniosku.", "Należy złożyć wniosek."],
  ["Należy podpisać umowę.", "Trzeba umowę podpisać."],
]) test("możliwa parafraza tego samego wymogu " + a, () => {
  for (const [x,y] of [[a,b],[b,a]]) {
    const r = audit(x,y);
    assert.deepEqual(r.changes,[]);
    assert.deepEqual(r.paraphrases.map(c=>c.id),["MODALNOSC"]);
  }
});
for (const [a,b] of [
  ["Wymagane jest dołączenie kopii decyzji.", "Trzeba dołączyć kopię raportu."],
  ["Wymagane jest dołączenie kopii decyzji.", "Trzeba usunąć kopię decyzji."],
  ["Wymaga się złożenia wniosku.", "Trzeba wycofać wniosek."],
  ["Nie jest wymagane opłacenie składki.", "Trzeba opłacić składkę."],
  ["Wymagane jest dołączenie kopii decyzji?", "Trzeba dołączyć kopię decyzji."],
  ["Zgoda jest wymagana.", "Wymagana jest opinia."],
  ["Wymagane są opinie.", "Opinia jest wymagana."],
  ["Obowiązkowe jest podanie kodu.", "Trzeba podać kod i adres."],
  ["Wymagane jest podanie kodu.", "Nie trzeba podać kodu."],
  ["Wymagane jest opłacenie składki.", "Trzeba opłacić wpisowe."],
  ["Wymagane jest złożenie wniosku.", "Można złożyć wniosek."],
  ["Trzeba dołączyć kopię decyzji.", "Trzeba dołączyć kopię protokołu."],
  ["Wymagane jest złożenie wniosku.", "Wymagane jest wycofanie wniosku."],
  ["Należy dołączyć kopię decyzji.", "Należy dołączyć kopię raportu."],
  ["Trzeba podpisać umowę.", "Należy podpisać aneks."],
  ["Wymagane jest złożenie wniosku.", "Należy wycofać wniosek."],
  ["Należy złożyć wniosek.", "Można złożyć wniosek."],
]) test("inna treść lub siła wymogu " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) {
    const r = audit(x,y);
    assert.ok(r.changes.some(c=>["MODALNOSC","TRESC-WYMOGU"].includes(c.id)));
    // Ta sama siła wymogu może być parafrazą tylko wtedy, gdy zmianę treści zgłasza TRESC-WYMOGU.
    if (r.paraphrases.some(c=>c.id==="MODALNOSC")) assert.ok(r.changes.some(c=>c.id==="TRESC-WYMOGU"));
  }
});

for (const x of [
  "Trzeba dołączyć kopię decyzji.", "Wymagane jest dołączenie kopii decyzji.",
  "Dołączenie kopii decyzji jest wymagane.",
]) test("zmiana dokumentu przy podziale wymogu " + x, () => {
  for (const m of x.matchAll(/ /gu)) {
    const split = x.slice(0,m.index) + "\n  " + x.slice(m.index+1);
    const changed = split.replace("decyzji","pisma");
    assert.deepEqual(audit(x, split).changes, []);
    assert.deepEqual(audit("Trzeba dołączyć kopię decyzji.",split).changes, []);
    const r = audit(x,changed);
    assert.deepEqual(r.changes.map(c=>c.id),["TRESC-WYMOGU"]);
    assert.deepEqual(r.changes[0].after,{line:1, column:1, endLine:2, frag:changed});
  }
});
for (const [a,b] of [
  ["Trzeba złożyć wniosek.", "Trzeba wniosek złożyć."],
  ["Trzeba podać nazwisko.", "Trzeba wpisać nazwisko."],
  ["Trzeba dołączyć kopię decyzji.", "Trzeba kopię decyzji dołączyć."],
  ["Trzeba podać adres.", "Trzeba podać adres. Trzeba podać kod."],
  ["Trzeba dołączyć kopię decyzji.", "Trzeba dołączyć\n\nkopię pisma."],
  ["Trzeba dołączyć kopię decyzji.", "Trzeba dołączyć  \nkopię pisma."],
  ["Trzeba dołączyć kopię decyzji.", "Trzeba dołączyć\n- kopię pisma."],
  ["Trzeba dołączyć kopię decyzji.", "Trzeba dołączyć\n# Kopię pisma."],
  ["Trzeba dołączyć kopię decyzji.", "Trzeba dołączyć\n`kopię pisma`."],
]) test("bez podmiany przy niepewnej składni " + b, () => {
  assert.ok(!audit(a,b).changes.some(c=>c.id==="TRESC-WYMOGU"));
});

// Ten sam obowiązek osoby lub roli z innym przedmiotem albo czynnością.
for (const [a,b] of [
  ["Klient musi podpisać umowę.", "Klient musi podpisać aneks."],
  ["Musisz podpisać umowę.", "Musisz podpisać aneks."],
  ["Klient ma obowiązek podpisać umowę.", "Klient musi podpisać aneks."],
  ["Musisz podpisać umowę.", "Trzeba podpisać aneks."],
  ["Masz obowiązek podpisać umowę.", "Należy podpisać aneks."],
  ["Klientka jest zobowiązana podpisać umowę.", "Klientka musi podpisać aneks."],
  ["Musimy złożyć wniosek.", "Musimy wycofać wniosek."],
  ["Najemcy muszą opłacić składkę.", "Najemcy muszą opłacić czynsz."],
]) test("treść obowiązku " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) {
    const r = audit(x,y);
    assert.deepEqual(r.changes.map(c=>c.id),["TRESC-WYMOGU"]);
  }
});
for (const [a,b] of [
  ["Klient musi podpisać umowę.", "Klient musi umowę podpisać."],
  ["Klient musi podpisać umowę.", "Klient ma obowiązek podpisać umowę."],
  ["Musisz podpisać umowę.", "Trzeba podpisać umowę."],
  ["Klientka jest zobowiązana podpisać umowę.", "Klientka musi podpisać umowę."],
  ["Umowę musi podpisać klient.", "Klient musi podpisać umowę."],
]) test("bez alarmu treści obowiązku " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
// Podmiot do czterech słów: „każdy klient banku”, „członek zarządu spółki”. Warunek w podmiocie wyłącza porównanie.
for (const [a,b] of [
  ["Każdy klient banku musi złożyć wniosek.", "Każdy klient banku ma obowiązek złożyć skargę."],
  ["Najemca lokalu mieszkalnego musi opłacić czynsz.", "Najemca lokalu mieszkalnego ma obowiązek opłacić fakturę."],
  ["Każdy klient banku może złożyć wniosek.", "Każdy klient banku ma prawo złożyć skargę."],
  ["Każdy klient banku musi podpisać umowę.", "Każdy klient banku musi podpisać aneks."],
  ["Członek zarządu spółki musi podpisać umowę.", "Członek zarządu spółki jest zobowiązany podpisać aneks."],
]) test("treść obowiązku z dłuższym podmiotem " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
for (const [a,b] of [
  ["Każdy klient banku musi złożyć wniosek.", "Każdy klient banku ma obowiązek złożyć wniosek."],
  ["Najemca lokalu mieszkalnego musi opłacić czynsz.", "Najemca lokalu mieszkalnego musi czynsz opłacić."],
  ["Opiekun prawny dziecka może wycofać zgodę.", "Opiekun prawny dziecka ma prawo wycofać zgodę."],
  ["Kiedy trzeba klient musi podpisać umowę.", "Kiedy trzeba klient musi podpisać aneks."],
  ["Jeżeli trzeba klient musi podpisać umowę.", "Jeżeli trzeba klient musi podpisać aneks."],
  ["Każdy członek zarządu tej spółki musi podpisać umowę.", "Każdy członek zarządu tej spółki musi podpisać aneks."],
]) test("bez alarmu treści obowiązku z dłuższym podmiotem " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
// Kilka zdań w jednym wierszu: treść wymogu bierzemy ze zdania ze słowem wymogu.
for (const [a,b] of [
  ["Witamy. Klient musi złożyć wniosek.", "Witamy. Klient ma obowiązek złożyć skargę."],
  ["Przeczytaj regulamin. Trzeba podpisać umowę.", "Przeczytaj regulamin. Należy podpisać aneks."],
  ["Trzeba podpisać umowę. Potem wyślij ją.", "Należy podpisać aneks. Potem wyślij ją."],
  ["Trzeba podpisać umowę. Należy złożyć wniosek.", "Należy podpisać umowę. Trzeba złożyć skargę."],
  ["Możesz podpisać umowę. Dziękujemy.", "Można podpisać aneks. Dziękujemy."],
  ["Uwaga! Trzeba podpisać umowę.", "Uwaga! Należy podpisać aneks."],
  ["Czy trzeba? Trzeba podpisać umowę.", "Czy trzeba? Należy podpisać aneks."],
  ["Witamy. Podpisz umowę.", "Witamy. Trzeba podpisać aneks."],
  ["Podpisz umowę. Dziękujemy.", "Należy podpisać aneks. Dziękujemy."],
  ["Dzień dobry. Każdy klient banku musi złożyć wniosek.", "Dzień dobry. Każdy klient banku ma obowiązek złożyć skargę."],
]) test("treść wymogu w jednym z kilku zdań " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) {
    const c = audit(x,y).changes.find(c=>c.id==="TRESC-WYMOGU");
    assert.ok(c);
    for (const side of [c.before, c.after]) {
      assert.ok(!/[.!?] \p{Lu}/u.test(side.frag), side.frag);
      assert.equal([...x].slice(side.column - 1).join("").startsWith(side.frag.slice(0, 6)) || [...y].slice(side.column - 1).join("").startsWith(side.frag.slice(0, 6)), true);
    }
  }
});
for (const [a,b] of [
  ["Witamy. Klient musi złożyć wniosek.", "Witamy. Klient ma obowiązek złożyć wniosek."],
  ["Trzeba podpisać umowę. Potem wyślij ją.", "Należy podpisać umowę. Potem wyślij ją."],
  ["Trzeba podpisać umowę. Należy złożyć wniosek.", "Należy podpisać umowę. Trzeba złożyć wniosek."],
  ["Możesz podpisać umowę. Dziękujemy.", "Można podpisać umowę. Dziękujemy."],
  ["Uwaga! Trzeba podpisać umowę.", "Uwaga! Należy podpisać umowę."],
  ["Witamy. Podpisz umowę.", "Witamy. Trzeba podpisać umowę."],
  ["Podpisz umowę. Dziękujemy.", "Należy podpisać umowę. Dziękujemy."],
]) test("bez alarmu treści wymogu w jednym z kilku zdań " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
// „Jest zobowiązany do złożenia wniosku” i „ma obowiązek złożenia wniosku” to „musi złożyć wniosek”.
for (const [a,b] of [
  ["Klient jest zobowiązany do złożenia wniosku.", "Klient musi złożyć skargę."],
  ["Klient ma obowiązek złożenia wniosku.", "Klient musi złożyć skargę."],
  ["Klient jest zobowiązany do podpisania umowy.", "Klient ma obowiązek podpisać aneks."],
  ["Klient jest zobowiązany do dołączenia kopii decyzji.", "Klient musi dołączyć kopię raportu."],
  ["Klientka jest zobowiązana do podania adresu.", "Klientka musi podać kod."],
  ["Klient ma obowiązek opłacenia składki.", "Klient jest zobowiązany do opłacenia faktury."],
  ["Wykonawca jest zobowiązany do usunięcia pisma.", "Wykonawca musi usunąć raport."],
]) test("treść obowiązku z rzeczownikiem czynności " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
for (const [a,b] of [
  ["Klient jest zobowiązany do złożenia wniosku.", "Klient musi złożyć wniosek."],
  ["Klient ma obowiązek złożenia wniosku.", "Klient musi złożyć wniosek."],
  ["Klient jest zobowiązany do dołączenia kopii decyzji.", "Klient musi dołączyć kopię decyzji."],
  ["Klient ma obowiązek opłacenia składki.", "Klient jest zobowiązany opłacić składkę."],
  ["Klient jest zobowiązany do zapłaty.", "Klient musi zapłacić."],
  ["Klient jest zobowiązany do złożenia wniosku i skargi.", "Klient musi złożyć wniosek i skargę."],
  ["Klient jest zobowiązany do wyrażenia zgody.", "Klient musi wyrazić zgodę."],
]) test("bez alarmu treści obowiązku z rzeczownikiem czynności " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
for (const [a,b] of [
  ["Podpisz umowę.", "Trzeba podpisać aneks."],
  ["Dołącz kopię decyzji.", "Należy dołączyć kopię raportu."],
  ["Musisz podpisać umowę.", "Podpisz aneks."],
  ["Podpiszcie umowę.", "Musicie podpisać aneks."],
]) test("treść polecenia " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) {
    const r = audit(x,y);
    assert.deepEqual(r.changes.map(c=>c.id),["TRESC-WYMOGU"]);
  }
});
// Inna czynność nie daje parafrazy „trzeba”, więc obok `MODALNOSC` widać też zmianę treści.
test("treść polecenia przy innej czynności", () => {
  for (const [x,y] of [["Złóż wniosek.", "Trzeba wycofać wniosek."], ["Trzeba wycofać wniosek.", "Złóż wniosek."]])
    assert.deepEqual(audit(x,y).changes.map(c=>c.id).sort(),["MODALNOSC","TRESC-WYMOGU"]);
});
// Między dwoma poleceniami zmienione słowo wskazuje lista słów, bez alarmu.
for (const [a,b,one,two] of [
  ["Podpisz umowę.", "Podpisz aneks.", "umowę", "aneks"],
  ["Złóż wniosek.", "Wycofaj wniosek.", "Złóż", "Wycofaj"],
  ["Usuń kod.", "Usuń adres.", "kod", "adres"],
]) test("polecenie do polecenia " + a + " → " + b, () => {
  const r = audit(a,b);
  assert.deepEqual(r.changes, []);
  assert.deepEqual((r.words??[]).map(w=>[w.before.frag,w.after.frag]), [[one,two]]);
});
for (const [a,b] of [
  ["Podpisz umowę.", "Trzeba podpisać umowę."],
  ["Złóż wniosek.", "Należy złożyć wniosek."],
  ["Podpisz umowę.", "Umowę podpisz."],
  ["Podpisz umowę.", "Musisz podpisać umowę."],
  ["Podpisz umowę.\nPodaj adres.", "Podaj adres.\nPodpisz umowę."],
]) test("bez alarmu treści polecenia " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
test("kilka wymogów łączy się według czynności", () => {
  const r = audit("Trzeba złożyć wniosek.\nPodaj adres.\n", "Trzeba złożyć raport.\nTrzeba podać kod.\n");
  assert.deepEqual(r.changes.map(c=>[c.id,c.before.frag,c.after.frag]), [
    ["TRESC-WYMOGU","Trzeba złożyć wniosek.","Trzeba złożyć raport."],
    ["TRESC-WYMOGU","Podaj adres.","Trzeba podać kod."],
  ]);
});
// Znacznik punktu listy nie zasłania treści wymogu.
for (const [a,b,before] of [
  ["- Trzeba podpisać umowę.", "- Należy podpisać aneks.", "Trzeba podpisać umowę."],
  ["1. Trzeba podpisać umowę.", "1. Należy podpisać aneks.", "Trzeba podpisać umowę."],
  ["* Musisz podpisać umowę.", "* Trzeba podpisać aneks.", "Musisz podpisać umowę."],
  ["1) Podpisz umowę.", "1) Trzeba podpisać aneks.", "Podpisz umowę."],
  ["a) Należy złożyć wniosek.", "a) Złóż skargę.", "Należy złożyć wniosek."],
  ["• Wymagane jest podanie adresu.", "• Trzeba podać kod.", "Wymagane jest podanie adresu."],
]) test("treść wymogu w punkcie listy " + a + " → " + b, () => {
  const r = audit(a,b);
  assert.deepEqual(r.changes.map(c=>[c.id,c.before.frag,c.before.column]), [["TRESC-WYMOGU",before,a.indexOf(before)+1]]);
  assert.deepEqual(audit(b,a).changes.map(c=>c.id), ["TRESC-WYMOGU"]);
});
for (const [a,b] of [
  ["- Podpisz umowę.", "- Trzeba podpisać umowę."],
  ["1. Należy złożyć wniosek.", "1. Złóż wniosek."],
  ["* Musisz podpisać umowę.", "* Trzeba podpisać umowę."],
  ["- Wymagane jest podanie adresu.", "- Trzeba podać adres."],
  ["a) Trzeba złożyć wniosek.", "b) Należy złożyć wniosek."],
]) test("bez alarmu treści wymogu w punkcie listy " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
test("treść wymogu w zawiniętym punkcie listy", () => {
  for (const [a,b] of [["- Trzeba podpisać\n  umowę.\n", "- Należy podpisać\n  aneks.\n"], ["1. Podpisz\n   umowę.\n", "1. Trzeba podpisać\n   aneks.\n"]])
    for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id), ["TRESC-WYMOGU"]);
  assert.ok(!audit("- Podpisz\n  umowę.\n", "- Trzeba podpisać\n  umowę.\n").changes.some(c=>c.id==="TRESC-WYMOGU"));
});
// Treść pozwolenia: „możesz”, „można”, „wolno” i „masz prawo” bez podmiotu, „może” i „ma prawo” z podmiotem.
for (const [a,b] of [
  ["Możesz podpisać umowę.", "Można podpisać aneks."],
  ["Wolno złożyć wniosek.", "Można złożyć skargę."],
  ["Masz prawo podpisać umowę.", "Możesz podpisać aneks."],
  ["Możecie podać adres.", "Macie prawo podać kod."],
  ["Klient może podpisać umowę.", "Klient ma prawo podpisać aneks."],
  ["Klienci mogą złożyć wniosek.", "Klienci mają prawo wycofać wniosek."],
  ["- Możesz podpisać umowę.", "- Można podpisać aneks."],
]) test("treść pozwolenia " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id), ["TRESC-WYMOGU"]);
});
for (const [a,b] of [
  ["Możesz podpisać umowę.", "Można podpisać umowę."],
  ["Wolno złożyć wniosek.", "Można złożyć wniosek."],
  ["Klient może podpisać umowę.", "Klient ma prawo podpisać umowę."],
  ["Masz prawo wycofać wniosek.", "Możesz wycofać wniosek."],
  ["Można podpisać umowę.", "Umowę można podpisać."],
  ["Możesz podpisać umowę i aneks.", "Można podpisać umowę i aneks."],
]) test("bez alarmu treści pozwolenia " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
// Inna czynność nie daje parafrazy słowa pozwolenia, więc obok `MODALNOSC` widać też zmianę treści.
test("treść pozwolenia przy innej czynności", () => {
  for (const [x,y] of [["Wolno złożyć wniosek.", "Można wycofać wniosek."], ["Można wycofać wniosek.", "Wolno złożyć wniosek."]])
    assert.deepEqual(audit(x,y).changes.map(c=>c.id).sort(), ["MODALNOSC","TRESC-WYMOGU"]);
});
// To samo słowo pozwolenia: zmienione słowo wskazuje lista słów, bez alarmu.
for (const [a,b,one,two] of [
  ["Można podpisać umowę.", "Można podpisać aneks.", "umowę", "aneks"],
  ["Klient może złożyć wniosek.", "Klient może wycofać wniosek.", "złożyć", "wycofać"],
]) test("pozwolenie do pozwolenia " + a + " → " + b, () => {
  const r = audit(a,b);
  assert.deepEqual(r.changes, []);
  assert.deepEqual((r.words??[]).map(w=>[w.before.frag,w.after.frag]), [[one,two]]);
});
test("bez alarmu dłuższej treści pozwolenia", () => {
  for (const [x,y] of [["Możesz wycofać zgodę w każdym momencie.", "Można wycofać zgodę w dowolnym momencie."], ["Możesz wycofać zgodę w każdym momencie.", "Możesz wycofać zgodę w dowolnym momencie."]])
    assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
// Pozwolenie i wymóg mają różne konteksty: zmianę siły zgłasza `MODALNOSC`, bez drugiego alarmu.
test("pozwolenie do wymogu", () => {
  assert.deepEqual(audit("Można podpisać umowę.", "Trzeba podpisać aneks.").changes.map(c=>c.id), ["MODALNOSC"]);
  assert.deepEqual(audit("Klient może podpisać umowę.", "Klient musi podpisać aneks.").changes.map(c=>c.id), ["MODALNOSC"]);
});
// Czynność spoza ośmiu operacji: przy tym samym bezokoliczniku i innym słowie wymogu treść też się porównuje.
for (const [a,b] of [
  ["Trzeba wypełnić wniosek.", "Należy wypełnić skargę."],
  ["Musisz wypełnić wniosek.", "Należy wypełnić skargę."],
  ["Klient musi wypełnić wniosek.", "Klient ma obowiązek wypełnić skargę."],
  ["Możesz wyłączyć telefon.", "Można wyłączyć komputer."],
  ["Należy wyłączyć telefon podczas seansu.", "Trzeba wyłączyć telefon po seansie."],
]) test("treść innej czynności " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
for (const [a,b] of [
  ["Trzeba wypełnić wniosek.", "Należy wypełnić wniosek."],
  ["Musisz wyłączyć telefon.", "Trzeba wyłączyć telefon."],
  ["Trzeba wypełnić wniosek.", "Należy uzupełnić wniosek."],
]) test("bez alarmu treści innej czynności " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
// Dodany lub usunięty przedmiot („umowę” → „umowę i aneks”) zmienia zakres wymogu. Lista słów go nie pokaże, więc alarm daje `TRESC-WYMOGU`.
for (const [a,b] of [
  ["Trzeba podpisać umowę.", "Trzeba podpisać umowę i aneks."],
  ["Podpisz umowę.", "Podpisz umowę i aneks."],
  ["Klient musi podpisać umowę.", "Klient musi podpisać umowę i aneks."],
  ["Możesz podpisać umowę.", "Możesz podpisać umowę i aneks."],
  ["Trzeba wypełnić wniosek.", "Trzeba wypełnić wniosek oraz ankietę."],
  ["Trzeba podpisać umowę.", "Należy podpisać umowę i aneks."],
  ["Trzeba podpisać umowę i aneks.", "Trzeba podpisać umowę i protokół."],
]) test("zakres treści wymogu " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
for (const [a,b] of [
  ["Trzeba podpisać umowę i aneks.", "Należy podpisać aneks oraz umowę."],
  ["Podpisz umowę i aneks.", "Trzeba podpisać umowę i aneks."],
  ["Klient musi podpisać umowę i aneks.", "Klient ma obowiązek podpisać umowę oraz aneks."],
  ["Możesz podpisać umowę i aneks.", "Można podpisać umowę i aneks."],
]) test("bez alarmu zakresu treści wymogu " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
// „Umowę lub aneks” to wybór. Dodana lub usunięta możliwość zmienia wymóg tak samo jak dodany przedmiot.
for (const [a,b] of [
  ["Trzeba podpisać umowę lub aneks.", "Trzeba podpisać umowę."],
  ["Należy złożyć wniosek albo skargę.", "Należy złożyć wniosek."],
  ["Podaj adres lub telefon.", "Podaj adres."],
  ["Musisz złożyć wniosek lub skargę.", "Musisz złożyć skargę."],
  ["Klient musi opłacić fakturę lub zaliczkę.", "Klient musi opłacić fakturę."],
  ["Można złożyć wniosek lub skargę.", "Można złożyć wniosek."],
  ["Klient może podpisać umowę lub aneks.", "Klient może podpisać umowę."],
  ["Trzeba podpisać umowę lub aneks.", "Trzeba podpisać umowę lub protokół."],
]) test("zakres wyboru w treści wymogu " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
for (const [a,b] of [
  ["Trzeba podpisać umowę lub aneks.", "Trzeba podpisać aneks lub umowę."],
  ["Należy złożyć wniosek albo skargę.", "Należy złożyć skargę albo wniosek."],
  ["Musisz złożyć wniosek lub skargę.", "Trzeba złożyć wniosek lub skargę."],
  ["Podpisz umowę lub aneks.", "Trzeba podpisać umowę lub aneks."],
  ["Klient może podpisać umowę lub aneks.", "Klient ma prawo podpisać umowę lub aneks."],
  ["Usuń konto lub dane.", "Usuń dane lub konto."],
]) test("bez alarmu zakresu wyboru w treści wymogu " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
// „Złożyć wniosek i podać adres”: kilka znanych czynności. Dodana lub usunięta czynność zmienia wymóg, kolejność nie.
for (const [a,b] of [
  ["Trzeba złożyć wniosek i podać adres.", "Trzeba złożyć wniosek."],
  ["Należy podpisać umowę oraz opłacić fakturę.", "Należy podpisać umowę."],
  ["Złóż wniosek i podaj adres.", "Złóż wniosek."],
  ["Klient musi złożyć wniosek i podać adres.", "Klient musi złożyć wniosek."],
  ["Musisz podpisać umowę i dołączyć zdjęcie.", "Musisz dołączyć zdjęcie."],
  ["Trzeba złożyć wniosek lub podać adres.", "Trzeba złożyć wniosek."],
  ["Trzeba złożyć wniosek i podać adres.", "Trzeba złożyć wniosek i podać kod."],
  ["Złóż wniosek.", "Złóż wniosek i opłać go."],
]) test("kilka czynności w treści wymogu " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
for (const [a,b] of [
  ["Trzeba złożyć wniosek i podać adres.", "Należy podać adres i złożyć wniosek."],
  ["Złóż wniosek i podaj adres.", "Podaj adres i złóż wniosek."],
  ["Złóż wniosek i podaj adres.", "Trzeba złożyć wniosek i podać adres."],
  ["Klient musi złożyć wniosek i podać adres.", "Klient ma obowiązek złożyć wniosek i podać adres."],
  ["Musisz podpisać umowę i dołączyć zdjęcie.", "Trzeba podpisać umowę i dołączyć zdjęcie."],
  ["Trzeba złożyć wniosek lub podać adres.", "Trzeba podać adres lub złożyć wniosek."],
  ["Usuń konto i wycofaj zgodę.", "Należy usunąć konto i wycofać zgodę."],
]) test("bez alarmu kilku czynności w treści wymogu " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
// Czynność spoza znanych w liście czynności: takiej treści nie dzielimy.
test("bez alarmu nieznanej czynności w liście czynności", () => {
  for (const [x,y] of [["Trzeba wypełnić wniosek i podać adres.", "Trzeba wypełnić wniosek."], ["Trzeba złożyć wniosek i wypełnić formularz.", "Trzeba złożyć wniosek."]])
    for (const [a,b] of [[x,y],[y,x]]) assert.ok(!audit(a,b).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
// Przedmiot bez czynności należy do poprzedniej czynności: „złożyć wniosek i skargę” to złożyć wniosek i złożyć skargę.
for (const [a,b] of [
  ["Trzeba złożyć wniosek i skargę oraz podać adres.", "Trzeba złożyć wniosek oraz podać adres."],
  ["Trzeba złożyć wniosek i skargę oraz podać adres.", "Trzeba złożyć wniosek."],
  ["Należy podpisać umowę i aneks oraz opłacić fakturę.", "Należy podpisać umowę oraz opłacić fakturę."],
  ["Klient musi złożyć wniosek i skargę oraz podać adres.", "Klient musi złożyć wniosek oraz podać adres."],
  ["Złóż wniosek i skargę oraz podaj adres.", "Złóż wniosek oraz podaj adres."],
  ["Trzeba złożyć wniosek oraz podać adres i telefon.", "Trzeba złożyć wniosek oraz podać adres."],
]) test("przedmiot bez czynności w liście czynności " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
for (const [a,b] of [
  ["Trzeba podpisać umowę i aneks.", "Trzeba podpisać umowę i podpisać aneks."],
  ["Trzeba złożyć wniosek i skargę oraz podać adres.", "Trzeba podać adres oraz złożyć wniosek i skargę."],
  ["Trzeba złożyć wniosek i skargę oraz podać adres.", "Trzeba złożyć wniosek oraz złożyć skargę i podać adres."],
  ["Klient musi podpisać umowę i aneks.", "Klient ma obowiązek podpisać umowę i podpisać aneks."],
  ["Złóż wniosek i skargę oraz podaj adres.", "Trzeba podać adres oraz złożyć skargę i wniosek."],
]) test("bez alarmu przedmiotu bez czynności " + a + " → " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
// Sam spójnik („i” → „lub”) pokazuje SPOJNIK, bez drugiego alarmu. „I” razem z „lub” w jednej liście nie jest porównywane.
test("spójnik w treści wymogu bez drugiego alarmu", () => {
  for (const [x,y] of [["Trzeba podpisać umowę i aneks.", "Trzeba podpisać umowę lub aneks."], ["Trzeba podpisać umowę lub aneks.", "Trzeba podpisać umowę i aneks."]])
    assert.deepEqual(audit(x,y).changes.map(c=>c.id), ["SPOJNIK"]);
  for (const [x,y] of [["Trzeba podpisać umowę i aneks lub protokół.", "Trzeba podpisać umowę."], ["Trzeba podpisać umowę.", "Trzeba podpisać umowę i aneks lub protokół."]])
    assert.ok(!audit(x,y).changes.some(c=>c.id==="TRESC-WYMOGU"));
});
// To samo słowo wymogu: zmienione słowo wskazuje lista słów. Inny czasownik zostaje parafrazą słowa wymogu.
test("inna czynność przy tym samym słowie wymogu", () => {
  for (const [a,b] of [["Trzeba wypełnić wniosek.", "Trzeba wypełnić skargę."], ["Klient musi wypełnić wniosek.", "Klient musi wypełnić skargę."]]) {
    const r = audit(a,b);
    assert.deepEqual(r.changes, []);
    assert.deepEqual((r.words??[]).map(w=>[w.before.frag,w.after.frag]), [["wniosek","skargę"]]);
  }
  assert.deepEqual(audit("Trzeba wypełnić wniosek.", "Należy uzupełnić wniosek.").changes, []);
});
test("polecenie do polecenia w punkcie listy", () => {
  const r = audit("- Podpisz umowę.", "- Podpisz aneks.");
  assert.deepEqual(r.changes, []);
  assert.deepEqual((r.words??[]).map(w=>[w.before.frag,w.after.frag]), [["umowę","aneks"]]);
});

for (const lead of ["o", "o godz.", "o godzinie", "od godziny", "O"]) {
  test("godzina po miękkim złamaniu " + lead, () => {
    const start = "Spotkanie " + lead;
    const a = start+" 9.40 w sali.";
    const b = start+"\r\n  9.40 w sali.";
    assert.deepEqual(audit(a,b).changes,[]);
    const time = audit(a,b.replace("9.40","10.25")).changes.filter(c=>c.id === "GODZINA");
    assert.deepEqual(time.map(c=>c.after),[{line:2,column:3,frag:"10.25"}]);
    assert.deepEqual(audit(b,start+" 09:40 w sali.").changes,[]);
  });
}
for (const lead of ["O\n\n","O  \n","| o |\n","- Spotkanie o\n","# Spotkanie o\n","Kod o\n    ","Wersja\n","Do wersji\n","`spotkanie o`\n","„O”\n"]) {
  test("granica przed liczbą " + lead, () => {
    assert.deepEqual(audit(lead+"8.30",lead+"8.45").changes.map(c=>c.id),["LICZBA"]);
  });
}

const formatted = (a,b,markdown=[true,true]) => audit(a,b,{markdown}).changes;
for (const mark of ["*","**","_","__"]) {
  const wrap = word=>mark+word+mark;
  for (const [amount,unit,other,id,suffix=""] of [
    ["12","km","m","MIARA"], ["20","zł","euro","KWOTA"],
    ["10","procent","‰","PROCENT"], ["5","marca","maja","DATA"," 2027"],
    ["2 300,50","PLN netto","PLN brutto","KWOTA"], ["7","dni roboczych","dni kalendarzowych","MIARA"],
  ]) for (const gap of [" ","\u00a0","\n  "]) {
    const prefix = "📎 Dane. ";
    const x = amount+gap+wrap(unit)+suffix;
    const y = amount+" "+(other==="‰" ? other : wrap(other))+suffix;
    test("jednostka lub data " + JSON.stringify(x),()=>{
      const a = prefix+x+".", b = prefix+y+".";
      const before = {line:1,column:9,frag:x};
      if (gap.includes("\n")) before.endLine=2;
      const after = {line:1,column:9,frag:y};
      assert.deepEqual(formatted(a,b),[{id,before,after}]);
      assert.deepEqual(formatted(b,a),[{id,before:after,after:before}]);
      assert.deepEqual(formatted(a,prefix+amount+" "+unit+suffix+".",[true,false]),[]);
    });
  }
  test("dwie ceny i inne liczby za wyróżnieniem " + mark,()=>{
    const a = "Cena 10 "+wrap("zł")+", koszt 20 "+wrap("euro")+", numer 15.";
    assert.deepEqual(formatted(a,"Cena 10 zł, koszt 20 euro, numer 15."),[]);
    assert.deepEqual(formatted(a,a.replace("15","16")).map(x=>x.id),["LICZBA"]);
  });
  test("rok w następnym wierszu " + mark,()=>{
    const a = "Dnia 16 "+wrap("lutego")+"\n2027.";
    assert.deepEqual(formatted(a,"Dnia 16 lutego 2027."),[]);
    assert.equal(formatted(a,a.replace("2027","2028"))[0]?.before.frag,a.slice(5,-1));
  });
}
for (const s of ["12 **km**.pdf", "12 _km_2","12 *km_","12 **km*","12 \u0060km\u0060","12 „km”","12\n\n**km**",
    "12  \n**km**","12\n- **km**","12\n| **km** |","art. 12 **km**","X12 **km**"]) {
  test("brak pewnego połączenia " + JSON.stringify(s),()=>{
    assert.ok(!formatted(s,"").some(c=>c.id==="MIARA"));
  });
}
test("tylko znaczniki Markdown wskazują koszt",()=>{
  for (const s of ["20 **zł**","20 _zł_"])
    assert.ok(!formatted(s,"",[false,true]).some(c=>c.id==="KWOTA"));
});

test("dwie ceny z wyróżnieniem i zmianą wiersza",()=>{
  const a = "A kosztuje 20\n**zł**, B 30 **zł**.";
  const b = "A kosztuje 30 zł, B 20 zł.";
  assert.deepEqual(formatted(a,b).map(c=>c.id),["CENA-POZYCJI","CENA-POZYCJI"]);
  assert.deepEqual(formatted(a,b)[1].before,{line:2,column:9,frag:"B 30 **zł**"});
  assert.deepEqual(formatted(a,"B kosztuje 30 zł, A 20 zł."),[]);
});
test("wyróżnienie waluty i brutto po drugiej stronie granicy",()=>{
  assert.deepEqual(formatted("25 _zł_\nbrutto","25 zł brutto"),[]);
  assert.deepEqual(formatted("25 zł\n_brutto_","25 zł netto").map(c=>c.id),["KWOTA"]);
});
test("jawnie dosłowny zapis w słowniku wyłącza rozpoznanie jednostki",()=>{
  const glossary = compileGlossary([{term:"_km_"}]);
  const ids = text=>audit(text,"",{markdown:[true,true],glossary}).changes.map(c=>c.id);
  assert.ok(!ids("12 _km_").includes("MIARA"));
  assert.ok(ids("12 **km**").includes("MIARA"));
});
for (const mark of ["*","**","_","__"]) {
  const wrap = text=>mark+text+mark;
  for (const [amount,unit,other,id,changed] of [
    ["15","zł","euro","KWOTA","20"], ["12","maja 2026","czerwca 2026","DATA","13"],
    ["10","GB","MB","MIARA","11"], ["7","%","‰","PROCENT","9"],
    ["1 255,80","zł brutto","zł netto","KWOTA","1 525,80"], ["18","dni","godzin","MIARA","19"],
  ]) {
    const prefix = "Dane. ";
    const row = value=>prefix+value+".";
    const place = (frag,column=7)=>({line:1,column,frag});
    const number = wrap(amount)+" "+unit, whole = wrap(amount+" "+unit);
    test("wyróżniona sama liczba " + JSON.stringify(number),()=>{
      const unitChange = wrap(amount)+" "+other, numberChange = wrap(changed)+" "+unit;
      assert.deepEqual(formatted(row(number),row(unitChange)),[{id,before:place(number),after:place(unitChange)}]);
      assert.deepEqual(formatted(row(number),row(numberChange)),[{id,before:place(number),after:place(numberChange)}]);
      assert.deepEqual(formatted(row(number),row(amount+" "+other)),[{id,before:place(number),after:place(amount+" "+other)}]);
    });
    test("wyróżniona cała wartość " + JSON.stringify(whole),()=>{
      const inner = 7+mark.length;
      assert.deepEqual(formatted(row(whole),row(wrap(amount+" "+other))),
        [{id,before:place(amount+" "+unit,inner),after:place(amount+" "+other,inner)}]);
      assert.deepEqual(formatted(row(whole),row(wrap(changed+" "+unit))),
        [{id,before:place(amount+" "+unit,inner),after:place(changed+" "+unit,inner)}]);
    });
    test("przeniesienie wyróżnienia nie zmienia wartości " + JSON.stringify(number),()=>{
      const plain = row(amount+" "+unit);
      const variants = [row(number),row(whole),plain];
      if (/^\p{L}/u.test(unit)) variants.push(row(amount+" "+wrap(unit)),row(wrap(amount)+" "+wrap(unit)));
      for (const a of variants) for (const b of variants) assert.deepEqual(formatted(a,b),[],a+" → "+b);
      for (const a of variants) {
        assert.deepEqual(formatted(a,plain,[true,false]),[],a);
        assert.deepEqual(formatted(plain,a,[false,true]),[],a);
      }
    });
    test("bez Markdownu znaczniki przy liczbie są dosłowne " + JSON.stringify(number),()=>{
      for (const text of mark[0] === "_" ? [row(number),row(whole)] : [row(number)])
        assert.notDeepEqual(formatted(text,row(amount+" "+unit),[false,false]),[],text);
    });
  }
  test("liczba, godzina i dwie wartości w wierszu " + mark,()=>{
    const a = "Start "+wrap("10:30")+", sala "+wrap("15")+", cena "+wrap("20")+" zł i "+wrap("30")+" euro.";
    assert.deepEqual(formatted(a,"Start 10:30, sala 15, cena 20 zł i 30 euro."),[]);
    assert.deepEqual(formatted(a,a.replace("15","16")).map(x=>x.id),["LICZBA"]);
    assert.deepEqual(formatted(a,a.replace("10:30","11:30")).map(x=>x.id),["GODZINA"]);
    assert.deepEqual(formatted(a,a.replace("30"+mark+" euro","35"+mark+" euro")).map(x=>x.before.frag),[wrap("30")+" euro"]);
  });
}
for (const [text,...expected] of [
  ["Razem 2 * 3 * 4 zł.",["LICZBA","2"],["LICZBA","3"],["KWOTA","4 zł"]],
  ["Razem 2*3*4 zł.",["LICZBA","2"],["LICZBA","3"],["KWOTA","4 zł"]],
  ["Wynik 5 *2 = 10, 3 *4 zł.",["LICZBA","5"],["LICZBA","2"],["LICZBA","10"],["LICZBA","3"],["KWOTA","4 zł"]],
  ["Kod A_15_B zł."], ["Kod _15_B zł."], ["Cena __15__2 zł."], ["Poz. 1_000 zł i 2_000 zł."], ["Cena _15* zł."],
  ["Plik wersja_2_final 15 zł.",["KWOTA","15 zł"]],
  ["Cena 15 zł* i 20 zł*.",["KWOTA","15 zł"],["KWOTA","20 zł"]],
  ["* 15 zł",["KWOTA","15 zł"]],
  ["Cena **15**zł.",["LICZBA","15"]], ["Cena x**15** zł.",["LICZBA","15"]],
  ["Cena **15 ** zł.",["LICZBA","15"]], ["Cena ** 15** zł.",["LICZBA","15"]], ["Cena **15* zł.",["LICZBA","15"]],
  ["Cena **15**\n\nzł.",["LICZBA","15"]], ["Cena **15**.pdf zł.",["LICZBA","15"]], ["Cena \\*15\\* zł.",["LICZBA","15"]],
  ["| **15** | zł |",["LICZBA","15"]], ["Cena **15** *zł.",["LICZBA","15"]],
  ["Cena \u0060**15** zł\u0060.",["KOD","\u0060**15** zł\u0060"]], ["Cena „**15** zł”.",["CYTAT","„**15** zł”"]],
]) test("znaki przy liczbie bez pewnego wyróżnienia " + JSON.stringify(text),()=>{
  assert.deepEqual(formatted(text,"").map(c=>[c.id,c.before.frag]),expected);
});
test("dosłowny zapis liczby w słowniku wyłącza odczyt wyróżnienia",()=>{
  const glossary = compileGlossary([{term:"_15_"}]);
  const ids = text=>audit(text,"",{markdown:[true,true],glossary}).changes.map(c=>c.id);
  assert.ok(!ids("Cena _15_ zł.").includes("KWOTA"));
  assert.ok(ids("Cena **15** zł.").includes("KWOTA"));
});
const read = (a,b,options={markdown:[true,true]}) => audit(a,b,options).changes.map(c=>[c.id,c.before?.frag ?? "",c.after?.frag ?? ""]);
for (const mark of ["*","**","_","__"]) {
  const w = s => mark + s + mark;
  for (const [id,a,b,before,after="",...other] of [
    ["NEGACJA",`Wniosek ${w("nie")} wymaga podpisu.`,"Wniosek wymaga podpisu.","nie"],
    ["WARUNEK",`Zwrot przysługuje ${w("tylko")} konsumentom.`,"Zwrot przysługuje konsumentom.","tylko"],
    ["TERMIN",`Termin: ${w("jutro")}.`,"Termin: pojutrze.","jutro","pojutrze"],
    ["GRANICA",`Kara wynosi ${w("co najmniej")} 100 zł.`,"Kara wynosi 100 zł.","co najmniej"],
    ["MODALNOSC",`Klient ${w("musi")} podpisać umowę.`,"Klient podpisuje umowę.","musi"],
    ["ZAKRES",`Dotyczy to ${w("wszystkich")} umów.`,"Dotyczy to umów.","wszystkich"],
    ["PRZEPIS",`Zgodnie z ${w("art. 12")} ustawy.`,"Zgodnie z art. 13 ustawy.","art. 12","art. 13"],
    ["ROZLICZENIE",`Cena ${w("netto")} to 10 zł.`,"Cena to 10 zł.","netto"],
    ["GRANICA",`Opłata od ${w("15")} zł.`,"Opłata 15 zł.","od"],
    ["KWOTA",`Koszt ${w("2 tys.")} zł.`,"Koszt 3 tys. zł.",w("2 tys.")+" zł","3 tys. zł"],
  ]) test("wyróżnione słowo znaczące " + a,()=>{
    assert.deepEqual(read(a,b),[...other,[id,before,after]]);
    assert.deepEqual(read(b,a),[...other.map(([id,x,y])=>[id,y,x]),[id,after,before]]);
    const bare = a.replaceAll(mark,"");
    for (const other of ["*","**","_","__"])
      assert.deepEqual(read(a,bare.replace(before.replaceAll(mark,""),x=>other+x+other)),[]);
    assert.deepEqual(read(a,bare),[]);
    assert.deepEqual(read(a,bare,{markdown:[true,false]}),[]);
  });
  for (const [a,b] of [
    [`Wniosek ${w("nie")}\nwymaga podpisu.`,"Wniosek\nwymaga podpisu."],
    [`- ${w("nie")} wymaga podpisu`,"- wymaga podpisu"],
    [`| ${w("nie")} | wymaga |`,"| | wymaga |"],
    [`# Wniosek ${w("nie")} wymaga podpisu`,"# Wniosek wymaga podpisu"],
    [`Wniosek ${w("nie")}, jak wiadomo, wymaga podpisu.`,"Wniosek, jak wiadomo, wymaga podpisu."],
    [`Wniosek ${w("nie wymaga")} podpisu.`,"Wniosek wymaga podpisu."],
  ]) test("wyróżnione przeczenie w układzie dokumentu " + JSON.stringify(a),()=>{
    assert.deepEqual(read(a,b),[["NEGACJA","nie",""]]);
  });
  test("zmiana wewnątrz wyróżnionego zdania " + mark,()=>{
    const a = w("Klient musi podpisać umowę do 12 maja 2026 r.");
    assert.deepEqual(read(a,"Klient musi podpisać umowę do 12 maja 2026 r."),[]);
    assert.deepEqual(read(a,"Klient musi podpisać umowę do 13 maja 2026 r."),[["DATA","12 maja 2026","13 maja 2026"]]);
    assert.deepEqual(read(a,"Klient podpisuje umowę do 12 maja 2026 r."),
      [["MODALNOSC","musi",""]]);
  });
}
for (const text of ["Plik nie_wymaga podpisu.","Pole _nie_wymaga podpisu.","Plik _nie_.txt wymaga podpisu.",
    "Wniosek _nie* wymaga podpisu.","Wniosek \\_nie\\_ wymaga podpisu.","Pole musi_byc wymaga podpisu."]) {
  test("podkreślnik bez pewnego wyróżnienia nie tworzy przeczenia " + text,()=>{
    const ids = read(text,"Wniosek wymaga podpisu.").map(x=>x[0]);
    assert.ok(!ids.includes("NEGACJA") && !ids.includes("MODALNOSC"),ids.join());
  });
}
test("kod, cytat, słownik i tekst bez Markdownu zostają dosłowne",()=>{
  const b = "Wniosek wymaga podpisu.";
  assert.deepEqual(read("Wniosek \u0060_nie_\u0060 wymaga podpisu.",b).map(x=>x[0]),["KOD"]);
  assert.deepEqual(read("Wniosek „_nie_” wymaga podpisu.",b).map(x=>x[0]),["CYTAT"]);
  assert.deepEqual(read("Wniosek _nie_ wymaga podpisu.",b,{markdown:[false,false]}),[]);
  const glossary = compileGlossary([{term:"_nie_"}]);
  assert.deepEqual(read("Wniosek _nie_ wymaga podpisu.",b,{markdown:[true,true],glossary}).map(x=>x[0]),["TERMIN-CHRONIONY"]);
});
for (const mark of ["*","**","_","__"]) {
  const w = s => mark + s + mark;
  for (const [a,b,...expected] of [
    [`Koszt (${w("nie")} dotyczy) usług.`,"Koszt (dotyczy) usług.",["NEGACJA","nie",""]],
    [`Termin (${w("jutro")}).`,"Termin (pojutrze).",["TERMIN","jutro","pojutrze"]],
    [`Umowa [${w("wszystkich")}] stron.`,"Umowa [] stron.",["ZAKRES","wszystkich",""]],
    [`Cena (${w("15")} zł).`,"Cena (16 zł).",["KWOTA",w("15")+" zł","16 zł"]],
    [`Rabat ${w("7")}% ceny.`,"Rabat 8% ceny.",["PROCENT",w("7")+"%","8%"]],
    [`Rabat (${w("7")} %) ceny.`,"Rabat (8 %) ceny.",["PROCENT",w("7")+" %","8 %"]],
    [`Stawka ${w("15 zł")}/godz.`,"Stawka 16 zł/godz.",["KWOTA","15 zł","16 zł"]],
    [`Okres (${w("do 12 maja 2026")}).`,"Okres (do 13 maja 2026).",["DATA","12 maja 2026","13 maja 2026"]],
  ]) test("wyróżnienie przy nawiasie, ukośniku lub znaku procentu " + a,()=>{
    assert.deepEqual(read(a,b),expected);
    assert.deepEqual(read(a,a.replaceAll(mark,"")),[]);
    assert.deepEqual(read(a.replaceAll(mark,""),a,{markdown:[false,true]}),[]);
  });
}
for (const [text,...expected] of [
  ["Wywołaj f(*args, **kwargs) i zapłać 15 zł.",["KWOTA","15 zł"]],
  ["Pole (_private_var) kosztuje 15 zł.",["KWOTA","15 zł"]],
  ["Kod (_nie_x) i (x_nie_) oraz (_nie_2) kosztuje 15 zł.",["KWOTA","15 zł"]],
  ["Pliki *.txt (*.pdf) kosztują 15 zł.",["KWOTA","15 zł"]],
  ["Ścieżka a/_nie_/c kosztuje 15 zł.",["KWOTA","15 zł"]],
  ["Razem (2 * 3) * 4 zł.",["LICZBA","2"],["LICZBA","3"],["KWOTA","4 zł"]],
  ["Razem 2*(3*4) zł.",["LICZBA","2"],["LICZBA","3"],["LICZBA","4"]],
  ["Wynik 100%_ oraz _50%.",["LICZBA","100"]],
]) test("znaki w nawiasie bez pewnego wyróżnienia " + JSON.stringify(text),()=>{
  assert.deepEqual(formatted(text,"").map(c=>[c.id,c.before.frag]),expected);
});
const unmarked = text => text.replace(/[*_]+/gu,"");
const sameAsPlain = (a,b,expected) => {
  assert.deepEqual(read(a,b),expected);
  assert.deepEqual(read(b,a),expected.map(([id,x,y])=>[id,y,x]));
  assert.deepEqual(read(a,unmarked(a)),[]);
  assert.deepEqual(read(unmarked(a),a,{markdown:[false,true]}),[]);
};
for (const [open,close] of [["**_","_**"],["___","___"],["*__","__*"],["***","***"],["__*","*__"],["_**","**_"],["____","____"]]) {
  const w = s => open + s + close;
  for (const [a,b,...expected] of [
    [`Wniosek ${w("nie")} wymaga podpisu.`,"Wniosek wymaga podpisu.",["NEGACJA","nie",""]],
    [`Cena ${w("15")} zł.`,"Cena 16 zł.",["KWOTA",w("15")+" zł","16 zł"]],
    [`Kara ${w("co najmniej")} 100 zł.`,"Kara 100 zł.",["GRANICA","co najmniej",""]],
    [`Odległość 12 ${w("km")} stąd.`,"Odległość 12 m stąd.",["MIARA","12 "+w("km"),"12 m"]],
    [`Rabat ${w("7")}% ceny.`,"Rabat 8% ceny.",["PROCENT",w("7")+"%","8%"]],
    [`Termin: ${w("do 12 maja 2026 r.")}`,"Termin: do 13 maja 2026 r.",["DATA","12 maja 2026","13 maja 2026"]],
  ]) test("wyróżnienie złożone " + a,()=>sameAsPlain(a,b,expected));
}
for (const [a,b,...expected] of [
  ["**Cena _15_ zł** netto.","Cena 16 zł netto.",["KWOTA","_15_ zł** netto","16 zł netto"]],
  ["Cena *_15_ zł* brutto.","Cena 16 zł brutto.",["KWOTA","*_15_ zł* brutto","16 zł brutto"]],
  ["**Klient _musi_ podpisać umowę do _12 maja_ 2026 r.**","Klient podpisuje umowę do 13 maja 2026 r.",
    ["MODALNOSC","musi",""],["DATA","_12 maja_ 2026","13 maja 2026"]],
  ["_Wniosek **nie** wymaga_ podpisu.","Wniosek wymaga podpisu.",["NEGACJA","nie",""]],
  ["**_15_ zł** i **20 _zł_**.","16 zł i 20 euro.",["KWOTA","_15_ zł","16 zł"],["KWOTA","20 _zł_","20 euro"]],
  ["Wniosek **_nie_* wymaga podpisu.","Wniosek wymaga podpisu.",["NEGACJA","nie",""]],
]) test("wyróżnienie wewnątrz wyróżnienia " + a,()=>sameAsPlain(a,b,expected));

for (const mark of ["*","**","_","__"]) {
  const w = s => mark + s + mark;
  for (const [a,b,...expected] of [
    [`Wniosek ${w("nie")}… wymaga podpisu.`,"Wniosek… wymaga podpisu.",["NEGACJA","nie",""]],
    [`Usługa –${w("nie")}– obejmuje serwis.`,"Usługa –– obejmuje serwis.",["NEGACJA","nie",""]],
    [`Okres 5–${w("10")} dni.`,"Okres 5–11 dni.",["MIARA",w("10")+" dni","11 dni"]],
    [`Okres ${w("5")}–${w("10")} dni.`,"Okres 5–11 dni.",["MIARA",w("10")+" dni","11 dni"]],
    [`Dopłata +${w("15")} zł.`,"Dopłata +16 zł.",["KWOTA","+"+w("15")+" zł","+16 zł"]],
    [`Wniosek ${w("nie")}[^1] wymaga podpisu.`,"Wniosek[^1] wymaga podpisu.",["NEGACJA","nie",""]],
    [`Wniosek [${w("nie")}](https://example.com) wymaga podpisu.`,"Wniosek [](https://example.com) wymaga podpisu.",["NEGACJA","nie",""]],
    [`Opłata [${w("15 zł")}](https://example.com) jest stała.`,"Opłata [16 zł](https://example.com) jest stała.",["KWOTA","15 zł","16 zł"]],
    [`Opłata [${w("15")} zł](https://example.com) jest stała.`,"Opłata [16 zł](https://example.com) jest stała.",["KWOTA",w("15")+" zł","16 zł"]],
    [`Wniosek <u>${w("nie")}</u> wymaga podpisu.`,"Wniosek <u></u> wymaga podpisu.",["NEGACJA","nie",""]],
    [`Wniosek '${w("nie")}' wymaga podpisu.`,"Wniosek '' wymaga podpisu.",["NEGACJA","nie",""]],
    [`Wniosek ${w("nie")}\u0060x\u0060 wymaga podpisu.`,"Wniosek \u0060x\u0060 wymaga podpisu.",["NEGACJA","nie",""]],
    [`Status: ${w("nie")}-rezydent.`,"Status: rezydent.",["NEGACJA","nie",""]],
    [`Termin –${w("jutro")}– mija.`,"Termin –pojutrze– mija.",["TERMIN","jutro","pojutrze"]],
  ]) test("wyróżnienie przy myślniku, wielokropku, odsyłaczu lub znaczniku " + a,()=>sameAsPlain(a,b,expected));

  for (const [a,b,...expected] of [
    [`Zwrot przysługuje ${w("tylko\nkonsumentom")} w sklepie.`,"Zwrot przysługuje\nkonsumentom w sklepie.",["WARUNEK","tylko",""]],
    [`Wykonawca ${w("nie\nodpowiada")} za szkody.`,"Wykonawca\nodpowiada za szkody.",["NEGACJA","nie",""]],
    [`Opłata wynosi ${w("15\nzł")} miesięcznie.`,"Opłata wynosi 16\nzł miesięcznie.",["KWOTA","15\nzł","16\nzł"]],
    [`Termin mija ${w("12 maja\n2026 r.")} o północy.`,"Termin mija 13 maja\n2026 r. o północy.",["DATA","12 maja\n2026","13 maja\n2026"]],
    [`Kara ${w("nie później\nniż jutro")} zostanie naliczona.`,"Kara jutro zostanie naliczona.",["GRANICA","nie później\nniż",""]],
    [`- Zwrot przysługuje ${w("tylko\n  konsumentom")} w sklepie.`,"- Zwrot przysługuje\n  konsumentom w sklepie.",["WARUNEK","tylko",""]],
    [`Kara wynosi ${w("co\nnajmniej")} 100 zł.`,"Kara wynosi 100 zł.",["GRANICA","co\nnajmniej",""]],
    [`Klient ${w("ma\nobowiązek")} podpisać.`,"Klient podpisuje.",["MODALNOSC","ma\nobowiązek",""]],
    [w("Klient musi podpisać\numowę do 12 maja 2026 r."),"Klient podpisuje\numowę do 13 maja 2026 r.",
      ["MODALNOSC","musi",""],["DATA","12 maja 2026","13 maja 2026"]],
    [`${w("Opłata 15 zł\nlub 20 zł")} za miesiąc.`,"Opłata 15 zł\nlub 21 zł za miesiąc.",["KWOTA","20 zł","21 zł"]],
    [`Rabat ${w("7\n%")} ceny.`,"Rabat 8\n% ceny.",["PROCENT","7\n%","8\n%"]],
    [`1. Opłata ${w("15 zł\n   netto")} za miesiąc.`,"1. Opłata 15 zł\n   brutto za miesiąc.",["KWOTA","15 zł\n   netto","15 zł\n   brutto"]],
    [`Dotyczy to ${w("wszystkich\numów")} i ${w("każdej\nstrony")}.`,"Dotyczy to\numów i\nstrony.",["ZAKRES","wszystkich",""],["ZAKRES","każdej",""]],
    [`Tekst ${w("nie\nw ogóle\nwymaga")} podpisu.`,"Tekst\nw ogóle\nwymaga podpisu.",["NEGACJA","nie",""]],
    [`Umowa ${w("obowiązuje\nod 1 stycznia\n2027 r.")} bezterminowo.`,"Umowa obowiązuje\nod 2 stycznia\n2027 r. bezterminowo.",
      ["DATA","1 stycznia\n2027","2 stycznia\n2027"]],
    [`Okres ${w("od 5\ndo 10 dni")} roboczych.`,"Okres od 5\ndo 11 dni roboczych.",["MIARA","10 dni"+mark+" roboczych","11 dni roboczych"]],
    [`Wniosek (${w("nie\nwymaga")}) podpisu.`,"Wniosek (\nwymaga) podpisu.",["NEGACJA","nie",""]],
    [`Zwrot ${w("tylko  \nkonsumentom")} w sklepie.`,"Zwrot  \nkonsumentom w sklepie.",["WARUNEK","tylko",""]],
    [`${w("Opłata _15_ zł\nmiesięcznie")} netto.`,"Opłata 16 zł\nmiesięcznie netto.",["KWOTA","_15_ zł","16 zł"]],
  ]) test("wyróżnienie przełamane między wierszami " + JSON.stringify(a),()=>sameAsPlain(a,b,expected));
  test("podkreślniki w adresie nie łączą się z wyróżnieniem " + mark,()=>{
    const a = `Opłata [${w("15")} zł](https://example.com/a_b_c) jest _stała_.`;
    assert.deepEqual(read(a,a.replace(w("15"),"16")),[["KWOTA",w("15")+" zł","16 zł"]]);
    assert.deepEqual(read(a,a.replace(w("15"),"15")),[]);
  });
  test("położenie zapisu w wyróżnieniu przełamanym " + mark,()=>{
    const a = `Opłata wynosi ${w("15\nzł")} miesięcznie.`, b = "Opłata wynosi 16\nzł miesięcznie.";
    assert.deepEqual(formatted(a,b),[{id:"KWOTA",before:{line:1,column:15+mark.length,frag:"15\nzł",endLine:2},
      after:{line:1,column:15,frag:"16\nzł",endLine:2}}]);
  });
}
test("wyróżnienie złożone przełamane między wierszami",()=>{
  sameAsPlain("Opłata **_15\nzł_** miesięcznie.","Opłata 16\nzł miesięcznie.",[["KWOTA","15\nzł","16\nzł"]]);
  sameAsPlain("Wykonawca ***nie\nodpowiada*** za szkody.","Wykonawca\nodpowiada za szkody.",[["NEGACJA","nie",""]]);
});
for (const [open,close] of [["**_","_**"],["___","___"],["*__","__*"],["***","***"],["__*","*__"],["_**","**_"],["____","____"]])
  test("wyróżnienie złożone przełamane z zapisem w wierszu zamknięcia " + open,()=>{
    sameAsPlain(`${open}Umowa\nnie${close} obejmuje serwisu.`,"Umowa\nobejmuje serwisu.",[["NEGACJA","nie",""]]);
    sameAsPlain(`Zwrot ${open}przysługuje\ntylko${close} konsumentom.`,"Zwrot przysługuje\nkonsumentom.",[["WARUNEK","tylko",""]]);
    sameAsPlain(`Cena ${open}wynosi\n15${close} zł.`,"Cena wynosi\n18 zł.",[["KWOTA",`15${close} zł`,"18 zł"]]);
    sameAsPlain(`Termin ${open}mija\n16 kwietnia${close} 2027 r.`,"Termin mija\n16 sierpnia 2027 r.",
      [["DATA",`16 kwietnia${close} 2027`,"16 sierpnia 2027"]]);
    sameAsPlain(`Zaliczka ${open}to\n20%${close} wartości.`,"Zaliczka to\n30% wartości.",[["PROCENT","20%","30%"]]);
    sameAsPlain(`${open}Opłata\n(150${close} zł) jest stała.`,"Opłata\n(160 zł) jest stała.",[["KWOTA",`150${close} zł`,"160 zł"]]);
    sameAsPlain(`- ${open}Dostawa\nw ciągu 7${close} dni.`,"- Dostawa\nw ciągu 9 dni.",[["MIARA",`7${close} dni`,"9 dni"]]);
  });
test("wyróżnienie innego rodzaju wewnątrz wyróżnienia przełamanego",()=>{
  sameAsPlain("**Uwaga: wykonawca _nie_\nodpowiada za szkody.**","Uwaga: wykonawca\nodpowiada za szkody.",[["NEGACJA","nie",""]]);
  sameAsPlain("__Wniosek *zawsze*\nnie__ wymaga zgody.","Wniosek zawsze\nwymaga zgody.",[["NEGACJA","nie",""]]);
  sameAsPlain("**Zwrot _przysługuje_\n_tylko_ konsumentom.**","Zwrot przysługuje\nkonsumentom.",[["WARUNEK","tylko",""]]);
  sameAsPlain("Cena **_wynosi_\n15** zł.","Cena wynosi\n18 zł.",[["KWOTA","15** zł","18 zł"]]);
  sameAsPlain("Cena *wynosi\n__15__* zł.","Cena wynosi\n18 zł.",[["KWOTA","__15__* zł","18 zł"]]);
  sameAsPlain("Termin _mija **16\nkwietnia** 2027_ r.","Termin mija 16\nsierpnia 2027 r.",
    [["DATA","**16\nkwietnia** 2027","16\nsierpnia 2027"]]);
  sameAsPlain("**Uwaga: wykonawca *nie*\nodpowiada za szkody.**","Uwaga: wykonawca\nodpowiada za szkody.",[["NEGACJA","nie",""]]);
});
test("wyróżnienie tego samego rodzaju wewnątrz przełamanego",()=>{
  for (const a of ["Cena **wynosi *netto*\n15** zł.","Cena *wynosi **netto**\n15* zł."]) {
    assert.deepEqual(read(a,unmarked(a)),[]);
    assert.deepEqual(read(a,unmarked(a).replace("15","16")).map(c=>c[0]),["KWOTA"]);
  }
});
for (const [text,...expected] of [
  ["Pole snake__case__name kosztuje 15 zł.",["KWOTA","15 zł"]],
  ["Metoda __init__ kosztuje 15 zł.",["KWOTA","15 zł"]],
  ["Wzorzec **/*.js kosztuje 15 zł.",["KWOTA","15 zł"]],
  ["Cena *15** zł.",["LICZBA","15"]],
  ["Cena __15_ zł."], ["Cena _15__ zł."], ["Cena: _15_zł."], ["Opłata -_15_ zł."],
  ["Wersja v_1_-beta 15 zł.",["KWOTA","15 zł"]],
  ["Wniosek x**_nie_** wymaga podpisu."], ["Wniosek **_nie_**x wymaga podpisu."],
  ["* punkt _nie\n* punkt wymaga_ podpisu"], ["Zmienna _nie\n- lista wymaga_ podpisu"],
  ["# Nagłówek _nie\nwymaga_ podpisu"], ["| _nie |\n| wymaga_ |"], ["Tekst _nie\n\nwymaga_ podpisu."],
  ["Tekst \\_nie\nwymaga\\_ podpisu."], ["Tekst _nie\nwymaga_x podpisu."], ["Tekst x_nie\nwymaga_ podpisu."],
  ["Tekst _nie\n\u0060\u0060\u0060\nwymaga_\n\u0060\u0060\u0060",["KOD","\u0060\u0060\u0060"],["KOD","wymaga_"],["KOD","\u0060\u0060\u0060"]],
  ["Tekst „_nie\nwymaga_” podpisu.",["CYTAT","„_nie\nwymaga_”"]],
  ["Tekst _nie \nwymaga _ podpisu."], ["Tekst _nie\n\twymaga_ podpisu."],
  ["Tekst _nie\n1. wymaga_ podpisu.",["LICZBA","1"]],
  ["> Tekst _nie\n> wymaga_ podpisu.",["CYTAT","> Tekst _nie\n> wymaga_ podpisu."]],
  ["Tekst _nie\n> wymaga_ podpisu.",["CYTAT","> wymaga_ podpisu."]],
  ["Opłata 1_000\nzł i 2_000 zł."],
  ["Pole a_\n_b kosztuje 15 zł.",["KWOTA","15 zł"]],
  ["Wzór x^2_1\ni y_2 daje 15 zł.",["KWOTA","15 zł"]],
  ["Cena **wynosi\n15* zł.",["LICZBA","15"]], ["Cena ***wynosi\n15** zł.",["LICZBA","15"]],
  ["Cena ***wynosi\n\n15*** zł.",["LICZBA","15"]], ["Cena ***wynosi\n15***zł.",["LICZBA","15"]],
  ["Pole a***b\nc***d kosztuje 15 zł.",["KWOTA","15 zł"]],
  ["Plik *.txt oraz\nplik *.md kosztują 15 zł.",["KWOTA","15 zł"]],
  ["Gwiazdka *) oznacza\ncenę *) netto 15 zł.",["ROZLICZENIE","netto"],["KWOTA","15 zł"]],
  ["Mnożenie 2 * 3\ni 4 * 5 daje 15 zł.",["LICZBA","2"],["LICZBA","3"],["LICZBA","4"],["LICZBA","5"],["KWOTA","15 zł"]],
  ["Metoda __init__\nwywołuje __del__ za 15 zł.",["KWOTA","15 zł"]],
]) test("znaki bez pewnego wyróżnienia złożonego lub przełamanego " + JSON.stringify(text),()=>{
  assert.deepEqual(formatted(text,"").map(c=>[c.id,c.before.frag]),expected);
});
test("słownik i tekst bez Markdownu wyłączają odczyt wyróżnienia złożonego i przełamanego",()=>{
  const b = "Wniosek wymaga podpisu.";
  for (const a of ["Wniosek **_nie_** wymaga podpisu.","Wniosek _nie\nwymaga_ podpisu."])
    assert.deepEqual(read(a,b,{markdown:[false,false]}),[]);
  const glossary = compileGlossary([{term:"**_nie_**"}]);
  assert.deepEqual(read("Wniosek **_nie_** wymaga podpisu.",b,{markdown:[true,true],glossary}).map(x=>x[0]),["TERMIN-CHRONIONY"]);
});

for (const [a, b, ids] of [
  ["Należy podpisać umowę.", "Należy podpisać aneks.", ["TRESC-WYMOGU"]],
  ["Należy podpisać umowę.", "Należy umowę podpisać.", []],
  ["Należy złożyć wniosek.", "Należy złożyć wniosek.", []],
  ["Trzeba złożyć wniosek.", "Należy wycofać wniosek.", ["TRESC-WYMOGU"]],
]) test("treść wymogu z „należy”: " + a + " / " + b, () => {
  for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(audit(x, y).changes.map(c => c.id), ids);
});
