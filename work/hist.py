import json,sys,collections,datetime
base=sys.argv[1]
n={}
for f in ('n-0byhe-1','n-qmxhq-1'):
    d=json.load(open(f'{base}/notes/{f}.json')); n.update(d.get('data',d)['n'])
tot=collections.Counter(); days=collections.Counter()
rev=[]
for f in ('c-0byhe-2','c-qmxhq-2'):
    d=json.load(open(f'{base}/cards/{f}.json')); d=d.get('data',d)
    for cid,c in d['c'].items():
        ex=c[15] if len(c)>15 and isinstance(c[15],dict) else {}
        lrt=ex.get('lrt'); reps=c[9]
        tot['cards']+=1
        if reps and lrt:
            tot['reviewed']+=1; days[datetime.date.fromtimestamp(lrt).isoformat()]+=1
            nt=n.get(str(c[0])); rev.append((nt['f'][0] if nt else c[0], c[2], reps, c[10], c[7]))
print(tot, sorted(days.items())); print(len(rev)); print(rev[:80])
