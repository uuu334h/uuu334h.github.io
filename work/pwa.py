# -*- coding: utf-8 -*-
# puts the app together: python3 -I work/pwa.py W
import sys,os,shutil,json,hashlib,glob
W=sys.argv[1]; S=W+'/pwa/src/'; O=W+'/site/bukvar/'; F=W+'/dl/fonts/'
os.makedirs(O+'data',exist_ok=True); os.makedirs(O+'a1',exist_ok=True); os.makedirs(O+'f',exist_ok=True)
js='\n'.join(open(S+f,encoding='utf-8').read() for f in('1core.js','2engine.js','3study.js','4read.js','5pages.js'))
packs={'w1':W+'/out/w','a1':W+'/out/a','s1':W+'/out/s'}; packs={d:sorted(glob.glob(p+'/*.mp3')) for d,p in packs.items()}; packs={d:p for d,p in packs.items() if p}
mb=round(sum(os.path.getsize(p) for v in packs.values() for p in v)/1e6); js=js.replace('__PACKS__',json.dumps({d:len(p) for d,p in packs.items()})).replace('__MB__',str(mb))
for d,v in packs.items():
    os.makedirs(O+d,exist_ok=True)
    for f in os.listdir(O+d): os.remove(O+d+'/'+f)
    for p in v: shutil.copy(p,O+d+'/')
open(O+'app.js','w',encoding='utf-8').write(js); shutil.copy(S+'app.css',O+'app.css'); shutil.copy(S+'index.html',O+'index.html'); shutil.copy(S+'manifest.webmanifest',O)
for f in('units','words','listen','texts','gym','guide','speak','voice'): shutil.copy(W+'/out/data/'+f+'.json',O+'data/')
os2=F+'fontsource-old-standard-tt-6.0.1/package/files/old-standard-tt-'
for n,f in {'c4':'cyrillic-400-normal','l4':'latin-400-normal','c4i':'cyrillic-400-italic','l4i':'latin-400-italic','c7':'cyrillic-700-normal','l7':'latin-700-normal'}.items(): shutil.copy(os2+f+'.woff2',O+'f/'+n+'.woff2')
shutil.copy(F+'fontsource-bad-script-6.0.1/package/files/bad-script-cyrillic-400-normal.woff2',O+'f/bs.woff2')
for p in glob.glob(W+'/pwa/static/*'): shutil.copy(p,O)
core=['./','app.css','app.js','manifest.webmanifest','icon-180.png','icon-192.png']+['data/'+f+'.json' for f in('units','words','listen','texts','gym','guide','speak','voice')]+['f/'+f for f in sorted(os.listdir(O+'f'))]
h=hashlib.sha256()
for f in core: h.update(open(O+('index.html' if f=='./' else f),'rb').read() if os.path.exists(O+('index.html' if f=='./' else f)) else b'')
sw=open(S+'sw.js',encoding='utf-8').read(); h.update(sw.encode()); v=h.hexdigest()[:10]
open(O+'sw.js','w',encoding='utf-8').write(sw.replace('__VER__',v).replace('__CORE__',json.dumps(core)))
print('version',v,'packs',{d:len(p) for d,p in packs.items()},'app.js',len(js.encode()),'site MB',round(sum(os.path.getsize(os.path.join(d,f)) for d,_,fs in os.walk(O) for f in fs)/1e6,1))
