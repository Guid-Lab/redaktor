import { test } from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";
import { compileGlossary } from "./glossary.mjs";
import { clock } from "./cpu-clock.mjs";

const found = (text, id, mode = "redakcja", options) =>
  lint(text, "doc", mode, options).hits.filter(h => h.id === id).map(h => [h.line, h.column, h.frag]);
const phrases = (text, ...rest) => found(text, "ARTEFAKT-asystenta", ...rest);
const marks = (text, ...rest) => found(text, "ZNACZNIK-CZATU", ...rest);

for (const [text, frag = text.replace(/[.!?:]$/u, "")] of [
  ["Oto poprawiona wersja:"], ["Oto w pełni poprawiona wersja."], ["Oto nowa wersja."], ["Oto krótkie podsumowanie:"],
  ["Oto Twój tekst."], ["Oto Państwa krótki list."], ["Oto propozycja."], ["Oto kilka propozycji."], ["Oto trzy różne warianty."],
  ["Oto 5 pomysłów."], ["Oto trzy zupełnie nowe pomysły."], ["Oto najważniejsze zmiany:"], ["Oto, co zmieniłem:"], ["Oto co poprawiłam:"],
  ["Poniżej znajdziesz poprawioną wersję."], ["Poniżej przedstawiam w pełni gotowy tekst."], ["Poniżej podaję przykładową propozycję."], ["Świetne pytanie!"], ["To bardzo dobre pytanie."], ["Masz rację."],
  ["Masz całkowitą rację, poprawiam.", "Masz całkowitą rację"], ["Tak, masz rację!"],
  ["Mam nadzieję, że to pomoże!"], ["Mam nadzieję, że te wskazówki okażą się pomocne."], ["Mam nadzieję, że tekst się przyda."],
  ["Daj znać, jeśli chcesz krótszą wersję.", "Daj znać, jeśli chcesz"], ["Daj mi znać, czy mam to skrócić.", "Daj mi znać, czy mam"],
  ["Jeśli chcesz, mogę też przygotować tabelę.", "Jeśli chcesz, mogę też przygotować"],
  ["Jeżeli potrzebujesz innego tonu, chętnie mogę przerobić list.", "Jeżeli potrzebujesz innego tonu, chętnie mogę przerobić"],
  ["Czy chciałabyś, żebym to skrócił?", "Czy chciałabyś, żebym"], ["Czy chcesz, abym dodał tytuł?", "Czy chcesz, abym"],
  ["Czy mogę w czymś jeszcze pomóc?"], ["W czym jeszcze mogę Ci pomóc?"],
  ["Jako model językowy nie mam opinii.", "Jako model językowy nie mam"], ["Jako asystent AI, nie mogę tego ocenić.", "Jako asystent AI, nie mogę"],
  ["Moja wiedza kończy się na czerwcu 2024 r.", "Moja wiedza kończy się na czerwcu 2024"],
  ["Nie mam dostępu do aktualnych danych."],
]) test("zwrot asystenta: " + text, () => {
  assert.deepEqual(phrases(text), [[1, 1, frag]]);
});

for (const text of [
  "Oto ona.", "Oto cztery poziomy ryzyka.", "Oto kilka przykładów:", "Oto przykład wyników programu.", "Oto jest list do sąsiada.",
  "Oto co spostrzegł.", "A oto wersja z 1920 roku.", "Kotoś poprawiona wersja.", "Masz rację, że umowa wygasła.", "Uważam, że masz rację.",
  "— Masz rację. Idziemy.", "– Świetne pytanie! Dziękuję.", "„Oto poprawiona wersja”", "`Oto poprawiona wersja`", "> Oto poprawiona wersja",
  "Daj nam znać, jeśli chcesz odwołać wizytę.", "Daj znać, gdy dojedziesz.", "Jeśli chcesz, mogę przyjść.", "Czy chcesz otrzymać fakturę?",
  "Mam nadzieję, że zdążymy.", "Mam nadzieję. Że to pomoże, wiemy.", "Moja wiedza obejmuje prawo pracy.", "Pracuję jako model.",
  "Oczywiście umowa obowiązuje.", "Umowa obowiązuje.\n\nJasne! Tak.", "# Oferta\n\nOczywiście! Tak.", "— Jasne! Idę.", "— Czy chcesz, żebym ci pomógł?", "– Mam nadzieję, że to pomoże.",
]) test("zwykłe zdanie: " + text, () => assert.deepEqual(phrases(text), []));

test("odpowiedź na początku pliku", () => {
  assert.deepEqual(phrases("Jasne! Poniżej tekst."), [[1, 1, "Jasne!"]]);
  assert.deepEqual(phrases("\n**Oczywiście!** Poniżej tekst."), [[2, 3, "Oczywiście!"]]);
  assert.deepEqual(phrases("Pewnie! Oto poprawiona wersja:"), [[1, 1, "Pewnie! Oto poprawiona wersja"]]);
  assert.deepEqual(phrases("👍\n\nJasne! Tekst."), [[3, 1, "Jasne!"]]);
  assert.deepEqual(phrases("---\n\nZ przyjemnością! Tekst."), [[3, 1, "Z przyjemnością!"]]);
});

test("pozycja zwrotu w zdaniu, liście i po złamaniu wiersza", () => {
  assert.deepEqual(phrases("Umowa wygasła. Oto poprawiona wersja."), [[1, 16, "Oto poprawiona wersja"]]);
  assert.deepEqual(phrases("Umowa.\n- Masz rację."), [[2, 3, "Masz rację"]]);
  assert.deepEqual(phrases("Umowa.\n\nDaj znać, jeśli\nchcesz zmian."), [[3, 1, "Daj znać, jeśli chcesz"]]);
  assert.deepEqual(phrases("Umowa.\n\nOto\npoprawiona wersja."), [[3, 1, "Oto poprawiona wersja"]]);
  assert.deepEqual(phrases("Oto\u00A0poprawiona wersja").length, 1);
  assert.deepEqual(phrases("Daj znać, jeśli chcesz zmian.\nMam nadzieję, że to pomoże.").map(h => h.slice(0, 2)), [[1, 1], [2, 1]]);
  assert.deepEqual(phrases("Oto **poprawiona** wersja"), [[1, 1, "Oto **poprawiona** wersja"]]);
  assert.deepEqual(phrases("😀 Oto poprawiona wersja"), [[1, 3, "Oto poprawiona wersja"]]);
  assert.deepEqual(phrases("Daj znać, jeśli\n\nchcesz zmian."), []);
  assert.deepEqual(phrases("Mam nadzieję, że to pomoże. Daj znać, jeśli chcesz zmian.").map(h => h[1]), [1, 29]);
});

test("tryby i słownik", () => {
  assert.equal(phrases("Oto poprawiona wersja", "audyt").length, 1);
  assert.deepEqual(phrases("Oto poprawiona wersja", "korekta"), []);
  const glossary = compileGlossary([{ term: "Oto poprawiona wersja" }]);
  assert.deepEqual(phrases("Oto poprawiona wersja", "redakcja", { glossary }), []);
});

for (const [text, column, frag] of [
  ["Zysk wzrósł. :contentReference[oaicite:1]{index=1}", 14, ":contentReference[oaicite:1]{index=1}"],
  ["Zysk [oaicite:3] wzrósł.", 6, "[oaicite:3]"],
  ["Zysk wzrósł [oai_citation:0‡a.pl](https://a.pl).", 13, "[oai_citation:0‡a.pl]"],
  ["Zysk wzrósł. citeturn0search0turn1news2", 14, "citeturn0search0turn1news2"],
  ["Zysk wzrósł. \uE200cite\uE202turn0search1\uE201", 14, "\uE200cite\uE202turn0search1\uE201"],
  ["iturn0image0 Zysk", 1, "iturn0image0"], ["turn1file0", 1, "turn1file0"],
  ['Zysk ({"attribution":{"attributableIndex":"3-1"}})', 6, '({"attribution":{"attributableIndex":"3-1"}})'],
  ["Zysk [cite: 2, 6].", 6, "[cite: 2, 6]"], ["[cite_start]Zysk", 1, "[cite_start]"],
  ["Zysk[span_1](end_span)", 5, "[span_1](end_span)"],
  ['<grok-card data-id="1">', 1, '<grok-card data-id="1">'], ["Zysk grok_render_citation_card_json", 6, "grok_render_citation_card_json"],
  ["Zysk 【85†L261-269】", 6, "【85†L261-269】"], ["Zysk [attached_file:1]", 6, "[attached_file:1]"],
  [':::writing{variant="email"}', 1, ':::writing{variant="email"}'],
  ["![x](https://ppl-ai-file-upload.s3.amazonaws.com/a)", 14, "ppl-ai-file-upload"],
  ["https://a.pl/?utm_source=chatgpt.com&b=1", 15, "utm_source=chatgpt.com"], ["[1](https://a.pl?utm_source=openai)", 18, "utm_source=openai"],
  ["https://a.pl?utm_source=copilot.com", 14, "utm_source=copilot.com"], ["https://a.pl?referrer=grok.com", 14, "referrer=grok.com"],
]) test("znacznik z czatu: " + text, () => {
  for (const mode of ["redakcja", "korekta", "audyt"]) assert.deepEqual(marks(text, mode), [[1, column, frag]]);
});

for (const text of [
  "`oaicite`", "```\nturn0search0\n```", "return1abc2", "turn 0 search 0", "https://a.pl/?utm_source=openai-blog", "https://a.pl/?utm_source=newsletter",
  "[span_1](opis)", "[cite: Nowak]", "【uwaga】", "Funkcja contentReference działa.", "Grok i ChatGPT to modele.",
]) test("zwykły zapis: " + text, () => assert.deepEqual(marks(text), []));

test("znacznik w cytacie i kilka znaczników w wierszu", () => {
  assert.equal(marks("„Zysk wzrósł turn0search0”").length, 1);
  assert.deepEqual(marks("[span_1](start_span)Zysk[span_1](end_span)").map(h => h[1]), [1, 25]);
});

test("długi tekst ze zwrotami i znacznikami", () => {
  for (const part of ["Masz rację ", "Daj znać, jeśli ", "Oto kilka ", "oto  ", "turn0search0", "[cite: 1", "Mam nadzieję, że to ", "**", "turn1"]) {
    const text = part.repeat(40000), start = clock();
    lint(text);
    assert.ok(clock() - start < 15000, part);
  }
});
