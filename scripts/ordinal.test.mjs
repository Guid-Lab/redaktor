import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";

const names = ["wstęp", "bezpłatny parking", "nocleg", "bilet powrotny", "wynajem sprzętu"];
const ordinals = ["pierwszej", "drugiej", "trzeciej", "czwartej", "piątej"];
function render(order, n, marker = "tylko", gap = "\n", prefix = "") {
  return [
    "Zapewniamy:",
    ...order.map((name, i) => i + 1 + ". " + name + (i === order.length - 1 ? "." : ";")),
    prefix + "Opłata dotyczy " + marker + " " + ordinals[n] + " pozycji z powyższej listy.",
  ].join(gap);
}
for (const n of [2, 3, 4, 5])
  for (const marker of ["tylko", "wyłącznie", "jedynie"]) {
    const items = names.slice(0, n);
    const x = render(items, 0, marker, "\r\n", "Zapłać w kasie. ");
    const reversed = items.slice().reverse();
    const y = render(reversed, 0, marker, "\n\n", "Zapłać w kasie.\n\n");
    const stable = render(reversed, n - 1, marker, "\n", "Zapłać w kasie. ");
    test("jawne odwołanie do pozycji " + n + " " + marker, () => {
      const r = audit(x, y);
      assert.deepEqual(
        r.changes.map((c) => c.id),
        ["ZAKRES-WYLICZENIA"],
      );
      const change = r.changes[0];
      assert.equal(change.previousBefore.frag, "1. wstęp;");
      assert.equal(change.previousAfter.frag, "1. " + items.at(-1) + ";");
      assert.equal(change.before.line, n + 2);
      assert.equal(change.after.line, 2 * n + 5);
      assert.ok(reportAudit(r).includes(items.at(-1)));
      assert.deepEqual(
        audit(y, x).changes.map((c) => c.id),
        ["ZAKRES-WYLICZENIA"],
      );
      assert.deepEqual(audit(x, stable).changes, []);
      assert.deepEqual(audit(stable, x).changes, []);
    });
  }
const pair = names.slice(0, 2);
const original = render(pair, 0);
const reordered = render(pair.slice().reverse(), 1);
for (const [label, transform] of [
  ["inna lista", (x) => x.replace("powyższej", "następnej")],
  ["brak odniesienia", (x) => x.replace(" z powyższej listy", "")],
  ["inny numer", (x) => x.replace("1.", "7.")],
  ["dwa wiersze przerwy", (x) => x.replace(";\n", ";\n\n\n")],
  ["podpunkt", (x) => x.replace("2.", "  2.")],
  ["dwa wykazy", (x) => original + "\n" + x],
  ["powtórka", (x) => x.replace("bezpłatny parking", "Wstęp")],
  ["alternatywa", (x) => x.replace("wstęp", "wstęp lub przejazd")],
  ["zastrzeżenie", (x) => x.replace("wstęp", "wstęp oprócz niedziel")],
  ["odrębne dopowiedzenie", (x) => x + "\nZasady określa regulamin."],
  [
    "za długi wykaz",
    (x) => x.replace("Opłata", "3. telewizja,\n4. opieka,\n5. posiłki,\n6. transport.\nOpłata"),
  ],
])
  test("zachowaj ogólny sygnał przy zmianie liczebnika, " + label, () => {
    const r = audit(transform(original), transform(reordered));
    assert.ok(r.changes.some((c) => c.id === "ZAKRES-TYLKO"));
    assert.ok(!r.changes.some((c) => c.id === "ZAKRES-WYLICZENIA"));
  });
for (const [label, s] of [
  ["cytat", "„" + original + "”"],
  ["kod", "```\n" + original + "\n```"],
])
  test("nie wskazuj treści pozycji, " + label, () => {
    assert.ok(!audit(s, s.replace("pierwszej", "drugiej")).changes.some((c) => c.id === "ZAKRES-WYLICZENIA"));
  });

for (const noun of ["aneks", "dokument", "pismo", "wniosek", "zaświadczenie"])
  for (const [a, b] of [["Ł-003/26", "L-003/26"], ["A‑8", "B‑8"]]) {
    const items = [noun + " nr " + a, noun + " nr " + b];
    const list = (order, i) => render(order, i).replace("Zapewniamy", "Dokumenty").replace("Opłata", "Korekta");
    test("odwołanie do załącznika " + noun + " " + a, () => {
      const x = list(items, 0);
      const rev = [...items].reverse();
      const y = list(rev, 0);
      const changes = audit(x, y).changes;
      assert.deepEqual(changes.map(c => c.id), ["ZAKRES-WYLICZENIA"]);
      assert.equal(changes[0].previousBefore.frag, "1. " + items[0] + ";");
      assert.equal(changes[0].previousAfter.frag, "1. " + items[1] + ";");
      assert.deepEqual(audit(x, list(rev, 1)).changes, []);
    });
  }
test("osobny sygnał przy zmianie położenia liczb", () => {
  const x = render(["raport nr 5", "raport nr 6"], 0);
  const y = render(["raport nr 6", "raport nr 5"], 0);
  assert.deepEqual(audit(x, y).changes.map(c => c.id).sort(), ["LICZBA", "LICZBA", "ZAKRES-WYLICZENIA"]);
});
for (const other of ["aneks nr A-1", "aneks nr A‑1", "aneks nr A‐1", "aneks nr Z/1", "aneks nr A-2 lub A-3", "wniosek"]) {
  test("nie rozstrzygaj odwołania przy drugim wpisie " + other, () => {
    const x = render(["aneks nr A-1", other], 0);
    const y = render([other, "aneks nr A-1"], 1);
    const ids = audit(x, y).changes.map(c => c.id);
    assert.ok(ids.includes("ZAKRES-TYLKO"));
    assert.ok(!ids.includes("ZAKRES-WYLICZENIA"));
  });
}

for (const head of [
  "Kolejność rozpatrywania wniosków", "Ranking ofert", "Ranking projektów", "Ranking wniosków", "W kolejności od najpilniejszego",
  "Kolejność realizacji zamówień", "W kolejności od najważniejszej", "Kolejność obsługi zgłoszeń",
]) {
  const list = (items, n) => render(items, n, "jedynie", "\n\n").replace("Zapewniamy", head);
  const items = ["wniosek nr A-07", "wniosek nr B-07", "wniosek nr C-07"];
  const next = [items[0], items[2], items[1]];
  test("pierwsza zmiana kolejności i stały zakres, " + head, () => {
    const x = list(items, 1);
    const y = list(next, 2);
    const r = audit(x,y);
    assert.deepEqual(r.changes.map(c => c.id), ["KOLEJNOSC-WYKAZU"]);
    assert.deepEqual(r.changes[0].before, {line: 5, column: 1, frag: "2. wniosek nr B-07;"});
    assert.deepEqual(r.changes[0].after, {line: 5, column: 1, frag: "2. wniosek nr C-07;"});
    assert.match(reportAudit(r), /pierwszeństwa/u);
    assert.deepEqual(audit(x,x).changes, []);
  });
  test("zmiana i kolejności, i zakresu, " + head, () => {
    assert.deepEqual(audit(list(items,1),list(next,1)).changes.map(c => c.id),
      ["KOLEJNOSC-WYKAZU","ZAKRES-WYLICZENIA"]);
  });
}
for (const head of ["W dowolnej kolejności", "Kolejność jest dowolna", "Dokumenty", "Przykłady rankingów"]) {
  test("bez informacji o pierwszeństwie, " + head, () => {
    const list = (items, n) => render(items,n).replace("Zapewniamy", head);
    const items = ["aneks nr K-7", "aneks nr M-7"];
    assert.deepEqual(audit(list(items,0), list([...items].reverse(),1)).changes, []);
  });
}

test("kolejność rozpatrywania ofert po poprawieniu odwołania", () => {
  const list = (items, n) => render(items, n).replace("Zapewniamy", "Kolejność rozpatrywania ofert");
  for (const items of [["pismo nr D-4", "pismo nr P-4"], ["przewóz", "obsługa"]]) {
    const y = [...items].reverse();
    assert.deepEqual(audit(list(items, 0), list(y, 1)).changes.map(c => c.id), ["KOLEJNOSC-WYKAZU"]);
  }
});
test("nagłówek z zastrzeżeniem, zostaw do oceny", () => {
  const list = (items, n) => render(items, n).replace("Zapewniamy", "Kolejność obsługi do potwierdzenia");
  const items = ["wniosek nr W-9", "wniosek nr P-9"];
  assert.deepEqual(audit(list(items, 0), list([...items].reverse(), 1)).changes.map(c => c.id), ["ZAKRES-TYLKO"]);
});
