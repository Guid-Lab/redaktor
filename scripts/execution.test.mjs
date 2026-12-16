import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";

const marks = (x, y) => audit(x, y).changes.filter(c => c.id === "WYKONANIE");
for (const [subject, planned, reported, object] of [
  ["Pomiar", "miał potwierdzić", "potwierdził", "odchylenie"],
  ["Próba", "miała ujawnić", "ujawniła", "nieszczelność"],
  ["Badanie", "miało ustalić", "ustaliło", "datę powstania obrazu"],
  ["Konsultacje", "miały wyjaśnić", "wyjaśniły", "przyczyny sporu"],
  ["Spotkanie", "miało zakończyć", "zakończyło", "konflikt"],
  ["Remont", "miał poprawić", "poprawił", "dostępność budynku"],
  ["Kontrola", "miała wykryć", "wykryła", "błędy"],
  ["Zmiany", "miały skrócić", "skróciły", "kolejki"],
  ["Zapora", "miała ograniczyć", "ograniczyła", "hałas"],
  ["Procedura", "miała chronić", "chroniła", "dane"],
  ["Zaczep", "miał utrzymać", "utrzymał", "półkę"],
  ["Marta", "miała przygotować", "przygotowała", "plan"],
  ["Pracownicy", "mieli odebrać", "odebrali", "paczki"],
  ["Kurier", "miał odebrać", "odebrał", "paczkę"],
]) test("czy tekst potwierdza wykonanie " + subject, () => {
  const phrase = verb => [subject, verb, object].join(" ") + ".";
  const a = phrase(planned), b = phrase(reported);
  for (const [x,y] of [[a,b],[b,a]]) {
    assert.deepEqual(marks(x,y).map(c=>[c.before.frag,c.after.frag]), [[x,y]]);
    assert.match(reportAudit(audit(x,y)), /wykonani|plan|potwierdz/iu);
    for (const m of x.matchAll(/ /gu)) {
      const wrapped = x.slice(0,m.index) + "\n  " + x.slice(m.index+1);
      const [hit,extra] = marks(wrapped.replace("\n","\r\n"),y);
      assert.equal(extra,undefined);
      assert.deepEqual(hit.before,{line:1,column:1,endLine:2,frag:wrapped});
      assert.deepEqual(marks(x,wrapped),[]);
    }
  }
});

for (const [x,y] of [
  ["Kurier miał paczkę.", "Kurier odebrał paczkę."],
  ["Kurier miał odebrać paczkę.", "Kurier odebrał przesyłkę."],
  ["Kurier miał odebrać paczkę.", "Kurier dostarczył paczkę."],
  ["Kurier miał odebrać paczkę.", "Piotr odebrał paczkę."],
  ["Kurier miał odebrać paczkę.", "Kurier odebrał paczkę?"],
  ["Kurier miał nie odebrać paczki.", "Kurier odebrał paczkę."],
  ["Przegląd miał dwa etapy.", "Przegląd obejmował dwa etapy."],
  ["Ola miała podpisać umowę.", "Ola miała zatwierdzić umowę."],
  ["Ola i Ewa miały podpisać umowę.", "Ewa podpisała umowę."],
  ["„Ola miała podpisać umowę”.", "Ola podpisała umowę."],
  ["`Ola miała podpisać umowę.`", "Ola podpisała umowę."],
  ["Jeśli Ola miała podpisać umowę, została.", "Ola podpisała umowę."],
  ["Ola miała podpisać umowę. Ola podpisała umowę.", "Ola podpisała umowę."],
  ["Ola miała podpisać umowę. Ola miała podpisać umowę.", "Ola podpisała umowę."],
  ["Ola miała podpisać umowę. Ewa podpisała umowę.", "Ewa podpisała umowę. Ola miała podpisać umowę."],
]) test("bez utożsamiania różnych zdarzeń " + x + " / " + y, () => {
  assert.deepEqual(marks(x,y),[]);
  assert.deepEqual(marks(y,x),[]);
});

for (const sep of ["\n\n","  \n","\\\n","\n- ","\n1. ","\n> ","\n# ","\n| ","\n\t","\n`"])
  test("granica przy planie " + JSON.stringify(sep), () => {
    assert.deepEqual(marks("Marta miała" + sep + "podpisać umowę.", "Marta podpisała umowę."),[]);
  });

for (const [a,b] of [
  ["Rada miała podjąć decyzję.", "Rada podjęła decyzję."],
  ["Zespół miał znaleźć rozwiązanie.", "Zespół znalazł rozwiązanie."],
  ["Ola miała wyjść rano.", "Ola wyszła rano."],
  ["Pompa miała usunąć wodę.", "Pompa usunęła wodę."],
  ["Pilot miał zamknąć drzwi.", "Pilot zamknął drzwi."],
  ["Uczniowie mieli znaleźć pracę.", "Uczniowie znaleźli pracę."],
  ["Pracownice miały wyjść wieczorem.", "Pracownice wyszły wieczorem."],
  ["Dziecko miało zamknąć drzwi.", "Dziecko zamknęło drzwi."],
  ["Goście mieli podjąć decyzję.", "Goście podjęli decyzję."],
]) test("odmienny temat czasownika " + a, () => {
  assert.equal(marks(a,b).length,1);
  assert.equal(marks(b,a).length,1);
  assert.deepEqual(marks(a,b.replace(/ [^ ]+\.$/u," sprawę.")),[]);
});
for (const [x,y] of [
  ["Rada miała podjąć decyzję.", "Rada podjął decyzję."],
  ["Ola miała wyjść rano.", "Ola wyszedł rano."],
  ["Pilot miał zamknąć drzwi.", "Pilot otworzył drzwi."],
  ["Uczniowie mieli znaleźć pracę.", "Uczniowie znalazły pracę."],
  ["Adam miał podpisać umowę.", "Adam\npodpisał umowę? Potem wrócił."],
  ["Adam miał podpisać umowę.", "Adam\npodpisał umowę, gdy wrócił."],
]) test("niezgodność przy porównaniu " + y, () => assert.deepEqual(marks(x,y),[]));

test("koniec zdania po przełamaniu i dalszy tekst", () => {
  const x = "Adam miał podpisać umowę.";
  const y = "Adam\npodpisał umowę.";
  const [hit] = marks(x, "📜 Początek. " + y + " Druga sprawa.");
  assert.deepEqual(hit.after, {line:1, column:13, endLine:2, frag:y});
});

const orders = (a,b) => audit(a,b).changes.filter(c => c.id === "ZLECENIE");
for (const [task, done, object] of [
  ["wykonanie projektu","wykonano","projekt"],
  ["sporządzenie protokołu","sporządzono","protokół"],
  ["usunięcie usterki","usunięto","usterkę"],
  ["przeprowadzenie kontroli","przeprowadzono","kontrolę"],
  ["opracowanie raportu","opracowano","raport"],
  ["przygotowanie umowy","przygotowano","umowę"],
  ["naprawę dachu","naprawiono","dach"],
  ["odnowienie elewacji","odnowiono","elewację"],
  ["sprawdzenie instalacji","sprawdzono","instalację"],
  ["oczyszczenie kanału","oczyszczono","kanał"],
  ["wysyłkę pism","wysłano","pisma"],
  ["wykonanie pomiarów hałasu","wykonano","pomiary hałasu"],
]) test("zlecenie i wykonanie " + task, () => {
  const x = "Zlecono " + task + ".";
  for (const result of [done + " " + object, object + " " + done]) {
    const y = result[0].toUpperCase() + result.slice(1) + ".";
    for (const [a,b] of [[x,y],[y,x]]) {
      assert.deepEqual(orders(a,b).map(c=>[c.before.frag,c.after.frag]),[[a,b]]);
      for (const m of a.matchAll(/ /gu)) {
        const part = a.slice(0,m.index) + "\n  " + a.slice(m.index+1);
        assert.deepEqual(orders(part,b).map(c=>c.before),[{line:1,column:1,endLine:2,frag:part}]);
        assert.deepEqual(orders(part,a),[]);
      }
    }
  }
});

for (const [a,b] of [
  ["Zlecono opracowanie projektu.", "Opracowano raport."],
  ["Zlecono opracowanie projektu.", "Przygotowano projekt."],
  ["Zlecono opracowanie projektu.", "Zlecono przygotowanie projektu."],
  ["Zlecono opracowanie projektu.", "Opracowano projekt?"],
  ["Zlecono wykonanie pomiarów.", "Wykonano pomiary hałasu."],
  ["Zlecono wykonanie projektu.", "Nie wykonano projektu."],
  ["Zlecono usunięcie usterki.", "Według serwisu usunięto usterkę."],
  ["Zlecono wykonanie projektu.", "Wykonano projekt i raport."],
  ["Zlecono naprawę dachu. Dach naprawiono.", "Naprawiono dach."],
  ["Zlecono naprawę dachu. Zlecono naprawę dachu.", "Naprawiono dach."],
  ["Zlecono naprawę dachu. Odnowiono elewację.", "Odnowiono elewację. Zlecono naprawę dachu."],
  ["„Zlecono naprawę dachu”.", "Naprawiono dach."],
  ["`Zlecono naprawę dachu.`", "Naprawiono dach."],
  ["Zlecono\n\nnaprawę dachu.", "Naprawiono dach."],
  ["Zlecono\n# naprawę dachu.", "Naprawiono dach."],
  ["Zlecono\n| naprawę dachu.", "Naprawiono dach."],
]) test("bez pary zlecenia " + a + " " + b, () => assert.deepEqual(orders(a,b),[]));

for (const [task, result, done] of [
  ["odnowienie elewacji", "Elewacja została odnowiona", "Odnowiono elewację"],
  ["wykonanie pomiarów hałasu", "Pomiary hałasu zostały wykonane", "Wykonano pomiary hałasu"],
  ["oczyszczenie kanału", "Kanał został oczyszczony", "Oczyszczono kanał"],
  ["sporządzenie protokołu", "Protokół został sporządzony", "Sporządzono protokół"],
  ["naprawę dachu", "Dach został naprawiony", "Naprawiono dach"],
  ["sporządzenie raportu", "Raport został sporządzony", "Sporządzono raport"],
  ["wykonanie projektu", "Projekt został wykonany", "Wykonano projekt"],
  ["usunięcie usterki", "Usterka została usunięta", "Usunięto usterkę"],
  ["przygotowanie umowy", "Umowa została przygotowana", "Przygotowano umowę"],
  ["opracowanie regulaminu", "Regulamin został opracowany", "Opracowano regulamin"],
  ["przygotowanie projektu", "Projekt został przygotowany", "Przygotowano projekt"],
  ["sporządzenie opinii", "Opinia została sporządzona", "Sporządzono opinię"],
  ["odnowienie dachu", "Dach został odnowiony", "Odnowiono dach"],
  ["sprawdzenie adresu", "Adres został sprawdzony", "Sprawdzono adres"],
  ["usunięcie kodu", "Kod został usunięty", "Usunięto kod"],
  ["wykonanie badań", "Badania zostały wykonane", "Wykonano badania"],
  ["aktualizację mapy", "Mapa została zaktualizowana", "Zaktualizowano mapę"],
  ["wysyłkę materiałów", "Materiały zostały wysłane", "Wysłano materiały"],
  ["oczyszczenie elewacji", "Elewacja została oczyszczona", "Oczyszczono elewację"],
  ["naprawę instalacji", "Instalacja została naprawiona", "Naprawiono instalację"],
  ["przeprowadzenie kontroli", "Kontrola została przeprowadzona", "Przeprowadzono kontrolę"],
]) {
  const x = "Zlecono " + task + ".", y = result + ".", z = done + ".";
  test("wynik w stronie biernej " + task, () => {
    for (const suffix of ["", " Zlecenie odwołano.", "\nAnulowano zlecenie."]) {
      assert.deepEqual(orders(x + suffix,y).map(c=>[c.before.frag,c.after.frag]),[[x,y]]);
      assert.deepEqual(orders(y,x + suffix).map(c=>[c.before.frag,c.after.frag]),[[y,x]]);
    }
    for (const match of y.matchAll(/ /gu)) {
      const wrapped = y.slice(0,match.index) + "\n  " + y.slice(match.index+1);
      assert.deepEqual(orders(x,wrapped).map(c=>c.after),[{line:1,column:1,endLine:2,frag:wrapped}]);
    }
  });
  test("zachowany wynik " + task, () => {
    for (const evidence of [y, z, "Potwierdzono, że " + z.toLowerCase(), "Potwierdzono, że " + y.toLowerCase()]) {
      for (const output of [y,z]) {
        assert.deepEqual(orders(x + " " + evidence,output),[]);
        assert.deepEqual(orders(output,x + " " + evidence),[]);
      }
    }
    for (const prefix of ["Przypuszczano, że ", "Nie potwierdzono, że ", "Zaprzeczono, że "])
      assert.equal(orders(x + " " + prefix + z.toLowerCase(),z).length,1);
  });
}

for (const [a,b] of [
  ["Zlecono naprawę dachu.", "Dach został odnowiony."],
  ["Zlecono odnowienie elewacji.", "Dach został odnowiony."],
  ["Zlecono odnowienie dachu.", "Czy dach został odnowiony?"],
  ["Zlecono odnowienie dachu.", "Dach został odnowiony?"],
  ["Zlecono odnowienie dachu.", "Dach nie został odnowiony."],
  ["Zlecono odnowienie dachu.", "Według firmy dach został odnowiony."],
  ["Zlecono odnowienie dachu.", "Dach został częściowo odnowiony."],
  ["Zlecono odnowienie dachu.", "Dach został\n\nodnowiony."],
  ["Zlecono odnowienie dachu.", "„Dach został odnowiony.”"],
  ["Zlecono odnowienie dachu.", "Przykład. Dach został odnowiony."],
  ["Zlecono odnowienie dachu. Ekipa odnowiła dach.", "Dach został odnowiony."],
  ["Zlecono odnowienie dachu. Zlecenie odwołano. Ekipa odnowiła dach.", "Dach został odnowiony."],
  ["Zlecono odnowienie dachu. Wykonawca podał, że odnowił dach.", "Dach został odnowiony."],
]) test("ograniczenie strony biernej " + a + " " + b, () => assert.deepEqual(orders(a,b),[]));

for (const [task,done,passive] of [
  ["naprawy dachu","Naprawiono dach","Dach został naprawiony"],
  ["odnowienia elewacji","Odnowiono elewację","Elewacja została odnowiona"],
  ["wykonania pomiarów hałasu","Wykonano pomiary hałasu","Pomiary hałasu zostały wykonane"],
  ["aktualizacji mapy","Zaktualizowano mapę","Mapa została zaktualizowana"],
  ["przeprowadzenia kontroli","Przeprowadzono kontrolę","Kontrola została przeprowadzona"],
  ["oczyszczenia kanału","Oczyszczono kanał","Kanał został oczyszczony"],
  ["naprawy instalacji","Naprawiono instalację","Instalacja została naprawiona"],
  ["wysyłki materiałów","Wysłano materiały","Materiały zostały wysłane"],
]) {
  for (const prefix of ["Zatwierdzono plan", "Przyjęto harmonogram", "Przyjęto wniosek o zatwierdzenie planu"]) {
    const x = prefix + " " + task + ".";
    test("dokument i wykonanie " + x, () => {
      for (const y of [done+".",passive+"."]) {
        for (const [a,b] of [[x,y],[y,x]]) {
          assert.deepEqual(marks(a,b).map(c=>[c.before.frag,c.after.frag]),[[a,b]]);
          for (const match of a.matchAll(/ /gu)) {
            const wrapped = a.slice(0,match.index) + "\n  " + a.slice(match.index+1);
            assert.deepEqual(marks(wrapped,b).map(c=>c.before),[{line:1,column:1,endLine:2,frag:wrapped}]);
          }
        }
        assert.deepEqual(marks(x+" "+done+".",y),[]);
        assert.deepEqual(marks(x+" Prace zakończono.",y),[]);
        assert.deepEqual(marks(x,x+" "+y),[]);
      }
    });
  }
}
for (const y of [
  "Zlecono naprawę dachu.", "Naprawiono instalację.", "Odnowiono dach.",
  "Naprawiono dach?", "Nie naprawiono dachu.", "Naprawiono dach i elewację.",
  "Naprawiono dach szkoły.", "Zatwierdzono naprawę dachu.", "Naprawiono już dach.",
  "Przyjęto harmonogram naprawy dachu.", "„Naprawiono dach.”", "`Naprawiono dach.`",
  "Naprawiono\n\ndach.", "Naprawiono  \ndach.", "Naprawiono\n- dach.",
]) test("brak porównywalnego potwierdzenia po planie " + y, () => {
  const x = "Zatwierdzono plan naprawy dachu.";
  assert.deepEqual(marks(x,y),[]);
  assert.deepEqual(marks(y,x),[]);
  assert.deepEqual(orders(x,y),[]);
});

test("plan i wykonanie przy zmianie szyku oraz odstępach", () => {
  const x = "Zatwierdzono\u00a0plan naprawy dachu.";
  const y = "Dach naprawiono.";
  assert.deepEqual(marks(x,y).map(c=>c.before.frag),[x]);
  assert.match(reportAudit(audit(x,y)),/plan/u);
});

for (const x of [
  "Zatwierdzono kosztorys naprawy dachu.", "Odrzucono plan naprawy dachu.",
  "Zatwierdzono plan naprawy dachu szkoły.", "Zatwierdzono plan naprawy dachu i elewacji.",
  "Zatwierdzono plan naprawy dachu. Odwołano zlecenie.", "Zatwierdzono plan naprawy dachu?",
  "Zatwierdzono plan naprawy dachu. Potwierdzono, że dach został naprawiony.",
  "Zatwierdzono plan naprawy dachu. Zlecono naprawę dachu.",
  "Zatwierdzono plan\n\nnaprawy dachu.", "Zatwierdzono plan\n# naprawy dachu.",
]) test("niejednoznaczny zakres dokumentu " + x, () => {
  assert.deepEqual(marks(x,"Dach został naprawiony."),[]);
  assert.deepEqual(marks("Naprawiono dach.",x),[]);
});

const deadlines = (a,b) => audit(a,b).changes.filter(c => c.id === "TERMIN-ETAPU");
for (const [early,late] of [
  ["12 maja","17 maja"], ["Wczoraj","Dziś"], ["W środę","W piątek"], ["O 8:00","O 14:15"],
]) for (const [plan,moved,done,passive] of [
  ["zatwierdzono plan oczyszczenia kanału","Plan oczyszczenia kanału zatwierdzono","oczyszczono kanał","Kanał został oczyszczony"],
  ["przyjęto harmonogram naprawy instalacji","Harmonogram naprawy instalacji przyjęto","naprawiono instalację","Instalację naprawiono"],
  ["zlecono sporządzenie protokołu","Zlecono sporządzenie protokołu","sporządzono protokół","Protokół został sporządzony"],
]) test("termin przypisany do czynności " + early + " " + plan, () => {
  const x = early+" "+plan+".", y = late+" "+done+".";
  const a = x+" "+y;
  const b = passive+" "+early.toLowerCase()+".\r\n"+moved+" "+late.toLowerCase()+".";
  const changes = deadlines(a,b);
  assert.deepEqual(changes.map(c=>[c.before.frag,c.after.line]),[[x,2],[y,1]]);
  assert.equal(changes[1].before.column,x.length+2);
  assert.equal(deadlines(b,a).length,2);
  assert.match(reportAudit(audit(a,b)),/termin.*etapu/iu);
  assert.deepEqual(audit(a,y+" "+x).changes,[]);
  assert.deepEqual(audit(a,passive+" "+late.toLowerCase()+". "+moved+" "+early.toLowerCase()+".").changes,[]);
  assert.deepEqual(deadlines(a,early+" "+done+". "+late+" "+plan+".").length,2);
  assert.equal(deadlines(a,x+" "+early+" "+done+".").length,1);
});

for (const altered of [
  "naprawiono dach szkoły", "naprawiono ją", "naprawiono instalację", "naprawiono dach i komin",
  "nie naprawiono dachu", "potwierdzono, że naprawiono dach", "naprawiono dach?",
  "naprawiono dach. Odrzucono plan", "naprawiono\n\ndach", "naprawiono  \ndach",
  "„naprawiono dach”", "`naprawiono dach`", "naprawiono dach o 12:00", "odnowiono dach",
  "zatwierdzono plan naprawy dachu",
]) test("nie przypisuj terminu do niepewnego etapu " + altered, () => {
  const a = "Wczoraj zatwierdzono plan naprawy dachu. Dziś naprawiono dach.";
  const b = "Wczoraj "+altered+". Dziś zatwierdzono plan naprawy dachu.";
  assert.deepEqual(deadlines(a,b),[]);
  assert.deepEqual(deadlines(b,a),[]);
});

test("przeniesienie godziny przy dwóch etapach", () => {
  const x = "O godz. 8.15 zlecono naprawę dachu. O godzinie 9.40 naprawiono dach.";
  const y = "Dach naprawiono o 08:15. Zlecono naprawę dachu o godz.\n 9.40.";
  assert.deepEqual(deadlines(x,y).map(c=>c.after.endLine),[2,undefined]);
  assert.deepEqual(audit(x,"Dach naprawiono o 09:40. Zlecono naprawę dachu o\n 8.15.").changes,[]);
});
