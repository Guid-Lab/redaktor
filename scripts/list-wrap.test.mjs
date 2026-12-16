import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";

const scopes = (a, b) => audit(a, b).changes.filter((c) => c.id === "ZAKRES-WYLICZENIA");
for (const [a, b] of [
  ["-", "-"],
  ["•", "•"],
  ["1.", "2."],
  ["b)", "c)"],
  ["9)", "10)"],
]) {
  for (const [condition, other] of [
    ["jeśli lód stopnieje", "jeżeli lód stopnieje"],
    ["z wyjątkiem niedziel", "oprócz niedziel"],
    ["pod warunkiem, że wróci prąd", "pod warunkiem że wróci prąd"],
    ["tylko wtedy, gdy jest jasno", "tylko wtedy gdy jest jasno"],
    ["chyba że pada deszcz", "chyba że pada deszcz"],
  ])
    test("wcięta część punktu " + a + " " + condition, () => {
      const comma = condition.startsWith("z ") ? "" : ",";
      const item = a + " tor wodny" + comma + "\n" + " ".repeat(a.length + 1) + condition + ";";
      const list = "Udostępniamy:\r\n" + item.replace("\n", "\r\n") + "\r\n" + b + " basen.";
      const edit = "Udostępniamy:\n- tor wodny;\n- basen" + comma + " " + other + ".";
      const stable = "Udostępniamy:\n- basen;\n- tor wodny" + comma + " " + other + ".";
      for (const [left, right, side] of [
        [list, edit, "before"],
        [edit, list, "after"],
      ]) {
        const shifts = scopes(left, right);
        assert.equal(shifts.length, 1);
        assert.deepEqual(shifts[0][side], { line: 2, column: 1, frag: item, endLine: 3 });
        assert.ok(reportAudit(audit(left, right)).includes(condition));
      }
      assert.deepEqual(scopes(list, stable), []);
    });
}
const start = "Otwieramy:\n1. ogród,\n   jeśli jest ciepło;\n2. taras.";
const edited = "Otwieramy:\n1. taras, jeśli jest ciepło;\n2. ogród.";
for (const [label, text] of [
  ["inna hierarchia", start.replace("2.", "  2.")],
  ["zmiana numeracji", start.replace("2.", "4.")],
  ["brak wcięcia", start.replace("   ", "")],
  ["wyrównanie do cyfry", start.replace("   ", " ")],
  ["nadmiarowe wcięcie", start.replace("   ", "    ")],
  ["twardy koniec", start.replace("ogród,", "ogród,  ")],
  ["akapit", start.replace("ogród,", "ogród,\n")],
  ["brak końca punktu", start.replace(";", "")],
  ["kod", start.replace("jeśli jest ciepło", "`jeśli jest ciepło`")],
  ["cytat", start.replace("jeśli jest ciepło", "„jeśli jest ciepło”")],
  ["inny warunek", start.replace("ciepło", "jasno")],
  ["osobne zdanie", start.replace("ogród,", "ogród.")],
  ["dwa zastrzeżenia", start.replace("ogród,", "ogród, gdy jest jasno,")],
  ["podpunkt", start.replace("jeśli", "a) jeśli")],
  ["koniec listy", "Otwieramy:\n1. taras,\n2. ogród,\n   jeśli jest ciepło."],
])
  test("nie łącz punktu i wiersza, " + label, () => {
    assert.deepEqual(scopes(text, edited), []);
    assert.deepEqual(scopes(edited, text), []);
  });

const benefits = (name,idx,marker="## ") => [marker+name,"Zapewniamy:",
  "- transport"+(idx===0?" z wyjątkiem piątków":"")+";",
  "- serwis"+(idx===1?" z wyjątkiem piątków":"")+"."].join("\n");
for(const sep of ["\n","\n\n"]) test("dwa identyczne wyliczenia w ofertach "+JSON.stringify(sep),()=>{
  const x = benefits("Pakiet Zima",0), y = benefits("Pakiet Lato",1);
  const a = x+sep+y;
  const b = y+sep+benefits("Pakiet Zima",1);
  assert.deepEqual(scopes(a,b).map(c=>[c.before.line,c.after.line]),[[3,7+sep.length]]);
  assert.deepEqual(audit(a,y+sep+x).changes,[]);
  assert.equal(scopes(a,benefits("Pakiet Lato",0)+sep+benefits("Pakiet Zima",1)).length,2);
});
for (const [name,marker] of [["Pakiet Zima","## "],["Pakiet Lato","### "],["Pakiet Lato",""],["Etap drugi","## "]])
  test("nierozstrzygnięte dopasowanie list "+marker+name,()=>{
    const second = benefits(name,1,marker);
    assert.deepEqual(scopes(benefits("Pakiet Zima",0)+"\n"+second,benefits("Pakiet Zima",1)+"\n"+second),[]);
  });

const winter = benefits("Pakiet Zima",0), summer = benefits("Pakiet Lato",1);
const both = winter+"\n"+summer;
for (const [reason,edit] of [
  ["inna nazwa", text => text.replace("Lato","Maj")],
  ["zmiana poziomu", text => text.replaceAll("## ", "# ")],
  ["powtórka ze spacją", text => text.replace("Pakiet Lato","Pakiet  Zima")],
  ["dodatkowy dział", text => "# Wycieczki\n"+text],
  ["treść po ofertach", text => text+"\nSprawdź zakres."],
  ["kod", text => "```\n"+text+"\n```"],
  ["inny warunek", text => text.replace("piątków","sobót")],
  ["tylko jedna oferta", text => text.split("\n").slice(0,4).join("\n")],
]) test("nie łącz ofert, "+reason,()=>{
  const edited = edit(benefits("Pakiet Zima",1)+"\n"+summer);
  assert.deepEqual(scopes(both,edited),[]);
  assert.deepEqual(scopes(edited,both),[]);
});
test("trzy oferty, warunek przeszedł ze wstępu do punktu",()=>{
  const third = benefits("Plan Plus",0);
  const a = third.replace(" z wyjątkiem piątków","").replace("Zapewniamy:", "Zapewniamy z wyjątkiem piątków:");
  assert.deepEqual(scopes(a+"\n"+both,both+"\n"+third).map(c=>[c.before.line,c.after.line]),[[2,11]]);
});
test("po przestawieniu pakietów pozostaje sygnał o zmianie kwoty",()=>{
  const text = both.replaceAll("transport","transport za 25 zł");
  const edit = (summer+"\n"+winter).replace("transport","transport za 27 zł").replace("transport z","transport za 25 zł z");
  assert.ok(audit(text,edit).changes.some(c=>c.id==="KWOTA"));
});
