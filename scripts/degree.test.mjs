import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const run = (x, y) => audit(x, y).changes;

// Dopisany, usunięty albo zmieniony stopień cechy lub czynności.
for (const [a, b] of [
  ["Remont jest prawie skończony.", "Remont jest skończony."],
  ["Remont jest skończony.", "Remont jest prawie skończony."],
  ["Pacjent prawie wyzdrowiał.", "Pacjent wyzdrowiał."],
  ["Omal nie spadł z drabiny.", "Spadł z drabiny."],
  ["O mało nie doszło do wypadku.", "Doszło do wypadku."],
  ["Mało brakowało, a doszłoby do pożaru.", "Doszło do pożaru."],
  ["Zbiornik jest niemal pusty.", "Zbiornik jest pusty."],
  ["Zbiornik jest niemal pusty.", "Zbiornik jest zupełnie pusty."],
  ["Sala była prawie pełna.", "Sala była pełna."],
  ["Mamy prawie identyczne wyniki.", "Mamy identyczne wyniki."],
  ["Ryzyko jest prawie zerowe.", "Ryzyko jest zerowe."],
  ["Pracownik prawie nie zna angielskiego.", "Pracownik nie zna angielskiego."],
  ["W magazynie prawie nie ma towaru.", "W magazynie nie ma towaru."],
  ["Mieszkanie jest praktycznie gotowe.", "Mieszkanie jest gotowe."],
  ["Dokument jest w zasadzie gotowy.", "Dokument jest gotowy."],
  ["Szkody naprawiono tylko częściowo.", "Szkody naprawiono."],
  ["Szkody naprawiono częściowo.", "Szkody naprawiono w całości."],
  ["Szkody naprawiono całkowicie.", "Szkody naprawiono częściowo."],
  ["Droga jest częściowo zamknięta.", "Droga jest zamknięta."],
  ["Droga jest zamknięta.", "Droga jest częściowo zamknięta."],
  ["Droga jest częściowo zamknięta.", "Droga jest całkowicie zamknięta."],
  ["Prawie wygraliśmy mecz.", "Wygraliśmy mecz."],
  ["Leczenie niemal się udało.", "Leczenie się udało."],
  ["Stacja jest ledwo słyszalna.", "Stacja jest słyszalna."],
  ["Dom jest prawie skończony.", "Dom jest skończony w 90%."],
  ["Koszty częściowo pokrywa gmina.", "Koszty pokrywa gmina."],
  ["Gmina pokrywa koszty.", "Gmina częściowo pokrywa koszty."],
  ["Koszty w całości pokrywa gmina.", "Koszty częściowo pokrywa gmina."],
  ["Wniosek uwzględniono częściowo.", "Wniosek uwzględniono."],
  ["Wniosek uwzględniono częściowo.", "Wniosek uwzględniono w całości."],
  ["Sąd oddalił powództwo częściowo.", "Sąd oddalił powództwo."],
  ["Pacjent prawie odzyskał wzrok.", "Pacjent odzyskał wzrok."],
  ["Zbiornik jest prawie pusty, a pompa działa.", "Zbiornik jest pusty, a pompa działa."],
  ["Zbiornik jest pusty.", "Zbiornik jest niemal pusty."],
  ["W prawie pustym pokoju stało krzesło.", "W pustym pokoju stało krzesło."],
  ["Omal nie zginął w wypadku.", "Zginął w wypadku."],
  ["O mało nie zginął w wypadku.", "Zginął w wypadku."],
  ["Prawie nikt nie przyszedł.", "Nikt nie przyszedł."],
  ["W zasadzie nie ma kolejek.", "Nie ma kolejek."],
  ["Ledwo słychać muzykę.", "Słychać muzykę."],
  ["Prace są prawie ukończone, a odbiór trwa.", "Prace są ukończone, a odbiór trwa."],
  ["Wyniki były prawie identyczne w obu grupach.", "Wyniki były identyczne w obu grupach."],
  ["Urząd prawie zakończył kontrolę.", "Urząd zakończył kontrolę."],
  ["Most nie jest w pełni sprawny.", "Most jest w pełni sprawny."],
  ["Most nie jest w pełni sprawny.", "Most jest sprawny."],
  ["Most jest nie w pełni sprawny.", "Most jest sprawny."],
  ["Most nie jest w pełni sprawny.", "Most nie jest sprawny."],
  ["Lek jest całkowicie bezpieczny.", "Lek jest prawie bezpieczny."],
  ["Lek jest praktycznie nieszkodliwy.", "Lek jest nieszkodliwy."],
  ["Praktycznie każdy dzień był deszczowy.", "Każdy dzień był deszczowy."],
  ["W zasadzie wszyscy się zgodzili.", "Wszyscy się zgodzili."],
  ["Prawie wszystko jest gotowe.", "Wszystko jest gotowe."],
  ["Wszystko prawie gotowe.", "Wszystko gotowe."],
]) test(`sygnał: ${a} → ${b}`, () => {
  assert.ok(run(a, b).length > 0);
  assert.ok(run(b, a).length > 0);
});

// Ten sam stopień innymi słowami albo zwrot, który nie jest stopniem.
for (const [a, b] of [
  ["Remont jest prawie skończony.", "Remont jest niemal skończony."],
  ["Remont jest prawie skończony.", "Remont dobiega końca."],
  ["Zbiornik jest prawie pusty.", "Zbiornik jest prawie zupełnie pusty."],
  ["Droga jest częściowo zamknięta.", "Część drogi jest zamknięta."],
  ["Droga jest całkowicie zamknięta.", "Droga jest zamknięta."],
  ["Szkody naprawiono całkowicie.", "Szkody naprawiono w całości."],
  ["Pacjent niemal wyzdrowiał.", "Pacjent prawie wyzdrowiał."],
  ["Prawie skończyliśmy remont.", "Remont prawie skończyliśmy."],
  ["Remont jest prawie skończony, a biuro działa.", "Biuro działa, a remont jest prawie skończony."],
  ["Omal nie spadł z drabiny.", "Prawie spadł z drabiny."],
  ["O mało nie doszło do wypadku.", "Omal nie doszło do wypadku."],
  ["Prawie wygraliśmy mecz.", "Mecz prawie wygraliśmy."],
  ["Praktycznie nie ma kolejek.", "Prawie nie ma kolejek."],
  ["W prawie pracy obowiązuje ta zasada.", "Ta zasada obowiązuje w prawie pracy."],
  ["Poucz stronę o prawie odmowy.", "Pouczenie strony obejmuje prawo odmowy."],
  ["Pacjent został poinformowany o prawie do odmowy.", "Pacjenta poinformowano o prawie do odmowy."],
  ["W polskim prawie karnym nie ma takiej kary.", "Polskie prawo karne nie zna takiej kary."],
  ["Uczniowie sprawdzili to praktycznie.", "Uczniowie sprawdzili to w praktyce."],
  ["Metodę praktycznie zastosowano w szpitalu.", "Metodę zastosowano w szpitalu."],
  ["Dom jest prawie gotowy.", "Dom jest niemal gotowy."],
  ["Dom jest prawie gotowy.", "Dom jest już prawie gotowy."],
  ["Dom jest prawie gotowy.", "Prawie gotowy dom."],
  ["Dom jest prawie skończony.", "Budowa domu dobiega końca."],
  ["Dom jest prawie skończony.", "Dom jest bliski ukończenia."],
  ["Dom jest prawie skończony.", "Dom nie jest jeszcze całkiem skończony."],
  ["Sala jest całkowicie pusta.", "Sala jest pusta."],
  ["Sala jest całkowicie pusta.", "Sala jest zupełnie pusta."],
  ["Praca jest wykonana w całości.", "Praca jest wykonana."],
  ["Ulica jest częściowo zamknięta.", "Ulica jest zamknięta częściowo."],
  ["Ulica jest częściowo zamknięta.", "Część ulicy jest zamknięta."],
  ["Ulica jest częściowo zamknięta.", "Zamknięto część ulicy."],
  ["Koszty częściowo pokrywa gmina.", "Gmina pokrywa część kosztów."],
  ["Gmina częściowo pokryje koszty.", "Koszty częściowo pokryje gmina."],
  ["O mały włos nie zginął w wypadku.", "Omal nie zginął w wypadku."],
  ["Omal nie zginął w wypadku.", "Prawie zginął w wypadku."],
  ["Prawie nie ma kolejek.", "Praktycznie nie ma kolejek."],
  ["Praktycznie nikt nie przyszedł.", "Prawie nikt nie przyszedł."],
  ["Ledwo słychać muzykę.", "Muzykę ledwo słychać."],
  ["Nabór trwa do końca maja.", "Nabór trwa do końca maja włącznie."],
  ["Urząd zakończył kontrolę.", "Urząd całkowicie zakończył kontrolę."],
  ["Szkoła jest prawie nowa.", "Szkoła jest niemalże nowa."],
  ["Most jest nie w pełni sprawny.", "Most jest częściowo sprawny."],
  ["Most nie jest w pełni sprawny.", "Most jest częściowo sprawny."],
  ["Praktycznie każdy dzień był deszczowy.", "Prawie każdy dzień był deszczowy."],
  ["Dostaliśmy prawie 500 zł zwrotu.", "Dostaliśmy niemal 500 zł zwrotu."],
  ["Wszystko prawie gotowe.", "Prawie wszystko gotowe."],
]) test(`bez sygnału: ${a} → ${b}`, () => {
  assert.deepEqual(run(a, b), []);
  assert.deepEqual(run(b, a), []);
});

test("stopień ma własne sygnały i miejsce w tekście", () => {
  const [almost] = run("Dom stoi.\nDokument jest prawie gotowy.", "Dom stoi.\nDokument jest gotowy.");
  assert.equal(almost.id, "GRANICA");
  assert.equal(almost.before.line, 2);
  assert.equal(almost.before.frag, "prawie");
  const [part] = run("Droga jest częściowo zamknięta.", "Droga jest zamknięta.");
  assert.equal(part.id, "ZAKRES");
  assert.equal(part.before.frag, "częściowo");
});
