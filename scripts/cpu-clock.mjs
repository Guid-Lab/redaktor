// Zegar do testów szybkości. Mierzy czas procesora, a nie czas zegarowy, i przelicza go
// na tempo komputera, na którym ustalono limity. Dzięki temu obciążona lub wolniejsza
// maszyna w CI nie daje fałszywego błędu, a wzrost kwadratowy nadal przekracza limit.

const used = () => {
  const { user, system } = process.cpuUsage();
  return (user + system) / 1000;
};

// Czas wzorcowego zadania w milisekundach na komputerze, na którym ustalono limity.
const reference = 25;

function sample() {
  const text = "Wniosek z 12 maja 2026 r. złóż do 15 zł, nie później niż w piątek. ".repeat(60000);
  const from = used();
  let found = 0;
  for (const part of text.matchAll(/(?<![\p{L}\d])(?:nie|do|od)\s+(\p{L}+|\d+)/giu)) found += part[1].length;
  if (!found) throw new Error("Pusty pomiar");
  return used() - from;
}

const pace = Math.max(1, Math.min(sample(), sample(), sample()) / reference);

export const clock = () => used() / pace;
