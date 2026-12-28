import sys,json,re
sys.path.insert(0,sys.argv[1]); from lib import *
R=load(sys.argv[2]); rank=json.load(open(sys.argv[3]))
have=set()
for fn in sys.argv[4:6]:
    for l in open(fn,encoding='utf-8'):
        p=l.rstrip('\n').split('\t'); ru=p[2] if 'new' in fn else p[1]
        for part in re.split(r'\s+–\s+|,\s*',re.sub(r'\(.*?\)','',ru)): have.add(strip(part).strip().lower())
P={}
for i,r in enumerate(R['verbs']): P[r['bare']]=r
out=[];seen=set();n=0
for i,(k,b,ix,v) in enumerate(rank):
    if len(out)>=int(sys.argv[6]): break
    if b in seen or b.lower() in have: continue
    r=R[k][ix]; seen.add(b)
    if k=='verbs':
        ps=[p.strip() for p in re.split(r'[;,]',r.get('partner') or '') if p.strip()]
        for p in ps: seen.add(p)
        if any(p in have for p in ps): continue
        a=r.get('aspect') or ''
        ps=ps[:2]
        s=(b+'/'+'|'.join(ps)) if a.startswith('imp') else ('|'.join(ps)+'/'+b if ps else '/'+b)
        out.append(s)
    else:
        out.append(b+({'nouns':'','adjectives':'','others':'*'}[k]))
print(len(out),'up to rank',i)
s=int(sys.argv[7]); e=int(sys.argv[8]); print(' '.join(out[s:e]))
