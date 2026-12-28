import sys, json, os, hashlib, pickle, time, random; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
from deep import *; import voice as vc; from scipy.signal import resample_poly
E = Deep(W + '/tts/asr'); L = json.load(open(W + '/out/data/listen.json', encoding='utf-8'))['c']; D = []; t = time.time()
for n, c in enumerate(L):
    f, h, ws = E.vowels(load(f'{W}/dl/ta/{hashlib.md5(str(c[0]).encode()).hexdigest()[:16]}.mp3'), c[1])
    if f > -0.35: D.append((c[0], c[3], f, [w for w in ws if len(w[1]) > 1 and len(w[2]) == 1]))
    if n % 200 == 0: print('people', n, round(time.time() - t), flush=True)
pickle.dump(D, open(W + '/tts/test/human_deep.pkl', 'wb')); print('people done', len(D), flush=True)
V = vc.Voice(W + '/tts/model'); w0 = pickle.load(open(W + '/tts/test/tts_random.pkl', 'rb')); D = []
for n, (w, k, _, _) in enumerate(w0):
    vs = [i for i in range(len(w)) if w[i] in VOW]; i = vs[k]
    y = resample_poly(V.say(w[:i] + '+' + w[i:] + '.', 'ru_f1', scale=1.1, seed=n), 160, 441).astype(np.float32); f, h, q = E.vowels(y, w[:i + 1] + '\u0301' + w[i + 1:])
    if q: D.append((w, k, f, h, q[0][3]))
    if n % 200 == 0: print('voice', n, round(time.time() - t), flush=True)
pickle.dump(D, open(W + '/tts/test/tts_random_deep.pkl', 'wb')); print('all done', round(time.time() - t))
