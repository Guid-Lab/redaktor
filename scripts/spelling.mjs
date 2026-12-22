// Częste błędy ortograficzne: zapisy, które nigdy nie są poprawne (references/norma.md, §1).
// Celowo pominięto sam brak ogonka oraz zapisy będące innym wyrazem lub nazwiskiem, np. „pułka” i „kolenda”.
// Polskie litery zamiast \p{L}: kod wyrażenia jest kilka razy mniejszy, a Node 20 nie zwalnia na długich wierszach.
const L = "[a-ząćęłńóśźż]";
const any = (...items) => `(?:${items.join("|")})`;
const adj = "(?:[yaeąo]|ego|ej|emu|ymi?|ych)";
const soft = "(?:[iaeąo]|iego|iej|iemu|imi?|ich)";
const before = "(?:[wzsu]|we|na|po|za|do|od|ob|wy|prze|przy|roz|pod|nad)?";

const uForO = any(
  "(?:m|tw|sw)uj", `(?:nie)?ktur(?:${adj}|zy|ędy)(?:kolwiek|ś|ż)?`, `w?ogule|oguln${L}+`, `szczegul(?!ew|sk)${L}+`, "(?:do|po)puki",
  `ruwni(?:eż|e|utk${L}+)|(?:za|po)ruwn${L}+`, `puźno|(?:naj)?puźniej(?:sz${adj})?|(?:s|o)puźni${L}+`, "wkrutce",
  `(?:naj)?krutsz${adj}|krutk(?:[aą]|ie|iego|iej|iemu|imi?|ich)`, `skruc[aeioąęć]${L}+`,
  `${before}mugł${L}*|(?:po|do|prze|za|wy)muc|muc(?= +${L}+ć(?!${L}))`, `${before}muwi(?!ń)${L}*|(?:roz|od|przy|wy)muw${L}+`,
  `${before}wruci(?!ń)${L}*|(?:z|po|na|od|prze|ob)wrut(?:u|em|y|ów)?`, "(?:wyb|utw|otw|wiecz|odbi|wz)ur",
  `żułt${adj}`, `(?:po|od|wy|roz|z)?rużn(?:${adj}|ie|i|ią|i(?:a[ćjłn]|[ćłl])${L}*|ic(?!k)${L}+)`, "oprucz", "cur(?:k[aięą]|ce)",
  `(?:pod)?gurn(?:[yą]|ego|ej|emu|ymi?|ych|ik(?:a|iem|ami)?|icz${adj})`, `głuwn${L}+`, `dłóg${L}+`, "wśrud", "(?:do|w)okuł", "sposub", "jóż",
  `sprubow${L}+|prub(?:[ęąy]|uj${L}*|ow(?:ał${L}*|ać))`, "(?:samoch|wsch|zach|doch|obch|rozch|pow|dow|obw|zaw|rozw|przew|ogr|nar)ud",
  `trujk(?:[aięą]|ami|ąt${L}*)`, "cuż", `puł(?:tora|torej|roczn${L}+|godzin${L}+)?`, `kłutni${L}*`, `zdruw(?:k${L}+)?`, "ruż[ayeąę]", `podruż${L}*`,
  `źrudł(?:[oau]|em|ami|ach|ow${L}+)`, "ołuw(?:ek|k(?:i|iem|a|ami))?", "żułw(?:i|ia|ie|iem)?", `krul(?:ow(?:a|ej|ą)|ewsk${soft}|estw${L}+)`,
);

const zForRz = any(
  "jusz", "rzeby(?:m|ś|śmy|ście)?", "(?:równie|ponie?wa|chocia|przecie|wcią|gdy)(?:rz|sz)", "tak(?:rz|sz)e", "terz", "durz(?:o|ego|ych|ymi?|ej)",
  `urzy(?:wa${L}*|ć|ci(?:e|a|em|u)|tkow${L}+|teczn${L}+|j${L}+)`, `żadk${soft}`, `karzd${adj}`, `(?:nie)?morz(?:n[ay]|liw${L}+)`,
  "lekaż(?:a|e|y|em|owi|ami|om|ach|ów|u)?", `pożąd(?:ek|k(?:u|i|iem|ow${L}+)|n${L}+)`, `powta(?:ż|sz)a${L}+`,
  `(?:s|u|wy|o|na|prze|za|roz)?twoż(?:y${L}*|en${L}+|on${L}+|ąc${L}*|[ęąe])`, `(?:s|wy|nie)?kożyst${L}+|kożyś[cć]${L}*`, "(?:u|po|z|prze|nie)?wieżyć",
  "dobże", `żecz(?:y|ą|ami|ach|yw${L}+)|żekom${L}+`, `(?:nie)?pże(?:z|d|sz|jś|cz|ci|kr)${L}*|[uwz]?pży${L}*`, `(?:po)?tżeb${L}+`, "tży(?:dzieści|naście|ma[mćjł])?",
  `dż(?:wi${L}*|ew(?:o|a|em|ami))`, `krztałt${L}*`, `użąd(?!l)${L}*|użęd${L}+`, `rzad(?:en|n(?:[yaeą]|ego|ej|emu|ymi?|ych))`,
  `rzyci(?:e|a|em|u)|rzycz(?!k|ni)${L}+`, "rzon[ayęąo]", `małrz(?:eń|on)${L}+`, "ksią(?:rz|sz)k(?:[ięą]|ami)", `ró(?:rz|sz)n(?:${adj}|ie|i|ic${L}+)`,
  `(?:nie|u|po|wy|za|prze)?psz(?:e(?:z|cież|d)|e(?:z|d|sz|cz|j[mśd]|k[aor]|n(?:os|ie(?!c))|wa)${L}+)`, `[uwz]?pszy(?:[bcdgjłmnprstwz](?!ula?(?!${L}))${L}+|k[łr]${L}+)?`,
  `(?:po)?tszeb${L}+`, `tszy(?:dzie${L}+|na${L}+|ma${L}+)?|tszec[hi]${L}*`, `kszy(?:cz|w|ż)${L}+|kszes[eł]${L}+`,
);

const hForCh = any(
  `hc(?:ę|esz|emy|ecie|ą)|hci[ae][łl]${L}*`, "hyba", "trohę", `hodzi(?:my|sz|ć|ł[aoy]?|li)?|(?:do|po|przy|wy|za|ob|od|prze|[sw]|ws|nad|pod)hodz${L}+`, `horob(?:[yęą]|liw${L}+)`, `hirurg${L}*`,
  "(?:s|wy)?hować", `hłop(?:ak|iec|c)${L}*`, `hwil(?:[ięąe]|ow${L}+)`, "hmur[yęą]", `ohron${L}+`, `ohot(?:[ayęą]|n(?:ie|y|a|ik${L}*))`, `duhow${L}+`, "ciho|cih(?:y|ej|ego)",
  `(?:za|po)how${L}+`, `wybuh${L}*`, `(?:u|wy|po|prze|za|na)?słuha(?:ć|m|sz|my|j|jcie|ł${L}*|cz${L}*)`, "tyh|(?:każd|któr|inn|nasz|wasz|moi|swoi)yh",
  `psyh(?:i|olo)${L}+`, `tehn(?:i[kc]|olog)${L}+`, `arhi(?:tek|w)${L}+`, `mehani[kcz]${L}*`, `harakter${L}*`, `rahune?k${L}*`,
  `bochater${L}*`, `chodowl${L}+|chodować`, `chałas(?:u|em|y|ie|ów|uj${L}+|ować)`, `cherbat${L}+`, `chistor[iy]${L}+`, `chuśta${L}+`, "chamul(?:ec|c(?:a|e|em|ów|ami))", `chonor(?:u|em|y|ow[aey]${L}*)`,
  "chas(?:ł[oa]|łem|eł)", `alkochol${L}*`, `błachost${L}+`, "wacha(?:ć|m|sz)",
);

const jEnding = any("(?:nadzie|kole|ale|złodzie|dobrodzie|epope|ide|zawie|szy|żmi|kore|knie)ji", `(?!dacii|[pv]alencii|plasencii)${L}+(?:ac|enc|kc|yc)i[ij]|(?:pol|mil|trad)ici[ij]`);

const nasal = any(
  "bend(?:zie(?:my|sz|cie)?|[ęą]|ąc)", `(?:naj)?wien(?:cej|ksz${L}+)`, `(?:po)?miendzy${L}*`, "(?:s|do)kond|stond",
  `(?:wy|o|za|po|do|przy|w|prze|roz)glond${L}*`, `(?:na|od|wy|po|do|za|u|prze|przy|w)stemp(?!l|sk|ow)${L}*`, `głemb(?:i|o)(?!n|c)${L}+`, `wzglend${L}*`,
  `(?:poczont|wyj?ont)e?k${L}*`, `porzond(?:ek|k|n)${L}*|urzond${L}*`, `wontp${L}+`, `(?:o|do|za|na|przy|po)?si[oe]ngn${L}+|(?:wy|na|za|przy|po|prze|ś|roz)?ciongn${L}+`,
  `(?:z|roz|ob|po|za|na|przy)wionz${L}+`, `(?:mie|ty)sionc${L}*|pieni(?:ondz|onż|endz)${L}*`, `(?:za)?pamienta${L}+`, `świont(?:ecz${L}+|yni${L}*)`, "(?:we|ze)wnontrz",
  `jenzy[kc]${L}*`, `czen(?:ś[cć]|st[oy]|stsz)${L}*`, `pienkn(?:${adj}|ie|iej${L}*)`, `(?:za|przy|z|ob|od|wy|na|po|u|prze)jenci${L}+`, `dzienk(?:uj${L}+|i)`, `goronc(?:[aeąo]|ego|ej|ymi?|ych|zk${L}+)`,
  `(?:za|wy|po|do|przy)łoncz${L}+`, `ksion(?:ż|dz)${L}*`, `(?:wy|na|od|po|za|do|u|prze|w)stompi${L}+`, "(?:za|roz|roz?po|w)czon[ćc]|(?:po|przedsię)?wzionć",
  `(?!hejn|${L}{0,2}noł)${L}+noł(?:em|eś)?|(?!war)${L}{2,}neł(?:am|aś|[aoy]|yśmy|yście)|(?:${L}{2,}[gkmsz]|${L}*(?:zgi|su|sta|pły))neli(?:śmy|ście)?`,
  "(?:za|po|rozpo|wsz)cz(?:oł(?:em|eś)?|eł(?:am|aś|[aoy])|eli(?:śmy|ście)?)", "(?:za|przy|pod|ob|od|u|wy|prze|zd|na|w|po)j(?:oł(?:em|eś)?|eł(?:am|aś|[aoy])|eli(?:śmy|ście)?)",
  `(?!kręcj)${L}+ęcj${L}+`, `(?:mom|proc|dokum|stud|kli|pacj|prezyd|elem|argum|tal|instrum|regulam|testam|kont|parlam|departam|apartam|sentym|eksperym|ag|pat|abonam|asyst|kompet|absolw|temperam)ęt${L}*|cętr${L}+|cętymet${L}+`,
  "mogom|robiom|będom|chcom|swojom|mojom",
);

const prefix = any(
  `ros(?:(?:pocz|pozn|patr|pust|prz|trzyg)${L}+|(?:kaz|kład)${L}*)`, `bes(?:piecz|pośred|płat|celow|czeln|cenn|kryt|kompr|trosk|sens|siln|radn|nadziej)${L}+`,
  `z(?:p(?!orr)[aeołóur]|k[aołru]|t[aąęłoruwy]|ch[aeołoruwy])[a-ząćęłńóśźż]{2,}`, `otp(?:ow|ocz|raw|uś|is)${L}+`, `pots(?:taw|um)${L}*`,
);

const other = any(
  "pierszy(?:mi?|ch)?|piersz(?:[aeąo]|ego|ej|emu)", `(?:nie|za|s|od|prze|wy)?kupywuj${L}+|kupywa(?:ć|m|sz|ł${L}*|li${L}*|n${L}+)`, `derektor${L}*`, `doktur(?:a|em|owi|ze|k${L}+)?`, "(?:co|przy)?najmiej",
  "(?:z|od|wy)?naleść", "pu(?:jść|jd(?:[ęą]|zie(?:my|sz|cie)?))", "(?:do|wy|prze|przy|na|roze?|za|we|ze|ode|obe|pode|nade|p[óu])jźć", "(?:po|wy|przy|w|z|za|do|od|nad|pod|prze|roz|ob|na)?szed",
  `pojedyńcz${L}+`, "ludzią|dziecią", "przyjaciu[łl]", `sze[śź]dziesi${L}+|pi(?:eń|ę|ędź)dziesi${L}+|dziewiędziesi${L}+|szejset|sześset|pie[ńć]set`, `(?:o|po|za|do)światcz${L}+`, `oddziaływuj${L}+`, `ździwi${L}+`,
);

export const spelling = any(uForO, zForRz, hForCh, jEnding, nasal, prefix, other);
