// Nazwy obiektów przestrzeni publicznej pisane od 2026 r. wielką literą, np. „Plac Zbawiciela”.
const start = "(?<![\\p{L}\\p{N}_])";
const end = "(?![\\p{L}\\p{N}_])";

// Angielskie „most Polish examples” nie jest nazwą mostu.
const english = `${start}(?:[Tt]he|[Tt]his|of|and|by|in|is|are|be|which|that|with|for|from|but|you|your)${end}`;
const bridge = `most(?<!${english}.{0,60}most)(?! .{0,60}${english})`;

const place = [
  bridge, "moście", "most(?:u|em|owi)",
  "alej[aeięą]", "alejach", "bulwar(?:u|em|ze)?", "cmentarz(?:a|u|em|owi)?", "kop(?:iec|ca|cu|cem|cowi)",
  "klasztor(?:u|em|owi|ze)?", "kości(?:ół|oła|ele|ołem|ołowi)", "mol(?:o|a|u|em)", "osiedl(?:e|a|u|em)", "pałac(?:u|em|owi)?", "park(?:u|iem|owi)?",
  "plac(?:u|em|owi)?", "pomnik(?:a|u|iem|owi)?", "rond(?:o|a|u|em|zie)", "skwer(?:u|em|owi|ze)?", "zam(?:ek|ku|kiem|kowi)",
].join("|");

// Przy tych słowach dopełniacz zwykle podaje właściciela („stadion Legii”), więc liczy się zgodny przymiotnik.
const adjective = [
  ["stadion|ogród", "[yi]"], ["(?:stadion|ogrod)u", "(?:ego|ym|im)"],
  ["(?:stadion|ogrod)em|stadionie|ogrodzie", "[yi]m"], ["brama|willa|świątynia", "a"],
  ["bramy|bramie|willi|świątyni", "ej"], ["bramę|willę|świątynię|bramą|willą|świątynią", "ą"],
].map(([noun, ending]) => `(?:${noun})(?= +\\p{Lu}\\p{Ll}*(?:sk|ck|dzk|[^aeiouynąęó]n|ow)i?${ending}${end})`).join("|");

const named = "(?= +(?:im\\. +)?\\p{Lu}\\p{Ll})";
const patron = "(?:stadion(?:u|em|ie)?|ogr(?:ód|odu|odem|odzie))(?= +im\\. +\\p{Lu}\\p{Ll})";
export const publicPlace = `${start}(?:(?:${place})${named}|${adjective}|${patron})`;
