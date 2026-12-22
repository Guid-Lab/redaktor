import { textBlocks } from "./prose.mjs";

// Znaczniki, które interfejsy czatów zostawiają w skopiowanym tekście. Wykaz według
// https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing/Markup (2026-12-22).
const MARKS = new RegExp([
  String.raw`:?contentReference\[oaicite:[^\]\s]{0,40}\](?:\{index=\d+\})?`,
  String.raw`\[?oai(?:cite|_citation)(?::\d+)?(?:‡[^\]\s]{0,80})?\]?`,
  String.raw`(?:[\uE200-\uE206][a-z_]{0,20}[\uE200-\uE206]?|cite|(?<![A-Za-z])i?)turn\d{1,4}[a-z]{3,12}\d{1,4}(?:[\uE200-\uE206]?turn\d{1,4}[a-z]{3,12}\d{1,4})*[\uE200-\uE206]?`,
  String.raw`\(?\{"attribution":\{"attributableIndex":"[^"\n]{0,20}"\}\}\)?`,
  String.raw`\[cite: ?\d+(?:[,\s\d–-]{0,60})\]`,
  String.raw`\[cite_start\]`,
  String.raw`\[span_\d+\]\((?:start|end)_span\)`,
  String.raw`<\/?grok-card\b[^>\n]{0,120}>?`,
  String.raw`grok_(?:render_citation_card_json|card)`,
  String.raw`【\d+(?::\d+)?†[^】\n]{0,80}】`,
  String.raw`\[attached_file:\d+\]`,
  String.raw`ppl-ai-file-upload`,
  String.raw`:::writing\{[^}\n]{0,120}\}?`,
  String.raw`utm_source=(?:chatgpt\.com|openai|copilot\.com)(?![\w-])`,
  String.raw`referrer=grok\.com`,
].map(source => `(?:${source})`).join("|"), "gu");

export function chatMarks(line, emit) {
  for (const { index, 0: mark } of line.matchAll(MARKS)) emit(index, mark);
}

const word = source => new RegExp(String.raw`(?<![\p{L}\p{N}_])(?:${source})(?![\p{L}\p{N}_])`, "giu");
const EDITED = "(?:poprawion|zredagowan|przeredagowan|ulepszon|przerobion|skrócon|rozszerzon|rozbudowan|przetłumaczon|uproszczon|gotow|zaktualizowan|przepisan|sformatowan|przykładow|proponowan)(?:y|a|ą|e)";
const TEXT = String.raw`(?:wersj[aeę]|tekst|treść|artykuł|akapit|wpis|post|opis|list|e-?mail|mail|propozycj[aeę]|streszczenie|podsumowanie|tłumaczenie|szkic|plan|warianty?|odpowiedź)`;
const IDEAS = "(?:propozycj[ei]|pomysł(?:y|ów)|sugesti[ei]|wariant(?:y|ów))";
const COUNT = String.raw`(?:kilka|parę|garść|lista|dwa|dwie|trzy|cztery|pięć|sześć|siedem|osiem|dziewięć|dziesięć|\d{1,3})`;
const OFFER = "(?:przygotować|napisać|skrócić|rozwinąć|przerobić|dopasować|poprawić|dodać|rozbudować|zaproponować|przetłumaczyć|przeredagować|uprościć|zmienić)";

// first: tylko początek zdania
const PHRASES = [
  [String.raw`(?:(?:jasne|oczywiście|pewnie|proszę|gotowe)[!,.] +)?oto,? +(?:` +
    String.raw`(?:\p{L}+ +){0,2}${EDITED} +\p{L}[\p{L}-]*` +
    String.raw`|(?:Twój|Twoja|Twoje|Państwa) +(?:\p{L}+ +)?${TEXT}` +
    String.raw`|(?:krótk(?:i|a|ie)|zwięzł[yae]|szczegółow[yae]|now[yae]|moja) +${TEXT}` +
    "|(?:wersja|treść|propozycj[ae]|streszczenie|podsumowanie|tłumaczenie|szkic)" +
    String.raw`|${COUNT} +(?:\p{L}+ +){0,2}${IDEAS}` +
    "|(?:najważniejsze|kluczowe) +(?:informacje|wnioski|punkty|zmiany|kwestie|aspekty|różnice)" +
    "|co +(?:zmienił|poprawił|przygotował|zrobił)[ae]m)", true],
  [String.raw`poniżej +(?:znajdziesz|przedstawiam|zamieszczam|podaję) +(?:\p{L}+ +){0,2}${EDITED} +${TEXT}`, true],
  ["(?:to +)?(?:świetne|doskonałe|znakomite|bardzo +dobre) +pytanie(?= *[!.])", true],
  ["(?:tak, +)?masz +(?:(?:całkowitą|absolutną|pełną|zupełną|stuprocentową) +)?rację(?= *(?:[!.]|,(?! *że)))", true],
  [String.raw`mam +nadzieję, +że +(?:to|ta|ten|te|tekst|powyższ\p{L}+)(?![\p{L}])[^.!?\n]{0,60}?(?<!\p{L})(?:pomoże|pomogą|pomocn\p{L}+|przyda|przydadzą)`],
  [String.raw`daj +(?:mi +)?znać, +(?:jeśli|jeżeli|gdybyś|gdy|czy)(?!\p{L})[^.!?]{0,80}?(?<!\p{L})(?:chcesz|chciał[ae]?byś|potrzebujesz|wolisz|mam|mogę|żebym|abym)`],
  [String.raw`(?:jeśli|jeżeli) +(?:chcesz|potrzebujesz|wolisz)(?!\p{L})[^.!?]{0,80}?, +(?:chętnie +|to +)?mogę +(?:(?:też|także|również|od +razu) +)?${OFFER}`],
  [String.raw`czy +(?:chcesz|chciał[ae]?byś|wolisz)(?!\p{L})[^.!?]{0,40}?(?<!\p{L})(?:żebym|abym)`],
  ["czy +mogę +(?:Ci +)?(?:jeszcze +w +czymś|w +czymś +jeszcze) +pomóc|w +czym +jeszcze +mogę +(?:Ci +)?pomóc"],
  [String.raw`jako +(?:(?:duży|wielki) +)?(?:model +(?:językowy|AI)|asystent(?:ka)? +AI|sztuczna +inteligencja|AI),? +(?:nie +)?(?:mam|mogę|potrafię|jestem|posiadam|zostałem|zostałam)`],
  ["(?:moja +(?:baza +)?wiedza|moje +dane +(?:treningowe|szkoleniowe)) +(?:kończy|kończą|sięga|sięgają|obejmuje|obejmują)[^.!?]{0,60}?\\d{4}"],
  ["nie +mam +dostępu +do +(?:(?:bieżących|aktualnych) +(?:danych|informacji)|(?:danych|informacji) +w +czasie +rzeczywistym)"],
].map(([source, first]) => [word(source), first]);

const OPENING = /^[^\p{L}\p{N}]*(jasne|oczywiście|pewnie|świetnie|doskonale|z przyjemnością)!/iu;

function startsSentence(text, at) {
  for (let i = at - 1; i >= 0; i--) {
    if (/[.!?…:]/u.test(text[i])) return true;
    if (!/[\s*_#>"„”()[\]~\p{So}\uFE0F\uDC00-\uDFFF\uD800-\uDBFF]/u.test(text[i])) return false;
  }
  return true;
}

export function assistantHits(lines, emit, protectedAt = () => false) {
  const prose = lines.join("\n");
  let row = 0, rowStart = 0, opening = true;
  for (const { start, end } of textBlocks(lines)) {
    const text = prose.slice(start, end).replace(/[\n\r*]|\p{Zs}|(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, " ");
    if (!/\p{L}/u.test(text)) continue;
    const found = [];
    const first = opening && text.match(OPENING);
    opening = false;
    if (/^\s*[—–]/u.test(text)) continue;
    for (const [rx, starts] of PHRASES)
      for (const m of text.matchAll(rx))
        if (!starts || startsSentence(text, m.index)) found.push([m.index, m[0]]);
    if (first) {
      const at = first[0].length - first[1].length - 1;
      if (!found.some(([index]) => index === at)) found.push([at, first[1] + "!"]);
    }
    found.sort((a, b) => a[0] - b[0]);
    for (const [index, phrase] of found) {
      const at = start + index;
      while (at > rowStart + lines[row].length) rowStart += lines[row++].length + 1;
      const column = at - rowStart;
      if (!protectedAt(row, column, Math.min(phrase.length, lines[row].length - column))) emit(row, column, phrase.length);
    }
  }
}
