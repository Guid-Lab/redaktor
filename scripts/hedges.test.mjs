import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";

const ids = (a, b) => audit(a, b).changes.map(c => c.id);

// „Stosuje się do 2026 r.” wyznacza koniec okresu, „pewnie” to domysł, a „nawet gdy” mówi, że warunek nie ma znaczenia.
for (const [id, a, b] of [
  ["GRANICA", "Przepis stosuje się do 2026 r.", "Przepis stosuje się po 2026 r."],
  ["GRANICA", "Przepis stosuje się do 2026 roku.", "Przepis stosuje się w 2026 roku."],
  ["GRANICA", "Zasady stosuje się od 2025 r.", "Zasady stosuje się po 2025 r."],
  ["GRANICA", "Przepis stosuje się odpowiednio do 2026 r.", "Przepis stosuje się odpowiednio od 2026 r."],
  ["WARUNEK", "Gdy pada, zostań w domu.", "Nawet gdy pada, zostań w domu."],
  ["WARUNEK", "Zostań w domu, nawet gdy pada.", "Zostań w domu, gdy pada."],
  ["WARUNEK", "Kiedy pada, zostań w domu.", "Nawet kiedy pada, zostań w domu."],
  ["WARUNEK", "Jeżeli pada, zostań w domu.", "Nawet jeżeli pada, zostań w domu."],
  ["WARUNEK", "Nawet gdy pada, zostań w domu.", "Zostań w domu."],
  ["WARUNEK", "Zapłać nawet wtedy, gdy nie dostaniesz faktury.", "Zapłać wtedy, gdy nie dostaniesz faktury."],
  ["WARUNEK", "Zapłać nawet w razie sporu.", "Zapłać w razie sporu."],
  ["MODALNOSC", "On się pewnie spóźni.", "On się spóźni."],
  ["MODALNOSC", "Dostawa będzie pewnie w piątek.", "Dostawa będzie w piątek."],
  ["MODALNOSC", "Zysk pewnie wyniesie 5 mln zł.", "Zysk wyniesie 5 mln zł."],
  ["MODALNOSC", "Pociąg pewnie się spóźni.", "Pociąg się spóźni."],
  ["MODALNOSC", "Pewnie przyjdzie jutro.", "Przyjdzie jutro."],
  ["MODALNOSC", "Pewnie nie zdąży.", "Na pewno nie zdąży."],
]) test(id + ": " + a + " → " + b, () => {
  assert.ok(ids(a, b).includes(id), ids(a, b).join() || "brak sygnału");
  assert.ok(ids(b, a).includes(id), ids(b, a).join() || "brak sygnału");
});

for (const [a, b] of [
  ["Przepis stosuje się do 2026 r.", "Ten przepis stosuje się do 2026 r."],
  ["Przepis stosuje się do 2026 r.", "Przepis jest stosowany do 2026 r."],
  ["Zwrócił się do 3 firm.", "Zwrócił się do trzech firm."],
  ["Odwołał się do 2 instancji.", "Odwołał się do dwóch instancji."],
  ["Nawet jeżeli pada, zostań w domu.", "Nawet jeśli pada, zostań w domu."],
  ["Nawet gdy pada, zostań w domu.", "Nawet jeśli pada, zostań w domu."],
  ["Zostań w domu, nawet kiedy pada.", "Zostań w domu, nawet gdy pada."],
  ["Nawet gdy pada, zostań w domu.", "Zostań w domu, nawet gdy pada."],
  ["Pociąg pewnie się spóźni.", "Pociąg prawdopodobnie się spóźni."],
  ["Pociąg pewnie się spóźni.", "Pociąg zapewne się spóźni."],
  ["Czuje się pewnie w nowej roli.", "W nowej roli czuje się pewnie."],
  ["Czuje się pewnie w nowej roli.", "Czuje się pewny siebie w nowej roli."],
  ["Szedł bardzo pewnie.", "Szedł bardzo pewnym krokiem."],
  ["Pewnie, że przyjdę.", "Jasne, że przyjdę."],
  ["Pewnie! Przyjdę.", "Jasne! Przyjdę."],
  ["Trzymaj kierownicę pewnie.", "Trzymaj kierownicę mocno."],
  ["Pewnie trzymaj kierownicę.", "Mocno trzymaj kierownicę."],
  ["Prowadzi auto szybko i pewnie.", "Prowadzi auto szybko i sprawnie."],
  ["Samochód pewnie trzyma się drogi.", "Samochód stabilnie trzyma się drogi."],
  ["Dane odnoszą się do 2024 roku.", "Dane dotyczą 2024 roku."],
  ["Prezes odwołał się do 1989 roku.", "Prezes przywołał rok 1989."],
  ["Alarm działa nawet, gdy brak prądu.", "Alarm działa, nawet gdy brak prądu."],
  ["Alarm działa nawet wtedy, gdy brak prądu.", "Alarm działa, nawet gdy brak prądu."],
  ["Zapłać nawet w przypadku sporu.", "Zapłać nawet w razie sporu."],
]) test("bez sygnału: " + a + " → " + b, () => {
  assert.deepEqual(ids(a, b), []);
  assert.deepEqual(ids(b, a), []);
});
