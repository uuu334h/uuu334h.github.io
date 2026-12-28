import sys, pickle, collections; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
import numpy as np; from stress import ctx
from sklearn.ensemble import HistGradientBoostingClassifier as G
D = pickle.load(open(W + '/tts/test/human.pkl', 'rb')); X = []; y = []; g = []; wd = []; sp = []; n = 0
for cid, voice, fit, ws in D:
    for w, vs, R, st in ws:
        if len(vs) < 2 or len(st) != 1: continue
        X.append(ctx(R)); y += [float(k == st[0]) for k in range(len(vs))]; wd.append((n, n + len(vs), st[0], w)); sp += [voice] * len(vs); g += [cid] * len(vs); n += len(vs)
X = np.vstack(X); y = np.array(y); sp = np.array(sp); g = np.array(g); print(X.shape, len(wd), collections.Counter(sp.tolist()))
mk = lambda: G(max_iter=260, learning_rate=0.06, max_leaf_nodes=20, min_samples_leaf=25, l2_regularization=1.0)
# whole speakers held out, so that it is tested on voices that it has never heard
P = np.zeros(len(y))
for s in set(sp.tolist()):
    m = sp == s; P[m] = mk().fit(X[~m], y[~m]).predict_proba(X[m])[:, 1]
ok = [int(P[a:b].argmax() == k) for a, b, k, w in wd]; print('unknown speaker: strong vowel found in %.1f%% of words' % (100 * np.mean(ok)))
for nv in (2, 3, 4, 5):
    q = [o for o, (a, b, k, w) in zip(ok, wd) if b - a == nv]; print(nv, 'vowels', len(q), '%.1f%%' % (100 * np.mean(q)))
# same, for words that stand near a pause / whole clip of one or two words
mg = np.array([np.sort(P[a:b])[-1] - np.sort(P[a:b])[-2] for a, b, k, w in wd]); ok = np.array(ok)
for t in (0, .2, .4, .6, .8): print('margin >', t, 'share %.2f' % (mg > t).mean(), 'right %.1f%%' % (100 * ok[mg > t].mean()))
f = mk().fit(X, y); pickle.dump(f, open(W + '/tts/test/stress.pkl', 'wb'))
