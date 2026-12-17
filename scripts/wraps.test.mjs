import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { unwrapText } from "./wraps.mjs";

const md = { markdown: [true, true] };
const ids = (a, b, o) => audit(a, b, o).changes.map((c) => c.id);
const joined = (text, markdown) => unwrapText(text, markdown).text;

// Ta sama treść w jednym wierszu i po złamaniu.
for (const text of [
  "Zwrot przysługuje na podstawie art.⏎5 ust.⏎2 regulaminu.",
  "Szczegóły podaje §⏎7 umowy oraz pkt⏎3 załącznika.",
  "Wniosek złożono w 2026 r.⏎i rozpatrzono w terminie 14⏎dni.",
  "Opłata wynosi co najmniej⏎1500⏎zł miesięcznie.",
  "Dostawa trwa od⏎3 do⏎5 dni roboczych.",
  "Sklep jest otwarty w godzinach 8–⏎16 we wtorki i⏎czwartki.",
  "Pierwsze⏎3 miesiące są bezpłatne, a kolejne⏎9 kosztuje po 20 zł.",
  "Umowa wchodzi w życie⏎1 marca⏎2027 r. i obowiązuje przez⏎2 lata.",
  "Spotkanie zaczyna się o⏎9.40, a kończy przed⏎12.",
  "Bilet jest tańszy niż⏎40 zł, jako⏎Jan zapowiedział.",
]) {
  const flat = text.replaceAll("⏎", " ").replace("– ", "–");
  test("złamanie wiersza nie jest zmianą treści: " + flat, () => {
    for (const gap of ["\n", "\r\n", " \n"]) {
      const broken = text.replaceAll("⏎", gap);
      assert.deepEqual(ids(flat, broken), []);
      assert.deepEqual(ids(broken, flat), []);
    }
  });
}

for (const [label, broken, flat] of [
  ["wcięty punkt", "- Stosuj lek przez 7\n  dni, jeśli gorączka\n  nie spada.\n- Kontrola po 30\n  dniach.",
    "- Stosuj lek przez 7 dni, jeśli gorączka nie spada.\n- Kontrola po 30 dniach."],
  ["punkt numerowany", "1. Zwrot w ciągu\n   14 dni.\n2. Reklamacja do\n   30 dni.", "1. Zwrot w ciągu 14 dni.\n2. Reklamacja do 30 dni."],
]) test("złamany punkt listy, " + label, () => {
  for (const o of [undefined, md]) {
    assert.deepEqual(ids(broken, flat, o), []);
    assert.deepEqual(ids(flat, broken, o), []);
    assert.deepEqual(ids(flat, broken.replace("30", "31"), o).length > 0, true);
  }
});
test("leniwy wiersz punktu łączymy tylko w Markdown", () => {
  const lazy = "- Kontrola po 30\ndniach od zabiegu.";
  assert.equal(joined(lazy, true), "- Kontrola po 30 dniach od zabiegu.");
  assert.equal(joined(lazy, false), lazy);
});
test("cytat blokowy w kilku wierszach to jeden akapit", () => {
  const broken = "> Umowa trwa przez\n> 12 miesięcy, chyba że\n> Klient ją wypowie.", flat = "> Umowa trwa przez 12 miesięcy, chyba że Klient ją wypowie.";
  assert.deepEqual(ids(broken, flat, md), []);
  assert.deepEqual(ids(flat, broken, md), []);
  assert.deepEqual(ids(flat, broken.replace("12", "18"), md).includes("CYTAT"), true);
  assert.equal(joined("> Pierwszy wiersz\n>\n> drugi akapit.", true), "> Pierwszy wiersz\n>\n> drugi akapit.");
  assert.equal(joined("> Pierwszy wiersz\n> > głębszy cytat.", true), "> Pierwszy wiersz\n> > głębszy cytat.");
});

for (const text of [
  "Pierwszy akapit trwa\n\ndalej w drugim.",
  "# Opłata za\nkurs wynosi 30 zł.",
  "Opłata za\nkurs\n====",
  "Opłata za\nkurs\n---",
  "Opłata za  \nkurs wynosi 30 zł.",
  "Opłata za\\\nkurs wynosi 30 zł.",
  "| opłata za\nkurs |",
  "```\nopłata za\nkurs\n```",
  "Opłata za\n- kurs;\n- egzamin.",
  "- opłata za\n- kurs",
  "Panel Pro 12 zł\nKarta Serwisowa 18 zł\nAbonament 5 zł",
  "Anna Nowak\nul. Polna 5\n00-001 Warszawa",
  "Zwrot nie przysługuje.\nrabat także nie.",
  "Telefon:\n600 700 800",
]) test("osobne wiersze zostają osobne " + JSON.stringify(text), () => {
  for (const markdown of [false, true]) assert.deepEqual(unwrapText(text, markdown), { text, places: null });
});
test("akapit złamany do stałej szerokości łączy też wiersze zaczęte wielką literą i liczbą", () => {
  const rows = ["Spotkanie odbędzie się w sali konferencyjnej hotelu", "Polonia w Krakowie, a wezmą w nim udział zaproszeni",
    "Anna Nowak i Piotr Lis oraz przedstawiciele gminy."];
  assert.equal(joined(rows.join("\n")), rows.join(" "));
  const long = "Składka roczna zostaje bez zmian i wynosi tak samo jak dotąd dokładnie";
  assert.equal(joined(long + "\n120 zł od osoby."), long + " 120 zł od osoby.");
});
test("wyraz z łącznikiem i przedział złamany po kresce", () => {
  assert.equal(joined("Umowa polsko-\nniemiecka obowiązuje."), "Umowa polsko-niemiecka obowiązuje.");
  assert.equal(joined("Czeka się 5–\n10 minut."), "Czeka się 5–10 minut.");
  assert.equal(joined("Dzieci dwu-\ni trzyletnie wchodzą za darmo."), "Dzieci dwu- i trzyletnie wchodzą za darmo.");
});
test("bardzo długi akapit zostaje podzielony na części", () => {
  const rows = Array.from({ length: 90 }, (_, i) => "wyraz ".repeat(12) + "i " + "abc"[i % 3]);
  const text = unwrapText(rows.join("\n")).text;
  assert.ok(text.split("\n").length > 1);
  assert.ok(Math.max(...text.split("\n").map((x) => x.length)) <= 2100);
  assert.equal(text.replace(/\s+/g, " "), rows.join(" "));
});

// Wynik wskazuje wiersze i kolumny autora.
const at = (text, n = 0, id) => {
  const c = audit(...text).changes.filter((x) => !id || x.id === id)[n];
  return [c.before, c.after];
};
test("miejsce zmiany w dalszym wierszu akapitu", () => {
  const a = "Umowa trwa rok, a opłata\nwynosi 🙂 20 zł\nmiesięcznie.", b = "Umowa trwa rok, a opłata wynosi 🙂 25 zł miesięcznie.";
  assert.deepEqual(at([a, b]), [{ line: 2, column: 10, frag: "20 zł" }, { line: 1, column: 35, frag: "25 zł" }]);
  assert.deepEqual(at([b, a]), [{ line: 1, column: 35, frag: "25 zł" }, { line: 2, column: 10, frag: "20 zł" }]);
  assert.match(reportAudit(audit(a, b)), /2:10/u);
});
test("miejsce zmiany złamanej w środku i w punkcie listy", () => {
  assert.deepEqual(at(["- Opłata wynosi 20\n  zł miesięcznie.", "- Opłata wynosi 25\n  zł miesięcznie."]),
    [{ line: 1, column: 17, endLine: 2, frag: "20\n  zł" }, { line: 1, column: 17, endLine: 2, frag: "25\n  zł" }]);
  assert.deepEqual(at(["Wstęp.\n\n- Rata w kwocie\n  20 zł.", "Wstęp.\n\n- Rata w kwocie\n  25 zł."]),
    [{ line: 4, column: 3, frag: "20 zł" }, { line: 4, column: 3, frag: "25 zł" }]);
});
test("akapity po złamanym akapicie zachowują numery wierszy", () => {
  const top = "Pierwszy akapit opisuje\nzasady i ma\ntrzy wiersze.\n\n";
  assert.deepEqual(at([top + "Opłata: 20 zł.", "Pierwszy akapit opisuje zasady i ma trzy wiersze.\n\nOpłata: 25 zł."]).map((x) => x.line), [5, 3]);
});

// Cytat, kod i wyróżnienie w złamanym akapicie.
for (const [label, text] of [
  ["cytat", "Regulamin mówi: „opłata⏎nie podlega zwrotowi”, więc⏎jej nie oddajemy."],
  ["cytat z kropką w środku", "W protokole zapisano: „Dyrektor podpisał aneks nr 7/2026.⏎Sekretarz przekazał go do archiwum w Krakowie. Strony nie⏎zgłosiły uwag”."],
  ["wielka litera w cytacie", "W liście do urzędu typowy jest uprzejmy zapis „Dziękuję⏎Ci za list”, a w ogłoszeniu wystarczy forma bezosobowa⏎bez zwrotu do adresata."],
  ["kod w grawisach", "Uruchom polecenie `node⏎--test scripts/` i sprawdź⏎wynik."],
  ["pogrubienie po spójniku", "Poza kodem zgłasza **BIDI** i⏎**NIEWIDOCZNY** również w⏎adresach."],
  ["adres strony w długim wierszu", "W nazwie instytucji pozostaw małe litery w spójnikach i⏎przyimkach. Porównaj nazwy Ministerstwo⏎Finansów i Ministerstwo Zdrowia. Zasadę opisuje strona⏎https://example.com/bardzo/dlugi/adres/ktory/nie/miesci/sie/w/jednym/wierszu/akapitu."],
  ["etykieta przed dwukropkiem", "Sygnał zostaje bez zmian, gdy oba przedziały mają te same⏎krańce i tę samą jednostkę: od 5 do 7 dni."],
]) test("złamany akapit, " + label, () => {
  const flat = text.replaceAll("⏎", " "), broken = text.replaceAll("⏎", "\n");
  for (const o of [undefined, md]) {
    assert.deepEqual(ids(flat, broken, o), []);
    assert.deepEqual(ids(broken, flat, o), []);
  }
});
test("zmiana wewnątrz złamanego cytatu zostaje jedną zmianą", () => {
  assert.deepEqual(at(["Mówi: „opłata\nnie podlega zwrotowi” w całości.", "Mówi: „opłata podlega zwrotowi” w całości."], 0, "CYTAT"),
    [{ line: 1, column: 7, endLine: 2, frag: "„opłata\nnie podlega zwrotowi”" }, { line: 1, column: 7, frag: "„opłata podlega zwrotowi”" }]);
});
for (const text of [
  "„Litwo! Ojczyzno moja!\nTy jesteś jak zdrowie”",
  "Źródła\nhttps://example.com/a\nhttps://example.com/b",
  "Cennik\nKawa 8 zł\nHerbata 7 zł\nCiasto 12 zł",
  "Jan Nowak\nul. Długa 5\n00-950 Warszawa\ntel. 600 100 200",
]) test("osobne wiersze zostają osobne: " + text.split("\n")[0], () => {
  for (const markdown of [false, true]) assert.equal(joined(text, markdown), text);
});
