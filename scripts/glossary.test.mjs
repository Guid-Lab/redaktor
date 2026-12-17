import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readGlossary, compileGlossary, offerCards } from "./glossary.mjs";
import { lint, report } from "./lint-pl.mjs";
import { audit, reportAudit } from "./audit-pl.mjs";
import { htmlReport } from "./review-doc.mjs";

const path = fileURLToPath(new URL("../references/slownik-przyklad.json", import.meta.url));
const glossary = readGlossary(path);
const changes = (a, b) => audit(a, b, { glossary }).changes;
const scan = (s) => lint(s, "doc", "korekta", { glossary });
const list = (s) => scan(s).hits.filter((x) => x.id === "ZAPIS-SLOWNIKA");

for (const v of ["Panel Pro", "Panelu Pro", "Panel\u00a0Pro", "Panel  Pro", "Panel\tPro"])
  test("wspólne hasło " + v, () => {
    assert.deepEqual(changes("Otwórz Panel Pro.", "Użyj " + v + "."), []);
  });
test("pozycja po emoji i dowód", () => {
  const found = list("📥 PanelPro.")[0];
  assert.equal(found.column, 3);
  assert.equal(found.term, "Panel Pro");
  assert.match(report(scan("PanelPro")), /hasło „Panel Pro”/u);
});
test("tylko pełne słowa i najdłuższe hasła", () => {
  assert.equal(list("xPanelPro PanelPro2 _PanelPro zaloguj się").length, 0);
  assert.equal(list("zaloguj do serwisu")[0].frag, "zaloguj do");
  assert.equal(list("Panelpro").length, 0);
});
test("bez wyrażeń regularnych i normalizacja NFC", () => {
  const opts = { glossary: compileGlossary([{ term: "Łódź", avoid: ["C++", "(a+)+", "[x]"] }]) };
  assert.equal(audit("Łódź", "Łódź".normalize("NFD"), opts).changes.filter((x) => x.term).length, 0);
  assert.equal(lint("C++ (a+)+ [x] aaaaa", "doc", "audyt", opts).hits.filter((x) => x.term).length, 3);
});
test("maski adresów, kodu i cytatów", () => {
  assert.equal(list("„PanelPro” `PanelPro` [tekst](https://a.pl/PanelPro)\n> PanelPro").length, 0);
  assert.equal(list("PanelPro\nPanelPro").length, 2);
});
test("chronione powtórzenia i zapis odradzany", () => {
  const c = changes("Panel Pro i Panel Pro", "Panelu Pro i PanelPro");
  assert.deepEqual(
    c.map((x) => [x.id, x.counts]),
    [
      ["TERMIN-CHRONIONY", [2, 1]],
      ["ZAPIS-SLOWNIKA", [0, 1]],
    ],
  );
  assert.deepEqual(changes("PanelPro", "PanelPro"), []);
  assert.deepEqual(changes("zaloguj", "zaloguj się"), []);
  assert.deepEqual(changes("zaloguj się", "wejdź"), []);
});
test("sam wybór słownika nie wycisza innych reguł", () => {
  const r = audit("Panel Pro kosztuje 7 zł.", "PanelPro kosztuje 9 zł.", { glossary });
  assert.ok(r.changes.some((x) => x.id === "KWOTA"));
  assert.match(reportAudit(r), /Panel Pro/u);
  assert.equal(audit("Panel Pro", "PanelPro").changes.length, 0);
});
test("dane słownika pozostają tekstem", () => {
  const g = compileGlossary([{ term: "<script>alert(1)</script>", avoid: ["klik"] }]);
  const html = htmlReport(reportAudit(audit("ok", "klik", { glossary: g })));
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
});
for (const [i, data] of [
  [],
  [{}],
  [null],
  [{ term: "ok", regex: true }],
  [{ term: "X", forms: ["X"] }],
  [{ term: "x", protect: false }],
  [{ term: "a\nb" }],
  [{ term: " " }],
  [{ term: "abc", forms: "abc" }],
  [{ term: "abc", avoid: [1] }],
  [{ term: "a", protect: 0 }],
  [{ term: "A" }, { term: "Y", avoid: ["A"] }],
  [{ term: "A B" }, { term: "A  B" }],
  [{ term: "x".repeat(121) }],
  [{ term: "z\u202ew" }],
].entries())
  test("odrzucony słownik " + i, () => assert.throws(() => compileGlossary(data), /Słownik/u));
const invoke = (script, ...args) =>
  spawnSync(process.execPath, [fileURLToPath(new URL(script, import.meta.url)), ...args], {
    encoding: "utf8",
  });
test("opcja lintera", () => {
  const r = invoke("lint-pl.mjs", "--text", "PanelPro", "--glossary", path, "--json");
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).glossary.matches, 1);
});
test("brak pliku i podwojona opcja", () => {
  for (const tool of ["audit-pl.mjs", "lint-pl.mjs"]) {
    assert.equal(invoke(tool, "--glossary").status, 1);
    assert.equal(invoke(tool, "--glossary", path, "--glossary", path).status, 1);
  }
});
test("zamiana terminów przy tych samych wartościach", () => {
  const a = "Panel Pro kosztuje 14 zł.\nKarta Serwisowa kosztuje 8 zł.";
  const b = "Karta Serwisowa kosztuje 14 zł.\nPanel Pro kosztuje 8 zł.";
  assert.deepEqual(
    changes(a, b).map((c) => c.id),
    ["TERMIN-WARTOSC", "TERMIN-WARTOSC"],
  );
  assert.equal(
    changes(a, a.split("\n").reverse().join("\n")).filter((c) => c.id === "TERMIN-WARTOSC").length,
    0,
  );
});
test("bez przypisania wartości przy niejednoznacznym kontekście", () => {
  const a = "Panel Pro kosztuje 10 zł.\nKarta Serwisowa kosztuje 10 zł.";
  assert.deepEqual(changes(a, a.split("\n").reverse().join("\n")), []);
});

for (const gap of ["\n", " \n ", "\u00a0\n", "\r\n  "]) {
  test("złamanie nazwy bez zmiany liczby " + JSON.stringify(gap), () => {
    const s = "Wybierz Panel" + gap + "Pro.";
    assert.equal(scan(s).glossary.matches, 1);
    assert.deepEqual(changes("Wybierz Panel Pro.", s).filter(c => c.term), []);
  });
  test("ten sam odradzany zapis " + JSON.stringify(gap), () => {
    const s = "To karta" + gap + "naprawy.";
    assert.equal(list(s).length, 1);
    assert.deepEqual(changes(s, "To karta naprawy.").filter(c => c.term), []);
    assert.deepEqual(changes("To karta serwisowa.", s).find(c => c.term).counts, [0, 1]);
  });
}
for (const s of [
  "karta\n\nnaprawy", "karta\n \nnaprawy", "# karta\nnaprawy", "- karta\nnaprawy",
  "| karta\nnaprawy |", "A\tkarta\nnaprawy", "A   karta\nnaprawy", "karta  \nnaprawy",
  "karta\n> naprawy", "karta\n\u0060naprawy\u0060", "„karta\nnaprawy”",
  '"karta\nnaprawy"', "«karta\nnaprawy»", "https://a.pl/karta\nnaprawy", "karta\nnaprawy@a.pl",
  "karta\nnaprawy123", "karta\nnaprawy\n===", "karta\nnaprawy | cena",
]) test("granica " + JSON.stringify(s), () => {
  assert.deepEqual(list(s), []);
  assert.deepEqual(changes("tekst", s).filter(c => c.term), []);
});
test("najdłuższe hasło z kilku wierszy przesłania krótsze", () => {
  const g = compileGlossary([{term:"plan", avoid:["plan obsługi", "plan obsługi klienta"]}]);
  const r = lint("plan\nobsługi\nklienta i plan", "doc", "audyt", {glossary:g});
  assert.equal(r.glossary.matches, 2);
  assert.equal(r.hits.find(h => h.term).frag, "plan\nobsługi\nklienta");
  assert.deepEqual(list("zaloguj\nsię"), []);
  assert.equal(list("zaloguj\ndo")[0].frag, "zaloguj\ndo");
});
test("współrzędne po zamaskowanym emoji w obu raportach", () => {
  const s = "„😀” karta\n naprawy i PanelPro";
  const [a,b] = list(s);
  assert.deepEqual([a.line,a.column,a.endLine,a.frag,b.line,b.column], [1,5,2,"karta\n naprawy",2,12]);
  const result = audit("tekst",s,{glossary});
  assert.deepEqual(result.changes.find(c=>c.term).after,{line:1,column:5,endLine:2,frag:a.frag});
  for (const text of [report(scan(s)),reportAudit(result)])
    assert.match(text,/1:5.*karta naprawy/u);
});
test("przestawione nazwy w cenniku mimo złamania, bez powielania", () => {
  const a = "Panel\nPro 12 zł\nKarta Serwisowa 18 zł";
  const b = "Karta Serwisowa 12 zł\nPanel\nPro 18 zł";
  assert.equal(changes(a,b).filter(c=>c.id==="TERMIN-WARTOSC").length,2);
  assert.deepEqual(changes(a,a.replace("Panel\nPro","Panel Pro")).filter(c=>c.id==="TERMIN-WARTOSC"),[]);
});

for (const mark of ["•", "b)", "C)"]) {
  test("hasło i oznaczenie "+mark,()=>{
    assert.deepEqual(list(mark+" karta\nnaprawy"),[]);
    assert.equal(scan(mark+" Panel\nPro").glossary.matches,0);
    assert.equal(list(mark+" karta naprawy").length,1);
    assert.equal(scan(mark+" Panel Pro").glossary.matches,1);
  });
}

const styleScan = (text, entries, mode = "audyt") =>
  lint(text, "doc", mode, { glossary: compileGlossary(entries) });
const stylePositions = r => r.hits.filter(h => h.cls === "STYL").map(h => [h.line, h.column, h.frag]);
const server = { term: "serwer dedykowany", forms: ["serwera dedykowanego"], avoid: ["dedykowany serwer"] };

for (const mode of ["redakcja", "audyt"]) {
  for (const [text, expected] of [
    ["📌 serwer dedykowany i dedykowany.", [[1, 23, "dedykowany"]]],
    ["📌 serwer\r\ndedykowany i dedykowany.", [[2, 14, "dedykowany"]]],
    ["serwera\u00a0dedykowanego", []],
    ["serwera\n  dedykowanego", []],
    ["dedykowany i serwer dedykowany", [[1, 1, "dedykowany"]]],
    ["serwer\n\ndedykowany", [[3, 1, "dedykowany"]]],
    ["„serwer dedykowany” i serwer dedykowany", []],
    ["serwer dedykowany, serwer dedykowany", []],
  ]) test(mode + " chroni tylko właściwy fragment " + JSON.stringify(text), () => {
    assert.deepEqual(stylePositions(styleScan(text, [server], mode)), expected);
  });
}
for (const term of ["Nowoczesny Dom", "Warto Zauważyć", "W Chwili Obecnej", "Nowoczesny Portal Dedykowany"])
  test("nazwa również w nagłówku " + term, () => {
    for (const text of [term, "# " + term, term.split(" ").join("\n")])
      assert.deepEqual(stylePositions(styleScan(text, [{ term }])), []);
    assert.ok(styleScan("# Jak Działa " + term, [{ term }]).hits.some(h => h.id === "TITLE-CASE-naglowek"));
  });

test("ochrona nie obejmuje odradzanego zapisu ani hasła z protect=false", () => {
  const r = styleScan("dedykowany serwer i serwer dedykowany", [{ ...server, protect: false }]);
  assert.equal(stylePositions(r).length, 2);
  assert.equal(r.hits.filter(h => h.id === "ZAPIS-SLOWNIKA").length, 1);
  assert.equal(stylePositions(styleScan("dedykowany serwer", [server])).length, 1);
});
test("pozostawia typografię, normę i miary tekstu", () => {
  const text = "Dedykowany  serwer wziąść";
  const r = styleScan(text, [{ term: "Dedykowany serwer wziąść" }]);
  assert.deepEqual(r.hits.map(h => h.id), ["PODWOJNA-SPACJA", "NORMA"]);
  assert.deepEqual(r.metrics, lint(text).metrics);
});
test("wystąpienie wewnątrz dłuższego zwrotu nie unieważnia całej uwagi", () => {
  assert.deepEqual(stylePositions(styleScan("Warto zauważyć", [{ term: "Warto" }])), [[1, 1, "Warto zauważyć"]]);
});
for (const text of ["Kurs Online oraz szkolenie on-line.", "On-line i Kurs Online.", "Kurs\nOnline i tryb on-line."])
  test("nazwa nie narzuca wariantu pisowni " + JSON.stringify(text), () => {
    const entries = [{ term: "Kurs Online" }];
    assert.deepEqual(stylePositions(styleScan(text, entries)), []);
    assert.equal(styleScan(text + " Spotkanie online.", entries).hits.filter(h => h.id === "NIESPOJNY-ZAPIS").length, 1);
  });

const prices = (a,b) => changes(a,b).filter(c=>c.id === "TERMIN-WARTOSC");
for (const amount of ["16 zł.", "29,50 PLN", "7,90 zł", "1 250 zł."]) {
  const x = "Panel Pro kosztuje " + amount;
  const y = "Karta Serwisowa kosztuje " + amount;
  for (const [i,m] of [...y.matchAll(/ /gu)].entries()) {
    test("cena po przełamaniu " + amount + " miejsce " + i, () => {
      const wrapped = y.slice(0,m.index) + "\n  " + y.slice(m.index+1);
      const where = {line:1,column:1,endLine:2,frag:wrapped};
      assert.deepEqual(prices(x,wrapped.replace("\n","\r\n")).map(c=>c.after),[where]);
      assert.deepEqual(prices(wrapped,x).map(c=>c.before),[where]);
      assert.deepEqual(prices(y,wrapped),[]);
    });
  }
}

test("dwie podmienione ceny z kilkoma przełamaniami", () => {
  const x = "Panel Pro kosztuje 14 zł.\nKarta Serwisowa kosztuje 8 zł.";
  const y = "Karta\nSerwisowa\nkosztuje\n14\nzł.\nPanel Pro kosztuje\n8 zł.";
  const found = prices(x,y);
  assert.deepEqual(found.map(c=>[c.before.line,c.after.line,c.after.endLine]),[[1,1,5],[2,6,7]]);
  assert.equal(found[0].after.frag,y.split("\nPanel")[0]);
  assert.deepEqual(prices(y,"Panel Pro kosztuje 8 zł.\nKarta Serwisowa kosztuje 14 zł."),[]);
});

for (const gap of ["\n\n","  \n","\\\n","\n- ","\n# ","\n> ","\n| ","\n\t","\n   "])
  test("cena poza granicą " + JSON.stringify(gap), () => {
    assert.deepEqual(prices("Panel Pro kosztuje 29 zł.", "Karta Serwisowa kosztuje" + gap + "29 zł."),[]);
  });

test("niejednoznaczne, zamaskowane i niezależne kwoty", () => {
  const a = "Panel Pro kosztuje 16 zł.";
  const b = "Karta Serwisowa kosztuje\n16 zł.";
  for (const x of [a+"\n"+b, b+"\n"+b, b+"\n---", b+" za sztukę.", b+" Panel Pro", b+" https://example.org", b.replace("16","„16”")])
    assert.deepEqual(prices(a,x),[]);
  assert.deepEqual(prices("Panel Pro 16 zł.", "Karta Serwisowa\n16 zł."),[]);
  assert.deepEqual(prices("Panel Pro kosztuje 16 zł.", "Karta Serwisowa kosztuje\n16 EUR."),[]);
});

test("pełny kontekst i powtórzone kwoty z liczbą mnogą", () => {
  const names = compileGlossary([{term:"Bilety Rodzinne"},{term:"Bilety Grupowe"}]);
  const check = (a,b) => audit(a,b,{glossary:names}).changes.filter(c=>c.id === "TERMIN-WARTOSC");
  const a = "Bilety Rodzinne kosztują 1 240,90 PLN.";
  const b = "Bilety Grupowe\nkosztują\n1\n240,90\nPLN.";
  assert.deepEqual(check(a,b).map(c=>c.after),[{line:1,column:1,endLine:5,frag:b}]);
  assert.deepEqual(check(a,b+"\n"+a),[]);
  assert.deepEqual(check(a,b.replace("240,90","240,91")),[]);
  assert.deepEqual(check(a,b.replace("1\n","1\n\n")),[]);
  const long = b.replace("1\n","2\n001\n");
  assert.deepEqual(check(a.replace("1 240","2 001 240"),long).map(c=>c.after),[{line:1,column:1,endLine:6,frag:long}]);
  assert.deepEqual(check(a.replace("1 240","2 002 240"),long),[]);
});

test("dalsze hasło w wierszu z kwotą przerywa kontekst", () => {
  const names = compileGlossary([{term:"Pakiet"},{term:"Abonament"},{term:"PLN"}]);
  const r = audit("Pakiet kosztuje 12 PLN.", "Abonament kosztuje\n12 PLN.", {glossary:names});
  assert.deepEqual(r.changes.filter(c=>c.id==="TERMIN-WARTOSC"),[]);
});

test("przeniesienie kompletnych pozycji, a nie zmiana kwot", () => {
  const x = "Panel Pro kosztuje 14 zł.\n\nKarta Serwisowa kosztuje 8 zł.";
  const y = "Karta\nSerwisowa kosztuje 8 zł.\n\nPanel Pro kosztuje\n14 zł.";
  for (const [a,b] of [[x,y],[y,x],[x,y.replaceAll("\n"," ").replace("  ","\n")]]) {
    assert.deepEqual(changes(a,b),[]);
    assert.deepEqual(audit(a,b).changes.map(c=>c.id),["KWOTA","KWOTA"]);
  }
  for (const [a,b] of [
    [x,y.replace("14","15")],
    [x,y.replace("8 zł","8 EUR")],
    [x,y.replace("Panel Pro","Inna nazwa")],
    [x+"\nKoszt dodatkowy 10 zł.",y+"\nKoszt dodatkowy 11 zł."],
    [x+"\nPanel Pro kosztuje 9 zł.",y+"\nPanel Pro kosztuje 9 zł."],
    [x,y.replace("kosztuje","kosztował")],
    [x,y.replace("8 zł","8 zł netto")],
  ]) assert.ok(changes(a,b).some(c=>c.id==="KWOTA"),b);
});

test("hasło po zamknięciu prostego cudzysłowu przez trzy wiersze", () => {
  const text = 'Wpis "Wybierz\nPanelPro\nna liście". 📌 PanelPro.';
  assert.deepEqual(list(text).map(h=>[h.line,h.column]),[[3,15]]);
  assert.deepEqual(changes(text,text.replace("PanelPro","Panel Pro")).map(c=>c.id),["CYTAT"]);
});

for (const part of ["kontakt@example.org", "[plik](https://example.org/a)", "`nazwa`"]) {
  test("termin po zamknięciu cytatu z wtrąceniem " + part, () => {
    const row = 'PanelPro". 🙂 PanelPro.';
    const text = 'Opis "Otwórz ' + part + ' i\n' + row;
    assert.deepEqual(list(text).map(h=>[h.line,h.column]),[[2,[...row.slice(0,row.lastIndexOf("PanelPro"))].length+1]]);
    assert.deepEqual(changes(text,text.replace("PanelPro","Panel Pro")).map(c=>c.id),["CYTAT"]);
  });
}

for (const amount of ["1 200 PLN", "1200,00 zł.", "1\u202f200,00 PLN.", "1 200 zł", "1200\nzł", "1\n200,00\nPLN."]) {
  const x = "Panel Pro kosztuje 1 200 zł.\nKarta Serwisowa kosztuje 40,50 zł.";
  const y = "Karta Serwisowa kosztuje "+amount+"\nPanel Pro kosztuje 40,50 PLN";
  test("zamiana nazw i nowy zapis cen "+amount, () => {
    for (const [a,b] of [[x,y],[y,x]]) {
      const result = changes(a,b);
      assert.deepEqual(result.map(c=>c.id),["TERMIN-WARTOSC","TERMIN-WARTOSC"]);
      assert.equal(result[0].before.frag,a.split("\n"+(a===x?"Karta":"Panel"))[0]);
    }
    const reordered = "Karta Serwisowa kosztuje 40,50 PLN\nPanel Pro kosztuje "+amount;
    assert.deepEqual(changes(x,reordered),[]);
    assert.deepEqual(changes(reordered,x),[]);
    assert.ok(changes(x,reordered.replace("40,50","40,51")).some(c=>c.id==="KWOTA"));
  });
}
for (const amount of ["1200,01 zł","12,00 zł","1.200 zł","1 200 EUR","1200 zł netto","1200 PLN za sztukę","1200–1300 zł","1200,00 USD","1 20 0 zł"]) {
  test("odmienna lub niepewna kwota "+amount, () => {
    assert.deepEqual(prices("Panel Pro kosztuje 1 200 zł.","Karta Serwisowa kosztuje "+amount),[]);
  });
}
test("powtórka ceny w innym zapisie",()=>{
  const x = "Panel Pro kosztuje 20 zł.\nKarta Serwisowa kosztuje 20,00 PLN.";
  const y = "Karta Serwisowa kosztuje 20 zł.\nPanel Pro kosztuje 20,00 PLN.";
  assert.deepEqual(changes(x,y),[]);
});
test("kwoty powyżej dokładności liczbowej JS",()=>{
  const x = "Panel Pro kosztuje 9007199254740992,01 PLN.";
  assert.deepEqual(prices(x,"Karta Serwisowa kosztuje 9007199254740992,02 zł."),[]);
  assert.equal(prices(x,"Karta Serwisowa kosztuje 9 007 199 254 740 992,01 zł.").length,1);
});

test("pełny dowód różnicy jednego grosza po podziale między grupami cyfr",()=>{
  const glossary = compileGlossary([{term:"📚 Plan 500"}]);
  const a = "📚 Plan 500 kosztuje 2030001,92 zł.";
  const b = "📚 Plan 500 kosztuje 2\r\n 030\r\n 001,93\r\n PLN.";
  const result = audit(a,b,{glossary}).changes;
  assert.deepEqual(result.map(c=>c.id),["KWOTA"]);
  assert.deepEqual(result[0].after,{line:1,column:21,endLine:4,frag:"2\n 030\n 001,93\n PLN"});
  assert.deepEqual(audit(a,b.replace(",93",",92"),{glossary}).changes,[]);
});
for (const gap of ["\n\n","  \n","\\\n","\n- ","\n# ","\n| ","\n\t"]) {
  test("nie łącz grup cyfr przez granicę "+JSON.stringify(gap),()=>{
    const a = "Panel Pro kosztuje 1200 zł.";
    const b = "Panel Pro kosztuje 1"+gap+"200 zł.";
    assert.ok(changes(a,b).some(c=>c.id==="KWOTA"));
    assert.deepEqual(prices(a,b.replace("Panel Pro","Karta Serwisowa")),[]);
  });
}
test("bez słownika lub pełnej ceny pozostaw kontrolę osobnych liczb",()=>{
  const a = "Panel Pro kosztuje 1200 zł.", b = "Panel Pro kosztuje 1\n200 zł.";
  assert.ok(audit(a,b).changes.some(c=>c.id==="LICZBA"));
  assert.ok(changes(a,b+" za miesiąc").some(c=>c.id==="LICZBA"));
  assert.ok(changes(a,b+" netto").some(c=>c.id==="KWOTA"));
});

test("dwie powtarzające się ceny przy czterech nazwach",()=>{
  const names = ["Rysunek", "Malarstwo", "Rzeźba", "Taniec"];
  const glossary = compileGlossary(names.map(term=>({term})));
  const list = rows => rows.map((name,i)=>name+" kosztuje "+(i<2?"80 zł.":"160 zł.")).join("\n");
  const a = list(names);
  const b = list(["Rysunek","Rzeźba","Malarstwo","Taniec"]).replace("Malarstwo kosztuje 160 zł.","Malarstwo kosztuje\n160,00 PLN.");
  const found = audit(a,b,{glossary});
  assert.deepEqual(found.changes.map(c=>[c.id,c.before.line,c.after.line]),[["KWOTA",2,3],["KWOTA",3,2]]);
  assert.match(reportAudit(found),/Malarstwo/u);
  assert.equal(found.changes[0].after.endLine,4);
  assert.deepEqual(audit(a,list(["Malarstwo","Rysunek","Taniec","Rzeźba"]),{glossary}).changes,[]);
  // Bez tych nazw w słowniku zostaje ogólny sygnał o zamianie między zdaniami.
  assert.deepEqual(audit(a,b).changes.map(c=>c.id),["ZAMIANA"]);
  assert.deepEqual(audit(a,b,{glossary:compileGlossary([{term:"Malarstwo"}])}).changes.map(c=>c.id),["ZAMIANA"]);
});

test("dwie unikalne ceny obok powtórzonej, bez podwójnego raportu",()=>{
  const names=["Basen","Hala","Kort","Boisko"];
  const glossary=compileGlossary(names.map(term=>({term})));
  const list=values=>values.map((n,i)=>names[i]+" kosztuje "+n+" zł.").join("\n");
  const x = list([50,50,45,65]), y = list([50,50,65,45]);
  assert.deepEqual(audit(x,y,{glossary}).changes.map(c=>c.id),["TERMIN-WARTOSC","TERMIN-WARTOSC"]);
  const z = list([50,50,65,46]);
  assert.ok(audit(x,z,{glossary}).changes.some(c=>c.id==="KWOTA" && c.after.frag.includes("46 zł")));
});

test("chroniona nazwa czynności po czasowniku dokonać",()=>{
  for (const sep of [" ","\n"]) {
    const text = "Rada dokonała"+sep+"oceny projektu.";
    for (const term of ["oceny projektu","dokonała oceny","dokonała"])
      assert.ok(!lint(text,"doc","redakcja",{glossary:compileGlossary([{term}])}).hits.some(h=>h.id==="PERYFRAZA-analityczna"));
  }
});

const offers = compileGlossary([{term:"Pakiet Morski",avoid:["PakietMorski"]},{term:"Pakiet Leśny"}]);
for (const [label,unit,id] of [
  ["Limit: ","GB","MIARA"], ["Cena: ","zł","KWOTA"], ["","dni","MIARA"], ["W cenie: ","godzin","MIARA"],
]) test("wartość pod nazwą pakietu ze słownika "+unit,()=>{
  const entry = (title,n) => "## Pakiet "+title+"\r\n\r\n"+label+n+" "+unit;
  const pair = (a,b) => a+"\r\n\r\n"+b;
  const x = entry("Morski",10), y = entry("Leśny",20);
  const check = (a,b) => audit(pair(x,y),pair(a,b),{glossary:offers}).changes;
  assert.deepEqual(check(y,x),[]);
  assert.deepEqual(check(entry("Leśny",10),entry("Morski",20)).map(c=>[c.id,c.before.line,c.after.line]),[[id,3,7],[id,7,3]]);
  assert.equal(check(y,entry("Morski",30)).length,1);
});
for (const [x,y] of [
  ["# Pakiet Morski","## Pakiet Leśny"],["# Pakiet Morski","# Pakiet Morski"],
  ["Pakiet Morski","Pakiet Leśny"],["# PakietMorski","# Pakiet Leśny"],
  ["# Etap pierwszy","# Etap drugi"],["# Pakiet Morski dla szkół","# Pakiet Leśny dla szkół"],
]) test("niepewne przypisanie limitu "+x+" / "+y,()=>{
  const a = x+"\nLimit: 5 GB", b = y+"\nLimit: 10 GB";
  const terms = x.includes("Etap") ? compileGlossary([{term:"Etap pierwszy"},{term:"Etap drugi"}]) : offers;
  assert.ok(audit(a+"\n"+b,b+"\n"+a,{glossary:terms}).changes.some(c=>c.id==="MIARA"));
});

test("W cenie przy różnych ofertach i przy dwóch nazwach tej samej oferty",()=>{
  const text = "# Pakiet Morski\nW cenie: 5 GB\n# Pakiet Leśny\nW cenie: 10 GB";
  const conflicts = (s,g) => lint(s,"doc","audyt",{glossary:g}).hits.filter(h=>h.id==="KONFLIKT-WARTOSCI");
  assert.deepEqual(conflicts(text,offers),[]);
  assert.equal(conflicts(text).length,1);
  assert.equal(conflicts(text,compileGlossary([{term:"Pakiet Morski",forms:["Pakiet Leśny"]}])).length,1);
  assert.equal(conflicts(text.replace("Leśny","Morski"),offers).length,1);
  assert.equal(conflicts(text.replace("Pakiet Leśny","Uwaga"),offers).length,1);
});
test("przeniesienie ofert nie ukrywa zmiany jednostki ani etykiety",()=>{
  const x = "# Pakiet Morski\nLimit: 12 MB", y = "# Pakiet Leśny\nLimit: 30 MB";
  const check = next => audit(x+"\n"+y,y+"\n"+next,{glossary:offers}).changes;
  const delta = check(x.replace("MB","GB"));
  assert.deepEqual(delta.map(c=>[c.id,c.before.frag,c.after.frag]),[["MIARA","12 MB","12 GB"]]);
  assert.ok(check(x.replace("Limit","W cenie")).length);
  assert.ok(check(x+"\nDo wykorzystania w weekend.").length);
});

test("zastrzeżona nazwa po ulec w następnym wierszu",()=>{
  for (const term of ["ulec","zmianie","ulec zmianie"]) {
    const glossary = compileGlossary([{term}]);
    assert.ok(!lint("Plan może ulec\nzmianie.","doc","redakcja",{glossary}).hits.some(h=>h.id==="PERYFRAZA-analityczna"));
  }
});

const tariff = (group,value,label="Limit: ",unit="GB") =>
  "## Dla "+group+"\n### Pakiet Morski\n"+label+value+" "+unit;
for (const [label,unit,id] of [
  ["Cena: ","zł","KWOTA"], ["W cenie: ","dni","MIARA"], ["","MB","MIARA"],
]) test("oferta dla różnych odbiorców, "+unit,()=>{
  const text = (a,b) => tariff(a,10,label,unit)+"\n"+tariff(b,20,label,unit);
  const x = text("firm","szkół"), y = text("szkół","firm");
  const check = (v) => audit(x,v,{glossary:offers}).changes;
  assert.deepEqual(check(y).map(c=>[c.id,c.before.line,c.after.line]),[[id,3,6],[id,6,3]]);
  assert.deepEqual(check(tariff("szkół",20,label,unit)+"\n"+tariff("firm",10,label,unit)),[]);
});
test("kolejność odbiorców i planów w ramach działu",()=>{
  const section = (group,a,b) => tariff(group,a)+"\n### Pakiet Leśny\nLimit: "+b+" GB";
  const x = section("firm",10,20)+"\n"+section("małych szkół",30,40);
  const y = section("małych szkół",30,40)+"\n## Dla firm\n### Pakiet Leśny\nLimit: 20 GB\n### Pakiet Morski\nLimit: 50 GB";
  assert.deepEqual(audit(x,y,{glossary:offers}).changes.map(c=>[c.id,c.before.line,c.after.line]),[["MIARA",3,10]]);
});
for (const [reason,modify] of [
  ["poziom",s=>s.replaceAll("### ","#### ")],
  ["powtórka",s=>s.replace("Dla szkół","Dla firm")],
  ["pusta grupa",s=>"## Dla dzieci\n"+s],
  ["bez grupy",s=>s.replace("## Dla firm\n","")],
  ["opis grupy",s=>s.replace("Dla firm","Najpierw firmy")],
  ["dwa takie same pakiety",s=>s.replace("## Dla szkół","### Pakiet Morski\nLimit: 17 GB\n## Dla szkół")],
]) test("niejednoznaczne grupy w cenniku, "+reason,()=>{
  const a=tariff("firm",10),b=tariff("szkół",20);
  assert.ok(audit(modify(a+"\n"+b),modify(b+"\n"+a),{glossary:offers}).changes.some(c=>c.id==="MIARA"));
});
test("oferty dla grup, wspólne hasło i forma dozwolona",()=>{
  const text = tariff("firm",10,"W cenie: ")+"\n"+tariff("szkół",20,"W cenie: ");
  const alt = tariff("szkół",20,"W cenie: ")+"\n"+tariff("firm",10,"W cenie: ");
  const glossary = compileGlossary([{term:"Pakiet Morski",forms:["Plan Morski"]}]);
  assert.deepEqual(audit(text,alt.replaceAll("Pakiet","Plan"),{glossary}).changes,[]);
  const conflicts = s=>lint(s,"doc","audyt",{glossary}).hits.filter(h=>h.id==="KONFLIKT-WARTOSCI");
  assert.deepEqual(conflicts(text),[]);
  assert.equal(conflicts(text.replace("szkół","firm")).length,1);
});
test("zmiana jednostki, etykiety albo grupy nie pozwala uznać cennika za przestawiony",()=>{
  const a=tariff("firm",10,"Cena: ","zł"),b=tariff("szkół",20,"Cena: ","zł");
  for (const edit of [b.replace("szkół","studentów"),b.replace("20 zł","20 GB"),b.replace("Cena","Limit")])
    assert.ok(audit(a+"\n"+b,edit+"\n"+a,{glossary:offers}).changes.length);
});

for (const day of ["Jutro","Dziś","Piątek"]) test("nazwa taryfy zawiera określenie czasu "+day,()=>{
  const t = "Taryfa "+day, u = "Karta Mewa";
  const glossary = compileGlossary([{term:t},{term:u}]);
  const offer = (name,n)=>"## "+name+"\nLimit: "+n+" GB";
  const a = offer(t,5), b = offer(u,10), text = a+"\n"+b;
  assert.deepEqual(audit(text,b+"\n"+a,{glossary}).changes,[]);
  assert.deepEqual(audit(text,offer(u,5)+"\n"+offer(t,10),{glossary}).changes.map(c=>[c.id,c.before.line,c.after.line]),[["MIARA",2,4],["MIARA",4,2]]);
  assert.ok(audit(text,b+"\n"+a).changes.length);
  assert.ok(audit(text+"\nZgłoś się jutro.",text+"\nZgłoś się dziś.",{glossary}).changes.some(c=>c.id==="TERMIN"));
});
test("zmiana określenia czasu w nazwie mimo wspólnego hasła",()=>{
  const glossary=compileGlossary([{term:"Plan Jutro",forms:["Plan Wczoraj"]},{term:"Plan Ogród"}]);
  const a="## Plan Jutro\n5 GB\n## Plan Ogród\n10 GB";
  assert.ok(audit(a,a.replace("Jutro","Wczoraj"),{glossary}).changes.some(c=>c.id==="TERMIN"));
});

test("chroniony człon dwuwyrazowej peryfrazy", () => {
  for (const [start, verb, noun, tail] of [
    ["Musimy", "podjąć", "decyzję", "kredytową"],
    ["Trzeba", "składać", "wniosek", "urlopowy"],
    ["Możesz", "składać", "podpis", "elektroniczny"],
    ["Termin może", "ulec", "zmianie", "jutro"],
  ]) {
    const text = "📌 " + start + " " + verb + "\u00a0" + noun + "\n" + tail + ".";
    const count = row => lint(text, "doc", "audyt", {glossary:compileGlossary([row])})
      .hits.filter(h => h.id === "PERYFRAZA-analityczna").length;
    for (const term of [verb, noun, start + " " + verb, noun + " " + tail])
      assert.equal(count({term}), 0, term);
    assert.equal(count({term:tail}), 1);
    assert.equal(count({term:noun, protect:false, avoid:["inna forma"]}), 1);
    assert.equal(count({term:"inna forma", avoid:[noun]}), 1);
  }
});

const emphasis = compileGlossary([{term:"Strefa próbna",avoid:["Strefa testowa","Strefa prób"]}]);
const mdPair = (x,y) => audit(x,y,{glossary:emphasis,markdown:[true,true]});
for (const name of ["**Strefa** próbna","Strefa *próbna*","**Strefa** **próbna**",
  "Strefa\n**próbna**","*Strefa* próbna","**Strefa**\r\n*próbna*"]) {
  test("wyróżniony człon nazwy w Markdown "+JSON.stringify(name),()=>{
    const s="🌳 "+name+".";
    const r=mdPair("🌳 Strefa próbna.",s);
    assert.deepEqual(r.changes,[]);
    const c=mdPair(s,"🌳 Strefa.").changes.find(c=>c.id==="TERMIN-CHRONIONY");
    assert.equal(c.before.frag,name.replace("\r",""));
    assert.equal(c.before.column,3);
    assert.equal(c.before.endLine,name.includes("\n")?2:undefined);
    assert.equal(lint(s,"doc","korekta",{glossary:emphasis,markdown:true}).glossary.matches,1);
  });
}
for (const s of ["Strefa **próbna*","Strefa \\*próbna*",
  "Strefa `**próbna**`","Strefa „**próbna**”","Strefa *próbna*X","Strefa\n\n**próbna**",
  "Strefa\n- **próbna**","Strefa | **próbna**","Strefa https://example.test/**próbna**"]) {
  test("nie łącz nazwy w Markdown "+JSON.stringify(s),()=>{
    assert.equal(mdPair("Strefa próbna",s).glossary.after,0);
  });
}
test("forma niezalecana z wyróżnieniem, ta sama i różna",()=>{
  const text="🌳 **Strefa** testowa.";
  assert.deepEqual(mdPair("🌳 Strefa testowa.",text).changes,[]);
  const r=mdPair("🌳 Strefa prób.",text);
  assert.deepEqual(r.changes.map(c=>c.id),["ZAPIS-SLOWNIKA"]);
  assert.deepEqual(r.changes[0].after,{line:1,column:3,frag:"**Strefa** testowa"});
});
test("gwiazdki wpisane do słownika pozostają dosłowne",()=>{
  const glossary=compileGlossary([{term:"Strefa próbna"},{term:"Strefa **próbna**"}]);
  const r=audit("Strefa próbna","Strefa **próbna**",{glossary,markdown:[true,true]});
  assert.equal(r.changes.filter(x=>x.id==="TERMIN-CHRONIONY").length,2);
});
test("tylko plik Markdown traktuje gwiazdki jako wyróżnienie",()=>{
  const s="Strefa **próbna**.";
  const r=audit(s,s,{glossary:emphasis,markdown:[false,true]});
  assert.equal(r.glossary.before,0);
  assert.equal(r.glossary.after,1);
  assert.equal(lint(s,"doc","audyt",{glossary:emphasis}).glossary.matches,0);
});
test("wyróżnienie i zamiana cen w Markdown",()=>{
  const a="Panel Pro kosztuje 14 zł.\nKarta Serwisowa kosztuje 8 zł.";
  const b="**Karta** Serwisowa kosztuje 14 zł.\nPanel *Pro* kosztuje 8 zł.";
  const r=audit(a,b,{glossary,markdown:[true,true]});
  assert.deepEqual(r.changes.map(c=>c.id),["TERMIN-WARTOSC","TERMIN-WARTOSC"]);
});
test("wyróżnienie i dłuższa nazwa ze słownika",()=>{
  const glossary=compileGlossary([{term:"Karta"},{term:"Karta próby"}]);
  const r=audit("Karta próby.","**Karta** *próby*.",{glossary,markdown:[true,true]});
  assert.deepEqual(r.changes,[]);
  assert.equal(r.glossary.after,1);
});

for(const name of ["_Strefa_ próbna","Strefa __próbna__","__Strefa próbna__","_Strefa próbna_",
  "_Strefa_ _próbna_","__Strefa__\n*próbna*","**Strefa** _próbna_","__Strefa próbna__"]) {
  test("podkreślenie w nazwie Markdown "+JSON.stringify(name),()=>{
    const s="🌳 "+name+".";
    assert.deepEqual(mdPair("🌳 Strefa próbna.",s).changes,[]);
    const c=mdPair(s,"🌳 Strefa.").changes.find(c=>c.id==="TERMIN-CHRONIONY");
    assert.equal(c.before.frag,name);
    assert.equal(c.before.column,3);
    assert.equal(c.before.endLine,name.includes("\n")?2:undefined);
    assert.equal(lint(s,"doc","korekta",{glossary:emphasis,markdown:true}).glossary.matches,1);
  });
}
for(const s of ["_Strefa próbna","Strefa próbna__","_Strefa próbna_2","Strefa_próbna",
  "__Strefa próbna_","Strefa \\_próbna_","X_Strefa próbna_",
  "Strefa _próbna_plik","_Strefa `próbna`_","„_Strefa próbna_”"]) {
  test("podkreślenie poza zakresem Markdown "+s,()=>{
    assert.equal(mdPair("Strefa próbna",s).glossary.after,0);
  });
}
test("podkreślenie w środku identyfikatora obok nazwy",()=>{
  const glossary=compileGlossary([{term:"Strefa próbna"},{term:"Kod_klienta"}]);
  const r=audit("Strefa próbna Kod_klienta","_Strefa próbna_ Kod_klienta",{glossary,markdown:[true,true]});
  assert.equal(r.glossary.after,2);
  assert.deepEqual(r.changes,[]);
});
test("dosłowne podkreślenia ze słownika bez utraty obsługi gwiazdek",()=>{
  const glossary=compileGlossary([{term:"Strefa próbna"},{term:"Strefa _próbna_"}]);
  const r=audit("Strefa *próbna*","Strefa _próbna_",{glossary,markdown:[true,true]});
  assert.deepEqual(r.changes.map(c=>c.term),["Strefa próbna","Strefa _próbna_"]);
});
test("część wyróżnionej frazy zachowuje granice jednego słowa",()=>{
  const glossary=compileGlossary([{term:"Strefa"},{term:"testowa"}]);
  const r=audit("_Strefa testowa_","Inna nazwa.",{glossary,markdown:[true,true]});
  assert.deepEqual(r.changes.map(c=>c.before),[{frag:"Strefa",line:1,column:2},{frag:"testowa",line:1,column:9}]);
});

for(const title of ["**Pakiet Morski**","_Pakiet_ Morski","Pakiet __Morski__","*Pakiet* **Morski**"]) {
  test("cena i limit pod wyróżnionym tytułem "+title,()=>{
    const check=(a,b)=>audit(a,b,{glossary:offers,markdown:[true,true]}).changes;
    for(const [label,unit,id] of [["Cena: ","zł","KWOTA"],["Limit: ","GB","MIARA"]]){
      const one=(name,n)=>"## "+name+"\n"+label+n+" "+unit;
      const x=one(title,30)+"\n"+one("Pakiet Leśny",50);
      assert.deepEqual(check(x,one("Pakiet Leśny",50)+"\n"+one("Pakiet Morski",30)),[]);
      const r=check(x,one("Pakiet Leśny",30)+"\n"+one("Pakiet Morski",50));
      assert.deepEqual(r.map(c=>[c.id,c.before.line,c.after.line]),[[id,2,4],[id,4,2]]);
    }
  });
}
test("wyróżnione tytuły z odrębnymi grupami klientów",()=>{
  const section=(where,price)=>"# Dla "+where+"\n## Pakiet _Morski_\nCena: "+price+" zł";
  const x=section("szkół",13)+"\n"+section("firm",25);
  const y=section("firm",13)+"\n"+section("szkół",25);
  const r=audit(x,y,{glossary:offers,markdown:[true,true]});
  assert.deepEqual(r.changes.map(c=>[c.id,c.before.line,c.after.line]),[["KWOTA",3,6],["KWOTA",6,3]]);
});
test("wyróżnienie grupy odbiorców i sortowanie ofert Markdown",()=>{
  const section=(where,price)=>"# "+where+"\n## **Pakiet Morski**\nCena: "+price+" zł";
  const x=section("Dla **szkół**",13)+"\n"+section("_Dla firm_",25);
  const y=section("Dla firm",25)+"\n"+section("Dla szkół",13);
  assert.deepEqual(audit(x,y,{glossary:offers,markdown:[true,true]}).changes,[]);
});
for(const currency of ["zł","PLN"]) {
  test("grosze przy tej samej liczbie złotych pod nagłówkiem "+currency,()=>{
    const card=(name,value)=>"## Pakiet "+name+"\nCena: "+value+" "+currency;
    const x=card("Morski","49,01")+"\n"+card("Leśny","49,10");
    const sort=card("Leśny","49,10")+"\n"+card("Morski","49,01");
    const swap=card("Leśny","49,01")+"\n"+card("Morski","49,10");
    assert.deepEqual(audit(x,sort,{glossary:offers}).changes,[]);
    const r=audit(x,swap,{glossary:offers});
    assert.deepEqual(r.changes.map(c=>[c.id,c.before.line,c.after.line]),[["KWOTA",2,4],["KWOTA",4,2]]);
    assert.equal(r.changes[0].before.frag,"49,01 "+currency);
    assert.equal(r.changes[0].after.frag,"49,10 "+currency);
  });
}
for(const value of ["8,00 GB","8,25 godzin","8,99 EUR","8.00 zł","8,2 PLN","8,125 zł"]) {
  test("poza zakresem groszy w kartach "+value,()=>{
    assert.equal(offerCards(["## Pakiet Morski",value,"## Pakiet Leśny","10 zł"],offers),undefined);
  });
}
test("grosze zerowe w karcie oferty",()=>{
  const text="## Pakiet Morski\nCena: 9 zł\n## Pakiet Leśny\nCena: 10 zł";
  assert.deepEqual(audit(text,text.replace("9 zł","9,00 zł"),{glossary:offers}).changes,[]);
});
for(const gap of [" ","\u00a0","\u202f"]) {
  test("grupy cyfr w cenie i przypisanie do nagłówka "+JSON.stringify(gap),()=>{
    const price="12 345 678,01".replaceAll(" ",gap);
    const card=(name,n)=>"## Pakiet "+name+"\nCena: "+n+" zł";
    const x=card("Morski",price)+"\n"+card("Leśny","2 080,00");
    const sort=card("Leśny","2080")+"\n"+card("Morski","12345678,01");
    const swap=card("Leśny",price)+"\n"+card("Morski","2080");
    assert.deepEqual(audit(x,sort,{glossary:offers}).changes,[]);
    const r=audit(x,swap,{glossary:offers});
    assert.deepEqual(r.changes.map(c=>[c.id,c.before.line,c.after.line]),[["KWOTA",2,4],["KWOTA",4,2]]);
    assert.equal(r.changes[0].before.frag,price+" zł");
  });
}
for(const value of ["123 456 789 zł","100000000 zł","10 01 zł","11 1234 PLN","1 23 456,05 zł","1 200,005 zł"]) {
  test("poza zakresem grupowania w karcie "+value,()=>{
    assert.equal(offerCards(["## Pakiet Morski",value,"## Pakiet Leśny","10 zł"],offers),undefined);
  });
}
for(const gap of ["  ","   ","\t"," \u00a0"]) {
  test("granica kolumn w wierszu karty "+JSON.stringify(gap),()=>{
    const s=["## Pakiet Morski","Cena: 2"+gap+"100 zł","## Pakiet Leśny","10 zł"];
    assert.equal(offerCards(s,offers),undefined);
  });
}
for(const unit of ["GB","MB","dni","godzin"]) {
  test("przeniesiony limit w tysiącach "+unit,()=>{
    const row=(name,n)=>"## Pakiet "+name+"\nLimit: "+n+" "+unit;
    const x=row("Morski","1 200")+"\n"+row("Leśny","900");
    const y=row("Leśny","900")+"\n"+row("Morski","1200");
    assert.deepEqual(audit(x,y,{glossary:offers}).changes,[]);
    const z=row("Leśny","1200")+"\n"+row("Morski","900");
    assert.deepEqual(audit(x,z,{glossary:offers}).changes.map(c=>c.id),["MIARA","MIARA"]);
  });
}

for (const mark of ["*", "**", "_", "__"]) {
  test("dedykacja i oferta wyróżnione w Markdown " + mark, () => {
    const wrap = s => mark + s + mark;
    const run = text => lint(text,"doc","redakcja",{markdown:true});
    for (const [noun, count] of [["wierszu",0], ["pakiecie",1]]) {
      for (const phrase of [
        wrap(noun) + " dedykowanym babci", noun + " " + wrap("dedykowanym") + " babci",
        noun + " dedykowanym " + wrap("babci"), wrap(noun + " dedykowanym") + " babci",
        wrap(noun + " dedykowanym babci"), wrap(noun) + "\ndedykowanym babci",
        noun + " dedykowanym\n" + wrap("babci")
      ]) {
        const s = "🎵 O " + phrase + ".";
        const r = run(s);
        const hits = r.hits.filter(h=>h.id === "KALKA/wata");
        assert.equal(hits.length,count,s);
        if (count) {
          const prefix = s.slice(0,s.indexOf("dedykowanym")).split("\n");
          assert.deepEqual([hits[0].line,hits[0].column,hits[0].frag],
            [prefix.length,[...prefix.at(-1)].length+1,"dedykowanym"]);
        }
        assert.ok(!r.hits.some(h=>h.id === "PODWOJNA-SPACJA"));
      }
    }
  });
  test("wyróżnienie nie zmienia ochrony terminu " + mark, () => {
    const text = "Koszt serwera "+mark+"dedykowanego"+mark+". Cena pakietu "+mark+"dedykowanego"+mark+".";
    for (const protect of [true,false]) {
      const glossary = compileGlossary([{...server,protect}]);
      const r = lint(text,"doc","redakcja",{markdown:true,glossary});
      const hits = r.hits.filter(h=>h.id === "KALKA/wata");
      assert.equal(hits.length,protect?1:2);
      assert.equal(hits.at(-1).column,text.lastIndexOf("dedykowanego")+1);
    }
  });
}

test("dosłowne podkreślenia i identyfikatory w skanie stylu", () => {
  const x = "Koszt _dedykowanego_ pakietu.";
  const hits = (s,opts) => lint(s,"doc","redakcja",opts).hits.filter(h => h.id === "KALKA/wata");
  assert.equal(hits(x,{}).length,0);
  assert.equal(hits(x,{markdown:true}).length,1);
  for (const term of ["_hasło_", "*hasło* _etykieta_"]) {
    assert.equal(hits(x,{markdown:true,glossary:compileGlossary([{term}])}).length,0);
  }
  for (const s of ["A_dedykowany_B", "x _dedykowany_wariant", "`_dedykowany_`", "„_dedykowany_”", "adres _dedykowany", "_dedykowany_.pl"]) {
    assert.equal(hits(s,{markdown:true}).length,0,s);
  }
});

for (const phrase of ["**W** oparciu o", "W __oparciu__ o", "W oparciu _o_", "*W* oparciu **o**"])
  test("pełny cytat przy wyróżnieniu części zwrotu " + phrase, () => {
    const prefix = "📌 **Projekt**. ";
    const text = prefix + phrase + " dokumentację.";
    const r = lint(text,"doc","redakcja",{markdown:true});
    assert.deepEqual(stylePositions(r),[[1,[...prefix].length+1,phrase]]);
    const glossary = compileGlossary([{term:"W oparciu o"}]);
    assert.deepEqual(stylePositions(lint(text,"doc","redakcja",{markdown:true,glossary})),[]);
  });

test("wyróżnienie zachowuje odstęp, kolumny pozostają rozdzielone", () => {
  const scan = s => stylePositions(lint(s, "doc", "redakcja", {markdown:true}));
  assert.deepEqual(scan("**Celem** badania jest pomiar odległości."), []);
  assert.deepEqual(scan("**Celem** omówienia sprawy przyjechał do nas."), [[1,3,"Celem"]]);
  assert.deepEqual(scan("W **oparciu**  o wykaz."), []);
  assert.deepEqual(scan("W **oparciu**\to wykaz."), []);
});

for (const mark of ["_", "__", "*", "**"]) {
  test("pełny cytat przy jednym podziale wewnątrz " + mark, () => {
    const name = mark+"Strefa\npróbna"+mark;
    const s = "🌳 "+name+".";
    assert.deepEqual(mdPair("🌳 Strefa próbna.", s).changes, []);
    const c = mdPair(s,"Brak.").changes.find(h=>h.id==="TERMIN-CHRONIONY");
    assert.deepEqual(c.before,{line:1,column:3,endLine:2,frag:name});
    const r = lint(s,"doc","audyt",{glossary:emphasis,markdown:true});
    assert.equal(r.glossary.matches,1);
  });

  test("hasło i sąsiednia dedykacja w dwóch wierszach " + mark, () => {
    const s = "O "+mark+"wierszu\ndedykowanym babci"+mark+". Koszt "+mark+"serwera\ndedykowanego"+mark+". Cena pakietu dedykowanego rodzicom.";
    const r = lint(s,"doc","redakcja",{glossary:compileGlossary([server]),markdown:true});
    assert.equal(r.glossary.matches,1);
    assert.deepEqual(stylePositions(r),[[3, s.split("\n")[2].lastIndexOf("dedykowanego")+1,"dedykowanego"]]);
  });
}
for (const gap of ["\n\n","  \n","\t\n","\n- ","\n# ","\n    ","\n> ","|\n","\\\n"])
  test("wyróżnienie nie łączy przez " + JSON.stringify(gap), () => {
    const s = "_Strefa"+gap+"próbna_.";
    assert.equal(mdPair("Strefa próbna",s).glossary.after,0);
  });

for (const [s, column] of [
  ["_Strefa\npróbna Plus_", 2],
  ["__Nowa Strefa\npróbna__", 8],
  ["**Nowa Strefa\npróbna Plus**", 8],
  ["Tekst _Strefa próbna\nPlus_", 8],
]) {
  test("część wyróżnienia bez samotnego znacznika " + s.replace("\n", "/"), () => {
    const c = mdPair(s, "Brak.").changes.find(h=>h.id==="TERMIN-CHRONIONY");
    assert.equal(c.before.column, column);
    assert.equal(c.before.frag, s.includes("próbna\n") ? "Strefa próbna" : "Strefa\npróbna");
  });
}

test("dwa wyróżnienia łączą się z tekstem tego samego hasła", () => {
  const x = "🎲 __Nowa\nStrefa__ i _Karta\nMiejska_.";
  const glossary = compileGlossary([{term:"Nowa Strefa i Karta Miejska"}]);
  const r = audit(x,"Brak.",{glossary,markdown:[true,true]});
  const c = r.changes.find(h=>h.id==="TERMIN-CHRONIONY");
  assert.deepEqual(c.before, {line:1, column:3, endLine:3, frag:x.slice(3,-1)});
});

for (const text of ["_Strefa\npróbna_.pl", "_Strefa\npróbna__", "kod_Strefa\npróbna_", "_Strefa\npróbna_kod", "_Strefa\npróbna*", "`_Strefa\npróbna_`", "„_Strefa\npróbna_”"])
  test("brak terminu w zapisie " + text.replace("\n", "/"), () => {
    assert.equal(mdPair("Brak.",text).glossary.after,0);
  });

test("zapis dosłowny w słowniku i poza Markdown", () => {
  const text = "_Strefa\npróbna_.";
  const glossary = compileGlossary([{term:"Strefa próbna"},{term:"_Klucz"}]);
  assert.equal(lint(text,"doc","audyt",{glossary,markdown:true}).glossary.matches,0);
  assert.equal(lint(text,"doc","audyt",{glossary:emphasis}).glossary.matches,0);
  assert.equal(lint("**Strefa\npróbna**.","doc","audyt",{glossary,markdown:true}).glossary.matches,1);
});

for (const mark of ["*", "**", "_", "__"]) {
  test("rozszerzenie po znaczniku nie łączy członów nazwy " + mark, () => {
    for (const gap of [" ", "\n"]) {
      const file = "Strefa" + gap + mark + "próbna" + mark + ".pdf";
      const r = mdPair("Strefa próbna.", file);
      assert.equal(r.glossary.after, 0);
      assert.ok(r.changes.some(h => h.id === "TERMIN-CHRONIONY"));
      const other = "Strefa" + gap + mark + "testowa" + mark + ".7z";
      const scan = lint(other, "doc", "audyt", {glossary:emphasis, markdown:true});
      assert.equal(scan.glossary.matches, 0);
      assert.equal(mdPair("Brak.", other).glossary.after, 0);
    }
  });

  test("kropka kończąca zdanie po znaczniku " + mark, () => {
    for (const end of [".", ". Dalej.", "...", ".\nDalej."]) {
      const name = "Strefa " + mark + "próbna" + mark;
      const r = mdPair("🧭 " + name + end, "Brak.");
      const c = r.changes.find(h => h.id === "TERMIN-CHRONIONY");
      assert.deepEqual(c.before, {line:1, column:3, frag:name});
    }
  });
}

test("dosłowna nazwa pliku obok wyróżnionego hasła", () => {
  const glossary = compileGlossary([{term:"Arkusz"}, {term:"_Arkusz_.ods"}]);
  const r = audit("_Arkusz_.ods i **Arkusz**.", "_Arkusz_.ods", {glossary,markdown:[true,true]});
  assert.equal(r.glossary.before, 2);
  assert.equal(r.glossary.after, 1);
  assert.equal(r.changes.find(h => h.id === "TERMIN-CHRONIONY").before.frag, "**Arkusz**");
});
