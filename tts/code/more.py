import json
W='/tmp/claude-0/s/891800786319/scratchpad/'; S=json.load(open(W+'tts/say.json',encoding='utf-8')); old=json.load(open(W+'tts/pieces.json',encoding='utf-8')); P=[]
fix={'из-за.':'+из-за.','я.':'+я.','и.':'+и.','а.':'+а.','у.':'у мен+я.','о.':'о теб+е.','+о.':'о теб+е.','+у.':'у мен+я.','+от.':'от д+ома.','д+о.':'до д+ома.','п+од.':'под стол+ом.','н+ад.':'над стол+ом.','в.':'в д+оме.','с.':'с др+угом.','к.':'к др+угу.'}
cl=lambda p: fix.get(p,p).replace('gracias','гр+асиас').replace(' — ',', ').replace('…','.')
for r in S:
    r[1]=[cl(p) for p in r[1]]
    for p in r[1]:
        if p not in old and p not in P: P.append(p)
json.dump(S,open(W+'tts/say.json','w'),ensure_ascii=False); json.dump(P,open(W+'tts/pieces2.json','w'),ensure_ascii=False); print(len(P),'new pieces:',P)
