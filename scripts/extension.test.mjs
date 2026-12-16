import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { lint } from "./lint-pl.mjs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { morphology } from "./morphology.mjs";

const table = (body, header = "Plan | Cena | Limit") => header + "\n---|---|---\n" + body;
const a = table("A | 10 zł | 3 GB\nB | 20 zł | 6 GB");
for (const next of [
  table("B | 20 zł | 6 GB\nA | 10 zł | 3 GB"),
  table("A | 3 GB | 10 zł\nB | 6 GB | 20 zł", "Plan | Limit | Cena"),
  table("A | 10,00 PLN | 3 GB\nB | 20 PLN | 6 GB"),
  "| Plan | Cena | Limit |\n| :--- | :---: | ---: |\n| A | 10 zł | 3 GB |\n| B | 20 zł | 6 GB |",
])
  test("tabela bez zmiany " + next.slice(0, 20), () => {
    const r = audit(a, next);
    assert.deepEqual(r.changes, []);
    assert.deepEqual(r.tables, { matched: 1, review: [] });
  });
test("zamiana etykiet przy tej samej kolejności kwot", () => {
  const r = audit(a, table("B | 10 zł | 3 GB\nA | 20 zł | 6 GB"));
  assert.equal(r.changes.length, 4);
  assert.ok(r.changes.every((h) => h.id === "KOMORKA-TABELI"));
  assert.match(reportAudit(r), /A \/ Cena/);
});
test("pusta komórka, znaki spoza BMP, zerowanie kwoty", () => {
  const x = table("🌿 | 90 zł | 4 GB");
  const r = audit(x, x.replace("90 zł", ""));
  assert.equal(r.changes.length, 1);
  assert.equal(r.changes[0].before.column, 5);
  assert.equal(r.changes[0].after.frag, "");
});
test("zniknięcie wiersza tekstowego", () => {
  const r = audit(table("Plan | tanio | tak\nMax | dużo | tak"), table("Plan | tanio | tak"));
  assert.equal(r.changes[0].id, "WIERSZ-TABELI");
  assert.equal(r.changes[0].after, null);
});
for (const b of [
  a.replace("B |", "A |"),
  a.replace("Cena", "Limit"),
  a.replace("10 zł", "„10 zł”"),
  a.replace("A |", "A \\| pole |"),
  a.replace("Cena", "Opłata"),
  a.replace("B | 20 zł | 6 GB", "B | 20 zł"),
]) {
  test("nie zgaduj nagłówków i kolumn " + b.slice(-20), () => assert.ok(audit(a, b).tables.review.length));
}
test("powtarzalne nagłówki pod różnymi tytułami", () => {
  let t = "# Oferta\n" + a + "\n\n# Archiwum\n" + a;
  assert.equal(audit(t, t).tables.matched, 2);
  assert.ok(audit(a + "\n\n" + a, a + "\n\n" + a).tables.review.length);
});
test("chronione tabele nie są danymi do analizy", () => {
  const x = "~~~\n" + a + "\n~~~";
  assert.equal(audit(x, x).tables, undefined);
});
test("poza tabelą zostaje kontrola kwoty", () => {
  const x = "Dostawa 12 zł.\n\n" + a;
  assert.deepEqual(
    audit(x, x.replace("12 zł", "14 zł")).changes.map((h) => h.id),
    ["KWOTA"],
  );
});
for (const [time, warning] of [
  ["w lutym tego samego roku", true],
  ["w lutym 2028", true],
  ["w lipcu 2028", false],
  ["w lutym", false],
  ["w lutym następnego roku", false],
  ["w lutym 2029", false],
  ["w maju tego samego roku", false],
])
  test("chronologia " + time, () => {
    const first = "Montaż zakończył się w maju 2028.";
    const second = "Testy zaczęły się " + time + " po montażu.";
    const text = first + "\n\n" + second;
    const r = lint(text, "doc", "audyt", { index: true });
    assert.equal(
      r.index.issues.some((x) => x.id === "KONFLIKT-KOLEJNOSCI"),
      warning,
    );
    assert.equal(
      audit(first, text).changes.some((x) => x.id === "KONFLIKT-KOLEJNOSCI"),
      warning,
    );
  });
test("rachunek i zastrzeżenia", () => {
  const t = "Było 15 krzeseł. Sprzedaliśmy 6, więc zostało 10.";
  assert.equal(lint(t, "doc", "audyt").hits.filter((h) => h.id === "KONFLIKT-LICZENIA").length, 1);
  assert.ok(!lint(t.replace("10.", "9."), "doc", "audyt").hits.some((h) => h.id === "KONFLIKT-LICZENIA"));
});
for (const [intro, orig, safe, risk] of [
  ["Wczoraj Kinga i Łukasz wrócili. ", "On otworzył okno.", "Łukasz otworzył okno.", "Kinga otworzyła okno."],
  ["Przymierzył krawat i szalik. ", "Wybrał ten drugi.", "Wybrał szalik.", "Wybrał krawat."],
  [
    "Regał przesunięto z salonu do sypialni. ",
    "Tam stał przez miesiąc.",
    "Stał w sypialni przez miesiąc.",
    "Stał w salonie przez miesiąc.",
  ],
])
  test(intro, () => {
    assert.deepEqual(audit(intro + orig, intro + safe).changes, []);
    assert.ok(audit(intro + orig, intro + risk).changes.some((h) => h.id === "ODNIESIENIE"));
  });
test("brak środowiska nie oznacza pozytywnego wyniku", () => {
  const r = spawnSync(
    process.execPath,
    [fileURLToPath(new URL("./lint-pl.mjs", import.meta.url)), "--morfeusz", "--text", "Jest dobrze."],
    { encoding: "utf8", env: { ...process.env, REDAKTOR_PYTHON: "/nieistniejacy/redaktor/python" } },
  );
  assert.equal(r.status, 1);
  assert.match(r.stderr, /morfeusz2/);
  assert.equal(r.stdout, "");
});
if (process.env.REDAKTOR_TEST_MORFEUSZ === "1") {
  const a = "Biolożka wysłała mapę geologowi.",
    b = "Geolog wysłał mapę biolożce.",
    c = "Mapa została wysłana geologowi przez biolożkę.";
  const good = [
    "Kierowniczka pracowała.",
    "Chłopcy przyszli.",
    "Dzieci wróciły.",
    "List wysłała.",
    "Lekarz czyta.",
    "Stewardesa podała kawę.",
  ];
  const bad = ["Kierowniczka pracowali.", "Chłopcy przyszła.", "Dzieci wrócił.", "Stewardesa podał kawę."];
  const morfeusz = morphology([a, b, c, ...good, ...bad]);
  test("Morfeusz, strona czynna i bierna", () => {
    assert.deepEqual(
      audit(a, b, { morfeusz }).changes.map((h) => h.id),
      ["ROLE"],
    );
    const r = audit(a, c, { morfeusz });
    assert.equal(r.coverage.paired, 1);
    assert.deepEqual(r.changes, []);
  });
  for (const text of [...good, ...bad])
    test("zgoda " + text, () => {
      const candidate = (s) =>
        lint(s, "doc", "korekta", { morfeusz }).hits.some((h) => h.id === "ZGODA-ORZECZENIA");
      assert.equal(candidate(text), bad.includes(text));
      assert.equal(candidate("„" + text + "”"), false);
      assert.equal(candidate("~~~\n" + text + "\n~~~"), false);
    });
}
if (process.env.REDAKTOR_TEST_MORFEUSZ === "1") {
  const good = [
    "Pani dyrektor wyszła.",
    "Pan minister wyjechał.",
    "Szkolenie trwało.",
    "Księgowa wróciła.",
    "Listy podała.",
  ];
  const bad = ["Pani dyrektor wyszli.", "Pan minister wyjechała.", "Szkolenie trwały.", "Księgowa wrócili."];
  const morfeusz = morphology([...good, ...bad]);
  for (const text of [...good, ...bad])
    test("forma i tytuł " + text, () =>
      assert.equal(
        lint(text, "doc", "korekta", { morfeusz }).hits.some((x) => x.id === "ZGODA-ORZECZENIA"),
        bad.includes(text),
      ),
    );
}
for(const [a,b,flag] of [
 ["Paczka została nadana.","Paczka została odebrana.",true],
 ["Dokument został dostarczony.","Dokument został wysłany.",true],
 ["Anita dostała paczkę od Tomasza.","Tomasz wysłał Anicie paczkę.",true],
 ["Marek dostał list.", "Marek otrzymał list.",false],
 ["Anna dostała się do finału.", "Anna wysłała zgłoszenie.",false],
 ["Pismo zostało wysłane.", "Pismo zostało nadane.",false]
])test("etap "+a,()=>assert.equal(audit(a,b).changes.some(x=>x.id==="ETAP"),flag));
for(const [a,b,flag] of [
 ["Remont zakończono w maju 2029.","Testy rozpoczęto w lutym 2029 po remoncie.",true],
 ["Szkolenie zakończyło się w maju 2029.","Praca ruszyła w lutym tego samego roku po szkoleniu.",true],
 ["Remont zakończono w maju 2029.","Testy rozpoczęto w lutym 2030 po remoncie.",false],
 ["Remont zakończono w maju 2029.","Testy rozpoczęto w lutym 2029 po montażu.",false],
 ["Remont zakończono w maju.","Testy rozpoczęto w lutym po remoncie.",false]
])test("odmiana "+b,()=>assert.equal(lint(a+" "+b,"doc","audyt").hits.some(x=>x.id==="KONFLIKT-KOLEJNOSCI"),flag));

const start = "Lidia wróciła z Krakowa.";
const end = "O świcie otworzyła pracownię.";
for (const [result, positions] of [
  ["Z Krakowa wróciła Lidia. Pracownię otworzyła o świcie.", [1, 2]],
  [end + "\n" + start, [2, 1]],
  [start + " O świcie zamknęła pracownię.", undefined],
  [start + " O świcie otworzyła pracownię o świcie.", undefined],
]) test("dopasowanie zdań " + result.replace("\n"," "), () => {
  const r = audit(start + " " + end, result);
  assert.deepEqual(r.sentencePositions, positions);
  assert.equal(reportAudit(r).includes("Pozycje zdań"), Boolean(positions));
});
test("powtórzone zdania bez rozstrzygania kolejności", () => {
  const repeated = [start, start, end].join(" ");
  assert.equal(audit(repeated, repeated).sentencePositions, undefined);
});
for (const [a,b,flag] of [
  ["Czekam na wysłanie listu.", "Czekam na odbiór listu.", true],
  ["Po nadaniu dokumentu.", "Po wysłaniu dokumentu.", false],
  ["List dotarł rano.", "List został nadany rano.", true],
  ["Mówiła o odbiorze filmu.", "Mówiła o nadaniu imienia.", false],
]) test("etap korespondencji " + a, () => {
  assert.equal(audit(a,b).changes.some(x => x.id === "ETAP"), flag);
});
test("wyniki konkursu w tym samym roku", () => {
  const check = (y) => lint("Konkurs zakończył się w marcu 2028. Wyniki opublikowano w lutym " +
    y + " po konkursie.", "doc", "audyt").hits.some(x => x.id === "KONFLIKT-KOLEJNOSCI");
  assert.equal(check(2028), true);
  assert.equal(check(2029), false);
});
test("grupa osób po nazwie dnia tygodnia", () => {
  const a = "We wtorek Dorota i Jacek pracowali. ";
  assert.ok(audit(a+"On ziewał.",a+"Dorota ziewała.").changes.some(x=>x.id==="ODNIESIENIE"));
});
if (process.env.REDAKTOR_TEST_MORFEUSZ === "1") {
  test("rola odbiorcy opisana przymiotnikiem", () => {
    const a = "Fotografka przekazała kopię nagrania młodemu reżyserowi.";
    const b = "Kopię nagrania młodemu reżyserowi przekazała fotografka.";
    const c = "Kopię nagrania młodej fotografce przekazał reżyser.";
    const opts = {morfeusz:morphology([a,b,c])};
    assert.deepEqual(audit(a,b,opts).changes,[]);
    assert.ok(audit(a,c,opts).changes.some(x=>x.id==="ROLE"));
  });
}
for(const [a,b,flag] of [
  ["pierwszy etap","pierwszym etapie",true],
  ["etap drugi","drugim etapie",true],
  ["trzeci etap","etapie trzecim",true],
  ["etap drugi","pierwszym etapie",false],
  ["etap","etapie",false]
]) test("zgodność oznaczeń "+a+" / "+b,()=>{
  const text="W maju 2029 zakończono "+a+". W kwietniu 2029 po "+b+" ruszyły prace.";
  assert.equal(lint(text,"doc","audyt").hits.some(x=>x.id==="KONFLIKT-KOLEJNOSCI"),flag);
});
for (const [a,b,c] of [
  ["O świcie Marta i Józef pracowali. On poszedł do domu.","Józef poszedł do domu.","Marta poszła do domu."],
  ["Wybrała plecak i koszyk. Zabrała ten drugi.","Zabrała koszyk.","Zabrała plecak."],
]) test("odniesienie "+a,()=>{
  const intro=a.slice(0,a.indexOf(". ")+2);
  assert.deepEqual(audit(a,intro+b).changes,[]);
  assert.ok(audit(a,intro+c).changes.some(x=>x.id==="ODNIESIENIE"));
});
if(process.env.REDAKTOR_TEST_MORFEUSZ==="1") test("przeniesienie grupy adresata i zmiana określenia",()=>{
  const a="Tłumacz pokazał notatkę swojej koleżance.";
  const b="Tłumacz swojej koleżance pokazał notatkę.";
  const c="Tłumacz nowej koleżance pokazał notatkę.";
  const opts={morfeusz:morphology([a,b,c]),events:true};
  assert.deepEqual(audit(a,b,opts).changes,[]);
  assert.deepEqual(audit(a,c,opts).changes.map(x=>x.id),["ODBIORCA"]);
});

if (process.env.REDAKTOR_TEST_MORFEUSZ === "1") test("pełne nazwy przy odwróceniu kierunku", () => {
  const a = "Czytając raport, Nina Maj podała Oli Kłos klucz.";
  const b = "Czytając raport, Ola Kłos podała Ninie Maj klucz.";
  const c = b.replace("Ola Kłos", "Ola Lis");
  const morfeusz = morphology([a,b,c]);
  const risk = audit(a,b,{morfeusz});
  assert.deepEqual(risk.changes.map(x => x.id), ["ROLE"]);
  assert.equal(risk.coverage.paired, 1);
  const unsure = audit(a,c,{morfeusz});
  assert.deepEqual(unsure.unresolved, {before:1,after:1});
  assert.ok(!unsure.changes.some(x => x.id === "ROLE"));
});
