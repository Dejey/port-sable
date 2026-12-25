import * as THREE from 'three';
import {V3} from './gfx.js';
import {ground,ray} from './world.js';
import {sit,unsit} from './human.js';
import {mv,pad} from './input.js';
import {reach,unseat} from './cars.js';
import {bail,dropPark,AF} from './traffic.js';
import {glass} from './fx.js';
import {pane} from './wreck.js';
import {C_} from './camst.js';
import {plan,exitPlan,bikePlan,stepPlan,pose,grips,reframe,hasDoor,dims,doorAt,gnd,mk,hang,pole,rot,neck} from './enter.js';
import {g,emit,cl,lerp,smo,damp,hyp,PI,rnd,wrap,after} from './g.js';
const t1=V3(),t2=V3(),t3=V3(),t4=V3(),NO={x:0,y:0},UP=V3(0,1,0),FW=V3(0,0,1);
const hnd=()=>({p:V3(),q:new THREE.Quaternion()}),h1=hnd(),h2=hnd();
const doorOff=(c,k)=>c.g.hid>>(4+k)&1;
const stand=e=>{const p=e.pl.P[0];return[p[1],p[3]]};
function gap(c,sd){
  const d=dims(c);if(!d)return 9;const z=(d.zr+d.hz)/2,o=c.loc(sd*(d.hx-.1),.75,z,t1),q=t2.set(sd,0,0).applyQuaternion(c.q);q.y=0;q.normalize();let m=9;
  for(const dz of[-.45,0,.3]){const p=c.loc(sd*(d.hx-.1),.75,z+dz,t1),u=ray(p.x,p.y+.15,p.z,q.x,0,q.z,2.2,{noFence:false});m=Math.min(m,u-.1)}
  for(const k of g.cars){if(k===c||k.gone||hyp(k.p.x-o.x,k.p.z-o.z)>k.r+3||Math.abs(k.y-c.y)>1.3)continue;for(let i=0;i<=6;i++)for(const s of[-1,1]){const w=k.loc(s*k.hw,.6,lerp(k.z0,k.z1,i/6),t3),l=c.toLoc(w,t4);if(l.z>d.zr-.45&&l.z<d.hz+.2&&l.x*sd>0)m=Math.min(m,Math.max(0,l.x*sd-d.hx))}}
  return m}
function prep(h,e,out){const c=e.c,s=c.m.seats[e.i],G=gnd(c,e.sd);e.bk=!!c.bike;e.dr=hasDoor(c);e.dk=e.sd>0?0:1;e.nd=e.dr&&doorOff(c,e.dk)?1:0;e.sl=!e.bk&&e.dr&&Math.abs(s[0])>.1&&(s[0]>=0?1:-1)!==e.sd?1:0;e.pl=e.bk?bikePlan(c,e.i,h.a,G):!e.dr?stepPlan(c,e.i,h.a,G,out?null:c.toLoc(h.a.pos,t4)):(out?exitPlan:plan)(c,e.i,h.a,G);if(e.dr){const w=gap(c,e.sd);e.wd=w;e.Dm=w>1.05?1:cl(Math.asin(cl(w/e.pl.d.re,0,1))/1.12/.86,.45,1);if(w<.75)for(const K of[e.pl.P,e.pl.fo,e.pl.fi])for(const v of K)v[1]=Math.min(v[1],e.pl.d.hx+Math.max(.24,w-.20))}else e.Dm=1}
const done=(e,b)=>{if((e.ev||0)&b)return false;e.ev=(e.ev||0)|b;return true};
const rock=(c,sd,k,v=0)=>{if(c.bike||c.heli)return;c.wake();c.w.addScaledVector(t1.copy(FW).applyQuaternion(c.q),-sd*k);c.v.y-=v};
export function abort(h){
  const e=h.ent,a=h.a;h.ent=null;if(!e)return;const c=e.c;if(!e.ph){a.ikL=a.ikR=null;return}if(a.rag){a.mo=null;return}
  if(e.vic&&e.vic.mo)e.vic.mo=null;if(h.car){a.mo=null;return}land(h,e,.3)}
function land(h,e,T){const a=h.a,c=e.c,q=a.tilt?a.tilt.clone():null;reframe(a,()=>{const w=t1.set(a.c[0],a.c[1],a.c[2]).multiplyScalar(a.sc);if(q)w.applyQuaternion(q);w.add(a.pos);t2.copy(FW).applyQuaternion(new THREE.Quaternion(a.q[0],a.q[1],a.q[2],a.q[3]));if(q)t2.applyQuaternion(q);const y=Math.atan2(t2.x,t2.z);a.mo=null;unseat(a);a.pos.set(w.x,ground(w.x,w.z,c.loc(0,0,0,t3).y+(c.boat?1.7:.8)),w.z);a.yaw=y},T);a.lookY=a.lookP=a.rollZ=0;a.lean=0;h.gr=true;h.vy=0;h.sp=0;h.v.set(0,0,0);if(e.gun!==undefined&&!a.gun&&!h.dead)a.gun=e.gun}
export function board(h,dt){const e=h.ent,c=e.c,a=h.a;e.t+=dt;if(c.gone||(c.dead||c.fire)&&e.ph<5){const f=h.onBoard;h.onBoard=null;abort(h);f&&f(0);return}if(e.ph===0)walkTo(h,e,dt);else if(e.ph===5)getsOut(h,e,dt);else getsIn(h,e,dt);void a}
function walkTo(h,e,dt){
  const c=e.c,a=h.a,p=a.pos,mI=h.pl?mv():NO;if(!e.pl)prep(h,e);const[X0,Z0]=stand(e),dp=c.loc(e.sd*X0,0,Z0,t1),oc=c.seat[e.i];
  if(hyp(mI.x,mI.y)>.5&&e.t>.35||e.t>(h.pl?4:12)||hyp(c.v.x,c.v.z)>10||!h.pl&&oc&&oc!==a&&!e.jack&&!(oc.h&&oc.h.ent)){a.ikL=a.ikR=null;h.ent=null;const f=h.onBoard;h.onBoard=null;f&&f(0);return}
  let dx=dp.x-p.x,dz=dp.z-p.z;const d=hyp(dx,dz),l=c.toLoc(p,t2),lz=l.z,lx=l.x,leaving=oc&&oc!==a&&oc.h&&oc.h.ent&&oc.h.ent.ph===5;
  if(d<.36||d<.8&&e.t>2.4||c.boat&&d<1.7&&e.t>.9){if(leaving&&e.t<6){h.stand(dt);h.face(Math.atan2(c.p.x-p.x,c.p.z-p.z));return}begin(h,e,dt);return}
  if(Math.sign(lx)!==e.sd&&Math.abs(lx)<c.hw+.7&&d>1.6){const f=lz>0?c.z1+.8:c.z0-.8;if(Math.abs(lz)<Math.abs(f)-.35){const w=c.loc(Math.sign(lx||1)*(c.hw+.8),0,f,t3);dx=w.x-p.x;dz=w.z-p.z}else{const w=c.loc(e.sd*(c.hw+.9),0,f,t3);dx=w.x-p.x;dz=w.z-p.z}}
  else if(e.dr&&!e.nd&&c.dt[e.dk]>.3&&lz>Z0+.35&&lx*e.sd>0){const D=e.pl.d,w=c.loc(e.sd*(D.hx+1.62),0,lz>D.hz-.1?D.hz-.45:Z0-.1,t3);dx=w.x-p.x;dz=w.z-p.z}
  const q=hyp(dx,dz)||1,v=Math.min(d>1.4?4.4:2.7,d*4.6+.7);h.walk(dt,dx/q*v,dz/q*v,undefined,12);
  if(e.dr&&!e.nd&&!e.pull&&d<1.15){const D=e.pl.d,k=e.dk,w=doorAt(D,c.dt[k],c.dt[k]>.4?D.re-.03:D.rh,c.dt[k]>.4?D.yb+.05:D.oy+.02,.07,t3);w.x*=e.sd;const W=c.loc(w.x,w.y,w.z,t4),f=Math.abs(wrap(Math.atan2(W.x-p.x,W.z-p.z)-a.yaw)),u=smo(1.1,.42,d)*(1-smo(1.0,1.7,f));if(u>.02)reach(a,k,W,u*.9);else if(k)a.ikR=null;else a.ikL=null;a.lookP=damp(a.lookP,.3,8,dt)}}
function begin(h,e,dt){
  const c=e.c,a=h.a,oc=c.seat[e.i];if(!h.pl&&oc&&oc!==a&&!e.jack){h.ent=null;a.ikL=a.ikR=null;const f=h.onBoard;h.onBoard=null;f&&f(0);return}
  prep(h,e);if(c.kin)c.kin=false;if(c.tr)c.tr.hold=1;e.ph=1;e.t=0;e.u=0;e.T=0;e.rt=(h.pl?1.22:rnd(1.0,1.12))*(h.hurry?1.18:1);e.f0=[13,16].map(b=>c.toLoc(a.bone(b,V3()),V3()));const F=e.sd>0?[0,1]:[1,0],df=(L,K)=>hyp(e.f0[L].x-K[0][1]*e.sd,e.f0[L].z-K[0][3]);e.ff=df(F[0],e.pl.fo)>df(F[1],e.pl.fi)?F[0]:F[1];
  const D=e.dr?c.dt[e.dk]:0;e.D0=e.D=D;if(e.dr&&(e.nd||D>.42)){e.op=1;e.T=.50}if(oc&&oc!==a){e.pull=1;e.vic=oc;emit('jackstart',{car:c})}else if(c.lock&&e.dr&&!e.op)e.brk=1;
  h.v.set(0,0,0);h.sp=0;a.aim=0;a.ov=null;a.crouch=0;a.stop&&a.stop();a.lookP=0;a.footY=null;a.sinkY=0;e.gun=a.gun;const ty=Math.abs(wrap(c.yaw+e.pl.H[0][1]*e.sd-a.yaw));a.ikL=a.ikR=null;reframe(a,()=>{grips(e,h,dt);pose(e,h,e.T)},.24+.10*ty)}
function getsIn(h,e,dt){
  const c=e.c,a=h.a,p=e.pl,m=h.pl?mv():NO,mg=hyp(m.x,m.y),k=e.dk;let run=1;e.u+=dt*e.rt;const sp=hyp(c.v.x,c.v.z);
  if(!h.car){if(sp>3.2||mg>.5&&e.t>.25&&e.T<.70&&!e.vt&&!(e.K>.3)){if(e.dr&&!e.nd){const q=c;c.doors[k]=e.D>.15?e.D:0;after(.9,()=>{if(!q.gone&&!q.seat[e.i])q.doors[k]=0})}const f=h.onBoard;h.onBoard=null;abort(h);f&&f(0);return}
    const ig=h.ign;h.ign=c;h.cars(dt);h.ign=ig;if(a.rag){h.ent=null;return}}
  let mod=null,hands=null;
  if(e.pull&&!e.jd&&e.T>=(e.dr?.60:.02)){run=0;[mod,hands]=drag(h,e,dt)}else if(e.brk&&!e.bd&&e.T>=.18){run=0;[mod,hands]=smash(h,e,dt)}
  if(run)e.T+=dt*e.rt*(e.T>1.60&&h.pl&&(mg>.3||pad.on&&pad.rt>.2)?1.9:1)*(e.bk?.92:1);
  const T=e.T;if(e.dr&&!e.nd){let D=keyD(p.D,T)*e.Dm;if(e.op)D=lerp(e.D0,D,smo(0,.35,e.u));e.D=D;c.doors[k]=c.dt[k]=D;if(T>.19&&!e.op&&done(e,1))emit('door',{c,o:1,k});if(T>1.845&&done(e,2)){c.doors[k]=c.dt[k]=0;e.D=0;rock(c,e.sd,.10);emit('door',{c,o:0,k})}}else if(e.nd&&T>1.52&&T<1.88)e.T=1.88;
  if(e.pull&&!e.jd&&!e.vt&&e.dr&&T>.24)flinch(e,smo(.24,.5,T),0);
  if(!h.car&&T>=p.T2){if(c.seat[e.i]&&c.seat[e.i]!==a){const f=h.onBoard;h.onBoard=null;abort(h);f&&f(0);return}
    if(h.pl){C_.orb=wrap(C_.yaw-c.yaw);C_.orbP=0;C_.orbT=.8}const g0=a.snap;sit(h,c,e.i);a.snap=g0;dropPark(c);c.wild=1;const old=c.owner;if(h.pl)c.owner='pl';c.sleep=false;c.kin=false;c.traf=0;e.ph=2;if(h.pl)emit('enter',{car:c,old,pull:e.pull,brk:e.brk})}
  if(T>p.drop&&done(e,4)){rock(c,e.sd,e.bk?0:.16,.10);emit('sitdown',{c,h})}
  grips(e,h,dt);const end=p.T1+(e.sl?.5:0);pose(e,h,T,{w:1-smo(end-.15,end,T),mod,hands});
  if(T>=end){a.mo=null;h.ent=null;if(e.dr&&!e.nd){c.doors[k]=c.dt[k]=0}if(h.pl)emit('seated',c);else if(h.onBoard){const f=h.onBoard;h.onBoard=null;f(1)}}}
const keyD=(K,t)=>{let i=0;while(i<K.length-1&&K[i+1][0]<=t)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)];if(a===b||t<=a[0])return a[1];const u=(t-a[0])/(b[0]-a[0]),q=K[i-1],r=K[i+2],d=(b[1]-a[1])/(b[0]-a[0]);if(!d)return a[1];let m0=q?(b[1]-q[1])/(b[0]-q[0]):d,m1=r?(r[1]-a[1])/(r[0]-a[0]):K.e?K.e[0]:0;if(m0*d<0)m0=0;if(m1*d<0)m1=0;m0=Math.sign(d)*Math.min(Math.abs(m0),3*Math.abs(d));m1=Math.sign(d)*Math.min(Math.abs(m1),3*Math.abs(d));const h=b[0]-a[0],u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a[1]+(u3-2*u2+u)*h*m0+(3*u2-2*u3)*b[1]+(u3-u2)*h*m1};
function flinch(e,q,pl){
  const oc=e.vic,c=e.c,sd=e.sd,s=c.m.seats[e.i];if(!oc||c.seat[e.i]!==oc||c.bike)return;const sc=oc.sc,S=c.toLoc(oc.pos,t1).clone(),M=(x,y,z)=>[(x*sd-S.x)/sc,(y-S.y)/sc,(z-S.z)/sc],sx=Math.abs(s[0]),near=sd>0?0:1,P=[sx-.05*q*(1-pl)+.74*pl,s[1]+.10*Math.sin(pl*PI*.8)+.02*pl,s[2]-.22*pl],f=s[1]-cl(.17+(s[1]-.5)*.5,.15,.42);
  const qc=rot([.35*q+.35*pl,.10*q*(1-pl)-.80*pl,.05+.18*pl],sd),qh=rot([.10*q+.45*pl,-.42*pl,-.33+.12*pl],sd),qn=neck([1.05*q-.3*pl,-.12*q-.15*pl],sd,qc),F=[null,null],l1=smo(.25,.95,pl),l2=smo(.4,1,pl);F[near]={p:M(lerp(sx+.10,P[0]-.12,l1),lerp(f,s[1]-.12,l1)+.10*Math.sin(l1*PI),lerp(s[2]+.70,s[2]+.48,l1)),pt:.2*l1,yw:sd*.3*l1,k:[sd*.3,.8,.7]};F[1-near]={p:M(lerp(sx-.10,P[0]-.42,l2),lerp(f,s[1]-.05,l2),lerp(s[2]+.70,s[2]+.50,l2)),pt:.3*l2,yw:sd*.3*l2,k:[sd*.1,.9,.6]};
  const w=t2.set(sd*(P[0]+.30+.10*pl),P[1]+.46-.08*pl,P[2]+.16-.05*pl),x2=t3.set(sd*(P[0]-.02),P[1]+.50,P[2]+.40);oc.mo={w:Math.min(1,q*1.3),post:1,hp:M(P[0],P[1],P[2]),hr:qh,ch:qc,hd:qn,f:F,h:[null,null]};
  oc.mo.h[near]={p:[(w.x-S.x)/sc,(w.y-S.y)/sc,(w.z-S.z)/sc],k:[sd*.4,-.9,.1],f:'open',w:q};if(pl>.12)oc.mo.h[1-near]={p:[(x2.x-S.x)/sc,(x2.y-S.y)/sc,(x2.z-S.z)/sc],k:[-sd*.5,-.6,-.2],f:'claw',w:smo(.12,.4,pl)};oc.pain=q>.5?1:0}
function drag(h,e,dt){
  const c=e.c,sd=e.sd,oc=e.vic,J=e.J=(e.J||0)+dt*e.rt*.92,bk=e.bk,R=bk?.42:.62,pl=smo(.28,R,J);
  if(!e.vt&&c.seat[e.i]!==oc&&J<R){e.jd=1;if(oc)oc.mo=null;return[null,null]}
  if(!e.vt){flinch(e,1,pl);if(c.g.dist<60&&done(e,8))emit('grab',{car:c,a:oc})}
  if(J>=R&&!e.vt){e.vt=1;const at=oc.pos.clone(),yw=c.yaw,tl=oc.tilt?oc.tilt.clone():null,mo=oc.mo,L=bail(c,'jacked')||[],o=oc.h;if(o){oc.mo=mo;oc.pos.copy(at);oc.yaw=yw;oc.tilt=tl;o.car=null;const v=t1.set(sd*(bk?2.6:3.2),bk?.7:1.05,bk?-.4:-.1).applyQuaternion(c.q).add(t2.set(c.v.x,0,c.v.z));o.knock(v.clone(),{top:.35});if(oc.rag){oc.rag.ign=c;oc.rag.igT=.55}o.scared=1;o.hurtT=g.t}oc.mo=null;rock(c,sd,.12);emit('jack',{car:c,h:o||L[0]?.h})}
  if(J>=1.16)e.jd=1;
  const li=smo(0,.26,J)*(1-smo(.30,.56,J)),pu=smo(.30,R,J)*(1-smo(.80,1.16,J)),X_=smo(.02,.24,J)*(1-smo(R+.02,R+.22,J));
  return[(P,H,C,N)=>{P[0]+=-.20*li+.16*pu;P[1]+=-.06*li-.09*pu;P[2]+=(bk?0:.06)*li-.32*pu;H[0]=lerp(H[0],-1.2,li)+.95*pu;H[1]+=.20*li-.26*pu;H[2]+=.10*li-.14*pu;C[0]=lerp(C[0],-1.15,li)+1.05*pu;C[1]+=.42*li-.40*pu;C[2]+=.20*li-.16*pu;N[0]=lerp(N[0],-1.05,li)+1.3*pu;N[1]+=.05*li+.15*pu},
  (W,X)=>{const a=X.a;for(const k of[X.O,X.I]){const near=sd>0?0:1,b=k===X.O?near?9:6:3,r=W[k];let t;if(!e.vt&&oc&&c.seat[e.i]===oc){t=c.toLoc(oc.bone(b,t1),t2)}else{const L=e.lh&&e.lh[k];if(!L)continue;t=t2.copy(L)}if(!e.vt){(e.lh||(e.lh=[V3(),V3()]))[k].copy(t)}const bx=t.x*sd+(k===X.O?0:.06),by=t.y+(k===X.O?.05:-.02),bz=t.z+(k===X.O?.02:-.07);mk(X,k,bx,by,bz,k===X.O?[-.8,-.25,.1]:[-.75,.15,.35],k===X.O?[-.1,-1,-.25]:[-.35,-.35,.85],h1);h2.p.copy(r.p);h2.q.copy(r.q);r.p.lerpVectors(h2.p,h1.p,X_);r.q.copy(h2.q).slerp(h1.q,X_);r.w=Math.max(r.w,X_);r.f=X_>.75&&!e.vt?'grip':'open'}void a}]}
function smash(h,e,dt){
  const c=e.c,sd=e.sd,d=e.pl.d,K=e.K=(e.K||0)+dt*e.rt*.95,tg=smo(0,.05,K)*(1-smo(.26,.36,K)),j=tg*Math.max(0,Math.sin(K*46)),w1=smo(.28,.50,K),st=smo(.52,.60,K),rc=smo(.70,.92,K),ri=smo(.84,1.02,K)*(1-smo(1.20,1.38,K));
  if(K>.03&&done(e,16))emit('rattle',{c});if(K>.575&&done(e,32)){const k=sd>0?1:2;pane(c,k,9);rock(c,sd,.09);emit('smashw',{car:c})}if(K>1.12&&done(e,64)){c.lock=false;c.alarm=g.t+9;emit('unlock',{c})}if(K>1.42)e.bd=1;
  const wu=w1*(1-st),hit=st*(1-rc),on=w1*(1-rc);
  return[(P,H,C,N)=>{P[0]+=.05*wu-.19*hit+.015*j-.10*ri;P[1]+=-.03*on-.03*ri;P[2]+=.24*on+.22*ri;H[0]=lerp(H[0],.10*wu-.35*hit,on);H[1]=lerp(H[1],-.06*wu+.20*hit,on);H[2]+=.03*on;C[0]=lerp(C[0],.42*wu-.62*hit,on);C[1]=lerp(C[1],-.12*wu+.36*hit,on)+.30*ri;C[2]+=.06*on+.16*ri+.02*j;N[0]=lerp(N[0],-1.0,on);N[1]=lerp(N[1],.10,on)+.12*ri},
  (W,X)=>{const a=X.a,sc=X.sc;{const k=X.I,r=W[k],bx=t1.subVectors(a.R[2],a.R[0]).multiplyScalar(sc).applyQuaternion(X.qc),w=t2.set((k?1:-1)*.05,.05,.25).multiplyScalar(sc).applyQuaternion(X.qc).add(bx);h1.p.set(X.P[0]*sd+w.x,X.P[1]+w.y,X.P[2]+w.z);const y=X.qc;h1.q.copy(a.palm(k,t3.set((k?1:-1)*.85,.15,.35).applyQuaternion(y).normalize(),t4.set(0,-.35,-1).applyQuaternion(y).normalize(),h1.q));h2.p.copy(r.p);h2.q.copy(r.q);r.p.lerpVectors(h2.p,h1.p,on);r.q.copy(h2.q).slerp(h1.q,on);r.w=1;r.f=on>.4?'fist':r.f;if(on>.05){const z=r.k;z[0]=lerp(z[0],-1*sd,on);z[1]=lerp(z[1],.05,on);z[2]=lerp(z[2],-.05,on)}}
    {const k=X.O,r=W[k];hang(X,k,h1);h2.p.copy(r.p);h2.q.copy(r.q);if(j)h2.p.x+=sd*.02*j;const lt=smo(.24,.40,K)*(1-smo(1.22,1.40,K));h1.p.y+=.22*on;r.p.lerpVectors(h2.p,h1.p,lt);r.q.copy(h2.q).slerp(h1.q,lt);r.f=lt>.4?'open':'grip';if(ri>0){const dp=smo(.94,1.10,K);mk(X,k,d.hx-.13*lerp(.2,1,dp),d.yb+lerp(.14,-.06,dp),lerp(d.oz,d.hz,.28),[-.35,-.9,.2],[-.9,.2,0],h1);h2.p.copy(r.p);h2.q.copy(r.q);r.p.lerpVectors(h2.p,h1.p,ri);r.q.copy(h2.q).slerp(h1.q,ri);r.f='hold'}r.w=1}void pole}]}
function getsOut(h,e,dt){
  const c=e.c,a=h.a,m=h.pl?mv():NO,mg=hyp(m.x,m.y);
  if(!e.pl||!e.on){e.on=1;prep(h,e,1);const s=e.pl.m;e.rv=s==='bike'||s==='step';e.T=e.rv?e.pl.T1-.02:e.sl?-.62:0;e.rt=e.rt||(h.pl?1.28:rnd(1.05,1.18))*(h.hurry?1.22:1);e.u=9;e.D0=e.dr?c.dt[e.dk]:0;e.gun=undefined}const k=e.dk;
  const p=e.pl;e.T+=dt*e.rt*(e.rv?-1:1);const T=e.T,o=e.rv?p.T1-T:T;
  if(e.dr&&!e.nd){let D=Math.max(keyD(p.D,T)*e.Dm,T<.6?e.D0:0);if(e.stay&&T>1)D=.86*e.Dm;e.D=D;c.doors[k]=c.dt[k]=D;if(T>.19&&done(e,1))emit('door',{c,o:1,k});if(T>1.695&&!e.stay&&done(e,2)){c.doors[k]=c.dt[k]=0;rock(c,e.sd,.09);emit('door',{c,o:0,k})}}
  if(o>.66&&done(e,4))rock(c,-e.sd,e.bk?0:.10,-.05);
  grips(e,h,dt);pose(e,h,T,{w:smo(0,.14,o)});
  const T2=e.rv?.95*p.T1*(e.bk?.62:.72):p.T2;if(o>=T2&&h.car){c.seat[h.si]=null;if(h.si===0)c.drvH=null;h.car=null;a.seated=null;if(h.pl)emit('exit',c)}
  if(!h.car&&(o>=(e.rv?p.T1-.03:p.T1)||mg>.4||h.hurry||c.v.lengthSq()>9)){const dr=e.dr&&!e.nd,op=e.D>.05;land(h,e,.26);h.ent=null;if(e.yw!==undefined)a.yaw=e.yw;if(dr&&op&&!e.stay){const q=c;after(h.hurry?.8:.10,()=>{if(!q.gone&&!(q.seat[e.i]))q.doors[k]=0});if(!h.hurry)h.shutD={c,sd:e.sd,t:0}}if(dr&&op&&e.stay)c.doors[k]=e.D;if(!h.pl&&h.onOut){const f=h.onOut;h.onOut=null;f()}}}
export function shutDoor(h,dt){const d=h.shutD,a=h.a,p=a.pos;if(!d)return;d.t+=dt;const c=d.c,k=d.sd>0?0:1,D=dims(c);if(d.t>.5||h.car||h.ent||a.rag||!D||hyp(c.p.x-p.x,c.p.z-p.z)>3.6){h.shutD=null;if(!h.car&&!h.ent)a.ikL=a.ikR=null;return}const w=doorAt(D,c.dt[k],D.re-.05,D.yb-.02,.06,t3);w.x*=d.sd;const W=c.loc(w.x,w.y,w.z,t2),f=wrap(Math.atan2(W.x-p.x,W.z-p.z)-a.yaw),r=hyp(W.x-p.x,W.z-p.z),q=smo(0,.1,d.t)*(1-smo(.34,.5,d.t))*(1-smo(1.6,2.3,Math.abs(f)))*(1-smo(.75,1.1,r)),b=f>0?0:1;if(d.b===undefined)d.b=b;reach(a,d.b,W,q);if(c.dt[k]<.02&&!d.s){d.s=1;emit('door',{c,o:0,k});rock(c,d.sd,.09)}}
export function outSpot(c,i){const s=c.m.seats[i]||c.m.seats[0],sx=Math.sin(c.yaw),cx=Math.cos(c.yaw),W=Math.max(c.hw,c.m.H*.62)+.72,m=c.g.mat.elements,sd=(s[0]>=0?1:-1)*(m[0]*cx-m[2]*sx<-.05?-1:1);for(const[a,b]of[[sd*W,s[2]*.6],[-sd*W,s[2]*.6],[0,c.z0-.9],[0,c.z1+.9]]){const x=c.p.x+cx*a+sx*b,z=c.p.z-sx*a+cx*b,dx=x-c.p.x,dz=z-c.p.z,l=hyp(dx,dz),y=ground(x,z,c.p.y+.7);if(Math.abs(y-c.p.y)>2||ray(c.p.x,c.p.y+.5,c.p.z,dx/l,0,dz/l,l+.25,{})<l)continue;return V3(x,y,z)}return null}
export function side(c,i){const s=c.m.seats[i],b=c.bike?1:s[0]>=0?1:-1;if(!hasDoor(c)){const free=q=>{const o=c.loc(0,.9,s[2],t1).clone(),w=c.loc(q*(c.hw+.75),.9,s[2],t2),d=t3.subVectors(w,o),L=d.length();d.multiplyScalar(1/L);return ray(o.x,o.y+.1,o.z,d.x,d.y,d.z,L+.2,{noProp:false})>=L};return!free(b)&&free(-b)?-b:b}const w=gap(c,b);if(w>.5||i>1)return b;return gap(c,-b)>w+.2?-b:b}
export function getOut(h,f,o={}){const c=h.car;if(!c||h.ent)return false;h.onOut=f||null;h.a.aim=0;h.ent={c,i:h.si,sd:side(c,h.si),t:0,ph:5,...o};return true}
export function getIn(h,c,i,f,jack){if(h.car||h.ent||c.gone||c.dead)return false;const s=c.m.seats[i];if(!s)return false;const l=c.toLoc(h.a.pos,t2);const sd=c.bike||c.boat?Math.sign(l.x)||1:s[0]>=0?1:-1;h.onBoard=f||null;h.shutD=null;h.ent={c,i,sd,t:0,ph:0,wt:0,jack};h.a.aim=0;return true}
AF.out=getOut;void unsit;void lerp;void UP;
