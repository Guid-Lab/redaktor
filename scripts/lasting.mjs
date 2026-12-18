// Słowo o trwałości stanu: „Sklep jest tymczasowo zamknięty.” i „Sklep jest zamknięty.”
// Bez „tymczasowo”, „do odwołania” albo „na stałe” zdanie mówi już coś innego o tym, jak długo stan potrwa.
import { location, sentence } from "./sources.mjs";

const edge = "(?<![\\p{L}\\p{N}])", end = "(?![\\p{L}\\p{N}])";
// Stan na chwilę i stan na stałe. Zamianę jednego na drugi zgłasza PRZECIWIENSTWO.
const kinds = {
  short: new RegExp(edge + "(?:tymczasow\\p{L}*|czasowo|chwilow\\p{L}*|przejściow\\p{L}*|prowizoryczn\\p{L}*|na razie|do odwołania|na czas określony|na czas oznaczony)" + end, "giu"),
  long: new RegExp(edge + "(?:na stałe|trwale|bezterminow\\p{L}*|dożywotni\\p{L}*|na zawsze|na czas nieokreślony|na czas nieoznaczony)" + end, "giu"),
};
// Ten sam czas trwania zapisany przymiotnikiem: „na stałe” i „stała umowa”, „tymczasowo” i „okres przejściowy”.
const related = {
  short: /(?<![\p{L}\p{N}])(?:tymczas|czasow|chwilow|przejściow|okresow|doraźn|prowizory)\p{L}*/iu,
  long: /(?<![\p{L}\p{N}])(?:stał|trwał|bezterminow|dożywotn)\p{L}*/iu,
};
// „Prawo do odwołania” i „do odwołania się” to odwołanie od decyzji, nie czas trwania.
const appeal = /(?:praw\p{L}*|termin\p{L}*|uprawni\p{L}*|podstaw\p{L}*|wniosk\p{L}*|dni|czas|tygodni\p{L}*|miesiąc\p{L}*|możliwoś\p{L}*)\p{Zs}+$/iu;
const appealAfter = /^\p{Zs}+(?:się|od|ze?|do|w|na|przysługuje|należy|wnosi)(?![\p{L}\p{N}])/iu;
// „Obecnie”, „na razie” i „w tej chwili” też mówią, że stan może się zmienić.
const now = /(?<![\p{L}\p{N}])(?:obecnie|aktualnie|teraz|w tej chwili|w chwili obecnej|chwilowo|do czasu|dopóki|póki co)(?![\p{L}\p{N}])/iu;
const filler = /^(?:jest|są|był\p{L}*|będ\p{L}*|został\p{L}*|zostan\p{L}*|się|nie|oraz|lub|albo|który|która|które|przez|jako|tylko)$/u;

function marks(text, kind) {
  return [...text.matchAll(kinds[kind])].filter((m) => kind === "long" || !/^do odwołania$/iu.test(m[0])
    || !(appeal.test(text.slice(0, m.index)) || appealAfter.test(text.slice(m.index + m[0].length))));
}
const words = (text) => (text.toLowerCase().match(/\p{L}{3,}/gu) ?? []).filter((x) => !filler.test(x)).map((x) => x.slice(0, 5));

function read(text) {
  return [...text.matchAll(sentence)].map((m) => {
    const lead = m[0].match(/^\s*/u)[0].length, body = m[0].slice(lead).trimEnd();
    const found = Object.fromEntries(Object.keys(kinds).map((k) => [k, marks(body, k)]));
    let bare = body;
    for (const k of Object.keys(kinds)) for (const x of found[k]) bare = bare.replace(x[0], " ");
    const end = /[.!?]/u.test(text[m.index + m[0].length] ?? "") ? 1 : 0;
    return { at: m.index + lead, size: body.length + end, body, found, now: now.test(bare), words: words(bare) };
  }).filter((x) => x.body);
}

// Ile wyrazów zdania „x” powtarza zdanie „y”.
function share(x, y) {
  const pool = [...y.words];
  let n = 0;
  for (const w of x.words) {
    const i = pool.indexOf(w);
    if (i >= 0) { n++; pool.splice(i, 1); }
  }
  return n;
}

export function compareLasting(rows, changes) {
  const texts = rows.map((lines) => lines.join("\n"));
  if (texts[0] === texts[1]) return;
  const both = texts.map(read);
  const count = (n, kind) => both[n].reduce((s, x) => s + x.found[kind].length, 0);
  for (const n of [0, 1]) {
    for (const kind of Object.keys(kinds)) {
      if (count(n, kind) <= count(1 - n, kind)) continue;
      for (const x of both[n]) {
        if (!x.found[kind].length || !x.words.length) continue;
        let best, score = 0;
        for (const y of both[1 - n]) {
          const s = share(x, y);
          if (s > score) [best, score] = [y, s];
        }
        // Odpowiednik musi powtarzać większość wyrazów i nie mówić nic o czasie trwania.
        if (!best || !score || score * 3 < Math.max(x.words.length, best.words.length) * 2) continue;
        if (Object.values(best.found).some((f) => f.length) || related[kind].test(best.body)) continue;
        if (kind === "short" && best.now) continue;
        const [a, b] = n ? [best, x] : [x, best];
        changes.push({ id: "TRWALOSC", before: location(texts[0], a), after: location(texts[1], b) });
      }
    }
  }
}
