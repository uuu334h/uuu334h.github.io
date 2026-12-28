"""Which vowel of a word is the strong one? Measured on the sound alone (length, loudness, openness, pitch); learnt from human recordings."""
import numpy as np
from hear import *
VOW = 'аеиоуыэюя'
def pitch(x):
    n = 640; k = max(1, 1 + (len(x) - n) // H); y = np.pad(x, (0, max(0, n - len(x)))); fr = np.lib.stride_tricks.as_strided(y, (k, n), (y.strides[0] * H, y.strides[0])) * np.hanning(n)
    ac = np.fft.irfft(np.abs(np.fft.rfft(fr, 2048)) ** 2)[:, :400]; ac = ac / np.maximum(ac[:, :1], 1e-9); a, b = SR // 400, SR // 65; s = ac[:, a:b]
    i = s.argmax(1); v = s.max(1); return np.where(v > 0.45, SR / (i + a), 0.0), v
def words(x, E, text):
    """text with \u0301 after the strong vowel (ё is always strong) -> per word: letters, vowels' features, index of the strong one"""
    import re
    lp = E.logp(x); t = re.sub(' +', ' ', re.sub('[^а-яё\u0301 ]', ' ', text.lower().replace('-', ' '))).strip()
    let = []; strong = []
    for c in t:
        if c == '\u0301': strong[-1] = True
        else: let.append('е' if c == 'ё' else c); strong.append(c == 'ё')
    s = ''.join(let); fit, at = E.fit(lp, s)
    if not at: return fit, []
    F = feats(x); P = np.exp(F); full = 10 * np.log10(P.sum(0) + 1e-9); mid = 10 * np.log10(P[12:40].sum(0) + 1e-9); low = 10 * np.log10(P[2:10].sum(0) + 1e-9); op = 10 * np.log10(P[14:26].sum(0) + 1e-9)
    f0, _ = pitch(x); T = F.shape[1]; at = [a * 4 + 2 for a in at] + [T]; out = []; i = 0
    for w in s.split(' '):
        vs = [k for k in range(len(w)) if w[k] in VOW]; R = []
        if len(vs) > 1:
            a0, a1 = max(0, at[i] - 10), min(T, (at[i + len(w)] if i + len(w) < len(s) else T) + 4)
            ref = np.percentile(mid[a0:a1], 95); rf = np.percentile(full[a0:a1], 95); pv = f0[a0:a1]; pm = np.median(pv[pv > 0]) if (pv > 0).any() else 0
            for k in vs:
                c = at[i + k]; l = at[i + k - 1] if i + k else max(0, c - 12); r = at[i + k + 1] if i + k + 1 < len(s) else min(T, c + 20)
                l = max(l, c - 16); r = min(max(r, c + 3), c + 24); a, b = max(0, min(l + 2, c - 3)), min(T, max(r - 1, c + 4))
                m = mid[a:b]; e = m.max(); j = a + int(m.argmax()); wide = 0
                q = j
                while q > max(0, j - 25) and mid[q] > e - 6: q -= 1
                z = j
                while z < min(T - 1, j + 25) and mid[z] > e - 6: z += 1
                pf = f0[max(0, j - 4):j + 5]; pf = pf[pf > 0]
                R.append([e - ref, full[a:b].max() - rf, np.mean(m) - ref, z - q, r - l, r - c, c - l, np.sum(10 ** ((m - ref) / 10)), op[j] - low[j], mid[j] - low[j], (12 * np.log2(np.median(pf) / pm) if len(pf) and pm else 0), len(pf) / 9]
                         + [float(w[k] == v) for v in VOW] + [float(k == len(w) - 1), float(k == 0)])
        out.append((w, vs, np.array(R, np.float32), [n for n, k in enumerate(vs) if strong[i + k]])); i += len(w) + 1
    return fit, out
def ctx(R):
    """a vowel's own numbers, and how they stand against the other vowels of the same word"""
    A = R[:, :12]; n = len(R); o = np.stack([np.delete(A, k, 0).max(0) for k in range(n)]); av = np.stack([np.delete(A, k, 0).mean(0) for k in range(n)])
    return np.hstack([R, A - o, A - av, np.full((n, 1), n, np.float32)])
