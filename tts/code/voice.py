"""My own small runner for the TeraTTSv2 model files (they are only read as data: none of the downloaded Python runs)."""
import json, math, unicodedata, wave
import numpy as np, onnxruntime as ort
SR = 44100; HOP = 3072; SPEED = 1.05
class Voice:
    def __init__(self, root, sampler='sampler_distilled_cfg3_8step.onnx', threads=2):
        self.root = root
        o = ort.SessionOptions(); o.intra_op_num_threads = threads; o.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL
        s = lambda n: ort.InferenceSession(f'{root}/models/{n}', sess_options=o, providers=['CPUExecutionProvider'])
        self.enc, self.dur, self.sam, self.voc = s('text_encoder.onnx'), s('duration_predictor.onnx'), s(sampler), s('vocoder.onnx')
        self.tab = json.load(open(f'{root}/unicode_indexer.json')); self.st = {}
    def style(self, v):
        if v not in self.st:
            self.st[v] = tuple(np.load(f'{self.root}/styles/{v}/style_{k}.npy', allow_pickle=False).astype(np.float32) for k in ('ttl', 'dp'))
        return self.st[v]
    def ids(self, t):
        x = [self.tab[ord(c)] for c in t]
        assert x and min(x) >= 0, ('letter the model does not know', t)
        return np.array([x], np.int64), np.ones((1, 1, len(x)), np.float32)
    def seconds(self, text, voice, scale=1.0):
        t = unicodedata.normalize('NFKD', f'<ru>{text}</ru>'); i, m = self.ids(t.replace('+', ''))
        return float(self.dur.run(None, {'text_ids': i, 'style_dp': self.style(voice)[1], 'text_mask': m})[0][0]) * scale / SPEED
    def say(self, text, voice='ru_f1', scale=1.0, seed=1234, guidance=3.0, secs=None):
        ttl, dp = self.style(voice); t = unicodedata.normalize('NFKD', f'<ru>{text}</ru>')
        i, m = self.ids(t); emb = self.enc.run(None, {'text_ids': i, 'style_ttl': ttl, 'text_mask': m})[0]
        sec = secs or self.seconds(text, voice, scale); n = max(1, math.ceil(sec * SR / HOP))
        z = np.random.default_rng(seed).standard_normal((1, 144, n)).astype(np.float32)
        z = self.sam.run(None, {'initial_latent': z, 'text_emb': emb, 'style_ttl': ttl, 'latent_mask': np.ones((1, 1, n), np.float32), 'text_mask': m, 'guidance': np.array([guidance], np.float32)})[0]
        return self.voc.run(None, {'latent': z})[0][0, :round(sec * SR)]
def wav(path, x, sr=SR):
    with wave.open(path, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes(np.rint(np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
