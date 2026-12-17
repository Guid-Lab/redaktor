// Brak czegoś: „z powodu braku środków” i „bo nie było środków” mówią to samo.
// Po „brak”, po „nie ma” i przy zaprzeczonym czasowniku rzecz stoi w dopełniaczu, więc ma tę samą formę.
// Ta sama forma wystarcza do pary. „Brakuje windy” i „winda nie działa” pozostają alarmem.
import { changed, locate, sentence } from "./tense.mjs";

const g = "[\\p{Zs}\\n]+", from = "(?<![\\p{L}\\p{N}_])", to = "(?![\\p{L}\\p{N}_])";
const absent = new RegExp(`${from}(?<!${from}nie${g})(?:(?:za)?brak(?:nie|ło)|brak(?:u|iem|uje|owało)?)${to}`, "giu");
const denied = new RegExp(`${from}(?:nie(?!${g}(?:tylko|zabrak|brak))|bez)${to}`, "giu");
const hint = /brak/iu;
const passed = new Set("już jeszcze nam wam mu jej im ci mi się też także jest było będzie ma mam mamy masz macie miał miała mieli żadnego żadnej żadnych jakiegokolwiek jakiejkolwiek jakichkolwiek".split(" "));

function read(text) {
  const out = [];
  for (const m of text.matchAll(sentence)) {
    if (m[0].length > 1500) continue;
    const marks = [];
    const words = (a, b) => [...m[0].slice(a, b).matchAll(/\p{L}+/gu)].map(x => x[0].toLowerCase());
    const add = (x, kind) => {
      const end = x.index + x[0].length, rest = m[0].slice(end).search(/[,;:()–—.!?]/u);
      const after = words(end, rest < 0 ? undefined : end + rest).filter(w => !passed.has(w));
      marks.push({ kind, at: m.index + x.index, size: x[0].length, after, before: words(Math.max(0, x.index - 40), x.index).at(-1) });
    };
    for (const x of m[0].matchAll(absent)) add(x, "brak");
    for (const x of m[0].matchAll(denied)) add(x, "nie");
    if (marks.length) out.push({ text: m[0].trim().replace(/\s+/gu, " "), marks });
  }
  return out;
}

// Rzecz stoi zaraz po „brak” albo po jego określeniu: „braku wymaganej zgody”.
const same = (x, y) => x.after.slice(0, 2).some(word => word.length > 2 && (y.after.slice(0, 5).includes(word) || y.before === word));

export function settleAbsences(rows, items, hints) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => hint.test(x))) return items;
  const [left, right] = texts.map(read);
  const open = [changed(left, right), changed(right, left)].map(list => list.flatMap(x => x.marks));
  const places = texts.map(locate), gone = new Set();
  const own = (side, mark) => {
    const { line, column } = places[side]({ at: mark.at, word: "" });
    return items[side].find(x => x.id === "NEGACJA" && !gone.has(x) && x.location.line === line && x.location.column === column);
  };
  for (const side of [0, 1]) for (const x of open[side].filter(m => m.kind === "brak")) {
    const other = 1 - side, y = open[other].find(m => m.kind === "nie" && !m.used && same(x, m));
    const pair = y && [own(side, x), own(other, y)];
    if (!pair?.[0] || !pair[1]) continue;
    y.used = true;
    for (const item of pair) gone.add(item);
    const spots = side ? [pair[1], pair[0]] : pair;
    hints.push({ id: "NEGACJA", before: spots[0].location, after: spots[1].location });
  }
  return gone.size ? items.map(side => side.filter(x => !gone.has(x))) : items;
}
