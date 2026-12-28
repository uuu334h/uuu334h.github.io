import json,re,sys,pickle
W='/tmp/claude-0/s/891800786319/scratchpad/'
S=json.load(open(W+'data/sents.json',encoding='utf-8')); X={x['i']:x for x in json.load(open(W+'out/data/words.json',encoding='utf-8'))}; LC=json.load(open(W+'out/data/listen.json',encoding='utf-8'))['c']
pl=lambda s:s.replace('\u0301','').lower()
adj=[1061,1223,1263,1267,1178,1343,1262,1165,1063,1064,1289,1132,1163,1164,1324,1323,1404,1067,1086,1136,1055,1052,1098]
def forms(i):
    b=pl(X[i]['r']); st=b[:-2]; soft=b.endswith('ий') and st[-1] not in 'гкхжшчщ'; e=['ий','яя','ее','ие','его','ей','юю','им','их','ем','ему','ими'] if soft else ['ый','ой','ий','ая','ое','ее','ые','ие','ого','его','ую','ым','им','ых','их','ом','ем','ому','ыми','ими']
    return {st+q for q in e}
for i in adj:
    f=forms(i); c=[x for x in S if x['es'] and set(x['tk'])&f and x['n']<=9 and not x['tom']]; c.sort(key=lambda x:abs(x['n']-5)*.4+x['m']/1500+max(0,x['d']-3000)/3000)
    print(i,X[i]['r'],'|',X[i]['e'],len(c),'::',' // '.join(f"{x['i']} {x['s']} = {x['es'][0]}" for x in c[:4]))
print()
for i in (99,292,243,103,624,1098,1956,1962,2484,2144,1835,2418,1180,616,1336,1052,1055,1061,1266,1319):
    print(i,X[i]['r'],'=',X[i]['e'],'| c:',LC[X[i]['c']][1] if X[i].get('c') is not None else None,'| x2:',[a[:2] for a in X[i].get('x2',[])])
