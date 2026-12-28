import sys, pickle, collections; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
import numpy as np; from sklearn.linear_model import LogisticRegression as LR; from sklearn.preprocessing import StandardScaler
import warnings; warnings.filterwarnings('ignore')
D = pickle.load(open(W + '/tts/test/human_deep.pkl', 'rb')); H = [(w, q[0], q[1], q[2][0], q[3]) for q in [(0,)] for w in []]
H = [(d[1], w[0], w[1], w[2][0], w[3].astype(np.float32)) for d in D for w in d[3]]; print(len(H), 'words from people', collections.Counter(h[0] for h in H))
T = pickle.load(open(W + '/tts/test/tts_random_deep.pkl', 'rb')); T = [(w, k, f, h, M.astype(np.float32)) for w, k, f, h, M in T if f > -0.6]; print(len(T), 'words from the voice; chance %.1f%%' % (100 * np.mean([1 / len(t[4]) for t in T])))
def feat(M, ls):
    X = np.hstack([M[:, l] for l in ls]); return np.hstack([X, X - X.mean(0)])  # the vowel, and how it differs from the rest of its word
def fit(items, ls, C):
    X = np.vstack([feat(M, ls) for *_, M in items]); y = np.concatenate([np.arange(len(M)) == k for *_, k, M in items]).astype(int); s = StandardScaler().fit(X); return s, LR(C=C, max_iter=400).fit(s.transform(X), y)
def right(m, items, ls): return np.array([int(m[1].decision_function(m[0].transform(feat(M, ls))).argmax() == k) for *_, k, M in items])
hx = [(h[0], h[3], h[4]) for h in H]; tx = [(t[1], t[4]) for t in T]; sp = np.array([h[0] for h in H])
for ls in ([0], [1], [2], [3], [1, 2]):
    for C in (1e-4, 1e-3):
        ok = np.zeros(len(hx))
        for s in set(sp.tolist()):
            m = sp == s; q = fit([h for h, z in zip(hx, m) if not z], ls, C); ok[m] = right(q, [h for h, z in zip(hx, m) if z], ls)
        full = fit(hx, ls, C); r = right(full, tx, ls)
        print('layers', ls, 'C', C, '| new speaker %.1f%%' % (100 * ok.mean()), '| on the synthetic voice, marks in random places: %.1f%%' % (100 * r.mean()), flush=True)
