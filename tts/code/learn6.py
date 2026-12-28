import sys, pickle, collections, json, re; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
import numpy as np; from sklearn.linear_model import LogisticRegression as LR; from sklearn.preprocessing import StandardScaler
import warnings; warnings.filterwarnings('ignore'); exec(open(W + '/tts/code/learn5.py').read().split('hx = [')[0].split('import warnings;')[1].split('\n', 1)[1])
nat = {}
for x in json.load(open(W + '/out/data/words.json', encoding='utf-8')):
    for p in re.split(r' – |, ', x['r']):
        b = p.replace('\u0301', '').lower(); v = [i for i, c in enumerate(p.lower()) if c in 'аеиоуыэюя']; s = [n for n, i in enumerate(v) if p[i + 1:i + 2] == '\u0301']
        if len(s) == 1: nat.setdefault(b, set()).add(s[0])
hx = [(h[0], h[3], h[4]) for h in H]; tx = [(t[1], t[4]) for t in T]; N = np.array([t[1] in nat.get(t[0], ()) for t in T]); print('mark in its natural place', N.sum(), 'of', len(N))
ls = [1]; full = fit(hx, ls, 1e-4); r = right(full, tx, ls); print('learnt from people: natural marks %.1f%%, unnatural %.1f%%' % (100 * r[N].mean(), 100 * r[~N].mean()))
fold = np.random.default_rng(0).integers(0, 8, len(tx))
for ls in ([1], [1, 2], [0, 1], [2]):
    for C in (1e-4, 1e-3):
        ok = np.zeros(len(tx)); mg = np.zeros(len(tx))
        for f in range(8):
            q = fit(hx + [t for t, z in zip(tx, fold) if z != f], ls, C)
            for j in np.where(fold == f)[0]:
                s = q[1].decision_function(q[0].transform(feat(tx[j][1], ls))); k = tx[j][0]; ok[j] = s.argmax() == k; mg[j] = s[k] - np.delete(s, k).max()
        print('people + voice', ls, C, '%.1f%%' % (100 * ok.mean()), 'natural %.1f%%' % (100 * ok[N].mean()), 'unnatural %.1f%%' % (100 * ok[~N].mean()), 'natural with margin<-1: %.1f%%' % (100 * (mg[N] < -1).mean()), 'unnatural margin>0 %.1f%%' % (100 * (mg[~N] > 0).mean()), flush=True)
        if ls == [1, 2] and C == 1e-4: print('   doubtful natural ones:', [(T[j][0], T[j][1], round(mg[j], 1)) for j in np.where(N & (mg < 0))[0][:30]])
ls = [1, 2]; s, c = fit(hx + tx, ls, 1e-4); pickle.dump((ls, s, c), open(W + '/tts/test/stress_deep.pkl', 'wb'))
