"""everything that the app says as a word, a pair or a phrase -> [key as the app will ask for it, pieces to read (stress as +), ids]"""
import sys, json, re, collections; W = sys.argv[1]
V = 'аеёиоуыэюяАЕЁИОУЫЭЮЯ'; WEAK = set('в с к о у и а но на не ни по за из от до со во ко об бы же ли то для без при про под над мне мы вы я ты он их нас вас чем'.split())
def plus(r, one=False):
    """one: a single word, whose only vowel is always strong"""
    def w1(m):
        w = m.group(0); n = sum(c in V for c in w)
        if '\u0301' in w: return re.sub('(.)\u0301', r'+\1', w)
        if 'ё' in w.lower(): return re.sub('([ёЁ])', r'+\1', w)
        if n != 1 or len(w) == 1: return w
        hy = r[m.end():m.end() + 1] == '-' or r[m.start() - 1:m.start()] == '-'
        if hy and w.lower() in ('по', 'то', 'ка', 'таки', 'кое', 'за'): return w
        if not one and w.lower() in WEAK: return w
        return re.sub(f'([{V}])', r'+\1', w)
    return re.sub('[А-Яа-яЁё\u0301]+', w1, r)
cd = lambda r: r.replace(' – ', ', ')
def items():
    F = collections.OrderedDict()
    for x in json.load(open(W + '/out/data/words.json', encoding='utf-8')):
        if x['k'] == 'p': p = [re.sub('[«»]', '', x['r'])]
        else: p = re.split(r' – |, ', x['r'])
        F.setdefault(cd(x['r']), [p, x['k'], []])[2].append(x['i'])
    T = json.load(open(W + '/out/data/texts.json', encoding='utf-8'))
    for part in ('texts', 'dialogs'):
        for t in T[part]:
            for k, v in t['g'].items():
                if isinstance(v, list) and cd(v[0]) not in F: F[cd(v[0])] = [re.split(r' – |, ', v[0]), 'g', []]
    return F
if __name__ == '__main__':
    F = items(); P = collections.OrderedDict()
    for k, (p, kind, ids) in F.items():
        for q in p: P.setdefault(plus(q if re.search('[.!?…]$', q) else q + '.', one=' ' not in q and '-' not in q), []).append(k)
    json.dump([[k, [plus(q if re.search('[.!?…]$', q) else q + '.', one=' ' not in q and '-' not in q) for q in p], kind, ids] for k, (p, kind, ids) in F.items()], open(W + '/tts/say.json', 'w'), ensure_ascii=False)
    print(len(F), 'things to say,', len(P), 'pieces to record'); L = list(P)
    print([x for x in L if '-' in x][:40]); print([x for x in L if '+' not in x]); print([x for x in L if ' ' in x][::12]); print([x for x in L if re.search('[^А-Яа-яЁё+ .,!?-]', x)])
