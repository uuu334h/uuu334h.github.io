# usage: getaudio.py list.json outdir threads   (list: name -> url)
import sys,json,os,time,urllib.request,concurrent.futures as cf,hashlib
L=json.load(open(sys.argv[1])); out=sys.argv[2]; T=int(sys.argv[3]); UA='RussianCourseBuilder/1.0 (personal study app; one-off download)'
def one(kv):
    k,u=kv; p=os.path.join(out,hashlib.md5(k.encode()).hexdigest()[:16]+'.mp3')
    if os.path.exists(p) and os.path.getsize(p)>800: return 'have'
    for a in range(5):
        try:
            r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=40); b=r.read()
            if len(b)>800: open(p,'wb').write(b); return 'ok'
            return 'small'
        except urllib.error.HTTPError as e:
            if e.code in (429,503): time.sleep(5*(a+1)); continue
            return 'http %d'%e.code
        except Exception as e: time.sleep(2*(a+1)); err=type(e).__name__
    return 'fail'
import collections; C=collections.Counter(); t=time.time()
with cf.ThreadPoolExecutor(T) as ex:
    for i,r in enumerate(ex.map(one,L.items()),1):
        C[r]+=1
        if i%300==0: print(i,dict(C),round(time.time()-t),flush=True)
print('done',dict(C),round(time.time()-t),flush=True)
