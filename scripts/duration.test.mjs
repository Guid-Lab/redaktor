import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { lint } from "./lint-pl.mjs";
const ids = (a, b) => audit(a, b).changes.map((c) => c.id);
for (const [a, b, c] of [
  ["5 dni", "pięciodniowy", "sześciodniowy"],
  ["pół godziny", "trzydziestominutowa", "czterdziestominutowa"],
  ["dwie godziny", "dwugodzinne", "trzygodzinne"],
  ["dwie godziny", "120-minutowej", "121-minutowej"],
  ["2 tygodnie", "14‑dniową", "14‑tygodniową"],
  ["6 miesięcy", "półletnie", "półtoraroczne"],
  ["12 miesięcy", "jednoletni", "dwuletni"],
  ["60 sekund", "jednominutowy", "30-sekundowy"],
  ["1 dzień", "jednodniowym", "dwudniowym"],
  ["dwie minuty", "120-sekundowy", "2-godzinny"],
]) {
  test("ten sam czas " + a + " " + b, () => {
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      const r = audit(x, y);
      assert.deepEqual(r.changes, []);
      assert.equal(r.paraphrases[0]?.id, "MIARA");
    }
    assert.ok(ids(a, c).includes("MIARA"));
  });
}
for (const [a, b] of [
  ["14 dni roboczych", "dwutygodniowy"],
  ["1 miesiąc", "30-dniowy"],
  ["7 dni", "tygodniowy"],
  ["trzy dni", "dzienny"],
  ["2 dni", "48-godzinny"],
  ["dwa tygodnie", "dwanaście dni"],
])
  test("nie utożsamiaj " + a + " z " + b, () => assert.ok(ids(a, b).includes("MIARA")));
const lead = "Po zakończeniu konferencji, która trwała cztery dni, ";
const short = "Po czterodniowej konferencji ";
const original = lead + "prezes przesłał kierownikowi oddziału wzór protokołu.";
const result = short + "prezes przesłał wzór protokołu kierownikowi oddziału.";
test("okolicznik oraz zmieniony szyk odbiorcy", () => {
  const r = audit(original, result, { events: true });
  assert.deepEqual(r.changes, []);
  assert.equal(r.events.pairs[0].before.object, "wzór protokołu");
  assert.equal(r.events.pairs[0].after.to, "kierownikowi oddziału");
  assert.equal(r.paraphrases[0].before.frag, "cztery dni");
  assert.equal(r.paraphrases[0].after.frag, "czterodniowej");
});
for (const [from, to, id] of [
  ["czterodniowej", "trzydniowej", "MIARA"],
  ["wzór", "kopię", "PRZEDMIOT"],
  ["oddziału", "projektu", "ODBIORCA"],
  ["konferencji", "próbie", "KONTEKST-ZDARZENIA"],
  ["prezes", "dyrektor", "NADAWCA"],
])
  test("ochrona pola " + id, () => assert.ok(ids(original, result.replace(from, to)).includes(id)));
test("zamiana stron nie ginie w zmianie szyku", () =>
  assert.deepEqual(ids(original, short + "kierownik oddziału przesłał wzór protokołu prezesowi."), ["ROLE"]));
test("okolicznik cykliczny jest porównany", () => {
  const s = "Lekarz, jak co roku w maju, przekazuje dyrektorowi wykaz.";
  const t = "Jak co roku w maju lekarz przekazuje wykaz dyrektorowi.";
  assert.deepEqual(ids(s, t), []);
  assert.ok(ids(s, t.replace("maju", "lutym")).includes("TERMIN"));
});
for (const [orig, other] of [
  ["Prześlemy pismo.", "Dostaniemy pismo."],
  ["Wyślą raport.", "Otrzymają raport."],
  ["Paczka zostanie nadana.", "Paczka zostanie odebrana."],
  ["Wysyłam wniosek.", "Dostaję wniosek."],
])
  test("kolejne formy " + orig, () => assert.ok(ids(orig, other).includes("ETAP")));
test("dostaję się nie oznacza odbioru", () =>
  assert.deepEqual(ids("Dostaję się na studia.", "Wysyłam zgłoszenie."), []));
test("etap i kierunek osobno", () => {
  const a = "Po każdej zmianie, zwykle jeszcze rano, kontroler odsyła technikowi wykaz.";
  const b = "Po każdej zmianie, zazwyczaj jeszcze rano, ";
  const neutral = audit(a, b + "kontroler odsyła wykaz technikowi.");
  assert.deepEqual(neutral.changes, []);
  assert.equal(neutral.coverage.paired, 1);
  for (const reversed of [true, false]) {
    const r = audit(
      a,
      b + (reversed ? "kontroler dostaje od technika wykaz." : "technik dostaje od kontrolera wykaz."),
    );
    assert.equal(r.stages[0].reversed, reversed);
    assert.ok(r.changes.some((x) => x.id === "ETAP"));
    assert.equal(
      r.changes.some((x) => x.id === "ROLE"),
      reversed,
    );
    assert.match(reportAudit(r), /wysyłka \(kontroler → technik\)/u);
  }
});
if (process.env.REDAKTOR_TEST_MORFEUSZ === "1") {
  for (const [s, expected] of [
    ["Strażacy czekała.", true],
    ["Strażacy czekali.", false],
    ["Pies leżały.", true],
    ["Koty leżały.", false],
    ["Strażacy czekała", false],
    ["Listy przyniosła.", false],
  ])
    test("odczyt homonimu " + s, () =>
      assert.equal(
        lint(s, "doc", "korekta", { morfeusz: true }).hits.some((x) => x.id === "ZGODA-ORZECZENIA"),
        expected,
      ),
    );
}
test("określenie odbiorcy nie przechodzi do nazwy przedmiotu", () => {
  const a = "Konsultant pokazał nowej kierowniczce mapę.";
  const b = "Konsultant pokazał mapę nowej kierowniczce.";
  assert.deepEqual(ids(a, b), []);
  assert.ok(ids(a, b.replace("nowej", "byłej")).includes("ODBIORCA"));
});
for (const [a, b, c] of [
  ["dwadzieścia trzy dni", "dwudziestotrzydniowe", "trzy dni"],
  ["dwudziestu dwóch godzin", "22-godzinny", "dwie godziny"],
  ["sześćdziesiąt sekund", "jednominutowy", "sześć sekund"],
  ["czterdzieści pięć minut", "45-minutowy", "40 minut"],
  ["dziewięćdziesiąt dziewięć dni", "99-dniowy", "dziewięć dni"],
])
  test("liczebnik wielowyrazowy " + a, () => {
    assert.deepEqual(ids(a, b), []);
    assert.ok(ids(a, c).includes("MIARA"));
  });
test("kwadrans we wtrąceniu", () => {
  const a = "Po zakończeniu przerwy, która trwała kwadrans, lekarz podał pielęgniarce formularz.";
  const b = "Po piętnastominutowej przerwie lekarz podał formularz pielęgniarce.";
  assert.deepEqual(ids(a, b), []);
  assert.deepEqual(ids(a, b.replace("piętnastominutowej", "dziesięciominutowej")), ["MIARA"]);
});

test("czas bez liczebnika na końcu zdania", () => {
  const text = s => "Oferta obowiązuje przez " + s + ".";
  for (const [unit, equivalent, other] of [
    ["rok","12 miesięcy","miesiąc"], ["tydzień","7 dni","dzień"],
    ["godzinę","60 minut","minutę"], ["minutę","60 sekund","sekundę"],
  ]) {
    const x = text(unit);
    for (const [a,b] of [[x,text(equivalent)], [text(equivalent),x]]) {
      const r = audit(a,b);
      assert.deepEqual(r.changes, []);
      assert.equal(r.paraphrases[0]?.id, "MIARA");
    }
    const y = text(other).replace("przez ","przez \n  ");
    const [change] = audit(x,y).changes;
    assert.equal(change.id, "MIARA");
    assert.equal(change.before.frag, "przez " + unit);
    assert.deepEqual(change.after, {line:1, column:19, endLine:2, frag:"przez \n  "+other});
  }
  assert.deepEqual(ids(text("miesiąc"), text("30 dni")), ["MIARA"]);
  assert.deepEqual(ids(text("dzień"), text("dobę")), ["MIARA"]);
  assert.deepEqual(ids(text("rok"),text("jeden rok")), []);
});

test("ograniczona interpretacja pojedynczej jednostki czasu", () => {
  for (const x of ["Rok szkolny.", "Przez rok szkolny.", "Przez miesiąc i tydzień.",
    "Przez\n\nrok.", "Przez  \nrok.", "Przez\n- rok.", "Przez\n# rok.", "Poprzez rok.",
    "„Przez miesiąc.”", "`przez dzień.`", "> Przez tydzień.", "Przez dzień roboczy."])
    assert.ok(!ids(x,"Koniec.").includes("MIARA"), x);
});

test("pojedyncza jednostka przy zmianie szyku i dalszym określeniu", () => {
  const x = "Umowa obowiązuje przez rok.";
  for (const y of ["Umowa obowiązuje rok", "Umowa obowiązuje\nrok.", x.slice(0,-1)+"…",
    "Umowa obowiązuje rok\nod podpisania umowy.", "Umowa obowiązuje rok, chyba że wygasła."])
    assert.ok(!ids(x,y).includes("MIARA"), y);
  for (const y of ["Przez\nrok\nszkolny.", "Umowa obowiązuje rok\n2026.", "Kurs potrwa\nrok\nakademicki."])
    assert.ok(!ids(y,"Koniec.").includes("MIARA"), y);
  assert.deepEqual(ids("Kurs trwa miesiąc.", "Kurs potrwa\ntydzień."), ["MIARA"]);
});

test("czas trwania kwartału i półrocza", () => {
  for (const [unit, months] of [["kwartał","3 miesiące"],["półrocze","6 miesięcy"]]) {
    const x = "Umowa obowiązuje przez\n" + unit + ".";
    const y = "Umowa obowiązuje przez " + months + ".";
    const r = audit(x,y);
    assert.deepEqual(r.changes, []);
    assert.deepEqual(r.paraphrases.map(c=>c.id), ["MIARA"]);
    assert.equal(r.paraphrases[0].before.frag, "obowiązuje przez\n"+unit);
    assert.deepEqual(ids("Kurs trwa "+unit+".","Kurs potrwa rok."), ["MIARA"]);
  }
  assert.deepEqual(ids("Kurs trwa kwartał.", "Kurs trwa półrocze."), ["MIARA"]);
  assert.deepEqual(ids("Kurs trwa półrocze.", "Kurs trwa 180 dni."), ["MIARA"]);
});

test("kwartał zabudowy i położenie w kalendarzu", () => {
  for (const text of ["Przeszli przez kwartał.", "Droga prowadzi przez kwartał zabudowy.",
    "Drugi kwartał.", "Oferta obowiązuje przez pierwszy kwartał.", "Kurs trwa półrocze szkolne.",
    "Oferta obowiązuje przez kwartał\n2026 r.", "Zajęcia trwają przez drugie półrocze.",
    "Oferta obowiązuje przez\n\nkwartał.", "Oferta obowiązuje przez\n- kwartał."])
    assert.ok(!ids(text,"Koniec.").includes("MIARA"),text);
});

test("liczba kwartałów i półroczy, także na granicy wiersza", () => {
  for (const [a,b,c] of [
    ["1 kwartał", "jeden kwartał", "3 miesiące"],
    ["2 kwartały", "dwa kwartały", "pół roku"],
    ["2 półrocza", "dwa półrocza", "rok"],
    ["5 kwartałów", "pięć kwartałów", "15 miesięcy"],
    ["6 półroczy", "sześć półroczy", "3 lata"],
  ]) {
    const txt = x => "Kurs trwa " + x + ".";
    const x = txt(a);
    for (const y of [txt(b), "Kurs trwa\n"+a+".", txt(a.replace(" ","\n"))])
      assert.deepEqual(ids(x,y),[]);
    assert.deepEqual(audit(x,txt(c)).paraphrases.map(p=>p.id), ["MIARA"]);
    assert.deepEqual(ids(x,txt("7 miesięcy")), ["MIARA"]);
  }
  for (const x of ["Trwa 2 kwartał.", "Trwa 2. kwartał.", "Trwa 2 półrocze.", "Trwa 2. półrocze."])
    assert.deepEqual(ids(x,"Koniec."), ["LICZBA"]);
});

test("pełny i cały pozostają w cytacie i w porównaniu", () => {
  for (const [a,b] of [
    ["przez cały rok", "przez cały miesiąc"], ["trwa pełny tydzień","trwa pełny dzień"],
    ["potrwa pełne półrocze","potrwa pełny kwartał"], ["przez całą godzinę","przez całą minutę"],
    ["obowiązuje przez pełny kwartał", "obowiązuje przez kwartał"],
    ["przez rok", "przez pełny rok"], ["przez cały rok","przez pełny rok"],
    ["przez cały miesiąc","przez 30 dni"],
  ]) {
    const r = audit("Oferta "+a+".","Oferta "+b+".");
    assert.deepEqual(r.changes.map(c=>c.id),["MIARA"]);
    assert.equal(r.changes[0].before.frag,a);
    assert.ok(r.changes[0].after.frag.endsWith(b.replace(/^przez /u,"")));
  }
  for(const s of ["cały rok szkolny","pełny dzień roboczy","cały miesiąc rozliczeniowy","cały rok 2026"])
    assert.ok(!ids("Przez "+s+".","Koniec.").includes("MIARA"));
});

test("liczebnik przy określeniu pełnego okresu", () => {
  for (const [a,b] of [
    ["cały miesiąc","1 cały miesiąc"], ["pełną godzinę","jedną pełną godzinę"],
    ["dwa pełne lata","2 pełne lata"], ["całe półrocze","jedno całe półrocze"],
    ["dwie całe minuty","2 całe minuty"], ["pięć pełnych kwartałów","5 pełnych kwartałów"],
  ]) {
    const x = "Kurs potrwa " + a + ".";
    const y = "Kurs potrwa\n" + b + ".";
    assert.deepEqual(ids(x,y),[]);
    assert.deepEqual(ids(y,x),[]);
    assert.deepEqual(ids(x, "Kurs potrwa trzy pełne lata."), ["MIARA"]);
  }
  assert.deepEqual(ids("Wybrano „Przez cały rok”.","Wybrano „Przez cały dzień”."),["CYTAT"]);
});

test("długość przy przeniesieniu wyjątku do następnego wiersza", () => {
  const x = "Oprócz sobót pracownia działa przez cały tydzień.";
  for (const gap of [" ", "\n", " \n  ", "\u00a0"]) {
    for (const tail of ["oprócz sobót", "z wyjątkiem sobót", "poza sobotami", "z wyłączeniem sobót"]) {
      const y = "Pracownia działa przez cały tydzień" + gap + tail + ".";
      assert.ok(!ids(x,y).includes("MIARA"));
      assert.ok(!ids(y,x).includes("MIARA"));
      const [c] = audit(x,y.replace("tydzień","miesiąc")).changes.filter(c=>c.id==="MIARA");
      assert.equal(c.before.frag,"przez cały tydzień");
      assert.equal(c.after.frag,"przez cały miesiąc");
    }
  }
});

test("przesunięcie wyjątku zachowuje zakres tylko przy tym samym dniu", () => {
  for (const prefix of ["Oprócz","Z wyjątkiem","Z wyłączeniem"]) {
    const x = prefix+" sobót pracownia działa przez cały tydzień.";
    const ending = prefix.toLowerCase()+" sobót.";
    const y = "Pracownia działa przez cały tydzień\n"+ending;
    assert.deepEqual(ids(x,y),[]);
    assert.deepEqual(ids(y,x),[]);
    assert.ok(ids(x,y.replace("sobót","świąt")).includes("WYJATEK"));
    assert.ok(ids(x,y.replace("tydzień","rok")).includes("MIARA"));
    assert.ok(ids(x,y.replace("\n","\n\n")).length);
    assert.ok(ids(x,y.replace("działa","nie działa")).includes("NEGACJA"));
  }
});

for (const [b, paired, renamed = []] of [
  ["Ola Lis otrzymała list od Jana Borkowskiego.", true],
  ["Ola Lis otrzymała list od Jana Dębskiego.", false, ["NAZWA"]],
  ["Ola Maj otrzymała list od Jana Borkowskiego.", false, ["NAZWA"]],
  ["Ola otrzymała list od Jana Borkowskiego.", false],
  ["Ola Lis otrzymała list od Jana.", false],
]) test("etap i pełne nazwy " + b, () => {
  const a = "Jan Borkowski wysłał Oli Lis list.";
  for (const [x,y] of [[a,b],[b,a]]) {
    const r = audit(x,y);
    assert.deepEqual(r.changes.map(c => c.id).sort(), ["ETAP", ...renamed]);
    assert.equal(r.stages?.length ?? 0, paired ? 1 : 0);
    assert.equal(reportAudit(r).includes("Kierunek według nazw"), paired);
  }
});

for (const [from,to] of [["Nowak","Nowaka"],["Zawadzki","Zawadzkiego"],["Dębski","Dębskiego"]])
  test("kierunek przy dopełniaczu " + to, () => {
    const a = "Jan " + from + " wysłał Markowi Lisowi list.";
    const b = "Marek Lis otrzymał list od Jana " + to + ".";
    const c = "Jan " + from + " otrzymał list od Marka Lisa.";
    assert.equal(audit(a,b).stages?.[0].reversed, false);
    assert.equal(audit(a,c).stages?.[0].reversed, true);
    assert.equal(audit(a,c.replace("Lisa", "Kota")).stages, undefined);
  });
