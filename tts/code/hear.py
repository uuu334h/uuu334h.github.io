"""Russian speech recogniser (GigaAM v3 CTC, model file read as data) with my own feature code: used only to check recordings."""
import subprocess, numpy as np, onnxruntime as ort
SR = 16000; N = 320; H = 160; M = 64
def _bank():
    f = np.linspace(0, SR // 2, N // 2 + 1); mel = lambda h: 2595 * np.log10(1 + h / 700); inv = lambda m: 700 * (10 ** (m / 2595) - 1)
    p = inv(np.linspace(mel(0), mel(SR / 2), M + 2)); d = np.diff(p); s = p[None, :] - f[:, None]
    return np.maximum(0, np.minimum(-s[:, :-2] / d[:-1], s[:, 2:] / d[1:])).astype(np.float32)
BANK = _bank(); WIN = (0.5 - 0.5 * np.cos(2 * np.pi * np.arange(N) / N)).astype(np.float32); LET = ' абвгдежзийклмнопрстуфхцчшщъыьэюя'
def feats(x):
    if len(x) < N: x = np.pad(x, (0, N - len(x)))
    k = 1 + (len(x) - N) // H; fr = np.lib.stride_tricks.as_strided(x, (k, N), (x.strides[0] * H, x.strides[0])) * WIN
    return np.log(np.clip((np.abs(np.fft.rfft(fr, N)) ** 2).astype(np.float32) @ BANK, 1e-9, 1e9)).T
def load(path):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.float32).copy()
class Ear:
    def __init__(self, root, threads=2):
        o = ort.SessionOptions(); o.intra_op_num_threads = threads
        self.s = ort.InferenceSession(root + '/v3_ctc.int8.onnx', sess_options=o, providers=['CPUExecutionProvider'])
    def logp(self, x):
        f = feats(x)[None]; return self.s.run(None, {'features': f, 'feature_lengths': np.array([f.shape[2]], np.int64)})[0][0]
    def text(self, lp):
        a = lp.argmax(1); out = []; last = -1
        for c in a:
            if c != last and c != 33: out.append(LET[c])
            last = c
        return ''.join(out).strip()
    def fit(self, lp, t):
        """how well the expected letters explain the sound: log-probability per letter, and when each letter is heard (40 ms steps)"""
        y = [LET.index(c) for c in t]; z = [33]
        for c in y: z += [c, 33]
        T, S = len(lp), len(z)
        if T < len(y): return -99.0, []
        zz = np.array(z); em = lp[:, zz]; a = np.full((T, S), -1e9); b = np.zeros((T, S), np.int8); a[0, 0] = lp[0, 33]; a[0, 1] = lp[0, z[1]]
        hop = np.zeros(S, bool); hop[2:] = (zz[2:] != 33) & (zz[2:] != zz[:-2])
        for i in range(1, T):
            q = a[i - 1]; c = np.stack([q, np.concatenate([[-1e9], q[:-1]]), np.where(hop, np.concatenate([[-1e9, -1e9], q[:-2]]), -1e9)])
            k = c.argmax(0); a[i] = c[k, np.arange(S)] + em[i]; b[i] = k
        j = S - 1 if a[-1, S - 1] > a[-1, S - 2] else S - 2; sc = a[-1, j]; at = {}
        for i in range(T - 1, -1, -1):
            if z[j] != 33: at.setdefault((j - 1) // 2, []).append(i)
            j -= int(b[i, j])
        return sc / len(y), [min(at.get(k, [0])) for k in range(len(y))]
def plain(t):
    import re
    t = t.replace('\u0301', '').replace('+', '').lower().replace('ё', 'е'); return re.sub(' +', ' ', re.sub('[^а-я ]', ' ', t.replace('-', ' '))).strip()
