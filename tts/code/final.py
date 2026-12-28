"""cuts the finished packs exactly as the app does and listens to them again: python3 -I final.py W folder count"""
import sys, json, random, subprocess; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code'); from pack import vk, md
from hear import *; import re
exec(open(W + '/tts/code/gen.py', encoding='utf-8').read().split('CL = ')[1].join(['CL = ', '']).split('def acc')[0])
E = Ear(W + '/tts/asr', 1); V = json.load(open(W + '/out/data/voice.json')); fold, n = sys.argv[2], int(sys.argv[3]); ix = {}
for p, s in enumerate(V[fold]):
    a = s.split(' '); o = 0
    for i in range(0, len(a), 2): l = int(a[i + 1], 36); ix[a[i]] = (p, o, l); o += l
keys = [k for k, *_ in json.load(open(W + '/tts/say.json', encoding='utf-8'))] if fold == 'w1' else [k for k, *_ in json.load(open(W + '/tts/sent.json', encoding='utf-8'))]
keys = [k for k in keys if vk(k) in ix]; print(len(keys), 'texts lead to', len(ix), 'recordings'); random.seed(int(sys.argv[4]) if len(sys.argv) > 4 else 4); R = []; bad = []
for k in random.sample(keys, min(n, len(keys))):
    p, o, l = ix[vk(k)]; b = open(f"{W}/out/{fold[0]}/{p:03d}.mp3", 'rb').read()[o:o + l]; assert len(b) == l and b[0] == 0xff
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'mp3', '-i', '-', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], input=b, capture_output=True).stdout, np.float32); t = re.sub(r':\s*\[[^\]]*\]', '', k); h = E.text(E.logp(x)); same = cls(h) == cls(plain(t)); m = len(x) // 160; db = 10 * np.log10((x[:m * 160].reshape(m, 160) ** 2).mean(1) + 1e-12); a = db > db.max() - 30
    R.append((same, 10 * np.log10(np.mean(10 ** (db[a] / 10))), np.abs(x).max(), len(x) / 16000)); 
    if not same: bad.append((k, h))
R = np.array(R, float); print('heard right %.1f%% of %d' % (100 * R[:, 0].mean(), len(R)), '| loudness %.1f dB (10-90%%: %.1f to %.1f)' % (np.median(R[:, 1]), *np.percentile(R[:, 1], [10, 90])), '| loudest peak %.2f' % R[:, 2].max(), '| seconds %.2f' % np.median(R[:, 3])); print(bad)
