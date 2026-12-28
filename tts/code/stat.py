import json,glob,collections,numpy as np,sys
W='/tmp/claude-0/s/891800786319/scratchpad/tts/'; need={v:set() for v in('f1','m5','m1')}
for t,p,v in json.load(open(W+'sent.json',encoding='utf-8')): need[v].add(p)
for v in ('f1','m5','m1'):
    R=[json.load(open(f)) for f in glob.glob(f'{W}s_{v}/*.json')]; R=[r for r in R if r['p'] in need[v]]
    print(v,len(R),'of',len(need[v]),'| takes %.2f'%np.mean([r['tries'] for r in R]),'| same words %.2f%%'%(100*np.mean([r['same'] for r in R])),'| every stress above -1: %.2f%%'%(100*np.mean([r['mg']>-1 for r in R])),'| below the bar',sum(r['q']<=-.45 for r in R))
    for r in sorted(R,key=lambda r:r['q'])[:int(sys.argv[1])]:
        if r['q']<=-.6 or not r['same'] or r['mg']<-1: print('   ',r['p'][:80],'|',r['heard'][:80],'|',r['q'],r['fit'],r['same'],r['mg'],r['a'],r['b'],r['gap'],r['rng'])
