import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { pointChanged, readPoints } from "./points.mjs";
import { clock } from "./cpu-clock.mjs";

const run = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes;
const ids = (x, y, markdown) => run(x, y, markdown).map(c => c.id);

// Ten sam dzień, godzina albo okres, ale inny związek z nim.
for (const [a, b] of [
  ["Odpowiedz do piątku.", "Odpowiedz po piątku."],
  ["Zapłać do wtorku.", "Zapłać we wtorek."],
  ["Oddaj klucze do najbliższego piątku.", "Oddaj klucze w najbliższy piątek."],
  ["Biuro działa od środy.", "Biuro działa do środy."],
  ["Przyjdź przed niedzielą.", "Przyjdź w niedzielę."],
  ["Złóż wniosek do końca roku.", "Złóż wniosek po końcu roku."],
  ["Złóż wniosek do końca roku.", "Złóż wniosek pod koniec roku."],
  ["Odczyt wykonaj przed początkiem miesiąca.", "Odczyt wykonaj na początku miesiąca."],
  ["Wypłata następuje w połowie miesiąca.", "Wypłata następuje po połowie miesiąca."],
  ["Zwróć książki przed wakacjami.", "Zwróć książki po wakacjach."],
  ["Lek weź w południe.", "Lek weź po południu."],
  ["Maść nakładaj do nocy.", "Maść nakładaj w nocy."],
  ["Wpłać zaliczkę do maja.", "Wpłać zaliczkę po maju."],
  ["Umowę podpisano 15 maja 2026 r.", "Umowę podpisano po 15 maja 2026 r."],
  ["Umowę podpisano przed dniem 15 maja.", "Umowę podpisano w dniu 15 maja."],
  ["Umowy zawarte przed 2020 r.", "Umowy zawarte w 2020 r."],
  ["Zbiórka jest o 8:00.", "Zbiórka jest po 8:00."],
  ["Zbiórka jest o ósmej.", "Zbiórka jest przed ósmą."],
  ["Biuro jest zamknięte do poniedziałku.", "Biuro jest zamknięte od poniedziałku."],
  ["Przyjęcia wstrzymano do czwartku.", "Przyjęcia wstrzymano w czwartek."],
]) test("związek z chwilą: " + a + " → " + b, () => {
  for (const markdown of [true, false]) for (const [x, y] of [[a, b], [b, a]]) {
    assert.ok(ids(x, y, markdown).some(id => ["RELACJA-CZASU", "TERMIN", "GRANICA"].includes(id)), x + " → " + y);
    assert.deepEqual(run(x, x, markdown), []);
  }
});

test("zmiana przyimka daje jeden alarm, a nie kilka", () => {
  for (const [a, b] of [["Odpowiedz do piątku.", "Odpowiedz po piątku."], ["Złóż wniosek do końca roku.", "Złóż wniosek po końcu roku."],
    ["Umowy zawarte przed 2020 r.", "Umowy zawarte w 2020 r."], ["Zbiórka jest o ósmej.", "Zbiórka jest przed ósmą."]])
    assert.deepEqual(ids(a, b), ["RELACJA-CZASU"], a);
});

// Ten sam termin innymi słowami.
for (const [a, b] of [
  ["Termin mija w piątek.", "Termin trwa do piątku."],
  ["Termin płatności przypada w poniedziałek.", "Zapłać do poniedziałku."],
  ["Kurs zaczyna się w środę.", "Kurs trwa od środy."],
  ["Przyjęcia wstrzymano do czwartku.", "Przyjęcia wznowimy w czwartek."],
  ["Biuro będzie zamknięte do poniedziałku.", "Biuro otworzymy w poniedziałek."],
  ["Serwis jest niedostępny do środy.", "Serwis będzie dostępny od środy."],
  ["W wakacje biuro działa krócej.", "Podczas wakacji biuro działa krócej."],
  ["Przez weekend serwer będzie wyłączony.", "W weekend serwer będzie wyłączony."],
  ["W nocy nie wolno hałasować.", "Nocą nie wolno hałasować."],
  ["Zadzwoń po godzinie szesnastej.", "Zadzwoń po szesnastej."],
  ["Spotkanie przeniesiono z piątku na środę.", "Spotkanie przełożono z piątku na środę."],
  ["W piątek po południu biuro jest zamknięte.", "Biuro jest zamknięte w piątek po południu."],
  ["Zgłoszenia przyjmujemy do końca maja.", "Zgłoszenia przyjmujemy przed końcem maja."],
  ["Nowe stawki wchodzą w życie z początkiem roku.", "Nowe stawki obowiązują od początku roku."],
  ["Umowa wygasa z końcem roku.", "Umowa obowiązuje do końca roku."],
  ["Umowę podpisano 15 maja 2026 r.", "Podpisanie umowy nastąpiło 15 maja 2026 r."],
]) test("ta sama chwila: " + a + " ↔ " + b, () => {
  for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(ids(x, y), []);
});

test("zakres od–do porównuje tylko odwrócenie, a resztę zgłasza TERMIN", () => {
  const value = (text) => readPoints(text).out.map(x => x.key + " " + x.value);
  assert.deepEqual(value("czynne od poniedziałku do piątku"), ["poniedziałek od…", "piątek do…"]);
  assert.deepEqual(value("w maju"), ["maj w"]);
  assert.deepEqual(value("każdy piątek jest wolny"), []);
  assert.equal(pointChanged("piątek", "do…", "w"), false);
  assert.equal(pointChanged("piątek", "do…", "od…"), true);
});

test("„najpóźniej” i „nie wcześniej niż” zostają przy GRANICY", () => {
  for (const text of ["oddaj książki najpóźniej w piątek", "przyjdź nie wcześniej niż w piątek", "przyjdź około 15 maja"])
    assert.deepEqual(readPoints(text).out, []);
});

test("czasownik początku lub końca zmienia znaczenie „w”", () => {
  assert.equal(pointChanged("piątek", "w<", "do"), false);
  assert.equal(pointChanged("piątek", "w<", "od"), true);
  assert.equal(pointChanged("piątek", "w>", "od"), false);
  assert.equal(pointChanged("piątek", "w>", "do"), true);
  assert.equal(pointChanged("piątek", "w", "do"), true);
  // Przerwa „do piątku” to działanie „od piątku”.
  assert.equal(pointChanged("piątek", "do!", "od"), false);
  assert.equal(pointChanged("piątek", "do!", "w>"), false);
  assert.equal(pointChanged("piątek", "do!", "od!"), true);
  assert.equal(pointChanged("piątek", "do!", "w"), true);
});

test("odczyt długiego zdania nie zwalnia", () => {
  const text = "odpowiedz do piątku przed 15 maja po godzinie 16 w dniu ".repeat(400), start = clock();
  readPoints(text);
  assert.ok(clock() - start < 1500);
});
