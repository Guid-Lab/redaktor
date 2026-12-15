#!/usr/bin/env node
// lint-pl.mjs: lekki pre-skan polskiego tekstu (zero zależności, Node 20+).
// WYSOKA CZUŁOŚĆ: zwraca KANDYDATÓW do oceny, nie werdykty. Ostateczną decyzję
// (BŁĄD / WARIANT / STYL / fałszywy alarm) podejmuje redaktor, czytając references/.
// Użycie: node lint-pl.mjs <plik> | node lint-pl.mjs --text "..."
//         [--genre doc|ui|legal|science] [--mode redakcja|korekta|audyt] [--json]
// Import: import { lint, GENRES } from "./lint-pl.mjs"; lint(text, genre, mode) zwraca
// ten sam obiekt co --json.
import { documentHits } from "./document.mjs";
import { maskCode, proseLines, protectQuotes, sentencesOf } from "./prose.mjs";
import { controlHits, unicodeHits, visible } from "./unicode.mjs";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Granice słów: JS \b zna tylko ASCII, więc polskie litery na brzegu psują dopasowanie.
const B0 = "(?<![\\p{L}\\p{N}_])";
const B1 = "(?![\\p{L}\\p{N}_])";
const L = "\\p{L}";
const re = (src, flags = "gu") => new RegExp(src, flags);
const word = (src, flags = "giu") => re(`${B0}(?:${src})${B1}`, flags);

// Gatunek steruje progami i pomijanymi klasami (rejestr wygrywa z anty-AI, patrz rejestr.md).
export const GENRES = {
  doc: { maxLen: 25, ktoryThreshold: 2, skip: [] },
  ui: { maxLen: 12, ktoryThreshold: 1, skip: [] },
  legal: {
    maxLen: 40, ktoryThreshold: 4,
    skip: ["PERYFRAZA-analityczna", "OTWARCIE/ZAMKNIECIE-AI", "PRZYMIOTNIK-wata", "KONTRAST-binarny"],
  },
  science: { maxLen: 30, ktoryThreshold: 3, skip: ["OTWARCIE/ZAMKNIECIE-AI", "PERYFRAZA-analityczna"] },
};

// Krótkie listy przykładów ograniczają liczbę fałszywych alarmów.
// Przed „który” sprawdzamy tylko wybrane rzeczowniki, żeby nie zgłaszać
// np. „do którego” czy „i który”.
const noun = "dokument|raport|projekt|plik|tekst|list|człowiek|osoba|osoby|firma|firmy|umowa|umowę|książka|książkę|pytanie|zdanie|miejsce|dane|ludzie";
const resident = "(?:warszawi|krakowi|poznani|wrocławi|gdańszcz|łodzi|zgierz|lublini)an";
const brand = "(?:ford|fiat|volkswagen|mercedes|nissan|peugeot)(?:a|em|y|ów|ami|ach)?"
  + "|opel|opl(?:a|em|e|i|u|ami|ach)|(?:toyot|skod|hond|mazd)(?:a|ę|y|ą|ami|ach)";
const place = "plac(?:u|em)?|park(?:u|iem)?|most(?:u|em)?|alej[aięą]|bulwar(?:u|em)?|pomnik(?:a|iem|u)?|osiedl[eau]";

// wzorce leksykalne/typograficzne: [regex, id, klasa]; każde trafienie w linii to osobny kandydat
const PAT = [
  [word("wziąść|poszłem|włanczać|przekonywujący|za wyjątkiem|w każdym bądź razie|w cudzysłowiu|na dworzu"), "NORMA", "SPRAWDŹ"],
  [word("myślę +że|sądzę +że|uważam +że|wiem +że"), "PRZECINEK-ZE", "SPRAWDŹ"],
  [word(`tą +${L}+ę`), "BIERNIK-TE", "SPRAWDŹ"],
  [word(`(?:${noun}) +któr(?:y|a|e|ą|zy|ego|ej|emu|ym|ych|ymi)`), "PRZECINEK-KTORY", "SPRAWDŹ"],
  [word(`${resident}(?:in(?:a|em|owi|ie)?|ie|om|ami|ach|ka|ki|kę|ką|ek|kom|kami|kach)?`, "gu"), "RJP-MIESZKANIEC", "SPRAWDŹ"],
  [word(brand, "gu"), "RJP-MARKA", "SPRAWDŹ"],
  [word("(?<=, )czyby(?:m|ś|śmy|ście)?"), "RJP-CZY-BY", "SPRAWDŹ"],
  [word(`(?:${place})(?= +\\p{Lu}\\p{Ll})`, "gu"), "RJP-OBIEKT", "SPRAWDŹ"],
  [re("—"), "EM-DASH", "TYPO"],
  [re("\\s–\\s|[^\\d\\s]–[^\\d\\s]"), "EN-DASH-jako-mysl", "TYPO"],
  [re('[“"]'), "CUDZYSLOW-ang", "TYPO"],
  [re("„"), "NIEDOMKNIETY-CUDZYSLOW", "SPRAWDŹ"],
  [re("  +"), "PODWOJNA-SPACJA", "TYPO"],
  [word(`w oparciu o|na dzień dzisiejszy|na chwilę obecną|w chwili obecnej|z uwagi na fakt|pomimo faktu|celem(?= ${L}+nia)|posiada${L}*|dedykowan${L}+|adresować|zaadresować|dostarczać wartość|na koniec dnia|w kontekście|na poziomie`), "KALKA/wata", "STYL"],
  [word(`warto (zauważyć|podkreślić)|należy (zauważyć|podkreślić)|kluczow${L}+ (element|rol)${L}*|w dzisiejszym|w dobie|w erze|nie ulega wątpliwości|podsumowując|reasumując|w tym artykule`), "OTWARCIE/ZAMKNIECIE-AI", "STYL"],
  [word(`kompleksow${L}+|holistyczn${L}+|synergiczn${L}+|rewolucyjn${L}+|innowacyjn${L}+|wszechstronn${L}+|nowoczesn${L}+|przełomow${L}+`), "PRZYMIOTNIK-wata", "STYL"],
  [word(`rewolucjoniz${L}+|zmiana reguł gry|tajn${L}+ broń|supermoc${L}*|wynieść na wyższy poziom|wystrzelić w górę|głębokie zanurzenie|metryki próżności|na światowym poziomie|najnowocześniejsz${L}+`), "HYPE/marketing-slop", "STYL"],
  [word(`A (co by było, )?gdyby|czy zastanawiał${L}+ się kiedyś`), "PYTANIE-retoryczne", "STYL"],
  [re("[→⇒➔]|(^|\\s)->(\\s|$)"), "STRZALKA-w-tekscie", "STYL"],
  [word(`dokonać|przeprowadz${L}+|podjąć decyzj${L}*|udzielić|ulec ${L}+|składać (podpis|wniosek)`), "PERYFRAZA-analityczna", "STYL"],
  [re(`^\\s*Oto${B1}|${B0}(?:mam nadzieję, że to pomoże|świetne pytanie|masz (całkowitą )?rację)${B1}`, "giu"), "ARTEFAKT-asystenta", "STYL"],
  [re(`${B0}to nie ${L}+,? to\\s|${B0}nie tylko${B1}.*${B0}ale${B1}`, "giu"), "KONTRAST-binarny", "STYL"],
  [word(`pod kątem|co przekłada się na|dlaczego warto|upewnij się, że|świadczy o`), "MANIERA-bielika", "STYL"],
  [word(`okres czasu|cofać się do tyłu|w pełni kompletn${L}*|najbardziej optymaln${L}*|potencjalna możliwość|w miesiącu ${L}+u`), "PLEONAZM", "STYL"],
];

const TITLE_WORD = re(`${B0}[A-ZŁŚŻŹĆĄĘÓŃ][a-ząćęłńóśźż]+${B1}`, "gu");
const KTORY = re(`${B0}któr[a-ząćęłńóśźż]+${B1}`, "giu");

const modes = ["redakcja", "korekta", "audyt"];
const preferences = new Set(["EM-DASH", "EN-DASH-jako-mysl", "CUDZYSLOW-ang"]);

export function lint(text, genre = "doc", mode = "redakcja") {
  if (!modes.includes(mode)) throw new Error("Nieznany tryb. Dozwolone: " + modes.join(", "));
  const g = Object.hasOwn(GENRES, genre) && GENRES[genre];
  if (!g) throw new Error(`Nieznany gatunek "${genre}". Dozwolone: ${Object.keys(GENRES).join(", ")}`);
  const hits = [];
  const original = text.split(/\r?\n/);
  const columns = new Map();
  function push(i, offset, id, cls, frag, details) {
    if (mode === "korekta" && cls === "STYL") return;
    if (mode !== "redakcja" && preferences.has(id)) return;
    if (!columns.has(i)) {
      const row = original[i];
      let map = null;
      if (/[\u{10000}-\u{10FFFF}]/u.test(row)) {
        map = new Uint32Array(row.length + 1);
        let col = 1, pos = 0;
        for (const ch of row) { map[pos] = col++; pos += ch.length; }
      }
      columns.set(i, map);
    }
    const column = columns.get(i)?.[offset] ?? offset + 1;
    hits.push({ line: i + 1, column, id, cls, frag: [...frag.slice(0, 160)].slice(0, 80).join(""), ...details });
  }
  const outsideCode = maskCode(original, (i, at, mark) => push(i, at, "NIEDOMKNIETY-KOD", "SPRAWDŹ", mark));
  const lines = proseLines(outsideCode);
  const plainLines = protectQuotes(lines);
  if (mode !== "korekta") {
    documentHits(plainLines, genre, (i, at, id, frag, details) => push(i, at, id, "STYL", frag, details));
  }
  plainLines.forEach((plain, i) => {
    const emit = (at, id, frag, details) => push(i, at, id, "SPRAWDŹ", frag, details);
    controlHits(outsideCode[i], emit, i === 0);
    unicodeHits(plain, emit, genre);
    const normalized = plain.replace(/\p{Zs}/gu, " ");
    for (const [rx, id, cls] of PAT) {
      if (g.skip.includes(id)) continue;
      for (const m of normalized.matchAll(rx)) {
        if (m[0].includes("\uFFFC")) continue;
        push(i, m.index, id, cls, original[i].slice(m.index, m.index + m[0].length));
      }
    }
    if (/^#{1,6}\s/.test(plain) && (plain.match(TITLE_WORD) || []).length >= 2)
      push(i, 0, "TITLE-CASE-naglowek", "STYL", original[i].trim());
  });

  const prose = lines.join("\n").replace(/\uFFFC/g, " ");
  const sentences = sentencesOf(prose);
  let words = 0, ktory = 0, row = 0, rowStart = 0;
  for (const { start, end } of sentences) {
    const s = prose.slice(start, end);
    const w = (s.match(/\p{L}[\p{L}\p{M}]*/gu) || []).length;
    words += w;
    ktory += (s.match(KTORY) || []).length;
    if (w <= g.maxLen) continue;
    const at = start + s.search(/\S/u);
    while (at > rowStart + lines[row].length) rowStart += lines[row++].length + 1;
    push(row, at - rowStart, "ZDANIE-za-dlugie(" + w + "w)", "STYL", s.trim().replace(/\s+/g, " "));
  }
  hits.sort((a, b) => a.line - b.line || a.column - b.column);
  const bold = (prose.match(/\*\*[^*]+\*\*/g) || []).length;

  // akapity: rozrzut długości (współczynnik zmienności = odchylenie / średnia).
  // Akapit = blok między pustymi liniami; pomijamy nagłówki, listy, tabele i bloki < 3 słów.
  // TYLKO INFORMACJA, bez flagi: w teście na parze tekstów (2026-10-12) tekst ludzki miał
  // CV niższe niż wygenerowany, więc nie ma progu, który by je rozdzielał. Ocenia redaktor
  // według anty-ai.md, pkt 7b; w instrukcjach, FAQ i prostym języku równe akapity są normą.
  const lengths = prose.split(/\r?\n\s*\r?\n/)
    .map(p => p.trim())
    .filter(p => p && !/^(#{1,6}\s|[-*+]\s|\d+[.)]\s|\|)/.test(p))
    .map(p => (p.match(/\p{L}[\p{L}\p{M}]*/gu) || []).length)
    .filter(n => n >= 3);
  let paragraphs = null;
  if (lengths.length >= 5) {
    const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    const sd = Math.sqrt(lengths.reduce((a, b) => a + (b - mean) ** 2, 0) / lengths.length);
    paragraphs = { count: lengths.length, lengths, mean, cv: sd / mean };
  }
  const ktoryPer100 = words ? (ktory / words) * 100 : 0;
  const byClass = hits.reduce((a, h) => ((a[h.cls] = (a[h.cls] || 0) + 1), a), {});

  return {
    genre,
    mode,
    hits,
    metrics: { sentences: sentences.length, words, ktoryPer100, ktoryThreshold: g.ktoryThreshold, bold, paragraphs },
    byClass,
  };
}

export function report(r) {
  const out = [];
  const m = r.metrics;
  out.push("# lint-pl (" + r.genre + ", " + r.mode + "): kandydaci: " + r.hits.length + ", zdania: " + m.sentences + ", słowa: " + m.words);
  for (const h of r.hits) {
    const detail = h.previousLine ? " (wcześniej w wierszu " + h.previousLine + (h.previousForm ? ", „" + h.previousForm + "”" : "") + ")" :
      h.scripts ? " (" + h.scripts.join(", ") + ", " + h.codePoint + ")" : "";
    out.push(h.line + ":" + h.column + "  [" + h.cls + "] " + h.id + detail + ": „" + visible(h.frag) + "”");
  }
  out.push("---");
  out.push(`metryki: "który" ${m.ktoryPer100.toFixed(1)}/100 (próg ${m.ktoryThreshold}), pogrubień ${m.bold}`);
  if (m.paragraphs)
    out.push(`akapity: ${m.paragraphs.count}, długości w słowach: ${m.paragraphs.lengths.join(" ")}; średnio ${m.paragraphs.mean.toFixed(0)}, rozrzut CV ${m.paragraphs.cv.toFixed(2)} (informacyjnie, bez progu)`);
  out.push("klasy: " + JSON.stringify(r.byClass));
  out.push("UWAGA: to kandydaci, nie werdykty. Oceń każdy wg references/ (BŁĄD/WARIANT/STYL/fałszywy alarm).");
  return out.join("\n");
}

export function readText(path) {
  const data = readFileSync(path);
  const bom = data.length >= 2 ? data.readUInt16BE() : 0;
  if (bom === 0xFFFE || bom === 0xFEFF) {
    return new TextDecoder(bom === 0xFFFE ? "utf-16le" : "utf-16be", { fatal: true }).decode(data);
  }
  if (data.includes(0)) throw new Error("Plik zawiera bajty NUL. Użyj UTF-8 lub UTF-16 ze znacznikiem BOM.");
  return data.toString("utf8");
}

function main(argv) {
  const fail = msg => { console.error(msg); process.exit(1); };
  let text, genre = "doc", mode = "redakcja", json = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      console.log([
        "Użycie: node scripts/lint-pl.mjs (plik | --text TEKST) [opcje]",
        "  --text=TEKST                    Także dla tekstu zaczynającego się od --.",
        "  --mode redakcja|korekta|audyt    Domyślnie redakcja.",
        "  --genre doc|ui|legal|science    Domyślnie doc.",
        "  --json                          Wynik do dalszego przetwarzania.",
        "Korekta pomija styl. Korekta i audyt pomijają preferencje pauz i cudzysłowów.",
        "Program nie zmienia tekstu. Wynik wymaga oceny w kontekście.",
      ].join("\n"));
      return;
    }
    if (arg === "--json") { json = true; continue; }
    if (arg === "--genre" || arg === "--mode" || arg === "--text") {
      const next = argv[i + 1];
      if (!next?.trim() || next.startsWith("--") || next === "-h") fail("Brak wartości " + arg);
      if (arg === "--mode") { mode = argv[++i]; continue; }
      if (arg === "--genre") { genre = argv[++i]; continue; }
    } else if (arg.startsWith("--") && !arg.startsWith("--text=")) fail("Nieznana opcja " + arg);
    if (text !== undefined) fail("Podaj tylko jedno źródło tekstu.");
    if (arg === "--text") text = argv[++i];
    else if (arg.startsWith("--text=")) text = arg.slice("--text=".length);
    else {
      try { text = readText(arg); }
      catch (e) { fail("Nie mogę odczytać " + arg + ". " + e.message); }
    }
    if (!text.trim()) fail("Podaj niepusty tekst.");
  }
  if (text === undefined) fail("Podaj plik albo --text.");
  let r;
  try { r = lint(text, genre, mode); }
  catch (e) { console.error(e.message); process.exit(1); }
  console.log(json ? JSON.stringify(r) : report(r));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main(process.argv.slice(2));
