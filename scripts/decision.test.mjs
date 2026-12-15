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
