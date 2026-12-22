import { test } from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";
import { compileGlossary } from "./glossary.mjs";
import { headingCase } from "./headings.mjs";

const titled = (text, mode = "redakcja", options) =>
  lint(text, "doc", mode, options).hits.filter(h => h.id === "TITLE-CASE-naglowek").map(h => h.line);

for (const text of [
  "# Jak Działa Dom", "# Łódź Jest Piękna", "###### Zakres Prac Remontowych",
  "## 3. Zakres Usług I Cennik", "# Najczęściej Zadawane Pytania", "# Krok Po Kroku",
  "# Wdrożenie Systemu Zarządzania Jakością", "# Zalety Pracy Zdalnej w Małych Firmach",
  "# Raport: Nowe Funkcje Aplikacji", "# Remont | Nowe Funkcje Aplikacji",
  "# Nasza Oferta", "# Nasze Usługi", "# O Nas", "# Polityka Prywatności", "# Regulamin Serwisu",
  "# Spis Treści", "# Nowe Możliwości", "# Zasady Finansowania",
  "# Jak Czytać", "# Co Sprawdziłem", "# Dlaczego Kraków",
  "# Nowe Usługi dla Firmy", "# Praca Dla IT",
]) test("wielkie litery w nagłówku: " + text, () => assert.deepEqual(titled(text), [1]));

for (const text of [
  "# Jak działa dom", "# DOCX i PDF", "# Krok 1: Rejestracja", "# Etap 2 Oferta", "# Kraków jak Warszawa", "Jak Działa Dom",
  "# Dokumenty Word", "## Odmiana z Morfeuszem", "## Tabele, DOCX i opcjonalny Morfeusz 2",
  "## 6. Pisma i znaki Unicode", "## 11. Ocena par kontrastowych Developera",
  "# Redaktor 1.2.0 • Naturalna polszczyzna", "# Redaktor | porównanie dwóch ocen Groka",
  "# Słownik użytkownika rozstrzyga wyjątek, Hunspell i IATE nie",
  "# Zwroty (Pan, Pani, Państwo, Ty, Wy)", "# Co dla Państwa zrobimy",
  "# Jan Kowalski", "# Stary Sącz", "# Nowy Zamość", "# Praca w Jemenie", "# Kraków i Warszawa",
  "# Jak napisać do Jana Kowalskiego", "# Praca w Urzędzie Miasta Krakowa, zasady i terminy naboru",
]) test("nazwa lub zwykły zapis w nagłówku: " + text, () => assert.deepEqual(titled(text), []));

test("słowo pisane w treści małą literą nie jest nazwą", () => {
  assert.deepEqual(titled("# Nowa Aplikacja"), []);
  assert.deepEqual(titled("# Nowa Aplikacja\n\nTa aplikacja liczy kroki."), [1]);
  assert.deepEqual(titled("# Nowa Aplikacja\n\n## Inna aplikacja"), []);
});

test("nazwa zapisana wielką literą w środku zdania", () => {
  assert.deepEqual(titled("# Prawa Klienta Banku"), [1]);
  assert.deepEqual(titled("# Prawa Klienta Banku\n\nUmowa chroni Klienta Banku przed stratą."), []);
  assert.deepEqual(titled("# Prawa Klienta Banku\n\nUmowa chroni Klienta przed stratą."), []);
  assert.deepEqual(titled("# Ochrona Danych Osobowych\n\nPrezes Urzędu Ochrony Danych Osobowych odpowie."), [1]);
  assert.deepEqual(titled("# Ochrona Danych Osobowych\n\nPisz do Urzędu Ochrony Danych Osobowych."), []);
});

test("początek zdania i inny nagłówek nie potwierdzają nazwy", () => {
  assert.deepEqual(titled("# Zakres Prac Remontowych\n\nPrac jest dużo. Remontowych nie ma.\n\n## Lista\n\n- Prac"), [1]);
  assert.deepEqual(titled("# Zakres Prac Remontowych\n\nLista zawiera - Prac Remontowych"), [1]);
  assert.deepEqual(titled("# Zakres Prac Remontowych\n\n## Opis Prac Remontowych"), [1, 3]);
  assert.deepEqual(titled("# Zakres Prac Remontowych\n\n## Do Prac Remontowych"), [1, 3]);
});

test("tryb i słownik", () => {
  assert.deepEqual(titled("# Jak Działa Dom", "audyt"), [1]);
  assert.deepEqual(titled("# Jak Działa Dom", "korekta"), []);
  const glossary = compileGlossary([{ term: "Działa Dom" }]);
  assert.deepEqual(titled("# Jak Działa Dom", "redakcja", { glossary }), []);
});

test("sygnał wskazuje cały nagłówek", () => {
  const hit = lint("Wstęp.\n\n## Jak Działa Dom").hits.find(h => h.id === "TITLE-CASE-naglowek");
  assert.deepEqual([hit.line, hit.column, hit.cls, hit.frag], [3, 1, "STYL", "## Jak Działa Dom"]);
});

test("długi dokument z wieloma nagłówkami", () => {
  const lines = Array.from({ length: 6000 }, (_, i) => i % 2 ? "Klient pisze do firmy, a firma odpowiada." : "# Nowa Oferta Firmy");
  const start = performance.now(), check = headingCase(lines);
  assert.equal(lines.filter((_, i) => check(i)).length, 3000);
  assert.ok(performance.now() - start < 2000);
});
