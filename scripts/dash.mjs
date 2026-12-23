// Kreski, które budują układ, zakres lub parę nazw, a nie wydzielają myśli w zdaniu.

const item = /^\s*[–—]\s/u;
const closed = /[.!?…:][\s*_)\]”"»]*$/u;
const figures = /^[\s\d.,%±()|–—-]*$/u;
const calendar = /^(?:stycz|lut|mar[cz]|kwie[ct]|maj|czerw|lip|sierp|wrze|paździer|listopad|grud|poniedział|wtor|środ|czwart|piąt|sob[oó]t|niedziel)/u;
const before = /\p{L}+$/u;
const after = /^\p{L}+/u;

// Zakres, trasa albo para nazw bez odstępów: A–E, I–III, Kraków–Łódź, maj–lipiec.
function isRange(left, right) {
  const from = before.exec(left)?.[0] ?? "";
  const to = after.exec(right)?.[0] ?? "";
  if (!from && !to) return true;
  return [/^\p{Lu}/u, /^\p{L}$/u, calendar].some(rx => rx.test(from) && rx.test(to));
}

// Kreska otwiera punkt listy albo wypowiedź, gdy nie przenosi zdania z poprzedniego wiersza.
function opens(rows, i) {
  for (let k = i; k >= 0 && k > i - 12 && rows[k].trim(); k--) {
    if (item.test(rows[k]) && (!rows[k - 1]?.trim() || closed.test(rows[k - 1]))) return true;
  }
  return false;
}

// Wiersz z wieloma kreskami sprawdza się raz, a nie przy każdej kresce.
let checked, numeric;
function onlyFigures(row) {
  if (row !== checked) [checked, numeric] = [row, figures.test(row)];
  return numeric;
}

export function structuralDash(rows, i, from, end) {
  const row = rows[i];
  const at = from + row.slice(from, end).search(/[–—]/u);
  const left = row.slice(Math.max(0, at - 40), at);
  const right = row.slice(at + 1, at + 41);
  if (/\S$/u.test(left) && /^\S/u.test(right)) return row[at] === "–" && isRange(left, right);
  if (onlyFigures(row)) return true;
  if (/[–—]\s+$/u.test(left) || /^\s+[–—](?:\s|$)/u.test(right)) return true;
  if (/(?:\s{2}|\t)$/u.test(left) && /^(?:\s{2}|\t|$)/u.test(right)) return true;
  if (/[([]\s*$/u.test(left) && /^\s*[)\]]/u.test(right)) return true;
  return row.search(/\S/u) === at && opens(rows, i);
}
