// headings.mjs: wielkie litery w kolejnych słowach nagłówka („Jak Działa Dom”).
const TOKEN = /\p{L}[\p{L}\p{M}]*(?:[-'’]\p{L}[\p{L}\p{M}]*)*|[\p{N}.:;!?…•·|/\\(){}\[\]–—+&]/gu;
const CAPITAL = /^\p{Lu}\p{Ll}+(?:[-'’]\p{L}\p{Ll}*)*$/u;
const LOWER = /^\p{Ll}/u;
export const isHeading = line => /^#{1,6}\s/.test(line);

const list = text => new Set(text.trim().split(/\s+/u));
const SHORT = list(`a aby albo ale bez by być co czy czyli dla do gdy i ich ile jak jako jego jej jest
  już kiedy kto lub ma między mimo na nad nie niż o od ode oraz po pod podczas przed przez przy są się
  ten ta to tu u w we wobec według z za ze że żeby`);
const POLITE = list(`pan pana panu panem pani panią państwo państwa państwu państwem ty ciebie cię tobie
  ci tobą twój twoja twoje twojego twojej twoim wy was wam wami wasz wasza wasze waszego waszej waszym`);
const COMMON = list(`aktualności bezpieczeństwo bezpieczeństwa cele cena cennik ceny danych dostawa dostawy
  działa działalność działamy działania firma firmie firmy funkcje funkcji historia informacje informacji
  jakość jakości kontakt kontaktowe korzyści krok kroki kroku kupić nam nami nas nasz nasza nasze naszej
  naszego naszych obsługa obsługi oferta oferty opinie osobowych pierwsze pierwszy płatności podsumowanie
  pomoc pracy prywatności produktów produkty projektu projekty pytania pytań realizacje reklamacje rozwiązania
  rozwiązań serwisu sklepu strony treści tworzymy usług usługi warunki wnioski wstęp współpraca współpracy wybrać
  wyniki zacząć zakończenie zakupów zalety zamówić zasady zespół zespołu znaleźć zrobić zwroty`);
const ENDING = /(?:owani[eau]|[nw]oś(?:ć|ci))$/u;
const QUESTION = /^(?:co|czego|czemu|czy|dlaczego|gdzie|ile|jak|jaka|jaki|jakie|kiedy|kto)$/iu;

// Słowa pisane w treści małą literą i nazwy, które mają wielką literę także w środku zdania.
function usage(lines) {
  const lower = new Set(), names = new Set();
  for (const line of lines) {
    if (isHeading(line)) continue;
    let end = -1, before = "";
    for (const m of line.matchAll(TOKEN)) {
      const joined = end >= 0 && /^,?\s+$/u.test(line.slice(end, m.index));
      if (LOWER.test(m[0])) { lower.add(m[0]); before = "word"; }
      else if (CAPITAL.test(m[0]) && joined && before) { names.add(m[0]); before = "name"; }
      else before = "";
      end = m.index + m[0].length;
    }
  }
  return { lower, names };
}

export function headingCase(lines, protectedAt = () => false) {
  let known;
  return row => {
    const line = lines[row];
    if (!isHeading(line)) return false;
    let first = true, plain = 0, asks = false;
    const capital = [];
    for (const m of line.matchAll(TOKEN)) {
      if (!/^\p{L}/u.test(m[0])) { first = true; continue; }
      const opens = first;
      first = false;
      if (opens && QUESTION.test(m[0])) asks = true;
      if (opens || protectedAt(row, m.index, m[0].length)) continue;
      const word = m[0].toLowerCase();
      if (CAPITAL.test(m[0])) { if (!POLITE.has(word)) capital.push(m[0]); }
      else if (LOWER.test(m[0]) && !SHORT.has(word)) plain++;
    }
    if (!capital.length) return false;
    known ??= usage(lines);
    const odd = capital.filter(word => !known.names.has(word));
    if (!odd.length || odd.length < 3 * plain) return false;
    return asks || odd.length > 1 || odd.some(word => {
      word = word.toLowerCase();
      return SHORT.has(word) || COMMON.has(word) || ENDING.test(word) || known.lower.has(word);
    });
  };
}
