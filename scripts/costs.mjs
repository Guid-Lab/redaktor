// Koszt zapisany opisowo. „Cena obejmuje dostawę” i „za dostawę zapłacisz osobno” to przeciwne warunki,
// a „usługa jest bezpłatna” i „usługa nic nie kosztuje” to ten sam warunek.
import { read } from "./shifts.mjs";
import { changed, key, locate, loose } from "./tense.mjs";

const w = (body) => new RegExp(`(?<!\\p{L})(?:${body})(?!\\p{L})`, "u");
const price = "(?:cen\\p{L}{1,3}|opłat\\p{L}{1,3}|abonamen\\p{L}+|stawk\\p{L}+|kwot\\p{L}{1,3}|koszt\\p{L}{0,4}|czynsz\\p{L}*)";
const outside = [
  w(`(?:do)liczy?\\p{L}*`), w(`dolicz\\p{L}*`), w("(?:płat\\p{L}+|zapłac\\p{L}+|płac\\p{L}+|opłac\\p{L}+|rozlicz\\p{L}+) (?:\\p{L}+ )?(?:osobno|oddzielnie|dodatkowo|odrębnie)"),
  w("(?:osobno|oddzielnie|dodatkowo|odrębnie) (?:\\p{L}+ )?(?:płat\\p{L}+|zapłac\\p{L}+|płac\\p{L}+|opłac\\p{L}+|rozlicz\\p{L}+)"),
  w(`${price} (?:\\p{L}+ )?nie (?:zawiera|obejmuje|uwzględnia)(?:ją)?`), w(`nie (?:jest |są |został\\p{L}* )?wlicz\\p{L}+`),
];
const within = [w(`${price} (?:\\p{L}+ )?(?:zawiera|obejmuje|uwzględnia)(?:ją)?`), w("wlicz(?:on\\p{L}+|am\\p{L}*|on[oy])"), w("(?:jest|są|mieści się|mieszczą się) (?:już )?w cenie")];
const free = [w("(?:bezpłatn|darmow)\\p{L}+"), w("za darmo"), w("gratis"), w("nic (?:\\p{L}+ )?nie (?:kosztuj|płac|zapłac)\\p{L}+"), w("nic (?:się )?nie (?:się )?płaci"), w("nie (?:się )?(?:kosztuj|płac|zapłac)\\p{L}+ (?:za \\p{L}+|nic)"), w("za \\p{L}+ (?:się )?nie (?:się )?(?:płac|zapłac)\\p{L}+")];
const dear = [w("drog(?:i|a|ie|ą|iego|iej|im|ich)"), w("(?:od)?płatn(?:y|a|e|ą|ego|ej|ym|ych|ymi)"), w("za \\p{L}+ (?:trzeba|należy) (?:za)?płacić")];
const noise = /^(?:cen|opła|koszt|zapła|płac|płat|osobn|oddzi|dodat|odręb|należ|trzeb|jest|dolic|wlicz|wlic|zawie|obejm|uwzgl|nic|bezpł|darmo|podan|kwot|gratis|musisz|kosztu)/u;

function state(text) {
  const list = [["osobno", outside], ["w cenie", within], ["darmo", free], ["drogo", dear]];
  for (const [name, rules] of list) for (const rule of rules) { const m = rule.exec(text); if (m) return { name, from: m.index, size: m[0].length }; }
  return null;
}
const against = { osobno: ["w cenie", "darmo"], "w cenie": ["osobno"], darmo: ["drogo", "osobno"], drogo: ["darmo"] };
const hint = /cen[aęyi]|opłat|abonament|stawk|kwot|dolicz|wlicz|płac|płat|darm|gratis|kosztuj|drog/iu;

export function compareCosts(rows, changes, redundant) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.every(x => hint.test(x))) return;
  const all = texts.map(read);
  all.forEach(list => list.forEach((x, n) => { x.place = n; }));
  const sides = [changed(all[0], all[1]), changed(all[1], all[0])].map(list => list.flatMap(row => {
    if (row.words.length > 30) return [];
    const mark = hint.test(row.text) && state(row.text);
    if (!mark) return [];
    let at = 0;
    const words = row.words.map(x => { const from = at; at += x.word.length + 1; return { ...x, from }; }).filter(x => x.from >= mark.from && x.from < mark.from + mark.size);
    // „Kurs nie jest płatny”: przeczenie spoza zwrotu odwraca stan, więc zdanie zostaje bez odczytu.
    if (row.words.some(x => x.word === "nie" && !words.some(y => y.at === x.at))) return [];
    return [{ row, name: mark.name, no: row.words.filter(x => x.word === "nie").length, start: words[0], end: words.at(-1), about: new Set(row.words.filter(x => !x.stop && !loose.has(x.word) && !noise.test(x.word)).map(x => key(x.word))) }];
  }));
  const places = texts.map(locate), used = new Set(), spot = ({ line, column }) => line * 1e6 + column;
  for (const p of sides[0]) {
    const pool = sides[1].filter(q => !used.has(q) && Math.abs(q.row.place - p.row.place) <= 12).map(q => ({ q, n: [...p.about].filter(x => q.about.has(x)).length })).filter(({ q, n }) => n > 0 && n * 2 >= Math.max(p.about.size, q.about.size));
    const [best] = pool.sort((x, y) => y.n - x.n || Math.abs(x.q.row.place - p.row.place) - Math.abs(y.q.row.place - p.row.place));
    if (!best) continue;
    const { q } = best, pair = [p, q];
    used.add(q);
    const span = pair.map(({ row }, side) => [row.words[0], row.words.at(-1)].map(x => spot(places[side]({ at: x.at, word: "" }))));
    const inside = (c) => [c.before, c.after].every((loc, side) => !loc || spot(loc) >= span[side][0] && spot(loc) <= span[side][1]);
    if (p.name === q.name) {
      if (Math.max(p.no, q.no) > 1) continue;
      for (const c of changes) if (inside(c) && (c.id === "NEGACJA" && p.no !== q.no || ["osobno", "drogo"].includes(p.name) && c.id === "MODALNOSC" && /^(?:należy|trzeba)$/iu.test((c.before ?? c.after).frag))) redundant.add(c);
      continue;
    }
    if (!against[p.name].includes(q.name) || changes.some(c => !redundant.has(c) && inside(c) && ["PRZECIWIENSTWO", "NEGACJA", "KWOTA"].includes(c.id))) continue;
    const [before, after] = pair.map(({ start, end }, side) => places[side]({ at: start.at, word: texts[side].slice(start.at, end.end) }));
    changes.push({ id: "PRZECIWIENSTWO", before, after });
  }
}
