# usage: sub.py file  (pairs on stdin: old => new), every old must occur
import sys
p=sys.argv[1]; t=open(p,encoding='utf-8').read(); bad=0
for l in sys.stdin.read().split('\n'):
    if ' => ' not in l: continue
    a,b=l.split(' => ',1); n=t.count(a)
    if n==0: print('NOT FOUND:',a); bad+=1
    else: t=t.replace(a,b)
open(p,'w',encoding='utf-8').write(t); print('done, missing',bad)
