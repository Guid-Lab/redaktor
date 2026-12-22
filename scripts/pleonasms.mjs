const word = source => new RegExp(`(?<![\\p{L}\\p{N}_])(?:${source})(?![\\p{L}\\p{N}_])`, "giu");
const L = "\\p{L}";
const singular = "y|ego|emu|ym";
const masculine = `${singular}|e|ych|ymi`;
const noun = "u|owi|em|ie|y|ów|om|ami|ach";
const monthIn = "styczniu|lutym|marcu|kwietniu|maju|czerwcu|lipcu|sierpniu|wrześniu|październiku|listopadzie|grudniu";

const span = `(?:okres|kwartał)(?:${noun})?|(?:godzin|minut|sekund)(?:a|y|ę|ą)?|godzinie|minucie|sekundzie|tydzień|tygodni(?:a|u|e|em)?|miesiąc(?:a|u|em|e)?|miesięcy|rok(?:u|iem)?|lata?|dzień|dni|dob(?:a|y|ę|ą)`;
const kindOfTime = `(?:${L}+(?:ego|[nc]ia)|pracy|jazdy|nauki|gry|służby|reakcji|odpowiedzi|lotu|postoju|podróży|pobytu|snu|emisji|dostępu|UTC|GMT|CES?T)(?!${L})`;

const pleonasms = [
  `(?:${span}) +czasu(?! +${kindOfTime})`,
  `(?:wy)?cof[an]${L}* +(?:się +)?(?:do +tyłu|w +tył|wstecz)`,
  `(?:po)?wr[óa]c${L}* +(?:się +)?z +powrotem`,
  `kontynu(?:ować|ował${L}*|uj${L}*|owan${L}+) +dalej(?! +idąc)`,
  `fakt(?: +autentyczny|u +autentycznego|owi +autentycznemu|em +autentycznym|y +autentyczne|(?:ów|ach) +autentycznych|om +autentycznym|ami +autentycznymi)|fakcie +autentycznym`,
  `autentyczn(?:${masculine}) +(?:fakt(?:${noun})?|fakcie)`,
  `akwen(?:${noun})? +wodn(?:${masculine})|wodn(?:${masculine}) +akwen(?:${noun})?`,
  `pełn(?:${masculine}) +komplet(?:u|owi|em|y|ów|om|ami|ach)?|w +pełni +kompletn${L}*`,
  `potencjaln(?:a|ej|ą|e|ych|ym|ymi) +możliwoś(?:ć|ci|cią|ciom|ciami|ciach)`,
  `(?:naj)?bardziej +optymaln(?!iej)${L}*|(?=(?:naj)?optymalniej)(?<!bardziej +)(?:naj)?optymalniej(?:s[zi]${L}*)?`,
  `wzajemn(?:a|ej|ą) +współprac(?:a|y|ę|ą)`,
  `(?:darmow|bezpłatn)(?:${masculine}) +gratis(?:${noun})?`,
  `w +miesiącu +(?:${monthIn})`,
].map(word);

const degree = "sz(?:y|a|e|ą|ego|ej|emu|ym|ych|ymi)|si";
const short = "lep|gor|więk|wyż|niż|dłuż|krót|szer|węż|grub|głęb|cień|szyb|droż|tań|prost|bliż|cięż|słab|mil|now|bogat|częst|rzad|gęst|tward|śwież|zdrow|chud|płyt|czyst|cich";
const comparedAdverb = "lepiej|gorzej|(?:łatwi|trudni|szybci|części|skuteczni|dokładni|wyraźni|wygodni|bezpieczni|sprawni|efektywni|optymalni)ej";
const doubled = word(`(?:najbardziej|(?=bardziej)(?<!tym +)bardziej) +(?!(?:dzisi|tut|tamt|teraźni|zmni|pomni|umni)ej)(?:naj)?(?:(?:${short})(?:${degree})|${L}+ej(?:${degree})|${comparedAdverb})`);

export { pleonasms, doubled };
