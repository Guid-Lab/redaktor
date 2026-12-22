// Zmiana czasu zdania: „sąd przyjął skargę” mówi, co się stało, a „sąd przyjmie skargę” tylko to zapowiada.
// Moduł porównuje formy tego samego czasownika w odpowiadających sobie zdaniach. Formy teraźniejsze i przyszłe
// tworzy z formy przeszłej, więc nie potrzebuje słownika i nie myli czasownika z rzeczownikiem („praca”, „umowa”).

const boundary = "(?![\\p{L}\\p{N}])";
const hint = new RegExp("(?:ł(?:[aoy]|[ae][mś]|y?śmy|y?ście)?|li(?:śmy|ście)?|[aęoyiru][nt][oyaei]|[nt]ych)" + boundary, "iu");
const future = new RegExp("(?<![\\p{L}\\p{N}])(?:będ(?:ę|zie|ą|ziesz|ziemy|ziecie)|zostan(?:ie|ą|ę|iesz|iemy|iecie))" + boundary, "iu");
const split = (text) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

// Formy osobowe czasu teraźniejszego i przyszłego dla jednego tematu.
const e = (x, hard = x) => ["ę", "ą"].map(y => hard + y).concat(["esz", "e", "emy", "ecie"].map(y => x + y));
const a = (x) => ["am", "asz", "a", "amy", "acie", "ają"].map(y => x + y);
const y = (x) => ["ę", "ysz", "y", "ymy", "ycie", "ą"].map(z => x + z);
const soft = [["ść", "szcz"], ["śc", "szcz"], ["źdz", "żdż"], ["ś", "sz"], ["s", "sz"], ["z", "ż"], ["ż", "ż"], ["l", "l"], ["j", "j"]];
// „Zgłosi” i „zgłoszą”, „wprowadzi” i „wprowadzą”, „naprawi” i „naprawią”.
function hard(x) {
  if (/(?:dz|c|sz|cz|ż|l|j)$/u.test(x) && !/(?:źdz|śc)$/u.test(x)) return x;
  for (const [from, to] of soft) if (x.endsWith(from)) return x.slice(0, -from.length) + to;
  return x + "i";
}
const i = (x) => ["ę", "ą"].map(z => hard(x) + z).concat(["isz", "i", "imy", "icie"].map(z => x + z));
// „Zgłosi” i „zgłasza”, „zwróci” i „zwraca”, „umówi” i „umawia”: w ostatniej sylabie „o” przechodzi w „a”.
const wide = (x) => x.replace(/[oó]([^aeiouyąęó]+i?)$/u, "a$1");
const both = (x, f) => [...f(x), ...f(wide(x))];
const alternate = [["sł", "śl"], ["st", "szcz"], ["s", "sz"], ["z", "ż"], ["k", "cz"], ["g", "ż"], ["r", "rz"], ["ch", "sz"], ["t", "cz"], ["b", "bi"], ["p", "pi"], ["m", "mi"], ["w", "wi"]];
const irregular = [
  [/^(.*)mia$/u, (p) => ["mam", "masz", "ma", "mamy", "macie", "mają"].map(x => p + x)],
  [/^(.*)wiedzia$/u, (p) => ["wiem", "wiesz", "wie", "wiemy", "wiecie", "wiedzą"].map(x => p + x)],
  [/^(za)?chcia$/u, (p) => e((p ?? "") + "chc")],
  [/^(.*)da$/u, (p) => [p + "dadzą", ...e(p + "daj")]],
  [/^(.*)sta$/u, (p) => [p + "staną", p + "stanę", ...e(p + "stani"), ...e(p + "staj"), p + "stoi", p + "stoją", p + "stoję"]],
  [/^(.*?)(?:(?<=ze|de|be)|e)?bra$/u, (p) => [...e(p + "bierz", p + "bior"), ...a(p + "bier")]],
  [/^(.*)sła$/u, (p) => a(p + "sył")],
  [/^(.*)jecha$/u, (p) => [...e(p + "jedzi", p + "jad"), p + "jeździ", p + "jeżdżą", p + "jeżdża", p + "jeżdżają"]],
  [/^(.*)złoży$/u, (p) => a(p + "skład")],
  [/^(.*)łoży$/u, (p) => a(p + "kład")],
  [/^(.*)tworzy$/u, (p) => a(p + "twier")],
  [/^(.*)wzię$/u, (p) => [...e(p + "weźmi", p + "wezm"), ...e("bierz", "bior")]],
  [/^(.*?)(od|pod|ob|z|roz)?ję$/u, (p, q) => q ? [...e(p + q + "ejmi", p + q + "ejm"), ...e(p + q + "ejmuj")] : [...e(p + "jmi", p + "jm"), ...e(p + "jmuj")]],
  [/^(.*)czę$/u, (p) => [...e(p + "czni", p + "czn"), ...a(p + "czyn")]],
  [/^(.*)mknę$/u, (p) => a(p + "myk")],
  [/^(.*)czerpnę$/u, (p) => a(p + "czerp")],
  [/^(.*)(?:szed|sz)$/u, (p) => {
    const q = p === "po" ? "pó" : /[^aeiouyąęó]$/u.test(p) ? p + "e" : p;
    return [...(q ? e(q + "jdzi", q + "jd") : e("idzi", "id")), ...i(p + "chodz")];
  }],
  [/^(.*)zna?laz$|^(.*)znale[zź]$/u, (p, q) => [...e((p ?? q) + "znajdzi", (p ?? q) + "znajd"), ...e((p ?? q) + "znajduj")]],
  [/^(.*)(?:nios|nies|nieś)$/u, (p) => [...e(p + "niesi", p + "nios"), ...i(p + "nos")]],
  [/^(.*)(?:wioz|wiez|wieź)$/u, (p) => [...e(p + "wiezi", p + "wioz"), ...i(p + "woz")]],
  [/^(.*)(?:wiod|wied)$/u, (p) => e(p + "wiedzi", p + "wiod")],
  [/^(.*)rós$|^(.*)ros$/u, (p, q) => [...e((p ?? q) + "rośni", (p ?? q) + "rosn"), ...a((p ?? q) + "rast")]],
  [/^(.*)mog$/u, (p) => [...e(p + "moż", p + "mog"), ...a(p + "mag")]],
  [/^(.*)jad$|^(.*)jed$/u, (p, q) => [(p ?? q) + "je", (p ?? q) + "jem", (p ?? q) + "jemy", (p ?? q) + "jedzą", ...a((p ?? q) + "jad")]],
  [/^(.*)kład$/u, (p) => e(p + "kładzi", p + "kład")],
  [/^(.*)by$/u, (p) => p ? e(p + "będzi", p + "będ") : []],
  [/^(.*)rwa$/u, (p) => e(p + "rwi", p + "rw")],
  [/^(.*)pięe?$/u, (p) => e(p + "pni", p + "pn")],
  [/^(.*)(?:cią|cię)$/u, (p) => e(p + "tni", p + "tn")],
  [/^prowadzi$/u, () => i("prowadz")],
  [/^(.*)spa$/u, (p) => i(p + "śp")],
];
const prefix = /^wz(?=ros)|^(?:za|na|po|wy|u|o|s|ś|z|przy|prze|od|roz)(?=\p{L}{4})/u;
const known = new Map();

// „Przyjęła”, „przyjęli”, „przyjęto” i „przyjęty” mają wspólny temat „przyję”.
const closed = (x) => x.replace(/ą$/u, "ę").replace(/ó(?=[^aeiouyąęó]$)/u, "o").replace(/i?e$/u, (m) => m === "ie" ? "ia" : "a").replace(/nieś$|nies$/u, "nios");
const nouns = /^(?:dział|zakład|udział|przedział|podział|rozdział|oddział|wydział|materiał|artykuł|protokół|kapitał|kanał|stół|dół|tył|styl|skład|szczegół|zespół|kościół|szpital|tytuł|przemysł|pomysł|zmysł|umysł|poseł|węzeł|orzeł|ogół|metal|styl|wał|cał|mał|biał|był(?=ych|ym)|szkoła|skała|chwała|siła|pszczoła|reguła|formuła|tabliczka|jeśli|jeżeli|czyli|niżeli|aniżeli|to|ta|te|ten|lato|złoto|błoto|konto|auto|miasto|często|prosto|ciasto|święto|państwo|około|dużo|rano|wino|okno|pismo|prawo|ono|grono|gniazdo|kolano|siano|wiano|jasno|trudno|późno|łatwo|ponadto|przeto|oto|dlatego|zamiast|strona|cena|ilość|data|opłata|wpłata|wypłata|kwota|lata|rata|wada|zasada|minuta|godzina|rodzina|firma|zmiana|wymiana|sprawa|ściana|kolumna|umowa)$/u;

// „Wykona”, „przeczyta”, „zapyta” i „pamięta” to formy osobowe, choć kończą się jak imiesłowy „złożona” czy „zajęta”.
const finiteA = /^(?:wy|do|po|prze|s|za|u)?kona$|^(?:prze|od|w|do|wy|za|po|s|roz)?czyta$|^(?:za|do|wy|od|roz|po|s)?pyta$|^(?:s|po|prze|u|wy|za)?chwyta$|^(?:za|s)?pamięta$|^(?:po|przy)?wita$/u;

export function roots(word) {
  if (nouns.test(word) || finiteA.test(word)) return null;
  let m = word.match(/^(\p{L}{1,}?)(?:ł(?:[ae][mś]|[aoy])?|łyśmy|łyście)$/u) ?? word.match(/^(\p{L}{1,}?)li(?:śmy|ście)?$/u);
  // Temat formy przeszłej ma samogłoskę („szedł”, „rósł”), a skrót „zł” w „100 zł” jej nie ma.
  if (m && /[aąeęiouyórsśzźdgk]$/u.test(m[1]) && /[aąeęioóuy]/u.test(m[1])) {
    const s = m[1].endsWith("e") && !/li/u.test(word.slice(m[1].length)) ? m[1] : closed(m[1]);
    return { kind: "finite", list: [s] };
  }
  m = word.match(/^(\p{L}{2,}?)([nt])(y|a|e|o|i|ego|ej|ych|ym|ą|ymi)$/u);
  if (!m) return null;
  const [, x, sign, end] = m, list = [];
  if (sign === "t") {
    if (/ę$/u.test(x)) list.push(x);
    else if (/(?:ar|y|i|u)$/u.test(x)) list.push(x);
  } else if (/[ao]$|ie$/u.test(x)) {
    if (/a$/u.test(x)) list.push(x);
    else {
      // „Złożono” i „złożył”, „zgłoszono” i „zgłosił”, „wypłacono” i „wypłacił”, „wniesiono” i „wniósł”.
      const t = x.replace(/(?:o|ie)$/u, "");
      list.push(t.replace(/i$/u, "") + "i", t + "y");
      for (const [from, to] of [["szcz", "ści"], ["szcz", "st"], ["żdż", "ździ"], ["sz", "si"], ["ż", "zi"]]) if (t.endsWith(to === "st" ? "szcz" : from)) list.push(t.slice(0, -from.length) + to);
      if (/si$/u.test(t)) list.push(t.slice(0, -1).replace(/nies$/u, "nios"));
      if (/zi$/u.test(t)) list.push(t.slice(0, -1).replace(/wiez$/u, "wioz"));
    }
  }
  return list.length ? { kind: end === "o" ? "impersonal" : "participle", list } : null;
}

// „Zwiększenie” i „zwiększył”, „usunięcie” i „usunęli”, „budowa” i „zbudowaliśmy”: rzeczownik też nazywa czynność.
const deeds = { budow: "budowa", rozbudow: "rozbudowa", przebudow: "przebudowa", odbudow: "odbudowa", napraw: "naprawi", popraw: "poprawi", wymian: "wymieni", zmian: "zmieni", zakup: "kupi", sprzedaż: "sprzeda", remont: "remontowa", zakaz: "zakaza", likwidacj: "likwidowa" };
const ending = "(?:e|u|a|em|ami|om|ach)";
const deed = [
  [new RegExp(`^(\\p{L}{2,})ani${ending}$`, "u"), (x) => [x + "a"]],
  [new RegExp(`^(\\p{L}{2,})eni${ending}$`, "u"), (x) => roots(x + "ony")?.list],
  [new RegExp(`^(\\p{L}{2,})ęci${ending}$`, "u"), (x) => [x + "ę", x.replace(/i$/u, "") + "ę"]],
  [new RegExp(`^(\\p{L}{2,}(?:ar|y|i|u))ci${ending}$`, "u"), (x) => /twar$/u.test(x) ? [x, x.replace(/twar$/u, "tworzy")] : [x]],
  [/^(\p{L}{3,})acj(?:a|i|ę|ą|e|om|ami|ach)$/u, (x) => [x + "owa", "z" + x + "owa", "prze" + x + "owa"]],
  [/^(\p{L}{4,}?)(?:[aąęyiou]|ie|em|owi|ami|om)?$/u, (x) => Object.hasOwn(deeds, x) ? ["", "z", "wy", "na", "za", "po"].map(y => y + deeds[x]) : null],
];
export function nounDeed(word) {
  for (const [form, make] of deed) {
    const m = word.match(form), list = m && make(m[1]);
    if (list) return list;
  }
  return null;
}

export function later(s) {
  const out = [];
  for (const [form, make] of irregular) {
    const m = s.match(form);
    if (m) out.push(...make(...m.slice(1)));
  }
  const x = s.slice(0, -1), last = s.at(-1);
  if (last === "a") {
    out.push(...a(x), ...e(s + "j"), ...e(x + "uj"), ...e(x + "ej"));
    if (/(?:ow|yw|iw)$/u.test(x)) out.push(...e(x.slice(0, -2) + "uj"));
    for (const [from, to] of alternate) if (x.endsWith(from)) out.push(...e(x.slice(0, -from.length) + to));
    if (/(?:sz|ż|cz|rz)$/u.test(x)) out.push(...y(x));
    if (/i$/u.test(x)) out.push(...i(x.slice(0, -1)), ...["em", "esz", "e", "emy", "ecie", "eją"].map(z => x + z), ...e(x + "ej"));
    if (/l$/u.test(x)) out.push(...i(x));
  } else if (last === "i") {
    const h = hard(x);
    out.push(...i(x), ...both(h, a), ...e(x + "uj"), ...e(h + "uj"), ...e(s + "j"));
    if (/n$/u.test(x)) out.push(...both(x + "i", a));
  } else if (last === "y") {
    out.push(...y(x), ...both(x, a), ...e(s + "j"), ...e(x + "uj"), ...a(s + "w"));
    if (x.endsWith("rz")) out.push(...e(x.slice(0, -1) + "uj"));
    if (x.endsWith("ż")) out.push(...e(x.slice(0, -1) + "guj"));
  } else if (last === "ę") {
    out.push(...e(x + "i", x));
    if (x.endsWith("n")) out.push(...a(x.slice(0, -1)), ...a(x.slice(0, -1) + "j"), ...e(x.slice(0, -1) + "j"), ...a(x.slice(0, -1) + "w"), ...a(x.slice(0, -1).replace(/u$/u, "uw")));
  } else if (last === "u") out.push(...e(s + "j"));
  else if (/ar$/u.test(s)) {
    const p = s.slice(0, -2);
    out.push(...e(p + "rz", p + "r"), ...a(p + "ier"), ...y(p + "orz"));
  } else {
    const n = s.replace(/s$/u, "ś").replace(/z$/u, "ź");
    out.push(...e(n + "ni", s + "n"), ...a(s), ...e(s));
  }
  return out;
}
function past(word) {
  let entry = known.get(word);
  if (entry !== undefined) return entry;
  entry = roots(word);
  if (entry) {
    const bare = entry.list.map(x => x.replace(prefix, "")).filter((x, n) => x !== entry.list[n]);
    entry.forms = new Set([...entry.list, ...bare].flatMap(later));
    if (entry.list.some(x => report.test(x))) entry.forms = new Set([...entry.forms].filter(x => promise.test(x)));
    entry.forms.delete(word);
  }
  if (known.size > 20000) known.clear();
  known.set(word, entry);
  return entry;
}

// Czasowniki relacji: „autor twierdził” i „autor twierdzi” podają tę samą treść, ale „autor przedstawi” to zapowiedź.
const report = /^(?:s?twierdzi|poda|podawa|wskaza|wskazywa|wykaza|wykazywa|pokaza|pokazywa|opisa|opisywa|pisa|napisa|uważa|mówi|powiedzia|podkreśli|podkreśla|zauważy|zauważa|wyjaśni|wyjaśnia|wynika|wynikną|sugerowa|zalec[ia]|dowodzi|dowi[eo]d|omówi|omawia|przedstawi|przedstawia|prezentowa|zaprezentowa|cytowa|potwierdzi|potwierdza|zwraca|przypomnia|przypomina|doda|dodawa|oznacza|zna|rozumia|prosi|poprosi|dziękowa|podziękowa|zachęca)$/u;
const promise = /^(?:(?:napisz|opisz|pokaż|wskaż|wykaż|zaprezentuj|podziękuj)(?:ę|ą|esz|e|emy|ecie)|(?:stwierdzi|podkreśli|zauważy|wyjaśni|omówi|przedstawi|potwierdzi|poprosi|przypomni)(?:sz|my|cie)?|stwierdzą|podkreślą|zauważą|wyjaśnią|omówią|przedstawią|potwierdzą|poproszą|przypomną|(?:po|do)da(?:m|sz|my|cie|dzą)?|powie(?:m|sz|my|cie|dzą)?)$/u;
// Po tych słowach forma na „-ł” nie opisuje przeszłości albo zdanie mówi o każdym takim przypadku.
const unreal = /^(?:by|aby|żeby|iżby|ażeby|oby|gdyby|jakby|bym|byś|byśmy|byście|(?:aby|żeby|gdyby|oby|jakby)(?:m|ś|śmy|ście)|niech|powinien|powinna|powinno|powinni|powinny|lepiej)$/u;
const generic = /^(?:jeśli|jeżeli|jak|gdy|gdyby|kiedy|kto|kogo|komu|ktokolwiek|zanim|dopóki|aż|póki|ilekroć|skoro|odkąd)$/u;
const persons = /^(?:os[oó]b|każd|wszys|ci$|ten$|tych$|tym$|t[aeąę]$|kandydat|uczestni|pracowni|klien|podatni|ucz[eń]|student)/u;
const ahead = /^będ(?:ę|zie|ą|ziesz|ziemy|ziecie)$/u;
const passed = /^(?:był(?:[aoy]|[ae][mś]|yśmy|yście)?|byli(?:śmy|ście)?|został(?:[aoy]|[ae][mś]|yśmy|yście)?|zostali(?:śmy|ście)?|bywał[aoy]?)$/u;
const coming = /^(?:zostan(?:ie|ą|ę|iesz|iemy|iecie)|będ(?:ę|zie|ą|ziesz|ziemy|ziecie))$/u;
const was = /^(?:był(?:[aoy]|[ae][mś]|yśmy|yście)?|byli(?:śmy|ście)?)$/u;
const is = /^(?:jest(?:em|eś|eśmy|eście)?|są|będ(?:ę|zie|ą|ziesz|ziemy|ziecie))$/u;
const now = /^(?:jest(?:em|eś|eśmy|eście)?|są)$/u;
// „Sklep jest otwarty w niedzielę” i „sklep będzie otwarty w niedzielę” mówią o tym samym dniu, a „po zalogowaniu
// formularz jest widoczny” i „formularz będzie widoczny” o tym samym kroku: termin lub warunek wyrównuje czas.
const anchor = /^(?:jutro|jutrzejsz\p{L}*|pojutrze|dziś|dzisiaj|dzisiejsz\p{L}*|wieczorem|potem|później|następnie|wtedy|wówczas|odtąd|docelowo|przyszł\p{L}*|następn\p{L}*|kolejn\p{L}*|najbliższ\p{L}*|nadchodząc\p{L}*|przypadku|razie|wypadku|chwilę|moment|poniedziałek|wtorek|środę|czwartek|piątek|sobotę|niedzielę|stycz\p{L}*|lut(?:y|ego|ym)|mar(?:zec|ca|cu)|kwie\p{L}*|maj|maja|maju|czerw(?:iec|ca|cu)|lip(?:iec|ca|cu)|sierp\p{L}*|wrze(?:sień|śnia|śniu)|październik\p{L}*|listopad\p{L}*|grud(?:zień|nia|niu)|(?:19|20)\d\d)$/u;
const anchored = (words) => /^po$/u.test(words[0]?.word ?? "") || words.some((x, n) => anchor.test(x.word) || (/^(?:po|przed|podczas)$/u.test(x.word) && /[nc]iu$/u.test(words[n + 1]?.word ?? "")) || (x.word === "za" && /^(?:\d+|tydzień|tygodnie?|miesiąc|miesiące|rok|lata|godzinę|godziny|dzień|dni|kwadrans)$/u.test(words[n + 1]?.word ?? "")));
// „Obecnie” i „wkrótce” same mówią, kiedy coś się dzieje, więc nie wyrównują czasu tak jak data.
const phrases = (list) => list.map(x => x.split(" "));
const soon = phrases(["wkrótce", "niebawem", "niedługo", "w najbliższym czasie", "w najbliższej przyszłości", "w niedalekiej przyszłości"]);
const today = phrases(["obecnie", "aktualnie", "teraz", "w tej chwili", "w chwili obecnej", "w obecnej chwili", "na chwilę obecną"]);
// „Wkrótce po otwarciu” liczy czas od zdarzenia, a nie od dziś.
const relative = /^(?:po|przed|potem|później|przedtem)$/u;
// „Przygotowujemy aplikację” zapowiada to samo co „wkrótce udostępnimy aplikację”.
const preparing = /^(?:przygotow|planuj|pracuj|testuj|kończ|finalizuj|zamierza|prac[aeęy]?$)/u;
function moment(words) {
  const out = { soon: null, now: null, bare: [] };
  for (let n = 0; n < words.length;) {
    const at = (list) => list.find(x => x.every((w, k) => words[n + k]?.word === w));
    let hit = at(soon), kind = "soon";
    if (hit && relative.test(words[n + hit.length]?.word ?? "")) hit = null;
    if (!hit) { hit = at(today); kind = "now"; }
    if (hit) { out[kind] ??= words[n + hit.length - 1]; n += hit.length; continue; }
    if (words[n].word !== "już") out.bare.push(words[n]);
    n++;
  }
  return out;
}
export const loose = new Set("w we z ze na do od o u po przed pod nad przy dla się i a oraz lub albo ale nie że to ten ta te tego tej tym jest są był była było były będzie będą został została zostało zostały zostali zostanie zostaną przez jego jej ich".split(" "));

// „Planujemy otwarcie sklepu” mówi o zamiarze, a „otworzyliśmy sklep” o tym, co już się stało.
const aims = /^(?:plan(?:|y|u|em|ów|ach|ie|ami|owa\p{L}+|uj\p{L}+)|zaplanowa\p{L}+|zamierza\p{L}*|zamiar(?:|u|em)|chc(?:ę|ą|esz|e|emy|ecie|ieli?(?:śmy|ście)?|iał\p{L}*)|pragn\p{L}+|prób(?:a|y|ę|ą|uj\p{L}+|owa\p{L}+)|spróbuj\p{L}*|usiłuj\p{L}+|usiłowa\p{L}+|stara(?:m|sz|my|cie|ją|ł\p{L}*|li\p{L}*|nia)?|postara\p{L}+|obiecuj\p{L}+|obieca\p{L}+|ma|mają|masz|macie|mam|mamy|miał[aoy]?|mieli(?:śmy|ście)?|miał[ay]?(?:m|ś|śmy|ście)|aby(?:m|ś|śmy|ście)?|żeby(?:m|ś|śmy|ście)?|by)$/u;
// Po tych słowach zamiar wyraża rzeczownik: „ma na celu skrócenie kolejek”, „dąży do ograniczenia emisji”.
const goals = /^(?:cel(?:|e|u|em|ów|ami|ach)|dąż(?:y|ą|ymy|ył\p{L}*|yli\p{L}*)|zmierza(?:|ją|my|ł\p{L}*|li\p{L}*)|prac(?:uj\p{L}+|owa\p{L}+|e)|przygotow(?:uj\p{L}+|ania)|rozważa(?:|ją|my|ł\p{L}*|li\p{L}*)|proponuj\p{L}+|zaproponowa\p{L}+|zapowiada(?:|ją|my|ł\p{L}*|li\p{L}*)|zapowiedzi(?:ał\p{L}*|eli))$/u;
const noted = /^(?:plan|zaplanowa|zamiar|prób(?:a|y|ę|ą)$|stara(?:nia)$)/u;
// „Po zakończeniu remontu” wskazuje czas, a nie zamierzoną czynność.
const timing = /^(?:po|przed|podczas|trakcie|czasie|mimo|pomimo|powodu|wskutek|dzięki|przez|od|przy|bez|wobec)$/u;
// „Celem badania była ocena” i „w badaniu oceniono”: cel opracowania i jego opis mówią to samo.
const study = /^(?:z?bada|z?analizowa|przeanalizowa|oceni|ocenia|porówna|porównywa|sprawdzi|sprawdza|określi|określa|przybliży|przybliża|zmierzy|zweryfikowa|weryfikowa|poszuka|rozważy)$/u;

export const key = (word) => word.replace(/ó/gu, "o").replace(/(?:ami|ach|ich|ych|ymi|imi|iem|ego|emu|owi|ów|om|em|ie|ej|ią|ię|ia|iu|ii|[aąeęioóuy])$/u, "").slice(0, 5) || word;

// „Otwierać” i „otworzysz”, „zamawianie” i „zamówisz”: ta sama czynność w drugim aspekcie.
const aspects = new Map();
export function kin(word, forms) {
  const m = word.match(/^(\p{L}{3,}[aiyę])(?:ć|sz|my|cie)?$/u);
  if (!m) return false;
  if (!aspects.has(m[1])) { if (aspects.size > 5000) aspects.clear(); aspects.set(m[1], later(m[1])); }
  return aspects.get(m[1]).some(x => x.length > 4 && forms.has(x));
}

export const sentence = /[^.!?\n]+(?:[.!?](?!\p{Zs}|\n|$)[^.!?\n]*|\n(?!\n)[^.!?\n]*)*[.!?]*/gu;
function read(text) {
  const out = [];
  for (const m of text.matchAll(sentence)) {
    const words = [...m[0].toLowerCase().matchAll(/[\p{L}\p{N}]+|[,;:]/gu)].map(x => ({ word: x[0], bare: x[0].replace(prefix, ""), at: m.index + x.index }));
    if (words.length < 2 || words.length > 120) continue;
    out.push({ words, text: words.map(x => x.word).join(" ") });
  }
  return out;
}
// Zdania bez zmian odpadają od razu, powtórzone liczą się osobno.
export function changed(left, right) {
  const count = new Map();
  for (const x of right) count.set(x.text, (count.get(x.text) ?? 0) + 1);
  return left.filter(x => {
    const n = count.get(x.text) ?? 0;
    if (n) count.set(x.text, n - 1);
    return !n;
  });
}
function analyse(row, place) {
  row.place = place;
  row.done = []; row.next = []; row.plan = intended(row.words); row.copula = { was: null, is: null, now: null, will: null };
  row.time = moment(row.words);
  row.bare = row.time.bare;
  row.anchored = anchored(row.bare);
  const { words } = row;
  let open = 0, mode = "";
  for (let n = 0; n < words.length; n++) {
    const { word } = words[n];
    if (/^[,;:]$/u.test(word)) { open = n + 1; mode = ""; continue; }
    if (unreal.test(word)) mode = "unreal";
    else if (generic.test(word) || (/^któr/u.test(word) && words.slice(Math.max(0, n - 5), n).some(x => persons.test(x.word)))) mode ||= "generic";
    const clause = () => {
      const list = [];
      for (let k = open; k < words.length && !/^[,;:]$/u.test(words[k].word); k++) list.push(words[k].word);
      return list;
    };
    if (was.test(word) && !mode) row.copula.was ??= words[n];
    if (is.test(word) && !mode) row.copula.is ??= words[n];
    if (now.test(word) && !mode) row.copula.now ??= words[n];
    // „Wniosek jest rozpatrzony” to stan dziś, a „wniosek zostanie rozpatrzony” tylko zapowiedź.
    if (coming.test(word) && !mode) row.copula.will ??= words[n];
    if (passed.test(word) || coming.test(word)) continue;
    // „Będziemy wysyłać” i „będziemy wysyłali” to ten sam czas.
    if (/[aeiyuąó]ć$/u.test(word) && clause().some(x => ahead.test(x))) {
      row.next.push({ ...words[n], entry: { list: [closed(word.slice(0, -1))] }, inf: true });
      continue;
    }
    const entry = past(word);
    if (!entry || mode === "unreal" || mode === "generic") {
      if (entry) row.next.push({ ...words[n], entry, skip: true });
      continue;
    }
    if (entry.kind === "participle") {
      const list = clause(), near = list.filter(x => passed.test(x) || coming.test(x));
      // „Jest naprawiona” to wynik, a „jest naprawiana” to czynność w toku: rozróżnia je temat czasownika.
      if (!near.length) {
        const state = list.some(x => /^(?:jest|są)$/u.test(x));
        const own = state ? { ...entry, list: entry.list.flatMap(x => [x, x.replace(/[yio]wa$/u, "uje")]) } : entry;
        row.next.push({ ...words[n], entry: own, skip: true, state });
        continue;
      }
      (near.some(x => passed.test(x)) ? row.done : row.next).push({ ...words[n], entry });
    } else if (entry.kind === "finite" && clause().some(x => ahead.test(x))) row.next.push({ ...words[n], entry });
    else row.done.push({ ...words[n], entry });
  }
  const keys = list => new Set(list.filter(x => /^[\p{L}\p{N}]/u.test(x.word) && !loose.has(x.word) && !was.test(x.word) && !is.test(x.word)).map(x => key(x.word)));
  row.keys = keys(words);
  row.core = keys(row.bare);
  row.set = new Map(words.map(x => [x.word, x]));
  return row;
}
function intended(words) {
  const out = [];
  for (let n = 0; n < words.length; n++) {
    const { word } = words[n], goal = goals.test(word);
    if (!goal && !aims.test(word)) continue;
    let start = n, end = n;
    while (end + 1 < words.length && !/^[,;:]$/u.test(words[end + 1].word)) end++;
    // „Skrócenie kolejek to nasz cel”.
    if (/^cel/u.test(word)) while (start > 0 && !/^[,;:]$/u.test(words[start - 1].word)) start--;
    for (let k = start; k <= end; k++) {
      const x = words[k].word;
      const list = /[aeiyuąó]ć$/u.test(x) ? [closed(x.slice(0, -1))]
        : (goal || noted.test(word)) && !timing.test(words[k - 1]?.word ?? "") ? nounDeed(x) : null;
      if (list && !list.some(y => report.test(y) || study.test(y))) out.push({ ...words[k], entry: { list }, plan: true });
    }
  }
  return out;
}
const akin = (p, q) => p.list.some(x => q.list.includes(x));

function shared(p, q, skip) {
  let common = 0, left = 0, right = 0;
  for (const x of p.keys) if (!skip.has(x)) { left++; if (q.keys.has(x)) common++; }
  for (const x of q.keys) if (!skip.has(x)) right++;
  return { common, rate: common / Math.max(1, Math.min(left, right)), left, right };
}

// Miejsce formy teraźniejszej lub przyszłej tego samego czasownika w zdaniu.
function found(row, entry, plans = true) {
  // „Wysłała raport” i „będzie wysyłać raport”: bezokolicznik drugiego aspektu to ten sam czasownik.
  for (const x of row.next) if (x.skip ? x.state && x.entry.list.some(y => entry.forms.has(y)) : akin(x.entry, entry) || (x.inf && kin(x.word, entry.forms))) return x;
  for (const x of row.words) if (entry.forms.has(x.word) || entry.forms.has(x.bare)) return x;
  return plans ? row.plan.find(x => akin(x.entry, entry)) ?? null : null;
}

function scan(rows, others, report) {
  // Indeks po słowach i tematach: każde zdanie ogląda tylko te, które mają ten sam czasownik.
  const byWord = new Map(), byRoot = new Map();
  const add = (map, k, v) => { if (!map.has(k)) map.set(k, []); if (map.get(k).at(-1) !== v) map.get(k).push(v); };
  for (const q of others) {
    for (const x of q.words) { add(byWord, x.word, q); if (x.bare !== x.word) add(byWord, x.bare, q); }
    for (const x of [...q.done, ...q.next, ...q.plan]) for (const r of x.entry.list) add(byRoot, r, q);
    // Bezokolicznik „podpisywać” znajduje też formy „podpisze”, „podpiszą” drugiego aspektu.
    for (const x of q.next) if (x.inf) for (const r of later(x.word.slice(0, -1))) if (r.length > 4) add(byRoot, r, q);
  }
  // Listy rosną według miejsca w tekście, więc sąsiadów wskazuje wyszukiwanie binarne.
  const closest = (list, p) => {
    if (list.length <= 24) return list;
    let low = 0, high = list.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (list[mid].place < p.place) low = mid + 1; else high = mid;
    }
    const start = Math.min(Math.max(0, low - 12), list.length - 24);
    return list.slice(start, start + 24);
  };
  for (const p of rows) for (const item of p.done) {
    if (found(p, item.entry, false)) continue;
    const pool = new Set();
    for (const r of item.entry.list) for (const q of closest(byRoot.get(r) ?? [], p)) pool.add(q);
    for (const w of item.entry.forms) for (const map of [byWord, byRoot]) if (map.has(w)) for (const q of closest(map.get(w), p)) pool.add(q);
    let best = null;
    for (const q of pool) {
      const there = found(q, item.entry), same = q.done.some(x => akin(x.entry, item.entry)) || q.next.some(x => x.skip && akin(x.entry, item.entry));
      const skip = new Set([key(item.word), ...(there ? [key(there.word)] : [])]);
      const { common, rate } = shared(p, q, skip);
      const score = rate + common / 100 - Math.abs(p.place - q.place) / 1e6 + (same ? 1e-3 : 0);
      if (!best || score > best.score) best = { q, there, same, common, rate, score };
    }
    if (!best?.there || best.same || !best.common || best.rate < 0.5) continue;
    report(p, item, best.q, best.there);
  }
}

export function locate(text) {
  const starts = [0];
  for (let n = text.indexOf("\n"); n >= 0; n = text.indexOf("\n", n + 1)) starts.push(n + 1);
  // Kolumna liczy się od poprzedniego miejsca w tym samym wierszu, więc długi akapit nie spowalnia odczytu.
  let last = { line: -1, at: 0, column: 0 };
  return ({ at, word }) => {
    let low = 0, high = starts.length - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (starts[mid] <= at) low = mid; else high = mid - 1;
    }
    if (last.line !== low || last.at > at) last = { line: low, at: starts[low], column: 0 };
    last = { line: low, at, column: last.column + [...text.slice(last.at, at)].length };
    return { line: low + 1, column: last.column + 1, frag: text.slice(at, at + word.length) };
  };
}

// Osoba formy osobowej: „wysyłamy” i „będziemy” to obie pierwsza osoba liczby mnogiej.
const person = (w) => /my$/u.test(w) ? 4 : /cie$/u.test(w) ? 5 : /sz$/u.test(w) ? 2 : /(?:ę|[ae]m)$/u.test(w) ? 1 : /ą$/u.test(w) ? 6 : /[aeiy]$/u.test(w) ? 3 : 0;
const auxPerson = { będę: 1, będziesz: 2, będzie: 3, będziemy: 4, będziecie: 5, będą: 6 };
// „Prosimy o kontakt” i „będziemy prosić o kontakt”, „dziękujemy” i „będziemy wdzięczni” to grzecznościowe formuły tej samej prośby.
const courtesy = /^(?:po)?(?:pros|prosz|dzięk)/u;
// Po przyimku stoi rzeczownik, a nie czasownik.
const governs = /^(?:w|we|z|ze|na|do|od|o|u|po|przed|pod|nad|przy|dla|bez|przez|za|między|wobec|według|oprócz|obok|około|ku|dzięki)$/u;
const finiteLike = (w) => /^\p{L}{3,}$/u.test(w) && !courtesy.test(w) && !nouns.test(w) && !loose.has(w) && !is.test(w) && !passed.test(w) && !coming.test(w) && !roots(w);
// Czas teraźniejszy czasownika z bezokolicznika: „wysyłać” → „wysyłamy”, „płacić” → „płacimy”.
function present(stem) {
  const x = stem.slice(0, -1), last = stem.at(-1);
  if (last === "a") return [...a(x), ...(/(?:ow|yw|iw)$/u.test(x) ? e(x.slice(0, -2) + "uj") : [])];
  if (last === "i") return i(x);
  if (last === "y") return y(x);
  return [];
}
// „Wysyłamy” i „będziemy wysyłać”: czas teraźniejszy wobec przyszłego złożonego.
function compound(single, aux, verb) {
  if (!finiteLike(single) || person(single) !== auxPerson[aux]) return false;
  const list = /[aeiyuąó]ć$/u.test(verb) ? [closed(verb.slice(0, -1))] : roots(verb)?.kind === "finite" ? roots(verb).list : [];
  return list.some(s => present(s).includes(single));
}

// „Kupił” i „nabędzie”: inny czasownik w tym samym miejscu, ale też inny czas. Forma przeszła musi mieć
// samogłoskę przed „ł” lub „li” albo znane zakończenie „-arł”, „-ósł”, „-ógł”, „-ekł” („zawarł”, „wniósł”, „pomógł”),
// bo „źródło”, „hasło” czy „sygnał” to rzeczowniki, a osoba obu form musi się zgadzać.
const pastForm = /(?:[aeiyuęąó]|[aeo]r|[óo]s|[óo]g|[eo]k)(?:ł(?:[aoy]|[ae][mś]|yśmy|yście)?|li(?:śmy|ście)?)$/u;
const pastNouns = /^(?:\p{L}*[oó]ł[oa]?|ciało|działo|sygnał\p{L}*|upał|zapał|potencjał|generał|kryształ|rytuał|ideał\p{L}*|finał|sandał|regał|zawał|szał|personel|personał|minerał|arsenał|kardynał|trybunał|kwartał|kanał|kapitał|materiał|oryginał|(?:od|pod|prze|roz|wy|u)?dział|michał|paweł|\p{L}*tytuł|\p{L}*artykuł|partykuł|moduł|reguł|dzieł|haseł|krzeseł|źródeł|węzeł|orzeł|kieł|perł\p{L}*|posła|posły|osł\p{L}*|orł\p{L}*|karł\p{L}*|\p{L}*wiosł\p{L}*|rzemiosł\p{L}*|piekł\p{L}*|mała|cała|biała|stała|trwała|dojrzała|wspaniała|doskonała|śmiała|zuchwała|ospała|przestarzała|nieśmiała)$/u;
const pastPerson = (w) => /(?:łem|łam)$/u.test(w) ? 1 : /(?:łeś|łaś)$/u.test(w) ? 2 : /(?:liśmy|łyśmy)$/u.test(w) ? 4 : /(?:liście|łyście)$/u.test(w) ? 5 : /(?:li|ły)$/u.test(w) ? 6 : 3;
// Rzeczowniki odczasownikowe i przymiotniki: „zakończenie”, „możliwości”, „nowa”, „rosnący”.
const nominal = /(?:ow|sk|ck|ąc)[aąeiy]$|(?<!st)[ae]nie$|ości$|cj[aię]$/u;
// Czas teraźniejszy czasowników relacji: „autor opisał” i „autor przedstawia” podają tę samą treść.
const telling = /^(?:twierdz|stwierdza|poda|wskazuj|wykazuj|pokazuj|opisuj|pisz|uważ|mówi|podkreśla|zauważa|wyjaśnia|wynika|sugeruj|zaleca|dowodz|omawia|przedstawia|prezentuj|cytuj|potwierdza|zwraca|przypomina|dodaj|oznacza|zna|rozumie|pros|dziękuj|zachęca)/u;
function swapped(before, after, strict) {
  if (!pastForm.test(before) || pastNouns.test(before) || passed.test(before) || aims.test(before) || roots(before)?.kind !== "finite") return false;
  if (roots(before).list.some(x => report.test(x))) return false;
  if (!finiteLike(after) || nominal.test(after) || telling.test(after) || /[aeiyuąó]ć$/u.test(after)) return false;
  const p = pastPerson(before);
  // „Trwała” i „istotna” to przymiotniki. Przy tym samym dopełnieniu („udzieliła dotacji”, „przyzna dotację”) to już czasowniki.
  if (strict && p === 3 && /ła$/u.test(before) && /a$/u.test(after)) return false;
  return person(after) === p;
}

// To samo dopełnienie w innej formie: „kredytu” i „kredyt”, „umowę” i „umowy”. Inny wyraz („kredytu” i „pożyczki”) nie wystarcza.
function object(a, b) {
  a = a.toLowerCase(); b = b.toLowerCase();
  if (a === b) return false;
  let n = 0;
  while (n < a.length && a[n] === b[n]) n++;
  return n >= 4 && n >= Math.min(a.length, b.length) - 2 && Math.abs(a.length - b.length) <= 2;
}

// Skrót zdania z jedną luką: zdania, w których „będziemy wysyłać” stoi w miejscu jednego słowa, dostają ten sam klucz.
function holes(list) {
  const map = new Map();
  const hash = (s) => { let h = 2166136261; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619); return h >>> 0; };
  for (const row of list) {
    const words = row.bare;
    if (row.anchored || words.some(x => unreal.test(x.word) || generic.test(x.word))) continue;
    const hs = words.map(x => hash(x.word)), pre = [0], suf = Array(words.length + 1).fill(0);
    for (let n = 0; n < words.length; n++) pre.push((Math.imul(pre[n], 31) + hs[n]) >>> 0);
    for (let n = words.length - 1; n >= 0; n--) suf[n] = (Math.imul(suf[n + 1], 37) + hs[n]) >>> 0;
    const add = (n, span, kind) => {
      const k = `${kind}${n}:${words.length - span}:${pre[n]}:${suf[n + span]}`;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push({ row, n, span, kind });
    };
    for (let n = 0; n < words.length; n++) {
      if (!/^\p{L}/u.test(words[n].word)) continue;
      add(n, 1, "");
      if (!/^\p{L}/u.test(words[n + 1]?.word ?? "")) continue;
      if (Object.hasOwn(auxPerson, words[n].word)) add(n, 2, "");
      // „Udzielił kredytu” i „przyzna kredyt”: czasownik razem z dopełnieniem w innym przypadku.
      else if (pastForm.test(words[n].word) || finiteLike(words[n].word)) add(n, 2, "v");
    }
  }
  return map;
}
const same = (p, q, n, span, m, other) => {
  const x = p.bare.map(w => w.word), y = q.bare.map(w => w.word);
  return x.slice(0, n).join(" ") === y.slice(0, m).join(" ") && x.slice(n + span).join(" ") === y.slice(m + other).join(" ");
};

export function compareTenses(rows, changes) {
  const texts = rows.map(lines => lines.join("\n"));
  if (texts[0] === texts[1]) return;
  const all = texts.map(read);
  const left = changed(all[0], all[1]), right = changed(all[1], all[0]);
  if (!left.length || !right.length) return;
  left.forEach(analyse); right.forEach(analyse);
  const places = texts.map(locate), taken = [new Set(), new Set()];
  // Przekazanie rzeczy („Adam przekazał Ewie list”) opisuje już odczyt zdarzeń.
  const events = changes.filter(c => c.id === "CZAS" && c.before?.frag && c.after?.frag);
  // „Ola miała podpisać umowę” i „Ola podpisała umowę”: zamiar i wykonanie całego zdania mają już własny sygnał.
  const stages = changes.filter(c => /^(?:WYKONANIE|TERMIN-ETAPU|ZLECENIE)$/u.test(c.id) && c.before?.frag && c.after?.frag);
  const within = (x, e) => e.line === x.line ? e.column <= x.column && x.column < e.column + [...e.frag].length : e.line < x.line && x.line <= e.line + e.frag.split("\n").length - 1;
  const push = (p, x, q, y, turned) => {
    const [first, second] = turned ? [[q, y], [p, x]] : [[p, x], [q, y]];
    // Jedno zdanie daje jeden alarm, nawet gdy czas zmieniły dwa czasowniki.
    if (taken[0].has(first[0]) || taken[1].has(second[0])) return;
    taken[0].add(first[0]); taken[1].add(second[0]);
    const before = places[0](first[1]), after = places[1](second[1]);
    if ([...events, ...(x.plan || y.plan ? stages : [])].some(c => within(before, c.before) || within(after, c.after))) return;
    changes.push({ id: "CZAS", before, after });
  };
  scan(left, right, (p, x, q, y) => push(p, x, q, y, false));
  scan(right, left, (p, x, q, y) => push(p, x, q, y, true));
  // „Sklep był otwarty” i „sklep jest otwarty”: zmienia się samo „być”. Tak samo „usługa jest bezpłatna”
  // i „usługa będzie bezpłatna”: pierwsze opisuje stan dziś, drugie tylko go zapowiada.
  const frames = (list, side, other) => {
    const map = new Map();
    for (const row of list) {
      const at = row.copula[side];
      if (!at || row.copula[other]) continue;
      if (side !== "was" && other !== "was" && (row.copula.was || row.anchored || (side === "now" && row.time.soon))) continue;
      const k = [...row.core].sort().join(" ");
      if (!map.has(k)) map.set(k, []);
      map.get(k).push([row, at]);
    }
    return map;
  };
  for (const [first, second] of [["was", "is"], ["now", "will"]]) {
    for (const [from, to, turned] of [[left, right, false], [right, left, true]]) {
      const target = frames(to, second, first);
      for (const [k, list] of frames(from, first, second)) {
        const other = k && target.get(k);
        if (!other) continue;
        for (let n = 0; n < Math.min(list.length, other.length); n++) push(list[n][0], list[n][1], other[n][0], other[n][1], turned);
      }
    }
  }
  // „Obecnie trwa nabór” i „wkrótce rozpocznie się nabór”: jedno słowo mówi o dziś, drugie o przyszłości.
  // Zdania muszą być dla siebie nawzajem najbliższe, żeby zgubione „obecnie” nie połączyło różnych zdań.
  const nearest = (to) => {
    const index = new Map();
    for (const q of to) for (const k of q.core) index.has(k) ? index.get(k).push(q) : index.set(k, [q]);
    return (p) => {
      if (p.near !== undefined) return p.near;
      const hits = new Map();
      for (const k of p.core) for (const q of index.get(k) ?? []) hits.set(q, (hits.get(q) ?? 0) + 1);
      let best = null, top = 0;
      for (const [q, n] of hits) {
        const score = 2 * n / (p.core.size + q.core.size);
        if (n / Math.min(p.core.size, q.core.size) >= 0.5 && score > top) { best = q; top = score; }
      }
      return p.near = best;
    };
  };
  const ahead = nearest(right), back = nearest(left);
  for (const [from, forth, home, turned] of [[left, ahead, back, false], [right, back, ahead, true]]) {
    for (const p of from) {
      if (!p.time.now || p.time.soon || p.words.some(x => preparing.test(x.word))) continue;
      const q = forth(p);
      if (q?.time.soon && !q.time.now && home(q) === p) push(p, p.time.now, q, q.time.soon, turned);
    }
  }
  // „Wysyłamy faktury” i „będziemy wysyłać faktury”: poza czasownikiem zdania są takie same.
  const target = holes(right);
  for (const [k, list] of holes(left)) {
    const other = target.get(k);
    if (!other) continue;
    for (const l of list) for (const r of other) {
      // „Wysyłamy” i „wyślemy” może opisywać tę samą stałą czynność, więc jedno słowo wobec jednego słowa
      // daje alarm tylko wtedy, gdy po jednej stronie stoi czas przeszły.
      if (l.span === 2 && r.span === 2 && !l.kind) continue;
      if (taken[0].has(l.row) || taken[1].has(r.row) || governs.test(l.row.bare[l.n - 1]?.word ?? "") || !same(l.row, r.row, l.n, l.span, r.n, r.span)) continue;
      const x = l.row.bare.slice(l.n, l.n + l.span), y = r.row.bare.slice(r.n, r.n + r.span);
      // Forma przeszła musi opisywać zdarzenie, a nie każdą osobę, „która złożyła wniosek”.
      const real = (row, w) => row.done.some(d => d.at === w.at);
      const hit = l.kind ? object(x[1].word, y[1].word) && ((swapped(x[0].word, y[0].word, false) && real(l.row, x[0])) || (swapped(y[0].word, x[0].word, false) && real(r.row, y[0])))
        : l.span === r.span ? (swapped(x[0].word, y[0].word, true) && real(l.row, x[0])) || (swapped(y[0].word, x[0].word, true) && real(r.row, y[0]))
        : l.span === 1 ? !l.row.time.soon && compound(x[0].word, y[0].word, y[1].word) : !r.row.time.soon && compound(y[0].word, x[0].word, x[1].word);
      if (hit) push(l.row, x[0], r.row, y[0], false);
    }
  }
}
