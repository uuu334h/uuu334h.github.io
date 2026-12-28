import sys, json, re, gzip, glob, collections; W = sys.argv[1]
A = json.load(gzip.open(W + '/tts/model/ruaccent/dictionary/accents.json.gz')); O = json.load(gzip.open(W + '/tts/model/ruaccent/dictionary/omographs.json.gz')); V = 'аеёиоуыэюя'
seen = collections.defaultdict(set); nom = collections.defaultdict(set); tot = 0; unk = collections.Counter()
def walk(x, where):
    if isinstance(x, str): yield where, x
    elif isinstance(x, list):
        for i, y in enumerate(x): yield from walk(y, where + (i,))
    elif isinstance(x, dict):
        for k, y in x.items(): yield from walk(y, where + (k,))
for f in sorted(glob.glob(W + '/out/data/*.json')):
    n = f.split('/')[-1][:-5]
    for wh, s in walk(json.load(open(f, encoding='utf-8')), (n,)):
        for w in re.findall('[А-Яа-яЁё\u0301]+', s):
            w = w.lower(); 
            if w.startswith('\u0301'): continue
            p = re.sub('(.)\u0301', r'+\1', w)
            if 'ё' in p and '+' not in p: p = p.replace('ё', '+ё', 1) if p.count('ё') == 1 else p
            b = p.replace('+', ''); nv = sum(c in V for c in b)
            if nv < 2: continue
            tot += 1; ex = s if len(s) < 90 else s[max(0, s.lower().find(w) - 30):s.lower().find(w) + 45]
            if '+' not in p: nom[b].add((n, ex)); continue
            if b in O:
                if p in O[b]: continue
                seen[(p, '/'.join(O[b]))].add((n, ex)); continue
            if b not in A: unk[p] += 1; continue
            if A[b] != p: seen[(p, A[b])].add((n, ex))
print(tot, 'words with 2+ vowels;', len(seen), 'forms differ;', len(nom), 'forms without mark;', len(unk), 'not in the dictionary')
for k, v in sorted(seen.items()): print(k, len(v), sorted(v)[:2])
json.dump({k: sorted(v)[:4] for k, v in nom.items()}, open(W + '/tts/nomark.json', 'w'), ensure_ascii=False); print('UNKNOWN', sorted(unk)[:400])
