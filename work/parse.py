# -*- coding: utf-8 -*-
# usage: parse.py workdir stress.pkl overrides out.json file...
import sys,re,json
sys.path.insert(0,sys.argv[1]); from stresser import *
st=Stresser(sys.argv[2],sys.argv[3]); units=[]; ids=set(); errs=[]
BL=re.compile(r'\{([^{}]*)\}')
def item(line,where):
    p=[x.strip() for x in line.split(' | ')]
    ru=st.text(p[0]); es=p[1] if len(p)>1 else ''; why=st.text(p[2]) if len(p)>2 else ''
    if not es: errs.append(where+': no translation: '+line)
    bl=BL.findall(ru)
    if not bl: errs.append(where+': no blank: '+line)
    for b in bl:
        if b.startswith('='):
            o=b[1:].split('|')
            if len(o)<2 or len(set(o))<len(o): errs.append(where+': options: '+line)
        elif '>' not in b: errs.append(where+': blank: '+line)
    if re.search(r'[А-Яа-яЁё]',es) : errs.append(where+': cyrillic in translation: '+line)
    if re.search(r'[A-Za-z]',ru): errs.append(where+': latin in russian: '+line)
    d={'r':ru,'e':es}
    if why: d['w']=why
    return d
for fn in sys.argv[5:]:
    u=None
    for n,l in enumerate(open(fn,encoding='utf-8'),1):
        l=l.rstrip('\n'); w=f'{os.path.basename(fn)}:{n}'
        if not l.strip() or l.startswith('//'): continue
        if l.startswith('## '):
            p=[x.strip() for x in l[3:].split(' | ')]
            if len(p)!=5: errs.append(w+': header '+l); continue
            if p[0] in ids: errs.append(w+': duplicate id '+p[0])
            ids.add(p[0]); u={'id':p[0],'lv':p[1],'sec':p[2],'t':st.text(p[3]),'ru':st.text(p[4]),'steps':[],'d':[]}; units.append(u); continue
        k,_,rest=l.partition(' ')
        if k=='R': u['rule']=st.text(rest)
        elif k=='C': u['case']=rest.strip()
        elif k=='N': u['need']=rest.split()
        elif k=='S': u['steps'].append({'s':st.text(rest),'x':[],'q':[]})
        elif k=='x':
            p=rest.split(' | '); 
            if len(p)!=2: errs.append(w+': example '+l)
            u['steps'][-1]['x'].append([st.text(p[0].strip()),p[-1].strip()])
        elif k=='t': u['steps'][-1].setdefault('t',[]).append([st.text(c.strip()) for c in rest.split(' | ')])
        elif k=='q': u['steps'][-1]['q'].append(item(rest,w))
        elif k=='-*': i=item(rest,w); i['p']=1; u['d'].append(i)
        elif k=='-': u['d'].append(item(rest,w))
        else: errs.append(w+': ? '+l)
json.dump(units,open(sys.argv[4],'w'),ensure_ascii=False)
print(len(units),'units',sum(len(u['d']) for u in units),'drills',sum(len(s['q']) for u in units for s in u['steps']),'in-lesson questions')
for u in units:
    if 'rule' not in u: errs.append('no rule line: '+u['id'])
    if sum('p' in i for i in u['d'])<3: errs.append('placement items <3: '+u['id'])
for e in errs: print('ERR',e)
st.report()
