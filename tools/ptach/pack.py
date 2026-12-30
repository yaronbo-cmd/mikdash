# The loading page's light pictures (src/teina.js), out of the renders of lay.py: python pack.py <prefix, e.g. /tmp/w/G> <0|1|2> <assets/ptach>
# Each picture is one light alone (white light, the page gives it its colour): c = (x/(1+x))^(1/2.2), alpha = what is not sky.
# map.webp: r = how near (30 / amot), g = height of the Heichal alone, b = height of the Ulam before it (opening 2: of the whole House), a = how near without the House.
import sys,os,numpy as np,OpenEXR,cv2
from PIL import Image
P,M,O=sys.argv[1]+sys.argv[2],int(sys.argv[2]),f'{sys.argv[3]}/{sys.argv[2]}';os.makedirs(O,exist_ok=True)
EYE=[(10,-112,108),(124,-153,122),(10,-95,125)][M]
def rd(n):
    ch=OpenEXR.File(f'{P}_{n}.exr').channels();k=next((k for k in ch if k.endswith('RGBA')),None)
    if k: return ch[k].pixels.astype(np.float32)
    return np.dstack([next(ch[k].pixels for k in ch if k==c or k.endswith('.'+c)) for c in'RGBA']).astype(np.float32)
def holes():   # (a sliver of a stone that fell out between two courses is a black hole in the side walls: painted over with the stone beside it)
    a=rd('sky')[...,:3].mean(2);x=rd('pos')[...,:3]-3000;c=(a/(1+a))**(1/2.2)*255;m=cv2.medianBlur(c.astype('uint8'),31)
    side=((abs(x[...,1]+34.9)<.25)&(x[...,0]<-98.2)|(abs(x[...,1]+50)<.4)&(x[...,0]<-76))&(x[...,2]>26)&(x[...,2]<112);n,l,st,_=cv2.connectedComponentsWithStats((side&(c<m*.72)).astype('uint8'))
    k=np.zeros(n,bool);k[1:]=(st[1:,4]<260)&(st[1:,4]>8);print('holes',[tuple(t) for t in st[k]]);g=(x[...,0]<-90)&(x[...,0]>-98.5)&(abs(x[...,1])>46)&(x[...,2]>95.35)&(x[...,2]<96.65);return cv2.dilate((k[l]|g).astype('uint8'),np.ones((5,5),'uint8'))
def sv(n,o,w,q):
    a=rd(n);h=round(w*a.shape[0]/a.shape[1]);a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA) if w<a.shape[1] else a;x=np.maximum(a[...,:3],0)/np.maximum(a[...,3:],.02);c=(x/(1+x))**(1/2.2);m=a[...,3]
    hole=(m<.02).astype('uint8');c8=(np.clip(c,0,1)*255).astype('uint8')   # (under the sky: the colour beside it, so that no dark line comes at the edge)
    if hole.mean()<.98: b=cv2.dilate(c8,np.ones((9,9),'uint8'));c8=np.where(hole[...,None]>0,b,c8)
    if n[-1]!='0': c8=cv2.inpaint(c8,cv2.resize(HO,(c8.shape[1],c8.shape[0]),interpolation=cv2.INTER_AREA|0).clip(0,1),4,cv2.INPAINT_TELEA)
    Image.fromarray(np.dstack([c8,(np.clip(m,0,1)*255).astype('uint8')])).save(f'{O}/{o}.webp','WEBP',quality=q,alpha_quality=60,method=6)
HO=holes();W=2240;S=W*2//3
for n,o,w,q in [[('fire0','fire0',S,68),('moon0','moon0',W//2,60),('fire1','fire1',S,70),('moon1','moon1',W//2,60),('fire','fire',W,76),('moon','moon',S,68),('sky','sky',S,72),('east','east',W,76)],
  [('fire','fire',S,72),('moon','moon',S,70),('sky','sky',W,74),('west','west',S,72)]+[(f'la{c}',f'la{i}',S,70) for i,c in enumerate('abcd')]+[('win','win',S,70)],
  [('fire0','fire0',S,68),('moon0','moon0',W//2,60),('fire','fire',W,76),('moon','moon',S,68),('sky','sky',S,72),('east','east',W,76)]][M]: sv(n,o,w,q)
p,p0,p1=rd('pos'),rd('pos0'),rd('pos1');X=lambda a:a[...,:3]-3000
def near(a): return np.where(a[...,3]>.5,np.clip(30/np.maximum(np.linalg.norm(X(a)-np.array(EYE),axis=2),30),0,1),0).astype(np.float32)
def hgt(a,b): x=X(a);z=x[...,2];return np.where((a[...,3]>.5)&(x[...,0]<-68)&(x[...,0]>-192)&(abs(x[...,1])<58)&(z>22.1)&((np.linalg.norm(x-X(b),axis=2)>.5)|(b[...,3]<.5)),np.clip((z-22)/104,.02,1),0).astype(np.float32)
wide=lambda G:np.where(G>0,G,cv2.dilate(G,np.ones((3,3),'uint8')))   # (its edge one step wider, so that the picture's soft edge goes with it)
g=wide(hgt(p1,p0)) if M==0 else np.zeros(p.shape[:2],np.float32);b=wide(hgt(p,p1 if M==0 else p0)) if M!=1 else g*0
soft=lambda D:cv2.GaussianBlur(cv2.morphologyEx(D,cv2.MORPH_CLOSE,np.ones((5,5),'uint8')),(0,0),2.5)
h,w=g.shape;s=(S,round(h*2/3));K=np.dstack([cv2.resize(soft(near(p)),s,interpolation=cv2.INTER_AREA),cv2.resize(g,s,interpolation=cv2.INTER_NEAREST),cv2.resize(b,s,interpolation=cv2.INTER_NEAREST),.5+.5*cv2.resize(near(p0),s,interpolation=cv2.INTER_AREA)])
Image.fromarray((np.clip(K,0,1)*255).astype('uint8')).save(f'{O}/map.webp','WEBP',lossless=True,exact=True,method=6)
# the builders: points of the wall, in the order in which it is laid, more where it has edges
rng=np.random.default_rng(7);N=2600;L=cv2.GaussianBlur(rd('sky')[...,:3].mean(2),(0,0),1.2);e=np.hypot(*np.gradient(L));w8=(.01+np.minimum(e,.08)).ravel()
def pick(G,n): v=w8*(G.ravel()>0);return rng.choice(v.size,n,replace=False,p=v/v.sum())
if M==0: i,j=pick(g,1100),pick(b,1500);o=np.concatenate([g.ravel()[i]*.48,.54+b.ravel()[j]*.5]);i=np.concatenate([i,j])
elif M==2: i=pick(b,N);o=b.ravel()[i]
else: i=rng.choice(w8.size,40);o=np.ones(40)
k=np.argsort(o+rng.normal(0,.008,len(o)));i,o=i[k],np.clip(o[k],0,1.05)
np.stack([(i%w)/w*65535,(i//w)/h*65535,o/1.05*65535],1).astype('<u2').tofile(f'{O}/bonim.bin')
print({f:os.path.getsize(f'{O}/{f}') for f in os.listdir(O)},(w,h),sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)))
