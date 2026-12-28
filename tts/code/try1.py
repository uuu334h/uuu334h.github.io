import sys, time, os; W = sys.argv[1]; sys.path.insert(0, W + '/tts/code')
import numpy as np; from voice import *
t = time.time(); V = Voice(W + '/tts/model'); print('loaded', round(time.time() - t, 1)); os.makedirs(W + '/tts/test/a', exist_ok=True)
for v in ('ru_f1', 'ru_m5', 'ru_f2', 'ru_m1'):
    for k, s in enumerate(['сл+ово.', 'д+ом.', 'прив+ет!', 'по-р+усски.', 'стр+оить.', 'постр+оить.', 'Д+оброе +утро!', 'Повтор+ите, пож+алуйста.']):
        t = time.time(); x = V.say(s, v); wav(f'{W}/tts/test/a/{v}_{k}.wav', x)
        print(v, s, 'dur %.2f' % (len(x) / SR), 'peak %.2f' % np.abs(x).max(), 'rms %.3f' % np.sqrt((x ** 2).mean()), 'took %.2f' % (time.time() - t))
