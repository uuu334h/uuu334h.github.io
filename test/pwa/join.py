import sys
from PIL import Image
D='/tmp/claude-0/s/891800786319/scratchpad/shots/pwa/'
out,names=sys.argv[1],sys.argv[2:]
ims=[Image.open(D+n+'.png').convert('RGB') for n in names]; h=1120
ims=[i.resize((int(i.width*h/i.height),h),Image.LANCZOS) for i in ims]
w=sum(i.width for i in ims)+14*(len(ims)-1); o=Image.new('RGB',(w,h),(120,120,160)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+14
o.save(D+out+'.png'); print(o.size)
