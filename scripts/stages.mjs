// Etap czynności i pora: „nabór trwa” i „nabór wkrótce ruszy”, „nadal przyjmuje” i „przestał przyjmować”, „niedawno” i „dawno”.
// Moduł porównuje zdania o tych samych pozostałych słowach. Początek, trwanie, przerwę, wznowienie i koniec czyta po czasowniku.
import { couples, read, rest } from "./shifts.mjs";
import { changed, locate } from "./tense.mjs";

const hint = /(?<!\p{L})(?:trwa|zacz|rozpocz|rusz|(?:wy)?start|wszcz|w toku|kontynu|wstrzym|zawies|przerw|przeryw|wzn[oóa]w|(?:za|s)?kończ|przesta|zerwa|umorz|umarz|nadal|wciąż|ciągle|w dalszym|jeszcze|już|zn[oó]w|ponown|wkrótce|niebawem|niedługo|w najbliższ|w przyszłości|kiedyś|później|w wolnej|niezwłocznie|bezzwłocznie|natychmiast|od razu|niedawno|ostatnio|daw(?:no|niej)|niegdyś|obecnie|aktualnie|teraz|na razie|na stałe|na zawsze|tymczas|chwilow|czasowo|trwale)/iu;

const steps = [
  ["start", "past", /^(?:roz)?począ[łt]\p{L}*$|^(?:roz)?poczę(?:ł\p{L}+|li\p{L}*|t[aoeyą]|tych|tego|tej)$|^zaczą[łt]\p{L}*$|^zaczę(?:ł\p{L}+|li\p{L}*|t[aoeyą])$|^(?:ruszy|wystartowa)(?:ł\p{L}*|li\p{L}*)$|^wszczę(?:ł\p{L}+|li\p{L}*|t[aoeyą]|to)$|^wszczął\p{L}*$/u],
  ["start", "next", /^(?:rozpoczn|zaczn|wszczn)(?:ę|ie|iesz|iemy|iecie|ą)$|^rusz(?:y|ą|ysz|ymy|ycie)$|^wystartuj(?:e|ą|ę|emy)$|^(?:rozpoczn|zaczn)ij(?:cie|my)?$/u],
  ["start", "now", /^(?:rozpoczyna|zaczyna|wszczyna|rusza)(?:m|sz|my|cie|ją)?$|^startuj(?:e|ą|ę|emy)$/u],
  ["run", "now", /^trwa(?:ją)?$|^kontynuuj(?:e|ę|ą|esz|emy|ecie)$|^kontynuowan[aeyi]$|^kontynuuj(?:cie|my)?$/u],
  ["pause", "past", /^(?:wstrzyma|przerwa)(?:ł\p{L}*|li\p{L}*|no|n[yaei])$|^zawiesi(?:ł\p{L}*|li\p{L}*)$|^zawiesz(?:ono|on[yaei]|eni)$/u],
  ["pause", "next", /^wstrzyma(?:m|sz|my|cie|ją)?$|^zawiesz(?:ę|ą)$|^zawiesi(?:sz|my|cie)?$|^przerw(?:ę|ie|iemy|ą|ij(?:cie|my)?)$|^wstrzymaj(?:cie|my)?$|^zawieś(?:cie|my)?$/u],
  ["pause", "now", /^wstrzymuj(?:e|ą|ę|emy)$|^(?:zawiesza|przerywa)(?:m|my|ją|j|jcie|jmy)?$/u],
  ["back", "past", /^wznowi(?:ł\p{L}*|li\p{L}*|ono|on[yaei]|eni)$/u],
  ["back", "next", /^wznowi(?:ę|ą|sz|my|cie)?$|^wznów(?:cie|my)?$/u],
  ["back", "now", /^wznawia(?:m|my|ją)?$/u],
  ["end", "past", /^(?:za|s)?kończy(?:ł\p{L}*|li\p{L}*)$|^(?:za|s)kończ(?:ono|on[yaei]|eni)$/u],
  ["end", "next", /^(?:za|s)kończ(?:y|ę|ą|ysz|ymy|ycie|cie|my)?$/u],
  ["end", "now", /^kończ(?:y|ę|ą|ysz|ymy|ycie)$/u],
  ["stop", "past", /^przesta(?:ł\p{L}*|li\p{L}*|no)$|^zerwa(?:ł\p{L}*|li\p{L}*|no|n[yaei])$|^umorz(?:ył\p{L}*|yli\p{L}*|ono|on[yaei])$/u],
  ["stop", "next", /^przestan(?:ę|ie|iemy|iecie|ą)$|^przestań(?:cie|my)?$|^zerw(?:ie|ą|iemy)$|^umorz(?:y|ą|ymy)$/u],
  ["stop", "now", /^przestaj(?:e|ę|ą|emy)$|^umarza(?:ją|my)?$/u],
];
const split = (text) => text.split("|").map(x => x.split(" "));
// Zwroty z kilku słów stoją przed krótszymi, bo „w najbliższej przyszłości” to nie „w przyszłości”.
const terms = {
  still: split("w dalszym ciągu|nadal|wciąż|ciągle|jeszcze"),
  again: split("na nowo|znów|znowu|ponownie"),
  already: split("już"),
  course: split("w toku|w trakcie realizacji"),
  recent: split("nie tak dawno temu|nie tak dawno|w ostatnim czasie|niedawno temu|niedawno|ostatnio"),
  soon: split("w najbliższym czasie|w najbliższej przyszłości|w niedalekiej przyszłości|wkrótce|niebawem|niedługo"),
  hold: split("na razie|na jakiś czas|tymczasowo|chwilowo|czasowo|przejściowo"),
  fixed: split("na stałe|na zawsze|trwale|bezterminowo"),
  once: split("bez zbędnej zwłoki|od razu|niezwłocznie|bezzwłocznie|natychmiast"),
  far: split("w odległej przyszłości|w dalekiej przyszłości|w wolnej chwili|dawno temu|kiedyś|dawniej|niegdyś|dawno"),
  now: split("w tej chwili|w chwili obecnej|obecnie|aktualnie|teraz"),
};
const list = Object.entries(terms).flatMap(([kind, all]) => all.map(words => ({ kind, words })));
const axis = { still: "again", again: "again", already: "again", course: "step", hold: "span", fixed: "span" };
// „Już w maju”, „jeszcze raz” i „już 5 osób” wskazują miarę albo termin, a nie etap czynności.
const measure = /^(?:\p{N}.*|w|we|na|do|od|o|po|przed|za|z|ze|przy|dziś|dzisiaj|jutro|wczoraj|wtedy|wkrótce|niebawem|niedługo|raz|jeden|jedna|jedno|dwa|dwie|trzy|kilka|kilku|parę|tylko|bardziej|mniej|więcej|\p{L}{3,}(?:sz[yaei]|iej))$/u;
const digits = /^(?:\p{N}.*|od|do|za|przez|około|ok|ponad|prawie|maksymalnie|minimum|najwyżej|najdłużej|co|zwykle|średnio|krótko|długo|dłużej|krócej|cały|całą|całe|jeszcze|tylko|jeden|dwa|dwie|trzy|cztery|pięć|kilka|kilkanaście|parę|rok|tydzień|miesiąc|godzinę|dobę)$/u;

function scan(words) {
  const out = [];
  // „Nie została jeszcze zakończona”: między „nie” a etapem stoi słowo posiłkowe albo drobne.
  const no = (n) => {
    let k = n - 1;
    while (k > n - 4 && /^(?:się|już|jeszcze|jest|są|był[aoy]?|będzie|będą|został[aoy]?|zostanie|zostaną)$/u.test(words[k]?.word ?? "")) k--;
    return words[k]?.word === "nie";
  };
  for (let n = 0; n < words.length; n++) {
    const { word } = words[n];
    const hit = list.find(x => x.words.every((w, k) => words[n + k]?.word === w));
    if (hit) {
      const { kind } = hit, to = n + hit.words.length - 1, next = words[to + 1]?.word ?? "", prev = words[n - 1]?.word ?? "";
      const skip = /^(?:jeszcze|już|ciągle|znów|znowu|ponownie)$/u.test(word) ? measure.test(next)
        : /^(?:dawno|ostatnio|niedawno)$/u.test(word) ? /^(?:od|do|nie|jak|tak)$/u.test(prev) || next === "nie"
          : kind === "soon" || kind === "once" || word === "teraz" ? /^(?:po|przed|potem|później)$/u.test(next) || /^(?:od|do)$/u.test(prev)
            : word === "na" && hit.words[1] === "stałe" ? /^(?:\p{L}+(?:a|y|e))$/u.test(next) && /^(?:zlecen|łącz|element)/u.test(next) : false;
      out.push({ axis: skip ? "" : axis[kind] ?? "when", kind: kind === "course" ? "run" : kind, time: "now", not: no(n) || next === "nie", from: n, to });
      n = to;
      continue;
    }
    const step = steps.find(x => x[2].test(word));
    if (!step) continue;
    // „Wstrzymał się od głosu” mówi o głosowaniu.
    if (/^wstrzyma/u.test(word) && [words[n - 1]?.word, words[n + 1]?.word].includes("się")) continue;
    let [kind, time] = step;
    if (/^(?:będzie|będą)$/u.test(words[n - 1]?.word ?? "") || /^zosta(?:nie|ną)$/u.test(words[n - 1]?.word ?? "")) time = "next";
    // „Zwrot trwa 5 dni” podaje długość, a „nabór trwa do piątku” koniec.
    const after = words.slice(n + 1, n + 4).map(x => x.word);
    out.push({ axis: "step", kind, time, not: no(n), from: n, to: n, bound: kind === "run" && digits.test(after[0] ?? "") || after.includes("do"), size: kind === "run" && word.startsWith("trwa") && digits.test(after[0] ?? "") && !/^(?:od|do|jeszcze)$/u.test(after[0]) });
  }
  return out;
}

// Etap zdania. „Nadal przyjmuje” to trwanie, „znów przyjmuje” to powrót, a „wkrótce rusza” to przyszłość.
function stage(row) {
  const own = row.marks.filter(x => x.axis === "step");
  const again = row.marks.filter(x => x.axis === "again" && x.kind !== "already");
  if (own.length > 1 || again.length > 1) return null;
  let mark = own[0];
  if (!mark) return again[0] && { ...again[0], kind: again[0].kind === "still" ? "run" : "back", soft: true };
  if (mark.kind === "start" && again[0]?.kind === "again") mark = { ...mark, kind: "back" };
  if (mark.time === "now" && row.marks.some(x => x.kind === "soon")) mark = { ...mark, time: "next" };
  return mark;
}
// „Nabór trwa, a zajęcia ruszą” i „nabór się zakończył, a zajęcia ruszą”: z kilku etapów zmienił się jeden.
function chain(p, q) {
  const [left, right] = [p, q].map(row => row.marks.filter(x => x.axis === "step"));
  if (left.length < 2 || left.length !== right.length) return [stage(p), stage(q)];
  const odd = left.flatMap((x, n) => x.kind === right[n].kind && x.not === right[n].not ? [] : [[x, right[n]]]);
  return odd.length === 1 ? odd[0] : [null, null];
}
const pairs = (x, y, one, two) => (x === one && y === two) || (x === two && y === one);
function moved(x, y) {
  if (!x || !y || x.not !== y.not || x.kind === y.kind || x.size || y.size) return false;
  const kinds = (one, two) => pairs(x.kind, y.kind, one, two), run = x.kind === "run" ? x : y, other = run === x ? y : x;
  if (kinds("end", "stop") || kinds("pause", "stop")) return false;
  // Przerwę do czwartku i powrót w czwartek porównuje PRZECIWIENSTWO.
  if (kinds("pause", "back")) return !x.bound && !y.bound;
  if (run.kind !== "run") return true;
  // „Ruszyły prace” i „trwają prace” mówią to samo o dziś, a „trwa do piątku” i „kończy się w piątek” o końcu.
  if (other.kind === "start") return run.soft || (other.time === "next" && !run.bound);
  if (other.kind === "back") return run.soft || other.soft || other.time !== "past";
  return other.time === "past" || !run.bound;
}
const distant = [["soon", "far"], ["soon", "recent"], ["recent", "far"], ["now", "far"], ["once", "far"], ["once", "soon"]];
const single = (row, name) => { const all = row.marks.filter(x => x.axis === name); return all.length === 1 ? all[0] : null; };

export function compareStages(rows, changes, redundant) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1] || !texts.every(x => hint.test(x))) return;
  const all = texts.map(read);
  all.forEach(rows => rows.forEach((x, n) => { x.place = n; }));
  const [left, right] = [changed(all[0], all[1]), changed(all[1], all[0])].map(rows => rows.flatMap(row => {
    const marks = scan(row.words);
    return marks.length ? [{ ...row, marks, rest: rest(row, marks) }] : [];
  }));
  if (!left.length || !right.length) return;
  const places = texts.map(locate);
  const spot = ({ line, column }) => line * 1e6 + column;
  const near = new Set(["CZAS", "TERMIN", "PRZECIWIENSTWO", "NEGACJA", "KOLEJNOSC", "TRWALOSC", "GRANICA", "ZAKRES-NEGACJI"]);
  const live = changes.filter(c => near.has(c.id) && !redundant.has(c)).map(c => [c.before, c.after].map(x => x && spot(x)));
  const known = new Set(right.flatMap(x => x.rest));
  for (const pair of couples(left.filter(x => x.rest.some(k => known.has(k))), right)) {
    const [p, q] = pair;
    const ends = pair.map((row, side) => [row.words[0], row.words.at(-1)].map(w => spot(places[side](w))));
    if (live.some(c => c.some((at, side) => at && at >= ends[side][0] && at <= ends[side][1]))) continue;
    const push = (id, ...marks) => {
      const [before, after] = marks.map(({ from, to }, side) => {
        const { words } = pair[side];
        return places[side]({ at: words[from].at, word: texts[side].slice(words[from].at, words[to].end) });
      });
      changes.push({ id, before, after });
    };
    const [x, y] = chain(p, q);
    if (moved(x, y)) { push("CZAS", x, y); continue; }
    const [s, t] = pair.map(row => single(row, "again"));
    // „Już nie przyjmuje” i „jeszcze nie przyjmuje”, „już trwa” i „nadal trwa”.
    if (s && t && s.not === t.not && (pairs(s.kind, t.kind, "still", "already") || pairs(s.kind, t.kind, "still", "again"))) { push("CZAS", s, t); continue; }
    const [a, b] = pair.map(row => single(row, "when"));
    if (a && b && distant.some(([one, two]) => pairs(a.kind, b.kind, one, two))) { push("CZAS", a, b); continue; }
    const [c, d] = pair.map(row => single(row, "span"));
    if (c && d && c.kind !== d.kind) push("TRWALOSC", c, d);
  }
}
