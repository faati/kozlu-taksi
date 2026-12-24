KT.start();KT.G.test=1;
window.ap={log:[],maxAir:0,hits:0,ev:[]};
KT.G.auto=()=>{const c=KT.car,I=KT.IN,j=KT.job,v=Math.hypot(c.vx,c.vz);I.thr=I.brk=I.st=I.hb=I.burn=0;
 if(j&&j.st==='call'){KT.accept()}
 const g=KT.goal(),rt=KT.rt;if(!g||!rt){I.brk=v>1&&c.vl>0?1:0;return}
 const D=Math.hypot(c.x-g.x,c.z-g.z);
 const at=L=>{const P=rt.P;let r=L;for(let i=0;i<P.length-1;i++){const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);let s=0;if(i===0){s=Math.max(0,Math.min(l,((c.x-P[0][0])*(P[1][0]-P[0][0])+(c.z-P[0][1])*(P[1][1]-P[0][1]))/l))}if(r<=l-s){const t=(s+r)/l;return[P[i][0]+(P[i+1][0]-P[i][0])*t,P[i][1]+(P[i+1][1]-P[i][1])*t]}r-=l-s}return P[P.length-1]};
 const A=q=>Math.atan2(Math.sin(Math.atan2(q[0]-c.x,q[1]-c.z)-c.yaw),Math.cos(Math.atan2(q[0]-c.x,q[1]-c.z)-c.yaw));
 const a=A(at(4+v*.55)),b=A(at(10+v*1.7));let vt=Math.max(4.5,(ap.v||17)*(1-Math.min(1,Math.abs(b)*1.25)));vt=Math.min(vt,Math.sqrt(Math.max(0,2*4*(D-6))));
 ap.st=(v<.7&&D>14)?(ap.st||0)+1/60:0;if(ap.st>3)ap.rev=1.6;if(ap.rev>0){ap.rev-=1/60;I.brk=1;I.st=-Math.sign(a);ap.st=0;return}
 for(const q of KT.cars){const dx=q.x-c.x,dz=q.z-c.z,l=dx*Math.sin(c.yaw)+dz*Math.cos(c.yaw),s=dx*Math.cos(c.yaw)-dz*Math.sin(c.yaw);if(l>0&&l<6+v*.9&&Math.abs(s)<1.9)vt=Math.min(vt,3)}
 I.st=Math.max(-1,Math.min(1,a*2.6));if(D<11){I.brk=v>.3&&c.vl>0?1:0;return}if(v<vt)I.thr=Math.min(1,(vt-v)*.6+.2);else if(v>vt+1.5)I.brk=Math.min(1,(v-vt)*.3)};
window.run=(sec)=>{const t0=performance.now(),c=KT.car;let pj=null,pr=0,air=0,wh=0;for(let i=0;i<sec*60;i++){const b=KT.job,bd=c.dmg,cash=KT.G.cash,dn=KT.G.done;KT.sim(1/60);if(c.air)air++;wh+=KT.cars.filter(q=>q.wl).length;const s=KT.job?KT.job.st:'-';if(s!==pj){ap.ev.push([KT.G.t.toFixed(0),s,KT.job&&(s==='call'?KT.job.from.n+'>'+KT.job.to.n+' '+KT.job.d1.toFixed(0)+'/'+KT.job.d2.toFixed(0):KT.job.com.toFixed(0)),dn!==KT.G.done?'+'+(KT.G.cash-cash):'','dmg'+c.dmg.toFixed(0)].join(' '));pj=s}if(performance.now()-t0>40000)break}
 return{t:KT.G.t,ms:performance.now()-t0,air,wh,done:KT.G.done,cash:KT.G.cash,cars:KT.cars.length,peds:KT.peds.length,stuck:KT.cars.filter(q=>q.stuck>4).length,pos:[c.x,c.z,c.y],nan:!(c.x===c.x)}};
