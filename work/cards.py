import json,sys,collections
base=sys.argv[1]
notes={}
for f in ('n-0byhe-1','n-qmxhq-1'):
    d=json.load(open(f'{base}/notes/{f}.json')); notes.update((d.get('data',d))['n'])
for f in ('c-0byhe-2','c-qmxhq-2'):
    d=json.load(open(f'{base}/cards/{f}.json')); d=d.get('data',d)
    print(f, list(d.keys()))
    c=d.get('c') or next(iter(d.values()))
    print(type(c), len(c)); it=list(c.items())[:3] if isinstance(c,dict) else c[:3]; print(it)
    vals=list(c.values()) if isinstance(c,dict) else c
    dk=collections.Counter(str(v.get('d') if isinstance(v,dict) else v[1]) for v in vals); print(dk)
    miss=sum(1 for v in vals if isinstance(v,dict) and str(v.get('n')) not in notes); print('cards whose note is missing',miss)
