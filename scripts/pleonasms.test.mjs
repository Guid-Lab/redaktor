import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const marks = (text, id, mode = "redakcja") =>
  lint(text, "doc", mode).hits.filter(h => h.id === id).map(h => h.frag);

const repeated = {
  "Wybierz okres czasu.": "okres czasu",
  "W tym okresie czasu ceny wzrosły.": "okresie czasu",
  "Po upływie okresu czasu wygasa.": "okresu czasu",
  "W dwóch okresach czasu było drożej.": "okresach czasu",
  "Ustal kwartał czasu na zmiany.": "kwartał czasu",
  "Czekał godzinę czasu.": "godzinę czasu",
  "Czekał pięć minut czasu na rozmowę.": "minut czasu",
  "Mija sekunda czasu.": "sekunda czasu",
  "Trwało to tydzień czasu.": "tydzień czasu",
  "Zajęło to dwa tygodnie czasu.": "tygodnie czasu",
  "Czekam miesiąc czasu.": "miesiąc czasu",
  "Czekam pięć miesięcy czasu.": "miesięcy czasu",
  "Mam go od roku czasu.": "roku czasu",
  "Uczył się cztery lata czasu.": "lata czasu",
  "Uczył się pięć lat czasu.": "lat czasu",
  "Zostało kilka dni czasu.": "dni czasu",
  "Masz dzień czasu.": "dzień czasu",
  "Minęła doba czasu.": "doba czasu",
  "Kierowca cofał się do tyłu.": "cofał się do tyłu",
  "Uważaj przy cofaniu do tyłu.": "cofaniu do tyłu",
  "Cofnij się w tył.": "Cofnij się w tył",
  "Wojsko wycofało się wstecz.": "wycofało się wstecz",
  "Wrócił z powrotem do domu.": "Wrócił z powrotem",
  "Wracamy z powrotem.": "Wracamy z powrotem",
  "Chce powrócić z powrotem do pracy.": "powrócić z powrotem",
  "Kontynuował dalej przemowę.": "Kontynuował dalej",
  "Chce kontynuować dalej naukę.": "kontynuować dalej",
  "Kontynuuj dalej.": "Kontynuuj dalej",
  "Spór kontynuowano dalej.": "kontynuowano dalej",
  "To fakt autentyczny.": "fakt autentyczny",
  "Opowiada o fakcie autentycznym.": "fakcie autentycznym",
  "Nie zna faktu autentycznego.": "faktu autentycznego",
  "Przeczy faktowi autentycznemu.": "faktowi autentycznemu",
  "Film oparto na faktach autentycznych.": "faktach autentycznych",
  "Przytacza fakty autentyczne.": "fakty autentyczne",
  "Przeczy faktom autentycznym.": "faktom autentycznym",
  "Podpiera się faktem autentycznym i faktami autentycznymi.": "faktem autentycznym|faktami autentycznymi",
  "Film oparto na autentycznych faktach.": "autentycznych faktach",
  "Mówi o autentycznym fakcie.": "autentycznym fakcie",
  "To duży akwen wodny.": "akwen wodny",
  "Zakaz obejmuje wodne akweny.": "wodne akweny",
  "Kup pełny komplet narzędzi.": "pełny komplet",
  "Nie ma pełnego kompletu narzędzi.": "pełnego kompletu",
  "Wniosek jest w pełni kompletny.": "w pełni kompletny",
  "To otwiera potencjalne możliwości.": "potencjalne możliwości",
  "To potencjalna możliwość zysku.": "potencjalna możliwość",
  "To bardziej optymalne rozwiązanie.": "bardziej optymalne",
  "Wybrano najbardziej optymalny wariant.": "najbardziej optymalny",
  "Wybrano najoptymalniejszy wariant.": "najoptymalniejszy",
  "To optymalniejsza trasa.": "optymalniejsza",
  "Działa optymalniej.": "optymalniej",
  "Dziękujemy za wzajemną współpracę.": "wzajemną współpracę",
  "Dorzucamy darmowy gratis.": "darmowy gratis",
  "Lista bezpłatnych gratisów rośnie.": "bezpłatnych gratisów",
  "Ruszamy w miesiącu maju.": "w miesiącu maju",
};
const separate = [
  "Zegar dodaje godzinę czasu letniego.",
  "Kupili dwie minuty czasu antenowego.",
  "Umowa obejmuje 40 godzin czasu pracy.",
  "Sprawdź okres czasu trwania umowy.",
  "Zapisz godziny czasu oczekiwania i minuty czasu zajęcia.",
  "Podaj godzinę czasu UTC.", "Podaj godzinę czasu CEST.",
  "Brakuje mi czasu.", "Od czasu do czasu pada.",
  "Cofnij się o krok.", "Cofnij zmianę i patrz wstecz.",
  "Pojedziemy tam i z powrotem.", "Wróci jutro.", "Włóż książkę z powrotem.",
  "Spór kontynuowano dalej idącymi środkami.", "Kontynuuj, a dalej skręć w lewo.",
  "Potwierdzono fakt autentyczności podpisu.", "To autentyczny dokument.",
  "Statek wpłynął na akwen.", "Sport wodny jest drogi.",
  "Grali przy pełnym komplecie widzów.", "Komplet jest pełny.",
  "To potencjalna usterka.", "To optymalne rozwiązanie.",
  "Wzajemna pomoc i dobra współpraca.", "Dorzucamy gratis.",
  "W miesiącu zakupu zapłacisz mniej.",
];
const graded = {
  "To bardziej lepszy telefon.": "bardziej lepszy",
  "Jest najbardziej najlepszy.": "najbardziej najlepszy",
  "Wybrał bardziej gorsze wyjście.": "bardziej gorsze",
  "Szuka bardziej szerszego spojrzenia.": "bardziej szerszego",
  "Parking jest bardziej wygodniejszy.": "bardziej wygodniejszy",
  "To było najbardziej łatwiejsze.": "najbardziej łatwiejsze",
  "Są bardziej lepsi od nas.": "bardziej lepsi",
  "Są bardziej mniejsi.": "bardziej mniejsi",
  "Mówi o bardziej ważniejszych sprawach.": "bardziej ważniejszych",
  "Zajmij się bardziej ważniejszymi sprawami.": "bardziej ważniejszymi",
  "Trasa jest bardziej optymalniejsza.": "bardziej optymalniejsza",
  "Tu jest bardziej wygodniej.": "bardziej wygodniej",
  "Zrób to bardziej lepiej.": "bardziej lepiej",
  "Idzie mu bardziej gorzej.": "bardziej gorzej",
  "Coraz bardziej szybciej biegnie.": "bardziej szybciej",
};
const single = [
  "To bardziej wygodny parking.", "Najbardziej lubię lato.", "To lepszy telefon.",
  "Tym bardziej lepsze wyniki cieszą.", "Kłopot bardziej zmniejszy zysk niż koszt.",
  "To bardziej pomniejsza jego zasługi.", "To bardziej umniejsza jego zasługi.",
  "Najbardziej dzisiejszy strój.", "Najbardziej tutejsi mieszkańcy.", "Najbardziej tamtejsze danie.",
  "Bardziej teraźniejszy czas.", "Bardziej cieszy mnie lato.", "To bardziej nasze zadanie.",
  "Program dla najbardziej starszych i młodszych osób.", "Najbardziej wcześniej lub później.",
  "Bardziej ulepsza niż psuje.", "Bardziej, lepszy czy gorszy.",
];

test("powtórzenie sensu w różnych formach", () => {
  for (const [text, found] of Object.entries(repeated)) {
    assert.deepEqual(marks(text, "PLEONAZM"), found.split("|"), text);
    assert.deepEqual(marks(text, "PLEONAZM", "korekta"), [], text);
  }
});
test("odmiana powtórzonych wyrazów", () => {
  const phrases = [
    ..."godzina godziny godzinę godziną godzinie minuta minuty minutę minutą minucie sekunda sekundy sekundę sekundą sekundzie tydzień tygodnia tygodniu tygodnie tygodniem miesiąc miesiąca miesiącu miesiącem miesiące miesięcy rok roku rokiem lat lata dzień dni doba doby dobę dobą okres okresu okresowi okresem okresie okresy okresów okresom okresami okresach kwartał kwartałowi kwartałem kwartały"
      .split(" ").map(form => `${form} czasu`),
    ..."styczniu lutym marcu kwietniu maju czerwcu lipcu sierpniu wrześniu październiku listopadzie grudniu"
      .split(" ").map(month => `w miesiącu ${month}`),
    ..."komplet kompletu kompletowi kompletem komplety kompletów kompletom kompletami kompletach"
      .split(" ").map(form => `pełnych ${form}`),
    ..."autentyczny autentycznego autentycznemu autentycznym autentyczne autentycznych autentycznymi"
      .split(" ").map(form => `${form} fakt`),
    ..."akwen akwenu akwenowi akwenem akwenie akweny akwenów akwenom akwenami akwenach"
      .split(" ").map(form => `${form} wodny`),
    "potencjalna możliwość", "potencjalnej możliwości", "potencjalną możliwością", "potencjalne możliwości",
    "potencjalnych możliwości", "potencjalnym możliwościom", "potencjalnymi możliwościami", "potencjalnych możliwościach",
    "wzajemna współpraca", "wzajemnej współpracy", "wzajemną współpracę", "wzajemną współpracą",
    "wrócił się z powrotem",
  ];
  for (const phrase of phrases) assert.deepEqual(marks(`Oto ${phrase}.`, "PLEONAZM"), [phrase]);
  assert.deepEqual(marks("Przez tydzień czasu gryzł go żal.", "PLEONAZM"), ["tydzień czasu"]);
});
test("połączenia, w których drugi wyraz coś wnosi", () => {
  for (const text of separate) assert.deepEqual(marks(text, "PLEONAZM"), [], text);
  for (const kind of "pracy jazdy nauki gry służby reakcji odpowiedzi lotu postoju podróży pobytu snu emisji dostępu UTC GMT CET CEST".split(" "))
    assert.deepEqual(marks(`Zapisz godziny czasu ${kind}.`, "PLEONAZM"), [], kind);
});
test("podwójne stopniowanie", () => {
  for (const [text, found] of Object.entries(graded))
    for (const mode of ["redakcja", "korekta", "audyt"])
      assert.deepEqual(marks(text, "PODWOJNE-STOPNIOWANIE", mode), [found], text);
  for (const text of single) assert.deepEqual(marks(text, "PODWOJNE-STOPNIOWANIE"), [], text);
});
test("każdy krótki stopień wyższy", () => {
  for (const stem of "lep gor więk wyż niż dłuż krót szer węż grub głęb cień szyb droż tań prost bliż cięż słab mil now bogat częst rzad gęst tward śwież zdrow chud płyt czyst cich".split(" "))
    assert.deepEqual(marks(`Stał się bardziej ${stem}szy.`, "PODWOJNE-STOPNIOWANIE"), [`bardziej ${stem}szy`]);
  for (const stem of "łatwi trudni szybci części skuteczni dokładni wyraźni wygodni bezpieczni sprawni efektywni optymalni".split(" "))
    assert.deepEqual(marks(`Działa bardziej ${stem}ej.`, "PODWOJNE-STOPNIOWANIE"), [`bardziej ${stem}ej`]);
  for (const ending of "a e ą ego ej emu ym ych ymi".split(" "))
    assert.deepEqual(marks(`Mowa o bardziej tańsz${ending} rzeczy.`, "PODWOJNE-STOPNIOWANIE"), [`bardziej tańsz${ending}`]);
});
test("jedno miejsce daje jedno wskazanie", () => {
  assert.deepEqual(marks("Trasa jest bardziej optymalniejsza.", "PLEONAZM"), []);
  assert.deepEqual(marks("Działa bardziej optymalniej.", "PLEONAZM"), []);
  assert.deepEqual(marks("Autor pisze „bardziej lepszy” i „okres czasu”.", "PODWOJNE-STOPNIOWANIE"), []);
});
test("dzień dzisiejszy, wczorajszy i jutrzejszy", () => {
  for (const day of ["dzisiejszym", "wczorajszym", "jutrzejszym"]) {
    assert.deepEqual(marks(`Wpłata nastąpi w dniu ${day}.`, "KALKA/wata"), [`w dniu ${day}`]);
    assert.deepEqual(marks(`Wpłata nastąpi w dniu ${day}.`, "KALKA/wata", "korekta"), []);
  }
  assert.deepEqual(marks("Wpłata nastąpi w dniu odbioru.", "KALKA/wata"), []);
});
