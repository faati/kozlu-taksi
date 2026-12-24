// ───────── durum ─────────
const G={on:false,paused:false,t:0,hour:16.6,rain:0,rainT:0,cash:+(localStorage.kozluCash||0),done:+(localStorage.kozluDone||0),stars:+(localStorage.kozluStars||0),cam:0,view:0,mute:false};
const save=()=>{try{localStorage.kozluCash=round(G.cash);localStorage.kozluDone=G.done;localStorage.kozluStars=G.stars}catch(e){}};
const K={},IN={thr:0,brk:0,st:0,hb:0,burn:0};
const car={x:0,z:0,y:0,vy:0,yaw:0,vx:0,vz:0,w:0,steer:0,vl:0,vs:0,air:0,p:0,pv:0,r:0,rv:0,h:0,hv:0,gp:0,gr:0,spin:0,slip:0,rpm:900,gear:1,dmg:0,wa:0,caps:[1,1,1,1],lat:0,lon:0,drift:0,airT:0};
const CA=1.24,CB=1.2,LW=CA+CB,K2=1.75;
const fric=()=>G.rain>.4?.74:1;
function wheelsH(c){const f=[sin(c.yaw),cos(c.yaw)],l=[f[1],-f[0]],q=(a,b)=>ground(c.x+f[0]*a+l[0]*b,c.z+f[1]*a+l[1]*b,c.y);return[q(1.24,.7),q(1.24,-.7),q(-1.2,.7),q(-1.2,-.7)]}
function placeCar(e,s,dir=1){const o=onEdge(e,s),off=e.o?0:e.hw*.45*dir;if(e.o)dir=1;car.y=o.h;car.x=o.x-o.uz*off;car.z=o.z+o.ux*off;car.yaw=atan2(o.ux*dir,o.uz*dir);Object.assign(car,{vx:0,vz:0,w:0,vy:0,air:0,p:0,pv:0,r:0,rv:0,h:0,hv:0,steer:0});const h=wheelsH(car);car.y=(h[0]+h[1]+h[2]+h[3])/4;camS.init=0}
const sat=x=>sin(1.4*Math.atan(x));
function stepCar(dt){const c=car,fx=sin(c.yaw),fz=cos(c.yaw),lx=fz,lz=-fx;let vl=c.vx*fx+c.vz*fz,u=c.vx*lx+c.vz*lz;const v=hypot(c.vx,c.vz),mu=fric();
 // direksiyon: hızla daralan açı + kayarken kendiliğinden kontra
 const beta=v>4&&vl>1?atan2(u,vl):0,mx=lerp(.62,.13,ss(0,38,v)),tgt=clamp(IN.st*mx+clamp(beta,-.7,.7)*(abs(beta)>.07?.55:0),-.72,.72);c.steer+=clamp(tgt-c.steer,-dt*(IN.st?3.6:5),dt*(IN.st?3.6:5));
 const H=wheelsH(c),g=(H[0]+H[1]+H[2]+H[3])/4;
 let ax=0,ayF=0,ayR=0;
 const grade=clamp((H[0]+H[1]-H[2]-H[3])/2/LW,-.6,.6);
 let rev=IN.brk&&vl<.6&&!IN.thr;
 if(!c.air){const Nf=9.81*(CB/LW)-c.lon*.2,Nr=9.81*(CA/LW)+c.lon*.2,mF=1.24*mu*max(Nf,1),mR=1.13*mu*max(Nr,1);
  let drv=0,brk=0;
  if(IN.thr)drv=min(5.6,125/max(abs(vl),1))*IN.thr;if(rev)drv=-min(4,30/max(abs(vl),1))*IN.brk*(vl>-9);else if(IN.brk)brk=8.8*IN.brk*mu;
  let cap=mR,capF=mF,fr=drv;c.spin=0;
  if(IN.burn){fr=mR*.82;cap=mR*.34;c.spin=1}else if(abs(drv)>mR*.9){cap=mR*.62;c.spin=.5;fr=clamp(drv,-mR,mR)}else cap=sqrt(max(mR*mR-drv*drv*.75,mR*mR*.35));
  const sv=clamp(vl*2.5,-1,1);
  if(IN.hb){fr=-sv*mR*.62;cap=mR*.36}
  if(brk){fr-=sv*brk;cap*=.8;capF*=.86}
  const den=max(abs(vl),1.6),aF=atan2(u+c.w*CA,den)-c.steer*(vl<-.3?-1:1),aR=atan2(u-c.w*CB,den);
  ayF=-capF*sat(aF*8);ayR=-cap*sat(aR*8.5);c.slip=abs(aR)*min(1,v/5);
  ax=fr-sv*.35-vl*abs(vl)*.0017-(IN.thr||rev||IN.burn?0:sv*.7)-9.81*grade*(v<.4&&!IN.thr&&!rev?0:1);
  const cs=cos(c.steer),sn=sin(c.steer);const Fl=ayF*cs+ayR,Fx=ax-ayF*sn*(vl<-.3?-1:1);
  c.vx+=(fx*Fx+lx*Fl)*dt;c.vz+=(fz*Fx+lz*Fl)*dt;c.w+=(CA*ayF*cs-CB*ayR)/K2*dt;c.w-=c.w*(IN.burn&&IN.st?.25:1.1)*dt;if(IN.burn&&v<7)c.w+=IN.st*3.4*dt;c.w=clamp(c.w,-3.6,3.6);
  if(v<1.5&&!IN.burn){const k=min(1,dt*14),wt=vl*Math.tan(c.steer)/LW;c.w+=(wt-c.w)*k;const du=(c.w*CB-u)*k;c.vx+=lx*du;c.vz+=lz*du}
  if(v<.5&&!IN.thr&&!rev&&!IN.burn){c.vx*=1-min(1,dt*12);c.vz*=1-min(1,dt*12)}
  c.lat+=(Fl-c.lat)*min(1,dt*10);c.lon+=(clamp(fr-sv*(brk?0:.35),-9,7)-c.lon)*min(1,dt*9)}
 else{c.lat*=.98;c.lon*=.98;c.slip=0;c.spin=IN.thr||IN.burn?.4:0;c.airT+=dt}
 // düşey: tümsekte ve yokuş başında havalanır
 const old=c.y,ny=c.y+(c.vy-9.81*dt)*dt;
 if(ny>g+.03){c.air=1;c.vy-=9.81*dt;c.y=ny}else{const gv=c.air?0:clamp((g-old)/dt,-9,9);if(c.air){const im=-c.vy;if(im>1.2){c.hv-=im*.9;c.pv+=im*.12;snd.thud(im/8)}if(im>7)hurt((im-7)*4);if(c.airT>.45)onAir(c.airT);c.vy=0}else c.vy+=(gv-c.vy)*min(1,dt*18);c.y+=(g-c.y)*(g-c.y>.02?min(1,dt*30):1);c.air=0;c.airT=0}
 const k=c.air?1.2:14;c.gp+=((c.air?c.gp+.05:atan2(H[2]+H[3]-H[0]-H[1],2*LW))-c.gp)*min(1,dt*k);c.gr+=((c.air?c.gr:atan2(H[0]+H[2]-H[1]-H[3],2.8))-c.gr)*min(1,dt*k);
 // yaylı kasa (Driver usulü yaylanma)
 c.pv+=(-c.lon*1.35-c.p*92-c.pv*7)*dt;c.p+=c.pv*dt;c.rv+=(c.lat*1.75-c.r*96-c.rv*6.2)*dt;c.r+=c.rv*dt;c.hv+=(-c.h*150-c.hv*9)*dt;c.h=clamp(c.h+c.hv*dt,-.2,.22);c.p=clamp(c.p,-.16,.16);c.r=clamp(c.r,-.2,.2);
 c.x+=c.vx*dt;c.z+=c.vz*dt;c.yaw+=c.w*dt;c.vl=vl;c.vs=u;c.wa+=(c.spin===1?28:IN.hb&&!c.air?0:vl)*dt/.31;
 // istinat duvarı: önümüz bir basamaktan yüksekse duvar say
 for(const s of[1.9,-1.9]){const px=c.x+fx*s,pz=c.z+fz*s,q=ground(px,pz,c.y)-c.y,sl=grade*s;if(q-sl>1.25&&(c.vx*fx+c.vz*fz)*s>0){const V=c.vx*fx+c.vz*fz;if(abs(V)>2)crash(abs(V),px,c.y+.5,pz);c.vx-=fx*V*1.3;c.vz-=fz*V*1.3;c.x-=fx*V*dt*2;c.z-=fz*V*dt*2}}
 // vites / devir
 const sp=abs(vl),gs=[0,9,17,26,60];while(c.gear<4&&sp>gs[c.gear]+.8)c.gear++;while(c.gear>1&&sp<gs[c.gear-1]-1.5)c.gear--;const rt=c.spin>=.5?5600:900+4600*clamp(sp/[0,10,18.5,28,42][c.gear],0,1.1)+(IN.thr?500:0);c.rpm+=(rt-c.rpm)*min(1,dt*9);
 if(abs(c.x)>2090||abs(c.z)>1690){c.x=clamp(c.x,-2090,2090);c.z=clamp(c.z,-1690,1690);c.vx*=.2;c.vz*=.2;toast('Kozlu burada bitiyor',1.4)}
 const rv_=river(c.x,c.z);if((g<-.35&&c.y<.1)||(rv_&&rv_.d<0&&c.y<rv_.l+.15)){toast((rv_&&rv_.d<0?'Dereye':'Denize')+' uçtun!\nKurtarma: 250 ₺',3);G.cash=max(0,G.cash-250);hurt(12);splash(c.x,c.z);comfort(-40);reset()}}
// darbe: p noktası, n normali (bize doğru), e sekme
function impulse(c,px,pz,nx,nz,vn,im=1,e=.28){const rx=px-c.x,rz=pz-c.z,rn=rz*nx-rx*nz,j=-(1+e)*vn/(im+rn*rn/K2);c.vx+=nx*j;c.vz+=nz*j;c.w+=rn*j/K2;return j}
function hitWalls(c,isP){const fx=sin(c.yaw),fz=cos(c.yaw),r=c.wid||.84;for(const o of[c.half||1.3,0,-(c.half||1.3)]){const x=c.x+fx*o,z=c.z+fz*o,k=key(floor(x/WC),floor(z/WC));
  const res=(qx,qz,R)=>{let dx=x-qx,dz=z-qz,d=hypot(dx,dz);if(d>=R||d<1e-6)return;dx/=d;dz/=d;c.x+=dx*(R-d);c.z+=dz*(R-d);const vx=c.vx+c.w*(z-c.z),vz=c.vz-c.w*(x-c.x),vn=vx*dx+vz*dz;if(vn<0){impulse(c,x-dx*r,z-dz*r,dx,dz,vn);const tx=-dz,tz=dx,vt=c.vx*tx+c.vz*tz,f=min(abs(vt),-vn*.3)*Math.sign(vt);c.vx-=tx*f;c.vz-=tz*f;if(isP&&vn<-1.2)crash(-vn,qx,c.y+.6,qz)}};
  const g=wgrid.get(k);if(g)for(const s of g){const dx=s.bx-s.ax,dz=s.bz-s.az,t=clamp(((x-s.ax)*dx+(z-s.az)*dz)/(dx*dx+dz*dz),0,1);res(s.ax+dx*t,s.az+dz*t,r)}
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=tgrid.get(key(floor(x/WC)+a,floor(z/WC)+b));if(q)for(const s of q)res(s.x,s.z,r+.3)}}}
let lastHit=-9;
function crash(v,x,y,z){snd.crash(min(1,v/12));for(let i=0;i<min(24,v*2);i++)part(x,y,z,rr(-3,3),rr(1,4),rr(-3,3),1,.75,.3,1,.09,rr(.3,.7),9);camS.shake=min(.5,v*.03);if(G.t-lastHit<.25)return;lastHit=G.t;hurt(max(0,v-2.5)*1.1);comfort(-v*2.2);if(v>5)for(let i=0;i<4;i++)if(car.caps[i]&&R()<.3){car.caps[i]=0;capsF.push({x:x,y:y,z:z,vx:car.vx*.7+rr(-2,2),vy:rr(2,4),vz:car.vz*.7+rr(-2,2),a:0,t:8})}
 if(job&&job.st==='ride'&&v>4)say(job.who.n,pick(['Aman şoför bey, yavaş!','Allah korusun, ne yapıyorsun!','Kafamı cama vurdum yahu!','Sağ salim inersem kurban keseceğim.']))}
function hurt(d){car.dmg=min(100,car.dmg+d);if(car.dmg>=100){const f=600;G.cash=max(0,G.cash-f);car.dmg=0;car.caps=[1,1,1,1];if(job)endJob(false,'Müşteri başka taksiye bindi');toast('Şahin yolda kaldı!\nÇekici ve tamir: '+f+' ₺',4);reset();save()}}
function reset(){const r=nearRoad(car.x,car.z,1)||nearRoad(car.x,car.z,5)||nearRoad(car.x,car.z,40);if(!r)return;const d=sin(car.yaw)*r.ux+cos(car.yaw)*r.uz>=0?1:-1;placeCar(r.e,r.s,d)}
function onAir(t){toast('Uçtuk! '+t.toFixed(1).replace('.',',')+' sn',1.4);if(job&&job.st==='ride'){if(job.who.k==='gaz'){job.fun+=t*22;say(job.who.n,pick(['Uçuyoruz be!','İşte bu! Bir daha!']))}else comfort(-t*14)}}

// ───────── parçacıklar, izler ─────────
const parts=[],capsF=[],marks=[];
function part(x,y,z,vx,vy,vz,r,g,b,a,s,t,gr=0){if(parts.length<900)parts.push({x,y,z,vx,vy,vz,r,g,b,a,s,t,T:t,gr})}
function splash(x,z){for(let i=0;i<90;i++)part(x+rr(-2,2),.2,z+rr(-2,2),rr(-4,4),rr(3,10),rr(-4,4),.85,.92,.95,.7,.5,rr(.6,1.6),9);snd.thud(1)}
const lastM=[null,null];
function fxStep(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t-=dt;if(p.t<=0){parts[i]=parts[parts.length-1];parts.pop();continue}p.vy-=p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(!p.gr){p.s+=dt*1.6;p.vx*=.97;p.vz*=.97}}
 for(let i=capsF.length-1;i>=0;i--){const c=capsF[i];c.t-=dt;c.vy-=9.8*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.a+=dt*12;const g=ground(c.x,c.z)+.1;if(c.y<g){c.y=g;c.vy=abs(c.vy)*.45;c.vx*=.9;c.vz*=.9}if(c.t<0)capsF.splice(i,1)}
 const c=car,m=pose(c.x,c.y,c.z,c.yaw,c.gp,c.gr),sk=!c.air&&(c.slip>.16||c.spin>=.5||(IN.hb&&abs(c.vl)>3)||(IN.brk&&c.vl>9));
 for(let i=0;i<2;i++){const p=xf(m,i?-.68:.68,.03,-1.2);if(sk&&roadH(p[0],p[2])===roadH(p[0],p[2])){if(lastM[i]&&hypot(p[0]-lastM[i][0],p[2]-lastM[i][2])>.3){marks.push([lastM[i],p]);if(marks.length>1400)marks.shift();lastM[i]=p}else if(!lastM[i])lastM[i]=p;if(G.rain<.5&&R()<(c.spin===1?.7:.35)&&(c.spin===1||c.slip>.25||IN.hb))part(p[0],p[1]+.15,p[2],rr(-.6,.6),rr(.3,1),rr(-.6,.6),.8,.8,.8,.32,.7,rr(.6,1.4))}else lastM[i]=null}
 if(G.rain>.4&&hypot(c.vx,c.vz)>7&&R()<.6)for(const s of[.7,-.7]){const p=xf(m,s,.1,-1.5);part(p[0],p[1],p[2],c.vx*.3+rr(-.6,.6),rr(.5,1.6),c.vz*.3+rr(-.6,.6),.75,.78,.8,.22,.5,.5)}
 if(c.dmg>55&&R()<(c.dmg-50)/120){const p=xf(m,0,.9,1.4);const d=c.dmg>80?.2:.7;part(p[0],p[1],p[2],c.vx*.5+rr(-.3,.3),rr(1,2),c.vz*.5+rr(-.3,.3),d,d,d,.4,.5,1.3)}
 snd.skid=sk?clamp(c.slip*1.6+(c.spin?.45:0)+(IN.hb?.3:0),.15,1)*(G.rain>.5?.4:1):0}

// ───────── savrulan eşyalar ─────────
const PR={pole:.2,bin:.55,box:.35,cone:.25},wild=[];
function hitProps(){const c=car,fx=sin(c.yaw),fz=cos(c.yaw);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const g=pgrid.get(key(floor(c.x/PC)+a,floor(c.z/PC)+b));if(g)for(const p of g){if(p.hit)continue;const dx=p.x-c.x,dz=p.z-c.z,l=dx*fx+dz*fz,s=dx*fz-dz*fx,r=PR[p.t];if(abs(l)<2.1+r&&abs(s)<.82+r&&abs(p.y-c.y)<2){const v=hypot(c.vx,c.vz);if(p.t==='pole'){if(v>7){c.vx*=.72;c.vz*=.72;crash(v*.45,p.x,p.y+1,p.z)}else{const q=hypot(dx,dz)||1,vn=(c.vx*dx+c.vz*dz)/q;if(vn>0){c.vx-=dx/q*vn*1.2;c.vz-=dz/q*vn*1.2}continue}}else{c.vx*=p.t==='bin'?.86:.985;c.vz*=p.t==='bin'?.86:.985;snd.thud(p.t==='bin'?.7:.25);if(p.t==='bin')hurt(1)}
   p.hit=G.t;p.a=0;p.b=0;p.vx=c.vx*rr(.8,1.2)+rr(-1,1);p.vz=c.vz*rr(.8,1.2)+rr(-1,1);p.vy=p.t==='pole'?1.5:rr(1.5,4)*min(1,v/8);p.wa=rr(2,6)*min(1,v/8);p.yaw=p.t==='pole'?atan2(c.vx,c.vz):p.yaw;wild.push(p)}}}}
function stepProps(dt){for(let i=wild.length-1;i>=0;i--){const p=wild[i];if(G.t-p.hit>90&&hypot(p.x0-car.x,p.z0-car.z)>400){Object.assign(p,{x:p.x0,z:p.z0,y:p.h,yaw:p.yaw0,hit:0,a:0});wild.splice(i,1);continue}if(G.t-p.hit>5)continue;p.vy-=9.8*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.a=p.t==='pole'?min(1.5,p.a+p.wa*dt):p.a+p.wa*dt;const g=ground(p.x,p.z)+(p.t==='pole'?.12:.05);if(p.y<g){p.y=g;p.vy=abs(p.vy)*.3;p.vx*=.86;p.vz*=.86;p.wa*=.85}}}

// ───────── trafik ─────────
const cars=[],COL=[0xd9d9d6,0xb9bcc0,0x8e1f1f,0x27466e,0x1d1e20,0x6d7276,0xe8e6de,0x2f5d46,0x9a7b4f,0xc05a2a].map(hex);
const TY=[['sedan',1.3,.84],['hatch',1.1,.82],['sedan',1.3,.84],['hatch',1.1,.82],['minibus',1.7,.97],['kamyon',2,1.05]];
function spawn(near){for(let t=0;t<14;t++){const a=R()*2*PI,d=rr(near?50:150,340),x=car.x+cos(a)*d,z=car.z+sin(a)*d,r=nearRoad(x,z,1,e=>e.len>25&&(e.c<4||R()<.25));if(!r)continue;const dd=hypot(r.x-car.x,r.z-car.z);if(dd<(near?40:130))continue;if(!near&&dd<230&&dot(norm([r.x-camS.e[0],0,r.z-camS.e[2]]),camS.d)>.6)continue;const dir=r.e.o?1:R()<.5?1:-1;if(cars.some(c=>hypot(c.x-r.x,c.z-r.z)<18))continue;
  let T=R()<.05&&r.e.c<4?['kamyon',2,1.05,pick(COL)]:R()<.07&&r.e.c<4?['dolmus',2.15,1,hex(0xf2f2ee)]:pickCar(R);const c={gr:0,m:T[0],half:T[1],wid:T[2],col:T[3],e:r.e,s:r.s,dir,v:4,vx:0,vz:0,w:0,yaw:atan2(r.ux*dir,r.uz*dir),wl:0,stuck:0,k:rr(.85,1.12),p:0,r:0,wa:0,gp:0};const q=laneP(c,0);c.x=q[0];c.z=q[1];c.y=ground(c.x,c.z,r.h);c.no=++aracNo;if(cars.some(q=>abs(q.x-c.x)<7&&abs(q.z-c.z)<7&&icIce(q,c)))continue;cars.push(c);return}}
const _o={};
function laneP(c,ahead){let e=c.e,s=c.s+ahead*c.dir;const o=onEdge(e,s,_o),off=e.o?(c.k>1?-1:1)*(e.hw>4.5?2.2:DBL.has(e.id)?e.hw*.48:0):e.hw*.47,rx=-o.uz*c.dir,rz=o.ux*c.dir;return[o.x+rx*off,o.z+rz*off,o.ux*c.dir,o.uz*c.dir]}
function nextEdge(c){const n=nodes[c.dir>0?c.e.b:c.e.a],opt=[];for(const e of n.e)for(const d of[1,-1]){if((d>0?nodes[e.a]:nodes[e.b])!==n||(e.o&&d<0)||(e===c.e&&d===-c.dir)||e.c===5)continue;const p=onEdge(e,d>0?min(8,e.len):max(0,e.len-8),{}),q=onEdge(c.e,c.dir>0?c.e.len:0,{}),al=(p.ux*q.ux+p.uz*q.uz)*d*c.dir;opt.push([e,d,(1.3+al)*(e.c<3?3:1)*(e.len<14?.5:1)])}
 let W=0;for(const o of opt)W+=max(.02,o[2]);let r=R()*W;for(const o of opt){r-=max(.02,o[2]);if(r<=0)return o}return null}
// gideceği yol önceden belli: kavşağın ötesindeki şeridi de görür
const sonraki=c=>c.nx===undefined?c.nx=nextEdge(c):c.nx,_y={};
function yolu(c,a){const rem=c.dir>0?c.e.len-c.s:c.s;if(a<=rem)return laneP(c,a);const n=sonraki(c);if(!n)return laneP(c,rem);_y.e=n[0];_y.dir=n[1];_y.k=c.k;_y.s=n[1]>0?0:n[0].len;return laneP(_y,min(a-rem,n[0].len))}
// kavşakta yol verme: şeritler kesişiyorsa önce varan geçer, eşitlikte büyük yol, sonra numara. Döner: durma çizgisine mesafe ya da 1e9
let aracNo=0;
// burun buruna kalanlar: arkası boş olan geri çekilir, öteki geçer (iç içe girmeyi yine son emniyet önler)
const sirasi=(c,q)=>q.geri>0||q.mola>0;
const arkaBos=c=>{const f=sin(c.yaw),g=cos(c.yaw),D=q=>{const dx=q.x-c.x,dz=q.z-c.z,l=dx*f+dz*g;return l<0&&l>-c.half-8&&abs(dx*g-dz*f)<1.9&&abs(q.y-c.y)<3};return!D(car)&&!cars.some(q=>q!==c&&D(q))};
function geriCekil(c){if(c.stuck<2.5||c.geri>0||c.mola>0)return;for(const q of cars){if(q===c||q.wl||q.v>.3||q.stuck<1.5||q.geri>0||q.mola>0||abs(q.y-c.y)>3||hypot(q.x-c.x,q.z-c.z)>9.5||(q.e===c.e&&q.dir===c.dir&&abs(q.s-c.s)>2.5))continue;if(arkaBos(c)&&(c.no>q.no||!arkaBos(q))){c.geri=rr(2.6,3.6);return}}}
function yolVer(c){const u=8+c.v*1.7,P=[];let dur=1e9;for(const q of cars){if(q===c||q.wl||abs(q.x-c.x)>32||abs(q.z-c.z)>32||abs(q.y-c.y)>3.5||(q.e===c.e&&q.dir===c.dir)||(q.e===c.e&&!c.e.o&&min(c.s,c.e.len-c.s,q.s,q.e.len-q.s)>8))continue;if(!P.length)for(let a=0;a<=u;a+=1.5)P.push(yolu(c,a));
  const w=8+q.v*1.7,R_=c.wid+q.wid+.35;let A=-1,B=0;ara:for(let i=0;i<P.length;i++)for(let b=0;b<=w;b+=1.5){const t=yolu(q,b),dx=t[0]-P[i][0],dz=t[1]-P[i][1];if(dx*dx+dz*dz<R_*R_){A=i*1.5;B=b;break ara}}
  if(A<0||(A<.5&&B>1)||sirasi(c,q))continue;const ben=A/(c.v+2.5)+c.e.c*.35,o=B/(q.v+2.5)+q.e.c*.35;if((B<.5&&A>=.5)||ben>o+.05||(abs(ben-o)<=.05&&c.no>q.no))dur=min(dur,A)}return dur}
const loose=[];
function slide(c,dt){c.wl-=dt;const f=[sin(c.yaw),cos(c.yaw)],V=c.vx*f[0]+c.vz*f[1],u=c.vx*f[1]-c.vz*f[0],dv=clamp(-u,-7*dt,7*dt),db=clamp(-V,-3.5*dt,3.5*dt);c.vx+=f[1]*dv+f[0]*db;c.vz+=-f[0]*dv+f[1]*db;c.w*=1-2*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;c.yaw+=c.w*dt;hitWalls(c);c.y+=(ground(c.x,c.z,c.y)-c.y)*min(1,dt*12);}
const parkNear=(x,z,r=1)=>{const o=[],a=floor(x/PC),b=floor(z/PC);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const g=parkG.get(key(a+i,b+j));if(g)for(const c of g){if(!c.y)setPark(c);o.push(c)}}return o};
function setPark(c){const f=[sin(c.yaw),cos(c.yaw)],q=(a,b)=>ground(c.x+f[0]*a+f[1]*b,c.z+f[1]*a-f[0]*b,c.y||c.h0),A=q(1.2,.7),B=q(1.2,-.7),C=q(-1.2,.7),D=q(-1.2,-.7);c.y=(A+B+C+D)/4;c.gp=atan2(C+D-A-B,4.8);c.gr=atan2(A+C-B-D,2.8)}
function clearPark(p){for(const[k,g]of parkG){const n=g.filter(c=>hypot(c.x-p.x,c.z-p.z)>9.5&&hypot(c.x-p.px,c.z-p.pz)>6);if(n.length!==g.length)parkG.set(k,n)}}
function stepTraffic(dt){for(let i=loose.length-1;i>=0;i--){const c=loose[i];slide(c,dt);setPark(c);if(c.wl<=0){c.wl=-1;c.vx=c.vz=c.w=0;loose.splice(i,1)}}while(cars.length<G.nc)if(cars.length===(spawn(G.t<1),cars.length)&&R()<.5)break;
 for(let i=cars.length-1;i>=0;i--){const c=cars[i],d=hypot(c.x-car.x,c.z-car.z);if(d>430||(c.stuck>14&&d>60)||(c.stuck>9&&d>25&&dot(norm([c.x-camS.e[0],0,c.z-camS.e[2]]),camS.d)<.3)||(c.wl<0&&(d>150||(d>35&&G.t-(c.kz||0)>20&&dot(norm([c.x-camS.e[0],0,c.z-camS.e[2]]),camS.d)<.3)))){cars.splice(i,1);continue}
  if(c.wl){ // çarpılmış, serbest kayıyor
   if(c.wl>0){slide(c,dt);if(c.wl<=0){const r=nearRoad(c.x,c.z,1);if(c.big||!r||r.d>r.e.hw){c.wl=-1;c.kz=G.t;c.vx=c.vz=0}else{c.wl=0;c.nx=undefined;c.on=null;c.geri=c.mola=0;c.e=r.e;c.s=r.s;c.dir=r.e.o?1:(sin(c.yaw)*r.ux+cos(c.yaw)*r.uz>0?1:-1);c.v=0}}}continue}
  const fx=sin(c.yaw),fz=cos(c.yaw);let vt=SPD[c.e.c]*c.k*(G.rain>.5?.85:1);const rem=c.dir>0?c.e.len-c.s:c.s,nd=nodes[c.dir>0?c.e.b:c.e.a];if(nd.e.length>2&&c.e.c>1)vt=min(vt,5+rem*.35);
  const o=yolu(c,10),turn=1-(o[2]*fx+o[3]*fz);vt*=1/(1+turn*3);
  let bl=null;const see=(x,z,ov)=>{const dx=x-c.x,dz=z-c.z,l=dx*fx+dz*fz,s=abs(dx*fz-dz*fx);if(l>0&&l<7+c.half+c.v*1.25&&s<1.75){vt=min(vt,max(0,(l-c.half-3.6)*.9+max(0,ov)));bl=1}};
  if(d<60){see(car.x,car.z,(car.vx*fx+car.vz*fz)*.8);if(cust&&cust.vis)see(cust.x,cust.z,0)}for(const q of cars)if(q!==c&&abs(q.x-c.x)<35&&abs(q.z-c.z)<35&&abs(q.y-c.y)<3.5&&!(q.e===c.e&&q.dir!==c.dir&&!q.wl&&!c.e.o)&&!(!q.wl&&sirasi(c,q))&&!(q.e===c.e&&q.dir===c.dir&&!q.wl&&((q.s-c.s)*c.dir||c.no-q.no)<0))see(q.x,q.z,(q.v||0)*(sin(q.yaw)*fx+cos(q.yaw)*fz)*.9);
  {const D=yolVer(c);if(D<1e8){vt=min(vt,max(0,(D-c.half-2.2)*.9));bl=1}}
  geriCekil(c);if(c.mola>0){c.mola-=dt;vt=0;bl=0}
  const a=clamp((vt-c.v)*1.6,-8,2.6);c.v=max(0,c.v+a*dt);c.p+=(-a*.012-c.p)*min(1,dt*6);
  if(c.geri>0){c.geri-=dt;c.v=-1.6;c.p*=.9;bl=0;c.stuck=0;if(c.geri<=0)c.mola=2.6}
  if(c.tut){bl=1;c.tut=0}
  if(c.v<.4&&bl){c.stuck+=dt;if(d<25&&c.stuck>2.5&&R()<dt*.35)snd.horn2(d)}else c.stuck=max(0,c.stuck-dt*2);
  const e0=c.e,s0=c.s,d0=c.dir,n0=c.nx,x0=c.x,z0=c.z,w0=c.yaw;c.s+=c.v*c.dir*dt;if(c.v<0&&(c.dir>0?c.s<0:c.s>c.e.len)){if(c.on){const u=c.on;c.on=null;c.nx=[c.e,c.dir];c.e=u[0];c.dir=u[1];c.s=c.dir>0?c.e.len:0}else{c.s=c.dir>0?0:c.e.len;c.geri=0;c.mola=2;c.v=0}}else if(c.v>=0&&(c.s<0||c.s>c.e.len)){const over=c.dir>0?c.s-c.e.len:-c.s,n=sonraki(c);c.nx=undefined;c.on=n?[c.e,c.dir]:null;if(n){c.e=n[0];c.dir=n[1];c.s=c.dir>0?over:c.e.len-over}else if(!c.e.o){c.s=c.dir>0?c.e.len:0;c.dir=-c.dir}else{cars.splice(i,1);continue}}
  const q=laneP(c,0),ox=c.x,oz=c.z,f=min(1,dt*(2+c.v*.5));c.x+=q[2]*c.v*dt;c.z+=q[3]*c.v*dt;c.x+=(q[0]-c.x)*f;c.z+=(q[1]-c.z)*f;const h=laneP(c,3.5),yt=atan2(h[0]-c.x,h[1]-c.z);if(c.v>.3)c.yaw+=angd(yt-c.yaw)*min(1,dt*6);
  // son emniyet: başka arabanın içine giriyorsa ilerleme
  for(const q of cars)if(q!==c&&!q.wl&&abs(q.x-c.x)<7&&abs(q.z-c.z)<7&&abs(q.y-c.y)<2&&icIce(c,q)&&(hypot(q.x-c.x,q.z-c.z)<hypot(q.x-x0,q.z-z0)+1e-4||!icIce({x:x0,z:z0,yaw:w0,half:c.half,wid:c.wid},q))){c.e=e0;c.s=s0;c.dir=d0;c.nx=n0;c.x=x0;c.z=z0;c.yaw=w0;if(c.geri>0){c.geri=0;c.mola=2}c.v=0;c.tut=1;break}
  c.vx=(c.x-ox)/dt;c.vz=(c.z-oz)/dt;c.wa+=c.v*dt/.31;
  const F=ground(c.x+fx*1.2,c.z+fz*1.2,c.y),B=ground(c.x-fx*1.2,c.z-fz*1.2,c.y);c.y+=((F+B)/2-c.y)*min(1,dt*15);c.gp+=(atan2(B-F,2.4)-c.gp)*min(1,dt*10)}}
function hitCars(){const c=car,f=[sin(c.yaw),cos(c.yaw)];for(const q of[...cars,...parkNear(c.x,c.z)]){if(abs(q.x-c.x)>6||abs(q.z-c.z)>6||abs(q.y-c.y)>1.8)continue;const g=[sin(q.yaw),cos(q.yaw)];for(const a of[1.3,0,-1.3])for(const b of[q.half,0,-q.half]){const ax=c.x+f[0]*a,az=c.z+f[1]*a,bx=q.x+g[0]*b,bz=q.z+g[1]*b;let dx=ax-bx,dz=az-bz,d=hypot(dx,dz),r=.84+q.wid;if(d>=r||d<1e-4)continue;dx/=d;dz/=d;const pen=r-d;c.x+=dx*pen*.5;c.z+=dz*pen*.5;q.x-=dx*pen*.5;q.z-=dz*pen*.5;const px=ax-dx*.84,pz=az-dz*.84,vx=c.vx+c.w*(pz-c.z)-q.vx-q.w*(pz-q.z),vz=c.vz-c.w*(px-c.x)-q.vz+q.w*(px-q.x),vn=vx*dx+vz*dz;if(vn>=0)continue;
   const im=q.m==='kamyon'?.35:q.m==='minibus'||q.m==='dolmus'?.65:1,rn=(pz-c.z)*dx-(px-c.x)*dz,rm=(pz-q.z)*dx-(px-q.x)*dz,j=-1.25*vn/(1+rn*rn/K2+im+im*rm*rm/2);c.vx+=dx*j;c.vz+=dz*j;c.w+=rn*j/K2;q.vx-=dx*j*im;q.vz-=dz*j*im;q.w-=rm*j*im/2;if(vn<-1.2){q.wl=max(q.wl,1.2+R());if(q.pk&&!loose.includes(q))loose.push(q);q.big=q.big||vn<-9;crash(-vn*.8,px,c.y+.6,pz);snd.horn2(4)}}}}

// ───────── yayalar ─────────
const peds=[];
function kenaraAt(p){const dx=p.x-car.x,dz=p.z-car.z;if(abs(dx)>3||abs(dz)>3||abs(p.y-car.y)>1.6)return null;const f=sin(car.yaw),g=cos(car.yaw),l=dx*f+dz*g,s=dx*g-dz*f,L=2.32,W=1.08;if(abs(l)>=L||abs(s)>=W)return null;const C=[[W-s,g,-f],[-W-s,g,-f],[L-l,f,g],[-L-l,f,g]].sort((a,b)=>abs(a[0])-abs(b[0])).map(([k,a,b])=>[a*k,b*k]),bos=(m,e)=>!evde(p.x+m[0],p.z+m[1],.15)&&(e||asf(p.x+m[0],p.z+m[1],p.y)<0),m=C.find(q=>bos(q,0))||C.find(q=>bos(q,1))||C[0];p.x+=m[0];p.z+=m[1];return m}
// kaldırımdan hiç inmezler: yaka() nereye basılabileceğini metre metre söyler
function pedEkle(e,s,sd,dir,o={}){const a=yaka(e,sd),i=round(s);if(!a[i]||bosluk(a,i,1)+bosluk(a,i,-1)<14)return null;const k=onEdge(e,i,{}),q=sd*(e.hw+a[i]),p={e,s:i,dir,sd,a,o:0,dx:0,dz:0,dur:0,v:rr(.9,1.6),col:pick(COL),ph:R()*9,run:0,x:k.x-k.uz*q,z:k.z+k.ux*q,y:k.h,yaw:atan2(k.ux*dir,k.uz*dir),...o};peds.push(p);return p}
// kavşak köşesi: yola inmeden varılabilen komşu kaldırım
function pedKose(p){const n=nodes[p.dir>0?p.e.b:p.e.a],opt=[];if((p.dir>0?p.e.len-p.s:p.s)>16)return false;for(const e of n.e){if(e===p.e||e.c<2||e.c>4)continue;const f=nodes[e.a]===n?1:-1;for(const sd of[1,-1]){const a=yaka(e,sd);let i=f>0?0:a.length-1,k=0;while(k<16&&i>=0&&i<a.length&&!a[i]){i+=f;k++}if(!a[i]||bosluk(a,i,f)<9)continue;const o=onEdge(e,i,{}),q=sd*(e.hw+a[i]),x=o.x-o.uz*q,z=o.z+o.ux*q,d=hypot(x-p.x,z-p.z);if(d>11||abs(o.h-p.y)>1.5)continue;let ok=1;for(let t=.4;t<d&&ok;t+=.4)if(!yurur(lerp(p.x,x,t/d),lerp(p.z,z,t/d),lerp(p.y,o.h,t/d)))ok=0;if(ok)opt.push([e,i,sd,f,a,x,z])}}
 if(!opt.length)return false;const[e,i,sd,f,a,x,z]=pick(opt);Object.assign(p,{e,s:i,sd,dir:f,a,o:0,dx:p.x-x,dz:p.z-z});return true}
function stepPeds(dt){if(peds.length<G.np&&R()<.3){const a=R()*2*PI,d=rr(60,150),r=nearRoad(car.x+cos(a)*d,car.z+sin(a)*d,0,e=>e.c>1&&e.c<5&&e.len>30);if(r&&hypot(r.x-car.x,r.z-car.z)>45)pedEkle(r.e,r.s,R()<.5?1:-1,R()<.5?1:-1)}
 for(let i=peds.length-1;i>=0;i--){const p=peds[i],d=hypot(p.x-car.x,p.z-car.z);if(d>190){peds.splice(i,1);continue}const v=hypot(car.vx,car.vz);if(d<14&&v>5){const t=((p.x-car.x)*car.vx+(p.z-car.z)*car.vz)/(v*v);if(t>0&&t<1.1&&abs((p.x-car.x)*car.vz-(p.z-car.z)*car.vx)/v<2.4&&!p.run){p.run=1.6;p.dur=0;if(R()<.6)snd.yell()}}
  const kay=hypot(p.dx,p.dz),hz=p.v*(p.run>0?2.2:1);
  if(p.run>0)p.run-=dt;
  if(p.dur>0){p.dur-=dt;if(p.dur<=0)p.dir*=-1}
  else if(kay>.05){const k=max(0,1-hz*dt/kay);p.dx*=k;p.dz*=k}
  else{p.dx=p.dz=0;const s=p.s+hz*p.dir*dt,j=p.dir>0?ceil(s):floor(s);if(p.a[j])p.s=s;else if(!pedKose(p)){if(p.run>0)p.dir*=-1;else p.dur=rr(.8,3)}}
  const o=onEdge(p.e,p.s,_o),A=p.a[floor(p.s)]||p.a[ceil(p.s)],B=p.a[ceil(p.s)]||A,w=p.e.hw+lerp(A,B,p.s-floor(p.s)),at=q=>[o.x-o.uz*p.sd*(w+q)+p.dx,o.z+o.ux*p.sd*(w+q)+p.dz];
  // araba üstüne gelirse yoldan uzağa kaç, ama duvarın içine girme
  if(p.run>0){const q=min(2.6,p.o+dt*6),t=at(q);if(yurur(t[0],t[1],o.h))p.o=q}else p.o=max(0,p.o-dt*.6);
  while(p.o>0){const t=at(p.o);if(!evde(t[0],t[1],.2))break;p.o=max(0,p.o-.25)}
  const[nx,nz]=at(p.o),mx=nx-p.x,mz=nz-p.z;if(hypot(mx,mz)>1e-4)p.yaw+=angd(atan2(mx,mz)-p.yaw)*min(1,dt*9);p.x=nx;p.z=nz;p.y=ground(nx,nz,o.h);
  // taksi kimsenin içinden geçmez: yaya kenara sıçrar
  {const k=kenaraAt(p);if(k){p.dx+=k[0];p.dz+=k[1];if(v>2&&!p.run&&R()<.7)snd.yell();p.run=max(p.run,.8);if(v<1.5){/* duran taksinin etrafında takılma: ondan uzağa yürü */p.dir=(p.x-car.x)*o.ux+(p.z-car.z)*o.uz>0?1:-1;const q=p.s+p.dir*1.6*dt;if(p.a[p.dir>0?ceil(q):floor(q)])p.s=q}}}p.ph+=dt*p.v*(p.run>0?9:5)}}

// ───────── güzergâh ─────────
function route(x,z,yaw,goal){const r=nearRoad(x,z,2)||nearRoad(x,z,12);if(!r)return null;const N=nodes.length,D=new Float64Array(N).fill(1e12),pv=new Array(N),done=new Uint8Array(N),w=e=>1/SPD[e.c],WR=60;
 const fw=sin(yaw)*r.ux+cos(yaw)*r.uz;const seedN=(n,l,d)=>{const c=l*w(r.e)*(r.e.o&&d<0?WR:1)+(fw*d<-.3?6:0);if(c<D[n]){D[n]=c;pv[n]=null}};seedN(r.e.b,r.e.len-r.s,1);seedN(r.e.a,r.s,-1);
 let bn=-1,bc=1e12;const direct=r.e===goal.e;const h=[[D[r.e.a],r.e.a],[D[r.e.b],r.e.b]];
 while(h.length){let m=0;for(let i=1;i<h.length;i++)if(h[i][0]<h[m][0])m=i;const[c,n]=h[m];h[m]=h[h.length-1];h.pop();if(done[n])continue;done[n]=1;if(c>bc)break;const ge=goal.e;if(n===ge.a||n===ge.b){for(const d of[1,-1])if((d>0?ge.a:ge.b)===n){const q=c+(d>0?goal.s:ge.len-goal.s)*w(ge)*(ge.o&&d<0?WR:1);if(q<bc){bc=q;bn=n*2+(d>0?0:1)}}}
  for(const e of nodes[n].e){const f=e.a===n?1:-1,m2=f>0?e.b:e.a,q=c+e.len*w(e)*(e.o&&f<0?WR:1)+.6;if(q<D[m2]){D[m2]=q;pv[m2]=[n,e,f];h.push([q,m2])}}}
 const P=[];let len=0;const seg=(e,s0,s1)=>{const d=s1>=s0?1:-1,o=onEdge(e,s0,{});P.push([o.x,o.z,o.h,e]);const ix=[];for(let i=0;i<e.L.length;i++)if((e.L[i]-s0)*d>.5&&(s1-e.L[i])*d>.5)ix.push(i);if(d<0)ix.reverse();for(const i of ix)P.push([e.p[i*3],e.p[i*3+1],e.p[i*3+2],e]);const q=onEdge(e,s1,{});P.push([q.x,q.z,q.h,e]);len+=abs(s1-s0)};
 if(direct&&(!r.e.o||goal.s>=r.s)&&abs(goal.s-r.s)*w(r.e)<bc)seg(r.e,r.s,goal.s);
 else{if(bn<0)return null;let n=bn>>1;const ch=[];while(pv[n]){ch.push(pv[n]);n=pv[n][0]}ch.reverse();seg(r.e,r.s,n===r.e.b&&!(n===r.e.a)?r.e.len:0);for(const[,e,f]of ch)f>0?seg(e,0,e.len):seg(e,e.len,0);bn&1?seg(goal.e,goal.e.len,goal.s):seg(goal.e,0,goal.s)}
 const Q=[P[0]];for(const p of P)if(hypot(p[0]-Q[Q.length-1][0],p[1]-Q[Q.length-1][1])>.3)Q.push(p);
 // ilk belirgin dönüş
 let turn=null,ac=0;for(let i=1;i<Q.length-1;i++){ac+=hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);if(Q[i][3]===Q[i+1][3]||ac<4)continue;const at=(i,dl)=>{let j=i,r=20;while(j+dl>=0&&j+dl<Q.length&&r>0){r-=hypot(Q[j][0]-Q[j+dl][0],Q[j][1]-Q[j+dl][1]);j+=dl}return Q[j]},A=at(i,-1),B=at(i,1),an=angd(atan2(B[0]-Q[i][0],B[1]-Q[i][1])-atan2(Q[i][0]-A[0],Q[i][1]-A[1]));if(abs(an)>.6){turn={d:ac,a:an,n:Q[i+1][3].name};break}}
 return{P:Q,len,turn}}
