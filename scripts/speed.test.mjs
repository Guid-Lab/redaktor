import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { clock } from "./cpu-clock.mjs";
import { lint } from "./lint-pl.mjs";

test("wiersz z powtórzoną wstawką lub kreską nie spowalnia skanu", () => {
  const start = clock();
  for (const text of ["(a) ".repeat(20000), "1 (2) ".repeat(12000), "– ".repeat(40000), "nr ".repeat(26000)]) lint(text, "doc", "redakcja");
  assert.ok(clock() - start < 4000);
});

// Po przekroczeniu limitu kodu wyrażeń V8 przestaje je optymalizować w całym procesie.
test("bez optymalizacji wyrażeń czas rośnie liniowo", () => {
  const code = `import { lint } from ${JSON.stringify(new URL("./lint-pl.mjs", import.meta.url).href)};
    const time = n => {
      const start = performance.now();
      for (const [before, after] of [["od", "7. maja"], ["umowa", "nr. 5"]]) lint(before + " ".repeat(n) + after, "doc", "redakcja");
      return performance.now() - start;
    };
    time(100);
    const short = Math.min(time(10000), time(10000));
    console.log(time(80000) / short);`;
  const ratio = Number(execFileSync(process.execPath, ["--no-regexp-optimization", "--input-type=module", "-e", code], { encoding: "utf8", timeout: 120000 }));
  assert.ok(ratio < 24, `80 tys. spacji trwa ${ratio.toFixed(1)} razy dłużej niż 10 tys.`);
});
