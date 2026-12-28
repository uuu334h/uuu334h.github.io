import sys, json, os, hashlib; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
from hear import *
E = Ear(W + '/tts/asr'); wa = json.load(open(W + '/data/wordaudio.json', encoding='utf-8')); F = set(os.listdir(W + '/dl/wa'))
for w, u in wa.items():
    for k in (w, u):
        p = hashlib.md5(k.encode()).hexdigest()[:16] + '.mp3'
        if p in F: lp = E.logp(load(f'{W}/dl/wa/{p}')); print('human', w, '|', E.text(lp), '| fit %.2f' % E.fit(lp, plain(w))[0])
S = ['Д+ом. Д+ом. Д+ом.', 'Д+ом, д+ом, д+ом.', '+Это д+ом.', 'Д+ом!', 'д+ом', 'Сл+ово д+ом.']
from voice import *; V = Voice(W + '/tts/model'); os.makedirs(W + '/tts/test/b', exist_ok=True)
for v in ('ru_f1', 'ru_m5', 'ru_f2', 'ru_m1'):
    for k, s in enumerate(S):
        for sc in (1.0, 1.3):
            p = f'{W}/tts/test/b/{v}_{k}_{sc}.wav'; wav(p, V.say(s, v, scale=sc)); lp = E.logp(load(p)); f, at = E.fit(lp, plain(s)); print(v, sc, s, '|', E.text(lp), '| fit %.2f' % f, at)
