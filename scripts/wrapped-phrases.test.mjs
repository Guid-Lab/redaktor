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
  ["Liczba 5", "000 zł"], ["Kwota 9", "złoty"], ["Numer art. 5", "dni"],
  ["Numer A125", "zł"], ["Nazwa 10", "GB_pl"], ["Tekst 5", "minuta2"],
]) test("granica liczb " + left + " / " + right, () => {
  const r = audit(left+"\n"+right, "Tekst.");
  assert.ok(!r.changes.some(c=>c.before?.endLine));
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
]) test("inna treść lub siła wymogu " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) {
    const r = audit(x,y);
    assert.ok(r.changes.some(c=>["MODALNOSC","TRESC-WYMOGU"].includes(c.id)));
    assert.ok(!r.paraphrases.some(c=>c.id==="MODALNOSC"));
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
for (const s of ["12 **km**.pdf", "12 _km_2","12 *km_","12 ***km***","12 \u0060km\u0060","12 „km”","12\n\n**km**",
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
