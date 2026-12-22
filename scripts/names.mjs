// Nazwy własne: „w Krakowie” i „w Gdańsku”, „Jan Kowalski” i „Jan Nowak”, „ZUS” i „NFZ”.
// Nazwę można odmienić, przestawić, skrócić do znanego skrótu i zamienić na przymiotnik. Inna nazwa to inny fakt.
import { location, sentence } from "./sources.mjs";

const list = (text) => text.trim().split(/\s+/u);
// Początek zdania też ma wielką literę, więc tam nazwę poznajemy tylko z listy albo z innego miejsca w tekście.
const given = list(`ada ala ania asia basia ela gosia iga iza jurek kasia kuba ola staś tomek ula zosia
  adam adrian agata agnieszka aleksander aleksandra alicja andrzej aneta anna antoni artur barbara bartek bartosz beata bogdan bożena cezary damian daniel danuta dariusz dawid dominik dominika
  dorota edward elżbieta emilia ewa ewelina filip franciszek gabriela grażyna grzegorz halina hanna helena henryk hubert igor irena iwona izabela jacek jadwiga jakub jan janina janusz jarosław jerzy joanna jolanta józef julia
  justyna kamil kamila karol karolina katarzyna kazimierz kinga konrad krystyna krzysztof leszek łukasz maciej magda magdalena małgorzata marcin marek maria marian mariusz marta mateusz michał mikołaj mirosław monika natalia
  norbert oliwia oskar patrycja patryk paulina paweł piotr przemysław rafał renata robert roman ryszard sebastian sławomir stanisław stefan sylwia szymon tadeusz teresa tomasz urszula waldemar wanda weronika wiesław wiktor witold
  władysław włodzimierz wojciech zbigniew zdzisław zenon zofia zuzanna zygmunt`);
const places = list(`warszawa kraków łódź wrocław poznań gdańsk gdynia sopot szczecin bydgoszcz lublin białystok katowice gliwice zabrze bytom tychy sosnowiec częstochowa radom kielce toruń rzeszów olsztyn opole płock elbląg tarnów koszalin legnica
  wałbrzych zakopane kalisz słupsk suwałki zamość siedlce przemyśl
  polska niemcy francja hiszpania włochy czechy słowacja ukraina rosja litwa łotwa estonia węgry austria szwajcaria szwecja norwegia finlandia holandia belgia portugalia grecja turcja rumunia bułgaria chorwacja irlandia anglia
  chiny japonia indie kanada australia brazylia meksyk egipt berlin paryż londyn praga wiedeń rzym madryt bruksela moskwa kijów wilno`);
// „Marka” to także rzeczownik pospolity, a „Adama” już nie. „Rada” nie jest „Radomiem”, a „Tych” nie są „Tychami”.
const plain = /^(?:mark[aięo]|marce|marką|marek|marki|praga|indie|roman[ys]|maria[cż]|ale|alej|alem|ani|asy|asów|basy|basów|basie|kasa|kasy|kas[ęąo]|kasie|kasom|kasami|kasach|olej|ole|ul[eu]|ulem|ulom|kubk\p{L}*|kubek|jur[ay]|tom(?:y|u|em|ie|ów|om|ami|ach)?|karol[eu]|opole|rad(?:a|y|ę|ą|o|zie|ach|ami)|tych)$/u;

// Wielka litera z grzeczności, w umowach i tytułach zawodowych nie tworzy nazwy własnej.
const common = new RegExp("^(?:pan(?:a|u|em|ie|i|ią|om|ami|ach|ów|owie)?|państw(?:o|a|u|em)|ty|ci|cię|ciebie|tobie|tobą|wy|was|wam|wami|my|nas|nam|nami|ja|on|ona|oni|jego|jej|ich|tw(?:ój|oj\\p{L}*|ym)|wasz\\p{L}*|nasz\\p{L}*|swój|swoj\\p{L}*|mój|moj\\p{L}*|" +
  "internet\\p{L}*|web|online|e-mail\\p{L}*|email\\p{L}*|mail\\p{L}*|covid|święt\\p{L}*|nowy|nowego|rok|roku|bóg|bog\\p{L}+|dr|mgr|prof|inż|hab|lek|sp|s|z|o|nr|art|ust|pkt|par|lit|poz|tel|ul|al|pl|os|ps|" +
  "umow\\p{L}*|umów|aneks\\p{L}*|regulamin\\p{L}*|załączni\\p{L}*|cennik\\p{L}*|ofer[tc]\\p{L}*|zamówie\\p{L}*|zlece\\p{L}*|usług\\p{L}*|towar\\p{L}*|produk[tc]\\p{L}*|serwis\\p{L}*|sklep\\p{L}*|platform\\p{L}*|aplikac\\p{L}*|system\\p{L}*|portal\\p{L}*|stron\\p{L}*|" +
  "klien[tc]\\p{L}*|użytkowni\\p{L}*|konsumen[tc]\\p{L}*|kupując\\p{L}*|sprzedając\\p{L}*|sprzedaw\\p{L}*|nabyw\\p{L}*|zamawiając\\p{L}*|wykonaw\\p{L}*|zleceniodaw\\p{L}*|zleceniobior\\p{L}*|usługodaw\\p{L}*|usługobior\\p{L}*|wynajmując\\p{L}*|najemc\\p{L}*|" +
  "pracowni\\p{L}*|pracodaw\\p{L}*|zatrudnion\\p{L}*|uczestni\\p{L}*|organizator\\p{L}*|administrator\\p{L}*|abonen[tc]\\p{L}*|ubezpieczon\\p{L}*|ubezpieczyciel\\p{L}*|ubezpieczając\\p{L}*|kredytobior\\p{L}*|pożyczkobior\\p{L}*|wnioskodaw\\p{L}*|" +
  "pacjen[tc]\\p{L}*|rodzic\\p{L}*|ucz(?:eń|ni\\p{L}*)|studen[tc]\\p{L}*|kandyda[tc]\\p{L}*|partner\\p{L}*|członk\\p{L}*|mieszka[nń]\\p{L}*|podatni\\p{L}*|płatni\\p{L}*|" +
  "firm\\p{L}*|spół\\p{L}*|bank\\p{L}*|urz[ęą]d\\p{L}*|szko[łl]\\p{L}*|sąd\\p{L}*|fundacj\\p{L}*|stowarzysze\\p{L}*|zarząd\\p{L}*|dyre[kc]\\p{L}*|prezes\\p{L}*|kierowni\\p{L}*|dzia[łl]\\p{L}*|biur\\p{L}*|przewodnicząc\\p{L}*|projek[tc]\\p{L}*|program\\p{L}*|" +
  "konsultan[tc]\\p{L}*|doradc\\p{L}*|specjali[sś][tc]\\p{L}*|obsłu[gż]\\p{L}*|dostaw\\p{L}*|płatnoś\\p{L}*|ustaw\\p{L}*|kodeks\\p{L}*|rozporządze\\p{L}*|dyrektyw\\p{L}*|konstytucj\\p{L}*|poradni\\p{L}*|podręczni\\p{L}*|instrukcj\\p{L}*)$", "u");
// Wyrazy zapisane wersalikami dla nacisku, jednostki i waluty.
const loud = /^(?:NIE|TAK|UWAGA|WAŻNE|PILNE|TYLKO|OD|DO|NA|ZA|PO|DLA|LUB|ORAZ|ALBO|NOWY|NOWE|NOWA|NOWOŚĆ|HIT|GRATIS|PROMOCJA|RABAT|OK|NR|SP|DR|MGR|PS|ITP|ITD|NP|CD|RAZEM|SUMA|KONIEC|START|STOP|PLN|EUR|USD|GBP|CHF|CZK|KB|MB|GB|TB|KM|KG|CM|MM|ML|HZ|MHZ|GHZ|WWW|ART|UST|PKT)$/u;
const unit = /^(?:[hkMGTmnµμ]?(?:W|Wh|Hz|B|b|bit|bps|V|A|J|Pa|eV|Ω)|[KMGT]i?B|dB|pH|mAh|kcal|PLN|zł)$/u;
const roman = /^[IVXLCDM]+$/u;
const short = /^\p{Lu}{2,6}$/u;
const filler = /^(?:i|oraz|w|we|z|ze|o|od|do|na|dla|ds|of|and|the)$/u;

// Skróty, których litery nie odpowiadają pełnej nazwie, i nazwy z dwoma brzmieniami.
const twins = [/^(?:vat|towar\p{L}*|podat\p{L}*)$/u, /^(?:pit|cit|dochod\p{L}*|podat\p{L}*)$/u, /^(?:rodo|gdpr|rozporządz\p{L}*)$/u, /^(?:ue|eu|uni[aięąo]|unii|unijn\p{L}*|europ\p{L}*)$/u,
  /^(?:usa|us|stan(?:y|ów|om|ami|ach)|zjednoczon\p{L}*|amery\p{L}*)$/u, /^(?:uk|wielk\p{L}*|bryt\p{L}*|angl\p{L}*|angiel\p{L}*|zjednoczon\p{L}*|królestw\p{L}*)$/u, /^(?:holand\p{L}*|holend\p{L}*|niderland\p{L}*)$/u, /^(?:rp|rzeczpospolit\p{L}*|rzeczypospolit\p{L}*|pols[kc]\p{L}*|pola(?:k\p{L}*|cy)|polek|krajow\p{L}*)$/u,
  /^(?:włoch\p{L}*|włosi|włosk\p{L}*|włosz\p{L}*|itali\p{L}*)$/u, /^(?:węg(?:ry|ier|rz|ro)\p{L}*|węgr\p{L}*)$/u, /^(?:cze[scś]\p{L}*)$/u, /^(?:szwe[cd]\p{L}*)$/u, /^(?:norwe[gs]\p{L}*)$/u, /^(?:chin\p{L}*|chiń\p{L}*)$/u, /^(?:biał\p{L}*stok\p{L}*|białosto\p{L}*)$/u, /^(?:lubl\p{L}*|lubel\p{L}*)$/u,
  /^(?:francj\p{L}*|francu[sz]\p{L}*)$/u, /^(?:rosj\p{L}*|rosyj\p{L}*)$/u, /^(?:turcj\p{L}*|ture[ck]\p{L}*|turk\p{L}*)$/u, /^(?:dani[aięąo]|duń\p{L}+|duńczy\p{L}*)$/u, /^kanad\p{L}*$/u, /^(?:indi[ei]\p{L}*|indyj\p{L}*|hindus\p{L}*)$/u, /^(?:litw\p{L}*|litew\p{L}*)$/u,
  /^(?:finlandi\p{L}*|fińs\p{L}*|finowie|finów)$/u, /^(?:łotw\p{L}*|łotew\p{L}*|łotysz\p{L}*)$/u, /^meksyk\p{L}*$/u, /^kiel(?:c|ec)\p{L}*$/u, /^(?:zakopan\p{L}*|zakopia\p{L}*)$/u, /^(?:prag[aięąo]|pradze|prask\p{L}*|praż\p{L}*)$/u, /^(?:wiln\p{L}*|wileńs\p{L}*)$/u, /^(?:moskw\p{L}*|moskiew\p{L}*)$/u,
  /^zabrz\p{L}*$/u, /^(?:tych(?:y|ów|om|ach|ami)|tysk\p{L}*)$/u, /^sosnow(?:c|iec)\p{L}*$/u, /^siedl(?:c|ec)\p{L}*$/u, /^mazow(?:sz|iec)\p{L}*$/u, /^azj\p{L}*$/u,
  /^niem(?:c|ie[cn])\p{L}*$/u, /^(?:ai|si|sztuczn\p{L}*|inteligen\p{L}*)$/u, /^(?:it|informaty\p{L}*)$/u, /^(?:hr|kadr\p{L}*|personal\p{L}*)$/u, /^(?:tv|telewi\p{L}*)$/u, /^(?:pc|komputer\p{L}*)$/u, /^(?:sms\p{L}*|mms\p{L}*|esemes\p{L}*|wiadomoś\p{L}*)$/u, /^(?:id|identyfi\p{L}*)$/u, /^(?:faq|pyta\p{L}*)$/u,
  /^(?:ceo|prezes\p{L}*|dyrektor\p{L}*)$/u, /^(?:kpi|wskaźni\p{L}*)$/u, /^(?:asap|szybc\p{L}*|szybk\p{L}*|pilnie|niezwłocznie)$/u, /^(?:pr|relac\p{L}*|wizerunk\p{L}*)$/u, /^(?:b[iu]p|biulety\p{L}*)$/u, /^(?:wi-?fi|sieć|sieci|bezprzewodow\p{L}*)$/u,
  /^(?:kc|k\.c|cywiln\p{L}*)$/u, /^(?:kp|k\.p|pracy)$/u, /^(?:wigili\p{L}*|bożego|boże|narodzeni\p{L}*|świą\p{L}*|święt\p{L}*)$/u, /^(?:warszaw\p{L}*|stoli[cc]\p{L}*|stołeczn\p{L}*)$/u, /^(?:excel\p{L}*|arkusz\p{L}*)$/u];

// Zapis bez głosek, które zmieniają się w odmianie: „Łódź” i „Łodzi”, „Paweł” i „Pawła”, „Gołąb” i „Gołębia”.
const letters = { ó: "o", ą: "ę", ń: "n", ś: "s", ź: "z", ć: "c", ł: "l" };
const simple = (word) => word.toLowerCase().replace(/[-–’'.]/gu, "").replace(/[óąńśźćł]/gu, (x) => letters[x]);
const bare = (word) => simple(word).replace(/(?<=.[^aeiouyę])i?e([kcl])$/u, "$1");
const endings = new Set(list("a y i e ę o u ie ia iu iemu iego iej ich im imi ię ii ze zy zech owi iowi em iem om iom ami iami ach iach ow ego emu ej ych ym ymi owie ier zie ko").concat(""));
// Wymiana głosek przed końcówką: „Marta” i „Marcie”, „Praga” i „Pradze”, „Ameryka” i „Ameryce”.
const turns = [[/^t(?=[aęyou]|$)/u, /^cie$/u], [/^k(?=[aęiou]|$)/u, /^cy?e?$/u], [/^g(?=[aęiou]|$)/u, /^dze$/u], [/^ch/u, /^sz(?:e|ech)$/u]];
const adjective = /^(?:[^aeiouy]{0,2}(?:sk|ck|dzk|zk|k)(?:i|a|ie|iego|iej|iemu|im|ich|imi|ę|o)|(?:i|j)?(?:an(?:in\p{L}*|ie|k\p{L}*|ow\p{L}*)|czy[kc]\p{L}*))$/u;
function shared(a, b) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i;
}
function sameStem(a, b) {
  if (a === b) return true;
  const size = shared(a, b), [x, y] = [a.slice(size), b.slice(size)];
  if (size >= 2 && (endings.has(x) && endings.has(y) && !(size === 2 && (!x || !y)))) return true;
  // Wspólna litera może należeć do końcówki albo do wymiany: „Markiem” i „Marku”, „Magdzie” i „Magda”.
  if (size >= 3 && turns.some(([p, q]) => (p.test(x) && q.test(y)) || (p.test(y) && q.test(x)))) return true;
  return size >= 4 && ((x.length <= 4 && adjective.test(y)) || (y.length <= 4 && adjective.test(x)));
}
export function sameName(one, two) {
  // „Paweł” i „Pawła” tracą głoskę, a „Panel” i „Panelu” nie.
  if (sameStem(bare(one), bare(two)) || sameStem(simple(one), simple(two))) return true;
  return twins.some((group) => group.test(one.toLowerCase()) && group.test(two.toLowerCase()));
}
// „Polska” i „Polską” to nazwa kraju, choć brzmią jak przymiotnik: „Polska firma”, „Krakowska spółka”.
const lookup = (names) => {
  const groups = new Map(), exact = new Set(names);
  for (const name of names) groups.set(bare(name).slice(0, 2), [...(groups.get(bare(name).slice(0, 2)) ?? []), name]);
  const cache = new Map();
  return (word) => {
    const low = word.toLowerCase();
    if (!cache.has(low)) {
      if (cache.size > 5000) cache.clear();
      const listed = exact.has(low.replace(/ą$/u, "a"));
      cache.set(low, !plain.test(low) && (listed || !/(?:sk|ck|dzk)(?:i\p{L}*|a|ą)$/u.test(low)) && (groups.get(bare(low).slice(0, 2)) ?? []).some((name) => {
        const a = bare(low), b = bare(name), rest = a.slice(shared(a, b));
        return a === b || (sameName(low, name) && (endings.has(rest) || turns.some((pair) => pair[1].test(rest))));
      }));
    }
    return cache.get(low);
  };
};
const isGiven = lookup(given), isPlace = lookup(places);

const token = /[\p{L}\d]+(?:[-.&][\p{L}\d]+)*/gu;
// Kod, adresy, pliki i cytaty mają własne porównania.
const hidden = /`[^`\n]*`|(?:https?:\/\/|www\.)\S+|\S+@\S+|\[[A-ZĄĆĘŁŃÓŚŹŻ\d _-]+\](?!\()|\]\([^)\s]*\)|<[^>\n]{1,200}>|\{\{?[^}\n]*\}?\}|„[^”\n]{1,300}”|«[^»\n]{1,300}»|"[^"\n]{1,300}"|“[^”\n]{1,300}”/gu;
const abbreviation = /(?<![\p{L}\d])(?:ul|al|pl|os|św|np|dr|mgr|prof|inż|hab|lek|ks|o|bp|abp|płk|gen|kpt|mjr|por|woj|pow|gm|m\.in|tzw|tzn|tj|im|dot|red|wyd|oprac|tłum|ok|ur|zm|tel|sp|\p{Lu})\.[\p{Zs}\n]*$/iu;

// Zdanie złamane w środku: „Umowę podpisał Jan” i „Kowalski” w następnym wierszu.
function wrapped(text, at, previous) {
  const gap = text.slice(previous.at + previous.size, at), line = text.slice(text.lastIndexOf("\n", previous.at) + 1, previous.at + previous.size);
  return /^,?[\p{Zs}]*\n[\p{Zs}]*$/u.test(gap) && !/^[\p{Zs}]*#/u.test(line) && (line.length >= 45 || isGiven(previous.text));
}

export function read(text) {
  const open = text.replace(hidden, (x) => x.replace(/[^\n]/gu, " "));
  const rows = [...text.matchAll(sentence)].map((m) => ({ at: m.index, stop: m.index + m[0].length, words: [], names: [] }));
  const words = [];
  let row = 0;
  for (const m of text.matchAll(token)) {
    while (row < rows.length - 1 && m.index >= rows[row].stop) row++;
    const word = { at: m.index, size: m[0].length, text: m[0], low: m[0].toLowerCase(), row, name: "", visible: open[m.index] !== " " };
    words.push(word);
    rows[row]?.words.push(word);
  }
  for (const line of open.matchAll(/[^\n]+/gu)) if (!/\p{Ll}/u.test(line[0])) for (const word of words) if (word.at >= line.index && word.at < line.index + line[0].length) word.shout = true;
  words.forEach((word, i) => {
    if (!word.visible || word.shout) return;
    // „ZUS-u” i „PKP-em” to odmienione skróty.
    const root = word.text.match(/^(\p{Lu}{2,})-?\p{Ll}{1,4}$/u)?.[1] ?? word.text;
    if (/\d/u.test(root) || unit.test(word.text) || unit.test(root) || common.test(root.toLowerCase()) || loud.test(root)) return;
    if (root !== word.text || short.test(root)) {
      if (!roman.test(root)) { word.name = "short"; word.root = root; }
      return;
    }
    if (/^\p{Ll}+\p{Lu}|^\p{Lu}\p{Ll}+\p{Lu}/u.test(root)) { word.name = "sure"; return; }
    if (!/^\p{Lu}\p{Ll}/u.test(root) && !/^\p{Lu}{7,}$/u.test(root)) return;
    const before = text.slice(Math.max(0, word.at - 40), word.at);
    const first = !i || (/(?:^|[.!?…:;|•*_#>)\]\n„"«“(–—/\\]|\n[\p{Zs}]*[-+])[\p{Zs}]*$/u.test(before) && !abbreviation.test(before) && !wrapped(text, word.at, words[i - 1]));
    word.name = first ? "start" : "sure";
  });
  const index = new Map();
  rows.forEach((row, i) => {
    row.keys = new Set(row.words.filter((x) => x.low.length > 2).map((x) => bare(x.low).slice(0, 5)));
    for (const key of row.keys) index.get(key)?.push(i) ?? index.set(key, [i]);
  });
  return { text, rows, words, index };
}

// Tytuł z wielkimi literami w każdym wyrazie: „Warunki Dostawy i Płatności”.
function settle(doc) {
  const lines = new Map();
  for (const word of doc.words) {
    const key = doc.text.lastIndexOf("\n", word.at);
    if (!lines.has(key)) lines.set(key, []);
    lines.get(key).push(word);
  }
  for (const [key, words] of lines) {
    const end = doc.text.indexOf("\n", key + 1), line = doc.text.slice(key + 1, end < 0 ? undefined : end);
    const long = words.filter((x) => x.text.length > 2 && /\p{L}/u.test(x.text));
    if (/[.!?;,:][\p{Zs}*_]*$/u.test(line) || long.length < 2 || long.some((x) => /^\p{Ll}/u.test(x.text))) continue;
    for (const word of words) if (word.name === "sure" && /^\p{Lu}\p{Ll}+$/u.test(word.text)) word.name = "start";
  }
}

function indexOf(words) {
  const index = new Map();
  for (const word of words) {
    const key = bare(word.low).slice(0, 2), bucket = index.get(key) ?? new Map();
    bucket.set(word.low, true);
    index.set(key, bucket);
  }
  return index;
}
const twinned = (name) => twins.filter((group) => group.test(name));
function present(word, index, lows) {
  if (index.has(bare(word.low).slice(0, 2)) && [...index.get(bare(word.low).slice(0, 2)).keys()].some((x) => sameName(word.root ?? word.text, x) || sameName(word.text, x))) return true;
  const groups = twinned((word.root ?? word.text).toLowerCase());
  return groups.length > 0 && lows().some((x) => groups.some((group) => group.test(x)));
}

// Skrót i pełna nazwa: pierwsze litery kolejnych wyrazów dają skrót.
function expand(doc, other) {
  const main = doc.words.filter((x) => !filler.test(x.low) && /^\p{L}/u.test(x.text)), letters = main.map((x) => x.text[0].toUpperCase()).join("");
  const done = new Set();
  for (const word of other.words) {
    if (word.name !== "short" || done.has(word.root)) continue;
    done.add(word.root);
    for (let at = letters.indexOf(word.root); at >= 0; at = letters.indexOf(word.root, at + 1)) {
      const part = main.slice(at, at + word.root.length);
      if (part[0].row !== part.at(-1).row || (word.root.length < 3 && !/^\p{Lu}/u.test(part[1].text))) continue;
      for (const x of part) x.settled = true;
      for (const x of other.words) if (x.root === word.root) x.settled = true;
    }
  }
}

// „Panel Pro” i „PanelPro” to ta sama nazwa zapisana razem lub osobno.
function unite(doc, other) {
  const solid = new Map();
  for (const word of other.words) {
    const parts = word.name === "sure" && word.text.match(/^(\p{Lu}\p{Ll}+)-?(\p{Lu}\p{L}*)$/u);
    if (parts) solid.set(word.low, [...(solid.get(word.low) ?? []), word]);
  }
  if (!solid.size) return;
  const starts = new Map();
  doc.words.forEach((word, i) => {
    const key = bare(word.low).slice(0, 2);
    if (/^\p{Lu}/u.test(word.text)) starts.get(key)?.push(i) ?? starts.set(key, [i]);
  });
  for (const same of solid.values()) {
    const [, one, two] = same[0].text.match(/^(\p{Lu}\p{Ll}+)-?(\p{Lu}\p{L}*)$/u);
    for (const i of starts.get(bare(one).slice(0, 2)) ?? []) {
      const [x, y] = [doc.words[i], doc.words[i + 1]];
      if (!y || !sameName(one, x.text) || !sameName(two, y.text) || !/^[\p{Zs}\n]+$/u.test(doc.text.slice(x.at + x.size, y.at))) continue;
      for (const word of [x, y, ...same]) word.settled = true;
    }
  }
}

// Numer zdania o tej samej treści w drugim tekście albo -1.
export function partner(own, other, i) {
  const scores = new Uint32Array(other.rows.length), found = [], mine = own.rows[i].keys;
  for (const key of mine) for (const j of other.index.get(key) ?? []) if (!scores[j]++) found.push(j);
  const even = own.rows.length === other.rows.length, rate = (j) => scores[j] / Math.max(1, Math.min(mine.size, other.rows[j].keys.size));
  // Zdanie bez zmian ma już swoją parę: „Zmiana § 3 wymaga zgody Klienta” nie jest parą zmienionego zdania o § 4.
  const line = wording(own.rows[i]), known = (own.lines ??= new Set(own.rows.map(wording)));
  const taken = (j) => known.has(wording(other.rows[j])) && wording(other.rows[j]) !== line;
  const pick = (free) => {
    let best = even && (!free || !taken(i)) ? i : -1, top = best < 0 ? 0 : rate(i);
    for (const j of found) if (rate(j) > top && !(free && taken(j))) { best = j; top = rate(j); }
    return best >= 0 && (top >= 0.4 || (even && best === i && (top > 0 || own.rows.length === 1))) ? best : -1;
  };
  const best = pick(true);
  return best >= 0 ? best : pick(false);
}
const wording = (row) => (row.line ??= row.words.map((x) => x.low).join(" "));

export function compareNames(rows, changes, redundant = new Set()) {
  const texts = rows.map((lines) => lines.join("\n"));
  if (texts[0] === texts[1]) return;
  const docs = texts.map(read);
  if (!docs.some((doc) => doc.words.some((x) => x.name))) return;
  docs.forEach(settle);
  // Wyraz z początku zdania jest nazwą, gdy w innym miejscu ma wielką literę w środku zdania.
  const sure = new Set(docs.flatMap((doc) => doc.words.filter((x) => x.name === "sure").map((x) => x.low)));
  // Ten sam wyraz zapisany też małą literą jest pospolity: „Dostawa” i „dostawa”.
  const small = new Set(docs.flatMap((doc) => doc.words.filter((x) => x.visible && /^\p{Ll}+$/u.test(x.text)).map((x) => x.low)));
  for (const doc of docs) for (const word of doc.words) {
    if (word.name === "start" && !sure.has(word.low) && !isGiven(word.text) && !isPlace(word.text)) word.name = "";
    if (word.name && word.name !== "short" && small.has(word.low)) word.name = "";
  }
  expand(docs[0], docs[1]);
  expand(docs[1], docs[0]);
  unite(docs[0], docs[1]);
  unite(docs[1], docs[0]);
  for (const doc of docs) {
    doc.all = indexOf(doc.words);
    let lows;
    doc.lows = () => (lows ??= [...new Set(doc.words.map((x) => x.low))]);
  }
  const found = docs.map((doc, n) => {
    const other = docs[1 - n], pairs = new Map(), spans = [];
    for (const word of doc.words) {
      if (!word.name || word.settled) continue;
      if (!pairs.has(word.row)) pairs.set(word.row, partner(doc, other, word.row));
      const j = pairs.get(word.row);
      const gone = !present(word, other.all, other.lows);
      // Inicjał zastępuje imię: „Jan Kowalski” i „J. Kowalski”.
      if (gone && other.words.some((x) => x.text === word.text[0] && other.text[x.at + 1] === ".")) continue;
      let moved = false;
      if (!gone && j >= 0) {
        const near = [other.rows[j]].concat(sameFrame(doc.rows[word.row], other.rows[j]) ? [] : [other.rows[j - 1], other.rows[j + 1]].filter(Boolean)).flatMap((x) => x.words);
        moved = !present(word, indexOf(near), () => near.map((x) => x.low));
      }
      if (gone || moved) spans.push({ at: word.at, size: word.size, row: word.row, other: j, gone, texts: [word.low], part: gone && !isPlace(word.text) && kept(doc, word, other) });
    }
    // „Jan Kowalski” to jedna nazwa.
    const joined = [];
    for (const x of spans) {
      const last = joined.at(-1);
      if (last && last.row === x.row && last.gone === x.gone && /^[\p{Zs}\n-]+$/u.test(doc.text.slice(last.at + last.size, x.at))) { last.size = x.at + x.size - last.at; last.texts.push(...x.texts); last.part &&= x.part; }
      else joined.push(x);
    }
    return joined;
  });
  const covered = (n, x) => {
    const { line, frag } = location(texts[n], x), [side, previous] = n ? ["after", "previousAfter"] : ["before", "previousBefore"];
    return changes.some((c) => !redundant.has(c) && [c[side], c[previous]].some((y) => y?.line <= line && line <= (y.endLine ?? y.line) && y.frag?.includes(frag)));
  };
  const free = [...found[1]], told = [new Set(), new Set()];
  const fresh = (n, x) => {
    const key = x.texts.join(" ");
    return !told[n].has(key) && Boolean(told[n].add(key));
  };
  const report = (x, y) => {
    if ((x && covered(0, x)) || (y && covered(1, y))) return;
    changes.push({ id: "NAZWA", before: x ? location(texts[0], x) : null, after: y ? location(texts[1], y) : null });
  };
  for (const x of found[0]) {
    const y = free.find((z) => x.other === z.row || z.other === x.row);
    if (y) {
      free.splice(free.indexOf(y), 1);
      report(x, y);
      fresh(0, x);
      fresh(1, y);
    } else if (x.gone && !x.part && fresh(0, x)) report(x, null);
  }
  for (const y of free) if (y.gone && !y.part && fresh(1, y)) report(null, y);
  docs[0].rows.forEach((row, i) => {
    if (row.words.filter((x) => x.name).length < 2) return;
    const other = docs[1].rows[partner(docs[0], docs[1], i)], pair = other && swapped(docs[0], row, other);
    if (pair) report(...pair);
  });
}

// Dwie nazwy zamieniły się miejscami w tym samym zdaniu: „za projekt odpowiada Jan, a za budżet Anna”.
const oblique = /(?:[ęąuyi]|[eo]m|ego|ej|ie|owi)$/u;
function swapped(doc, a, b) {
  if (a.words.length !== b.words.length) return null;
  const moved = [];
  for (let i = 0; i < a.words.length; i++) {
    const [x, y] = [a.words[i], b.words[i]];
    if (sameName(x.text, y.text)) continue;
    if (!x.name || !y.name || moved.length === 2) return null;
    moved.push(i);
  }
  if (moved.length !== 2) return null;
  const [p, q] = moved, between = a.words.slice(p + 1, q);
  if (!sameName(a.words[p].text, b.words[q].text) || !sameName(a.words[q].text, b.words[p].text)) return null;
  // „Jan i Anna” to ta sama para co „Anna i Jan”.
  if (between.every((x) => x.name || /^(?:i|oraz|lub|albo|a|z|ze|pan\p{L}*)$/u.test(x.low))) return null;
  // „Annę zna Jan” i „Jan zna Annę” różnią się tylko szykiem.
  const names = [a.words[p], a.words[q]], forms = names.every((x, i) => x.low === b.words[moved[1 - i]].low);
  const parts = /[,;:]/u.test(doc.text.slice(names[0].at, names[1].at));
  // „Jan, brat Piotra” i „Piotr, brat Jana” znaczą to samo.
  if (parts && (forms || between.length > 3)) return [names[0], b.words[p]];
  // W jednym zdaniu odmiana imion pokazuje, kto co robi, a role porównują inne moduły. Tu zostają nazwy nieodmienione.
  if (!forms || between.some((x) => /^ze?$/u.test(x.low))) return null;
  // Inna forma czasownika wskazuje innego wykonawcę: „kupił” i „kupiła”.
  const verb = between.some((x, i) => !x.name && x.low !== b.words[p + 1 + i].low && /[łl][aoiy]?$/u.test(x.low));
  if (!verb && names.some((x) => /a$/u.test(x.low) || (oblique.test(x.low) && !/(?:sk|ck|dzk)i$/u.test(x.low)))) return null;
  return [names[0], b.words[p]];
}

// „Najwyższa Izba Kontroli” i „Izba”, „Jan Kowalski” i „Kowalski”: część nazwy nadal wskazuje tę samą osobę lub instytucję.
function kept(doc, word, other) {
  const at = doc.words.indexOf(word);
  for (const step of [-1, 1]) for (let i = at + step, last = word; doc.words[i]; i += step) {
    const next = doc.words[i], [x, y] = step > 0 ? [last, next] : [next, last];
    if (!/^\p{Lu}/u.test(next.text) || !/^[\p{Zs}\n-]+$/u.test(doc.text.slice(x.at + x.size, y.at))) break;
    if (other.words.some((z) => /^\p{Lu}/u.test(z.text) && sameName(next.text, z.text))) return true;
    last = next;
  }
  return false;
}

// Zdania różnią się tylko nazwami, więc porównujemy je wprost, bez sąsiednich zdań.
function sameFrame(a, b) {
  const [x, y] = [a, b].map((row) => new Set(row.words.filter((w) => !w.name).map((w) => bare(w.low).slice(0, 4))));
  const both = [...x].filter((key) => y.has(key)).length;
  return both >= 2 && both >= 0.75 * Math.max(x.size, y.size);
}
