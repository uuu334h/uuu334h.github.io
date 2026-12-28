import sys,json,collections,re
sys.path.insert(0,sys.argv[1]); from lib import *
R=load(sys.argv[2]); rank=json.load(open(sys.argv[3])); rk={}
for i,(k,b,ix,v) in enumerate(rank): rk[(k,ix)]=i+1
by=collections.defaultdict(list)
for k in ('nouns','adjectives','verbs','others'):
    for i,r in enumerate(R[k]): by[strip(r['bare']).lower()].append((k,i)); 
# A1 list: verbs then nouns from both sources
words=[]; seen=set()
for l in open(sys.argv[4],encoding='utf-8'):
    p=l.rstrip('\n').split('\t'); ru,es,typ,note=p[2],p[3],p[4],p[5]
    words.append((ru,es,typ,note)); 
for w in words:
    pass
miss=[]; n=0
for ru,es,typ,note in words:
    for part in re.split(r'\s+–\s+|,\s*',re.sub(r'\(.*?\)','',ru)):
        b=strip(part.strip()).lower()
        c=by.get(b) or by.get(b.replace('ё','е'))
        if not c: miss.append(part)
        else: n+=1
print('matched',n,'missing',miss)
old=[l.rstrip('\n').split('\t') for l in open(sys.argv[5],encoding='utf-8')]
have={strip(w[0]).lower() for w in words}
extra=[(o[1],o[2],o[3]) for o in old if strip(o[1]).lower() not in have]
print(len(old),'old;',len(extra),'only in old list'); print(extra)
