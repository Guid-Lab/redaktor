// Stopień cechy albo czynności: „prawie gotowy” i „gotowy”, „częściowo zamknięta” i „zamknięta”, „ledwo słyszalna” i „słyszalna”.
// „Prawie 500 zł” i „prawie wszyscy” czyta approx.mjs. Tu liczy się słowo stopnia przy przymiotniku, przysłówku i czasowniku.
import { approximations } from "./approx.mjs";
import { couples, read, rest } from "./shifts.mjs";
import { changed, key, locate } from "./tense.mjs";

const hint = /(?<!\p{L})(?:prawie|nie(?:o)?mal|omal|o mało|o mały włos|praktycznie|w zasadzie|częściowo|po części|fragmentarycznie|ledw(?:o|ie)|nie(?: +\p{L}+){0,2} +(?:w +(?:zupełności|całości|pełni)|do +końca|całkowicie|zupełnie|kompletnie|całkiem))(?!\p{L})/iu;
const split = (text) => text.split("|").map(x => x.split(" "));
const terms = Object.entries({
  almost: split("o mały włos nie|o mało co nie|o mało nie|omal że nie|omal nie|omalże nie|prawie że|prawie|niemalże|niemal że|niemal|nieomalże|nieomal|praktycznie|w zasadzie"),
  part: split("częściowo|po części|fragmentarycznie"),
  full: split("w zupełności|w całości|w pełni|do końca|całkowicie|zupełnie|kompletnie|całkiem"),
  barely: split("ledwo|ledwie"),
}).flatMap(([kind, all]) => all.map(words => ({ kind, words })));
const denied = /^(?:nie|nikt|nikogo|nikomu|nic|niczego|nigdy|nigdzie|żad\p{L}+)$/u;
// „W prawie pracy”, „o prawie do odmowy” i „w polskim prawie karnym” to rzeczownik „prawo”.
const before = /^(?:w|we|o|po|przy|na)$/u, linked = /(?:[yi]m|ich|jej|jego|tym|swoim|i|lub|oraz)$/u;
const adverbial = /^(?:pust|pełn|gotow|identyczn|nowy|now[aeą]|całkow|zupełn|skończon|ukończon|niewidoczn|zerow|jednakow|tak)/u;
function noun(words, n) {
  if (words[n].word !== "prawie" || adverbial.test(words[n + 1]?.word ?? "")) return false;
  for (let k = n - 1; k >= Math.max(0, n - 3); k--) {
    if (before.test(words[k].word)) return true;
    if (words[k].stop || !linked.test(words[k].word)) return false;
  }
  return false;
}
// „Praktycznie gotowy” osłabia cechę, a „sprawdzony praktycznie” mówi o sposobie.
const quality = /^\p{L}{2,}(?:[nwtłkrc]|on|an)(?:[yaeąi]|ego|emu|ej|ym|ych|ymi)$|^\p{L}{4,}(?:nie|cie|wie|łe|to|no)$/u;
const practice = /^(?:za)?(?:stosowan|wykorzyst|użyt|sprawdz|przetest|zweryfik|ucz|przygotowan|szkol|ćwicz|nauczan)/u;
const visible = /^(?:widać|słychać|czuć|żyj|dział|stoi|stoją|trzyma|oddych|chodz|mówi|zipi)/u;
const filler = /^(?:nie|się|już|jest|są|był\p{L}*|został\p{L}*|też|także|to|go|ją|je)$/u;

function scan(words, taken) {
  const out = [];
  for (let n = 0; n < words.length; n++) {
    const hit = terms.find(x => x.words.every((w, k) => words[n + k]?.word === w));
    if (!hit) continue;
    let { kind } = hit, from = n, no, to = n + hit.words.length - 1;
    const { word } = words[n], next = words[to + 1], own = n;
    n = to;
    if (taken.has(words[own].at) || noun(words, own)) continue;
    if (/^(?:praktycznie|w)$/u.test(word) && kind === "almost" && !(next && !practice.test(next.word) && (denied.test(next.word) || quality.test(next.word)))) continue;
    if (kind === "barely" && !(next && (quality.test(next.word) || visible.test(next.word)))) continue;
    // „Do końca maja” i „w całości kwoty” podają koniec albo miarę.
    if (word === "do" && next && !next.stop && !quality.test(next.word)) continue;
    // „Prawie zupełnie pusty” to nadal „prawie pusty”, a „nie całkowicie pusty” to pusty częściowo.
    const tail = kind === "almost" && terms.find(x => x.kind === "full" && x.words.every((w, k) => words[to + 1 + k]?.word === w));
    if (tail) n = to += tail.words.length;
    // „Nie jest w pełni sprawny” i „nie w pełni sprawny” znaczą to samo.
    if (kind === "full") for (let k = own - 1; k >= Math.max(0, own - 3) && !words[k].stop; k--) if (words[k].word === "nie") { kind = "less"; k === own - 1 ? from = k : no = k; break; }
    const heads = [];
    for (let k = to + 1; k < words.length && !words[k].stop && k < to + 5; k++) if (!filler.test(words[k].word)) { heads.push(k); break; }
    for (let k = from - 1; k >= 0 && !words[k].stop && k > from - 4; k--) if (!filler.test(words[k].word)) { heads.push(k); break; }
    out.push({ kind, from, to, no, heads: heads.map(k => key(words[k].word)) });
  }
  return out;
}

const same = (x, y) => x === y || (x === "less" && /^(?:almost|part)$/u.test(y)) || (y === "less" && /^(?:almost|part)$/u.test(x));
// „Część drogi jest zamknięta” i „gotowy w 90%” podają stopień innym słowem.
const share = /^(?:\d+%|częś(?:ć|ci|cią)|fragment\p{L}*|odcin\p{L}*|niektór\p{L}+|połow\p{L}+|większoś\p{L}+|procent\p{L}*|proc|bliski\p{L}*|blisko|jeszcze|dopiero|wyjątkiem|oprócz)$/u;

export function compareDegrees(rows, changes, redundant) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.some(x => hint.test(x))) return;
  const all = texts.map(read);
  all.forEach(list => list.forEach((x, n) => { x.place = n; }));
  const sides = [changed(all[0], all[1]), changed(all[1], all[0])].map((list, side) => {
    // „Nigdy prawie” approx.mjs czyta od słowa „nigdy”, więc liczy się cały zapis, nie tylko jego początek.
    const taken = new Set(approximations(texts[side]).flatMap(x => Array.from({ length: x.size }, (_, k) => x.at + k).slice(x.behind ? 1 : 0)));
    return list.map(row => {
      const marks = scan(row.words, taken);
      return { ...row, marks, rest: rest(row, marks) };
    });
  });
  const asked = sides.map(list => new Set(list.filter(x => x.marks.some(m => m.kind !== "full")).flatMap(x => x.rest)));
  if (!asked[0].size && !asked[1].size) return;
  const [left, right] = sides.map((list, side) => list.filter(x => x.marks.some(m => m.kind !== "full") || x.rest.some(k => asked[1 - side].has(k))));
  const places = texts.map(locate);
  const spot = ({ line, column }) => line * 1e6 + column;
  const near = new Set(["GRANICA", "ZAKRES", "ZAKRES-NEGACJI", "NEGACJA", "PRZECIWIENSTWO", "WARUNEK", "ZAKRES-TYLKO"]);
  for (const pair of couples(left, right)) {
    const [p, q] = pair;
    if (!pair.some(row => row.marks.some(m => m.kind !== "full"))) continue;
    const at = (side, n) => spot(places[side](pair[side].words[Math.max(0, Math.min(pair[side].words.length - 1, n))]));
    const live = (side, mark, ids = near) => changes.filter(c => {
      const loc = side ? c.after : c.before;
      return loc && ids.has(c.id) && !redundant.has(c) && spot(loc) >= at(side, mark.from) && spot(loc) <= at(side, mark.to + 1);
    });
    const push = (id, side, mark, other) => {
      const frag = (s, m) => places[s]({ at: pair[s].words[m.from].at, word: texts[s].slice(pair[s].words[m.from].at, pair[s].words[m.to].end) });
      const locs = [null, null];
      locs[side] = frag(side, mark);
      if (other) locs[1 - side] = frag(1 - side, other);
      changes.push({ id, before: locs[0], after: locs[1] });
    };
    const used = new Set(), pool = [...p.marks.map(m => [0, m]), ...q.marks.map(m => [1, m])].filter(([, m]) => m.kind !== "full");
    for (const [side, mark] of pool) {
      if (used.has(mark)) continue;
      used.add(mark);
      const row = pair[1 - side], free = row.marks.filter(m => !used.has(m));
      const twin = free.find(m => m.heads.some(h => mark.heads.includes(h))) ?? (free.length === 1 ? free[0] : null);
      if (twin) used.add(twin);
      if (twin && same(mark.kind, twin.kind)) {
        // „Omal nie spadł” i „prawie spadł”, „praktycznie nie ma” i „prawie nie ma”: przeczenie nie zmienia sensu.
        const outside = pair.map((x, s) => { const m = s === side ? mark : twin; return x.words.filter((w, n) => denied.test(w.word) && n !== m.no && (n < m.from || n > m.to)).length; });
        if (outside[0] === outside[1]) [[side, mark], [1 - side, twin]].flatMap(([s, m]) => m.no === undefined ? [[s, m]] : [[s, m], [s, { from: m.no, to: m.no }]]).forEach(([s, m]) => live(s, m, new Set(["NEGACJA", "ZAKRES-NEGACJI", "GRANICA"])).forEach(c => redundant.add(c)));
        continue;
      }
      if (!twin && row.words.some(x => share.test(x.word + (texts[1 - side].slice(x.end).match(/^\s?(%)/u)?.[1] ?? "")))) {
        if (mark.kind === "part") changes.filter(c => c.id === "ZAKRES" && (side ? c.before : c.after) && !(side ? c.after : c.before) && /^(?:część|niektór)/iu.test((side ? c.before : c.after).frag) &&
          spot(side ? c.before : c.after) >= at(1 - side, 0) && spot(side ? c.before : c.after) <= at(1 - side, Infinity)).forEach(c => redundant.add(c));
        continue;
      }
      if (!twin && !mark.heads.some(h => row.rest.includes(h))) continue;
      // „Całkowicie spłacił” i „częściowo spłacił” to już para przeciwieństw. Jej alarm obejmuje całe zdanie.
      if (twin && [mark, twin].some(m => m.kind === "full") && changes.some(c => c.id === "PRZECIWIENSTWO" && !redundant.has(c) && [c.before, c.after].every((loc, s) => {
        const m = s === side ? mark : twin, start = loc ? spot(loc) : Infinity;
        return start <= at(s, m.from) && start + loc.frag.length > at(s, m.from);
      }))) continue;
      if (mark.no !== undefined && live(side, { from: mark.no, to: mark.no }).length) continue;
      if (live(side, mark).length || (twin && live(1 - side, twin).length)) continue;
      push([mark.kind, twin?.kind].some(k => /^(?:almost|barely)$/u.test(k)) ? "GRANICA" : "ZAKRES", side, mark, twin);
    }
  }
}

// „Każdy uczeń” i „wszyscy uczniowie”, „część klientów” i „niektórzy klienci” obejmują tę samą grupę.
// Przy liczbie różnią się: „każdy dostanie 100 zł” i „wszyscy dostaną 100 zł”.
const kinds = [/^(?:każd|wszys)/u, /^(?:część|niektór)/u];
const counted = /\d|(?<!\p{L})(?:jed(?:en|n[aąeoy]\p{L}*)|dw(?:a|ie|óch|óm)|trz(?:y|ech|em)|cztery|pięć|dziesięć|sto|tysiąc\p{L}*|po|osobno|razem|wspólnie|łącznie|inn\p{L}+|nie)(?!\p{L})/iu;
export function sameGroup({ id, before, after }, rows) {
  if (id !== "ZAKRES" || !before || !after) return false;
  const [a, b] = [before, after].map(x => x.frag.toLowerCase());
  if (!kinds.some(x => x.test(a) && x.test(b))) return false;
  return [before, after].every((x, side) => !counted.test(rows[side][x.line - 1] ?? "1"));
}
