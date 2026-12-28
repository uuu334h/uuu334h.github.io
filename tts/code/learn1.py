import sys, json, os, hashlib, pickle, time; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
from stress import *
E = Ear(W + '/tts/asr'); L = json.load(open(W + '/out/data/listen.json', encoding='utf-8'))['c']; F = set(os.listdir(W + '/dl/ta')); D = []; t = time.time(); bad = 0; miss = 0
for n, c in enumerate(L):
    p = None
    for k in (str(c[0]), c[0]):
        q = hashlib.md5(str(k).encode()).hexdigest()[:16] + '.mp3'
        if q in F: p = q
    if not p: miss += 1; continue
    fit, ws = words(load(f'{W}/dl/ta/{p}'), E, c[1])
    if fit < -0.35: bad += 1; continue
    D.append((c[0], c[3], fit, ws))
    if n % 300 == 0: print(n, round(time.time() - t), flush=True)
pickle.dump(D, open(W + '/tts/test/human.pkl', 'wb')); print(len(D), 'clips; no file', miss, '; text and sound differ', bad, '; words with 2+ vowels', sum(len(w[1]) > 1 for d in D for w in d[3]))
