import sys,re,json,subprocess
W=sys.argv[1]; A=W+'/app/'
css=open(A+'style.css',encoding='utf-8').read(); js='\n'.join(open(A+f,encoding='utf-8').read() for f in ('1core.js','2engine.js','3session.js','4read.js','5views.js','6boot.js'))
h=open(A+'shell.html',encoding='utf-8').read().replace('/*CSS*/',css).replace('/*JS*/',js)
assert '</script' not in js.lower()
open(sys.argv[2],'w',encoding='utf-8').write(h); print(len(h.encode()),'bytes')
