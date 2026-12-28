# stress tables kept apart: OpenRussian and Wiktionary, plus form -> lemma index
import sys,json,re,collections,pickle
W=sys.argv[1]; sys.path.insert(0,W+'/work'); from lib import *
R=load(W+'/dl/russian-dictionary'); O=collections.defaultdict(set); L=collections.defaultdict(list)
rank={ (k,ix):i for i,(k,b,ix,v) in enumerate(json.load(open(W+'/data/rank.json')))}
for k in R:
    for i,r in enumerate(R[k]):
        rk=rank.get((k,i),99999); seen=set()
        for c,fm in forms(k,r):
            for w in re.split(r'[\s\-]+',fm):
                w=w.strip('.,!?;:«»()*/')
                if not w: continue
                O[strip(w).lower()].add((w.lower(),rk))
            n=strip(fm).lower()
            if n not in seen: seen.add(n); L[n].append((k,i,rk,c))
WK=collections.defaultdict(set); RU=re.compile(r'^[а-яё\u0301\- ]+$',re.I)
for l in open(W+'/data/wikt.jsonl',encoding='utf-8'):
    d=json.loads(l)
    fs=[f for f,t in d['forms'] if f and RU.match(f) and 'romanization' not in t]
    for h in d['head']:
        m=re.match(r'^([а-яёА-ЯЁ\u0301\- ]+)',h or '')
        if m: fs.append(m.group(1).strip())
    for f in fs:
        for w in re.split(r'[\s\-]+',tidy(f)):
            if w: WK[strip(w).lower()].add(w.lower())
pickle.dump((dict(O),dict(WK),dict(L)),open(W+'/data/ortab.pkl','wb'))
print(len(O),len(WK),len(L))
