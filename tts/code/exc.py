import json,pickle,sys,re
W='/tmp/claude-0/s/891800786319/scratchpad/'; sys.path.insert(0,W+'work'); from lib import *
O,WK,LL=pickle.load(open(W+'data/ortab.pkl','rb')); R=load(W+'dl/russian-dictionary'); X=json.load(open(W+'out/data/words.json',encoding='utf-8')); LC=json.load(open(W+'out/data/listen.json',encoding='utf-8'))['c']
pl=lambda s:s.replace('\u0301','').lower(); bare=lambda z:pl(R[z[0]][z[1]].get('bare','')); n=0
TK=re.compile('[а-яё]+')
heads={pl(p) for x in X for p in re.split(r' – |, ',x['r'])}
for x in X:
    if x['k']=='p': continue
    hs={pl(p) for p in re.split(r' – |, ',x['r'])}
    for s in ([[LC[x['c']][1],LC[x['c']][2]]] if x.get('c') is not None else []):
        ok=False; comp=set(); hit=None
        for t in TK.findall(pl(s[0])):
            L=LL.get(t,[]); m=[z for z in L if bare(z) in hs]
            if not m: continue
            mr=min(z[2] for z in m); o={(bare(z),z[2]) for z in L if bare(z) not in hs and z[2]<max(mr*1.2,3500)}
            if not o: ok=True; break
            comp|=o; hit=t
        if not ok and comp: n+=1; print(f"{x['i']}|{x['r']}={x['e'][:34]}|{hit}|{','.join(a for a,b in sorted(comp,key=lambda q:q[1])[:3])}|{s[0]}|{s[1][:60]}")
print(n)
