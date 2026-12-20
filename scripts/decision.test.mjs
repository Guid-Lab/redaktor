import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";

const check = (a,b) => audit(a,b).changes.filter(c => ["DECYZJA","STRONY-ZGODY"].includes(c.id));
for (const [source,order,change,id = "DECYZJA"] of [
  ["Rada udzieliła zgody fundacji.", "Fundacji udzieliła zgody rada.", "Fundacja udzieliła zgody radzie.", "STRONY-ZGODY"],
  ["Komisja odmówiła zgody klubowi.", "Klubowi odmówiła zgody komisja.", "Komisja udzieliła zgody klubowi."],
  ["Wójt wyraził zgodę na koncert.", "Na koncert wyraził zgodę wójt.", "Wójt cofnął zgodę na koncert."],
  ["Wydano zgodę na przejazd.", "Zgodę na przejazd wydano.", "Zgody na przejazd odmówiono."],
  ["Uzyskano zgodę na remont.", "Na remont uzyskano zgodę.", "Wystąpiono o zgodę na remont."],
  ["Wnioskodawca wystąpił o zgodę.", "O zgodę wystąpił wnioskodawca.", "Wnioskodawca uzyskał zgodę."],
  ["Rada zgodziła się na wyjazd.", "Na wyjazd zgodziła się rada.", "Rada odmówiła zgody na wyjazd."],
  ["Gmina udzieliła pozwolenia spółce.", "Spółce udzieliła pozwolenia gmina.", "Gmina udzieliła pozwolenia fundacji.", "STRONY-ZGODY"],
  ["Dyrektor zaakceptował wniosek.", "Wniosek zaakceptował dyrektor.", "Dyrektor odrzucił wniosek."],
  ["Urząd zatwierdził projekt.", "Projekt zatwierdził urząd.", "Urząd odrzucił projekt."],
  ["Rada przyjęła uchwałę.", "Uchwałę przyjęła rada.", "Rada odrzuciła uchwałę."],
  ["Wniosek przyjęto.", "Przyjęto wniosek.", "Wniosek odrzucono."],
  ["Złożono wniosek.", "Wniosek złożono.", "Wniosek zaakceptowano."],
  ["Klub otrzymał zezwolenie.", "Zezwolenie otrzymał klub.", "Klub wystąpił o zezwolenie."],
  ["Komisja zatwierdziła raport.", "Raport zatwierdziła komisja.", "Raport odrzuciła komisja."],
  ["Udzielono zgody na postój.", "Na postój udzielono zgody.", "Cofnięto zgodę na postój."],
]) test("etap i strony " + source, () => {
  assert.deepEqual(check(source,order),[]);
  for (const [a,b] of [[source,change],[change,source],[order,change]]) {
    const risks = check(a,b);
    assert.deepEqual(risks.map(c=>c.id),[id]);
    assert.equal(risks[0].before.frag,a);
    assert.equal(risks[0].after.frag,b);
    assert.match(reportAudit(audit(a,b)),/zgod|rozstrzyg|decyzj/iu);
  }
});
for (const [a,b] of [
  ["Rada poparła projekt.", "Komisja odrzuciła projekt."],
  ["Gmina udzieliła zgody spółce.", "Gmina udzieliła spółce zgody."],
  ["Uzyskano zezwolenie na pobyt.", "Uzyskano pozwolenie na pobyt."],
  ["Uzyskano zgodę na remont.", "Wystąpiono o zgodę na rozbiórkę."],
  ["Przyjęto wniosek.", "Odrzucono projekt."],
  ["Jeśli przyjęto wniosek, otwórz plik.", "Odrzucono wniosek."],
  ["Nie odrzucono wniosku.", "Wniosek przyjęto."],
  ["„Wniosek przyjęto”.", "Odrzucono wniosek."],
  ["`Przyjęto wniosek.`", "Odrzucono wniosek."],
  ["On zaakceptował projekt.", "On odrzucił projekt."],
  ["Projekt przyjęto?", "Projekt odrzucono."],
  ["Rada przyjęła projekt.", "Gmina odrzuciła projekt."],
  ["Dyrektor przyjął gościa.", "Dyrektor odrzucił propozycję."],
  ["Przyjęto wniosek. Odrzucono wniosek.", "Odrzucono wniosek. Przyjęto wniosek."],
  ["Wystąpiono o zgodę. Wystąpiono o zgodę.", "Udzielono zgody. Odmówiono zgody."],
  ["Przyjęto wniosek lub projekt.", "Odrzucono wniosek lub projekt."],
  ["Komisja i rada przyjęły uchwałę.", "Komisja i rada odrzuciły uchwałę."],
]) test("bez przypisania decyzji " + a, () => assert.deepEqual(check(a,b),[]));
test("dwa rozstrzygnięcia i zamiana wyników", () => {
  const a = "Przyjęto uchwałę. Odrzucono projekt.";
  const b = "Odrzucono uchwałę. Przyjęto projekt.";
  assert.deepEqual(check(a,b).map(c=>c.id),["DECYZJA","DECYZJA"]);
});

for (const [a,b] of [
  ["Zatwierdzono ofertę.","Odrzucono ofertę."],
  ["Urząd rozpatrzył wniosek.","Urząd zatwierdził wniosek."],
  ["Urząd przyjął wniosek.","Urząd zatwierdził wniosek."],
  ["Złożono wniosek.","Rozpatrzono wniosek."],
  ["Przyjęto wniosek o dofinansowanie.","Odrzucono wniosek o dofinansowanie."],
  ["Przyjęto wniosek o zgodę.","Odrzucono wniosek o zgodę."],
  ["Wnioskodawca złożył wniosek o zgodę.","Wnioskodawca uzyskał zgodę."],
  ["Złożono wniosek o pozwolenie na budowę.","Uzyskano pozwolenie na budowę."],
  ["Wójt odmówił klubowi zgody na mecz.","Wójt udzielił klubowi zgody na mecz."],
  ["Złożono odwołanie.","Odrzucono odwołanie."],
  ["Komisja odrzuciła skargę.","Komisja przyjęła skargę."],
]) test("wniosek a rozstrzygnięcie " + a + " / " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(check(x,y).map(c=>c.id),["DECYZJA"]);
});
for (const [a,b] of [
  ["Złożono wniosek o zgodę.", "Wystąpiono o zgodę."],
  ["Złożono wniosek o zezwolenie na pobyt.", "Uzyskano zezwolenie na pracę."],
  ["Rozpatrzono wniosek o zwrot.", "Uwzględniono wniosek o dopłatę."],
  ["Zatwierdzono projekt.", "Zaakceptowano projekt."],
  ["Wydano zgodę na przejazd.", "Zgodzono się na przejazd."],
  ["Udzielono zgody na to.", "Odmówiono zgody na to."],
  ["Odmówiono mu zgody.", "Udzielono jej zgody."],
  ["Złożono wniosek o zwrot.", "Odrzucono wniosek."],
  ["Złożono wniosek o zgodę.", "Odrzucono wniosek o dofinansowanie."],
]) test("bez utożsamiania przedmiotów lub osób " + a + " / " + b, () => {
  assert.deepEqual(check(a,b),[]);
});

for(const [actor,recipient] of [
  ["Stowarzyszenie","stowarzyszeniu"],["Miasto","miastu"],
  ["Ministerstwo","ministerstwu"],["Starostwo","starostwu"],
  ["Biuro","biuru"],["Przedsiębiorstwo","przedsiębiorstwu"],
  ["Przedszkole","przedszkolu"],["Nadleśnictwo","nadleśnictwu"],
  ["Muzeum"],["Centrum"],["Wnioskodawczyni"],
]){
  const end = actor==="Wnioskodawczyni"?"a":"o";
  test("wniosek o zgodę i jej uzyskanie, "+actor,()=>{
    const a=actor+" wystąpił"+end+" o zgodę na festyn.";
    const b=actor+" uzyskał"+end+" zgodę na festyn.";
    const c="O zgodę na festyn wystąpił"+end+" "+actor.toLowerCase()+".";
    assert.deepEqual(check(a,c),[]);
    assert.deepEqual(check(a,b.replace("festyn","wyjazd")),[]);
    assert.deepEqual(check(a,"Fundacja uzyskała zgodę na festyn."),[]);
    for (const [x,y] of [[a,b],[b,c]]) assert.deepEqual(check(x,y).map(r=>r.id),["DECYZJA"]);
  });
  if(recipient) test("zamiana stron, "+actor,()=>{
    const a=actor+" udzieliło zgody gminie.";
    const b="Gmina udzieliła zgody "+recipient+".";
    assert.deepEqual(check(a,b).map(r=>r.id),["STRONY-ZGODY"]);
    assert.deepEqual(check(a,"Gminie udzieliło zgody "+actor.toLowerCase()+"."),[]);
  });
  else test("niejednoznaczna forma przy udzieleniu, "+actor,()=>{
    const a=actor+" udzielił"+end+" zgody.";
    assert.deepEqual(check(a,actor+" odmówił"+end+" zgody."),[]);
  });
}
for(const initiator of ["na wniosek komisji","na prośbę skarbnika","na wezwanie urzędu","na polecenie prezesa","na zlecenie fundacji","na żądanie rady"]){
  const gap=", "+initiator+", ";
  test("etap i strony decyzji z wtrąceniem "+initiator,()=>{
    const a="Rada"+gap+"przyjęła wniosek.";
    const b="Rada"+gap+"odrzuciła wniosek.";
    const c="Stowarzyszenie"+gap+"wystąpiło o zgodę.";
    const d="Rada"+gap+"udzieliła zgody fundacji.";
    assert.deepEqual(check(a,b).map(x=>x.id),["DECYZJA"]);
    assert.deepEqual(check(b,a).map(x=>x.id),["DECYZJA"]);
    assert.deepEqual(check(c,"Stowarzyszenie uzyskało zgodę.").map(x=>x.id),["DECYZJA"]);
    assert.deepEqual(check(d,"Fundacja udzieliła zgody radzie.").map(x=>x.id),["STRONY-ZGODY"]);
    assert.deepEqual(check(c,"Fundacja uzyskała zgodę."),[]);
    assert.deepEqual(check(a,"Rada przyjęła wniosek."),[]);
    assert.deepEqual(check(a,"Rada odrzuciła projekt."),[]);
  });
}
for(const a of ["Rada, na prośbę skarbnika, nie przyjęła wniosku.",
  "Rada, na prośbę skarbnika, przyjęła wniosek?",
  "Rada, na prośbę skarbnika, przyjęła wniosek lub projekt.",
  "Rada, jeśli uzyska zgodę, przyjęła wniosek.",
  "Rada, na prośbę skarbnika, przyjęła wniosek na remont."])
  test("ograniczenia porównania decyzji "+a,()=>assert.deepEqual(check(a,"Rada odrzuciła wniosek."),[]));
for(const a of [
  "Rada, na wniosek prezesa, zatwierdziła projekt.",
  "Komisja, na prośbę prezesa, podpisała umowę.",
  "Rada, na żądanie prezesa, przyjęła uchwałę.",
  "Urząd, na prośbę prezesa, wydał zgodę.",
  "Miasto, na polecenie prezesa, złożyło wniosek.",
]){
  test("zmiana inicjatora przy tej samej czynności "+a,()=>{
    const b=a.replace("prezesa","dyrektora");
    for(const [x,y] of [[a,b],[b,a]]) {
      const r=audit(x,y);
      assert.deepEqual(r.changes.map(c=>c.id),["KONTEKST-ZDARZENIA"]);
      assert.equal(r.changes[0].before.frag,x);
      assert.equal(r.changes[0].after.frag,y);
    }
    assert.deepEqual(audit(a,a.replace("prezesa","  prezesa")).changes,[]);
    assert.deepEqual(audit(a+" "+b,b+" "+a).changes,[]);
  });
}
for(const a of [
  "Rada, na wniosek prezesa, zatwierdziła projekt.",
  "Komisja, na prośbę prezesa, podpisała protokół.",
]){
  test("nie przenoś inicjatora na inny dokument "+a,()=>{
    const b=a.replace("prezesa","dyrektora").replace(/projekt|protokół/u,"aneks");
    // To inna czynność, więc zostaje samo pytanie o rolę.
    assert.deepEqual(audit(a,b).changes.map(c=>[c.id,c.before.frag,c.after.frag]),[["STRONA","prezesa","dyrektora"]]);
  });
}

for (const [subject,object] of [
  ["planu przeglądu instalacji","plan przeglądu instalacji"],
  ["planu remontu sali","plan remontu sali"],
  ["harmonogramu naprawy dachu","harmonogram naprawy dachu"],
  ["planu oczyszczenia kanału","plan oczyszczenia kanału"],
  ["projektu ogrodu","projekt ogrodu"],
  ["raportu z pomiarów","raport z pomiarów"],
  ["aneksu do umowy","aneks do umowy"],
  ["protokołu odbioru","protokół odbioru"],
]) for (const verb of ["Złożono","Przyjęto","Rozpatrzono"]) {
  const x = verb+" wniosek o zatwierdzenie "+subject+".";
  const y = "Zatwierdzono "+object+".";
  test("wniosek a zatwierdzenie " + x, () => {
    for (const [a,b] of [[x,y],[y,x]]) {
      assert.deepEqual(check(a,b).map(c=>[c.id,c.before.frag,c.after.frag]),[["DECYZJA",a,b]]);
      for (const m of a.matchAll(/ /gu)) {
        const part = a.slice(0,m.index)+"\n  "+a.slice(m.index+1);
        assert.deepEqual(check(part,b).map(c=>c.before),[{line:1,column:1,endLine:2,frag:part}]);
      }
    }
    assert.deepEqual(check(x+" "+y,y),[]);
    assert.deepEqual(check(x,y.replace("."," budynku.")),[]);
    assert.deepEqual(check(x,"Komisja zatwierdziła "+object+"."),[]);
  });
}

for (const s of [
  "Zatwierdzono plan remontu szkoły.", "Zatwierdzono harmonogram remontu sali.",
  "Zatwierdzono plan.", "Zatwierdzono plan remontu sali?",
  "Zatwierdzono plan remontu sali. Prace trwają.", "Zatwierdzono\n\nplan remontu sali.",
  "Zatwierdzono plan remontu sali i korytarza.", "Zatwierdzono wniosek o zatwierdzenie planu remontu sali.",
  "Przyjęto plan remontu sali.", "Nie zatwierdzono planu remontu sali.",
]) test("brak wspólnej decyzji " + s, () => {
  const x = "Przyjęto wniosek o zatwierdzenie planu remontu sali.";
  assert.deepEqual(check(x,s),[]);
  assert.deepEqual(check(s,x),[]);
});

// Ta sama decyzja, inny wykonawca: rola nie może zniknąć w kontekście wpisu DECYZJA.
for (const [a,b] of [
  ["Komisja odrzuciła wniosek.", "Zarząd odrzucił wniosek."],
  ["Komisja odrzuciła wniosek w piątek.", "Zarząd odrzucił wniosek w piątek."],
  ["Komisja odrzuciła wniosek wczoraj.", "Zarząd odrzucił wniosek wczoraj."],
  ["Komisja przyjęła raport.", "Zarząd przyjął raport."],
  ["Komisja rozpatrzyła skargę.", "Sąd rozpatrzył skargę."],
  ["Klient złożył wniosek.", "Pełnomocnik złożył wniosek."],
]) test("inny wykonawca tej samej decyzji " + a, () => {
  for (const [x,y] of [[a,b],[b,a]]) {
    const r = audit(x,y);
    assert.deepEqual(r.changes.map(c=>[c.id,c.before.frag,c.after.frag]),[["PODMIOT",x,y]]);
  }
});
for (const [a,b] of [
  ["Komisja odrzuciła wniosek.", "Wniosek odrzuciła komisja."],
  ["Komisja odrzuciła wniosek.", "Komisja odrzuciła ten wniosek."],
  ["Komisja odrzuciła wniosek.", "Odrzucono wniosek."],
  ["Sąd przyjął skargę.", "Skargę przyjęto."],
  ["Komisja odrzuciła wniosek w piątek.", "W piątek komisja odrzuciła wniosek."],
  ["Komisja jednogłośnie odrzuciła wniosek.", "Komisja odrzuciła wniosek jednogłośnie."],
  ["Komisja ponownie rozpatrzyła skargę.", "Skargę ponownie rozpatrzyła komisja."],
  ["Komisja odrzuciła wniosek. Zarząd odrzucił wniosek.", "Zarząd odrzucił wniosek. Komisja odrzuciła wniosek."],
]) test("ten sam wykonawca decyzji " + a + " / " + b, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
test("dzień i wynik decyzji mają własne wpisy", () => {
  assert.deepEqual(audit("Komisja odrzuciła wniosek w piątek.","Komisja odrzuciła wniosek w poniedziałek.").changes.map(c=>c.id),["TERMIN"]);
  assert.deepEqual(audit("Komisja odrzuciła wniosek w piątek.","Komisja przyjęła wniosek w piątek.").changes.map(c=>c.id),["DECYZJA"]);
});

// Rozstrzygnięcia sądu i organu: wynik, pismo i wykonawca mają osobne wpisy.
for (const [a,b,id] of [
  ["Sąd oddalił skargę.", "Sąd odrzucił skargę.", "DECYZJA"],
  ["Sąd uchylił decyzję.", "Sąd zmienił decyzję.", "DECYZJA"],
  ["Sąd umorzył postępowanie.", "Sąd zawiesił postępowanie.", "DECYZJA"],
  ["Sąd oddalił skargę.", "Sąd oddalił odwołanie.", "PRZEDMIOT"],
  ["Wojewoda uchylił decyzję.", "Wojewoda uchylił uchwałę.", "PRZEDMIOT"],
  ["Komisja przyjęła raport.", "Komisja przyjęła plan.", "PRZEDMIOT"],
  ["Sąd oddalił odwołanie.", "Komisja oddaliła odwołanie.", "PODMIOT"],
  ["Sąd umorzył postępowanie.", "Komisja umorzyła postępowanie.", "PODMIOT"],
  ["Zarząd unieważnił przetarg.", "Komisja unieważniła przetarg.", "PODMIOT"],
]) test(`rozstrzygnięcie ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),[id]);
});
for (const [a,b] of [
  ["Sąd oddalił skargę.", "Skargę oddalił sąd."],
  ["Sąd oddalił skargę.", "Oddalono skargę."],
  ["Sąd uchylił decyzję.", "Sąd uchylił tę decyzję."],
  ["Sąd umorzył postępowanie.", "Umorzono postępowanie."],
  ["Prokurator umorzył postępowanie.", "Postępowanie umorzył prokurator."],
  ["Sąd oddalił skargę w piątek.", "W piątek sąd oddalił skargę."],
  ["Zarząd unieważnił przetarg.", "Przetarg unieważnił zarząd."],
]) test(`to samo rozstrzygnięcie ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});

// Czasownik spoza list: wykonawcę wskazuje jedyna rola w mianowniku.
for (const [a,b] of [
  ["Komisja zbadała wniosek.", "Zarząd zbadał wniosek."],
  ["Komisja oceniła oferty.", "Zarząd ocenił oferty."],
  ["Rada przyjęła budżet.", "Zarząd przyjął budżet."],
  ["Klient odebrał paczkę.", "Sprzedawca odebrał paczkę."],
]) test(`inny wykonawca czynności ${a}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),["PODMIOT"]);
});
for (const [a,b] of [
  ["Komisja zbadała wniosek.", "Wniosek zbadała komisja."],
  ["Komisja oceniła oferty.", "Oferty oceniła komisja."],
  ["Komisja wybrała ofertę.", "Wybrała ofertę komisja."],
  ["Zarząd zbadał wniosek.", "Zarząd przeanalizował wniosek."],
  ["Klient odebrał paczkę.", "Kupujący odebrał paczkę."],
  ["Lokator opłacił media.", "Najemca opłacił media."],
  ["Firma zbadała wniosek.", "Spółka zbadała wniosek."],
]) test(`ten sam wykonawca czynności ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});

// Zbadanie pisma to jeszcze nie rozstrzygnięcie; prokurator i policja są rolami.
for (const [a,b,id] of [
  ["Komisja zbadała wniosek.", "Komisja odrzuciła wniosek.", "DECYZJA"],
  ["Komisja oceniła projekt.", "Komisja zatwierdziła projekt.", "DECYZJA"],
  ["Wojewoda sprawdził decyzję.", "Wojewoda uchylił decyzję.", "DECYZJA"],
  ["Sąd rozpoznał apelację.", "Sąd oddalił apelację.", "DECYZJA"],
  ["Zarząd podjął uchwałę.", "Zarząd uchylił uchwałę.", "DECYZJA"],
  ["Sprawdzono wniosek.", "Odrzucono wniosek.", "DECYZJA"],
  ["Prokurator umorzył śledztwo.", "Sąd umorzył śledztwo.", "PODMIOT"],
  ["Prokurator wszczął śledztwo.", "Policja wszczęła śledztwo.", "PODMIOT"],
  ["Prokuratura umorzyła śledztwo.", "Sąd umorzył śledztwo.", "PODMIOT"],
]) test(`ocena pisma i rola ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),[id]);
});
for (const [a,b] of [
  ["Komisja zbadała wniosek.", "Komisja sprawdziła wniosek."],
  ["Komisja zbadała wniosek.", "Komisja badała wniosek."],
  ["Komisja zbadała wniosek.", "Komisja rozpatrzyła wniosek."],
  ["Sąd rozpatrzył skargę.", "Sąd rozpoznał skargę."],
  ["Komisja oceniła projekt.", "Komisja zaopiniowała projekt."],
  ["Zarząd przyjął uchwałę.", "Zarząd podjął uchwałę."],
  ["Rada podjęła uchwałę.", "Uchwałę podjęła rada."],
  ["Prokurator wszczął śledztwo.", "Prokurator wszczęła śledztwo."],
  ["Prokurator umorzył śledztwo.", "Umorzono śledztwo."],
  ["Sprawdzono wniosek.", "Wniosek sprawdzono."],
]) test(`ta sama ocena pisma ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
for (const [a,b,id] of [
  ["Rada gminy odrzuciła wniosek.", "Zarząd odrzucił wniosek.", "PODMIOT"],
  ["Rada gminy przyjęła budżet.", "Wójt przyjął budżet.", "PODMIOT"],
  ["Rada gminy uchwaliła budżet.", "Wójt uchwalił budżet.", "PODMIOT"],
  ["Komisja rewizyjna odrzuciła wniosek.", "Zarząd odrzucił wniosek.", "PODMIOT"],
  ["Zarząd spółki przyjął raport.", "Rada przyjęła raport.", "PODMIOT"],
  ["Rada nadzorcza przyjęła raport.", "Zarząd przyjął raport.", "PODMIOT"],
  ["Zarząd spółki zbadał wniosek.", "Komisja zbadała wniosek.", "PODMIOT"],
  ["Rada gminy przyjęła wniosek.", "Rada gminy odrzuciła wniosek.", "DECYZJA"],
]) test(`rola z dopowiedzeniem ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),[id]);
});
for (const [a,b] of [
  ["Rada gminy przyjęła uchwałę.", "Rada przyjęła uchwałę."],
  ["Rada gminy przyjęła uchwałę.", "Uchwałę przyjęła rada gminy."],
  ["Zarząd spółki przyjął raport.", "Zarząd przyjął raport."],
  ["Rada gminy uchwaliła budżet.", "Budżet uchwaliła rada gminy."],
  ["Rada gminy podjęła uchwałę.", "Rada gminy przyjęła uchwałę."],
  ["Sąd okręgowy oddalił apelację.", "Oddalono apelację."],
]) test(`ta sama rola z dopowiedzeniem ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
for (const [a,b] of [
  ["Rada gminy uchwaliła budżet.", "Rada powiatu uchwaliła budżet."],
  ["Komisja rewizyjna odrzuciła wniosek.", "Komisja przetargowa odrzuciła wniosek."],
  ["Zarząd spółki przyjął raport.", "Zarząd banku przyjął raport."],
  ["Rada nadzorcza zatwierdziła sprawozdanie.", "Rada rewizyjna zatwierdziła sprawozdanie."],
  ["Komisja konkursowa wybrała ofertę.", "Komisja przetargowa wybrała ofertę."],
  ["Zarząd spółki podpisał umowę.", "Zarząd banku podpisał umowę."],
  ["Wniosek rozpatruje komisja rewizyjna.", "Wniosek rozpatruje komisja przetargowa."],
  ["Budżet uchwaliła rada gminy.", "Budżet uchwaliła rada powiatu."],
]) test(`inny organ tego samego rodzaju ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),["PODMIOT"]);
});
for (const [a,b] of [
  ["Rada miasta uchwaliła budżet.", "Rada gminy uchwaliła budżet."],
  ["Rada miejska uchwaliła budżet.", "Rada miasta uchwaliła budżet."],
  ["Zarząd firmy przyjął raport.", "Zarząd spółki przyjął raport."],
  ["Rada nadzorcza zatwierdziła sprawozdanie.", "Rada zatwierdziła sprawozdanie."],
  ["Dyrektor szkoły podpisał świadectwo.", "Dyrektor podpisał świadectwo."],
  ["Budżet uchwaliła rada gminy.", "Budżet uchwaliła rada."],
]) test(`ten sam organ z dopowiedzeniem lub bez ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
for (const [a,b] of [
  ["W marcu rada przyjęła plan.", "W marcu wójt przyjął plan."],
  ["Rano komisja odrzuciła wniosek.", "Rano zarząd odrzucił wniosek."],
  ["Rada w marcu przyjęła plan.", "Wójt w marcu przyjął plan."],
  ["W listopadzie rada gminy uchwaliła budżet.", "W listopadzie rada powiatu uchwaliła budżet."],
  ["W grudniu sąd oddalił skargę.", "W grudniu wojewoda oddalił skargę."],
]) test(`miesiąc lub pora dnia nie zasłania wykonawcy ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),["PODMIOT"]);
});
for (const [a,b] of [
  ["W marcu rada przyjęła plan.", "Rada przyjęła plan w marcu."],
  ["W marcu odrzucono wniosek.", "W marcu komisja odrzuciła wniosek."],
  ["Wieczorem zarząd przyjął raport.", "Zarząd przyjął raport wieczorem."],
  ["W październiku dyrektor szkoły podpisał świadectwo.", "W październiku dyrektor podpisał świadectwo."],
]) test(`miesiąc lub pora dnia przy tym samym wykonawcy ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
for (const [a,b] of [
  ["W 2025 r. rada przyjęła plan.", "W 2025 r. wójt przyjął plan."],
  ["W 2024 roku komisja odrzuciła wniosek.", "W 2024 roku zarząd odrzucił wniosek."],
  ["Rada przyjęła plan w 2025 r.", "Wójt przyjął plan w 2025 r."],
  ["W marcu 2025 r. rada przyjęła plan.", "W marcu 2025 r. wójt przyjął plan."],
  ["W 2025 r. komisja zbadała wniosek.", "W 2025 r. zarząd zbadał wniosek."],
]) test(`rok nie zasłania wykonawcy ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),["PODMIOT"]);
});
for (const [a,b] of [
  ["W 2025 r. rada przyjęła plan.", "Rada przyjęła plan w 2025 r."],
  ["W 2024 roku komisja odrzuciła wniosek.", "W 2024 r. komisja odrzuciła wniosek."],
  ["W 2025 r. rada przyjęła plan.", "W 2025 r. przyjęto plan."],
  ["W 2025 r. komisja zbadała wniosek.", "Komisja zbadała wniosek w 2025 r."],
]) test(`rok przy tym samym wykonawcy ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
for (const [a,b] of [
  ["Po dyskusji rada przyjęła plan.", "Po dyskusji wójt przyjął plan."],
  ["Większością głosów rada przyjęła uchwałę.", "Większością głosów zarząd przyjął uchwałę."],
  ["Po analizie komisja odrzuciła wniosek.", "Po analizie zarząd odrzucił wniosek."],
  ["W głosowaniu rada przyjęła uchwałę.", "W głosowaniu wójt przyjął uchwałę."],
  ["Po przerwie komisja zbadała wniosek.", "Po przerwie zarząd zbadał wniosek."],
]) test(`przebieg obrad nie zasłania wykonawcy ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),["PODMIOT"]);
});
for (const [a,b] of [
  ["Po dyskusji rada przyjęła plan.", "Rada przyjęła plan po dyskusji."],
  ["Większością głosów rada przyjęła uchwałę.", "Rada przyjęła uchwałę większością głosów."],
  ["Po analizie komisja odrzuciła wniosek.", "Po analizie wniosek odrzuciła komisja."],
  ["Po dyskusji przyjęto plan.", "Po dyskusji rada przyjęła plan."],
]) test(`przebieg obrad przy tym samym wykonawcy ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
for (const [a,b] of [
  ["Następnie rada przyjęła plan.", "Następnie wójt przyjął plan."],
  ["Tego dnia komisja odrzuciła wniosek.", "Tego dnia zarząd odrzucił wniosek."],
  ["5 marca rada przyjęła plan.", "5 marca wójt przyjął plan."],
  ["Dnia 5 marca 2025 r. rada przyjęła plan.", "Dnia 5 marca 2025 r. wójt przyjął plan."],
  ["Rada przyjęła plan 5 marca.", "Wójt przyjął plan 5 marca."],
  ["Bez dyskusji rada przyjęła plan.", "Bez dyskusji wójt przyjął plan."],
]) test(`data i kolejność zdarzeń nie zasłaniają wykonawcy ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),["PODMIOT"]);
});
for (const [a,b] of [
  ["5 marca rada przyjęła plan.", "Rada przyjęła plan 5 marca."],
  ["Następnie rada przyjęła plan.", "Rada następnie przyjęła plan."],
  ["Bez dyskusji rada przyjęła plan.", "Rada przyjęła plan bez dyskusji."],
]) test(`data i kolejność zdarzeń przy tym samym wykonawcy ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
test("inny dzień przy dacie daje DATA, nie PODMIOT", () => {
  assert.deepEqual(audit("5 marca rada przyjęła plan.", "6 marca rada przyjęła plan.").changes.map(c=>c.id), ["DATA"]);
});
for (const [a,b] of [
  ["Na wniosek wójta rada przyjęła plan.", "Na wniosek wójta zarząd przyjął plan."],
  ["Na wniosek rady gminy wójt przyjął plan.", "Na wniosek rady gminy starosta przyjął plan."],
  ["Rada przyjęła plan na wniosek wójta.", "Zarząd przyjął plan na wniosek wójta."],
  ["Po raz drugi rada przyjęła plan.", "Po raz drugi wójt przyjął plan."],
]) test(`wnioskodawca i powtórzenie nie zasłaniają wykonawcy ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),["PODMIOT"]);
});
for (const [a,b] of [
  ["Na wniosek wójta rada przyjęła plan.", "Rada przyjęła plan na wniosek wójta."],
  ["Po raz drugi rada przyjęła plan.", "Rada po raz drugi przyjęła plan."],
]) test(`wnioskodawca i powtórzenie przy tym samym wykonawcy ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
test("inny wnioskodawca daje STRONA, nie PODMIOT", () => {
  assert.deepEqual(audit("Na wniosek wójta rada przyjęła plan.", "Na wniosek starosty rada przyjęła plan.").changes.map(c=>c.id), ["STRONA"]);
});
for (const [a,b] of [
  ["Na podstawie art. 18 ustawy rada przyjęła uchwałę.", "Na podstawie art. 18 ustawy wójt przyjął uchwałę."],
  ["Na podstawie art. 18 ust. 2 pkt 4 ustawy rada przyjęła uchwałę.", "Na podstawie art. 18 ust. 2 pkt 4 ustawy wójt przyjął uchwałę."],
  ["Rada przyjęła uchwałę na podstawie art. 18 ustawy.", "Wójt przyjął uchwałę na podstawie art. 18 ustawy."],
  ["Na tej podstawie komisja odrzuciła wniosek.", "Na tej podstawie zarząd odrzucił wniosek."],
  ["W związku z tym rada przyjęła plan.", "W związku z tym wójt przyjął plan."],
  ["W tej sprawie rada przyjęła uchwałę.", "W tej sprawie wójt przyjął uchwałę."],
  ["W trybie pilnym rada przyjęła plan.", "W trybie pilnym wójt przyjął plan."],
  ["W imieniu gminy wójt podpisał umowę.", "W imieniu gminy starosta podpisał umowę."],
  ["Na wniosek rady wójt podpisał umowę.", "Na wniosek rady starosta podpisał umowę."],
]) test(`podstawa prawna i zwrot łączący nie zasłaniają wykonawcy ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),["PODMIOT"]);
});
for (const [a,b] of [
  ["Na podstawie art. 18 ustawy rada przyjęła uchwałę.", "Rada przyjęła uchwałę na podstawie art. 18 ustawy."],
  ["W tej sprawie rada przyjęła uchwałę.", "Rada przyjęła uchwałę w tej sprawie."],
  ["W imieniu gminy wójt podpisał umowę.", "Wójt podpisał umowę w imieniu gminy."],
]) test(`podstawa prawna i zwrot łączący przy tym samym wykonawcy ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
test("inny przepis w podstawie prawnej daje PRZEPIS, nie PODMIOT", () => {
  assert.deepEqual(audit("Na podstawie art. 18 ustawy rada przyjęła uchwałę.", "Na podstawie art. 19 ustawy rada przyjęła uchwałę.").changes.map(c=>c.id), ["PRZEPIS"]);
});
for (const [a,b] of [
  ["Wójt zatwierdził plan.", "Starosta zatwierdził plan."],
  ["Na wniosek rady wójt zatwierdził plan.", "Na wniosek rady starosta zatwierdził plan."],
  ["Wójt na wniosek rady zatwierdził plan.", "Starosta na wniosek rady zatwierdził plan."],
  ["W imieniu gminy wójt zatwierdził plan.", "W imieniu gminy starosta zatwierdził plan."],
  ["Na wniosek rady wójt zatwierdza plan.", "Na wniosek rady starosta zatwierdza plan."],
  ["Klub zatwierdził regulamin.", "Stowarzyszenie zatwierdziło regulamin."],
  ["Na wniosek komisji muzeum zatwierdziło regulamin.", "Na wniosek komisji centrum zatwierdziło regulamin."],
]) test(`wójt i organy z listy decyzji przy zatwierdzeniu ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),["PODMIOT"]);
});
for (const [a,b] of [
  ["Na wniosek rady wójt zatwierdził plan.", "Wójt zatwierdził plan na wniosek rady."],
  ["Wójt zatwierdził plan.", "Plan zatwierdził wójt."],
  ["Wójt zatwierdził plan muzeum.", "Plan muzeum zatwierdził wójt."],
]) test(`zatwierdzenie przez tego samego wójta ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
for (const [a,b] of [
  ["Burmistrz odwołał dyrektora szkoły.", "Rada odwołała dyrektora szkoły."],
  ["Dyrektora szkoły odwołał burmistrz.", "Dyrektora szkoły odwołała rada."],
  ["Starosta odwołał dyrektora szpitala.", "Wojewoda odwołał dyrektora szpitala."],
  ["Sejm uchwalił ustawę.", "Senat uchwalił ustawę."],
  ["Ustawę uchwalił Sejm.", "Ustawę uchwalił Senat."],
  ["Przedszkole zatrudniło logopedę.", "Szkoła zatrudniła logopedę."],
  ["Spółdzielnia zatwierdziła regulamin.", "Wspólnota zatwierdziła regulamin."],
  ["Nadleśnictwo udostępniło drogę.", "Gmina udostępniła drogę."],
  ["Klub zatrudnił trenera.", "Stowarzyszenie zatrudniło trenera."],
]) test(`wykonawca czynności obok roli w dopełnieniu i organ z listy decyzji ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),["PODMIOT"]);
});
for (const [a,b] of [
  ["Burmistrz odwołał dyrektora szkoły.", "Dyrektora szkoły odwołał burmistrz."],
  ["Burmistrz odwołał wczoraj dyrektora szkoły.", "Wczoraj burmistrz odwołał dyrektora szkoły."],
  ["Sejm uchwalił ustawę.", "Ustawę uchwalił Sejm."],
  ["Przedszkole zatrudniło logopedę.", "Logopedę zatrudniło przedszkole."],
  ["Wspólnota mieszkaniowa wybrała zarząd.", "Zarząd wybrała wspólnota mieszkaniowa."],
  ["Dyrektor szkoły zatrudnił nauczyciela.", "Nauczyciela zatrudnił dyrektor szkoły."],
]) test(`ten sam wykonawca po zmianie szyku ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
for (const [a,b] of [
  ["Dyrektor szkoły został odwołany przez burmistrza.", "Dyrektor szkoły został odwołany przez radę."],
  ["Plan został zatwierdzony przez wójta.", "Plan został zatwierdzony przez starostę."],
  ["Plan zatwierdzony przez radę obowiązuje od maja.", "Plan zatwierdzony przez wójta obowiązuje od maja."],
  ["Plan został zatwierdzony przez wójta.", "Plan został zatwierdzony."],
  ["Wniosek zostanie rozpatrzony przez komisję.", "Wniosek zostanie rozpatrzony przez zarząd."],
  ["Uchwała została przyjęta przez radę gminy.", "Uchwała została przyjęta przez radę powiatu."],
  ["Ustawa została uchwalona przez Sejm.", "Ustawa została uchwalona przez Senat."],
]) test(`wykonawca strony biernej ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),["PODMIOT"]);
});
for (const [a,b] of [
  ["Wójt przygotował plan. Plan został zatwierdzony przez wójta.", "Wójt przygotował plan. Plan został zatwierdzony."],
  ["Plan został zatwierdzony przez wójta.", "Plan zatwierdził wójt."],
  ["Plan został zatwierdzony przez wójta.", "Wójt zatwierdził plan."],
  ["Plan został zatwierdzony przez wójta gminy.", "Plan został zatwierdzony przez wójta."],
  ["Wniosek został złożony przez klienta.", "Wniosek został złożony przez klientów."],
  ["Uczennica została pochwalona przez nauczyciela.", "Nauczyciel pochwalił uczennicę."],
  ["Projekt został przyjęty przez zarząd.", "Zarząd przyjął projekt."],
]) test(`ten sam wykonawca strony biernej ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
for (const [a,b] of [
  ["Gmina zatwierdziła plan.", "Powiat zatwierdził plan."],
  ["Powiat zatwierdził plan.", "Województwo zatwierdziło plan."],
  ["Szkoła jest prowadzona przez gminę.", "Szkoła jest prowadzona przez powiat."],
  ["Droga została przejęta przez powiat.", "Droga została przejęta przez województwo."],
]) test(`powiat i województwo jako wykonawca ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),["PODMIOT"]);
});
for (const [a,b] of [
  ["Powiat zatwierdził plan.", "Plan zatwierdził powiat."],
  ["Szkoła jest prowadzona przez powiat.", "Powiat prowadzi szkołę."],
]) test(`ten sam powiat jako wykonawca ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
for (const [a,b,id] of [
  ["Wójt wydał decyzję.", "Wójt uchylił decyzję.", "DECYZJA"],
  ["Decyzję wydano w marcu.", "Decyzję uchylono w marcu.", "DECYZJA"],
  ["Sąd wydał wyrok.", "Sąd uchylił wyrok.", "DECYZJA"],
  ["Organ wydał decyzję.", "Organ zmienił decyzję.", "DECYZJA"],
  ["Wójt wydał postanowienie.", "Wójt wydał decyzję.", "PRZEDMIOT"],
  ["Wójt wydał decyzję.", "Starosta wydał decyzję.", "PODMIOT"],
]) test(`wydanie pisma ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes.map(c=>c.id),[id]);
});
for (const [a,b] of [
  ["Wójt wydał decyzję.", "Wójt podjął decyzję."],
  ["Wójt wydał decyzję.", "Decyzję wydał wójt."],
  ["Wójt wydał decyzję.", "Decyzję wydano."],
  ["Wydawnictwo wydało książkę.", "Wydawnictwo wydało powieść."],
]) test(`to samo wydanie pisma ${a} / ${b}`, () => {
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(audit(x,y).changes, []);
});
