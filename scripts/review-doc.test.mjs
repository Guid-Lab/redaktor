import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { compareParts, htmlReport } from "./review-doc.mjs";
import { lint } from "./lint-pl.mjs";

for (const lead of [
  "Po długiej przerwie",
  "Przed zakończeniem obrad",
  "Gdy na sali zapadła cisza,",
  "Po ostatniej próbie w teatrze",
]) {
  test("rola po wstępie " + lead, () => {
    const first = lead + " Iga przekazała Piotrowi mapę.";
    assert.deepEqual(audit(first, first).changes, []);
    const r = audit(first, lead + " Piotr przekazał Idze mapę.");
    assert.ok(r.changes.some((x) => x.id === "ROLE"));
  });
  test("odniesienie po wstępie " + lead, () => {
    const intro = lead + " Bogdan i Ewelina odpoczywali. ";
    assert.ok(
      audit(intro + "Ona poszła do domu.", intro + "Bogdan poszedł do domu.").changes.some(
        (x) => x.id === "ODNIESIENIE",
      ),
    );
    assert.deepEqual(audit(intro + "Ona poszła do domu.", intro + "Ewelina poszła do domu.").changes, []);
  });
  test("niepewność po wstępie " + lead, () => {
    const intro = lead + " Bożena i Aneta wróciły. ";
    const r = audit(intro + "Ona wróciła sama.", intro + "Aneta wróciła sama.");
    assert.equal(r.uncertain?.[0].before.choices.length, 2);
    assert.deepEqual(r.changes, []);
    assert.match(reportAudit(r), /bożena, aneta/);
  });
}
test("przeniesiony okolicznik", () => {
  assert.deepEqual(
    audit("Po naradzie Marek przesłał Adzie plik.", "Marek przesłał Adzie plik po naradzie.").changes,
    [],
  );
});
test("zmiana treści wtrącenia nie ginie", () => {
  const a = "Ewa, która wróciła z kina, podała Oli aparat.";
  assert.ok(audit(a, a.replace("kina", "teatru")).changes.some((x) => x.id === "KONTEKST-ZDARZENIA"));
});
test("wtrącenie nie zasłania zamiany ról", () => {
  const r = audit("Anna, która wygrała, wręczyła Oli medal.", "Ola, która wygrała, wręczyła Annie medal.");
  assert.ok(r.changes.some((x) => x.id === "ROLE"));
});
test("sam wstęp nie dodaje trzeciego kandydata", () => {
  const a = "Na miejscu czekali Dariusz i Karol. On rozmawiał.";
  assert.equal(audit(a, a.replace("On", "Karol")).uncertain?.[0].before.choices.length, 2);
});
test("przedmiot odbioru", () => {
  assert.ok(audit("Po otrzymaniu faktury.", "Po wysłaniu faktury.").changes.some((x) => x.id === "ETAP"));
  assert.deepEqual(audit("Po odbiorze faktury.", "Po otrzymaniu faktury.").changes, []);
});
test("termin rekrutacji", () => {
  const a = "Nabór zakończono w maju 2030. W lutym 2030 po naborze zaczęły się rozmowy.";
  assert.ok(lint(a, "doc", "audyt").hits.some((x) => x.id === "KONFLIKT-KOLEJNOSCI"));
  assert.ok(
    !lint(a.replace("lutym 2030", "lutym 2031"), "doc", "audyt").hits.some(
      (x) => x.id === "KONFLIKT-KOLEJNOSCI",
    ),
  );
});
test("tekst raportu nie tworzy elementów HTML", () => {
  const h = htmlReport("Próba <img>\n<script> & test");
  assert.doesNotMatch(h, /<script>|<img>/);
  assert.match(h, /&lt;script&gt; &amp; test/);
});
test("zmieniona część ma własne numery wierszy", () => {
  assert.deepEqual(compareParts({ "word/footer1.xml": "A\nB" }, { "word/footer1.xml": "A\nC" }), [
    { part: "word/footer1.xml", line: 2, before: "B", after: "C" },
  ]);
});
test("pusty komentarz a usunięty komentarz", () => {
  assert.equal(compareParts({ "word/comments.xml#4": "" }, {}).length, 1);
});
test("treść łącza pozostaje poza raportem", () => {
  const diff = compareParts({ "link#1": "123456789012tajne" }, { "link#1": "234567890123inne" });
  assert.ok(!JSON.stringify(diff).includes("tajne"));
});
if (process.env.REDAKTOR_TEST_MORFEUSZ === "1")
  test("role z okolicznikiem przed nazwą zawodu", () => {
    const r = audit(
      "Po koncercie wokalista podał skrzypaczce smyczek.",
      "Po koncercie skrzypaczka podała wokaliście smyczek.",
      { morfeusz: true },
    );
    assert.ok(r.changes.some((x) => x.id === "ROLE"));
  });
for (const morfeusz of process.env.REDAKTOR_TEST_MORFEUSZ === "1" ? [false, true] : [false]) {
  test("dwaj możliwi adresaci, słownik " + morfeusz, () => {
    const a = "Ewa odwiedziła Martę. Jan pokazał jej list.";
    const r = audit(a, a.replace("jej", "Marcie"), { morfeusz });
    assert.deepEqual(r.changes, []);
    assert.deepEqual(r.uncertain[0].before.choices, ["ewa", "marta"]);
  });
  test("brak przeskoku przez akapit, słownik " + morfeusz, () => {
    const a = "Ewa odwiedziła Martę.\n\nLekarz wskazał jej miejsce.";
    assert.equal(audit(a, a.replace("jej", "Marcie"), { morfeusz }).uncertain, undefined);
  });
}
if (process.env.REDAKTOR_TEST_MORFEUSZ === "1") {
  for (const [a, b, id] of [
    [
      "Przed dyskusją grafik przesyła malarce wzór.",
      "Przed dyskusją malarka otrzymuje wzór od grafika.",
      "ETAP",
    ],
    [
      "Prawnik poznał tłumaczkę i udostępnił jej materiały.",
      "Prawnik poznał tłumaczkę, a ona udostępniła mu materiały.",
      "ODNIESIENIE",
    ],
    [
      "Podczas obrad notariusz wysyła urzędnikowi plik.",
      "Podczas obrad urzędnik wysyła notariuszowi plik.",
      "ROLE",
    ],
    ["Wypłata nastąpi po otrzymaniu rachunku.", "Wypłata nastąpi po wysłaniu rachunku.", "ETAP"],
  ])
    test("analiza zależności " + a, () => {
      const r = audit(a, b, { morfeusz: true });
      assert.ok(r.changes.some((c) => c.id === id));
      assert.deepEqual(audit(a, a, { morfeusz: true }).changes, []);
    });
}
for (const morfeusz of process.env.REDAKTOR_TEST_MORFEUSZ === "1" ? [false, true] : [false]) {
  for (const [a, b, c] of [
    [
      "Wniosek został rano, mimo przerwy, przekazany redaktorce przez inspektora.",
      "Mimo przerwy inspektor przekazał rano wniosek redaktorce.",
      "Mimo przerwy redaktorka przekazała rano wniosek inspektorowi.",
    ],
    [
      "Kierownik, który został dłużej, wręczył studentce paczkę.",
      "Kierownik wręczył paczkę studentce, choć został dłużej.",
      "Studentka wręczyła paczkę kierownikowi, który został dłużej.",
    ],
  ])
    test("analiza strony i wtrącenia " + a + " słownik " + morfeusz, () => {
      const r = audit(a, b, { morfeusz });
      assert.ok(!r.changes.some((x) => x.id === "ROLE"));
      assert.ok(audit(a, c, { morfeusz }).changes.some((x) => x.id === "ROLE"));
    });
}

test("raport bez sztucznego wiersza 1 przy zakresie w innym akapicie",()=>{
  const r=audit("To jest tekst.","To jest tekst.");
  r.parts=["linkRange#1","commentRange#2","word/comments.xml#2"].map(part=>({part,line:1,before:"akapit 5",after:"akapit 6"}));
  const text=reportAudit(r);
  assert.doesNotMatch(text,/Range#\d · wiersz/u);
  assert.match(text,/comments.xml#2 · wiersz 1/u);
});
