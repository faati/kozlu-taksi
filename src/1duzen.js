// ───────── düzen: yolda eşya, direk, müşteri, yaya durmaz ─────────
// (x,z) asfaltın kaç metre içinde? artı: yolun içi, eksi: kenara uzaklık. y verilirse başka kottaki köprü sayılmaz
function asf(x,z,y){const g=rgrid.get(key(floor(x/RC),floor(z/RC)));let b=-9;if(g)for(const s of g){const t=clamp(((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2,0,1);if(y===y&&y!==undefined&&abs(s.ah+(s.bh-s.ah)*t-y)>2.6)continue;b=max(b,s.e.hw-hypot(x-s.ax-s.dx*t,z-s.az-s.dz*t))}return b}
let EVG=null;
const evler=(x,z)=>{if(!EVG){EVG=new Map();for(const B of buildings){const X=B.p.map(q=>q[0]),Z=B.p.map(q=>q[1]);for(let i=floor((min(...X)-1)/32);i<=floor((max(...X)+1)/32);i++)for(let j=floor((min(...Z)-1)/32);j<=floor((max(...Z)+1)/32);j++)put(EVG,key(i,j),B)}}return EVG.get(key(floor(x/32),floor(z/32)))||[]};
const evde=(x,z,m=0)=>evler(x,z).some(B=>(inPoly(B.p,x,z)||(m&&B.p.some((a,i)=>{const b=B.p[(i+1)%B.p.length],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return hypot(x-a[0]-dx*t,z-a[1]-dz*t)<m}))));
// üstünden köprü ya da yükseltilmiş yol geçiyor mu: H boyundaki şey tabliyeyi deler
function ustYol(x,z,y,H=9.5,m=SW+.4){const g=rgrid.get(key(floor(x/RC),floor(z/RC)));if(g)for(const s of g){const t=clamp(((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2,0,1),h=s.ah+(s.bh-s.ah)*t;if(h>y+2&&h<y+H+1&&hypot(x-s.ax-s.dx*t,z-s.az-s.dz*t)<s.e.hw+m)return true}return false}
// iki asfaltın arasında, dar bir yerde mi kalıyor (yolun ortasında görünür)
function ikiArada(x,z,y,R=3.2){for(let a=0;a<PI;a+=.26){const f=q=>{for(let r=.3;r<R;r+=.3)if(asf(x+cos(a)*r*q,z+sin(a)*r*q,y)>.1)return true;return false};if(f(1)&&f(-1))return true}return false}
const icinde=(c,x,z,m=0)=>{const dx=x-c.x,dz=z-c.z,f=sin(c.yaw),g=cos(c.yaw);return abs(dx*f+dz*g)<c.half+.7+m&&abs(dx*g-dz*f)<c.wid+m};
const yakinPark=(x,z)=>{const o=[],a=floor(x/PC),b=floor(z/PC);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const g=parkG.get(key(a+i,b+j));if(g)for(const c of g)if(abs(c.x-x)<8&&abs(c.z-z)<8)o.push(c)}return o};
const koseler=(c,k=0)=>{const f=sin(c.yaw),g=cos(c.yaw),L=c.half+.7-k,W=c.wid-k;return[[L,W],[L,-W],[-L,-W],[-L,W]].map(([a,b])=>[c.x+f*a+g*b,c.z+g*a-f*b])};
const icIce=(a,b)=>{const A=koseler(a,.12),B=koseler(b,.12);for(const q of[a,b])for(const u of[[sin(q.yaw),cos(q.yaw)],[cos(q.yaw),-sin(q.yaw)]]){const P=A.map(p=>p[0]*u[0]+p[1]*u[1]),Q=B.map(p=>p[0]*u[0]+p[1]*u[1]);if(max(...P)<min(...Q)||max(...Q)<min(...P))return false}return true};
// binadan binaya tel: yolun üstünde en az 5 m, başka binanın içinden geçmez
function telAlcak(A,B,l){for(let i=1;i<16;i++){const t=i/16,x=lerp(A[0],B[0],t),z=lerp(A[2],B[2],t),y=lerp(A[1],B[1],t)-l*.2*t*(1-t),g=rgrid.get(key(floor(x/RC),floor(z/RC)));if(g)for(const s of g){const q=clamp(((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2,0,1),h=s.ah+(s.bh-s.ah)*q;if(y<h+5&&y>h-1.5&&hypot(x-s.ax-s.dx*q,z-s.az-s.dz*q)<s.e.hw+SW)return true}}return false}
// müşterinin beklediği yer: kaldırımda, yolun ya da binanın içinde değil; olmazsa yol boyunca kaydır
function beklemeYeri(e,s0,sd0){let en=null,eb=1e9;for(const ds of[0,3,-3,6,-6,10,-10,15,-15,22,-22,30,-30])for(const sd of[sd0,-sd0])for(const o of[1.5,1.1,2]){const s=clamp(s0+ds,min(8,e.len/2),max(e.len-8,e.len/2)),k=onEdge(e,s,{}),px=k.x-k.uz*sd*(e.hw+o),pz=k.z+k.ux*sd*(e.hw+o),r={s,sd,x:k.x,z:k.z,h:k.h,px,pz},a=asf(px,pz,k.h);if(a<-.5&&!evde(px,pz,.3)&&(river(px,pz)||{d:9}).d>.3)return r;if(a<eb){eb=a;en=r}}return en}
function pTasi(p,x,z){const a=key(floor(p.x/PC),floor(p.z/PC)),b=key(floor(x/PC),floor(z/PC));if(a!==b){pgrid.set(a,pgrid.get(a).filter(q=>q!==p));put(pgrid,b,p)}p.x=p.x0=x;p.z=p.z0=z;p.y=p.h=ground(x,z,p.y)}
const onBrYakin=(x,z,y)=>{const r=nearRoad(x,z,1);return!!r&&abs(r.h-y)<2.5&&onBr(r.e,r.s)};
const DUZEN={},TBOY={0:7,1:8,2:12,3:7,4:9,5:2.5,7:8,8:6};
function mkDuzen(){const say=k=>DUZEN[k]=(DUZEN[k]||0)+1,sil=new Set();
 // 1) direkler: kendi yolunun virajı ve komşu yollar dahil; önce aynı kaldırımda kaydır, sonra karşıya al
 const uygun=(p,x,z,y)=>asf(x,z,y)<-.45&&!ustYol(x,z,y)&&!ikiArada(x,z,y)&&!evde(x,z,.15)&&!(river(x,z)?.d<.5);
 for(const p of props){if(p.t!=='pole')continue;if(p.k==='dpole'){if(ustYol(p.x,p.z,p.y)){sil.add(p);say('direk_kalkti')}continue}const lam=!p.e;if(lam?asf(p.x,p.z,p.y)<-.45&&!ustYol(p.x,p.z,p.y)&&!evde(p.x,p.z):uygun(p,p.x,p.z,p.y))continue;
  const r=p.e?{e:p.e,s:p.s}:nearRoad(p.x,p.z,1),e=r.e,o0=onEdge(e,r.s,{}),sd0=p.sd||((p.x-o0.x)*-o0.uz+(p.z-o0.z)*o0.ux>0?1:-1);let ok=0;
  ara:for(const sd of[sd0,-sd0])for(const ds of[0,3,-3,6,-6,9,-9,13,-13,17,-17])for(const w of e.ns?[1.25,.9]:[1.72,1.3]){const s=r.s+ds;if(s<2||s>e.len-2)continue;const o=onEdge(e,s,{}),x=o.x-o.uz*sd*(e.hw+w),z=o.z+o.ux*sd*(e.hw+w);if(!uygun(p,x,z,o.h)||yakinPark(x,z).some(c=>icinde(c,x,z,.25))||props.some(q=>q!==p&&q.t==='pole'&&!sil.has(q)&&hypot(q.x-x,q.z-z)<9))continue;p.y=o.h;pTasi(p,x,z);p.yaw=p.yaw0=atan2(o.uz*sd,-o.ux*sd);p.s=s;p.sd=sd;ok=1;break ara}
  if(ok)say('direk_tasindi');else{sil.add(p);say('direk_kalkti')}}
 // telleri yeni yerlerine göre çek
 const H=new Map();for(const p of props)if(p.k==='cpole'&&p.e&&!sil.has(p))put(H,p.e.id,p);for(const a of H.values()){a.sort((p,q)=>p.s-q.s);for(let i=1;i<a.length;i++){const p=a[i-1],q=a[i];if(q.s-p.s<62&&!telAlcak([p.x,p.y+7.1,p.z],[q.x,q.y+7.1,q.z],hypot(q.x-p.x,q.z-p.z)*.45))wires(p,q)}}
 // 2) koni, kasa, çöp kutusu: kaldırıma çek, sığmıyorsa kaldır
 for(const p of props){if(p.t==='pole'||sil.has(p))continue;const a=asf(p.x,p.z,p.y);if((river(p.x,p.z)||{d:9}).d<.2){sil.add(p);say('esya_kalkti');continue}if(a<-.12&&!evde(p.x,p.z))continue;if(p.k==='bol'&&a<.2&&!evde(p.x,p.z))continue;const r=nearRoad(p.x,p.z,1);let ok=0;if(r&&a<1&&r.d>.5)for(const w of[.35,.7,1.1]){const x=r.x+(p.x-r.x)/r.d*(r.e.hw+w),z=r.z+(p.z-r.z)/r.d*(r.e.hw+w);if(asf(x,z,r.h)<-.25&&!evde(x,z,.3)&&!yakinPark(x,z).some(c=>icinde(c,x,z,.3))){pTasi(p,x,z);ok=1;break}}if(ok)say('esya_tasindi');else{sil.add(p);say('esya_kalkti')}}
 // 3) park: yolu kapatan, binaya giren, birbirinin içine giren
 const P=[...parkG.values()].flat(),at=new Set(),G2=new Map();for(const c of P.sort((a,b)=>(b.el||0)-(a.el||0))){const y=ground(c.x,c.z),K_=koseler(c),kapat=max(...K_.map(q=>asf(q[0],q[1],y)),asf(c.x,c.z,y)+.35)>1.1,ev=koseler(c,.25).some(q=>evde(q[0],q[1])),i=floor(c.x/8),j=floor(c.z/8);const kopru=(river(c.x,c.z)||{d:9}).d<.3||onBrYakin(c.x,c.z,y);let ic=0;for(let a=-1;a<=1&&!ic;a++)for(let b=-1;b<=1&&!ic;b++)ic=(G2.get(key(i+a,j+b))||[]).some(q=>icIce(q,c));if(kapat||ev||ic||(kopru&&!c.el)){at.add(c);say(kopru&&!c.el?'park_koprude':kapat?'park_yolu_kapatan':ev?'park_binada':'park_ic_ice')}else put(G2,key(i,j),c)}
 for(const[k,g]of parkG)parkG.set(k,g.filter(c=>!at.has(c)));
 for(const p of props)if(!sil.has(p)&&yakinPark(p.x,p.z).some(c=>icinde(c,p.x,p.z)))if(p.t!=='pole'){sil.add(p);say('esya_kalkti')}
 for(let i=props.length;i--;)if(sil.has(props[i]))props.splice(i,1);for(const[k,g]of pgrid)if(g.some(p=>sil.has(p)))pgrid.set(k,g.filter(p=>!sil.has(p)));
 // 4) gövdesi binanın ya da park etmiş arabanın içinde kalan ağaç
 const kes=new Set();for(const t of trees)if(t.k!==6&&(evde(t.x,t.z,t.k<3?.5:0)||asf(t.x,t.z,t.y)>-.2||ustYol(t.x,t.z,t.y,(TBOY[t.k]||7)*t.s,.3)||yakinPark(t.x,t.z).some(c=>icinde(c,t.x,t.z)))){kes.add(t.x+','+t.z);say('agac_kalkti')}let w=0;for(const t of trees)if(t.k===6||!kes.has(t.x+','+t.z))trees[w++]=t;trees.length=w;for(const[k,g]of tgrid)if(g.some(q=>kes.has(q.x+','+q.z)))tgrid.set(k,g.filter(q=>!kes.has(q.x+','+q.z)))}

// ───────── kaldırımda yürünebilir yer ─────────
// yolun bir yanı için metre metre: kenardan uzaklık ya da 0 (kavşak ağzı, bina, dere, duvar, park etmiş araba)
const YUR=new Map();
const yurur=(x,z,h)=>asf(x,z,h)<-.4&&!evde(x,z,.28)&&!((river(x,z)||{d:9}).d<.4&&!(abs((roadH(x,z,1,h)||-99)-h)<1))&&abs(ground(x,z,h)-h)<.9&&!yakinPark(x,z).some(c=>icinde(c,x,z,.24))&&!(pgrid.get(key(floor(x/PC),floor(z/PC)))||[]).some(p=>hypot(p.x-x,p.z-z)<.45)&&!(tgrid.get(key(floor(x/WC),floor(z/WC)))||[]).some(p=>hypot(p.x-x,p.z-z)<.5)&&!(wgrid.get(key(floor(x/WC),floor(z/WC)))||[]).some(s=>{const dx=s.bx-s.ax,dz=s.bz-s.az,t=clamp(((x-s.ax)*dx+(z-s.az)*dz)/(dx*dx+dz*dz||1),0,1);return hypot(x-s.ax-dx*t,z-s.az-dz*t)<.25});
function yaka(e,sd){const k=e.id*2+(sd>0?1:0);let a=YUR.get(k);if(a)return a;a=[];let on=0;for(let s=0;s<=e.len;s++){const o=onEdge(e,s,{}),L=on?[on,1.2,1.5,1.85,2.2,.9]:[1.2,1.5,1.85,2.2,.9];on=0;for(const w of L)if(yurur(o.x-o.uz*sd*(e.hw+w),o.z+o.ux*sd*(e.hw+w),o.h)){on=w;break}a.push(on)}
 // iki örnek arasında yana kayarken yola ya da duvara girmesin
 for(let i=1;i<a.length;i++)if(a[i]&&a[i-1]&&abs(a[i]-a[i-1])>.7)a[i]=0;YUR.set(k,a);return a}
const bosluk=(a,s,d)=>{let n=0;for(let i=round(s);i>=0&&i<a.length&&a[i];i+=d)n++;return n};
