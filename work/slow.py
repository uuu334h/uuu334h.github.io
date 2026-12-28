import sys,json,os,time,urllib.request,hashlib
L=json.load(open(sys.argv[1])); out=sys.argv[2]; gap=float(sys.argv[3]); lim=int(sys.argv[4]) if len(sys.argv)>4 else 10**9
UA='RussianCourseBuilder/1.0 (personal study app)'
ok=0;bad=0;r429=0;t0=time.time();n=0
for k,u in L.items():
    p=os.path.join(out,hashlib.md5(k.encode()).hexdigest()[:16]+'.mp3')
    if os.path.exists(p) and os.path.getsize(p)>800: continue
    n+=1
    if n>lim: break
    for a in range(8):
        try:
            b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=40).read()
            if len(b)>800: open(p,'wb').write(b); ok+=1
            else: bad+=1
            break
        except urllib.error.HTTPError as e:
            if e.code==429: r429+=1; time.sleep(min(60,int(e.headers.get('Retry-After') or 10)+1)); continue
            bad+=1; break
        except Exception: time.sleep(3)
    time.sleep(gap)
    if n%50==0: print(n,'ok',ok,'bad',bad,'429',r429,round(time.time()-t0),flush=True)
print('done ok',ok,'bad',bad,'429',r429,round(time.time()-t0),flush=True)
