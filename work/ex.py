import sys,json,re,collections,pickle,unicodedata,random
W=sys.argv[1]; sys.path.insert(0,W+'/work'); from lib import *
D=json.load(open(W+'/data/words.json')); words=D['words']; R=load(W+'/dl/russian-dictionary'); S=json.load(open(W+'/data/sents.json'))
rank={(k,ix):i for i,(k,b,ix,v) in enumerate(json.load(open(W+'/data/rank.json')))}
I=collections.defaultdict(list)
for j,x in enumerate(S):
    for w in set(x['tk']): I[w].append(j)
def na(s): return ''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))
IRR={'ser':['es','son','soy','era','fue'],'estar':['est'],'ir':['voy','vas','va','vamos','van','ir','fui','fue','iba'],'tener':['ten','tien','tuv'],'hacer':['hac','hic','hiz'],'decir':['dec','dic','dij','dig'],'poder':['pued','pod','pud'],'querer':['quier','quer','quis'],'venir':['ven','vien','vin'],'poner':['pon','pus'],'saber':['sab','se','sup'],'ver':['ve','vi','vist'],'dar':['da','doy','di'],'dormir':['duerm','dorm','durm'],'pedir':['pid','ped'],'empezar':['empiez','empez'],'pensar':['piens','pens'],'volver':['vuelv','volv'],'encontrar':['encuentr','encontr'],'contar':['cuent','cont'],'costar':['cuest','cost'],'perder':['pierd','perd'],'entender':['entiend','entend'],'cerrar':['cierr','cerr'],'jugar':['jueg','jug'],'morir':['muer','mur','mor'],'reir':['ri','rei'],'sentir':['sient','sent','sint'],'seguir':['sig','seg'],'leer':['le'],'oir':['oy','oi','oig'],'llover':['lluev','llov']}
def stems(es):
    out=[]
    for part in re.split(r'[,;/()]|\bo\b',na(es)):
        for w in re.findall(r'[a-zñ]+',part):
            if w in ('algo','alguien','para','como','desde','hacia','sobre','cosas','ella','usted','plural','mano','cosa'): continue
            v=re.sub(r'se$','',w) if re.search(r'(ar|er|ir)se$',w) else w
            if v in IRR: out+=IRR[v]
            elif re.search(r'(ar|er|ir)$',v) and len(v)>4: out.append(v[:-2])
            elif len(w)>=4: out.append(w[:max(3,len(w)-1)])
            elif len(w)==3 and w not in('los','las','una','uno','del','con','por','que','mas'): out.append(w)
    return out
ex={};no=[];matched=0
for key,d in words.items():
    if d['k']=='p': continue
    fs=set()
    for r in d.get('ref') or []:
        if r:
            for c,f in forms(r[0],R[r[0]][r[1]]):
                if ' ' not in f: fs.add(strip(f).lower())
    base=[w for w in re.findall(r'[а-яё\-]+',strip(d['ru']).lower())]
    if d['k']=='o': fs=set(base) if ' ' not in d['ru'] else set()
    if d['k']=='v' and ' ' in d['ru'].replace(' – ',''): fs=set()
    if not fs: fs=set(base) if ' ' not in d['ru'] else set()
    if ' ' in d['ru'] and d['k']!='v':
        ph=strip(d['ru']).lower(); cand=[j for j in I.get(ph.split()[0],[]) if ph in S[j]['t'].lower()]
    else:
        cand=set()
        for f in fs: cand.update(I.get(f,[]))
    sm=stems(d['es']); rk=min([rank.get(tuple(r),9999) for r in d.get('ref') or [] if r] or [500])
    sc=[]
    for j in cand:
        x=S[j]
        if not x['es']: continue
        e=' '+na(x['es'][0]); hit=any((' '+s) in re.sub(r'[¿¡«"(]','',e) for s in sm)
        v=(12 if hit else 0)-x['m']/500-max(0,x['d']-max(1500,rk*2))/600-abs(x['n']-6)*.6-(4 if x['tom'] else 0)+(3 if x['a'] else 0)-(3 if x['n']<4 else 0)
        sc.append((v,j,hit))
    sc.sort(key=lambda z:-z[0])
    pick=[];seen=set()
    for v,j,h in sc:
        t=S[j]['tk']; sig=tuple(t[:3])
        if sig in seen: continue
        seen.add(sig); pick.append((j,h))
        if len(pick)==2: break
    if pick:
        ex[key]=[[S[j]['i'],S[j]['s'],S[j]['es'][0],S[j]['u'],S[j]['a'],h] for j,h in pick]; matched+=pick[0][1]
    else: no.append(key)
print(len(ex),'words with examples;',matched,'where the Spanish shows the meaning; none for',len(no)); print(no[:80])
json.dump(ex,open(W+'/data/examples.json','w'),ensure_ascii=False)
random.seed(5)
for k in random.sample(list(ex),45): print(strip(words[k]['ru']),'=',words[k]['es'],'|',strip(ex[k][0][1]),'|',ex[k][0][2],'' if ex[k][0][5] else ' ***')
