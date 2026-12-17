import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const python = process.env.REDAKTOR_PYTHON || "python3";
const skip = spawnSync(python, ["-I", "-B", "-c", "import zipfile"]).error?.code === "ENOENT";
const path = name => fileURLToPath(new URL(name, import.meta.url));
const build = `
import sys, zipfile
name, kind, body, extra = sys.argv[1:]
import json
ns = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
with zipfile.ZipFile(name, "w") as z:
    z.writestr("[Content_Types].xml", "<Types/>")
    z.writestr("word/document.xml", f'<w:document xmlns:w="{ns}"><w:body>{body}</w:body></w:document>')
    for part, content in json.loads(extra).items():
        z.writestr(part, content)
    if kind:
        notes = "".join(f'<w:{kind} w:id="{i}"><w:p><w:r><w:t>Nota {i}</w:t></w:r></w:p></w:{kind}>' for i in [1,2])
        z.writestr(f"word/{kind}s.xml", f'<w:{kind}s xmlns:w="{ns}">{notes}</w:{kind}s>')
`;
const p = s => "<w:p><w:r>" + s + "</w:r></w:p>";
const t = s => "<w:t>" + s + "</w:t>";
function check(ctx, kind, bodies, flags, status, extras = []) {
  const dir = mkdtempSync(join(tmpdir(),"redaktor-docx-"));
  ctx.after(()=>rmSync(dir,{recursive:true,force:true}));
  const files = bodies.map((body,i)=>{
    const file = join(dir,i+".docx");
    const r = spawnSync(python,["-I","-B","-c",build,file,kind,body,JSON.stringify(extras[i] ?? {})],{encoding:"utf8"});
    assert.equal(r.status,0,r.stderr);
    return file;
  });
  const copies = files.map(f=>readFileSync(f));
  const result = spawnSync(process.execPath,[path("audit-pl.mjs"),...flags,...files,"--json","--strict"],{encoding:"utf8"});
  files.forEach((f,i)=>assert.deepEqual(readFileSync(f),copies[i]));
  assert.equal(result.status,status,result.stderr || result.stdout);
  return status === 1 ? result.stderr : JSON.parse(result.stdout);
}

for (const kind of ["footnote","endnote"]) {
  const ref = id => '<w:'+kind+'Reference w:id="'+id+'"/>';
  const before = p(t("Las")+ref(1)+t(" i łąka")+ref(2));
  test("zmiana kolejności odsyłaczy " + kind,{skip},ctx=>{
    const after = p(t("Las")+ref(2)+t(" i łąka")+ref(1));
    const r = check(ctx,kind,[before,after],["--parts"],2);
    assert.deepEqual(r.changes,[]);
    assert.equal(r.parts.length,2);
    assert.match(r.parts[0].part,new RegExp("^"+kind+"Reference#"));
  });
  test("przesunięcie jednego odsyłacza " + kind,{skip},ctx=>{
    const after = p(t("Las i ")+ref(1)+t("łąka")+ref(2));
    const r = check(ctx,kind,[before,after],["--parts"],2);
    assert.equal(r.parts.length,1);
    assert.match(r.parts[0].after,/po 6 znakach/u);
  });
  test("sam podział na fragmenty " + kind,{skip},ctx=>{
    const after = p(t("L")+t("as")+ref(1)+t(" i łąka")+ref(2));
    assert.deepEqual(check(ctx,kind,[before,after],["--parts"],3).parts,[]);
  });
  test("zmiana długości tekstu przed odsyłaczem " + kind,{skip},ctx=>{
    assert.deepEqual(check(ctx,kind,[before,before.replace("Las","Zielony las")],["--parts"],3).parts,[]);
  });
}
const glossary = ["--glossary",path("../references/slownik-przyklad.json")];
test("złamanie nazwy wewnątrz akapitu DOCX",{skip},ctx=>{
  const r = check(ctx,"",[p(t("Panel Pro")),p(t("Panel")+"<w:br/>"+t("Pro"))],glossary,0);
  assert.equal(r.glossary.after,1);
});
test("granica akapitów DOCX",{skip},ctx=>{
  const r = check(ctx,"",[p(t("Panel Pro")),p(t("Panel"))+p(t("Pro"))],glossary,2);
  assert.equal(r.glossary.after,0);
});
test("słownik po przyjęciu zmian w kopii tekstu",{skip},ctx=>{
  const body = '<w:p><w:r>'+t("Panel")+'<w:br/></w:r><w:del><w:r><w:delText>Pro</w:delText></w:r></w:del><w:ins><w:r>'+t("PRO")+'</w:r></w:ins></w:p>';
  const r = check(ctx,"",[body],["--revisions",...glossary],2);
  assert.equal(r.revisions.length,2);
  assert.ok(r.changes.some(c=>c.id==="ZAPIS-SLOWNIKA" && c.after.endLine===2));
});
test("granica komórek DOCX",{skip},ctx=>{
  const body = '<w:tbl><w:tr><w:tc>'+p(t("Panel"))+'</w:tc><w:tc>'+p(t("Pro"))+'</w:tc></w:tr></w:tbl>';
  assert.equal(check(ctx,"",[body,body],glossary,3).glossary.before,0);
});

test("wyliczenie w osobnych akapitach DOCX",{skip},ctx=>{
  const doc = (...lines)=>lines.map(s=>p(t(s))).join("");
  const a = doc("Jeżeli wróci prąd, otworzymy:","1) kino,","2) kawiarnię.");
  const b = doc("Otworzymy:","1) kino,","2) kawiarnię, jeżeli wróci prąd.");
  const r = check(ctx,"",[a,b],[],2);
  const risk = r.changes.find(c=>c.id==="ZAKRES-WYLICZENIA");
  assert.deepEqual([risk?.before.line,risk?.after.line],[1,5]);
  assert.equal(r.sources.after.lines[4].paragraph,3);
});

const run = s => "<w:r>"+s+"</w:r>";
const link = (s,anchor="opis") => '<w:hyperlink w:anchor="'+anchor+'">'+s+'</w:hyperlink>';
const para = s => "<w:p>"+s+"</w:p>";
const blue = run(t("niebieski")), red = run(t("czerwony")), or = run(t(" lub "));
const colors = para(link(blue)+or+red);
for (const [label,body] of [
  ["inne słowo",para(blue+or+link(red))],
  ["dłuższy zakres",para(link(blue+or+red))],
  ["krótszy zakres",para(link(run(t("nie")))+run(t("bieski"))+or+red)],
]) test("przeniesienie łącza DOCX, "+label,{skip},ctx=>{
  const r = check(ctx,"",[colors,body],["--parts"],2);
  assert.deepEqual(r.changes,[]);
  assert.equal(r.parts.length,1);
  assert.equal(r.parts[0].part,"linkRange#1");
  assert.doesNotMatch(JSON.stringify(r.parts),/opis|niebieski|czerwony/u);
});
test("łącze DOCX z tekstem rozbitym na fragmenty",{skip},ctx=>{
  const body = para(link(run(t("nie"))+run(t("bieski")))+or+red);
  assert.deepEqual(check(ctx,"",[colors,body],["--parts"],3).parts,[]);
});
test("zmiana celu łącza DOCX bez ujawniania zakładki",{skip},ctx=>{
  const r = check(ctx,"",[colors,para(link(blue,"inny_cel")+or+red)],["--parts"],2);
  assert.deepEqual(r.parts.map(x=>x.part),["link#1"]);
  assert.doesNotMatch(JSON.stringify(r),/inny_cel/u);
});
test("przesunięcie łącza w tabeli DOCX po emoji i tabulatorze",{skip},ctx=>{
  const table = s=>"<w:tbl><w:tr><w:tc>"+para(run(t("🏠")+"<w:tab/>")+s)+"</w:tc></w:tr></w:tbl>";
  const x = table(link(blue)+or+blue), y = table(blue+or+link(blue));
  const r = check(ctx,"",[x,y],["--parts"],2);
  assert.match(r.parts[0].before,/po 2 znakach, długość 9/u);
  assert.match(r.parts[0].after,/po 16 znakach, długość 9/u);
});
test("inna długość tekstu przed tym samym łączem DOCX",{skip},ctx=>{
  const body = para(run(t("Kolor "))+link(blue)+or+red);
  assert.deepEqual(check(ctx,"",[colors,body],["--parts"],3).parts,[]);
});

const start = id=>'<w:commentRangeStart w:id="'+id+'"/>';
const end = id=>'<w:commentRangeEnd w:id="'+id+'"/>';
const point = id=>run('<w:commentReference w:id="'+id+'"/>');
const mark = (id,s)=>start(id)+s+end(id)+point(id);
const single = para(mark(1,blue)+or+red);
const tableCell = s=>"<w:tbl><w:tr><w:tc>"+para(s)+"</w:tc></w:tr></w:tbl>";
for (const [label,a,b,count] of [
  ["inne słowo",single,para(blue+or+mark(1,red)),1],
  ["zmiana początku przy tym samym końcu",para(blue+or+mark(1,red)),para(mark(1,blue+or+red)),1],
  ["zamiana miejsc",para(mark(1,blue)+or+mark(2,red)),para(mark(2,blue)+or+mark(1,red)),2],
  ["tabela",tableCell(mark(1,red)+or+red),tableCell(red+or+mark(1,red)),1],
  ["punkt",para(point(1)+red),para(red+point(1)),1],
  ["utrata znacznika",single,para(blue+or+red),1],
  ["kolejny akapit",para(mark(1,red))+para(red),para(red)+para(mark(1,red)),1],
  ["dwa akapity",para(start(1)+blue)+para(red+end(1)+point(1)),para(blue)+para(mark(1,red)),1],
  ["nakładanie",para(start(1)+blue+start(2)+or+end(1)+point(1)+red+end(2)+point(2)),
    para(mark(1,blue)+mark(2,or+red)),1],
]) test("komentarz DOCX: "+label,{skip},ctx=>{
  const r = check(ctx,"comment",[a,b],["--parts"],2);
  assert.deepEqual(r.changes,[]);
  assert.equal(r.parts.length,count);
  assert.equal(r.parts[0].part,"commentRange#1");
  assert.doesNotMatch(JSON.stringify(r.parts),/Nota|niebieski|czerwony/u);
});
test("komentarz przy tekście w kilku fragmentach",{skip},ctx=>{
  const b = para(mark(1,run(t("nie"))+run(t("bieski")))+or+red);
  assert.deepEqual(check(ctx,"comment",[single,b],["--parts"],3).parts,[]);
});
test("komentarz po zmianie długości tekstu",{skip},ctx=>{
  const b = para(run(t("Kolor "))+mark(1,blue)+or+red);
  assert.deepEqual(check(ctx,"comment",[single,b],["--parts"],3).parts,[]);
});
test("niepełny zakres komentarza do ręcznego sprawdzenia",{skip},ctx=>{
  const b = para(start(1)+blue+point(1)+or+red);
  const r = check(ctx,"comment",[b,b],["--parts"],3);
  assert.ok(r.sources.before.warnings.some(w=>w.includes("zakres komentarza")));
});
for(const [label,marks] of [
  ["odwrócone",end(1)+blue+start(1)+point(1)],
  ["podwójne",start(1)+start(1)+blue+end(1)+point(1)],
  ["nieznane",mark(5,blue)],
]) test("niepewne oznaczenia komentarza: "+label,{skip},ctx=>{
  const b=para(marks+or+red);
  const r=check(ctx,"comment",[b,b],["--parts"],3);
  assert.ok(r.sources.after.warnings.some(w=>w.includes("zakres komentarza")));
  assert.deepEqual(r.parts,[]);
});
test("pozycja komentarza po pojedynczym emoji",{skip},ctx=>{
  const emoji=run(t("🌱"));
  const r=check(ctx,"comment",[para(emoji+mark(1,red)),para(mark(1,emoji+red))],["--parts"],2);
  assert.match(r.parts[0].before,/po 1 znaku\b/u);
  assert.match(r.parts[0].after,/początek akapitu/u);
  assert.doesNotMatch(r.parts[0].before,/po 1 znakach/u);
});

test("czas od doręczenia przy miękkim podziale w DOCX",{skip},ctx=>{
  const a = p(t("Odpowiedz w ciągu 5 dni od dnia doręczenia wezwania."));
  const b = p(t("Odpowiedz w ciągu 5 dni od dnia")+"<w:br/>"+t("doręczenia wezwania."));
  assert.deepEqual(check(ctx,"",[a,b],[],0).changes,[]);
  const r = check(ctx,"",[a,b.replace("wezwania","decyzji")],[],2);
  const c = r.changes.find(x=>x.id==="POCZATEK-TERMINU");
  assert.equal(c.after.endLine,2);
  assert.equal(r.sources.after.lines[1].paragraph,1);
});
test("nie składaj czasu z dwóch akapitów DOCX",{skip},ctx=>{
  const a = p(t("Zostało 5 dni od dnia"))+p(t("doręczenia wezwania."));
  const r = check(ctx,"",[a,a.replace("wezwania","decyzji")],[],0);
  assert.deepEqual(r.changes,[]);
});

const intro = para(run(t("Wstęp.")));
const revised = para(run(t("Krótki wstęp.")));
const noteAt = (kind,s)=>s+run('<w:'+kind+'Reference w:id="1"/>');
for (const [label,kind,a,b,part] of [
  ["łącze","", colors, para(blue+or+link(red)), "linkRange#1"],
  ["komentarz","comment", single, para(blue+or+mark(1,red)), "commentRange#1"],
  ["punkt","comment", para(point(1)+blue), para(blue+point(1)), "commentRange#1"],
  ["komórka","comment", tableCell(mark(1,red)+blue), tableCell(red+mark(1,blue)), "commentRange#1"],
  ...["footnote","endnote"].map(k=>[k,k,para(noteAt(k,red)+blue),para(red+noteAt(k,blue)),k+"Reference#1"]),
]) {
  test("inna treść obok zakresu DOCX, "+label,{skip},ctx=>{
    const r = check(ctx,kind,[intro+a,revised+b],["--parts"],2);
    assert.deepEqual(r.parts.map(x=>x.part),[part]);
    assert.match(r.parts[0].before,/akapit 2/u);
    assert.doesNotMatch(JSON.stringify(r),/paragraphHash|[0-9a-f]{64}/u);
  });
  test("ruch w jedynym pasującym akapicie po dopisaniu wstępu DOCX, "+label,{skip},ctx=>{
    const r = check(ctx,kind,[a,intro+b],["--parts"],2);
    assert.deepEqual(r.parts.map(x=>x.part),[part]);
    assert.match(r.parts[0].before,/akapit 1/u);
    assert.match(r.parts[0].after,/akapit 2/u);
    assert.doesNotMatch(JSON.stringify(r),/paragraphHash|uniqueParagraph|[0-9a-f]{64}/u);
  });
  test("usunięcie ostatniego akapitu i ruch we wcześniejszym DOCX, "+label,{skip},ctx=>{
    const r = check(ctx,kind,[b+intro,a],["--parts"],2);
    assert.deepEqual(r.parts.map(x=>x.part),[part]);
  });
  test("dopisanie akapitu przed zakresem DOCX, "+label,{skip},ctx=>{
    assert.deepEqual(check(ctx,kind,[a,intro+a],["--parts"],3).parts,[]);
  });
}
test("zmiana końca komentarza przy zmienionym początku akapitu DOCX",{skip},ctx=>{
  const a = para(start(1)+blue)+para(red+end(1)+point(1));
  const b = para(start(1)+red)+para(end(1)+point(1)+red);
  assert.deepEqual(check(ctx,"comment",[a,b],["--parts"],3).parts,[]);
});
test("obowiązek i kwota przy miękkim podziale w DOCX",{skip},ctx=>{
  const a = p(t("Klub ma obowiązek zwrócić 20 zł."));
  const b = p(t("Klub ma")+"<w:br/>"+t("obowiązek zwrócić 20")+"<w:br/>"+t("zł."));
  const same = check(ctx,"",[a,b],[],3);
  assert.ok(same.coverage.skippedAfter.length);
  assert.deepEqual(same.changes,[]);
  const r = check(ctx,"",[a,b.replace("obowiązek","prawo").replace("20","40")],[],2);
  assert.deepEqual(r.changes.map(c=>[c.id,c.after.line,c.after.endLine]),[["MODALNOSC",1,2],["KWOTA",2,3]]);
});
for(const [label,a,b] of [
  ["powtórka po",colors,intro+para(blue+or+red)+para(blue+or+link(red))],
  ["powtórka przed",intro+para(blue+or+red)+colors,para(blue+or+link(red))],
  ["powtórka w tabeli",colors,tableCell(blue+or+red)+para(blue+or+link(red))],
  ["zmieniona treść",colors,intro+para(red+or+link(blue))],
  ["tylko numer komentarza w tekście",intro+single,single],
  ["wiele akapitów",para(start(1)+red)+para(blue+end(1)+point(1)),intro+para(start(1)+red)+para(end(1)+point(1)+blue)],
]) test("nie zgaduj miejsca DOCX, "+label,{skip},ctx=>{
  const kind = a.includes("comment") ? "comment" : "";
  assert.deepEqual(check(ctx,kind,[a,b],["--parts"],3).parts,[]);
});
const heading = run(t("🌱 Barwy"));
const breaks = run("<w:br/><w:br/>");
for (const [label,kind,wrap] of [
  ["łącze","",s=>link(s)],
  ["komentarz","comment",s=>mark(1,s)],
  ["przypis","footnote",s=>noteAt("footnote",s)],
  ["punkt","comment",s=>point(1)+s],
]) {
  const x = para(heading)+para(wrap(blue)+or+blue);
  const y = para(heading+breaks+wrap(blue)+or+blue);
  const moved = para(heading+breaks+blue+or+wrap(blue));
  test("granica akapitu zamiast dwóch podziałów wiersza, "+label,{skip},ctx=>{
    assert.deepEqual(check(ctx,kind,[y,x],["--parts"],3).parts,[]);
  });
  test("zmiana zaznaczenia mimo identycznych słów po podziale, "+label,{skip},ctx=>{
    assert.equal(check(ctx,kind,[x,moved],["--parts"],2).parts.length,1);
  });
}
for(const [kind,wrap] of [["",s=>link(s)],["comment",s=>mark(1,s)],["endnote",s=>noteAt("endnote",s)]]) {
  test("inna pozycja mimo tego samego numeru akapitu i odstępu "+kind,{skip},ctx=>{
    const a=para(heading)+para(wrap(blue)+breaks+blue);
    const b=para(heading+breaks+blue)+para(wrap(blue));
    const r=check(ctx,kind,[a,b],["--parts"],2);
    assert.equal(r.parts.length,1);
    assert.notEqual(r.parts[0].before,r.parts[0].after);
  });
}
for(const [word,other] of [["jeśli","jeżeli"],["pod warunkiem, że","pod warunkiem że"],["chyba że","chyba że"]]){
  test("przeniesienie warunku między akapitami listy DOCX, "+word,{skip},ctx=>{
    const doc=(first,second,marker)=>p(t("Dostarczymy:"))+p(t("• "+first+", "+marker+" kurs odwołano,"))+p(t("• "+second+"."));
    const a=doc("paczki","listy",word);
    const b=doc("listy","paczki",other);
    const r=check(ctx,"",[a,b],[],2);
    const changes=r.changes.filter(x=>x.id==="ZAKRES-WYLICZENIA");
    assert.deepEqual(changes.map(x=>[x.before.line,x.after.line]),[[3,3]]);
    assert.equal(r.sources.after.lines[2].paragraph,2);
  });
}

const twoRows = content => {
  const row = value => "<w:tr><w:tc>" + para(heading) + "</w:tc><w:tc>" + para(value) + "</w:tc></w:tr>";
  return "<w:tbl>" + row(red) + row(content) + "</w:tbl>";
};
for (const [label,kind,wrap] of [
  ["łącze","",s=>link(s)], ["komentarz","comment",s=>mark(1,s)],
  ["dolny","footnote",s=>noteAt("footnote",s)], ["końcowy","endnote",s=>noteAt("endnote",s)],
]) {
  const marked = wrap(blue);
  const a = para(heading) + para(marked + breaks + blue);
  const b = para(heading + breaks + marked + breaks + blue);
  const c = para(heading + breaks + blue) + para(marked);
  for (const [place,render] of [
    ["przed",s=>twoRows(blue)+s], ["po",s=>s+twoRows(blue)],
  ]) {
    test("tabela " + place + " zmianą podziału, " + label,{skip},ctx=>{
      assert.deepEqual(check(ctx,kind,[render(a),render(b)],["--parts"],3).parts,[]);
      const r = check(ctx,kind,[render(a),render(c)],["--parts"],2);
      assert.equal(r.parts.length,1);
      assert.notEqual(r.parts[0].before,r.parts[0].after);
    });
  }
  test("pozycja w komórce po zmianie liczby akapitów, " + label,{skip},ctx=>{
    const x = para(heading) + para(red) + twoRows(marked + or + blue);
    const y = para(heading + breaks + red);
    assert.deepEqual(check(ctx,kind,[x,y+twoRows(marked+or+blue)],["--parts"],3).parts,[]);
    const r = check(ctx,kind,[x,y+twoRows(blue+or+marked)],["--parts"],2);
    assert.equal(r.parts.length,1);
    assert.notEqual(r.parts[0].before,r.parts[0].after);
  });
}

for (const swap of [true,false]) test("terminy decyzji i wykonania w osobnych akapitach, zmiana dat " + swap,{skip},ctx=>{
  const change = (a,b) => '<w:p><w:del><w:r><w:delText>'+a+'</w:delText></w:r></w:del><w:ins><w:r>'+t(b)+'</w:r></w:ins></w:p>';
  const plan = "zatwierdzono plan aktualizacji mapy.";
  const done = "zaktualizowano mapę.";
  const body = change("2 maja "+plan,(swap ? "2" : "8")+" maja "+done) +
    change("8 maja "+done,(swap ? "8" : "2")+" maja "+plan);
  const r = check(ctx,"",[body],["--revisions"],swap ? 2 : 3);
  assert.deepEqual(r.changes.map(c=>[c.id,c.before.line,c.after.line]),swap ?
    [["TERMIN-ETAPU",1,3],["TERMIN-ETAPU",3,1]] : []);
});

for (const [kind,wrap,part] of [
  ["footnote",s=>noteAt("footnote",s),"footnoteReference#1"],
  ["endnote",s=>noteAt("endnote",s),"endnoteReference#1"],
  ["comment",s=>mark(1,s),"commentRange#1"],
  ["comment",s=>point(1)+s,"commentRange#1"],
  ["",s=>link(s),"linkRange#1"],
]) {
  const x = run(t("Bóbr")), y = run(t("Sowa"));
  const label = part+" "+(wrap(x).includes("RangeStart") ? "zakres" : "odsyłacz");
  for (const [where,body] of [["akapity",para],["komórki",tableCell]]) {
    test("zmiana przypisania po korekcie wstępu "+where+" "+label,{skip},ctx=>{
      const a = intro+body(wrap(x))+body(y);
      const b = revised+body(x)+body(wrap(y));
      const r = check(ctx,kind,[a,b],["--parts"],2);
      assert.deepEqual(r.parts.map(c=>c.part),[part]);
      assert.match(r.parts[0].before,/akapit 2/u);
      assert.match(r.parts[0].after,/akapit 3/u);
      assert.doesNotMatch(JSON.stringify(r),/paragraphHash|[0-9a-f]{64}/u);
    });
  }
  for (const [name,a,b] of [
    ["zmiana szyku",para(wrap(x))+para(y),para(y)+para(wrap(x))],
    ["inny wyraz",para(wrap(x))+para(y),para(x)+para(wrap(red))],
    ["powtórka",para(wrap(x))+para(y)+para(x),para(x)+para(wrap(y))+para(x)],
  ]) test("bez pewnego przypisania po korekcie wstępu "+name+" "+label,{skip},ctx=>{
    assert.deepEqual(check(ctx,kind,[intro+a,revised+b],["--parts"],3).parts,[]);
  });
}

const rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
function extraPart(file, root, kind, { target="jedna", id="rId3", tail=false, split=false, prefix="", anchor="", extra="" } = {}) {
  const part = "word/" + file + ".xml";
  const label = split ? run(t("ta"))+run(t("m")) : run(t("tam"));
  const address = anchor ? 'w:anchor="'+anchor+'"' : 'r:id="'+id+'"';
  const linked = "<w:hyperlink "+address+">"+label+"</w:hyperlink>";
  const text = prefix + para(run(t("🏠 "))+(tail ? label+or+linked : linked+or+label)) + extra;
  const item = kind ? '<w:'+kind+' w:id="7">'+text+'</w:'+kind+'>' : text;
  return {
    [part]: '<w:'+root+' xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="'+rel+'">'+item+'</w:'+root+'>',
    ["word/_rels/"+file+".xml.rels"]: '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
      '<Relationship Type="'+rel+'/hyperlink" Id="'+id+'" TargetMode="External" Target="https://example.invalid/'+target+'"/></Relationships>',
  };
}
for (const spec of [
  ["header1","hdr",""], ["footer3","ftr",""], ["footnotes","footnotes","footnote"],
  ["endnotes","endnotes","endnote"], ["comments","comments","comment"],
]) {
  const key = "word/"+spec[0]+".xml"+(spec[2] ? "#7" : "");
  const compare = (ctx,x,y,status) => check(ctx,"",[colors,colors],["--parts"],status,
    [extraPart(...spec,x),extraPart(...spec,y)]);
  test("nieprzeliczone pola i pominięte ilustracje w "+key,{skip},ctx=>{
    const simple = '<w:fldSimple w:instr=" PAGE ">'+run(t("83"))+'</w:fldSimple>';
    const complex = run('<w:fldChar w:fldCharType="begin"/><w:instrText> PAGE </w:instrText>'
      +'<w:fldChar w:fldCharType="separate"/>'+t("83")+'<w:fldChar w:fldCharType="end"/>');
    for (const field of [simple,complex]) {
      const r = compare(ctx,{extra:para(run(t("83")))},{extra:para(field+run("<w:drawing/>"))},3);
      assert.deepEqual(r.parts,[]);
      assert.equal(r.sources.before.warnings.some(w=>/pól|ilustracje/u.test(w)),false);
      for (const word of ["pól","ilustracje"])
        assert.equal(r.sources.after.warnings.filter(w=>w.includes(word)).length,1);
    }
  });
  test("cel łącza w "+key,{skip},ctx=>{
    const r = compare(ctx,{}, {target:"druga"},2);
    assert.deepEqual(r.parts.map(x=>x.part),["link#1@"+key]);
    assert.match(r.parts[0].before,/^cel [a-f0-9]{12}$/u);
    assert.doesNotMatch(JSON.stringify(r),/example\.invalid|jedna|druga/u);
  });
  test("zmiana zaznaczenia w "+key,{skip},ctx=>{
    const r = compare(ctx,{}, {tail:true},2);
    assert.deepEqual(r.parts.map(x=>x.part),["linkRange#1@"+key]);
    assert.match(r.parts[0].before,/po 2 znakach, długość 3/u);
    assert.match(r.parts[0].after,/po 10 znakach, długość 3/u);
    assert.doesNotMatch(JSON.stringify(r.parts),/tam/u);
  });
  test("nowy identyfikator relacji i podział tekstu w "+key,{skip},ctx=>{
    assert.deepEqual(compare(ctx,{}, {id:"rId81",split:true},3).parts,[]);
  });
}
test("łącze wewnętrzne przypisu nie zdradza nazwy zakładki",{skip},ctx=>{
  const parts = ["rozdzial_a","rozdzial_b"].map(anchor=>extraPart("footnotes","footnotes","footnote",{anchor}));
  const r = check(ctx,"",[colors,colors],["--parts"],2,parts);
  assert.deepEqual(r.parts.map(x=>x.part),["link#1@word/footnotes.xml#7"]);
  assert.doesNotMatch(JSON.stringify(r),/rozdzial_/u);
});
test("zmiana wstępu stopki nie jest przeniesieniem łącza",{skip},ctx=>{
  const parts = ["A","Tekst"].map(s=>extraPart("footer1","ftr","",{prefix:para(run(t(s)))}));
  const r = check(ctx,"",[colors,colors],["--parts"],2,parts);
  assert.deepEqual(r.parts.map(x=>x.part),["word/footer1.xml"]);
});
test("ten sam numer relacji w różnych częściach, dwa przypisy", {skip},ctx=>{
  function extra(target, reversed) {
    const header = extraPart("header2","hdr","",{target:"staly"});
    const foot = extraPart("footnotes","footnotes","footnote",{target});
    const key = "word/footnotes.xml";
    const other = '<w:footnote w:id="8">'+para(link(run(t("drugie źródło"))))+'</w:footnote>';
    foot[key] = reversed ? foot[key].replace("<w:footnote ",other+"<w:footnote ")
                         : foot[key].replace("</w:footnotes>",other+"</w:footnotes>");
    return {...header,...foot};
  }
  const r = check(ctx,"",[colors,colors],["--parts"],2,[extra("start",false),extra("koniec",true)]);
  assert.deepEqual(r.parts.map(x=>x.part),["link#1@word/footnotes.xml#7"]);
});
test("zmiana celu i zakresu daje jeden wpis",{skip},ctx=>{
  const parts = [{},{target:"inny",tail:true}].map(opts=>extraPart("comments","comments","comment",opts));
  const r = check(ctx,"",[colors,colors],["--parts"],2,parts);
  assert.deepEqual(r.parts.map(x=>x.part),["link#1@word/comments.xml#7"]);
});

test("zastrzeżenie w kolejnym wierszu tego samego punktu DOCX",{skip},ctx=>{
  const intro = p(t("Otwieramy:"));
  const first = t("1. taras,");
  const clause = '<w:t xml:space="preserve">   jeśli jest ciepło;</w:t>';
  const last = p(t("2. ogród."));
  const before = intro + p(first+"<w:br/>"+clause) + last;
  const after = intro + p(t("1. taras;")) + p(t("2. ogród, jeśli jest ciepło."));
  const r = check(ctx,"",[before,after],[],2);
  const c = r.changes.find(x=>x.id==="ZAKRES-WYLICZENIA");
  assert.deepEqual([c.before.line,c.before.endLine,c.after.line],[3,4,5]);
  assert.equal(r.sources.before.lines[3].paragraph,2);
  const separate = intro + p(first) + p(clause) + last;
  const result = check(ctx,"",[separate,after],[],2);
  assert.ok(!result.changes.some(x=>x.id==="ZAKRES-WYLICZENIA"));
});

test("odwołanie do pozycji na przestawionej liście DOCX",{skip},ctx=>{
  function offer(a,b,which) {
    return ["Oferujemy:", "a) "+a+",", "b) "+b+".",
      "Rabat dotyczy tylko "+which+" pozycji z powyższej listy."].map(s=>p(t(s))).join("");
  }
  const x = offer("przewóz","nocleg","pierwszej");
  const y = offer("nocleg","przewóz","pierwszej");
  const z = offer("nocleg","przewóz","drugiej");
  const r = check(ctx,"",[x,y],[],2);
  assert.deepEqual(r.changes.map(c=>c.id),["ZAKRES-WYLICZENIA"]);
  const c = r.changes[0];
  assert.deepEqual([c.previousBefore.frag,c.previousAfter.frag],["a) przewóz,","a) nocleg,"]);
  assert.deepEqual([c.previousBefore.line,c.before.line],[3,7]);
  assert.deepEqual(check(ctx,"",[x,z],[],0).changes,[]);
});

test("DOCX, zmiana samej litery w numerze aneksu", {skip}, ctx => {
  const body = '<w:p><w:r>'+t("Wysłano aneks nr ")+'</w:r>'+
    '<w:del><w:r><w:delText>Ł</w:delText></w:r></w:del>'+
    '<w:ins><w:r>'+t("L")+'</w:r></w:ins><w:r>'+t("-008/26.")+'</w:r></w:p>';
  const r = check(ctx,"",[body],["--revisions"],2);
  assert.deepEqual(r.changes.map(c => c.id),["OZNACZENIE-DOKUMENTU"]);
  assert.equal(r.changes[0].before.frag,"Wysłano aneks nr Ł-008/26.");
  assert.equal(r.changes[0].after.frag,"Wysłano aneks nr L-008/26.");
});

test("DOCX, litery przed nierozdzielającym łącznikiem", {skip}, ctx => {
  const bodies = ["ŚL","SL"].map(s => p(t("Odczytano pismo nr "+s)+"<w:noBreakHyphen/>"+t("007/25.")));
  const r = check(ctx,"",bodies,[],2);
  assert.deepEqual(r.changes.map(c => c.id),["OZNACZENIE-DOKUMENTU"]);
  assert.equal(r.changes[0].before.frag,"Odczytano pismo nr ŚL‑007/25.");
  assert.equal(r.changes[0].after.frag,"Odczytano pismo nr SL‑007/25.");
});

test("DOCX, zamiana załączników różniących się literą serii", {skip}, ctx => {
  const point = (lead,a,b,end) => '<w:p><w:r>'+t(lead)+'</w:r>'+
    '<w:del><w:r><w:delText>'+a+'</w:delText></w:r></w:del>'+
    '<w:ins><w:r>'+t(b)+'</w:r></w:ins><w:r><w:noBreakHyphen/>'+t("06/26"+end)+'</w:r></w:p>';
  const body = p(t("Załączono:"))+point("1. raport nr ","Ł","L",";")+point("2. raport nr ","L","Ł",".")+
    p(t("Korekta dotyczy tylko pierwszej pozycji z powyższej listy."));
  const r = check(ctx,"",[body],["--revisions"],2);
  assert.deepEqual(r.changes.map(c=>c.id),["ZAKRES-WYLICZENIA"]);
  assert.equal(r.changes[0].previousBefore.frag,"1. raport nr Ł‑06/26;");
  assert.equal(r.changes[0].previousAfter.frag,"1. raport nr L‑06/26;");
});

const wordNs = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const numbering = n => '<w:numPr><w:numId w:val="'+n+'"/></w:numPr>';
const styleRef = id => '<w:pStyle w:val="'+id+'"/>';
const numberedP = (props,text=blue) => para("<w:pPr>"+props+"</w:pPr>"+text);
const styles = {
  "word/styles.xml": '<w:styles '+wordNs+'>'
    + '<w:style w:type="paragraph" w:styleId="Szlak"><w:pPr>'+numbering(5)+'</w:pPr></w:style>'
    + '<w:style w:type="paragraph" w:styleId="Etap"><w:basedOn w:val="Szlak"/></w:style>'
    + '<w:style w:type="paragraph" w:styleId="Opis"><w:basedOn w:val="Etap"/><w:pPr>'+numbering(0)+'</w:pPr></w:style>'
    + '</w:styles>',
};
const hasNumbering = source => source.warnings.filter(s=>s.includes("numeracja")).length;
for (const [label,props,expected] of [
  ["bezpośrednia",numbering(5),1],
  ["styl akapitu",styleRef("Szlak"),1],
  ["styl pochodny",styleRef("Etap"),1],
  ["nieużywany styl","",0],
  ["wyłączona w akapicie",styleRef("Etap")+numbering(0),0],
  ["wyłączona w stylu",styleRef("Opis"),0],
  ["włączona ponownie",styleRef("Opis")+numbering(8),1],
]) test("numeracja DOCX, "+label,{skip},ctx=>{
  const body = numberedP(props)+numberedP(props,red);
  const r = check(ctx,"",[body,body],[],expected ? 3 : 0,[styles,styles]);
  assert.equal(hasNumbering(r.sources.before),expected);
  assert.deepEqual(r.changes,[]);
});
test("numeracja DOCX w nagłówku strony tylko w zakresie --parts",{skip},ctx=>{
  const extra = {...styles,"word/header1.xml":'<w:hdr '+wordNs+'>'+numberedP(styleRef("Etap"))+'</w:hdr>'};
  for (const flags of [[],["--parts"]]) {
    const r = check(ctx,"",[para(red),para(red)],flags,3,[extra,extra]);
    assert.equal(hasNumbering(r.sources.after),flags.length);
  }
});
test("numeracja DOCX w domyślnym stylu w obu widokach rewizji",{skip},ctx=>{
  const extra = {"word/styles.xml":styles["word/styles.xml"].replace('w:styleId="Etap"','w:styleId="Etap" w:default="1"')};
  const r = check(ctx,"",[para(blue+"<w:ins>"+run(t(" szlak"))+"</w:ins>")],["--revisions"],3,[extra]);
  assert.equal(hasNumbering(r.sources.before),1);
  assert.equal(hasNumbering(r.sources.after),1);
});
test("numeracja DOCX w komórce tabeli",{skip},ctx=>{
  const body = "<w:tbl><w:tr><w:tc>"+numberedP(styleRef("Etap"))+"</w:tc></w:tr></w:tbl>";
  const r = check(ctx,"",[body,body],[],3,[styles,styles]);
  assert.equal(hasNumbering(r.sources.before),1);
});
test("numeracja DOCX, cykl w używanym stylu",{skip},ctx=>{
  const extra = {"word/styles.xml":styles["word/styles.xml"].replace('w:val="Szlak"','w:val="Etap"')};
  const body = numberedP(styleRef("Etap"));
  assert.match(check(ctx,"",[body,body],[],1,[extra,extra]),/Cykl dziedziczenia/u);
});

const hiddenStyles = {"word/styles.xml":'<w:styles '+wordNs+'>'
  + '<w:style w:type="character" w:styleId="Uwaga"><w:rPr><w:vanish/></w:rPr></w:style>'
  + '<w:style w:type="character" w:styleId="Dopisek"><w:basedOn w:val="Uwaga"/></w:style>'
  + '<w:style w:type="paragraph" w:styleId="Szkic"><w:rPr><w:vanish w:val="true"/></w:rPr></w:style>'
  + '<w:style w:type="character" w:styleId="Siec"><w:rPr><w:webHidden/></w:rPr></w:style>'
  + '</w:styles>'};
const character = id => '<w:rStyle w:val="'+id+'"/>';
const sentence = (props,par="") => numberedP(par,run(t("Wejście "))+run("<w:rPr>"+props+"</w:rPr>"+t("nie "))+run(t("jest dozwolone.")));
for (const [label,props,par,hidden] of [
  ["nieużywany styl","","",false],
  ["styl znaku",character("Uwaga"),"",true],
  ["styl pochodny",character("Dopisek"),"",true],
  ["styl akapitu","",styleRef("Szkic"),true],
  ["styl sieciowy",character("Siec"),"",true],
  ["ukrycie bezpośrednie","<w:vanish/>","",true],
  ["wyłączone ukrycie",'<w:vanish w:val="0"/>',"",false],
  ["wyłączone ukrycie stylu",character("Uwaga")+'<w:vanish w:val="off"/>',"",false],
  ["wyłączenie innej cechy",character("Siec")+'<w:vanish w:val="false"/>',"",true],
]) test("widoczność DOCX, "+label,{skip},ctx=>{
  const body = sentence(props,par);
  const result = check(ctx,"",[body,body],[],hidden ? 1 : 0,[hiddenStyles,hiddenStyles]);
  if (hidden) {
    assert.match(result,/ukryt/iu);
    assert.doesNotMatch(result,/Wejście|dozwolone/u);
  } else assert.deepEqual(result.changes,[]);
});
test("widoczność DOCX, nagłówek poza zakresem i w --parts",{skip},ctx=>{
  const extra = {...hiddenStyles,"word/header1.xml":'<w:hdr '+wordNs+'>'+sentence(character("Dopisek"))+'</w:hdr>'};
  const bodies = [para(blue),para(blue)];
  assert.deepEqual(check(ctx,"",bodies,[],3,[extra,extra]).changes,[]);
  assert.match(check(ctx,"",bodies,["--parts"],1,[extra,extra]),/ukryt/iu);
});
test("widoczność DOCX, wstawienie ukryte przez styl",{skip},ctx=>{
  const body = para(blue+"<w:ins>"+run("<w:rPr>"+character("Uwaga")+"</w:rPr>"+t(" dopisek"))+"</w:ins>");
  assert.match(check(ctx,"",[body],["--revisions"],1,[hiddenStyles]),/ukryt/iu);
});
test("widoczność DOCX, wyłączenie ukrycia dotyczy tylko jednego fragmentu",{skip},ctx=>{
  const first = sentence(character("Uwaga")+'<w:vanish w:val="false"/>');
  const body = first+sentence(character("Uwaga"));
  assert.match(check(ctx,"",[body,body],[],1,[hiddenStyles,hiddenStyles]),/ukryt/iu);
});
test("widoczność DOCX, domyślne ukrycie w dokumencie",{skip},ctx=>{
  const extra = {"word/styles.xml":'<w:styles '+wordNs+'><w:docDefaults><w:rPrDefault>'
    +'<w:rPr><w:vanish/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>'};
  assert.match(check(ctx,"",[para(blue),para(red)],[],1,[extra,extra]),/ukryt/iu);
});
test("widoczność DOCX, ukrycie w komórce",{skip},ctx=>{
  const body = "<w:tbl><w:tr><w:tc>"+sentence(character("Dopisek"))+"</w:tc></w:tr></w:tbl>";
  assert.match(check(ctx,"",[body,body],[],1,[hiddenStyles,hiddenStyles]),/ukryt/iu);
});

const outline = level => '<w:outlineLvl w:val="'+level+'"/>';
const outlineStyles = {"word/styles.xml":'<w:styles '+wordNs+'>'
  + '<w:style w:type="paragraph" w:styleId="Poziom"><w:pPr>'+outline(1)+'</w:pPr></w:style>'
  + '<w:style w:type="paragraph" w:styleId="Strefa"><w:basedOn w:val="Poziom"/></w:style>'
  + '<w:style w:type="paragraph" w:styleId="Heading1"/>'
  + '</w:styles>'};
const access = open => para(run(t("Wstęp jest "+(open?"dozwolony.":"zakazany."))));
for (const [label,props,level] of [
  ["bezpośredni",outline(0),1],
  ["styl",styleRef("Poziom"),2],
  ["dziedziczenie",styleRef("Strefa"),2],
  ["nadpisanie",styleRef("Strefa")+outline(8),9],
  ["wyłączenie",styleRef("Strefa")+outline(9),undefined],
  ["sama nazwa",styleRef("Heading1"),undefined],
]) test("konspekt DOCX, "+label,{skip},ctx=>{
  const section = (name,open) => numberedP(props,run(t(name)))+access(open);
  const a = section("Ogród",true)+section("Taras",false);
  const b = section("Taras",true)+section("Ogród",false);
  const compare = (other,status) => check(ctx,"",[a,other],[],status,[outlineStyles,outlineStyles]);
  const r = compare(b,level ? 2 : 0);
  assert.equal(r.sources.before.lines[0].headingLevel,level);
  assert.deepEqual(r.sources.before.lines[2],{paragraph:2});
  assert.deepEqual(r.changes.map(c=>[c.id,c.before.line,c.after.line]),level ?
    [["ZMIANA-ZASADY",3,7],["ZMIANA-ZASADY",7,3]] : []);
  assert.deepEqual(compare(section("Taras",false)+section("Ogród",true),0).changes,[]);
});
test("konspekt DOCX, różne działy przy tych samych nazwach podrozdziałów",{skip},ctx=>{
  const area = (name,open) => numberedP(outline(0),run(t(name)))+numberedP(outline(1),blue)+access(open);
  const body = open => area("Maj",open)+area("Lipiec",true);
  const r = check(ctx,"",[body(true),body(false)],["--parts"],2);
  assert.deepEqual(r.changes.map(c=>[c.id,c.before.line,c.after.line]),[["ZMIANA-ZASADY",5,5]]);
});
test("konspekt DOCX, odwołanie do usuniętego nagłówka",{skip},ctx=>{
  const heading = numberedP(outline(0),run(t("Rozdział 5")));
  const ref = para(run(t("Zobacz rozdział 5.")));
  const r = check(ctx,"",[heading+ref,ref],[],2);
  assert.ok(r.changes.some(c=>c.id==="BRAK-CELU"));
});
test("konspekt DOCX, tytuł złamany na dwa wiersze",{skip},ctx=>{
  const area = (name,open) => numberedP(outline(0),run(t("Strefa")+"<w:br/>"+t(name)))+access(open);
  const a = area("czerwona",true)+area("zielona",false);
  const b = area("czerwona",false)+area("zielona",true);
  const r = check(ctx,"",[a,b],[],2);
  assert.deepEqual(r.changes.map(c=>[c.id,c.before.line,c.after.line]),[["ZMIANA-ZASADY",4,4],["ZMIANA-ZASADY",9,9]]);
});
test("konspekt DOCX, rewizja zasady w jednej z dwóch części",{skip},ctx=>{
  const head = name => numberedP(styleRef("Strefa"),run(t(name)));
  const edit = run(t("Wstęp jest "))+"<w:del>"+run("<w:delText>dozwolony</w:delText>")+"</w:del>"
    +"<w:ins>"+run(t("zabroniony"))+"</w:ins>"+run(t("."));
  const body = head("Galeria")+access(true)+head("Czytelnia")+para(edit);
  const r = check(ctx,"",[body],["--revisions"],2,[outlineStyles]);
  assert.deepEqual(r.changes.map(c=>[c.id,c.before.line,c.after.line]),[["ZMIANA-ZASADY",7,7]]);
});

test("terminy w działach adresatów według konspektu DOCX",{skip},ctx=>{
  const section = (name,days) => numberedP(styleRef("Strefa"),run(t(name)))
    +para(run(t("Odeślij formularz w ciągu "+days+" dni od otrzymania decyzji.")));
  const a = section("Dla rodziców",3)+section("Dla uczniów",7);
  const compare = (n,m,status) => check(ctx,"",[a,section("Dla uczniów",n)+section("Dla rodziców",m)],
    [],status,[outlineStyles,outlineStyles]);
  const r = compare(3,7,2);
  assert.deepEqual(r.changes.map(c=>[c.id,c.before.line,c.after.line]),[["MIARA",3,7],["MIARA",7,3]]);
  assert.deepEqual(compare(7,3,0).changes,[]);
});
test("kratka w akapicie DOCX nie wystarcza do wyznaczenia adresata terminu",{skip},ctx=>{
  const part = (name,n) => para(run(t("# Dla "+name)))+para(run(t("Wydaj bilet w ciągu "+n+" dni od otrzymania wpłaty.")));
  const a = part("rodziców",3), b = part("uczniów",7);
  assert.ok(check(ctx,"",[a+b,b+a],[],2).changes.some(x=>x.id==="MIARA"));
});

test("DOCX, wspólny podtytuł w różnych filiach i zmiana poziomu konspektu",{skip},ctx=>{
  const part = (city,n,props=styleRef("Strefa")) => numberedP(outline(0),run(t("Filia w "+city)))
    +numberedP(props,run(t("Dla czytelników")))
    +para(run(t("Zwróć książkę w ciągu "+n+" dni od otrzymania wezwania.")));
  const a = part("Toruniu",3), b = part("Gdyni",8);
  const compare = (next,status) => check(ctx,"",[a+b,next],[],status,[outlineStyles,outlineStyles]);
  assert.deepEqual(compare(b+a,0).changes,[]);
  const wrong = compare(part("Gdyni",3)+part("Toruniu",8),2);
  assert.deepEqual(wrong.changes.map(c=>[c.id,c.before.line,c.after.line]),[["MIARA",5,11],["MIARA",11,5]]);
  // Podtytuł na poziomie filii odrywa termin od Gdyni. Głębszy poziom i zwykły akapit zostawiają go na miejscu.
  assert.ok(compare(part("Gdyni",8,outline(0))+a,2).changes.some(c=>c.id==="MIARA"));
  for (const props of [outline(2),""]) assert.deepEqual(compare(part("Gdyni",8,props)+a,0).changes,[]);
});

test("DOCX, zamiana podstawy terminu w dwóch sekcjach o tym samym czasie",{skip},ctx=>{
  const part = (name,doc) => numberedP(outline(0),run(t(name)))
    +para(run(t("Wnieś opłatę w ciągu 5 dni od otrzymania "+doc+".")));
  const a = part("Rodzice","decyzji")+part("Uczniowie","wezwania");
  const b = part("Uczniowie","decyzji")+part("Rodzice","wezwania");
  const r = check(ctx,"",[a,b],[],2);
  assert.deepEqual(r.changes.map(c=>[c.id,c.before.line,c.after.line]),[
    ["POCZATEK-TERMINU",3,7],["POCZATEK-TERMINU",7,3],
  ]);
});

test("DOCX, cena pod chronioną nazwą w konspekcie",{skip},ctx=>{
  const section = (name,n,props) => numberedP(props,run(t(name)))+para(run(t("Cena: "+n+" zł")));
  const x = section("Karta Serwisowa",35,outline(1)), y = section("Panel Pro",80,outline(1));
  assert.deepEqual(check(ctx,"",[x+y,y+x],glossary,0).changes,[]);
  const swapped = section("Panel Pro",35,outline(1))+section("Karta Serwisowa",80,outline(1));
  const result = check(ctx,"",[x+y,swapped],glossary,2);
  assert.deepEqual(result.changes.map(c=>[c.id,c.before.line,c.after.line]),[["KWOTA",3,7],["KWOTA",7,3]]);
  assert.ok(check(ctx,"",[x+y,section("Panel Pro",80,outline(0))+x],glossary,2).changes.length);
});

test("DOCX, utrata wykonawcy po skróceniu opisu analizy wyników",{skip},ctx=>{
  const revise = next => para("<w:del>"+run("<w:delText>Dokonałyśmy analizy wyników.</w:delText>")
    +"</w:del><w:ins>"+run(t(next))+"</w:ins>");
  const r = check(ctx,"",[revise("Przeanalizowano wyniki.")],["--revisions"],2);
  assert.deepEqual(r.changes.map(c=>[c.id,c.before.frag,c.after.frag]),[
    ["PODMIOT","Dokonałyśmy analizy wyników.","Przeanalizowano wyniki."],
  ]);
  assert.deepEqual(check(ctx,"",[revise("Przeanalizowałyśmy wyniki.")],["--revisions"],3).changes,[]);
});

test("DOCX, przeniesienie wyjątku w jednej z dwóch ofert",{skip},ctx=>{
  const part = (name,one) => numberedP(outline(1),run(t(name)))+p(t("Zapewniamy:"))
    +p(t("- transport"+(one?" z wyjątkiem piątków":"")+";"))
    +p(t("- serwis"+(one?"":" z wyjątkiem piątków")+"."));
  const x = part("Pakiet Lato",true), y = part("Pakiet Zima",false);
  const r = check(ctx,"",[x+y,y+part("Pakiet Lato",false)],[],2);
  assert.deepEqual(r.changes.filter(x=>x.id==="ZAKRES-WYLICZENIA").map(c=>[c.before.line,c.after.line]),[[5,15]]);
});
test("DOCX, znaki Markdown w zwykłym akapicie nie określają nazw ofert",{skip},ctx=>{
  const part = (name,one) => p(t("## Pakiet "+name))+p(t("Zapewniamy:"))
    +p(t("- transport"+(one?" z wyjątkiem piątków":"")+";"))
    +p(t("- serwis"+(one?"":" z wyjątkiem piątków")+"."));
  const x = part("Lato",true), y = part("Zima",false);
  const r = check(ctx,"",[x+y,part("Lato",false)+y],[],0);
  assert.deepEqual(r.changes.filter(x=>x.id==="ZAKRES-WYLICZENIA"),[]);
});

test("DOCX, ten sam pakiet dla dwóch grup odbiorców",{skip},ctx=>{
  const section = (group,n) => numberedP(outline(0),run(t(group)))
    +numberedP(outline(1),run(t("Panel Pro")))+para(run(t("W cenie: "+n+" GB")));
  const x = section("Dla firm",20), y = section("Dla szkół",40);
  assert.deepEqual(check(ctx,"",[x+y,y+x],glossary,0).changes,[]);
  const swapped = section("Dla szkół",20)+section("Dla firm",40);
  const r = check(ctx,"",[x+y,swapped],glossary,2);
  assert.deepEqual(r.changes.map(c=>[c.id,c.before.line,c.after.line]),[["MIARA",5,11],["MIARA",11,5]]);
});

test("DOCX, zmiana wykonawcy pod nagłówkiem w rewizji",{skip},ctx=>{
  const revision = para("<w:del>"+run("<w:delText>Dokonałyśmy analizy wyników.</w:delText>")
    +"</w:del><w:ins>"+run(t("Przeanalizowano wyniki."))+"</w:ins>");
  const title = s => numberedP(outline(1),run(t(s)));
  const r = check(ctx,"",[title("Przebieg prac")+revision],["--revisions"],2);
  assert.deepEqual(r.changes.map(c=>[c.id,c.before.line,c.after.line]),[["PODMIOT",3,3]]);
  for (const header of [title("Nasze czynności"),p(t("## Przebieg prac"))])
    assert.deepEqual(check(ctx,"",[header+revision],["--revisions"],3).changes,[]);
});

test("przeniesienie możliwości między funkcjami w rewizji DOCX",{skip},ctx=>{
  const edit = (a,b) => '<w:p><w:del w:id="1"><w:r><w:delText>'+a+'</w:delText></w:r></w:del>'+
    '<w:ins w:id="2"><w:r>'+t(b)+'</w:r></w:ins></w:p>';
  const before = "Panel pozwala zapisywać pliki.";
  const after = "Panel pozwala wysyłać raporty.";
  const doc = edit(before,"Panel zapisuje pliki.")+edit("Panel wysyła raporty.",after);
  const r = check(ctx,"",[doc],["--revisions"],2);
  const [change] = r.changes.filter(x=>x.id==="ZAKRES-MOZLIWOSCI");
  assert.equal(change.before.frag,before);
  assert.equal(change.after.frag,after);
  assert.ok(change.before.line < change.after.line);
});

test("zgoda rady i jej odbiorca po złamaniu wiersza w DOCX",{skip},ctx=>{
  const before = p(t("Po otrzymaniu zgody rady otwarto salę."));
  const after = p(t("Fundacja otrzymała")+"<w:br/>"+t("zgodę rady. Otwarto salę."));
  const result = check(ctx,"",[before,after],[],2);
  const place = result.changes.find(x=>x.id==="UZYSKANIE").after;
  assert.deepEqual(place,{line:1,column:1,endLine:2,frag:"Fundacja otrzymała\nzgodę rady."});
  const split = p(t("Fundacja otrzymała")) + p(t("zgodę rady. Otwarto salę."));
  assert.deepEqual(check(ctx,"",[before,split],[],0).changes,[]);
});

test("dwie funkcje po miękkim podziale wiersza w DOCX",{skip},ctx=>{
  const before = p(t("Moduł pozwala sortować dane. Moduł drukuje dane."));
  const first = p(t("Moduł sortuje dane."));
  const head = t("Moduł pozwala");
  const tail = t("drukować dane.");
  const r = check(ctx,"",[before,first+p(head+"<w:br/>"+tail)],[],2);
  assert.deepEqual(r.changes.find(x=>x.id==="ZAKRES-MOZLIWOSCI").after,
    {line:3,column:1,endLine:4,frag:"Moduł pozwala\ndrukować dane."});
  assert.deepEqual(check(ctx,"",[before,first+p(head)+p(tail)],[],0).changes,[]);
});

test("dwie funkcje panelu w każdym dziale DOCX, także po przeniesieniu działu",{skip},ctx=>{
  const part = (title,swap,props) => numberedP(props,run(t(title)))+
    p(t(swap ? "Panel zapisuje pliki." : "Panel pozwala zapisywać pliki."))+
    p(t(swap ? "Panel pozwala wysyłać raporty." : "Panel wysyła raporty."));
  const doc = (first,props) => part(first,false,props)+part(first==="Noc"?"Dzień":"Noc",true,props);
  for (const props of [outline(1),""]) {
    const r = check(ctx,"",[doc("Noc",props),doc("Dzień",props)],[],props?2:3);
    const pairs = r.changes.filter(x=>x.id==="ZAKRES-MOZLIWOSCI").map(x=>[x.before.line,x.after.line]);
    assert.deepEqual(pairs,props ? [[3,11],[11,3]] : []);
  }
});

test("hasło bez pary po złamaniu innej nazwy w akapicie DOCX",{skip},ctx=>{
  const stable = p(t("Otwórz Panel Pro."));
  const lost = p(t("Wybierz Panel Pro."));
  const wrap = p(t("Otwórz Panel")+"<w:br/>"+t("Pro."));
  const r = check(ctx,"",[stable+lost,wrap],glossary,2);
  const c = r.changes.find(x=>x.term);
  assert.equal(c.unmatched,"before");
  assert.deepEqual(c.before,{line:3,column:9,frag:"Panel Pro"});
  assert.equal(r.sources.before.lines[c.before.line-1].paragraph,2);
  const split = p(t("Otwórz Panel"))+p(t("Pro."));
  const other = check(ctx,"",[stable+lost,split],glossary,2);
  assert.equal(other.changes.find(x=>x.term).unmatched,undefined);
});

test("przedmiot i odbiorca po złamaniu terminu w DOCX",{skip},ctx=>{
  const a=p(t("Masz 5 dni od otrzymania przez urząd potwierdzenia wpłaty raty."));
  const b=p(t("Masz 5 dni od otrzymania przez urząd\u00a0")+"<w:br/>"+t("raty."));
  const r=check(ctx,"",[a,b],[],2);
  const c=r.changes.find(x=>x.id==="POCZATEK-TERMINU");
  assert.equal(c.after.frag,"od otrzymania przez urząd\u00a0\nraty");
  assert.equal(c.after.endLine,2);
  assert.equal(r.sources.after.lines[1].paragraph,1);
});

test("DOCX, zdanie złamane w akapicie a osobne akapity", {skip}, ctx => {
  const wrap = (...lines) => p(lines.map(t).join("<w:br/>"));
  const split = (...lines) => lines.map(x => p(t(x))).join("");
  const a = ["Organ wydał", "wnioskodawcy zgodę."], b = ["Organ wydał", "mu zgodę."];
  const joined = check(ctx, "", [wrap(...a), wrap(...b)], [], 2);
  assert.deepEqual(joined.changes.map(c => c.id), ["ZAIMEK"]);
  assert.deepEqual([joined.changes[0].before.line, joined.changes[0].before.endLine, joined.changes[0].before.frag], [1, 2, a.join("\n")]);
  assert.equal(joined.sources.before.lines[1].paragraph, 1);
  assert.equal(joined.coverage.paired, 1);
  const separate = check(ctx, "", [split(...a), split(...b)], [], 3);
  assert.equal(separate.coverage.paired, 0);
  assert.deepEqual(separate.changes, []);
  assert.deepEqual(separate.coverage.skippedAfter.map(x => [x.line, x.endLine, x.frag]), [[1, undefined, "Organ wydał"]]);
});

test("DOCX, zmiana drugiej części oznaczenia po podziale wiersza", {skip}, ctx => {
  const body = '<w:p><w:r>'+t("Doręczono decyzję nr")+'<w:br/>'+t("DK/")+'</w:r>'+
    '<w:del><w:r><w:delText>IX</w:delText></w:r></w:del>'+
    '<w:ins><w:r>'+t("XI")+'</w:r></w:ins><w:r>'+t("/2025.")+'</w:r></w:p>';
  const r = check(ctx,"",[body],["--revisions"],2);
  assert.deepEqual(r.changes.map(c=>c.id),["OZNACZENIE-DOKUMENTU"]);
  assert.equal(r.changes[0].before.frag,"Doręczono decyzję nr\nDK/IX/2025.");
  assert.equal(r.changes[0].after.endLine,2);
});

test("DOCX, zmiana potwierdzającego przy podobnych numerach decyzji", {skip}, ctx => {
  const section = (code,who) => p(t("Dyrektor podpisał decyzję nr "+code+"."))+
    p(t(who+" potwierdził podpis na decyzji nr "+code+"."));
  const one = section("RM.IX.08","Prezes");
  const x = one + section("RM.XI.08","Sekretarz");
  const y = section("RM.XI.08","Inspektor") + one;
  const r = check(ctx,"",[x,y],[],2);
  assert.deepEqual(r.changes.map(c=>c.id),["POTWIERDZENIE-PODPISU"]);
  assert.equal(r.changes[0].before.frag,"Sekretarz potwierdził podpis na decyzji nr RM.XI.08.");
  assert.equal(r.changes[0].after.frag,"Inspektor potwierdził podpis na decyzji nr RM.XI.08.");
});

test("DOCX, podpis przy przeniesionym numerze i granicy akapitu", {skip}, ctx => {
  const item = t("RM/IV/25.");
  const confirm = p(t("Prezes potwierdził podpis na piśmie nr RM/IV/25."));
  const x = p(t("Inspektor podpisał pismo nr RM/IV/25.")) + confirm;
  const start = t("Dyrektor podpisał pismo nr");
  const r = check(ctx,"",[x,p(start+"<w:br/>"+item)+confirm],[],2);
  assert.deepEqual(r.changes.map(c=>c.id),["PODPIS"]);
  assert.equal(r.changes[0].after.frag,"Dyrektor podpisał pismo nr\nRM/IV/25.");
  const z = check(ctx,"",[x,p(start)+p(item)+confirm],[],2);
  assert.ok(!z.changes.some(c=>c.id === "PODPIS"));
});

test("DOCX, zmiana okresu bez liczebnika w rewizji", {skip}, ctx => {
  const body = '<w:p><w:r>'+t("Gwarancja obowiązuje przez")+'<w:br/></w:r>'+
    '<w:del><w:r><w:delText>rok</w:delText></w:r></w:del>'+
    '<w:ins><w:r>'+t("miesiąc")+'</w:r></w:ins><w:r>'+t(".")+'</w:r></w:p>';
  const r = check(ctx,"",[body],["--revisions"],2);
  assert.deepEqual(r.changes.map(c=>c.id),["MIARA"]);
  assert.equal(r.changes[0].before.frag,"przez\nrok");
  assert.equal(r.changes[0].after.frag,"przez\nmiesiąc");
});

test("DOCX, zmiana kwartałów na półrocza po podziale wiersza", {skip}, ctx => {
  const x = p(t("Kurs potrwa dwa kwartały."));
  const y = p(t("Kurs potrwa")+"<w:br/>"+t("dwa półrocza."));
  const r = check(ctx,"",[x,y],[],2);
  assert.deepEqual(r.changes.map(c=>c.id),["MIARA"]);
  assert.equal(r.changes[0].after.frag,"potrwa\ndwa półrocza");
});

test("DOCX, pełne lata i miesiące z liczbą zapisaną słownie", {skip}, ctx => {
  const x = p(t("Umowa obowiązuje przez dwa pełne lata."));
  const y = p(t("Umowa obowiązuje przez dwa")+ "<w:br/>" +t("pełne miesiące."));
  const r = check(ctx,"",[x,y],[],2);
  assert.deepEqual(r.changes.map(c=>c.id),["MIARA"]);
  assert.equal(r.changes[0].before.frag,"przez dwa pełne lata");
  assert.equal(r.changes[0].after.frag,"przez dwa\npełne miesiące");
});

test("DOCX, przy rozwinięciu terminu zniknęło potwierdzenie", {skip}, ctx => {
  const x = p(t("Masz 7 dni od otrzymania potwierdzenia złożenia skargi."));
  const y = p(t("Masz 7 dni od chwili, gdy otrzymasz")+"<w:br/>"+t("skargę."));
  const r = check(ctx,"",[x,y],[],2);
  const c = r.changes.find(c=>c.id==="POCZATEK-TERMINU");
  assert.equal(c.explicitRecipient,"after");
  assert.equal(c.objectChanged,true);
  assert.equal(c.after.frag,"od chwili, gdy otrzymasz\nskargę");
  assert.ok(r.changes.some(c=>c.id==="WARUNEK"));
});

const packageTable = content => {
  const row = (a,b) => "<w:tr><w:tc>"+p(t(a))+"</w:tc><w:tc>"+para(b)+"</w:tc></w:tr>";
  return "<w:tbl>"+row("Kod",run(t("Pakiet")))+row("K",content)+"</w:tbl>";
};
for (const br of ["<w:br/>", "<w:cr/>", '<w:br w:type="textWrapping"/>']) {
  test("ręczne złamanie nazwy w jednej komórce "+br,{skip},ctx=>{
    const a=packageTable(run(t("🌿 Panel Pro")));
    const b=packageTable(run(t("🌿 Panel")+br)+run(t("Pro")));
    const r=check(ctx,"",[a,b],glossary,3);
    assert.deepEqual(r.changes,[]);
    assert.equal(r.glossary.after,1);
    assert.deepEqual(r.sources.after.lines[2],{table:1,row:2,cellBreaks:[{cell:2,offset:7}]});
    assert.ok(r.sources.after.warnings.some(x=>x.includes("złamanie wiersza")));
    assert.equal(r.sources.before.lines[2].cellBreaks,undefined);
  });
}
test("zmiana nazwy po złamaniu w komórce w widoku rewizji",{skip},ctx=>{
  const x=packageTable(run(t("🌿 Panel")+"<w:br/>")+
    '<w:del w:id="1"><w:r><w:delText>Pro</w:delText></w:r></w:del>'+
    '<w:ins w:id="2">'+run(t("Plus"))+'</w:ins>');
  const r=check(ctx,"",[x],["--revisions",...glossary],2);
  assert.equal(r.glossary.before,1);
  assert.equal(r.glossary.after,0);
  const c=r.changes.find(x=>x.id==="TERMIN-CHRONIONY");
  assert.deepEqual(c.before,{line:3,column:9,frag:"Panel Pro"});
});
test("zakres łącza po złamaniu w komórce",{skip},ctx=>{
  const start=run(t("🌿 Kolor")+"<w:br/>");
  const x=packageTable(start+link(blue)+or+blue), y=packageTable(start+blue+or+link(blue));
  const r=check(ctx,"",[x,y],["--parts"],2);
  assert.match(r.parts[0].before,/po 8 znakach, długość 9/u);
  assert.match(r.parts[0].after,/po 22 znakach, długość 9/u);
});
for (const gap of ['<w:br w:type="page"/>','<w:br w:type="column"/>','<w:br/><w:br/>','<w:br w:clear="all"/>',t("|"),t("\n"),t("&#13;")+"<w:br/>"]) {
  test("niejednoznaczna granica w komórce "+JSON.stringify(gap),{skip},ctx=>{
    const doc=packageTable(run(t("Panel")+gap+t("Pro")));
    assert.match(check(ctx,"",[doc,doc],glossary,1),/granic komórek/u);
  });
}
test("po jednym złamaniu w dwóch komórkach bez łączenia nazw przez separator",{skip},ctx=>{
  const cell=(a,b)=>"<w:tc>"+p(t(a)+"<w:br/>"+t(b))+"</w:tc>";
  const doc="<w:tbl><w:tr>"+cell("Nowy","Panel")+cell("Pro","zielony")+"</w:tr></w:tbl>";
  const r=check(ctx,"",[doc,doc],glossary,3);
  assert.equal(r.glossary.before,0);
  assert.deepEqual(r.sources.before.lines[0].cellBreaks,[{cell:1,offset:4},{cell:2,offset:3}]);
});
for (const words of [["","Panel"],["Panel",""],["Limit","4"],["Plan.","Zysk"]]) {
  test("ręczne złamanie poza parą liter w komórce "+JSON.stringify(words),{skip},ctx=>{
    const doc=packageTable(run(t(words[0])+"<w:br/>"+t(words[1])));
    assert.match(check(ctx,"",[doc,doc],glossary,1),/granic komórek/u);
  });
}

const softBreak=run("<w:br/>");
const crlf=run(t("&#13;"))+softBreak;
for (const [label,kind,content] of [
  ["łącze","",link(blue)],["komentarz","comment",mark(1,blue)],
  ["przypis dolny","footnote",noteAt("footnote",blue)],
  ["przypis końcowy","endnote",noteAt("endnote",blue)]
]) {
  test("CRLF w różnych fragmentach przed znacznikiem, "+label,{skip},ctx=>{
    const docs=[crlf,softBreak].map(gap=>para(run(t("🏠"))+gap+content));
    const r=check(ctx,kind,docs,["--parts"],3);
    assert.deepEqual(r.parts,[]);
  });
}
test("CRLF nie zasłania przesunięcia łącza o znak",{skip},ctx=>{
  const x=para(crlf+link(run(t("A")))+run(t("B")));
  const y=para(softBreak+run(t("A"))+link(run(t("B"))));
  const r=check(ctx,"",[x,y],["--parts"],2);
  assert.match(r.parts[0].before,/po 1 znaku, długość 1/u);
  assert.match(r.parts[0].after,/po 2 znakach, długość 1/u);
});
test("CRLF na początku zakresu łącza",{skip},ctx=>{
  const x=para(run(t("&#13;"))+link(softBreak+blue));
  const y=para(softBreak+link(blue));
  assert.deepEqual(check(ctx,"",[x,y],["--parts"],3).parts,[]);
});
test("CRLF w poprzednim akapicie stopki",{skip},ctx=>{
  const extras=[run(t("a&#13;&#10;b")),run(t("a")+"<w:cr/>"+t("b"))]
    .map(s=>extraPart("footer1","ftr","",{prefix:para(s)}));
  assert.deepEqual(check(ctx,"",[intro,intro],["--parts"],3,extras).parts,[]);
});
test("CRLF dwa razy w treści przypisu przed przeniesionym łączem",{skip},ctx=>{
  const extras=[true,false].map(tail=>extraPart("endnotes","endnotes","endnote",
    {prefix:para(crlf+crlf),tail}));
  const r=check(ctx,"",[intro,intro],["--parts"],2,extras);
  assert.match(r.parts[0].before,/po 13 znakach, długość 3/u);
  assert.match(r.parts[0].after,/po 5 znakach, długość 3/u);
});
test("CRLF w osobnych akapitach nie tworzy pary",{skip},ctx=>{
  const a=p(t("&#13;"))+para(softBreak+link(blue));
  const b=p("<w:br/>")+para(softBreak+link(blue));
  assert.deepEqual(check(ctx,"",[a,b],["--parts"],3).parts,[]);
});

test("DOCX, zmiana wykonawcy po imiesłowie przy stałym adresacie z nazwiskiem", {skip}, ctx => {
  const body = '<w:p><w:r>'+t("Sprawdziwszy dane, ")+'</w:r>'+
    '<w:del><w:r><w:delText>Anna</w:delText></w:r></w:del>'+
    '<w:ins><w:r>'+t("Iga")+'</w:r></w:ins><w:r>'+t(" przekazała Ewie ")+
    '</w:r><w:r>'+t("Nowak raport.")+'</w:r></w:p>';
  const r = check(ctx,"",[body],["--revisions"],2);
  assert.deepEqual(r.changes.map(c => c.id), ["NADAWCA"]);
  assert.equal(r.changes[0].before.frag, "Sprawdziwszy dane, Anna przekazała Ewie Nowak raport.");
  assert.equal(r.changes[0].after.frag, "Sprawdziwszy dane, Iga przekazała Ewie Nowak raport.");
});

test("DOCX, zmiana adresata po przełamaniu nazwiska w dwóch fragmentach", {skip}, ctx => {
  const a = p(t("Podpisawszy umowę, Ewa przekazała Janowi Majowi klucz."));
  const b = p(t("Podpisawszy umowę, Ewa przekazała Adamowi") + "<w:br/>" + t("Majowi klucz."));
  const r = check(ctx,"",[a,b],[],2);
  assert.deepEqual(r.changes.map(c => c.id), ["ODBIORCA"]);
  assert.equal(r.changes[0].after.frag, "Podpisawszy umowę, Ewa przekazała Adamowi\nMajowi klucz.");
  assert.equal(r.changes[0].after.endLine, 2);
});

test("DOCX, pełne nazwy rozstrzygają o zamianie ról", {skip}, ctx => {
  const a = p(t("Sprawdziwszy dane, Marta Maj przekazała Oli Nowak raport."));
  const b = p(t("Sprawdziwszy dane, Ola Nowak przekazała Marcie") + "<w:br/>" + t("Maj raport."));
  const r = check(ctx,"",[a,b],[],2);
  assert.deepEqual(r.changes.map(c => c.id), ["ROLE"]);
  assert.equal(r.coverage.paired, 1);
  assert.equal(r.changes[0].after.endLine, 2);
  const c = p(t("Sprawdziwszy dane, Ola Lis przekazała Marcie Maj raport."));
  const uncertain = check(ctx,"",[a,c],[],2);
  assert.deepEqual(uncertain.changes.map(x => x.id), ["NAZWA"]);
  assert.deepEqual(uncertain.unresolved, {before:1,after:1});
});

test("DOCX, zmiana nazwiska w potwierdzeniu odbioru", {skip}, ctx => {
  const a = p(t("Jan Nowak wysłał Oli Lis list."));
  const b = p(t("Ola ") + t("Kłos otrzymała list od Jana Nowaka."));
  const r = check(ctx,"",[a,b],[],2);
  assert.deepEqual(r.changes.map(c => c.id), ["ETAP","NAZWA"]);
  assert.equal(r.stages, undefined);
});
