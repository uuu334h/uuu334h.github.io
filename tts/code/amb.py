import json,pickle,sys,re
W='/tmp/claude-0/s/891800786319/scratchpad/'; sys.path.insert(0,W+'work'); from lib import *
O,WK,LL=pickle.load(open(W+'data/ortab.pkl','rb')); R=load(W+'dl/russian-dictionary')
T=json.load(open(W+'out/data/texts.json',encoding='utf-8')); X={x['i']:x for x in json.load(open(W+'out/data/words.json',encoding='utf-8'))}
pl=lambda s:s.replace('\u0301','').lower(); Q={}
for part in ('texts','dialogs'):
    for t in T[part]:
        for k,v in t['g'].items():
            if not isinstance(v,list):
                q=[l[-2] for l in t['l'] if re.search('(?<![а-яё])'+k+'(?![а-яё])',pl(l[-2]))]; Q.setdefault((k,v),[]).extend(q[:1])
n=0
for (k,v),ss in sorted(Q.items()):
    heads=[pl(p) for p in re.split(r' – |, ',X[v]['r'])]
    c={pl(R[z[0]][z[1]]['bare'] if 'bare' in R[z[0]][z[1]] else '') for z in LL.get(k,[]) if z[2]<20000}
    oth=[z for z in c if z and z not in heads and z not in ' '.join(heads)]
    if k in ' '.join(heads).split() and len(k)>3 and not oth: continue
    if oth:
        n+=1; s=ss[0] if ss else ''; i=pl(s).find(k); print(f'{k}>{X[v]["r"]}={X[v]["e"]} [{",".join(oth)}] «{s[max(0,i-18):i+len(k)+16]}»')
print(n)
