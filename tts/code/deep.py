"""per vowel of a word: what the recogniser's inner layers hold at that moment (4 layers x 768 numbers)"""
import re
from hear import *
VOW = 'аеиоуыэюя'
class Deep(Ear):
    def __init__(self, root, threads=2):
        o = ort.SessionOptions(); o.intra_op_num_threads = threads; self.s = ort.InferenceSession(root + '/deep.onnx', sess_options=o, providers=['CPUExecutionProvider'])
    def all(self, x):
        f = feats(x)[None]; r = self.s.run(None, {'features': f, 'feature_lengths': np.array([f.shape[2]], np.int64)}); return r[0][0], [q[0] for q in r[1:]]
    def vowels(self, x, text, lh=None):
        """text with the sign after the strong vowel -> fit, heard text, [(word, letters of vowels, strong index, matrix vowels x 4 x 768, frames)]"""
        lp, h = lh or self.all(x); t = re.sub(' +', ' ', re.sub('[^а-яё\u0301 ]', ' ', text.lower().replace('-', ' '))).strip(); let = []; st = []
        for c in t:
            if c == '\u0301': st[-1] = True
            else: let.append('е' if c == 'ё' else c); st.append(c == 'ё')
        s = ''.join(let); fit, at = self.fit(lp, s); out = []; i = 0
        if not at: return fit, self.text(lp), out
        for w in s.split(' '):
            vs = [k for k in range(len(w)) if w[k] in VOW]
            if vs:
                fr = [at[i + k] for k in vs]; M = np.stack([np.stack([l[max(0, a - 1):a + 2].mean(0) for l in h]) for a in fr])
                out.append((w, [w[k] for k in vs], [n for n, k in enumerate(vs) if st[i + k]], M.astype(np.float16), fr))
            i += len(w) + 1
        return fit, self.text(lp), out
