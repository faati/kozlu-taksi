import json,math,random,base64,collections
import numpy as np
from shapely.geometry import LineString,Polygon,Point,box,MultiPolygon
from shapely.ops import unary_union,split,linemerge
from shapely.strtree import STRtree
from shapely import prepared, contains_xy, distance, points
from scipy.ndimage import map_coordinates,gaussian_filter
random.seed(67)
d=json.load(open('osm.json'))['elements'];d2=json.load(open('geo/osm2_maps.mail.ru.json'))['elements']
KX,KZ=111320*math.cos(math.radians(41.4375)),111130
P=lambda lat,lon:((lon-31.7485)*KX,-(lat-41.4375)*KZ)
from dem import t as GL_,glo
from scipy.ndimage import grey_opening
import pickle,sys
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
GO=.5*GL_+.5*grey_opening(GL_,(3,3));GO=gaussian_filter(np.minimum(GO,GL_),.6)
def elev(x,z):
  lon=np.asarray(x)/KX+31.7485;lat=41.4375-np.asarray(z)/KZ
  return map_coordinates(GO,[(42-lat)*3600-1900,(lon-31)*3600-2550],order=1,mode='nearest')
BX,BZ=2060,1640
# --- land
W=box(-2600,-2200,2600,2200)
coast=[LineString([P(p['lat'],p['lon']) for p in e['geometry']]) for e in d if e.get('tags',{}).get('natural')=='coastline']
m=linemerge(coast) if len(coast)>1 else coast[0]
print('coast',m.geom_type,[ (round(g.coords[0][0]),round(g.coords[0][1]),round(g.coords[-1][0]),round(g.coords[-1][1])) for g in getattr(m,'geoms',[m])])
m=LineString([(900,-2600)]+list(m.coords)+[(-3400,1650)])
polys=list(split(W,max(getattr(m,'geoms',[m]),key=lambda g:g.length)).geoms)
land=max(polys,key=lambda p:p.contains(Point(1500,1500)))
print('polys',[round(p.area/1e6,2) for p in polys])
beach=unary_union([Polygon([P(p['lat'],p['lon']) for p in e['geometry']]).buffer(0) for e in d if e.get('tags',{}).get('natural')=='beach' and len(e['geometry'])>3])
# --- roads
HW=dict(trunk=5,trunk_link=3.8,secondary=5.4,tertiary=5.2,residential=3.9,living_street=3.5,unclassified=3.9,service=3.3)
CL=dict(trunk=0,trunk_link=1,secondary=2,tertiary=2,residential=3,living_street=4,unclassified=3,service=5)
pos={};adj=collections.defaultdict(dict)
for e in d:
  t=e.get('tags',{});h=t.get('highway')
  if h not in HW or t.get('tunnel')=='yes' or t.get('access') in('private','no'):continue
  ow=1 if t.get('oneway')=='yes' or (h=='trunk' and t.get('oneway')!='no') else 0
  at=(h,ow,t.get('name',''),1 if t.get('bridge') else 0)
  ns=[]
  for n,p in zip(e['nodes'],e['geometry']):
    q=P(p['lat'],p['lon'])
    ok=abs(q[0])<BX and abs(q[1])<BZ
    ns.append(n if ok else None)
    if ok:pos[n]=q
  for a,b in zip(ns,ns[1:]):
    if a and b and a!=b and b not in adj[a]:
      adj[a][b]=(at,1);adj[b][a]=(at,-1)
seen=set();best=[]
for s in list(adj):
  if s in seen:continue
  st=[s];c=[];seen.add(s)
  while st:
    u=st.pop();c.append(u)
    for v in adj[u]:
      if v not in seen:seen.add(v);st.append(v)
  if len(c)>len(best):best=c
print('nodes',len(adj),'main comp',len(best))
S=set(best);adj={u:dict(adj[u]) for u in S}
# prune short stubs
for _ in range(3):
  for u in list(adj):
    if u in adj and len(adj[u])==1:
      v=next(iter(adj[u]))
      if math.dist(pos[u],pos[v])<14 and len(adj[v])>2: del adj[v][u];del adj[u]
def isj(u):
  if len(adj[u])!=2:return True
  a,b=adj[u].values();return a[0][:3]!=b[0][:3] or a[1]==b[1]and a[0][1]==1
J={u for u in adj if isj(u)}
edges=[];used=set()
for u in list(J):
  for v in adj[u]:
    if (u,v) in used:continue
    ch=[u,v];used|={(u,v),(v,u)};at,dr=adj[u][v]
    while ch[-1] not in J:
      n=[w for w in adj[ch[-1]] if w!=ch[-2]][0];used|={(ch[-1],n),(n,ch[-1])};ch.append(n)
    if dr<0:ch.reverse()
    edges.append((at,ch))
# resample
G=[];nid={}
def N(u):
  if u not in nid:nid[u]=len(nid)
  return nid[u]
allp=[];ptadj=[];E=[]
junc={}
def addp(q):allp.append(q);ptadj.append([]);return len(allp)-1
for at,ch in edges:
  L=LineString([pos[c] for c in ch])
  if L.length<1:continue
  L=L.simplify(.7);cs=list(L.coords)
  if len(cs)>2 : # chaikin corner softening once
    o=[cs[0]]
    for a,b in zip(cs,cs[1:]):
      l=math.dist(a,b);k=min(.3,8/max(l,1e-6))
      o+=[(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k),(b[0]+(a[0]-b[0])*k,b[1]+(a[1]-b[1])*k)]
    o.append(cs[-1]);cs=o
    L=LineString(cs).simplify(.25);cs=list(L.coords)
  o=[cs[0]]
  for a,b in zip(cs,cs[1:]):
    l=math.dist(a,b);n=max(1,round(l/14))
    o+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(1,n+1)]
  ids=[]
  for i,q in enumerate(o):
    if i in(0,len(o)-1):
      u=ch[0] if i==0 else ch[-1]
      if u not in junc:junc[u]=addp(q)
      ids.append(junc[u])
    else:ids.append(addp(q))
  for a,b in zip(ids,ids[1:]):ptadj[a].append(b);ptadj[b].append(a)
  E.append((at,ids))

xy=np.array(allp);N_=len(xy)
# --- dere
RV=[(-505,-75),(-475,-10),(-445,45),(-413,88),(-376,130),(-351,164),(-326,195),(-286,212),(-212,214),(-125,214),(-75,221),(-37,242),(-12,274),(16,311),(37,349),(66,386),(97,418),(141,439),(203,455),(250,470),(306,493),(419,524),(492,541),(548,553)]
st=max((e for e in d2 if e.get('tags',{}).get('waterway')=='stream'and 'geometry'in e and len(e['geometry'])>30),key=lambda e:0 if e['tags'].get('name') else len(e['geometry']))
pts=[P(p['lat'],p['lon']) for p in st['geometry']];pts.sort(key=lambda p:p[0]) if abs(pts[0][0]-pts[-1][0])<100 else None
if pts[0][0]>pts[-1][0]:pts.reverse()
RV+=[p for p in pts if 590<p[0]<2230]
RL=LineString(RV);S_=np.arange(0,RL.length,10.);RP_=np.array([RL.interpolate(s).coords[0] for s in S_])
RP_=np.c_[gaussian_filter(RP_[:,0],1.2,mode='nearest'),gaussian_filter(RP_[:,1],1.2,mode='nearest')]
rw=np.interp(RP_[:,0],[-480,-410,-340,-100,60,480,560,640,2300],[50,42,29,29,24,23,22,14,12])
low=np.minimum.reduce([elev(RP_[:,0]+dx,RP_[:,1]+dz) for dx in(-25,0,25) for dz in(-25,0,25)])
rl=np.maximum.accumulate(np.maximum(0,gaussian_filter(np.minimum.accumulate((low-2.6)[::-1])[::-1],6)));rl[RP_[:,0]<120]=0
RL=LineString(RP_);print('dere',round(RL.length),'su kotu',[(round(x),round(l,1)) for x,l in zip(RP_[::30,0],rl[::30])])
# --- yol kotlari: en kucuk kareler
cls=np.full(N_,9);ow=np.zeros(N_,int);eid=np.full(N_,-1);isj_=np.zeros(N_,bool)
for k,(at,ids) in enumerate(E):
  for i in ids:cls[i]=min(cls[i],CL[at[0]])
  for i in ids[1:-1]:eid[i]=k
for i in junc.values():isj_[i]=1
dem=elev(xy[:,0],xy[:,1]);lines=[LineString(xy[i]) for _,i in E];tr=STRtree(lines);cross=[]
for i,l in enumerate(lines):
  for j in tr.query(l,predicate='crosses'):
    if j>i:
      g=l.intersection(lines[j])
      for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Point':cross.append((i,j,p.x,p.y))
def onl(k,x,z):
  l=lines[k];s=l.project(Point(x,z));ids=E[k][1];c=0
  for a,b in zip(ids,ids[1:]):
    n=math.dist(xy[a],xy[b])
    if c+n>=s-1e-6:return a,b,min(1,max(0,(s-c)/n)),l.distance(Point(x,z)),(xy[b]-xy[a])/n
    c+=n
  return ids[-2],ids[-1],1.,l.distance(Point(x,z)),(xy[ids[-1]]-xy[ids[-2]])/n
OV=[]
for i,j,x,z in cross:
  if CL[E[j][0][0]]==0:i,j=j,i
  if CL[E[i][0][0]]==0 and CL[E[j][0][0]]>1:OV.append((i,j,x,z))
print('kesisme',len(cross),'ust gecit',[(round(o[2]),round(o[3])) for o in OV])
ties=[]
for i in range(N_):
  k=eid[i]
  if k<0:continue
  at=E[k][0];q=Point(xy[i]);nb=ptadj[i];di=xy[nb[-1]]-xy[nb[0]];di/=np.linalg.norm(di)+1e-9
  for j in tr.query(q.buffer(34)):
    if j==k:continue
    a,b,t,ds,dj=onl(j,*xy[i]);bt=E[j][0]
    if ds<2 or abs(di@dj)<.9:continue
    pair=at[1] and bt[1] and CL[at[0]]==0 and CL[bt[0]]==0
    lim=32 if pair else HW[at[0]]+HW[bt[0]]+5
    if ds<lim:ties.append((i,a,b,t,40. if pair else 5.))
print('esitlenen nokta',len(ties))
wd=np.select([cls==0,cls<=2,cls<=4],[.012,.03,.06],.08);tgt=np.maximum(dem,2.6)
rd=np.array([RL.distance(Point(p)) for p in xy]);ri=np.array([np.argmin(((RP_-p)**2).sum(1)) if D<60 else -1 for p,D in zip(xy,rd)])
near=(ri>=0)&(rd<rw[ri]/2+22);mnh=np.where(near,rl[ri]+2.7,2.5)
for i,j,x,z in OV:
  dd=np.hypot(xy[:,0]-x,xy[:,1]-z);wd=np.where((cls==0)&(dd<190),wd*.02,wd);under=(cls>1)&(dd<60);wd[under]=.5
rows=[];
def eq(ix,co,rhs,w):rows.append((ix,co,rhs,w))
sec=[]
for i,a in enumerate(ptadj):
  if len(a)<2:
    if a:sec.append((i,a[0],None))
    continue
  used=set()
  for u in range(len(a)):
    for v in range(u+1,len(a)):
      p,q=xy[a[u]]-xy[i],xy[a[v]]-xy[i];c=-(p@q)/(np.linalg.norm(p)*np.linalg.norm(q)+1e-9)
      if c>.6:sec.append((i,a[u],a[v]))
gmax=np.select([cls==0,cls<=2,cls<=4],[.075,.13,.19],.19);pen={};lowp={}
for it in range(26):
  I=[];J=[];V=[];B_=[];n=0
  def add(ix,co,r,w):
    global n
    for a,c in zip(ix,co):I.append(n);J.append(a);V.append(c*w)
    B_.append(r*w);n+=1
  for i in range(N_):add([i],[1],tgt[i],wd[i]**.5)
  for i,a,b in sec:
    if b is None:continue
    la,lb=math.dist(xy[i],xy[a]),math.dist(xy[i],xy[b]);lam=(9 if cls[i]==0 else 5 if cls[i]<=2 else 3.2);add([a,i,b],[1/la,-1/la-1/lb,1/lb],0,lam)
  for i,a,b,t,w in ties:add([i,a,b],[1,-(1-t),-t],0,w**.5)
  for i,j,x,z in OV:
    a,b,t,_,_=onl(i,x,z);c,e_,u,_,_=onl(j,x,z);add([a,b,c,e_],[1-t,t,-(1-u),-u],5.9,8)
  for (i,j),(s_,w) in pen.items():add([j,i],[1,-1],s_,w)
  for i,w in lowp.items():add([i],[1],mnh[i],w)
  M=coo_matrix((V,(I,J)),shape=(n,N_)).tocsr();h=spsolve((M.T@M).tocsc(),M.T@np.array(B_))
  bad=0
  for i,a in enumerate(ptadj):
    for j in a:
      if j<i:continue
      l=math.dist(xy[i],xy[j]);g=min(gmax[i],gmax[j]) if cls[i]==cls[j] else max(gmax[i],gmax[j]);dh=h[j]-h[i]
      if abs(dh)>g*l*1.03 or (i,j) in pen:
        if abs(dh)>g*l*1.03:bad+=1
        w=pen.get((i,j),(0,.35))[1]
        if abs(dh)>g*l*.97:pen[i,j]=(math.copysign(g*l*.95,dh),min(9,w*1.6))
        elif abs(dh)<g*l*.7:pen.pop((i,j),None)
  lo=0
  for i in range(N_):
    if h[i]<mnh[i]-.05:lowp[i]=min(6,lowp.get(i,.5)*1.8);lo+=1
  if it%5==0 or it==25:print(it,'egim asan',bad,'alcak',lo,end=' | ')
print()
h=np.maximum(h,mnh-.3)
# esitleme artiklari
res=[abs(h[i]-(1-t)*h[a]-t*h[b]) for i,a,b,t,w in ties if w>30];print('gidis-gelis kot farki p50/p95/max',np.round(np.percentile(res,[50,95,100]),2))
gr=[abs(h[i]-h[j])/max(1,math.dist(xy[i],xy[j])) for i,a in enumerate(ptadj) for j in a];print('egim p50/95/max',np.round(np.percentile(gr,[50,95,99.5,100]),3),'h',h.min(),h.max(),'dem sapma p50/95',np.round(np.percentile(np.abs(h-dem),[50,95]),1),'km',round(sum(l.length for l in lines)/1000,1))
for i,j,x,z in OV:
  a,b,t,_,_=onl(i,x,z);c,e_,u,_,_=onl(j,x,z);print('ust gecit acikligi',round(((1-t)*h[a]+t*h[b])-((1-u)*h[c]+u*h[e_]),2))
br=[]
for i,j,x,z in OV:s=lines[i].project(Point(x,z));br.append([i,round(max(0,s-21)),round(min(lines[i].length,s+21))])
np.save('geo/roads.npy',np.c_[xy,h,dem,cls]);pickle.dump((E,xy,h,lines,junc,names if 0 else None,land,beach,RP_,rw,rl,br),open('geo/net.pkl','wb'))

# ================= binalar
random.seed(67)
SWK=1.5
RUa=unary_union([l.buffer(HW[E[i][0][0]]+(SWK if CL[E[i][0][0]]<5 else .2)+.25) for i,l in enumerate(lines)])
river=unary_union([LineString(RP_[i:i+2]).buffer(rw[i]/2+1.5,cap_style=1) for i in range(len(RP_)-1)])
blk=RUa.union(river);BP=prepared.prep(blk)
from shapely import affinity
tags={}
osmb=[]
for e in d2+d:
  t=e.get('tags',{})
  if 'building' in t and len(e.get('geometry',[]))>3:
    q=Polygon([P(p['lat'],p['lon']) for p in e['geometry']]).buffer(0)
    if not q.is_empty:osmb.append((q.centroid,t))
ot=STRtree([c for c,_ in osmb])
raw=pickle.load(open('geo/bld.pkl','rb'))
# elle cizilen carsi/sahil binalari: (cati kosesi piksel, olcek) -> dunya ; kat ; cati
W1=lambda *p:[(-680+x*.28125,60+y*.28125) for x,y in p];W7=lambda *p:[(-650+x*.4375,-420+y*.4375) for x,y in p];W2=lambda *p:[(-250+x*.3125,180+y*.3125) for x,y in p]
MAN=[(W1((490,880),(545,755),(600,757),(652,790),(690,762),(725,770),(622,985)),5,1,'Kaymakamlık'),(W1((262,780),(300,725),(440,738),(455,800),(400,862),(322,832)),4,1,''),(W1((745,832),(765,762),(822,768),(792,845)),4,2,''),(W1((697,870),(712,830),(772,850),(735,905)),4,2,''),(W1((1060,965),(1130,890),(1182,935),(1130,1042)),4,1,''),(W1((1335,968),(1355,955),(1445,1010),(1400,1040)),2,2,''),
 (W7((735,1130),(835,1187),(822,1222),(752,1200),(725,1155)),13,3,''),(W7((835,1085),(880,1035),(912,1042),(858,1145),(820,1143)),13,3,''),(W7((935,1040),(890,1010),(960,985),(1002,980),(1002,1012)),12,3,''),(W7((985,975),(1112,895),(1137,945),(1008,1005)),11,1,''),(W7((1240,820),(1300,770),(1362,800),(1285,866)),6,2,''),
 (W2((800,655),(885,655),(885,720),(862,765),(1000,875),(1100,900),(1142,945),(1105,992),(1010,935),(870,840),(812,760)),3,4,''),]
MP=[Polygon(p).buffer(0) for p,*_ in MAN]
B=[]
def lev(p,m,k,t):
  a=p.area;c=p.centroid;q=random.random()
  if m.get('fl'):return int(m['fl'])
  try:return int(float(t['building:levels']))
  except:pass
  ty=t.get('building')
  if ty in('mosque','industrial','house','roof','garage','garages'):return dict(mosque=2,industrial=2,house=2,roof=1,garage=1,garages=1)[ty]
  if ty in('school','university'):return 4
  if ty=='dormitory':return 6
  dm=math.hypot(c.x+300,c.y-370)
  if a<34:return 1
  if dm<330:return random.choice([4,5,5,6]) if a>150 else random.choice([3,4,4,5]) if a>75 else random.choice([2,3,3])
  if c.x<-820 and 330<c.y<1150:return random.choice([5,5,5,4,6]) if a>115 else random.choice([3,4,2])
  if c.x>450 and c.y<-900:return random.choice([4,5,5,6]) if a>150 else random.choice([3,4,3,2])
  if a>230:return random.choice([4,5,5,6])
  if a>130:return random.choice([3,4,4,5])
  if a>75:return random.choice([2,3,3,3])
  return random.choice([1,2,2])
cand=[]
for p,(_,lv,k,n) in zip(MP,MAN):
  s_=min(lv*1.45,16);cand.append((affinity.translate(p,-s_*.8,-s_*.62) if lv>5 else affinity.translate(p,-lv*.9,-lv*.5),dict(src='H',fl=lv,k=k,c=(150,140,130),nm=n)))
for p,m in raw:
  c=p.centroid
  if m['src'][0]=='M' and 600<c.x<890 and 585<c.y<645:continue
  if m['src'][0]!='O' and -180<c.x<-45 and -230<c.y<-160:continue
  if m['src'][0]!='O' and any(q.intersection(p).area>.25*p.area for q in MP):continue
  cand.append((p,m))
OVR=[(30,-262,1,2,5),(15,-250,1,2,5),(-610,215,1,2,2),(-525,165,5,0,4),(-480,225,4,0,1),(-650,120,1,2,5),(-420,230,2,0,5),(-335,325,3,0,1),(-560,215,1,2,2),(-600,190,1,2,2)]
rank={'H':0,'O':1,'M':2,'S':3};cand.sort(key=lambda c:(rank[c[1]['src'][0]],-c[0].area))
grid=collections.defaultdict(list)
def cells(p):
  a,b,c,e_=p.bounds;return [(i,j) for i in range(int(a//40),int(c//40)+1) for j in range(int(b//40),int(e_//40)+1)]
st_=collections.Counter();LP=prepared.prep(land.buffer(-2))
for p,m in cand:
  t={}
  if m['src'][0]=='O':
    for j in ot.query(p.centroid.buffer(4)):
      if osmb[j][0].distance(p.centroid)<4:t=osmb[j][1];break
  k=m['k'];p=p.simplify(.6)
  a0=p.area;c=p.centroid
  if abs(c.x)>BX+60 or abs(c.y)>BZ+40 or not LP.contains(c):st_['disari']+=1;continue
  q=p
  if BP.intersects(p):
    best=None
    for r in(0,1.5,3,4.5,6):
      for an in range(0,360,30) if r else(0,):
        w=affinity.translate(p,r*math.cos(math.radians(an)),r*math.sin(math.radians(an)))
        if not BP.intersects(w):best=w;break
        o=w.difference(blk);o=max(getattr(o,'geoms',[o]),key=lambda g:g.area) if not o.is_empty else None
        if o is not None and (best is None or o.area-r*3>best_s):best=o;best_s=o.area-r*3
      else:continue
      break
    q=best
    if q is None or q.is_empty or q.area<.45*a0:st_['yolda']+=1;continue
  q=q.simplify(.7)
  for g in {id(o):o for cc in cells(q) for o in grid.get(cc,())}.values():
    if q.intersects(g):
      ia=q.intersection(g).area
      if ia>.45*q.area:q=None;break
      if ia>.5:
        q=q.difference(g.buffer(.15,join_style=2));q=max(getattr(q,'geoms',[q]),key=lambda z:z.area)
        if q.is_empty:q=None;break
  if q is None or q.geom_type!='Polygon':st_['ust uste']+=1;continue
  o=q.buffer(-1.2,join_style=2).buffer(1.2,join_style=2)
  if o.is_empty:st_['ince']+=1;continue
  q=max(getattr(o,'geoms',[o]),key=lambda z:z.area).simplify(.5)
  if q.area<18:st_['kucuk']+=1;continue
  R_=q.minimum_rotated_rectangle
  if q.area>.84*R_.area:
    f=affinity.scale(R_,(q.area/R_.area)**.5,(q.area/R_.area)**.5)
    if not BP.intersects(f):q=f
  if q.interiors:q=Polygon(q.exterior)
  lv=lev(q,m,k,t);b=t.get('building','');nm=(m.get('nm') or '')+' '+t.get('name','')
  ty={'mosque':1,'industrial':2,'school':3,'university':3,'roof':4}.get(b,0)
  if 'Cami' in nm or t.get('amenity')=='place_of_worship':ty=1;lv=2
  if 'Okul' in nm or 'Lise' in nm:ty=3;lv=max(lv,4)
  if ty==0 and((k in(2,5) and q.area>240 and lv<7 and m['src'][0]!='H') or(100<c.x<1750 and 395<c.y<600 and q.area>120)or (260<c.x<560 and 400<c.y<540)):ty=2;lv=min(lv,2) if q.area<900 else 2
  if ty==2 and k==1 and random.random()<.6:k=5
  cd=land.boundary.distance(c)
  L_=float(np.mean(m['c']));rs_=random.random()
  if k==1 and ty in(0,3) and not(L_>128 and m['c'][0]<m['c'][2]*1.2) and q.area<420 and rs_<(.88 if q.area<220 else .7) and m['src'][0]!='H':k=0;m=dict(m,c=random.choice([(150,105,80),(165,110,80),(140,105,85),(175,115,80)]))
  if cd<115 and c.y<330 and not t.get('building:levels') and m['src'][0]!='H':lv=min(lv,1 if q.area<500 else 2)
  for (ox,oz,ol,oty,ok) in OVR:
    if p.contains(Point(ox,oz)):lv,ty,k=ol,oty,ok
  col=np.array(m['c'],float);sh=int(np.clip((col[0]/max(col[2],1)-1.15)/.22,0,3))
  B.append((q,lv,ty,k,sh,m['src'][0]))
  for cc in cells(q):grid[cc].append(q)
print('bina',len(B),collections.Counter(b[5] for b in B),'elenen',dict(st_),'kat',sorted(collections.Counter(b[1] for b in B).items()))
# ================= arazi
xs=np.arange(-2240,2241,20);zs=np.arange(-1820,1821,20);X,Z=np.meshgrid(xs,zs)
landR=land.union(LineString(RP_).buffer(46)) if 0 else land.union(unary_union([LineString(RP_[i:i+2]).buffer(rw[i]/2+12) for i in range(3,len(RP_)-1) if RP_[i][0]>-440]))
H=elev(X,Z)
# deniz icindeki ince yapilar (mendirek) JS'te cizilir -> ana karayi ac/kapa ile bul
core=max(getattr(landR.buffer(-17).buffer(17),'geoms',[landR]),key=lambda g:g.area)
inl=contains_xy(core,X,Z);sd=distance(points(X.ravel(),Z.ravel()),core.boundary.intersection(box(-2590,-2190,2590,2190))).reshape(X.shape)
H=np.where(inl,np.maximum(H,np.minimum(.5+sd*.09,3)),-np.minimum(sd*.14+.8,9))
bm=contains_xy(beach.buffer(8),X,Z);H=np.where(bm&inl,np.minimum(H,.3+sd*.035),H)
hb=base64.b64encode(np.round(H*20).astype('<i2').tobytes()).decode()
cls_=np.load('geo/cls.npy');T8x=np.arange(561)*8-2240;T8z=np.arange(456)*8-1820;XX,ZZ=np.meshgrid(T8x,T8z)
tr_=cls_&3;gr_=cls_>>2
ed=(np.abs(XX)>2085)|(np.abs(ZZ)>1685)
nz=gaussian_filter(np.random.default_rng(3).random(XX.shape),4);nz=(nz-nz.min())/(nz.max()-nz.min())
tr_=np.where(ed,np.digitize(nz,[.35,.5,.62]),tr_);gr_=np.where(ed,0,gr_)
gr_=np.where(contains_xy(beach.buffer(4),XX,ZZ),3,gr_);tr_=np.where(gr_==3,0,tr_)
for e in d2:
  t=e.get('tags',{})
  if e['type']=='way' and (t.get('natural')=='wood' or t.get('landuse')=='forest') and len(e['geometry'])>3:
    w=contains_xy(Polygon([P(p['lat'],p['lon']) for p in e['geometry']]).buffer(0),XX,ZZ);tr_=np.where(w,np.maximum(tr_,2),tr_)
cx_=np.hypot((XX+290)/1.25,ZZ-330);bd=np.zeros(XX.shape)
for b in B:
  c=b[0].centroid;i,j=int(round((c.x+2240)/8)),int(round((c.y+1820)/8))
  if 0<=i<561 and 0<=j<456:bd[j,i]+=b[0].area
bd=gaussian_filter(bd,2.6)/64
gz_,gx_=np.gradient(elev(XX,ZZ),8);slp=gaussian_filter(np.hypot(gx_,gz_),1);urb=(cx_<330)&(tr_<2)&(bd>.10)|(bd>.30)&(tr_<2);urb=urb&(slp<.20);gr_=np.where((slp>.24)&(gr_==2),0,gr_);tr_=np.where((slp>.3)&(tr_==0)&(gr_!=3)&(nz>.42),1,tr_);gr_=np.where(urb&(gr_!=3),2,gr_);tr_=np.where(urb,np.minimum(tr_,0),tr_)
dirt=(bd>.17)&(tr_<2)&(gr_==0)&(nz>.5);gr_=np.where(dirt,1,gr_)
cb=(tr_|(gr_<<2)).astype(np.uint8).ravel();cb=np.append(cb,0) if len(cb)%2 else cb
cb=base64.b64encode((cb[::2]|(cb[1::2]<<4)).astype(np.uint8).tobytes()).decode()
# ================= alanlar, patikalar, raylar
r1=lambda v:round(float(v)*10)
flatc=lambda cs:[round(v) if 0 else r1(v) for c in cs for v in c]
area=[];path=[];rail=[]
for e in d2:
  if e['type']!='way' or len(e.get('geometry',[]))<2:continue
  t=e.get('tags',{});c=[P(p['lat'],p['lon']) for p in e['geometry']];L=LineString(c)
  if abs(L.centroid.x)>BX-20 or abs(L.centroid.y)>BZ-20:continue
  k={'park':0,'garden':0,'pitch':1,'stadium':3,'playground':4,'swimming_pool':6}.get(t.get('leisure'));
  if t.get('landuse')in('grass','meadow'):k=0
  if t.get('amenity')=='parking':k=2
  if t.get('landuse')=='cemetery':k=5
  if k is not None and c[0]==c[-1] and len(c)>3:
    g=Polygon(c).buffer(0).difference(RUa).difference(river)
    for q in getattr(g,'geoms',[g]):
      if q.geom_type=='Polygon' and q.area>40:
        q=Polygon(q.exterior).simplify(.6);cc=list(q.exterior.coords)[:-1]
        if not q.exterior.is_ccw:cc.reverse()
        area.append([k,{'tennis':1,'basketball':2,'soccer':3,'football':3,'volleyball':4}.get(t.get('sport'),0)]+flatc(cc))
  hw_=t.get('highway')
  if hw_ in('footway','path','steps','pedestrian','track') and t.get('tunnel')!='yes':
    if c[0]==c[-1] and hw_=='pedestrian':continue
    path.append([1 if hw_=='steps' else 2 if t.get('bridge') else 3 if hw_ in('path','track') else 0]+flatc(L.simplify(.5).coords))
  if t.get('railway') in('rail','narrow_gauge') and t.get('tunnel')not in('yes',):rail.append([0 if t['railway']=='rail' else 1]+flatc(L.simplify(.4).coords))
print('alan',collections.Counter(a[0] for a in area),'patika',len(path),'ray',len(rail))
# ================= yerler
poi=[]
for e in d:
  t=e.get('tags',{});n=t.get('name');k=next((f for f in('amenity','shop','leisure','tourism','place','man_made','landuse') if f in t),None)
  if n in('Kozlu Kaymakamlığı','Pazar Alanı','Kozlu Halk Plajı','Black Diamond'):k=k or 'name';t.setdefault(k,'x')
  if not n or not k:continue
  if 'geometry' in e:g=e['geometry'];la=sum(p['lat'] for p in g)/len(g);lo=sum(p['lon'] for p in g)/len(g)
  elif 'lat' in e:la,lo=e['lat'],e['lon']
  else:continue
  x,z=P(la,lo)
  if abs(x)<BX and abs(z)<BZ:poi.append([n.strip(),k+'='+t[k],round(x),round(z)])
from shapely import wkt
SHOP={'cafe','grocery_store','restaurant','turkish_restaurant','furniture_store','coffee_shop','fast_food_restaurant','hair_salon','convenience_store','bakery','hotel','mobile_phone_store','tea_room','steakhouse','seafood_restaurant','beauty_salon','dessert_shop','veterinarian','bar','pharmacy','bank','butcher_shop','clothing_store','jewelry_store','shoe_store','supermarket','gym','electronics','hardware_store','florist','travel_service','insurance_agency','barber','pizza_restaurant','doner_kebab','kebab_restaurant','real_estate_agent','real_estate_service','gas_station','shopping','retail','printing_service','photographer','auto_repair','automotive_repair','car_wash','lodging','stationery_store','optician','flowers_and_gifts_shop'}
seen={p[0].lower() for p in poi};shops=[];bad=('Zonguldak','Mahalle','Sitesi','Köyü','Evleri','http','KOZLU MERKEZ','Kiz ','Apart','AK Parti','Ak Parti','Chp','Partisi','Ülkü','Ulku','Ocaklari')
for x in json.load(open('geo/ov/p.json')):
  n=(x['nm'] or '').strip();
  if not n or x['cat'] not in SHOP or x['conf']<.45 or len(n)>30 or any(b in n for b in bad) or n.lower() in seen:continue
  g=wkt.loads(x['g']);a,b=P(g.y,g.x)
  if abs(a)<BX and abs(b)<BZ:seen.add(n.lower());shops.append([n,'shop='+x['cat'],round(a),round(b),x['conf']])
shops.sort(key=lambda s:-s[4]);poi+=[s[:4] for s in shops];print('yer',len(poi),'tabela adayi',len(shops),[s[0] for s in shops[:12]])
names=sorted({at[2] for at,_ in E});ni={n:i for i,n in enumerate(names)};order={};nodes=[]
for u,i in junc.items():order[i]=len(nodes);nodes.append([r1(xy[i][0]),r1(xy[i][1]),r1(h[i])])
Eo=[]
for at,ids in E:
  f=[]
  for i in ids[1:-1]:f+=[r1(xy[i][0]),r1(xy[i][1]),r1(h[i])]
  Eo.append([order[ids[0]],order[ids[-1]],CL[at[0]],at[1],ni[at[2]],f])
Bo=[]
for p,lv,ty,k,sh,_ in B:
  c=list(p.exterior.coords)[:-1]
  if not p.exterior.is_ccw:c.reverse()
  f=[lv,ty,k*4+sh];px=pz=0
  for x,z in c:x,z=r1(x),r1(z);f+=[x-px,z-pz];px,pz=x,z
  Bo.append(f)
bch=[[round(v) for p in g.simplify(3).exterior.coords for v in p] for g in getattr(beach,'geoms',[beach])]
cst=[flatc(g.simplify(.8).coords) for g in getattr(land.boundary.intersection(box(-900,-520,120,130)),'geoms',[])]
out=dict(names=names,nodes=nodes,edges=Eo,bld=Bo,poi=poi,beach=bch,hm=hb,cl=cb,riv=[[r1(a),r1(b),r1(w),r1(l)] for (a,b),w,l in zip(RP_[::2],rw[::2],rl[::2])],br=br,area=area,path=path,rail=rail)
s=json.dumps(out,ensure_ascii=False,separators=(',',':'),default=int);open('data.json','w').write(s);print('KB',round(len(s.encode())/1024),{k:round(len(json.dumps(v,default=int))/1024) for k,v in out.items()})
