import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { subjectWord } from "./order.mjs";
import { conditionOf, wrappedCondition } from "./meaning.mjs";

const ids = (a, b) => audit(a, b).changes.map(c => c.id);
const both = (a, b, expected) => {
  assert.deepEqual(ids(a, b), expected, a + " → " + b);
  assert.deepEqual(ids(b, a), expected, b + " → " + a);
};

test("wspólny podmiot przechodzi do warunku postawionego na początku", () => {
  for (const [a, b] of [
    ["Klient płaci, gdy odbiera towar.", "Gdy klient odbiera towar, płaci."],
    ["Student traci stypendium, jeśli nie zda egzaminu.", "Jeśli student nie zda egzaminu, traci stypendium."],
    ["Pracownik nie dostanie premii, jeśli nie wykona planu.", "Jeśli pracownik nie wykona planu, nie dostanie premii."],
    ["Najemca zapłaci karę, jeżeli odda lokal po terminie.", "Jeżeli najemca odda lokal po terminie, zapłaci karę."],
    ["Zarząd zwołuje zebranie, kiedy uzna to za potrzebne.", "Kiedy zarząd uzna to za potrzebne, zwołuje zebranie."],
    ["Pan Kowalski podpisze umowę, jeśli dostanie zgodę.", "Jeśli pan Kowalski dostanie zgodę, podpisze umowę."],
    ["Wykonawca odpowiada za szkody, o ile nie wykaże braku winy.", "O ile wykonawca nie wykaże braku winy, odpowiada za szkody."],
  ]) both(a, b, []);
});

test("inny podmiot, przeczenie albo treść warunku zostają alarmem", () => {
  for (const [a, b] of [
    ["Student traci stypendium, jeśli nie zda egzaminu.", "Jeśli student zda egzamin, traci stypendium."],
    ["Student traci stypendium, jeśli nie zda egzaminu.", "Jeśli wykładowca nie zda egzaminu, student traci stypendium."],
    ["Student traci stypendium, jeśli nie zda egzaminu.", "Jeśli student nie zda egzaminu, nie traci stypendium."],
    ["Student traci stypendium, jeśli nie zda egzaminu.", "Jeśli student nie zda kolokwium, traci stypendium."],
    ["Klient płaci, gdy odbiera towar.", "Gdy kurier odbiera towar, płaci."],
    ["Klient płaci, gdy odbiera towar.", "Gdy klient odbiera towar, płaci kurier."],
    ["Pracownik nie dostanie premii, jeśli nie wykona planu.", "Jeśli pracownik wykona plan, nie dostanie premii."],
    ["Zawsze płacisz, gdy kupujesz bilet.", "Gdy zawsze kupujesz bilet, płacisz."],
  ]) {
    assert.notDeepEqual(ids(a, b), [], a + " → " + b);
    assert.notDeepEqual(ids(b, a), [], b + " → " + a);
  }
});

test("przysłówek, partykuła i przyimek nie są podmiotem", () => {
  for (const word of ["klient", "pan", "kowalski", "zarząd"]) assert.ok(subjectWord(word), word);
  for (const word of ["nie", "zawsze", "tylko", "wtedy", "w", "jeśli", "się", "5"]) assert.ok(!subjectWord(word), word);
});

test("liczba z przecinkiem dziesiętnym nie ucina warunku", () => {
  assert.equal(conditionOf("uczeń dostaje nagrodę, gdy ma średnią 5,0."), "ma średnią 5,0.");
  assert.equal(conditionOf("płać 2,5 zł, gdy masz 3 zł, a potem 1"), "masz 3 zł");
  assert.equal(wrappedCondition("Uczeń dostaje nagrodę, gdy ma", "średnią 5,0.")?.text, "uczeń dostaje nagrodę, gdy ma średnią 5,0");
  for (const [a, b] of [
    ["Uczeń dostaje nagrodę, gdy ma średnią 5,0.", "Gdy uczeń ma średnią 5,0, dostaje nagrodę."],
    ["Kierowca nie może prowadzić, jeśli ma 0,2 promila.", "Jeśli kierowca ma 0,2 promila, nie może prowadzić."],
    ["Dopłacamy 0,50 zł, gdy paczka waży 2,5 kg.", "Gdy paczka waży 2,5 kg, dopłacamy 0,50 zł."],
  ]) both(a, b, []);
  for (const [a, b] of [
    ["Wstrzymaj pracę, gdy stężenie przekroczy 0,5 mg.", "Wstrzymaj pracę, gdy stężenie przekroczy 0,8 mg."],
    ["Wstrzymaj pracę, gdy stężenie przekroczy 0,5 mg.", "Wstrzymaj pracę, gdy stężenie nie przekroczy 0,5 mg."],
    ["Kierowca nie może prowadzić, jeśli ma 0,2 promila.", "Kierowca może prowadzić, jeśli ma 0,2 promila."],
  ]) {
    assert.notDeepEqual(ids(a, b), [], a + " → " + b);
    assert.notDeepEqual(ids(b, a), [], b + " → " + a);
  }
});
