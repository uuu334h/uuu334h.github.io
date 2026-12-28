# every {base>answer}: is the answer really a form of the base?
import sys,json,re,collections
sys.path.insert(0,sys.argv[1]); from lib import *
R=load(sys.argv[2]); U=json.load(open(sys.argv[3]))
F=collections.defaultdict(set)
for k in R:
    for r in R[k]:
        b=strip(r['bare']).lower()
        for c,f in forms(k,r): F[b].add(strip(f).lower())
for l in open(sys.argv[4],encoding='utf-8'):
    d=json.loads(l); b=d['w'].lower()
    for f,t in d['forms']:
        if f: F[b].add(strip(f).lower())
B=re.compile(r'\{([^{}=]*)>([^{}]*)\}'); n=0
for u in U:
    for it in u['d']+[q for s in u['steps'] for q in s['q']]:
        for b,a in B.findall(it['r']):
            n+=1; b0=strip(b.split(',')[0]).lower().strip(); a0=strip(a).lower()
            ok=a0==b0 or a0 in F.get(b0,()) 
            if not ok:
                ok=b0.replace('ё','е') in F and a0.replace('ё','е') in {x.replace('ё','е') for x in F.get(b0.replace('ё','е'),())}
            if not ok: print(u['id'],b,'>',a,'|',strip(it['r']))
print(n,'checked')
