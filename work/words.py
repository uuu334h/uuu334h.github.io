# merge textbook words and curated words with the dictionary data -> data/words.json
import sys,json,re,collections
W=sys.argv[1]; sys.path.insert(0,W+'/work'); from lib import *; from stresser import Stresser
R=load(W+'/dl/russian-dictionary'); st=Stresser(W+'/data/stress.pkl',W+'/content/over.txt')
fr={}
for l in open(W+'/dl/ru_50k.txt',encoding='utf-8'):
    w,c=l.split(); fr[w]=int(c)
idx=collections.defaultdict(list)
for k in ('nouns','adjectives','verbs','others'):
    for i,r in enumerate(R[k]): idx[strip(r['bare']).lower()].append((k,i))
rank=json.load(open(W+'/data/rank.json')); score={}
for k,b,ix,v in rank: score[(k,ix)]=v
def pick(w,kinds):
    c=[x for x in idx.get(strip(w).lower(),[]) if x[0] in kinds]
    if not c: return None
    return max(c,key=lambda x:score.get(x,0))
words={}; order=[]; miss=[]; dup=0
def add(key,d):
    global dup
    if key in words:
        dup+=1; o=words[key]
        for a in d:
            if a not in o or not o[a]: o[a]=d[a]
        return
    words[key]=d; order.append(key)
def lemma(w,kinds):
    x=pick(w,kinds)
    if not x: return None,None
    k,i=x; r=R[k][i]; return tidy(r['accented'] or r['bare']),x
def verb(pair,es,gov,src,note=''):
    im,_,pf=pair.partition('/'); out=[]; ref=[]
    for p in (im,pf):
        p=p.strip()
        if not p: out.append(''); ref.append(None); continue
        if ' ' in p:
            out.append(st.text(p)); ref.append(pick(p.split()[0],('verbs',))); continue
        l,x=lemma(p,('verbs',))
        if not l: miss.append(('verb',p)); l=st.text(p)
        out.append(l); ref.append(x)
    ru=' – '.join(x for x in out if x)
    if im==pf: ru=out[0]
    add('v:'+strip(im or pf).lower()+('/'+strip(pf).lower() if im else ''),{'ru':ru,'es':es,'k':'v','gov':gov,'src':src,'ref':ref,'note':note})
# textbook
for l in open(W+'/repaso/a1_new.tsv',encoding='utf-8'):
    p=l.rstrip('\n').split('\t'); ru,es,typ,note=p[2].strip(),p[3].strip(),p[4],p[5]; u5='unidad5' in p[1]
    if typ=='verbo':
        base=re.sub(r'\s*\(.*?\)','',ru).strip()
        if ' – ' in base: im,pf=base.split(' – ',1)
        else: im,pf=base,''
        a=strip(im).lower(); b=strip(pf).lower()
        ref=[pick(a.split()[0],('verbs',)) if a else None,pick(b.split()[0],('verbs',)) if b else None]
        add('v:'+a+('/'+b if b else ''),{'ru':base if 'есть (' not in ru else 'есть','es':es,'k':'v','src':'book','ref':ref,'note':note,'u':5 if u5 else 0})
    else:
        if ',' in ru: pass
        x=pick(re.split(r'[ ,]',ru)[0],('nouns','adjectives','others')) if ' ' not in ru else None
        add('n:'+strip(ru).lower(),{'ru':ru,'es':es,'k':'n','src':'book','ref':[x],'note':note,'u':5 if u5 else 0,'typ':typ})
for l in open(W+'/repaso/a1_old.tsv',encoding='utf-8'):
    p=l.rstrip('\n').split('\t'); ru,es,typ=p[1],p[2],p[3]
    x=pick(ru,('nouns','adjectives','others')) if ' ' not in ru else None
    d={'ru':ru,'es':es,'k':'n','src':'book','ref':[x],'typ':typ}
    if len(p)>8 and p[7]: d['ex']=[[p[7],p[8]]]
    if len(p)>5 and p[5].strip(): d['pr']=p[5]
    key='n:'+strip(ru).lower()
    if key in words:
        o=words[key]
        if 'ex' in d and 'ex' not in o: o['ex']=d['ex']
        dup+=1
    else: add(key,d)
# curated
for fn,kinds,k in (('w_small',('others','adjectives','nouns','verbs'),'o'),('w_adj',('adjectives',),'a'),('w_noun',('nouns','adjectives','others'),'n')):
    th=''
    for l in open(W+f'/content/{fn}.txt',encoding='utf-8'):
        l=l.rstrip('\n')
        if l.startswith('#'): th=l[1:]; continue
        if '=' not in l: continue
        w,es=l.split('=',1)
        key=k+':'+w.lower()
        if k=='n' and key in words:
            words[key].setdefault('th',th); continue
        if ' ' in w: ru=st.text(w); x=None
        else:
            ru,x=lemma(w,kinds)
            if not ru: miss.append((fn,w)); ru=st.text(w)
        if k=='o': ru=st.text(w) if st.text(w).count(AC) else ru
        if k=='n' and key in words: es=es
        add(key,{'ru':ru,'es':es,'k':k,'src':'core','ref':[x],'th':th})
for l in open(W+'/content/w_verb.txt',encoding='utf-8'):
    l=l.rstrip('\n')
    if '=' not in l: continue
    a,b=l.split('=',1); es,_,gov=b.partition('|')
    im,_,pf=a.partition('/')
    ex=[k for k in words if k.startswith('v:') and set(k[2:].split('/'))&{x for x in (im,pf) if x}]
    if ex and im not in ('стоить','учиться'):
        words[ex[0]].setdefault('gov',gov); 
        if not words[ex[0]].get('gov'): words[ex[0]]['gov']=gov
        dup+=1; continue
    verb(a,es,gov,'core')
th=''
for l in open(W+'/content/w_phrase.txt',encoding='utf-8'):
    l=l.rstrip('\n')
    if l.startswith('#'): th=l[1:]; continue
    if '=' in l:
        a,b=l.split('=',1); add('p:'+a.lower(),{'ru':st.text(a),'es':b,'k':'p','src':'core','th':th,'ref':[]})
print(len(words),'words; merged',dup,'; not in dictionary:',miss)
print(collections.Counter((d['k'],d['src']) for d in words.values()))
json.dump({'order':order,'words':words},open(W+'/data/words.json','w'),ensure_ascii=False)
st.report()
