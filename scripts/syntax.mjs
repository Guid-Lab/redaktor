// Ograniczone wzorce składniowe dla krótkich zdań. Formy odtwarzamy
// wyłącznie w pozycji wskazanej przez przyimek, spójnik lub czasownik.
const fold = (s) =>
  s
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[.?!]+$/u, "")
    .replace(/ +/g, " ");
const profession =
  /(?:niczka|istka|ystka|antka|entka|orka|arka|erka|aczka|logini|awca|owca|ówca|arz|nik|olog|itekt|ier|ant|dent|ient|jent|tor|mistrz)$/u;
const genderOf = (name) => (/(?:awca|owca|ówca)$/u.test(name) ? "m" : /(?:a|ini)$/u.test(name) ? "f" : "m");
const proper = /^\p{Lu}\p{Ll}{2,}$/u;

export function inferredRole(raw) {
  const w = fold(raw);
  if (
    w.length < 5 ||
    /(?:monitor|projektor|komputer|sektor|motor|kaloryfer|telewizor|papier|wymiar|formularz|komentarz|kalendarz|egzemplarz|dziennik|wynik|załącznik|czynnik|poradnik|wniosek|pojemnik|podręcznik|nośnik|silnik|pamiętnik|rachunek|wniosków)(?:a|owi)?$/u.test(
      w,
    )
  )
    return;
  const variants = [
    [w, 0],
    [w.replace(/owi$/u, ""), 1],
    [w.replace(/ce$/u, "ka"), 1],
    [w.replace(/cy$/u, "ca"), 1],
    [w.replace(/ę$/u, "a"), 2],
    [w.replace(/a$/u, ""), 2],
  ];
  for (const [name, index] of variants) {
    if ((!index || w !== name) && profession.test(name))
      return { who: { name, gender: genderOf(name), role: true }, cases: [index] };
  }
}

export function extendedGroup(text, list, lookup) {
  const lead = frame(text).main.replace(
    /^(?:dziś|wczoraj|rano|wieczorem|nazajutrz|w południe|po południu|o świcie|o zmroku|o północy|we? (?:poniedziałek|wtorek|środę|czwartek|piątek|sobotę|niedzielę)|potem|następnie|wtedy|później|na koniec) +/iu,
    "",
  );
  // Dopuszczamy parę imion również po orzeczeniu, bez trzeciej osoby.
  const inverted = text.match(
    /^(?:\p{Lu}\p{Ll}* +)?(?:\p{Ll}+ +){0,8}\p{Ll}+(?:li|ły|ją|zą|dą|rzą|cą|szą|ną) +(\p{Lu}\p{Ll}+) +(i|oraz) +(\p{Lu}\p{Ll}+)[.!?]*$/u,
  );
  const pair =
    inverted ??
    lead.match(
      /^(\p{Lu}\p{Ll}+) +(i|oraz) +(\p{Lu}\p{Ll}+) +(?:\p{L}+ +){0,2}\p{L}+(?:li|ły|ją|zą|dą|rzą|cą|szą|ną)(?!\p{L})/u,
    );
  if (
    pair &&
    list.length <= 2 &&
    !/ \p{Lu}/u.test(lead.slice(pair[0].length)) &&
    !/ \p{Lu}/u.test(frame(text).intro + frame(text).aside)
  ) {
    const group = [pair[1], pair[3]].map(
      (raw) => lookup(raw) ?? { name: fold(raw), gender: genderOf(fold(raw)), role: false },
    );
    if (group[0].name !== group[1].name && list.every((p) => group.some((w) => w.name === p.who.name)))
      return { people: group, ordered: true };
  }
  // Rozmowa z pacjentem, spotkanie z konsultantką. Nie utożsamiaj „z” z „od”.
  const withOther = lead.match(
    /^(\p{L}+) +(?:rozmawia(?:ła|ł)?|spotka(?:ła|ł) się|pracowa(?:ła|ł)|współpracowa(?:ła|ł)|dyskutowa(?:ła|ł)|idzie|posz(?:ła|edł)) +ze? +(\p{L}+)(?!\p{L})/iu,
  );
  if (!withOther) {
    // „Iza zaprosiła Olę” wymienia dwie osoby, bez ustalania preferencji zaimka.
    if (
      list.length === 2 &&
      list[0].cases.includes(0) &&
      list[1].cases.some((n) => n > 0) &&
      list[0].who.name !== list[1].who.name &&
      !/(?:^| )(?:lub|albo|nie) /iu.test(text)
    )
      return { people: list.map((p) => p.who), ordered: false };
    return;
  }
  const [, a, b] = withOther;
  const name = (raw) =>
    lookup(raw) ??
    inferredRole(raw)?.who ??
    (proper.test(raw) ? { name: fold(raw), gender: genderOf(fold(raw)), role: false } : null);
  const x = name(a);
  const y =
    lookup(b) ??
    name(
      b
        .replace(/([kg])iem$/u, "$1")
        .replace(/em$/u, "")
        .replace(/ą$/u, "a"),
    );
  if (x && y && x.name !== y.name && list.every((p) => [x.name, y.name].includes(p.who.name)))
    return { people: [x, y], ordered: false };
}

// Dwie równoległe frazy przyimkowe lub para miejsc. Porównuj wyłącznie
// odwołania do elementów wyraźnie zapisanych w poprzednim zdaniu.
export function otherReference(previous, text) {
  const intro = fold(previous),
    current = fold(text);
  const offer = intro.match(
    /(?:^| )(?:dwie|dwa|2) (\p{L}{3,}): (?:\p{L}+ ){0,2}(od|z) (\p{L}+) (?:i|oraz) (?:\p{L}+ ){0,2}\2 (\p{L}+)$/u,
  );
  if (offer && offer[3] !== offer[4]) {
    const choice = current.match(
      /^(\p{L}+) (?:(?:tę|ten|to) (pierwsz[ąye]|drug[ąie]|ostatni[ąe]?)|(\p{L}+) (?:(?:od|z) )?(\p{L}+))$/u,
    );
    if (choice) {
      const [, verb, which, object, owner] = choice;
      const selected = which ? offer[which.startsWith("pierwsz") ? 3 : 4] : owner;
      if (which || ([offer[3], offer[4]].includes(owner) && offer[1].slice(0, -1) === object.slice(0, -1)))
        return {
          context: "wybór " + verb + " " + offer[1],
          raw: current,
          implicit: !!which,
          choices: [selected],
        };
    }
  }
  const two = intro.match(
    /^(?:\p{L}+ )?(?:przymierzy|wypróbowa|wybra|kupi|obejrza|rozważa|porówna|testowa|zobaczy)ł[ao]? (\p{L}+) (?:i|oraz) (\p{L}+)$/u,
  );
  if (two && two[1] !== two[2]) {
    const choice = current.match(
      /^(\p{L}+) (?:(?:ten|tę|to) (pierwsz[ąye]|drug(?:i|ą|ie)|ostatni[ąe]?)|(\p{L}+))$/u,
    );
    if (choice) {
      const [, verb, which, explicit] = choice;
      const selected = which ? two[which.startsWith("pierwsz") ? 1 : 2] : explicit;
      if (two.slice(1).includes(selected))
        return { context: "para " + verb, raw: current, implicit: !!which, choices: [selected] };
    }
  }
  if (/(?:^| )(?:nie|zamiast|może|gdyby|jeśli|jeżeli|planowano|miano) /u.test(intro)) return;
  const route = intro.match(
    /(?:przesunięto|przewieziono|przetransportowano|przeniesiono|przenieśli|przeniosła|przeniósł|przeniesione|przeniesiona|przeniesiony|przenosimy|przenoszą|przeniesiemy) z ([\p{L} -]{3,48}) do ([\p{L} -]{3,48})$/u,
  );
  if (!route) return;
  const words = (s) =>
    s
      .replace(/(?:nu|nie)$/u, "n")
      .replace(/(?:ki|ce)$/u, "ka")
      .replace(/(?:ty|cie)$/u, "ta")
      .replace(/(?:dy|dzie)$/u, "da");
  let selected, tail;
  if (/^tam /u.test(current)) {
    selected = route[2];
    tail = current.slice(4);
  } else {
    const dest = current.match(/^(.*) w ([\p{L} -]{3,48}?)( (?:przez|od|do) [\p{L}\d ]+)?$/u);
    if (!dest) return;
    const matches = route.slice(1).filter((s) => words(s) === words(dest[2]));
    if (matches.length !== 1) return;
    selected = matches[0];
    tail = dest[1] + (dest[3] ?? "");
  }
  const context = tail
    .split(" ")
    .filter((x) => !["także", "też", "natomiast", "również"].includes(x))
    .sort()
    .join(" ");
  return {
    context: "miejsce " + context,
    raw: current,
    implicit: current.startsWith("tam "),
    choices: [selected],
  };
}

// Warunek lub obecność świadka nie wyznaczają wykonawcy czynności.
export function circumstance(text, location, fields, lookup) {
  const s = fold(text);
  if (s.includes("\uFFFC") || / (?:i|lub|albo|oraz|nie) /u.test(s)) return;
  const role = (word) => lookup(word)?.name ?? inferredRole(word)?.who.name;
  const verb = s.match(
    /(?:^| )(podpisuje|wydaje|zatwierdza|przyznaje|nadaje|akceptuje|rozpatruje|przekazuje|zatwierdzi|przyjmuje|ogłasza|wypłaca|zleca|udziela)(?: |$)/u,
  )?.[1];
  const condition = fields.filter((f) => f.item.id === "WARUNEK");
  if (verb && condition.length <= 1) {
    const absence =
      s.match(/^pod nieobecność (\p{L}+)(?!\p{L})/u) ??
      s.match(/(?:^|, )(?:gdy|jeśli|jeżeli) (\p{L}+)(?: \p{L}+)? jest nieobecn[ay](?:,|$)/u);
    const request =
      s.match(/(?:^| )na (?:wniosek|prośbę) (\p{L}+)(?!\p{L})/u) ??
      s.match(/(?:^|, )(?:gdy|jeżeli|jeśli) (?:wystąpi|występuje|poprosi) o to (\p{L}+)(?!\p{L})/u);
    if (!!absence !== !!request) {
      const value = role((absence ?? request)[1]);
      const marker = condition[0]?.item;
      const explicit = /^(?:gdy|jeżeli|jeśli) /u.test((absence ?? request)[0].replace(/^, /u, ""));
      if (
        value &&
        !!marker === explicit &&
        (!marker || /^(?:gdy|jeżeli|jeśli)$/iu.test(marker.location.frag))
      )
        return {
          id: absence ? "NIEOBECNY" : "WNIOSKODAWCA",
          context: verb,
          value,
          location,
          marker: marker?.location,
        };
    }
  }
  const witness = s.match(/(?:^| )w obecności (\p{L}+)/u);
  if (witness && /(?:^| )(?:odbiera|przekazuje|oddaje|otrzymuje|dostarcza|wręcza|przyjmuje) /u.test(s)) {
    const value = role(witness[1]);
    if (value) return { id: "SWIADEK", context: "przekazanie", value, location };
  }
}

export function compareCircumstances(left, right, changes) {
  function unique(rows) {
    const index = new Map();
    for (const row of rows) {
      const key = row.id + " " + row.context;
      index.set(key, index.has(key) ? null : row);
    }
    return index;
  }
  const b = unique(right),
    paraphrases = new Set();
  for (const [key, x] of unique(left)) {
    const y = b.get(key);
    if (!x || !y) continue;
    if (x.value !== y.value) changes.push({ id: x.id, before: x.location, after: y.location });
    else if (!!x.marker !== !!y.marker) paraphrases.add(x.marker ?? y.marker);
  }
  return paraphrases;
}

// Przy ustalaniu ról rozdzielamy krótkie okoliczniki i wtrącenia.
// Pozostają w pełnym tekście porównywanym przez pozostałe reguły.
const opening =
  /^(?:(?:po|przed|podczas|w trakcie|na początku|na zakończenie|w czasie|pod koniec|w ramach|w drodze na|tuż po|zaraz po|w|we|na|przy|z powodu|zgodnie z|mimo) +(?:\p{L}+(?:-\p{L}+)? +){1,7})/iu;
const clause =
  /^(?:gdy|kiedy|zanim|ponieważ|chociaż|choć|jak tylko|po tym jak|dopiero gdy|mimo że|skoro|jeśli|jeżeli) +[^,;:]{3,110}, +/iu;
const aside =
  /, +(?:(na +(?:wniosek|prośbę|wezwanie|polecenie|zlecenie|żądanie))|któr[ayez]\p{L}*|po|mimo|jak|choć|ponieważ|zanim|gdy|zgodnie z|kiedy|zamiast|wracając|korzystając|mając|zakończywszy|obecnie|zajmując\p{L}*) +[^,;:]{2,100}, +/iu;

// Lista form wyklucza m.in. przyimkowe „wyjąwszy” i rzeczownik „miesiąc”.
const adverbial = /^(?:czytając|przeglądając|analizując|sprawdzając|podpisując|wracając|korzystając|przeczytawszy|sprawdziwszy|podpisawszy|zakończywszy|wróciwszy|przyszedłszy)$/iu;
export function transferFrame(text) {
  const comma = text.indexOf(",");
  if (comma < 0) return frame(text);
  for (const at of [0, comma]) {
    const part = text.slice(at).match(/^(?:, +)?(\p{L}+)(?: +(?!i |oraz |albo |lub |ale |a |że )\p{Ll}{1,30}){0,4}(?:, +|[.!?]?$)/u);
    if (!part || !adverbial.test(part[1])) continue;
    const end = at + part[0].length;
    if (!at && end < text.length)
      return { start: end, main: text.slice(end), intro: part[0], participial: true };
    if (at) {
      const gap = { at, length: part[0].length };
      return { start: 0, gap, main: text.slice(0, at) + " " + text.slice(end), aside: part[0], participial: true };
    }
  }
  return frame(text);
}

export function frame(text) {
  let start = 0,
    gap,
    intro = "";
  const recurring = text.match(
    /^(?:po|przed) +każd(?:ej|ym|ą|ymi|ych) +\p{L}+, +(?:zwykle|zazwyczaj|najczęściej|czasem|niekiedy) +(?:\p{L}+ +){0,5}\p{L}+, +/iu,
  );
  const periodic = text.match(
    /^jak +co +(?:roku|miesiąc|tydzień|dzień)(?: +we? +(?:styczniu|lutym|marcu|kwietniu|maju|czerwcu|lipcu|sierpniu|wrześniu|październiku|listopadzie|grudniu))?,? +/iu,
  );
  const head = recurring ?? periodic ?? text.match(clause);
  if (head) {
    start = head[0].length;
  } else if (opening.test(text)) {
    const next = text.slice(1).search(/ \p{Lu}\p{Ll}+(?=[, ]|$)/u);
    if (next > 0 && next < 100 && !/[,;:!?]|\b\d/u.test(text.slice(0, next + 1))) {
      const prefix = text.slice(0, next + 2);
      if (
        prefix.match(opening)?.[0] === prefix &&
        !/(?:^| )(?:i|oraz|ale|nie|lub|od|dla|do|z|przez|się) $/iu.test(prefix)
      )
        start = prefix.length;
    }
  }
  intro = text.slice(0, start);
  const rest = text.slice(start);
  const m = rest.match(aside);
  if (m && m.index > 0 && !rest.slice(0, m.index).includes(","))
    gap = { at: m.index + start, length: m[0].length };
  const main = gap ? text.slice(start, gap.at) + " " + text.slice(gap.at + gap.length) : rest;
  const asideText = gap ? text.slice(gap.at, gap.at + gap.length) : "";
  return { start, gap, main, intro, aside: asideText, initiative: !!(gap && m[1]) };
}
