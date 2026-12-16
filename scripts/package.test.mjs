import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const packed = new Set([...read("package.sh").matchAll(/\$ROOT\/scripts\/([\w.-]+)/gu)].map((m) => m[1]));

// Paczka kopiuje skrypty z jawnej listy. Moduł spoza listy zatrzymałby audyt po instalacji.
test("paczka zawiera każdy moduł importowany przez spakowane skrypty", () => {
  assert.ok(packed.has("audit-pl.mjs") && packed.has("lint-pl.mjs"));
  let imports = 0;
  for (const name of packed) {
    if (!name.endsWith(".mjs")) continue;
    for (const m of read(name).matchAll(/(?:from|import)\s*\(?\s*["']\.\/([\w.-]+)["']/gu)) {
      imports++;
      assert.ok(packed.has(m[1]), `${name} importuje ${m[1]} spoza paczki`);
    }
  }
  assert.ok(imports > 10);
});
