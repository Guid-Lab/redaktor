// Przeciwstawienie „to nie X, to Y”, „nie chodzi o X, ale o Y” i „nie tylko X, ale także Y”.
const start = "(?<![\\p{L}\\p{N}_])";
const end = "(?![\\p{L}\\p{N}_])";

// Kropka po skrócie („np. cena”) i w środku zapisu („3.5”) nie kończy zdania.
const short = `(?<=${start}(?:np|tzw|tj|m\\.in|ok|itp|itd|ul|św|prof|dr|nr))\\.`;
const inside = `(?:[^.!?…]|\\.(?=\\S)|${short}){0,400}?`;

// „Jeśli to nie pomoże, to zadzwoń” jest warunkiem.
const condition = `(?<!${start}(?:jeśli|jeżeli|gdy|gdyby|skoro|kiedy|jak|póki|dopóki|jeżeliby|jeśliby)(?: \\p{L}+){0,4} )`;
const redefined = `${condition}${start}to nie (?:(?:jest|są|był[aoy]?) )?\\p{L}+(?: \\p{L}+){0,3}(?:,| [–—-]) to(?! (?:znaczy|się)${end})(?=\\s)`;
const aim = `${start}nie chodzi (?:tylko |jedynie |wyłącznie )?o ${inside}, (?:ale|lecz|tylko|chodzi) (?:także |też |również |przede wszystkim )?o${end}`;
const extended = `${start}nie tylko${end}${inside}${start}ale${end}`;

export const contrast = `${redefined}|${aim}|${extended}`;
