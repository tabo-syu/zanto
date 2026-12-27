import sys
from PIL import Image
# crop.py out in1 in2 ... : tile images vertically/horizontally into one sheet
out=sys.argv[1]; ims=[Image.open(f).convert('RGB') for f in sys.argv[2:]]
W=max(i.size[0] for i in ims); H=sum(i.size[1]+6 for i in ims); s=Image.new('RGB',(W,H),(255,255,255)); y=0
for i in ims: s.paste(i,(0,y)); y+=i.size[1]+6
s.save(out); print(s.size)
