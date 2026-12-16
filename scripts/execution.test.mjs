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
