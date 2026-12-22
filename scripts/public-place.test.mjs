import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const found = (text, genre = "doc", mode = "korekta") =>
  lint(text, genre, mode).hits.filter(hit => hit.id === "RJP-OBIEKT").map(hit => hit.frag);

for (const text of [
  "This rule is followed in most Polish examples.",
  "The words are known by most Russians.",
  "Usually disqualify most Polish translations of these examples.",
  "The usual complaint applies to most Polish translations.",
  "Mecz odbył się na stadionie Legii.",
  "Stoi tam stadion Wisły.",
  "To ogród Anny i willa Kowalskich.",
  "To ogród Krystyny i ogród Zieliny.",
  "Brama Floriańska jest zamknięta.",
  "Kupiliśmy bilet na Zamek Królewski.",
  "Ta brama Azure przyjmuje ruch.",
  "Opiekun bramy Kowalskiego czeka.",
  "Widać zamek, kościół i cmentarz.",
  "Zwiedzamy cmentarz w Krakowie.",
  "Mieszkam przy ulicy Długiej.",
  "Cytat: „przy zamku Ujazdowskim”.",
]) test("pomiń: " + text, () => assert.deepEqual(found(text), []));

for (const [text, frag] of [
  ["Idziemy na most Poniatowskiego.", "most"],
  ["Stoję na moście Poniatowskiego.", "moście"],
  ["Remont mostu Śląsko-Dąbrowskiego trwa.", "mostu"],
  ["Skręć w aleje Jerozolimskie.", "aleje"],
  ["Korek jest w alejach Jerozolimskich.", "alejach"],
  ["Spacer po bulwarze Nadmorskim.", "bulwarze"],
  ["To cmentarz Rakowicki.", "cmentarz"],
  ["Grób jest na cmentarzu Łyczakowskim.", "cmentarzu"],
  ["Widać kopiec Kościuszki.", "kopiec"],
  ["Wejście od kopca Wandy.", "kopca"],
  ["Zwiedzamy kościół Mariacki.", "kościół"],
  ["Spotkanie w kościele Mariackim.", "kościele"],
  ["Przed pałacem Staszica stoi pomnik.", "pałacem"],
  ["Idziemy do pałacu Kultury i Nauki.", "pałacu"],
  ["Objazd przez rondo im. Kresowiaków.", "rondo"],
  ["Wypadek na rondzie Dmowskiego.", "rondzie"],
  ["To zamek Książ.", "zamek"],
  ["Wystawa w zamku Ujazdowskim.", "zamku"],
  ["Kwiaty przy pomniku Ofiar Getta.", "pomniku"],
  ["Biegamy w parku im. Janusza Kusocińskiego.", "parku"],
  ["Mieszka na osiedlu Tysiąclecia.", "osiedlu"],
  ["Mecz na stadionie Narodowym.", "stadionie"],
  ["To stadion Śląski.", "stadion"],
  ["Budowa stadionu Narodowego trwała długo.", "stadionu"],
  ["Trening na stadionie im. Kazimierza Górskiego.", "stadionie"],
  ["Znam ogród Saski.", "ogród"],
  ["Spacer w ogrodzie Saskim.", "ogrodzie"],
  ["Przechodzi przez bramę Floriańską.", "bramę"],
  ["Stoję przy bramie Warszawskiej.", "bramie"],
  ["To brama Floriańska.", "brama"],
  ["Wejście do ogrodu Saskiego.", "ogrodu"],
  ["To ogród Botaniczny.", "ogród"],
  ["Idziemy na molo Południowe.", "molo"],
  ["Ławka na skwerze Kościuszki.", "skwerze"],
  ["Wycieczka do klasztoru Jasnogórskiego.", "klasztoru"],
]) test("zgłoś: " + text, () => assert.deepEqual(found(text), [frag]));

test("długi ciąg powtórzeń nie spowalnia skanu", () => {
  const began = performance.now();
  for (const part of ["most Polish ", "most ", "park im. ", "stadion ", "the most "]) lint(part.repeat(10000), "doc", "korekta");
  assert.ok(performance.now() - began < 5000);
});
