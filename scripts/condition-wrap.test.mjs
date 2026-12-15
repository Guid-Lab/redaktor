import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";

const risks = (a,b) => audit(a,b).changes.filter(c => ["TRESC-WARUNKU","ZAKRES-WARUNKU","SPOJNIK"].includes(c.id));
for (const [source,word,other] of [
  ["Przedłuż rezerwację, jeżeli pociąg ma opóźnienie.", "pociąg", "autobus"],
  ["Wypożyczalnia zwróci opłatę, gdy przejazd zostanie odwołany.", "odwołany", "opóźniony"],
  ["Jeśli w holu zabraknie miejsc, otwórz salę.", "holu", "biurze"],
  ["Przycisk świeci, gdy podłączysz zasilanie.", "podłączysz", "odłączysz"],
  ["Zamknij okno, jeśli zapali się lampka.", "lampka", "kontrolka"],
  ["Możesz odwołać wizytę, o ile termin jest wolny.", "wolny", "zajęty"],
  ["Gdy klient złoży wniosek, oddaj kaucję.", "złoży", "podpisze"],
  ["Jeżeli nikt nie czeka, zamknij punkt.", "czeka", "woła"],
  ["Uruchom pompę, pod warunkiem że zbiornik jest pełny.", "pełny", "pusty"],
  ["Pod warunkiem, że brama jest otwarta, wjedź.", "otwarta", "zamknięta"],
]) test("podział i zmiana treści " + source, () => {
  for (const {index} of source.matchAll(/ /gu)) {
    const wrapped = source.slice(0,index) + "\r\n  " + source.slice(index+1);
    const changed = source.replace(word,other);
    assert.deepEqual(risks(source,wrapped),[],wrapped);
    for (const [a,b] of [[wrapped,changed],[changed,wrapped],[wrapped,wrapped.replace(word,other)]]) {
      const r = risks(a,b);
      assert.deepEqual(r.map(c=>c.id),["TRESC-WARUNKU"],a+" / "+b);
      const loc = a === wrapped ? r[0].before : r[0].after;
      assert.equal(loc.endLine,2);
      assert.equal(loc.frag,wrapped.replace("\r",""));
    }
  }
});
for (const sep of ["\n\n","  \n","\\\n","\n- ","\n> ","\n# ","\n1. ","\n\t","\n| ","\n   "])
  test("nie przenoś warunku między blokami " + JSON.stringify(sep),()=>{
    const a = "Jeśli zamknięto" + sep + "sklep, zadzwoń.";
    assert.deepEqual(risks(a,a.replace("sklep","lokal")),[]);
  });
test("spójnik na granicy wiersza w warunku",()=>{
  const text = "Jeżeli pada\ni wieje, zostań w domu.";
  assert.deepEqual(risks(text,text.replace("\ni ","\nlub ")).map(c=>c.id),["SPOJNIK"]);
  assert.deepEqual(risks(text,text.replace("\ni "," oraz ")),[]);
});
test("drugi wiersz nie włącza do warunku osobnego zdania",()=>{
  const a = "Otwórz drzwi, gdy ktoś zapuka.\nPotem wróć.";
  assert.deepEqual(risks(a,a.replace("wróć","wyjdź")),[]);
});
test("dokładne miejsce po emoji i numer wiersza w raporcie",()=>{
  const a = "Wstęp.\n📣 Zadzwoń, jeśli pociąg\nsię spóźni.";
  const r = audit(a,a.replace("spóźni","wykolei"));
  const c = r.changes.find(c=>c.id==="TRESC-WARUNKU");
  assert.deepEqual([c.before.line,c.before.column,c.before.endLine],[2,1,3]);
  assert.match(reportAudit(r),/pociąg się spóźni/u);
});
for(const [a,word,other] of [
  ["Przyjdź, jeśli brama będzie otwarta. Przynieś bilet.", "otwarta", "zamknięta"],
  ["Jeśli otworzą sklep, oddaj bilet. Potem wróć.", "otworzą", "zamkną"],
  ["Kiedy skończysz, zamknij sklep.", "skończysz", "zaczniesz"],
  ["Jeśli temperatura przekroczy 5 stopni, zaczekaj.", "5", "8"],
]) test("granice zdania " + a, ()=>{
  for (const {index} of a.matchAll(/ /gu)) {
    const b = a.slice(0,index) + "\n" + a.slice(index+1);
    assert.deepEqual(audit(a,b).changes,[],b);
    const marks = risks(b,b.replace(word,other));
    assert.deepEqual(marks.map(c=>c.id),["TRESC-WARUNKU"],b);
    assert.doesNotMatch(marks[0].before.frag,/Przynieś|Potem/u);
  }
});
test("drugi warunek w kolejnym zdaniu pozostaje oddzielny",()=>{
  const text = "Idź, gdy zapali\nsię lampka. Zostań, gdy zgaśnie światło.";
  const r = risks(text,text.replace("lampka","dioda").replace("światło","ekran"));
  assert.equal(r.length,2);
  assert.deepEqual(r.map(x=>[x.before.line,x.before.endLine]),[[1,2],[2,undefined]]);
});
test("pytanie z kiedy i nagłówek nie wystarczają",()=>{
  for (const s of ["Kiedy oddasz książkę?", "Kiedy\noddasz książkę?", "Kiedy\n# Zwrot książki"]) {
    assert.deepEqual(risks(s,s.replace(/książk[ęi]/u,"zeszyt")),[]);
  }
});
for (const source of [
  "Ola przekaże Ewie plan, jeśli dostanie zgodę.",
  "Jeśli dostanie zgodę, Ola przekaże Ewie plan.",
  "Ola odda Ewie plan, o ile dostanie zgodę.",
  "Gdy dostanie zgodę, Ola pokaże Ewie plan.",
]) for (const [from,to,id] of [
  ["zgodę","klucz","TRESC-WARUNKU"],
  ["Ewie","Adzie","ODBIORCA"],
  ["plan","list","PRZEDMIOT"],
  ["Ola","Marta","NADAWCA"],
]) test(id + " w dwóch wierszach " + source,()=>{
  for (const {index} of source.matchAll(/ /gu)) {
    const b = source.slice(0,index)+"\n  "+source.slice(index+1);
    assert.deepEqual(audit(source,b).changes,[],b);
    const changed = b.replace(from,to);
    for (const a of [source,b]) {
      const r=audit(a,changed,{events:true}).changes;
      assert.deepEqual(r.map(x=>x.id),[id],changed);
      assert.equal(r[0].after.endLine,2);
      assert.equal(r[0].after.frag,changed);
    }
  }
});
