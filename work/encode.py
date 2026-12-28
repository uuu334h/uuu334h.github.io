import sys,json,os,subprocess,hashlib,concurrent.futures as cf
W=sys.argv[1]; src=sys.argv[2]; ids=json.load(open(sys.argv[3])); out=sys.argv[4]; os.makedirs(out,exist_ok=True)
F='silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.06,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.12,areverse,loudnorm=I=-17:TP=-2:LRA=7'
def one(k):
    h=hashlib.md5(k.encode()).hexdigest()[:16]; a=f'{src}/{h}.mp3'; b=f'{out}/{h}.mp3'
    if not os.path.exists(a): return 'none'
    if os.path.exists(b): return 'have'
    r=subprocess.run(['ffmpeg','-v','error','-y','-i',a,'-map_metadata','-1','-af',F,'-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','40k','-write_xing','0','-id3v2_version','0',b],capture_output=True,text=True)
    if r.returncode or not os.path.exists(b) or os.path.getsize(b)<900:
        if os.path.exists(b): os.remove(b)
        return 'bad'
    return 'ok'
import collections
with cf.ThreadPoolExecutor(os.cpu_count()) as ex: print(collections.Counter(ex.map(one,ids)))
s=[os.path.getsize(f'{out}/{f}') for f in os.listdir(out)]; print(len(s),'files',round(sum(s)/1e6,2),'MB, mean',round(sum(s)/max(1,len(s))))
