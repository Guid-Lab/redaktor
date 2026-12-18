import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { lint } from "./lint-pl.mjs";
const ids = (x, y) => audit(x, y).changes.map((c) => c.id);

for (const [prefix, original, plain, altered] of [
  ["Urszula i Konrad siedzieli.", "Wstała.", "Urszula wstała.", "Konrad wstał."],
  ["Lucyna i Eryk wrócili.", "Zamknął okno.", "Okno zamknął Eryk.", "Okno zamknęła Lucyna."],
  ["Elwira i Wiktor czekali.", "Ona otworzyła list.", "Elwira otworzyła list.", "Wiktor otworzył list."],
  ["Lekarka rozmawiała z pacjentem.", "On wrócił.", "Pacjent wrócił.", "Lekarka wróciła."],
  ["Prawniczka spotkała się z architektem.", "Ona wróciła.", "Prawniczka wróciła.", "Architekt wrócił."],
  ["Miłosz i Leszek pracowali.", "Ten pierwszy wyszedł.", "Miłosz wyszedł.", "Leszek wyszedł."],
  [
    "Mamy dwie propozycje: jedną od banku i drugą od urzędu.",
    "Wybrał tę drugą.",
    "Wybrał propozycję urzędu.",
    "Wybrał propozycję banku.",
  ],
  [
    "Wykład przeniesiono z czytelni do biblioteki.",
    "Tam odbędzie się spotkanie.",
    "Spotkanie odbędzie się w bibliotece.",
    "Spotkanie odbędzie się w czytelni.",
  ],
]) {
  const [a, b, c] = [original, plain, altered].map((x) => prefix + " " + x);
  test("odwołanie " + a, () => {
    assert.deepEqual(ids(a, b), []);
    assert.deepEqual(ids(b, a), []);
    assert.ok(ids(a, c).includes("ODNIESIENIE"));
    assert.ok(ids(c, a).includes("ODNIESIENIE"));
    assert.ok(reportAudit(audit(a, c)).includes(prefix));
  });
}
for (const [a, b, c, id] of [
  [
    "Pod nieobecność prezesa raport podpisuje zastępca.",
    "Gdy prezes jest nieobecny, raport podpisuje zastępca.",
    "Gdy dyrektor jest nieobecny, raport podpisuje zastępca.",
    "NIEOBECNY",
  ],
  [
    "Prezes przyznaje premię na wniosek kierownika.",
    "Prezes przyznaje premię, gdy wystąpi o to kierownik.",
    "Prezes przyznaje premię, gdy wystąpi o to dyrektor.",
    "WNIOSKODAWCA",
  ],
  [
    "Portier odbiera paczkę od kuriera w obecności prezesa.",
    "W obecności prezesa kurier przekazuje paczkę portierowi.",
    "W obecności portiera kurier przekazuje paczkę prezesowi.",
    "SWIADEK",
  ],
  [
    "Publicystka wysłała opinię rzeczoznawcy.",
    "Opinię rzeczoznawcy wysłała publicystka.",
    "Opinię publicystce wysłał rzeczoznawca.",
    "ROLE",
  ],
])
  test("osoby " + a, () => {
    assert.deepEqual(ids(a, b), []);
    assert.deepEqual(ids(b, a), []);
    assert.ok(ids(a, c).includes(id));
    assert.ok(ids(c, a).includes(id));
  });
test("odrębny warunek nie znika przy zachowanym wnioskodawcy", () => {
  const text = "Prezes zatwierdza wniosek na prośbę sekretarza";
  assert.ok(ids(text + ".", text + ", gdy otrzyma opinię.").includes("WARUNEK"));
});
test("nieznane imiona, ta sama płeć, dwaj kandydaci", () => {
  for (const s of ["Ona czekała.", "Czekała."]) {
    const intro = "Halina i Bożena wróciły. ";
    const r = audit(intro + s, intro + "Halina czekała.");
    assert.deepEqual(r.changes, []);
    assert.deepEqual(r.uncertain[0].before.choices, ["halina", "bożena"]);
  }
});
test("samo imię nie jest orzeczeniem", () => {
  const a = "Bożena i Edgar wrócili. Edgar.";
  assert.deepEqual(ids(a, a), []);
});
test("zmiana kolejności osób", () => {
  const a = "Juliusz i Sławomir wrócili. Ten drugi otworzył drzwi.";
  assert.ok(ids(a, a.replace("Juliusz i Sławomir", "Sławomir i Juliusz")).includes("ODNIESIENIE"));
});
test("brak odwołania przez granicę akapitu lub cytatu", () => {
  for (const gap of ["\n\n", "\n> Cytat\n", "\n# Rozdział\n", " „Dalej.” "]) {
    const a = "Kalina i Olgierd wyszli." + gap + "Ona ziewnęła.";
    assert.deepEqual(ids(a, a.replace("Ona ziewnęła", "Olgierd ziewnął")), []);
  }
});
const issues = (a, b) => lint(a + "\n\n" + b, "doc", "audyt", { index: true }).index.issues;
for (const [a, b, c] of [
  ["Zakupiono dziesięć sztuk.", "Po wydaniu trzech zostało siedem.", "Po wydaniu trzech zostało sześć."],
  ["Mamy 18 biletów.", "Po oddaniu 6 zostało 12.", "Po oddaniu 6 zostało 10."],
  [
    "W konkursie uczestniczą trzy klasy.",
    "Każda klasa otrzyma pięć gier, więc zamawiamy 15 sztuk.",
    "Każda klasa otrzyma pięć gier, więc zamawiamy 18 sztuk.",
  ],
])
  test("rachunek " + a, () => {
    assert.deepEqual(issues(a, b), []);
    assert.deepEqual(
      issues(a, c).map((h) => h.id),
      ["KONFLIKT-LICZENIA"],
    );
    assert.ok(ids(a + "\n\n" + b, a + "\n\n" + c).includes("KONFLIKT-LICZENIA"));
    assert.deepEqual(ids(a + "\n\n" + c, a + "\n\n" + c), []);
  });
for (const [a, b] of [
  ["Mamy około 12 pudełek.", "Po wydaniu 2 zostało 9."],
  ["Mamy 12 kartonów.", "Po wydaniu 2 zostało 9, resztę wysłano."],
  ["W konkursie uczestniczą trzy szkoły.", "Każda klasa otrzyma pięć gier, więc zamawiamy 18 sztuk."],
  ["W konkursie uczestniczą trzy klasy.", "Każda klasa otrzyma pięć gier, więc zamawiamy 18 sztuk z zapasem."],
  ["„Mamy 12 gier.”", "Po wydaniu 2 zostało 8."],
])
  test("ograniczenie rachunku " + a + b, () => assert.deepEqual(issues(a, b), []));
test("końcówka przedmiotu nie usuwa dwóch znanych ról", () => {
  const a = "Kierownik przekazał portierowi czajnik.";
  const b = "Portier przekazał kierownikowi czajnik.";
  assert.deepEqual(ids(a, b), ["ROLE"]);
});

for (const [a,b,id] of [
  ["Organ, po zasięgnięciu opinii komisji, przekazał wnioskodawcy decyzję.",
   "Wnioskodawca, po zasięgnięciu opinii komisji, przekazał organowi decyzję.", "ROLE"],
  ["Marta, na wniosek Jana, przekazała Piotrowi mapę.",
   "Piotr, na wniosek Jana, przekazał Marcie mapę.", "ROLE"],
  ["Wysłano dyrektorowi pismo.", "Wysłano wnioskodawcy pismo.", "ODBIORCA"],
  ["Komisja, po naradzie, zatwierdziła projekt.", "Dyrektor zatwierdził projekt.", "PODMIOT"],
  ["Organ, na wniosek komisji, podpisał zgodę.", "Komisja podpisała zgodę.", "PODMIOT"],
  ["Zatwierdzono wniosek.", "Wnioskodawca zatwierdził wniosek.", "PODMIOT"],
  ["Podpisano protokół.", "Komisja, po naradzie, podpisała protokół.", "PODMIOT"],
]) test("zmiana ról w obu kierunkach " + a, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.ok(ids(x,y).includes(id));
  assert.deepEqual(ids(a,a), []);
});
for (const verb of ["Przekazano", "Wydano", "Wysłano"]) {
  test("przemilczany wykonawca " + verb, () => {
    const a = verb + " wnioskodawcy decyzję.";
    const b = "Dyrektor " + verb.toLowerCase().slice(0,-2) + "ł wnioskodawcy decyzję.";
    const r = audit(a,b,{events:true});
    assert.deepEqual(r.changes.map(x=>x.id), ["NADAWCA"]);
    const {before,after} = r.events.pairs[0];
    assert.equal(before.from, null);
    assert.equal(after.from, "Dyrektor");
    assert.equal(before.to, "wnioskodawcy");
    assert.equal(before.object, "decyzję");
    assert.deepEqual(ids(b,a), ["NADAWCA"]);
  });
}
for (const text of [
  "Przekazano decyzję wnioskodawcy.", "Wysłano do dyrektora pismo.",
  "Wydano wnioskodawcy i dyrektorowi decyzję.", "Wysłano kopię pisma komisji.",
  "Przekazano komisji lub radzie opinię.", "Przekazano wnioskodawcy decyzję dyrektora.",
]) test("nie zgaduj odbiorcy " + text, () => {
  const r = audit(text,text,{events:true});
  assert.equal(r.events.pairs.length,0);
  assert.equal(r.coverage.skippedBefore.length,1);
});
test("zmiana wnioskującego nie odwraca kierunku przekazania", () => {
  const a = "Organ, na wniosek komisji, wysłał dyrektorowi pismo.";
  assert.deepEqual(ids(a, a.replace("komisji","rady")),["KONTEKST-ZDARZENIA"]);
});
test("inny dokument nie dowodzi dopisania wykonawcy", () => {
  assert.deepEqual(ids("Podpisano protokół.","Dyrektor podpisał umowę."),[]);
  assert.deepEqual(ids("Komisja, po naradzie, zatwierdziła projekt.","Komisja zatwierdziła projekt."),[]);
});
for(const lead of ["na prośbę","na wezwanie","na polecenie","na zlecenie","na żądanie","na wniosek"]){
  const gap = ", "+lead+" koordynatorki projektu, ";
  test("inicjator odrębny od podpisującego "+lead,()=>{
    const a="Komisja"+gap+"podpisała protokół.";
    for(const b of ["Rada"+gap+"podpisała protokół.","Koordynatorka podpisała protokół.","Podpisano protokół."]){
      assert.deepEqual(ids(a,b),["PODMIOT"]);
      assert.deepEqual(ids(b,a),["PODMIOT"]);
    }
    // Wykonawca bez zmian, ale zniknęło, na czyj wniosek działa: to WNIOSEK, nie PODMIOT.
    assert.deepEqual(ids(a,"Komisja podpisała protokół."),["WNIOSEK"]);
    assert.deepEqual(ids(a,"Rada podpisała umowę."),["PODMIOT"]);
    assert.deepEqual(ids(a,"Komisja podpisała umowę."),[]);
    assert.deepEqual(ids(a,"Podpisano umowę."),[]);
  });
  test("przekazanie z wtrąceniem "+lead,()=>{
    const a="Marta"+gap+"przekazała Oli mapę.";
    assert.deepEqual(ids(a,"Ola"+gap+"przekazała Marcie mapę."),["ROLE"]);
    assert.deepEqual(ids(a,a.replace("Oli","Ewie")),["ODBIORCA"]);
    assert.deepEqual(ids(a,a.replace("koordynatorki","kierownika")),["KONTEKST-ZDARZENIA"]);
    assert.deepEqual(ids(a,a),[]);
  });
}

const subjectChanges = (a,b) => audit(a,b).changes.filter(c => c.id === "PODMIOT");
for (const phrase of [
  "po uzyskaniu zgody prezesa spółki", "po uzyskaniu zgody rady",
  "po otrzymaniu pozwolenia", "po uzyskaniu zezwolenia",
  "po otrzymaniu zgody dyrektora", "po uzyskaniu zgody komisji",
]) test("zgoda nie wskazuje podpisującego " + phrase, () => {
  const start = "P" + phrase.slice(1);
  const a = start + " podpisano umowę.";
  const b = "Umowę podpisano " + phrase + ".";
  const c = start + " dyrektor podpisał umowę.";
  const d = "Umowę podpisał dyrektor " + phrase + ".";
  assert.deepEqual(subjectChanges(a,b), []);
  assert.deepEqual(subjectChanges(c,d), []);
  for (const [x,y] of [[a,c], [d,b], [b,c], [a,d], [c,a], [a,"Dyrektor podpisał umowę."]]) {
    assert.deepEqual(subjectChanges(x,y).map(m => [m.before.frag,m.after.frag]), [[x,y]]);
  }
});

for (const [a,b] of [
  ["Po uzyskaniu zgody prezesa spółki podpisano umowę.", "Prezes spółki uzyskał zgodę i podpisał umowę."],
  ["Zatwierdzono projekt po otrzymaniu zgody rady.", "Rada otrzymała zgodę i zatwierdziła projekt."],
  ["Po uzyskaniu zezwolenia podpisano aneks.", "Dyrektorka uzyskała zezwolenie i podpisała aneks."],
]) test("wspólny podmiot po scaleniu " + b, () => {
  assert.equal(subjectChanges(a,b).length,1);
  assert.equal(subjectChanges(b,a).length,1);
});

for (const b of [
  "Po uzyskaniu zgody prezesa spółki podpisano aneks.",
  "Po uzyskaniu zgody prezesa spółki prezes podpisał aneks.",
  "Po uzyskaniu zgody prezesa spółki nie podpisano umowy.",
  "Po uzyskaniu zgody przez prezesa podpisano umowę.",
  "Prezes spółki uzyskał zgodę i podpisał aneks.",
  "Prezes spółki uzyskał zgodę i dyrektor podpisał umowę.",
  "On uzyskał zgodę i podpisał umowę.",
  "„Dyrektorka podpisała umowę”.", "Dyrektorka podpisała umowę?",
  "Gdy prezes uzyskał zgodę, podpisał umowę.",
]) test("bez przypisania podpisu " + b, () => {
  assert.deepEqual(subjectChanges("Po uzyskaniu zgody prezesa spółki podpisano umowę.",b), []);
});

for (const [a,b,id] of [
  ["Po uzyskaniu zgody prezesa spółki podpisano umowę.", "Umowę podpisano po uzyskaniu zgody rady.", "KONTEKST-ZDARZENIA"],
  ["Po uzyskaniu zgody komisji dyrektor podpisał umowę.", "Dyrektor podpisał umowę po otrzymaniu zgody zarządu.", "KONTEKST-ZDARZENIA"],
  ["Po uzyskaniu zgody podpisano umowę.", "Dyrektor szkoły podpisał umowę.", "PODMIOT"],
  ["Podpisano umowę.", "Umowę podpisał prezes spółki.", "PODMIOT"],
  ["Dyrektor szkoły uzyskał zgodę i podpisał umowę.", "Dyrektor spółki uzyskał zgodę i podpisał umowę.", "PODMIOT"],
]) test("funkcja i instytucja " + b, () => {
  assert.deepEqual(ids(a,b),[id]);
  assert.deepEqual(ids(b,a),[id]);
});
for (const [a,b] of [
  ["Po uzyskaniu zgody prezesa podpisano umowę.", "Umowę podpisano po otrzymaniu zgody prezesa."],
  ["Po uzyskaniu zgody rady podpisano aneks.", "Po uzyskaniu zgody komisji podpisano umowę."],
  ["Dyrektor szkoły podpisał umowę.", "Umowę podpisał dyrektor szkoły."],
  ["Po uzyskaniu zgody komisji podpisano umowę.", "Podpisano umowę po uzyskaniu zgody."],
]) test("bez podmiany funkcji " + b, () => assert.deepEqual(ids(a,b),[]));

for (const [a,b,id] of [
  ["Po uzyskaniu zgody prezesa podpisano umowę.", "Po uzyskaniu zgody prezesa dyrektor podpisał umowę.", "PODMIOT"],
  ["Po uzyskaniu zgody komisji podpisano umowę.", "Umowę podpisano po uzyskaniu zgody rady.", "KONTEKST-ZDARZENIA"],
  ["Projekt zatwierdzono po otrzymaniu pozwolenia.", "Dyrektorka uzyskała pozwolenie i zatwierdziła projekt.", "PODMIOT"],
]) for (const [x,y] of [[a,b],[b,a]]) test("zgoda po podziale " + x, () => {
  for (const m of x.matchAll(/ /gu)) {
    const split = x.slice(0,m.index) + "\n  " + x.slice(m.index+1);
    assert.deepEqual(ids(split,x),[]);
    assert.deepEqual(ids(x,split),[]);
    const changes = audit(y,split.replace("\n","\r\n")).changes;
    assert.deepEqual(changes.map(c => c.id),[id]);
    assert.deepEqual(changes[0].after,{line:1,column:1,endLine:2,frag:split});
  }
});
for (const sep of ["\n\n","  \n","\\\n","\n- ","\n# ","\n> ","\n| ","\n\t","\n1. ","\n`"])
  test("granica przy zgodzie " + JSON.stringify(sep), () => {
    const x = "Po uzyskaniu zgody prezesa podpisano" + sep + "umowę.";
    assert.deepEqual(subjectChanges(x,"Dyrektor podpisał umowę."),[]);
  });

for(const [object,part,relative] of [
  ["protokół","podpisany","który"],["umowę","podpisaną","którą"],
  ["porozumienie","podpisane","które"],["aneks","podpisany","który"],
  ["decyzję","podpisaną","którą"],["oświadczenie","podpisane","które"],
]) for(const [role,actor,other] of [
  ["zarząd","podpisał zarząd","podpisała komisja"],
  ["sekretarza","sekretarz podpisał","dyrektor podpisał"],
  ["kierowniczkę","podpisała kierowniczka","podpisała dyrektorka"],
  ["radę","rada podpisała","zarząd podpisał"],
]) test("kto podpisał dokument "+object+" przez "+role,()=>{
  const base = "Przedstawiono "+object;
  const x = base+" "+part+" przez "+role+".";
  const y = base+", "+relative+" "+actor+".";
  const z = base+", "+relative+" "+other+".";
  assert.deepEqual(ids(x,y),[]);
  assert.deepEqual(ids(y,x),[]);
  for (const [a,b] of [[x,z],[z,x]]) {
    const r = audit(a,b);
    assert.deepEqual(r.changes.map(c=>[c.id,c.before.frag,c.after.frag]),[["PODPIS",a,b]]);
    assert.match(reportAudit(r),/kto podpisał/iu);
    for(const m of a.matchAll(/ /gu)){
      const wrap=a.slice(0,m.index)+"\r\n  "+a.slice(m.index+1);
      const c=audit(wrap,b).changes.find(c=>c.id==="PODPIS");
      assert.deepEqual(c?.before,{line:1,column:1,endLine:2,frag:wrap.replace("\r","")});
    }
  }
});

for (const y of [
  "Okazano protokół, który podpisał zarząd.", "Pokazano aneks, który podpisał zarząd.",
  "Pokazano protokół, który podpisała zarząd.", "Pokazano protokół, którą podpisała rada.",
  "Pokazano protokół, który zarząd podpisał?", "Pokazano protokół, który podpisał on.",
  "Pokazano protokół, którego nie podpisała rada.", "Pokazano protokół, który podpisały rada i komisja.",
  "Pokazano protokół, który podpisała rada szkoły.", "Pokazano protokół, który podpisał zarząd. Odwołano posiedzenie.",
  "Pokazano potwierdzenie podpisania protokołu przez radę.", "Pokazano protokół, który ma podpisać rada.",
  "Pokazano protokół, który podpisał\n\nzarząd.", "Pokazano protokół, który podpisał  \nzarząd.",
  "Pokazano protokół, który podpisał\n- zarząd.", "Pokazano protokół, który podpisał\n    zarząd.",
  "„Pokazano protokół, który podpisał zarząd.”", "`Pokazano protokół, który podpisał zarząd.`",
]) test("nie wskazuj podpisującego "+y,()=>{
  const x = "Pokazano protokół podpisany przez komisję.";
  for(const [a,b] of [[x,y],[y,x]]) assert.ok(!ids(a,b).includes("PODPIS"));
});

test("położenie podpisu po pustych wierszach i przed końcem pliku",()=>{
  const x = "\n  Dołączono uchwałę podpisaną\nprzez radę.\n\n";
  const y = "Dołączono uchwałę, którą podpisał dyrektor.\r\n";
  const [risk] = audit(x,y).changes;
  assert.equal(risk?.id,"PODPIS");
  assert.deepEqual(risk.before,{line:2,column:3,endLine:3,frag:x.trim()});
  assert.deepEqual(risk.after,{line:1,column:1,frag:y.trim()});
});
