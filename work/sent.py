# score and stress sentences; choose examples for each word -> data/examples.json, data/listen.json
import sys,json,re,collections,pickle
W=sys.argv[1]; sys.path.insert(0,W+'/work'); from lib import *
O,WK,L=pickle.load(open(W+'/data/ortab.pkl','rb')); V='аеёиоуыэюя'
D=json.load(open(W+'/data/words.json')); words=D['words']; R=load(W+'/dl/russian-dictionary')
def syl(w): return sum(c in V for c in w.lower())
FIX={}
for l in ("что что́","чтобы что́бы","это э́то","этого э́того","того того́","тому тому́","моего моего́","моему моему́","твоего твоего́","своего своего́","его его́","её её","ещё ещё","уже уже́","потом пото́м","меня меня́","тебя тебя́","себя себя́","мне мне","пора пора́","очень о́чень","или и́ли","если е́сли","когда когда́","была была́","было бы́ло","были бы́ли","будет бу́дет","один оди́н","после по́сле","около о́коло","моя моя́","моё моё","мою мою́","твоя твоя́","твою твою́","своя своя́","свою свою́","мои мои́","твои твои́","свои свои́","она она́","они они́","оно оно́","иду иду́","пошли пошли́","какой како́й","какая кака́я","такой тако́й","такая така́я","второй второ́й","другой друго́й","другом дру́гом","нужны нужны́","город го́род","звонит звони́т","деньги де́ньги","хорошо хорошо́","больно бо́льно","помочь помо́чь","вести вести́","писать писа́ть").__iter__():
    a,b=l.split(); FIX[a]=b
def st(w):
    lo=w.lower()
    if syl(lo)<=1 or 'ё' in lo: 
        return w if (lo in O or lo in WK or syl(lo)<=1) else None
    if lo in FIX: r=FIX[lo]
    else:
        o={x for x,rk in O.get(lo,()) if rk<30000 and (AC in x or 'ё' in x)}
        if len(o)==0: o={x for x in WK.get(lo,()) if x.count(AC)==1}
        elif len(o)==1:
            x=next(iter(o)); k=WK.get(lo)
            if k and x not in k: return None
        if len(o)!=1: return None
        r=next(iter(o))
        if strip(r)!=lo: return None
    out='';i=0
    for c in r:
        if c==AC: out+=c
        else: out+=(w[i].upper() if w[i].isupper() else c); i+=1
    return out
TK=re.compile(r'[А-Яа-яЁё]+')
def stress(t):
    res='';p=0
    for m in TK.finditer(t):
        a=m.start(); w=m.group(0)
        if a and t[a-1]=='-' and w.lower() in ('то','нибудь','ка'): s=w
        else: s=st(w)
        if s is None: return None
        res+=t[p:a]+s; p=m.end()
    return res+t[p:]
BAD=re.compile(r'уби[йвлт]|убь|секс|бомб|гитлер|путин|самоуб|наркот|изнасил|проститу|трах|дерьм|сук[аи]\b|бляд|жоп|хрен|труп|мёртв|умер|умр|смерт|гроб|расстрел|террор|наци[сз]|еврей|негр|мусульм|украин|крым|войн|оружи|пистолет|казн|пытк|ненавид|дурак|идиот|туп[оы]й|беремен|аборт|гей\b|лесби|голы[йх]|алкогол|пьян|бог[а-у]?\b|иисус|христ|аллах',re.I)
P=json.load(open(W+'/data/pairs.json')); S=[]
for x in P:
    t=x['r'].strip()
    if BAD.search(t) or re.search(r'[A-Za-z0-9*"“”]',t) or not re.match(r'^[«А-ЯЁ—]',t) or not t[-1] in '.!?…»': continue
    tk=TK.findall(t); n=len(tk)
    if n<2 or n>14: continue
    d=0;dl=[]
    for w in tk:
        c=L.get(w.lower()) or L.get(w.lower().replace('ё','е'))
        if not c: d=99999; break
        dl.append(min(z[2] for z in c))
    if d==99999: continue
    s=stress(t)
    if not s: continue
    S.append({'i':x['i'],'s':s,'t':t,'n':n,'d':max(dl),'m':sorted(dl)[int(len(dl)*.8)] if len(dl)>1 else dl[0],'es':x['es'],'en':x['en'],'a':x['a'],'u':x['u'],'tom':bool(re.search(r'\bТом|\bМэри|\bМари',t)),'tk':[w.lower() for w in tk]})
print('usable stressed sentences',len(S),'with audio',sum(1 for x in S if x['a']))
json.dump(S,open(W+'/data/sents.json','w'),ensure_ascii=False)
