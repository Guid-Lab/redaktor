import { visible } from "./unicode.mjs";

// Osobne części dokumentu mają własne współrzędne, niezależne od akapitów.
export function compareParts(a, b) {
  const changes = [];
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (a[key] === b[key]) continue;
    const link = key.startsWith("link#");
    const left = a[key]?.split("\n") ?? [];
    const right = b[key]?.split("\n") ?? [];
    let line = 0;
    while (line < left.length && left[line] === right[line]) line++;
    function fragment(rows) {
      if (line >= rows.length) return null;
      if (link) return "cel " + rows[line].slice(0, 12);
      const old = left[line] ?? "",
        next = right[line] ?? "";
      let offset = 0;
      while (offset < old.length && old[offset] === next[offset]) offset++;
      const start = Math.max(0, offset - 45);
      return (
        (start ? "…" : "") +
        rows[line].slice(start, offset + 80) +
        (rows[line].length > offset + 80 ? "…" : "")
      );
    }
    changes.push({ part: key, line: line + 1, before: fragment(left), after: fragment(right) });
  }
  return changes;
}

function position(number, offset) {
  const place = offset === 0 ? "początek akapitu" : offset === 1 ? "po 1 znaku" : "po " + offset + " znakach";
  return "akapit " + number + ", " + place;
}

// Gdy redakcja dotyczy innych akapitów, porównuj tylko pozycje w tym samym
// niezmienionym akapicie. Numeracja obejmuje także akapity wewnątrz tabel.
function sameParagraph(a, b, x, y) {
  return x != null && x === y && a.paragraphCount === b.paragraphCount &&
    !!a.paragraphHashes?.[x] && a.paragraphHashes[x] === b.paragraphHashes?.[y];
}

export function compareNoteReferences(a, b) {
  const changes = [];
  const sameText = a.text === b.text;
  const describe = ref => ref
    ? "ID " + ref.id + ", " + position(ref.paragraph, ref.offset)
    : null;
  for (const part of new Set([...Object.keys(a.noteReferences), ...Object.keys(b.noteReferences)])) {
    const x = a.noteReferences[part], y = b.noteReferences[part];
    if (x?.id === y?.id) {
      if (x.paragraph === y.paragraph && x.offset === y.offset) continue;
      if (!sameText && !sameParagraph(a, b, x.paragraph, y.paragraph)) continue;
    }
    changes.push({part, line: 1, before: describe(x), after: describe(y)});
  }
  return changes;
}

export function compareLinkRanges(a, b) {
  const changes = [];
  const sameText = a.text === b.text;
  const describe = r => position(r.paragraph,r.offset) + ", długość " + r.length;
  for (const [i,x] of a.linkRanges.entries()) {
    const y = b.linkRanges[i], key = "link#" + (i+1);
    if (!y || a.parts[key] !== b.parts[key]) continue;
    if (!sameText && !sameParagraph(a, b, x.paragraph, y.paragraph)) continue;
    if (x.paragraph !== y.paragraph || x.offset !== y.offset || x.length !== y.length)
      changes.push({part:"linkRange#" + (i+1), line:1, before:describe(x), after:describe(y)});
  }
  return changes;
}

export function compareCommentRanges(a, b) {
  const changes = [];
  const sameText = a.text === b.text;
  function describe(marks) {
    if (!marks) return null;
    const point = "odsyłacz (" + position(...marks.reference) + ")";
    if (!marks.start) return point;
    return "zaznaczenie (" + position(...marks.start) + ") → (" + position(...marks.end) + "), " + point;
  }
  for (const id of new Set([...Object.keys(a.commentRanges), ...Object.keys(b.commentRanges)])) {
    const key = "word/comments.xml#" + id;
    if (!Object.hasOwn(a.parts,key) || !Object.hasOwn(b.parts,key)) continue;
    const x = a.commentRanges[id], y = b.commentRanges[id];
    if (x === null || y === null) continue;
    if (!sameText) {
      const row = x?.reference[0];
      if (!sameParagraph(a, b, row, y?.reference[0])) continue;
      if ([...Object.values(x), ...Object.values(y)].some(([p]) => p !== row)) continue;
    }
    const before = describe(x), after = describe(y);
    if (before !== after) changes.push({part:"commentRange#" + id, line:1, before, after});
  }
  return changes;
}

const safe = (s) => visible(s).replace(/[\r\n\t]/gu, " ");
export function notes(result) {
  const lines = [];
  if (result.revisions) {
    lines.push("Zmiany tekstu w trybie recenzji. Numery akapitów obejmują także komórki tabel.");
    for (const x of result.revisions) {
      lines.push(
        "Akapit " +
          x.paragraph +
          (x.kind === "delete" ? " · usunięto " : " · dodano ") +
          "„" +
          safe(x.text) +
          "”",
      );
    }
  }
  if (result.parts) {
    lines.push(
      "Zmienione części, zakresy komentarzy, odsyłacze i łącza (" + result.parts.length + "). Pierwsza różnica w każdej części.",
    );
    for (const x of result.parts) {
      lines.push(
        x.part +
          (/(?:Reference|Range)#/u.test(x.part) ? "" : " · wiersz " + x.line) +
          " · " +
          (x.before === null ? "brak" : "„" + safe(x.before) + "”") +
          " → " +
          (x.after === null ? "brak" : "„" + safe(x.after) + "”"),
      );
    }
  }
  return lines;
}

function escape(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
export function htmlReport(text) {
  const [summary, ...lines] = text.split("\n");
  const items = lines.map((s) => "<li>" + escape(s) + "</li>").join("\n");
  return (
    '<!doctype html><html lang="pl"><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'\">" +
    "<title>Redaktor | Kontrola zmian</title><style>" +
    "body{font:17px/1.55 system-ui;color:#162d38;background:#f5f6f2;margin:0}main{max-width:50rem;margin:auto;padding:5vw}" +
    "h1{font:700 2.4rem Georgia,serif}header{color:#106056;letter-spacing:.18em;font-weight:700}" +
    "p{background:#154c48;color:white;padding:1.2rem;border-radius:.5rem}ul{list-style:none;padding:0}" +
    "li{padding:.8rem 0;border-bottom:1px solid #c6d1cb;overflow-wrap:anywhere;white-space:pre-wrap;break-inside:avoid}" +
    "@media print{body,p{background:white;color:black}main{padding:0}}</style>" +
    "<main><header>REDAKTOR</header><h1>Kontrola zmian</h1><p>" +
    escape(summary) +
    "</p><ul>" +
    items +
    "</ul></main></html>"
  );
}
