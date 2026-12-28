# corrections found on 28 Dec by checking everything against a second stress dictionary (3.2 million forms) and by reading the two-way words.
# run after build.py/fair.py/build2.py and before pwa.py; it can be run twice
import sys, json, re, pickle
W = sys.argv[1]; J = lambda n: json.load(open(f'{W}/out/data/{n}.json', encoding='utf-8')); n = 0; miss = []
def put(name, d): json.dump(d, open(f'{W}/out/data/{name}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
words, listen, texts = J('words'), J('listen'), J('texts'); X = {x['i']: x for x in words}; LC = listen['c']; pl = lambda s: s.replace('\u0301', '').lower()
# 1. headwords
for i, a, b in ((2499, 'поддержива́ть', 'подде́рживать'), (2440, 'указыва́ть', 'ука́зывать'), (1390, 'э́моциональный', 'эмоциона́льный'), (1450, 'у́сы', 'усы́'), (2505, 'установить', 'установи́ть'), (1528, 'пельмени', 'пельме́ни'), (2626, 'Не за что.', 'Не́ за что.')):
    r = X[i]['r']
    if b not in r:
        assert a in r, (i, r); X[i]['r'] = r.replace(a, b); n += 1
# 1b. words that carried the stress of another word that is spelled the same
def head(i, r, f, **k): X[i]['r'] = r; X[i]['f'] = f; X[i].update(k)
head(2370, 'па́хнуть', [['па́хну', 'па́хнешь', 'па́хнут'], None], x2=[['Мне нра́вится, как па́хнет земля́ по́сле дождя́.', 'Me gusta el olor de la tierra después de la lluvia.', 14007018]])
head(1484, 'замо́к', ['замка́', 'замки́', 'замко́в'], s='m', x2=[['Входи́, ключ в замке́.', 'Entre, la llave está en la cerradura.', 2729289]]); head(2431, 'спеши́ть – поспеши́ть', [['спешу́', 'спеши́шь', 'спеша́т'], ['поспешу́', 'поспеши́шь', 'поспеша́т']], x2=[['Почему́ ты так спеши́шь?', '¿Por qué tienes tanta prisa?', 898184]])
head(1554, 'мука́', ['муки́', '', ''], x2=[['Мне нужна́ мука́.', 'Me hace falta harina.', 7869779], ['Хлеб де́лают из муки́, воды́ и дрожже́й.', 'El pan se hace con harina, agua y levadura.', 4735073]]); head(2582, 'высыпа́ться – вы́спаться', [['высыпа́юсь', 'высыпа́ешься', 'высыпа́ются'], ['вы́сплюсь', 'вы́спишься', 'вы́спятся']])
X[177]['f'] = ['клу́ба', 'клу́бы', 'клу́бов']; X[1716]['f'] = ['до́лжности', 'до́лжности', 'должносте́й']; X[2370]['c'] = next(k for k, c in enumerate(LC) if 'Па́хнет о́чень вку́сно' in c[1])
# 2. forms
F = {67: ('изуча́т', 'изу́чат', 1), 2309: ('соску́шься', 'соску́чишься', 1), 1871: ('ско́ростей', 'скоросте́й', 0), 1612: ('тамо́жень', 'тамо́жен', 0), 1361: ('мельче', 'ме́льче', 0), 582: ('Китая', 'Кита́я', 0), 438: ('мороженого', 'моро́женого', 0), 276: ('выходных', 'выходны́х', 0), 1696: ('духов', 'духо́в', 0), 114: ('клала', 'кла́ла', 0)}
for i, (a, b, _) in F.items():
    s = json.dumps(X[i]['f'], ensure_ascii=False); t = s.replace(f'"{a}"', f'"{b}"')
    if s != t: X[i]['f'] = json.loads(t); n += 1
    elif f'"{b}"' not in s: miss.append((i, a))
X[1946]['f'] = ['контро́ля', 'контро́ли', 'контро́лей']; X[534]['f'] = ['кока-ко́лы', 'кока-ко́лы', 'кока-ко́л']; X[1528]['f'] = ['', '', 'пельме́ней']; X[1528]['s'] = 'pl'
s = json.dumps(X[132]['f'], ensure_ascii=False)
for a, b in (('поздороваюсь', 'поздоро́ваюсь'), ('поздороваешься', 'поздоро́ваешься'), ('поздороваются', 'поздоро́ваются')): s = s.replace(f'"{a}"', f'"{b}"')
X[132]['f'] = json.loads(s)
# 3. sentences
SUB = [('осе́ннем ве́тру', 'осе́ннем ветру́'), ('гото́вим на га́зу', 'гото́вим на газу́'), ('боль в гру́ди', 'боль в груди́'), ('каки́ми ду́хами она́', 'каки́ми духа́ми она́'), ('э́тих ду́хов', 'э́тих духо́в'), ('э́том аэропо́рту', 'э́том аэропорту́'), ('дли́нной дорого́й', 'дли́нной доро́гой'), ('не уда́лся', 'не удался́'), ('соро́ка пяти́', 'сорока́ пяти́'), ('уче́бные стрельбы́', 'уче́бные стре́льбы'), ('чита́й на хо́ду', 'чита́й на ходу́'), ('про́шлую среду́', 'про́шлую сре́ду'), ('меня́ в среду́', 'меня́ в сре́ду'), ('Ко́му кака́о', 'Кому́ кака́о'), ('Ко́му принадлежа́т', 'Кому́ принадлежа́т'), ('ко́му-ли́бо', 'кому́-либо'), ('фи́зики все равно́', 'фи́зики всё равно́'), ('когда́ все измени́лось', 'когда́ всё измени́лось'), ('я все ещё', 'я всё ещё'), ('больша́я часть исчеза́ет', 'бо́льшая часть исчеза́ет'), ('о-моему́', 'о-мо́ему'), ('сё-таки́', 'сё-таки'), ('ко́е-к', 'кое-к'), ('Ко́е-к', 'Кое-к'), ('кое-кто', 'кое-кто́'), ('Кое-кто', 'Кое-кто́'), ('ко́е-что', 'кое-что́'), ('Ко́е-что', 'Кое-что́'), ('-ли́бо', '-либо'), ('ко́ка-ко́л', 'кока-ко́л'), ('не́ бы́ло', 'не́ было'), ('не́ бы́ли', 'не́ были'), ('часы́ ну́жно меня́ть мно́го раз', 'часы́ ну́жно переводи́ть мно́го раз'), ('Как краси́во сказа́л!', 'Как краси́во вы сказа́ли!')]
cnt = {a: 0 for a, b in SUB}
def go(o):
    if isinstance(o, str):
        for a, b in SUB:
            if a in o and not (b.startswith(a) and b in o): o = o.replace(a, b); cnt[a] += 1
        return o
    if isinstance(o, list): return [go(x) for x in o]
    if isinstance(o, dict): return {k: go(v) for k, v in o.items()}
    return o
words, listen, texts = go(words), go(listen), go(texts)
if X[1000]['r'] == 'кое-что': [x for x in words if x['i'] == 1000][0]['r'] = 'кое-что́'
for f in ('units', 'gym', 'guide', 'speak'): put(f, go(J(f)))
X = {x['i']: x for x in words}; LC = listen['c']; print({k: v for k, v in cnt.items()})
# 4. examples that belonged to another word
S = {x['i']: x for x in json.load(open(W + '/data/sents.json', encoding='utf-8'))}
R = {1812: 2317572, 1834: 4141378, 1473: 1492216, 1320: 3868761, 1336: 6398836, 514: 5619921, 492: 2160368, 1159: 796146, 1360: 2080248, 1134: 2857415, 1245: 3681807, 1319: 2714203, 1349: 2682263, 1081: 2771378, 1123: 5349281, 1337: 5348333, 1263: 5347048, 1262: 5977224, 1163: 2999236, 1164: 620420, 1324: 7698069, 1323: 5084291, 1067: 5002232, 1136: 2901522, 1132: 3717568}
for i, t in R.items(): X[i]['x2'] = [[S[t]['s'], S[t]['es'][0], t]]
X[1963]['x2'] = [['Э́то не моя́ вина́.', 'No es mi culpa.', 1036167], ['Он признаёт свою́ вину́.', 'Él reconoce su culpa.', 2052227]]; X[1382]['x2'] = [['Вкус са́хара сли́шком я́вный.', 'El sabor a azúcar es demasiado evidente.', 3375925]]
X[2348]['x2'] = [['Уби́ть двух за́йцев одни́м вы́стрелом.', 'Matar dos pájaros de un tiro.', 379986]]; X[2347]['x2'] = [['Слова́ бьют больне́е кулако́в.', '¡Las palabras hacen más daño que los puños!', 12909749]]; X[1946]['x2'] = X[1946]['x2'][:1]
X[1307]['x2'] = [['А коро́ль-то го́лый!', '¡El rey está desnudo!', 2686999]]
X[1266].pop('x2', None); X[1940]['x2'] = X[1940]['x2'][:1]
sys.path.insert(0, W + '/work'); from lib import *
O, WK, LL = pickle.load(open(W + '/data/ortab.pkl', 'rb')); RD = load(W + '/dl/russian-dictionary'); bare = lambda z: pl(RD[z[0]][z[1]].get('bare', '')); TK = re.compile('[а-яё]+')
X[103].pop('c', None)  # its only recording is about soap
C = [1336, 99, 292, 243, 624, 514, 492, 1098, 1956, 1962, 2484, 1320, 2144, 1834, 1835, 2418, 1180, 616, 1052, 1055, 1061, 1266, 1319, 1134, 1081, 1245, 1223, 1263, 1267, 1178, 1343, 1262, 1337, 1159, 1349, 1360, 1382, 1063, 1064, 1289, 1404, 1086, 1165, 1163, 1164, 1324, 1132]
for i in C:
    x = X[i]; hs = {pl(p) for p in re.split(r' – |, ', x['r'])}; best = None
    for k, c in enumerate(LC):
        for t in TK.findall(pl(c[1])):
            L = LL.get(t, []); m = [z for z in L if bare(z) in hs]
            if not m or any(bare(z) not in hs and z[2] < 6000 for z in L) or (x['k'] == 'a' and t[-1] == 'о'): continue
            q = c[4] * 3 + len(c[1].split()) * .5 + (c[3] * 2)
            if best is None or q < best[0]: best = (q, k, t)
    old = x.pop('c', None)
    if best: x['c'] = best[1]
    print(i, x['r'], '|', LC[best[1]][1] if best else '— (none)', '|', best[2] if best else '', '| before:', LC[old][1] if old is not None else None)
# 5. word explanations inside the texts
G = [l.rstrip('\n').split('|') for l in open(W + '/content/gloss.txt', encoding='utf-8') if l.strip()]; G = {a: [b, c] for a, b, c in G}
by = {t['id']: t for p in ('texts', 'dialogs') for t in texts[p]}
for t in by.values():
    for k in t['g']:
        if k in G and isinstance(t['g'][k], list): t['g'][k] = G[k]
def g(ids, k, v):
    for i in ids.split():
        assert k in by[i]['g'], (i, k); by[i]['g'][k] = v
g('cafe letter', 'есть', 2); g('dacha newyear smile metro d_shop d_station d_hotel', 'есть', 1); g('forget', 'есть', ['быть', 'es (forma antigua)']); g('banya', 'может', 135); g('metro', 'всего', ['всего́', 'solo, en total']); g('train newyear', 'часы', 235)
g('train smell', 'дорога' , 245) if 'дорога' in by['smell']['g'] else g('train', 'дорога', 245); g('smell', 'дорогой', 245); g('d_doctor', 'болит', ['боле́ть', 'doler']); g('weekend dacha d_weekend', 'выходные', 276); g('cafe', 'права', ['прав', '(быть прав) tener razón']); g('metro', 'равно', ['всё равно́', 'aun así, igualmente'])
g('smile d_phone d_guest', 'рад', ['рад', 'contento, encantado']); g('d_meet', 'здорово', ['здо́рово', '¡genial!']); g('mendeleev baikal', 'самое', 692); g('smile', 'самом', ['на са́мом де́ле', 'en realidad'])
by['train']['g'].pop('менять', None); by['train']['g']['переводить'] = ['переводи́ть часы́', 'cambiar la hora']; q = by['d_table']['g'].pop('сказал', None); by['d_table']['g'].setdefault('сказали', q if q is not None else 20); by['d_table']['g'].setdefault('вы', 668)
for t in by.values():
    if t['g'].get('духи') is not None and not isinstance(t['g']['духи'], list): t['g']['духи'] = 1696
put('words', words); put('listen', listen); put('texts', texts); print('changed', n, 'missing', miss)
