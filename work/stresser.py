# -*- coding: utf-8 -*-
import sys,re,pickle,json,collections,os
AC='\u0301'; V='аеёиоуыэюяАЕЁИОУЫЭЮЯ'
TOK=re.compile(r"\[[^\]]*\]|[А-Яа-яЁё\u0301]+")
class Stresser:
    def __init__(s,pkl,over=None):
        s.S=pickle.load(open(pkl,'rb')); s.over={}
        if over and os.path.exists(over):
            for l in open(over,encoding='utf-8'):
                l=l.split('#')[0].strip()
                if l:
                    for w in l.split(): s.over[w.replace(AC,'').lower()]=w.lower()
        s.amb=collections.defaultdict(list); s.unk=collections.defaultdict(list); s.bad=collections.defaultdict(list)
    def nv(s,w): return sum(c in V for c in w)
    def word(s,w,ctx=''):
        p=w.replace(AC,''); lo=p.lower(); marks=w.count(AC)
        if s.nv(p)<=1:
            if marks and lo!='не': s.bad[w].append('mark on one syllable: '+ctx)
            if marks and lo=='не': return w
            known=lo in s.S or lo in s.over
            if not known and len(lo)>2: s.unk[p].append(ctx)
            return p
        opts=s.S.get(lo,set()); opts={o for o in opts if o.count(AC)==1 or 'ё' in o}
        if marks:
            if marks>1: s.bad[w].append('two marks: '+ctx)
            elif 'ё' in lo and w.lower() not in opts: s.bad[w].append('mark and ё: '+ctx)
            elif opts and w.lower() not in opts: s.bad[w].append('dictionary has '+' '.join(sorted(opts))+' : '+ctx)
            elif not opts and lo not in s.over: s.unk[w].append(ctx)
            return w
        if 'ё' in lo:
            if lo not in s.S and lo not in s.over: s.unk[p].append(ctx)
            return p
        if lo in s.over: r=s.over[lo]
        elif len(opts)==1: r=next(iter(opts))
        elif len(opts)>1: s.amb[lo].append((sorted(opts),ctx)); return p
        else: s.unk[p].append(ctx); return p
        # keep case
        out=[];i=0
        for c in r:
            if c==AC: out.append(c)
            else:
                out.append(c.upper() if p[i].isupper() else c); i+=1
        return ''.join(out)
    def text(s,t):
        res=[];pos=0
        for m in TOK.finditer(t):
            a=m.start(); res.append(t[pos:a]); w=m.group(0)
            if w[0]=="[": res.append(w); pos=m.end(); continue
            prev=t[a-1] if a else ' '; prev2=t[a-2] if a>1 else ' '
            nxt=t[m.end()] if m.end()<len(t) else ' '
            ending=(prev=='-' and not re.match(r'[А-Яа-яЁё\u0301]',prev2)) or (nxt=='-' and not re.match(r'[А-Яа-яЁё]',t[m.end()+1] if m.end()+1<len(t) else ' '))
            res.append(w if ending else s.word(w,t[max(0,a-25):m.end()+25])); pos=m.end()
        res.append(t[pos:]); return ''.join(res)
    def report(s,n=400):
        if s.bad:
            print('== BAD'); 
            for k,v in s.bad.items(): print(' ',k,'|',v[0])
        if s.amb:
            print('== AMBIGUOUS')
            for k,v in s.amb.items(): print(' ',k,' '.join(v[0][0]),'|',' // '.join(x[1] for x in v[:3]))
        if s.unk:
            print('== UNKNOWN')
            for k,v in s.unk.items(): print(' ',k,'|',v[0])
