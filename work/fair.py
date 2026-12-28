# -*- coding: utf-8 -*-
# takes out wrong answers that would also be right in the sentence, and tops the list up again
import sys,json,re,collections
W=sys.argv[1]; sys.path.insert(0,W+'/work'); from lib import *
R=load(W+'/dl/russian-dictionary'); rankl=json.load(open(W+'/data/rank.json')); rank={(k,ix):i for i,(k,b,ix,v) in enumerate(rankl)}
def one(v): return tidy(re.split(r'[,/;]',v)[0].strip()) if v else ''
IDX=collections.defaultdict(list)
for k in ('nouns','adjectives','verbs','others'):
    for i,r in enumerate(R[k]): IDX[strip(r['bare']).lower()].append((k,i))
def noun(w):
    c=[x for x in IDX.get(w,[]) if x[0] in('nouns','adjectives','verbs')]
    if not c: return None
    k,i=min(c,key=lambda x:rank.get(x,99999)); return R[k][i] if k=='nouns' else None
S=lambda x:strip(x).lower().replace('ё','е')
U=json.load(open(W+'/out/data/units.json')); BL=re.compile(r'\{([^{}=][^{}]*)>([^{}]*)\}')
TANT={'деньги','каникулы','люди','дети','джинсы'}
# sentence fragment without stress marks -> wrong answers that are in fact fine there
RM={'студенты из Испании':['это'],'Об этом писали в':['газету','газеты'],'чашку':['чаю'],'нет {сахар':['сахару'],'Мне нужно купить {вода':['воды'],'Дай мне, пожалуйста, {соль':['соли'],
 'Я не знаю {этот>этого} слова':['эти'],'У меня много {работа':['работ'],'Хочешь {чай':['чай','чая'],'Налей мне, пожалуйста, {вода':['вода','воду'],'килограмм {сахар':['сахару'],'Съешь ещё {суп':['суп','супу'],'Выпей {молоко':['молоко'],
 'кусок {пирог':['пирогу'],'стакан {сок':['соку'],'Купи {мясо':['мясо'],'Ещё немного {салат':['салату'],'полкило {сыр':['сыру'],'Желаю тебе {успех':['успехов'],'Мы добились {победа':['побед'],'Обратите внимание на {картина':['картины'],
 'Что бы ты {сделать':['сделала'],'чтобы ты меня {понять':['поняла'],'чтобы я {стать':['стала'],'чтобы я {купить':['купила'],'Я {положить':['положила','положу'],'Кофе здесь {дорогой':['дорогой'],'Этот фильм {интересный':['интересный'],
 'Раньше он был {студент':['студент'],'Моя мама была {учительница':['учительница'],'С помощью {словарь':['словарей'],'В случае {пожар':['пожаров'],'Мама купила {яблоко':['яблок','яблоко'],'Я опять забыл {ключ':['ключ','ключа'],'Мы ждём {гость':['гостя'],
 'У меня есть {друг>друзья}':['друг'],'Я жду {друг>друзей}':['друга'],'Я пишу {друг>друзьям}':['другу'],'в кино с {друг>друзьями}':['другом'],'Она старше {брат':['братьев']}
used=set(); ch=[]
UC={'gensg':1,'genno':1,'genprep':1,'partit':1,'clock':1,'gennum':1,'genpl1':1,'genpl2':1,'datsg':2,'datprep':2,'accinan':3,'accanim':3,'accpl':3,'inssg':4,'insbe':4,'insprep':4,'instime':4,'prep1':5,'prep2':5,'prepabout':5}
PRE=[(r'(?:^|\s)(?:к|ко|по|благодаря|согласно|вопреки|доверяю|завидую|радуются)$',2),(r'(?:^|\s)(?:от|до|из|без|у|для|после|около|из-за|кроме|вместо|против|напротив|нет|было|течение|помощью|случае|исключением|добились|бойся|тебе)$',1),(r'(?:^|\s)(?:о|об|обо|участвовал в|участие в)$',5),(r'(?:^|\s)(?:под|над|перед|между|рядом с|с|пользуется|увлекается|управляет|владеет|управление)$',4)]
def case(u,s,cs):
    pre=s.split('{')[0].strip().lower()
    if u in UC: return UC[u]
    for rx,c in PRE:
        if re.search(rx,pre) and any(i%6==c for i in cs): return c
    k={i%6 for i in cs if i<6} or {i%6 for i in cs}
    for c in (3,5,2,4,1):
        if c in k: return c
    return None
def cells(r,a): return [i for i,c in enumerate(NC) if S(one(r[c]))==a]
FUT='бу́ду бу́дешь бу́дет бу́дем бу́дете бу́дут'.split()
def fix(it,u):
    m=BL.search(it['r'])
    if not m: return
    base,ans=m.group(1),m.group(2); o=it.get('o') or []; b=S(base.split(',')[0]); a=S(ans); s=strip(it['r']); bad=set(); extra=[]
    for k,v in RM.items():
        if k in s: bad|={S(x) for x in v}; used.add(k)
    r=noun(b)
    if b=='быть' and a in [S(x) for x in FUT]:
        o=[x for x in FUT if S(x)!=a]; i=(len(s)*7)%5; it['o']=[o[(i+j*2)%5] for j in range(3)]; ch.append((u['id'],s,it['o'])); return
    if u['id']=='partpas' and b=='архитектор': it['o']=['архите́ктор','архите́ктора','архите́ктору']; ch.append((u['id'],s,it['o'])); return
    if r and b not in TANT:
        cs=cells(r,a); free=u['id'] not in('gennum','plural','genpl1','genpl2','recip') or ' нет {' in s; c=case(u['id'],s,cs)
        if free and cs and c is not None:
            pl=u['id'] in('accpl','plends','genpl1','genpl2') or min(cs)>=6
            o0=0 if pl else 6
            bad.add(S(one(r[NC[o0+c]])))
            if c==3: # an accusative that looks like the nominative or the genitive
                bad.add(S(one(r[NC[o0+(1 if u['id'] in('accanim',) or (u['id']=='accpl' and a==S(one(r[NC[7]]))) else 0)]])) if (o0 or S(one(r[NC[3]])) in (S(one(r[NC[0]])),S(one(r[NC[1]])))) else '')
        bad.discard(a); same=[one(r[c]) for c in (NC[6:] if cs and min(cs)>=6 else NC[:6])]+[one(r[c]) for c in (NC[:6] if cs and min(cs)>=6 else NC[6:])]; extra=same if u['id']!='recip' else []
    new=[x for x in o if S(x) not in bad]
    if len(new)<len(o) or bad&{S(x) for x in o}:
        seen={a}|{S(x) for x in new}|bad
        for x in extra:
            if len(new)>=3: break
            if x and S(x) not in seen: seen.add(S(x)); new.append(x)
        it['o']=new; ch.append((u['id'],s,new))
    if r and b not in TANT and ',' not in base and ((u['id'] in('accpl','plends')) or 'У меня есть {друг>друзья}' in s or (u['id'] in('genpl1','genpl2') and ' нет {' in s)):
        it['r']=it['r'].replace('{'+base+'>','{'+base+', several>')
for u in U:
    for it in u['d']: fix(it,u)
    for st in u['steps']:
        for q in st.get('q',[]): fix(q,u)
print('changed',len(ch)); print('rules never used:',[k for k in RM if k not in used])
for c in ch: print(' ',c[0],c[1],'['+'|'.join(strip(x) for x in c[2])+']')
json.dump(U,open(W+'/out/data/units.json','w'),ensure_ascii=False,separators=(',',':'))
