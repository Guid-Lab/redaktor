// Fragmenty, które po redakcji mają pozostać takie same: adresy, nazwy plików i cytaty.
// „Firma.com” zamiast „firma.pl” prowadzi czytelnika gdzie indziej. Zmiana samego zapisu, np. `"` → „”, nie zmienia treści.
// Pomijamy końcówki, które są polskimi słowami albo częścią nazw technologii, np. „to”, „do” i „.NET”.
const zones = new Set("pl com eu org net info biz gov edu io app dev shop store online site tech ai de uk cz sk ua fr it es us ch at nl be se no dk lt PL COM EU".split(" "));
const files = /\.(?:pdf|docx?|dotx|xlsx?|xlsm|pptx?|odt|ods|odp|rtf|txt|csv|jpe?g|png|gif|svg|webp|heic|tiff?|bmp|zip|rar|7z|tar|gz|xml|json|ya?ml|html?|mp[34]|wav|avi|mov|epub|md|ics|exe|msi|apk|sql|psd|dwg|p7m|xades)$/iu;
const label = /^[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?$/u;
const segment = /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_()+.-]*$/u;

function isSite(text) {
  const labels = text.split("/", 1)[0].split(".");
  return labels.length > 1 && labels.every(x => label.test(x)) && zones.has(labels.at(-1)) &&
    labels.at(-2).length > 1 && labels.slice(0, -1).some(x => /\p{L}/u.test(x));
}
const isFile = text => files.test(text) && text.split("/").every(x => segment.test(x));

// Opis odnośnika może powtarzać jego cel: „[firma.pl](https://firma.pl)”. Wystarczy porównać cel.
function repeatsTarget(line, end, raw) {
  const target = /^[^[\]\uFFFC]{0,80}\]\(([^\s<>]+)/u.exec(line.slice(end, end + 600))?.[1].toLowerCase();
  if (!target) return false;
  const name = raw.toLowerCase().replace(/^https?:\/\//u, "").replace(/^www\./u, "").replace(/\/$/u, "");
  const at = target.indexOf(name);
  return at >= 0 && /(?:^|[/@:]|\/www\.)$/u.test(target.slice(0, at)) && /^(?:$|[/?#)])/u.test(target.slice(at + name.length));
}

// Adresy bez „www” i nazwy plików w wierszu z zasłoniętymi cytatami, kodem i pełnymi adresami.
export function bareAddresses(masked, line = masked) {
  const found = [];
  if (!masked.includes(".")) return found;
  for (const m of masked.matchAll(/[^\s<>"„”»«\uFFFC,;|[\]]+/gu)) {
    if (!m[0].includes(".") || m[0].includes("@") || masked[m.index - 1] === "\uFFFC") continue;
    const lead = /^[^\p{L}\p{N}]*/u.exec(m[0])[0].length;
    let end = m[0].length;
    while (end > lead && !/[\p{L}\p{N}]/u.test(m[0][end - 1])) end--;
    const raw = m[0].slice(lead, end), at = m.index + lead;
    if ((isSite(raw) || isFile(raw)) && !repeatsTarget(line, at + raw.length, raw)) found.push({ at, raw });
  }
  return found;
}

// Opis i cel odnośnika to dwa osobne fragmenty, choć w masce leżą obok siebie.
export function addressParts(line, at, raw) {
  const cut = raw.indexOf("](");
  const parts = cut > 0 ? [{ at, raw: raw.slice(0, cut) }, { at: at + cut, raw: raw.slice(cut) }] : [{ at, raw }];
  return parts.filter(x => x.raw.startsWith("](") || !repeatsTarget(line, x.at + x.raw.length, x.raw));
}

// Wielkość liter w nazwie serwera i ukośnik zaraz po niej nie zmieniają adresu (RFC 3986, 6.2.2.1 i 6.2.3).
export const addressKey = raw => !/[/@]/u.test(raw) ? raw.toLowerCase() : raw
  .replace(/^[^/]+(?=\/)(?<!:)/u, host => host.toLowerCase())
  .replace(/(?:https?:\/\/|www\.)[^/?#\s()]*/giu, host => host.toLowerCase())
  .replace(/((?:https?:\/\/|www\.)[^/?#\s()]+)\/(?=$|[)>\s])/gu, "$1")
  .replace(/[\p{L}\p{N}_.+-]+@[\p{L}\p{N}.-]+/gu, mail => mail.toLowerCase());

// Kształt cudzysłowu i apostrofu, rodzaj spacji oraz kropka lub przecinek przed zamknięciem to typografia, nie treść cytatu.
export const quoteKey = raw => raw.replace(/^,,|(?:,,|'')$/gu, '"')
  .replace(/[„“”«»]/gu, '"').replace(/[‚‘’]/gu, "'").replace(/[\p{Zs}\t]+/gu, " ")
  .replace(/(?<![.,])[.,](?="$)/u, "");

// Numer telefonu, konta, NIP i ISBN to jeden ciąg cyfr. Podział na grupy jest sprawą zapisu.
// „600 100 200” bez kierunkowego może być kwotą, dlatego zostaje zwykłą liczbą.
const gap = "[ \\u00A0\\u202F\\u2011–-]";
const grouped = new RegExp("(?<![\\p{L}\\p{N}+(]|\\p{N}[.,:/ \\u00A0-])(?:" + [
  `(?:PL ?)?\\d{2}(?:${gap}\\d{4}){6}`, "(?:PL ?)?\\d{26}",
  `(?:\\+|00)48(?:(?:${gap}|[()]){0,2}\\d){9}`,
  `(?:\\(\\d{2}\\)|\\d{2})${gap}\\d{3}${gap}\\d{2}${gap}\\d{2}`,
  "\\d{3}[\\u2011–-]\\d{3}[\\u2011–-]\\d{3}",
  `\\d{3}${gap}\\d{3}${gap}\\d{2}${gap}\\d{2}`, `\\d{3}${gap}\\d{2}${gap}\\d{2}${gap}\\d{3}`, `\\d{3}${gap}\\d{2}${gap}\\d{2}${gap}\\d{2}`,
  "97[89](?=(?:[\\u2011-]?\\d){10}(?![\\u2011-]?\\d))(?:[\\u2011-]\\d{1,7}){4}",
].join("|") + ")(?![\\p{L}\\p{N}]|[.,:/ \\u00A0\\u2011–-]\\p{N}| *(?:zł|PLN|EUR|USD|[%€$]))", "gu");

export function groupedNumbers(line) {
  return /\d\D{0,2}\d\D{0,2}\d/u.test(line) ? Array.from(line.matchAll(grouped), m => ({
    at: m.index, raw: m[0], key: m[0].replace(/^PL/u, "").replace(/[^\d+]/gu, "").replace(/^00(?=48\d{9}$)/u, "+"),
  })) : [];
}
