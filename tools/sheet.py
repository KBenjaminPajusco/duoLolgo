# planche de contact : python sheet.py sortie.png largeur img...
import sys
from PIL import Image
out,w=sys.argv[1],int(sys.argv[2]); ims=[Image.open(f).convert('RGB') for f in sys.argv[3:]]
ims=[i.resize((w,i.height*w//i.width)) for i in ims]; c=4; h=max(i.height for i in ims)
s=Image.new('RGB',(w*c,h*(-(-len(ims)//c))))
for k,i in enumerate(ims): s.paste(i,(k%c*w,k//c*h))
s.save(out)
