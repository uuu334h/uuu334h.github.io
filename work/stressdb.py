import sys,json,collections,re,pickle
sys.path.insert(0,sys.argv[1]); from lib import *
R=load(sys.argv[2]); S=collections.defaultdict(set)
def add(fm):
    fm=tidy(fm)
    for w in re.split(r'[\s\-]+',fm):
        w=w.strip('.,!?;:«»()*/')
        if not w or re.search(r'[A-Za-z0-9]',strip(w)): continue
        S[strip(w).lower()].add(w.lower())
for k in R:
    for r in R[k]:
        for c,fm in forms(k,r): add(fm)
n1=len(S)
RU=re.compile(r'^[а-яё\u0301\- ]+$',re.I)
for l in open(sys.argv[3],encoding='utf-8'):
    d=json.loads(l)
    for f,t in d['forms']:
        if f and RU.match(f) and 'romanization' not in t: add(f)
    for h in d['head']:
        if h:
            m=re.match(r'^([а-яёА-ЯЁ\u0301\- ]+)',h)
            if m: add(m.group(1).strip())
print(n1,len(S)); pickle.dump(dict(S),open(sys.argv[4],'wb'))
for w in ('москву','отца','звонит','дочерям','подарка','одиннадцать','году','позвоните','мужья','недели'): print(w,S.get(w))
