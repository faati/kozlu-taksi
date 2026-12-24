// Mantık denetimi: yolda duran nesne, yolda yürüyen insan, binaya giren araba…
//   await yukle('mantik.js'); duragan(); await hareketli()
{
// (x,z) asfaltın kaç metre içinde (kenardan); y verilirse farklı kottaki köprü/üst geçit sayılmaz
const icte=(x,z,y)=>{const g=rgrid.get(key(floor(x/RC),floor(z/RC)));let b=-9,e=null;if(g)for(const s of g){const t=clamp(((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2,0,1);if(y===y&&y!==undefined&&abs(s.ah+(s.bh-s.ah)*t-y)>2.6)continue;const d=s.e.hw-hypot(x-s.ax-s.dx*t,z-s.az-s.dz*t);if(d>b){b=d;e=s.e}}return[b,e]};
const binada=(x,z)=>buildings.find(B=>abs(B.cx-x)<70&&abs(B.cz-z)<70&&inPoly(B.p,x,z));
const kose=(c,k=0)=>{const f=[sin(c.yaw),cos(c.yaw)],L=c.half+.7-k,W=c.wid-k;return[[L,W],[L,-W],[-L,W],[-L,-W],[0,W],[0,-W]].map(([a,b])=>[c.x+f[0]*a+f[1]*b,c.z+f[1]*a-f[0]*b])};
const carpisir=(a,b)=>{const f=q=>[[sin(q.yaw),cos(q.yaw)],[cos(q.yaw),-sin(q.yaw)]],K=q=>kose(q,.12).slice(0,4);for(const ax of[...f(a),...f(b)]){const A=K(a).map(p=>p[0]*ax[0]+p[1]*ax[1]),B=K(b).map(p=>p[0]*ax[0]+p[1]*ax[1]);if(max(...A)<min(...B)||max(...B)<min(...A))return false}return true};
const yaz=(o,k,x,z,d,n='')=>(o[k]=o[k]||[]).push([round(x),round(z),+(+d).toFixed(1),n]);
const ozet=o=>Object.fromEntries(Object.entries(o).map(([k,a])=>[k,{n:a.length,en:a.sort((p,q)=>q[2]-p[2]).slice(0,14).map(q=>q.join(' '))}]));
const parkli=()=>[...new Set([...parkG.values()].flat())];
window.icte=icte;window.binada=binada;window.carpisir=carpisir;
// alttaki sokaktan çıkıp üstteki yolu delen: tepesi, üstteki yolun kotundan yukarıda mı
const deler=(x,z,y,H)=>{const g=rgrid.get(key(floor(x/RC),floor(z/RC)))||[];for(const s of g){const t=clamp(((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2,0,1),h=s.ah+(s.bh-s.ah)*t;if(h>y+1.5&&h<y+H&&hypot(x-s.ax-s.dx*t,z-s.az-s.dz*t)<s.e.hw)return s.e}return null};
window.duragan=(ham)=>{const o={};
 for(const p of props){const[d,e]=icte(p.x,p.z,p.y),n=(p.k||p.t)+(e?' yol'+e.id+' '+(e.name||''):'');if(d>.05)yaz(o,p.t==='pole'?'yolda_direk':'yolda_esya',p.x,p.z,d,n);if(p.t==='pole'){const u=deler(p.x,p.z,p.y,9);if(u)yaz(o,'yolda_direk',p.x,p.z,9,n+' üst yol'+u.id)}if(binada(p.x,p.z))yaz(o,'binada_esya',p.x,p.z,0,n)}
 for(const t of trees){const[d,e]=icte(t.x,t.z,t.y);if(d>-.1)yaz(o,'yolda_agac',t.x,t.z,d,'k'+t.k+' yol'+e.id);if(t.k!==6){const u=deler(t.x,t.z,t.y,5*t.s);if(u)yaz(o,'yolda_agac',t.x,t.z,9,'k'+t.k+' üst yol'+u.id)}if(t.k!==6&&binada(t.x,t.z))yaz(o,'binada_agac',t.x,t.z,0,'k'+t.k)}
 for(const g of tgrid.values())for(const s of g){const[d,e]=icte(s.x,s.z,ground(s.x,s.z));if(d>.05)yaz(o,'yolda_kati',s.x,s.z,d,'yol'+e.id)}
 const P=parkli();for(const c of P){const y=ground(c.x,c.z,c.y||NaN);let m=-9,E=null;for(const q of kose(c)){const[d,e]=icte(q[0],q[1],y);if(d>m){m=d;E=e}}const[dm]=icte(c.x,c.z,y);if(m>1.15)yaz(o,'yolu_kapatan_park',c.x,c.z,m,c.m+' yol'+E.id+' merkez'+dm.toFixed(1));if(kose(c,.25).some(q=>binada(q[0],q[1])))yaz(o,'binada_park',c.x,c.z,0,c.m);
  for(const p of pgrid.get(key(floor(c.x/PC),floor(c.z/PC)))||[]){const dx=p.x-c.x,dz=p.z-c.z,l=dx*sin(c.yaw)+dz*cos(c.yaw),s=dx*cos(c.yaw)-dz*sin(c.yaw);if(abs(l)<c.half+.7&&abs(s)<c.wid)yaz(o,'park_icinde_esya',c.x,c.z,0,p.k||p.t)}
  for(const s of tgrid.get(key(floor(c.x/WC),floor(c.z/WC)))||[]){const dx=s.x-c.x,dz=s.z-c.z,l=dx*sin(c.yaw)+dz*cos(c.yaw),w=dx*cos(c.yaw)-dz*sin(c.yaw);if(abs(l)<c.half+.6&&abs(w)<c.wid)yaz(o,'park_icinde_agac',c.x,c.z,0)}}
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(abs(P[i].x-P[j].x)<6&&abs(P[i].z-P[j].z)<6&&carpisir(P[i],P[j]))yaz(o,'ic_ice_park',P[i].x,P[i].z,0);
 for(const p of PLACES){const[d,e]=icte(p.px,p.pz,p.h);if(d>-.3)yaz(o,'yolda_musteri',p.px,p.pz,d,p.n);if(binada(p.px,p.pz))yaz(o,'binada_musteri',p.px,p.pz,0,p.n)}
 // elle çizilen her şey: yerden 0,35-1,75 m yükseklikteki köşeler asfaltın içinde mi
 const G_=new Map();for(const l of[1,2])for(const g of layers[l].values())for(let i=0;i<g.n;i++){const x=g.f[i*7],y=g.f[i*7+1],z=g.f[i*7+2],k=round(x*4)+','+round(z*4)+','+round(y);if(G_.has(k))continue;const[d,e]=icte(x,z,y-1);if(d<.12){G_.set(k,0);continue}const h=roadH(x,z,1,y);G_.set(k,y>h+.35&&y<h+1.75?[x,z,d,'kat'+l+' yol'+e.id]:0)}
 const K_=new Map();for(const v of G_.values())if(v){const k=round(v[0]/4)+','+round(v[1]/4),q=K_.get(k);if(!q||q[2]<v[2])K_.set(k,v)}for(const v of K_.values())yaz(o,'yolda_yapi',...v);
 return ham?o:JSON.stringify(ozet(o),null,1)};
const NK=[[-548,95],[-327,250],[-226,349],[-700,250],[-1000,420],[-1385,503],[-1637,610],[185,-324],[700,560],[100,700],[-300,800],[1100,450]];
window.hareketli=async(sn=20,N=NK)=>{const o={},n={yaya:0,arac:0},G=KT.G,np=G.np;G.test=1;G.on=1;G.paused=0;for(const[X,Z]of N){const r=nearRoad(X,Z,9,e=>e.len>20);placeCar(r.e,r.s,1);peds.length=0;cars.length=0;for(let t=0;t<sn*30;t++){G.t+=1/30;stepTraffic(1/30);stepPeds(1/30);if(t%15||t<60)continue;
  for(const p of peds){n.yaya++;const[d,e]=icte(p.x,p.z,p.y);if(d>.05&&!p.gec)yaz(o,'yolda_yaya',p.x,p.z,d,'yol'+e.id+' kendi'+p.e.id);if(binada(p.x,p.z))yaz(o,'binada_yaya',p.x,p.z,0,'yol'+p.e.id);if((river(p.x,p.z)||{d:9}).d<0&&d<-1.6)yaz(o,'derede_yaya',p.x,p.z,0);if(parkNear(p.x,p.z).some(c=>{const dx=p.x-c.x,dz=p.z-c.z;return abs(dx*sin(c.yaw)+dz*cos(c.yaw))<c.half+.6&&abs(dx*cos(c.yaw)-dz*sin(c.yaw))<c.wid}))yaz(o,'arabanin_icinde_yaya',p.x,p.z,0,'yol'+p.e.id)}
  for(const c of cars){if(c.wl)continue;n.arac++;if(kose(c,.2).some(q=>{const B=binada(q[0],q[1]);return B&&!(c.y>B.hi+4)}))yaz(o,'binada_arac',c.x,c.z,0,'yol'+c.e.id);if(parkNear(c.x,c.z).some(q=>abs(q.x-c.x)<6&&abs(q.z-c.z)<6&&carpisir(c,q)))yaz(o,'parkla_ic_ice_arac',c.x,c.z,0,'yol'+c.e.id);for(const q of cars)if(q!==c&&!q.wl&&abs(q.x-c.x)<6&&abs(q.z-c.z)<6&&abs(q.y-c.y)<2&&carpisir(c,q)){yaz(o,'ic_ice_arac',c.x,c.z,0,'yol'+c.e.id+'/'+q.e.id)}}}
  await new Promise(r=>setTimeout(r))}
 return JSON.stringify({ornek:n,...ozet(o)},null,1)};
// trafik: iç içe geçme, ortalama hız, bekleyen ve takılan araçlar (oyuncu 12 noktada kenarda durur)
window.trafik=async(sn=60,N=NK)=>{const G=KT.G,yer={},say={ornek:0,cift:0,hiz:0,duran:0,takili:0,enUzunBekleme:0,arac:0};G.test=1;G.on=1;let n=0;for(const[X,Z]of N){const r=nearRoad(X,Z,9,e=>e.len>20);placeCar(r.e,r.s,1);car.x+=25;car.z+=25;while(asf(car.x,car.z)>-4)car.x+=5;peds.length=0;cars.length=0;const bek=new Map();for(let t=0;t<sn*30;t++){G.t+=1/30;stepTraffic(1/30);if(t<150||t%10)continue;n++;say.arac+=cars.length;for(let i=0;i<cars.length;i++){const c=cars[i];if(c.wl)continue;say.ornek++;say.hiz+=c.v;const b=c.v<.3?(bek.get(c)||0)+1/3:0;bek.set(c,b);if(b)say.duran++;if(b>12)say.takili++;say.enUzunBekleme=max(say.enUzunBekleme,b);for(let j=i+1;j<cars.length;j++){const q=cars[j];if(!q.wl&&abs(q.x-c.x)<7&&abs(q.z-c.z)<7&&abs(q.y-c.y)<2&&carpisir(c,q)){say.cift++;const k=round(c.x/10)*10+','+round(c.z/10)*10+' yol'+[c.e.id,q.e.id].sort().join('/');yer[k]=(yer[k]||0)+1}}}}await new Promise(r=>setTimeout(r))}
 cars.length=0;placeCar(nearRoad(-548,95,9).e,5,1);return JSON.stringify({ornek:say.ornek,icIceBinde:+(say.cift/say.ornek*1000).toFixed(2),cift:say.cift,ortHiz:+(say.hiz/say.ornek).toFixed(2),duranYuzde:+(say.duran/say.ornek*100).toFixed(1),takiliYuzde:+(say.takili/say.ornek*100).toFixed(2),enUzunBekleme:+say.enUzunBekleme.toFixed(0),ortArac:+(say.arac/n).toFixed(1),yer:Object.entries(yer).sort((a,b)=>b[1]-a[1]).slice(0,10)})};
}
