# reads the Wiktionary extract as data only and keeps what the course needs
import gzip, json, sys, collections
src, out = sys.argv[1], sys.argv[2]
n=0; pos=collections.Counter(); keep=open(out,'w'); aud=0
for line in gzip.open(src,'rt',encoding='utf-8'):
    d=json.loads(line); n+=1
    if d.get('lang_code')!='ru': continue
    pos[d.get('pos')]+=1
    snd=[s.get('mp3_url') for s in d.get('sounds',[]) if s.get('mp3_url')]
    ipa=[s.get('ipa') for s in d.get('sounds',[]) if s.get('ipa')]
    gl=[]
    formof=False
    for s in d.get('senses',[]):
        if s.get('form_of') or s.get('alt_of'): formof=True
        g=s.get('glosses') or s.get('raw_glosses')
        if g: gl.append([g[-1], s.get('tags',[])])
    if snd: aud+=1
    if formof and not snd: continue
    rec={'w':d['word'],'pos':d.get('pos'),'gl':gl[:8],'mp3':snd,'ipa':ipa[:2],
         'head':[h.get('expansion') for h in d.get('head_templates',[])][:2],
         'forms':[(f.get('form'),f.get('tags',[])) for f in d.get('forms',[])]}
    keep.write(json.dumps(rec,ensure_ascii=False)+'\n')
keep.close(); print(n, aud); print(pos.most_common(30))
