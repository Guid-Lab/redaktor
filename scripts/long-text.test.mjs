import test from "node:test";
import assert from "node:assert/strict";
import { audit } from "./audit-pl.mjs";
import { clock } from "./cpu-clock.mjs";

// Pomiary czasu mają własny plik: po tysiącach krótkich prób w jednym procesie V8 przestaje optymalizować nowe wyrażenia
// i ten sam tekst bada się na Node 20 nawet trzy razy dłużej.

test("długi wiersz ze znakami działań i wyróżnień",()=>{
  for (const part of ["2 * 3 ","**1 ","_1 ","* ","**15** zł ","1 *2 "]) {
    const text = part.repeat(20000);
    const start = clock();
    audit(text,text,{markdown:[true,true]});
    assert.ok(clock() - start < 15000,JSON.stringify(part));
  }
});

test("długi wiersz z wyróżnionymi słowami",()=>{
  for (const part of ["_nie_ ","_pozwala_ ","_daje_ **możliwość** ","od **15** zł ","_15_ zł _nie_ "]) {
    const text = part.repeat(40000);
    const start = clock();
    audit(text,text,{markdown:[true,true]});
    assert.ok(clock() - start < 15000,JSON.stringify(part));
  }
});

test("długi wiersz z wyróżnieniami w nawiasach",()=>{
  for (const part of ["(_nie_) ","(**15** zł) ","(_ ","(* ","_7_% ","(_a b) "]) {
    const text = part.repeat(40000);
    const start = clock();
    audit(text,text,{markdown:[true,true]});
    assert.ok(clock() - start < 15000,JSON.stringify(part));
  }
});

test("długi tekst z wyróżnieniami złożonymi i przełamanymi",()=>{
  for (const [part,count] of [["**_nie_** ",20000],["___15___ zł ",20000],["_15_–_20_ ",20000],["[_nie_](x) ",20000],
      ["***",40000],["_*_*",40000],["_nie\nwymaga_ ",5000],["_a\n",5000],["a_\n",5000],["*a\n*b\n",5000],
      ["_a\nb c_ _d\n",5000],["**_a\nb_** ",5000],["***a\nb*** ",5000],["**a _b_\nc** ",5000],["*a _b\nc* d_ ",5000],["_ a\n_",5000],["_nie\nw ogóle\nwymaga_ ",5000]]) {
    const text = part.repeat(count);
    const start = clock();
    audit(text,text,{markdown:[true,true]});
    assert.ok(clock() - start < 15000,JSON.stringify(part));
  }
});
