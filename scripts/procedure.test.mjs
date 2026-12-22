import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const found = (text, genre = "doc", mode = "redakcja") =>
  lint(text, genre, mode).hits.filter(hit => hit.id === "PERYFRAZA-analityczna").map(hit => hit.frag);

const quiet = [
  "Komisja przeprowadzi egzamin w maju.",
  "Szkoła przeprowadza egzaminy ustne.",
  "Gmina przeprowadziła publiczny przetarg.",
  "Gmina przeprowadziła dwa publiczne przetargi.",
  "Sąd przeprowadził dowód z opinii biegłego.",
  "Sąd nie przeprowadził tych dowodów.",
  "Organ może przeprowadzić rozprawę.",
  "Organ przeprowadzi dodatkowe postępowanie wyjaśniające.",
  "Strony zgodziły się na przeprowadzenie mediacji.",
  "Urząd odmówił przeprowadzenia ponownej licytacji.",
  "Po przeprowadzeniu wyborów komisja ogłosiła wyniki.",
  "W kraju przeprowadzono referendum.",
  "Badacze przeprowadzili ponad 100 ankiet.",
  "Badacze przeprowadzili co najmniej 30 wywiadów.",
  "Nauczycielka przeprowadziła lekcję o wodzie.",
  "Trener przeprowadzi ciekawe zajęcia.",
  "Trener przeprowadzi ostatnie zajęcia i trzecie warsztaty.",
  "Sąd przeprowadził poprzednie postępowanie.",
  "Sąd przeprowadził trzecie postępowanie.",
  "Wśród przeprowadzonych inwestycji jest nowa hala.",
  "Osoba przeprowadzająca czynności sprawdzające okazuje legitymację.",
  "Wyniki ankiety przeprowadzonej w maju są w załączniku.",
  "Uczestnicy egzaminu przeprowadzonego w maju dostali wyniki.",
  "W toku sprawy może być przeprowadzona mediacja.",
  "Egzamin przeprowadza komisja.",
  "Wybory przeprowadzono w niedzielę.",
  "Oględziny mogą być przeprowadzone bez udziału strony.",
  "Czynności sprawdzające przeprowadza się w siedzibie firmy.",
  "Jeżeli czynności sprawdzające nie zostaną przeprowadzone w terminie, urząd zawiadomi stronę.",
  "Mediacji nie przeprowadza się bez zgody stron.",
  "Ankietę przeprowadziła uczelnia.",
  "Śledztwo przeprowadzi prokuratura.",
  "Komisja przeprowadziła\nkonkurs na dyrektora.",
  "Komisja przeprowadzi ostatni egzamin.",
  "W maju egzamin przeprowadza komisja.",
  "Jeżeli strona odmówi, rozprawy nie przeprowadza się.",
];
for (const text of quiet) test(`nazwa procedury: ${text.replace("\n", " / ")}`, () => assert.deepEqual(found(text), []));

const alarms = [
  "Zespół przeprowadził analizę dowodów.",
  "Zespół przeprowadził analizy ankiet.",
  "Urząd przeprowadził kontrolę egzaminu.",
  "Urząd przeprowadził kontrole egzaminów.",
  "Urząd przeprowadził konsultacje inwestycji.",
  "Urząd przeprowadził oceny czynności.",
  "Lekarz przeprowadził badanie czynności serca.",
  "Kontrolę ankiety przeprowadza komisja.",
  "Kontrolę postępowania przeprowadza komisja.",
  "Kontrola egzaminu została przeprowadzona w maju.",
  "Kontrola czynności sprawdzających została przeprowadzona w maju.",
  "Ocenę przeprowadzono egzaminem.",
  "Została przeprowadzona ocena postępowania.",
  "Przeprowadzona analiza konkursu trwała tydzień.",
  "Po konkursie przeprowadzono ocenę.",
  "Wynik ankiety przeprowadzenie oceny potwierdziło.",
  "Komisja przeprowadziła wybór projektu.",
  "Zespół przeprowadził aktualizację systemu.",
  "Zespół przeprowadził szkolenie egzaminatorów.",
  "Urząd przeprowadził kontrole czynności sprawdzających.",
  "W razie sporu o egzamin przeprowadzenie oceny należy do komisji.",
  "Przed aukcją przeprowadza się ocenę oferty.",
  "Ze względu na egzamin kontrole przeprowadza dyrektor.",
  "Selekcję przeprowadza komisja.",
  "Komisja przeprowadziła egzaminowanie kandydatów.",
];
for (const text of alarms) test(`peryfraza zostaje: ${text}`, () => assert.equal(found(text).length, 1));

test("druga czynność w zdaniu ma własną ocenę", () =>
  assert.deepEqual(found("Komisja przeprowadziła egzamin, a potem przeprowadziła analizę wyników."), ["przeprowadziła"]));

test("inne peryfrazy przy nazwie procedury zostają", () => {
  assert.deepEqual(found("Komisja dokonała oceny egzaminu."), ["dokonała"]);
});

test("korekta i teksty prawne nie pokazują peryfraz", () => {
  assert.deepEqual(found("Zespół przeprowadził analizę dowodów.", "doc", "korekta"), []);
  assert.deepEqual(found("Zespół przeprowadził analizę dowodów.", "legal"), []);
});
