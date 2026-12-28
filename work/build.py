# -*- coding: utf-8 -*-
import sys,json,re,collections,random,unicodedata,hashlib,os
W=sys.argv[1]; sys.path.insert(0,W+'/work'); from lib import *; from stresser import Stresser
from extra import *
random.seed(11)
R=load(W+'/dl/russian-dictionary'); st=Stresser(W+'/data/stress.pkl',W+'/content/over.txt')
rankl=json.load(open(W+'/data/rank.json')); rank={(k,ix):i for i,(k,b,ix,v) in enumerate(rankl)}
def one(v): return tidy(re.split(r'[,/;]',v)[0].strip()) if v else ''
IDX=collections.defaultdict(list)
for k in ('nouns','adjectives','verbs','others'):
    for i,r in enumerate(R[k]): IDX[strip(r['bare']).lower()].append((k,i))
def best(w,kinds=('nouns','adjectives','verbs')):
    c=[x for x in IDX.get(w,[]) if x[0] in kinds]
    return min(c,key=lambda x:rank.get(x,99999)) if c else None
PR={'я':'меня́ мне мной я','ты':'тебя́ тебе́ тобо́й ты','он':'его́ ему́ им него́ нему́ ним нём он','она':'её ей неё ней она́','мы':'нас нам на́ми мы','вы':'вас вам ва́ми вы','они':'их им и́ми них ним ни́ми они́','кто':'кого́ кому́ кем ком кто','что':'чего́ чему́ чем чём что','себя':'себя́ себе́ собо́й',
'наш':'наш на́ша на́ше на́ши на́шего на́шей на́шу на́шему на́шим на́шем на́ших на́шими','ваш':'ваш ва́ша ва́ше ва́ши ва́шего ва́шей ва́шу ва́шему ва́шим ва́шем ва́ших ва́шими','один':'оди́н одна́ одно́ одни́ одного́ одной одну́ одному́ одни́м','два':'два две двух двум двумя́','три':'три трёх трём тремя́','четыре':'четы́ре четырёх четырём','пять':'пять пяти́ пятью́','восемь':'во́семь восьми́ восемью́','девять':'де́вять девяти́ девятью́','десять':'де́сять десяти́ десятью́','двадцать':'два́дцать двадцати́ двадцатью́','сорок':'со́рок сорока́','сто':'сто ста','деньги':'де́ньги де́нег деньга́м деньга́ми деньга́х','дети':'де́ти дете́й де́тям детьми́ де́тях','люди':'лю́ди люде́й лю́дям людьми́ лю́дях','всё':'всё всего́ всему́ всем','все':'все всех всем все́ми','никто':'никто́ никого́ никому́ нике́м','то':'то того́ тому́ тем том','друг':'дру́га дру́гу дру́гом дру́ге друзья́ друзе́й друзья́м друзья́ми друзья́х',
'холодно':'холодне́е холо́дный хо́лодно','медленно':'ме́дленнее ме́дленный ме́дленно','хорошо':'лу́чше хоро́ший хорошо́ бо́льше','много':'бо́льше мно́го ме́ньше мно́гие','плохо':'ху́же пло́хо лу́чше','быстро':'быстре́е бы́стро бы́стрый','рано':'ра́ньше ра́но по́зже','часто':'ча́ще ча́сто ча́стый','дорогой':'доро́же дорого́й деше́вле до́рого','дешёвый':'деше́вле дешёвый доро́же','высокий':'вы́ше высо́кий ни́же','молодой':'моло́же молодо́й ста́рше','лёгкий':'ле́гче лёгкий трудне́е','большой':'бо́льше большо́й ме́ньше','интересный':'интере́снее интере́сный интере́сно','трудный':'трудне́е тру́дный тру́дно'}
def compa(u): return u in ('comp','comp2')
def distract(base,ans,unit,sent):
    b=strip(base.split(',')[0]).strip().lower(); a=strip(ans).lower(); pool=[]; b=ALIAS.get(b,b); ex=extra(b,a,ans)
    if unit=='partpas': ex=shortpart(ans)
    if ex: pool=ex
    elif unit=='adv' and b=='': pass
    elif unit=='adv': 
        x=best(b,('adjectives',))
        if x: r=R['adjectives'][x[1]]; pool=[one(r['decl_m_nom']),one(r['decl_f_nom']),one(r['decl_n_nom']),one(r['decl_pl_nom'])]
    elif compa(unit) and b in PR: pool=PR[b].split()
    elif b in PR and b not in ('большой','дорогой','молодой','высокий','интересный','трудный','дешёвый','лёгкий'): pool=PR[b].split()
    else:
        x=best(b)
        if x:
            k,i=x; r=R[k][i]
            if k=='nouns':
                pl=any(strip(one(r[c])).lower()==a for c in NC[6:]) and not any(strip(one(r[c])).lower()==a for c in NC[:6])
                pool=[one(r[c]) for c in (NC[6:]+NC[:2] if pl else NC[:6]+NC[6:8])]
            elif k=='adjectives':
                cs=[c for c in AC_ if strip(one(r[c])).lower()==a]; g=cs[0].split('_')[1] if cs else 'm'
                same=[one(r[f'decl_{g}_{c}']) for c in ('nom','gen','dat','acc','inst','prep')]; oth=[one(r[f'decl_{h}_{c}']) for h in ('m','f','n','pl') for c in ('nom','prep','acc')]
                pool=(same+oth) if unit not in ('adj','gender','poss','eto','ordnum') else oth[::3]+oth[2::3]+same
            else:
                cs=[c for c in VC if strip(one(r[c])).lower()==a]; pr=[one(r[c]) for c in VC[6:]]; pa=[one(r[c]) for c in VC[2:6]]; im=[one(r[c]) for c in VC[:2]]
                if cs and cs[0].startswith('past'): pool=pa+pr[:1]
                elif cs and cs[0].startswith('imper') and unit.startswith('imper'): pool=im+pr[1:2]+pr[4:5]+[tidy(r['accented'])]
                else: pool=pr+[tidy(r['accented'])]
    pool=[p for p in pool if p]
    seen={a};out=[]
    for p in pool:
        s=strip(p).lower()
        if s in seen or s.replace('ё','е')==a.replace('ё','е'): continue
        seen.add(s); out.append(p)
    # nearest forms first: same ending length / shared stem, then shuffle a little
    if len(out)>3:
        keep=[p for p in out if strip(p).lower()==b][:1]; rest=[p for p in out if p not in keep]; random.shuffle(rest); out=(keep+rest)[:4]
    cap=ans[0].isupper()
    return [(p[0].upper()+p[1:]) if cap else p for p in out][:4]
U=json.load(open(W+'/out/units.json')); BL=re.compile(r'\{([^{}=]*)>([^{}]*)\}'); few=[]
def enrich(it,u):
    m=BL.search(it['r'])
    if m:
        o=distract(m.group(1),m.group(2),u['id'],it['r'])
        if len(o)<2: few.append((u['id'],strip(it['r']),o))
        it['o']=o
for u in U:
    for it in u['d']: enrich(it,u)
    for s in u['steps']:
        for q in s['q']: enrich(q,u)
        if not s['x']: s.pop('x')
        if not s['q']: s.pop('q')
print('items with fewer than 2 wrong answers:',len(few)); [print(' ',f) for f in few[:40]]
json.dump(U,open(W+'/out/data/units.json','w'),ensure_ascii=False,separators=(',',':'))
