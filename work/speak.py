import sys,json,re
W=sys.argv[1]; sys.path.insert(0,W+'/work'); from stresser import *
st=Stresser(W+'/data/stress.pkl',W+'/content/over.txt'); o={'islands':[],'talk':[],'write':[]}
for l in open(W+'/content/speak.txt',encoding='utf-8'):
    l=l.strip()
    if not l or l[0]=='#': continue
    p=[x.strip() for x in l[2:].split(' | ')]
    sp=lambda s:[st.text(x.strip()) for x in s.split(';')]
    if l[0]=='I': o['islands'].append({'id':p[0],'lv':p[1],'t':p[2],'q':sp(p[3]),'f':sp(p[4])})
    elif l[0]=='T': o['talk'].append({'lv':p[0],'t':p[1],'d':p[2],'w':sp(p[3])})
    elif l[0]=='W': o['write'].append({'lv':p[0],'t':p[1],'d':st.text(p[2]),'n':int(p[3])})
json.dump(o,open(W+'/out/speak.json','w'),ensure_ascii=False); print({k:len(v) for k,v in o.items()}); st.report()
