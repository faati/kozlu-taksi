import numpy as np,math,pickle
from PIL import Image
from scipy import ndimage as nd
from skimage.segmentation import watershed
from skimage.feature import peak_local_max
from shapely import affinity
from shapely.geometry import Polygon,MultiPoint
from shapely.strtree import STRtree
from skimage.draw import polygon as fillp
Image.MAX_IMAGE_PIXELS=None
A=np.asarray(Image.open('geo/sat/m.jpg')).astype(np.float32)
Z=np.load('geo/masks.npz');red,teal,white=Z['red'],Z['teal'],Z['white']
F=pickle.load(open('geo/foot.pkl','rb'))
SH={'O':(5,1),'M':(1,6)}
# ayak izi -> yer cercevesi
base=[];roofp=[];meta=[]
sm=[nd.uniform_filter(A[...,i],3) for i in range(3)]
exg=(2*sm[1]-sm[0]-sm[2]);lum=sum(sm)/3
drop=0
gb=sm[1]/(sm[2]+1);gr_=sm[1]/(sm[0]+1);grn=((gb>1.34)&(gr_>1.06))|((gr_>1.3)&(gb>1.22)&(lum<62))
def idx(p):
  c=np.array(p.exterior.coords);return fillp((c[:,1]+1700)*2,(c[:,0]+2100)*2,red.shape)
def colr(a):
  if not len(a[0]):return 1,(120,110,100)
  R=red[a].mean();c=np.array([np.percentile(sm[i][a],70) for i in range(3)])
  if teal[a].mean()>.35:return 3,c
  if white[a].mean()>.4:return 2,c
  if R>.33:return (0 if c[0]>c[2]*1.36 or c[1]>c[2]*1.1 else 5),c   # kiremit / kirmizi sac
  return 1,c
for p,m in F:
  s=m['src'][0];dx,dz=SH[s];q=affinity.translate(p,dx,dz);a=idx(q)
  if s=='M' and len(a[0]) and red[a].mean()<.08 and (grn[a]).mean()>.72:drop+=1;continue
  base.append(affinity.translate(q,-4,-1) if s=='M' else p);roofp.append(q);k,c=colr(a);meta.append(dict(m,k=k,c=c))
print('ayak izi',len(base),'yesil uzerinde atilan',drop)
cov=np.zeros(red.shape,bool)
for q in roofp:cov[idx(q.buffer(1))]=1
def comps(mask,minA,split):
  m=nd.binary_opening(nd.binary_closing(mask,iterations=1),iterations=1);d=nd.distance_transform_edt(m)
  if split:
    pk=peak_local_max(nd.gaussian_filter(d,1.5),min_distance=11,labels=nd.label(m)[0],exclude_border=False);mk=np.zeros(m.shape,int);mk[tuple(pk.T)]=np.arange(1,len(pk)+1);lb=watershed(-d,mk,mask=m)
  else:lb,_=nd.label(m)
  for i,s in enumerate(nd.find_objects(lb),1):
    if s is None:continue
    w=lb[s]==i;n=w.sum()/4
    if n<minA:continue
    c=cov[s][w].mean();yy,xx=np.nonzero(w);yield n,c,MultiPoint(np.c_[(xx+s[1].start)/2-2100,(yy+s[0].start)/2-1700]).convex_hull
new=[]
for name,mask,mA in(('red',red,26),('teal',teal,90),('white',white,130)):
  k0=0
  for n,c,h in comps(mask,mA,name=='red'):
    if c>.3 or h.geom_type!='Polygon':continue
    r=h.minimum_rotated_rectangle;e=[math.dist(a,b) for a,b in zip(r.exterior.coords,r.exterior.coords[1:])]
    w,l=sorted(e[:2]);
    if w<4 or l/w>(6 if name=='red' else 7) or n/r.area<(.52 if name=='red' else .66):continue
    if name=='white' and (w<9):continue
    r=affinity.scale(r,1.08,1.08);k,col=colr(idx(r));k={'red':k if k in(0,5) else 0,'teal':3,'white':2}[name]
    new.append((r,dict(src='S',fl=None,nm=None,cl=None,k=k,c=col)));k0+=1
  print(name,k0)
for r,m in new:base.append(affinity.translate(r,-4,-1));meta.append(m)
pickle.dump(list(zip(base,meta)),open('geo/bld.pkl','wb'));print('toplam',len(base),{k:sum(m['k']==k for m in meta) for k in range(6)})
# --- zemin sinifi 8 m : agac yogunlugu(0-3) + zemin(0 yesil 1 toprak 2 kapli 3 kum/kaya)
NX,NZ=561,456;blk=16
def cell(a):
  o=np.zeros((NZ,NX),np.float32);k=nd.uniform_filter(a.astype(np.float32),blk);x=np.clip(((np.arange(NX)*8-2240+2100)*2).astype(int),0,8399);z=np.clip(((np.arange(NZ)*8-1820+1700)*2).astype(int),0,6799);return k[np.ix_(z,x)]
sd=np.sqrt(np.maximum(nd.uniform_filter(lum**2,7)-nd.uniform_filter(lum,7)**2,0))
bm=np.zeros(red.shape,bool)
for p in base:bm[idx(p.buffer(5))]=1
veg=(gr_>1.22)&(gb>1.2)&(lum<80)&~red
tree=cell(veg)*(1-.4*np.clip(cell(bm)*1.6,0,1));bare=cell((gb<1.27)&(lum>88)&~red);br=cell((sm[0]>sm[2]*1.12)&(gb<1.27)&(lum>88)&~red)
t=np.digitize(tree,[.3,.55,.78]);g=np.where(bare>.5,np.where(br>.35,1,2),0)
np.save('geo/cls.npy',(t|(g<<2)).astype(np.uint8));print('agac',np.bincount(t.ravel())/t.size,'zemin',np.bincount(g.ravel(),minlength=4)/g.size)
Image.fromarray(np.stack([np.where(g==0,40,np.where(g==1,170,150)),80+t*50,np.where(g==2,150,40)],-1).astype(np.uint8)).save('geo/sat/cls.png')
