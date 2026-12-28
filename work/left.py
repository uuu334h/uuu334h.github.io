import sys,json,re
W=sys.argv[1]; sys.path.insert(0,W+'/work'); from lib import *
R=load(W+'/dl/russian-dictionary'); D=json.load(open(W+'/data/words.json'))['words']; rank=json.load(open(W+'/data/rank.json'))
have=set()
for k,d in D.items():
    for w in re.split(r'[^а-яё\-]+',strip(d['ru']).lower()): have.add(w)
    for r in d.get('ref') or []:
        if r: have.add(strip(R[r[0]][r[1]]['bare']).lower())
bad=set('мистер сэр босс господь чёрт дерьмо секс убийца сука блядь шлюха жопа трахать'.split())
out=[]
for i,(k,b,ix,v) in enumerate(rank[:int(sys.argv[2])]):
    if b in have or b in bad: continue
    r=R[k][ix]
    if k=='verbs':
        ps=[p.strip() for p in re.split(r'[;,|]',r.get('partner') or '') if p.strip()]
        if any(p in have for p in ps): continue
        for p in ps: have.add(p)
        out.append((b+'/'+ps[0]) if (r['aspect'] or '').startswith('imp') and ps else ((ps[0]+'/'+b) if ps else b+'·'))
    else: out.append(b)
    have.add(b)
print(len(out)); print(' '.join(out))
