import test from "node:test";
import assert from "node:assert/strict";
import { lint } from "./lint-pl.mjs";

const norma = (text, genre = "doc", mode = "redakcja") =>
  lint(text, genre, mode).hits.filter(hit => hit.id === "NORMA").map(hit => hit.frag);

const wrong = {
  "u zamiast ó": `
    muj twuj swuj ktury kturędy kturegokolwiek kturaś kturzy niektury wogule ogule ogulny szczegulnie dopuki popuki
    ruwnież ruwnie zaruwno poruwnać puźno puźniej najpuźniej puźniejszy spuźnić opuźnienie wkrutce krutszy
    najkrutsza krutka krutkie krutkiego krutkiej krutkiemu krutkim krutkimi krutkich krutką skrucenie mugł pomugł
    pomuc domuc przemuc zamuc wymuc muwi wymuwić rozmuwca umuwić odmuwa przemuwienie przymuwka wymuwka wruci zwrucił
    powrut zwrutu obwrutu odwrut nawrut przewrut wybur utwur otwur wieczur odbiur wzur żułty żułtego rużny rużnie
    porużnić odrużnić wyrużnić rozrużnić zrużnicowany rużni oprucz curka curki curką curkę curce podgurny gurnego
    gurnej gurnemu gurnym gurnych gurnik gurnika gurnikiem gurnikami gurnicza głuwny dłógo wśrud wokuł dookuł
    porużnił rużnią odrużniać odrużniał zwrutem zwruty zwrutów kturyż ruwniutki sposub jóż sprubować prubować prubę prubą pruby prubuję prubował samochud wschud zachud
    dochud obchud rozchud powud dowud obwud zawud rozwud przewud ogrud narud trujka trujki trujką trujkę trujkami
    trujkąt cuż puł pułtora pułtorej pułroczny pułgodzinny kłutnia zdruw zdruwko ruża ruży ruże rużą rużę podruż
    podruży źrudło źrudła źrudłu źrudłem źrudłami źrudłach źrudłowy ołuwek ołuwki ołuwkiem ołuwka ołuwkami żułw
    żułwi żułwia żułwie żułwiem krulowa krulowej krulową krulewski krulestwo`,
  "ż i rz": `
    jusz rzeby rzebym rzebyś rzebyśmy rzebyście równierz równiesz poniewarz poniwasz poniewasz chociarz przecierz
    wciąrz gdyrz takrze taksze terz durzo durzego durzych durzym durzymi durzej urzywać urzyć urzycie urzycia
    urzyciem urzyciu urzytkownik urzyteczny urzyje urzyjemy żadko karzdy karzda morzna morzny morzliwe niemorzliwe
    lekaż lekaża lekaże lekaży lekażem lekażowi lekażami lekażom lekażach pożądek pożądku pożądki pożądkiem
    pożądkowy pożądny powtażać powtaszać twoży stwożyć utwożenie wytwożony otwożył natwożyć przetwożyć zatwożyć
    roztwożyć twożenie twożony twożąc twożę twożą twoże kożystać skożystać wykożystać niekożystny kożyść kożyści
    uwieżyć powieżyć zwieżyć przewieżyć niewieżyć wieżyć dobże żeczy żeczą żeczami żeczach żeczywiście żekomy pżez
    pżed pżecież niepżeczytany pżeszłość pżejść pżeczytać pżeciw pżedstawić pżekręt pżyjaciel wpżypadku
    upżywilejowany pży tżeba potżeba tży tżydzieści tżynaście tżymać tżymał tżymaj tżymam dżwi dżwiami dżewo dżewa
    dżewem dżewami krztałt użądzenie użędnik rzaden rzadny rzadnego rzadnej rzadnemu rzadnym rzadnych rzycie rzycia
    rzyciem rzyciu rzyczenia rzona rzony rzonę rzoną rzono małrzeństwo małrzonek ksiąrzki ksiąszki ksiąrzkę ksiąrzką
    ksiąrzkami rórzny rószny rórznie rórzni rórznica pszez pszecież pszed pszede popszez niepszez popszedni
    wypszedzić zapszeczyć przepszedni upszejmy pszejść pszejmie pszejdzie pszekonać pszekazać pszekroczyć pszenosić
    pszeniesie pszewaga pszedni pszezroczysty pszeszkoda pszybyć pszyciągać pszydać pszygotować pszyjaciel pszyłapać
    pszymus pszynieść pszypadek pszyroda pszystań pszywitać pszyznać pszytulić pszykro pszykład upszywilejowany pszy potszeba
    tszeba tszy tszydzieści tszynaście tszymać tszech tszeci kszyczeć kszywy kszesło kszyżować lekażów lekażu`,
  "h zamiast ch, ch zamiast h": `
    hcę hcesz hcemy hcecie hcą hciał hciała hcieli hyba trohę hodzi hodzimy hodzisz hodzić hodził hodziła hodziły
    hodziło hodzili dohodzi pohodzić przyhodzi wyhodzi zahodzi obhodzi odhodzi przehodzi shodzi whodzi wshodzi
    nadhodzi podhodzi horoby horobę horobą horobliwy hirurg hować shować zahować wyhować hłopak hłopiec hłopcy hwili
    hwilę hwilą hwile hwilowo hmury hmurę hmurą ohrona ohota ohoty ohotę ohotą ohotnie ohotny ohotna ohotnik duhowy
    ciho cihy cihej cihego zahowanie pohować wybuh wybuhł słuhać słuham słuhasz słuhamy słuhaj słuhajcie słuhał
    słuhacz usłuhać posłuhać wysłuhać przesłuhać zasłuhać nasłuhać tyh każdyh któryh innyh naszyh waszyh moiyh swoiyh psyhika psyhologia tehnika
    tehniczny tehnologia arhitekt arhiwum mehanik mehaniczny mehanizm mehanicy harakter rahunek rahunki bochater
    chodowla chodować chałasu chałasem chałasy chałasie chałasów chałasuje chałasować cherbata chistoria chistoryk
    chuśtawka chamulec chamulca chamulce chamulcem chamulców chamulcami chonoru chonorem chonory chonorowy chasło
    chasła chasłem chaseł alkochol błachostka wachać wacham wachasz`,
  "-ji zamiast -i, -i zamiast -ji": `
    nadzieji koleji aleji złodzieji dobrodzieji epopeji ideji zawieji szyji żmiji koreji knieji sytuacii sytuacij
    licencii frakcii policii milicii tradicii pozycii propozycij`,
  "om, on, em, en zamiast ą, ę": `
    bendzie bendziemy bendziesz bendziecie bendę bendą bendąc wiencej najwiencej wienkszy miendzy pomiendzy
    miendzynarodowy skond dokond stond wyglond oglondać zaglondać poglond doglondać przyglondać wglond przeglond
    rozglondać nastempny odstemp wystemp postemp dostemp zastempca ustemp przestempstwo przystempny wstemp głemboki
    głembia wzglendnie poczontek wyjontek wyontek poczontki porzondek porzondku porzondny urzondzenie wontpić
    osiongnąć siengnąć osiengnąć dosiengnąć zasiengnąć nasiongnąć przysiongnąć posiongnąć ciongnąć wyciongnąć
    naciongnąć zaciongnąć przyciongnąć pociongnąć przeciongnąć ściongnąć rozciongnąć zwionzek rozwionzać obwionzany
    powionzany zawionzać nawionzać przywionzać miesionc tysionc pieniondze pienionżek pieniendzy pamientać
    zapamientać świonteczny świontynia wewnontrz zewnontrz jenzyk jenzycy jenzyki czenść czenści czensto czensty
    czenstszy pienkny pienknie pienkniejszy zajencia przyjencie zjencie objencie odjencie wyjencie najencie pojencie
    ujencie przejencie dzienkuję dzienki goronca goronce goronco goroncą goroncego goroncej goroncym goroncymi
    goroncych goronczka załoncznik załonczyć wyłonczyć połonczyć dołonczyć przyłonczyć ksionżka ksiondz wystompić
    nastompić odstompić postompić zastompić dostompić ustompić przestompić wstompić zaczonć rozczonć rozpoczonć
    wczonć wzionć powzionć przedsięwzionć zgineli staneli płyneli zniknoł stanołem stanołeś mineło mineła minełam minełaś mineły minełyśmy
    minełyście stanełam zamkneli zamkneliśmy zamkneliście dotkneli osiągneli usuneli ruszneli pomyszneli zaczoł
    zaczołem zaczołeś zaczeła zaczełam zaczełaś zaczeło zaczeły zaczeli zaczeliśmy zaczeliście poczoł rozpoczoł
    wszczoł zajoł zajołem zajołeś zajeła zajełam zajełaś zajeło zajeły zajeli zajeliśmy zajeliście przyjoł podjoł
    objoł odjoł ujoł wyjoł przejoł zdjoł najoł wjoł pojoł konferęcja momęt procęt dokumęt studęt klięt pacjęt
    prezydęt elemęt argumęt talęt instrumęt regulamęt testamęt kontęt parlamęt departamęt apartamęt sentymęt
    eksperymęt agęt patęt abonamęt asystęt kompetętny absolwęt temperamęt cętrum cętymetr mogom robiom będom chcom
    swojom mojom`,
  "przedrostki": `
    rospocząć rospoznać rospatrzyć rospusta rosprzestrzenić rostrzygnąć roskaz roskład bespieczny bespośredni
    bespłatny bescelowy besczelny bescenny beskrytyczny beskompromisowy bestroski bessensu bessensowny bessilny
    besradny besnadziejny zpadać zpojrzeć zpłonąć zpóźnić zprawdzić zpuścić zkacze zkazać zkończyć zkłonić zkrócić
    zkuteczny ztały ztąpać ztłuc ztopić ztracić ztudent ztworzyć ztygnąć ztęsknić ztękać zchemat zchodzić zchłodzić
    zchowek zchody zchronić zchudnąć zchwytać zchylić otpowiedź otpoczynek otprawić otprawa otpuścić otpisać
    potszeba potstawa potsumować potszebny`,
  "inne": `
    pierszy pierszym pierszymi pierszych piersza piersze pierszego pierszej pierszemu pierszą pierszo kupywuje
    zakupywuje niekupywuje skupywuje odkupywuje przekupywuje wykupywuje kupywać kupywam kupywasz kupywał kupywali
    kupywany derektor doktur doktura dokturem dokturowi dokturze dokturka conajmiej przynajmiej najmiej naleść
    znaleść odnaleść wynaleść pujść pujdę pujdą pujdzie pujdziemy pujdziesz pujdziecie dojźć wyjźć przejźć przyjźć
    najźć rozejźć rozjźć zajźć wejźć zejźć odejźć obejźć podejźć nadejźć pójźć pujźć szed poszed wyszed przyszed
    wszed zszed zaszed doszed odszed nadszed podszed przeszed rozszed obszed naszed pojedyńczy ludzią dziecią
    przyjaciuł przyjaciul sześdziesiąt szeździesiąt pieńdziesiąt piędziesiąt piędździesiąt dziewiędziesiąt szejset
    sześset pieńset piećset doświatczenie oświatczenie poświatczyć zaświatczenie oddziaływuje ździwić`,
};

for (const [name, words] of Object.entries(wrong))
  test(`NORMA: ${name}`, () => {
    const list = words.trim().split(/\s+/);
    assert.deepEqual(list.filter(word => norma(`Zapis ${word}, tutaj.`)[0] !== word), []);
  });

test("NORMA: „muc” przed bezokolicznikiem", () => {
  assert.deepEqual(norma("Chcę muc przyjść."), ["muc"]);
  assert.deepEqual(norma("Napisał to Jan Muc."), []);
});

const correct = `
  która równik równia skrucha skruszony duży duża durszlak żądać użądlić pożądać pożądany żądza jurand kura góra córka wójt
  pułk pułap pułapka pułkownik półka żuraw żubr ruda rudy bruzda chór hurt humor hałas hasło herbata historia huśtawka honor hamulec
  alkohol błahostka błahy wahać bohater hodowla chodzić hak chata chleb chwila chmura ochrona ucho mucha duch tchórz wataha
  może morze każdy karze żeby rząd rządny żaden rzadki życie ryczeć rzeka żona żelazo że rzęsa krzak kształt krzywy krztusić kszyk
  pszenica pszenny pszenicy pszczoła pszczeli przed przez przyjaciel pszczelarz trzeba trzy drzwi drzewo dżungla dżem dżdżownica dżins
  uważać używać użytkownik mężczyzna małżeństwo książka książeczka różny dworzec tworzyć korzystać wierzyć lekarz lekarze porządek powtarzać
  nadziei kolei alei idei szyi żmii Korei kniei racji sytuacji komisji ziemi armii biologii Francji Dacii Walencji Valencii Akacja
  będzie bęben więcej większy między stąd skąd wygląd oglądać pogląd następny stemplować stempel stęp występ głęboki początek porządek urządzenie
  wątpić ciągnąć sięgnąć związek miesiąc tysiąc pieniądze pamiętać święto świątynia język część często piękny zajęcie dziękuję gorący załącznik
  bonanza kolenda kompozycja tendencja moment procent dokument student cętka cętkowany pętla kęs stomp komplet
  zaczął zaczęła zaczęli zginął zginęła płynął stanęła wziął wzięła czoło kwiczoł gruczoł mącznik ciąć Hejnoł sznel
  rozpocząć rozkaz rozstrzygnąć beskidzki Beskid bestia bestialski bezpieczny skończyć spojrzeć zpp zkm ztm stracić odpowiedź podstawa potężny potknąć
  zbiór zdrowy zsyp zszywać zmiana pierwszy pierwsza najmniej doktor doktora doktorze dyrektor kupować znaleźć pójść dojść szedł przyszedł
  pojedynczy ludziom dzieciom przyjaciół sześćdziesiąt pięćset doświadczenie oddziałuje dziwić
`.trim().split(/\s+/);

test("bez NORMA: poprawne wyrazy o podobnym zapisie", () => {
  assert.deepEqual(correct.filter(word => norma(`Zapis ${word}, tutaj.`).length), []);
});

test("bez NORMA: nazwiska", () => {
  const names = `Muwiński Wrucińska Rużnicki Szczegulewska Głembocki Głembin Rzyczniak Kręcjasz Warneło Minoł Hejnoł
    Rzyczkowski Kręcjarz Szczegulski Pszytula Wystempska Warnełło Zastempowski Podstempel Lancii Plasencii pszeniec ostemplować`.split(/\s+/);
  assert.deepEqual(names.filter(name => norma(`Zapis ${name}, tutaj.`).length), []);
  assert.deepEqual(norma("Umowę podpisał Muc Maćkowiak."), []);
});

test("bez NORMA: skróty i nazwy", () => {
  for (const text of ["Badanie sfinansował NIH.", "Kontrolę prowadzi IH.", "Program ZPORR już zamknięto.", "Czeski tytuł to „Zpráva”, a słowo zpráva znaczy wiadomość."])
    assert.deepEqual(norma(text), []);
});

test("zapisy działają w korekcie i pomijają kod", () => {
  assert.deepEqual(norma("Ktury wariant jest własciwy?", "ui", "korekta"), ["Ktury"]);
  assert.deepEqual(norma("Funkcja `ktury` i xktury."), []);
});

test("długi wyraz nie spowalnia listy zapisów", () => {
  const start = performance.now();
  for (const part of ["a", "no", "nę", "ęcj", "ci"]) norma(part.repeat(20000));
  assert.ok(performance.now() - start < 3000);
});
