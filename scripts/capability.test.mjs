import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { compileGlossary } from "./glossary.mjs";

for (const [source, rewrite, effect] of [
  ["Opcja pozwala zmienić adres.", "Opcja umożliwia zmianę adresu.", "Opcja zmienia adres."],
  ["Narzędzie umożliwia eksport tabel.", "Narzędzie daje możliwość eksportu tabel.", "Narzędzie eksportuje tabele."],
  ["Skróty pozwalają otwierać okna.", "Skróty umożliwiają otwieranie okien.", "Skróty otwierają okna."],
  ["Wtyczki dają możliwość tworzenia kopii.", "Wtyczki pozwalają tworzyć kopie.", "Wtyczki tworzą kopie."],
  ["Karta pozwala na wejście do szatni.", "Karta umożliwia wejście do szatni.", "Karta otwiera szatnię."],
]) {
  test("możliwość a skutek: "+source,()=>{
    for (const [a,b] of [[source,effect],[effect,source],[rewrite,effect],[effect,rewrite]]) {
      const r = audit(a,b);
      assert.deepEqual(r.changes.map(c=>c.id),["MODALNOSC"]);
      assert.match(reportAudit(r),/możliwość/u);
    }
    const r = audit(source,rewrite);
    assert.deepEqual(r.changes,[]);
    assert.deepEqual(r.paraphrases.map(p=>p.id),["MODALNOSC"]);
  });
}
test("lokalizacja po emoji i twarde spacje",()=>{
  const a = "🖨 Drukarka daje\u00a0możliwość druku.";
  const r = audit(a,"🖨 Drukarka drukuje.");
  assert.deepEqual(r.changes[0]?.before,{line:1,column:12,frag:"daje\u00a0możliwość"});
  assert.deepEqual(audit(a,a.replace("\u00a0"," ")).changes,[]);
});
for (const s of ["„pozwala”","\u0060umożliwiają\u0060","pozwalający","umożliwiając","https://example.org/pozwala","moduł_pozwala","możliwość","daje wynik"])
  test("bez dodatkowej modalności: "+s,()=>{
    assert.ok(!audit(s,"wynik").changes.some(c=>c.id==="MODALNOSC"));
  });
test("odróżnia możliwość od obowiązku i od jej zaprzeczenia",()=>{
  const a = "Regulamin pozwala wchodzić z psem.";
  assert.ok(audit(a,"Regulamin wymaga zgody.").changes.some(c=>c.id==="MODALNOSC"));
  assert.ok(audit(a,a.replace("pozwala","nie pozwala")).changes.some(c=>c.id==="NEGACJA"));
});
test("twarda spacja w możliwej parafrazie i zmiana obowiązku",()=>{
  const a = "Regulamin daje\u00a0możliwość wejścia.";
  const r = audit(a,"Regulamin umożliwia wejście.");
  assert.deepEqual(r.changes,[]);
  assert.deepEqual(r.paraphrases.map(p=>p.id),["MODALNOSC"]);
  assert.ok(audit("Program pozwala zapisać bazę.","Program musi zapisać bazę.").changes.some(c=>c.id==="MODALNOSC"));
});

const actor = (a,b) => audit(a,b).changes.filter(c=>c.id==="UZYSKANIE");
for (const [a,b] of [
  ["Po uzyskaniu zgody przyjęto wniosek.", "Wnioskodawca uzyskał zgodę. Przyjęto wniosek."],
  ["Wysłano projekt po uzyskaniu zgody.", "Komisja uzyskała zgodę. Wysłano projekt."],
  ["Uzyskano zgodę.", "Zgodę uzyskał dyrektor."],
  ["Uzyskano pozwolenie.", "Referentka uzyskała pozwolenie."],
  ["Po uzyskaniu zezwolenia otwarto punkt.", "Kierownik uzyskał zezwolenie. Otwarto punkt."],
  ["Urząd uzyskał zgodę.", "Gmina uzyskała zgodę."],
  ["Po uzyskaniu zgody przez radę otwarto park.", "Dyrektor uzyskał zgodę. Otwarto park."],
  ["Po uzyskaniu zgody przez wnioskodawcę otwarto park.", "Kierownik uzyskał zgodę. Otwarto park."],
]) test("kto uzyskał dokument: "+a,()=>{
  for (const [x,y] of [[a,b],[b,a]]) {
    const risks = actor(x,y);
    assert.equal(risks.length,1);
    assert.match(risks[0].before.frag,/uzysk/iu);
    assert.match(risks[0].after.frag,/uzysk/iu);
  }
});
for (const [a,b] of [
  ["Po uzyskaniu zgody przez gminę otwarto park.","Gmina uzyskała zgodę. Otwarto park."],
  ["Wysłano projekt po uzyskaniu zgody.","Po uzyskaniu zgody wysłano projekt."],
  ["Rada uzyskała zgodę.","Zgodę uzyskała rada."],
  ["Uzyskano zgodę.","Wnioskodawca uzyskał zezwolenie."],
  ["Uzyskano zgodę.","On uzyskał zgodę."],
  ["Po uzyskaniu zgody przez niego wysłano projekt.","Referent uzyskał zgodę."],
  ["Po uzyskaniu zgody przez komisję i radę otwarto punkt.","Referent uzyskał zgodę."],
  ["Uzyskano zgodę.","Jeśli dyrektor uzyskał zgodę, wyślemy wniosek."],
  ["Uzyskano zgodę.","„Referent uzyskał zgodę.”"],
  ["Uzyskano zgodę.","Wnioskodawca złożył zgodę."],
  ["Uzyskano zgodę. Uzyskano zgodę.","Referent uzyskał zgodę. Rada uzyskała zgodę."],
]) test("bez jednoznacznej zmiany: "+b+" / "+a,()=>assert.deepEqual(actor(a,b),[]));
test("wnioskodawczyni w wyrażeniu z przez, w podmiocie i jako adresatka",()=>{
  const a = "Wnioskodawczyni uzyskała zgodę.";
  const b = "Po uzyskaniu zgody przez wnioskodawczynię otwarto punkt.";
  assert.equal(actor("Uzyskano zgodę.",a).length,1);
  assert.deepEqual(actor(a,b),[]);
  assert.equal(actor(b,"Dyrektor uzyskał zgodę.").length,1);
  const r = audit("Organ wysłał wnioskodawczyni pismo.","Organ wysłał referentce pismo.");
  assert.ok(r.changes.some(c=>c.id==="ODBIORCA"));
});
for(const [verb,other] of [["daje","pozwala"],["dają","pozwalają"]]) {
  const subject = verb==="daje"?"Aplikacja":"Aplikacje";
  const a = subject+" "+verb+" możliwość eksportu.";
  const b = subject+" "+verb+"\n możliwość eksportu.";
  test("złamanie wyrażenia "+verb+" możliwość",()=>{
    assert.deepEqual(audit(a,b).changes,[]);
    const r = audit(b,subject+" "+other+" eksportować.");
    assert.deepEqual(r.changes,[]);
    assert.equal(r.paraphrases[0]?.id,"MODALNOSC");
    const loss = audit(b,"Eksport trwa.");
    assert.equal(loss.changes[0]?.id,"MODALNOSC");
    assert.equal(loss.changes[0].before.line,1);
  });
}
for (const part of ["daje\n\nmożliwość","daje\n- możliwość","daje\nmożliwości","daje  \nmożliwość","| daje\nmożliwość","daje\n> możliwość"])
  test("nie łącz fragmentów "+JSON.stringify(part),()=>{
    assert.ok(!audit(part,"tekst").changes.some(c=>c.id==="MODALNOSC"));
  });
const context = (a,b) => audit(a,b).changes.filter(c=>c.id==="ZAKRES-MOZLIWOSCI");
test("zamiana funkcji między dwoma narzędziami przy identycznych czasownikach",()=>{
  const a = "Mapa umożliwia wyszukiwanie. Indeks umożliwia sortowanie.";
  const b = "Mapa umożliwia sortowanie. Indeks umożliwia wyszukiwanie.";
  assert.equal(context(a,b).length,2);
  assert.deepEqual(context(a,"Indeks umożliwia sortowanie. Mapa umożliwia wyszukiwanie."),[]);
  assert.deepEqual(context(a,"Mapa pozwala wyszukiwać. Indeks pozwala sortować."),[]);
});
test("zmiana wykonawcy przy niezmienionym opisie czynności",()=>{
  assert.equal(context("Karta pozwala na wstęp.","Bilet pozwala na wstęp.").length,1);
  assert.deepEqual(context("Karta pozwala na wstęp. Bilet pozwala na wstęp.","Karnet pozwala na wstęp."),[]);
});
for(const [a,b,stable] of [
  ["Panel pozwala wybrać opcję. Moduł usuwa dane.","Panel wybiera opcję. Moduł pozwala usuwać dane.","Moduł usuwa dane. Panel pozwala wybrać opcję."],
  ["Ola pozwala otworzyć okno. Ewa zamyka drzwi.","Ewa pozwala zamknąć drzwi. Ola otwiera okno.","Ewa zamyka drzwi. Ola pozwala otworzyć okno."],
  ["Moduł umożliwia eksport.\nPrzycisk drukuje raport.","Moduł eksportuje pliki.\nPrzycisk umożliwia wydruk.","Moduł umożliwia eksport plików.\nPrzycisk drukuje raport."],
]) test("możliwość zmienia podmiot: "+a,()=>{
  assert.equal(context(a,b).length,1);
  assert.equal(context(b,a).length,1);
  assert.deepEqual(context(a,stable),[]);
});
test("bez przypisania różnym zdaniom bez wspólnych podmiotów",()=>{
  assert.deepEqual(context("Zamek pozwala zamknąć drzwi.","Mapa umożliwia nawigację."),[]);
  assert.deepEqual(context("Panel pozwala otworzyć plik. Przycisk drukuje dane.","Panel otwiera plik. „Przycisk drukuje dane.” Moduł pozwala usunąć plik."),[]);
});
test("powtórzony początek zdania nie wystarczy do połączenia dwóch zmian",()=>{
  const a = "Menu pozwala wybrać opcję. Moduł usuwa listę. Menu znika.";
  const b = "Menu wybiera opcję. Moduł pozwala usuwać listę. Menu znika.";
  assert.deepEqual(context(a,b),[]);
});
test("zmiana zezwolenia na zakaz pozostawia sygnał przeczenia",()=>{
  const a = "Karta daje możliwość wejścia.";
  const b = "Karta nie umożliwia wejścia.";
  assert.ok(audit(a,b).changes.some(c=>c.id==="NEGACJA"));
});

for (const [subject, may, first, does, second, other] of [
  ["Panel", "pozwala", "drukować etykiety", "drukuje etykiety", "wysyłać faktury", "wysyła faktury"],
  ["Edytor", "pozwala", "zapisywać tekst", "zapisuje tekst", "wczytywać tekst", "wczytuje tekst"],
  ["Czytniki", "pozwalają", "otwierać kopie", "otwierają kopie", "porównywać wersje", "porównują wersje"],
  ["Program", "pozwala", "usuwać wpisy", "usuwa wpisy", "usuwać notatki", "usuwa notatki"],
]) {
  const sentence = x => subject + " " + x + ".";
  const a = sentence(may + " " + first), b = sentence(may + " " + second);
  for (const sep of [" ", "\n\n"]) test("dwie funkcje tego samego narzędzia " + JSON.stringify([subject, sep]), () => {
    const source = a + sep + sentence(other);
    const target = sentence(does) + sep + b;
    const left = { line: 1, column: 1, frag: a };
    const right = { line: sep === " " ? 1 : 3, column: sep === " " ? sentence(does).length + 2 : 1, frag: b };
    assert.deepEqual(context(source,target), [{id:"ZAKRES-MOZLIWOSCI",before:left,after:right}]);
    assert.deepEqual(context(target,source), [{id:"ZAKRES-MOZLIWOSCI",before:right,after:left}]);
    assert.deepEqual(context(source,sentence(other) + sep + a), []);
    assert.deepEqual(context(source,b + sep + sentence(other)), []);
    assert.deepEqual(context(source,sentence(does) + sep + a), []);
  });
}
const pairSource = "Panel pozwala zapisywać pliki. Panel wysyła raporty.";
const pairTarget = "Panel zapisuje pliki. Panel pozwala wysyłać raporty.";
for (const variant of [
  "Panel nie zapisuje plików.", "Panel zapisuje pliki?", "Panel zapisze pliki.",
  "Panel zapisuje inne pliki.", "„Panel zapisuje pliki.”", "Panel zapisuje pliki i zdjęcia.",
  "Panel zapisuje pliki jutro.", "On zapisuje pliki.", "Panel pozwala zapisywać pliki.",
]) test("brak pewnej pary czynności przy " + variant, () => {
  const target = pairTarget.replace("Panel zapisuje pliki.", variant);
  assert.deepEqual(context(pairSource,target), []);
  assert.deepEqual(context(target,pairSource), []);
});
test("trzecie zdanie i nazwa w kodzie nie tworzą prostej pary", () => {
  assert.deepEqual(context(pairSource+" Panel drukuje etykiety.",pairTarget), []);
  assert.deepEqual(context(pairSource,pairTarget.replace("Panel zapisuje pliki.", "`Panel zapisuje pliki.`")), []);
});

for (const word of ["Ona", "Wtedy", "Tutaj", "Następnie"])
  test("niepewny podmiot " + word, () => {
    assert.deepEqual(context(pairSource.replaceAll("Panel",word), pairTarget.replaceAll("Panel",word)), []);
  });

if (process.env.REDAKTOR_TEST_MORFEUSZ === "1") {
  const swaps = (a,b) => audit(a,b,{morfeusz:true}).changes.filter(x=>x.id==="ZAKRES-MOZLIWOSCI");
  for (const [source, changed] of [
    ["Panel umożliwia wysyłanie faktur. Panel drukuje etykiety.",
     "Panel wysyła faktury. Panel umożliwia drukowanie etykiet."],
    ["Edytory umożliwiają tworzenie kopii. Edytory porównują pliki.",
     "Edytory umożliwiają porównywanie plików. Edytory tworzą kopie."],
    ["Moduł umożliwia pobieranie historii. Moduł wyświetla stan konta.",
     "Moduł pobiera historię. Moduł umożliwia wyświetlanie stanu konta."],
  ]) test("rzeczownik i czasownik w opisie funkcji " + source, () => {
    assert.equal(swaps(source,changed).length, 1);
    assert.equal(swaps(changed,source).length, 1);
    assert.deepEqual(swaps(source,source), []);
  });
  test("zamiana obiektów bez przeniesienia możliwości na drugi czasownik", () => {
    assert.deepEqual(swaps("Moduł umożliwia pobieranie historii. Moduł wyświetla stan konta.",
      "Moduł wyświetla historię. Moduł umożliwia pobieranie stanu konta."), []);
  });
  const a = "Panel umożliwia drukowanie etykiet. Panel wysyła pliki.";
  for (const wrong of ["drukuję etykiety", "drukują etykiety", "drukuje etykietę",
    "drukuje faktury", "drukuje etykiety adresowe", "nie drukuje etykiet"])
    test("niezgodność przy formie " + wrong, () => {
      assert.deepEqual(swaps(a,"Panel " + wrong + ". Panel umożliwia wysyłanie plików."), []);
    });
  test("dwa opisy tej samej czynności nie dowodzą zamiany", () => {
    const b = "Panel umożliwia drukowanie etykiet. Panel drukuje etykiety.";
    assert.deepEqual(swaps(b,b), []);
    assert.deepEqual(swaps(a,"Panel drukuje etykiety. Panel umożliwia niewysyłanie plików."), []);
  });
}

for (const [source, target] of [
  ["Po uzyskaniu zgody prezesa spółki otwarto punkt.", "Fundacja uzyskała zgodę prezesa spółki. Otwarto punkt."],
  ["Po otrzymaniu pozwolenia rady rozpoczęto prace.", "Pozwolenie rady otrzymało stowarzyszenie. Rozpoczęto prace."],
  ["Zezwolenie otrzymano.", "Wnioskodawczyni otrzymała zezwolenie."],
  ["Otrzymano zgodę komisji.", "Wnioskodawca, na prośbę prezesa, uzyskał zgodę komisji."],
  ["Gmina, na wniosek fundacji, otrzymała zgodę.", "Fundacja otrzymała zgodę."],
  ["Po uzyskaniu zezwolenia przez miasto otwarto salę.", "Biuro otrzymało zezwolenie. Otwarto salę."],
  ["Spółka uzyskała zgodę rady. Spółka uzyskała zgodę prezesa.",
   "Spółka uzyskała zgodę prezesa. Gmina otrzymała zgodę rady."],
]) test("kto uzyskał zgodę po redakcji " + source, () => {
  for (const [a,b] of [[source,target],[target,source]]) {
    const changes = actor(a,b);
    assert.equal(changes.length,1);
    for (const place of [changes[0].before,changes[0].after])
      assert.match(place.frag, /(?:uzyska|otrzyma)/iu);
  }
});
for (const [source, target] of [
  ["Po otrzymaniu zgody rady przez gminę podpisano umowę.", "Gmina uzyskała zgodę rady. Podpisano umowę."],
  ["Uzyskano zgodę prezesa.", "Dyrektor uzyskał zgodę prezesa szkoły."],
  ["Otrzymano zgodę komisji.", "Wnioskodawczyni otrzymała zgodę rady."],
  ["Po uzyskaniu zgody rady otwarto salę.", "Rada wyraziła zgodę. Otwarto salę."],
  ["Zgodę uzyskano.", "Wnioskodawca otrzymał zgodę na remont."],
  ["Czy otrzymano zgodę?", "Wnioskodawca otrzymał zgodę."],
  ["Uzyskano zgodę?", "Gmina uzyskała zgodę."],
  ["Otrzymano zgodę.", "Gmina nie otrzymała zgody."],
  ["Otrzymano zgodę.", "Gmina, na wniosek komisji, wystąpiła o zgodę."],
  ["Otrzymano zezwolenie.", "On otrzymał zezwolenie."],
  ["Wnioskodawca, na wniosek gminy, uzyskał zgodę rady.", "Zgodę rady uzyskał wnioskodawca."],
  ["Otrzymano zgodę. Otrzymano zgodę.", "Gmina uzyskała zgodę. Fundacja uzyskała zgodę."],
  ["Gmina otrzymała zgodę.", "„Fundacja otrzymała zgodę.”"],
]) test("bez przypisania decyzji " + source + " / " + target, () => {
  assert.deepEqual(actor(source,target),[]);
  assert.deepEqual(actor(target,source),[]);
});
for (const s of [
  "Po otrzymaniu zgody rady\notwarto punkt.",
  "Po otrzymaniu zgody\nrady otwarto punkt.",
  "Po otrzymaniu\nzgody rady otwarto punkt.",
  "Otrzymano zgodę\nrady.",
  "Zgodę rady\notrzymano.",
]) test("lokalizacja zgody w dwóch wierszach " + JSON.stringify(s), () => {
  const b = "Gmina uzyskała\nzgodę rady.";
  const [change] = actor(s,b);
  for (const [spot,frag] of [[change.before,s],[change.after,b]])
    assert.deepEqual(spot,{line:1,endLine:2,column:1,frag});
});
for (const s of [
  "Jeśli po otrzymaniu zgody rady podpisano plan, ogłosimy termin.",
  "Komisja podpisała plan po otrzymaniu zgody rady.",
  "Otrzymano\n\nzgodę rady.",
  "Otrzymano  \nzgodę rady.",
  "Otrzymano\n- zgodę rady.",
  "Otrzymano\n| zgodę rady. |",
  "Po uzyskaniu zgody rady przez wójta otwarto salę.",
]) test("brak podstaw do przypisania zgody " + JSON.stringify(s), () => {
  assert.deepEqual(actor(s,"Wójt uzyskał zgodę rady."),[]);
});
test("odbiorca zgody po przez, forma osobowa wójta", () => {
  assert.equal(actor("Po otrzymaniu zgody przez wójta otwarto punkt.", "Miasto uzyskało zgodę.").length,1);
});
test("po zgodzie w drugim wierszu następna czynność ma własną lokalizację", () => {
  const a = "Otrzymano zgodę rady. Wydano pozwolenie.";
  const b = "Gmina otrzymała\nzgodę rady. Wydano pozwolenie.";
  assert.deepEqual(actor(a,b)[0].after, {line:1, column:1, endLine:2, frag:"Gmina otrzymała\nzgodę rady."});
  assert.deepEqual(actor("Otrzymano zgodę\nna remont.", "Gmina uzyskała zgodę."), []);
  assert.deepEqual(actor("Otrzymano zgodę\nprezesa.", "Gmina uzyskała zgodę."), []);
});

if (process.env.REDAKTOR_TEST_MORFEUSZ === "1") {
  const count = (a,b) => audit(a,b,{morfeusz:true}).changes.filter(x=>x.id==="ZAKRES-MOZLIWOSCI").length;
  for (const [source, target] of [
    ["Panel daje możliwość otwierania plików. Panel drukuje pliki.",
     "Panel otwiera pliki. Panel daje możliwość drukowania plików."],
    ["Edytory dają możliwość tworzenia kopii. Edytory porównują wersje.",
     "Edytory umożliwiają porównywanie wersji. Edytory tworzą kopie."],
    ["Moduł pozwala tworzyć etykiety. Moduł sortuje karty.",
     "Moduł tworzy etykiety. Moduł daje możliwość sortowania kart."],
    ["Aplikacja pozwala robić zdjęcia. Aplikacja tworzy albumy.",
     "Aplikacja robi zdjęcia. Aplikacja pozwala tworzyć albumy."],
  ]) test("obie funkcje i odpowiednia forma wyrazu " + source, () => {
    assert.equal(count(source,target),1);
    assert.equal(count(target,source),1);
    assert.equal(count(source,source.slice(0,-1).split(". ").reverse().join(". ")+"."),0);
  });
  const a = "Panel daje możliwość sortowania kart. Panel drukuje wyniki.";
  for (const tail of ["daje możliwość niedrukowania wyników", "umożliwia drukowania wyników",
    "daje możliwość drukowanie wyników", "daje możliwość drukowania wyniku",
    "dają możliwość drukowania wyników", "daje możliwość wydrukowania wyników",
    "daje możliwość drukowania wyników jutro", "umożliwia sortowanie kart"])
    test("niepełne dopasowanie " + tail, () => {
      assert.equal(count(a,"Panel sortuje karty. Panel "+tail+"."),0);
    });
}

for (const sep of ["\n", " \n", "\u00a0\n", "\n  ", "\n\u00a0", "\r\n"]) {
  test("pełny opis funkcji po podziale " + JSON.stringify(sep), () => {
    const start = "🧩 Opis. ";
    const first = "Panel pozwala" + sep + "zapisywać pliki.";
    const second = "Panel" + sep + "pozwala wysyłać raporty.";
    const a = start + first + " Panel wysyła raporty.";
    const b = "Panel zapisuje pliki. " + second + " Koniec.";
    const x = {line:1, column:9, endLine:2, frag:first.replace("\r","")};
    const y = {line:1, column:23, endLine:2, frag:second.replace("\r","")};
    assert.deepEqual(context(a,b),[{id:"ZAKRES-MOZLIWOSCI",before:x,after:y}]);
    assert.deepEqual(context(b,a),[{id:"ZAKRES-MOZLIWOSCI",before:y,after:x}]);
    assert.deepEqual(context(a,pairSource),[]);
    assert.equal(context(pairSource,pairTarget.replace("zapisuje ","zapisuje"+sep)).length,1);
  });
}
for (const sep of ["\n\n","  \n","\n- ","\n> ","\n# ","\n| ","\n    "])
  test("granica między słowami opisu " + JSON.stringify(sep), () => {
    assert.deepEqual(context(pairSource,pairTarget.replace("wysyłać ","wysyłać"+sep)),[]);
  });
for(const sep of [" \n","\u00a0\n","\n\u00a0","\n  ","\n"]) {
  test("oryginalny odstęp w opisie zgody "+JSON.stringify(sep),()=>{
    const first = "Otrzymano zgodę"+sep+"rady.";
    const second = "Fundacja uzyskała zgodę rady.";
    const r = actor(first+" Otwarto punkt.",second+" Otwarto punkt.");
    assert.deepEqual(r[0]?.before,{line:1,column:1,endLine:2,frag:first});
  });
}

const modes = (one, two, a = pairSource, b = pairTarget) =>
  "## " + one + "\n" + a + "\n\n## " + two + "\n" + b;
test("dwie podmiany funkcji między trybami, te same zdania w obu wersjach", () => {
  const x = modes("Tryb dzienny","Tryb nocny");
  const y = modes("Tryb nocny","Tryb dzienny");
  const lines = (a,b) => context(a,b).map(c=>[c.before.line,c.after.line]);
  assert.deepEqual(lines(x,y),[[2,5],[5,2]]);
  assert.deepEqual(lines(y,x),[[2,5],[5,2]]);
  assert.deepEqual(lines(x,modes("Tryb nocny","Tryb dzienny",pairTarget,pairSource)),[]);
});
test("zmiana tylko w jednej grupie i podział wiersza", () => {
  const a = modes("Dla gości","Dla członków");
  const b = modes("Dla członków","Dla gości",pairTarget,pairTarget.replace("pozwala ","pozwala\n"));
  const [change] = context(a,b.replaceAll("\n","\r\n"));
  assert.deepEqual(change.before,{line:2,column:1,frag:"Panel pozwala zapisywać pliki."});
  assert.deepEqual(change.after,{line:5,column:23,endLine:6,frag:"Panel pozwala\nwysyłać raporty."});
});
for (const [a,b] of [
  ["Tryb","Tryb"], ["Tryb","TRYB"], ["1","2"], ["[Tryb](a)","[Tryb](b)"],
  ["`Test`","`Pokaz`"], ["Dział A","Dział B\n### Podtytuł"], ["A","B"],
]) test("niepewne nazwy działów " + a + " i " + b, () => {
  assert.deepEqual(context(modes(a,b),modes(a,b,pairTarget,pairSource)),[]);
});
test("inne nagłówki albo niepełna para w jednym z działów", () => {
  const doc = modes("Dla gości","Dla członków");
  const other = modes("Dla członków","Dla gości");
  for (const variant of [
    other.replace("gości","widzów"), other.replaceAll("##","#"),
    other + " Panel sprawdza pisownię.", "Wstęp.\n"+other, other.replace("## "," ## "),
  ]) assert.deepEqual(context(doc,variant),[]);
});

const mdChanges = (a,b,markdown = [true,true],glossary) =>
  audit(a,b,{markdown,glossary}).changes.filter(x=>["MODALNOSC","ZAKRES-MOZLIWOSCI"].includes(x.id));
const sourceFn = "Serwer pozwala wysyłać faktury. Serwer drukuje etykiety.";
const targetFn = "Serwer wysyła faktury. Serwer pozwala drukować etykiety.";
for (const mark of ["*", "**", "_", "__"]) {
  const wrap = s => mark + s + mark;
  for (const word of ["Serwer", "pozwala", "wysyłać faktury", "drukuje"]) {
    test("zakres funkcji mimo wyróżnienia " + wrap(word), () => {
      const a = sourceFn.replaceAll(word,wrap(word));
      const x = {line:1,column:1,frag:a.split(". ")[0]+"."};
      const y = {line:1,column:24,frag:"Serwer pozwala drukować etykiety."};
      assert.deepEqual(mdChanges(a,targetFn,[true,false]),[{id:"ZAKRES-MOZLIWOSCI",before:x,after:y}]);
      assert.deepEqual(mdChanges(targetFn,a,[false,true]),[{id:"ZAKRES-MOZLIWOSCI",before:y,after:x}]);
      assert.deepEqual(mdChanges(a,sourceFn),[]);
    });
  }
  test("miejsce funkcji w drugim wierszu " + mark, () => {
    const frag = wrap("Serwer")+" pozwala \n  "+wrap("wysyłać")+" faktury.";
    const a = "🧰 Opis. " + frag + " Serwer drukuje etykiety.";
    const b = "Serwer wysyła faktury. Serwer\n"+wrap("pozwala drukować")+" etykiety.";
    const x = {line:1,column:9,endLine:2,frag};
    const y = {line:1,column:24,endLine:2,frag:b.slice(23)};
    assert.deepEqual(mdChanges(a,b),[{id:"ZAKRES-MOZLIWOSCI",before:x,after:y}]);
    for (const sep of ["\n\n","  \n","\n- ","\n| ","\n> "])
      assert.deepEqual(mdChanges(a.replace(" \n  ",sep),b),[]);
  });
  test("zamiana funkcji w wyróżnionym opisie dwóch trybów " + mark, () => {
    const a = modes("Druk","Archiwum",sourceFn,targetFn).replaceAll("Serwer",wrap("Serwer"));
    const b = modes("Archiwum","Druk",sourceFn,targetFn);
    const found = mdChanges(a,b), same = mdChanges(a,modes("Druk","Archiwum",targetFn,sourceFn));
    assert.deepEqual(found.filter(c=>c.id==="ZAKRES-MOZLIWOSCI").map(c=>[c.before.line,c.after.line]),[[2,5],[5,2]]);
    // Przestawione tryby dają te same sygnały co tryby na swoich miejscach.
    assert.deepEqual(found.map(c=>c.id),same.map(c=>c.id));
    // Te same tryby w innej kolejności dają ten sam wynik co tekst bez wyróżnień.
    const swapped = modes("Archiwum","Druk",targetFn,sourceFn), names = list => list.map(c=>c.id);
    assert.deepEqual(names(mdChanges(a,swapped)),names(mdChanges(modes("Druk","Archiwum",sourceFn,targetFn),swapped)));
    assert.ok(!names(mdChanges(a,swapped)).includes("ZAKRES-MOZLIWOSCI"));
  });
}
test("dosłowne oznaczenia, kod i cytat nie tworzą pary funkcji", () => {
  for (const token of ["_Serwer*","**Serwer**.pdf","_Serwer_2","\u0060Serwer\u0060","„Serwer”"])
    assert.deepEqual(mdChanges(sourceFn.replaceAll("Serwer",token),targetFn),[]);
  const a = sourceFn.replaceAll("Serwer","_Serwer_");
  assert.deepEqual(mdChanges(a,targetFn,[false,true]),[]);
});

for (const token of ["***Serwer***", "*_Serwer_*", "__*Serwer*__", "**_Serwer_**"]) {
  test("zakres funkcji mimo wyróżnienia złożonego " + token, () => {
    const a = sourceFn.replaceAll("Serwer",token);
    const x = {line:1,column:1,frag:token+" pozwala wysyłać faktury."};
    const y = {line:1,column:24,frag:"Serwer pozwala drukować etykiety."};
    assert.deepEqual(mdChanges(a,targetFn),[{id:"ZAKRES-MOZLIWOSCI",before:x,after:y}]);
    assert.deepEqual(mdChanges(targetFn,a),[{id:"ZAKRES-MOZLIWOSCI",before:y,after:x}]);
    assert.deepEqual(mdChanges(a,sourceFn),[]);
  });
}
for (const mark of ["*", "**", "_", "__"]) {
  test("wyróżnienie w dwóch wierszach opisu " + mark, () => {
    const frag = "Serwer " + mark + "pozwala\nwysyłać" + mark + " faktury.";
    const a = frag + " Serwer drukuje etykiety.";
    const [change] = mdChanges(a,targetFn);
    assert.deepEqual(change?.before,{line:1,column:1,endLine:2,frag});
    assert.deepEqual(mdChanges(a,sourceFn),[]);
  });
  test("słownik zachowuje dosłowny znak " + mark, () => {
    const glossary = compileGlossary([{term:mark+"Serwer"+mark}]);
    const a = sourceFn.replaceAll("Serwer",mark+"Serwer"+mark);
    assert.deepEqual(mdChanges(a,targetFn,[true,true],glossary),[]);
  });
}
for (const phrase of ["_pozwala_", "**umożliwia**", "_daje możliwość_", "_daje_ **możliwość**",
    "daje\n_możliwość_", "__daje\nmożliwość__", "**daje**\n_możliwość_"]) {
  test("możliwość i skutek po zmianie znaków " + JSON.stringify(phrase), () => {
    const action = phrase.includes("pozwala") ? "zapisać" : phrase.includes("umożliwia") ? "zapisanie" : "zapisania";
    const a = "Edytor " + phrase + " " + action + (action === "zapisać" ? " dane." : " danych.");
    const b = a.replace(/[*_]/gu,"");
    assert.deepEqual(mdChanges(a,b),[]);
    assert.deepEqual(mdChanges(a,"Edytor zapisuje dane.").map(x=>x.id),["MODALNOSC"]);
  });
}

for (const gap of [" ", "\n", "\n  "]) {
  test("dwa oddzielne wyróżnienia w treści alarmu " + JSON.stringify(gap), () => {
    const frag = "_daje_" + gap + "**możliwość**";
    const a = "🔑 Klucz " + frag + " wejścia.";
    const before = {line:1,column:9,frag};
    if (gap.includes("\n")) before.endLine = 2;
    assert.deepEqual(mdChanges(a,"Klucz otwiera drzwi."),[{id:"MODALNOSC",before,after:null}]);
  });
}
