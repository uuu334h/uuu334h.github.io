# -*- coding: utf-8 -*-
import sys,json,re,collections,random,unicodedata,hashlib,os
W=sys.argv[1]; sys.path.insert(0,W+'/work'); from lib import *; from stresser import Stresser
R=load(W+'/dl/russian-dictionary'); st=Stresser(W+'/data/stress.pkl',W+'/content/over.txt')
rank={(k,ix):i for i,(k,b,ix,v) in enumerate(json.load(open(W+'/data/rank.json')))}
D=json.load(open(W+'/data/words.json')); words=D['words']; order=D['order']
EX=json.load(open(W+'/data/examples.json')); LS=json.load(open(W+'/data/listen.json'))
def na(s): return ''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))
src=open(W+'/work/ex.py',encoding='utf-8').read(); a=src.index('IRR='); b=src.index('ex={};no=[]'); exec(src[a:b])
def one(v): return tidy(re.split(r'[,/;]',v)[0].strip()) if v else ''
# ---------- clips and packs
LV={'A1':0,'A2':1,'B1':2,'B2':3}
LS.sort(key=lambda x:(LV[x['lv']],x['d']+x['n']*100)); os.makedirs(W+'/out/a',exist_ok=True)
for f in os.listdir(W+'/out/a'): os.remove(W+'/out/a/'+f)
clip={};PK=12; buf=b'';pk=0;cnt=0;auth=[]
def flush():
    global buf,pk,cnt
    if buf: open(W+f'/out/a/{pk:03d}.mp3','wb').write(buf); pk+=1
    buf=b'';cnt=0
for x in LS:
    h=hashlib.md5(str(x['i']).encode()).hexdigest()[:16]; p=W+'/out/enc/'+h+'.mp3'
    if not os.path.exists(p): continue
    d=open(p,'rb').read(); clip[x['i']]=(pk,len(buf),len(d)); buf+=d; cnt+=1
    if x['a'][1] not in auth: auth.append(x['a'][1])
    if cnt==PK: flush()
flush(); print('packs',pk,'clips',len(clip),'voices',auth)
def cl(t): # tidy translations
    t=t.strip(); return t
L=[]; pos={}
for x in LS:
    if x['i'] not in clip: continue
    pos[x['i']]=len(L); es=x['es'][0] if x['es'] else ''; en=x['en'][0] if x['en'] else ''
    p,o,n=clip[x['i']]; L.append([x['i'],x['s'],cl(es or en),0 if es else 1,LV[x['lv']],p,o,n,auth.index(x['a'][1])])
json.dump({'voices':auth,'c':L},open(W+'/out/data/listen.json','w'),ensure_ascii=False,separators=(',',':'))
# ---------- words
I=collections.defaultdict(list)
for x in LS:
    if x['i'] in clip:
        for w in set(x['tk']): I[w].append(x)
idf=W+'/content/ids.json'; ids=json.load(open(idf)) if os.path.exists(idf) else {}
nid=max(ids.values(),default=0)+1
FIXF={'быть':[['(fut.) бу́ду','бу́дешь','бу́дут'],['был','была́','бы́ли']],'год':None}
def vf(r):
    if not r: return None
    b=strip(r['bare'])
    if b=='быть': return ['бу́ду','бу́дешь','бу́дут','был','была́']
    p=[one(r[c]) for c in ('presfut_sg1','presfut_sg2','presfut_pl3')]
    if not any(p): return None
    m,f=one(r['past_m']),one(r['past_f']); reg=re.sub(r'(ть|ться)$','',b); irr=[]
    if strip(m) not in (reg+'л',reg+'лся') or (f and strip(f)[-1]=='а' and f.endswith('а'+AC)): irr=[m,f]
    return p+irr
GN={'m':'он','f':'она','n':'оно'}
out=[];lvc=collections.Counter()
def rk(d): 
    v=[rank.get(tuple(r),99999) for r in d.get('ref') or [] if r]; return min(v) if v else 99999
A1T={'num','pron','prep','conj','advplace','advtime'}
for key in order:
    d=words[key]; k=d['k']; r0=rk(d)
    if key not in ids: ids[key]=nid; nid+=1
    if k=='p': lv='P'
    elif d['src']=='book': lv='A1'
    elif k=='o' and d.get('th') in A1T: lv='A1' if r0<1500 or d['th']=='num' else 'A2'
    else: lv='A1' if r0<420 else 'A2' if r0<1500 else 'B1' if r0<3400 else 'B2'
    refs=[r for r in (d.get('ref') or [])]
    e={'i':ids[key],'k':k,'r':d['ru'],'e':d['es'],'l':lv,'q':r0}
    if d['src']=='book': e['b']=1
    if d.get('th'): e['t']=d['th']
    if d.get('gov'): e['g']=d['gov']
    if d.get('note'): e['n']=d['note']
    if k=='v':
        f=[vf(R[r[0]][r[1]]) if r and r[0]=='verbs' else None for r in refs]
        if any(f): e['f']=f
    elif k=='n' and refs and refs[0] and refs[0][0]=='nouns':
        r=R['nouns'][refs[0][1]]; g=(r['gender'] or '')[:1]
        if 'plural' in (d.get('typ') or ''): g=''
        fm=[one(r['sg_gen']),one(r['pl_nom']),one(r['pl_gen'])]
        if strip(r['bare'])=='год': fm=['го́да','го́ды','лет']
        if r['sg_only']=='1': fm[1]=fm[2]=''
        if r['pl_only']=='1': fm[0]=fm[1]=''; g='pl'
        if r['indeclinable']=='1': fm=['','','']; 
        if any(fm): e['f']=fm
        if g: e['s']=g
        if r['indeclinable']=='1': e['x']=1
    elif k=='a' and refs and refs[0]:
        r=R['adjectives'][refs[0][1]]; e['f']=[one(r['decl_f_nom']),one(r['decl_n_nom']),one(r['decl_pl_nom'])]; c=one(r['comparative'])
        if c and not re.search(r'е'+AC+'?е$',strip(c)): e['f'].append(c)
    if k=='n' and 's' not in e and d.get('typ'):
        m=re.search('masculino|femenino|neutro',d['typ']); 
        if m: e['s']={'masculino':'m','femenino':'f','neutro':'n'}[m.group(0)]
    # examples
    x=[]
    for ru,es in d.get('ex',[])[:1]:
        if ru and es: x.append([ru,es[0].upper()+es[1:]])
    fs=set()
    for r in refs:
        if r and k!='o':
            for c,f in forms(r[0],R[r[0]][r[1]]):
                if ' ' not in f: fs.add(strip(f).lower())
    if k=='o' or not fs: fs=set(re.findall(r'[а-яё]+',strip(d['ru']).lower())) if ' ' not in d['ru'] and '-' not in d['ru'] else set()
    if k!='p' and '-' in d['ru'] and ' ' not in d['ru']:
        cand=[y for y in LS if y['i'] in clip and strip(d['ru']).lower() in y['t'].lower()]
    else:
        cand={y['i']:y for f in fs for y in I.get(f,[])}.values() if k!='p' else []
    sm=stems(d['es']); sc=[]
    for y in cand:
        es=y['es'][0] if y['es'] else ''
        hit=bool(es) and any((' '+s) in re.sub(r'[¿¡«"(]','',' '+na(es)) for s in sm)
        sc.append(((8 if hit else 0)+(2 if es else 0)-(3 if es and not hit else 0)-abs(y['n']-5)*.4-y['m']/700-max(0,y['d']-max(1500,r0*2))/900,y['i']))
    if sc: e['c']=pos[max(sc)[1]]
    if len(x)<1 or 'c' not in e:
        for z in (EX.get(key) or [])[:2]:
            if len(x)>=(1 if 'c' in e else 2): break
            if z[1] not in [q[0] for q in x]: x.append([z[1],z[2],z[0]])
    if x: e['x2']=x
    lvc[(lv,k)]+=1; out.append(e)
json.dump(ids,open(idf,'w'),ensure_ascii=False)
O={'A1':0,'A2':1,'B1':2,'B2':3,'P':4}
seq={k:i for i,k in enumerate(order)}
out.sort(key=lambda e:(O[e['l']],e['q'] if e['l']!='P' else 0,e['i']))
for e in out: e.pop('q')
json.dump(out,open(W+'/out/data/words.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out),'words;',collections.Counter(e['l'] for e in out),'; with recording',sum('c' in e for e in out),'; with written example',sum('x2' in e for e in out),'; none',sum('c' not in e and 'x2' not in e and e['l']!='P' for e in out))
# ---------- texts and dialogues with a gloss for every word
F2W=collections.defaultdict(list)
byid={e['i']:e for e in out}
for key in order:
    d=words[key]; e=byid[ids[key]]
    if d['k']=='p': continue
    fs=set(re.findall(r'[а-яё\-]+',strip(d['ru']).lower())) if d['k']=='o' else set()
    for r in d.get('ref') or []:
        if r and d['k']!='o':
            for c,f in forms(r[0],R[r[0]][r[1]]): 
                if ' ' not in f: fs.add(strip(f).lower())
    for f in fs: F2W[f].append((rk(d) if d['k']!='o' else -1,e['i']))
    if d['k']=='o':
        for r in d.get('ref') or []:
            if r and r[0]=='adjectives':
                for c,f in forms(r[0],R[r[0]][r[1]]):
                    if ' ' not in f and c.startswith('decl'): F2W[strip(f).lower()].append((-.5,e['i']))
OF=collections.defaultdict(list)
for k in ('others','verbs','nouns','adjectives'):
    for i,r in enumerate(R[k]):
        if rank.get((k,i),99999)>40000 and k!='others': pass
        for c,f in forms(k,r): OF[strip(f).lower()].append((rank.get((k,i),99999),k,i))
T=json.load(open(W+'/out/texts.json')); G=json.load(open(W+'/out/dialogs.json')); un=set()
MAN={}
for ln in """будем быть=(futuro de быть) seremos, estaremos
будет быть=(futuro de быть) será, estará
будете быть=(futuro de быть) será, estará
будут быть=(futuro de быть) serán, estarán
вашей ваш=vuestro, su (de usted)
вашу ваш=vuestro, su (de usted)
во в=en, a
со с=con; desde
него он=él (tras preposición)
нему он=él (tras preposición)
ней она́=ella (tras preposición)
неё она́=ella (tras preposición)
ними они́=ellos (tras preposición)
них они́=ellos (tras preposición)
себе себя́=a sí mismo
тобой ты=tú (con)
чем что=que (comparación); con qué
одни оди́н=solos, unos
одно оди́н=uno, solo
одного оди́н=uno, solo
одной оди́н=una, sola
одну оди́н=una, sola
восьмидесяти во́семьдесят=ochenta
девяти де́вять=nueve
десяти де́сять=diez
шестидесяти шестьдеся́т=sesenta
полутора полтора́=uno y medio
боясь боя́ться=temiendo
вспоминается вспомина́ться=viene a la memoria
говоря говори́ть=hablando, diciendo
доплачивать допла́чивать=pagar un suplemento
дурачины дурачи́на=necio
забывание забыва́ние=olvido
крепче кре́пкий=más fuerte
медовик медови́к=pastel de miel
ожидавших ожида́ть=que esperaban
получив получи́ть=tras recibir
попкорн попко́рн=palomitas
проводница проводни́ца=revisora de tren
прощаясь проща́ться=despidiéndose
сказано сказа́ть=dicho
создавая создава́ть=creando
сходим сходи́ть=vayamos (y volvamos)
умея уме́ть=sabiendo
упав упа́сть=al caer
ухаживавший уха́живать=que cortejaba
александр Алекса́ндр=nombre de hombre
антон Анто́н=nombre de hombre
аня А́ня=nombre de mujer
герман Ге́рман=nombre de hombre
дантес Данте́с=d’Anthès (apellido)
дима Ди́ма=nombre de hombre
дмитрий Дми́трий=nombre de hombre
елена Еле́на=nombre de mujer
жорж Жорж=Georges
иванович Ива́нович=patronímico, hijo de Iván
катя Ка́тя=nombre de mujer
кузнецовых Кузнецо́вы=los Kuznetsov
менделеев Менделе́ев=apellido
менделеева Менделе́ев=apellido
нине Ни́на=nombre de mujer
пабло Па́бло=Pablo
петровне Петро́вна=patronímico, hija de Piotr
пушкин Пу́шкин=apellido
саша Са́ша=nombre (Alexandr, Alexandra)
сергей Серге́й=nombre de hombre
эббингауз Э́ббингауз=apellido
байкал Байка́л=lago Baikal
байкале Байка́л=lago Baikal
казани Каза́нь=Kazán (ciudad)
мадрида Мадри́д=Madrid
сибири Сиби́рь=Siberia
тобольске Тобо́льск=ciudad de Siberia
третьяковская Третьяко́вская галере́я=Galería Tretiakov
туле Ту́ла=Tula (ciudad)
ярославля Яросла́вль=Yaroslavl (ciudad)""".split('\n'):
    a,b=ln.split('=',1); k,l=a.split(' ',1); MAN[k]=[l,b]
def gloss(tk):
    if tk in MAN: return MAN[tk]
    c=F2W.get(tk)
    if c: return min(c)[1]
    c=OF.get(tk) or OF.get(tk.replace('ё','е'))
    if c:
        rr,k,i=min(c); r=R[k][i]; en=(r.get('translations_en') or '').split(';')[0].strip()
        if en: return [tidy(r['accented'] or r['bare']),', '.join(en.split(', ')[:3])]
    un.add(tk); return None
for t in T+G:
    g={}
    for l in t['l']:
        for w in re.findall(r'[А-Яа-яЁё\u0301]+(?:-[А-Яа-яЁё\u0301]+)*',l[-2]):
            k=strip(w).lower()
            for p in ([k] if '-' not in k or k in F2W else k.split('-')):
                if p not in g:
                    v=gloss(p)
                    if v: g[p]=v
    t['g']=g
json.dump({'texts':T,'dialogs':G},open(W+'/out/data/texts.json','w'),ensure_ascii=False,separators=(',',':'))
print('no gloss for',sorted(un))
for f in os.listdir(W+'/out/data'): print(f,round(os.path.getsize(W+'/out/data/'+f)/1024),'KB')
