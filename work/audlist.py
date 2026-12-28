import sys,json,re,collections
W=sys.argv[1]; sys.path.insert(0,W+'/work'); from lib import *
D=json.load(open(W+'/data/words.json'))['words']
mp={}
for l in open(W+'/data/wikt.jsonl',encoding='utf-8'):
    d=json.loads(l)
    if d['mp3']:
        a=mp.setdefault(d['w'],[])
        for m in d['mp3']:
            if m not in a: a.append(m)
low={}
for w in mp: low.setdefault(w.lower().replace('ё','е'),w)
def find(w):
    w=strip(w)
    c=mp.get(w) or mp.get(w.lower()) or (mp[low[w.lower().replace('ё','е')]] if w.lower().replace('ё','е') in low else None)
    if not c: return None
    return sorted(c,key=lambda u:(0 if re.search(r'/Ru-',u) else 1,len(u)))[0]
need={};have=0;miss=[]
for k,d in D.items():
    if d['k']=='p': continue
    ru=strip(re.sub(r'\(.*?\)','',d['ru']))
    parts=[p.strip() for p in re.split(r'\s+–\s+|,\s*',ru) if p.strip()]
    got=[]
    for p in parts:
        u=find(p)
        if u: need[p.lower()]=u; got.append(p)
    if got: have+=1
    else: miss.append(ru)
print(len(D),'words, with a recording:',have,'; clips',len(need)); print(miss[:120])
json.dump(need,open(W+'/data/wordaudio.json','w'),ensure_ascii=False)
