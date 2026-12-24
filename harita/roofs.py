# uydudan cati ayirma + ayak izi/cati kaymasi -> kat sayisi
import numpy as np,json,math,pickle
from PIL import Image
from scipy import ndimage as nd
from skimage.segmentation import watershed
from skimage.feature import peak_local_max
from shapely import wkt,affinity
from shapely.geometry import Polygon,MultiPoint
from skimage.draw import polygon as fillp
Image.MAX_IMAGE_PIXELS=None
KX,KZ=111320*math.cos(math.radians(41.4375)),111130
A=np.asarray(Image.open('geo/sat/m.jpg')).astype(np.float32)
r,g,b=[nd.gaussian_filter(A[...,i],.8) for i in range(3)];L=(r+g+b)/3
red=(r>g*1.17)&(r>b*1.22)&(L>48)
teal=(g-r>22)&(b-r>8)&(L>125);white=(L>188)&(abs(r-b)<26)
F=[]
for e in json.load(open('geo/ov/b.json')):
  G=wkt.loads(e['g'])
  for p in getattr(G,'geoms',[G]):
    q=Polygon([((a-31.7485)*KX,-(o-41.4375)*KZ) for a,o in p.exterior.coords]).buffer(0)
    if q.geom_type=='Polygon' and abs(q.centroid.x)<2090 and abs(q.centroid.y)<1690 and q.area>16:F.append((q,e))
RM=red.astype(np.float32)
def px(p,dx=0,dz=0):
  c=np.array(p.exterior.coords);return fillp((c[:,1]+dz+1700)*2,(c[:,0]+dx+2100)*2,RM.shape)
# genel kayma yonu
def score(ps,dx,dz):
  s=0
  for p in ps:
    a=px(p,dx,dz)
    if len(a[0]):s+=RM[a].mean()
  return s/len(ps)
O=[p for p,e in F if e['src'][0]=='O' and 60<p.area<600 and -1800<p.centroid.x<-1000 and 500<p.centroid.y<1100][::2]
M_=[p for p,e in F if e['src'][0]=='M' and 60<p.area<600][::12]
print(len(O),len(M_))
for n,S in(('OSM',O),('MS',M_)):
  R=[(score(S,x,z),x,z) for x in range(-6,17,2) for z in range(-6,17,2)];R.sort(reverse=True);print(n,[(round(a,2),b,c) for a,b,c in R[:5]],'0,0:',round(score(S,0,0),2))
np.savez_compressed('geo/masks.npz',red=red,teal=teal,white=white);pickle.dump([(p,dict(src=e['src'],fl=e['num_floors'],nm=e['nm'],cl=e['class'])) for p,e in F],open('geo/foot.pkl','wb'))
