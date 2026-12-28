import json,re,gzip,glob,collections
W='/tmp/claude-0/s/891800786319/scratchpad/'
A=json.load(gzip.open(W+'tts/model/ruaccent/dictionary/accents.json.gz')); O=json.load(gzip.open(W+'tts/model/ruaccent/dictionary/omographs.json.gz'))
def walk(x):
    if isinstance(x,str): yield x
    elif isinstance(x,list):
        for y in x: yield from walk(y)
    elif isinstance(x,dict):
        for y in x.values(): yield from walk(y)
C=collections.defaultdict(set)
for f in glob.glob(W+'out/data/*.json'):
    for s in walk(json.load(open(f,encoding='utf-8'))):
        for m in re.finditer('[А-Яа-яЁё\u0301]+(?:-[А-Яа-яЁё\u0301]+)+',s): C[m.group(0).lower()].add((f.split('/')[-1][:-5],s[:70]))
for w,v in sorted(C.items()):
    p=re.sub('(.)\u0301',r'+\1',w); b=p.replace('+',''); print(w,len(v),'|',A.get(b),O.get(b),'|',sorted(v)[0] if (A.get(b) and A[b]!=p) or not A.get(b) else '')
