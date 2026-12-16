# Kontrola gotowej redakcji

[redaktor](../README.md) › [dokumentacja](README.md) › kontrola gotowej redakcji

Przy złożonych przepisach i instrukcjach można użyć [dodatkowej kontroli](../references/kontrola.md).
Do polecenia i oryginału dołącz jedną gotową propozycję. Opcjonalnie dołącz wyniki
`node scripts/lint-pl.mjs projekt.txt --mode korekta --json`.
Sygnał `RJP-ZLOZENIE` wskazuje wybrane przymiotniki do sprawdzenia, np. „wielo-liniowy”.
Model sprawdza m.in. wyjątki, zakres warunków i bieg terminów, a następnie zwraca jedną wersję.
Skrypty same nie wysyłają dokumentów ani nie wywołują kolejnego modelu.
W osobnej sesji kontrola wymaga dodatkowego wywołania. Nie gwarantuje zachowania sensu.

Jeżeli kontrola przywróciła zawiłe zdanie, skorzystaj z [kontroli składni](../references/skladnia.md).
Sprawdź, czy podział na punkty zachowuje wspólny warunek. Przy zdaniach bezosobowych
odróżnij osobę wymienioną we wniosku od wykonawcy czynności. Nie zgaduj, kogo
dotyczy niejednoznaczny zaimek. Zmiany układu są pomocnicze.
