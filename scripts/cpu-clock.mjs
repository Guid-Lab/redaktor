// Zegar do testów szybkości. Mierzy czas procesora, a nie czas zegarowy, i przelicza go
// na tempo komputera, na którym ustalono limity. Dzięki temu obciążona lub wolniejsza
// maszyna w CI nie daje fałszywego błędu, a wzrost kwadratowy nadal przekracza limit.
//
// Tempo mierzą dwa wzorcowe zadania. Wyrażenie regularne pokazuje wolniejszy procesor.
// Tworzenie wielu krótkich napisów pokazuje obciążenie maszyny: gdy obok działają inne
// procesy, pamięć i odśmiecanie zwalniają ten wzorzec tak samo jak audyt, a wyrażenie
// regularne prawie wcale. Tempo mierzymy przy każdym odczycie zegara, a odcinek między
// dwoma odczytami dzielimy przez wolniejsze z dwóch temp na jego końcach. Czas pomiaru
// tempa nie wlicza się do wyniku.

const used = () => {
  const { user, system } = process.cpuUsage();
  return (user + system) / 1000;
};

// Czasy wzorcowych zadań w milisekundach na komputerze, na którym ustalono limity.
const reference = { search: 25, memory: 65 };

function search() {
  const text = "Wniosek z 12 maja 2026 r. złóż do 15 zł, nie później niż w piątek. ".repeat(60000);
  const from = used();
  let found = 0;
  for (const part of text.matchAll(/(?<![\p{L}\d])(?:nie|do|od)\s+(\p{L}+|\d+)/giu)) found += part[1].length;
  if (!found) throw new Error("Pusty pomiar");
  return used() - from;
}

function memory() {
  const from = used();
  const kept = new Map();
  let found = 0;
  for (let i = 0; i < 50000; i++) {
    const words = `Pokój ${i} ma ${i % 40 + 10} m². Opłata ${i} wynosi ${i % 90 + 5} zł.`.split(/\s+/u).map((x) => x.toLowerCase());
    kept.set(words[1] + ":" + (i % 5000), words);
    found += words.length;
  }
  if (!found) throw new Error("Pusty pomiar");
  return used() - from;
}

const searchPace = Math.min(search(), search(), search()) / reference.search;
memory();
const measure = () => Math.max(1, searchPace, memory() / reference.memory);

let pace = Math.min(measure(), measure());
let last = used();
let total = 0;

export function clock() {
  const now = used();
  const next = measure();
  total += (now - last) / Math.max(pace, next);
  pace = next;
  last = used();
  return total;
}
