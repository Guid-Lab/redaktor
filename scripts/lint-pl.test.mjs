import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { lint, GENRES } from "./lint-pl.mjs";

const CLI = fileURLToPath(new URL("./lint-pl.mjs", import.meta.url));
const ids = (r, id) => r.hits.filter(h => h.id === id);
const frags = (r, id) => ids(r, id).map(h => h.frag);

test("polskie litery na brzegu słowa: posiada, dedykowany", () => {
  const r = lint("Firma posiada dedykowany zespół.");
  assert.deepEqual(frags(r, "KALKA/wata").sort(), ["dedykowany", "posiada"]);
});

test("formy fleksyjne z diakrytykiem: posiadać, dokonać, dedykowaną", () => {
  const r = lint("Chcemy posiadać dedykowaną linię.");
  assert.deepEqual(frags(r, "KALKA/wata").sort(), ["dedykowaną", "posiadać"]);
  assert.equal(frags(lint("Trzeba dokonać wyboru."), "PERYFRAZA-analityczna")[0], "dokonać");
});

test("metryka który liczy którą i których", () => {
  const r = lint("Firma, którą znam. Ludzie, których lubię.");
  assert.equal(r.metrics.ktoryPer100, (2 / 6) * 100);
});

test("Title Case w nagłówku z polską literą", () => {
  const r = lint("# Łódź Jest Piękna");
  assert.equal(ids(r, "TITLE-CASE-naglowek").length, 1);
});

test("samodzielna cyrylica wymaga kontekstu", () => {
  const r = lint("Słowo z literą а w środku.");
  assert.equal(ids(r, "OBCE-PISMO")[0].cls, "SPRAWDŹ");
});

test("em-dash to TYPO", () => {
  assert.equal(ids(lint("To jest — wtrącenie."), "EM-DASH")[0].cls, "TYPO");
});

test("zakres z półpauzą bez spacji nie jest flagowany", () => {
  assert.equal(ids(lint("Wojna 1939–1945 i godziny 9.00–17.00."), "EN-DASH-jako-mysl").length, 0);
  assert.equal(ids(lint("Tekst – i tyle."), "EN-DASH-jako-mysl").length, 1);
});

test("gatunek legal pomija peryfrazy, doc je zgłasza", () => {
  const t = "Strony dokonać mogą zmiany umowy.";
  assert.equal(ids(lint(t, "legal"), "PERYFRAZA-analityczna").length, 0);
  assert.equal(ids(lint(t, "doc"), "PERYFRAZA-analityczna").length, 1);
  assert.equal(lint(t, "legal").metrics.ktoryThreshold, GENRES.legal.ktoryThreshold);
});

test("nieznany gatunek rzuca", () => {
  assert.throws(() => lint("x", "poezja"), /Nieznany gatunek/);
});

test("CLI --json zwraca poprawny JSON", () => {
  const out = execFileSync("node", [CLI, "--text", "Firma posiada zespół.", "--genre", "ui", "--json"], { encoding: "utf8" });
  const r = JSON.parse(out);
  assert.equal(r.genre, "ui");
  assert.equal(r.byClass.STYL, 1);
  assert.equal(r.metrics.ktoryThreshold, 1);
  assert.equal(r.metrics.paragraphs, null);
});

test("CLI z nieznanym gatunkiem kończy się kodem 1", () => {
  assert.throws(() => execFileSync("node", [CLI, "--text", "x", "--genre", "nope"], { stdio: "pipe" }), /status: 1|Nieznany/);
});

test("tekst bez trafień daje 0 hits", () => {
  const r = lint("Kupiłem chleb i masło. Było smacznie.");
  assert.equal(r.hits.length, 0);
  assert.deepEqual(r.byClass, {});
});

for (const text of [
  "Każdy posiadacz biletu może wejść.", "Dane posiadaczki karty są widoczne.",
  "Zasady posiadania karty ustala klub.", "Stan posiadania nie zmienił się.",
  "Utwór dedykowany pamięci kompozytorki zabrzmiał w finale.",
  "Wiersze dedykowane\u00a0pamięci przyjaciół.", "Jak adresować koperty?",
  "Proszę zaadresować list.", "Jak adresować przesyłkę?",
]) test("dosłowne znaczenie lub rzeczownik " + text, () => {
  assert.deepEqual(frags(lint(text),"KALKA/wata"),[]);
});
for (const text of [
  "Posiadamy trzy pakiety.", "Posiadali nowe telefony.", "Posiadając kartę, odbierzesz bilet.",
  "Trzeba adresować problem.", "Chcemy zaadresować potrzeby grupy.", "To dedykowany kanał.",
]) test("zachowana sugestia stylistyczna " + text, () => {
  assert.equal(ids(lint(text),"KALKA/wata")[0].cls,"STYL");
  assert.deepEqual(frags(lint(text,"doc","korekta"),"KALKA/wata"),[]);
});

for(const noun of ["zakupu","urodzenia","powrotu","urlopu","lutowania","przelewu","remontu","wyjazdu","odbioru","naboru"])
  test("miesiąc zdarzenia: "+noun,()=>{
    const s = "W miesiącu "+noun+" zmieniła się stawka.";
    assert.deepEqual(frags(lint(s),"PLEONAZM"),[]);
  });
for(const month of "styczniu lutym marcu kwietniu maju czerwcu lipcu sierpniu wrześniu październiku listopadzie grudniu".split(" "))
  test("miesiąc z nazwą: "+month,()=>{
    const phrase = "w miesiącu\u00a0"+month;
    const s="📅 Wrócimy "+phrase+".";
    const [hit]=ids(lint(s,"doc","audyt"),"PLEONAZM");
    assert.deepEqual([hit?.frag,hit?.column,hit?.cls],[phrase,11,"STYL"]);
    assert.deepEqual(frags(lint(s,"doc","korekta"),"PLEONAZM"),[]);
  });
for (const s of [
  "Po przeprowadzce zamieszkali bliżej.",
  "Termin przeprowadzki jeszcze się zmieni.",
  "Mamy już dość przeprowadzek.",
  "Ekipa przeprowadzkowa czeka przed domem.",
  "Marta przeprowadza się w środę.",
  "Kiedy przeprowadzili się do miasta?",
  "Dziś się przeprowadzamy.",
  "Zespół przeprowadził się do Łodzi.",
]) test("zmiana miejsca zamieszkania: "+s,()=>assert.deepEqual(frags(lint(s),"PERYFRAZA-analityczna"),[]));
for(const s of ["prostym","ostrym","rozwartym","30 stopni","22,5°","90 °","−5°","piętnastu stopni","45,5 stopnia"])
  test("kąt geometryczny: "+s,()=>assert.deepEqual(frags(lint("Ustaw pod kątem "+s+"."),"MANIERA-bielika"),[]));
test("zachowaj inne uwagi w tym samym wierszu",()=>{
  const text = "Po przeprowadzce przeprowadzimy kontrolę pod kątem usterek w miesiącu zakupu. Ustaw pod kątem 90°.";
  const r = lint(text);
  assert.deepEqual(frags(r,"PERYFRAZA-analityczna"),["przeprowadzimy"]);
  assert.deepEqual(frags(r,"MANIERA-bielika"),["pod kątem"]);
  assert.deepEqual(frags(r,"PLEONAZM"),[]);
  assert.deepEqual(frags(lint("Przeprowadzimy analizę pod kątem 3 wymagań."),"MANIERA-bielika"),["pod kątem"]);
});
test("badanie i kontrola w zdaniu bezosobowym",()=>{
  for (const s of ["Badanie przeprowadza się rano.","Przeprowadza się kontrolę sprzętu.","Tu się przeprowadza analizę próbek."])
    assert.equal(frags(lint(s),"PERYFRAZA-analityczna").length,1);
});
for(const text of ["Przeprowadza się konsultacje społeczne.","Przeprowadza się nabór wniosków.","Tu się przeprowadza audyt.","Powinno się przeprowadzić badanie."])
  test("bezosobowe użycie: "+text,()=>assert.equal(frags(lint(text),"PERYFRAZA-analityczna").length,1));
for(const text of ["W maju przeprowadzamy się. Badania trwają.","Test zakończony. Rodzina przeprowadza się do Gdyni.","Przeprowadziłem uczniów przez ulicę."])
  test("granice kontekstu: "+text,()=>assert.deepEqual(frags(lint(text),"PERYFRAZA-analityczna"),[]));
test("stopnie nie zawsze oznaczają miarę kąta",()=>{
  assert.equal(frags(lint("Sprawdź formularz pod kątem zgodności stopni naukowych."),"MANIERA-bielika").length,1);
});
for(const text of ["Przeprowadza się na miejscu kontrolę.","Przeprowadza się w tym celu badanie.","Przeprowadza się z udziałem ekspertów ocenę ryzyka."])
  test("okolicznik przy czynności: "+text,()=>assert.equal(frags(lint(text),"PERYFRAZA-analityczna").length,1));

for (const text of [
  "Zaadresować pocztówkę do cioci?", "Jak adresować te widokówki?",
  "Proszę zaadresować kartkę do brata.", "Zaadresować tę kopertę można ręcznie.",
  "Przesyłkę należy zaadresować przed wysyłką.", "Jak poprawnie adresować paczki?",
  "Koperty trzeba adresować czytelnie.", "Listy można zaadresować ręcznie.",
  "Pocztówki zaadresować do rodziny.", "Muszę zaadresować\u00a0ten list.",
  "Ten utwór jest dedykowany mojej siostrze.", "Tom opowiadań dedykowany rodzicom.",
  "Wiersz dedykowany babci przeczytam jutro.", "Piosenka dedykowana naszym dziadkom.",
  "Sonaty dedykowane matce.", "Koncert był dedykowany ojcu.",
]) test("korespondencja lub dedykacja " + text, () => {
  assert.deepEqual(frags(lint(text), "KALKA/wata"), []);
});
for (const text of [
  "Należy adresować tę potrzebę.", "Jak zaadresować ten problem?",
  "Listy można zaadresować do działu. Musimy adresować trudności.",
  "Na listy trzeba odpowiedzieć i zaadresować ryzyko.",
  "Chcemy adresować listę problemów.", "Pakiet dedykowany rodzicom.",
  "Wiersz zawiera opis. Serwer dedykowany mojej siostrze.",
  "Koncert ma dedykowany kanał.", "To program dedykowany uczniom.",
]) test("pozostawia ocenę stylu " + text, () => {
  assert.equal(frags(lint(text), "KALKA/wata").length, 1);
});

for (const place of ["oczu", "barków", "pasa", "łokci", "kolan", "morza", "podłogi", "gruntu", "chodnika", "lustra wody"]) {
  test("dosłowna wysokość na poziomie " + place, () => {
    for (const sep of [" ", "\u00a0", "\u202f"]) {
      const phrase = "Na poziomie" + sep + place;
      for (const mode of ["audyt", "redakcja"]) {
        const sample = "🌊 " + phrase + ", wynik na poziomie 75%.";
        const hits = ids(lint(sample, "doc", mode), "KALKA/wata");
        assert.deepEqual(hits.map(h => h.frag), ["na poziomie"]);
        assert.equal(hits[0].column, [...sample.slice(0, sample.lastIndexOf("na poziomie"))].length + 1);
      }
    }
  });
}
for (const text of [
  "Stację zbudowano na poziomie morza.", "Czujnik na poziomie lustra wody",
  "Dyżur przypada na koniec dnia pracy.", "Pomiar zaplanowano na koniec dnia roboczego.",
  "Na koniec dnia roboczego wyznaczono zebranie.",
]) test("dosłowna pora lub wysokość " + text, () => {
  assert.deepEqual(frags(lint(text), "KALKA/wata"), []);
});
for (const text of [
  "Zysk był na poziomie 8%.", "Ustalenia na poziomie powiatu.", "Ocenę wystawiono na poziomie oczekiwań.",
  "Ocena na poziomie oczu_2.", "Wynik na poziomie gruntu2.", "Zator na poziomie pasa ruchu.",
  "Na koniec dnia liczy się wynik.", "Na koniec dnia pracy nad sobą nie zastąpią pieniądze.",
]) test("nie przesądzaj znaczenia " + text, () => {
  assert.equal(frags(lint(text), "KALKA/wata").length, 1);
  assert.deepEqual(frags(lint(text, "doc", "korekta"), "KALKA/wata"), []);
});

for (const [a,b,id = "KALKA/wata"] of [
  ["Ekran na poziomie","oczu."], ["Dyżur na koniec dnia","pracy."],
  ["Znak na poziomie lustra","wody."], ["Jak adresować","koperty?"],
  ["Jak zaadresować tę","przesyłkę?"], ["Wiersz dedykowany","matce."],
  ["Wiersz","dedykowany matce."], ["Utwór dedykowany","pamięci matki."],
  ["Ustaw pod kątem","45°.","MANIERA-bielika"], ["Ustaw pod kątem 20","stopni.","MANIERA-bielika"],
  ["Opiekun przeprowadził","dzieci przez ulicę.","PERYFRAZA-analityczna"],
  ["Lekarka przeprowadziła się","do Poznania.","PERYFRAZA-analityczna"],
]) test("kontekst na sąsiednim wierszu " + a + " / " + b, () => {
  for (const sep of [" ", "\n", "\r\n  ", "\u00a0"]) {
    assert.deepEqual(frags(lint(a + sep + b), id),[]);
  }
});

for (const sep of ["\n\n","  \n","\\\n","\n- ","\n1. ","\n> ","\n# ","\n| ","\n\t","\n    "])
  test("granica dosłownego kontekstu " + JSON.stringify(sep), () => {
    assert.deepEqual(frags(lint("Ustaw pod kątem" + sep + "45°."), "MANIERA-bielika"),["pod kątem"]);
    assert.deepEqual(frags(lint("Jak adresować" + sep + "koperty?"), "KALKA/wata"),["adresować"]);
  });

test("materiał techniczny i nagłówek nie wyciszają sąsiedniej wskazówki", () => {
  for (const tail of ["\n`oczu`", "\noczu\n----", "\noczu | opis", "\n„oczu”", "\noczu_1"]) {
    assert.deepEqual(frags(lint("Czujnik na poziomie" + tail), "KALKA/wata"), ["na poziomie"]);
  }
});
test("drugi wiersz nie zmienia współrzędnych właściwego sygnału", () => {
  const x = "Ekran na poziomie\noczu. 🧭 Wynik na poziomie 40%.";
  const hits = ids(lint(x), "KALKA/wata");
  assert.deepEqual(hits.map(h => [h.line,h.column,h.frag]), [[2,15,"na poziomie"]]);
});

for (const [a,b,id = "KALKA/wata"] of [
  ["Poziom obsługi na poziomie","oczekiwań."],
  ["Zator na poziomie pasa","ruchu."],
  ["Jak adresować","listę zastrzeżeń?"],
  ["Kurs","dedykowany rodzicom."],
  ["Zbadaj pod kątem","20 wymagań.","MANIERA-bielika"],
  ["Trzeba przeprowadzić","kontrolę.","PERYFRAZA-analityczna"],
]) test("zachowaj niejednoznaczny sygnał " + a + " " + b, () => {
  const full = frags(lint(a + " " + b),id);
  assert.equal(full.length,1);
  assert.deepEqual(frags(lint(a + "\n" + b),id),full);
});

for (const [id, keep, skip] of [
  ["HYPE/marketing-slop",
    ["supermoc", "supermocą", "supermocami", "supermocny", "supermocne"],
    ["supermocarstwo", "supermocarstwa", "supermocarstwami", "supermocarstwowej"]],
  ["OTWARCIE/ZAMKNIECIE-AI",
    ["kluczową rolę", "kluczowych ról", "kluczowej roli", "kluczowe elementy", "kluczowym elemencie"],
    ["kluczowy elementarz", "kluczowych rolników", "kluczowa roleta", "kluczową rolkę"]],
  ["PRZYMIOTNIK-wata",
    ["innowacyjni", "kompleksowego", "nowocześni", "synergicznym", "wszechstronną", "przełomowe"],
    ["innowacyjność", "kompleksowo", "nowoczesnością", "synergicznie", "wszechstronności", "przełomowość"]],
]) {
  for (const phrase of keep) test("zachowaj wskazanie stylu " + phrase, () => {
    const target = phrase.toUpperCase().replace(" ", "\u00a0");
    const text = "📌 " + target + ".";
    assert.deepEqual(ids(lint(text),id).map(h=>[h.column,h.frag]),[[3,target]]);
    assert.deepEqual(frags(lint(text,"doc","korekta"),id),[]);
    assert.deepEqual(frags(lint("„" + text + "”"),id),[]);
  });
  for (const phrase of skip) test("odróżnij podobne słowa " + phrase, () => {
    const text = phrase + ". " + keep[0] + ".";
    assert.deepEqual(frags(lint(text),id),[keep[0]]);
  });
}

for (const value of [
  "12–18°", "10 - 15 stopni", "7,5–9,5° do poziomu", "od 15 do 20 stopni",
  "od 20° do 25°", "od −10° do +10°", "od 30 stopni do 45 stopni",
  "około 60°", "ok. 30°", "mniej więcej 40°", "co najmniej 15°",
  "nie większym niż 25°", "mniejszym niż 90 stopni", "zbliżonym do 45°",
  "około trzydziestu stopni", "większym niż 20,5 stopnia",
]) test("zakres lub przybliżona miara kąta " + value, () => {
  const head = "📐 Ustaw lustro pod kątem";
  for (const gap of [" ","\u00a0","\n","\r\n  "]) {
    const text = head + gap + value + ". Oceń pod kątem trwałości.";
    const last = text.split("\n").at(-1);
    const hits = ids(lint(text), "MANIERA-bielika");
    assert.deepEqual(hits.map(h=>[h.line,h.column,h.frag]),
      [[text.split("\n").length,[...last.slice(0,last.lastIndexOf("pod kątem"))].length + 1,"pod kątem"]]);
  }
});

for (const value of [
  "od 2 do 5 kryteriów", "1–3 wymagań", "około 25 przypadków", "3 stopni ochrony",
  "dwóch stopni trudności", "od 2 do 4 stopni awansu", "trzech stopni naukowych",
  "5 stopni swobody", "dwóch stopni niepełnosprawności", "15 stopni_1",
  "około 20% błędów", "stopnia zgodności", "30–40°C", "15°C", "−10 °F",
  "co najmniej 3 parametrów", "możliwości regulacji do 45°",
]) test("liczba nie przesądza o kącie " + value, () => {
  const text = "Sprawdź pod kątem " + value + ".";
  assert.deepEqual(frags(lint(text),"MANIERA-bielika"),["pod kątem"]);
  assert.deepEqual(frags(lint(text,"doc","korekta"),"MANIERA-bielika"),[]);
});

for (const sep of ["\n\n","  \n","\n- ","\n# ","\n| ","\n> "])
  test("granica przed przybliżeniem " + JSON.stringify(sep), () => {
    assert.deepEqual(frags(lint("Oceń pod kątem" + sep + "około 60°."),"MANIERA-bielika"),["pod kątem"]);
  });

for (const value of ["15 stopni Celsjusza", "12–20 stopni Fahrenheita", "10 °C", "10° C", "5 stopni\ntrudności"]) {
  test("inna skala " + value, () => {
    const s = "Sprawdź dane pod kątem " + value + ".";
    assert.deepEqual(frags(lint(s),"MANIERA-bielika"),["pod kątem"]);
  });
}

for (const [prefix,tail,expected,id="KALKA/wata"] of [
  ["Znacznik na poziomie","lustra wody.",0],
  ["Zator na poziomie","pasa ruchu.",1],
  ["Termin na koniec dnia","pracy zespołu.",1],
  ["Jak zaadresować","tę kopertę?",0],
  ["Utwór dedykowany","naszemu dziadkowi.",0],
  ["Ustaw pod kątem","od 15 do 30 stopni.",0,"MANIERA-bielika"],
  ["Ustaw pod kątem","co najmniej 15 stopni.",0,"MANIERA-bielika"],
  ["Porównaj pod kątem","trzech stopni trudności.",1,"MANIERA-bielika"],
  ["Sprawdź pod kątem","30 stopni Celsjusza.",1,"MANIERA-bielika"],
  ["Ewa przeprowadza","się do Lublina.",0,"PERYFRAZA-analityczna"],
  ["Dziś przeprowadza","się kontrolę jakości.",1,"PERYFRAZA-analityczna"],
]) test("kontekst wielowierszowy "+prefix+" "+tail,()=>{
  const text = prefix+" "+tail;
  for (const mode of ["audyt","redakcja"]) {
    const reference = ids(lint(text,"doc",mode),id);
    assert.equal(reference.length,expected);
    for (const sep of ["\n","\r\n  ","\n "]) {
      const wrapped = prefix+sep+tail.split(" ").join(sep);
      assert.deepEqual(ids(lint(wrapped,"doc",mode),id),reference);
    }
  }
});
for (const gap of ["\n\n","  \n","\\\n","\n# ","\n- ","\n> ","\n1. ","\n    ","\n| ","\n\t"]) {
  test("granica wewnątrz kontekstu stylu "+JSON.stringify(gap),()=>{
    assert.deepEqual(frags(lint("Ustaw pod kątem\nod 12 do"+gap+"20 stopni."),"MANIERA-bielika"),["pod kątem"]);
    assert.deepEqual(frags(lint("Wiersz"+gap+"jest\ndedykowany mojej siostrze."),"KALKA/wata"),["dedykowany"]);
  });
}
test("kontekst z obu stron i kolumna po emoji w kolejnym zdaniu",()=>{
  const x = "🎵 Zbiór\nwierszy\njest\ndedykowany\nmojej\nsiostrze. 🎁 Pakiet dedykowany klientom.";
  assert.deepEqual(ids(lint(x),"KALKA/wata").map(c=>[c.line,c.column,c.frag]),[[6,20,"dedykowany"]]);
});

for (const [head,tail,fragment] of [
  ["Komisja dokonała","zatwierdzenia wniosku.","dokonała"],
  ["Wydanie zaświadczenia wymaga uprzedniego dokonania","potwierdzenia tożsamości.","dokonania"],
  ["Po dokonaniu","weryfikacji danych wróć do formularza.","dokonaniu"],
  ["Dokonaliśmy","oceny projektu.","Dokonaliśmy"],
  ["Urzędnicy dokonali","sprawdzenia formularza.","dokonali"],
]) test("nazwa czynności po "+head,()=>{
  for (const sep of [" ","\u00a0","\n","\r\n"]) {
    const s = head+sep+tail, id = "PERYFRAZA-analityczna";
    const [hit] = ids(lint(s),id);
    assert.deepEqual([hit?.frag,hit?.cls],[fragment,"STYL"]);
    assert.deepEqual(frags(lint(s,"doc","audyt"),id),[fragment]);
    for (const genre of ["legal","science"]) assert.deepEqual(frags(lint(s,genre),id),[]);
    assert.deepEqual(frags(lint(s,"doc","korekta"),id),[]);
  }
});
for (const s of [
  "Ich dokonania naukowe opisano w raporcie.", "Dokonała trudnego wyboru.",
  "Komisja dokonała zwrotu pieniędzy.", "Data dokonania oceny projektu.",
  "Sposób dokonania weryfikacji.", "Komisja dokonała  \nanalizy ofert.",
  "Komisja dokonała\n\nanalizy ofert.", "Komisja dokonała\n- analizy ofert.",
  "Komisja dokonała\n# Analizy ofert", "„Komisja dokonała analizy ofert.”",
  "`dokonała analizy`", "# Po dokonaniu oceny", "Dokonano analizy_danych.",
  "Podokonali analizy.", "Dokonał analizy-porównania.",
]) test("poza zakresem uproszczenia "+s,()=>{
  assert.deepEqual(frags(lint(s),"PERYFRAZA-analityczna"),[]);
});

const periphrase = "PERYFRAZA-analityczna";
for (const text of [
  "Jak nie ulec presji?", "Drużyna może ulec rywalom.", "Zawodniczka mogła ulec rywalce.",
  "Nie chcę ulec pokusie.", "Nie wolno ulec złudzeniu.", "Nie chciał ulec namowom.",
  "Radość może udzielić się dzieciom.", "Zapał mógł udzielić nam się w pracy.",
  "Tremę widać. Niepokój może się udzielić innym.", "Panika może się nam udzielić.",
  "Nastrój mógł im się udzielić.", "Entuzjazm może udzielić się także rodzicom.",
]) test("bez skrótu nazwy czynności, "+text,()=>{
  for (const sep of [" ","\u00a0","\u202f","\n"])
    assert.deepEqual(frags(lint(text.replace(/(udzielić|ulec|może|mógł) /gu,"$1"+sep)),periphrase),[]);
});
for (const [text,frag] of [
  ["Należy udzielić informacji.","udzielić"], ["Powinno się udzielić odpowiedzi.","udzielić"],
  ["Chce się udzielić jej wsparcia.","udzielić"], ["Powinno się nam udzielić pomocy.","udzielić"],
  ["Plan może ulec zmianie.","ulec zmianie"], ["Cena może ulec obniżeniu.","ulec obniżeniu"],
  ["Niepokój może minąć. Trzeba udzielić odpowiedzi.","udzielić"],
  ["Radość może się udzielić dzieciom. Trzeba udzielić wyjaśnień.","udzielić"],
  ["Łatwo ulec pokusie. Stan może ulec poprawie.","ulec poprawie"],
]) test("pozostaje sygnał stylu, "+text,()=>{
  assert.deepEqual(frags(lint(text),periphrase),[frag]);
  assert.deepEqual(frags(lint(text,"doc","korekta"),periphrase),[]);
});
for (const noun of ["zmianie","poprawie","obniżeniu","zwiększeniu","zmniejszeniu","wydłużeniu"])
  test("nazwa zmiany po złamaniu wiersza, "+noun,()=>{
    const a="Stan może ulec",b=noun+".";
    for (const sep of ["\n","\r\n","  ","\u00a0 "]) {
      const [hit,...rest]=ids(lint(a+sep+b),periphrase);
      assert.deepEqual(rest,[]);
      assert.deepEqual([hit?.line,hit?.column,hit?.frag],[1,11,"ulec"]);
    }
    for (const sep of ["  \n","\n\n","\n# ","\n- ","\n> ","\n\t","\n| "])
      assert.deepEqual(frags(lint(a+sep+b),periphrase),[]);
  });

for (const [head,tail] of [
  ["Opiekunka przeprowadziła", "dziecko przez pasy."],
  ["Chcę przeprowadzić", "rower przez przejście dla pieszych."],
  ["Przewodnik przeprowadza", "turystów przez kładkę."],
  ["Pielęgniarz przeprowadził", "pacjenta przez korytarz."],
  ["Trzeba przeprowadzić", "przewód przez otwór w pokrywie."],
  ["Monter przeprowadził", "kabel przez ścianę."],
  ["Przeprowadzono", "linkę przez otwór."],
  ["Przeprowadzamy", "przewody przez przepust."],
  ["Przeprowadziliśmy", "rurę przez przegrodę."],
  ["Należy przeprowadzić", "kabel zasilający przez obudowę."],
  ["Ekipa przeprowadziła", "kable przez kanał."],
  ["Pomogę przeprowadzić", "osobę przez ulicę."],
  ["Ekipa przeprowadzi", "wąż przez tuleję."],
]) test("dosłowne przejście " + tail, () => {
  for (const sep of [" ","\u00a0","\n"])
    assert.deepEqual(frags(lint(head+sep+tail),"PERYFRAZA-analityczna"),[]);
});
for (const tail of [
  "badanie przez otwór w pokrywie.", "kontrolę przez cały tydzień.",
  "kontrolę przewodu przez otwór.", "grupę przez procedurę.", "analizę przejść dla pieszych.",
  "szkolenie przez internet.", "przewód przez otwór2.", "kabel przez kanał_testowy.",
  "\n\nprzewód przez otwór.", "\n- dzieci przez pasy.",
]) test("zachowanie sugestii przy innym kontekście " + JSON.stringify(tail), () => {
  assert.deepEqual(frags(lint("Należy przeprowadzić "+tail),"PERYFRAZA-analityczna"),["przeprowadzić"]);
});
test("dwa użycia w jednym zdaniu", () => {
  const s = "Najpierw przeprowadzimy przewód przez otwór, potem przeprowadzimy kontrolę.";
  const hits = ids(lint(s),"PERYFRAZA-analityczna");
  assert.deepEqual(hits.map(x=>x.column),[s.lastIndexOf("przeprowadzimy")+1]);
});

test("oznaczenie decyzji po skrócie nr lub słowie numer", () => {
  const hints = text => frags(lint(text), "PERYFRAZA-analityczna");
  for (const end of [" nr 24.", "\nnr DK/IX/2025.", " numer\nAB.III.24, a potem drugą.",
    "\u00a0NR\u202fIII/7.", " nr XII.", " nr. A-2.", " nr 45a."])
    assert.deepEqual(hints("Rada ma podjąć decyzję" + end), [], end);
  for (const end of [". Numer 5 jest wolny.", " nr wniosku podamy jutro.",
    ".\nNr AB.III.24", "\n\nnr 2", "  \nnr 5", "\n- nr 3", " numer i datę ustalimy jutro.",
    " o zakupie 5 urządzeń.", " nr\n\nDK/IX/2025"])
    assert.deepEqual(hints("Rada ma podjąć decyzję" + end), ["podjąć decyzję"], end);
  assert.deepEqual(hints("Musimy podjąć decyzję nr A/7 i podjąć decyzję o zakupie."), ["podjąć decyzję"]);
});

for (const text of [
  "O wierszu dedykowanym babci", "Z utworem dedykowanym rodzicom",
  "Lektura wiersza dedykowanego matce", "Wybór utworów dedykowanych ojcu",
  "Czytała o sonacie dedykowanej siostrze", "Nagrała piosenkę dedykowaną bratu",
  "Słuchali sonat dedykowanych dziadkom", "W tomie wierszy dedykowanym naszej babci",
  "Ze zbioru opowiadań dedykowanego ojcu", "Opowiada o piosence dedykowanej matce",
]) test("dosłowna dedykacja po odmianie " + text, () => {
  for (const gap of [" ", "\n", "\u00a0"]) {
    const s = text.replaceAll(" ", gap) + ".";
    assert.deepEqual(frags(lint(s), "KALKA/wata"), []);
  }
});

for (const text of [
  "Koszt pakietu dedykowanego rodzicom.", "W ofercie dedykowanej matce.",
  "Cena kursu dedykowanego siostrze.", "Do wiersza dołączono program dedykowany rodzicom.",
  "W utworze dedykowanym klientom.", "O piosence. Dedykowanej babci?",
  "Wiersza\n\ndedykowanego ojcu", "W utworze  \ndedykowanym babci",
  "O sonacie\n- dedykowanej rodzicom", "O wierszu | dedykowanym babci",
  "W zbiorze usług dedykowanym rodzicom.", "Przeczytała streszczenie wiersza. W pakiecie dedykowanym babci.",
]) test("pozostaw sygnał stylistyczny poza dedykacją " + text, () => {
  assert.equal(ids(lint(text), "KALKA/wata").length, 1);
});

test("dalsze formy utworu nie chronią późniejszej oferty", () => {
  for (const phrase of [
    "Wierszowi dedykowanemu ojcu", "Nad sonatami dedykowanymi matce",
    "Na koncercie dedykowanym dziadkom", "Z piosenką dedykowaną babci",
  ]) {
    const s = phrase + ".\n🎵 W pakiecie dedykowanym rodzicom.";
    const hits = ids(lint(s, "doc", "redakcja", {markdown:true}), "KALKA/wata");
    assert.deepEqual(hits.map(x=>[x.line,x.column,x.frag]), [[2,14,"dedykowanym"]]);
  }
});

for (const part of ["minikoncercie","e-wierszu","xwierszu","wierszu\t","1wierszu","𐐀wierszu"])
  test("granica nazwy utworu " + part, () => {
    assert.deepEqual(frags(lint(part + " dedykowanym ojcu."), "KALKA/wata"), ["dedykowanym"]);
  });

for (const s of [
  "Księga dedykowana Jerzemu Święchowi ukazała się w maju.",
  "Praca jest dedykowana profesorowi Waleremu Pisarkowi, badaczowi prasy.",
  "Wiersze dedykowane Nadziei Artymowicz.", "Sonata dedykowana Annie.",
  "Wydał powieść dedykowaną św. Teresie.", "W tomie esejów dedykowanym Marii Skłodowskiej-Curie",
  "Album z książką dedykowaną prof. Nowakowi.", "Poemat został dedykowany Adamowi Mickiewiczowi.",
  "Egzamin na poziomie B1.", "Zna angielski na poziomie co najmniej C1.", "Kurs na poziomie B2/C1.",
  "Kurs na poziomie biegłości językowej B2.", "Lektor na poziomie minimum C2.",
  "Matura z biologii na poziomie rozszerzonym.", "Egzamin z chemii, zdawany na poziomie podstawowym.",
  "Arkusze z historii na poziomie dwujęzycznym",
]) test("nazwa poziomu lub dedykacja osobie: " + s, () => assert.deepEqual(frags(lint(s), "KALKA/wata"), []));

for (const [s, frag] of [
  ["Książka dedykowana rodzicom.", "dedykowana"], ["Książka dedykowana Annie.", "dedykowana"],
  ["Książka dedykowana Nowym Użytkownikom.", "dedykowana"], ["Praca dedykowana Zespołom Projektowym.", "dedykowana"],
  ["Praca dedykowana Annie z działu kadr.", "dedykowana"], ["Książka dedykowana jerzemu nowakowi.", "dedykowana"],
  ["Książka dedykowana profesorowi.", "dedykowana"], ["Pracownik dedykowany Janowi Kowalskiemu.", "dedykowany"],
  ["Serwer dedykowany Janowi Kowalskiemu.", "dedykowany"], ["Wiersze dedykowane dla Nadziei Artymowicz.", "dedykowane"],
  ["Książka dedykowana Nowej Klientce.", "dedykowana"], ["Wiersz dedykowany Klientom.", "dedykowany"], ["E-książka dedykowana Janowi Kowalskiemu.", "dedykowana"],
  ["Usługi na poziomie podstawowym.", "na poziomie"], ["Matura minęła. Usługi na poziomie podstawowym.", "na poziomie"],
  ["Egzamin na poziomie oczekiwań.", "na poziomie"], ["Egzaminator ocenia na poziomie podstawowym.", "na poziomie"],
  ["Zysk na poziomie B12.", "na poziomie"], ["Zysk na poziomie D1.", "na poziomie"],
  ["Zysk na poziomie C2H.", "na poziomie"], ["Wynik na poziomie co najmniej 80%.", "na poziomie"],
  ["Wynik na poziomie b2.", "na poziomie"],
]) test("sygnał zostaje: " + s, () => assert.deepEqual(frags(lint(s), "KALKA/wata"), [frag]));

test("dedykacja i poziom w złamanym wierszu", () => {
  const x = "Praca jest dedykowana\nprofesorowi Waleremu Pisarkowi. 🎓 Kurs dedykowany Janowi Nowakowi.\nEgzamin z chemii odbył się\nna poziomie podstawowym.";
  assert.deepEqual(ids(lint(x), "KALKA/wata").map(c => [c.line, c.column, c.frag]), [[2, 40, "dedykowany"]]);
});
