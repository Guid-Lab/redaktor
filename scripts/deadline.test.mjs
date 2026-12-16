import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";

const signals = (a, b) => audit(a, b).changes.filter(c => c.id === "POCZATEK-TERMINU");
const sentence = s => "Odpowiedz w ciągu 5 dni " + s + ".";
for (const [a, b] of [
  ["od doręczenia decyzji", "od doręczenia wezwania"],
  ["od dnia wydania decyzji", "od uprawomocnienia się decyzji"],
  ["od daty opłacenia faktury", "od momentu zatwierdzenia faktury"],
  ["od otrzymania pisma", "od otrzymania umowy"],
  ["od zatwierdzenia wniosku", "od zatwierdzenia protokołu"],
  ["od podpisania umowy", "od rozwiązania umowy"],
  ["od odebrania przesyłki", "od nadania przesyłki"],
  ["od chwili jego wydania", "od chwili jego doręczenia"],
]) test("zmiana podstawy liczenia terminu " + a + " / " + b, () => {
  for (const [x, y] of [[a, b], [b, a]]) {
    const marks = signals(sentence(x), sentence(y));
    assert.equal(marks.length, 1);
    assert.ok(marks[0].before && marks[0].after);
  }
});
for (const phrase of ["od doręczenia wezwania", "od daty złożenia wniosku", "od dnia jego podpisania", "od uprawomocnienia się decyzji"])
  for (const [i] of [...phrase.matchAll(/ /gu)].entries())
    test("podział frazy " + phrase + " przy spacji " + i, () => {
      const parts = phrase.split(" ");
      const wrapped = parts.slice(0, i+1).join(" ") + "\r\n  " + parts.slice(i+1).join(" ");
      assert.deepEqual(signals(sentence(phrase), sentence(wrapped)), []);
      const marks = signals(sentence("od otrzymania pisma"), sentence(wrapped));
      assert.equal(marks.length, 1);
      assert.equal(marks[0].after.endLine, 2);
      assert.ok(marks[0].after.frag.includes("\n"));
      assert.ok(reportAudit(audit(sentence("od otrzymania pisma"), sentence(wrapped))).includes(phrase));
    });
for (const sep of ["\n\n", "  \n", "\\\n", "\n- ", "\n# ", "\n1. ", "\n> ", "\n| ", "\n\t", "\n`"])
  test("granica przyimka i zdarzenia " + JSON.stringify(sep), () => {
    assert.deepEqual(signals("Czekaj.", "Czekaj od" + sep + "doręczenia decyzji."), []);
  });
test("ochrona cytatów, kodu i adresów", () => {
  for (const s of ["„od wydania decyzji”", "`od wydania decyzji`", "https://test.invalid/od/wydania/decyzji"])
    assert.deepEqual(signals("Tekst.", "Tekst. " + s), []);
});
test("inne sformułowanie bez jawnej podmiany dokumentu", () => {
  for (const s of ["od jej doręczenia", "od dnia doręczenia decyzji", "od daty doręczenia tej decyzji"])
    assert.deepEqual(signals(sentence("od doręczenia decyzji"), sentence(s)), []);
});
test("dwa terminy i zamiana dokumentów między czynnościami", () => {
  const x = (a, b) => "Odpowiedz w ciągu 5 dni od doręczenia " + a + ". Zapłać w ciągu 5 dni od doręczenia " + b + ".";
  assert.equal(signals(x("pisma", "wezwania"), x("wezwania", "pisma")).length, 2);
  assert.deepEqual(signals(x("pisma", "wezwania"), "Zapłać w ciągu 5 dni od doręczenia wezwania. " + sentence("od doręczenia pisma")), []);
});
test("dwa różne zdarzenia w tym samym zdaniu", () => {
  const a = "Czas wynosi 5 dni od złożenia wniosku lub 7 dni od wydania decyzji.";
  assert.equal(signals(a, a.replace("wydania", "doręczenia")).length, 1);
});

for (const s of [
  "Zależy od rozwiązania problemu.", "Zaczęli od wydania książki.",
  "Zależy to od wydania decyzji.", "Wszystko zależy od podpisania umowy.",
  "Zaczęliśmy od zatwierdzenia protokołu.", "Zacznij od odebrania przesyłki.",
]) test("inne użycie przyimka " + s, () => {
  assert.deepEqual(signals("Tekst.", s), []);
});
test("kod w następnym zdaniu nie przesłania zdarzenia", () => {
  const x = "Termin to 7 dni od dnia złożenia wniosku. Zobacz `plik`.";
  assert.deepEqual(signals(x, x.replace("dnia ", "dnia\n")), []);
});
test("miejsce zdarzenia w długim zdaniu i znaki spoza BMP", () => {
  const prefix = "📚 Tekst. " + "informacja ".repeat(18) + "na odpowiedź jest 7 dni ";
  const [m] = signals(prefix + "od dnia złożenia wniosku.", prefix + "od dnia\nzłożenia skargi.");
  assert.equal(m.before.column, [...prefix].length + 1);
  assert.equal(m.before.frag, "od dnia złożenia wniosku");
  assert.equal(m.after.frag, "od dnia\nzłożenia skargi");
});
test("początek w następnym wierszu jest sprawdzany tylko raz", () => {
  const [m, other] = signals("Odpowiedz w ciągu 5 dni.", "Odpowiedz w ciągu 5 dni\nod wydania decyzji.");
  assert.equal(other, undefined);
  assert.equal(m.after.line, 2);
  assert.equal(m.after.column, 1);
});
test("określenie dokumentu między zdarzeniem i nazwą", () => {
  assert.equal(signals(sentence("od doręczenia pisma"), sentence("od doręczenia tej decyzji")).length, 1);
});
for (const s of [
  "Termin zależy od daty doręczenia pisma.", "Termin zależy od doręczenia pisma.",
  "Bieg terminu zależy od dnia doręczenia pisma.", "Wszystko zależy od daty doręczenia pisma.",
]) test("jawny termin lub data " + s, () => {
  assert.equal(signals(s, s.replace("pisma","decyzji")).length, 1);
});

for (const [a, b] of [
  ["od otrzymania kopii umowy", "od otrzymania kopii decyzji"],
  ["od doręczenia odpisu postanowienia", "od doręczenia oryginału postanowienia"],
  ["od przekazania kopii raportu", "od przekazania raportu"],
  ["od podpisania aneksu do umowy", "od podpisania aneksu do protokołu"],
  ["od podpisania protokołu odbioru przesyłki", "od podpisania protokołu odbioru zamówienia"],
  ["od otrzymania potwierdzenia wpływu wniosku", "od otrzymania potwierdzenia złożenia wniosku"],
  ["od otrzymania potwierdzenia odbioru pisma", "od otrzymania potwierdzenia odbioru wezwania"],
  ["od złożenia wniosku o wydanie zaświadczenia", "od złożenia wniosku o wydanie pozwolenia"],
  ["od doręczenia kopii wniosku o wydanie decyzji", "od doręczenia kopii wniosku o wydanie pozwolenia"],
]) test("pełna podstawa terminu " + a, () => {
  for (const [x, y] of [[a, b], [b, a]]) {
    const marks = signals(sentence(x), sentence(y));
    assert.deepEqual(marks.map(m => [m.before?.frag, m.after?.frag]), [[x, y]]);
    assert.deepEqual(signals(sentence(x), sentence(x.replace("od ", "od daty "))), []);
  }
  for (const split of a.matchAll(/ /gu)) {
    const wrapped = a.slice(0, split.index) + "\n " + a.slice(split.index + 1);
    assert.deepEqual(signals(sentence(a), sentence(wrapped)), []);
    const [mark] = signals(sentence(b), sentence(wrapped));
    assert.equal(mark.after.frag, wrapped);
    assert.equal(mark.after.endLine, 2);
  }
});

for (const [a, b] of [
  ["od otrzymania kopii pisma", "od otrzymania kopii tego pisma"],
  ["od otrzymania kopii pisma", "od otrzymania jego kopii"],
  ["od złożenia wniosku o wydanie decyzji", "od złożenia tego wniosku"],
  ["od podpisania protokołu odbioru przesyłki", "od podpisania protokołu"],
  ["od otrzymania potwierdzenia odbioru pisma", "od otrzymania potwierdzenia  odbioru pisma"],
  ["od podpisania aneksu do umowy", "od podpisania aneksu do tej umowy"],
  ["od doręczenia kopii pisma", "od doręczenia kopii pisma_spornego"],
]) test("bez pewnej podmiany " + b, () => {
  assert.deepEqual(signals(sentence(a), sentence(b)), []);
  assert.deepEqual(signals(sentence(b), sentence(a)), []);
});

test("przeniesienie albo zamiana kopii w dwóch zdaniach", () => {
  const x = "Odpisz w ciągu 5 dni od otrzymania kopii pisma.";
  const y = "Zadzwoń w ciągu 5 dni od otrzymania kopii umowy.";
  assert.deepEqual(signals(x + " " + y, y + " " + x), []);
  assert.equal(signals(x + " " + y, x.replace("pisma", "umowy") + " " + y.replace("umowy", "pisma")).length, 2);
});

for (const [a,b] of [
  ["od otrzymania wpłaty","od otrzymania potwierdzenia wpłaty"],
  ["od dnia otrzymania wpłaty kaucji","od dnia otrzymania dowodu wpłaty kaucji"],
  ["od wpływu przelewu","od wpływu potwierdzenia wykonania przelewu"],
  ["od otrzymania wpłaty zaliczki","od otrzymania potwierdzenia dokonania wpłaty zaliczki"],
  ["od otrzymania tej wpłaty","od otrzymania potwierdzenia tej wpłaty"],
  ["od otrzymania przelewu","od otrzymania dowodu wykonania tego przelewu"],
  ["od otrzymania zapłaty","od otrzymania potwierdzenia zapłaty"],
]) test("pieniądze i dokument, "+b,()=>{
  for (const [x,y] of [[a,b],[b,a]]) {
    const risks = signals(sentence(x),sentence(y));
    assert.deepEqual(risks.map(c=>[c.before.frag,c.after.frag]),[[x,y]]);
  }
  for(const split of b.matchAll(/ /gu)) {
    const wrapped = b.slice(0,split.index)+"\n  "+b.slice(split.index+1);
    const [risk] = signals(sentence(a),sentence(wrapped));
    assert.equal(risk.after.endLine,2);
    assert.equal(risk.after.frag,wrapped);
    assert.deepEqual(signals(sentence(b),sentence(wrapped)),[]);
  }
});
for(const [a,b] of [
  ["dowodu przelewu","potwierdzenia wykonania przelewu"],
  ["potwierdzenia wpłaty","potwierdzenia tej wpłaty"],
  ["potwierdzenia wpłaty zaliczki","tego potwierdzenia"],
  ["przelewu","płatności"],
  ["wpłaty","potwierdzenia wpłaty_testowej"],
  ["wpłaty","potwierdzenia wpłaty2"],
  ["wpłaty","potwierdzenia rezerwacji"],
]) test("bez przesądzenia o podmianie wpłaty, "+b,()=>{
  const text = x=>sentence("od otrzymania "+x);
  assert.deepEqual(signals(text(a),text(b)),[]);
  assert.deepEqual(signals(text(b),text(a)),[]);
});
test("dwa terminy, obrót zdań z potwierdzeniem wpłaty",()=>{
  const a="Prześlij kod w ciągu 5 dni od otrzymania wpłaty.";
  const b="Zadzwoń w ciągu 5 dni od otrzymania potwierdzenia wpłaty.";
  assert.deepEqual(signals(a+" "+b,b+" "+a),[]);
  assert.equal(signals(a+" "+b,a.replace("wpłaty","potwierdzenia wpłaty")+" "+b.replace("potwierdzenia ","")).length,2);
});

for (const [a,b] of [
  ["od otrzymania kaucji","od otrzymania zadatku"],
  ["od otrzymania wpłaty składki","od otrzymania wpłaty raty"],
  ["od wpływu potwierdzenia wpłaty kaucji","od wpływu dowodu wpłaty zaliczki"],
  ["od przekazania zaliczki","od przekazania wpłaty zadatku"],
  ["od dnia otrzymania tej kaucji","od dnia otrzymania tej zaliczki"],
]) test("zmiana wskazanej wpłaty, "+a,()=>{
  for (const [x,y] of [[a,b],[b,a]]) {
    const risks = signals(sentence(x),sentence(y));
    assert.deepEqual(risks.map(c=>[c.before.frag,c.after.frag]),[[x,y]]);
    const split = y.lastIndexOf(" ");
    const wrapped = y.slice(0,split)+"\n  "+y.slice(split+1);
    const [risk] = signals(sentence(x),sentence(wrapped));
    assert.equal(risk.after.endLine,2);
    assert.equal(risk.after.frag,wrapped);
  }
});
for (const [a,b] of [
  ["wpłaty kaucji","kaucji"],
  ["wpłaty zadatku","wpłaty"],
  ["wpłaty raty składki","wpłaty składki"],
  ["wpłaty kaucji albo zaliczki","wpłaty zaliczki albo kaucji"],
  ["kaucji i zadatku","zadatku i kaucji"],
  ["wpłaty zaliczki","wpłaty kaucji_test"],
  ["tej raty","płatności"],
  ["zadatku","zaliczki na poczet wynajmu"],
]) test("bez jednoznacznej podmiany wpłaty, "+a+" / "+b,()=>{
  const text = x=>sentence("od otrzymania "+x);
  assert.deepEqual(signals(text(a),text(b)),[]);
  assert.deepEqual(signals(text(b),text(a)),[]);
});
test("dwa terminy i dwie różne wpłaty",()=>{
  const a="Prześlij kod w ciągu 5 dni od otrzymania wpłaty raty.";
  const b="Zadzwoń w ciągu 5 dni od otrzymania wpłaty kaucji.";
  assert.deepEqual(signals(a+" "+b,b+" "+a),[]);
  assert.equal(signals(a+" "+b,a.replace("raty","kaucji")+" "+b.replace("kaucji","raty")).length,2);
});

const durations = (a,b) => audit(a,b).changes.filter(c=>c.id==="MIARA");
for (const sep of [" ","\n","\r\n\r\n"]) test("długość terminu i kolejność poleceń "+JSON.stringify(sep),()=>{
  const a = "Przygotuj bilet w ciągu 3 dni od otrzymania zaliczki.";
  const b = "Wyślij kod w ciągu 5 dni od otrzymania kaucji.";
  const c = "Wydaj kartę w ciągu 7 dni od złożenia wniosku.";
  const original = [a,b,c].join(sep);
  assert.deepEqual(durations(original,[c,a,b].join(sep)),[]);
  const wrong = [c.replace("7","3"),a.replace("3","5"),b.replace("5","7")].join(sep);
  const changes = durations(original,wrong);
  assert.deepEqual(changes.map(r=>[r.before.frag,r.after.frag]),[["3 dni","5 dni"],["5 dni","7 dni"],["7 dni","3 dni"]]);
  if(sep==="\n") assert.deepEqual(changes.map(r=>[r.before.line,r.after.line]),[[1,2],[2,3],[3,1]]);
});
for (const [prefix,suffix] of [
  ["# Etap pierwszy\n","# Etap drugi\n"], ["Krok pierwszy\n","Krok drugi\n"],
  ["Dla gości:\n","Dla obsługi:\n"], ["Najpierw ","Następnie "],
  ["- ","- "], ["1. ","2. "],
]) test("zachowanie porównania pozycji "+prefix,()=>{
  const a = "Przekaż klucz w ciągu 3 dni od otrzymania zaliczki.";
  const b = "Wyślij kod w ciągu 5 dni od otrzymania kaucji.";
  const make = (left,right) => prefix+left+"\n"+suffix+right;
  assert.ok(durations(make(a,b),make(b,a)).length);
});
test("powtórzone polecenie i dwa terminy",()=>{
  const a = "Prześlij kod w ciągu 3 dni od otrzymania zaliczki.";
  const b = a.replace("3","5");
  assert.ok(durations(a+" "+b,b+" "+a).length);
});
test("zmiana szyku i podział podstawy terminu w dwóch poleceniach",()=>{
  const a = "Wyślij kod w ciągu 3 dni od otrzymania wpłaty raty.";
  const b = "Wydaj kartę w ciągu 5 dni od otrzymania wpłaty kaucji.";
  const next = (b+" "+a).replaceAll("wpłaty ","wpłaty\n");
  assert.deepEqual(durations(a+" "+b,next),[]);
  assert.equal(durations(a+" "+b,next.replace("5","4")).length,1);
});

const instruction = days => "Prześlij rachunek w ciągu "+days+" dni od otrzymania kluczy.";
for (const [a,b,sep] of [
  ["# Najemca","# Wynajmujący","\n"],
  ["## Pracownicy","## Wolontariusze","\r\n\r\n"],
  ["### Dla nauczycieli","### Dla uczniów","\n\n"],
]) test("termin przy adresacie "+a,()=>{
  const text = (x,y,n,m) => [x,instruction(n),y,instruction(m)].join(sep);
  const original = text(a,b,3,7);
  assert.deepEqual(durations(original,text(b,a,7,3)),[]);
  const wrong = durations(original,text(b,a,3,7));
  assert.deepEqual(wrong.map(r=>[r.before.frag,r.after.frag]),[["3 dni","7 dni"],["7 dni","3 dni"]]);
  assert.ok(wrong[0].before.line < wrong[0].after.line);
  assert.equal(durations(original,text(b,a,7,5)).length,1);
});
for (const [a,b] of [
  ["# Najemca","## Wynajmujący"],["# Najemca","# Najemca"],["# Krok pierwszy","# Krok drugi"],
  ["# Przygotowanie","# Zakończenie"],["# Zasady ogólne","# Wyjątki"],
  ["Dla uczniów","Dla rodzin"],["# Dla uczniów","Dla rodzin:"],
]) test("niezależność działów niepewna "+a+" / "+b,()=>{
  const doc = (x,y,n,m) => [x,instruction(n),y,instruction(m)].join("\n");
  assert.ok(durations(doc(a,b,3,7),doc(b,a,7,3)).length);
});

for (const [a,b] of [["Czytelnia","Wypożyczalnia"],["Sala A","Sala B"],["Filia w Opolu","Filia w Łodzi"]])
  test("ten sam adresat w dwóch miejscach, "+a,()=>{
    const section = (name,n) => ["## "+name,"### Dla gości",instruction(n)].join("\r\n\r\n");
    const doc = (x,y,n,m) => section(x,n)+"\r\n\r\n"+section(y,m);
    const original = doc(a,b,3,7);
    assert.deepEqual(durations(original,doc(b,a,7,3)),[]);
    assert.deepEqual(durations(original,doc(b,a,3,7)).map(c=>[c.before.line,c.after.line]),[[5,11],[11,5]]);
    assert.equal(durations(original,doc(b,a,7,4)).length,1);
  });
test("dwie grupy w każdym miejscu",()=>{
  const section = (name,n,m) => ["# "+name,"## Rodzice",instruction(n),"## Uczniowie",instruction(m)].join("\n");
  const pair = (a,b) => a+"\n"+b;
  const x = section("Oddział Północ",2,4), y = section("Oddział Zachód",6,8);
  assert.deepEqual(durations(pair(x,y),pair(y,x)),[]);
  assert.deepEqual(durations(pair(x,y),pair(section("Oddział Zachód",2,8),section("Oddział Północ",6,4)))
    .map(c=>[c.before.line,c.after.line]),[[3,8],[8,3]]);
});
for (const [a,b,group] of [
  ["# Etap pierwszy","# Etap drugi","## Dla gości"],
  ["# Reguła","# Wyjątki","## Rodzice"],
  ["# Sala A","# Sala A","## Uczniowie"],
  ["# Sala A","# Sala B","### Uczniowie"],
  ["# Sala A","# Sala B","## Wyjątki"],
  ["# Sala A","## Sala B","## Rodzice"],
  ["Sala A","Sala B","## Dla dzieci"],
]) test("niejednoznaczny dział "+a+" / "+b+" / "+group,()=>{
  const x = [a,group,instruction(3)].join("\n"), y = [b,group,instruction(7)].join("\n");
  assert.ok(durations(x+"\n"+y,y+"\n"+x).length);
});

for (const [left,right] of [
  ["# Uczniowie","# Nauczyciele"],
  ["# Sala A\n## Dla gości","# Sala B\n## Dla gości"],
]) for (const [a,b] of [
  ["otrzymania wezwania","otrzymania decyzji"],
  ["otrzymania wpłaty","otrzymania potwierdzenia wpłaty"],
  ["otrzymania kaucji","otrzymania zadatku"],
  ["złożenia wniosku","doręczenia wniosku"],
]) test("początek terminu w sekcji "+left+" od "+a,()=>{
  const part = (h,n,start) => h+"\nOdeślij formularz w ciągu "+n+" dni od "+start+".";
  const pair = (x,y) => x+"\n"+y;
  for (const days of [3,8]) {
    const x = part(left,3,a), y = part(right,days,b), orig = pair(x,y);
    assert.deepEqual(signals(orig,pair(y,x)),[]);
    const next = pair(part(right,days,a),part(left,3,b));
    assert.deepEqual(durations(orig,next),[]);
    assert.deepEqual(signals(orig,next).map(c=>[c.before.frag,c.after.frag]),[
      ["od "+a,"od "+b],["od "+b,"od "+a],
    ]);
    const one = pair(y,part(left,7,b));
    assert.equal(durations(orig,one).length,1);
    assert.equal(signals(orig,one).length,1);
  }
});
test("nie utożsamiaj zmiany miejsca ze zmianą zdarzenia",()=>{
  const a = "# Rodzice\n"+instruction(4), b = "# Uczniowie\n"+instruction(7);
  assert.ok(durations(a+"\n"+b,b.replace("Uczniowie","Nauczyciele")+"\n"+a).length);
});

test("nie łącz etapów z różnych filii na podstawie wspólnego dokumentu",()=>{
  const section = (name,n,event) => "# "+name+"\n## Dla dzieci\nWyślij kopię w ciągu "+n+" dni od "+event+".";
  const make = (a,b,c) => [section("Galeria",4,a),section("Czytelnia",4,b),section("Biblioteka",7,c)].join("\n");
  const x = "otrzymania pisma", y = "otrzymania faktury", z = "doręczenia pisma";
  const changes = audit(make(x,y,z),make(y,z,x)).changes;
  assert.deepEqual(changes.map(c=>[c.id,c.before.line,c.after.line]),[3,6,9].map(n=>["POCZATEK-TERMINU",n,n]));
});
test("etap bez przypisanej podstawy terminu wciąż wymaga porównania",()=>{
  const a = "# Rodzice\nZadzwoń po otrzymaniu pisma.\n# Uczniowie\n"+instruction(4);
  const c = audit(a,a.replace("otrzymaniu","doręczeniu")).changes;
  assert.ok(c.some(x=>x.id==="ETAP"));
});

for (const [a,b] of [
  ["przez klienta potwierdzenia wpłaty raty","przez klienta raty"],
  ["przez biuro kaucji","przez biuro zadatku"],
  ["przez fundację dowodu wpłaty","przez urząd dowodu wpłaty"],
  ["przez pracownika przelewu","przelewu"],
  ["przez nas wpłaty","przez was wpłaty"],
]) test("odbiorca i przedmiot po otrzymaniu " + a,()=>{
  for (const [x,y] of [[a,b],[b,a]]) {
    const orig = "od otrzymania "+x, dest = "od otrzymania "+y;
    for (const split of dest.matchAll(/ /gu)) {
      const wrapped = dest.slice(0,split.index)+"\n  "+dest.slice(split.index+1);
      const risks = signals(sentence(orig),sentence(wrapped));
      assert.deepEqual(risks.map(c=>[c.before.frag,c.after.frag]),[[orig,wrapped]]);
      assert.equal(risks[0].after.endLine,2);
      assert.deepEqual(signals(sentence(dest),sentence(wrapped)),[]);
    }
  }
});
for (const [a,b] of [
  ["przez biuro dowodu wpłaty","przez biuro potwierdzenia wpłaty"],
  ["przez nas wpłaty","przez nas tej wpłaty"],
  ["przez fundację zaliczki","zaliczki przez fundację"],
  ["przez biuro przelewu","przez biuro potwierdzenia rezerwacji"],
  ["przez klienta zadatku","przez tego klienta zadatku"],
  ["przez urząd kaucji","przez urząd kaucji i raty"],
  ["przez nas kaucji","przez naszą firmę kaucji"],
]) test("brak pewnej podmiany po otrzymaniu " + b,()=>{
  const text = s=>sentence("od otrzymania "+s);
  assert.deepEqual(signals(text(a),text(b)),[]);
  assert.deepEqual(signals(text(b),text(a)),[]);
});
for(const sep of [" \n","\u00a0\n","\n  ","\n\u00a0"]) {
  test("pełny cytat początku terminu " + JSON.stringify(sep),()=>{
    for(const basis of ["od otrzymania decyzji","od otrzymania przez urząd potwierdzenia wpłaty raty"]){
      const a = sentence(basis.startsWith("od otrzymania przez")?"od otrzymania przez urząd raty":"od otrzymania faktury");
      const b = basis.replace("otrzymania ","otrzymania"+sep);
      const [c] = signals(a,sentence(b));
      assert.equal(c.after.frag,b);
      assert.equal(c.after.endLine,2);
    }
  });
}
test("przestawione zdania z terminem i odbiorcą",()=>{
  const a="Prześlij kod w ciągu 5 dni od otrzymania przez biuro wpłaty.";
  const b="Zadzwoń w ciągu 5 dni od otrzymania przez klienta wpłaty.";
  assert.deepEqual(signals(a+" "+b,b+" "+a),[]);
  assert.equal(signals(a+" "+b,a.replace("biuro","klienta")+" "+b.replace("klienta","biuro")).length,2);
});

test("dwa działy z tym samym terminem, zmiana odbiorcy po podziale",()=>{
  const text=(x,y,sep)=>["Dla rodziców","Dla uczniów"].map((name,i)=>
    "## "+name+"\nWyślij kod w ciągu 5 dni od otrzymania przez "+[x,y][i]+sep+"potwierdzenia wpłaty raty.").join("\n\n");
  const a=text("nas","was"," ");
  for (const sep of ["\n"," \n","\n  ","\u00a0\n"]) {
    const b=text("was","nas",sep);
    assert.deepEqual(signals(a,b).map(c=>[c.before.line,c.after.line,c.after.endLine]),[[2,2,3],[5,6,7]]);
    assert.deepEqual(signals(a,text("nas","was",sep)),[]);
  }
  for(const barrier of ["\n\n","  \n","\n# ","\n> ","\n- "])
    assert.deepEqual(signals(a,text("was","nas",barrier)),[]);
});
test("brak dopełnień nie usuwa ostrzeżenia o zmianie liczby zdarzeń ani ich rodzaju",()=>{
  const text = s=>sentence("od otrzymania przez "+s+" potwierdzenia wpłaty raty");
  const a = text("nas")+" "+text("was");
  const partial = s=>text(s).replace(" potwierdzenia","\n\npotwierdzenia");
  const b = partial("was")+" "+partial("nas");
  assert.deepEqual(signals(a,b),[]);
  assert.deepEqual(signals(b,a),[]);
  for (const other of [partial("nas"), b+" "+partial("urząd"), b.replace("otrzymania","wysłania")]){
    assert.ok(signals(a,other).length);
    assert.ok(signals(other,a).length);
  }
});

test("przy rozwinięciu początku terminu sprawdź odbiorcę i przedmiot osobno", () => {
  for (const [noun,same,other] of [
    ["potwierdzenia złożenia skargi","potwierdzenie złożenia skargi","skargę"],
    ["potwierdzenia wpłaty raty","potwierdzenie wpłaty raty","ratę"],
    ["kopii decyzji","kopię decyzji","decyzję"],
  ]) {
    const x = sentence("od otrzymania "+noun);
    for (const [obj,changed] of [[same,false],[other,true]]) {
      const phrase = "od chwili, gdy otrzymasz \n  "+obj;
      const y = sentence(phrase);
      for (const [a,b,side] of [[x,y,"after"],[y,x,"before"]]) {
        const r = audit(a,b);
        const [c] = signals(a,b);
        assert.equal(c[side].frag,phrase);
        assert.equal(c[side].endLine,2);
        assert.equal(c.explicitRecipient,side);
        assert.equal(!!c.objectChanged,changed);
        assert.ok(r.changes.some(c=>c.id==="WARUNEK"));
        assert.match(reportAudit(r),/odbiorc/u);
        assert.equal(reportAudit(r).includes("Sprawdź, czy zmienił się przedmiot"),changed);
      }
    }
  }
});

test("przy rozpoznanym odbiorcy oddziel zaimek od zmiany dokumentu", () => {
  for (const [a,b,changed] of [
    ["kopii tej decyzji","kopię decyzji",false],
    ["potwierdzenia złożenia tego wniosku","potwierdzenie złożenia wniosku",false],
    ["potwierdzenia wpłaty","dowód wpłaty",false],
    ["potwierdzenia wpłaty raty","potwierdzenie wpłaty zaliczki",true],
    ["potwierdzenia złożenia skargi","potwierdzenie złożenia wniosku",true],
  ]) {
    const [c] = signals(sentence("od otrzymania "+a)+"\r\n",sentence("od chwili, gdy\r\notrzymasz "+b)+"\r\n");
    assert.equal(c.explicitRecipient,"after");
    assert.equal(!!c.objectChanged,changed);
  }
});

test("nie uzupełniaj cytatu z innego terminu ani urwanego zdania", () => {
  const x = sentence("od otrzymania potwierdzenia złożenia skargi");
  const y = sentence("od chwili, gdy otrzymasz skargę");
  for (const t of [y.replace("5","6"),y.replace("gdy","gdy nie"),y.replace("gdy ","gdy\n\n"),
      y.replace("gdy ","gdy  \n"),y.replace("gdy ","gdy\n> "),y+" "+y,"„"+y+"”",y.replace("skargę","skargę i wniosek")]) {
    const [c] = signals(x,t);
    assert.ok(c.before);
    assert.equal(c.after,null);
    assert.ok(!c.explicitRecipient);
  }
});
