import sys; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code'); from pack import *; from hear import *; import json
E = Ear(W + '/tts/asr', 1)
for p in sys.argv[2:]:
    f = f'{W}/tts/wav/{md(p)}.wav'; r = json.load(open(f[:-3] + 'json')); x = wav(f); y = tidy(x)
    dec = lambda z: subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', '44100', '-ac', '1', '-i', '-', '-ar', '16000', '-f', 'f32le', '-'], input=np.asarray(z, '<f4').tobytes(), capture_output=True).stdout
    a = np.frombuffer(dec(x), np.float32); b = np.frombuffer(dec(y), np.float32); c = np.frombuffer(dec(np.concatenate([np.zeros(11025, np.float32), y, np.zeros(11025, np.float32)])), np.float32)
    n = 160; g = lambda z: ' '.join('%d' % v for v in (10 * np.log10((z[:len(z) // n * n].reshape(-1, n) ** 2).mean(1) + 1e-10))[::4])
    print(p, r['q'], '| whole:', E.text(E.logp(a)), '%.2f' % (len(a) / 16000), '| trimmed:', E.text(E.logp(b)), '%.2f' % (len(b) / 16000), '| trimmed with silence around:', E.text(E.logp(c))); print('   ', g(a)); print('   ', g(b))
