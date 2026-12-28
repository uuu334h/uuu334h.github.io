import sys,json,collections
sys.path.insert(0,sys.argv[1]); from lib import *
R=load(sys.argv[2])
f=collections.OrderedDict()
for l in open(sys.argv[3],encoding='utf-8'):
    w,c=l.split(); f[w]=int(c)
cand=collections.defaultdict(list); lem={}
for k in ('others','verbs','nouns','adjectives'):
    for i,r in enumerate(R[k]):
        key=(k,r['bare'],i); lem[key]=r
        seen=set()
        for c,fm in forms(k,r):
            n=strip(fm).lower()
            if n in seen: continue
            seen.add(n); cand[n].append(key)
            n2=n.replace('ё','е')
            if n2!=n and n2 not in seen: seen.add(n2); cand[n2].append(key)
# distribute counts, starting from list position and refining twice
w={k:1.0/(k[2]+20) for k in lem}
tot=sum(f.values()); cov=0
for it in range(4):
    acc=collections.Counter(); cov=0
    for form,c in f.items():
        ks=cand.get(form)
        if not ks: continue
        cov+=c; s=sum(w[k] for k in ks)
        for k in ks: acc[k]+=c*w[k]/s
    w={k:acc.get(k,0)+0.01 for k in lem}
print('forms covered by dictionary',round(cov/tot,4))
rank=sorted(acc.items(),key=lambda x:-x[1])
json.dump([[k[0],k[1],k[2],round(v)] for k,v in rank],open(sys.argv[4],'w'),ensure_ascii=False)
c=0
for i,(k,v) in enumerate(rank,1):
    c+=v
    if i in (500,850,1300,2000,2300,3000,4000,5000,8000): print(i, round(c/tot,4))
print([k[1] for k,v in rank[:60]])
