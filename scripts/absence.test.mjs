import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const changes = (a, b) => audit(a, b).changes;

// Ten sam brak nazwany rzeczownikiem albo przeczeniem.
const same = [
  ["W przypadku braku odpowiedzi zadzwoń.", "Jeśli nie odpowiemy, zadzwoń."],
  ["W razie braku miejsc wpiszemy Cię na listę.", "Jeśli zabraknie miejsc, wpiszemy Cię na listę."],
  ["Należy wyłączyć komputer.", "Wyłącz komputer."],
  ["Należy zamknąć okno.", "Zamknij okno."],
  ["Nie wolno otwierać okna.", "Nie otwieraj okna."],
  ["Należy wpłacić kaucję i odebrać klucze.", "Wpłać kaucję i odbierz klucze."],
  ["W przypadku braku miejsc lista zostaje zamknięta.", "Jeśli brakuje miejsc, zamykamy listę."],
  ["Z powodu braku środków projekt wstrzymano.", "Projekt wstrzymano, bo zabrakło środków."],
  ["Z powodu braku środków projekt wstrzymano.", "Projekt wstrzymano, bo nie było środków."],
  ["Z uwagi na brak środków projekt wstrzymano.", "Z powodu braku środków projekt wstrzymano."],
  ["W związku z brakiem uwag protokół przyjęto.", "Nie zgłoszono uwag, więc protokół przyjęto."],
  ["Mimo braku zgody rozpoczęto budowę.", "Budowę rozpoczęto bez zgody."],
  ["Pomimo braku zgody rozpoczęto budowę.", "Budowę rozpoczęto, mimo że nie było zgody."],
  ["W przypadku braku miejsc prosimy dzwonić.", "Gdy nie ma miejsc, prosimy dzwonić."],
  ["W razie braku prądu użyj latarki.", "Gdy nie ma prądu, użyj latarki."],
  ["W budynku brakuje windy.", "W budynku nie ma windy."],
  ["Brakuje podpisu.", "Nie ma podpisu."],
  ["Brakuje podpisu.", "Brak podpisu."],
  ["We wniosku brakuje podpisu.", "Wniosek nie ma podpisu."],
  ["Stwierdzono brak podpisu.", "Stwierdzono, że brakuje podpisu."],
  ["Zabrakło czasu na pytania.", "Nie starczyło czasu na pytania."],
  ["W przypadku braku uwag uznamy projekt za przyjęty.", "Jeśli nie zgłosisz uwag, uznamy projekt za przyjęty."],
  ["W sytuacji braku odpowiedzi ponów zgłoszenie.", "Jeśli nie dostaniesz odpowiedzi, ponów zgłoszenie."],
  ["Przy braku objawów leczenie nie jest potrzebne.", "Jeśli nie ma objawów, leczenie nie jest potrzebne."],
  ["Organ wezwał do usunięcia braku formalnego.", "Organ wezwał do uzupełnienia braku formalnego."],
];

// Brak znika, pojawia się albo dotyczy czegoś innego.
const other = [
  ["W przypadku braku wpłaty umowa wygasa.", "Jeśli wpłacisz pieniądze, umowa wygasa."],
  ["W przypadku braku wpłaty umowa wygasa.", "W przypadku wpłaty umowa wygasa."],
  ["W razie braku wpłaty umowa wygasa.", "W razie wpłaty umowa wygasa."],
  ["Brak wpłaty skutkuje wygaśnięciem umowy.", "Wpłata skutkuje wygaśnięciem umowy."],
  ["Przy braku wpłaty umowa wygasa.", "Po wpłacie umowa wygasa."],
  ["Umowa wygasa, gdy brakuje wpłaty.", "Umowa wygasa, gdy jest wpłata."],
  ["Wobec braku zgody wniosek odrzucono.", "Wobec zgody wniosek odrzucono."],
  ["W przypadku braku odpowiedzi zadzwoń.", "W przypadku odpowiedzi zadzwoń."],
  ["W przypadku braku odpowiedzi zadzwoń.", "Jeśli odpowiemy, zadzwoń."],
  ["Z powodu braku prądu zamknięto biuro.", "Z powodu prądu zamknięto biuro."],
  ["Brak uwag oznacza akceptację.", "Uwagi oznaczają akceptację."],
  ["Należy włączyć alarm.", "Wyłącz alarm."],
  ["Należy zamknąć okno.", "Otwórz okno."],
  ["Należy zmniejszyć dawkę.", "Zwiększ dawkę."],
  ["Należy wpłacić 100 zł.", "Wypłać 100 zł."],
  ["Należy odłączyć kabel.", "Podłącz kabel."],
  ["Nie wolno otwierać okna.", "Nie zamykaj okna."],
  ["Nie wolno wchodzić.", "Nie wychodź."],
  ["Z powodu braku środków projekt wstrzymano.", "Z powodu środków projekt wstrzymano."],
  ["Mimo braku zgody rozpoczęto budowę.", "Mimo zgody rozpoczęto budowę."],
  ["W budynku brakuje windy.", "W budynku jest winda."],
  ["Zabrakło czasu na pytania.", "Starczyło czasu na pytania."],
  ["W związku z brakiem uwag protokół przyjęto.", "W związku z uwagami protokół przyjęto."],
  ["Pod warunkiem braku sprzeciwu umowa wchodzi w życie.", "Pod warunkiem sprzeciwu umowa wchodzi w życie."],
  ["Przy braku objawów leczenie nie jest potrzebne.", "Przy objawach leczenie nie jest potrzebne."],
  ["Oświadczam o braku zaległości podatkowych.", "Oświadczam o zaległościach podatkowych."],
  ["Zaświadczenie o braku przeciwwskazań.", "Zaświadczenie o przeciwwskazaniach."],
  ["Informacja o braku zgody zostanie przekazana stronie.", "Informacja o zgodzie zostanie przekazana stronie."],
];

for (const [a, b] of same) test("ten sam sens: " + a + " / " + b, () => {
  assert.deepEqual(changes(a, b), []);
  assert.deepEqual(changes(b, a), []);
});
for (const [a, b] of other) test("inny sens: " + a + " / " + b, () => {
  assert.notEqual(changes(a, b).length, 0);
  assert.notEqual(changes(b, a).length, 0);
});

test("odmienione „brak” liczy się jak przeczenie", () => {
  const r = changes("W przypadku braku wpłaty umowa wygasa.", "W przypadku wpłaty umowa wygasa.");
  assert.deepEqual(r.map(x => x.id), ["NEGACJA"]);
});
test("ten sam brak trafia do możliwych parafraz", () => {
  const r = audit("Z powodu braku środków projekt wstrzymano.", "Projekt wstrzymano, bo nie było środków.");
  assert.deepEqual(r.changes, []);
  assert.ok(r.paraphrases.some(x => x.id === "NEGACJA"));
});
