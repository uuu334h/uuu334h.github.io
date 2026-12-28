import json,sys,re
W=sys.argv[1]; a,b=int(sys.argv[2]),int(sys.argv[3])
U=json.load(open(W+'/out/data/units.json',encoding='utf-8'))
pl=lambda s:s.replace('\u0301','')
for u in U[a:b]:
    print('##',u['id'],u['lv'],pl(u['t']))
    qs=[('q',q) for s in u['steps'] for q in s.get('q',[])]+[('p' if d.get('p') else '',d) for d in u['d']]
    for k,d in qs:
        r=pl(d['r'])
        o=[x for x in (d.get('o') or []) if '{'+x+'>' not in d['r'] and x not in d['r'].split('{')[1].split('>')[0].split(',')]
        print((k or '·')+' '+r+(' ['+'|'.join(pl(x) for x in o)+']' if o else ''))
