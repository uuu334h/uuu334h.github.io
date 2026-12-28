import sys, pickle, collections; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
import numpy as np; from stress import ctx
from sklearn.ensemble import HistGradientBoostingClassifier as G
D = pickle.load(open(W + '/tts/test/tts_random.pkl', 'rb')); hum = pickle.load(open(W + '/tts/test/stress.pkl', 'rb')); D = [d for d in D if d[2] > -1.2]; print(len(D), 'words, chance %.1f%%' % (100 * np.mean([1 / len(d[3]) for d in D])))
ok = [int(hum.predict_proba(ctx(d[3]))[:, 1].argmax() == d[1]) for d in D]; print('detector learnt from people finds the marked vowel in %.1f%%' % (100 * np.mean(ok)))
for nv in (2, 3, 4, 5): q = [o for o, d in zip(ok, D) if len(d[3]) == nv]; print('  ', nv, 'vowels', len(q), '%.1f%%' % (100 * np.mean(q)))
X = np.vstack([ctx(d[3]) for d in D]); y = np.concatenate([np.arange(len(d[3])) == d[1] for d in D]).astype(float); g = np.concatenate([[n] * len(d[3]) for n, d in enumerate(D)])
mk = lambda: G(max_iter=200, learning_rate=0.06, max_leaf_nodes=16, min_samples_leaf=15, l2_regularization=1.0)
P = np.zeros(len(y)); fold = np.random.default_rng(0).integers(0, 10, len(D))
for f in range(10): m = fold[g] == f; P[m] = mk().fit(X[~m], y[~m]).predict_proba(X[m])[:, 1]
ok2 = np.array([int(P[g == n].argmax() == d[1]) for n, d in enumerate(D)]); print('detector learnt from this voice (words kept apart): %.1f%%' % (100 * ok2.mean()))
for nv in (2, 3, 4, 5): q = [o for o, d in zip(ok2, D) if len(d[3]) == nv]; print('  ', nv, 'vowels', len(q), '%.1f%%' % (100 * np.mean(q)))
mg = np.array([(lambda s: s[-1] - s[-2])(np.sort(P[g == n])) for n in range(len(D))])
for t in (.3, .6, .8, .9): print('sure >', t, 'share %.2f' % (mg > t).mean(), 'right %.1f%%' % (100 * ok2[mg > t].mean()))
print([(D[n][0], D[n][1], int(P[g == n].argmax()), round(float(mg[n]), 2)) for n in np.where(ok2 == 0)[0][:40]])
pickle.dump(mk().fit(X, y), open(W + '/tts/test/stress_tts.pkl', 'wb'))
