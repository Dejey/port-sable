import * as THREE from 'three';
import {V3} from './gfx.js';
import {ground} from './world.js';
import {key} from './moves.js';
import {seat} from './cars.js';
import {g,cl,lerp,smo,hyp,PI} from './g.js';
export const DA=1.12;
const Q=()=>new THREE.Quaternion(),UP=V3(0,1,0),FW=V3(0,0,1),RT=V3(1,0,0);
const DR={sedan:[-.03,.80,-.17,.30,.602,1.402,.95],coupe:[-.30,.72,-.45,.255,.566,1.185,.82],hatch:[0,.83,-.14,.305,.565,1.44,.95],suv:[0,1.03,-.15,.44,.69,1.706,1.12],pickup:[.36,1.13,.20,.52,.712,1.832,1.22],van:[.86,1.06,.72,.42,.822,2.175,1.20]};
DR.taxi=DR.police=DR.lux=DR.sedan;DR.psuv=DR.suv;DR.tow=DR.pickup;DR.armor=DR.van;
export const hasDoor=c=>!!DR[c.type];
const a1=V3(),a2=V3(),a3=V3(),a4=V3(),q1=Q(),q2=Q(),q3=Q(),q4=Q(),q5=Q();
export function dims(c){const m=c.m,d=DR[c.type];if(!d)return null;return{hx:Math.abs(m.hinge[0][0]),hz:m.hinge[0][2],oz:d[0],oy:d[1],zr:d[2]*(c.type==='lux'?1.065:1),ys:d[3],rx:d[4],ry:d[5],yb:d[6],rh:m.hinge[0][2]-d[0],re:m.hinge[0][2]-d[2]}}
export function doorAt(d,D,r,y,n,o=V3()){const t=D*DA,s=Math.sin(t),k=Math.cos(t);return o.set(d.hx+n*k+r*s,y,d.hz+n*s-r*k)}
const swing=(ax,az,o)=>o.setFromUnitVectors(UP,a4.set(-Math.tan(ax),1,Math.tan(az)).normalize());
export function rot(v,sd,o=Q()){swing(v[1]*sd,v[2],o);return o.multiply(q5.setFromAxisAngle(UP,v[0]*sd))}
function spine(R,P,qh,qc,qn,sc,o){q3.copy(qh).slerp(qc,.5);q4.copy(qc).slerp(qn,.5);o.set(P[0],P[1],P[2]).addScaledVector(a1.subVectors(R[1],R[0]).applyQuaternion(qh),sc).addScaledVector(a1.subVectors(R[2],R[1]).applyQuaternion(q3),sc).addScaledVector(a1.subVectors(R[3],R[2]).applyQuaternion(qc),sc).addScaledVector(a1.subVectors(R[4],R[3]).applyQuaternion(q4),sc);return o.addScaledVector(a1.set(0,.105,.012).applyQuaternion(qn),sc)}
export function neck(v,sd,qc,o=Q()){o.setFromAxisAngle(UP,v[0]*sd).multiply(q5.setFromAxisAngle(RT,v[1]));return o.premultiply(q3.setFromUnitVectors(UP,a4.copy(UP).applyQuaternion(qc).lerp(UP,.55).normalize()))}
const PL=new Map();
const pedY=(sy)=>sy-cl(.17+(sy-.5)*.5,.15,.42);
function buildIn(c,i,a,G,k){
  const d=dims(c),s=c.m.seats[i<2?i:0],sx=Math.abs(s[0]),sy=s[1],sz=s[2],sc=a.sc,H=a.R[0].y*sc,an=.102*sc,X0=d.hx+.33,Z0=d.oz-.33,Zc=Math.max(sz+.05,d.zr+.19),gy=G(X0,Z0),gb=G(d.hx+.27,Zc+.15),Ys=gy+H*.988,Yb=gb+H*.988,X1=Math.min(d.hx-.05,d.rx+.26),f=pedY(sy),m1=sy+.155-.05*(k-1),hi=sy>.6?1:0,ga=gy+an,gc=gb+an,ia=f+.10;
  const p={m:'in',d,k,gy,sx,sy,sz,T1:2.06,T2:.80,drop:1.24};
  p.P=[[0,X0,Ys,Z0],[.20,X0-.02,Ys-.035,Z0+.04],[.44,X0+.07,Ys-.015,Z0-.05],[.60,X0+.08,Ys-.01,Z0+.02],[.78,d.hx+.27,Yb-.005,Zc-.15],[.95,d.hx+.13,lerp(Yb,m1,hi?.30:.40)+(hi?.03:0),Zc],[1.10,X1,m1,Zc+.03],[1.24,lerp(sx,X1,.42),sy+.05,lerp(sz,Zc,.45)],[1.37,sx+.02,sy-.022,sz],[1.50,sx,sy+.007,sz],[1.64,sx,sy,sz]];
  p.H=[[0,-.92,.04,.03],[.20,-.98,.13,.09],[.44,-.72,-.05,-.03],[.62,-.62,0,.03],[.78,-.36,.05,.05],[.95,-.10,.17*k,.15*k],[1.10,.14,.24*k,.18*k],[1.24,.32,.13*k,.03],[1.38,.34,.02,-.17],[1.52,.24,.02,-.28],[1.68,.05,0,-.32],[1.9,0,0,-.33]];
  p.C=[[0,-.80,.06,.06],[.20,-.78,.31,.20],[.42,-.42,-.10,-.06],[.60,-.50,.0,.03],[.78,-.46,.10,.12],[.95,-.30,.31*k,.32*k],[1.10,-.08,.53*k,.47*k],[1.24,.10,.33*k,.37*k],[1.38,.20,.02,.17],[1.52,.18,-.24,.10],[1.66,.20,-.36,.12],[1.78,.14,-.20,.03],[1.96,0,0,.056]];
  p.N=[[0,-.95,.45],[.18,-1.02,.58],[.44,-.62,.42],[.62,-.80,.40],[.80,-.85,.48],[.96,-.50,.52],[1.10,-.12,.40],[1.24,.02,.20],[1.38,.34,.14],[1.54,.85,.40],[1.74,.72,.38],[1.92,.12,.08],[2.02,0,.03]];
  p.D=[[.19,0],[.28,.12],[.46,.64],[.62,.86],[.94,.86],[1.12,.72],[1.30,.53],[1.62,.51],[1.74,.33],[1.85,0]];p.D.e=[-3.4];
  p.fo=[[.46,X0+.12,ga,Z0+.06,0,-.75],[.58,d.hx+.36,Math.max(ga,gc)+.10,lerp(Z0,Zc,.62),.25,-.35],[.73,d.hx+.27,gc,Zc+.15,0,.06],[1.24,d.hx+.27,gc,Zc+.15,.02,.10],[1.34,d.hx+.24,gc+.06,Zc+.16,.42,.12],[1.48,d.hx+.02,Math.max(d.ys+.24,f+.18),Zc+.37,.30,.10],[1.60,sx+.24,f+.10,sz+.58,.05,.05],[1.70,sx+.10,f,sz+.70,-.12,0]];
  p.fi=[[.68,X0-.13,ga,Z0-.03,0,-.95],[.78,X0-.13,ga+.12,Z0+.12,.40,-.65],[.88,d.hx+.04,Math.max(d.ys+.22,ia+.10),Zc+.10,.22,-.30],[.98,d.hx-.26,f+.14,Zc+.36,.08,-.10],[1.07,sx+.12,f,sz+.52,0,-.04],[1.24,sx+.06,f,sz+.56,0,0],[1.42,sx-.10,f,sz+.70,-.12,0]];
  p.inn=T=>smo(.92,1.34,T);p.sl=T=>smo(1.92,2.5,T);p.knee=(o,T)=>o&&T>1.2;return p}
function buildOut(c,i,a,G,k){
  const d=dims(c),s=c.m.seats[i<2?i:0],sx=Math.abs(s[0]),sy=s[1],sz=s[2],sc=a.sc,H=a.R[0].y*sc,an=.102*sc,X0=d.hx+.33,Zc=Math.max(sz+.05,d.zr+.19),Zs=d.zr-.28,gy=G(X0,Zs),gb=G(d.hx+.28,Zc+.12),Ys=gy+H*.988,Yb=gb+H*.988,X1=Math.min(d.hx-.05,d.rx+.26),f=pedY(sy),hi=sy>.6?1:0,ga=gy+an,gc=gb+an;
  const p={m:'out',d,k,gy,sx,sy,sz,T1:1.84,T2:1.06};
  p.P=[[0,sx,sy,sz],[.28,sx+.03,sy+.008,sz+.02],[.48,lerp(sx,X1,.40),sy+.03,lerp(sz,Zc,.5)],[.64,X1-.02,sy+.06,Zc],[.82,d.hx+.11,lerp(sy+.08,Yb,hi?.38:.54),Zc+.05],[1.00,d.hx+.29,Yb-.05,Zc+.02],[1.18,d.hx+.37,Yb-.015,Zc-.20],[1.38,X0+.07,Ys-.03,Zs+.05],[1.58,X0+.05,Ys-.015,Zs],[1.80,X0+.07,Ys,Zs-.02]];
  p.H=[[0,0,0,-.33],[.28,.15,-.02,-.28],[.48,.60,-.06*k,-.12],[.64,.98,-.20*k,.05],[.82,1.02,-.26*k,.14*k],[1.00,.80,-.08,.08],[1.18,.28,.03,0],[1.38,-.26,.05,0],[1.58,-.40,.05,0],[1.80,-.26,0,0]];
  p.C=[[0,0,0,.056],[.18,.22,-.12,.10],[.32,.30,-.24,.16],[.48,.55,-.36*k,.20*k],[.64,.92,-.66*k,.36*k],[.82,.95,-.54*k,.30*k],[1.00,.72,-.12,.12],[1.18,.18,.05,.04],[1.38,-.38,.10,.05],[1.54,-.62,.04,.12],[1.70,-.34,.14,.03],[1.80,-.24,.02,.02]];
  p.N=[[0,0,.03],[.12,.80,.42],[.32,.95,.34],[.58,1.15,.46],[.82,1.0,.14],[1.00,.75,0],[1.18,0,.10],[1.38,-.55,.32],[1.64,-.5,.24],[1.80,-.2,.05]];
  p.D=[[.19,0],[.28,.16],[.40,.50],[.54,.80],[.66,.86],[1.38,.86],[1.52,.58],[1.70,0]];p.D.e=[-3.6];
  p.fo=[[.22,sx+.10,f,sz+.70,-.12,0],[.36,d.hx-.06,Math.max(d.ys+.22,f+.17),Zc+.42,.25,.35],[.48,d.hx+.18,gc+.14,Zc+.24,.12,.70],[.58,d.hx+.26,gc,Zc+.08,0,.80],[1.10,d.hx+.26,gc,Zc+.08,.05,.75],[1.20,X0+.18,Math.max(ga,gc)+.08,lerp(Zc,Zs,.6)+.1,.30,.30],[1.31,X0+.18,ga,Zs+.12,0,0]];
  p.fi=[[.54,sx-.10,f,sz+.70,-.12,0],[.68,lerp(sx,d.hx,.45),f+.13,sz+.62,.15,.35],[.80,d.hx-.04,Math.max(d.ys+.20,f+.14),Zc+.36,.3,.60],[.93,d.hx+.34,gc,Zc+.28,0,.62],[1.24,d.hx+.34,gc,Zc+.28,.05,.40],[1.35,X0-.02,Math.max(ga,gc)+.09,lerp(Zc,Zs,.6),.3,-.05],[1.47,X0-.12,ga,Zs-.03,0,-.45]];
  p.inn=T=>1-smo(.52,.98,T);p.sl=T=>1-smo(-.60,-.04,T);p.knee=(o,T)=>o?T<.55:T>.6&&T<.88;return p}
function clearance(p,a,t0,t1){const R=a.R,sc=a.sc,d=p.d;let b=9;for(let t=t0;t<t1;t+=.035){const P=key(p.P,t),qh=rot(key(p.H,t),1),qc=rot(key(p.C,t),1),qn=neck(key(p.N,t),1,qc),h=spine(R,P,qh,qc,qn,sc,a2),x=h.x,y=h.y;let e;if(x<d.rx-.02)e=d.ry-.028-(y+.118*sc);else e=hyp(x-d.rx,Math.max(0,y-d.ry+.03)+(y<d.ry-.03?-(d.ry-.03-y):0))-.128*sc;b=Math.min(b,e)}return b}
const flat=()=>0;
function fit(c,i,a,G,B,n,t0,t1){const K=n+c.type+(i<2?i:0)+a.fem+a.sc.toFixed(2);let k=PL.get(K);if(k===undefined){let bk=1,bv=-9;for(k=.25;k<1.75;k+=.075){const v=clearance(B(c,i,a,flat,k),a,t0,t1);if(v>bv+.0005){bv=v;bk=k}if(v>=.006)break}k=bk;PL.set(K,k);PL[K]=bv}return B(c,i,a,G,k)}
export const ducks=PL;
export const plan=(c,i,a,G)=>fit(c,i,a,G,buildIn,'i',.86,1.62);
export const exitPlan=(c,i,a,G)=>fit(c,i,a,G,buildOut,'o',.20,.98);
export function bikePlan(c,i,a,G){const s=c.m.seats[i],sc=a.sc,H=a.R[0].y*sc,gy=G(.62,s[2]+.06),Ys=gy+H*.985,ga=gy+.102*sc,z=s[2],y=s[1]+.10;return{m:'bike',gy,sx:0,sy:y,sz:z,T1:.98,T2:.36,drop:.72,
  P:[[0,.62,Ys,z+.06],[.18,.50,Ys-.03,z+.02],[.38,.33,Ys+.035,z],[.56,.13,Math.max(Ys,y+.08),z],[.72,.01,y-.012,z],[.84,0,y+.006,z],[.95,0,y,z]],
  H:[[0,-.30,.02,.04],[.20,-.10,.10,.16],[.40,.06,.20,.20],[.58,.04,.05,.16],[.74,0,0,.10],[.95,0,0,.12]],
  C:[[0,-.34,.04,.10],[.20,-.14,.20,.34],[.40,.06,.26,.50],[.58,.05,.06,.46],[.76,0,-.03,.40],[.95,0,0,.36]],
  N:[[0,-.55,.35],[.22,-.40,.45],[.45,-.20,.40],[.7,0,.18],[.95,0,.02]],
  fo:[[0,.68,ga,z+.16,0,-.12],[.64,.66,ga,z+.15,.10,-.05],[.76,.46,ga+.17,z+.18,.35,0],[.94,.17,.479,.205,0,0]],
  fi:[[.05,.46,ga,z-.04,0,-.12],[.17,.45,ga+.10,z-.24,.5,-.1],[.30,.40,.62,z-.62,.8,-.35],[.42,.12,1.10,z-.70,.9,-.5],[.54,-.24,.92,z-.42,.6,-.3],[.68,-.28,.60,z+.10,.25,0],[.80,-.19,.479,.205,0,0]],inn:T=>smo(.35,.75,T),sl:()=>0,knee:()=>false}}
export function stepPlan(c,i,a,G,at){
  const s=c.m.seats[i],sx=Math.abs(s[0]),sy=s[1],sz=s[2],sc=a.sc,H=a.R[0].y*sc,an=.102*sc,B=c.boat,X0=B?at?cl(Math.abs(at.x),1.42,2.7):1.52:1.50,z=B&&at?cl(at.z,sz-1.1,sz+.9):sz-(B?.02:.18),gy=G(X0,z),Ys=gy+H*.985,ga=gy+an,f=pedY(sy),e=B?1.10:.98,ey=B?.76:.372,fl=B?.10:.80,m=Math.max(ey+H*.90,Math.min(Ys,ey+H)),w=B?Math.max(sx+.12,.62):.66;
  return{m:'step',gy,sx,sy,sz,T1:1.62,T2:.46,drop:1.14,
  P:[[0,X0,Ys,z],[.22,X0-.10,Ys-.04,z],[.50,e+.08,lerp(Ys,m,.8),z+.04],[.70,lerp(e,w,.6),B?fl+H*.97:sy+.42,z+.08],[.92,w-.04,B?fl+H*.72:sy+.24,sz+.05],[1.12,sx+.02,sy-.018,sz],[1.26,sx,sy+.006,sz],[1.40,sx,sy,sz]],
  H:[[0,-1.3,.02,.04],[.22,-1.2,.16,.06],[.50,-.95,.20,.06],[.70,-.7,.12,.05],[.92,-.35,0,-.02],[1.12,-.1,0,-.20],[1.34,0,0,-.33]],
  C:[[0,-1.2,.04,.06],[.22,-1.05,.34,.12],[.50,-.8,B?.42:.62,.14],[.70,-.6,B?.30:.66,.22],[.92,-.3,.16,.34],[1.12,-.08,0,.18],[1.40,0,0,.056]],
  N:[[0,-1.2,.4],[.3,-1.0,.62],[.62,-.7,.5],[.92,-.3,.42],[1.2,0,.1],[1.4,0,.03]],
  fi:[[.05,X0-.16,ga,z+.10,0,-1.3],[.17,X0-.34,Math.max(ga+.22,ey+.10),z+.14,.35,-1.2],[.30,e-.02,ey+an,z+.16,0,-1.1],[.56,e-.02,ey+an,z+.16,0,-1.0],[.72,w+.02,fl+.28,sz+.30,.25,-.6],[.88,sx-.04,fl+an,sz+.42,0,-.2],[1.30,sx-.10,f,sz+.62,-.05,0]],
  fo:[[.30,X0+.02,ga,z-.12,0,-1.3],[.46,e+.22,lerp(ga,ey+an,.6)+.15,z-.08,.5,-1.2],[.62,e-.02,ey+an+(B?.05:0),z-.02,.1,-1.0],[.80,e-.02,ey+an,z,.1,-.9],[.98,w+.08,Math.max(fl+.26,f+.16),sz+.26,.3,-.5],[1.14,sx+.12,fl+an,sz+.44,0,-.1],[1.36,sx+.10,f,sz+.62,-.05,0]],
  inn:T=>smo(.35,.9,T),sl:()=>0,knee:()=>false,rail:B?[e+.02,ey+.03,sz+.42]:[.90,1.72,1.0]}}
export function reframe(a,fn,T=.26){const n=a.q.length/4,sc=a.sc,qa=Q(),qb=Q(),pa=a.pos.clone(),W=[],q=Q();if(a.tilt)qa.copy(a.tilt);else qa.setFromAxisAngle(UP,a.yaw);for(let b=0;b<n;b++){q.set(a.q[b*4],a.q[b*4+1],a.q[b*4+2],a.q[b*4+3]).premultiply(qa);W.push(q.clone(),V3(a.c[b*3],a.c[b*3+1],a.c[b*3+2]).multiplyScalar(sc).applyQuaternion(qa).add(pa))}fn();if(a.tilt)qb.copy(a.tilt);else qb.setFromAxisAngle(UP,a.yaw);qb.invert();const s=a.snap={q:new Float32Array(a.q.length),c:new Float32Array(a.c.length),w:1,T};for(let b=0;b<n;b++){q.copy(W[b*2]).premultiply(qb);s.q.set([q.x,q.y,q.z,q.w],b*4);const v=W[b*2+1].sub(a.pos).applyQuaternion(qb).multiplyScalar(1/sc);s.c.set([v.x,v.y,v.z],b*3)}return s}
const hand=()=>({p:V3(),q:Q()});
function wheelPt(c,sg,ang,o,oq,a,k){const w=c.m.wheel,r=w.r;a1.set(Math.cos(ang)*r*sg,Math.sin(ang)*r,0).applyAxisAngle(RT,w.t);o.set(w.c[0],w.c[1],w.c[2]).add(a1);const n=a2.set(-sg*.45,-.30,.84).normalize(),d=a3.set(-sg*.05,.74,.62).normalize();oq.copy(a.palm(k,d,n,Q()));o.addScaledVector(n,-.022)}
const mix=(A,B,w,o)=>{o.p.lerpVectors(A.p,B.p,w);o.q.copy(A.q).slerp(B.q,w);return o};
const Cy=q=>{a1.copy(FW).applyQuaternion(q);return Math.atan2(a1.x,a1.z)};
const arc=(w,k,r)=>{const u=Math.sin(w*PI);r.p.y+=u*k;return u};
export function pose(e,h,T,o={}){
  const c=e.c,a=h.a,p=e.pl,sd=e.sd,sc=a.sc,O=sd>0?0:1,I=1-O,P=key(p.P,T),Hh=key(p.H,T),Cc=key(p.C,T),Nn=key(p.N,T);
  if(o.mod)o.mod(P,Hh,Cc,Nn);const inn=p.inn(T),slide=e.sl?p.sl(T):0;if(slide){P[0]=lerp(P[0],-p.sx,slide);P[1]+=Math.sin(slide*PI)*.11}
  const qh=rot(Hh,sd),qc=rot(Cc,sd);if(inn<1){a1.copy(UP).applyQuaternion(q1.copy(c.q).invert());if(a1.y<.9998){q2.setFromUnitVectors(UP,a1);q3.identity().slerp(q2,1-inn);qh.premultiply(q3);qc.premultiply(q3)}}const qn=neck(Nn,sd,qc);
  const S=e.S,A=V3(lerp(P[0]*sd,S.x,inn),lerp(p.gy,S.y,inn),lerp(P[2],S.z,inn));a.pos.copy(c.loc(A.x,A.y,A.z,a4));a.tilt=a.tq||(a.tq=Q());a.tilt.copy(c.q);a.yaw=c.yaw;
  const M=(x,y,z)=>[(x-A.x)/sc,(y-A.y)/sc,(z-A.z)/sc],F=[null,null],W=[null,null],u=e.u||0;
  for(const[L,K,sg]of[[O,p.fo,1],[I,p.fi,-1]]){let v=key(K,T);const u0=e.f0&&e.f0[L];if(u0&&u<.36){const b=L===e.ff?0:.14,w=smo(b,b+.2,u),D=hyp(u0.x-v[0]*sd,u0.z-v[2]),li=Math.sin(cl((u-b)/.2,0,1)*PI)*Math.min(.09,.25*D);v=[lerp(u0.x*sd,v[0],w),lerp(u0.y,v[1],w)+li,lerp(u0.z,v[2],w),lerp(0,v[3],w),v[4]]}
    if(slide)v=[lerp(v[0],-p.sx+sg*.10,smo(sg>0?.35:0,sg>0?1:.65,slide)),v[1]+Math.sin(cl(slide*1.6-(sg>0?.6:0),0,1)*PI)*.10,v[2],v[3],v[4]];
    const up=cl((v[1]-p.gy-.12)*2.4,0,1),k=p.knee(L===O,T)?[sd*.30,.75,.8]:p.m==='out'?[sd*Math.sin(Hh[0])*1+(L===O?.2*sd:0),.25+.6*up,Math.cos(Hh[0])]:p.m==='step'?[sd*Math.sin(Hh[0]),.25+.6*up,Math.cos(Hh[0])]:[sd*(L===O?.22:-.05)*(1-up),.25+.6*up,1];F[L]={p:M(v[0]*sd,v[1],v[2]),pt:v[3],yw:v[4]*sd,k}}
  const X={e,h,a,c,T,P,qc,qh,O,I,sd,sc,D:e.D||0,p,d:p.d},HO=HM[p.m](X);if(o.hands)o.hands(HO,X);
  for(let k=0;k<2;k++){const q=HO[k];if(q&&q.w>.01)W[k]={p:M(q.p.x,q.p.y,q.p.z),q:q.q,k:q.k,f:q.f,w:q.w}}
  a.mo={w:o.w??1,post:1,hp:M(P[0]*sd,P[1],P[2]),hr:qh,ch:qc,hd:qn,f:F,h:W};a.gnd=0;a.speed=0}
const OUT=[{p:V3(),q:Q(),k:[0,0,0],f:'rest',w:1},{p:V3(),q:Q(),k:[0,0,0],f:'rest',w:1}],tA=hand(),tB=hand(),tC=hand(),tD=hand(),tE=hand(),dv=V3(),nv=V3(),pv=V3();
export function mk(X,k,x,y,z,d,n,o){dv.set(d[0]*X.sd,d[1],d[2]).normalize();nv.set(n[0]*X.sd,n[1],n[2]).normalize();o.q.copy(X.a.palm(k,dv,nv,o.q));o.p.set(x*X.sd,y,z).sub(pv.copy(X.a.rg.hand[k].pc).applyQuaternion(o.q).multiplyScalar(X.sc));return o}
export function hang(X,k,o){const sg=k===0?1:-1,y=Cy(X.qh),ys=Math.sin(y),yc=Math.cos(y),px=.27*sg*X.sc,pz=.07*X.sc;dv.set(sg*.10,-.97,.22).applyAxisAngle(UP,y).normalize();nv.set(-sg,-.05,.12).applyAxisAngle(UP,y).normalize();o.q.copy(X.a.palm(k,dv,nv,o.q));o.p.set(X.P[0]*X.sd+px*yc+pz*ys,X.P[1]-.06*X.sc,X.P[2]-px*ys+pz*yc);return o}
export const pole=(X,k,x,y,z)=>{const r=OUT[k].k;r[0]=x*X.sd;r[1]=y;r[2]=z};
const grip=(X,k)=>X.e.G&&X.e.G[k]||null;
function onDoor(X,k,r,y,n,lo,o){const t=X.D*DA,s=Math.sin(t),c=Math.cos(t);doorAt(X.d,X.D,r,y,n,a4);return mk(X,k,a4.x,a4.y,a4.z,[lerp(c*.75-s*.35,c*.72-s*.5,lo),lerp(.05,-.25,lo),lerp(s*.75+c*.35,s*.72+c*.5,lo)],[lerp(.12,.35,lo),-1,.05],o)}
function onKnob(X,k,o){const t=X.D*DA,s=Math.sin(t),c=Math.cos(t);doorAt(X.d,X.D,X.d.rh,X.d.oy+.012,.066,a4);return mk(X,k,a4.x,a4.y,a4.z,[-s*.95-.10*c,.14,c*.95],[-c,-.05,-s],o)}
const KR=(d,y)=>[[.40,d.re-.01,d.yb+.045,-.055],[.62,d.re-.03,d.yb+.045,-.055],[.78,d.re-.06,d.yb+.038,-.07],[.95,d.re*.80,d.yb+.03,-.085],[1.10,d.re*.70,d.yb-.04,-.095],[1.30,.63,y,-.105],[2,.63,y,-.10]];
const HM={
in(X){const{e,a,c,T,O,I,sd,p,d}=X,nd=e.nd,res=[null,null];
  {const k=O,r=OUT[k];hang(X,k,tE);const q=grip(X,k),w2=smo(1.80,2.02,T);let last;
    if(nd){const w=smo(.62,.86,T)*(1-smo(1.2,1.5,T));mk(X,k,d.rx+.03,d.ry+.01,p.sz+.30,[-.8,.1,.5],[0,-1,0],tB);mix(tE,tB,w,tD);arc(w,.04,tD);last=tD;r.f=w>.6?'hold':'open'}
    else{onKnob(X,k,tA);const v=key(e.kr||(e.kr=KR(d,p.sy+.29)),T);onDoor(X,k,v[0],v[1],v[2],smo(1.05,1.3,T),tB);const w0=e.op?1:smo(.02,.17,e.brk?1:T),w1=e.op?1:smo(.40,.54,T);mix(tE,tA,w0,tC);if(w0<1)arc(w0,.05,tC);mix(tC,tB,w1,tD);if(w1>0&&w1<1){const u=arc(w1,.07,tD);tD.p.x+=sd*u*.05}if(e.op){const w=smo(.02,.24,e.u);mix(tE,tD,w,tC);arc(w,.06,tC);mix(tC,tC,0,tD)}last=tD;r.f=w1>.5?'hold':w0>.7?'grip':'open'}
    if(q&&w2>0){mix(last,q,w2,r);arc(w2,.05,r);r.w=1;if(w2>.6)r.f='grip'}else{r.p.copy(last.p);r.q.copy(last.q);r.w=1-w2}
    const s1=smo(.4,.6,T),s2=smo(1.1,1.4,T);pole(X,k,lerp(lerp(.45,.6,s1),.55,s2),lerp(lerp(-.35,-.75,s1),-.85,s2),lerp(lerp(-.85,-.45,s1),-.25,s2));res[k]=r}
  {const k=I,r=OUT[k];hang(X,k,tA);const q=grip(X,k),w1=smo(.60,.93,T);if(e.i===0&&c.m.seats[0][0]*sd>0){wheelPt(c,sd,.42,a4,tB.q,a,k);tB.p.copy(a4).sub(pv.copy(a.rg.hand[k].pc).applyQuaternion(tB.q).multiplyScalar(X.sc))}else mk(X,k,p.sx-.26,p.sy+.06,p.sz+.12,[-.15,-.32,.92],[0,-1,-.2],tB);mix(tA,tB,w1,tC);arc(w1,.10,tC);
    const w2=q?smo(1.34,1.60,T):smo(1.45,1.8,T);if(q){mix(tC,q,w2,r);const u=arc(w2,.07,r);r.p.z-=u*.05;r.w=1;r.f=w2>.7||w1>.8&&w2<.3?'grip':'open'}else{r.p.copy(tC.p);r.q.copy(tC.q);r.w=1-w2;r.f=w1>.6?'open':'rest'}pole(X,k,-.35,lerp(-.2,-1,w1),lerp(-1,-.2,w1));res[k]=r}
  return res},
out(X){const{e,a,c,T,O,I,sd,p,d}=X,nd=e.nd,res=[null,null];
  {const k=O,r=OUT[k];hang(X,k,tE);const q=grip(X,k),w0=smo(.02,.19,T),w1=smo(.36,.60,T),w2=smo(1.02,1.22,T),w3=smo(1.28,1.42,T),w4=smo(1.64,1.80,T);
    if(nd){mk(X,k,d.rx+.03,d.ry+.01,p.sz+.30,[.4,.3,.8],[0,-1,0],tB);const w=smo(.3,.6,T)*(1-w2);if(q){mix(q,tE,smo(.1,.4,T),tC)}else mix(tE,tE,0,tC);mix(tC,tB,w,r);r.f='hold';r.w=1}
    else{onDoor(X,k,.63,p.sy+.29,-.10,1,tA);onDoor(X,k,d.re*.72,d.yb+.03,-.085,.3,tB);const rd=lerp(d.re-.04,d.re-.10,smo(1.4,1.7,T)),cs=smo(.5,.15,X.D);onDoor(X,k,rd,d.yb+lerp(.045,-.02,cs),lerp(-.045,.07,cs),.15,tC);if(q){mix(q,tA,w0,tD);arc(w0,.05,tD);r.w=1}else{mix(tE,tA,w0,tD);r.w=smo(0,.12,T)}
      mix(tD,tB,w1,r);if(w1>0&&w1<1)arc(w1,.06,r);if(w2>0){mix(r,tE,w2,tD);r.p.copy(tD.p);r.q.copy(tD.q)}if(w3>0){mix(r,tC,w3*(1-w4),tD);r.p.copy(tD.p);r.q.copy(tD.q);arc(w3,.05,r)}r.f=w3>.4&&w4<.5?'open':w2>.4?'rest':'hold'}
    pole(X,k,lerp(.55,.5,w2),-.8,lerp(-.25,-.6,w2));res[k]=r}
  {const k=I,r=OUT[k];hang(X,k,tE);const q=grip(X,k),w1=smo(.50,.68,T),w2=smo(.80,1.02,T);mk(X,k,p.sx-.05,p.sy+.02,p.sz-.05,[.2,-.35,.9],[0,-1,0],tB);if(q){mix(q,tB,w1,tC);arc(w1,.06,tC)}else mix(tB,tB,0,tC);mix(tC,tE,w2,r);arc(w2,.05,r);r.f=q&&w1<.4?'grip':'open';r.w=q?1:smo(.2,.5,T);const y=Cy(X.qh)*sd;pole(X,k,-.5*Math.cos(y)-.5*Math.sin(y),-.6,.5*Math.sin(y)-.5*Math.cos(y));res[k]=r}
  return res},
bike(X){const{e,T,O,I}=X,res=[null,null];for(const k of[O,I]){const q=grip(X,k),r=OUT[k];hang(X,k,tA);if(!q){r.p.copy(tA.p);r.q.copy(tA.q);r.f='rest'}else{const w=k===O?smo(.02,.26,T):smo(0,.20,T);mix(tA,q,w,r);arc(w,.05,r);r.f=w>.75?'grip':'open'}r.w=1;pole(X,k,(k===O?1:-1)*.6,-.55,-.55);res[k]=r}void e;return res},
step(X){const{T,O,I,p}=X,res=[null,null];for(const k of[O,I]){const q=grip(X,k),r=OUT[k];hang(X,k,tA);r.w=1;const w2=smo(.92,1.24,T);if(k===I){const L=p.rail,w=smo(.02,.22,T);mk(X,k,L[0],L[1],L[2],[-.7,-.1,.7],[0,-1,0],tB);mix(tA,tB,w,tC);arc(w,.08,tC);r.f='hold'}else{mix(tA,tA,0,tC);r.f='open'}if(q){mix(tC,q,w2,r);arc(w2,.05,r);if(w2>.7)r.f='grip'}else{r.p.copy(tC.p);r.q.copy(tC.q);r.w=1-w2}pole(X,k,(k===O?1:-1)*.6,-.55,-.55);res[k]=r}return res}};
export function grips(e,h,dt){const c=e.c,a=h.a;seat(a,c,e.i,dt,1);const S=e.S=c.toLoc(a.pos,V3()),sc=a.sc,G=e.G||(e.G=[null,null]);for(let k=0;k<2;k++){const q=k?a.ikR:a.ikL;if(!q||!q.q){G[k]=null;continue}const r=G[k]||(G[k]=hand());r.p.copy(q.p).multiplyScalar(sc).add(S);r.q.copy(q.q)}}
export function seatLoc(c,i,a){const s=c.m.seats[i],sc=a.sc,bk=c.bike;return V3(s[0]-a.R[0].x*sc,s[1]+(bk?.10:0)-a.R[0].y*sc,s[2]-a.R[0].z*sc+(bk?0:.02))}
export function gnd(c,sd){return(x,z)=>{const w=c.loc(x*sd,0,z,a1),y=ground(w.x,w.z,w.y+(c.boat?1.7:.9));w.y=y;return cl(c.toLoc(w,a2).y,-1.6,1.2)}}
void g;
