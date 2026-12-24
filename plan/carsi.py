# Çarşı yerleşimi: cepheler yol eksenine göre; çıktı 1carsi.js içindeki bina listesi
import json,math,os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)));os.makedirs('cikti',exist_ok=True)
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import unary_union
D=json.load(open('temel.json',encoding='utf-8'));N=D['nodes'];ED=D['edges']
HWT=[5,3.8,5.3,3.9,3.5,3.3];SW=1.5
# --- yol düzeltmeleri: dar geçitler (c=5, trafiksiz), 369 gerçek yerine kaydırılır
ALLEY={386:2.3,381:2.0,377:2.3,369:2.2}
i=362;NX_,NZ_=N[i][0],N[i][1];N[i][0]=-1640;N[i][1]=3738
def pts(e):
    a,b=ED[e][0],ED[e][1];q=ED[e][5];return [(N[a][0]/10,N[a][1]/10)]+[(q[j]/10,q[j+1]/10) for j in range(0,len(q),3)]+[(N[b][0]/10,N[b][1]/10)]
ED[386][5]=[-2562,3520,round(N[ED[386][0]][2]*.67+N[ED[386][1]][2]*.33),-2642,3664,round(N[ED[386][0]][2]*.35+N[ED[386][1]][2]*.65)] if N[ED[386][0]][0]>N[ED[386][1]][0] else [-2642,3664,round(N[ED[386][1]][2]*.35+N[ED[386][0]][2]*.65),-2562,3520,round(N[ED[386][1]][2]*.67+N[ED[386][0]][2]*.33)]
h369=ED[369][5][2];ED[369][5]=[-1685,3920,ED[369][5][2],-1722,4070,ED[369][5][5]]
q=ED[387][5];ED[387][5]=[v for k in range(0,len(q),3) if q[k]<-1665 for v in q[k:k+3]] # J'den batıda kalan noktalar
for e in ALLEY:ED[e][2]=5
def name(n):
    if n not in D['names']:D['names'].append(n)
    return D['names'].index(n)
for n,es in {'Mithat Akif Caddesi':[405,403,399,397,387,379],'Cumhuriyet Caddesi':[181],'Atatürk Caddesi':[190,364],'Veysel Atasoy Caddesi':[183],'Fevzi Çakmak Caddesi':[385,380,376,368,362],'Dr. Halim Tanyeri Caddesi':[404],'Çakıl Caddesi':[363],'Dereboyu Sokak':[365]}.items():
    for e in es:
        if e<len(ED):ED[e][4]=name(n)
def chain(es):
    P=[]
    for e in es:
        p=pts(e)
        if P:
            if math.dist(P[-1],p[0])>.05:p=p[::-1]
            if math.dist(P[-1],p[0])>.05 and len(P)>1:P=P[::-1]
            if math.dist(P[-1],p[0])>.05:p=p[::-1]
            assert math.dist(P[-1],p[0])<.1,(e,P[-1],p[0],p[-1]);P+=p[1:]
        else:P=p
    return P
class St:
    def __init__(s,P):
        s.P=P;s.L=LineString(P)
    def f(s,t,o):
        # t: eksen boyu, o: sağa (+) sola (-) uzaklık; yön 3 m yumuşatılmış
        a=s.L.interpolate(max(0,t-3));b=s.L.interpolate(min(s.L.length,t+3));c=s.L.interpolate(t);l=math.hypot(b.x-a.x,b.y-a.y);dx,dz=(b.x-a.x)/l,(b.y-a.y)/l
        return (c.x-dz*o,c.y+dx*o),(dx,dz)
    def tx(s,x,o,ax=0):
        # cephe çizgisinde x (ax=1: z) verilen yerin t'si
        best=min((abs(s.f(k*.1,o)[0][ax]-x),k*.1) for k in range(int(s.L.length*10)+1));return best[1]
M=St(chain([405,403,399,397,387,379]) if False else [(-296,306),(-284,315),(-273,323),(-262,330),(-249,336),(-235,344),(-226,349),(-216,353.5),(-204,356),(-193,361),(-181,366),(-168,372),(-164,373.8),(-154,378.4),(-139,384),(-126,391),(-112,400)])
F=St([(-327,338),(-319,349),(-311,360),(-299,371),(-289,378),(-278,384),(-269,390),(-259,395.5),(-243,402),(-227,408),(-209,414),(-193,417),(-174,419.5),(-164,424),(-155,429)])
A1=St([(-112,400),(-125,411),(-138,422),(-148,428),(-155,429)])
A2=St([(-112,400),(-98,393),(-84,386),(-70,379),(-59,371),(-53,366),(-50,357),(-51,345)])
V=St([(-180,274.5),(-167,282),(-154,289),(-140,297),(-127,305),(-116,312),(-105,319),(-94,326),(-80,334),(-66,340),(-51,345)])
C=St([(-179.8,274),(-186,287.4),(-192,300.7),(-198,313.9),(-204,327),(-210,340),(-216,353.5)])
K=St([(-155,429),(-143,432),(-130,436),(-117,440),(-105,443),(-92,447),(-80,450)])
OUT=[]
O=5.95
def B(tag,st,x0,x1,dep,L,sty,o=O,ax=0,skew=None):
    t0,t1=st.tx(x0,o,ax),st.tx(x1,o,ax);p0,_=st.f(t0,o);p1,_=st.f(t1,o);dx,dz=p1[0]-p0[0],p1[1]-p0[1];l=math.hypot(dx,dz);dx/=l;dz/=l;s=1 if o>0 else -1
    if t1<t0:s=-s
    n=(-dz*s,dx*s)
    if skew:n=skew
    P=[p0,p1,(p1[0]+n[0]*dep,p1[1]+n[1]*dep),(p0[0]+n[0]*dep,p0[1]+n[1]*dep)];OUT.append([tag,P,L,sty]);return P
def G(tag,P,L,sty):OUT.append([tag,P,L,sty])
exec(open('carsi_plan.py',encoding='utf-8').read())
exec(open('sahil_plan.py',encoding='utf-8').read())
ALLEY.update(HWX)
NEAR=unary_union([Polygon(o[1]).buffer(0) for o in OUT]+[ZP for ZP in [Polygon(ZONEP)]])
# ---- denetim
KEEP=set(globals().get('KEEPB',[]));from lst import blds
ZONE=Polygon(ZONEP);dele=[];polys=[]
for k,l,t,r,p in blds():
    P=Polygon(p).buffer(0);c=(sum(a for a,b in p)/len(p),sum(b for a,b in p)/len(p))
    if k in KEEP or t==1:polys.append((f'd{k}',P));continue
    hit=[o[0] for o in OUT if Polygon(o[1]).buffer(0).intersection(P).area>1.5]
    if ZONE.contains(Point(c)) or hit:dele.append([round(c[0],1),round(c[1],1),k,hit])
    elif P.distance(NEAR)<12:polys.append((f'd{k}',P))
print('silinen',len(dele),[d[2] for d in dele])
roads=[]
for i,e in enumerate(ED):
    L=LineString(pts(i))
    if L.distance(NEAR)<14 or L.distance(ZONE)<60:
        hw=ALLEY.get(i,HWT[e[2]]);roads.append((i,L.buffer(hw+(.15 if e[2]==5 else SW-.1))))
bad=0
for a,(tag,P,L,s) in enumerate(OUT):
    Q=Polygon(P)
    if not Q.is_valid:print('GEÇERSİZ',tag);bad+=1;continue
    for tb,PB,_,_ in OUT[a+1:]:
        x=Q.intersection(Polygon(PB)).area
        if x>.6:print(f'çakışma {tag} × {tb}: {x:.1f} m²');bad+=1
    for tb,PB in polys:
        x=Q.intersection(PB).area
        if x>.6:print(f'çakışma {tag} × {tb}: {x:.1f} m²');bad+=1
    for i,R in roads:
        x=Q.intersection(R).area
        if x>.5:print(f'YOLDA {tag} yol {i}: {x:.1f} m²');bad+=1
print('bina',len(OUT),'sorun',bad)
def js(v):
    if isinstance(v,dict):return '{'+','.join(f'{k}:{js(w)}' for k,w in v.items())+'}'
    if isinstance(v,(list,tuple)):return '['+','.join(js(w) for w in v)+']'
    if isinstance(v,str):return v if v.startswith('0x') else "'"+v.replace("'","\\'")+"'"
    if isinstance(v,float):return f'{v:g}'
    return str(v)
for o in OUT:
    if 's' in o[3]:o[3]['fo']=[round(o[1][0][0],1),round(o[1][0][1],1)];o[3]['fp']=[round((o[1][0][0]+o[1][1][0])/2,1),round((o[1][0][1]+o[1][1][1])/2,1)]
rows=[f"[{L},[{','.join(f'{c:.1f}' for p in P for c in p)}],{js({'L':L,**s})}]" for tag,P,L,s in OUT]
open('cikti/carsi_out.js','w',encoding='utf-8').write('ADDB.push(\n '+',\n '.join(rows)+');\nDELB.push('+','.join(f'[{d[0]},{d[1]}]' for d in dele)+');\nconst CRS='+json.dumps(CRS,separators=(',',':'))+';\nconst YL='+json.dumps(YL,separators=(',',':'))+';\n')
json.dump(D,open('cikti/data.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
json.dump([[t,[c for p in P for c in p]] for t,P,_,_ in OUT],open('cikti/carsi_poly.json','w'))
# ---- sorun yoksa kaynağa işle
if bad:sys.exit('HATA: önce yukarıdaki sorunları düzelt; kaynak dosyalar değişmedi')
import shutil
F='../src/1carsi.js';j=open(F,encoding='utf-8').read();n=open('cikti/carsi_out.js',encoding='utf-8').read().strip()
i=j.index('//@@LIST');k=j.index('//@@END')
open(F,'w',encoding='utf-8',newline='\n').write(j[:i]+'//@@LIST\n'+n+'\n//@@END'+j[k+7:])
shutil.copyfile('cikti/data.json','../data.json');print('src/1carsi.js ve data.json yenilendi; şimdi: python3 derle.py')
