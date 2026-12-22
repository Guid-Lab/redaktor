// Zbędny przecinek po okoliczniku na początku zdania i przed pojedynczym „oraz”.
// Norma RJP, 12.1.1, pkt 5 i 12.2, pkt 1:
// https://rjp.pan.pl/app/uploads/2026/03/Zalacznik-do-komunikatu-11-25-wersja-ostateczna-jednolita.pdf#page=63
const L = "\\p{L}", B1 = "(?![\\p{L}\\p{N}_])";
// Początek wiersza (także punktu listy) albo zdania.
const start = "(?:^[ >*#_-]*(?:\\d{1,3}[.)] +)?|(?=\\p{Lu})(?<=[.!?…] +))";

const openings = [
  "Ponadto", "Dodatkowo", "Jednak(?:że)?", "Natomiast", "Dlatego(?: też)?", "Tak więc", "(?:A z|Z)atem", "Tym samym",
  "Obecnie", "Aktualnie", "Początkowo", "Następnie", "Ostatecznie", "Jednocześnie", "Równocześnie", "Podobnie",
  "Czasami", "Często", "Zazwyczaj", "Zwykle", "Dzięki (?:temu|czemu)", "Mimo (?:to|tego)", "Pomimo (?:to|tego)",
  "W związku z (?:tym|powyższym)", "W(?:obec| świetle) (?:tego|powyższego)", "Z uwagi na (?:to|powyższe)", "Z (?:tego|jakiego) powodu",
  "(?:Poza|Prócz) t(?:ym|ego)", "Oprócz tego", "W (?:rezultacie|efekcie|konsekwencji|praktyce)", "W ten sposób", "W tym (?:celu|przypadku|momencie)",
  "W taki(?:m|ej) (?:razie|przypadku|wypadku|sytuacji)",
];
const heads = [
  "W (?:przypadku|razie|celu|ramach|trakcie|wyniku|związku z|zakresie|zależności od|oparciu o|odniesieniu do|odróżnieniu od|porównaniu (?:z|do))",
  "Zgodnie z", "Ze względu na", "Z uwagi na", "Na (?:skutek|podstawie|mocy)", "Z (?:powodu|dniem|początkiem|końcem)",
  "Podczas", "Wskutek", "Dzięki", "Wraz z", "(?:Po|Przed)(?= +\\p{Ll}+[nc]i(?:u|em)(?!\\p{L}))", "W(?= +(?:1\\d|20)\\d\\d +r)",
];

const set = text => new Set(text.split(" "));
// Za przecinkiem zaczyna się zdanie podrzędne, wtrącenie albo dalszy ciąg wyliczenia.
const clause = set("a i oraz lub albo bądź czy ani ni ale lecz jednak jednakże więc zatem czyli iż by bo gdyż ponieważ jeżeli kiedy dopóki zanim nim chociaż mimo pomimo jak jako jakby niż skoro o ile gdzie skąd dokąd dlaczego czemu który która które którzy którego której którym którą których którymi jaki jaka jakie jakich to tzn tj np czytaj podobnie zwłaszcza szczególnie nawet także również tak nie proszę drodzy drogi droga szanowni pani panie panowie państwo powiedzmy owszem niestety oczywiście niewątpliwie skutkiem wskutek zapewne być może rzecz niejako moim twoim naszym jego jej ich wbrew m");
const prepositions = set("w we z ze na do od po przy dla u za przez bez pod nad przed między ku wobec podczas według dzięki wśród spośród obok poza oprócz zgodnie niezależnie");
const participle = new RegExp(`(?<!${L})(?!(?:tysiąc|miesiąc|zając|gorąc)(?!${L}))${L}{2,30}(?:ąc|wszy|łszy)${B1}`, "iu");
const subordinate = new RegExp(`(?<!${L})(?:że|iż|jaki|jaka|jakie|jakich|który|która|które|którzy|którego|której|którym|którą|których|którymi|jeśli|jeżeli|gdy|kiedy|gdzie|ponieważ|gdyż|bo|aby|żeby|zanim|mow[ay]|jak|co|kto|czy|skoro|choć|chociaż)${B1}`, "iu");
// Rzeczowniki i przymiotniki o końcówkach takich jak w czasownikach.
const nominal = `(?:(?:cał|mał|biał|stał|pozostał|trwał|doskonał|wspaniał|dojrzał|sił|żył|skał|chwał)[aoy]|(?:wy|po|od|prze|u|roz)?dział(?!a${B1})${L}*|(?:kapitał|sygnał|kanał|finał|personał|kryształ|materiał|wał|szał|upał|zapał|regał|tył|pył)${L}*|(?:s|h|f|sk|st|med|met|det|lok|port|szpit|festiw|orygin)ali|(?:m|chw)ili|(?:r|br|t|d|pl|rekl|progr|panor)amy|zimy|(?:r|si|kol)ano|(?:gr|sł|czerw|ziel|wrzeci)ono)${B1}`;
const verb = new RegExp(`(?<!${L})(?!${nominal})(?:jest|są|się|nie|może|mogą|można|należy|trzeba|musi|muszą|ma|będzie|będą|zostan(?:ą|ie)|otrzyma|wygasa|wynosi|wynoszą|wymaga|stanowi|warto|udziel|muszę|mogę|proszę|wnoszę|${L}{1,20}(?:uje(?:my)?|(?:d|st)aje|ują|uję|ają|[aiyęą]ł(?:a|o|y)?|szł[aoy]|szedł|[aiy]li|ono|ano|amy|imy))${B1}`, "iu");

const short = new RegExp(`${start}((?:${openings.join("|")}),)(?= +(${L}+))`, "gu");
const long = new RegExp(`${start}((?:${heads.join("|")})(?: +[\\p{L}\\p{N}./%-]+){1,8},)(?= +(${L}+))`, "gu");
// „podpisanego przez świadka, oraz”: przecinek domyka określenie.
const passive = / przez /u;
// Koniec zdania; „ul.”, „art.” i „60.” go nie oznaczają.
const end = /(?:[!?…]|(?<=\p{L}{4})\.) +/gu;
const and = new RegExp(`(?<=${L}|\\p{N}), oraz(?= +[\\p{L}\\p{N}])`, "u");
const repeated = / oraz /gu;

// „gdyśmy”, „żebyście”: spójnik z końcówką osobową.
const opens = word => clause.has(word) || /^(?:gdy|a?żeby|aby|jeśli|że|choć|co|kto)(?:by)?(?:m|ś|śmy|ście)?$/u.test(word);

// Dalszy ciąg zdania w tym samym wierszu i to, czy zdanie się w nim kończy.
const rest = (line, at) => line.slice(at).match(/^(?:[^.!?…]|\.(?! |$))*/u)[0];

export function surplusHits(line, emit) {
  if (!line.includes(",")) return;
  const seen = new Set();
  for (const m of line.matchAll(short)) {
    const at = m.index + m[0].length - m[1].length, end = at + m[1].length, next = m[2].toLowerCase();
    const text = rest(line, end), part = text.split(",")[0];
    seen.add(at);
    if (opens(next) || participle.test(part) || / zdaniem\b/u.test(part)) continue;
    if (prepositions.has(next) && (part !== text || end + text.length === line.length)) continue;
    emit(at, end);
  }
  for (const m of line.matchAll(long)) {
    const at = m.index + m[0].length - m[1].length, end = at + m[1].length, next = m[2].toLowerCase();
    const text = rest(line, end), part = text.split(/[,;:–—(]/u)[0], head = m[1];
    if (seen.has(at)) continue;
    if (opens(next) || prepositions.has(next) || participle.test(part) || participle.test(head)) continue;
    if (subordinate.test(head) || verb.test(head)) continue;
    const found = part.match(verb);
    if (!found || / (?:i|oraz|lub|albo|bądź|czy|ani) /u.test(part.slice(0, found.index))) continue;
    emit(at, end);
  }
  if (!line.includes(", oraz ")) return;
  let from = 0;
  for (const text of line.split(end)) {
    const base = line.indexOf(text, from), m = text.match(and);
    from = base + text.length;
    // „oraz śliwki, oraz gruszki”: przed powtórzonym spójnikiem przecinek jest potrzebny.
    if (!m || text.match(repeated).length > 1) continue;
    const left = text.slice(0, m.index).replace(/^[ >*#_-]*(?:\d{1,3}[.)] +)?/u, "");
    if (/[;:–—()"„”]|-(?= )/u.test(left) || subordinate.test(left) || participle.test(left) || passive.test(left)) continue;
    const items = left.split(/, */u), last = items.at(-1), first = last.split(" ")[0].toLowerCase();
    // Środkowy człon krótki i małą literą: „jabłka, gruszki, oraz śliwki”. Dłuższy i ten przed nazwiskiem lub liczbą może być wtrąceniem.
    if (items.length > 1 && !/^ +\p{Ll}/u.test(text.slice(m.index + m[0].length))) continue;
    if (items.length === 1 ? !/^\p{Lu}/u.test(left) : !/^\p{Ll}[\p{L}-]+(?: \p{Ll}[\p{L}-]+){0,2}$/u.test(last) || clause.has(first) || prepositions.has(first)) continue;
    emit(base + m.index, base + m.index + m[0].length);
  }
}
