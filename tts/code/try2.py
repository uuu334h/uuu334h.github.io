import sys, glob, json, os; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
from hear import *; import time
E = Ear(W + '/tts/asr'); L = json.load(open(W + '/out/data/listen.json', encoding='utf-8')); print(len(L))
words = json.load(open(W + '/data/wordaudio.json', encoding='utf-8')); import hashlib
n = 0
for w, u in words.items():
    p = f'{W}/dl/wa/{hashlib.md5(u.encode()).hexdigest()[:16]}.mp3'
    if os.path.exists(p):
        t = time.time(); lp = E.logp(load(p)); print('human', w, '|', E.text(lp), '| fit %.2f' % E.fit(lp, plain(w))[0], round(time.time() - t, 2)); n += 1
S = ['слово', 'дом', 'привет', 'по русски', 'строить', 'построить', 'доброе утро', 'повторите пожалуйста']
for v in ('ru_f1', 'ru_m5', 'ru_f2', 'ru_m1'):
    for k, s in enumerate(S):
        lp = E.logp(load(f'{W}/tts/test/a/{v}_{k}.wav')); print(v, s, '|', E.text(lp), '| fit %.2f' % E.fit(lp, s)[0])
