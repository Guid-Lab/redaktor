import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";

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
