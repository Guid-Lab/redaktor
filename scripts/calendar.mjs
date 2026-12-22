// Daty, których nie ma w kalendarzu, i dzień tygodnia niezgodny z pełną datą.
const months = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const week = ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"];
const stems = ["niedz", "pon", "wt", "śr", "czw", "pi", "sob"];
const short = { nd: 0, niedz: 0, pn: 1, pon: 1, wt: 2, śr: 3, czw: 4, pt: 5, sob: 6 };

// Łącznik otwiera zakres tylko po roku: „1.06.2026-30.06.2026”.
const open = "(?<![\\p{L}\\p{N}._/:,]|(?<!(?:19|20)\\d\\d)-)";
const shut = "(?![\\p{L}\\p{N}_]|[./-]\\p{N})";
const year = "(?:19|20)\\d\\d";
const forms = [
  [`(?<![\\p{L}\\p{N}_/:]|\\p{N}[.,])(\\d\\d?)\\.? +(${months.join("|")})(?!\\p{L})(?: +(\\d{4})(?!\\p{N}))?`, "giu", m => [m[3], months.indexOf(m[2].toLowerCase()) + 1, m[1]]],
  [`${open}(\\d\\d?)(?:\\.| +)(${roman.join("|")})(?:\\.| +)(${year})${shut}`, "gu", m => [m[3], roman.indexOf(m[2]) + 1, m[1]]],
  [`${open}(\\d\\d?)([./-])(\\d\\d?)\\2(${year})${shut}`, "gu", m => [m[4], m[3], m[1]]],
  [`${open}(${year})-(\\d\\d)-(\\d\\d)(?![\\p{N}_]|-\\p{N})`, "gu", m => [m[1], m[2], m[3]]],
].map(([source, flags, read]) => [new RegExp(source, flags), read]);

// W stuleciach 1700, 1800 i 1900 kalendarz juliański ma 29 lutego, a gregoriański nie.
const length = (y, m) => m === 2 ? (y === undefined || (y % 100 ? y % 4 === 0 : y % 400 === 0 || y < 2000) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31;

function dates(line) {
  const found = [];
  for (const [rx, read] of forms) for (const m of line.matchAll(rx)) {
    const [y, month, day] = read(m).map(x => x === undefined ? x : Number(x));
    // Zapis 12/31/2026 jest amerykański, a 12.31.2026 nie istnieje w żadnym kalendarzu.
    if (month < 1 || day < 1 || month > 12 && !/^\d\d\.\d\d\./u.test(m[0])) continue;
    found.push({ at: m.index, end: m.index + m[0].length, year: y, month, day, valid: month <= 12 && day <= length(y, month) });
  }
  return found.sort((a, b) => a.at - b.at);
}

const name = "niedziel(?:a|ę|i|ą)|poniedział(?:ek|ku|kiem|kowi)|wtor(?:ek|ku|kiem|kowi)|śro(?:da|dę|dy|dzie|dą)|czwart(?:ek|ku|kiem|kowi)|piąt(?:ek|ku|kiem|kowi)|sobot(?:a|ę|y|ą)|sobocie";
const single = "niedziel[aę]|poniedziałek|wtorek|środ[aę]|czwartek|piątek|sobot[aę]";
const abbreviation = "niedz|nd|pon|pn|wt|śr|czw|pt|sob";
const leading = new RegExp(`(?<!\\p{L})(?:(${name})(?: +|, *| *\\( *)|\\((${abbreviation})\\.?\\),? *|(${abbreviation})\\., *)(?:dnia +)?$`, "iu");
const trailing = new RegExp(`^(?: *(?:r\\.|roku?(?!\\p{L})))?(?:(?:, *| *\\( *|,? +we? +)(${single})(?!\\p{L})|(?: *,)? *\\((${abbreviation})\\.?\\)|, *(${abbreviation})\\.?(?= *(?:[,;)]|$)))`, "iu");
const series = new RegExp(`^(?: *[,/–-] *| +(?:i|oraz|lub|albo|a|do) +)(?:we? +)?(?:${name}|${abbreviation})(?!\\p{L})`, "iu");
const night = /(?<!\p{L})ze? +\p{L}+ +na +$/iu;
const range = /\d *(?:[,–-]|(?<!\p{L})(?:i|oraz|lub|albo|do)) *$/iu;
// „Magdalena Środa, 5 maja 2025” to autorka, a nie dzień tygodnia.
const surname = (before, day) => /\p{Lu}[\p{Ll}.]+ +$/u.test(before) && /^\p{Lu}/u.test(day);

const reach = 60;
const weekday = m => m[2] || m[3] ? short[(m[2] || m[3]).toLowerCase()] : stems.findIndex(stem => m[1].toLowerCase().startsWith(stem));

function dayBefore(line, date) {
  const from = Math.max(0, date.at - reach);
  const text = line.slice(from, date.at), m = leading.exec(text);
  if (!m) return null;
  const head = text.slice(0, m.index);
  return night.test(head) || surname(head, m[0]) ? null : { at: from + m.index, day: weekday(m) };
}

function dayAfter(line, date) {
  const m = trailing.exec(line.slice(date.end, date.end + reach));
  if (!m) return null;
  const end = date.end + m[0].length;
  if (range.test(line.slice(Math.max(0, date.at - 12), date.at)) || series.test(line.slice(end, end + reach))) return null;
  return { end: end + (m[1] && m[0].includes("(") && line[end] === ")" ? 1 : 0), day: weekday(m) };
}

export function calendarHits(line, emit) {
  if (!/\d/u.test(line)) return;
  const all = dates(line);
  // Do 1918 r. w części Europy obowiązywał kalendarz juliański.
  for (const date of all) if (date.valid && date.year > 1918) {
    date.actual = new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay();
    date.before = dayBefore(line, date);
    date.after = dayAfter(line, date);
  }
  all.forEach((date, i) => {
    if (!date.valid) return emit(date.at, date.end, "DATA-NIEISTNIEJACA");
    const { before, after, actual } = date, previous = all[i - 1], next = all[i + 1];
    // Nazwa między dwiema datami może należeć do każdej z nich.
    const taken = previous?.after && before && before.at < previous.after.end && previous.after.day === previous.actual;
    const passed = next?.before && after && next.before.at < after.end;
    if (before && before.day !== actual && !taken) emit(before.at, date.end, "DZIEN-TYGODNIA", week[actual]);
    else if (after && after.day !== actual && !passed) emit(date.at, after.end, "DZIEN-TYGODNIA", week[actual]);
  });
}
