import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";

const inspect = (a, b) => audit(a, b, { events: true });
const ids = result => result.changes.map(c => c.id).sort();

for (const [label, before, after, expected] of [
  ["adresat w drugim zdaniu", "Jan wysłał Adzie plan. Ewa wysłała Oli list.", "Ewa wysłała Ninie list. Jan wysłał Adzie plan.", ["ODBIORCA"]],
  ["nadawca po spójniku", "Jan wysłał Oli plan, a Ola wysłała Janowi list.", "Ola wysłała Janowi list, a Adam wysłał Oli plan.", ["NADAWCA"]],
  ["zmiana czynności", "Jan zwrócił Oli aparat.", "Jan wysłał Oli aparat.", ["CZYNNOSC"]],
  ["inne czasy", "Adam przekaże Ewie list.", "Adam przekazał Ewie list.", ["CZAS"]],
  ["zmiana przedmiotu", "Marta wręczyła Janowi medal.", "Marta wręczyła Janowi dyplom.", ["PRZEDMIOT"]],
  ["inna treść warunku", "Ola przekaże Ewie plan, jeśli dostanie zgodę.", "Jeśli dostanie klucz, Ola przekaże Ewie plan.", ["TRESC-WARUNKU"]],
  ["warunek znika", "Ola zapłaci Adamowi 50 zł, gdy wróci.", "Ola zapłaci Adamowi 50 zł.", ["WARUNEK"]],
  ["warunek przed zdaniem", "Jeżeli bank wypłaci środki, Ola zapłaci Ewie 14 zł.", "Ola zapłaci Ewie 14 zł, jeśli bank wypłaci środki.", []],
  ["liczba w warunku", "Ada przekaże Ewie list, jeżeli spłynie 2,50 zł.", "Jeśli spłynie 2,50 zł, Ada przekaże Ewie list.", []],
  ["etap i zwrot", "Jan zwrócił Oli aparat.", "Ola otrzymała aparat od Jana.", ["ETAP"]],
  ["dwa etapy", "Wysłano list. Odebrano klucz.", "Wysłano klucz. Odebrano list.", ["ETAP", "ETAP"]],
  ["przesyłka", "Adam przesłał Adzie kwit.", "Ada odebrała kwit od Adama.", ["ETAP"]],
  ["zwrot uwagi", "Anna zwróciła uwagę na tekst.", "Anna otrzymała odpowiedź.", []],
  ["role za datą", "W poniedziałek Ewa przekazała Markowi list.", "W poniedziałek Marek przekazał Ewie list.", ["ROLE"]],
  ["czasowniki w różnych zdaniach", "Ewa płaci Markowi 30 zł. Jan płaci Oli 10 zł.", "Jan płaci Oli 10 zł. Marek płaci Ewie 30 zł.", ["ROLE"]],
  ["zamiana kwot", "Jan płaci Oli 10 zł. Jan płaci Ewie 50 zł.", "Jan płaci Ewie 10 zł. Jan płaci Oli 50 zł.", ["KWOTA","KWOTA"]],
  ["powtórzona para z datą", "Jan płaci Oli 10 zł 3 maja. Jan płaci Oli 40 zł 4 maja.", "Jan płaci Oli 10 zł 4 maja. Jan płaci Oli 40 zł 3 maja.", ["KWOTA","KWOTA"]],
  ["jedna zmiana kwoty", "Ola płaci Ewie 30 zł. Ada płaci Oli 40 zł.", "Ada płaci Oli 45 zł. Ola płaci Ewie 30 PLN.", ["KWOTA"]],
  ["szyk w wypłacie", "Jan wypłaca Oli 140 zł.", "Jan wypłaca 140 zł Oli.", []],
  ["daty", "Ewa przekazała Janowi plan 6 maja. Jan przesłał Adzie klucz 7 maja.", "Jan przesłał Adzie klucz 6 maja. Ewa przekazała Janowi plan 7 maja.", ["DATA", "DATA"]],
  ["stawki i podatek", "Jan płaci Oli 50 zł netto.", "Jan płaci Oli 50 zł brutto.", ["KWOTA"]],
  ["modalność po przestawieniu", "Jan może przekazać Ewie list. Ada musi przekazać Oli list.", "Ada może przekazać Oli list. Jan musi przekazać Ewie list.", ["MODALNOSC", "MODALNOSC"]],
  ["miejsce negacji", "Ewa nie może wysłać Adamowi listu.", "Ewa może nie wysłać Adamowi listu.", ["KOLEJNOSC"]],
  ["dwa wysłania", "Ewa wysłała Janowi list. Ola wysłała Adzie umowę.", "Ewa wysłała Janowi list.", ["ZDARZENIE"]],
  ["zmiana szyku", "Ada przekazała Leonowi wniosek. Ola przekazała Adzie klucz.", "Ola przekazała Adzie klucz. Ada przekazała wniosek Leonowi.", []],
  ["dwa ograniczenia", "Tylko część jury zna wyniki. Tylko on wie.", "Tylko on wie. Tylko jury zna część wyników.", ["ZAKRES-TYLKO"]],
  ["adres w kodzie", "`Jan płaci Ewie 50 zł.`", "`Ewa płaci Janowi 50 zł.`", ["KOD"]],
  ["cytat blokowy", "> Marek zapłacił Oli 60 zł.", "> Ola zapłaciła Markowi 60 zł.", ["CYTAT"]],
  ["tekst mieszany", "Koszt 70 zł. Jan płaci Annie 40 zł.", "Jan płaci Annie 40 PLN. Koszt 90 zł.", ["KWOTA"]],
]) {
  test("zdarzenia: " + label, () => {
    assert.deepEqual(ids(inspect(before,after)), expected);
    assert.deepEqual(ids(inspect(after,before)), expected);
    assert.deepEqual(ids(inspect(before,before)), []);
  });
}

test("pola zdarzenia mają położenie w oryginale, także z emoji i CRLF", () => {
  const a = "Wstęp.\r\n🙂 Ada przekaże Ewie plan 5 maja, jeśli wpłynie 300 zł.";
  const b = "Jeśli wpłynie 300 zł, Ada przekaże Ewie plan 6 maja.";
  const r = inspect(a,b);
  assert.deepEqual(ids(r), ["DATA"]);
  const {before,after} = r.events.pairs[0];
  assert.deepEqual([before.from,before.verb,before.to,before.object,before.when], ["Ada","przekaże","Ewie","plan","wpłynie 300 zł"]);
  assert.deepEqual(before.markers.map(x=>x.frag), ["5 maja"]);
  assert.deepEqual(after.conditionMarkers.map(x=>x.frag), ["Jeśli","300 zł"]);
  for (const mark of [...before.markers, ...before.conditionMarkers]) {
    assert.equal(mark.line, 2);
    assert.ok([...a.split("\n")[1]].slice(mark.column-1).join("").startsWith(mark.frag));
  }
  assert.equal(Object.hasOwn(audit(a,b), "events"), false);
});

test("przy dwóch niejednoznacznych płatnościach nie zgaduj par", () => {
  const r = inspect("Jan płaci Oli 10 zł. Jan płaci Oli 20 zł.", "Jan płaci Oli 15 zł. Jan płaci Oli 25 zł.");
  assert.equal(r.events.pairs.length, 0);
  assert.deepEqual(r.unresolved, {before:2,after:2});
  assert.match(reportAudit(r), /ręcznie/);
  assert.deepEqual(ids(r), ["KWOTA","KWOTA"]);
});

test("identyczne czynności liczą się z powtórzeniami", () => {
  const a = "Ada przekazała Janowi klucz.";
  const r = inspect(a+" "+a, a);
  assert.equal(r.events.pairs.length,1);
  assert.equal(r.events.beforeOnly.length,1);
  assert.deepEqual(ids(r),["ZDARZENIE"]);
});

test("pomiń dłuższe listy odbiorców, cytaty, miejsca i opisy bez czynności", () => {
  for (const s of ["Jan płaci Oli, Ewie i Adzie 20 zł.",
    "Jan przekazał Oli „raport”.", "Jan i Ola.", "Jan płaci za usługę w Gdańsku."]) {
    assert.equal(inspect(s,s).events.pairs.length,0,s);
  }
});

test("przy zaimku pokaż słowo, bez dopisywania odbiorcy", () => {
  const r = inspect("Jan płaci jej 20 zł.", "Jan płaci mu 20 zł.");
  assert.deepEqual(ids(r), ["ZAIMEK"]);
  const {before, after} = r.events.pairs[0];
  assert.deepEqual([before.to, before.pronoun, after.to, after.pronoun], [null, "jej", null, "mu"]);
});

test("dwa człony nazwy wykonawcy i zmiana odbiorcy", () => {
  const r = inspect("Jan Nowak płaci Oli 20 zł.", "Jan Nowak płaci Adzie 20 zł.");
  assert.deepEqual(ids(r), ["ODBIORCA"]);
  assert.equal(r.events.pairs[0].before.from, "Jan Nowak");
  assert.deepEqual(ids(inspect("Jan Nowak płaci Oli 20 zł.", "Adam Nowak płaci Oli 20 zł.")), ["NADAWCA"]);
});

test("w stronie biernej odczytaj wykonawcę po przez", () => {
  const r = inspect("Plan został przekazany Ewie przez Marka.", "Plan został przekazany Ewie przez Jana.");
  assert.deepEqual(ids(r), ["NADAWCA"]);
  const {before} = r.events.pairs[0];
  assert.deepEqual([before.voice, before.from, before.to, before.object], ["passive", "Marka", "Ewie", "Plan"]);
});

test("przy zamianie strony dopasuj formę po przez tylko przy zgodnej czynności i rzeczy", () => {
  const r = inspect("Jan przekazał Ewie plan.", "Plan został przekazany Ewie przez Jana.");
  assert.deepEqual(ids(r), []);
  assert.equal(r.events.pairs.length, 1);
  assert.equal(r.unresolved, undefined);
  const unsure = inspect("Jan przekazał Ewie plan.", "List został przekazany Ewie przez Jana.");
  assert.deepEqual(unsure.unresolved, {before:1,after:1});
});

for (const [a,b] of [
  ["Anna przekazała Oli mapę.", "Mapę Anna przekazała Adzie."],
  ["Ewa nie wysłała Oli listu.", "Listu Ewa nie wysłała Izie."],
  ["Jan przesłał Adzie dokument.", "Dokument Jan przesłał Izie."],
  ["Marek wręczył Ewie różę.", "Różę Marek wręczył Oli."],
]) test("możliwa zmiana odbiorcy po przestawieniu dopełnienia " + a, () => {
  for (const [x,y] of [[a,b],[b,a]]) {
    const r = inspect(x,y);
    assert.deepEqual(ids(r),["ODBIORCA"]);
    assert.equal(r.changes[0].possibleFronting,true);
    assert.equal(r.changes[0].before.frag,x);
    assert.equal(r.changes[0].after.frag,y);
    assert.deepEqual(r.unresolved,{before:1,after:1});
    assert.equal(r.events.pairs.length,0);
    assert.match(reportAudit(r),/Sprawdź.*nazwisk/u);
  }
});
for (const b of [
  "Mapę Anna przekazała Oli.", "Zdjęcie Anna przekazała Adzie.", "Mapę Anna przekazała jej.",
  "Mapę Anna przekazała Adzie kopię.", "Mapę Ewa przekazała Adzie.",
  "Mapę Anna przesłała Adzie.", "Mapę Anna przekazała Adzie i Izie.",
  "Mapę Anna przekazała Adzie. Mapę Anna przekazała Izie.",
  "Mapę Anna przekazała Adzie po spotkaniu.", "„Mapę Anna przekazała Adzie.”",
]) test("bez hipotezy o odbiorcy " + b, () => {
  assert.ok(!ids(inspect("Anna przekazała Oli mapę.",b)).includes("ODBIORCA"));
});

for (const [lead, sender, other, to, target] of [
  ["Czytając protokół", "Nina", "Ola", "Adzie", "Ewie"],
  ["Sprawdziwszy dane", "autorka", "tłumaczka", "redaktorce", "lektorce"],
  ["Wróciwszy z dyżuru", "lekarka", "pielęgniarka", "lekarzowi", "kierownikowi"],
  ["Przeglądając nowe akta", "Anna Nowak", "Zofia Kozak", "Ewie", "Oli"],
]) test("wykonawca i adresat po frazie „" + lead + "”", () => {
  const make = (from, dest) => lead + ", " + from + " przekazała " + dest + " plan.";
  const a = make(sender, to);
  for (const [b, id] of [[make(other, to), "NADAWCA"], [make(sender, target), "ODBIORCA"]]) {
    for (const [x, y] of [[a,b], [b,a]]) {
      const r = inspect(x, y);
      assert.deepEqual(ids(r), [id]);
      assert.equal(r.changes[0].before.frag, x);
      assert.equal(r.changes[0].after.frag, y);
      assert.equal(r.events.pairs[0].before.frame, lead.toLowerCase());
    }
  }
  const reordered = inspect(a, lead + ", " + sender + " przekazała plan " + to + ".");
  assert.deepEqual(ids(reordered), []);
  assert.equal(reordered.events.pairs.length, 1);
});

test("przeniesienie frazy i dopełnienia zachowuje plan, wykonawcę i adresata", () => {
  const a = "Czytając protokół, Nina przekazała Adzie plan.";
  for (const b of [
    "Nina, czytając protokół, przekazała Adzie plan.",
    "Nina przekazała Adzie plan, czytając protokół.",
    "Czytając protokół, plan Nina przekazała Adzie.",
  ]) {
    const r = inspect(a, b);
    assert.deepEqual(ids(r), []);
    assert.equal(r.events.pairs[0].after.object, "plan");
    assert.deepEqual(ids(inspect(a, b.replace("Nina", "Ola"))), ["NADAWCA"]);
  }
  assert.deepEqual(ids(inspect(a, a.replace("Czytając", "Przeczytawszy"))), ["KONTEKST-ZDARZENIA"]);
  const r = inspect(a, a.replace("Adzie", "jej"));
  assert.deepEqual(ids(r), ["ZAIMEK"]);
  assert.equal(r.events.pairs[0].after.to, null);
});

test("data i kwota zachowują pozycje po wydzieleniu frazy", () => {
  const a = "Ewa, wracając z biura, zapłaciła Janowi 60 zł 3 maja.";
  const b = "Wracając z biura, Ewa zapłaciła Janowi 80 zł 3 maja.";
  const r = inspect(a, b);
  assert.deepEqual(ids(r), ["KWOTA"]);
  assert.equal(r.changes[0].before.column, a.indexOf("60") + 1);
  assert.equal(r.changes[0].after.column, b.indexOf("80") + 1);
});

for (const head of ["Miesiąc", "Wyjąwszy urlop", "Czytając list od Ewy", "Pierwszy", "Czytając list i pisząc raport"])
  test("bez przypisania frazy do przekazania " + head, () => {
    const a = head + ", Ewa przekazała Oli list.";
    const r = inspect(a, a.replace("Ewa", "Marta"));
    assert.equal(r.events.pairs.length, 0);
    assert.ok(!ids(r).includes("NADAWCA"));
  });

for (const [to, other] of [
  ["Adzie Nowak", "Oli Nowak"],
  ["Janowi Wolskiemu", "Piotrowi Wolskiemu"],
  ["Marii Polnej", "Marii Zimnej"],
  ["Ewie Zając", "Adzie Kłos"],
]) test("adresat z nazwiskiem i jawny przedmiot " + to, () => {
  for (const head of ["", "Sprawdziwszy akta, "]) {
    const intro = head + "Anna Nowak przekazała ";
    const a = intro + to + " plan.";
    const b = intro + "plan " + to + ".";
    const stable = inspect(a, b);
    assert.deepEqual(ids(stable), []);
    assert.equal(stable.events.pairs[0].after.to, to);
    assert.deepEqual(ids(inspect(a, b.replace(to, to.replace(" ", "  ")))), []);
    assert.equal(stable.events.pairs[0].before.object, "plan");
    assert.deepEqual(ids(inspect(a, b.replace(to, other))), ["ODBIORCA"]);
    assert.deepEqual(ids(inspect(b, a.replace("Anna Nowak", "Zofia Kozak"))), ["NADAWCA"]);
  }
});

for (const tail of ["Adzie Atlas", "Ewie i Oli plan", "Adzie Ewie plan", "Adzie Nowak", "Oli Nowak za projekt", "Annie Nowak lub Ewie Zając list", "Oli Nowak-Polnej plan", "Adzie 20 zł Nowak", "Adzie Raport roczny"])
  test("bez łączenia dwóch wyrazów w nazwisko " + tail, () => {
    const s = "Marta przekazała " + tail + ".";
    const pair = inspect(s, s).events.pairs[0];
    assert.ok(!pair || pair.before.recipients || !pair.before.to?.includes(" "));
  });

for (const phrase of [
  "Sprawdziwszy dane, Iga przekazała Oli list.",
  "Przeglądając dokumentację, Iga wysłała Oli Nowak raport.",
  "Iga, czytając pismo, pokazała Oli mapę.",
  "Iga oddała Oli klucz, wracając z biura.",
]) test("obie role po podziale wiersza w zdaniu „" + phrase + "”", () => {
  for (const {index} of phrase.matchAll(/ /gu)) {
    const split = phrase.slice(0,index) + "\n" + phrase.slice(index+1);
    const stable = inspect(phrase,split);
    assert.deepEqual(ids(stable), []);
    assert.equal(stable.events.pairs.length, 1);
    for (const [b, id] of [[split.replace("Iga","Nina"), "NADAWCA"], [split.replace("Oli","Ewie"), "ODBIORCA"]]) {
      const r = inspect(phrase,b);
      assert.deepEqual(ids(r), [id]);
      assert.deepEqual(r.changes[0].after, {line:1, column:1, endLine:2, frag:b});
      assert.deepEqual(ids(inspect(b,phrase)), [id]);
    }
  }
});

for (const gap of ["\n\n","  \n","\t\n","\\\n","\n- ","\n# ","\n    ","\n> "," |\n"])
  test("bez łączenia imiesłowu przez " + JSON.stringify(gap), () => {
    const a = "Czytając list, Iga podała Oli klucz.";
    const b = "Czytając list," + gap + "Nina podała Oli klucz.";
    const r = inspect(a,b);
    assert.ok(!r.events.pairs.some(p => p.after.location.endLine === 2));
  });

for (const [a,b] of [
  ["Anna Nowak przekazała Ewie Zając plan.", "Ewa Zając przekazała Annie Nowak plan."],
  ["Ewa Maj wysłała Ninie Lis list.", "Nina Lis wysłała list Ewie Maj."],
  ["Jan Wolski oddał Oli Nowak klucz.", "Ola Nowak oddała Janowi Wolskiemu klucz."],
  ["Ola Kowalska pokazała Janowi Majowi mapę.", "Jan Maj pokazał Oli Kowalskiej mapę."],
  ["Marta Nowak podała Marcie Kłos list.", "Marta Kłos podała Marcie Nowak list."],
  ["Nina Lis przekazała Ewie plan.", "Ewa przekazała Ninie Lis plan."],
]) test("obie nazwy przy zamianie ról " + a, () => {
  for (const [x,y] of [[a,b],[b,a]]) {
    const r = inspect(x,y);
    assert.deepEqual(ids(r), ["ROLE"]);
    assert.equal(r.events.pairs.length, 1);
    assert.equal(r.unresolved, undefined);
  }
});

for (const b of [
  "Ewa Lis przekazała Annie Nowak plan.",
  "Ewa Zając przekazała Annie Maj plan.",
  "Ewa Kot przekazała Annie Lis plan.",
  "Ewa przekazała Annie plan.",
  "Ewa Zając przekazała Annie plan.",
]) test("odwrócenie samych imion nie wystarcza do zamiany ról " + b, () => {
  const a = "Anna Nowak przekazała Ewie Zając plan.";
  for (const [x,y] of [[a,b],[b,a]]) {
    const r = inspect(x,y);
    assert.ok(!ids(r).includes("ROLE"));
    assert.deepEqual(r.unresolved, {before:1,after:1});
  }
});

for (const [b,expected] of [
  ["Ola Kłos przekazała Ninie Maj klucz.", ["PRZEDMIOT","ROLE"]],
  ["Ola Kłos podała Ninie Maj list.", ["CZYNNOSC","ROLE"]],
  ["Ola Kłos przekazała Ninie Maj dokumenty.", ["ROLE"]],
  ["Ola Kłos przekazała Ninie Lis dokumenty.", ["NAZWA"]],
]) test("zmiana ról i treści " + b, () => {
  const a = "Nina Maj przekazała Oli Kłos list.";
  for (const [x,y] of [[a,b],[b,a]]) assert.deepEqual(ids(inspect(x,y)), expected);
});

test("dwa imiona w różnych przypadkach po przeniesieniu odbiorcy", () => {
  assert.deepEqual(ids(inspect("Oli Anna podała list.", "Annie Ola podała list.")), ["ROLE"]);
});

for (const [before, after, expected] of [
  ["Przekazano Annie raport.", "Anna przekazała raport.", ["ROLE"]],
  ["Anna przekazała raport.", "Przekazano Annie raport.", ["ROLE"]],
  ["Wnioskodawcy doręczono decyzję.", "Wnioskodawca doręczył decyzję.", ["ROLE"]],
  ["Decyzję doręczono wnioskodawcy.", "Decyzję doręczył wnioskodawca.", ["ROLE"]],
  ["Raport przekazano Annie.", "Raport przekazała Anna.", ["ROLE"]],
  ["Przekazano Annie raport.", "Przekazano raport Annie.", []],
  ["Przekazano Annie raport.", "Anna otrzymała raport.", []],
  ["Wydano wnioskodawcy decyzję.", "Decyzję wydano wnioskodawcy.", []],
  ["Przekazano Annie raport. Anna przekazała raport dalej.", "Przekazano Annie raport. Anna przekazała raport dalej.", []],
]) test("adresat staje się wykonawcą: " + before + " → " + after, () => {
  assert.deepEqual(ids(inspect(before, after)), expected);
});
