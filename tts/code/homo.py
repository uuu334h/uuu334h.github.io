"""every form that can be read with two different stresses, with its sentence: to be read by eye"""
import sys, json, re, gzip, glob, collections; W = sys.argv[1]
O = json.load(gzip.open(W + '/tts/model/ruaccent/dictionary/omographs.json.gz')); V = 'аеёиоуыэюя'
def walk(x, where):
    if isinstance(x, str): yield where, x
    elif isinstance(x, list):
        for i, y in enumerate(x): yield from walk(y, where + (i,))
    elif isinstance(x, dict):
        for k, y in x.items(): yield from walk(y, where + (k,))
C = collections.OrderedDict()
for n in ('units', 'gym', 'texts', 'guide', 'speak', 'words'):
    for wh, s in walk(json.load(open(f'{W}/out/data/{n}.json', encoding='utf-8')), (n,)):
        if n == 'words' and 'x2' not in wh and 'n' not in wh: continue
        for m in re.finditer('[А-Яа-яЁё\u0301]+', s):
            w = re.sub('(.)\u0301', r'+\1', m.group(0).lower()); b = w.replace('+', '')
            if b in O and '+' in w and len(O[b]) > 1:
                l = s[:m.start()].split(); r = s[m.end():].split(); C.setdefault(w, collections.OrderedDict()).setdefault(' '.join(l[-3:] + [m.group(0)] + r[:2]) if l and not s[m.start() - 1:m.start()].isalpha() else ' '.join(l[-3:]) + m.group(0) + ' '.join(r[:2]), n)
print(len(C), 'forms', sum(len(v) for v in C.values()), 'places')
json.dump({k: list(v.items()) for k, v in C.items()}, open(W + '/tts/homo.json', 'w'), ensure_ascii=False)
for k, v in sorted(C.items()): print(k, len(v), end=' ; ')
