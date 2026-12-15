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
name, kind, body = sys.argv[1:]
ns = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
with zipfile.ZipFile(name, "w") as z:
    z.writestr("[Content_Types].xml", "<Types/>")
    z.writestr("word/document.xml", f'<w:document xmlns:w="{ns}"><w:body>{body}</w:body></w:document>')
    if kind:
        notes = "".join(f'<w:{kind} w:id="{i}"><w:p><w:r><w:t>Nota {i}</w:t></w:r></w:p></w:{kind}>' for i in [1,2])
        z.writestr(f"word/{kind}s.xml", f'<w:{kind}s xmlns:w="{ns}">{notes}</w:{kind}s>')
`;
const p = s => "<w:p><w:r>" + s + "</w:r></w:p>";
const t = s => "<w:t>" + s + "</w:t>";
function check(ctx, kind, bodies, flags, status) {
  const dir = mkdtempSync(join(tmpdir(),"redaktor-docx-"));
  ctx.after(()=>rmSync(dir,{recursive:true,force:true}));
  const files = bodies.map((body,i)=>{
    const file = join(dir,i+".docx");
    const r = spawnSync(python,["-I","-B","-c",build,file,kind,body],{encoding:"utf8"});
    assert.equal(r.status,0,r.stderr);
    return file;
  });
  const copies = files.map(f=>readFileSync(f));
  const result = spawnSync(process.execPath,[path("audit-pl.mjs"),...flags,...files,"--json","--strict"],{encoding:"utf8"});
  files.forEach((f,i)=>assert.deepEqual(readFileSync(f),copies[i]));
  assert.equal(result.status,status,result.stderr || result.stdout);
  return JSON.parse(result.stdout);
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
