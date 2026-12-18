"""Lokalny most do Morfeusza. Dane wejściowe to niepowtarzające się formy."""
import json
import sys
import importlib.metadata

try:
    import morfeusz2
except ImportError:
    sys.exit(4)

m = morfeusz2.Morfeusz()
# Formy, które mogą też być słowem funkcyjnym lub imiesłowem czynnym.
FUNCTIONAL = {'prep', 'conj', 'comp', 'qub', 'ppron12', 'ppron3', 'siebie', 'num', 'numcol', 'interj', 'pact'}


def analyses(word):
    result, functional = [], False
    for start, end, (surface, lemma, tag, names, labels) in m.analyse(word):
        if start or end != 1 or surface != word:
            continue
        functional = functional or tag.split(':')[0] in FUNCTIONAL
        if tag.startswith('ger:sg:') and tag.endswith(':imperf:aff'):
            if {'acc', 'gen'}.intersection(tag.split(':')[2].split('.')):
                result.append([lemma.split(':')[0].lower(), tag, False, False])
            continue
        if tag.split(':')[0] not in ('subst', 'praet', 'fin', 'adj', 'imps', 'inf'):
            continue
        if names and not {'imię', 'nazwa_pospolita'}.intersection(names):
            continue
        result.append([lemma.split(':')[0].lower(), tag, 'imię' in names, 'daw.' in labels])
    return result, functional


words = json.load(sys.stdin.buffer)
found = [analyses(word) for word in words]
result = dict(version=importlib.metadata.version("morfeusz2"), dictionary=m.dict_id(),
              forms=[x[0] for x in found], functional=[x[1] for x in found])
sys.stdout.buffer.write(json.dumps(result, ensure_ascii=False).encode("utf-8"))
