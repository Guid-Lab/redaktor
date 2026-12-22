import { test } from "node:test";
import assert from "node:assert/strict";
import { lint, report } from "./lint-pl.mjs";

const ids = new Set(["DATA-NIEISTNIEJACA", "DZIEN-TYGODNIA"]);
const scan = (text, mode, options) => lint(text, "doc", mode, options).hits.filter(h => ids.has(h.id));
const found = text => scan(text).map(h => h.id === "DZIEN-TYGODNIA" ? [h.frag, h.expected] : [h.frag]);

const wrong = [
  ["Termin mija 31 czerwca 2026 r.", "31 czerwca 2026"],
  ["Termin mija 31 czerwca.", "31 czerwca"],
  ["Spotkamy się 30 lutego.", "30 lutego"],
  ["Wpłać do 29 lutego 2026 r.", "29 lutego 2026"],
  ["Wpłać do 29 lutego 2100 r.", "29 lutego 2100"],
  ["Zjazd trwa od 28 do 31 kwietnia.", "31 kwietnia"],
  ["Zjazd trwa 28–31 września 2026 r.", "31 września 2026"],
  ["Zjazd trwa 28-31 listopada 2026 r.", "31 listopada 2026"],
  ["Umowa z 32 stycznia 2026 r.", "32 stycznia 2026"],
  ["Umowa z 32 MARCA 2026 r.", "32 MARCA 2026"],
  ["Umowa z 31. czerwca 2026 r.", "31. czerwca 2026"],
  ["Umowa z 31 kwietnia 2026 r.", "31 kwietnia 2026"],
  ["Okres 1.06.2026–31.06.2026", "31.06.2026"],
  ["Okres 1.06.2026-31.06.2026", "31.06.2026"],
  ["Data: 31.06.2026 r.", "31.06.2026"],
  ["Data: 31.6.2026.", "31.6.2026"],
  ["Data: 31/09/2026", "31/09/2026"],
  ["Data: 30-02-2026", "30-02-2026"],
  ["Data: 2026-02-30", "2026-02-30"],
  ["Data: 2026-04-31T10:00", "2026-04-31"],
  ["Data: 31 VI 2026 r.", "31 VI 2026"],
  ["Data: 31.XI.2026 r.", "31.XI.2026"],
  ["Data: 30 II 2026 r.", "30 II 2026"],
  ["Data: 32  VIII 2014.", "32  VIII 2014"],
  ["Data: 11.20.2014.", "11.20.2014"],
];
for (const [text, frag] of wrong) test(`data spoza kalendarza: ${text}`, () => assert.deepEqual(found(text), [[frag]]));

const right = [
  "Termin mija 30 czerwca 2026 r.", "Termin mija 31 lipca.", "Termin mija 31 sierpnia 2026 r.", "Sylwester 31 grudnia, a potem 31 stycznia i 31 marca, 31 maja, 31 października.",
  "Wpłać do 29 lutego.", "Wpłać do 29 lutego 2028 r.", "Wpłać do 29 lutego 2000 r.", "W Rosji był 29 lutego 1900 r.", "Data: 29.02.2028.", "Data: 2028-02-29.",
  "Plik z 2020-01-03 00:00:00 marca.", "Wzrost o 1,45 marca.", "Rozdział 2.31 czerwca nie obejmuje.", "Nr 12/31 czerwca.",
  "Wersja 1.31.06.2026", "Wersja 31.06.2026.1", "Numer 31.06.20261", "Data 12/31/2026", "Data 2026-31-12", "Symbol AB31.06.2026", "Numer 2026-06-31-7", "Numer 7-31-06-2026",
  "Kod `31 czerwca` i „30 lutego” w cytacie.", "Rok 31 VI wieku", "Data: 0 marca", "Rok 1030-02-30",
  "Pojedynczy 31 czerwcak.", "Data 30.06.2026 i 31.07.2026, 28 II 2026.", "Suma 31.06", "Wersja 4.15.2019", "Data 11-20-2014", "Data 31.00.2026", "Data 31.06-2026",
];
for (const text of right) test(`data poprawna albo inny zapis: ${text}`, () => assert.deepEqual(found(text), []));

const mismatched = [
  ["Zapraszamy we wtorek, 24 grudnia 2026 r.", "wtorek, 24 grudnia 2026", "czwartek"],
  ["Zapraszamy we wtorek 24 grudnia 2026 r.", "wtorek 24 grudnia 2026", "czwartek"],
  ["Zapraszamy we wtorek (24 grudnia 2026 r.)", "wtorek (24 grudnia 2026", "czwartek"],
  ["Zebranie w środę, dnia 24 grudnia 2026 r.", "środę, dnia 24 grudnia 2026", "czwartek"],
  ["Spotkanie przełożono na wtorek, 24 grudnia 2026 r.", "wtorek, 24 grudnia 2026", "czwartek"],
  ["Od soboty, 24 grudnia 2026 r.", "soboty, 24 grudnia 2026", "czwartek"],
  ["Niedziela, 21.12.2026", "Niedziela, 21.12.2026", "poniedziałek"],
  ["Poniedziałek, 2026-12-22", "Poniedziałek, 2026-12-22", "wtorek"],
  ["Czwartek, 23 XII 2026 r.", "Czwartek, 23 XII 2026", "środa"],
  ["Sobota, 25 grudnia 2026 r.", "Sobota, 25 grudnia 2026", "piątek"],
  ["Piątek, 26 grudnia 2026 r.", "Piątek, 26 grudnia 2026", "sobota"],
  ["Piątek, 27 grudnia 2026 r.", "Piątek, 27 grudnia 2026", "niedziela"],
  ["Termin: 24 grudnia 2026 r. (wtorek).", "24 grudnia 2026 r. (wtorek)", "czwartek"],
  ["Termin: 24 grudnia 2026 r. (wtorek, godz. 10).", "24 grudnia 2026 r. (wtorek", "czwartek"],
  ["Termin: 24 grudnia 2026 roku, wtorek.", "24 grudnia 2026 roku, wtorek", "czwartek"],
  ["Termin: 24 grudnia 2026 r. we wtorek.", "24 grudnia 2026 r. we wtorek", "czwartek"],
  ["Termin: 24.12.2026 (wt.)", "24.12.2026 (wt.)", "czwartek"],
  ["Termin: 24.12.2026 (pt)", "24.12.2026 (pt)", "czwartek"],
  ["Termin: (śr.) 24.12.2026", "(śr.) 24.12.2026", "czwartek"],
  ["Dziś jest wt., 24.12.2026.", "wt., 24.12.2026", "czwartek"],
  ["Dziś jest 24.12.2026, wt.", "24.12.2026, wt.", "czwartek"],
  ["Dziś jest (24.12.2026, wt).", "24.12.2026, wt", "czwartek"],
  ["Jan Kowalski napisał: Środa, 24 grudnia 2026", "Środa, 24 grudnia 2026", "czwartek"],
];
for (const [text, frag, day] of mismatched) test(`zły dzień tygodnia: ${text}`, () => assert.deepEqual(found(text), [[frag, day]]));

const matched = [
  "Zapraszamy w czwartek, 24 grudnia 2026 r.", "Termin: 24 grudnia 2026 r. (czwartek).", "Termin: 24.12.2026 (czw.)", "Niedziela, 27 grudnia 2026", "W poniedziałek 21 grudnia 2026 r.",
  "Zapraszamy we wtorek, 24 grudnia.", "Magdalena Środa, 24 grudnia 2026", "Jan M. Sobota, 24 grudnia 2026",
  "W nocy z poniedziałku na wtorek, 21 grudnia 2026 r.",
  "21 grudnia 2026, wtorek 22 grudnia 2026", "21 grudnia 2026 (poniedziałek), 22 grudnia 2026 (wtorek)", "Poniedziałek 21 grudnia 2026, wtorek 22 grudnia 2026, środa 23 grudnia 2026",
  "poniedziałek, 21 grudnia 2026, wtorek, 22 grudnia 2026", "21 grudnia 2026, poniedziałek, 22 grudnia 2026, wtorek",
  "Zjazd 21–23 grudnia 2026 r. (poniedziałek–środa)", "Zjazd 21, 22 i 23 grudnia 2026 r. (poniedziałek, wtorek, środa)", "Zjazd 21–23 grudnia 2026 r. (poniedziałek)", "Zjazd 21 i 23 grudnia 2026 r. (poniedziałek)",
  "Zjazd 23 grudnia 2026 r. (wtorek i środa)", "Od 24 grudnia 2026 r. we wtorek i w środę kasa jest zamknięta.", "Od 24 grudnia 2026 r. w soboty kasa jest zamknięta.",
  "Od poniedziałku do środy, 23 grudnia 2026", "We wtorek od 24 grudnia 2026 r.", "Niedziela, 9 stycznia 1905 r.", "We wtorkowy wieczór 24 grudnia 2026", "Termin: 24.12.2026 (pt. „Wigilia”)", "24 grudnia 2026 r. wtorek",
  "Wtorek, 10.00.2026", "Wtorek, 00.03.2026", "21.12.2026, wtorek 22 grudnia 2026", "Zjazd 23 grudnia 2026 r. (wtorek, środa)", "Zjazd 21, 22 grudnia 2026 r. (poniedziałek)",
  "Wykład pt. 24 grudnia 2026", "Wykład z 24 grudnia 2026, pt. „Zima”", "Dziś jest czw., 24.12.2026.", "Dziś jest 24.12.2026, czw.",
];
for (const text of matched) test(`dzień tygodnia bez sygnału: ${text}`, () => assert.deepEqual(found(text), []));

test("nazwa niezgodna z obiema sąsiednimi datami", () => assert.deepEqual(found("21 grudnia 2026, piątek 22 grudnia 2026"), [["piątek 22 grudnia 2026", "wtorek"]]));
test("data spoza kalendarza bez sprawdzania dnia tygodnia", () => assert.deepEqual(found("Wtorek, 31 czerwca 2026 r."), [["31 czerwca 2026"]]));
test("dzień tygodnia po dacie spoza kalendarza", () => assert.deepEqual(found("31 czerwca 2026, środa 22 grudnia 2026"), [["31 czerwca 2026"], ["środa 22 grudnia 2026", "wtorek"]]));
test("spacja nierozdzielająca", () => assert.deepEqual(found("Do 31\u00a0czerwca\u00a02026 r."), [["31\u00a0czerwca\u00a02026"]]));
test("miejsce, klasa i tryby", () => {
  const text = "Wstęp.\nDo 31 czerwca 2026 r. we środę.";
  for (const mode of ["redakcja", "korekta", "audyt"]) {
    const [hit] = scan(text, mode);
    assert.deepEqual([hit.line, hit.column, hit.cls], [2, 4, "SPRAWDŹ"]);
  }
});
test("raport podaje właściwy dzień", () =>
  assert.match(report(lint("Zapraszamy we wtorek, 24 grudnia 2026 r.")), /DZIEN-TYGODNIA \(to czwartek\): „wtorek, 24 grudnia 2026”/u));
for (const [name, text] of [["spacje", "31" + " ".repeat(200000) + "czerwca"], ["cyfry", "31 ".repeat(60000)], ["daty", "wtorek, 24 grudnia 2026, ".repeat(8000)], ["dni", "wtorek, ".repeat(20000)]])
  test(`długi wiersz: ${name}`, () => { const t = performance.now(); scan(text); assert.ok(performance.now() - t < 4000); });
