import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { compileGlossary } from "./glossary.mjs";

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
  ["brak wcięcia", start.replace("   ", "")],
  ["wyrównanie do cyfry", start.replace("   ", " ")],
  ["nadmiarowe wcięcie", start.replace("   ", "    ")],
  ["twardy koniec", start.replace("ogród,", "ogród,  ")],
  ["akapit", start.replace("ogród,", "ogród,\n")],
  ["kod", start.replace("jeśli jest ciepło", "`jeśli jest ciepło`")],
  ["cytat", start.replace("jeśli jest ciepło", "„jeśli jest ciepło”")],
  ["inny warunek", start.replace("ciepło", "jasno")],
  ["osobne zdanie", start.replace("ogród,", "ogród.")],
  ["dwa zastrzeżenia", start.replace("ogród,", "ogród, gdy jest jasno,")],
  ["podpunkt", start.replace("jeśli", "a) jeśli")],
])
  test("nie łącz punktu i wiersza, " + label, () => {
    assert.deepEqual(scopes(text, edited), []);
    assert.deepEqual(scopes(edited, text), []);
  });

// Złamany punkt ma dawać to samo, co punkt zapisany w jednym wierszu.
for (const [label, text] of [
  ["zmiana numeracji", start.replace("2.", "4.")],
  ["brak końca punktu", start.replace(";", "")],
  ["koniec listy", "Otwieramy:\n1. taras,\n2. ogród,\n   jeśli jest ciepło."],
])
  test("złamany punkt jak punkt w jednym wierszu, " + label, () => {
    const flat = text.replace(",\n   jeśli", ", jeśli");
    for (const list of [(x) => [x, edited], (x) => [edited, x]]) {
      const ids = (x) => scopes(...list(x)).length;
      assert.equal(ids(flat), 1);
      assert.equal(ids(text), 1);
    }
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

const scopeMD = (a,b,options={}) =>
  audit(a,b,{markdown:[true,true],...options}).changes.filter(h=>h.id==="ZAKRES-WYLICZENIA");

for (const mark of ["*", "**", "_", "__"]) {
  for (const [part,tail] of [
    ["przewóz rowerów"," z wyjątkiem wtorków"],
    ["sprzętu"," oprócz dni wolnych"],
    ["Oferujemy",", jeśli wieje wiatr"],
    ["jest ślisko",", chyba że jest ślisko"],
    ["z wyjątkiem", " z wyjątkiem wtorków"],
    ["oprócz świąt"," oprócz świąt"]
  ]) test("zakres po wyróżnieniu " + mark + part + mark, () => {
    const source = "Oferujemy:\n- przewóz rowerów"+tail+";\n- dowóz sprzętu.";
    const edit = pos => ("Oferujemy:\n1. dowóz sprzętu"+(pos===1?tail:"")+";\n2. przewóz rowerów"+(pos===2?tail:"")+".")
      .replace(part,mark+part+mark);
    const target = edit(1);
    const [change] = scopeMD(source,target);
    assert.deepEqual(change?.after,{line:2,column:1,frag:target.split("\n")[1]});
    assert.equal(scopeMD(target,source).length,1);
    assert.deepEqual(scopeMD(source,edit(2)),[]);
    assert.deepEqual(scopes(source,target),[]);
  });
}

const trips = "Zwiedzamy:\n- muzeum oprócz sobót;\n- zamek.";
const moved = "Zwiedzamy:\n- muzeum;\n- **zamek** oprócz sobót.";
test("oznaczenia tylko po stronie Markdown", () => {
  assert.equal(scopeMD(trips,moved,{markdown:[false,true]}).length,1);
  assert.equal(scopeMD(moved,trips,{markdown:[true,false]}).length,1);
  assert.deepEqual(scopeMD(trips,moved,{markdown:[true,false]}),[]);
  assert.deepEqual(scopeMD(moved,trips,{markdown:[false,true]}),[]);
});

test("gwiazdka w słowniku wyłącza tylko ten rodzaj wyróżnienia", () => {
  const glossary = compileGlossary([{term:"A*B"}]);
  assert.deepEqual(scopeMD(trips,moved,{glossary}),[]);
  assert.equal(scopeMD(trips,moved.replaceAll("**","__"),{glossary}).length,1);
});
for (const value of ["**zamek*","zamek_","_zamek_kod","**zamek**.pl","_zamek_ południowy","`zamek`","„zamek”","[zamek](https://example.org)"]) {
  test("bez utożsamienia z pozycją zamek przy " + value,()=>{
    assert.deepEqual(scopeMD(trips,moved.replace("**zamek**",value)),[]);
  });
}
test("pominięcie znaczników nie może połączyć dwóch identycznych pozycji",()=>{
  const text = trips.replace("zamek","_muzeum_");
  assert.deepEqual(scopeMD(text,moved.replace("**zamek**","_muzeum_")),[]);
});
test("wyróżnienie i warunek ze wstępu przeniesiony do punktu",()=>{
  const before = "Jeśli jest ciepło, otwieramy:\n- basen;\n- ogród.";
  const after = "Otwieramy:\n- **ogród**;\n- basen, _jeżeli_ jest ciepło.";
  assert.deepEqual(scopeMD(before,after).map(h=>[h.before.line,h.after.line]),[[1,3]]);
});
test("zmiana dnia pozostaje widoczna przy wyróżnieniu",()=>{
  const result = audit(trips,moved.replace("sobót","wtorków"),{markdown:[true,true]});
  assert.ok(result.changes.length);
  assert.ok(!result.changes.some(h=>h.id==="ZAKRES-WYLICZENIA"));
});
for(const [part,expected] of [
  ["_oprócz_ sobót",1],["**oprócz sobót**",1],["oprócz __sobót__",1],
  ["**Oprócz sobót**",0],["**oprócz sobót",0],["* oprócz sobót",0],
  ["**oprócz piątków**",0],["**oprócz sobót**.",0],
]) test("wyjątek w kolejnym wierszu " + part,()=>{
  const text = "Zwiedzamy:\n- muzeum\n  "+part+";\n- zamek.";
  const changes = scopeMD(text,moved);
  assert.equal(changes.length,expected);
  if (expected) assert.deepEqual(changes[0].before,{line:2,column:1,endLine:3,frag:"- muzeum\n  "+part+";"});
});
