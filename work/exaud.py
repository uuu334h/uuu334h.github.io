# recorded sentences: cover as many words as possible + level sets for listening
import sys,json,re,collections,random
W=sys.argv[1]; sys.path.insert(0,W+'/work'); from lib import *
D=json.load(open(W+'/data/words.json')); words=D['words']; R=load(W+'/dl/russian-dictionary'); S=json.load(open(W+'/data/sents.json'))
A=[x for x in S if x['a'] and 2<=x['n']<=11]
rank={(k,ix):i for i,(k,b,ix,v) in enumerate(json.load(open(W+'/data/rank.json')))}
I=collections.defaultdict(list)
for j,x in enumerate(A):
    for w in set(x['tk']): I[w].append(j)
F={}
for key,d in words.items():
    if d['k']=='p': continue
    fs=set()
    for r in d.get('ref') or []:
        if r and d['k']!='o':
            for c,f in forms(r[0],R[r[0]][r[1]]):
                if ' ' not in f: fs.add(strip(f).lower())
    if d['k']=='o' or not fs: fs=set(re.findall(r'[а-яё]+',strip(d['ru']).lower())) if ' ' not in d['ru'] else set()
    F[key]=fs
cov={}
for key,fs in F.items():
    c=set()
    for f in fs: c.update(I.get(f,[]))
    if c: cov[key]=c
print('words',len(F),'covered by some recording',len(cov))
json.dump({k:sorted(v) for k,v in cov.items()},open(W+'/data/cov.json','w'))
# greedy choice
def q(j):
    x=A[j]; return (2 if x['es'] else 0)-(2 if x['tom'] else 0)-abs(x['n']-6)*.25-x['m']/1500-max(0,x['d']-4000)/3000
val=collections.defaultdict(set)
for k,c in cov.items():
    for j in c: val[j].add(k)
left=collections.Counter({k:1 for k in cov}); chosen=[]; import heapq
h=[(-(len(ks)+q(j)*.5),j) for j,ks in val.items()]; heapq.heapify(h); target=int(sys.argv[2])
while h and len(chosen)<target:
    s,j=heapq.heappop(h); g=sum(left[k]>0 for k in val[j]); s2=-(g+q(j)*.5)
    if h and s2>h[0][0]+1e-9: 
        if g>0: heapq.heappush(h,(s2,j))
        continue
    if g==0: continue
    chosen.append(j)
    for k in val[j]: left[k]-=1
print('chosen',len(chosen),'cover',sum(v<=0 for v in left.values()))
B2=re.compile(r'задниц|любовни|раздев|раздет|член|обнаж|трус|импот|тошн|рвот|туалет|понос|чёрт|чертов|долба|заткн|мраз|урод|тварь|шлюх|презерв|развод|изменя[ею]т тебе|покойн|похорон|стрел|выстрел|зарез|кров|пожар|взорв|арест|тюрьм|полици|краде|украл|долла|япон|токио|бостон|америк|австрал',re.I)
base=set(chosen); 
pool=[j for j,x in enumerate(A) if j not in base and not x['tom'] and not B2.search(x['t'])]
def lv(x): return 'A1' if x['d']<700 and x['n']<=5 else 'A2' if x['d']<1500 and x['n']<=7 else 'B1' if x['d']<3500 else 'B2'
want={'A1':260,'A2':200,'B1':140,'B2':60}; extra=[]
for L_,n in want.items():
    c=[j for j in pool if lv(A[j])==L_ and A[j]['n']>=3]; c.sort(key=lambda j:-(q(j)+ (1 if '?' in A[j]['t'] else 0)))
    seen=collections.Counter(); k=0
    for j in c:
        a=tuple(A[j]['tk'][:2])
        if seen[a]>=2: continue
        seen[a]+=1; extra.append(j); k+=1
        if k>=n: break
clean=[j for j in chosen if not B2.search(A[j]['t'])]
print('dropped',len(chosen)-len(clean))
fin=clean+extra; print('total clips',len(fin),collections.Counter(lv(A[j]) for j in fin))
json.dump([dict(A[j],lv=lv(A[j])) for j in fin],open(W+'/data/listen.json','w'),ensure_ascii=False)
json.dump({str(A[j]['i']):'https://tatoeba.org/audio/download/%d'%A[j]['a'][0] for j in fin},open(W+'/data/sentaudio.json','w'))
random.seed(3)
for j in random.sample(fin,40): print(lv(A[j]),A[j]['t'],'|',(A[j]['es'] or A[j]['en'])[0])
