// Czynność na czyjś wniosek: „Komisja, na prośbę prezesa, podpisała umowę.”
// Bez „na prośbę prezesa” zdanie nie mówi już, kto o czynność zabiegał. Gdy prezes staje się
// wykonawcą („Prezes podpisał umowę”) albo dochodzi „przez prezesa”, zmienia się też, kto działa.
// Tak samo czytamy działanie w czyimś imieniu: „W imieniu gminy wójt podpisał umowę.”
import { location, sentence } from "./sources.mjs";

const kinds = [
  {
    id: "WNIOSEK",
    // „Na wniosek”, „na uzasadniony wniosek”, „na pisemną prośbę”, „na żądanie”, „na polecenie”, „na zlecenie”.
    marker: /(?<![\p{L}\p{N}])na\p{Zs}+(?:\p{L}+\p{Zs}+)?(?:wniosek|wnioski|prośbę|prośby|żądanie|wezwanie|polecenie|zlecenie)(?![\p{L}\p{N}])(?:\p{Zs}+(\p{L}+))?/giu,
    // „Odpowiedź na wniosek”, „czekać na wezwanie”, „wideo na żądanie”, „umowa na zlecenie” nie wskazują wnioskodawcy.
    reply: /(?:odpowi|reag|czek|oczek|zgodz|przysta|wpły|wpłyn|skarg|zażal|odwoł|wide|video|film|usług|umow|prac)\p{L}*\p{Zs}+$/iu,
    // Ta sama treść innymi słowami: „jeśli uczeń o to wystąpi”, „uczeń musi złożyć wniosek”, „zażąda”, „poprosi”.
    asked: /(?:wnios|wniesi|wnosi|prośb|prosi|prosz|żąd|wezw|wzyw|polec|zlec|wystąp|występ|zgłos|zgłasz|inicjatyw)/iu,
  },
  {
    id: "REPREZENTACJA",
    // „W imieniu gminy”, „w swoim imieniu”, „z upoważnienia zarządu”, „z ramienia spółki”, „w zastępstwie prezesa”.
    marker: /(?<![\p{L}\p{N}])(?:w\p{Zs}+(?:\p{L}+\p{Zs}+)?imieniu|z\p{Zs}+upoważnienia|z\p{Zs}+ramienia|z\p{Zs}+pełnomocnictwa|w\p{Zs}+zastępstwie)(?![\p{L}\p{N}])(?:\p{Zs}+(\p{L}+))?/giu,
    reply: null,
    // „Wójt reprezentuje gminę”, „pełnomocnik gminy”, „zastępca prezesa”.
    asked: /(?:imieni|upoważn|ramieni|pełnomoc|reprezent|zastęp)/iu,
  },
];
// Wyraz po „wniosek” nie jest wnioskodawcą: „na wniosek o zwrot”, „na wniosek złożony w terminie”.
const notParty = /^(?:o|w|we|z|ze|do|od|na|po|przez|dla|lub|albo|oraz|i|a|się|złożon\p{L}*|wniesion\p{L}*|zgłoszon\p{L}*|przesłan\p{L}*|skierowan\p{L}*|któr\p{L}*|jest|są|był\p{L}*|został\p{L}*|własn\p{L}*)$/iu;
const filler = /^(?:jest|są|był\p{L}*|będ\p{L}*|został\p{L}*|zostan\p{L}*|się|nie|oraz|lub|albo|który|która|które|przez|jako|tylko|może|mogą|musi|muszą)$/u;
const stem = (x) => x.toLowerCase().slice(0, 5);
const words = (text) => (text.toLowerCase().match(/\p{L}{3,}/gu) ?? []).filter((x) => !filler.test(x)).map(stem);

function marks(body, kind) {
  return [...body.matchAll(kind.marker)].filter((m) => !kind.reply?.test(body.slice(0, m.index)))
    .map((m) => ({ text: m[0], party: m[1] && !notParty.test(m[1]) && m[1].length >= 3 ? stem(m[1]) : null }));
}

function read(text, kind) {
  return [...text.matchAll(sentence)].map((m) => {
    const lead = m[0].match(/^\s*/u)[0].length, body = m[0].slice(lead).trimEnd();
    const found = marks(body, kind);
    let bare = body;
    for (const x of found) bare = bare.replace(x.text, " ");
    const end = /[.!?]/u.test(text[m.index + m[0].length] ?? "") ? 1 : 0;
    const list = words(bare), bag = new Map();
    for (const w of list) bag.set(w, (bag.get(w) ?? 0) + 1);
    return { at: m.index + lead, size: body.length + end, body, found, asked: kind.asked.test(bare), words: list, bag };
  }).filter((x) => x.body);
}

function share(x, y) {
  let n = 0;
  for (const [w, k] of x.bag) n += Math.min(k, y.bag.get(w) ?? 0);
  return n;
}

// Sygnał o tym samym zdaniu już opisuje zmianę ról: „Prezes podpisał umowę” daje PODMIOT.
const roles = new Set(["PODMIOT", "ZAMIANA", "STRONA", "WNIOSKODAWCA", "ROLE"]);
const covered = (changes, before, any) => changes.some((c) => (any || roles.has(c.id)) && c.before?.line === before.line
  && c.before.column < before.column + before.frag.length && before.column < c.before.column + (c.before.frag?.length ?? 0));

// Ten sam zapis, inna strona: „na wniosek rady” → „na wniosek zarządu”, „w imieniu gminy” → „w imieniu powiatu”.
// Strona przeniesiona w inne miejsce zdania („na wniosek pana Kowalskiego” → „na wniosek Kowalskiego”) nie jest zmianą.
const swapped = (x, y) => x.found.length === 1 && y.found.length === 1 && x.found[0].party && y.found[0].party
  && x.found[0].party !== y.found[0].party && !y.words.includes(x.found[0].party) && !x.words.includes(y.found[0].party);

function compareKind(texts, changes, kind, swaps) {
  const both = texts.map((text) => read(text, kind));
  const total = both.map((list) => list.reduce((s, x) => s + x.found.length, 0));
  // Zdanie bez zmian zostaje w drugiej wersji razem ze swoim wnioskiem.
  const same = both.map((list) => new Set(list.map((x) => x.body)));
  for (const n of [0, 1]) {
    for (const x of both[n]) {
      if (!x.found.length || !x.words.length || same[1 - n].has(x.body)) continue;
      let best, score = 0;
      for (const y of both[1 - n]) {
        const s = share(x, y);
        if (s > score) [best, score] = [y, s];
      }
      // Odpowiednik musi powtarzać większość wyrazów i nie mówić nic o wniosku ani prośbie.
      if (!best || !score || score * 3 < Math.max(x.words.length, best.words.length) * 2) continue;
      const swap = !n && swapped(x, best);
      if (!swap && (best.found.length || best.asked)) continue;
      // Wnioskodawca został wykonawcą albo dopisano „przez” niego czynność.
      const actor = x.found.some((f) => f.party && !x.words.includes(f.party) && best.words.includes(f.party));
      // Wniosek zniknął z całego tekstu, a nie tylko przeszedł do innego zdania.
      if (!swap && !actor && total[n] <= total[1 - n]) continue;
      const [a, b] = n ? [best, x] : [x, best];
      const before = location(texts[0], a), after = location(texts[1], b);
      if (swap) swaps.push({ id: kind.id, before, after });
      else if (!covered(changes, before)) changes.push({ id: kind.id, before, after });
    }
  }
}

// Zwraca zmiany samej strony. Dodaje je addSwaps po wszystkich porównaniach, bo zwykle
// opisuje je już STRONA, KONTEKST-ZDARZENIA albo PODMIOT.
export function compareRequests(rows, changes) {
  const texts = rows.map((lines) => lines.join("\n")), swaps = [];
  if (texts[0] === texts[1]) return swaps;
  for (const kind of kinds) compareKind(texts, changes, kind, swaps);
  return swaps;
}

export function addSwaps(swaps, changes, redundant) {
  const kept = changes.filter((c) => !redundant.has(c));
  for (const c of swaps) if (!covered(kept, c.before, true)) changes.push(c);
}
