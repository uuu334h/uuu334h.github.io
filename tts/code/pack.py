"""trims, levels, joins and packs the recordings: python3 -I pack.py W  -> out/w/NNN.mp3 and out/data/voice.json"""
import sys, json, os, hashlib, subprocess, wave, glob, collections, concurrent.futures as cf; import numpy as np; W = sys.argv[1]; SR = 44100; md = lambda p: hashlib.md5(p.encode()).hexdigest()[:16]
BR, PK, SECS = 32, 12, []
def wav(p):
    with wave.open(p) as f: return np.frombuffer(f.readframes(f.getnframes()), '<i2').astype(np.float32) / 32768
def tidy(x, target=-18.6):
    n = 441; k = len(x) // n; db = 10 * np.log10((x[:k * n].reshape(k, n) ** 2).mean(1) + 1e-12); pk = db.max(); on = np.where(db > pk - 38)[0]; a = max(0, on[0] * n - int(.045 * SR)); b = min(len(x), (on[-1] + 1) * n + int(.09 * SR)); y = x[a:b].copy()
    act = db[db > pk - 30]; g = 10 ** ((target - 10 * np.log10(np.mean(10 ** (act / 10)))) / 20); y *= g; m = np.abs(y).max(); lim = 10 ** (-1.6 / 20)
    if m > lim: y = np.where(np.abs(y) > .55, np.sign(y) * (.55 + (lim - .55) * np.tanh((np.abs(y) - .55) / (lim - .55))), y)
    f = int(.006 * SR); y[:f] *= np.linspace(0, 1, f); f = int(.05 * SR); y[-f:] *= np.linspace(1, 0, f) ** 1.5; return y
def clip(job):
    key, files, gap = job; o = W + '/tts/enc/' + md(key + '|' + '|'.join(files) + str(BR)) + '.mp3'
    if not os.path.exists(o):
        z = [np.zeros(int(.05 * SR), np.float32)]
        for i, f in enumerate(files): z += ([np.zeros(int(gap * SR), np.float32)] if i else []) + [tidy(wav(f))]
        z.append(np.zeros(int(.06 * SR), np.float32)); pcm = (np.clip(np.concatenate(z), -1, 1) * 32767).astype('<i2').tobytes()
        r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', f'{BR}k', '-reservoir', '0', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', o + '.t'], input=pcm, capture_output=True); assert r.returncode == 0, r.stderr; os.replace(o + '.t', o)
    return key, open(o, 'rb').read()
def vk(t):
    t = t.replace('«', '').replace('»', '').strip(); h = 2166136261; u = t.encode('utf-16-le')
    for i in range(0, len(u), 2): h = ((h ^ (u[i] | u[i + 1] << 8)) * 16777619) & 0xffffffff
    d = '0123456789abcdefghijklmnopqrstuvwxyz'; s = ''
    while h: h, r = divmod(h, 36); s = d[r] + s
    return s or '0'
def b36(n):
    s = ''
    while n: n, r = divmod(n, 36); s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
    return s or '0'
def sums(J, H):
    out = []
    for j in J:
        h = vk(j[0]); t = j[0].replace('«', '').replace('»', '').strip()
        if h in H: assert H[h] == t, ('two texts with the same sum', H[h], t); continue
        H[h] = t; out.append(j)
    return out
def pack(J, folder):
    with cf.ThreadPoolExecutor(2) as ex: R = list(ex.map(clip, J))
    d = W + '/out/' + folder; os.makedirs(d, exist_ok=True); P = []
    for f in glob.glob(d + '/*.mp3'): os.remove(f)
    for i in range(0, len(R), PK):
        c = R[i:i + PK]; open(f'{d}/{i // PK:03d}.mp3', 'wb').write(b''.join(b for _, b in c)); P.append(' '.join(vk(k) + ' ' + b36(len(b)) for k, b in c))
    tot = sum(len(b) for _, b in R); print(folder, len(R), 'recordings in', len(P), 'packs,', round(tot / 1e6, 1), 'MB,', round(tot / (BR * 125) / 60), 'minutes'); return P
if __name__ == '__main__':
    # w1 is on phones already: its packs never change. Whatever is new goes to s1
    os.makedirs(W + '/tts/enc', exist_ok=True); drop = set(json.load(open(W + '/tts/drop.json'))); w1 = json.load(open(W + '/tts/w1.frozen.json'))['w1']; have = {x for s in w1 for x in s.split(' ')[::2]}; H = {}; J = []; skip = []
    for key, ps, kind, ids in json.load(open(W + '/tts/say.json', encoding='utf-8')):
        h = vk(key); f = [f'{W}/tts/wav/{md(p)}.wav' for p in ps]
        if h in have: H[h] = key.replace('«', '').replace('»', '').strip()
        elif all(os.path.exists(x) for x in f) and not any(p in drop for p in ps): J.append((key, f, .4))
        else: skip.append(key)
    print('new words', [j[0] for j in J], 'left out', skip); skip = []
    for key, p, v in json.load(open(W + '/tts/sent.json', encoding='utf-8')):
        f = f'{W}/tts/s_{v}/{md(p)}.wav'
        if v == 'f1' and not os.path.exists(f): f = f'{W}/tts/wav/{md(p)}.wav'
        if os.path.exists(f) and p not in drop: J.append((key, [f], 0))
        else: skip.append(key)
    out = {'w1': w1, 's1': pack(sums(J, H), 's')}; print('left out', len(skip), skip[:20])
    json.dump(out, open(W + '/out/data/voice.json', 'w'), separators=(',', ':'))
