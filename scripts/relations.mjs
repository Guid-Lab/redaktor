// Uzupełnienie analizy krótkich zdań o role zapisane przypadkami zależnymi.
// Dwa wspólne rzeczowniki nie wystarczają do przypisania kierunku relacji.
import { inferredRole } from "./syntax.mjs";
import { basicPerson, lookup, personalKey } from "./people.mjs";
import { sentencesOf } from "./prose.mjs";

const personEnding =
  /(?:niczka|szka|istka|ystka|antka|entka|orka|arka|erka|aczka|logini|żka|czyni|kini|yni|ówna|anka|cielka|ówczyni|siadka|ciotka|siostra|córka|matka|mama|koleżanka|żona|babka|babcia|pani|kobieta|dziewczyna|uczennica|pracownica|wspólniczka|lekarka|szefowa|krawcowa|wdowa|królowa)$/u;
const objectNouns =
  /^(?:paczka|kaczka|taczka|szczotka|walizka|apteczka|gorączka|obrączka|wtyczka|butelka|karta|drukarka|latarka|arka|wyszukiwarka|koparka|zamrażarka|komórka|kartka|zabawka|czwórka|ładowarka|wiertarka|spawarka|suszarka|teczka|notatka|jednostka|placówka|ciężarówka|złotówka|pocztówka|biblioteka|naklejka|grafik|pilot|klucz|monitor|list|plik|rachunek)$/u;
const verbType = new Map();
for (const [type, forms] of [
  ["wysyłka", "nadać nadawać wysłać wysyłać przesłać przesyłać odesłać odsyłać"],
  [
    "przekazanie",
    "wydać przekazać przekazywać wręczyć wręczać dostarczyć dostarczać oddać oddawać podać podawać zwrócić zwracać",
  ],
  ["odbiór", "dostać dostawać otrzymać otrzymywać odebrać odbierać"],
  ["zapłata", "płacić zapłacić wypłacić wypłacać"],
  ["informacja", "zawiadamiać zawiadomić poinformować informować powiadomić powiadamiać"],
  ["pokazanie", "pokazać pokazywać przedstawić przedstawiać"],
])
  for (const v of forms.split(" ")) verbType.set(v, type);
const pronouns = new Map();
for (const [gender, words] of [
  ["m", "mu jemu go jego nim niego niemu"],
  ["f", "jej ją niej nią"],
])
  for (const w of words.split(" ")) pronouns.set(w, gender);

function identify(forms) {
  const people = forms.filter(
    (f) =>
      f.pos === "subst" &&
      f.numbers.includes("sg") &&
      f.cases.some((c) => c !== "voc" && c !== "loc") &&
      !objectNouns.test(f.lemma) &&
      (f.genders.includes("m1") || (f.genders.includes("f") && (f.name || personEnding.test(f.lemma)))),
  );
  if (!people.length) return;
  // Formy nazw żeńskich bywają także dopełniaczem zdrobnień męskich.
  const main = people.filter((p) => p.cases.includes("nom") && p.cases.length < 4);
  const candidates = main.length === 1 ? people.filter((x) => x.lemma === main[0].lemma) : people;
  if (new Set(candidates.map((f) => f.lemma)).size !== 1) return;
  const gender = candidates.some((f) => f.genders.includes("m1")) ? "m" : "f";
  return { name: candidates[0].lemma, gender, cases: new Set(candidates.flatMap((f) => f.cases)) };
}
// Wariant podstawowy używa wąskiego zestawu regularnych form.
const finite = new Map();
for (const [action, forms] of [
  ["wydać", "wydał wydała wyda wydaje"],
  ["przekazać", "przekazał przekazała przekaże przekazuje"],
  ["podać", "podał podała podaje poda"],
  ["wręczyć", "wręczył wręczyła wręcza wręczy"],
  ["oddać", "oddał oddała oddaje odda"],
  ["wysłać", "wysłał wysłała wysyła wyśle"],
  ["przesłać", "przesłał przesłała przesyła prześle"],
  ["odesłać", "odesłał odesłała odsyła odeśle"],
  [
    "otrzymać",
    "dostał dostała dostaje otrzymał otrzymała otrzymuje otrzyma dostanie odbierze odebrał odebrała odbiera",
  ],
  ["płacić", "płaci płacił płaciła zapłacił zapłaciła zapłaci"],
  ["zawiadomić", "zawiadamia zawiadomił zawiadomiła zawiadomi"],
])
  for (const f of forms.split(" ")) finite.set(f, action);

function regularPerson(word) {
  const known = basicPerson(word);
  if (known) {
    if (known.gender === "m" && known.cases.has("acc")) known.cases.add("gen");
    return known;
  }
  const lower = word.toLowerCase();
  if (objectNouns.test(lower) || finite.has(lower)) return;
  if (/(?:ty|dy|sy|ry|ny)$/u.test(lower)) {
    const lemma = lower.slice(0, -1) + "a";
    const person = basicPerson(lemma);
    if (person?.cases.has("nom"))
      return { name: person.name, gender: person.gender, cases: new Set(["gen"]) };
  }
  if (/em$/u.test(lower)) {
    const lemma = lower.slice(0, -2);
    const person = basicPerson(lemma) ?? inferredRole(lemma)?.who;
    if (person?.gender === "m" && !objectNouns.test(person.name))
      return { name: person.name, gender: "m", cases: new Set(["inst"]) };
  }
  const guess = inferredRole(word);
  if (guess && !objectNouns.test(guess.who.name))
    return {
      name: guess.who.name,
      gender: guess.who.gender,
      cases: new Set(guess.cases.flatMap((n) => [["nom"], ["dat"], ["acc", "gen"]][n])),
    };
  const base = lower.replace(/ce$/u, "ka").replace(/k[ęąi]$/u, "ka");
  if (base !== lower && lower.endsWith("ki")) {
    const known = basicPerson(base);
    if (known?.gender === "f") return { ...known, cases: new Set(["gen"]) };
  }
  if (/(?:szka|cielka|istka|orka|arka|entka|antka|ówna)$/u.test(base) && !objectNouns.test(base))
    return {
      name: base,
      gender: "f",
      cases: new Set([
        lower === base
          ? "nom"
          : lower.endsWith("ce")
            ? "dat"
            : lower.endsWith("ą")
              ? "inst"
              : lower.endsWith("ki")
                ? "gen"
                : "acc",
      ]),
    };
}

function basicVerb(word) {
  const key = word.toLowerCase();
  if (finite.has(key)) return finite.get(key);
  if (!/^\p{L}{3,}(?:ł[ao]?|li|ły|no|to)$/u.test(key)) return null;
  return key.replace(/(?:ł[ao]?|li|ły)$/u, "ł");
}
function tokens(text, morph) {
  const words = [...text.matchAll(/\p{L}+/gu)].map((m) => {
    const raw = m[0],
      forms = morph?.get(raw) ?? [];
    if (!morph) {
      const p = regularPerson(raw);
      return { raw, key: raw.toLowerCase(), index: m.index, forms, p, verb: p ? null : basicVerb(raw) };
    }
    const verbs = forms.filter((f) => ["fin", "praet", "imps", "inf"].includes(f.pos));
    const lemmas = new Set(
      verbs
        .filter((f) => f.lemma !== "dostawać" || !forms.some((x) => x.pos === "subst"))
        .map((f) => f.lemma),
    );
    const p = identify(forms);
    return {
      raw,
      key: raw.toLowerCase(),
      index: m.index,
      forms,
      p,
      verb: lemmas.size === 1 ? [...lemmas][0] : null,
    };
  });
  for (const [i, t] of words.entries()) {
    if (!t.p) continue;
    const next = words[i + 1]?.p;
    if (
      next &&
      t.forms.some(
        (f) =>
          f.pos === "adj" && f.numbers.includes("sg") && f.genders.includes(next.gender === "m" ? "m1" : "f"),
      )
    )
      t.p = undefined;
  }
  return words;
}
function direction(words) {
  const actions = words.filter((t) => verbType.has(t.verb));
  if (!actions.length) {
    // „Decyzję wydano” nie ujawnia wykonawcy. Wymagamy wyrażenia
    // „przez” z jednym wykonawcą i jednoznacznego celownika.
    const participles = words.filter((t) =>
      /^(?:wydan|wręczon|przekazan|oddan|podan|wysłan|przesłan|odesłan|dostarczon)[yaeo]$/u.test(t.key),
    );
    const aux = words.findIndex((t) => /^(?:został[ayo]?|zostanie|zostaną|jest|są)$/u.test(t.key));
    if (participles.length !== 1 || aux < 0 || aux >= words.indexOf(participles[0])) return;
    const people = words.filter((t) => t.p);
    if (people.length !== 2) return;
    const agents = people.filter((t) => words[words.indexOf(t) - 1]?.key === "przez" && t.p.cases.has("acc"));
    if (agents.length !== 1) return;
    const receiver = people.find((p) => p !== agents[0]);
    if (!receiver.p.cases.has("dat") || receiver.p.name === agents[0].p.name) return;
    return {
      type: /^(?:wy|prze|ode)słan/u.test(participles[0].key) ? "wysyłka" : "przekazanie",
      from: agents[0].p.name,
      to: receiver.p.name,
    };
  }
  if (actions.length !== 1) return;
  const v = actions[0],
    type = verbType.get(v.verb);
  if (words[words.indexOf(v) + 1]?.key === "się" || words[words.indexOf(v) - 1]?.key === "się") return;
  const persons = words.filter((t) => t.p);
  if (persons.length !== 2 || persons[0].p.name === persons[1].p.name) return;
  const targets = persons.filter((t) => {
    const prev = words[words.indexOf(t) - 1]?.key;
    if (type === "odbiór") return prev === "od" && t.p.cases.has("gen");
    if (type === "informacja") return t.p.cases.has("acc");
    return t.p.cases.has("dat") || (prev === "do" && t.p.cases.has("gen"));
  });
  const pairs = targets.flatMap((target) =>
    persons.filter((t) => t !== target && t.p.cases.has("nom")).map((t) => [t.p.name, target.p.name]),
  );
  if (pairs.length !== 1) return;
  const [from, to] = type === "odbiór" ? pairs[0].reverse() : pairs[0];
  const surname = (name, form) => {
    const person = persons.find(t => t.p.name === name);
    const next = words[words.indexOf(person) + 1];
    if (!next || next.p || !/^\p{Lu}/u.test(next.raw) || lookup(person.raw)?.role !== false) return "";
    return personalKey(person.raw + " " + next.raw, form) ?? null;
  };
  const received = type === "odbiór";
  return { type, from, to, sender: surname(from, received ? "gen" : "nom"),
    recipient: surname(to, received ? "nom" : "dat") };
}

function indirect(words, loc) {
  const persons = words.filter((t) => t.p);
  if (persons.length < 2 || persons.length > 4) return;
  const pair = persons.slice(0, 2);
  if (pair[0].p.name === pair[1].p.name || !pair.some((t) => t.p.cases.has("nom"))) return;
  const rest = words.slice(words.indexOf(pair[1]) + 1);
  const acts = rest.filter((t) => t.verb).map((t) => t.verb);
  const pron = rest.filter((t) => pronouns.has(t.key));
  const subjects = rest.filter((t) => t.key === "on" || t.key === "ona");
  const subjectOnly = pron.length === 0 && subjects.length === 1;
  if (subjectOnly) pron.push(subjects[0]);
  const named = rest.filter((t) => t.p && pair.some((x) => x.p.name === t.p.name));
  if (pron.length + named.length !== 1) return;
  const hit = pron[0] ?? named[0],
    implicit = !!pron.length;
  const gender = subjectOnly ? (hit.key === "ona" ? "f" : "m") : pronouns.get(hit.key);
  const choices = implicit ? pair.filter((t) => t.p.gender === gender).map((t) => t.p.name) : [hit.p.name];
  if (!choices.length) return;
  if (!implicit && hit.p.cases.size === 1 && hit.p.cases.has("nom")) return;
  const context = rest.filter((t) => t !== hit && !t.p && t.key.length >= 4 && !t.verb).map((t) => t.key);
  return {
    subjectOnly,
    pair: pair.map((t) => t.p.name),
    acts,
    context,
    record: { choices, implicit, raw: hit.raw, previous: loc, location: loc },
  };
}
function scan(lines, morph) {
  const dirs = [],
    refs = [];
  for (const [i, line] of lines.entries()) {
    if (!line.trim() || line.includes("\uFFFC") || line.includes("|") || line.length > 2000) continue;
    if (
      !morph &&
      !/(?:przez|przekaz|wyda|wręcz|poda[łj]|odda[łj]|wys[ły]|przes[ły]|odsy|odesł|otrzym|dostaj|płac|zawiad)/iu.test(
        line,
      ) &&
      !/(?<!\p{L})(?:go|ją|jej|mu|jego|jemu|nią|niego|niej|nim|niemu)(?!\p{L})/iu.test(line) &&
      !/\p{L}{3,}(?:ł[ao]?|li|ły|no|to)(?!\p{L})/iu.test(line)
    )
      continue;
    const positions = sentencesOf(line);
    if (positions.length > 15) continue;
    for (const [j, pos] of positions.entries()) {
      const text = line.slice(pos.start, pos.end).trim();
      if (text.length > 420) continue;
      const at = line.indexOf(text, pos.start);
      const loc = { line: i + 1, column: [...line.slice(0, at)].length + 1, frag: text };
      const first = tokens(text, morph);
      if (first.length > 60) continue;
      const d = direction(first);
      if (d && !/(?:^| )(?:lub|albo|zamiast|razem z|i razem) /iu.test(text)) dirs.push({ ...d, loc });
      let ref = indirect(first, loc);
      const next = positions[j + 1];
      if (!ref && next && first.filter((w) => w.p).length === 2 && next.end - pos.start <= 420) {
        const full = line.slice(at, next.end);
        ref = indirect(first.concat(tokens(line.slice(next.start, next.end), morph)), { ...loc, frag: full });
      }
      if (ref) refs.push(ref);
    }
  }
  return { dirs, refs };
}
function unique(items, key) {
  const map = new Map();
  for (const i of items) {
    const k = key(i);
    map.set(k, map.has(k) ? null : i);
  }
  return map;
}
const pairKey = (names) => [...names].sort().join("|");
export function compareRelations(left, right, morph, changes, uncertain) {
  const a = scan(left, morph),
    b = scan(right, morph);
  const stages = [];
  const existing = new Set(changes.map((c) => [c.id, c.before?.line, c.after?.line].join("/")));
  function add(id, before, after) {
    if (!existing.has([id, before.line, after.line].join("/"))) changes.push({ id, before, after });
  }
  const key = (d) => pairKey([d.from, d.to]);
  const dirs = unique(b.dirs, key);
  for (const [k, x] of unique(a.dirs, key)) {
    const y = dirs.get(k);
    if (!x || !y) continue;
    const reversed = x.from === y.to && x.to === y.from;
    const [sender, recipient] = reversed ? [y.recipient, y.sender] : [y.sender, y.recipient];
    if ([x.sender, x.recipient, sender, recipient].includes(null) ||
        (x.sender ?? "") !== (sender ?? "") || (x.recipient ?? "") !== (recipient ?? "")) continue;
    if ((x.type === "wysyłka" && y.type === "odbiór") || (x.type === "odbiór" && y.type === "wysyłka")) {
      add("ETAP", x.loc, y.loc);
      const snapshot = ({ type, from, to, loc }) => ({ type, from, to, location: loc });
      stages.push({ before: snapshot(x), after: snapshot(y), reversed });
    }
    if (!reversed) continue;
    const transfer = new Set(["przekazanie", "wysyłka", "odbiór"]);
    if (x.type === y.type || (transfer.has(x.type) && transfer.has(y.type))) add("ROLE", x.loc, y.loc);
  }
  const refKey = (x) => x.pair.join("|");
  const refs = unique(b.refs, refKey);
  for (const [k, x] of unique(a.refs, refKey)) {
    const y = refs.get(k);
    if (!x || !y) continue;
    const u = x.record,
      v = y.record;
    if (!u.implicit && !v.implicit) continue;
    // Zaimek osobowy i dzierżawczy nie są zwykle tą samą rolą.
    if (x.subjectOnly || y.subjectOnly) {
      if (x.subjectOnly === y.subjectOnly) continue;
      const owner = x.subjectOnly ? v : u;
      if (!/^(?:jego|jej)$/iu.test(owner.raw) || !x.context.some((w) => y.context.includes(w))) continue;
    }
    const action = x.acts.some((verb) => y.acts.includes(verb));
    const anchor = x.context.some((word) => y.context.includes(word));
    if (!action && !anchor) continue;
    if (!morph && !action && u.choices.length < 2 && v.choices.length < 2) continue;
    if (u.choices.length > 1 || v.choices.length > 1) {
      if (
        u.implicit !== v.implicit &&
        !uncertain.some(
          (z) =>
            z.before.location.line === u.location.line &&
            z.after.location.line === v.location.line &&
            z.before.raw === u.raw,
        )
      )
        uncertain.push({ before: u, after: v });
    } else if (action && u.choices[0] !== v.choices[0]) {
      add("ODNIESIENIE", u.location, v.location);
    }
  }
  return stages;
}
