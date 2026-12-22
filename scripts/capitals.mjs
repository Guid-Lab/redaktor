// Nazwy dni i miesięcy oraz „po polsku” zapisane w środku zdania wielką literą.
const day = "Poniedziałek|Wtorek|Środę|Czwartek|Piątek|Sobotę|Niedzielę";
const days = "Poniedziałki|Wtorki|Środy|Czwartki|Piątki|Soboty|Niedziele";
const dayOf = "Poniedziałku|Wtorku|Środy|Czwartku|Piątku|Soboty|Niedzieli";
const month = "Styczniu|Lutym|Marcu|Kwietniu|Maju|Czerwcu|Lipcu|Sierpniu|Wrześniu|Październiku|Listopadzie|Grudniu";
const monthOf = "Stycznia|Lutego|Marca|Kwietnia|Maja|Czerwca|Lipca|Sierpnia|Września|Października|Listopada|Grudnia";
const tongue = "Polsk|Angielsk|Niemieck|Francusk|Hiszpańsk|Włosk|Portugalsk|Rosyjsk|Ukraińsk|Białorusk|Czesk|Słowack|Litewsk|" +
  "Szwedzk|Norwesk|Duńsk|Fińsk|Holendersk|Niderlandzk|Węgiersk|Rumuńsk|Bułgarsk|Chorwack|Serbsk|Greck|Tureck|Chińsk|Japońsk|Koreańsk|Arabsk|Hebrajsk|Śląsk|Kaszubsk";
const which = "(?:(?:każd|najbliższ|przyszł|następn|ubiegł|zeszł)[yą]|ostatni[ą]?|ten|tę) +";

// Wielka litera dalej zdradza nazwę własną: „w Środę Popielcową”, „język Polskiego Radia”.
const alone = "(?! +\\p{Lu})";
// „W Grudniu 1970” bywa nazwą wydarzenia, a „w Grudniu 1970 roku” to zwykła data.
const events = "(?:Marcu|Maju) +1968|Czerwcu +19(?:56|76)|Sierpniu +1980|Wrześniu +1939|Październiku +19(?:17|56)|Grudniu +1970";
const recent = `(?!(?:${events})(?! +(?:r\\.|roku)))`;

// „1 Maja”, „3 Maja” i „11 Listopada” to także święta i ulice, a z „r.” lub „br.” już tylko daty.
const holiday = "(?!(?:[13] +Maja|11 +Listopada)(?! +(?:\\d{4} +)?(?:b?r\\.|roku)))";

export const capitals = [
  `[Ww]e? +(?:${which})?(?:${day}|${days})${alone}`,
  `[Cc]o +(?:${day})${alone}`,
  `[Oo]d +(?:${dayOf}) +do +(?:${dayOf})${alone}`,
  `[Ww]e? +${recent}(?:${month})${alone}(?! +['’]\\p{N})`,
  `[Oo]d +(?:${monthOf}) +do +(?:${monthOf})${alone}`,
  `(?:początk(?:u|iem|ach)|połow(?:a|y|ie|ę|ą)|koniec|końc(?:a|u|em)) +(?:${monthOf})${alone}`,
  `dnia +${holiday}\\d\\d? +(?:${monthOf})`,
  `${holiday}\\d\\d? +(?:${monthOf}) +\\d{4}(?: +(?:r\\.|roku))?`,
  `[Pp]o +(?:${tongue})u`,
  `język(?:a|owi|iem|u)? +(?:${tongue})(?:i|iego|iemu|im)${alone}`,
].map(source => new RegExp(`(?<![\\p{L}\\p{N}_])${source}(?![\\p{L}\\p{N}_])`, "gu"));
