"""sentences of lessons, exercises, texts and dialogues -> [key, what the voice reads, voice]"""
import sys, json, re, hashlib, collections; W = sys.argv[1]; sys.argv = ['x', W]; exec(open(W + '/tts/code/list.py', encoding='utf-8').read().split("if __name__")[0])
WEAK |= set('что как так же ли бы ведь лишь хоть раз вот был мой твой свой наш ваш весь всё все есть мне тебе нам вам нам нет кто где чей чья чьё ну уж да'.split()) - {'нет', 'где', 'кто', 'да'}
S = json.load(open(W + '/tts/sentences.json', encoding='utf-8')); LCs = {c[1] for c in json.load(open(W + '/out/data/listen.json', encoding='utf-8'))['c']}; X = json.load(open(W + '/out/data/words.json', encoding='utf-8')); S0 = {x['t'] for x in S}
for x in X:
    if x.get('c') is None and x.get('x2') and x['x2'][0][0] not in S0 and x['x2'][0][0] not in LCs: S0.add(x['x2'][0][0]); S.append({'t': x['x2'][0][0], 'k': 'x', 'x': ''})
for t in json.load(open(W + '/tts/nums.json', encoding='utf-8')):
    if t not in S0: S0.add(t); S.append({'t': t, 'k': 'n', 'x': ''})
T = json.load(open(W + '/out/data/texts.json', encoding='utf-8'))
MALE_D = {'d_meet': 'A', 'd_cafe': 'B', 'd_shop': 'B', 'd_street': 'A', 'd_doctor': 'B', 'd_guest': 'B', 'd_table': 'B', 'd_station': 'A', 'd_weekend': 'A', 'd_uni': 'A', 'd_hotel': 'A', 'd_film': 'B', 'd_perfume': 'B'}
MALE_T = set('room weekend letter dacha newyear guests banya baikal neighbour duel smell'.split())
def clean(t):
    t = re.sub(r':\s*\[[^\]]*\]', '', t); t = t.replace('·', ',').replace('→', ',').replace('«', '').replace('»', '').replace('101', 'сто оди́н'); t = re.sub(r'\s*[—–]\s+', ', ', t); t = re.sub(r'([.!?…]), ', r'\1 ', t); t = t.replace('…', '.'); t = re.sub(r'\s+', ' ', t); t = re.sub(r'\s+([,.!?])', r'\1', t); t = re.sub(r',+', ',', t); t = re.sub(r'\.\.+', '.', t).strip(' ,')
    return t if re.search('[.!?]$', t) else t + '.'
def sex(t):
    p = t.replace('\u0301', '').lower()
    if re.search(r'\b(я|я уже|я ещё|я не)\b[^.!?]*\b\w{2,}(ла|лась)\b', p) or re.search(r'\bя\b[^.!?]*\b(рада|готова|должна|уверена|сама|одна|согласна|занята|больна)\b', p): return 'f'
    if re.search(r'\bя\b[^.!?]*\b\w{2,}(ал|ял|ил|ел|ыл|ул|шёл|лся)\b', p) or re.search(r'\bя\b[^.!?]*\b(рад|готов|должен|уверен|сам|один|согласен|занят|болен|мог|помог|принёс)\b', p): return 'm'
    return ''
out = []; C = collections.Counter(); odd = []
known = {k for k, *_ in json.load(open(W + '/tts/say.json', encoding='utf-8'))}
for x in S:
    t, k, u = x['t'], x['k'], x['x']
    if t in known: C['already a word'] += 1; continue
    c = clean(t); p = plus(c, one=not re.search(r'[ -]', c))
    if k == 'dialogs': d, r = u.split(':'); v = ('m5' if r == 'A' else 'm1') if d == 'd_phone' else 'm5' if MALE_D[d] == r else 'f1'
    elif k == 'texts': v = 'm5' if u in MALE_T else 'f1'
    elif len(c.split()) < 3 and k != 'n': v = 'f1'
    else: s = sex(t); v = 'm5' if s == 'm' else 'f1' if s == 'f' else ('m5' if int(hashlib.md5(t.encode()).hexdigest(), 16) % 5 < 2 else 'f1')
    out.append([t, p, v]); C[(k, v)] += 1
    if re.search(r'[^А-Яа-яЁё+ .,!?:;-]', p): odd.append(p)
json.dump(out, open(W + '/tts/sent.json', 'w'), ensure_ascii=False); print(len(out), dict(C)); print('odd', odd[:30])
import os
for v in ('f1', 'm5', 'm1'):
    P = list(dict.fromkeys(p for t, p, w in out if w == v)); old = json.load(open(f'{W}/tts/p_{v}.json', encoding='utf-8')) if os.path.exists(f'{W}/tts/p_{v}.json') else []; N = [p for p in P if p not in set(old)]; json.dump(N, open(f'{W}/tts/q_{v}.json', 'w'), ensure_ascii=False); print(v, len(P), 'new', len(N), N[::max(1, len(N) // 9)])
print([p for t, p, v in out if '[' in t][:12]); print([p for t, p, v in out if '·' in t][:8])
