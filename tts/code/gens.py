"""records the pieces: several takes each, keeps the best one. python3 -I gen.py W pieces.json outdir part parts [voice]"""
import sys, json, hashlib, os, time, pickle, re; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
import warnings; warnings.filterwarnings('ignore')
from deep import *; import voice as vc; from scipy.signal import resample_poly
P = json.load(open(sys.argv[2], encoding='utf-8')); out = sys.argv[3]; part, parts = int(sys.argv[4]), int(sys.argv[5]); os.makedirs(out, exist_ok=True); TH = int(os.environ.get('TH', '1'))
E = Deep(W + '/tts/asr', TH); V = vc.Voice(W + '/tts/model', threads=TH); LS, SC, CLF = pickle.load(open(W + '/tts/test/stress_deep.pkl', 'rb'))
TRY = [(1.1, 1), (1.0, 2), (1.2, 3), (1.1, 4), (1.3, 5), (1.0, 6), (1.2, 7), (1.15, 8), (1.4, 9), (.95, 10), (1.25, 11), (1.1, 12), (1.3, 13), (1.05, 14)]
CL = str.maketrans({'о': 'а', 'е': 'и', 'я': 'и', 'э': 'и', 'ы': 'и', 'й': 'и', 'ю': 'у', 'б': 'п', 'в': 'ф', 'г': 'к', 'х': 'к', 'д': 'т', 'ж': 'ш', 'щ': 'ш', 'ч': 'ш', 'з': 'с', 'ь': '', 'ъ': '', ' ': ''})
def cls(s):
    s = re.sub('(т|ть)ся$|(т|ть)ся ', 'ца', s); s = re.sub('([ео])го( |$)', r'\1во\2', s); s = s.replace('стн', 'сн').replace('здн', 'зн').replace('вств', 'ств').replace('сч', 'щ').replace('зч', 'щ').replace('что', 'што').replace('тс', 'ц').replace('дс', 'ц').replace('ц', 'тс'); s = s.translate(CL); return re.sub(r'(.)\1+', r'\1', s)
def acc(p): return re.sub(r'\+(.)', '\\1\u0301', p)
def strong(ws):
    ok = True; mg = 1.0
    for w, vl, st, M, fr in ws:
        if len(vl) < 2 or not st: continue
        X = np.hstack([M[:, l].astype(np.float32) for l in LS]); s = CLF.decision_function(SC.transform(np.hstack([X, X - X.mean(0)]))); r = max(s[k] for k in st); o = [s[k] for k in range(len(s)) if k not in st]
        if o: mg = min(mg, float(r - max(o))) if mg != 1.0 else float(r - max(o))
    return mg
def ends(y):
    n = 160; k = len(y) // n; db = 10 * np.log10((y[:k * n].reshape(k, n) ** 2).mean(1) + 1e-10); pk = db.max(); on = np.where(db > pk - 32)[0]; a, b = on[0], on[-1]; gap = np.diff(on).max() if len(on) > 1 else 0
    return a, k - 1 - b, (b - a + 1) / 100, int(gap), pk - np.percentile(db, 5)
AM, RM = int(os.environ.get('AM', '2')), float(os.environ.get('RM', '32')); t0 = time.time(); n = 0
for p in P[part::parts]:
    h = hashlib.md5(p.encode()).hexdigest()[:16]
    if os.path.exists(f'{out}/{h}.json'): continue
    exp = plain(p); best = None; one = ' ' not in exp; lim = 0 if len(exp.split()) < 3 else -1.0
    for i, (sc, sd) in enumerate(TRY):
        if len(exp) > 24 and i > int(os.environ.get('MAX', '5')): break
        x = V.say(p, sys.argv[6] if len(sys.argv) > 6 else 'ru_f1', scale=(sc if len(exp) < 16 else 1.1 + (sc - 1.1) / 3) * float(os.environ.get('SC', '1')), seed=sd + int(os.environ.get('OFF', '0'))); y = resample_poly(x, 160, 441).astype(np.float32); fit, heard, ws = E.vowels(y, acc(p)); a, b, sec, gap, rng = ends(y); mg = strong(ws)
        same = cls(heard) == cls(exp); q = min(0, fit + .05) * 4 - (0 if same else 1.0) - (0 if mg > lim else .8 + min(1, -mg / 4)) - (0 if a >= AM else .5) - (0 if b >= 2 else .7) - (.6 if one and gap > 22 else 0) - (.3 if rng < RM else 0)
        r = dict(p=p, q=round(q, 3), fit=round(float(fit), 3), heard=heard, same=same, mg=round(mg, 2), a=int(a), b=int(b), sec=round(float(sec), 2), gap=gap, rng=round(float(rng), 1), sc=sc, sd=sd, i=i)
        if best is None or q > best[0]: best = (q, r, x)
        if q > -.45: break
    vc.wav(f'{out}/{h}.wav', best[2]); best[1]['tries'] = i + 1; json.dump(best[1], open(f'{out}/{h}.json', 'w'), ensure_ascii=False); n += 1
    if n % 100 == 0: print(part, n, round(time.time() - t0), flush=True)
print('done', part, n, round(time.time() - t0), flush=True)
