import sys, json, random, re, time, pickle; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
from stress import *; import voice as vc; from scipy.signal import resample_poly
E = Ear(W + '/tts/asr'); V = vc.Voice(W + '/tts/model'); L = json.load(open(W + '/out/data/words.json', encoding='utf-8')); random.seed(11)
ws = sorted({p.replace('\u0301', '').lower() for x in L if x['k'] != 'p' for p in re.split(r' – |, ', x['r']) if 'ё' not in p and ' ' not in p and '-' not in p}); ws = [w for w in ws if 2 <= sum(c in VOW for c in w) <= 5]; random.shuffle(ws)
D = []; t = time.time()
for n, w in enumerate(ws[:900]):
    vs = [k for k in range(len(w)) if w[k] in VOW]; k = random.choice(vs); s = w[:k] + '+' + w[k:]; a = w[:k + 1] + '\u0301' + w[k + 1:]
    y = resample_poly(V.say(s + '.', 'ru_f1', scale=1.1, seed=n), 160, 441).astype(np.float32); f, q = words(y, E, a)
    if q: D.append((w, vs.index(k), f, q[0][2]))
    if time.time() - t > 540: break
pickle.dump(D, open(W + '/tts/test/tts_random.pkl', 'wb')); print(len(D), round(time.time() - t))
