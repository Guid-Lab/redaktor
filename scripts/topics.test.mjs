import { test } from "node:test";
import assert from "node:assert/strict";
import { audit, reportAudit } from "./audit-pl.mjs";
import { clock } from "./cpu-clock.mjs";

const run = (x, y, markdown = true) => audit(x, y, { markdown: [markdown, markdown] }).changes;
const topics = (x, y, markdown) => run(x, y, markdown).filter(c => c.id === "TEMAT" || c.id === "PODSTAWA");

// Inny temat albo inna podstawa, w obu kierunkach.
for (const [a, b] of [
  ["W sprawie opłat zadzwoń do biura.", "W sprawie kar zadzwoń do biura."],
  ["Co do opłat mamy uwagi.", "Co do kar mamy uwagi."],
  ["Jeśli chodzi o opłaty, klient nie płaci.", "Co do kar klient nie płaci."],
  ["W sprawie faktury napisz do księgowości.", "W sprawie umowy napisz do księgowości."],
  ["Napisz do nas w sprawie faktury.", "Napisz do nas w sprawie umowy."],
  ["Zadzwoń w kwestii dostawy.", "Zadzwoń w kwestii zwrotu."],
  ["Przyjęto uchwałę w sprawie budżetu.", "Przyjęto uchwałę w sprawie podatków."],
  ["Skargę w sprawie hałasu złóż w urzędzie.", "Skargę w sprawie śmieci złóż w urzędzie."],
  ["Zadzwoń w sprawie opłat i kar.", "Zadzwoń w sprawie opłat."],
  ["Pytania w sprawie rekrutacji wyślij mejlem.", "Pytania w sprawie wypłat wyślij mejlem."],
  ["Rozporządzenie w sprawie odpadów obowiązuje od maja.", "Rozporządzenie w sprawie opakowań obowiązuje od maja."],
  ["Zgodnie z umową klient płaci z góry.", "Według cennika klient płaci z góry."],
  ["Zgodnie z umową klient płaci z góry.", "Zgodnie z cennikiem klient płaci z góry."],
  ["Zgodnie z umową klient płaci z góry.", "Klient płaci z góry."],
  ["Według umowy klient płaci z góry.", "Klient płaci z góry."],
  ["Na podstawie umowy naliczymy karę.", "Na podstawie regulaminu naliczymy karę."],
  ["Opłatę naliczamy według cennika.", "Opłatę naliczamy według umowy."],
  ["Opłatę naliczamy według cennika.", "Opłatę naliczamy."],
  ["Na mocy uchwały zarząd sprzeda działkę.", "Na mocy ustawy zarząd sprzeda działkę."],
  ["W myśl regulaminu zwrot jest płatny.", "W myśl ustawy zwrot jest płatny."],
  ["Zgodnie z umową klient płaci z góry.", "Wbrew umowie klient płaci z góry."],
  ["Niezgodnie z umową klient płaci z góry.", "Zgodnie z umową klient płaci z góry."],
  ["Zgodnie z aneksem termin mija w maju.", "Zgodnie z umową termin mija w maju."],
  ["Pismo dotyczące opłat wyślij do biura.", "Pismo dotyczące kar wyślij do biura."],
  ["Zebranie na temat budżetu odbędzie się w piątek.", "Zebranie na temat remontu odbędzie się w piątek."],
  ["W sprawie opłat pisz do biura. W sprawie kar pisz do sądu.", "W sprawie kar pisz do biura. W sprawie opłat pisz do sądu."],
  ["Zgodnie z umową klient płaci z góry. Według cennika kurs kosztuje 100 zł.", "Zgodnie z cennikiem klient płaci z góry. Według umowy kurs kosztuje 100 zł."],
  ["Zgodnie z umową i regulaminem zwrot jest płatny.", "Zgodnie z umową zwrot jest płatny."],
  ["Opłatę nalicza się według wagi.", "Opłatę nalicza się według odległości."],
  ["Zgodnie z art. 5 ustawy klient płaci z góry.", "Zgodnie z art. 5 rozporządzenia klient płaci z góry."],
  ["Zgodnie z postanowieniami umowy zwrot jest płatny.", "Zgodnie z postanowieniami regulaminu zwrot jest płatny."],
  ["Klient płaci z góry.", "Zgodnie z regulaminem klient płaci z góry."],
  ["Biuro działa na podstawie statutu.", "Biuro działa na podstawie uchwały."],
  ["Wbrew umowie firma nie oddała kaucji.", "Zgodnie z umową firma nie oddała kaucji."],
  ["Zgodnie z RODO usuwamy dane po roku.", "Zgodnie z KC usuwamy dane po roku."],
  ["Skarga dotycząca hałasu trafiła do urzędu.", "Skarga dotycząca śmieci trafiła do urzędu."],
  ["Zamówienie realizujemy na podstawie umowy.", "Zamówienie realizujemy na podstawie faktury."],
  ["Napisz do nas w sprawie zwrotu. Odpowiemy w ciągu 3 dni.", "Napisz do nas w sprawie reklamacji. Odpowiemy w ciągu 3 dni."],
  ["Zgodnie z kosztorysem remont kosztuje 5000 zł.", "Remont kosztuje 5000 zł."],
  ["Zgodnie z § 5 regulaminu zwrot jest płatny.", "Zgodnie z § 5 umowy zwrot jest płatny."],
  ["Dostęp przyznajemy na podstawie decyzji dyrektora.", "Dostęp przyznajemy na podstawie wniosku dyrektora."],
  ["Dane przetwarzamy na podstawie zgody.", "Dane przetwarzamy na podstawie umowy."],
  ["Szkolenie dotyczące bezpieczeństwa jest obowiązkowe.", "Szkolenie dotyczące sprzedaży jest obowiązkowe."],
  ["Usługi w zakresie transportu są drogie.", "Usługi w zakresie sprzątania są drogie."],
  ["Jeśli chodzi o termin, zadzwoń do biura.", "Jeśli chodzi o cenę, zadzwoń do biura."],
  ["Działamy zgodnie z prawem.", "Działamy niezgodnie z prawem."],
  ["Pliki ułóż według daty.", "Pliki ułóż według nazwy."],
  ["Odnośnie do faktury proszę o kontakt.", "Odnośnie do umowy proszę o kontakt."],
  ["Zgodnie z wyrokiem sądu dłużnik zapłaci 500 zł.", "Zgodnie z ugodą dłużnik zapłaci 500 zł."],
  ["Wpłata zgodnie z harmonogramem.", "Wpłata zgodnie z umową."],
  ["Zgodnie z ustawą Prawo zamówień publicznych składamy ofertę.", "Zgodnie z ustawą składamy ofertę."],
  ["Decyzja w sprawie stypendium zapadnie w maju.", "Decyzja w sprawie czynszu zapadnie w maju."],
  ["Na podstawie art. 5 ustawy o VAT naliczamy podatek.", "Na podstawie art. 5 ustawy o CIT naliczamy podatek."],
  ["Zgodnie z ustawą o lasach zakazano wycinki.", "Zgodnie z ustawą o drogach zakazano wycinki."],
  ["Zgodnie z uchwałą Rady Miasta opłata wzrośnie.", "Zgodnie z uchwałą zarządu opłata wzrośnie."],
  ["Na podstawie umowy najmu płacisz czynsz.", "Na podstawie umowy dzierżawy płacisz czynsz."],
  ["Zgodnie z instrukcją producenta dolej wody.", "Zgodnie z instrukcją serwisu dolej wody."],
  ["Zgodnie z Kodeksem pracy urlop trwa 20 dni.", "Zgodnie z Kodeksem cywilnym urlop trwa 20 dni."],
  ["Zgodnie z wyrokiem sądu apelacyjnego płacisz karę.", "Zgodnie z wyrokiem sądu okręgowego płacisz karę."],
  ["W sprawie zwrotu kosztów zadzwoń.", "W sprawie zwrotu podręczników zadzwoń."],
  ["Zgodnie z umową kredytu płacisz odsetki.", "Zgodnie z umową pożyczki płacisz odsetki."],
  ["W sprawie anulowania zamówienia zadzwoń.", "W sprawie złożenia zamówienia zadzwoń."],
  ["W sprawie zmiany adresu zadzwoń.", "W sprawie zmiany nazwiska zadzwoń."],
  ["Na podstawie umowy o pracę dostajesz pensję.", "Na podstawie umowy o dzieło dostajesz pensję."],
  ["Na podstawie umowy zlecenia dostajesz pensję.", "Na podstawie umowy sprzedaży dostajesz pensję."],
  ["Opłatę naliczamy zgodnie z regulaminem sklepu.", "Opłatę naliczamy zgodnie z regulaminem konkursu."],
  ["Pismo w sprawie przyznania dodatku trafiło do biura.", "Pismo w sprawie odebrania dodatku trafiło do biura."],
  ["Działamy na podstawie ustawy o lasach.", "Działamy na podstawie ustawy o drogach publicznych."],
  ["Zgodnie z zarządzeniem dyrektora szkoła będzie zamknięta.", "Zgodnie z zarządzeniem burmistrza szkoła będzie zamknięta."],
  ["Według zaleceń lekarza bierz lek rano.", "Bierz lek rano."],
  ["Według zaleceń lekarza bierz lek rano.", "Według zaleceń farmaceuty bierz lek rano."],
  ["Zgodnie z wytycznymi ministerstwa zajęcia trwają 45 minut.", "Zajęcia trwają 45 minut."],
  ["Na podstawie art. 118 Kodeksu cywilnego żądamy zapłaty.", "Na podstawie art. 118 Kodeksu karnego żądamy zapłaty."],
]) test("zmiana tematu lub podstawy: " + a + " → " + b, () => {
  for (const markdown of [true, false])
    for (const [x, y] of [[a, b], [b, a]]) assert.ok(topics(x, y, markdown).length, x + " → " + y);
});

// To samo w innym zapisie albo innym szyku.
for (const [a, b] of [
  ["Zgodnie z obietnicą wysyłam plan.", "Wysyłam plan."],
  ["W sprawie opłat zadzwoń do biura.", "Zadzwoń do biura w sprawie opłat."],
  ["W temacie opłat zadzwoń do biura.", "Co do opłat zadzwoń do biura."],
  ["W kwestii opłaty zadzwoń do biura.", "W sprawie opłaty zadzwoń do biura."],
  ["Jeśli chodzi o opłaty, zadzwoń do biura.", "W sprawie opłat zadzwoń do biura."],
  ["W sprawie opłat prosimy o kontakt z biurem.", "W sprawie opłat skontaktuj się z biurem."],
  ["Zgodnie z umową klient płaci z góry.", "Klient płaci z góry zgodnie z umową."],
  ["Zgodnie z umową klient płaci z góry.", "Według umowy klient płaci z góry."],
  ["Na podstawie umowy naliczymy karę.", "Zgodnie z umową naliczymy karę."],
  ["W myśl regulaminu zwrot jest płatny.", "Według regulaminu zwrot jest płatny."],
  ["Opłatę naliczamy według cennika.", "Według cennika naliczamy opłatę."],
  ["Stosownie do umowy klient płaci z góry.", "Zgodnie z umową klient płaci z góry."],
  ["Zgodnie z postanowieniami umowy klient płaci z góry.", "Zgodnie z umową klient płaci z góry."],
  ["Zgodnie z zapisami umowy klient płaci z góry.", "Umowa stanowi, że klient płaci z góry."],
  ["Zgodnie z życzeniem wysyłam plan.", "Wysyłam plan zgodnie z życzeniem."],
  ["Zgodnie z treścią regulaminu zwrot jest płatny.", "Według regulaminu zwrot jest płatny."],
  ["W sprawie opłat za śmieci zadzwoń do biura.", "Zadzwoń do biura w sprawie opłat za śmieci."],
  ["W zakresie opłat nie mamy uwag.", "Nie mamy uwag do opłat."],
  ["Informacja w sprawie rekrutacji jest na stronie.", "Informacja o rekrutacji jest na stronie."],
  ["Przyjęto uchwałę w sprawie budżetu.", "Przyjęto uchwałę budżetową."],
  ["Zgodnie z art. 5 ustawy klient płaci z góry.", "Według art. 5 ustawy klient płaci z góry."],
  ["Jeśli chodzi o opłaty, są niskie.", "Opłaty są niskie."],
  ["Co do terminu, jest krótki.", "Termin jest krótki."],
  ["W odniesieniu do terminu decyduje umowa.", "O terminie decyduje umowa."],
  ["Na podstawie badań stwierdzono wzrost.", "Badania wykazały wzrost."],
  ["Zgodnie z obowiązującymi przepisami płacisz podatek.", "Zgodnie z przepisami płacisz podatek."],
  ["Pismo dotyczące opłat wyślij do biura.", "Pismo w sprawie opłat wyślij do biura."],
  ["Informacje na temat opłat są na stronie.", "Informacje o opłatach są na stronie."],
  ["Według umowy klient płaci z góry. Według umowy dostaje też fakturę.", "Według umowy klient płaci z góry i dostaje fakturę."],
  ["Zgodnie z umową klient płaci z góry.", "Umowa przewiduje, że klient płaci z góry."],
  ["Zgodnie z regulaminem zwrot jest płatny.", "Regulamin mówi, że zwrot jest płatny."],
  ["W umowie zapisano, że klient płaci z góry.", "Zgodnie z umową klient płaci z góry."],
  ["Na podstawie badań stwierdzono wzrost.", "Według badań nastąpił wzrost."],
  ["Co do zasady klient płaci z góry.", "Zwykle klient płaci z góry."],
  ["Co do zasady klient płaci z góry.", "Klient zasadniczo płaci z góry."],
  ["Wszystko zgadza się co do grosza.", "Wszystko dokładnie się zgadza."],
  ["Zgodnie z obowiązującymi przepisami płacisz podatek.", "Płacisz podatek."],
  ["Zgodnie z obowiązującymi przepisami prawa płacisz podatek.", "Zgodnie z prawem płacisz podatek."],
  ["Wyniki podano według stanu na 1 maja.", "Podano wyniki na 1 maja."],
  ["Umowę zawarto w dniu 5 maja. Zgodnie z nią klient płaci z góry.", "Umowę zawarto 5 maja. Zgodnie z umową klient płaci z góry."],
  ["Zgodnie z Regulaminem zwrot jest płatny.", "Zgodnie z regulaminem zwrot jest płatny."],
  ["W sprawie opłat pisz do biura. W sprawie kar pisz do sądu.", "W sprawie kar pisz do sądu. W sprawie opłat pisz do biura."],
  ["W sprawie opłat pisz do biura. W sprawie opłat możesz też zadzwonić.", "W sprawie opłat pisz do biura lub zadzwoń."],
  ["Zgodnie z instrukcją wyłącz prąd.", "Wyłącz prąd zgodnie z instrukcją."],
  ["Zgodnie z ustawą z dnia 5 maja 2020 r. płacisz podatek.", "Zgodnie z ustawą z 5 maja 2020 r. płacisz podatek."],
  ["Zgodnie z zawartą umową klient płaci z góry.", "Zgodnie z umową klient płaci z góry."],
  ["Zgodnie z nowym regulaminem zwrot jest płatny.", "Według nowego regulaminu zwrot jest płatny."],
  ["Na podstawie art. 5 ust. 2 ustawy wzywamy do zapłaty.", "Wzywamy do zapłaty na podstawie art. 5 ust. 2 ustawy."],
  ["Praca w zakresie 5–10 godzin jest płatna.", "Praca w zakresie od 5 do 10 godzin jest płatna."],
  ["Nie działa zgodnie z umową.", "Działa niezgodnie z umową."],
  ["Nie prowadzimy działań w zakresie reklamy.", "Nie prowadzimy działań reklamowych."],
  ["W ramach kontroli w zakresie opłat sprawdzimy faktury.", "Podczas kontroli opłat sprawdzimy faktury."],
  ["Wnioski dotyczące zwrotu kosztów wyślij pocztą.", "Wnioski o zwrot kosztów wyślij pocztą."],
  ["Zgodnie z życzeniem klienta zmieniliśmy kolor.", "Zgodnie z prośbą klienta zmieniliśmy kolor."],
  ["W sprawie reklamacji zadzwoń.", "Jeśli chcesz złożyć reklamację, zadzwoń."],
  ["W oparciu o umowę naliczymy karę.", "Na podstawie umowy naliczymy karę."],
  ["Zgodnie z zamówieniem wysyłamy 5 książek.", "Wysyłamy zamówione książki: 5 sztuk."],
  ["Zgodnie z kosztorysem remont kosztuje 5000 zł.", "W kosztorysie remont wyceniono na 5000 zł."],
  ["Dane przetwarzamy na podstawie zgody.", "Przetwarzamy dane za zgodą użytkownika."],
  ["Pliki ułóż według daty.", "Ułóż pliki według dat."],
  ["Szkolenie dotyczące bezpieczeństwa jest obowiązkowe.", "Szkolenie o bezpieczeństwie jest obowiązkowe."],
  ["Odnośnie faktury proszę o kontakt.", "W sprawie faktury proszę o kontakt."],
  ["Zgodnie z nową, podpisaną w maju umową klient płaci z góry.", "Zgodnie z nową umową podpisaną w maju klient płaci z góry."],
  ["Zgodnie z zasadami ruchu drogowego jedź prawą stroną.", "Jedź prawą stroną zgodnie z zasadami ruchu."],
  ["W sprawie niezapłaconej faktury zadzwoń.", "W sprawie niezapłaconych faktur zadzwoń."],
  ["W zakresie ubezpieczenia decyduje polisa.", "O ubezpieczeniu decyduje polisa."],
  ["Zgodnie z ustaleniami wysyłam ofertę.", "Wysyłam ofertę zgodnie z ustaleniami."],
  ["Zgodnie z naszymi ustaleniami przesyłam umowę.", "Jak ustaliliśmy, przesyłam umowę."],
  ["Według mnie umowa jest dobra.", "Moim zdaniem umowa jest dobra."],
  ["Zgodnie ze statutem zebranie zwołuje zarząd.", "Według statutu zebranie zwołuje zarząd."],
  ["Zgodnie ze statutem zebranie zwołuje zarząd.", "Statut powierza zwołanie zebrania zarządowi."],
  ["Postępowanie toczy się zgodnie z Kodeksem postępowania administracyjnego.", "Postępowanie toczy się według k.p.a."],
  ["Zgodnie z Kodeksem pracy urlop trwa 20 dni.", "Zgodnie z KP urlop trwa 20 dni."],
  ["Na podstawie umowy z 5 maja naliczymy karę.", "Naliczymy karę na podstawie umowy z 5 maja."],
  ["W odniesieniu do Pani pisma wyjaśniamy zasady.", "W sprawie Pani pisma wyjaśniamy zasady."],
  ["W sprawie Państwa wniosku decyzja zapadnie w maju.", "Decyzja w sprawie Państwa wniosku zapadnie w maju."],
  ["Zgodnie z decyzją nr 5/2026 opłata wynosi 100 zł.", "Według decyzji nr 5/2026 opłata wynosi 100 zł."],
  ["Kontakt w sprawie współpracy: biuro@firma.pl", "W sprawie współpracy pisz na biuro@firma.pl"],
  ["Zgodnie z ofertą montaż jest bezpłatny.", "Montaż jest bezpłatny, tak jak w ofercie."],
  ["Zgodnie z polityką prywatności usuwamy dane.", "Usuwamy dane zgodnie z Polityką prywatności."],
  ["W nawiązaniu do pisma z 5 maja w sprawie opłat informujemy, że wniosek rozpatrzymy w maju.", "Odpowiadamy na pismo z 5 maja o opłatach. Wniosek rozpatrzymy w maju."],
  ["Zgodnie z art. 104 Kodeksu postępowania administracyjnego organ wydaje decyzję.", "Organ wydaje decyzję na podstawie art. 104 k.p.a."],
  ["Na podstawie art. 6 ust. 1 lit. b RODO przetwarzamy dane.", "Przetwarzamy dane zgodnie z art. 6 ust. 1 lit. b RODO."],
  ["Zgodnie z regulaminem konkursu praca powinna mieć 5 stron.", "Regulamin konkursu wymaga 5 stron pracy."],
  ["Wniosek dotyczący przyznania dodatku składa pracownik.", "Wniosek o dodatek składa pracownik."],
  ["Wniosek dotyczący przyznania dodatku składa pracownik.", "Pracownik składa wniosek o przyznanie dodatku."],
  ["Zgodnie z powyższym wniosek odrzucamy.", "Dlatego odrzucamy wniosek."],
  ["W świetle powyższego wniosek odrzucamy.", "Dlatego wniosek odrzucamy."],
  ["Dokumentacja dotycząca budowy drogi jest w urzędzie.", "Dokumenty budowy drogi są w urzędzie."],
  ["W zakresie dotyczącym kosztów wniosek jest niepełny.", "Wniosek jest niepełny w części o kosztach."],
  ["W kontekście zmian klimatu miasto sadzi drzewa.", "Z powodu zmian klimatu miasto sadzi drzewa."],
  ["Zgodnie z planem otwarcie odbędzie się w maju.", "Otwarcie odbędzie się w maju."],
  ["Wybierz kolor według uznania.", "Wybierz kolor, jaki chcesz."],
  ["Zgodnie z zaleceniem lekarza bierz lek rano.", "Bierz lek rano, tak jak zalecił lekarz."],
  ["Zgodnie z postanowieniem sądu dłużnik płaci 500 zł.", "Sąd postanowił, że dłużnik płaci 500 zł."],
  ["W myśl ustawy o ochronie przyrody zakazano wycinki.", "Ustawa o ochronie przyrody zakazuje wycinki."],
  ["Zgodnie z uchwałą Rady Miasta opłata wzrośnie.", "Opłata wzrośnie zgodnie z uchwałą Rady."],
  ["Zgodnie z uchwałą Rady Miasta opłata wzrośnie.", "Rada Miasta uchwaliła wyższą opłatę."],
  ["Zamówienie zrealizujemy zgodnie ze złożoną ofertą.", "Zamówienie zrealizujemy zgodnie z ofertą."],
  ["Pytania dotyczące oferty kieruj do działu sprzedaży.", "Jeśli masz pytania o ofertę, napisz do działu sprzedaży."],
  ["W sprawach dotyczących opłat dzwoń do biura.", "W sprawie opłat dzwoń do biura."],
  ["Informacja dotycząca przetwarzania danych osobowych", "Informacja o przetwarzaniu danych osobowych"],
  ["Umowę zawarto na podstawie ustawy Prawo zamówień publicznych.", "Umowę zawarto zgodnie z Prawem zamówień publicznych."],
  ["Zgodnie z ustawą o VAT naliczamy podatek.", "Według ustawy o podatku od towarów i usług naliczamy podatek."],
  ["W oparciu o zebrane dane przygotowaliśmy raport.", "Na podstawie zebranych danych przygotowaliśmy raport."],
  ["W oparciu o doświadczenie dobierzemy sprzęt.", "Dobierzemy sprzęt, korzystając z doświadczenia."],
  ["Na podstawie złożonych dokumentów przyznano dodatek.", "Po sprawdzeniu dokumentów przyznano dodatek."],
  ["Zgodnie z warunkami gwarancji naprawa jest bezpłatna.", "Gwarancja obejmuje bezpłatną naprawę."],
  ["Zgodnie z § 5 ust. 2 umowy klient płaci karę.", "Klient płaci karę (§ 5 ust. 2 umowy)."],
  ["Instrukcja dotycząca obsługi pieca jest w kuchni.", "Instrukcja obsługi pieca jest w kuchni."],
  ["Zgodnie z wytycznymi ministerstwa zajęcia trwają 45 minut.", "Zajęcia trwają 45 minut według wytycznych ministerstwa."],
  ["W sprawie: opłaty za wodę", "Dotyczy: opłaty za wodę"],
  ["Decyzja w sprawie przyznania stypendium zapadnie w maju.", "Decyzja o przyznaniu stypendium zapadnie w maju."],
  ["Decyzja w sprawie stypendium zapadnie w maju.", "O stypendium zdecydujemy w maju."],
  ["Zgodnie z poleceniem wyłączyłem serwer.", "Wyłączyłem serwer zgodnie z instrukcją."],
  ["Co do meritum skarga jest zasadna.", "Skarga jest zasadna."],
  ["Działając na podstawie pełnomocnictwa, wnoszę skargę.", "Jako pełnomocnik wnoszę skargę."],
  ["Działając na podstawie pełnomocnictwa, wnoszę skargę.", "Na podstawie pełnomocnictwa wnoszę skargę."],
  ["W sprawie udzielenia informacji zadzwoń.", "W sprawie informacji zadzwoń."],
  ["W sprawie zwrotu środków zadzwoń.", "W sprawie zwrotu pieniędzy zadzwoń."],
  ["Zgodnie z umową opłaty rosną.", "Zgodnie z umową należności rosną."],
  ["Zgodnie z umową firma płaci karę.", "Zgodnie z umową spółka płaci karę."],
  ["Zgodnie z umową klient płaci karę.", "Zgodnie z umową zapłaci klient."],
  ["Zgodnie z regulaminem wniosek składasz w maju.", "Zgodnie z regulaminem w maju składasz wniosek."],
  ["Zgodnie z umową najmu płacisz czynsz.", "Zgodnie z umową płacisz czynsz."],
  ["Zgodnie z ustawą z dnia 7 lipca 1994 r. Prawo budowlane płacisz karę.", "Zgodnie z Prawem budowlanym płacisz karę."],
  ["Zgodnie z ustawą Prawo budowlane płacisz karę.", "Zgodnie z Prawem budowlanym płacisz karę."],
  ["Zgodnie z regulaminem usługi zwrot jest płatny.", "Zgodnie z regulaminem serwisu usługi zwrot jest płatny."],
  ["Na podstawie umowy o pracę dostajesz pensję.", "Zgodnie z umową o pracę dostajesz wynagrodzenie."],
  ["W sprawie zwrotu kosztów podróży zadzwoń.", "W sprawie kosztów podróży zadzwoń."],
  ["Zgodnie z decyzją dyrektora szkoła będzie zamknięta.", "Zgodnie z decyzją dyrekcji szkoła będzie zamknięta."],
  ["Zgodnie z decyzją wójta gminy opłata wzrośnie.", "Zgodnie z decyzją wójta opłata wzrośnie."],
  ["Zgodnie z umową usługi świadczy firma.", "Zgodnie z umową firma świadczy usługi."],
  ["Zgodnie z regulaminem zwroty przyjmuje biuro.", "Zgodnie z regulaminem reklamacje i zwroty przyjmuje biuro."],
  ["W sprawie reklamacji towaru zadzwoń.", "W sprawie reklamacji produktu zadzwoń."],
  ["Zgodnie ze wskazówkami mechanika wymień olej.", "Według wskazówek mechanika wymień olej."],
  ["Zgodnie ze wskazówkami mechanika wymień olej.", "Wymień olej, jak wskazał mechanik."],
  ["Zgodnie z umową kupna sprzedaży płacisz 5000 zł.", "Zgodnie z umową kupna-sprzedaży płacisz 5000 zł."],
  ["Zgodnie z Kodeksem cywilnym umowa jest ważna.", "Według kodeksu cywilnego umowa jest ważna."],
  ["W sprawie wymiany licznika wody dzwoń do nas.", "W sprawie wymiany wodomierza dzwoń do nas."],
]) test("ten sam temat lub ta sama podstawa: " + a + " → " + b, () => {
  for (const markdown of [true, false])
    for (const [x, y] of [[a, b], [b, a]]) assert.deepEqual(topics(x, y, markdown), [], x + " → " + y);
});

test("miejsce i treść zgłoszenia", () => {
  for (const [a, b, id, before, after] of [
    ["W sprawie opłat zadzwoń do biura.", "W sprawie kar zadzwoń do biura.", "TEMAT", [1, 1, "W sprawie opłat"], [1, 1, "W sprawie kar"]],
    ["Wstęp.\n\nZgodnie z umową klient płaci z góry.", "Wstęp.\n\nKlient płaci z góry.", "PODSTAWA", [3, 1, "Zgodnie z umową"], null],
    ["Klient płaci z góry.", "Klient płaci z góry zgodnie z cennikiem.", "PODSTAWA", null, [1, 21, "zgodnie z cennikiem"]],
    ["😀 **Uwaga.** Opłatę naliczamy według *cennika*.", "😀 **Uwaga.** Opłatę naliczamy według *umowy*.", "PODSTAWA", [1, 31, "według *cennika*"], [1, 31, "według *umowy*"]],
    ["Zgodnie z umową klient płaci z góry.", "Wbrew umowie klient płaci z góry.", "PODSTAWA", [1, 1, "Zgodnie z umową"], [1, 1, "Wbrew umowie"]],
  ]) {
    const found = topics(a, b), place = (x) => x && [x.line, x.column, x.frag];
    assert.deepEqual(found.map(c => [c.id, place(c.before), place(c.after)]), [[id, before, after]], a);
    assert.match(reportAudit(audit(a, b, { markdown: [true, true] })), new RegExp(id));
  }
});

test("zmiana w jednym z wielu zdań daje jedno zgłoszenie", () => {
  const names = ["opłat", "kar", "umów", "faktur", "zwrotów", "dostaw", "reklamacji", "płatności"];
  const text = names.map((x, i) => `W sprawie ${x} zadzwoń pod numer ${100 + i}.`).join("\n\n");
  assert.deepEqual(topics(text, text.replace("sprawie faktur", "sprawie gwarancji")).map(c => [c.before.line, c.after.frag]), [[7, "W sprawie gwarancji"]]);
});

test("zamieniona treść dwóch tematów daje jedno zgłoszenie", () => {
  const a = "W sprawie opłat pisz do biura. W sprawie kar pisz do sądu.";
  assert.equal(topics(a, "W sprawie opłat pisz do sądu. W sprawie kar pisz do biura.").length, 1);
  assert.deepEqual(topics(a, "W sprawie kar pisz do sądu. W sprawie opłat pisz do biura."), []);
});

test("osobę, raport i numer przepisu porównują inne sygnały", () => {
  assert.deepEqual(run("Według producenta lek działa.", "Według lekarza lek działa.").map(c => c.id), ["ZRODLO"]);
  assert.deepEqual(topics("Zgodnie z art. 5 ustawy płacisz podatek.", "Zgodnie z art. 6 ustawy płacisz podatek."), []);
});

test("długi tekst z wieloma tematami", () => {
  const names = ["opłat", "kar", "umów", "faktur", "zwrotów", "dostaw"];
  const text = Array.from({ length: 600 }, (_, i) => `W sprawie ${names[i % 6]} zgodnie z regulaminem zadzwoń do biura numer ${i}.`).join(" ");
  const start = clock();
  assert.equal(topics(text, text.replace("sprawie kar zgodnie z regulaminem zadzwoń do biura numer 301.", "sprawie reklam zgodnie z regulaminem zadzwoń do biura numer 301.")).length, 1);
  assert.ok(clock() - start < 20000);
});
