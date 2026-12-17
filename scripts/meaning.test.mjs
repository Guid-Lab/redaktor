import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ids = (result) => result.changes.map((c) => c.id);
const cases = JSON.parse(readFileSync(new URL("../evals/pary.json", import.meta.url)));
for (const [label, a, b, c, id] of [
  ...cases,
  [
    "zmiana strony",
    "Maja przekazała Kubie kartę.",
    "Karta została przekazana Kubie przez Maję.",
    "Karta została przekazana Mai przez Kubę.",
    "ROLE",
  ],
  [
    "bezosobowe",
    "Przekazano Adzie formularz.",
    "Przekazano formularz Adzie.",
    "Przekazano formularz Bożenie.",
    "ODBIORCA",
  ],
  [
    "odbiór",
    "Bilet został odebrany przez Aleksandra.",
    "Bilet został odebrany przez Aleksandra",
    "Bilet został odebrany przez Joannę.",
    "NADAWCA",
  ],
  [
    "koniunkcja na początku",
    "Jeśli znasz kod i hasło, wejdź.",
    "Jeżeli znasz kod oraz hasło, wejdź.",
    "Jeżeli znasz kod albo hasło, wejdź.",
    "SPOJNIK",
  ],
  ["odbiór po", "Faktura po odbiorze.", "Faktura po odbiorze", "Faktura przed odbiorem.", "RELACJA-CZASU"],
  [
    "negacja obowiązku",
    "Anna nie musi wejść.",
    "Anna nie ma obowiązku wejść.",
    "Anna ma obowiązek nie wejść.",
    "KOLEJNOSC",
  ],
  [
    "załączniki",
    "Opis w załączniku A. Dane w załączniku B.",
    "Dane w załączniku B. Opis w załączniku A.",
    "Dane w załączniku A. Opis w załączniku B.",
    "ODWOLANIE",
  ],
]) {
  test("bliźniaki: " + label, () => {
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      const result = audit(x, y);
      assert.deepEqual(ids(result), []);
      assert.equal(result.unresolved, undefined);
      assert.deepEqual([...result.coverage.skippedBefore, ...result.coverage.skippedAfter], []);
    }
    for (const [x, y] of [
      [a, c],
      [c, a],
    ])
      assert.ok(ids(audit(x, y)).includes(id), JSON.stringify(audit(x, y)));
  });
}

for (const [name, form] of Object.entries({
  Paweł: "Pawłowi",
  Zofia: "Zofii",
  Kuba: "Kubie",
  Maja: "Mai",
  Marek: "Markowi",
  Jan: "Janowi",
  Maria: "Marii",
  Ewa: "Ewie",
  Ada: "Adzie",
  Adam: "Adamowi",
  Marta: "Marcie",
  Monika: "Monice",
})) {
  test("zamiana stron płatności: " + name, () => {
    assert.deepEqual(ids(audit(name + " płaci Oli 70 zł.", "Ola płaci " + form + " 70 zł.")), ["ROLE"]);
  });
}

test("Wartości w parafrazach pozostają dostępne do kontroli", () => {
  const r = audit("Masz obowiązek czekać 2 godziny.", "Musisz czekać 120 minut.");
  assert.deepEqual(
    r.paraphrases.map((c) => [c.before.frag, c.after.frag]),
    [
      ["Masz obowiązek", "Musisz"],
      ["2 godziny", "120 minut"],
    ],
  );
  assert.match(reportAudit(r), /Możliwe parafrazy/);
  assert.deepEqual(ids(audit("14 dni roboczych.", "Dwa tygodnie.")), ["MIARA"]);
  assert.deepEqual(ids(audit("1.000 h", "60 minut")), ["MIARA"]);
  assert.deepEqual(ids(audit("2 godziny.", "120 sekund.")), ["MIARA"]);
});

test("niedopasowany fragment ma współrzędne, osłonięte wzmianki bez alarmu", () => {
  const a = "🙂 Hej. Jan i Ewa przekazali list Oli.";
  const r = audit(a, a);
  assert.deepEqual(r.coverage.skippedAfter, [{ line: 1, column: 8, frag: "Jan i Ewa przekazali list Oli." }]);
  assert.match(reportAudit(r), /Nieporównane fragmenty: 2/);
  const x = "„Ewa przesłała raport” i „Jan płaci”";
  assert.deepEqual(audit(x, x).coverage.skippedBefore, []);
});

test("CLI oddziela ryzyko od niepełnej analizy i parafrazy", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "redaktor-13-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const cli = fileURLToPath(new URL("./audit-pl.mjs", import.meta.url));
  function run(a, b, ...args) {
    const paths = [a, b].map((s, i) => {
      const path = join(dir, i + ".md");
      writeFileSync(path, s);
      return path;
    });
    return spawnSync(process.execPath, [cli, ...paths, ...args], { encoding: "utf8" }).status;
  }
  assert.equal(run("Musi wejść.", "Ma obowiązek wejść.", "--strict"), 0);
  assert.equal(run("Jan przekazał Oli plan.", "Plan został przekazany Oli przez Jana.", "--events", "--strict"), 0);
  assert.equal(run("Jan przekazał Oli plan.", "Plan został przekazany Janowi przez Olę.", "--events", "--strict"), 2);
  assert.equal(run("Ola i Jan przekazali list.", "Ola i Jan przekazali im list.", "--json", "--strict"), 3);
  assert.equal(run("Ola i Jan przekazali list.", "Ola i Adam przekazali list.", "--json", "--strict"), 2);
  assert.equal(run("Ola i Jan przekazali list.", "Ola i Adam przekazali list."), 0);
  assert.equal(run("Ola i Jan przekazali 5 zł.", "Ola i Jan przekazali 7 zł.", "--strict"), 2);
});

test("Etap porównaj także bez rozpoznanego wykonawcy i odbiorcy", () => {
  const r = audit("List nadano.", "List wysłano.");
  assert.deepEqual(ids(r), []);
  assert.equal(r.coverage.skippedAfter.length, 1);
  assert.deepEqual(ids(audit("List nadano.", "List doręczono.")), ["ETAP"]);
});
for (const [a, b, c, expected] of [
  ["Czas to 60 minut.", "Czas to cztery kwadranse.", "Czas to dwa kwadranse.", "MIARA"],
  ["Okres to 36 miesięcy.", "Okres to trzy lata.", "Okres to półtora roku.", "MIARA"],
  ["Okres to 12 godzin.", "Okres to pół doby.", "Okres to dobę.", "MIARA"],
  [
    "Zapłać w ciągu 7 dni od podpisania umowy.",
    "Zapłać w ciągu jednego tygodnia od daty podpisania umowy.",
    "Zapłać w ciągu jednego tygodnia od dnia otrzymania umowy.",
    "POCZATEK-TERMINU",
  ],
  [
    "Jeśli zadzwonisz, otworzę drzwi i przygotuję stół.",
    "Gdy zadzwonisz, otworzę drzwi i przygotuję stół.",
    "Otworzę drzwi, a gdy zadzwonisz, przygotuję stół.",
    "ZAKRES-WARUNKU",
  ],
  ["W punkcie 8 opisano bilet.", "Bilet opisano w punkcie 8.", "Bilet opisano w punkcie 9.", "ODWOLANIE"],
  [
    "Koncert zacznie się pół godziny po otwarciu.",
    "Koncert zacznie się 30 minut po otwarciu.",
    "Koncert zacznie się 30 minut przed otwarciem.",
    "RELACJA-CZASU",
  ],
])
  test("regresja: " + a, () => {
    assert.deepEqual(ids(audit(a, b)), []);
    for (const [x, y] of [
      [a, c],
      [c, a],
    ])
      assert.ok(ids(audit(x, y)).includes(expected), JSON.stringify(audit(x, y)));
  });

for (const clause of [", jeśli trwa nabór", ", gdy pada deszcz", " z wyjątkiem niedziel", " oprócz świąt"]) {
  const a = "Zapewniamy:\n1. nocleg,\n2. posiłek" + clause + ".";
  const move = "Zapewniamy:\n1. posiłek,\n2. nocleg" + clause + ".";
  const stable = "Zapewniamy:\na) posiłek" + clause + ",\nb) nocleg.";
  test("zakres przy tej samej numeracji" + clause, () => {
    const risk = audit(a,move).changes.find(c=>c.id==="ZAKRES-WYLICZENIA");
    assert.equal(risk?.before.line,3);
    assert.match(risk.before.frag,/posiłek/u);
    assert.match(risk.after.frag,/nocleg/u);
  });
  test("ten sam zakres po zmianie kolejności i oznaczeń" + clause, () => {
    assert.ok(!audit(a,stable).changes.some(c=>c.id==="ZAKRES-WYLICZENIA"));
  });
}
test("warunek ze wstępu przeniesiony do pozycji", () => {
  const a = "Jeśli trwa nabór, zapewniamy:\n- nocleg,\n- posiłek.";
  const b = "Zapewniamy:\n- nocleg,\n- posiłek, jeśli trwa nabór.";
  for (const [x,y] of [[a,b],[b,a]]) {
    const c = audit(x,y).changes.find(c=>c.id==="ZAKRES-WYLICZENIA");
    assert.deepEqual([c?.before.line,c?.after.line], x===a?[1,3]:[3,1]);
  }
});
test("bez przypisania powtarzanych wyjątków, cytatów i kodu", () => {
  const a = "Oferta:\n1) nocleg oprócz świąt,\n2) posiłek oprócz świąt.";
  for (const s of [a, "„"+a+"”", "\u0060\u0060\u0060\n"+a+"\n\u0060\u0060\u0060"])
    assert.ok(!audit(s,s.replace("nocleg","transport")).changes.some(c=>c.id==="ZAKRES-WYLICZENIA"));
});

const scopes = (a,b) => audit(a,b).changes.filter(c=>c.id==="ZAKRES-WYLICZENIA");
for (const marks of [["-","-"],["1.","2."],["a)","b)"],["•","•"],["8)","9)"]]) {
  const [first,second] = marks;
  const list = (a,b,gap) => ["Otwieramy:",first+" "+a,second+" "+b].join(gap);
  const a = list("basen oprócz sobót","lodowisko","\n \n");
  const b = list("basen","lodowisko oprócz sobót","\r\n\r\n");
  test("wyjątek na liście z odstępami "+first,()=>{
    for (const [x,y] of [[a,b],[b,a]]) {
      const [risk] = scopes(x,y);
      assert.deepEqual([risk?.before.line,risk?.after.line], x===a?[3,5]:[5,3]);
    }
    assert.deepEqual(scopes(a,list("lodowisko","basen oprócz sobót","\n")),[]);
  });
}
for (const gap of ["\n\n","\n","\n\u00a0\n"]) {
  const a = "Gdy ustąpi mgła, otworzymy:"+gap+"1. taras,\n\n2. ogród.";
  const b = "Otworzymy:\n- taras,\n- ogród, gdy ustąpi mgła.";
  test("wprowadzenie i odrębne punkty "+JSON.stringify(gap),()=>{
    assert.equal(scopes(a,b)[0]?.before.line,1);
    assert.deepEqual(scopes(a,a.replace(/\n\s*\n/g,"\n")),[]);
  });
}
for (const split of ["\n\n1.", "\n\n3.", "\n\n-", "\n\n  2.", "\n\n\n2.", "\n> uwaga\n2.",
                     "\n~~~\n2.", "\n| koszt |\n2.", "\n# Część B\n2.", "\nInna lista:\n2."]) {
  test("nie przenoś zastrzeżenia przez "+JSON.stringify(split),()=>{
    const a = "Oferta:\n1. basen oprócz sobót"+split+" lodowisko";
    const b = "Oferta:\n1. basen"+split+" lodowisko oprócz sobót";
    assert.deepEqual(scopes(a,b),[]);
  });
}

for (const clause of [", jeśli wiatr osłabnie",", o ile będzie jasno"," z wyjątkiem poniedziałków"]) {
  const title = "Otwieramy";
  const a = title+clause+":\n- taras,\n- ogród.";
  const b = title+":\n- ogród,\n- taras"+clause+".";
  test("zastrzeżenie przed dwukropkiem"+clause,()=>{
    assert.equal(scopes(a,b)[0]?.before.line,1);
    assert.equal(scopes(b,a)[0]?.before.line,3);
    const prefix = clause.replace(/^,? /,"")+", otwieramy:";
    assert.deepEqual(scopes(a,prefix+"\n- ogród,\n- taras."),[]);
    assert.deepEqual(scopes(a,b.replace("ogród","sklep")),[]);
    assert.deepEqual(scopes(a,b.replace("ogród","ogród"+clause)),[]);
  });
}

const bikes = (clause,move=false) =>
  "Udostępniamy:\n- "+(move?"rowery":"kajaki")+clause+",\n- "+(move?"kajaki":"rowery")+".";
for (const [first,second] of [
  [", jeśli minie burza",", jeżeli minie burza"],
  [", o ile będzie ciepło",", jeśli będzie ciepło"],
  [", pod warunkiem że są miejsca",", pod warunkiem, że są miejsca"],
  [" z wyjątkiem ferii"," z wyłączeniem ferii"],
  [" oprócz poniedziałków"," z wyjątkiem poniedziałków"],
  [" z wyłączeniem nocy"," oprócz nocy"],
  [" w razie awarii"," w przypadku awarii"],
]) {
  const a = bikes(first), b = bikes(second,true);
  test("ruch zastrzeżenia przy zmianie wyrażenia"+first,()=>{
    for (const [x,y] of [[a,b],[b,a]]) {
      const shifts = scopes(x,y);
      assert.equal(shifts.length,1);
      assert.equal(shifts[0].before.line,2);
      assert.equal(shifts[0].after.line,2);
      assert.equal(shifts[0].before.frag,x.split("\n")[1]);
      assert.equal(shifts[0].after.frag,y.split("\n")[1]);
    }
    assert.deepEqual(scopes(a,bikes(second)),[]);
    assert.deepEqual(scopes(a,"Udostępniamy:\n1) rowery,\n2) kajaki"+second+"."),[]);
  });
  test("zmiana ze wspólnego wstępu na punkt"+second,()=>{
    const intro = first.replace(/^,? /,"")+", udostępniamy:\n\na) kajaki,\n\nb) rowery.";
    assert.deepEqual(scopes(intro,b).map(c=>[c.before.line,c.after.line]),[[1,2]]);
    assert.deepEqual(scopes(a,"Udostępniamy"+second+":\n- kajaki,\n- rowery.").map(c=>[c.before.line,c.after.line]),[[2,1]]);
  });
}
for(const [a,b] of [
  [" z wyjątkiem ferii"," w razie ferii"],
  [", jeśli minie burza",", jeżeli minie ulewa"],
  [" oprócz nocy"," z wyłączeniem świąt"],
  [" w razie burzy"," w razie mgły"],
]) test("nie paruj odmiennych zastrzeżeń"+a,()=>{
  assert.deepEqual(scopes(bikes(a),bikes(b,true)),[]);
});
test("najpierw dokładne dopasowanie, bez zgadywania przy powtórkach",()=>{
  const a=bikes(", jeśli pada"), b=bikes(", jeżeli pada"), c=bikes(", jeśli pada",true);
  assert.deepEqual(scopes(a+"\n"+b,bikes(", o ile pada",true)),[]);
  assert.deepEqual(scopes(a,b+"\n"+b),[]);
  assert.deepEqual(scopes(a+"\n"+a,c),[]);
  assert.deepEqual(scopes(a+"\n"+b,c+"\n"+b).map(x=>x.before.line),[2]);
});
for(const word of ["nawet jeśli","tylko wtedy, gdy","tylko wtedy gdy","chyba że"]){
  const clause = ", "+word+" deszcz ustąpi";
  const a = bikes(clause), b = bikes(clause,true);
  test("pełne zastrzeżenie w wyliczeniu "+word,()=>{
    const lead = word+" deszcz ustąpi, udostępniamy:\n- kajaki,\n- rowery.";
    assert.equal(scopes(a,b).length,1);
    assert.equal(scopes(b,lead).length,1);
    assert.equal(scopes(lead,a).length,1);
    assert.deepEqual(scopes(a,bikes(", jeśli deszcz ustąpi",true)),[]);
    assert.deepEqual(scopes(lead,lead.replace("kajaki","łódki")),[]);
  });
}

const stageChanges = (a,b) => audit(a,b).changes.filter(c=>c.id === "ETAP");
const lineVariants = text => [text, ...[...text.matchAll(/ /gu)].map(m =>
  text.slice(0,m.index) + "\n  " + text.slice(m.index+1))];
for (const [a,b,x,y] of [
  ["Przed nadaniem listu.", "Przed odbiorem listu.", "nadaniem", "odbiorem"],
  ["Czekamy na wysłanie paczki.", "Czekamy na doręczenie paczki.", "wysłanie", "doręczenie"],
  ["Po nadaniu zamówienia.", "Po otrzymaniu zamówienia.", "nadaniu", "otrzymaniu"],
  ["Koszt nadania pisma.", "Koszt dostarczenia pisma.", "nadania", "dostarczenia"],
  ["Wiadomość została wysłana.", "Wiadomość została doręczona.", "wysłana", "doręczona"],
  ["List został nadany.", "List został odebrany.", "nadany", "odebrany"],
  ["Pismo wysłano rano.", "Pismo dotarło rano.", "wysłano", "dotarło"],
  ["List nadano.", "List dotarł.", "nadano", "dotarł"],
]) test("etap w dwóch wierszach " + a, () => {
  const location = (text,frag) => {
    const lines = text.slice(0,text.indexOf(frag)).split("\n");
    return {line:lines.length,column:[...lines.at(-1)].length+1,frag};
  };
  for (const left of lineVariants(a)) {
    assert.deepEqual(stageChanges(left,a),[]);
    for (const right of lineVariants(b)) {
      assert.deepEqual(stageChanges(left,right),[
        {id:"ETAP",before:location(left,x),after:location(right,y)}
      ]);
    }
  }
});

test("przeniesione zdania o różnych przesyłkach po podziale", () => {
  const a = "Po nadaniu listu.\n\nPo odbiorze paczki.";
  const b = "Po\nodbiorze paczki.\n\nPo nadaniu\nlistu.";
  assert.deepEqual(stageChanges(a,b),[]);
  assert.deepEqual(stageChanges(a,b.replace("nadaniu","odbiorze")).map(c=>c.after),
    [{line:4,column:4,frag:"odbiorze"}]);
});

for (const gap of ["\n\n","  \n","\\\n","\n# ","\n> ","\n- ","\n| ","\n1. ",".\n"])
  test("granica opisu przesyłki " + JSON.stringify(gap), () => {
    assert.deepEqual(stageChanges("Po nadaniu"+gap+"listu.","Po odbiorze listu."),[]);
    assert.deepEqual(stageChanges("List został"+gap+"nadany.","List został odebrany."),[]);
  });

for (const text of ["Zwróciła\nuwagę.", "Dostał\nsię do szkoły.", "Po nadaniu\nimienia.", "Po odbiorze\nfilmu."])
  test("bez etapu " + text, () => assert.deepEqual(stageChanges(text,"Wysłano list."),[]));

for (const connector of [", a ", " i ", " oraz "]) {
  const x = "List wysłano" + connector + "paczkę odebrano.";
  for (const [left,right,expected] of [
    ["Paczkę odebrano","wysłano list",[]],
    ["Odebrano paczkę","list doręczono",[["wysłano","doręczono"]]],
    ["Zwrócono paczkę","list wysłano",[["odebrano","Zwrócono"]]],
    ["Wysłano paczkę","list odebrano",[["wysłano","odebrano"],["odebrano","Wysłano"]]],
  ]) test("dwie przesyłki " + left + connector + right, () => {
    const y = left + connector + right + ".";
    for (const after of lineVariants(y))
      assert.deepEqual(stageChanges(x,after).map(c=>[c.before.frag,c.after.frag]),expected);
  });
}

for (const [text, expected] of [
  ["Pismo zwrócono.",1], ["Zwrócono pismo.",1], ["Zwrócono\npismo.",1],
  ["Zwrócono się do biura.",0], ["Na pismo zwrócono uwagę.",0],
  ["Na pismo zwrócono szczególną uwagę.",0], ["Zwrócono sprzęt.",0],
  ["Pismo zwrócino.",0], ["Pismo dostarczyno.",0], ["Pismo doręczyno.",0],
]) test("etap zwrotu " + text, () => assert.equal(stageChanges(text,"Wysłano pismo.").length,expected));

for (const y of [
  "Wysłano list i odebrano list.",
  "Odebrano formularz i wysłano umowę.",
  "Odebrano list lub wysłano paczkę.",
  "Odebrano list i wysłano paczkę?",
  "Odebrano list i wysłano nową paczkę.",
  "Odebrano list i wysłano paczkę. Potem wysłano wniosek.",
]) test("bez jednoznacznego przypisania " + y, () =>
  assert.deepEqual(stageChanges("List wysłano i paczkę odebrano.",y),[]));

for (const [object,detail,verb] of [
  ["Przesyłkę","po kontroli","odebrano"],
  ["Zamówienie","w sobotę","wysłano"],
  ["Wniosek","wczoraj","nadano"],
  ["Formularz","na początku czerwca","doręczono"],
  ["Dokument","po południu","dostarczono"],
]) test("etap zwrotu z okolicznikiem " + object, () => {
  const x = object + " zwrócono " + detail + ".";
  const y = object + " " + verb + " " + detail + ".";
  const z = verb[0].toUpperCase() + verb.slice(1) + " " + object.toLowerCase() + " " + detail + ".";
  for (const l of lineVariants(x)) for (const r of [...lineVariants(y),...lineVariants(z)]) {
    const forward = stageChanges(l,r);
    assert.deepEqual(forward.map(c=>[c.before.frag,c.after.frag.toLowerCase()]),[["zwrócono",verb]]);
    assert.deepEqual(stageChanges(r,l).map(c=>[c.after,c.before]),forward.map(c=>[c.before,c.after]));
  }
});

test("położenie zwrotu po podziale i odstępach", () => {
  const [change] = stageChanges("List\r\n  zwrócono wczoraj.\r\n","List\u00a0wysłano wczoraj.\n");
  assert.deepEqual(change?.before,{line:2,column:3,frag:"zwrócono"});
  assert.deepEqual(change?.after,{line:1,column:6,frag:"wysłano"});
});

for (const text of [
  "List odesłano wczoraj.", "List przesłano wczoraj.", "List przekazano wczoraj.",
  "List wysłano dzisiaj.", "List wysłano wczoraj?", "List wysłano wczoraj. Sprawa zamknięta.",
  "Pismo wysłano wczoraj.", "List nie został wysłany wczoraj.", "Wysłano kopię listu wczoraj.",
  "List\n\nwysłano wczoraj.", "List\n- wysłano wczoraj.", "List  \nwysłano wczoraj.",
]) test("brak ścisłej pary zwrotu " + text, () => {
  assert.deepEqual(stageChanges("List zwrócono wczoraj.",text),[]);
});

for (const text of [
  "Na list zwrócono wczoraj uwagę.", "List zwrócono wczoraj. List wysłano wczoraj.",
  "Potwierdzono wysyłkę. List zwrócono wczoraj.", "List zwrócono wczoraj?",
  "List\n\nzwrócono wczoraj.", "List\n# zwrócono wczoraj.", "List  \nzwrócono wczoraj.",
  "„List zwrócono wczoraj.”", "List zwrócono wczoraj i nadano ponownie.",
]) test("poza samodzielnym opisem zwrotu " + text, () =>
  assert.deepEqual(stageChanges(text,"List wysłano wczoraj."),[]));

for (const connector of [", a ", " i ", " oraz ", ". ", ".\n"]) {
  const join = (a,b) => a + connector + (connector.startsWith(".") ? b[0].toUpperCase()+b.slice(1) : b) + ".";
  const x = join("Umowę nadano pocztą","rachunek odebrano osobiście");
  for (const [label,y,expected] of [
    ["zmiana obu",join("Rachunek nadano pocztą","umowę odebrano osobiście"),["nadano>odebrano","odebrano>nadano"]],
    ["przestawienie",join("Odebrano rachunek osobiście","nadano umowę pocztą"),[]],
    ["zmiana jednego",join("Odebrano rachunek osobiście","doręczono umowę kurierem"),["nadano>doręczono"]],
    ["zaimek",join("Odebrano go osobiście","doręczono umowę kurierem"),[]],
    ["inne nazwy",join("Odebrano rachunek osobiście","doręczono pismo kurierem"),[]],
    ["oba etapy",join("Odebrano umowę osobiście","nadano umowę pocztą"),[]],
  ]) test("sposób przekazania " + label + JSON.stringify(connector), () => {
    const pairs = (a,b,reverse) => stageChanges(a,b).map(c =>
      (reverse ? [c.after,c.before] : [c.before,c.after]).map(x=>x.frag.toLowerCase()).join(">")).sort();
    assert.deepEqual(pairs(x,y,false),expected);
    assert.deepEqual(pairs(y,x,true),expected);
  });
}

for (const mode of ["pocztą","kurierem"]) {
  for (const suffix of [".",", a pismo nadano pocztą.",". Pismo nadano pocztą."]) {
    const x = "Formularz zwrócono osobiście"+suffix;
    const y = "Odesłano formularz "+mode+suffix;
    test("zwrot osobisty a odesłanie " + y, () => {
      for (const left of lineVariants(x)) {
        const [change] = stageChanges(left,y);
        assert.equal(change?.before.frag,"zwrócono");
        assert.equal(change.after.frag,"Odesłano");
        assert.deepEqual(stageChanges(y,left).map(c=>c.after),[change.before]);
      }
    });
    test("zachowany sposób zwrotu " + y, () => {
      for (const s of ["Zwrócono formularz ","Formularz zwrócono "]) {
        const z = s+mode+suffix;
        assert.deepEqual(stageChanges(z,y),[]);
        assert.deepEqual(stageChanges(y,z),[]);
      }
    });
  }
}

const methods = (x,y) => audit(x,y).changes.filter(c=>c.id === "SPOSOB-PRZEKAZANIA");
test("sposób zwrotu przypisany do nazwy po przestawieniu dwóch zdań", () => {
  const x = "Umowę zwrócono pocztą. Rachunek zwrócono osobiście.";
  const y = "Rachunek zwrócono pocztą. Umowę zwrócono osobiście.";
  for (const a of lineVariants(x)) for (const b of lineVariants(y)) {
    const changes = methods(a,b);
    assert.deepEqual(changes.map(c=>[c.before.frag,c.after.frag]),[["pocztą","osobiście"],["osobiście","pocztą"]]);
    for (const c of changes) for (const [loc,text] of [[c.before,a],[c.after,b]])
      assert.ok(text.split("\n")[loc.line-1].slice(loc.column-1).startsWith(loc.frag));
  }
});

test("położenie sposobu z uwzględnieniem symbolu i zmiany wiersza", () => {
  const a = "📬 Status. Wysłano list\u00a0kurierem.";
  const b = "📬 Status. List wysłano  POCZTĄ.";
  assert.deepEqual(methods(a,b),[{id:"SPOSOB-PRZEKAZANIA",
    before:{line:1,column:24,frag:"kurierem"},after:{line:1,column:25,frag:"POCZTĄ"}}]);
  assert.deepEqual(methods("List wysłano\r\n  kurierem.",b)[0].before,{line:2,column:3,frag:"kurierem"});
  assert.match(reportAudit(audit(a,b)),/sposób przekazania/u);
});

for (const y of [
  "Pismo zwrócono pocztą.", "Wysłano pismo pocztą.", "Zwrócono pismo.",
  "Zwrócono je osobiście.", "Zwrócono list osobiście.", "Pismo zwrócono osobiście?",
  "Zwrócono pismo osobiście lub kurierem.", "Zwrócono pismo osobiście i nadano pismo pocztą.",
  "Zwrócono pismo\n\nosobiście.", "Zwrócono pismo  \nosobiście.", "„Pismo zwrócono osobiście.”",
]) test("bez pewnej zmiany sposobu " + y, () => {
  assert.deepEqual(methods("Zwrócono pismo pocztą.",y),[]);
});

for (const [neutral,actor,plain] of [
  ["Nastąpi wysłanie pisma.","Wyślemy pismo.","Pismo zostanie wysłane."],
  ["Nastąpi wysłanie decyzji.","Wyślemy decyzję.","Decyzja zostanie wysłana."],
  ["Dokonano oceny projektu.","Oceniliśmy projekt.","Oceniono projekt."],
  ["Dokonano analizy raportu.","Przeanalizowałyśmy raport.","Przeanalizowano raport."],
  ["Dokonano sprawdzenia umowy.","Sprawdziliśmy umowę.","Sprawdzono umowę."],
  ["Dokonano weryfikacji wniosku.","Zweryfikowałyśmy wniosek.","Zweryfikowano wniosek."],
  ["Dokonano zatwierdzenia planu.","Zatwierdziliśmy plan.","Zatwierdzono plan."],
]) test("kto po uproszczeniu zdania "+neutral,()=>{
  const subjects = (a,b) => audit(a,b).changes.filter(c=>c.id==="PODMIOT");
  for (const [a,b] of [[neutral,actor],[actor,neutral]]) {
    const marks = subjects(a,b);
    assert.deepEqual(marks.map(c=>[c.before.frag,c.after.frag]),[[a,b]]);
    assert.equal(subjects("„"+a+"”","„"+b+"”").length,0);
    assert.equal(subjects("To nasze zadanie. "+a,b).length,0);
  }
  assert.deepEqual(subjects(neutral,plain),[]);
});
for (const [a,b] of [
  ["Dokonano oceny projektu.","Oceniliśmy plan."],
  ["Dokonano oceny wniosku.","Zatwierdziliśmy wniosek."],
  ["Nastąpi wysłanie decyzji.","Wyślemy pismo."],
  ["Nastąpi wysłanie decyzji?","Wyślemy decyzję?"],
  ["Dokonano oceny planu i projektu.","Oceniliśmy projekt."],
  ["`Dokonano oceny planu.`","Oceniliśmy plan."],
]) test("brak pewnej pary wykonawców "+a,()=>assert.ok(!ids(audit(a,b)).includes("PODMIOT")));
test("wykonawca po zwykłym złamaniu wiersza",()=>{
  const a = "Dokonano\r\noceny projektu.", b = "Oceniliśmy\nprojekt.";
  const marks = audit(a,b).changes.filter(c=>c.id==="PODMIOT");
  assert.deepEqual(marks.map(c=>[c.before.line,c.before.endLine,c.after.endLine]),[[1,2,2]]);
  for (const sep of ["\n\n","  \n","\n# ","\n- "])
    assert.ok(!ids(audit(a.replace("\r\n",sep),b)).includes("PODMIOT"));
  assert.ok(!ids(audit("    Dokonano oceny projektu.",b)).includes("PODMIOT"));
});

for (const [noun,object,verb,plain,target] of [
  ["analizy","wyników","Przeanalizowaliśmy","Przeanalizowano","wyniki"],
  ["oceny","ofert","Oceniłyśmy","Oceniono","oferty"],
  ["weryfikacji","wniosków","Zweryfikowaliśmy","Zweryfikowano","wnioski"],
  ["sprawdzenia","dokumentów","Sprawdziłyśmy","Sprawdzono","dokumenty"],
  ["zatwierdzenia","raportów","Zatwierdziliśmy","Zatwierdzono","raporty"],
  ["aktualizacji","danych","Zaktualizowałyśmy","Zaktualizowano","dane"],
  ["sprawdzenia","umowy","Sprawdziliśmy","Sprawdzono","umowę"],
]) test("wykonawca oceny i kontroli po skróceniu, "+object,()=>{
  const named = [verb.endsWith("łyśmy") ? "Dokonałyśmy" : "Dokonaliśmy","Dokonano"];
  const long = named.map(s=>s+" "+noun+" "+object+".");
  const short = [verb,plain].map(s=>s+" "+target+".");
  for (const [x,i] of [...long,...short].entries()) for (const [y,j] of [...long,...short].entries()) {
    const signs = audit(i,j).changes.filter(c=>c.id==="PODMIOT");
    assert.deepEqual(signs.map(c=>[c.before.frag,c.after.frag]),x%2===y%2?[]:[[i,j]]);
  }
});
for (const [a,b] of [
  ["Dokonaliśmy oceny wniosku.","Oceniono wnioski."],
  ["Dokonano analizy raportów.","Przeanalizowaliśmy część raportów."],
  ["Dokonałyśmy oceny ofert.","Sprawdzono oferty."],
  ["Nie dokonano oceny ofert.","Oceniłyśmy oferty."],
  ["Dokonano weryfikacji zgłoszeń.","Zweryfikowaliśmy zgłoszenie."],
  ["Wyślemy wnioski.","Wysłano wnioski."],
]) test("brak pewnego dopasowania czynności i przedmiotu "+a,()=>{
  assert.ok(!ids(audit(a,b)).includes("PODMIOT"));
});

const evaluation = "Dokonano oceny raportów.", signedEvaluation = "Oceniłyśmy raporty.";
for (const label of ["Stan sprawy","Przebieg prac","Podsumowanie","Wyniki"]) {
  test("wykonawca pod neutralnym nagłówkiem "+label,()=>{
    const heading = "## "+label+"\r\n";
    const a=heading+evaluation, b=heading+"\r\nOceniłyśmy\r\nraporty.";
    const marks = audit(a,b).changes.filter(c=>c.id==="PODMIOT");
    assert.deepEqual(marks.map(c=>[c.before.line,c.before.frag,c.after.line,c.after.endLine,c.after.frag]),
      [[2,evaluation,3,4,"Oceniłyśmy\nraporty."]]);
    assert.deepEqual(audit(b,a).changes.filter(c=>c.id==="PODMIOT").map(c=>c.before.line),[3]);
    assert.deepEqual(audit(a,heading+"Oceniono raporty.").changes,[]);
  });
}
for (const [first,second=first] of [
  ["## Co zrobiłyśmy"],["## Nasze czynności"],["## Wzór odpowiedzi"],["## Wyniki komisji"],
  ["## Sprawozdanie zespołu"],["## Stan sprawy","## Wyniki"],["# Stan sprawy","## Stan sprawy"],
  ["## Stan sprawy",""],["Stan sprawy"],["- Stan sprawy"],["## Wyniki\nTo nasza praca."],
  ["# Podsumowanie\n## Wyniki"],["## Wyniki  "],["## Wyniki\n\n"],
]) test("niejasny kontekst nad oceną "+JSON.stringify([first,second]),()=>{
  const text=(h,body)=>(h?h+"\n":"")+body;
  assert.ok(!ids(audit(text(first,evaluation),text(second,signedEvaluation))).includes("PODMIOT"));
});
