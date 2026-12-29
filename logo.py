import numpy as np
from PIL import Image,ImageDraw
P='kaynak/logo.jpg'
a=np.asarray(Image.open(P).convert('RGB')).astype(float); print(a.shape)
pal=np.array([(201,70,67),(127,131,128),(217,136,90),(211,98,53)],float); d=255-a
# her piksel = beyaz + alfa*(renk-beyaz): en uygun logo rengini ve alfayı bul
best=np.full(a.shape[:2],1e18); al=np.zeros(a.shape[:2]); col=np.zeros(a.shape)
for p in pal:
    v=255-p; t=np.clip((d@v)/(v@v),0,1); e=((d-t[...,None]*v)**2).sum(2); m=e<best; best[m]=e[m]; al[m]=t[m]; col[m]=p
al=np.clip((al-.06)/.88,0,1)
im=Image.fromarray(np.dstack([col,al*255]).astype(np.uint8)); H=im.height/1367
bb=lambda i:i.getchannel('A').point(lambda v:255*(v>90)).getbbox()
im.crop(bb(im)).save('app/logo.png')
c=im.crop((0,0,im.width,int(828*H))); 
rest=im.crop((int(400*H),0,int(760*H),int(862*H))); m=Image.new('RGBA',(im.width,int(862*H))); m.paste(c,(0,0)); m.paste(rest,(int(400*H),0)); m=m.crop(bb(m))
Z=1024; ic=Image.new('RGBA',(Z,Z)); ImageDraw.Draw(ic).rounded_rectangle((8,8,Z-8,Z-8),190,fill='white',outline=(222,222,220),width=10)
k=820/max(m.size); m=m.resize((int(m.width*k),int(m.height*k)),Image.LANCZOS); ic.alpha_composite(m,((Z-m.width)//2,(Z-m.height)//2))
ic.save('app/icon.png'); ic.save('icon.ico',sizes=[(x,x) for x in(16,24,32,48,64,128,256)])
