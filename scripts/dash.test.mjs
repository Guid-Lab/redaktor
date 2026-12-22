import { test } from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";
import { clock } from "./cpu-clock.mjs";

const dashes = (text, mode = "redakcja", opts = {}) =>
  lint(text, "doc", mode, opts).hits.filter(h => h.id.includes("-DASH")).map(h => [h.line, h.column, h.id]);
const en = "EN-DASH-jako-mysl";

for (const [name, text] of [
  ["zakres liter", "Foldery A–E zawierają zadania."],
  ["zakres małych liter", "Podpunkty a–d dotyczą opłat."],
  ["zakres liczb rzymskich", "Podręcznik dla klas I–III."],
  ["długie liczby rzymskie", "Zeszyt XXII–XXIII."],
  ["trasa", "Pociąg Kraków–Łódź–Gdańsk."],
  ["para nazwisk", "Wskaźnik Flesch–Kincaid."],
  ["nazwa z cyfrą", "Poziom B2–C1 i wersje V1–V3."],
  ["miesiące", "Raport za okres maj–lipiec."],
  ["miesiące w innym przypadku", "Badanie z marca–czerwca i w październiku–grudniu."],
  ["dni", "Dyżury: poniedziałek–piątek i sobota–niedziela."],
  ["numery w nawiasach", "Kryteria (1)–(3) i (i)–(iv)."],
  ["sam znak", "Półpauza (–) i ( – ) oraz pauza ( — )."],
  ["numer strony", "– 22 –"],
  ["numer strony z pauzami", "  — 22 —"],
  ["puste komórki w tekście", "Suma   –   12"],
  ["puste komórki obok siebie", "Suma – – – 12"],
  ["pusta komórka na końcu", "Suma   12   –"],
  ["kolumna liczb", "7 –"],
  ["tabulator", "Suma\t–\t12"],
  ["dialog", "Zapytał:\n– Dokąd?\n– Do domu."],
  ["dialog z pauzami", "Zapytał.\n\n— Dokąd?\n\n— Do domu."],
  ["pierwszy wiersz", "– Dokąd?"],
  ["wyliczenie", "Narządy mowy:\n– płuca,\n– tchawica."],
  ["wcięte wyliczenie", "Narządy mowy:\n  – płuca,\n  – tchawica."],
  ["wyliczenie bez znaków na końcu", "Narządy mowy:\n– płuca\n– tchawica\n– krtań"],
  ["punkt w kilku wierszach", "Narządy mowy:\n– płuca, które leżą\nw klatce piersiowej\n– tchawica"],
  ["dialog po cytacie", "Zapytał: „Dokąd?”\n– Do domu."],
  ["wyliczenie po pogrubieniu", "**Narządy mowy:**\n– płuca\n– tchawica"],
  ["wiersz tabeli z wartościami", "3 – .50 (0,35) 45% ±0.2 | 7"],
]) test("kreska poza zdaniem nie daje sygnału: " + name, () => assert.deepEqual(dashes(text), []));

for (const [name, text, expected] of [
  ["wtrącenie", "Tekst – i tyle.", [[1, 7, en]]],
  ["dwie kreski", "Biuro – wbrew planom – stoi.", [[1, 7, en], [1, 22, en]]],
  ["pauza", "Tekst — i tyle.", [[1, 7, "EM-DASH"]]],
  ["pauza bez odstępów", "Kraków—Łódź", [[1, 7, "EM-DASH"]]],
  ["twarda spacja", "Tekst\u00A0– i tyle.", [[1, 7, en]]],
  ["kreska na końcu wiersza", "Biuro stoi –\nwbrew planom.", [[1, 12, en]]],
  ["kreska przeniesiona do nowego wiersza", "Biuro stoi\n– wbrew planom.", [[2, 1, en]]],
  ["pauza przeniesiona do nowego wiersza", "Biuro stoi\n— wbrew planom.", [[2, 1, "EM-DASH"]]],
  ["dwa przeniesienia", "Biuro stoi\n– wbrew planom\n– do dziś.", [[2, 1, en], [3, 1, en]]],
  ["nowy akapit po wyliczeniu", "Lista:\n– płuca\n\nBiuro stoi\n– wbrew planom.", [[5, 1, en]]],
  ["wtrącenie w punkcie", "– Płuca – ważny narząd.", [[1, 9, en]]],
  ["liczby z odstępami w zdaniu", "Wojna trwała w latach 1618 – 1648.", [[1, 28, en]]],
  ["wyrazy małą literą", "Flaga biało–czerwona.", [[1, 11, en]]],
  ["tylko jedna wielka litera", "Serwis klient–Serwer i Bartek–kot.", [[1, 13, en], [1, 29, en]]],
  ["miesiąc i zwykły wyraz", "Plan maj–koniec.", [[1, 8, en]]],
  ["kreska po przecinku", "Biuro stoi, choć krzywo,\n– wbrew planom.", [[2, 1, en]]],
  ["nawias po wyrazie", "Funkcja f(x)–a potem.", [[1, 12, en]]],
  ["jedna szeroka przerwa", "Biuro   – wbrew planom.", [[1, 9, en]]],
  ["kreska za nawiasem", "Biuro (nowe) – stoi.", [[1, 14, en]]],
]) test("kreska w zdaniu daje sygnał: " + name, () => assert.deepEqual(dashes(text), expected));

test("korekta i audyt nie zgłaszają kresek", () => {
  for (const mode of ["korekta", "audyt"]) assert.deepEqual(dashes("Tekst – i tyle — koniec.", mode), []);
});

test("DOCX ma te same zasady", () => {
  const source = { lines: [], warnings: [] };
  assert.deepEqual(dashes("Klasy I–III.\n– Dokąd?\nTekst – i tyle.", "redakcja", { source }), [[3, 7, en]]);
});

test("długie wiersze i listy kończą się szybko", () => {
  const from = clock();
  dashes("A–B ".repeat(20000));
  dashes("Tekst – i ".repeat(5000));
  dashes("Tekst\n– dalej\n".repeat(10000));
  assert.ok(clock() - from < 8000);
});
