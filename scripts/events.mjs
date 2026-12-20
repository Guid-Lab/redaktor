import { durationIntro } from "./duration.mjs";
import { transferFrame } from "./syntax.mjs";
import { basicPerson, lookup, personalKey, roleEvent } from "./people.mjs";
import { sentencesOf } from "./prose.mjs";

const verbs = new Map();
const tense = new Map();
for (const forms of [
  "przekazać przekazał przekazała przekazuje przekaże",
  "przesłać przesłał przesłała przesyła prześle",
  "wysłać wysłał wysłała wysyła wyśle",
  "odesłać odesłał odesłała odsyła odeśle",
  "zwrócić zwrócił zwróciła zwraca zwróci",
  "oddać oddał oddała oddaje odda",
  "zapłacić zapłacił zapłaciła płaci zapłaci",
  "wypłacić wypłacił wypłaciła wypłaca wypłaci",
  "dostarczyć dostarczył dostarczyła dostarcza dostarczy",
  "doręczyć doręczył doręczyła doręcza doręczy",
  "wydać wydał wydała wydaje wyda",
  "podać podał podała podaje poda",
  "przynieść przyniósł przyniosła przynosi przyniesie",
  "pokazać pokazał pokazała pokazuje pokaże",
  "przedstawić przedstawił przedstawiła przedstawia przedstawi",
  "podarować podarował podarowała podarowuje podaruje",
  "wręczyć wręczył wręczyła wręcza wręczy",
]) {
  const [action, ...formsOfVerb] = forms.split(" ");
  for (const word of [action, ...formsOfVerb]) verbs.set(word, action);
  formsOfVerb.forEach((word, i) => tense.set(word, ["past", "past", "present", "future"][i]));
}

const participles = new Map([
  ["pokazan", "pokazać"],
  ["przekazan", "przekazać"],
  ["wysłan", "wysłać"],
  ["przesłan", "przesłać"],
  ["odesłan", "odesłać"],
  ["zwrócon", "zwrócić"],
  ["oddan", "oddać"],
  ["wypłacon", "wypłacić"],
  ["dostarczon", "dostarczyć"],
  ["doręczon", "doręczyć"],
  ["wydan", "wydać"],
  ["podan", "podać"],
  ["przedstawion", "przedstawić"],
  ["wręczon", "wręczyć"],
  ["podarowan", "podarować"],
  ["odebran", "odebrać"],
  ["zapłacon", "zapłacić"],
]);
const implicit = new Set();
for (const [stem, action] of participles) {
  const root = action.slice(0, -1);
  for (const suffix of ["łem", "łam", "liśmy", "łyśmy", "łeś", "łaś", "liście", "łyście", "li", "ły"]) {
    const form = root + suffix;
    verbs.set(form, action);
    tense.set(form, "past");
    implicit.add(form);
  }
  verbs.set(stem + "o", action);
  tense.set(stem + "o", "past");
  implicit.add(stem + "o");
}

function candidate(raw) {
  for (const m of raw.matchAll(/\p{L}+/gu)) {
    const w = m[0].toLowerCase();
    if (verbs.has(w) || (/[yae]$/u.test(w) && participles.has(w.slice(0, -1)))) return true;
  }
  return false;
}

const actor =
  /(?<![\p{L}\p{N}_-])(\p{Lu}\p{Ll}{1,35}) +(?:nie +)?(?:(?:może|musi|ma prawo|ma obowiązek|powinna|powinien) +)?(?:nie +)?(\p{Ll}+) +(.+)$/u;
const person = /(?<![\p{L}\p{N}_-])\p{Lu}\p{Ll}{1,35}(?![\p{L}\p{N}_-])/gu;
const condition = /^(?:jeśli|jeżeli|gdy|o +ile) +(.+?),(?!\d) *(.+)$/iu;
const suffix = /^(.+?), *(?:jeśli|jeżeli|gdy|o +ile) +(.+)$/iu;
const objectPrefix = /^(?:(?:\p{Ll}+|PLN|EUR|USD|\d+(?:[.,]\d+)?) +){0,5}$/u;

const passive =
  /^(\p{Lu}\p{Ll}+(?: +\p{Ll}+){0,3}) +(został[ayo]?|zostanie|zostaną) +(\p{Ll}+[yae]) +(?:(\p{Lu}\p{Ll}+(?: +\p{Lu}\p{Ll}+)?) +)?przez +(\p{Lu}\p{Ll}+(?: +\p{Lu}\p{Ll}+)?)$/u;
const pronouns = new Set(["mu", "jej", "im", "mi", "ci", "nam", "wam"]);
const calendar = new Set(["Dziś", "Dzisiaj", "Wczoraj", "Jutro", "We"]);

function passiveEvent(parts, location, tokens) {
  const [, object, auxiliary, participle, to, from] = parts;
  const verb = auxiliary + " " + participle;
  const action = participles.get(participle.slice(0, -1));
  if (!action) return;
  return {
    from,
    to: to ?? null,
    verb,
    action,
    object,
    when: "",
    location,
    role: location,
    voice: "passive",
    time: auxiliary.startsWith("zostan") ? "future" : "past",
    fields: tokens.map((x) => x.item),
    conditions: [],
  };
}

// Wydziel typowy okolicznik czasu także za dopełnieniem. Nie przesuwaj
// przyimków należących do nazwy przedmiotu ani informacji z innych zdań.
const timePhrase =
  "(?:po +(?:zapoznaniu się z aktami|przeczytaniu opinii|otrzymaniu wniosku)|(?:po|przed|podczas) +(?:zakończeniu |zakończeniem |rozpoczęciu |rozpoczęciem )?(?:koncercie|koncertem|koncertu|naradzie|naradą|narady|spotkaniu|spotkaniem|spotkania|próbie|próbą|próby|szkoleniu|szkoleniem|szkolenia|treningu|treningiem|przerwie|przerwą|przerwy|obiedzie|obiadem|obiadu|zajęciach|zajęciami|zajęć|rozmowie|rozmową|rozmowy))";
const initialTime = new RegExp("^" + timePhrase + " +", "iu");
const finalTime = new RegExp(" +" + timePhrase + "[.!?;]*$", "iu");
function parse(raw, location, tokens, morph) {
  if (raw.length > 420 || raw.includes("\uFFFC")) return;
  const duration = durationIntro(raw, tokens);
  if (duration) {
    const n = duration.length;
    const inside = tokens.filter((t) => t.offset >= n).map((t) => ({ ...t, offset: t.offset - n }));
    const event = parseSimple(raw.slice(n), location, inside, morph);
    if (event) {
      event.frame = duration.frame;
      event.conditions.push(...tokens.filter((t) => t.offset < n).map((t) => t.item));
      event.role = location;
      return event;
    }
  }
  const { start, gap, main, intro = "", aside = "", participial } = transferFrame(raw);
  if (condition.test(raw) && !gap) return parseSimple(raw, location, tokens, morph);
  const front = !start && !gap ? (raw.match(initialTime)?.[0] ?? "") : "";
  const back = !start && !gap && !front ? (raw.match(finalTime)?.[0] ?? "") : "";
  if (!start && !gap && !front && !back) return parseSimple(raw, location, tokens, morph);
  const outside = [],
    inside = [];
  const from = start + front.length;
  for (const item of tokens) {
    const pos = item.offset;
    if (pos < from || pos >= raw.length - back.length || (gap && pos >= gap.at && pos < gap.at + gap.length))
      outside.push(item.item);
    else inside.push({ ...item, offset: pos - from - (gap && pos > gap.at ? gap.length - 1 : 0) });
  }
  const action = parseSimple(main.slice(front.length, main.length - back.length), location, inside, morph, participial);
  if (!action) return parseSimple(raw, location, tokens, morph);
  action.role = location;
  action.conditions.push(...outside);
  action.frame = [intro || front || back, aside]
    .map((s) =>
      s
        .trim()
        .replace(/^, *|[,;.!?]+$/gu, "")
        .replace(/ +/gu, " ")
        .toLowerCase()
        .replace(/, zazwyczaj /gu, ", zwykle "),
    )
    .filter(Boolean)
    .join(" / ");
  return action;
}

const singleObject = /^(?:plan|list|klucz|mapę|raport|umowę|projekt|wniosek|dokument|protokół)$/u;

// „Ewie Atlas” może oznaczać adresatkę i tytuł. Wymagamy osobnego przedmiotu.
function namedRecipient(rest, [first, last]) {
  const end = last.index + last[0].length;
  if (!/^ +$/u.test(rest.slice(first.index + first[0].length, last.index))) return;
  if (!basicPerson(first[0])?.cases.has("dat") || lookup(first[0]).role || lookup(last[0])) return;
  const before = rest.slice(0, first.index), after = rest.slice(end);
  if ((before && after) || !singleObject.test((before || after).trim())) return;
  return rest.slice(first.index, end);
}

function parseSimple(raw, location, tokens, morph, participial = false) {
  if (raw.length > 420 || raw.includes("\uFFFC")) return;
  const text = raw
    .trim()
    .replace(/[.!?;]+$/u, "")
    .trimEnd();
  const withRole = roleEvent(text, location, tokens, verbs, tense, participles, morph);
  if (withRole) return withRole;
  const passiveParts = text.match(passive);
  if (passiveParts) return passiveEvent(passiveParts, location, tokens);
  const head = text.match(condition),
    tail = text.match(suffix);
  const main = head?.[2] ?? tail?.[1] ?? text;
  const when = head?.[1] ?? tail?.[2] ?? "";
  const first = main.split(" ", 1)[0].toLowerCase();
  const omitted = implicit.has(first);
  const parts = omitted
    ? Object.assign([main, null, first, main.slice(first.length).trimStart()], { index: 0 })
    : main.match(actor);
  if (!parts || (!omitted && /no$/u.test(parts[2])) || !verbs.has(parts[2]) || /(?:owi|emu)$/u.test(parts[1]))
    return;
  const [, subject, verb, rest] = parts;
  const prefix = main.slice(0, parts.index);
  const firstName = prefix.match(/(?:^| )(\p{Lu}\p{Ll}{1,35}) +$/u)?.[1];
  const fullName = firstName && !calendar.has(firstName);
  const from = fullName ? firstName + " " + subject : subject;
  const lead = fullName ? prefix.slice(0, prefix.lastIndexOf(firstName)) : prefix;
  if (
    (lead.match(person) ?? []).some((word) => !calendar.has(word)) ||
    /[,;:]|(?:^| )(?:i|a|oraz|nie) +$/u.test(lead)
  )
    return;
  if (/[,;:!?](?!\d)|(?:^| )(?:lub|albo|a|dla|od|przez)(?: |$)(?!\d)/u.test(rest)) return;
  const names = [...rest.matchAll(person)].filter((m) => !/^(?:Pln|Eur|Usd)$/u.test(m[0]));
  const two =
    names.length === 2 &&
    /^(?: +(?:i|oraz) +)$/u.test(rest.slice(names[0].index + names[0][0].length, names[1].index));
  const joins = rest.match(/(?:^| )(?:i|oraz) /gu)?.length ?? 0;
  if (joins !== (two ? 1 : 0)) return;
  const pronoun = rest.split(" ", 1)[0];
  const reference = names.length === 0 && pronouns.has(pronoun) ? pronoun : "";
  const full = !two && names.length === 2 && namedRecipient(rest, names);
  if (!reference && !two && !full && names.length !== 1) return;
  const index = reference ? 0 : names[0].index;
  const to = two ? rest.slice(index, names[1].index + names[1][0].length) : reference || full || names[0][0];
  const pre = rest.slice(0, index);
  if (
    /(?:^| )do /u.test(pre) ||
    !objectPrefix.test(pre) ||
    from === to ||
    /(?:^| )(?:na|w|we|z|ze|za|po|przed|pod|nad|o|u|ku|do) +$/u.test(pre)
  )
    return;

  // Wytnij odbiorcę i rozpoznane wartości z kopii, zachowując pozycje w oryginale.
  const start = head ? text.length - main.length : 0;
  const restAt = start + main.length - rest.length;
  const recipientAt = restAt + index;
  const chars = rest.split("");
  chars.fill(" ", index, index + to.length);
  for (const { offset, size } of tokens) {
    if (offset >= restAt && offset < restAt + rest.length)
      chars.fill(" ", offset - restAt, offset - restAt + size);
  }
  let object = chars
    .join("")
    .trim()
    .replace(/ +/g, " ")
    .replace(/(?:^| )(?:w|we|o|od|do|za|na|z)$/u, "");
  if (participial && lead) {
    if (object || !singleObject.test(lead.trim())) return;
    object = lead.trim();
  }
  if (object.split(" ").length > 6 || [...object.matchAll(/\p{L}+/gu)].some((m) => verbs.has(m[0]))) return;
  const roleAt = start + lead.length;
  const role = {
    ...location,
    column: location.column + [...raw.slice(0, roleAt)].length,
    frag: location.frag.slice(roleAt, recipientAt + to.length),
  };
  const fields = [],
    conditions = [];
  for (const { offset, item } of tokens) {
    if (when && (offset < start || offset >= start + main.length)) conditions.push(item);
    else fields.push(item);
  }
  return {
    from,
    to: full ? to.replace(/ +/gu, " ") : to,
    recipients: two ? names.map((m) => m[0]) : undefined,
    verb,
    action: verbs.get(verb),
    voice: "active",
    time: tense.get(verb),
    reference,
    object,
    when,
    location,
    role,
    fields,
    conditions,
  };
}

// W obu wierszach musi się mieścić całe zdanie z prostym przekazaniem.
export function splitTransfer(head, tail, following) {
  if (!tail || head.length + tail.length > 138 || !/^\p{Lu}/u.test(head)
      || !/^[\p{L} ,]+$/u.test(head) || !/^[\p{L} ,]+[.!]$/u.test(tail)) return false;
  const text = head + " " + tail.slice(0,-1);
  if (!text.includes(",")) return false;
  const frame = transferFrame(text);
  if (frame.participial) {
    if (/^ *(?:=+|-+) *$/u.test(following ?? "")) return false;
    const event = parseSimple(frame.main, {column: 1, frag: text}, [], null, true);
    return !!event?.from && !!event.to && !event.reference && !event.recipients &&
      event.voice === "active" && singleObject.test(event.object);
  }
  if (text.split(",").length !== 2) return false;
  const main = text.match(condition)?.[2] ?? text.match(suffix)?.[1];
  const parts = main?.match(/^(\p{Lu}\p{Ll}+) +(\p{Ll}+) +\p{Lu}\p{Ll}+(?: +\p{Ll}+){1,3}$/u);
  return !!parts && verbs.has(parts[2]);
}

// Krótkie przekazanie z przełamaniem dokładnie po czasowniku.
// Wartości, cytaty i role złożone pozostają do sprawdzenia osobno.
export function wrappedTransfer(lines, i, location, morph) {
  const head = lines[i], tail = lines[i+1];
  if (!tail || head.length + tail.length > 140 || location.column !== 1
      || !/^\p{Lu}\p{Ll}+(?: \p{Ll}+)? ?$/u.test(head)
      || !/^ {0,2}\p{Ll}+ \p{Ll}+\.$/u.test(tail)
      || /^\s*(?:=+|-+)\s*$/u.test(lines[i+2] ?? "")) return;
  const [receiver, object] = tail.trim().slice(0,-1).split(" ");
  const verb = head.trim().split(" ").at(-1).toLowerCase();
  if (!tense.has(verb) || verbs.has(object)) return;
  const place = { ...location, endLine: i + 2, frag: head + "\n" + tail };
  const entry = roleEvent(head.trim() + " " + receiver + " " + object, place, [],
    verbs, tense, participles, morph);
  if (entry?.to === receiver && entry.object === object) return entry;
}

// Znacznik punktu i etykieta uwagi stoją przed zdaniem. Liczby i myślnik przed liczbą zostają.
const marker =
  /^(?:(?:[-*+•–—·‣▪◦●○☐☑]|\(?(?:\d{1,3}|\p{L})\))(?: +\[[ xX]\])? +(?=\p{L}))?(?:(?:Uwaga|UWAGA|Ważne|WAŻNE|Pamiętaj|Zastrzeżenie|Wyjątek|Ostrzeżenie|Wskazówka|Przypomnienie|Informacja|Przykład): +(?=\p{Lu}))?/u;

// Współrzędne dopasowań liczymy w UTF-16, kolumny raportu w znakach Unicode.
export function readEvents(line, original, row, tokens, events, skipped, inspect, morph) {
  let cursor = 0,
    last = 0,
    column = 1;
  for (const { start, end } of sentencesOf(line)) {
    const sentence = line
      .slice(start, end)
      .replace(/, +a +(?=\p{Lu}\p{Ll}+ )/gu, (s) => ";".repeat(s.length));
    for (const part of sentence.matchAll(/[^;]+/gu)) {
      const whole = part[0].trim();
      if (!whole) continue;
      // Znacznik punktu wykazu nie należy do zdania. Podmiot stoi dopiero za nim.
      const lead = whole.match(marker)?.[0].length ?? 0;
      const raw = whole.slice(lead);
      const at = start + part.index + part[0].indexOf(whole) + lead;
      column += [...line.slice(last, at)].length;
      last = at;
      const fields = [],
        hints = [];
      while (cursor < tokens.length && tokens[cursor].at < at + raw.length) {
        const { item, at: pos, size, extra } = tokens[cursor++];
        if (pos < at) continue;
        if (extra) {
          item.context ??= raw.length <= 420 ? raw : "";
          if (item.id === "ZAKRES-TYLKO") hints.push(item);
        } else fields.push({ item, offset: pos - at, size });
      }
      if (hints.length === 1 && hints[0].context)
        hints[0].scope = fields.filter((x) => ["WARUNEK", "ZAKRES"].includes(x.item.id)).map((x) => x.item);
      const location = { line: row, column, frag: original.slice(at, at + raw.length) };
      const entry = parse(raw, location, fields, morph);
      if (raw.length > 140) location.frag = [...location.frag.slice(0, 272)].slice(0, 136).join("") + "…";
      if (entry) events.push(entry);
      else if (candidate(raw)) skipped.push(location);
      inspect(raw, location, entry, fields, at + raw.length);
    }
  }
}

// Porównujemy zaobserwowane formy, bez odtwarzania nazwiska z samej końcówki.
const special = new Map(
  Object.entries({
    Paweł: ["Pawłowi", "Pawła"],
    Piotr: ["Piotrowi", "Piotra"],
    Zofia: ["Zofii", "Zofię"],
    Maria: ["Marii", "Marię"],
    Maja: ["Mai", "Maję"],
    Kuba: ["Kubie", "Kubę"],
    Zamawiający: ["Zamawiającemu", "Zamawiającego"],
    Wynajmujący: ["Wynajmującemu", "Wynajmującego"],
    Najemca: ["Najemcy", "Najemcę"],
    Wykonawca: ["Wykonawcy", "Wykonawcę"],
    Odbiorca: ["Odbiorcy", "Odbiorcę"],
    Dostawca: ["Dostawcy", "Dostawcę"],
    Zleceniodawca: ["Zleceniodawcy", "Zleceniodawcę"],
    Zleceniobiorca: ["Zleceniobiorcy", "Zleceniobiorcę"],
    Aleksander: ["Aleksandrowi", "Aleksandra"],
    Michał: ["Michałowi", "Michała"],
  }),
);
function forms(name) {
  if (!name || name.includes(" ")) return [];
  if (special.has(name)) return special.get(name);
  if (name.endsWith("a")) {
    const ending = {
      da: "dzie",
      ta: "cie",
      ka: "ce",
      ga: "dze",
      la: "li",
      ra: "rze",
      na: "nie",
      wa: "wie",
      ia: "i",
      za: "zie",
      ba: "bie",
      sa: "sie",
      ma: "mie",
      pa: "pie",
      ja: "i",
    }[name.slice(-2)];
    return [ending && name.slice(0, -2) + ending, name.slice(0, -1) + "ę"];
  }
  const stem = name.replace(/ek$/u, "k");
  return [stem + "owi", stem + "a"];
}

function sameActor(a, b) {
  if (a.subjectKey && b.subjectKey) return a.subjectKey === b.subjectKey;
  if (a.voice === b.voice) return a.from === b.from;
  const [active, passive] = a.voice === "active" ? [a, b] : [b, a];
  return forms(active.from)[1] === passive.from;
}
function recipient(e) {
  if (e.recipientKey) return e.recipientKey;
  return e.recipients ? [...e.recipients].sort().join("|") : e.to;
}

function matchesDative(from, to) {
  if (!from.includes(" ")) return forms(from)[0] === to;
  const key = personalKey(from, "nom");
  return !!key && key === personalKey(to, "dat");
}

function namedPair(e) {
  if (!e.from || !e.to || e.voice !== "active" || e.reference || e.recipients) return;
  const from = personalKey(e.from, "nom"), to = personalKey(e.to, "dat");
  if (from && to && from !== to) return [from, to].sort();
}

function reversed(a, b) {
  if (!a.from || !b.from || !a.to || !b.to || sameActor(a, b)) return false;
  if (a.action !== b.action && (!a.object || a.object !== b.object || !namedPair(a) || !namedPair(b))) return false;
  if (a.subjectKey && b.subjectKey) return a.subjectKey === b.recipientKey && b.subjectKey === a.recipientKey;
  if (a.voice === "passive" && b.voice === "active") return reversed(b, a);
  if (a.voice === "active" && !matchesDative(a.from, b.to)) return false;
  if (b.voice === "active") return matchesDative(b.from, a.to);
  return dativeOfAccusative(b.from) === a.to && (a.voice === "active" || dativeOfAccusative(a.from) === b.to);
}

function dativeOfAccusative(word) {
  for (const [to, from] of special.values()) if (from === word) return to;
  if (word.endsWith("ę")) return forms(word.slice(0, -1) + "a")[0];
  if (word.endsWith("a")) return word.slice(0, -1) + "owi";
}

const objectKey = (e) => e.object.toLowerCase().replace(/ę$/u, "a");
const sameObject = (a, b) => (a.voice === b.voice ? a.object === b.object : objectKey(a) === objectKey(b));

function group(values, key) {
  const map = new Map();
  for (const value of values) {
    const k = key(value);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(value);
  }
  return map;
}

// Najpierw zdejmij identyczne wystąpienia, potem paruj tylko unikatowe klucze.
function join(left, right, key, many = false, ordered = copies) {
  const pairs = [],
    a = group(left, key),
    b = group(right, key);
  for (const [k, rows] of a) {
    const other = b.get(k);
    // Tyle samo kopii tej samej czynności łącz według kolejności.
    if (!other || (!many && (rows.length !== 1 || other.length !== 1) && !(rows.length === other.length && ordered(rows) && ordered(other)))) continue;
    for (let i = 0; i < Math.min(rows.length, other.length); i++) {
      pairs.push([rows[i], other[i]]);
      left.delete(rows[i]);
      right.delete(other[i]);
    }
  }
  return pairs;
}

// Warunek z liczbami i granicami w jednym zapisie: „przekracza 30 dni” i „jest dłuższa niż 30 dni” to to samo.
const whenKey = (e) => e.whenKey ?? e.when.replace(/ +/g, " ");
const identity = (e) => [e.action, e.from, recipient(e), e.qualifier, e.object];
const values = (fields) => fields.map((x) => [x.id, x.key]);
const stamp = (e) =>
  JSON.stringify([identity(e), e.verb, e.when, e.frame, values(e.fields), values(e.conditions)]);

const copies = (rows) => rows.every((e) => stamp(e) === stamp(rows[0]));

export function alignEvents(before, after) {
  const left = new Set(before),
    right = new Set(after);
  const pairs = join(left, right, stamp, true);
  for (const select of [
    (e) => [...identity(e), values(e.fields.filter((x) => ["DATA", "TERMIN", "GODZINA"].includes(x.id)))],
    (e) => [...identity(e), whenKey(e)],
    identity,
    (e) => [e.action, e.from, e.to],
    (e) => [e.action, e.from, e.object],
    (e) => [e.action, e.to, e.object],
    (e) => [e.from, e.to, e.object],
    (e) => [e.action, e.object],
    (e) => [e.action, objectKey(e), recipient(e)],
    (e) => [e.action, objectKey(e)],
    (e) => {
      const pair = namedPair(e);
      return pair ? ["names", ...pair] : identity(e);
    },
    // Przy zamianie ról zmienia się też odmiana określeń osób.
    // Pozostaw oddzielny sygnał zmiany reszty treści.
    (e) =>
      e.subjectKey && e.recipientKey
        ? [e.action, ...[e.subjectKey, e.recipientKey].sort()]
        : [e.action, e.from, e.to, e.object],
  ]) {
    if (!left.size || !right.size) break;
    for (const [a, b] of join(left, right, (e) => JSON.stringify(select(e)))) {
      const cross = a.voice !== b.voice;
      if (
        (cross && (!sameObject(a, b) || a.action !== b.action || (!sameActor(a, b) && !reversed(a, b)))) ||
        (!sameActor(a, b) && recipient(a) !== recipient(b) && !reversed(a, b))
      ) {
        left.add(a);
        right.add(b);
      } else pairs.push([a, b]);
    }
  }
  pairs.sort(([a], [b]) => a.location.line - b.location.line || a.location.column - b.location.column);
  return { pairs, left: [...left], right: [...right] };
}

// „Mapę Anna” może wyglądać jak dwuczłonowa nazwa. Wskazujemy
// różnicę w adresacie, nie zmieniając odczytu nazw ani pokrycia.
export function possibleRecipientChange({ left, right }) {
  if (left.length !== 1 || right.length !== 1) return;
  const [a] = left, [b] = right;
  if (a.verb !== b.verb || a.to === b.to || a.frame !== b.frame || a.when !== b.when) return;
  if ([a, b].some(e => e.voice !== "active" || !e.from || !e.to || e.reference || e.recipients
      || e.qualifier || e.fields.some(f => f.id !== "NEGACJA"))) return;
  const [plain, moved] = a.object ? [a, b] : [b, a];
  if (moved.object || !/^\p{Ll}+$/u.test(plain.object) || plain.from.includes(" ")) return;
  const first = plain.object[0].toUpperCase() + plain.object.slice(1);
  if (moved.from !== first + " " + plain.from) return;
  return { id: "ODBIORCA", before: a.location, after: b.location, possibleFronting: true };
}

// „Przekazano Annie raport” i „Anna przekazała raport”: adresat czynności bez
// wykonawcy staje się jej wykonawcą. Wymagamy tej samej czynności i reszty słów.
const beforeName = /^(?:o|w|we|na|po|przy|z|ze|od|do|dla|u|za|przez)$/u;
function sentences(lines) {
  const list = [];
  for (const [i, line] of lines.entries()) {
    if (line.length > 2000) continue;
    for (const { start, end } of sentencesOf(line)) {
      const text = line.slice(start, end).trim();
      if (!text || text.length > 160) continue;
      const at = line.indexOf(text, start);
      const words = [...text.matchAll(/\p{L}+/gu)].map((m) => m[0]);
      list.push({ text, words, lower: words.map((w) => w.toLowerCase()),
        location: { line: i + 1, column: [...line.slice(0, at)].length + 1, frag: text } });
    }
  }
  return list;
}
function impersonalRecipient({ words, lower }) {
  if (words.length > 8 || lower.includes("nie")) return;
  const acts = lower.flatMap((w, k) => (/(?:no|to)$/u.test(w) && implicit.has(w) ? [k] : []));
  const people = words.flatMap((w, k) => (basicPerson(w) ? [k] : []));
  if (acts.length !== 1 || people.length !== 1) return;
  const [verb] = acts, [at] = people, who = basicPerson(words[at]);
  if (!who.cases.has("dat") || who.cases.has("nom") || beforeName.test(lower[at - 1] ?? "")) return;
  const rest = lower.filter((_, k) => k !== verb && k !== at);
  if (rest.length) return { name: who.name, action: verbs.get(lower[verb]), rest };
}
function personalActor({ words, lower }, { name, action, rest }) {
  if (words.length > 10 || !rest.every((w) => lower.includes(w))) return false;
  const same = words.map((w) => (basicPerson(w)?.name === name ? basicPerson(w).cases : null));
  if (same.some((c) => c?.has("dat"))) return false;
  return same.some((c, k) => c?.has("nom") && [lower[k + 1], lower[k + 1] === "nie" ? lower[k + 2] : "", lower[k - 1]]
    .some((v) => v && verbs.get(v) === action && !implicit.has(v)));
}
export function recipientAsActor(left, right) {
  const found = [];
  const a = sentences(left), b = sentences(right);
  for (const [from, to, flip] of [[a, b, false], [b, a, true]]) {
    const texts = new Set(to.map((x) => x.text));
    for (const x of from) {
      const role = !texts.has(x.text) && impersonalRecipient(x);
      if (!role) continue;
      const own = new Set(from.map((y) => y.text));
      const hits = to.filter((y) => !own.has(y.text) && personalActor(y, role));
      if (hits.length === 1) found.push(flip ? [hits[0].location, x.location] : [x.location, hits[0].location]);
    }
  }
  return found;
}

export function changedFields(a, b) {
  const ids = [];
  if (reversed(a, b)) ids.push("ROLE");
  else {
    if (!sameActor(a, b) || (!a.from && !b.from && a.verb !== b.verb && a.action === b.action))
      ids.push("NADAWCA");
    if (recipient(a) !== recipient(b) || a.qualifier !== b.qualifier)
      ids.push(a.reference || b.reference ? "ZAIMEK" : "ODBIORCA");
  }
  if (a.action !== b.action) ids.push("CZYNNOSC");
  else if (a.time && b.time && a.time !== b.time) ids.push("CZAS");
  if (!sameObject(a, b)) ids.push("PRZEDMIOT");
  if (a.frame !== b.frame) ids.push("KONTEKST-ZDARZENIA");
  if (a.when && b.when && whenKey(a) !== whenKey(b))
    ids.push("TRESC-WARUNKU");
  return ids;
}

export function describeEvent(e) {
  const { from, verb, object, when, location } = e;
  const to = e.qualifier ? e.qualifier + " " + e.to : e.to;
  return {
    from,
    recipients: e.recipients,
    to: e.reference ? null : to,
    pronoun: e.reference || null,
    voice: e.voice,
    verb,
    object,
    when,
    location,
    ...(e.frame && { frame: e.frame }),
    markers: e.fields.map((x) => ({ id: x.id, ...x.location })),
    conditionMarkers: e.conditions.map((x) => ({ id: x.id, ...x.location })),
  };
}

// Dwa krótkie człony bez wykonawców. Sam szyk nie rozstrzyga,
// czy zmienił się etap listu, czy paczki.
export const parcel = /^(?:list|paczkę|przesyłkę|pismo|wniosek|formularz|dokument|zawiadomienie|wiadomość|fakturę|umowę|protokół|zamówienie|rachunek)$/iu;
const impersonalStage = /^(?:nadano|wysłano|przesłano|odesłano|doręczono|dostarczono|odebrano|otrzymano|zwrócono)$/u;

function parcelStages(items) {
  if (!items.length || items.length > 2 || items.some(item => !item.context)) return;
  const texts = [...new Set(items.map(item => item.context.toLowerCase()))];
  if (texts.some(text => !/[.!]$/u.test(text))) return;
  const parts = texts.flatMap(text => text.slice(0,-1).split(/(?:, +a| +i| +oraz) +/u));
  if (parts.length !== items.length) return;
  const result = new Map();
  for (const [i, part] of parts.entries()) {
    const words = part.split(/ +/u);
    const verb = items[i].location.frag.toLowerCase();
    const mode = words.length === 3 && /^(?:pocztą|kurierem|osobiście)$/u.test(words[2]) ? words.pop() : "";
    if (words.length !== 2 || !impersonalStage.test(verb)) return;
    const name = words[0] === verb ? words[1] : words[1] === verb ? words[0] : "";
    if (!parcel.test(name) || result.has(name)) return;
    result.set(name, { item:items[i], verb, mode });
  }
  return result;
}

function sameReturn(a,b) {
  return !!a.mode && a.mode !== "osobiście" && a.mode === b.mode &&
    ((a.verb === "zwrócono" && b.verb === "odesłano") ||
     (b.verb === "zwrócono" && a.verb === "odesłano"));
}

// Po usunięciu identycznych zdań rozpoznaj np. zamianę „wysłano” na „odebrano”
// po pozostałej treści. Nie dopasowuj wielu identycznych kandydatów według pozycji.
export function alignHints(id, before, after) {
  if (id === "ETAP") {
    const a = parcelStages(before), b = parcelStages(after);
    if (a && b && a.size === b.size && [...a.keys()].every(name => b.has(name)))
      return [...a].map(([name,x]) => {
        const y = b.get(name);
        return [x.item, y.item, { sameReturn:sameReturn(x,y), before:x.mode, after:y.mode }];
      });
  }
  const left = new Set(before),
    right = new Set(after);
  const pairs = join(left, right, (x) => JSON.stringify([x.context, x.key]), true);
  const skeleton = (x) =>
    id === "ETAP"
      ? (x.context ?? "").replace(x.location.frag, "").trim().toLowerCase()
      : (x.context ?? "")
          .toLowerCase()
          .split(/ +/)
          .filter((w) => w !== "część" && w !== "tylko" && w !== "wyłącznie" && w !== "jedynie" && w !== "dopiero")
          .join(" ");
  // Kilka słów „tylko” w tym samym zdaniu łącz według kolejności. Niezmienione są już sparowane.
  for (const pair of join(left, right, skeleton, false, () => true)) pairs.push(pair);
  if (left.size === 1 && right.size === 1 && (before.length === 1 || pairs.length > 0))
    pairs.push([[...left][0], [...right][0]]);
  return pairs;
}
