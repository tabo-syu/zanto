import sys
from PIL import Image
# sheet.py out cols w h in...
out,cols,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);f=sys.argv[5:]
rows=(len(f)+cols-1)//cols;s=Image.new('RGB',(cols*(w+4),rows*(h+4)),(255,255,255))
for i,n in enumerate(f): s.paste(Image.open(n).convert('RGB').resize((w,h),Image.LANCZOS),((i%cols)*(w+4),(i//cols)*(h+4)))
s.save(out);print(s.size)
