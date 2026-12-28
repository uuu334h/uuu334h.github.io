import sys, glob, json, random; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
from hear import *
L = json.load(open(W + '/out/data/listen.json', encoding='utf-8'))['c']; random.seed(1); R = []
for c in random.sample(L, 60):
    b = open(f'{W}/out/a/{c[5]:03d}.mp3', 'rb').read()[c[6]:c[6] + c[7]]; o = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'mp3', '-i', '-', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], input=b, capture_output=True).stdout; x = np.frombuffer(o, np.float32)
    k = len(x) // 160; db = 10 * np.log10((x[:k * 160].reshape(k, 160) ** 2).mean(1) + 1e-12); a = db > db.max() - 30; R.append((10 * np.log10(np.mean(10 ** (db[a] / 10))), 20 * np.log10(np.abs(x).max() + 1e-9)))
R = np.array(R); print('sentence recordings: loudness of the spoken part, dB: median %.1f, 10-90%% %.1f to %.1f; peak median %.1f' % (np.median(R[:, 0]), *np.percentile(R[:, 0], [10, 90]), np.median(R[:, 1])))
