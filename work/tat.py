# collect Russian-Spanish (and English) sentence pairs written by natives -> data/pairs.json
import sys,bz2,json,re,collections,tarfile,io
W=sys.argv[1]; D=W+'/dl/'
def rd(p): return io.TextIOWrapper(bz2.open(D+p,'rb'),encoding='utf-8',errors='replace')
nat=collections.defaultdict(dict)
t=tarfile.open(D+'user_languages.tar.bz2')
for m in t.getmembers():
    if m.isfile() and m.name.endswith('.csv'):
        for l in io.TextIOWrapper(t.extractfile(m),encoding='utf-8',errors='replace'):
            p=l.rstrip('\n').split('\t')
            if len(p)>=3 and p[0] in ('rus','spa','eng'): nat[p[2]][p[0]]=p[1]
audio={}
for l in rd('rus_sentences_with_audio.tsv.bz2'):
    p=l.rstrip('\n').split('\t')
    if len(p)>=4 and p[3] in ('CC BY 4.0','CC0 1.0','CC0','Public domain','CC BY-SA 4.0'): audio[int(p[0])]=(int(p[1]),p[2],p[3])
ru={}
for l in rd('rus_sentences_detailed.tsv.bz2'):
    p=l.rstrip('\n').split('\t')
    if len(p)<4: continue
    i=int(p[0]); n=len(p[2].split())
    if 2<=n<=16 and (nat.get(p[3],{}).get('rus')=='5' or i in audio): ru[i]=(p[2],p[3])
print('native russian sentences',len(ru),'with usable audio',sum(i in ru for i in audio))
def links(f,lang,sf):
    L=collections.defaultdict(list)
    for l in rd(f):
        a,b=l.split('\t')[:2]
        try: a=int(a);b=int(b)
        except: continue
        if a in ru: L[a].append(b)
    need={b for v in L.values() for b in v}; T={}
    for l in rd(sf):
        p=l.rstrip('\n').split('\t')
        if len(p)>=3 and int(p[0]) in need: T[int(p[0])]=p[2]
    return {a:[(b,T[b]) for b in v if b in T] for a,v in L.items()}
ES=links('rus-spa_links.tsv.bz2','spa','spa_sentences.tsv.bz2'); EN=links('rus-eng_links.tsv.bz2','eng','eng_sentences.tsv.bz2')
out=[]
for i,(t_,u) in ru.items():
    e=ES.get(i) or []; g=EN.get(i) or []
    if not e and not (i in audio and g): continue
    out.append({'i':i,'r':t_,'u':u,'es':[x[1] for x in e][:3],'en':[x[1] for x in g][:2],'a':audio.get(i)})
json.dump(out,open(W+'/data/pairs.json','w'),ensure_ascii=False)
print(len(out),'pairs;',sum(1 for x in out if x['es']),'with Spanish;',sum(1 for x in out if x['a']),'with audio;',sum(1 for x in out if x['a'] and x['es']),'with both')
