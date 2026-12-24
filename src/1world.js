// ───────── yardımcılar ─────────
const $=i=>document.getElementById(i),{sin,cos,abs,min,max,sqrt,floor,hypot,atan2,PI,exp,round}=Math;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const angd=a=>atan2(sin(a),cos(a));
let seed=67;const rnd=()=>{seed=seed*1664525+1013904223>>>0;return seed/4294967296};
const R=Math.random,pick=a=>a[floor(R()*a.length)],rr=(a,b)=>a+R()*(b-a);
const hash2=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};
const noise=(x,y)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(hash2(i,j),hash2(i+1,j),u),lerp(hash2(i,j+1),hash2(i+1,j+1),u),v)};
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];

// ───────── harita: yollar ─────────
const HW=[5,3.8,5.3,3.9,3.5,3.3],SPD=[20,12,13,9,7,6],SW=1.5;
const nodes=DATA.nodes.map(n=>({x:n[0]/10,z:n[1]/10,h:n[2]/10,e:[]}));
const edges=DATA.edges.map(([a,b,c,o,n,f],id)=>{
  const p=[nodes[a].x,nodes[a].z,nodes[a].h];for(const v of f)p.push(v/10);p.push(nodes[b].x,nodes[b].z,nodes[b].h);
  const L=[0];for(let i=3;i<p.length;i+=3)L.push(L[L.length-1]+hypot(p[i]-p[i-3],p[i+1]-p[i-2]));
  const e={id,a,b,c,o,name:DATA.names[n],p,L,len:L[L.length-1],hw:HW[c]};nodes[a].e.push(e);if(b!==a)nodes[b].e.push(e);return e});
const BRP=DATA.br.map(([i,a,b])=>{const o=onEdge(edges[i],(a+b)/2,{});return[o.x,o.z,i,a,b]});let FRY=NaN;const onBr=(e,s)=>BRP.some(b=>b[2]===e.id&&s>=b[3]-1&&s<=b[4]+1);
const RC=24,rgrid=new Map(),key=(i,j)=>(i+500)*1000+j+500;
const put=(g,k,v)=>{const a=g.get(k);a?a.push(v):g.set(k,[v])};
for(const e of edges)for(let i=0;i<e.L.length-1;i++){const p=e.p,k=i*3,r=e.hw+SW+4,s={e,i,ax:p[k],az:p[k+1],ah:p[k+2],bx:p[k+3],bz:p[k+4],bh:p[k+5]};s.dx=s.bx-s.ax;s.dz=s.bz-s.az;s.l2=s.dx*s.dx+s.dz*s.dz||1e-6;{const mx=(s.ax+s.bx)/2,mz=(s.az+s.bz)/2,m=(e.L[i]+e.L[i+1])/2;for(const b of BRP){if(hypot(mx-b[0],mz-b[1])<75)s.z=1;if(b[2]===e.id&&m>b[3]&&m<b[4])s.br=1}}
  for(let a=floor((min(s.ax,s.bx)-r)/RC);a<=floor((max(s.ax,s.bx)+r)/RC);a++)for(let b=floor((min(s.az,s.bz)-r)/RC);b<=floor((max(s.az,s.bz)+r)/RC);b++)put(rgrid,key(a,b),s)}
const CURB=.13;
function roadH(x,z,flat,ry=NaN){const g=rgrid.get(key(floor(x/RC),floor(z/RC)));if(!g)return NaN;let W=0,H=0,ed=9,sv=0;
  for(const s of g){const t=clamp(((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2,0,1),d=hypot(x-s.ax-s.dx*t,z-s.az-s.dz*t),r=s.e.hw+SW+.25;if(d<r){if(s.z){if(ry!==ry){if(s.br)continue}else if(abs(s.ah+(s.bh-s.ah)*t-ry)>3)continue}let w=1-d/r;w=w*w+1e-5;W+=w;H+=w*(s.ah+(s.bh-s.ah)*t);const q=d-s.e.hw;if(q<ed)ed=q;if(s.e.c<5)sv=1}}
  return W?H/W+(!flat&&sv&&ed>0?CURB*min(1,ed/.06):0):NaN}
// en yakın yol: rad hücre yarıçapı
function nearRoad(x,z,rad=1,f){let B=null,bd=1e9;const ci=floor(x/RC),cj=floor(z/RC);
  for(let a=-rad;a<=rad;a++)for(let b=-rad;b<=rad;b++){const g=rgrid.get(key(ci+a,cj+b));if(g)for(const s of g){if(f&&!f(s.e))continue;const t=clamp(((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2,0,1),d=hypot(x-s.ax-s.dx*t,z-s.az-s.dz*t);if(d<bd){bd=d;B={e:s.e,s:s.e.L[s.i]+t*sqrt(s.l2),d,x:s.ax+s.dx*t,z:s.az+s.dz*t,h:s.ah+(s.bh-s.ah)*t,ux:s.dx/sqrt(s.l2),uz:s.dz/sqrt(s.l2)}}}}
  return B}
function onEdge(e,s,o={}){s=clamp(s,0,e.len);let i=0,j=e.L.length-1;while(j-i>1){const m=i+j>>1;e.L[m]<=s?i=m:j=m}
  const l=e.L[i+1]-e.L[i]||1,t=(s-e.L[i])/l,p=e.p,k=i*3;o.x=lerp(p[k],p[k+3],t);o.z=lerp(p[k+1],p[k+4],t);o.h=lerp(p[k+2],p[k+5],t);o.ux=(p[k+3]-p[k])/l;o.uz=(p[k+4]-p[k+1])/l;return o}

// ───────── arazi ─────────
const TC=8,X0=-2240,Z0=-1820,NX=561,NZ=456;
const hm=(()=>{const b=atob(DATA.hm),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);const s=new Int16Array(u.buffer),f=new Float32Array(s.length);for(let i=0;i<f.length;i++)f[i]=s[i]/20;return f})();
const HX=225,HZ=183;
function base(x,z){const u=clamp((x-X0)/20,0,HX-1.001),v=clamp((z-Z0)/20,0,HZ-1.001),i=floor(u),j=floor(v),a=u-i,b=v-j,k=j*HX+i;return lerp(lerp(hm[k],hm[k+1],a),lerp(hm[k+HX],hm[k+HX+1],a),b)}
const AREAS=DATA.area.map(a=>{const p=[];for(let i=2;i<a.length;i+=2)p.push([a[i]/10,a[i+1]/10]);let cx=0,cz=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of p){cx+=q[0]/p.length;cz+=q[1]/p.length;x0=min(x0,q[0]);x1=max(x1,q[0]);z0=min(z0,q[1]);z1=max(z1,q[1])}return{k:a[0],s:a[1],p,cx,cz,x0,x1,z0,z1,y:NaN}});
const T=new Float32Array(NX*NZ),flat=new Uint8Array(NX*NZ);
const TD=new Uint8Array(NX*NZ),GC=new Uint8Array(NX*NZ);{const b=atob(DATA.cl);for(let i=0;i<NX*NZ;i++){const v=b.charCodeAt(i>>1)>>(i&1?4:0)&15;TD[i]=v&3;GC[i]=v>>2}}
const RV=DATA.riv.map(r=>({x:r[0]/10,z:r[1]/10,w:r[2]/20,l:r[3]/10,t:0})),rvg=new Map();
RV.forEach((r,i)=>{if(i<RV.length-1){const n=RV[i+1];r.dx=n.x-r.x;r.dz=n.z-r.z;r.l2=r.dx*r.dx+r.dz*r.dz;const m=r.w+20;for(let a=floor((min(r.x,n.x)-m)/RC);a<=floor((max(r.x,n.x)+m)/RC);a++)for(let b=floor((min(r.z,n.z)-m)/RC);b<=floor((max(r.z,n.z)+m)/RC);b++)put(rvg,key(a,b),i)}});
function river(x,z){const g=rvg.get(key(floor(x/RC),floor(z/RC)));if(!g)return null;let B=null,bd=1e9;for(const i of g){const r=RV[i],n=RV[i+1],t=clamp(((x-r.x)*r.dx+(z-r.z)*r.dz)/r.l2,0,1),d=hypot(x-r.x-r.dx*t,z-r.z-r.dz*t)-lerp(r.w,n.w,t);if(d<bd){bd=d;B={d,l:lerp(r.l,n.l,t),t:lerp(r.t,n.t,t),x:r.x}}}return B}
const overRiver=(x,z)=>{const r=river(x,z);return!!r&&r.d<1.5&&r.x>-480};
{const a=RV.map(r=>{let h=-9;for(const s of[1,-1]){const q=hypot(r.dx||1,r.dz||0)||1;h=max(h,min(r.l+4.2,base(r.x-(r.dz||0)/q*s*(r.w+12),r.z+(r.dx||1)/q*s*(r.w+12))))}return max(h,r.l+2.3)});RV.forEach((r,i)=>{let s=0,n=0;for(let k=-4;k<=4;k++)if(a[i+k]!==undefined){s+=a[i+k];n++}r.t=s/n})}
function quayH(x,z){const r=river(x,z);if(!r||r.x<-470||r.d<0||r.d>12.5)return NaN;return lerp(r.t,terr(x,z),ss(4,12.5,r.d))}
{for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)T[j*NX+i]=base(X0+i*TC,Z0+j*TC);
 const mn=new Float32Array(NX*NZ).fill(1e9),bw=new Float32Array(NX*NZ),bh=new Float32Array(NX*NZ);
 for(const e of edges)for(let q=0;q<e.L.length-1;q++){const p=e.p,k=q*3,ax=p[k],az=p[k+1],dx=p[k+3]-ax,dz=p[k+4]-az,l2=dx*dx+dz*dz||1e-6,F=e.hw+SW+7,O=F+22;
  for(let j=max(0,floor((min(az,az+dz)-O-Z0)/TC));j<=min(NZ-1,(max(az,az+dz)+O-Z0)/TC);j++)for(let i=max(0,floor((min(ax,ax+dx)-O-X0)/TC));i<=min(NX-1,(max(ax,ax+dx)+O-X0)/TC);i++){
   const x=X0+i*TC,z=Z0+j*TC,t=clamp(((x-ax)*dx+(z-az)*dz)/l2,0,1),d=hypot(x-ax-dx*t,z-az-dz*t);if(d>O)continue;const h=lerp(p[k+2],p[k+5],t)-.15-min(.3,abs(p[k+5]-p[k+2])/sqrt(l2)*2.4),n=j*NX+i;
   if(d<F){mn[n]=min(mn[n],h);flat[n]=1}else{const w=1-ss(F,O,d);if(w>bw[n]){bw[n]=w;bh[n]=h}}}}
 for(let n=0;n<T.length;n++)T[n]=mn[n]<1e8?mn[n]:lerp(T[n],bh[n],bw[n]);
 shapeTerrain()}
// düz alanlar (saha, otopark) + dere yatağı
function shapeTerrain(){const inP=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c},
 cells=(A,m,f)=>{for(let j=max(0,floor((A.z0-m-Z0)/TC));j<=min(NZ-1,(A.z1+m-Z0)/TC);j++)for(let i=max(0,floor((A.x0-m-X0)/TC));i<=min(NX-1,(A.x1+m-X0)/TC);i++)f(j*NX+i,X0+i*TC,Z0+j*TC)};
 for(const A of AREAS){if(A.k===0||A.k===5||A.k===4){cells(A,0,(n,x,z)=>{if(inP(A.p,x,z)){GC[n]=0;if(A.k===4)GC[n]=1;TD[n]=min(TD[n],1)}});continue}
  let s=0,c=0,lo=1e9,hi=-1e9;cells(A,0,(n,x,z)=>{if(inP(A.p,x,z)){s+=T[n];c++;lo=min(lo,T[n]);hi=max(hi,T[n])}});if(!c){s=terrRaw(A.cx,A.cz);c=1;lo=hi=s}const y=s/c;
  if(A.k===2&&hi-lo>3){cells(A,0,(n,x,z)=>{if(inP(A.p,x,z)){GC[n]=2;TD[n]=0}});continue}A.y=y;
  const D=(x,z)=>{let d=1e9;for(let i=0;i<A.p.length;i++){const a=A.p[i],b=A.p[(i+1)%A.p.length],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);d=min(d,hypot(x-a[0]-dx*t,z-a[1]-dz*t))}return d};
  cells(A,26,(n,x,z)=>{const d=inP(A.p,x,z)?0:D(x,z);if(d<11){if(flat[n]&&d>0)return;T[n]=y-(A.k===2?0:.1);TD[n]=0;if(d<4)GC[n]=A.k===2||A.k===1?2:0}else if(!flat[n])T[n]=lerp(y,T[n],ss(11,26,d))})}
 for(let i=0;i<RV.length-1;i++){const r=RV[i],n=RV[i+1],m=r.w+16;for(let j=max(0,floor((min(r.z,n.z)-m-Z0)/TC));j<=min(NZ-1,(max(r.z,n.z)+m-Z0)/TC);j++)for(let k=max(0,floor((min(r.x,n.x)-m-X0)/TC));k<=min(NX-1,(max(r.x,n.x)+m-X0)/TC);k++){const x=X0+k*TC,z=Z0+j*TC,q=river(x,z),c=j*NX+k;if(!q||q.dn)continue;if(q.d<3){T[c]=q.l-2.6;TD[c]=0;GC[c]=1;flat[c]=1}else if(q.d<13&&q.x>-470){if(!flat[c])T[c]=lerp(q.t-.45,T[c],ss(7,13,q.d));TD[c]=min(TD[c],1)}}}}
function terrRaw(x,z){return T[clamp(round((z-Z0)/TC),0,NZ-1)*NX+clamp(round((x-X0)/TC),0,NX-1)]}
function terr(x,z){const u=clamp((x-X0)/TC,0,NX-1.001),v=clamp((z-Z0)/TC,0,NZ-1.001),i=floor(u),j=floor(v),a=u-i,b=v-j,k=j*NX+i;
  return a+b<1?T[k]+(T[k+1]-T[k])*a+(T[k+NX]-T[k])*b:T[k+NX+1]+(T[k+NX]-T[k+NX+1])*(1-a)+(T[k+1]-T[k+NX+1])*(1-b)}
function ground(x,z,ry){const r=roadH(x,z,0,ry);if(r===r)return r;const q=quayH(x,z);return q===q?q:terr(x,z)}

// ───────── geometri tamponu ─────────
class Geo{constructor(n=2048){this.f=new Float32Array(n*7);this.b=new Uint8Array(this.f.buffer);this.w=new Int32Array(this.f.buffer);this.n=0;this.i=[];this.lo=1e9;this.hi=-1e9}
 v(x,y,z,nx,ny,nz,c,m,u=0,w=0){if((this.n+1)*7>this.f.length){const g=new Float32Array(this.f.length*2);g.set(this.f);this.f=g;this.b=new Uint8Array(g.buffer);this.w=new Int32Array(g.buffer)}
  const k=this.n*7,q=k*4,f=this.f,b=this.b;f[k]=x;f[k+1]=y;f[k+2]=z;this.w[k+3]=(round(nx*511)&1023)|(round(ny*511)&1023)<<10|(round(nz*511)&1023)<<20;b[q+16]=clamp(c[0],0,1)*255;b[q+17]=clamp(c[1],0,1)*255;b[q+18]=clamp(c[2],0,1)*255;b[q+19]=m;f[k+5]=u;f[k+6]=w;if(y<this.lo)this.lo=y;if(y>this.hi)this.hi=y;return this.n++}
 // a,b,c,d: noktalar; r: iç referans (normal ondan uzağa bakar)
 q(a,b,c,d,col,m,r,uv){let ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],e=d||c,vx=e[0]-a[0],vy=e[1]-a[1],vz=e[2]-a[2];if(d&&hypot(vx,vy,vz)<1e-5){vx=c[0]-a[0];vy=c[1]-a[1];vz=c[2]-a[2]}
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=hypot(nx,ny,nz)||1;if(r&&nx*(a[0]-r[0])+ny*(a[1]-r[1])+nz*(a[2]-r[2])<0)l=-l;nx/=l;ny/=l;nz/=l;
  uv=uv||[0,0,1,0,1,1,0,1];const s=this.v(a[0],a[1],a[2],nx,ny,nz,col,m,uv[0],uv[1]);this.v(b[0],b[1],b[2],nx,ny,nz,col,m,uv[2],uv[3]);this.v(c[0],c[1],c[2],nx,ny,nz,col,m,uv[4],uv[5]);this.i.push(s,s+1,s+2);if(d){this.v(d[0],d[1],d[2],nx,ny,nz,col,m,uv[6],uv[7]);this.i.push(s,s+2,s+3)}}
 // 8 köşe: alt 4 + üst 4 (aynı sırada)
 h(p,col,m,skip=''){const r=[0,0,0];for(const q of p)for(let i=0;i<3;i++)r[i]+=q[i]/8;const F=[['b',0,1,2,3],['t',4,5,6,7],['0',0,1,5,4],['1',1,2,6,5],['2',2,3,7,6],['3',3,0,4,7]];for(const[n,a,b,c,d]of F)if(!skip.includes(n))this.q(p[a],p[b],p[c],p[d],col,m,r)}
 box(x0,x1,y0,y1,z0,z1,col,m,skip){this.h([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],col,m,skip)}
 // y ekseninde silindir/koni
 cyl(x,z,y0,y1,r0,r1,n,col,m,cap){for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,A=[x+cos(a)*r0,y0,z+sin(a)*r0],B=[x+cos(b)*r0,y0,z+sin(b)*r0],C=[x+cos(b)*r1,y1,z+sin(b)*r1],D=[x+cos(a)*r1,y1,z+sin(a)*r1];
   r1>.01?this.q(A,B,C,D,col,m,[x,(y0+y1)/2-(r0-r1),z]):this.q(A,B,C,null,col,m,[x,y0-r0,z]);if(cap&&r1>.01)this.q(D,C,[x,y1,z],null,col,m,[x,y1-1,z])}}
 dome(x,z,y,r,col,m,n=10){for(let k=0;k<4;k++){const a=k/4*PI/2,b=(k+1)/4*PI/2;this.cyl(x,z,y+sin(a)*r,y+sin(b)*r,cos(a)*r,cos(b)*r,n,col,m)}}
}
const CH=256,layers=[new Map(),new Map(),new Map()]; // 0 zemin 1 bina 2 ayrıntı
const chunk=(l,x,z)=>{const i=floor(x/CH),j=floor(z/CH),k=key(i,j);let c=layers[l].get(k);if(!c){c=new Geo();c.cx=(i+.5)*CH;c.cz=(j+.5)*CH;layers[l].set(k,c)}return c};

// ───────── binalar + çarpışma ─────────
const WC=16,wgrid=new Map(),occ=new Uint8Array(NX*NZ);
function wall(ax,az,bx,bz){const s={ax,az,bx,bz};for(let a=floor((min(ax,bx)-1.2)/WC);a<=floor((max(ax,bx)+1.2)/WC);a++)for(let b=floor((min(az,bz)-1.2)/WC);b<=floor((max(az,bz)+1.2)/WC);b++)put(wgrid,key(a,b),s)}
const inPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
function earcut(p){const id=p.map((_,i)=>i),o=[];let g=0;const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  while(id.length>3&&g++<400){let ok=false;for(let i=0;i<id.length;i++){const n=id.length,A=p[id[(i+n-1)%n]],B=p[id[i]],C=p[id[(i+1)%n]];if(cr(A,B,C)<=0)continue;
    if(id.some(k=>{const q=p[k];return q!==A&&q!==B&&q!==C&&cr(A,B,q)>=0&&cr(B,C,q)>=0&&cr(C,A,q)>=0}))continue;o.push(id[(i+n-1)%n],id[i],id[(i+1)%n]);id.splice(i,1);ok=true;break}if(!ok)break}
  o.push(id[0],id[1],id[2]);return o}
const PAL=[0xe6dfcf,0xddd2bc,0xd9c4ae,0xe4dab4,0xcdd2c5,0xc3ccd0,0xe9e6df,0xcfcabf,0xd8c4b6,0xefe9da,0xbdb8ae,0xd0bdb4,0xdfc894,0xc6a088,0xe8e2d4,0xd8d3c8].map(hex);
const buildings=[],obox=(G,a,u,n,t0,t1,q0,q1,y0,y1,c,m,sk)=>{const P=(t,q,y)=>[a[0]+u[0]*t+n[0]*q,y,a[1]+u[1]*t+n[1]*q];G.h([P(t0,q0,y0),P(t1,q0,y0),P(t1,q1,y0),P(t0,q1,y0),P(t0,q0,y1),P(t1,q0,y1),P(t1,q1,y1),P(t0,q1,y1)],c,m,sk)};
const CONC=[.75,.74,.71],WHT=[.90,.89,.86];let genL=[];
function mkBuildings(){genL=['MARKET','KASAP','FIRIN','BERBER','ÇAY OCAĞI','TUHAFİYE','KIRTASİYE','LOKANTA','PİDE SALONU','TEKEL','MANAV','KUAFÖR','ELEKTRİK','HIRDAVAT','TERZİ','EMLAK','BÜFE','PASTANE','BALIKÇI','OTO YIKAMA','GÖZLÜKÇÜ','AYAKKABI','DÖNER','MOBİLYA'].map((t,i)=>label(t,['#8d1f24','#1d4a82','#1f1f1f','#2f6b45','#d8b23a','#e8e2d2','#5b2d63','#b5522a'][i*5%8],['#fff','#fff','#ffcf4a','#fff','#1b1b1b','#7a1f1f','#fff','#fff'][i*5%8]));
 for(const f of DATA.bld){const lv=f[0],ty=f[1],rk=f[2]>>2,rs=f[2]&3,p=[];let x=0,z=0;for(let i=3;i<f.length;i+=2){x+=f[i];z+=f[i+1];p.push([x/10,z/10])}
  let cx=0,cz=0,lo=1e9,hi=-1e9;for(const q of p){cx+=q[0]/p.length;cz+=q[1]/p.length;const h=ground(q[0],q[1]);lo=min(lo,h);hi=max(hi,h)}const sl_=hi-lo;hi=min(hi,lo+5.5);if(sl_>4&&lv>2)hi=lo+3;if(hi<-.3)continue;
  const near=nearRoad(cx,cz,1),shop=ty===0&&near&&(near.e.c===2||near.e.c===0||(near.e.c>=3&&hypot(cx+250,cz-370)<360))&&near.d<24;
  const G=chunk(1,cx,cz),D=chunk(2,cx,cz);let col=ty===2?pick2([0x9a958a,0xa5765c,0xb0a898]):ty===3?pick2([0xe5d3b3,0xd8a070,0xd9d9d2]):ty===1?hex(0xe9e4d6):PAL[floor(rnd()*PAL.length)];col=col.map(v=>clamp(v*(.93+rnd()*.1),0,1));
  if(lv>9)col=[.87,.85,.79];const fh=3,top=hi+lv*fh+(ty===2?3:.4),sd=floor(rnd()*90)*10,m=ty===4?21:shop?9:ty===2?15:1,B={p,cx,cz,hi,top,ty,lv};buildings.push(B);
  const n=p.length;let best=0,fi=-1,fs=1e9;const ed=[];for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz);best=max(best,l);if(l<.05){ed.push(null);continue}const E={a,b,l,u:[dx/l,dz/l],n:[dz/l,-dx/l]};ed.push(E);if(near&&l>5){const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,d=hypot(mx-near.x,mz-near.z)-((near.x-mx)*E.n[0]+(near.z-mz)*E.n[1])*.6;if(d<fs){fs=d;fi=i}}}
  const bs=rnd(),bt=rnd(),rail=pick2([0x2b2b2b,0xd8d8d4,0x4a3526,0x2f4a3a]),par=bs<.4;
  ed.forEach((E,i)=>{if(!E)return;const{a,b,l,u,n:N}=E;wall(a[0],a[1],b[0],b[1]);if(ty===4)return;const w=max(1,round(l/2.9)),v0=(lo-1-hi)/fh,v1=(top-hi)/fh,blind=ty===0&&i!==fi&&lv>1&&lv<8&&l<16&&rnd()<.42&&!((r)=>r&&r.d<11)(nearRoad((a[0]+b[0])/2+N[0]*3,(a[1]+b[1])/2+N[1]*3,0));if(blind){G.q([a[0],lo-1,a[1]],[b[0],lo-1,b[1]],[b[0],top,b[1]],[a[0],top,a[1]],col,21,[cx,lo,cz]);return}const k=G.v(a[0],lo-1,a[1],N[0],0,N[1],col,m,sd,v0);G.v(b[0],lo-1,b[1],N[0],0,N[1],col,m,sd+w,v0);G.v(b[0],top,b[1],N[0],0,N[1],col,m,sd+w,v1);G.v(a[0],top,a[1],N[0],0,N[1],col,m,sd,v1);G.i.push(k,k+1,k+2,k,k+2,k+3);
   const W=l/w,front=i===fi,opp=l>7&&!front&&rnd()<.3;
   if(ty===0&&lv>=3&&w>=2&&l<34&&(front||opp)&&bt<.86){const cols=[];if(w>=5)cols.push([0,2],[w-2,w]);else if(w>=3)cols.push(bs<.5?[0,2]:[w-2,w]);else cols.push([0,2]);if(bs>.8&&w>=3){cols.length=0;cols.push([0,w])}
    for(let s=1;s<lv;s++){const y=hi+s*fh+.06;for(const[c0,c1]of cols){const t0=c0*W+.18,t1=c1*W-.18,o=1.25;obox(D,a,u,N,t0,t1,0,o,y-.16,y,CONC,21);if(par){obox(D,a,u,N,t0,t1,o-.10,o,y,y+.82,col,24);obox(D,a,u,N,t0,t0+.1,0,o-.1,y,y+.82,col,24,'3');obox(D,a,u,N,t1-.1,t1,0,o-.1,y,y+.82,col,24,'1');obox(D,a,u,N,t0-.02,t1+.02,o-.12,o+.02,y+.96,y+1.0,rail,31);}
      else{const P=(t,q,yy)=>[a[0]+u[0]*t+N[0]*q,yy,a[1]+u[1]*t+N[1]*q],R=(A,Bb,len)=>D.q([...A.slice(0,1),y,A[2]],[Bb[0],y,Bb[2]],[Bb[0],y+1,Bb[2]],[A[0],y+1,A[2]],rail,23,[cx,y,cz],[0,0,len,0,len,1,0,1]);R(P(t0,o-.05,y),P(t1,o-.05,y),t1-t0);R(P(t0,0,y),P(t0,o-.05,y),o);R(P(t1,0,y),P(t1,o-.05,y),o);obox(D,a,u,N,t0,t1,o-.075,o-.025,y+.98,y+1.02,rail,31)}
      const e=rnd();if(e<.10)dish(D,a,u,N,lerp(t0,t1,.2+rnd()*.6),o+.1,y+1.1);else if(e<.2){const q=lerp(t0,t1,rnd()*.5+.1);obox(D,a,u,N,q,q+.8,.1,.42,y+.1,y+.68,WHT,31)}else if(e<.32&&t1-t0>2)for(let c=0;c<5;c++){const q=lerp(t0+.2,t1-.6,c/5);obox(D,a,u,N,q,q+.32,o+.03,o+.05,y+.35-rnd()*.2,y+.92,pick2([0xe8e4da,0xb04a3a,0x3f6ea0,0xd8b850,0x4a4a55,0x7aa07a]),24)}}}}
   else if(ty===0&&lv>1)for(let s=shop?1:0;s<lv;s++)for(let c=0;c<w;c++)if(rnd()<.075)obox(D,a,u,N,(c+.5)*W+W*.32,(c+.5)*W+W*.32+.78,.06,.36,hi+s*fh+.35,hi+s*fh+.90,WHT,31);
   if(front&&ty===0&&!shop){const c=(floor(w/2)+.0)*W,t=clamp(c,.8,l-.8),g0=max(hi-.1,ground(a[0]+u[0]*t+N[0],a[1]+u[1]*t+N[1]));obox(D,a,u,N,t-.62,t+.62,0,.06,g0,g0+2.25,[.8,.79,.76],0);obox(D,a,u,N,t-.5,t+.5,.05,.085,g0,g0+2.12,pick2([0x4a2c1a,0x3a4046,0x5a3a22,0x6d7276]),31);obox(D,a,u,N,t-1,t+1,0,1.0,g0+2.45,g0+2.56,CONC,21)}
   if(shop&&(front||rnd()<.25)&&l>4)for(let c=0;c<w;c++){const t0=c*W+.1,t1=t0+W-.2,y=hi+2.32,P=(t,q,yy)=>[a[0]+u[0]*t+N[0]*q,yy,a[1]+u[1]*t+N[1]*q];if(rnd()<.62){const e=pickS(genL),h=.58;D.q(P(t1,.1,y),P(t0,.1,y),P(t0,.1,y+h),P(t1,.1,y+h),ONE1,6,[cx,y,cz],[e[0],e[3],e[2],e[3],e[2],e[1],e[0],e[1]]);obox(D,a,u,N,t0-.02,t1+.02,0,.095,y-.03,y+h+.03,[.2,.2,.2],31)}if(rnd()<.30){const c1=pick2([0xa53a2e,0x2f5f86,0x3e7a4e,0xc89a3a,0x7a3b56]),K=6;for(let k=0;k<K;k++){const A=lerp(t0,t1,k/K),Bb=lerp(t0,t1,(k+1)/K),cc=k%2?[.88,.86,.80]:c1;D.q(P(A,.05,y-.02),P(Bb,.05,y-.02),P(Bb,1.35,y-.45),P(A,1.35,y-.45),cc,24,[cx,-99,cz]);D.q(P(A,1.35,y-.45),P(Bb,1.35,y-.45),P(Bb,1.36,y-.65),P(A,1.36,y-.65),cc,24,[cx,y,cz])}}}
   if(l>5&&ty!==2){const t=.12;obox(D,a,u,N,t,t+.09,.02,.11,hi+.2,top-.1,[.72,.71,.68],31)}});
  {let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of p){x0=min(x0,q[0]);x1=max(x1,q[0]);z0=min(z0,q[1]);z1=max(z1,q[1])}for(let a=floor((x0-X0)/TC);a<=ceil((x1-X0)/TC);a++)for(let b=floor((z0-Z0)/TC);b<=ceil((z1-Z0)/TC);b++)if(a>=0&&b>=0&&a<NX&&b<NZ&&inPoly(p,X0+a*TC,Z0+b*TC))occ[b*NX+a]=1}
  for(const q of p)for(let a=0;a<=0;a++)for(let b=0;b<=0;b++){const i=round((q[0]-X0)/TC)+a,j=round((q[1]-Z0)/TC)+b;if(i>=0&&j>=0&&i<NX&&j<NZ)occ[j*NX+i]=1}
  {const i=round((cx-X0)/TC),j=round((cz-Z0)/TC);if(i>=0&&j>=0&&i<NX&&j<NZ)occ[j*NX+i]=1}
  if(ty===1){const r=clamp(best*.36,3,8),ld=[.50,.56,.58],st=[.93,.90,.83];const dm=(x,z,y,r)=>{const pr=[];for(let k=0;k<=14;k++){const a=k/14*PI/2;pr.push([max(.001,cos(a)*r),sin(a)*r*.86])}G.lat(pr,36,'y',[x,y,z],ld,31)};
   G.lat([[r*1.05,-.2],[r*1.05,1.5],[r*1.12,1.6],[r*1.02,1.75]],24,'y',[cx,top,cz],st,21);for(let k=0;k<12;k++){const a=k/12*2*PI;G.box(cx+cos(a)*(r*1.05-.3)-.32,cx+cos(a)*(r*1.05-.3)+.32,top+.3,top+1.25,cz+sin(a)*(r*1.05-.3)-.32,cz+sin(a)*(r*1.05-.3)+.32,[.12,.14,.16],5)}dm(cx,cz,top+1.7,r);G.lat([[.14,0],[.05,.5],[.16,.8],[.04,1.1],[.1,1.3],[.01,2.1]],8,'y',[cx,top+1.6+r*.86,cz],[.85,.65,.2],22);
   for(let i=0;i<4;i++){const q=p[floor(i*n/4)],k=.55;dm(lerp(cx,q[0],k),lerp(cz,q[1],k),top+.1,r*.36)}
   const a=p[0],k=1.6/hypot(a[0]-cx,a[1]-cz),mx=a[0]-(a[0]-cx)*k,mz=a[1]-(a[1]-cz)*k,H=hi+24;G.box(mx-1.5,mx+1.5,lo-1,hi+5,mz-1.5,mz+1.5,st,21);G.lat([[1.5,5],[1.0,6.2],[.95,17.2],[1.15,17.6],[1.75,18.2],[1.8,18.35],[1.75,18.4],[1.72,19.3],[1.66,19.3],[1.66,18.4],[.85,18.4],[.82,24],[1.0,24.1],[1.05,24.3]],20,'y',[mx,hi,mz],st,21);G.lat([[1.08,0],[.75,1.6],[.3,4.2],[.03,6]],20,'y',[mx,H+.3,mz],ld,31);G.lat([[.12,0],[.03,.5],[.1,.8],[.01,1.6]],8,'y',[mx,H+6.1,mz],[.85,.65,.2],22)}
  const RCOL={0:[0x9a4a34,0xae5638,0xbd6240,0xc9774e][rs],1:0xa5a29a,2:0xd6d8d6,3:0x7fcdb4,4:0x8fae7a,5:[0x8e3a34,0xa04540,0xb0504a,0xb65c50][rs]},rc=hex(RCOL[rk]).map(v=>clamp(v*(.92+rnd()*.14),0,1)),met=rk===2||rk===3||rk===5||ty===2,sq=n===4,hip=ty!==1&&ty!==4&&sq&&(rk===0||rk===5||(ty===2&&best<60)),man_=ty!==1&&ty!==4&&!hip&&(rk===0||rk===3||rk===5||rk===4)&&best<90;
  if(man_){const ins=(d,y)=>p.map((q,i)=>{const a=ed[(i+n-1)%n]||ed[i],b=ed[i]||ed[(i+n-1)%n];if(!a||!b)return[q[0],y,q[1]];let nx=a.n[0]+b.n[0],nz=a.n[1]+b.n[1];const k=max(.5,(nx*nx+nz*nz)/2);return[q[0]+nx/k*d,y,q[1]+nz/k*d]}),dd=clamp(best*.16,1.2,3.2),A=ins(.6,top+.05),Bq=ins(-dd,top+dd*.5),mt=met?30:10,ix=Bq.map(v=>G.v(v[0],v[1],v[2],0,1,0,rc,met?30:21));for(const t of earcut(p))G.i.push(ix[t]);for(let i=0;i<n;i++){const j=(i+1)%n;if(!ed[i])continue;G.q(A[i],A[j],Bq[j],Bq[i],rc,mt,[cx,top-6,cz]);G.q(A[i],A[j],[A[j][0],top-.17,A[j][2]],[A[i][0],top-.17,A[i][2]],WHT,24,[cx,top,cz]);G.q([A[i][0],top-.17,A[i][2]],[A[j][0],top-.17,A[j][2]],[p[j][0],top-.12,p[j][1]],[p[i][0],top-.12,p[i][1]],WHT,24,[cx,top+50,cz])}}
  else if(hip){const L=(i,j)=>hypot(p[i][0]-p[j][0],p[i][1]-p[j][1]);const o=L(0,1)>=L(1,2)?0:1,q=[0,1,2,3].map(i=>p[(i+o)%4]),E=q.map(a=>{const d=hypot(a[0]-cx,a[1]-cz);return[a[0]+(a[0]-cx)/d*.85,top+.05,a[1]+(a[1]-cz)/d*.85]}),W=min(L(1,2),L(0,1)),ry=top+W*.25;
    const m1=[(E[1][0]+E[2][0])/2,0,(E[1][2]+E[2][2])/2],m0=[(E[0][0]+E[3][0])/2,0,(E[0][2]+E[3][2])/2],k=clamp(W*.42/max(L(0,1),L(1,2)),0,.49),r0=[lerp(m0[0],m1[0],k),ry,lerp(m0[2],m1[2],k)],r1=[lerp(m0[0],m1[0],1-k),ry,lerp(m0[2],m1[2],1-k)],c=[cx,top-3,cz],mt=met?30:10;
    G.q(E[0],E[1],r1,r0,rc,mt,c);G.q(E[2],E[3],r0,r1,rc,mt,c);G.q(E[1],E[2],r1,null,rc,mt,c);G.q(E[3],E[0],r0,null,rc,mt,c);
    for(let i=0;i<4;i++){const a=E[i],b=E[(i+1)%4],dn=v=>[v[0],v[1]-.2,v[2]];G.q(a,b,dn(b),dn(a),WHT,24,[cx,top,cz]);const A=q[i],Bb=q[(i+1)%4];G.q(dn(a),dn(b),[Bb[0],top-.15,Bb[1]],[A[0],top-.15,A[1]],WHT,24,[cx,top+50,cz])}
    if(ty===0){const t=rnd(),h=lerp(top,ry,.7),px=lerp(r0[0],r1[0],t),pz=lerp(r0[2],r1[2],t);if(rnd()<.8){D.box(px-.35,px+.35,h-.6,ry+.9,pz-.35,pz+.35,hex(0xb07a62),21);D.box(px-.45,px+.45,ry+.9,ry+1.0,pz-.45,pz+.45,CONC,21)}if(rnd()<.35)ant(D,lerp(r0[0],r1[0],.8),ry-.1,lerp(r0[2],r1[2],.8))}}
  else{const y=top-(ty===4?0:.75),rcol=ty===4?hex(0x8b9aa5):met||rk===4?rc:[.62,.60,.57],ix=p.map(q=>G.v(q[0],y,q[1],0,1,0,rcol,ty===4||met?30:21));for(const t of earcut(p))G.i.push(ix[t]);
    if(ty!==4)for(const E of ed)if(E){obox(G,E.a,E.u,E.n,-.02,E.l+.02,-.18,.025,top-.05,top+.07,CONC,21);G.q([E.a[0],y,E.a[1]],[E.b[0],y,E.b[1]],[E.b[0],top,E.b[1]],[E.a[0],top,E.a[1]],col,24,[E.a[0]+E.n[0]*9,y,E.a[1]+E.n[1]*9])}
    if(ty===0){if(best>9){const s=1.5;D.box(cx-s,cx+s,y,y+2.5,cz-s,cz+s,col,24);D.box(cx-s-.15,cx+s+.15,y+2.5,y+2.62,cz-s-.15,cz+s+.15,CONC,21)}for(let k=0;k<1+lv/2;k++){const q=p[floor(rnd()*n)],t=.35+rnd()*.35,x=lerp(cx,q[0],t),z=lerp(cz,q[1],t),e=rnd();if(e<.5){D.h([[x-1,y+.35,z+.6],[x+1,y+.35,z+.6],[x+1,y+.35,z+.65],[x-1,y+.35,z+.65],[x-1,y+1.5,z-.6],[x+1,y+1.5,z-.6],[x+1,y+1.5,z-.55],[x-1,y+1.5,z-.55]],[.10,.13,.22],5);D.lat([[.001,-1],[.28,-1],[.28,1],[.001,1]],10,'x',[x,y+1.75,z-.75],[.85,.86,.88],31);D.box(x-.9,x-.85,y,y+1.6,z-.7,z-.65,[.5,.5,.5],31);D.box(x+.85,x+.9,y,y+1.6,z-.7,z-.65,[.5,.5,.5],31)}else if(e<.75)D.lat([[.6,0],[.62,.1],[.6,1.1],[.3,1.25],[.001,1.27]],12,'y',[x,y,z],pick2([0x4d7fb0,0xe0e0da,0x4a4a4a]),0);else dishR(D,x,y,z)}if(rnd()<.6)ant(D,cx+.8,y+2.5,cz)}
    if(ty===4)for(const q of p)G.box(q[0]-.15,q[0]+.15,lo-1,top,q[1]-.15,q[1]+.15,hex(0x9a9a9a),31)}}}
const ONE1=[1,1,1],pickS=a=>a[floor(rnd()*a.length)];
const ant=(D,x,y,z)=>{D.box(x-.02,x+.02,y,y+2.2,z-.02,z+.02,[.5,.5,.5],31);for(let i=0;i<5;i++)D.box(x-.4+i*.05,x+.4-i*.05,y+1.6+i*.13,y+1.62+i*.13,z-.01,z+.01,[.6,.6,.6],31)};
function dishR(D,x,y,z){D.box(x-.03,x+.03,y,y+.8,z-.03,z+.03,[.5,.5,.5],31);dishM(D,[x,y+1.05,z+.1])}
function dishM(D,c){const d=norm([.35,.62,.8]),u=norm(cross([0,1,0],d)),v=cross(d,u),n=14,P=(r,i)=>{const a=i/n*2*PI,h=r*r*.55;return[c[0]+(u[0]*cos(a)+v[0]*sin(a))*r+d[0]*h,c[1]+(u[1]*cos(a)+v[1]*sin(a))*r+d[1]*h,c[2]+(u[2]*cos(a)+v[2]*sin(a))*r+d[2]*h]};for(let i=0;i<n;i++)D.q(P(.45,i),P(.45,i+1),c,null,[.80,.79,.76],0,[c[0]-d[0]*9,c[1]-d[1]*9,c[2]-d[2]*9]);const f=[c[0]+d[0]*.5,c[1]+d[1]*.5,c[2]+d[2]*.5];D.box(f[0]-.04,f[0]+.04,f[1]-.04,f[1]+.04,f[2]-.04,f[2]+.04,[.3,.3,.3],31)}
const dish=(D,a,u,n,t,q,y)=>dishM(D,[a[0]+u[0]*t+n[0]*q,y+.2,a[1]+u[1]*t+n[1]*q]);
function mkWires(){for(const b of buildings){if(b.ty||b.lv<2||rnd()<.45)continue;const o=buildings[(buildings.indexOf(b)+1+floor(rnd()*5))%buildings.length];if(!o||o===b||o.ty)continue;const d=hypot(o.cx-b.cx,o.cz-b.cz);if(d<12||d>42)continue;const at=(b,o)=>{let k=null,m=1e9;for(const q of b.p){const e=hypot(q[0]-o.cx,q[1]-o.cz);if(e<m){m=e;k=q}}return[k[0],min(b.top-.8,b.hi+9),k[1]]},A=at(b,o),B=at(o,b),l=hypot(A[0]-B[0],A[2]-B[2]);if(l<4)continue;const D=chunk(2,A[0],A[2]),w=.018,px=-(B[2]-A[2])/l*w,pz=(B[0]-A[0])/l*w,P=t=>[lerp(A[0],B[0],t),lerp(A[1],B[1],t)-l*.05*4*t*(1-t),lerp(A[2],B[2],t)];for(let i=0;i<8;i++){const a=P(i/8),c=P((i+1)/8);D.q([a[0]-px,a[1],a[2]-pz],[a[0]+px,a[1],a[2]+pz],[c[0]+px,c[1],c[2]+pz],[c[0]-px,c[1],c[2]-pz],[.1,.1,.1],27);D.q([a[0],a[1]-w,a[2]],[a[0],a[1]+w,a[2]],[c[0],c[1]+w,c[2]],[c[0],c[1]-w,c[2]],[.1,.1,.1],27)}}}
const pick2=a=>hex(a[floor(rnd()*a.length)]);

function mkTerrain(){
 const st=DATA.poi.find(p=>p[0].includes('Stadyumu')),cs=new Float32Array(NX*NZ*3),nr=new Float32Array(NX*NZ*3),pv=new Float32Array(NX*NZ),fo=new Float32Array(NX*NZ);
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const n=j*NX+i,x=X0+i*TC,z=Z0+j*TC,h=T[n],gx=(T[j*NX+min(NX-1,i+1)]-T[j*NX+max(0,i-1)])/16,gz=(T[min(NZ-1,j+1)*NX+i]-T[max(0,j-1)*NX+i])/16,l=hypot(gx,1,gz);nr.set([-gx/l,1/l,-gz/l],n*3);
  let u=0;for(let q=-1;q<=1;q++)for(let r=-1;r<=1;r++)u+=occ[clamp(j+q,0,NZ-1)*NX+clamp(i+r,0,NX-1)];cs.set([noise(x/90,z/90),clamp(u*.035+(GC[n]===1?.42:0),0,.62),GC[n]===3?1:(1-ss(.5,1.6,h))*(flat[n]?.35:1)],n*3);let a=0,b=0;for(let q=-1;q<=1;q++)for(let r=-1;r<=1;r++){const k=clamp(j+q,0,NZ-1)*NX+clamp(i+r,0,NX-1),w=q||r?.06:.52;a+=w*(GC[k]===2?1:0);b+=w*TD[k]/3}pv[n]=a;fo[n]=b}
 const rd=new Float32Array(NX*NZ).fill(99);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const r=river(X0+i*TC,Z0+j*TC);if(r&&r.x>-468)rd[j*NX+i]=r.d-.2||.01}
 const N=32;for(let J=0;J<NZ-1;J+=N)for(let I=0;I<NX-1;I+=N){const g=chunk(0,X0+I*TC+1,Z0+J*TC+1),w=min(N,NX-1-I),h=min(N,NZ-1-J),o=g.n;
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){const n=(J+j)*NX+I+i,k=n*3;g.v(X0+(I+i)*TC,T[n],Z0+(J+j)*TC,nr[k],nr[k+1],nr[k+2],[cs[k],cs[k+1],cs[k+2]],3,pv[n],fo[n])}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=(J+j)*NX+I+i;if(max(T[n],T[n+1],T[n+NX],T[n+NX+1])<-3&&rd[n]>50)continue;const a=o+j*(w+1)+i;if(min(rd[n],rd[n+1],rd[n+NX],rd[n+NX+1])>0)g.i.push(a,a+1,a+w+1,a+1,a+w+2,a+w+1);else{const cut=(A,M)=>{const O=[];for(let e=0;e<3;e++){const p=M[e],q=M[(e+1)%3],dp=rd[p],dq=rd[q];if(dp>0)O.push(A[e]);if(dp>0!==dq>0){const t=dp/(dp-dq),L=(u,v)=>lerp(u,v,t),hi=dp>0?T[p]:T[q],x=L(X0+p%NX*TC,X0+q%NX*TC),z=L(Z0+floor(p/NX)*TC,Z0+floor(q/NX)*TC);let y=hi;for(const o of[[0,0],[3,0],[-3,0],[0,3],[0,-3]]){const R=roadH(x+o[0],z+o[1],1);if(R===R)y=min(y,R-.45)}O.push(g.v(x,y,z,0,1,0,[L(cs[p*3],cs[q*3]),L(cs[p*3+1],cs[q*3+1]),0],3,L(pv[p],pv[q]),L(fo[p],fo[q])))}}for(let e=1;e<O.length-1;e++)g.i.push(O[0],O[e],O[e+1])};cut([a,a+1,a+w+1],[n,n+1,n+NX]);cut([a+1,a+w+2,a+w+1],[n+1,n+NX+1,n+NX])}}}
 const far=(i,j,dx,dz,di,dj)=>{const n=j*NX+i,m=(j+dj)*NX+i+di;if(max(T[n],T[m])<0)return;const x=X0+i*TC,z=Z0+j*TC,g=chunk(0,clamp(x,X0+1,-X0-1),clamp(z,Z0+1,-Z0-1)),a=[x,T[n],z],b=[x+di*TC,T[m],z+dj*TC];let p=[a,b];for(let k=1;k<=6;k++){const f=k/6,H=(v,s)=>v[1]*(1-f*.3)+(noise((v[0]+dx*f)/420+7,(v[2]+dz*f)/420)-.25)*230*f,q=[a,b].map(v=>[v[0]+dx*f,max(1,H(v)),v[2]+dz*f]);g.q(p[0],p[1],q[1],q[0],[.5,.02,0],3,[x,-9999,z],[0,.6,0,.6,0,.6,0,.6]);p=q}};
 for(let i=0;i<NX-4;i+=4){far(i,0,0,-2400,4,0);far(i,NZ-1,0,2400,4,0)}for(let j=0;j<NZ-4;j+=4){far(NX-1,j,2400,0,0,4);far(0,j,-2400,0,0,4)}}

const inAsph=(x,z,e,m=0)=>{const g=rgrid.get(key(floor(x/RC),floor(z/RC)));if(g)for(const s of g)if(s.e!==e){const t=clamp(((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2,0,1);if(s.z&&abs(s.ah+(s.bh-s.ah)*t-FRY)>3)continue;if(hypot(x-s.ax-s.dx*t,z-s.az-s.dz*t)<s.e.hw+m)return true}return false};
function frameAt(e,s){const o=onEdge(e,s,{}),a=onEdge(e,s-3,{}),b=onEdge(e,s+3,{});const ux=b.x-a.x,uz=b.z-a.z,l=hypot(ux,uz)||1;FRY=o.h;return{x:o.x,z:o.z,h:o.h,ux:ux/l,uz:uz/l,rx:-uz/l,rz:ux/l}}
const parkG=new Map();
function mkRoads(){mkDecks();const AS=[.24,.24,.25,.30,.36,.38],WH=[.93,.92,.88],CB=[.80,.78,.74];
 for(const e of edges){const hw=e.hw,ST=[];for(let s=0;s<e.len;){ST.push(s);s+=(s<24||s>e.len-26)?2.5:5}ST.push(e.len);const Fr=ST.map(s=>frameAt(e,s)),V=(f,t,y=0,fl=1)=>{const x=f.x+f.rx*t,z=f.z+f.rz*t;let h=roadH(x,z,fl,f.h);if(h!==h)h=f.h;return[x,h+y,z]},as=[AS[e.c],AS[e.c],AS[e.c]];
  const X=[-hw,-hw/2,0,hw/2,hw],rows=Fr.map(f=>X.map(t=>V(f,t)));
  for(let i=0;i<ST.length-1;i++){const A=rows[i],B=rows[i+1],g=chunk(0,A[2][0],A[2][2]),r=[A[2][0],-9999,A[2][2]];for(let k=0;k<4;k++){const u0=X[k]/hw,u1=X[k+1]/hw;g.q(A[k],A[k+1],B[k+1],B[k],as,2,r,[u0,ST[i],u1,ST[i],u1,ST[i+1],u0,ST[i+1]])}}
  // kaldırım + bordür: kavşakta başka yolun asfaltına girmeden kesilir
  for(const sd of[-1,1]){const ok=s=>{const f=frameAt(e,s);for(const t of[hw+.05,hw+SW*.55,hw+SW-.05])if(inAsph(f.x+f.rx*t*sd,f.z+f.rz*t*sd,e,.02))return false;return true};const runs=[];let st=-1;const N=max(2,ceil(e.len/1.2));let pv=false;for(let i=0;i<=N;i++){const s=e.len*i/N,o=ok(s);if(o!==pv){let a=e.len*max(0,i-1)/N,b=s;if(i>0)for(let k=0;k<6;k++){const m=(a+b)/2;ok(m)===o?b=m:a=m}if(o)st=i?b:0;else runs.push([st,a])}pv=o}if(pv)runs.push([st,e.len]);
   for(const[a,b]of runs){if(b-a<.25)continue;const S=[a];for(const s of ST)if(s>a+.4&&s<b-.4)S.push(s);S.push(b);const Q=S.map(s=>{const f=frameAt(e,s),c=e.c<5?CURB:0;return[V(f,sd*hw),V(f,sd*hw,c),V(f,sd*(hw+.16),c),V(f,sd*(hw+SW),c),V(f,sd*(hw+SW),-0),f]});
    for(let i=0;i<S.length-1;i++){const A=Q[i],B=Q[i+1],g=chunk(0,A[1][0],A[1][2]),dn=[A[1][0],-9999,A[1][2]],c=[A[3][0],A[1][1]-.05,A[3][2]];if(e.c<5){g.q(A[0],B[0],B[1],A[1],CB,28,c);g.q(A[1],A[2],B[2],B[1],CB,28,dn);g.q(A[2],A[3],B[3],B[2],CB,16,dn)}else g.q(A[1],A[3],B[3],B[1],[.6,.5,0],3,dn,[0,0,0,0,0,0,0,0]);
     const sm=(S[i]+S[i+1])/2,ov=onBr(e,sm)||overRiver((A[3][0]+B[3][0])/2,(A[3][2]+B[3][2])/2),o=(v,f)=>[v[0]+f.rx*sd*.12,ov?v[1]-1.15:min(terr(v[0],v[2]),v[1])-1,v[2]+f.rz*sd*.12],a1=A[3],b1=B[3],ob=o(b1,B[5]),oa=o(a1,A[5]);g.q(a1,b1,ob,oa,[.8,.78,.74],!ov&&a1[1]-oa[1]>1.75?17:21,A[1],[0,0,1,0,1,2,0,2]);
     if(ov||(a1[1]-oa[1]>3.0&&e.c<5)){const T0=ov?-99:terr(a1[0]+A[5].rx*sd*3,a1[2]+A[5].rz*sd*3);if(a1[1]-T0>1.6){const R=(p,y)=>[p[0]-A[5].rx*sd*.1,p[1]+y,p[2]-A[5].rz*sd*.1],l=S[i+1]-S[i];g.q(R(a1,0),R(b1,0),R(b1,.95),R(a1,.95),[.35,.42,.40],23,null,[0,0,l,0,l,1,0,1])}}}
    if(e.c<5)for(const k of[0,Q.length-1]){const A=Q[k],g=chunk(0,A[1][0],A[1][2]);g.q(A[0],A[1],A[3],[A[3][0],A[3][1]-CURB,A[3][2]],CB,28,Q[k?0:Q.length-1][1])}}}
  // çizgiler
  const J0=nodes[e.a].e.length>2,J1=nodes[e.b].e.length>2,m0=J0?11:0,m1=e.len-(J1?11:0),strip=(t,w,s0,s1)=>{const n=max(1,ceil((s1-s0)/5));for(let i=0;i<n;i++){const a=frameAt(e,lerp(s0,s1,i/n)),b=frameAt(e,lerp(s0,s1,(i+1)/n)),g=chunk(0,a.x,a.z);g.q(V(a,t-w,.012),V(a,t+w,.012),V(b,t+w,.012),V(b,t-w,.012),WH,18,[a.x,-9999,a.z])}};
  if(m1-m0>6){if(e.c===0||(e.o&&e.c<3)){strip(-hw+.35,.07,m0,m1);strip(hw-.35,.07,m0,m1);if(hw>4.5)for(let s=m0+2;s<m1-4;s+=9)strip(0,.065,s,s+3.4)}else if(e.c===2){for(let s=m0+1;s<m1-3;s+=6)strip(0,.06,s,s+3);strip(-hw+.25,.05,m0,m1);strip(hw-.25,.05,m0,m1)}else if(e.c===3&&e.len>60)for(let s=m0+2;s<m1-3;s+=8)strip(0,.05,s,s+2.6)}
  // yaya geçidi
  if(e.c===2||e.c===0||(e.c===3&&hypot(rows[0][2][0]+250,rows[0][2][2]-330)<520))if(e.len>46)for(const[J,s]of[[J0,9],[J1,e.len-9]])if(J&&rnd()<.7){const n=floor(hw*2/.95);for(let i=0;i<n;i++){const t=-hw+.5+(i+.25)*(hw*2-.6)/n;strip(t,.24,s-1.5,s+1.5)}}
  if(e.c<4)for(let s=14,k=0;s<e.len-10;s+=e.c===3?46:34,k++){const o=frameAt(e,s),sd=k%2&&e.c>1?-1:1,x=o.x+o.rx*sd*(hw+1.75),z=o.z+o.rz*sd*(hw+1.75);if(clear(x,z,e)&&!BRP.some(b=>hypot(b[0]-x,b[1]-z)<18))prop('pole',x,z,atan2(-o.rx*sd,-o.rz*sd))}
  if(e.c>1&&e.c<5)for(let s=30+rnd()*70;s<e.len-12;s+=60+rnd()*140){const o=frameAt(e,s),sd=rnd()<.5?-1:1,x=o.x+o.rx*sd*(hw+1.2),z=o.z+o.rz*sd*(hw+1.2);if(clear(x,z,e)){const t=rnd();if(t<.45)prop('bin',x,z,atan2(o.rx,o.rz)+PI);else if(t<.75)for(let q=0;q<4;q++)prop('box',x+rnd()*1.2-.6,z+rnd()*1.2-.6,rnd()*6);else for(let q=0;q<3;q++)prop('cone',x+o.ux*q*2.2-o.rx*sd*1.3,z+o.uz*q*2.2-o.rz*sd*1.3,0)}}
  // park etmiş arabalar (Kozlu usulü: iki teker kaldırımda)
  if(e.c>1&&e.c<5&&e.len>34)for(const sd of[1,-1])for(let s=15+rnd()*12;s<e.len-15;s+=5.4+(rnd()<.38?rnd()*1.2:6+rnd()*34)){const o=frameAt(e,s),x=o.x+o.rx*sd*(hw+.42),z=o.z+o.rz*sd*(hw+.42);if(!clear(x,z,e))continue;if((pgrid.get(key(floor(x/PC),floor(z/PC)))||[]).some(p=>hypot(p.x-x,p.z-z)<2.6))continue;const dz=buildings.some?0:0,t=rnd(),dir=rnd()<.82?sd:-sd,y=atan2(o.ux*dir,o.uz*dir);if(noise(o.x/130+31,o.z/130)<.40&&e.c>2)continue;const c={m:t<.42?'sedan':t<.9?'hatch':'minibus',x,z,yaw:y+(rnd()-.5)*.05,col:PCOL[floor(rnd()*PCOL.length)],wl:-1,pk:1,v:0,vx:0,vz:0,w:0,p:0,wa:rnd()*6,gp:0,gr:0};c.half=c.m==='sedan'?1.3:c.m==='hatch'?1.1:1.7;c.wid=c.m==='minibus'?.97:.82;c.y=0;put(parkG,key(floor(x/PC),floor(z/PC)),c)}}
 for(const n of nodes){if(n.e.length<2)continue;const E=n.e.reduce((a,b)=>a.hw>b.hw?a:b),h=n.e.length===2?min(...n.e.map(e=>e.hw)):E.hw,a=AS[E.c],g=chunk(0,n.x,n.z);for(let i=0;i<18;i++){const P=t=>{const x=n.x+cos(t)*h,z=n.z+sin(t)*h;return[x,(v=>v===v?v:n.h)(roadH(x,z,1)),z]};g.q([n.x,roadH(n.x,n.z,1),n.z],P(i/18*2*PI),P((i+1)/18*2*PI),null,[a,a,a],2,[n.x,-9999,n.z],[2,0,2,0,2,0,2,0])}}}
const PCOL=[0xd9d9d6,0xb9bcc0,0x8e1f1f,0x27466e,0x222326,0x6d7276,0xe8e6de,0x2f5d46,0x9a7b4f,0xb0552a,0x4c6f8f].map(hex),ceil=Math.ceil;
const clear=(x,z,e)=>{const g=rgrid.get(key(floor(x/RC),floor(z/RC)));if(g)for(const s of g)if(s.e!==e){const t=clamp(((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2,0,1);if(s.z&&abs(s.ah+(s.bh-s.ah)*t-FRY)>3)continue;if(hypot(x-s.ax-s.dx*t,z-s.az-s.dz*t)<s.e.hw+.6)return false}return true};
const PC=64,pgrid=new Map(),props=[];
function prop(t,x,z,yaw){const p={t,x,z,y:ground(x,z,FRY),yaw,hit:0};p.h=p.y;p.x0=x;p.z0=z;p.yaw0=yaw;props.push(p);put(pgrid,key(floor(x/PC),floor(z/PC)),p)}
const trees=[],tgrid=new Map();
function mkTrees(){const DN=[.02,.17,.40,.66],put1=(x,z,h,kd,sc,wm)=>{const v=.72+rnd()*.5;trees.push({x,z,y:h,k:kd,s:sc,a:rnd()*6.28,col:kd===2?[v*.9,v,v*.9]:[v*lerp(.85,1.25,wm),v,v*.8]});put(tgrid,key(floor(x/WC),floor(z/WC)),{x,z})};
 for(let j=2;j<NZ-2;j++)for(let i=2;i<NX-2;i++){const n=j*NX+i,d=TD[n];if(rnd()>DN[d]||occ[n]||GC[n]===3||(GC[n]===2&&d<2))continue;const x=X0+(i+rnd()-.5)*TC,z=Z0+(j+rnd()-.5)*TC,h=terr(x,z);if(h<2)continue;const r=nearRoad(x,z,0);if(r&&r.d<r.e.hw+3.2)continue;const rv=river(x,z);if(rv&&rv.d<3)continue;
  const pine=noise(x/160+40,z/160+3),kd=rnd()<ss(.45,.68,pine)*.8+.04?2:rnd()<.62?0:1;put1(x,z,h,kd,(kd===2?.78:.85)+rnd()*.7+(d>1?.18:0),rnd())}
 // sahil yolu boyunca çam sırası
 for(const e of edges)if(e.c===0)for(let s=6;s<e.len;s+=9){const o=frameAt(e,s);if(o.x<-140||o.x>470||o.z>-60||o.z<-1250)continue;for(const sd of[1,-1]){const x=o.x+o.rx*sd*(e.hw+4.2),z=o.z+o.rz*sd*(e.hw+4.2);if(x-o.x>0)continue;if(nearRoad(x,z,1).d<HW[0]+3.4)continue;put1(x,z,terr(x,z),2,.55+rnd()*.2,rnd())}}}

// ───────── tabela atlası + yer adları ─────────
const atlas=document.createElement('canvas');atlas.width=atlas.height=4096;const ax=atlas.getContext('2d');let aN=0;
function label(txt,bg,fg,o={}){const i=aN++,x=(i%8)*512,y=floor(i/8)*64;ax.fillStyle=bg;ax.fillRect(x,y,512,64);ax.fillStyle=fg;ax.textAlign='center';ax.textBaseline='middle';let s=o.s||44;do{ax.font=`${o.w||800} ${s}px "Avenir Next Condensed","Arial Narrow",Arial,sans-serif`;s-=2}while(ax.measureText(txt).width>480&&s>12);ax.fillText(txt,x+256,y+34);return[x/4096+.0005,y/4096+.0005,(x+512)/4096-.0005,(y+64)/4096-.0005]}
const L_TAXI=label('TAKSİ','#ffc21a','#14130f',{s:58}),L_PLATE=label('67 T 0067','#f5f5f0','#111',{s:60}),L_KAPALI=label('YOL KAPALI','#c22','#fff'),L_PL2=label('67 KZ 541','#f5f5f0','#111',{s:60}),L_CHK=(()=>{const i=aN++,x=(i%8)*512,y=floor(i/8)*64;for(let a=0;a<32;a++)for(let b=0;b<4;b++){ax.fillStyle=(a+b)&1?'#14130f':'#ffc21a';ax.fillRect(x+a*16,y+b*16,16,16)}return[x/4096+.0005,y/4096+.0005,(x+512)/4096-.0005,(y+64)/4096-.0005]})();
function mkSigns(){const SK=/^(shop|amenity=(pharmacy|bank|post|rest|cafe|fast|fuel|clinic|school|bus|town|cinema|food|kinder))|tourism=(hotel|guest)/,used=new Set();
 const C=[['#c8202f','#fff'],['#1c4f9c','#fff'],['#f3c518','#1a1a1a'],['#14683a','#fff'],['#f4ecd8','#7a1f1f'],['#222','#ffc21a']];
 for(const[n,k,x,z]of DATA.poi){if(!SK.test(k)||aN>505)continue;let bb=null,bs=1e9;for(const B of buildings){const d=hypot(B.cx-x,B.cz-z);if(d>60||used.has(B))continue;for(let i=0;i<B.p.length;i++){const a=B.p[i],b=B.p[(i+1)%B.p.length],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<4)continue;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,r=nearRoad(mx,mz,1);if(!r||r.d>28)continue;const nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l,f=((r.x-mx)*nx+(r.z-mz)*nz)/(r.d||1);if(f<.5)continue;const s=d+r.d*1.5;if(s<bs){bs=s;bb=[B,a,b,l,nx,nz]}}}
  if(!bb)continue;const[B,a,b,l,nx,nz]=bb;used.add(B);const ph=k.includes('pharmacy'),c=ph?['#d3121f','#fff']:C[floor(rnd()*C.length)],uv=label((ph?'E  ':'')+n.toLocaleUpperCase('tr'),c[0],c[1]),w=min(l-.6,8),h=w/8*1.15,y=max(B.hi,ground((a[0]+b[0])/2+nx*3,(a[1]+b[1])/2+nz*3))+2.7,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,mx=(a[0]+b[0])/2+nx*.18,mz=(a[1]+b[1])/2+nz*.18,g=chunk(2,mx,mz);
  signs.push([n,mx,mz,nx,nz]);const P=(t,yy)=>[mx+ux*t,yy,mz+uz*t];/* dışarıdan bakınca sol taraf +u */g.q(P(w/2,y),P(-w/2,y),P(-w/2,y+h),P(w/2,y+h),[1,1,1],6,[B.cx-nx*50,y,B.cz-nz*50],[uv[0],uv[3],uv[2],uv[3],uv[2],uv[1],uv[0],uv[1]])}}
const PLACES=[],signs=[];
function mkPlaces(){const W={'Kozlu Halk Plajı':'Kozlu Halk Plajı','Kozlu Otogarı':'Kozlu Otogarı','Kozlu Kaymakamlığı':'Kozlu Kaymakamlığı','T.T.K. Kozlu Müessesesi':'TTK Kozlu Müessesesi','Kozlu Yeni Belediye Sarayı':'Kozlu Belediyesi','Kozlu Semt Polikliniği':'Kozlu Semt Polikliniği','Kozlu Ilce Stadyumu':'Kozlu İlçe Stadyumu','Pazar Alanı':'Pazar yeri','Karaca Aqua Park':'Karaca Aqua Park','Macera Adası':'Macera Adası','Kılıç Camii':'Kılıç Camii','Kılıç İlkokulu':'Kılıç İlkokulu','Kılıç Dere İçi Camii':'Kılıç Dere İçi Camii','Fatih Camii':'Fatih Camii','Kocatepe Ortaokulu':'Kocatepe Ortaokulu','Selimiye Camii':'Selimiye Camii','İncivez Cami':'İncivez Camii','Zonguldak Fen Lisesi':'Zonguldak Fen Lisesi','Zonguldak Bülent Ecevit Üniversitesi Merkez Kampüsü':'BEÜ Merkez Kampüsü','Bülent Ecevit Üniversitesi İncirharmanı Kampüsü':'BEÜ İncirharmanı Kampüsü','Zonguldak polis evi':'Zonguldak Polisevi','Moda Life Cafe & Restaurant':'Moda Life Cafe','Şaban Bilgin Parkı':'Şaban Bilgin Parkı','Opet Kozlu':'Opet Kozlu','Zeko Köfte':'Zeko Köfte','Vali Tevfik Başakar İlköğretim Okulu':'Vali Tevfik Başakar Okulu','Kozlu Sanayi Sitesi':'Kozlu Sanayi Sitesi','Sendika Camii':'Sendika Camii','Ora Cafe':'Ora Cafe','T.T.K. Misafirhanesi':'TTK Misafirhanesi','Rotary Park':'Rotary Park','19 Mayis 100. Yıl İlköğretim Okulu':'19 Mayıs 100. Yıl Okulu','Kılıç Sineması':'Kılıç Sineması','Kozlu Tören Alanı':'Kozlu Tören Alanı','Güney':'Güney Mahallesi','Taşbaca':'Taşbaca Mahallesi','19 Mayıs':'19 Mayıs Mahallesi','Kılıç':'Kılıç Mahallesi','Merkez':'Merkez Mahallesi','Fatih':'Fatih Mahallesi'};
 for(const[n,k,x,z]of DATA.poi)if(W[n]&&!PLACES.some(p=>p.n===W[n])){const r=nearRoad(x,z,9,e=>e.c>1&&e.len>30);if(!r)continue;PLACES.push(mkSpot(W[n],r,x,z))}}
function mkSpot(n,r,x,z){const e=r.e,s=clamp(r.s,min(12,e.len/2),max(e.len-12,e.len/2)),o=onEdge(e,s);let sd=((x-o.x)*-o.uz+(z-o.z)*o.ux)>=0?1:-1;const f=e.hw+1.5;return{n,e,s,x:o.x,z:o.z,px:o.x-o.uz*sd*f,pz:o.z+o.ux*sd*f,h:o.h,sd}}
const HOODS=DATA.poi.filter(p=>/place=(suburb|neigh)/.test(p[1])).map(p=>[p[0],p[2],p[3]]);
const hood=(x,z)=>{let b='',d=1e9;for(const h of HOODS){const q=hypot(h[1]-x,h[2]-z);if(q<d){d=q;b=h[0]}}return b};

const boat=(x,z,a,s,c)=>boatY(x,z,a,s,c,0);
function boatY(x,z,a,s,c,y0){const g=chunk(2,clamp(x,X0,-X0),clamp(z,Z0,-Z0)),f=[sin(a),cos(a)],P=(u,y,w)=>[x+(f[0]*w+f[1]*u)*s,y0+y*s,z+(f[1]*w-f[0]*u)*s];g.h([P(-.6,-.4,-2.4),P(.6,-.4,-2.4),P(.3,-.4,2),P(-.3,-.4,2),P(-1,.7,-2.6),P(1,.7,-2.6),P(.1,1,3.2),P(-.1,1,3.2)],c,0);g.h([P(-.6,.7,-1.6),P(.6,.7,-1.6),P(.6,.7,0),P(-.6,.7,0),P(-.5,1.9,-1.5),P(.5,1.9,-1.5),P(.5,1.9,-.2),P(-.5,1.9,-.2)],[.93,.92,.88],0)}
