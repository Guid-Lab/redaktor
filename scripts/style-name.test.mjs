import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const found = (text, genre = "doc", mode = "redakcja") =>
  lint(text, genre, mode).hits.filter(hit => hit.id === "PRZYMIOTNIK-wata").map(hit => hit.frag);

for (const text of [
  "Program Operacyjny Innowacyjna Gospodarka zakończył się w 2015 r.",
  "Projekt dofinansowano z programu Fundusze Europejskie dla Nowoczesnej Gospodarki.",
  "Dotacja pochodzi z Funduszy Europejskich dla Nowoczesnej Gospodarki (FENG).",
  "Fundacja Nowoczesna Polska prowadzi bibliotekę.",
  "Wydawca: Fundacja Nowoczesna Polska",
  "Wniosek złożyło Centrum Nowoczesnych Technologii w Łodzi.",
  "Wniosek złożyło Łódzkie Centrum Nowoczesnych Technologii.",
  "Pracuje w Instytucie Innowacyjnych Technologii.",
  "Pracuje w Zakładzie Innowacyjnych Technologii.",
  "Gmina bierze udział w projekcie Nowoczesna Szkoła.",
  "Złożono wniosek w priorytecie Nowoczesna Szkoła.",
  "Muzeum Kultury Nowoczesnej otwarto w październiku.",
  "Nagrodę dało Ministerstwo Nauki i Innowacyjnej Gospodarki.",
  "Raport zamówił Instytut Badań na Rzecz Nowoczesnej Szkoły.",
  "Łódzkie Zakłady Nowoczesnych Technologii wygrały przetarg.",
  "Umowę podpisał Zakład Badań i Rozwoju dla Nowoczesnej Energetyki.",
  "Gmina wspiera Zakład Innowacyjnych Technologii.",
  "Fundusze dla Nauki i Innowacyjnej Gospodarki rozdzielono w maju.",
  "Polskie Koleje dla Nowoczesnej Europy to nazwa akcji.",
  "Raport opisuje Polskie Firmy Innowacyjne.",
  "Kompleksowa Lista Ewaluacji Językowych (KLEJ) zawiera dziewięć zadań.",
  "Kompleksowa Lista Ewaluacji Językowych\n(KLEJ) zawiera dziewięć zadań.",
  "Zadania opisuje KLEJ (Kompleksowa Lista Ewaluacji Językowych).",
  "Dokument opisuje program Fundusze Europejskie dla\nNowoczesnej Gospodarki.",
  "Wydawcą jest Fundacja\nNowoczesna Polska.",
]) test("pomiń nazwę własną: " + text, () => assert.deepEqual(found(text), []));

for (const text of [
  "Historia sztuki nowoczesnej obejmuje XX wiek.",
  "Muzeum pokazuje sztukę\nnowoczesną i dawną.",
  "SZTUKA NOWOCZESNA",
  "Uczy tańca nowoczesnego.",
  "Trenuje pięciobój nowoczesny.",
  "Odbiorca zawarł umowę kompleksową na dostawy gazu.",
  "Sprzedawca wypowiedział dwie umowy kompleksowe.",
  "Zamawiający ustanowił partnerstwo innowacyjne.",
  "Trybunał rewolucyjny skazał go na śmierć.",
  "Rok 1793 otwiera kalendarz rewolucyjny.",
]) test("pomiń termin: " + text, () => assert.deepEqual(found(text), []));

for (const [text, ...frags] of [
  ["Oferujemy innowacyjne rozwiązania.", "innowacyjne"],
  ["Nowoczesna platforma skraca czas pracy.", "Nowoczesna"],
  ["Nasza Innowacyjna Platforma działa.", "Innowacyjna"],
  ["Polecamy Państwu Naszą Innowacyjną Platformę.", "Innowacyjną"],
  ["Klienci cenią Naszą Innowacyjną Platformę.", "Innowacyjną"],
  ["Pracuje w Krakowie dla Nowoczesnych Firm.", "Nowoczesnych"],
  ["Oferujemy w Krakowie Kompleksowe Usługi.", "Kompleksowe"],
  ["Oferta Dla Nowoczesnych Firm obejmuje szkolenia.", "Nowoczesnych"],
  ["Współpracuje z Bankiem Polskim i Nowoczesnymi szkołami.", "Nowoczesnymi"],
  ["Każda Firma Kompleksowa pomaga klientom.", "Kompleksowa"],
  ["Poznaj Innowacyjne Rozwiązania dla firm.", "Innowacyjne"],
  ["Dla firm: Oferujemy Kompleksowe Usługi.", "Kompleksowe"],
  ["Dzisiaj Oferujemy Kompleksowe Usługi.", "Kompleksowe"],
  ["Zawieramy kompleksową umowę.", "kompleksową"],
  ["To nowoczesna sztuka uwodzenia klienta.", "nowoczesna"],
  ["Umowa innowacyjna i partnerstwo kompleksowe.", "innowacyjna", "kompleksowe"],
  ["Umowa. Kompleksowa obsługa klienta.", "Kompleksowa"],
  ["Zakończyliśmy projekt. Nowoczesne Centrum działa.", "Nowoczesne"],
  ["To program innowacyjny.", "innowacyjny"],
  ["Program nowoczesnych szkoleń rusza w maju.", "nowoczesnych"],
  ["Program Nowoczesnych szkoleń rusza w maju.", "Nowoczesnych"],
  ["Polecamy usługi dla Nowoczesnych Firm.", "Nowoczesnych"],
  ["Szkolimy Polaków dla Nowoczesnych Firm.", "Nowoczesnych"],
  ["PROGRAM INNOWACYJNA GOSPODARKA", "INNOWACYJNA"],
  ["# Polskie Firmy Innowacyjne Rozwiązania", "Innowacyjne"],
  ["Innowacyjny Program Szkoleń (BHP) rusza jutro.", "Innowacyjny"],
  ["Skrót BHP (Innowacyjny Program Szkoleń) nie pasuje.", "Innowacyjny"],
  ["Kontakt\nNowoczesne Centrum", "Nowoczesne"],
  ["Napisał do nas Jan Kowalski\nNowoczesne rozwiązania są drogie", "Nowoczesne"],
]) test("zachowaj sygnał: " + text, () => {
  assert.deepEqual(found(text), frags);
  assert.deepEqual(found(text, "doc", "korekta"), []);
});

test("nazwa nie wyłącza sygnału w dalszej części zdania", () => {
  const text = "Fundacja Nowoczesna Polska oferuje nowoczesne kursy.";
  const [hit, ...rest] = lint(text, "doc", "redakcja").hits.filter(h => h.id === "PRZYMIOTNIK-wata");
  assert.equal(rest.length, 0);
  assert.deepEqual([hit.line, hit.column, hit.frag], [1, 36, "nowoczesne"]);
});

test("długi ciąg nazw nie spowalnia skanu", () => {
  const start = performance.now();
  lint("Fundacja Nowoczesna Polska ".repeat(4000), "doc", "redakcja");
  lint("Fundusze" + " ".repeat(60000) + "Nowoczesna Polska", "doc", "redakcja");
  assert.ok(performance.now() - start < 3000);
});
