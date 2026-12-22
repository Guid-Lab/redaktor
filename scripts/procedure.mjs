// Nazwy procedur, przy których „przeprowadzić” jest zwykłym czasownikiem (WSJP PAN, „przeprowadzić” 4).
// Końcówka przymiotnika lub imiesłowu musi pasować do formy rzeczownika.
const forms = new Map();

function add(stem, endings) {
  for (const [ends, agrees] of endings) for (const end of ends.split("|")) {
    const form = stem + end;
    forms.set(form, new Set([...(forms.get(form) ?? []), ...agrees.split("|")]));
  }
}

const plural = [["om", "ym"], ["ami", "ymi"], ["ach", "ych"]];
const masculine = [["", "y"], ["u", "ego|ym"], ["owi", "emu"], ["em", "ym"], ["y", "e"], ["ów", "ych"], ...plural];
const neuter = [["e", "e"], ["a", "ego|e"], ["u", "emu|ym"], ["em", "ym"], ...plural];
const feminine = [["a", "a"], ["ę|ą", "ą"], ["y", "ej|e"], ["", "ych"], ...plural];
const soft = [["a", "a"], ["ę|ą", "ą"], ["i", "ej|ych"], ["e", "e"], ...plural];

for (const stem of ["egzamin", "konkurs", "eksperyment", "wywiad"]) add(stem, masculine);
for (const stem of ["egzamini", "konkursi", "eksperymenci", "wywiadzi", "dowodzi"]) add(stem, [["e", "ym"]]);
for (const stem of ["przetarg", "strajk"])
  add(stem, [["", "y"], ["u", "ego|ym"], ["owi", "emu"], ["iem", "ym"], ["i", "e"], ["ów", "ych"], ...plural]);
add("dowód", [["", "y"]]);
add("dowod", masculine.slice(1));
for (const stem of ["postępowani", "dochodzeni"]) add(stem, [...neuter, ["", "ych"]]);
for (const stem of ["postępowań", "dochodzeń"]) add(stem, [["", "ych"]]);
add("śledztw", [["o", "e"], ["a", "ego|e"], ["u", "emu"], ["ie", "ym"], ["em", "ym"], ["", "ych"], ...plural]);
add("referend", [["um", "e|ego|emu|ym"], ["a", "e"], ["ów", "ych"], ...plural]);
for (const stem of ["rozpraw", "ankiet"]) add(stem, feminine);
for (const stem of ["rozprawi", "ankieci"]) add(stem, [["e", "ej"]]);
for (const stem of ["mediacj", "licytacj", "aukcj", "lekcj", "inwestycj", "akcj", "kampani"]) add(stem, soft);
add("zbiórk", [["a", "a"], ["ę|ą", "ą"], ["i", "ej|e"], ...plural]);
add("zbiór", [["ce", "ej"], ["ek", "ych"]]);
add("czynnoś", [["ć", "ą"], ["ci", "ej|e|ych"], ["cią", "ą"], ["ciom", "ym"], ["ciami", "ymi"], ["ciach", "ych"]]);
add("wybor", [["y", "e"], ["ów", "ych"], ...plural]);
add("oględzin", [["y", "e"], ["", "ych"], ...plural]);
add("warsztat", [["y", "e"], ["ów", "ych"], ...plural]);
add("zaję", [["cia", "e"], ["ć", "ych"], ["ciom", "ym"], ["ciami", "ymi"], ["ciach", "ych"]]);

const names = [...forms.keys()].sort((a, b) => b.length - a.length).join("|");
const edge = "(?![\\p{L}\\p{M}\\p{N}_-])";
const adjective = `\\p{L}+(?:ego|emu|ej|[yi](?:ch|mi|m)?|ą|a|e)${edge}`;
const filler = `(?:się|też|także|również|ponownie|następnie|tylko|łącznie|ponad|około|co najmniej|\\d+|dwa|dwie|dwóch|trzy|trzech|cztery|czterech|pięć|sześć|kilka|kilku|kilkanaście|kilkadziesiąt|wiele|wielu)${edge}`;
const helper = `(?:się|nie|jest|są|był[aoy]?|zostanie|zostaną|został[aoy]?|będzie|będą|być|może|mogą|można|należy|trzeba|musi|muszą|powinn[aoy]|powinien|też|także|również)${edge}`;
const following = new RegExp(`^((?: +(?:${filler}|${adjective})){0,3}?) +(${names})${edge}`, "iu");
const preceding = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_-])(${names})((?: +${adjective}){0,2}?)(?: +${helper}){0,4} +$`, "iu");
const fillers = new RegExp(` ${filler}`, "giu");
const participle = /^przeprowadz(?:on|an)(ego|emu|ej|ych|ymi|ym|ą|a|e|y)$/iu;
const gerund = /(?:en|an)i(?:e|a|u|em)$/iu;
const oblique = /(?:ą|em|om|ami|ach|owi)$/iu;
const object = new Set(["y", "e", "ą"]);

const nominal = /(?:[jl]|(?<!ostat|poprzed)ni|(?<!trze)ci)e$/iu;

// Wspólne końcówki rzeczownika i jego przymiotników. „Kontrole”, „konsultacje” i „badanie” to rzeczowniki.
function agreement(noun, words) {
  let common = [...forms.get(noun.toLowerCase())];
  for (const word of words.trim().split(/ +/u).filter(Boolean)) {
    const end = /(?:ego|emu|ej|[yi](?:ch|mi|m)?|ą|a|e)$/iu.exec(word)[0].toLowerCase().replace(/^i/u, "y");
    common = nominal.test(word) ? [] : common.filter(item => item === end);
  }
  return common;
}

export function procedureName(text, match) {
  const verb = match[0], stop = match.index + verb.length;
  const agrees = participle.exec(verb)?.[1].toLowerCase();
  const after = following.exec(text.slice(stop, stop + 100));
  if (after) {
    const common = agreement(after[2], after[1].replace(fillers, ""));
    if (agrees ? common.includes(agrees) : common.length && !oblique.test(after[2])) return true;
  }
  if (gerund.test(verb)) return false;
  const lead = text.slice(Math.max(0, match.index - 100), match.index);
  const before = preceding.exec(lead);
  if (!before) return false;
  const common = agreement(before[1], before[2]);
  if (agrees) return common.includes(agrees);
  // Dopełniacz w środku zdania bywa przydawką: „Kontrolę ankiety przeprowadza komisja”.
  return !oblique.test(before[1]) && common.length > 0 &&
    (common.every(item => object.has(item)) || /(?:^|[.!?:;,()]) *$/u.test(lead.slice(0, before.index)));
}
