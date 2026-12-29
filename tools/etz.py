import numpy as np, sys
from PIL import Image
from numpy.fft import fft2,ifft2,fftfreq
W,H=512,1024; r=np.random.default_rng(12)
def noise(su,sv):
    fu=fftfreq(W)[None,:]; fv=fftfreq(H)[:,None]
    n=np.real(ifft2(fft2(r.standard_normal((H,W)))*np.exp(-2*np.pi**2*((fu*su)**2+(fv*sv)**2)))); return n/n.std()
u=np.arange(W)[None,:]/W; v=np.arange(H)[:,None]/H
warp=.05*noise(60,260)+.012*noise(16,120)
knot=np.zeros((H,W)); kw=np.zeros((H,W))
for ku,kv,s in [(.3,.22,.03),(.78,.68,.024),(.55,.9,.018)]:
    du=(u-ku+.5)%1-.5; dv=((v-kv+.5)%1-.5)*2
    d=np.sqrt(du**2+(dv*.55)**2); kw+=.055*np.sign(du)*np.exp(-(np.abs(du)/ (s*3)))*np.exp(-(dv/.16)**2); knot+=np.exp(-(d/s)**2)
t=(u+warp-kw)*14; ph=t%1
ring=np.where(ph<.78,(ph/.78)**2.2,1-(ph-.78)/.22)      # soft early wood, hard dark late wood
fine=noise(1.1,45); fib=noise(.7,14); big=noise(90,200)
crack=np.clip((noise(1.6,70)-2.15)/.7,0,1)
h=-.35*ring+.16*fine+.08*fib-1.6*crack-.5*knot
val=.80-.26*ring+.06*fine+.035*fib+.06*big-.5*crack-.42*np.clip(knot,0,1)
c0=np.array([.33,.20,.105]); c1=np.array([.80,.595,.375])
val=np.clip(val,0,1)[...,None]; col=c0+(c1-c0)*val; col[...,0]*=1+.02*noise(50,200); col=np.clip(col,0,1)
gy=(np.roll(h,-1,0)-np.roll(h,1,0)); gx=(np.roll(h,-1,1)-np.roll(h,1,1)); k=.9
n=np.stack([-gx*k,gy*k,np.ones_like(h)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
o='/home/user/mikdash/assets/olam/'
Image.fromarray((col*255).astype('uint8')).save(o+'etz.webp',quality=80,method=6)
Image.fromarray(((n*.5+.5)*255).astype('uint8')).save(o+'etz-n.webp',quality=80,method=6)
