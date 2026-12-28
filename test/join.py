import sys
from PIL import Image
S='/tmp/claude-0/s/891800786319/scratchpad/shots/'
fs=sys.argv[2:]; ims=[Image.open(S+f+'.png').convert('RGB') for f in fs]; h=max(i.height for i in ims); W=sum(i.width for i in ims)+24*(len(ims)-1)
o=Image.new('RGB',(W,h),(120,120,120)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+24
o.thumbnail((2500,1500)); o.save(S+sys.argv[1]+'.png'); print(o.size)
