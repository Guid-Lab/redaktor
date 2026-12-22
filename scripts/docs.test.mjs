import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { audit } from "./audit-pl.mjs";
import { compileGlossary } from "./glossary.mjs";
import { lint } from "./lint-pl.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const pages = Object.fromEntries(readdirSync(new URL("../docs/", import.meta.url))
  .filter((name) => name.endsWith(".md")).map((name) => [name, read(`../docs/${name}`)]));
const glossary = compileGlossary(JSON.parse(read("../references/slownik-przyklad.json")));

// Napisy wielkimi literami, które nie są sygnałami: klasy, jednostki, cyfry rzymskie, kody i nazwy robocze.
const other = new Set(`TYPO SPRAWDŹ STYL GB GB/s MB MB/s TB II III IV VI VII VIII IX XI XII XXX ENOENT NFD
  CZESTOTLIWOSC DOKUMENT KALENDARZ ROK`.split(/\s+/u));
const codeSignals = () => {
  const found = new Set();
  for (const name of readdirSync(new URL("./", import.meta.url))) {
    // plain.mjs zapisuje wielkimi literami robocze słowa, a nie nazwy sygnałów.
    if (!name.endsWith(".mjs") || name.endsWith(".test.mjs") || name === "plain.mjs") continue;
    const source = read(name).replace(/^\s*\/\/.*$/gmu, "");
    for (const m of source.matchAll(/["'`](\p{Lu}{2,}(?:[-/]\p{L}+)*)(?=["'`(])|(?<=[{,]\s*)(\p{Lu}{2,})(?=\s*:\s*")/gu)) found.add(m[1] ?? m[2]);
  }
  return [...found].filter((id) => !other.has(id));
};
const index = new Map([...pages["README.md"].matchAll(/^\| `([^`]+)` \| (.+) \|$/gmu)].map((m) => [m[1], m[2]]));

const slug = (heading) => heading.toLowerCase().replace(/[^\p{L}\p{N}_\- ]/gu, "").replaceAll(" ", "-");
const outline = (text) => {
  const list = [];
  let fence = false;
  text.split("\n").forEach((line, at) => {
    if (/^(?:```|~~~)/u.test(line)) fence = !fence;
    const m = fence ? null : line.match(/^(#{1,6}) (.+)$/u);
    if (m) list.push({ level: m[1].length, slug: slug(m[2]), at });
  });
  return list;
};
// Sekcja kończy się przed następnym nagłówkiem tego samego lub wyższego poziomu.
const section = (text, anchor) => {
  if (!anchor) return text;
  const list = outline(text), i = list.findIndex((h) => h.slug === anchor);
  if (i < 0) return null;
  const end = list.slice(i + 1).find((h) => h.level <= list[i].level)?.at;
  return text.split("\n").slice(list[i].at, end).join("\n");
};

// Nazwa jako cały wyraz: `TERMIN` nie wystarczy tam, gdzie opisano tylko `TERMIN-ETAPU`.
const named = (text, id) => new RegExp(`(?<![\\p{L}\\p{N}/-])${id}(?![\\p{L}\\p{N}/-])`, "u").test(text);

test("indeks zawiera każdy sygnał z kodu i żadnego innego", () => {
  const code = codeSignals();
  assert.ok(code.length > 100);
  assert.deepEqual(code.filter((id) => !index.has(id)).sort(), [], "sygnały bez wiersza w docs/README.md");
  assert.deepEqual([...index.keys()].filter((id) => !code.includes(id)), [], "wiersze bez sygnału w kodzie");
  const keys = [...index.keys()], order = (id) => id.toUpperCase();
  assert.deepEqual(keys, [...keys].sort((a, b) => order(a) < order(b) ? -1 : 1), "kolejność alfabetyczna");
});

test("indeks prowadzi do sekcji, które opisują sygnał", () => {
  for (const [id, cell] of index) {
    const links = [...cell.matchAll(/\]\(([\w-]+\.md)(?:#([^)]+))?\)/gu)];
    assert.ok(links.length, id);
    for (const [, page, anchor] of links) {
      const text = pages[page] && section(pages[page], anchor);
      assert.ok(text, `${id}: brak ${page}#${anchor}`);
      assert.ok(named(text, id), `${id}: brak nazwy w ${page}#${anchor ?? ""}`);
    }
  }
});

test("odnośniki między stronami dokumentacji mają cel", () => {
  let count = 0;
  for (const [name, text] of Object.entries(pages)) {
    for (const [, page, anchor] of text.matchAll(/\]\(([\w-]+\.md)?(?:#([^)\s]+))?\)/gu)) {
      if (!page && !anchor) continue;
      count++;
      const target = pages[page ?? name];
      assert.ok(target, `${name} → ${page}`);
      if (anchor) assert.ok(outline(target).some((h) => h.slug === anchor), `${name} → ${page ?? name}#${anchor}`);
    }
  }
  assert.ok(count > 100);
});

const table = (text, header) => text.split(`\n${header}\n`).slice(1).flatMap((part) => {
  const rows = [];
  for (const line of part.split("\n").slice(1)) {
    if (!line.startsWith("|")) break;
    const cells = line.slice(2, -2).split(" | ");
    rows.push(cells.map((cell) => cell.replaceAll("<br>", "\n\n")));
  }
  return rows;
});

const plain = (cell) => cell.replace(/^„(.*)”$/u, "$1");

test("tabele „przed i po” podają wynik zgodny z audytem", () => {
  const rows = Object.values(pages).flatMap((text) => ["Sygnał", "Wynik"].flatMap((name) => table(text, `| Przed | Po | ${name} |`)));
  assert.ok(rows.length >= 45);
  for (const [before, after, result] of rows) {
    const found = audit(plain(before), plain(after)).changes.map((c) => c.id);
    const expected = [...result.matchAll(/`([^`]+)`/gu)].map((m) => m[1]);
    const label = `${before} → ${after}: ${found.join(", ") || "bez sygnału"}`;
    if (expected.length) for (const id of expected) assert.ok(found.includes(id), label);
    else assert.deepEqual(found, [], label);
  }
  const degree = table(pages["porownanie.md"], "| Sygnał | Słowa | Przykład, który daje alarm |");
  assert.ok(degree.length >= 4);
  for (const [id, , sample] of degree) {
    const [before, after] = sample.split(" → ").map(plain);
    assert.ok(audit(before, after).changes.some((c) => c.id === id.slice(1, -1)), sample);
  }
});

const signals = (text, header) => table(text, header).map(([id, ...rest]) => [id.slice(1, -1), ...rest]);

test("przykłady z tabel porównania dają opisany sygnał", () => {
  const rows = Object.values(pages).flatMap((text) => signals(text, "| Sygnał | Przed | Po | Co sprawdzić |"));
  assert.ok(rows.length >= 17);
  for (const [id, before, after] of rows) {
    const found = audit(before, after, { glossary }).changes.map((c) => c.id);
    assert.ok(found.includes(id), `${id}: ${before} → ${after}: ${found.join(", ")}`);
  }
});

test("przykłady z tabel lintera dają opisany sygnał", () => {
  const rows = signals(pages["linter.md"], "| Sygnał | Przykład | Co sprawdzić |");
  assert.ok(rows.length >= 22);
  for (const [id, text] of rows) {
    const ids = (mode) => lint(text, "doc", mode).hits.map((h) => h.id);
    assert.ok(ids("audyt").includes(id), `${id}: ${text}: ${ids("audyt").join(", ")}`);
    assert.ok(!ids("korekta").includes(id), `${id} w trybie korekta: ${text}`);
  }
  const style = section(pages["linter.md"], "sygnały-stylu");
  for (const [id, text] of signals(style, "| Sygnał | Przykład | Co sprawdzić |"))
    assert.ok(lint(text, "doc", "redakcja").hits.some((h) => h.id === id), `${id} w trybie redakcja`);
});

test("progi długości zdania i wyłączenia gatunków zgadzają się z opisem", () => {
  const text = section(pages["linter.md"], "sygnały-stylu");
  const limits = [...text.matchAll(/(\d+)\s+w\s+`(ui|doc|science|legal)`/gu)];
  assert.equal(limits.length, 4);
  const long = (n, genre) => lint(`Dom ${"stoi ".repeat(n - 2)}tu.`, genre, "redakcja").hits.some((h) => h.id.startsWith("ZDANIE-za-dlugie"));
  for (const [, limit, genre] of limits) {
    assert.ok(!long(Number(limit), genre), `${genre}: ${limit}`);
    assert.ok(long(Number(limit) + 1, genre), `${genre}: ${Number(limit) + 1}`);
  }
  const rows = signals(text, "| Sygnał | Przykład | Co sprawdzić |");
  const silent = (genre) => rows.filter(([id, sample]) => !lint(sample, genre, "audyt").hits.some((h) => h.id === id)).map(([id]) => id).sort();
  assert.deepEqual(silent("legal"), ["KONTRAST-binarny", "OTWARCIE/ZAMKNIECIE-AI", "PRZYMIOTNIK-wata"]);
  assert.deepEqual(silent("science"), ["OTWARCIE/ZAMKNIECIE-AI"]);
  assert.deepEqual(silent("ui"), []);
});
