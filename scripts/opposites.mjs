// Podmiana słowa na przeciwne przy zachowanej reszcie zdania odwraca sens,
// choć liczby, daty i nazwy pozostają bez zmian.
import { anchorStem } from "./meaning.mjs";

// Każda grupa ma dwa bieguny. „binary” oznacza, że przeczenie jednego bieguna daje drugi.
const groups = [
  { name: "strona",
    a: /^(?:sprzedawc|sprzedając|zbywc|wynajmując|wydzierżawiając|\p{L}+odawc|zamawiając|wierzyciel|nadawc|dostawc|pow[oó]d(?:$|[auy]|em|owi|zie|ow[aie]|ami|ach|ki|ką|kę|ce|ek)|darczyńc|ubezpieczyciel)/u,
    b: /^(?:kupując|nabywc|najemc|dzierżawc|\p{L}+obiorc|wykonawc|pracowni[kc]|dłużni[kc]|odbiorc|adresa[tc]|pozwan|obdarowan|ubezpieczon)/u },
  { name: "zgoda", binary: true,
    a: /^(?:zgod[ayęąz]|zgód|zezw[oa]l|pozw[oa]l|dozw[oa]l|dopuszcz|dopuści|zatwierdz|zaakcept|akcept|uwzględni|udziel|przyzna[ćłnj]|aprob)/u,
    b: /^(?:odm[oó]w|odmawia|odrzuc|oddal|zakaz|sprzeciw|zabr[oa]n|wzbr[oa]n)/u },
  { name: "zmiana",
    a: /^(?:wzr[oó]s|wzrast|rośnie|rosn|rósł|rosł|zwiększ|podwyższ|podnos|podni[eoó]s|zawyż)/u,
    b: /^(?:spad|malej|malał|zmalał|zmniejsz|obniż|zaniż)/u },
  { name: "zasilanie", a: /^włącz(?!n)/u, b: /^wyłącz(?!n)/u },
  { name: "otwarcie", a: /^(?:otw[oó]rz|otwier|otwar)/u, b: /^(?:zamkn|zamyka|zamknię)/u },
  { name: "znak", a: /^(?:dodatni|pozytywn|korzystn)/u, b: /^(?:ujemn|negatywn|niekorzystn)/u },
  { name: "granica", a: /^(?:minimaln|minimum|najniższ)/u, b: /^(?:maksymaln|maksimum|najwyższ)/u },
  { name: "wynik", a: /^(?:zysk|wygra|sukces|zwycię)/u, b: /^(?:strat(?:$|[ayęąn]|om|ami|ach)|przegra|porażk|klęsk)/u },
  { name: "handel", a: /^(?:kupi|kupuj|kupn|naby[łwćt]|zakup)/u, b: /^(?:sprzeda|zby[łwćt]|zbyci)/u },
  { name: "poziom", a: /^(?:wyższ|wyżej|górn(?!i[kc])|powyżej|większ|więcej)/u, b: /^(?:niższ|niżej|doln|poniżej|mniejsz|mniej$)/u },
  { name: "kierunek", a: /^lew(?:[aoyąe]|ego|ej|ym)$/u, b: /^praw(?:[aoyąe]|ego|ej|ym)$/u },
  { name: "pora", a: /^(?:rano|rankiem|porann)/u, b: /^wieczor/u },
  { name: "kolejność", a: /^(?:wcześni|najwcześni)/u, b: /^(?:późni|najpóźni)/u },
  { name: "rozliczenie", a: /^zgóry$/u, b: /^zdołu$/u },
  { name: "głos", a: /^za$/u, b: /^przeciw(?:ko)?$/u },
  { name: "bilans", a: /^(?:przych[oó]d|doch[oó]d|eksport|wpływ[yuó]|należnoś)/u, b: /^(?:koszt|wydat|import|zobowiąza)/u },
  { name: "kwantyfikator", a: /^(?:zawsze|wszys[ct]|każd)/u, b: /^(?:nigdy|nikt|nikogo|nikomu|żad[ne])/u },
];
// Spójniki i przyimki nie niosą bieguna. Ich zmiany sprawdzają inne reguły.
const joints = new Set("i a oraz lub albo bądź ani ale lecz zaś natomiast".split(" "));
const skipped = new Set(("w we z ze na do od o u po przed pod nad przy dla się wobec czy niż jak to jest są " +
  "był była było były").split(" ").concat([...joints]));

// Słowa w dokumencie się powtarzają, więc odczyt jednego słowa wystarczy zapamiętać.
const known = new Map();
function read(word) {
  let entry = known.get(word);
  if (entry) return entry;
  const stem = anchorStem(word);
  const bare = stem.length > 3 ? stem.replace(/[aąeęioóuy]$/u, "") : stem;
  entry = { key: bare.slice(0, 5), pole: null };
  for (const group of groups) {
    const side = group.a.test(word) ? "a" : group.b.test(word) ? "b" : "";
    if (!side) continue;
    entry.pole = [group, side];
    break;
  }
  if (known.size > 20000) known.clear();
  known.set(word, entry);
  return entry;
}
const key = (word) => read(word).key;
const pole = (word) => read(word).pole;

// Trasa „z X do Y” zachowuje wszystkie słowa po odwróceniu, więc wymaga osobnego odczytu.
const word = "[\\p{L}\\d]+";
const forward = new RegExp(`(?:^| )(?:z|ze|od) +((?:${word} +){1,3}?)(?:do|na) +(${word}(?: +${word})?)`, "giu");
const backward = new RegExp(`(?:^| )(?:do|na) +((?:${word} +){1,3}?)(?:z|ze|od) +(${word}(?: +${word})?)`, "giu");
function routes(text) {
  const out = [];
  // Drugie słowo końca trasy bywa już spójnikiem następnej części zdania. Wielka litera „A” w „systemu A” jest nazwą.
  const inner = (part) => part.trim().split(/ +/u);
  const tail = (part) => inner(part).filter((x, i) => !i || /^\p{Lu}$/u.test(x) || !skipped.has(x.toLowerCase()));
  const add = (from, to) => {
    if (!/^\d/u.test(from[0]) && !/^\d/u.test(to[0])) out.push([from, to].map((side) => side.map((x) => key(x.toLowerCase()))));
  };
  for (const m of text.matchAll(forward)) add(inner(m[1]), tail(m[2]));
  for (const m of text.matchAll(backward)) add(tail(m[2]), inner(m[1]));
  return out;
}

export function readOpposites(raw, location, list) {
  // Długie zdanie urzędowe też ma jeden sens. Granica chroni tylko przed tekstem bez kropek.
  if (raw.length > 1500) return;
  const joined = raw.replace(/(?<![\p{L}\d])z +(góry|dołu)(?![\p{L}\d])/giu, "z$1");
  const lower = joined.toLowerCase();
  // Znak wyróżnienia przy słowie może być dosłowny, więc „_nie_” nie liczy się jako przeczenie.
  const tokens = lower.match(/[\p{L}\d_*`~\\]+|[,;:()–—]/gu) ?? [];
  const words = tokens.map((x) => x.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ""));
  if (!words.length || words.length > 250) return;
  const frame = [], poles = [], line = [];
  const put = (mark, read, group = "") => {
    frame.push(mark);
    line.push({ read, group });
  };
  for (let i = 0; i < words.length; i++) {
    let word = words[i], negated = "";
    if (!word || joints.has(word)) {
      if (line.length && line.at(-1) && (word || /[,;:()–—]/u.test(tokens[i]))) line.push(null);
      continue;
    }
    if (/[^\p{L}\d]/u.test(word) || (word === "nie" && tokens[i] !== word)) {
      put("_" + word, "_" + word);
      continue;
    }
    if (word === "nie" && words[i + 1] && !/[^\p{L}\d]/u.test(words[i + 1]) && !skipped.has(words[i + 1])) {
      negated = "nie";
      word = words[++i];
    } else {
      const prefix = word.match(/^(nie(?=.{4})|bez(?=.{5}))/u);
      if (prefix && !pole(word)) {
        negated = prefix[1];
        word = word.slice(negated.length);
      }
    }
    if (!negated && skipped.has(word)) continue;
    const found = pole(word);
    if (found) {
      const [group, side] = found;
      const value = !negated ? side : group.binary ? (side === "a" ? "b" : "a") : negated + ":" + side;
      poles.push(group.name + ":" + value);
      put("#" + group.name, group.name + ":" + value, group.name);
    } else {
      if (negated) poles.push(negated + ":" + key(word));
      put(key(word), (negated && negated + ":") + key(word));
    }
  }
  if (!frame.length) return;
  // Bieguny różnych grup w jednej części zdania wiążą się ze sobą: „koszty spadły”. Samotny biegun wiąże się z resztą słów.
  // Części równorzędne można przestawiać, dlatego ich kolejność nie wchodzi do odczytu.
  // „Sprzedawca i kupujący” to para równorzędna: orzeczenie dotyczy obu stron w każdej kolejności.
  const parts = [[]];
  for (let i = 0; i < line.length; i++) {
    const item = line[i], last = parts.at(-1).at(-1);
    if (item) parts.at(-1).push(item);
    else if (last?.group && last.group === line[i + 1]?.group) {
      last.read = [last.read, line[++i].read].sort().join("+");
    } else parts.push([]);
  }
  const full = parts.filter((x) => x.length);
  const order = full.map((part) => {
    const bound = part.filter((x) => x.group);
    return (new Set(bound.map((x) => x.group)).size > 1 ? bound : part).map((x) => x.read).join(" ");
  }).sort().join(" / ");
  const row = {
    context: [...new Set(frame)].sort().join(" "),
    value: [...new Set(poles)].sort().join(" "),
    frame: frame.join(" "),
    order,
    shape: full.map((x) => x.length).sort().join(" "),
    routes: routes(joined),
    location,
  };
  row.whole = [row.value, row.frame, row.order, row.routes.map((x) => x[0].join(" ") + ">" + x[1].join(" ")).join(";")].join("|");
  list.push(row);
}

const fits = (p, q) => p.every((x, i) => i >= q.length || x === q[i]);
function reversed(x, y) {
  // Dodany przecinek zmienia podział na części, a nie sens. Porównanie wymaga tego samego podziału.
  if (x.frame === y.frame && x.shape === y.shape && x.order !== y.order) return true;
  const turned = (a, b) => fits(a[0], b[1]) && fits(a[1], b[0]) && !fits(a[0], a[1]);
  const kept = (a, b) => fits(a[0], b[0]) && fits(a[1], b[1]);
  return x.routes.some((a) => y.routes.some((b) => turned(a, b)) && !y.routes.some((b) => kept(a, b)) &&
    !x.routes.some((b) => turned(a, b)));
}

export function compareOpposites(before, after, changes) {
  const index = (rows) => {
    const out = new Map();
    for (const row of rows) {
      if (!out.has(row.context)) out.set(row.context, []);
      out.get(row.context).push(row);
    }
    return out;
  };
  const left = index(before), right = index(after);
  for (const [context, all] of left) {
    const other = right.get(context);
    if (!other) continue;
    // Najpierw odłóż zdania bez zmiany. Pozostałe łącz tylko w parze albo jako równe kopie.
    const count = new Map();
    for (const y of other) count.set(y.whole, (count.get(y.whole) ?? 0) + 1);
    const rows = all.filter((x) => {
      const left = count.get(x.whole) ?? 0;
      if (left) count.set(x.whole, left - 1);
      return !left;
    });
    const rest = other.filter((y) => {
      const left = count.get(y.whole) ?? 0;
      if (left) count.set(y.whole, left - 1);
      return left;
    });
    if (!rows.length || rows.length !== rest.length) continue;
    if (rows.length > 1 && !(rows.every((x) => x.whole === rows[0].whole) && rest.every((y) => y.whole === rest[0].whole))) continue;
    for (let i = 0; i < rows.length; i++)
      if (rows[i].value !== rest[i].value || reversed(rows[i], rest[i]))
        changes.push({ id: "PRZECIWIENSTWO", before: rows[i].location, after: rest[i].location });
  }
}

// Inny alarm w tym samym zdaniu już wskazuje podmianę. Drugi sygnał byłby powtórzeniem.
export function repeatedOpposites(changes, redundant) {
  const inside = (outer, inner) => outer && inner && inner.line >= outer.line && inner.line <= (outer.endLine ?? outer.line) &&
    (inner.line !== outer.line || (inner.column >= outer.column && inner.column < outer.column + [...outer.frag].length));
  // Indeks po wierszu: przy wielu alarmach każdy sygnał ogląda tylko swoje zdanie.
  const sides = (c) => [c.before, c.after];
  const lines = [new Map(), new Map()];
  for (const d of changes) {
    if (d.id === "PRZECIWIENSTWO" || redundant.has(d)) continue;
    sides(d).forEach((place, k) => {
      if (!place) return;
      if (!lines[k].has(place.line)) lines[k].set(place.line, []);
      lines[k].get(place.line).push(place);
    });
  }
  const covered = (outer, k) => {
    if (!outer) return false;
    for (let line = outer.line; line <= (outer.endLine ?? outer.line); line++)
      if (lines[k].get(line)?.some((inner) => inside(outer, inner))) return true;
    return false;
  };
  for (const c of changes)
    if (c.id === "PRZECIWIENSTWO" && sides(c).some(covered)) redundant.add(c);
}
