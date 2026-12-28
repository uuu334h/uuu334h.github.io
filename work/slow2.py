import sys,json,os,time,urllib.request,urllib.error,hashlib
L=json.load(open(sys.argv[1])); out=sys.argv[2]; gap=float(sys.argv[3])
UA='RussianCourseBuilder/1.0 (personal study app)'
ok=0;bad=0;r=0;t0=time.time()
for k,u in L.items():
    p=os.path.join(out,hashlib.md5(k.encode()).hexdigest()[:16]+'.mp3')
    if os.path.exists(p) and os.path.getsize(p)>800: continue
    for a in range(4):
        try:
            b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=40).read()
            if len(b)>800: open(p,'wb').write(b); ok+=1
            else: bad+=1
            break
        except urllib.error.HTTPError as e:
            if e.code==429: r+=1; time.sleep(int(e.headers.get('Retry-After') or 10)+3); continue
            bad+=1; break
        except Exception: time.sleep(5)
    time.sleep(gap)
    if (ok+bad+r)%10==0: print('ok',ok,'bad',bad,'429',r,round(time.time()-t0),flush=True)
print('done ok',ok,'bad',bad,'429',r,flush=True)
