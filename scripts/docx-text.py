"""Lokalny odczyt DOCX. Bez zapisu, śledzenia łączy ani wywoływania edytora."""
import hashlib
import json
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET
from zipfile import ZipFile, BadZipFile

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
LIMIT = 16 * 1024 * 1024
CHANGES = {W+t for t in ("ins", "del", "delText", "moveFrom", "moveTo", "cellIns", "cellDel",
                           "cellMerge", "moveFromRangeStart", "moveToRangeStart", "delInstrText")}
HIDDEN = {W+t for t in ("altChunk", "txbxContent", "sdt", "subDoc")}
SPECIAL = {W+"tab": "\t", W+"br": "\n", W+"cr": "\n", W+"noBreakHyphen": "‑", W+"softHyphen": "\u00ad"}


def xml(archive, name, budget):
    with archive.open(name) as source:
        data = source.read(min(LIMIT, budget[0])+1)
    budget[0] -= len(data)
    if len(data) > LIMIT or budget[0] < 0:
        raise ValueError("Przekroczono limit rozpakowanego XML.")
    if b"\x00" in data or b"<!DOCTYPE" in data or b"<!ENTITY" in data:
        raise ValueError("Wymagany XML UTF-8 bez deklaracji DTD i encji.")
    return ET.fromstring(data.decode("utf-8-sig"))


def paragraph_text(p):
    return "".join((item.text or "") if item.tag == W+"t" else SPECIAL.get(item.tag, "") for item in p.iter())


def paragraph(p):
    return paragraph_text(p).replace("\r\n", "\n").replace("\r", "\n")


def revision_views(body):
    # Tylko proste, rozłączne wstawienia i usunięcia fragmentów w akapicie.
    parents = {child: node for node in body.iter() for child in node}
    paragraphs = {p: i for i, p in enumerate(body.iter(W+"p"), 1)}
    edits = []
    found = set()
    for node in body.iter():
        if node.tag not in CHANGES:
            continue
        if node.tag == W+"delText" and node in found:
            continue
        parent = parents[node]
        if node.tag not in (W+"ins", W+"del") or parent.tag != W+"p":
            raise ValueError("Obsługiwane są tylko wstawienia i usunięcia tekstu wewnątrz akapitu.")
        deletion = node.tag == W+"del"
        expected = W+("delText" if deletion else "t")
        pieces = []
        for run in node:
            if run.tag != W+"r":
                raise ValueError("Złożona rewizja wymaga sprawdzenia w edytorze.")
            for part in run:
                if part.tag == expected:
                    pieces.append(part.text or "")
                    found.add(part)
                elif part.tag in SPECIAL:
                    pieces.append(SPECIAL[part.tag])
                elif part.tag != W+"rPr":
                    raise ValueError("Nieobsługiwany element rewizji.")
        if not pieces:
            raise ValueError("Brak tekstu w rewizji.")
        edits.append((parent, node, dict(kind="delete" if deletion else "insert",
                     paragraph=paragraphs[parent], text="".join(pieces))))
    if not edits:
        raise ValueError("Brak obsługiwanych rewizji tekstu głównego.")
    for _, node, _ in edits:
        for item in node.iter(W+"delText"):
            item.tag = W+"t"
    # Widoki powstają z tego samego drzewa. Przywracamy elementy po każdym odczycie.
    for view in ("before", "after"):
        excluded = W+("ins" if view == "before" else "del")
        hidden = []
        for _, node, _ in edits:
            if node.tag == excluded:
                hidden.append((node, list(node)))
                node[:] = []
        yield view, [e for _, _, e in edits]
        for node, content in hidden:
            node[:] = content


def link_relations(archive, names, name, budget):
    rels = {}
    relfile = "word/_rels/" + Path(name).name + ".rels"
    if relfile in names:
        for rel in xml(archive, relfile, budget):
            if rel.get("Type", "").endswith("/hyperlink"):
                key = rel.get("Id")
                if not key or key in rels:
                    raise ValueError("Nie można zidentyfikować łącza.")
                rels[key] = rel.get("Target")
    return rels


def link_digest(link, rels):
    key = link.get(R+"id")
    anchor = link.get(W+"anchor", "")
    if key and not rels.get(key) or not key and not anchor:
        raise ValueError("Nieznany cel łącza w dokumencie.")
    target = json.dumps([rels.get(key), anchor])
    return hashlib.sha256(target.encode()).hexdigest()


def text_length(text, after_cr):
    return len(text) - text.count("\r\n") - int(after_cr and text.startswith("\n"))


def positioned(p):
    # Jak w paragraph(), CRLF zajmuje jedno miejsce, także na granicy fragmentów.
    offset = 0
    after_cr = False
    for node in p.iter():
        if node.tag == W+"t":
            text = node.text or ""
        elif node.tag in SPECIAL:
            text = SPECIAL[node.tag]
        else:
            yield node, offset, after_cr
            continue
        if text:
            offset += text_length(text, after_cr)
            after_cr = text.endswith("\r")


def part_links(item, key, rels, parts, ranges):
    # Pozycje w odczytanym tekście tej jednej części, z jednym LF między akapitami.
    index = offset = 0
    for p in item.iter(W+"p"):
        for node, pos, after_cr in positioned(p):
            if node.tag == W+"hyperlink":
                if len(ranges) >= 5000 or node.find(".//"+W+"hyperlink") is not None:
                    raise ValueError("Za dużo łączy lub zagnieżdżone łącza.")
                index += 1
                label = f"link#{index}@{key}"
                parts[label] = link_digest(node, rels)
                ranges[label] = dict(part=key, offset=offset + pos, length=text_length(paragraph_text(node), after_cr))
        offset += len(paragraph(p)) + 1


def scope_warnings(tags, has_numbering, warnings):
    for group, message in [
        (("drawing", "object", "pict"), "Pominięto ilustracje lub obiekty."),
        (("fldChar", "fldSimple", "instrText"), "Nie przeliczano pól. Widoczne wyniki mogą być nieaktualne."),
    ]:
        if message not in warnings and any(W+t in tags for t in group):
            warnings.append(message)
    message = "Automatyczna numeracja list może nie być widoczna."
    if message not in warnings and has_numbering:
        warnings.append(message)


VISIBILITY = {W+"vanish", W+"webHidden"}


def disabled(node):
    return node.get(W+"val", "").strip().lower() in ("0", "false", "off")


def hidden_flags(props):
    if props is None:
        return set()
    return {n.tag for n in props if n.tag in VISIBILITY and not disabled(n)}


def numbering(element):
    props = element.find(W+"pPr/"+W+"numPr")
    if props is None:
        return None
    ident = props.find(W+"numId")
    return ident is None or not re.fullmatch(r"[+-]?0+", ident.get(W+"val", "").strip())


def outline_level(element):
    node = element.find(W+"pPr/"+W+"outlineLvl")
    if node is None:
        return None
    raw = node.get(W+"val", "").strip()
    return int(raw) + 1 if re.fullmatch(r"[0-8]", raw) else 0


class Styles:
    def __init__(self, archive, names, budget):
        self.items = {}
        self.defaults = {}
        self.cache = {}
        self.hidden = set()
        if "word/styles.xml" not in names:
            return
        root = xml(archive, "word/styles.xml", budget)
        self.hidden = hidden_flags(root.find(W+"docDefaults/"+W+"rPrDefault/"+W+"rPr"))
        for style in root.findall(W+"style"):
            key = style.get(W+"styleId")
            kind = style.get(W+"type")
            if key and kind in ("paragraph", "character"):
                self.items[kind, key] = style
                if style.get(W+"default") in ("1", "true", "on"):
                    self.defaults[kind] = key

    def resolve(self, kind, ref):
        key = ref.get(W+"val") if ref is not None else self.defaults.get(kind)
        path = {}
        while (kind, key) in self.items and (kind, key) not in self.cache:
            if key in path:
                raise ValueError("Cykl dziedziczenia stylów.")
            style = self.items[kind, key]
            path[key] = style
            parent = style.find(W+"basedOn")
            key = parent.get(W+"val") if parent is not None else None
        numbered, hidden, level = self.cache.get((kind, key), (False, set(), 0))
        while path:
            key, style = path.popitem()
            direct = numbering(style)
            if direct is not None:
                numbered = direct
            # Przy kilku przełączeniach w stylach pozostaw ocenę edytorowi.
            hidden = hidden | hidden_flags(style.find(W+"rPr"))
            outline = outline_level(style)
            if outline is not None:
                level = outline
            self.cache[kind, key] = numbered, hidden, level
        return numbered, hidden, level

    def check(self, element, headings=None):
        numbered = False
        for p in element.iter(W+"p"):
            inherited, hidden, level = self.resolve("paragraph", p.find(W+"pPr/"+W+"pStyle"))
            outline = outline_level(p)
            if outline is not None:
                level = outline
            if level and headings is not None:
                headings[p] = level
            direct = numbering(p)
            numbered |= inherited if direct is None else direct
            for run in p.iter(W+"r"):
                props = run.find(W+"rPr")
                ref = props.find(W+"rStyle") if props is not None else None
                _, flags, _ = self.resolve("character", ref)
                active = self.hidden | hidden | flags
                if props is not None:
                    active.difference_update(n.tag for n in props if n.tag in VISIBILITY and disabled(n))
                if active:
                    raise ValueError("Styl może zawierać ukryty tekst. Sprawdź widoczność w edytorze.")
        return numbered


def contains_hidden(element, tags):
    return bool(tags & HIDDEN) or (bool(tags & VISIBILITY) and
        any(n.tag in VISIBILITY and not disabled(n) for n in element.iter()))


def extras(archive, names, body, budget, styles, warnings):
    # Dodatków nie sklejamy z treścią główną. Porównujemy je według części XML.
    parts = {}
    ranges = {}
    for name in sorted(names):
        if not re.fullmatch(r"word/(?:(?:header|footer)\d*|footnotes|endnotes|comments)\.xml", name):
            continue
        root = xml(archive, name, budget)
        tags = {node.tag for node in root.iter()}
        if tags & CHANGES or contains_hidden(root, tags):
            raise ValueError("Osobna część zawiera rewizje lub treść ukrytą.")
        note = {"footnotes": "footnote", "endnotes": "endnote", "comments": "comment"}.get(Path(name).stem)
        if note and root.tag != W+note+"s" or not note and root.tag not in (W+"hdr", W+"ftr"):
            raise ValueError("Nieobsługiwany format osobnej części.")
        rels = link_relations(archive, names, name, budget) if W+"hyperlink" in tags else None
        for item in root.findall(W+note) if note else [root]:
            if item.get(W+"type") in ("separator", "continuationSeparator", "continuationNotice"):
                continue
            scope_warnings({node.tag for node in item.iter()} if note else tags, styles.check(item), warnings)
            key = name
            if note:
                ident = item.get(W+"id", "")
                if not re.fullmatch(r"-?\d{1,12}", ident):
                    raise ValueError("Brak identyfikatora przypisu lub komentarza.")
                key += "#" + ident
            if key in parts or len(parts) - len(ranges) >= 5000:
                raise ValueError("Powtarzający się identyfikator lub za dużo osobnych części.")
            parts[key] = "\n".join(paragraph(p) for p in item.iter(W+"p"))
            if rels is not None:
                part_links(item, key, rels, parts, ranges)
    links = list(body.iter(W+"hyperlink"))
    if len(links) + len(ranges) > 5000:
        raise ValueError("Za dużo łączy.")
    if links:
        rels = link_relations(archive, names, "word/document.xml", budget)
        for i, link in enumerate(links, 1):
            parts["link#"+str(i)] = link_digest(link, rels)
    return parts, ranges


COMMENT_MARKS = {W+"commentRangeStart": "start", W+"commentRangeEnd": "end",
                 W+"commentReference": "reference"}


def references(body, parts, warnings, positions):
    counts = {"footnote": 0, "endnote": 0}
    refs = {}
    ranges = []
    comments = {}
    uncertain = False
    hashes = {}
    number = 0
    for number, p in enumerate(body.iter(W+"p"), 1):
        marked = False
        for node, offset, after_cr in positioned(p):
            if node.tag in COMMENT_MARKS:
                marked = True
                ident = node.get(W+"id", "")
                if "word/comments.xml#"+ident not in parts:
                    uncertain = True
                    continue
                marks = comments.setdefault(ident, {})
                name = COMMENT_MARKS[node.tag]
                if marks is None or name in marks:
                    comments[ident] = None
                else:
                    marks[name] = (number, offset)
            elif node.tag == W+"hyperlink":
                if node.find(".//"+W+"hyperlink") is not None:
                    raise ValueError("Nie można rozdzielić zagnieżdżonych łączy.")
                marked = True
                ranges.append(dict(paragraph=number, offset=offset, length=text_length(paragraph_text(node), after_cr)))
            elif node.tag in (W+"footnoteReference", W+"endnoteReference"):
                kind = "footnote" if node.tag == W+"footnoteReference" else "endnote"
                ident = node.get(W+"id", "")
                if f"word/{kind}s.xml#{ident}" not in parts:
                    raise ValueError("Odsyłacz nie ma odpowiadającego mu przypisu.")
                if len(refs) >= 5000:
                    raise ValueError("Za dużo odsyłaczy do przypisów.")
                marked = True
                counts[kind] += 1
                refs[f"{kind}Reference#{counts[kind]}"] = dict(id=ident, paragraph=number, offset=offset)
        if marked:
            hashes[number] = hashlib.sha256(paragraph(p).encode()).hexdigest()
    for ident, marks in comments.items():
        if marks and (marks.keys() == {"reference"} or
                      marks.keys() == {"start", "end", "reference"} and marks["start"] <= marks["end"]):
            continue
        comments[ident] = None
        uncertain = True
    if uncertain:
        warnings.append("Niepełny lub niejednoznaczny zakres komentarza. Sprawdź znaczniki w edytorze.")
    # Uwzględnij też powtórzenia w akapitach bez znaczników i w komórkach.
    occurrences = dict.fromkeys(hashes.values(), 0)
    starts = {}
    if occurrences:
        for n, p in enumerate(body.iter(W+"p"), 1):
            value = paragraph(p)
            digest = hashes.get(n) or hashlib.sha256(value.encode()).hexdigest()
            if n in hashes and p in positions:
                starts[n] = positions[p]
            # W drugiej wersji ten sam akapit może już nie mieć znacznika.
            # W długich plikach ogranicz rozmiar danych przekazywanych do Node.
            if number <= 5000 and value.strip():
                hashes[n] = digest
                occurrences.setdefault(digest, 0)
            if digest in occurrences:
                occurrences[digest] += 1
    unique = {n: True for n, digest in hashes.items() if occurrences[digest] == 1}
    return dict(noteReferences=refs, linkRanges=ranges, commentRanges=comments,
                paragraphHashes=hashes, paragraphCount=number, uniqueParagraphs=unique,
                paragraphStarts=starts)


def extract(path, mode):
    if path.stat().st_size > 64 * 1024 * 1024:
        raise ValueError("Plik przekracza 64 MiB.")
    budget = [24 * 1024 * 1024]
    with ZipFile(path) as archive:
        names = archive.namelist()
        if len(set(names)) != len(names) or "word/document.xml" not in names or "[Content_Types].xml" not in names:
            raise ValueError("Brak jednoznacznego dokumentu głównego.")
        if "word/vbaProject.bin" in names:
            raise ValueError("Ten czytnik nie obsługuje dokumentów z makrami.")
        body = xml(archive, "word/document.xml", budget).find(W+"body")
        if body is None:
            raise ValueError("Nieobsługiwany format dokumentu.")
        tags = {node.tag for node in body.iter()}
        if contains_hidden(body, tags):
            raise ValueError("Tekst ukryty, osadzony lub kontrolki wymagają osobnego sprawdzenia.")
        styles = Styles(archive, names, budget)
        headings = {}
        has_numbering = styles.check(body, headings)
        if mode == "--revisions":
            views = []
            for view, edits in revision_views(body):
                data = render(body, names, tags, view, has_numbering, headings)
                data["source"]["revisionView"] = view
                views.append(data)
            return dict(views=views, edits=edits)
        if tags & CHANGES:
            raise ValueError("Dokument zawiera śledzone zmiany. Użyj audytu --revisions dla prostych zmian tekstu.")
        positions = {} if mode == "--parts" else None
        result = render(body, names, tags, mode, has_numbering, headings, positions)
        if mode == "--parts":
            result["parts"], result["partLinkRanges"] = extras(archive, names, body, budget, styles, result["source"]["warnings"])
            result.update(references(body, result["parts"], result["source"]["warnings"], positions))
            result["source"]["partCount"] = len(result["parts"])
        return result


def table_cell(p, cell, breaks):
    value = paragraph_text(p)
    if "|" in value or "\r" in value:
        raise ValueError("Nie można jednoznacznie odczytać granic komórek.")
    if "\n" not in value:
        return value
    if value.count("\n") == 1:
        left, right = value.split("\n")
        if left[-1:].isalpha() and right[:1].isalpha():
            for node in p.iter():
                simple_cr = node.tag == W+"cr" and not node.attrib
                simple_br = node.tag == W+"br" and node.attrib in ({}, {W+"type": "textWrapping"})
                if simple_cr or simple_br:
                    breaks.append(dict(cell=cell, offset=len(left)))
                    return left + " " + right
    raise ValueError("Nie można jednoznacznie odczytać granic komórek.")


def render(body, names, tags, mode, has_numbering, headings, positions=None):
    warnings = []
    if mode == "--parts":
        warnings.append("Dodatki według nazw i identyfikatorów XML. Sprawdź ręcznie przypisanie do stron, miejsc i sekcji.")
    elif any(n.startswith(("word/header", "word/footer", "word/footnotes", "word/endnotes", "word/comments")) for n in names):
        warnings.append("Poza tekstem głównym są osobne części, np. nagłówki, przypisy lub komentarze.")
    scope_warnings(tags, has_numbering, warnings)
    if mode != "--parts" and W+"hyperlink" in tags:
        warnings.append("Uwzględniono tekst łączy bez sprawdzania adresów.")

    lines, places = [], []
    tables = paragraphs = 0
    has_cell_break = False

    # Początek kolejnego wiersza w tym samym tekście, który trafi do audytu.
    cursor = 0

    def add(text, **place):
        nonlocal cursor
        cursor += len(text) + 1
        for line in text.split("\n"):
            lines.append(line)
            places.append(place)

    for element in body:
        if element.tag == W+"sectPr":
            continue
        if lines:
            add("")
        if element.tag == W+"p":
            paragraphs += 1
            if positions is not None:
                positions[element] = cursor
            place = dict(paragraph=paragraphs)
            if element in headings:
                place["headingLevel"] = headings[element]
            add(paragraph(element), **place)
        elif element.tag == W+"tbl":
            tables += 1
            if any(n.tag in {W+"gridSpan", W+"vMerge", W+"hMerge", W+"gridBefore", W+"gridAfter"} for n in element.iter()):
                raise ValueError("Tabela zawiera scalone lub przesunięte komórki.")
            width = 0
            rows = element.findall(W+"tr")
            for row, tr in enumerate(rows, 1):
                cells, breaks = [], []
                column = 2  # początkowe "| "
                for tc in tr.findall(W+"tc"):
                    ps = tc.findall(W+"p")
                    if len(ps)!=1 or tc.find(W+"tbl") is not None:
                        raise ValueError("Tabela zawiera zagnieżdżenie lub wieloakapitową komórkę.")
                    value = table_cell(ps[0], len(cells) + 1, breaks)
                    if positions is not None:
                        positions[ps[0]] = cursor + column
                        column += len(value) + 3  # separator " | "
                    cells.append(value)
                if width and width != len(cells) or not cells:
                    raise ValueError("Nieregularna tabela.")
                width = len(cells)
                place = dict(table=tables, row=row)
                if breaks:
                    place["cellBreaks"] = breaks
                    has_cell_break = True
                add("| " + " | ".join(cells) + " |", **place)
                if row == 1 and width > 1:
                    add("| " + " | ".join(["---"]*width) + " |", table=tables, separator=True)
            if not rows:
                raise ValueError("Pusta tabela.")
        else:
            raise ValueError("Nieobsługiwany element w tekście głównym.")
    if has_cell_break:
        warnings.append("Ręczne złamanie wiersza w komórce odczytano jako spację. Sprawdź podział w tabeli.")
    if tables:
        warnings.append("Pierwszy wiersz przyjęto za nagłówki, pierwszą kolumnę za etykiety. Sprawdź układ tabeli.")
    text = "\n".join(lines)
    if not text.strip() and mode not in ("before", "after"):
        raise ValueError("Nie znaleziono tekstu głównego.")
    return dict(text=text, source=dict(format="docx", paragraphs=paragraphs, tables=tables, warnings=warnings, lines=places))


if __name__ == "__main__":
    try:
        mode = sys.argv[2] if len(sys.argv) > 2 else ""
        if mode not in ("", "--parts", "--revisions") or len(sys.argv) not in (2, 3):
            raise ValueError("Podaj plik DOCX i opcjonalnie --parts lub --revisions.")
        result = extract(Path(sys.argv[1]), mode)
        sys.stdout.buffer.write(json.dumps(result, ensure_ascii=False).encode("utf-8"))
    except (ValueError, IndexError, KeyError, BadZipFile, ET.ParseError, OSError, RuntimeError) as error:
        print(str(error) if type(error) is ValueError else "Nie można odczytać struktury DOCX.", file=sys.stderr)
        sys.exit(1)
