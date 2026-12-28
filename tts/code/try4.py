import sys, json, random, re, time; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
from hear import *; import voice as vc; from scipy.signal import resample_poly
E = Ear(W + '/tts/asr'); V = vc.Voice(W + '/tts/model'); L = json.load(open(W + '/out/data/words.json', encoding='utf-8')); random.seed(5)
def plus(r): return re.sub('(.)\u0301', r'+\1', re.sub('(?<!\\+)ё', '+ё', r))
ws = sorted({p for x in L if x['k'] != 'p' for p in re.split(r' – |, ', x['r'])}); print(len(ws), 'different forms'); S = random.sample(ws, 110)
for v in ('ru_f1', 'ru_m5', 'ru_f2', 'ru_m1'):
    for sc in (1.0, 1.25):
        R = []; t = time.time(); bad = []
        for w in S:
            r = plus(w) if '\u0301' in w or 'ё' in w else re.sub('([аеиоуыэюя])', r'+\1', w, count=1)
            x = V.say(r + '.', v, scale=sc); y = resample_poly(x, 160, 441).astype(np.float32); lp = E.logp(y); f, at = E.fit(lp, plain(w)); h = E.text(lp)
            db = 10 * np.log10(np.array([np.mean(y[i:i + 160] ** 2) for i in range(0, len(y) - 160, 160)]) + 1e-12); on = np.where(db > db.max() - 30)[0]
            R.append((f, h == plain(w), np.percentile(db, 97) - np.percentile(db, 8), (on[-1] - on[0]) / 100, np.abs(x).max(), db[-3:].max() - db.max(), db[:3].max() - db.max()))
            if h != plain(w): bad.append(f'{w}>{h}')
        R = np.array(R, float); print(v, sc, 'heard right %.0f%%' % (100 * R[:, 1].mean()), 'fit>-0.3 %.0f%%' % (100 * (R[:, 0] > -.3).mean()), 'range %.0f dB' % np.median(R[:, 2]), 'speech %.2f s' % np.median(R[:, 3]), 'peak %.2f/%.2f' % (np.median(R[:, 4]), R[:, 4].max()), 'end still loud %.0f%%' % (100 * (R[:, 5] > -25).mean()), 'start loud %.0f%%' % (100 * (R[:, 6] > -25).mean()), round(time.time() - t), 's', bad[:9], flush=True)
