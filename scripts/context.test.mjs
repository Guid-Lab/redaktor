import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { lint, report } from "./lint-pl.mjs";
import { audit, reportAudit } from "./audit-pl.mjs";

const scan = (text) => lint(text, "doc", "audyt", { index: true }).index;
const ids = (a, b) => audit(a, b).changes.map((c) => c.id);
for (const [group, a, b, c, id] of JSON.parse(readFileSync(new URL("../evals/kontekst.json", import.meta.url)))) {
  test("kontekst: " + a.slice(0, 55), () => {
    if (group === "dokument") {
      assert.deepEqual(scan(a).issues, []);
      assert.deepEqual(scan(b).issues, []);
      assert.deepEqual(
        scan(c).issues.map((x) => x.id),
        [id],
      );
      assert.ok(ids(a, c).includes(id));
      assert.ok(!ids(c, c).includes(id));
      assert.ok(!ids(c, a).includes(id));
    } else {
      assert.deepEqual(ids(a, b), []);
      assert.deepEqual(ids(b, a), []);
      assert.ok(ids(a, c).includes(id));
      assert.ok(ids(c, a).includes(id));
    }
  });
}
for (const [a, b] of [
  ["Cena planu A: 70 zł.", "Cena planu B: 90 zł."],
  ["Opłata miesięczna: 60 zł netto.", "Opłata miesięczna: 75 zł brutto."],
  ["Opłata stała wynosi 5 zł.", "Opłata stała wynosi 5,00 PLN."],
  ["Okres dostawy wynosi 2 tygodnie.", "Okres dostawy wynosi 14 dni."],
  ["Czas dostępu: 1 h.", "Czas dostępu: 60 minut."],
  ["Termin odbioru: 1 marca 2027.", "Termin odbioru: 2027-03-01."],
  ["Dyrektor może zatwierdzić plan.", "Dyrektor nie musi zatwierdzić planu."],
  ["Po zmianie opłata wynosi 100 zł.", "Opłata wynosi 200 zł."],
  ["Wstęp jest dozwolony w piątki.", "Wstęp jest zabroniony w soboty."],
  ["Umowa trwa 12 miesięcy.", "Gwarancja wygasa po dwóch latach."],
  ["Umowa trwa 2 lata.", "Po 24 miesiącach umowa wygasa."],
  ["Wyniki są w załączniku A.", "Zobacz też załącznik B."],
  ["Dostawa w sali nr 1.", "Wyłącznie w sali nr 3."],
  ["Rada Miasta (RM).", "Rada Miasta (RM)."],
  ["# Tabela A", "Porównaj z tabelą A."],
])
  test("bez fałszywego konfliktu: " + a, () => assert.deepEqual(scan(a + "\n\n" + b).issues, []));

for (const [a, b, id] of [
  ["Opiekun musi podpisać umowę.", "Opiekun nie musi podpisać umowy.", "KONFLIKT-ZASADY"],
  ["Gość może wejść.", "Gość nie może wejść.", "KONFLIKT-ZASADY"],
  ["Data odbioru: 2027-05-01.", "Data odbioru: 2 maja 2027.", "KONFLIKT-WARTOSCI"],
  ["# Tabela 3", "# Tabela 3", "POWTORZONY-CEL"],
  ["Skrzynka jest aktywna.", "Skrzynka jest nieaktywna.", "KONFLIKT-ZASADY"],
  ["Licencja obowiązuje przez 6 miesięcy.", "Po roku licencja wygasa.", "KONFLIKT-OKRESU"],
  ["Spotkania wyłącznie w sali nr 24.", "Przyjdź do sali nr 42 i tam oddaj bilet.", "KONFLIKT-MIEJSCA"],
])
  test("konflikt: " + a, () => {
    const text = a + "\r\n\r\n" + b;
    const r = scan(text);
    assert.equal(r.issues[0]?.id, id);
    assert.equal(r.issues[0].first.line, 1);
    assert.equal(r.issues[0].location.line, 3);
    assert.ok(reportAudit(audit(a, text)).includes(id));
    assert.ok(!lint(text, "doc", "korekta").hits.some((x) => x.id === id));
  });

test("dwa możliwe odniesienia nie stają się pewną zmianą osoby", () => {
  const a = "Ewa i Marta wróciły. Ona oddała Adamowi klucz.";
  const b = a.replace("Ona", "Marta");
  const result = audit(a, b, { events: true });
  assert.deepEqual(result.changes, []);
  assert.deepEqual(result.uncertain[0].before.choices, ["ewa", "marta"]);
  assert.match(reportAudit(result), /Niejednoznaczne/);
});

test("ta sama treść zaimka po zmianie poprzedniego zdania", () => {
  const a = "Ola wróciła z pracy. Jan oddał jej klucz.";
  const b = a.replace("Ola", "Marta");
  const result = audit(a, b, { events: true });
  assert.deepEqual(ids(a, b), ["ODNIESIENIE"]);
  assert.match(reportAudit(result), /Ola wróciła/);
  assert.equal(result.events.pairs[0].after.to, null);
});
test("odwołania nie przekraczają granic akapitu i bloków kodu", () => {
  for (const gap of ["\n\n", "\n    \n", "\n> Cytat\n", "\n# Tytuł\n"]) {
    const a = "Jan spotkał Martę." + gap + "Ona poszła do parku.";
    assert.equal(audit(a, a, { events: true }).context.before.length, 0);
  }
});
test("usunięcie ostatniego celu jest widoczne również po zmianie wersji", () => {
  const a = "Por. załącznik B.\n# Załącznik B\nDane.";
  const b = "Por. załącznik B.\nDane.";
  assert.ok(ids(a, b).includes("BRAK-CELU"));
  assert.equal(scan(b).issues.length, 0);
});
test("cytaty, kod i adresy nie definiują faktów ani odsyłaczy", () => {
  let text = "Cena planu wynosi 70 zł.\n# Załącznik B\n";
  for (const wrapped of [
    "„Cena planu wynosi 60 zł.”",
    "> Cena planu wynosi 80 zł.",
    "\x60Cena planu wynosi 40 zł.\x60",
    "https://przyklad.pl/tabela",
    "„Zobacz załącznik C”",
  ]) {
    const r = scan(text + wrapped);
    assert.equal(r.issues.length, 0);
    assert.equal(r.facts.length, 1);
  }
});
test("pozycje i znaki Unicode", () => {
  const a = "🙂 Tak. Cena biletu: 5 zł.\n\nCena biletu: 6 zł.";
  const result = lint(a, "doc", "audyt");
  const h = result.hits.find((h) => h.id === "KONFLIKT-WARTOSCI");
  assert.equal(h.previousColumn, 8);
  assert.equal(h.line, 3);
  assert.match(report(result), /Cena biletu: 5 zł/);
});
test("indeks dostępny z wiersza poleceń, również przy odwołaniu w przód", () => {
  const r = spawnSync(
    process.execPath,
    [
      fileURLToPath(new URL("./lint-pl.mjs", import.meta.url)),
      "--text",
      "Patrz tabela A.\n# Tabela A\nDane.",
      "--mode",
      "audyt",
      "--index",
    ],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 0);
  assert.equal(JSON.parse(r.stdout).index.references[0].targetLine, 2);
});
test("powiązanie pierwszego i ostatniego akapitu", () => {
  const a = "Limit zespołu: 12 osób.\n\n" + "Kolejny akapit.\n\n".repeat(2000) + "Limit zespołu: 13 osób.";
  assert.equal(scan(a).issues[0].location.line, 4003);
});

const policyChanges = (a,b) => audit(a,b).changes.filter(c=>c.id==="ZMIANA-ZASADY");
for (const [a,b] of [
  ["Połów jest dozwolony.", "Połów jest zabroniony."],
  ["Kąpiel dozwolona.", "Kąpiel zakazana."],
  ["Grillowanie jest dozwolone w lesie.", "Grillowanie w lesie jest niedozwolone."],
  ["Wrota są otwarte.", "Wrota są zamknięte."],
  ["Szatnia jest bezpłatna.", "Szatnia jest płatna."],
  ["Konto jest aktywne.", "Konto jest nieaktywne."],
]) test("odwrócenie zasady, "+a,()=>{
  for (const [left,right] of [[a,b],[b,a]]) {
    const changes = policyChanges(left,right);
    assert.deepEqual(changes,[{id:"ZMIANA-ZASADY",before:{line:1,column:1,frag:left},after:{line:1,column:1,frag:right}}]);
    assert.match(reportAudit(audit(left,right)),/ZMIANA-ZASADY/u);
    assert.deepEqual(scan(left+" "+right).issues.map(i=>i.id),["KONFLIKT-ZASADY"]);
  }
});
const allowed = "Wjazd jest dozwolony.", banned = "Wjazd jest zakazany.";
for (const [a,b] of [
  [banned,"Wjazd jest zabroniony."],
  [banned,"Wjazd jest niedozwolony."],
  [allowed,"Wjazd jest zakazany w maju."],
  [allowed,"Wyjazd jest zakazany."],
  [allowed+" "+allowed,banned],
  [allowed,banned+" "+allowed],
  ["# Lipiec\n## Park\n"+allowed,"# Sierpień\n## Park\n"+banned],
  ["„"+allowed+"”","„"+banned+"”"],
  ["`"+allowed+"`","`"+banned+"`"],
  ["Jeśli pada, wjazd jest dozwolony.","Jeśli pada, wjazd jest zakazany."],
  ["Wjazd jest dozwolony?","Wjazd jest zakazany?"],
  ["Wjazd nie jest dozwolony.",banned],
  ["Wjazd jest dozwolony w maju i zakazany w lipcu.", "Wjazd jest zakazany w maju i zakazany w lipcu."],
  ["On jest aktywny.","On jest nieaktywny."],
  ["Karnet jest wymagany.", "Karnet jest niewymagany."],
]) test("bez przypisania zmiany zasady, "+a+" / "+b,()=>{
  assert.deepEqual(policyChanges(a,b),[]);
  assert.deepEqual(policyChanges(b,a),[]);
});
test("zakaz i jego synonimy w jednym dokumencie",()=>{
  assert.deepEqual(scan(banned+" Wjazd jest zabroniony. Wjazd jest niedozwolony.").issues,[]);
});
test("zasady, dwa okresy i zmiana kolejności",()=>{
  const a = "Wstęp jest dozwolony w środy.", b = "Wstęp jest zabroniony w soboty.";
  assert.deepEqual(policyChanges(a+" "+b,b+" "+a),[]);
  const r = policyChanges(a+" "+b,"Wstęp jest zakazany w środy. Wstęp jest dozwolony w soboty.");
  assert.deepEqual(r.map(x=>[x.before.column,x.after.column]),[[1,1],[a.length+2,30]]);
});
test("zasady, zamiana nagłówków i spacje nierozdzielające",()=>{
  const x = "# Zachód\r\n"+allowed+"\r\n# Wschód\r\n"+banned;
  const y = "# Wschód\n"+banned+"\n# Zachód\n"+allowed;
  assert.deepEqual(policyChanges(x,y),[]);
  const next = banned.replaceAll(" ","\u00a0");
  assert.deepEqual(policyChanges(x,y.replace(allowed,next)).map(c=>[c.before.line,c.after.line,c.after.frag]),[[2,4,next]]);
});
test("sprzeczność tylko w tym samym zakresie zasad",()=>{
  const text = "# Środy\n## Park\n"+allowed+"\n# Soboty\n## Park\n"+banned;
  assert.deepEqual(scan(text).issues,[]);
  assert.deepEqual(ids(text.replace(banned,allowed),text),["ZMIANA-ZASADY"]);
  assert.deepEqual(scan(text+" "+allowed).issues.map(i=>i.id),["KONFLIKT-ZASADY"]);
});
test("wspólne dni w jednej zasadzie",()=>{
  const a = "Basen jest otwarty w czwartki i soboty.", b = a.replace("otwarty","zamknięty");
  assert.deepEqual(ids(a,b),["ZMIANA-ZASADY"]);
  assert.deepEqual(scan(a+" "+b).issues.map(i=>i.id),["KONFLIKT-ZASADY"]);
});
for (const b of [
  "Wjazd jest\nzakazany.", "Wjazd\njest zakazany.", "Wjazd jest **zakazany**.", "**Wjazd jest zakazany.**",
]) test("zapis zasady, "+b,()=>{
  const text = b.replace("\n","\r\n");
  const [risk] = policyChanges(allowed,text);
  assert.equal(risk.after.line,1);
  assert.equal(risk.after.endLine,b.includes("\n") ? 2 : undefined);
  assert.equal(risk.after.frag,b);
  assert.deepEqual(policyChanges(allowed,text.replace("zakazany","dozwolony")),[]);
});
for (const [a,b] of [
  ["Wejście\njest dozwolone.","Parkowanie\njest zakazane."],
  ["Wjazd jest dozwolony\nw środy.","Wjazd jest zabroniony\nw piątki."],
  ["Wjazd jest dozwolony\ntylko z psem.","Wjazd jest zakazany\ntylko z przyczepą."],
  ["Wjazd jest dozwolony\nw środy.","Wjazd jest zakazany\nw środy\ni piątki."],
  [allowed,"Wjazd jest zabroniony\n**w środy**."],
  [allowed,"Wjazd jest\n\nzakazany."],
  [allowed,"Wjazd jest\n- zakazany."],
  [allowed,"# Wjazd jest\nzakazany."],
  [allowed,"Wjazd jest\nzakazany?"],
  [allowed,"Wjazd jest\n`zakazany`."],
]) test("granica zapisu zasady, "+b,()=>assert.deepEqual(policyChanges(a,b),[]));
test("określenie dnia przechodzi do następnego wiersza",()=>{
  const b = "Wjazd jest zakazany\nw czwartki.";
  const [risk] = policyChanges("Wjazd jest dozwolony w czwartki.",b+" Szlak zamknięty.");
  assert.deepEqual(risk.after,{line:1,column:1,endLine:2,frag:b});
});
