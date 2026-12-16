import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { lint } from "./lint-pl.mjs";
import { compileGlossary } from "./glossary.mjs";
import { proseLines } from "./prose.mjs";

const glossary = compileGlossary([{ term:"Spis Map", avoid:["SpisMap"] }]);
const mentions = s => lint(s,"doc","korekta",{glossary}).hits.filter(x => x.term);
for (const path of [
  "wpis_(stary)/SpisMap", "https://example.org/a_(b)/SpisMap", "#a(b(c)d)/SpisMap",
  "a(b)c(d)/SpisMap", "folder\\)/SpisMap", "folder\\(/SpisMap", "a\\\\(b)/SpisMap",
  "<mapy/1)/SpisMap>", 'plik "Mapa (A) SpisMap"', "plik 'A) SpisMap'", "plik (A SpisMap)",
]) test("pełny adres odnośnika " + path, () => {
  const part = "](" + path + ")";
  const pre = "🌍 [Atlas";
  const a = pre + part + " oraz SpisMap.";
  const b = a.replace("SpisMap", "Wykaz");
  const result = audit(a,b,{glossary});
  assert.deepEqual(result.changes.map(c=>c.id),["ADRES"]);
  assert.deepEqual(result.changes[0].before,{line:1, column:[...pre].length+1, frag:part});
  assert.equal(result.changes[0].after.frag,part.replace("SpisMap","Wykaz"));
  assert.equal(result.glossary.before,1);
  assert.deepEqual(mentions(a).map(x=>x.column),[[...a.slice(0,a.lastIndexOf("SpisMap"))].length+1]);
});

for (const start of ["a(b", "a(b)", "a\\)", '<abc', 'a "opis']) {
  test("niedomknięty cel przed następnym odnośnikiem " + start, () => {
    const source = "[A](" + start + " SpisMap i [B](plik(1)/SpisMap)";
    assert.deepEqual(mentions(source).map(x=>x.column),[source.indexOf("SpisMap")+1]);
  });
}
test("po uszkodzonym adresie kwota nadal jest częścią zdania", () => {
  const a = "[A](plan(1) Następnie wpłać 450 zł).";
  assert.deepEqual(audit(a,a.replace("450","460")).changes.map(c=>c.id),["KWOTA"]);
});
test("dwa cele i tekst widoczny między nimi", () => {
  const s = "[SpisMap](v1(x)/SpisMap) oraz [dane](v2(y)/SpisMap)";
  assert.deepEqual(mentions(s).map(x=>x.column),[2]);
  assert.deepEqual(audit(s,s.replace("v2(y)","v2(z)")).changes.map(x=>x.id),["ADRES"]);
});
test("wiele urwanych odnośników nie zmienia zwykłego tekstu", () => {
  const s = "[wpis](".repeat(5000)+"zakończenie";
  assert.equal(proseLines([s])[0],s);
});
test("adres w cudzysłowie i przykład składni w kodzie", () => {
  const part = "[A](źródło(1)/data)";
  const ids = s => audit(s,s.replace("data","wynik")).changes.map(x=>x.id).sort();
  assert.deepEqual(ids("Opis „"+part+"” w tekście."),["ADRES","CYTAT"]);
  assert.deepEqual(ids("Przykład `"+part+"` w tekście."),["KOD"]);
});
test("kwota obok linku i cyfry w ścieżce", () => {
  const a = "[B](https://example.org/a(2)/21) kosztuje 7 zł.";
  const b = a.replace("/21","/99").replace("7 zł","8 zł");
  const changes = audit(a,b).changes;
  assert.deepEqual(changes.map(x=>x.id).sort(),["ADRES","KWOTA"]);
  assert.equal(changes.find(x=>x.id==="KWOTA").before.frag,"7 zł");
});
