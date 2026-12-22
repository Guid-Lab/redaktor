// Rzeczowniki, przy których „udzielić” nie ma krótszego odpowiednika: „udzielić kredytu”, „udzielić urlopu”.
// „Informacji”, „odpowiedzi”, „pomocy”, „zgody” i „wsparcia” tu nie ma: „poinformować”, „odpowiedzieć”, „pomóc”.
const nouns = "kredyt(?:u|ów)|pożycz(?:ki|ek)|ulgi?|dotacji|subwencji|gwarancji|licencji|sublicencji|akredytacji|koncesji|patent(?:u|ów)|zamówie(?:nia|ń)|urlop(?:u|ów)|pełnomocnictwa?|prokury|absolutorium|głosu|wywiad(?:u|ów)|lekcji|korepetycji|rabat(?:u|ów)|bonifikaty?|zniż(?:ki|ek)|ślub(?:u|ów)|azylu|nagany|czasu wolnego";
const edge = "(?![\\p{L}\\p{M}\\p{N}_-])";
const start = "(?<![\\p{L}\\p{M}\\p{N}_-])";

// Między czasownikiem a dopełnieniem stoi odbiorca albo przymiotnik: „udzielić pracownikowi zaległego urlopu”.
const recipient = `(?:się|mi|ci|mu|jej|nam|wam|im|pan[iu]|\\d+|dwóch|kilku|wielu|\\p{L}{2,}(?:owi|om|emu|ej|ego|[yi]ch|ie|ce|rze|dze|wo|(?<!pomo)cy))${edge}`;
const following = new RegExp(`^(?: +${recipient}){0,4}? +(?:${nouns})${edge}`, "iu");

// „Kredytu może udzielić bank”: dopełnienie na początku zdania lub po przecinku.
const adjective = `\\p{L}{2,}(?:ego|ej|[yi]ch)${edge}`;
const helper = `(?:się|nie|mi|ci|mu|jej|nam|wam|im|może|mogą|mógł|mogła|mogło|mogli|mogły|można|należy|trzeba|musi|muszą|powinn[aoy]|powinien|powinni|chce|chcą|też|także|również|tylko|wolno)${edge}`;
const preceding = new RegExp(`(?:^|[.!?:;,(•–—*#>-]) *(?:${adjective} +){0,2}(?:${nouns})(?: +${adjective}){0,2}(?: +${helper}){0,4} +$`, "iu");

export function grantName(text, match) {
  const stop = match.index + match[0].length;
  return following.test(text.slice(stop, stop + 120)) ||
    preceding.test(text.slice(Math.max(0, match.index - 120), match.index));
}
