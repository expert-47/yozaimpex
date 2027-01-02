"""Cut the hero animation sprites from the green-screen artwork. Run from the repo root."""
import numpy as np
from PIL import Image, ImageDraw
A='scripts/campaign-assets/'
OUT='public/hero/'
K=1536/390
def key(n):
    rgb=np.asarray(Image.open(A+n+'.jpg').convert('RGB')).astype(np.float32)
    g=rgb[:,:,1]-np.maximum(rgb[:,:,0],rgb[:,:,2]); al=np.clip(1-(g-12)/46,0,1)
    rgb[:,:,1]-=np.maximum(g-7,0)*(1-al)
    return Image.fromarray(np.dstack((np.clip(rgb,0,255),al*255)).astype(np.uint8))
def mask(im,draw,invert=False):
    m=Image.new('L',im.size,255 if invert else 0); draw(ImageDraw.Draw(m),0 if invert else 255)
    o=im.copy(); a=np.minimum(np.asarray(o.getchannel('A')),np.asarray(m)); o.putalpha(Image.fromarray(a)); return o
def save(im,n): im=im.crop(im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox()); im.thumbnail((900,900)); im.save(OUT+n+'.webp',quality=86,method=6); print(n,im.size)
c=lambda x,y,r:lambda d,f:d.ellipse([(x-r)*K,(y-r)*K,(x+r)*K,(y+r)*K],fill=f)
g=key('gloves'); save(g,'gloves')
k=key('cricket'); save(k,'kit')
save(mask(k,lambda d,f:d.polygon([(x*K,y*K) for x,y in [(282,35),(299,40),(280,120),(279,143),(206,347),(166,343),(243,137),(254,132)]],fill=f)),'bat')
h=key('hockey'); save(mask(h,c(293,335,21),True),'stick'); save(mask(h,c(293,335,20)),'hball')
t=key('team-balls'); save(t,'balls'); save(mask(t,c(231,251,66)),'soccer'); save(mask(t,c(105,219,70)),'basket')
b=Image.new('RGBA',(300,300)); p=ImageDraw.Draw(b)
for r in range(145,0,-1):
    l=(146-r)/146; p.ellipse((150-r-(l*35),150-r-(l*35),150+r-(l*35),150+r-(l*35)),fill=(int(100+120*l),int(12+60*l),int(20+60*l),255))
for o in (0,14): p.arc((70+o,10,220+o,290),95,265,fill=(240,220,195),width=5)
b.save(OUT+'cball.webp',quality=90)
