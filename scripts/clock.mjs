// Godzina z porą dnia: „o 8 wieczorem” to 20:00, „o 3 w nocy” to 3:00, „od 3 do 5 po południu” to 15:00–17:00.
// Moduł podaje godzinę w zapisie 24-godzinnym. Samo „o 8” bez pory zostaje liczbą i łączy się z „8.00” dopiero przy porównaniu.
const gap = "[ *_]+", edge = "(?![\\p{L}\\p{N}_])";
const kinds = [
  ["late", "przed" + gap + "(?:samą" + gap + ")?północą"],
  ["early", "po" + gap + "północy"],
  ["am", "(?:rano|nad" + gap + "ranem|o" + gap + "(?:świcie|poranku)|z" + gap + "(?:samego" + gap + ")?rana|przed" + gap + "południem)"],
  ["noon", "w" + gap + "(?:samo" + gap + ")?południe"],
  ["pm", "po" + gap + "południu"],
  ["evening", "(?:wieczorem|wieczorową" + gap + "porą)"],
  ["night", "(?:w" + gap + "(?:środku" + gap + ")?nocy|nocą)"],
];
const part = "(?:" + kinds.map(([kind, form]) => "(?<" + kind + ">" + form + ")").join("|") + ")" + edge;
const following = new RegExp("^" + gap + part, "iu");
const kindOf = (groups) => kinds.find(([kind]) => groups[kind] !== undefined)[0];

// Godzina na zegarze 24-godzinnym. Zwraca null, gdy pora nie pasuje do godziny, np. „12 rano”.
function convert(h, kind) {
  if (h > 24) return null;
  if (h > 12 || h === 0) return h % 24;
  if (kind === "am" || kind === "early") return h === 12 ? null : h;
  if (kind === "noon") return h === 12 || h === 11 ? h : h < 4 ? h + 12 : null;
  if (kind === "pm") return h === 12 ? 12 : h + 12;
  if (kind === "night" && h < 7) return h;
  return h === 12 ? 0 : h < 4 ? null : h + 12;
}

const digits = "(\\d{1,2})(?:[.:]([0-5]\\d))?";
const named = "(?:godz(?:\\.|in\\p{L}*)[ *_]*)";
// Sama liczba z porą to za mało: „1 tabletka rano i 2 wieczorem”. Potrzebny jest przyimek albo słowo „godzina”.
const word = "(?<![\\p{L}\\p{N}_-])(?:(?:od|do|o|po|przed|około|ok\\.|koło|na|między|pomiędzy)" + gap + "(?:około" + gap + "|ok\\." + gap + ")?" + named + "?|" + named + ")";
const link = "(?: *[–—-] *| *,[ *_]*|" + gap + "(?:do|a|i|lub|albo|oraz)" + gap + ")" + named + "?";
const head = new RegExp("(" + word + "[*_]*)" + digits + "(?![\\p{L}\\p{N}_:%§/]|[.,]\\d|[ \\u00a0]\\d{3})", "giu");
const more = new RegExp("^(" + link + "[*_]*)" + digits + "(?![\\p{L}\\p{N}_:%§/]|[.,]\\d|[ \\u00a0]\\d{3})", "iu");
const leading = new RegExp("(?<![\\p{L}\\p{N}_-])" + part + "[ *_]*,?[ *_]*$", "iu");
// Po „wieczorem o 8” nie może stać rzeczownik: „wieczorem o 8 książkach”.
const free = /^(?:[*_]*(?:$|[;:!?)»”"–—-]|[.,](?!\d))|[ *_]+(?:$|[–—-]|(?:we?|na|przy|do|od|i|oraz|lub|albo|a|z|ze|bez|u|codziennie|jest|są|będzie)(?!\p{L})))/iu;

// Po godzinie może też stać czasownik: „w nocy o 3 zgasło światło”. Wyjątki to rzeczowniki z podobnym końcem: „o 3 rozdziały”, „o 3 problemy”.
const nouns = "(?:(?:artyku|tytu|rozdzia|udzia|materia|sto|szko|wydzia|oddzia|podzia|szczegó|strza|kana|sygna|zespo|krzes|świat|źród|has|skrzyd|ko|cia|dzie|węz|anio)ł|(?:proble|syste|rekla|te)m|\\p{L}*gram)";
const verb = new RegExp("^[ *_]+(?:się|mam|ma|trwa|działa|(?:od|za|roz|s|wy)?(?:rusza|dzwoni|kończy|poczyna|budzi|wiera|mykają?|otwiera|zamyka|zaczyna|jeżdża)|odjeżdża|startuje|wstaje|wraca|przychodzi|wychodzi|odbywa|spotyka|odlatuje"
  + "|(?!" + nouns + ")\\p{L}+(?:(?<!(?<!\\p{L})z)ł[aoy]?|[aeiy]my|[aeiy]cie|[aeu]ją|uj[eę]|(?<!kr|cz|dz)aje|[aeiy]ć|[aeiy]sz|li))" + edge, "iu");
export const clockTail = (text) => free.test(text) || verb.test(text);
export const dayPartAfter = (text) => following.test(text);
export const dayPartBefore = (text) => leading.test(text);

// Zwraca godziny razem z porą: miejsce cyfr („at”, „stop”), koniec pory („end”) i początek pory, gdy stoi przed godziną („from”).
export function readClocks(text) {
  const out = [];
  if (!/\d/u.test(text) || !/(?:ran(?:o|em|a)|poranku|świcie|połud|półn|wieczor|noc)/iu.test(text)) return out;
  let last = 0;
  for (const m of text.matchAll(head)) {
    if (m.index < last) continue;
    // „Od 3 do 5”, „o 8, 9 i 10”: godziny jednego ciągu.
    const row = [];
    for (let hit = m, base = m.index; hit;) {
      const at = base + hit[1].length, stop = base + hit[0].length;
      row.push({ at, stop, end: stop, h: Number(hit[2]), m: hit[3] ?? "00" });
      base = stop;
      const own = following.exec(text.slice(stop, stop + 40));
      if (own) Object.assign(row.at(-1), { kind: kindOf(own.groups), end: stop + own[0].length });
      hit = more.exec(text.slice(row.at(-1).end, row.at(-1).end + 40));
      base = row.at(-1).end;
    }
    last = row.at(-1).end;
    for (let i = row.length - 2; i >= 0; i--) {
      const [x, next] = [row[i], row[i + 1]];
      if (x.kind || !next.kind) continue;
      // „Od 10 do 2 po południu” zaczyna się przed południem.
      if (next.kind === "night" || next.kind === "am" || (x.h < next.h && next.h < 12)) x.kind = next.kind;
    }
    if (!row.some((x) => x.kind)) {
      const ahead = leading.exec(text.slice(Math.max(0, m.index - 40), m.index));
      if (ahead && (m[3] || row.length > 1 || clockTail(text.slice(row[0].stop, row[0].stop + 40)))) {
        const kind = kindOf(ahead.groups);
        for (const [i, x] of row.entries()) if (!i || kind === "night" || x.h > row[0].h) x.kind = kind;
        if (/^o(?!\p{L})/iu.test(m[0])) row[0].from = m.index - ahead[0].length;
      }
    }
    for (const x of row) {
      const h = x.kind && convert(x.h, x.kind);
      if (h === null || h === undefined) continue;
      out.push({ at: x.at, stop: x.stop, end: x.end, from: x.from ?? x.at, h, m: x.m, key: String(h).padStart(2, "0") + ":" + x.m });
    }
  }
  return out;
}

// Słowna godzina mogła się zacząć w poprzednim wierszu albo ma porę dopiero w następnym: „o ósmej⏎wieczorem”.
export const hourWord = /(?<!\p{L})(?:pierwsz|drugi|trzeci|czwart|piąt|szóst|siódm|ósm|dziewiąt|dziesiąt|\p{L}+nast|dwudziest)(?:ej|ą|a)(?!\p{L})/iu;

// Wpisy dla wiersza: „before” to koniec poprzedniego wiersza, a „end” to długość wiersza bez dalszego ciągu.
export const opensWithClock = (text) => /^[ *_>]*(?:\p{L}{1,9}\.?[ *_]+){0,3}\d/u.test(text.slice(0, 60));
export function clockEntries(text, end = text.length, before = "") {
  const from = before.length, stop = from + end;
  return readClocks(before + text).filter((x) => x.at >= from && x.at < stop).map((x) => {
    const at = x.from >= from ? x.from : x.at, close = x.end <= stop ? x.end : x.stop;
    return { id: "GODZINA", key: x.key, at: at - from, size: close - at };
  });
}

// Godzina zapisana słownie: „ósmej” razem z tekstem po niej i przed przyimkiem.
export function spokenHour(h, after, before = "") {
  const own = following.exec(" " + after) ?? leading.exec(before);
  return own ? convert(h, kindOf(own.groups)) : null;
}

const clockLead = new RegExp(word + "[*_]*(?:" + digits + "(?:" + gap + part + ")?" + link + "[*_]*)*$", "iu");
// Po „o 8” może stać czasownik („o 8 ruszamy”), ale nie rzecznik w miejscowniku („o 8 książkach”) ani słowo liczone („o 8 osób więcej”).
const counted = /^[ *_]+\p{L}*(?:ach|ech|ów|ób|dni|lat|razy|sztuk|godzin\p{L}*|minut\p{L}*)(?!\p{L})/iu;
const verbLike = /^[ *_]+\p{L}+(?:my|cie|[aeiuyo]j[ąe]|[aeiyu]je|[ąęć]|sz|ł[aoy]?|li|[aiy]|eży|bie)(?!\p{L})/iu;
function around(rows, item) {
  const row = rows[item.location.line - 1];
  if (row === undefined) return null;
  const chars = [...row], at = item.location.column - 1, size = [...item.location.frag].length;
  if (chars.slice(at, at + size).join("") !== item.location.frag) return null;
  const tidy = (text) => text.replace(/[\p{Zs}\t]/gu, " ");
  let before = tidy(chars.slice(Math.max(0, at - 60), at).join("")), after = tidy(chars.slice(at + size, at + size + 40).join(""));
  // Godzina na początku albo na końcu wiersza: zdanie trwa w sąsiednim wierszu akapitu.
  if (at < 60 && item.location.line > 1) before = tidy(rows[item.location.line - 2].slice(-60)).trimEnd() + " " + before.trimStart();
  if (!after.trim() && rows[item.location.line]?.trim()) after = " " + tidy(rows[item.location.line].trimStart().slice(0, 40));
  return { before, after };
}
// „Rozdział 8.10”, „wersja 9.00” i „§ 8.10” to numery, a „skala 1.50” i „wynik 3.10” to stosunek albo ocena.
const numberedName = /(?<!\p{L})(?:wersj|wydani|rozdzia|podrozdzia|punk|pkt|podpunk|ust(?!\p{L}|al)|art(?!\p{L})|artyku|paragraf|tabel|tab(?!\p{L})|rys(?!\p{L})|rysun|wykres|schema|fig(?!\p{L})|sekcj|część|części|stron|str(?!\p{L})|pozycj|poz(?!\p{L})|nr(?!\p{L})|numer|model|norm|klas|grup|kod|ver(?!\p{L})|v(?!\p{L})|aktualizacj|skal|proporcj|stosun|format|ocen|średni|wynik|wygra|przegra|kurs(?= |em|u)|stawk|cen[aąęiy]|koszt|kwot|opłat|wag[aęi]|długoś|szerokoś|wysokoś|średnic|temperatur|wskaźnik|współczynnik|zadani|ćwicze|lekcj|odcin|psalm|księg|rekord|sprint|skok)\p{L}*\.?(?:[ *_:–—-]+(?:\p{L}+\.?[ *_]+)?)?$|§ *$/iu;
// Dalej nie może stać jednostka ani rzeczownik liczony: „8.00 zł”, „9–17 osób”.
const unitAfter = /^[ *_]*(?:[%‰°€$£]|(?:zł|gr|km|cm|mm|m|kg|dag|g|l|ml|ha|szt|tys|mln|mld|pkt|proc|euro|punkt\p{L}*|procent\p{L}*|osob\p{L}*|dni|lat|stron\p{L}*|raz\p{L}*)(?!\p{L}))/iu;
const spanBefore = /(?:^|[^\p{L}\p{N}_.,:/–-])[*_]*(\d{1,2})(?:[.:][0-5]\d)?[*_]* *[–—-] *[*_]*$/u;
const spanAfter = /^[*_]* *[–—-] *[*_]*(\d{1,2})(?:[.:][0-5]\d)?(?![\p{L}\p{N}_:%§/]|[.,–-]\d)/u;
// „9–17” to godziny tylko wtedy, gdy druga wersja ma w tym miejscu „9.00–17.00”, a przy liczbach nie stoi nazwa numeru ani jednostka.
function clockSpan(before, after) {
  const ahead = spanBefore.exec(before), next = ahead ? null : spanAfter.exec(after);
  if (!ahead && !next) return false;
  const rest = next ? after.slice(next[0].length) : after, start = ahead ? before.slice(0, ahead.index + 1) : before;
  return !unitAfter.test(rest) && !counted.test(rest) && (free.test(rest) || /^ *\(/u.test(rest)) && !numberedName.test(start);
}
function clockPlace(rows, item) {
  const { before, after } = around(rows, item) ?? {}, lead = before && clockLead.exec(before);
  if (!lead) {
    if (before === undefined || unitAfter.test(after)) return false;
    // Plan dnia: „8.00 rejestracja” i „Start: 8.00”. Druga wersja podaje tę samą godzinę z dwukropkiem.
    if (/\.\d\d$/u.test(item.location.frag)) return !numberedName.test(before.replace(spanBefore, " "));
    return clockSpan(before, after);
  }
  if (/\.\d\d$/u.test(item.location.frag) || free.test(after)) return true;
  return /^(?:o[ *_]|godz)/iu.test(lead[0]) && !counted.test(after) && verbLike.test(after);
}

// Przyimek przed godziną i przed „południem”: „o 12.00” i „w południe” to to samo, „do 24.00” i „po północy” nie.
const leadWord = new RegExp("(?<![\\p{L}\\p{N}_])(od|do|po|przed|o|w)" + gap + "(?:sam\\p{L}+" + gap + ")?" + named + "?[*_]*$", "iu");
function leadOf(rows, item) {
  const inside = item.id === "TERMIN" && /^(od|do|po|przed|o|w)(?!\p{L})/iu.exec(item.location.frag)?.[1];
  const found = (inside || (leadWord.exec(around(rows, item)?.before ?? "")?.[1] ?? "o")).toLowerCase();
  return found === "w" ? "o" : found;
}

// Pozycje bez odpowiednika o tym samym kluczu po drugiej stronie.
function single(sides, test) {
  const own = sides.map((side) => side.filter(test)), count = own.map((side) => {
    const out = new Map();
    for (const x of side) out.set(x.id + x.key, (out.get(x.id + x.key) ?? 0) + 1);
    return out;
  });
  return own.map((side, i) => {
    const left = new Map(count[1 - i]);
    return side.filter((x) => {
      const n = left.get(x.id + x.key) ?? 0;
      if (n) left.set(x.id + x.key, n - 1);
      return !n;
    });
  });
}

const fullHour = (x) => x.id === "LICZBA" && /^(?:12|0?0|24)(?:\.00)?$/u.test(x.location.frag);
// „O 8 rano”, „o 8” i „o 8.00” to ta sama godzina, a „o 12 w nocy” i „o północy” ta sama pora.
export function settleClocks(rows, sides) {
  if (!sides.some((side) => side.some((x) => x.id === "GODZINA" || fullHour(x) || x.id === "LICZBA" && /^\d{1,2}\.00$/u.test(x.location.frag)))) return sides;
  const hours = single(sides, (x) => x.id === "GODZINA");
  const plain = single(sides, (x) => x.id === "LICZBA" && /^\d{1,2}(?:\.[0-5]\d)?$/u.test(x.location.frag));
  const noon = single(sides, (x) => x.id === "TERMIN" && (/^(?:południe|północ)$/u.test(x.key) || /^do(?!\p{L}).*południa$/isu.test(x.location.frag)));
  const gone = new Set(), renamed = new Map();
  const nearest = (list, x) => list.filter((y) => !gone.has(y) && !renamed.has(y))
    .sort((a, b) => Math.abs(a.location.line - x.location.line) - Math.abs(b.location.line - x.location.line))[0];
  for (const i of [0, 1]) for (const x of hours[i]) {
    const digit = nearest(plain[1 - i].filter((y) => {
      const [h, m] = y.location.frag.split(".");
      return h.padStart(2, "0") + ":" + (m ?? "00") === x.key && clockPlace(rows[1 - i], y);
    }), x);
    if (digit) { renamed.set(digit, { ...digit, id: "GODZINA", key: x.key }); continue; }
  }
  // „Kolacja: 7 wieczorem” i „Kolacja: 19.00”. „2 wieczorem” bez godziny po drugiej stronie może być liczbą tabletek.
  for (const i of [0, 1]) for (const y of plain[1 - i]) {
    if (renamed.has(y) || !/^\d{1,2}$/u.test(y.location.frag)) continue;
    const { before, after } = around(rows[1 - i], y) ?? {}, own = after !== undefined && following.exec(after);
    const h = own ? convert(Number(y.location.frag), kindOf(own.groups)) : null;
    if (h === null || numberedName.test(before)) continue;
    const key = String(h).padStart(2, "0") + ":00";
    const x = nearest([...hours[i].filter((z) => z.key === key && !hours[1 - i].some((w) => w.key === key)),
      ...plain[i].filter((z) => z.location.frag.replace(/^(?=\d\.)/u, "0") === key.replace(":", ".") && clockPlace(rows[i], z))], y);
    if (!x) continue;
    renamed.set(y, { ...y, id: "GODZINA", key });
    renamed.set(x, { ...x, id: "GODZINA", key });
    // „2 po południu”: przy godzinie pora należy do niej i nie jest osobnym terminem.
    const start = y.location.column + y.location.frag.length;
    const part = sides[1 - i].find((z) => z.id === "TERMIN" && z.use === "pora" && z.location.line === y.location.line
      && z.location.column > start && z.location.column <= start + 4);
    if (part) gone.add(part);
  }
  // „Do północy” i „do 24.00”: słowo, godzina i granica przy godzinie mówią to samo.
  for (const i of [0, 1]) for (const x of [...hours[i], ...plain[i].filter((y) => fullHour(y) && clockPlace(rows[i], y))]) {
    if (gone.has(x) || renamed.has(x)) continue;
    const name = /^12(?:[.:]00)?$/u.test(x.id === "LICZBA" ? x.location.frag : x.key) ? "południe" : /^(?:0?0|24)(?:[.:]00)?$/u.test(x.id === "LICZBA" ? x.location.frag : x.key) ? "północ" : "";
    const lead = name && leadOf(rows[i], x);
    const time = name && nearest(noon[1 - i].filter((y) => (y.key === "północ") === (name === "północ") && leadOf(rows[1 - i], y) === lead), x);
    if (!time) continue;
    gone.add(x);
    gone.add(time);
    if (lead !== "od" && lead !== "do") continue;
    const far = (y) => y.location.line === x.location.line ? x.location.column - y.location.column : y.location.line === x.location.line - 1 ? 30 : 99;
    const limit = sides[i].filter((y) => y.id === "GRANICA" && y.key === lead && !gone.has(y) && far(y) > 0 && far(y) <= 30).sort((a, b) => far(a) - far(b))[0];
    if (limit) gone.add(limit);
  }
  if (!gone.size && !renamed.size) return sides;
  return sides.map((side) => side.filter((x) => !gone.has(x)).map((x) => renamed.get(x) ?? x));
}
