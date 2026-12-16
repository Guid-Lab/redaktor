import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { approximations } from "./approx.mjs";

const ids = (a, b) => audit(a, b).changes.map(c => c.id);
const differs = (id, a, b) => test("przybliżenie: " + a + " → " + b, () => {
  assert.ok(ids(a, b).includes(id), ids(a, b).join() || "brak sygnału");
  assert.ok(ids(b, a).includes(id), ids(b, a).join() || "brak sygnału");
});
const same = (a, b) => test("bez zmiany: " + a + " → " + b, () => {
  assert.deepEqual(ids(a, b), []);
  assert.deepEqual(ids(b, a), []);
});

for (const [a, b] of [
  ["Koszt to prawie 500 zł.", "Koszt to 500 zł."],
  ["Koszt to niemal 500 zł.", "Koszt to ponad 500 zł."],
  ["Czekał niespełna 3 lata.", "Czekał 3 lata."],
  ["Czekał bez mała pięć godzin.", "Czekał pięć godzin."],
  ["Czekał 5 godzin bez mała.", "Czekał 5 godzin."],
  ["Bilet kosztuje niecałe 30 zł.", "Bilet kosztuje ponad 30 zł."],
  ["Zgłosiło się blisko 30 osób.", "Zgłosiło się 30 osób."],
  ["Nagroda wyniosła przeszło 2 tys. zł.", "Nagroda wyniosła prawie 2 tys. zł."],
  ["Czekał z górą 5 lat.", "Czekał 5 lat."],
  ["W przybliżeniu koszt to 500 zł.", "Koszt to 500 zł."],
  ["Minęło mniej więcej 5 dni.", "Minęło 5 dni."],
  ["Sprzedano ok 300 biletów.", "Sprzedano 300 biletów."],
  ["Lokal ma jakieś 50 m2.", "Lokal ma 50 m2."],
  ["Obrót rzędu 5 mln zł wymaga audytu.", "Obrót 5 mln zł wymaga audytu."],
  ["Dostawa trwa nawet 10 dni.", "Dostawa trwa 10 dni."],
  ["Prawie wszyscy pracownicy głosowali.", "Wszyscy pracownicy głosowali."],
  ["Każdy prawie wniosek odrzucono.", "Każdy wniosek odrzucono."],
  ["Zdarza się to prawie codziennie.", "Zdarza się to codziennie."],
  ["Przed niecałym rokiem firma upadła.", "Przed rokiem firma upadła."],
  ["- **prawie 50 zł** za wpis", "- **50 zł** za wpis"],
  ["| Opłata | prawie 50 zł |\n|---|---|\n| Wpis | 10 zł |", "| Opłata | 50 zł |\n|---|---|\n| Wpis | 10 zł |"],
  ["Na rozpatrzenie wniosku czekaliśmy prawie\n5 miesięcy i nikt nie odpowiedział.", "Na rozpatrzenie wniosku czekaliśmy\n5 miesięcy i nikt nie odpowiedział."],
]) differs("GRANICA", a, b);

for (const [a, b] of [
  ["Zgłosiło się zaledwie 5 osób.", "Zgłosiło się 5 osób."],
  ["Zarabia ledwie 4000 zł.", "Zarabia 4000 zł."],
  ["Było nas raptem troje.", "Było nas troje."],
  ["Zapłacisz dopiero po 5 dniach.", "Zapłacisz po 5 dniach."],
  ["Umowa obowiązuje dopiero od 1 stycznia 2027 r.", "Umowa obowiązuje od 1 stycznia 2027 r."],
  ["Wyniki poznamy dopiero w piątek.", "Wyniki poznamy w piątek."],
  ["Sklep zamykają dopiero o 22:00.", "Sklep zamykają o 22:00."],
]) differs("WARUNEK", a, b);

differs("KOLEJNOSC", "Dopiero po 5 dniach zapłacisz 100 zł.", "Po 5 dniach zapłacisz dopiero 100 zł.");
differs("KOLEJNOSC", "Prawie 5 osób zapłaciło 100 zł.", "5 osób zapłaciło prawie 100 zł.");

for (const [a, b] of [
  ["Koszt to prawie 500 zł.", "Koszt to niemal 500 zł."],
  ["Zgłosiło się blisko 30 osób.", "Zgłosiło się niespełna 30 osób."],
  ["Zgłosiło się przeszło 30 osób.", "Zgłosiło się ponad 30 osób."],
  ["Koszt to powyżej 500 zł.", "Koszt to więcej niż 500 zł."],
  ["Circa 40 osób czeka.", "Około 40 osób czeka."],
  ["Minęło mniej więcej 5 dni.", "Minęło około 5 dni."],
  ["Minęło zaledwie 5 dni.", "Minęło raptem 5 dni."],
  ["Minęło zaledwie 5 dni.", "Minęło tylko 5 dni."],
  ["Zgłosiło się prawie 30 osób.", "Prawie 30 osób się zgłosiło."],
  ["Dopiero w piątek poznamy wyniki.", "Wyniki poznamy dopiero w piątek."],
  ["Czekał 5 godzin bez mała.", "Czekał bez mała 5 godzin."],
  ["Koszt to 500 zł w przybliżeniu.", "W przybliżeniu koszt to 500 zł."],
  ["Do każdego prawie wniosku brakuje załącznika.", "Prawie do każdego wniosku brakuje załącznika."],
  ["Przed prawie rokiem firma upadła.", "Prawie rok temu firma upadła."],
  ["Przed niecałymi 5 laty firma upadła.", "Niecałe 5 lat temu firma upadła."],
]) same(a, b);

// Te same słowa w innym znaczeniu niż przybliżenie.
for (const text of [
  "Kupił koło ratunkowe za 200 zł.", "Kupił koło 26-calowe.", "Kupił koło 28 cali.",
  "Mieszka blisko 2 szkół.", "Szkolenie przeszło 30 osób.", "Wygrali z rzędu 5 meczów.",
  "Sprawdzone, OK 3 razy.", "Zadanie jest prawie gotowe.", "Dopiero wrócił.",
  "Nawet jeśli przyjdzie 5 osób, zaczniemy.", "Ten rząd upadł po 2 latach.",
]) test("inne znaczenie: " + text, () => assert.deepEqual(approximations(text), []));

test("bez mała nie jest przeczeniem", () => {
  assert.deepEqual(ids("Czekał bez mała 5 godzin.", "Czekał prawie 5 godzin."), []);
  assert.ok(ids("Umowa bez małej zaliczki.", "Umowa z małą zaliczką.").includes("NEGACJA"));
});
test("miejsce sygnału w wierszu", () => {
  const { changes } = audit("Koszt to prawie 500 zł.", "Koszt to 500 zł.");
  assert.equal(changes.length, 1);
  assert.equal(changes[0].before.column, 10);
  assert.equal(changes[0].before.frag, "prawie");
});
