import csv, re, unicodedata, json, collections, os
AC='\u0301'
VOW='аеёиоуыэюяАЕЁИОУЫЭЮЯ'
def ap2ac(s):
    # OpenRussian writes stress as an apostrophe after the vowel
    return s.replace("'",AC) if s else s
def strip(s): return s.replace(AC,'').replace('\u0300','')
def norm(s): return strip(s).lower().replace('ё','е')
def nv(s): return sum(c in VOW for c in s)
def tidy(form):
    # no mark on one-syllable words or on ё
    if form is None: return form
    out=[]
    for w in re.split(r'(\s+|-)',form):
        if nv(strip(w))<=1: w=strip(w)
        w=w.replace('ё'+AC,'ё').replace('Ё'+AC,'Ё')
        if 'ё' in w.lower() and AC in w: pass
        out.append(w)
    return ''.join(out)
NC=['sg_nom','sg_gen','sg_dat','sg_acc','sg_inst','sg_prep','pl_nom','pl_gen','pl_dat','pl_acc','pl_inst','pl_prep']
AC_=[f'decl_{g}_{c}' for g in ('m','f','n','pl') for c in ('nom','gen','dat','acc','inst','prep')]
VC=['imperative_sg','imperative_pl','past_m','past_f','past_n','past_pl','presfut_sg1','presfut_sg2','presfut_sg3','presfut_pl1','presfut_pl2','presfut_pl3']
def load(d):
    R={}
    for k in ('nouns','adjectives','verbs','others'):
        rows=[]
        with open(os.path.join(d,k+'.csv'),encoding='utf-8') as f:
            for r in csv.DictReader(f,delimiter='\t',quoting=csv.QUOTE_NONE):
                for c in r:
                    if isinstance(r[c],str): r[c]=ap2ac(r[c]).strip()
                rows.append(r)
        R[k]=rows
    return R
def forms(kind,r):
    cols={'nouns':NC,'adjectives':AC_+['short_m','short_f','short_n','short_pl','comparative','superlative'],'verbs':VC,'others':[]}[kind]
    out=[]
    for c in cols:
        v=r.get(c)
        if v:
            for p in re.split(r'[,/;]\s*',v):
                p=p.strip(' *()')
                if p: out.append((c,tidy(p)))
    out.append(('lemma',tidy(r['accented'] or r['bare'])))
    return out
