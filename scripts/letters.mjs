// Ciągi liter, których nie ma w żadnej polskiej formie, np. „pży”, „ójąc” i „wszeh” (references/norma.md, §1).
// Celowo pominięto ciągi obecne w nazwiskach, np. „twur”, „rzond” i „mież”.
const L = "[a-ząćęłńóśźż]";
const V = "[aąeęioóuy]";
const any = (...items) => `(?:${items.join("|")})`;

const start = any(
  `[pk]ż${V}`, `[sc]pż${V}`, `stż${V}`, `tż${V}`, `chż${V}`, "gż(?:e[jwbcs]|y[wbm]|mo|mi)", "wż(?:eś|os|as)", "żuci[łlć]", "że(?:kł|czni|mieś)", "żąd(?:owe|em)",
  "rz(?:y(?:do|wność|woś)|oł[nę]|onk|elaz|egl|ał(?:ow|ob|os)|art[ouy])", "lerz[aąeyę]", `jurz(?!${L})`, "jerzeli",
  "wspu", "spu(?:łp|łcz|łk)", "muzg(?:[iu]|ow|ów)", "wuwcz", "łużk", "skurzan[yeią]",
  "ó(?:st|b(?:ez|ie[gr]|ra)|p[aro]|d(?:a[łćn]|zi|erz|ost)|c(?:is|h|z[yeą])|t[rwy]|z[na]|ż[ye]|m(?:ow|oż|ie)|k[rł]|l[eiu]|g[ro]|wa[gż])", "mósi", `mosi(?:sz|my|ał[aoy]?)(?!${L})`, "nómer", "jótr", "tródn", "tłó[sm]", "lódz",
  `monż(?:[ea]|(?!${L}))`, "bondź", "piontej", "prendko", "rencz?n", "wszendz", "cienżk", "wienzi", `wonsk(?:i|a|ie|ich|im)(?!${L})`, "rzomd",
  "fszy(?:s|ć)", "fsk(?:az|aź|óro)", "tf(?:orz|ór|ar[dz]|ier|ój|oj)", "kf(?:iat|adra|aśn|est|ot[aąęy])", "zfykł", "zfr[óo][tc]", "zfrac", "śfi",
);

const middle = any(
  `${L}[bcćdfghijklłmnńprsśtwzźż][ąę]${V}`,
  "tży", "[kp]ży", "ętż", "patż", "tważ", "toważ", "otże", "udeż", "podejż", "pojż", "mentaż", "wentaż", "żołnieży", "ważąd",
  "dłurzs", "cięrz", "[ouy]warzn", "uwarza", "[zn]alerz[ay]", "gararz", "rarzen", "wyrar[zż]", "męr[zż]", "drurz", "księrz", "krzyrz", "blir[zżs]", "zmiarzd", "jerzdż", "słurzb", "pejzarz", "dyrzur", "sprzedarz", "montarz", "bagarz", "[zp]łorzy[łlć]",
  "pszep", "pszeb", "pszes", "patsz(?!eit)",
  "powtu", "podwu", "wu(?:dc|dzt)", "jewudz", "śrudm", "ruwn[yao]", "[aeiou]ntuw(?!ort)", "(?:[łczn]|[^sz]t)uwk[aioęą]", "iu(?:sł|dł)", "samobuj", "przyjaciuł", "pszczuł[yo]", `pszczułk[aię](?!${L})`, "naprzud", "prublem", "źrudł(?!ows)", "szczeguł",
  "ójąc", "bód(?:ow|ż|zi)", "słóg", "słóż", "łóch", "óow", "tóa(?:cj|ln)", "sóal", "ónt", "ópełn", "ólt[óu]r", "ltór(?!i)", "odók", "stód(?:ent|i)", "okóm", "gómen", "regól(?:a|ow|ują)", "ładón", "stró(?:kc|kt|men|mie)", "kónk", "nkórs", "ósług", "ółód", "tłóm", "bróta", "atóral", `atóra(?!${L})`,
  "słuh", "wszeh", "śmieh", "oddeh", "brzuh", "samohod", "zahodni", "przyhod", "wshod", "kuhni", "uhwał",
  "chumor", "choryzon", "chigien", "chazardo", "charmoni", "charcer", "wachad", "chuczn",
  "[nj]onć", "łonć", "wontpi", "odonż", "nonł", "omionż", "krongł", "ciongł", "piniondz",
  "[pj]ienć", "[gkp]nien(?:t[yae]|ci)", "nentrzn", `wnentrz[ea](?!${L})`, "zwienksz", "dzwienk", "jentn", "czemś[cł]", "miejendz",
  "iomg[nł]",
  "[ie]rfsz", "profad", "spraf", "zostaf", "prafd", "budof", "pofie[dm]", "fiąz", "gotof", "złofie",
);

const end = any(
  "[ńśćę]i?óf", "[kndmłbpgcjz]óf", "ójemy", "ójesz", "[euy]jonc", "czemś[ćc]",
);

export const letters = `(?=${start}|${L}*(?:${middle}|${end}(?!${L})))${L}{3,}`;
