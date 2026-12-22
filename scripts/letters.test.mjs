import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const norma = (text, genre = "doc", mode = "redakcja") =>
  lint(text, genre, mode).hits.filter(hit => hit.id === "NORMA").map(hit => hit.frag);

const wrong = {
  "u zamiast ó": `
    spułpracownik spułczesny muzgów muzgowy muzgu muzgi zawudztwo wiusł wiusłować przywiudł jewudzki
    wspułpraca wspulny spułka muzgiem wuwczas łużku skurzany powturzyć podwujny dowudca wojewudztwo śrudmieście
    ruwna ruwnych argumentuw placuwka gotuwka jałuwka deszczuwka wiudł samobujca przyjaciułka pszczuły
    pszczułka naprzud prublemy źrudłosłów szczeguły`,
  "ó zamiast u": `
    ómożyć ómieścić ómiejętność mósimy mosimy tłóm tłómić tłósty seksóalny rególują rególowy zajmójemy opisójemy strókturalny instróktor instrómenty ósługa atóra literatóra pakónki
    óstawa óbezpieczenie óbiegły óbrany ópadek ópał ódać ódziela óderzyć ódostępnić óciszyć óchwyt óczeń ótrzymać
    ówaga óznać óżywać ómowa ókład ólubiony ógryźć mósiała mosisz mosiała nómer jótro tródno tłómaczyć przetłómaczyć lódzie
    filtrójące bódowa bódżet zbódził słóga słóżba łóch prodókt kontynóować sytóacja aktóalny kónt zópełnie kóltura
    stódent stódia dokóment argómenty rególamin rególować ładónek zajmójemy pracójesz strókcja strómień konkórs
    ósłóga ósługa współódział bróta natóralny kultóra głóf`,
  "ż i rz": `
    gżmot gżmi wżos wżask tżoda żekomo żecznik żądem żądowe rzyczeń rzyczyć rzywność rzywoś rzonkil rzegluga rzałoba rzałosny rzarty rzartować jerzdżenie zapżyjaźnić patżeć księtż morzliwy podrurz ostżygać miętże
    pżewidziany spżedaż stżelać tżymać chżan gżejnik gżyb wżeśnia żucić żekł żemieślnik rzydowski rzyczenie rzywność
    rzołnierz rzelazny rzeglarz rzałować lerzała jurz jerzeli spojżenie wytżymać krzętżyć patży tważy
    toważysz otżeźwić udeżyć podejżany komentaż inwentaż żołnieży uważąd dłurzszy cięrzki powarzny uwarza nalerzy zalerzy
    gararz wrarzenie wyrarzić męrzczyzna drurzyna księrzyc krzyrz poblirzu blirzej zmiarzdżyć wyjerzdżać
    słurzba pejzarz dyrzur sprzedarz montarz bagarz podrurzyć złorzyło morzliwość pszepis pszebieg
    pszesada patszyć`,
  "h zamiast ch, ch zamiast h": `
    pohodził pohodzę wyhodziłem zahowek zahodni
    posłuh wszehstronny uśmiehnąć oddeh brzuhy samohody pohodzenie wyhodzisz zahowaj zahodzisz przyhodnia wshodni
    kuhnia uhwała chumor choryzont chigiena chazardowy charmonia charcerz wachadło chuczny`,
  "on, en, om zamiast ą, ę": `
    monża monże zwionzek zwionzki wonska wonskie wonskich wonskim przyjonc zyjonc wyłonć omionżyć zdjonć kliknienci zamknienciu czemścią zgadujonc żyjonc
    monż bondź piontej prendkość renczny wszendzie cienżki wienzienie zwionzany wonski rzomdowy przyjonć uniknonć
    odciągnonć obryzgujonc zwontpić podonżyć minonł piniondze krongły ciongły pienć zamknienty pociongnienty
    zewnentrzny wnentrze zwienkszyć dzwienk jentny miejendz iomgnąć czemść`,
  "f zamiast w": `
    fszyć fskaźnik tfór tfarz tfardy tfoje kfadrat kfaśny kfota zfracać tańcóf końcóf gośćóf domóf krajóf
    fszystko fskazać fskórować tforzyć tfierdzić tfój kfiat kfestia zfykły zfrot śfiat pierfszy profadzić sprafa zostafić
    prafda budofa pofiedzieć pofiem fiąz gotofy złofiek`,
  "ą i ę przed samogłoską": "sięość drogąe rozumięy wyłąonczny",
};

for (const [name, words] of Object.entries(wrong))
  test(`NORMA: ciągi liter, ${name}`, () => {
    const list = words.trim().split(/\s+/);
    assert.deepEqual(list.filter(word => norma(`Zapis ${word}, tutaj.`)[0] !== word), []);
  });

const correct = `
  współpraca wspomnieć spółka spust mózg mózgi łóżko powtórzyć podwójny województwo placówka gotówka gotuj równik głów czuwać kuwać pluwak
  ustawa obiad obok upadek opad udać odać ucieszyć ocena uczeń otrzymać uwaga uznać używać umowa oko około układ ulubiony ogród ósmy ówczesny ów
  musiała nosisz numer jutro trudno tłumaczyć ludzie łodzie budowa budżet służba produkt sytuacja aktualny kontakt strumień konkurs półtora
  pięta piętka siąść drogą kontynuować kontynuował tobół wół stół osób dróg kóz mój twój wójt pójść zajmujemy pracujesz
  przewidziany sprzedaż strzelać trzymać grzejnik grzyb września rzucić rzekł żydowski życzenie żelazny żołnierz leżała już jeżeli jerzyk
  twarzy towarzysz mężczyzna drużyna księżyc krzyż bliżej wyjeżdżać służba pejzaż dyżur montaż bagaż złożyć możliwość dealerzy talerzyk galerzysta
  wieprz wieprze lepszy lepsze gorszy zwiększenie pszenica pszczoła bogatszy krótszy żandarm rzygać rząd rzęsa warzywo warzyć marzyć wydarzenie
  słuch wszechświat śmiech oddech brzuch samochód pochodzenie kuchnia uchwała humor horyzont higiena hazardowy harmonia harcerz wahadło huczny alkoholik
  mąż bądź piątek piątka prędkość ręczny wszędzie ciężki więzienie wąski przyjąć minął pieniądze pięć ciągły zamknięty zewnętrzny wnętrze dźwięk
  ambonce kieszonce ikonce żonka żonkil siennik kamienny promienny koncert konto front zażąda zając
  wszystko wskazać tworzyć twierdzić kwiat kwas zwykły świat gotowy człowiek powiem profan prawda profesor refleks sfera sfora ufać oferta trafić
`.trim().split(/\s+/);

test("bez NORMA: poprawne wyrazy o podobnych ciągach liter", () => {
  assert.deepEqual(correct.filter(word => norma(`Zapis ${word}, tutaj.`).length), []);
});

test("bez NORMA: nazwiska, nazwy i skróty", () => {
  const names = `Piontek Piontkowski Zajonc Prendke Walerzak Talerzak Małofiej Skurzanka Wonskowska Twurc Muzg Rzońca Rzeńca Mieżwa Wujtowicz
    Kristóf Dowspuda Rzydzik Wnentrzak Żemieniec Niewienć Czwienk Mosiałek Ódor Óbidos Ómoravica Bódog Bantuwort
    FSK KFAS ZFR ZFY PŻM PŻB TFR FTW KŻ NTUW`.split(/\s+/);
  assert.deepEqual(names.filter(name => norma(`Zapis ${name}, tutaj.`).length), []);
});

test("bez NORMA: zbiory liter", () => {
  assert.deepEqual(norma("Zbiory [aąeęioóu], [^ęośź], [ąop] i aęo opisują samogłoski."), []);
});

test("ciągi liter działają w korekcie i pomijają kod", () => {
  assert.deepEqual(norma("Fszystkie placuwki są otwarte. WSPUŁPRACA trwa.", "ui", "korekta"), ["Fszystkie", "placuwki", "WSPUŁPRACA"]);
  assert.deepEqual(norma("Pole `placuwka` i plik placuwka_nowa."), []);
});

test("długi wyraz nie spowalnia listy ciągów", () => {
  const start = performance.now();
  for (const part of ["a", "ó", "ą", "pż", "sz", "uw", "on", "en", "nien", "ier", "tu", "cho", "jerz", "monż", "żo"]) norma(part.repeat(20000));
  assert.ok(performance.now() - start < 3000);
});
