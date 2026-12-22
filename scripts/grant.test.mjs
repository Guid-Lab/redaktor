import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const found = (text, genre = "doc", mode = "redakcja") =>
  lint(text, genre, mode).hits.filter(hit => hit.id === "PERYFRAZA-analityczna").map(hit => hit.frag);

for (const text of [
  "Organ może udzielić ulgi w wykonaniu kary.",
  "Prezes Urzędu może udzielić ulg w wykonaniu kary.",
  "Bank może udzielić kredytu hipotecznego.",
  "Bank może udzielić klientowi długoterminowego kredytu.",
  "Pracodawca musi udzielić pracownikowi urlopu.",
  "Pracodawca musi udzielić mu zaległego urlopu wypoczynkowego.",
  "Zamawiający może udzielić zamówienia z wolnej ręki.",
  "Zamawiający chce udzielić dwóch zamówień.",
  "Gmina może udzielić spółce dotacji.",
  "Mocodawca może udzielić pani Annie pełnomocnictwa.",
  "Rada może udzielić wójtowi absolutorium.",
  "Prowadzący chce udzielić głosu kolejnej osobie.",
  "Minister nie chciał udzielić wywiadu.",
  "Autor może udzielić wydawcy niewyłącznej licencji.",
  "Kredytu może udzielić tylko bank.",
  "Kredytu hipotecznego nie może udzielić osoba prywatna.",
  "Jeśli pracownik o to prosi, urlopu należy udzielić od razu.",
  "Pracodawca może udzielić zaliczkowo urlopu.",
  "Pracodawca może udzielić mu czasu wolnego.",
  "Fundacja chce udzielić 12 dotacji.",
  "Kredytu udzielić może tylko bank.",
  "Bank chce udzielić więcej kredytów.",
  "Bank chce udzielić nowych kredytów.",
  "Powinno udzielić się pracownikowi urlopu.",
]) test("pomiń: " + text, () => {
  for (const gap of [" ", "\u00a0", "\n"])
    assert.deepEqual(found(text.replace(/ (?=udzielić)|(?<=udzielić) /gu, gap)), []);
});

for (const text of ["- Zaległego urlopu trzeba udzielić do 30 września.", "Przepis:\n\n> Kredytu może udzielić bank.", "# Kredytu może udzielić bank"])
  test("pomiń na początku bloku: " + text, () => assert.deepEqual(found(text), []));

for (const text of [
  "Chcemy udzielić pomocy kredytu.",
  "Należy udzielić informacji.",
  "Urząd musi udzielić odpowiedzi.",
  "Chcemy udzielić klientom pomocy.",
  "Bank może udzielić informacji o kredycie.",
  "Bank musi udzielić klientowi informacji dotyczących kredytu.",
  "Bank musi udzielić wyjaśnień w sprawie kredytu.",
  "Informacji dotyczących kredytu może udzielić doradca.",
  "Odpowiedzi w sprawie urlopu może udzielić kadrowa.",
  "Mamy ofertę kredytu. Doradca może udzielić informacji.",
  "Doradca może udzielić pomocy. Kredytu nie oferujemy.",
  "Dyrektor może udzielić zgody na urlop.",
  "Chcemy udzielić wsparcia i kredytu.",
  "Można udzielić kredytuba.",
  "Bank może udzielić\n\nkredytu.",
  "- Bank może udzielić\n- kredytu",
]) test("zachowaj sygnał: " + text, () => {
  assert.deepEqual(found(text), ["udzielić"]);
  assert.deepEqual(found(text, "doc", "korekta"), []);
});

test("nazwa świadczenia nie wyłącza sygnału w następnym zdaniu", () => {
  const hits = lint("Bank może udzielić kredytu. Doradca może udzielić odpowiedzi.", "doc", "redakcja").hits
    .filter(hit => hit.id === "PERYFRAZA-analityczna");
  assert.deepEqual(hits.map(hit => [hit.line, hit.column, hit.frag]), [[1, 42, "udzielić"]]);
});

test("dopełnienie przy „dokonać” nie wyłącza sygnału", () => {
  assert.deepEqual(found("Zamawiający może dokonać zamówienia."), ["dokonać"]);
});

test("długi ciąg powtórzeń nie spowalnia skanu", () => {
  const start = performance.now();
  lint("udzielić pracownikowi ".repeat(4000), "doc", "redakcja");
  lint("kredytu" + " może".repeat(12000) + " udzielić", "doc", "redakcja");
  lint("udzielić" + " ".repeat(60000) + "kredytu", "doc", "redakcja");
  assert.ok(performance.now() - start < 3000);
});
