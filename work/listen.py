# choose recorded sentences for listening and dictation, by difficulty
import sys,json,re,collections
W=sys.argv[1]; S=json.load(open(W+'/data/sents.json')); A=[x for x in S if x['a']]
print(len(A)); 
import statistics as s
A=[x for x in A if 2<=x['n']<=11 and not x['tom']]
b=collections.Counter(('A1' if x['d']<700 and x['n']<=5 else 'A2' if x['d']<1500 and x['n']<=7 else 'B1' if x['d']<3500 else 'B2') for x in A); print(b)
A.sort(key=lambda x:(x['d']+x['n']*120))
for x in A[::90][:50]: print(x['d'],x['n'],x['t'],'|',(x['es'] or x['en'])[0],'|',x['a'][1])
