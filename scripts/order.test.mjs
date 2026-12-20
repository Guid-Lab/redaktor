import test from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";

const ids = (a,b) => audit(a,b).changes.map(c => c.id);
for (const [object,verb,active,actor] of [
  ["Zgodę","podpisano","podpisała","przewodnicząca"],
  ["Aneks","podpisano","podpisał","dyrektor"],
  ["Wniosek","zatwierdzono","zatwierdziła","komisja"],
  ["Projekt","zatwierdzono","zatwierdził","organ"],
]) test("wykonawca po orzeczeniu " + object, () => {
  const subject = actor[0].toUpperCase()+actor.slice(1);
  const a = verb[0].toUpperCase()+verb.slice(1)+" "+object.toLowerCase()+".";
  const b = object+" "+verb+".";
  const c = object+" "+active+" "+actor+".";
  const d = subject+" "+active+" "+object.toLowerCase()+".";
  assert.deepEqual(ids(a,b),[]);
  assert.deepEqual(ids(c,d),[]);
  for (const [x,y] of [[a,c],[c,a],[b,d],[d,b]]) assert.deepEqual(ids(x,y),["PODMIOT"]);
});
for (const [actor,other] of [["Klientowi","Kurierowi"],["Wnioskodawcy","Inspektorowi"],["Komisji","Radzie"]])
  test("adresat bezosobowo przed czasownikiem " + actor, () => {
    const a = "Wysłano "+actor.toLowerCase()+" fakturę.";
    const b = actor+" wysłano fakturę.";
    const r = audit(a,b,{events:true});
    assert.equal(r.coverage.paired,1);
    assert.deepEqual(r.changes,[]);
    const {after} = r.events.pairs[0];
    assert.equal(after.from,null);
    assert.equal(after.to,actor);
    assert.equal(after.object,"fakturę");
    assert.deepEqual(ids(a,other+" wysłano fakturę."),["ODBIORCA"]);
  });
for (const [before,after,id] of [
  ["Inspektor przekazał\nkierownikowi notatkę.","Kierownik przekazał inspektorowi notatkę.","ROLE"],
  ["Organ wydał \r\n  wnioskodawcy zgodę.","Organ wydał dyrektorowi zgodę.","ODBIORCA"],
  ["Wysłano\nklientowi fakturę.","Wysłano klientowi umowę.","PRZEDMIOT"],
  ["Przesłano\nurzędowi dokument.","Dyrektor przesłał urzędowi dokument.","NADAWCA"],
]) test("złamane przekazanie " + id, () => {
  const a = audit(before,after,{events:true});
  assert.equal(a.coverage.paired,1);
  assert.deepEqual(a.coverage.skippedBefore,[]);
  assert.equal(a.changes[0]?.id,id);
  assert.equal(a.changes[0].before.endLine,2);
  assert.equal(a.changes[0].before.frag,before.replace("\r",""));
  assert.ok(reportAudit(a).includes(before.replace(/\s+/gu," ")));
  const b = audit(before,before.replace(/\s+/gu," "));
  assert.equal(b.coverage.paired,1);
  assert.deepEqual(b.changes,[]);
});
for (const s of [
  "Organ wydał\n\nwnioskodawcy zgodę.", "Organ wydał  \nwnioskodawcy zgodę.",
  "Organ wydał\n- wnioskodawcy zgodę.", "Organ wydał\n| wnioskodawcy zgodę. |",
  "Organ wydał\n„wnioskodawcy zgodę.”", "Organ wydał\nwnioskodawcy zgodę i odmowę.",
]) test("nie łącz fragmentów " + JSON.stringify(s), () => {
  const r = audit(s,"Organ wydał wnioskodawcy zgodę.");
  assert.equal(r.coverage.paired,0);
  assert.ok(r.coverage.skippedBefore.length);
});
// Zdanie złamane w akapicie znaczy to samo co zdanie w jednym wierszu.
for (const [s,...expected] of [
  ["Organ wydał\nmu zgodę.", "ZAIMEK"],
  ["Organ wydał\nwnioskodawcy zgodę do 15 maja.", "GRANICA", "DATA"],
  ["Organ wydał\nwnioskodawcy zgodę. Następny akapit."],
  ["Organ wydał\nwnioskodawcy zgodę bez warunków.", "PRZEDMIOT", "NEGACJA"],
  ["Organ wydał\nwnioskodawcy zgodę na budowę.", "PRZEDMIOT"],
]) test("zdanie złamane czytaj w całości " + JSON.stringify(s), () => {
  const target = "Organ wydał wnioskodawcy zgodę.";
  const r = audit(s,target), whole = audit(s.replace("\n"," "),target);
  assert.equal(r.coverage.paired,1);
  assert.deepEqual(r.coverage.skippedBefore,[]);
  assert.deepEqual(r.changes.map(c=>c.id),expected);
  assert.deepEqual(whole.changes.map(c=>c.id),expected);
  for (const c of r.changes.filter(c=>c.before.frag.includes("\n")))
    assert.deepEqual([c.before.line,c.before.endLine,c.before.frag],[1,2,s]);
});
test("tytuł w dwóch wierszach przed podkreśleniem czytaj w całości", () => {
  const r = audit("Organ wydał\nwnioskodawcy zgodę\n---","Organ wydał wnioskodawcy zgodę.");
  assert.equal(r.coverage.paired,1);
  assert.deepEqual(r.coverage.skippedBefore,[]);
});

for (const day of ["sobót","piątków","niedziel","świąt","dni wolnych"]) {
  test("przeniesiony wyjątek " + day, () => {
    const a = "Oprócz " + day + " pracownia działa przez cały tydzień.";
    const b = "Pracownia działa przez cały tydzień oprócz " + day + ".";
    assert.deepEqual(ids(a,b),[]);
    assert.deepEqual(ids(b,a),[]);
    assert.ok(ids(a,b.replace(day,"wtorków")).includes("WYJATEK"));
    assert.ok(ids(a,b.replace(day,day+" i śród")).includes("WYJATEK"));
  });
}
for (const phrase of ["po zapoznaniu się z aktami","po przeczytaniu opinii","po otrzymaniu wniosku"]) {
  test("przeniesione wtrącenie " + phrase, () => {
    const a = "Organ, " + phrase + ", wydał wnioskodawcy zgodę.";
    const b = "Organ wydał wnioskodawcy zgodę " + phrase + ".";
    assert.deepEqual(ids(a,b),[]);
    assert.deepEqual(ids(b,a),[]);
    assert.ok(ids(a,b.replace("zgodę","decyzję")).includes("PRZEDMIOT"));
    assert.ok(ids(a,b.replace(phrase,"po naradzie")).includes("KONTEKST-ZDARZENIA"));
    assert.ok(ids(a,b.replace("wnioskodawcy","prezesowi")).includes("ODBIORCA"));
  });
}
for (const [a,b,changed] of [
  ["Oprócz faktur przechowuj umowy przez 5 lat.","Przechowuj umowy przez 5 lat, oprócz faktur.","Przechowuj umowy przez 3 lata, oprócz faktur."],
  ["Z wyłączeniem weekendów biuro działa od 8 do 16.","Biuro działa od 8 do 16, z wyłączeniem weekendów.","Biuro działa od 8 do 17, z wyłączeniem weekendów."],
  ["Z wyjątkiem przecenionych zwrot obejmuje buty.","Zwrot obejmuje buty, z wyjątkiem przecenionych.","Zwrot obejmuje buty, z wyjątkiem kurtek."],
  ["Poza sezonem schronisko jest czynne do 18.","Schronisko jest czynne do 18 poza sezonem.","Schronisko nie jest czynne do 18 poza sezonem."],
]) test("wyjątek przeniesiony na koniec zdania: " + a, () => {
  assert.deepEqual(ids(a,b),[]);
  assert.deepEqual(ids(b,a),[]);
  assert.notDeepEqual(ids(a,changed),[]);
});
test("wyjątek przeniesiony za drugie zdanie składowe nadal zgłaszany", () => {
  const a = "Z wyjątkiem sobót biuro działa od 8 do 16 i sklep jest czynny do 18.";
  assert.notDeepEqual(ids(a,"Biuro działa od 8 do 16 i sklep jest czynny do 18, z wyjątkiem sobót."),[]);
});
for (const [a, b] of [
  ["Zwrot obejmuje buty i kurtki, z wyjątkiem przecenionych.", "Zwrot obejmuje buty, z wyjątkiem przecenionych, i kurtki."],
  ["Rabat dotyczy laptopów, jeśli zamówisz do piątku, i tabletów.", "Jeśli zamówisz do piątku, rabat dotyczy laptopów i tabletów."],
  ["Pakiet obejmuje: a) transfer, b) nocleg, z wyłączeniem sobót, c) kolację.", "Pakiet obejmuje: a) transfer, z wyłączeniem sobót, b) nocleg, c) kolację."],
  ["Zwrot obejmuje buty, z wyjątkiem przecenionych, i kurtki oraz czapki.", "Zwrot obejmuje buty i kurtki, z wyjątkiem przecenionych, oraz czapki."],
]) test("zastrzeżenie przeniesione między człony wyliczenia: " + b, () => {
  assert.deepEqual(ids(a,b), ["ZAKRES-WYLICZENIA"]);
  assert.deepEqual(ids(b,a), ["ZAKRES-WYLICZENIA"]);
  const [change] = audit(a,b).changes;
  assert.equal([...a].slice(change.before.column - 1).join("").startsWith(change.before.frag), true);
  assert.equal([...b].slice(change.after.column - 1).join("").startsWith(change.after.frag), true);
});
for (const [a, b] of [
  ["Rabat, jeśli zamówisz do piątku, dotyczy laptopów i tabletów.", "Rabat dotyczy laptopów i tabletów, jeśli zamówisz do piątku."],
  ["Zwrot obejmuje buty, z wyjątkiem przecenionych, i kurtki.", "Zwrot obejmuje buty (z wyjątkiem przecenionych) i kurtki."],
  ["Pakiet obejmuje transfer i nocleg, z wyłączeniem sobót.", "Z wyłączeniem sobót pakiet obejmuje transfer i nocleg."],
  ["Poza tym zwrot obejmuje kurtki.", "Zwrot obejmuje poza tym kurtki."],
]) test("bez zmiany zakresu zastrzeżenia: " + b, () => {
  assert.deepEqual(ids(a,b), []);
  assert.deepEqual(ids(b,a), []);
});
test("zmiana zakresu i kolejności mimo powtórzenia dnia", () => {
  const a = "Oprócz sobót pracownia działa przez cały tydzień.";
  assert.ok(ids(a,"Pracownia działa przez cały tydzień oprócz sobót po południu.").includes("WYJATEK"));
  assert.ok(ids(a,"Pracownia nie działa przez cały tydzień oprócz sobót.").includes("NEGACJA"));
});

for (const [role, recipient] of [
  ["Referent", "referentowi"], ["Petent", "petentowi"],
  ["Referentka", "referentce"], ["Petentka", "petentce"],
]) test("adresat w urzędzie " + role, () => {
  const a = "Kurier przekazał\n" + recipient + " teczkę.";
  const b = role + (role.endsWith("ka") ? " przekazała" : " przekazał") + " kurierowi teczkę.";
  assert.deepEqual(ids(a,b), ["ROLE"]);
  assert.deepEqual(ids(a,a.replace("\n"," ")), []);
  assert.deepEqual(ids("Przekazano "+recipient+" teczkę.",a), ["NADAWCA"]);
});
for (const noun of ["dokument", "fragment", "eksperyment"])
  test("końcówka nie wystarcza do ustalenia roli " + noun, () => {
    const a = "Kurier przekazał\n" + noun + " komisji.", whole = a.replace("\n"," ");
    // Rolę wyznacza odczyt całego zdania, tak samo jak bez złamania wiersza.
    assert.equal(audit(a,a).coverage.paired,audit(whole,whole).coverage.paired);
    assert.deepEqual(ids(a,whole),[]);
    const swapped = "Kurier przekazał komisję " + noun + "owi.";
    assert.deepEqual(ids(a,swapped),ids(whole,swapped));
  });

// „Poza” w znaczeniu „z wyjątkiem”: usunięcie, dodanie i zmiana treści wyjątku.
for (const [a, b, want] of [
  ["Zwrot obejmuje wszystko poza butami.", "Zwrot obejmuje wszystko.", ["WARUNEK"]],
  ["Biuro działa codziennie poza niedzielami.", "Biuro działa codziennie.", ["WARUNEK"]],
  ["Zwrot obejmuje wszystko.", "Zwrot obejmuje wszystko poza butami.", ["WARUNEK"]],
  ["Zwracamy wszystko poza tym, co klient zużył.", "Zwracamy wszystko.", ["WARUNEK"]],
  ["Zwracamy wszystko poza tym, co klient zużył.", "Zwracamy wszystko poza tym, co klient kupił.", ["WYJATEK"]],
  ["Zwracamy wszystko z wyjątkiem tego, co klient zużył.", "Zwracamy wszystko z wyjątkiem tego, co klient kupił.", ["WYJATEK"]],
  ["Zwrot obejmuje wszystko z wyjątkiem umowy.", "Zwrot obejmuje wszystko z wyjątkiem umów.", ["WYJATEK"]],
  ["Rabat obejmuje wszystko poza przeceną.", "Rabat obejmuje wszystko.", ["WARUNEK"]],
]) test("wyjątek z „poza” albo zdaniem względnym: " + b, () => assert.deepEqual(ids(a, b), want));

for (const [a, b] of [
  ["Zwrot obejmuje wszystko poza butami.", "Zwrot obejmuje wszystko z wyjątkiem butów."],
  ["Rabat obejmuje wszystko poza alkoholem.", "Rabat obejmuje wszystko oprócz alkoholu."],
  ["Rabat obejmuje wszystko z wyłączeniem bielizny.", "Rabat obejmuje wszystko poza bielizną."],
  ["Zwracamy wszystko poza tym, co klient zużył.", "Zwracamy wszystko z wyjątkiem tego, co klient zużył."],
  ["Poza tym zwrot obejmuje kurtki.", "Zwrot obejmuje kurtki."],
  ["Poza tym klient może zwrócić towar.", "Ponadto klient może zwrócić towar."],
  ["Spotkanie odbędzie się poza siedzibą firmy, w hotelu.", "Spotkanie odbędzie się w hotelu, poza siedzibą firmy."],
  ["Dane wysyłamy poza Unię.", "Dane wysyłamy poza Unię Europejską."],
  ["Nie wychodź poza to.", "Nie wychodź poza ten zakres."],
]) test("ten sam wyjątek z „poza” w innym brzmieniu: " + b, () => {
  assert.deepEqual(ids(a, b), []);
  assert.deepEqual(ids(b, a), []);
});

// Zdanie względne przeszło razem z wyrazem, który określa: jego sygnały nie mówią o szyku.
for (const [a, b, want] of [
  ["Nie udostępniamy danych podmiotom, które działają poza UE.", "Podmiotom, które działają poza UE, danych nie udostępniamy.", []],
  ["Nie udostępniamy danych firmom, które działają z wyjątkiem UE.", "Firmom, które działają z wyjątkiem UE, danych nie udostępniamy.", []],
  ["Nie udostępniamy danych podmiotom, które działają poza UE.", "Podmiotom, które działają poza Polską, danych nie udostępniamy.", ["KOLEJNOSC", "WYJATEK"]],
  ["Nie płacimy firmom, które działają poza UE.", "Płacimy firmom, które nie działają poza UE.", ["PRZECIWIENSTWO"]],
  ["Klient, który nie zapłacił, dostaje 10 zł.", "Klient, który zapłacił, nie dostaje 10 zł.", ["PRZECIWIENSTWO"]],
]) test("zdanie względne przeniesione z wyrazem: " + b, () => assert.deepEqual(ids(a, b), want));
