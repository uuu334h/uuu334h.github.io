import sys,json,re
W=sys.argv[1]; sys.path.insert(0,W+'/work'); from stresser import *
st=Stresser(W+'/data/stress.pkl',W+'/content/over.txt'); T=[];err=[]
for n,l in enumerate(open(W+'/content/'+sys.argv[2],encoding='utf-8'),1):
    l=l.rstrip('\n')
    if not l.strip(): continue
    if l.startswith('## '):
        p=[x.strip() for x in l[3:].split(' | ')]; T.append({'id':p[0],'lv':p[1],'ru':st.text(p[2]),'t':p[3],'f':p[4] if len(p)>4 else '','l':[],'q':[]}); continue
    p=[x.strip() for x in l.split(' | ')]
    if l.startswith('? '): 
        if len(p)!=4: err.append((n,l))
        T[-1]['q'].append([st.text(p[0][2:])]+[st.text(x) for x in p[1:]]); continue
    sp=None
    m=re.match(r'^([AB]): (.*)$',p[0])
    if m: sp=m.group(1); p[0]=m.group(2)
    if len(p)!=2: err.append((n,l)); continue
    T[-1]['l'].append(([sp] if sp else [])+[st.text(p[0]),p[1]])
json.dump(T,open(W+'/out/'+sys.argv[3],'w'),ensure_ascii=False)
print(len(T),'texts',sum(len(t['l']) for t in T),'lines',sum(len(strip_.split()) for t in T for strip_ in [x[-2] for x in t['l']]),'words'); print('ERR',err); st.report()
