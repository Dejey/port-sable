import * as THREE from 'three';
import {g,emit,cl,lerp,smo,hyp,rnd,chance} from './g.js';
import {segsNear,propsNear,propH,segTop,LOOSE,kill} from './world.js';
export const NN=30,NX=8,NY=5,NZ=18,DW=64,DH=40;
const fr=i=>i<7||i>14&&i<22,half=THREE.DataUtils.toHalfFloat,HR=new Float32Array(NX*NY*NZ*3+997);for(let i=0;i<HR.length;i++)HR[i]=Math.random()*2-1;
export function mkHull(m,pos,aT,soft){
  const hw=m.W/2-.02,z1=m.head&&m.tail?Math.max(m.head[2]+.14,m.L/2-.12):m.L/2,z0=m.head&&m.tail?Math.min(m.tail[2]-.12,-m.L/2+.12):-m.L/2,a=new Float32Array(NN*2),p=new Float32Array(NN*2),zA=z1-Math.min(1.25,(z1-z0)*.27),zB=z0+Math.min(1.15,(z1-z0)*.25);let n=0;
  const nd=(ax,az,tx,tz)=>{let dx=tx-ax,dz=tz-az;const l=hyp(dx,dz);dx/=l;dz/=l;let R=0;if(soft)for(let i=0,N=pos.length/3;i<N;i++){const y=pos[i*3+1];if(y<.28||y>.95)continue;const pt=aT[i*4+1];if(pt===26||pt===27||pt===3)continue;const x=pos[i*3]-ax,z=pos[i*3+2]-az,al=x*dx+z*dz;if(al>R&&Math.abs(x*dz-z*dx)<.12)R=al}if(R<.3)R=l;a[n*2]=ax;a[n*2+1]=az;p[n*2]=ax+dx*R;p[n*2+1]=az+dz*R;n++};
  for(let j=0;j<7;j++){const x=hw*(1-j/3);nd(x*.55,zA,x*.98,z1)}for(let j=0;j<8;j++)nd(-.12*hw,lerp(z1-.62,z0+.62,j/7),-hw,lerp(z1-.62,z0+.62,j/7));for(let j=0;j<7;j++){const x=-hw*(1-j/3);nd(x*.55,zB,x*.98,z0)}for(let j=0;j<8;j++)nd(.12*hw,lerp(z0+.62,z1-.62,j/7),hw,lerp(z0+.62,z1-.62,j/7));
  const H={a,p,hw,z0,z1,hx:hw+.12,h:m.H+.04,b0:z0-.1,b1:z1+.12,bt:m.H*.62,soft,li:new Uint8Array(NX*NZ),ll:new Float32Array(NX*NZ),ls:new Float32Array(NX*NZ)};
  const map=(x,z)=>{let b=1e9,o=[0,0,0];for(let i=0;i<NN;i++){const j=(i+1)%NN;for(let k=0;k<8;k++){const l=(k+.5)/8,ax=lerp(a[i*2],a[j*2],l),az=lerp(a[i*2+1],a[j*2+1],l),dx=lerp(p[i*2],p[j*2],l)-ax,dz=lerp(p[i*2+1],p[j*2+1],l)-az,L=hyp(dx,dz),t=Math.max(0,((x-ax)*dx+(z-az)*dz)/(L*L)),d=hyp(x-ax-dx*t,z-az-dz*t);if(d<b){b=d;o=[i,l,(1-t)*L]}}}return o};
  for(let iz=0;iz<NZ;iz++)for(let ix=0;ix<NX;ix++){const k=iz*NX+ix,o=map((ix/(NX-1)*2-1)*H.hx,lerp(H.b0,H.b1,iz/(NZ-1)));H.li[k]=o[0];H.ll[k]=o[1];H.ls[k]=o[2]}
  H.w=[0,1,2,3].map(i=>map((i&1?-1:1)*(Array.isArray(m.wx)?m.wx[i>>1]:m.wx||.7),m.axles[i>>1]||0));return H}
export function initHull(c,H){c.H=H;c.cr=new Float32Array(NN*2);c.ctp=new Float32Array(NN);c.rf=new Float32Array(4);c.soft=H.soft;c.sk=(c.M/1500)**.85*(c.type==='armor'?5:c.type==='tow'?1.5:c.type==='pickup'||c.type==='psuv'?1.25:1);c.hb=null;c.crd=0;c.sd=Math.random()*330|0}
export const cm=(c,i)=>hyp(c.cr[i*2],c.cr[i*2+1]);
export const zone=(c,a,b)=>{let m=0;for(let i=a;i<=b;i++)m=Math.max(m,cm(c,i%NN));return m};
const lay=(H,cr,q)=>{const i=q[0],j=(i+1)%NN,l=q[1],s=q[2],x=lerp(cr[i*2],cr[j*2],l),z=lerp(cr[i*2+1],cr[j*2+1],l),m=hyp(x,z),L=fr(i)?.7+1.15*m:.5+.95*m,f=m<.004?0:s<=0?1:Math.max(0,1-s/L)**1.25;return[x*f,z*f]};
export const wheelOff=(c,i)=>lay(c.H,c.cr,c.H.w[i]);
export const offAt=(c,x,z)=>{const H=c.H,k=cl(Math.round((z-H.b0)/(H.b1-H.b0)*(NZ-1)),0,NZ-1)*NX+cl(Math.round((x/H.hx+1)/2*(NX-1)),0,NX-1);return lay(H,c.cr,[H.li[k],H.ll[k],H.ls[k]])};
export function bake(c,D,slot){
  const H=c.H,cr=c.cr,tp=c.ctp,rf=c.rf,X0=slot%8*NX,Y0=(slot>>3)*NY,rm=Math.max(...rf);
  for(let iz=0;iz<NZ;iz++)for(let ix=0;ix<NX;ix++){const k=iz*NX+ix,i=H.li[k],j=(i+1)%NN,l=H.ll[k],s=H.ls[k],cx=lerp(cr[i*2],cr[j*2],l),cz=lerp(cr[i*2+1],cr[j*2+1],l),m=hyp(cx,cz),F=fr(i),L=F?.7+1.15*m:.5+.95*m,f=m<.004?0:s<=0?1:Math.max(0,1-s/L)**1.25,u=cl(s/L,0,1),B=4*u*(1-u),top=lerp(tp[i],tp[j],l),x=(ix/(NX-1)*2-1)*H.hx,z=lerp(H.b0,H.b1,iz/(NZ-1)),tx=ix/(NX-1),tz=smo(H.z0*.5,H.z1*.25,z),rr=rm>.01?lerp(lerp(rf[3],rf[2],tx),lerp(rf[1],rf[0],tx),tz):0;
    for(let iy=0;iy<NY;iy++){const y=iy/(NY-1)*H.h,hi=y<top?1:lerp(1,.42,smo(top,top+.5,y)),q=m*f*hi;let ox=cx*f*hi,oz=cz*f*hi,oy=0;if(F){oy+=m*.20*B*smo(.45,.85,y)*(y<H.bt+.15?1:.25);if(Math.abs(x)>H.hx*.45)ox+=Math.sign(x)*m*.13*B*hi}else oy+=m*.05*B;const n=(k*NY+iy)*3+c.sd,a=Math.min(q*.24+m*B*.06,.085);ox+=HR[n]*a;oy+=HR[n+1]*a*.8;oz+=HR[n+2]*a;let w=q*2.1+m*B*.9;if(rr>.01&&y>H.bt*.9){const r=rr*smo(H.bt*.9,H.h,y);oy-=r;ox+=HR[n+1]*r*.25;oz+=HR[n+2]*r*.2;w+=r*2.6}
      const o=((iz*DH+Y0+iy)*DW+X0+ix)*4;D[o]=half(ox);D[o+1]=half(oy);D[o+2]=half(oz);D[o+3]=half(cl(w,0,1))}}}
export function place(c){const b=c.hb||(c.hb={X:new Float32Array(NN),Z:new Float32Array(NN),A:new Float32Array(NN),B:new Float32Array(NN)}),q=c.q,x=q.x,y=q.y,z=q.z,w=q.w,m02=2*(x*z+w*y),m22=1-2*(x*x+y*y),m00=1-2*(y*y+z*z),m20=2*(x*z-w*y),uy=1-2*(x*x+z*z);let f=hyp(m02,m22),fx,fz;if(f<.15){fx=Math.sin(c.yaw);fz=Math.cos(c.yaw);f=.4}else{fx=m02/f;fz=m22/f}const rx=fz,rz=-fx,sx=m00*rx+m20*rz<0?-1:1,ws=(Math.min(1,Math.abs(uy))+Math.sqrt(Math.max(0,1-uy*uy))*(c.H.h*.5/c.H.hw))*sx,zs=Math.max(f,.45);b.fx=fx;b.fz=fz;b.rx=rx;b.rz=rz;b.ws=ws;b.zs=zs;b.uy=uy;
  const H=c.H,cr=c.cr,px=c.p.x,pz=c.p.z;for(let i=0;i<NN;i++){const u=(H.p[i*2]+cr[i*2])*ws,v=(H.p[i*2+1]+cr[i*2+1])*zs,s=H.a[i*2]*ws,t=H.a[i*2+1]*zs;b.X[i]=px+rx*u+fx*v;b.Z[i]=pz+rz*u+fz*v;b.A[i]=px+rx*s+fx*t;b.B[i]=pz+rz*s+fz*t}return b}
const HP={d:0,i:0,l:0,nx:0,nz:0};
export function hullPt(c,u,v,r,du,dv){
  const P=c.H.p,cr=c.cr;let ins=false,bs=1e9,bi=-1,bl=0,bd=0,cd=1e9,ci=0,cll=0,cx=0,cz=0;const sp=hyp(du,dv);if(sp>1.5){du/=sp;dv/=sp}
  for(let i=0;i<NN;i++){const j=(i+1)%NN,ax=P[i*2]+cr[i*2],az=P[i*2+1]+cr[i*2+1],bx=P[j*2]+cr[j*2],bz=P[j*2+1]+cr[j*2+1],ex=bx-ax,ez=bz-az,L2=ex*ex+ez*ez||1e-9;if((az>v)!==(bz>v)&&u<ex*(v-az)/ez+ax)ins=!ins;const t=((u-ax)*ex+(v-az)*ez)/L2,tc=cl(t,0,1),qx=u-ax-ex*tc,qz=v-az-ez*tc,d=hyp(qx,qz);if(d<cd){cd=d;ci=i;cll=tc;cx=qx;cz=qz}if(t>-.06&&t<1.06){const L=Math.sqrt(L2),nx=ez/L,nz=-ex/L,s=(u-ax)*nx+(v-az)*nz;if(s<.02){const sc=(Math.abs(s)+.02)/(sp>1.5?Math.max(.1,-(nx*du+nz*dv)):1);if(sc<bs){bs=sc;bi=i;bl=tc;bd=-s;HP.nx=nx;HP.nz=nz}}}}
  if(ins&&bi>=0){HP.d=r+Math.max(0,bd);HP.i=bi;HP.l=bl;return HP}if(!ins&&cd<r&&cd>1e-6){HP.d=r-cd;HP.i=ci;HP.l=cll;HP.nx=cx/cd;HP.nz=cz/cd;return HP}return null}
const MX=i=>fr(i)?1.02:.5;
const fN=(c,i,x)=>{const m=cm(c,i)+x;if(m>=MX(i))return 1e9;return(fr(i)?4e4*(1+1.2*(m/.36)**3):3.2e4*(1+1.5*(m/.26)**3))*c.sk};
const dA=new Float32Array(NN),wA=new Float32Array(NN),dB=new Float32Array(NN),wB=new Float32Array(NN);
const cap=(c,D,W)=>{let F=0;for(let i=0;i<NN;i++)if(W[i]>0)F+=fN(c,i,D[i]*.5)*W[i];return F};
function press(c,nx,nz,D,k,top){const b=c.hb,cr=c.cr,sx=b.ws<0?-1:1,nu=(nx*b.rx+nz*b.rz)*sx,nv=nx*b.fx+nz*b.fz;for(let i=0;i<NN;i++){const d=D[i]*k;if(d<=0)continue;cr[i*2]+=nu*d;cr[i*2+1]+=nv*d;const m=cm(c,i),M=MX(i);if(m>M){cr[i*2]*=M/m;cr[i*2+1]*=M/m}c.ctp[i]=Math.max(c.ctp[i],top)}
  for(let i=0;i<NN;i++){if(D[i]<=0)continue;for(const s of[1,-1]){let p=i;for(let n=0;n<4;n++){const j=(p+s+NN)%NN,mp=cm(c,p),d=mp-cm(c,j)-(fr(p)&&fr(j)?.30:.38);if(d<=0)break;cr[j*2]+=cr[p*2]/mp*d;cr[j*2+1]+=cr[p*2+1]/mp*d;c.ctp[j]=Math.max(c.ctp[j],top);p=j}}}c.crd=1}
const rot3=c=>c.nw>2;
const kE=(c,rx,ry,rz,nx,ny,nz)=>{if(!rot3(c))return 1/c.M;const tx=ry*nz-rz*ny,ty=rz*nx-rx*nz,tz=rx*ny-ry*nx,I=c.I;return 1/c.M+ty*ty/I.y+(tx*tx+tz*tz)/(I.x*.6+I.z*.4)};
const R_={x:0,y:0,z:0};
const push=(c,rx,ry,rz,x,y,z)=>{if(rot3(c)){R_.x=rx;R_.y=ry;R_.z=rz;c.imp(R_,x,y,z)}else{c.v.x+=x/c.M;c.v.z+=z/c.M;if(!c.bike)c.yr=(c.yr||0)+(rz*x-rx*z)/c.I.y*.6}};
export function note(c,dv,px,py,pz,by,o,kind){const e=c.ep||(c.ep={t:-9,dv:0});if(g.t-e.t>.4)e.dv=0;e.t=g.t;if(dv<1.3||dv<e.dv+.7)return;const d0=e.dv;e.dv=dv;const b=c.hb,x=px-c.p.x,z=pz-c.p.z,sx=b.ws<0?-1:1;c.hurt(dv-1,cl((x*b.rx+z*b.rz)*sx,-c.hw,c.hw),cl(py-c.y,.15,c.m.H),cl(x*b.fx+z*b.fz,c.z0,c.z1),by,o,Math.max(0,d0-1),kind)}
function solve(c,px,py,pz,nx,nz,dep,h,top,by,mu=.36){
  const rx=px-c.p.x,ry=cl(py-c.p.y,-.5,.5),rz=pz-c.p.z,v=c.v,w=c.w,R3=rot3(c),vx=v.x+(R3?w.y*rz-w.z*ry:0),vz=v.z+(R3?w.x*ry-w.y*rx:0),vn=vx*nx+vz*nz;if(vn>=0){c.p.x+=nx*dep;c.p.z+=nz*dep;return 0}
  const dv=-vn,kn=kE(c,rx,ry,rz,nx,0,nz);let j=dv*(1+(dv<2?.24:.14))/kn,cr=false;if(c.soft&&dv>2.1){const J=cap(c,dA,wA)*h;if(j>J){j=J;cr=true}}
  const tx=-nz,tz=nx,vt=vx*tx+vz*tz,jt=cl(-vt/kE(c,rx,ry,rz,tx,0,tz),-j*mu,j*mu);push(c,rx,ry,rz,nx*j+tx*jt,0,nz*j+tz*jt);
  if(cr)press(c,nx,nz,dA,1,top);else{c.p.x+=nx*dep;c.p.z+=nz*dep}
  note(c,dv,px,py,pz,by);if(c.bike&&dv>1.2)c.crashV=Math.max(c.crashV||0,dv);if(Math.abs(vt)>4&&chance(.2))emit('spark',{x:px,y:py,z:pz,n:3,v});return dv}
export function gather(c,dt){const S=c.nS||(c.nS=[]),P=c.nP||(c.nP=[]);S.length=P.length=0;if(c.heli&&c.p.y>120)return;const R=c.r+.5+hyp(c.v.x,c.v.z)*dt*1.3,X=c.p.x,Z=c.p.z,y0=c.y-.8,y1=c.y+c.m.H+1.2;
  segsNear(X,Z,R,q=>{if(q[4]>y1||(q.length>7?Math.max(q[7],q[8]):q[5])<y0)return;const dx=q[2]-q[0],dz=q[3]-q[1],t=cl(((X-q[0])*dx+(Z-q[1])*dz)/(dx*dx+dz*dz||1),0,1),ex=X-q[0]-dx*t,ez=Z-q[1]-dz*t;if(ex*ex+ez*ez>R*R||S.includes(q))return;S.push(q)});
  propsNear(X,Z,R+1.2,p=>{const ex=p.x-X,ez=p.z-Z;if(ex*ex+ez*ez>(R+p.r)**2||p.y>y1||P.includes(p))return;P.push(p)})}
const list=(i,l,d,D,W)=>{const j=(i+1)%NN,q=(1-l)**2+l*l;D[i]=Math.max(D[i],d*(1-l)/q);D[j]=Math.max(D[j],d*l/q);W[i]=Math.max(W[i],1-l);W[j]=Math.max(W[j],l)};
export function hitWorld(c,h){
  const S=c.nS,PR=c.nP;if(!S||!S.length&&!PR.length)return 0;const m=c.m,X=c.p.x,Z=c.p.z,R=c.r+.3,y0=c.y+.28,y1=c.y+(c.bike?1.2:m.H*.8);let any=0,b=null;
  for(const q of S)(q=>{const top=q.length>7?segTop(q,X,Z):q[5];if(top<y0||q[4]>y1)return;if(q[6]===4&&c.y>top-.4)return;if(q[6]===3&&!c.bike&&top-c.y<.34)return;
    const ax=q[0],az=q[1],dx=q[2]-ax,dz=q[3]-az,L=hyp(dx,dz);if(L<1e-5)return;const tx=dx/L,tz=dz/L;let nx=-tz,nz=tx,dc=(X-ax)*nx+(Z-az)*nz;if(dc<0){nx=-nx;nz=-nz;dc=-dc}if(dc>R)return;const t0=(X-ax)*tx+(Z-az)*tz;if(t0<-R||t0>L+R)return;b=place(c);let n=0,sw=0,px=0,pz=0,dm=0;dA.fill(0);wA.fill(0);
    for(let i=0;i<NN;i++){const dP=(b.X[i]-ax)*nx+(b.Z[i]-az)*nz;if(dP>=0||dP<-1.7)continue;const s=(b.A[i]-ax)*nx+(b.B[i]-az)*nz;if(s<=0)continue;const k=s/(s-dP),t=(lerp(b.A[i],b.X[i],k)-ax)*tx+(lerp(b.B[i],b.Z[i],k)-az)*tz;if(t<-.02||t>L+.02)continue;n++;dA[i]=-dP;wA[i]=1;const w=-dP+.004;sw+=w;px+=b.X[i]*w;pz+=b.Z[i]*w;dm=Math.max(dm,-dP)}
    const py=Math.max(c.y+.12,Math.min(c.y+.40,top-.06)),rt=top-c.y;
    if(n){any=Math.max(any,solve(c,px/sw,py,pz/sw,nx,nz,dm+.001,h,rt,'wall',q[6]===1?.2:.36));return}
    for(let e=0;e<4;e+=2){const ex=q[e]-c.p.x,ez=q[e+1]-c.p.z,u=(ex*b.rx+ez*b.rz)/b.ws,v=(ex*b.fx+ez*b.fz)/b.zs;if(Math.abs(u)>c.H.hw+.02||v<c.H.z0||v>c.H.z1)continue;const sx=b.ws<0?-1:1,r=hullPt(c,u,v,0,-(c.v.x*b.rx+c.v.z*b.rz)*sx,-(c.v.x*b.fx+c.v.z*b.fz));if(!r)continue;dA.fill(0);wA.fill(0);list(r.i,r.l,r.d,dA,wA);const ox=r.nx*sx,oz=r.nz;any=Math.max(any,solve(c,q[e],py,q[e+1],-(b.rx*ox+b.fx*oz),-(b.rz*ox+b.fz*oz),r.d+.001,h,rt,'wall'));b=place(c)}})(q);
  for(const p of PR)(p=>{if(p.dead)return;const ph=propH(p);if(p.y>y1||p.y+ph<y0-.3)return;const ex=p.x-c.p.x,ez=p.z-c.p.z;if(ex*ex+ez*ez>(R+p.r)**2)return;b=place(c);const u=(ex*b.rx+ez*b.rz)/b.ws,v=(ex*b.fx+ez*b.fz)/b.zs,rr=p.r*.85;if(Math.abs(u)>c.H.hw+rr+.05||v<c.H.z0-rr-.05||v>c.H.z1+rr+.05)return;const sx=b.ws<0?-1:1,lu=(c.v.x*b.rx+c.v.z*b.rz)*sx,lv=c.v.x*b.fx+c.v.z*b.fz,r=hullPt(c,u,v,rr,-lu,-lv);if(!r)return;const ox=r.nx*sx,oz=r.nz,nx=-(b.rx*ox+b.fx*oz),nz=-(b.rz*ox+b.fz*oz),vv=hyp(c.v.x,c.v.z),px=p.x+nx*rr,pz=p.z+nz*rr,py=c.y+Math.min(.42,ph*.8);
    const ms=LOOSE[p.k],vn=-(c.v.x*nx+c.v.z*nz);if(ms&&vv>(ms>150?7:ms>60?4.5:1.5)&&vn>vv*.25){const fk=ms/(ms+c.M);c.v.multiplyScalar(1-fk*1.1);kill(p);emit('knock',{p,car:c,v:vv,m:ms});if(vv>5&&c.soft&&ms>25){dA.fill(0);wA.fill(0);list(r.i,r.l,Math.min(.22,vv*ms*2.2e-5+.01),dA,wA);press(c,nx,nz,dA,1,ph)}if(vv>4)note(c,Math.min(vv,vv*fk*2.6+1.2),px,py,pz,'prop',null,p.k);return}
    dA.fill(0);wA.fill(0);list(r.i,r.l,r.d,dA,wA);any=Math.max(any,solve(c,px,py,pz,nx,nz,r.d+.001,h,ph,'pole'))})(p);
  return any}
const bh=c=>c.type==='suv'||c.type==='psuv'?.62:c.type==='pickup'||c.type==='tow'?.68:c.type==='van'||c.type==='armor'?.60:c.bike?.5:.48;
const tops=c=>c.type==='van'||c.type==='armor'?1.6:c.type==='suv'||c.type==='psuv'?1.12:c.type==='pickup'||c.type==='tow'?1.2:c.bike?.9:.84;
export function hitCars(A,B,h){
  const ex=B.p.x-A.p.x,ez=B.p.z-A.p.z,rr=A.r+B.r;if(ex*ex+ez*ez>rr*rr)return 0;const ya=A.y,yb=B.y;if(ya>yb+B.m.H*.85||yb>ya+A.m.H*.85)return 0;
  const a=place(A),b=place(B),sa=a.ws<0?-1:1,sb=b.ws<0?-1:1,rvx=A.v.x-B.v.x,rvz=A.v.z-B.v.z;let n=0,sw=0,px=0,pz=0,nx=0,nz=0,dm=0;dA.fill(0);wA.fill(0);dB.fill(0);wB.fill(0);
  const bu=(rvx*b.rx+rvz*b.rz)*sb,bv=rvx*b.fx+rvz*b.fz;for(let i=0;i<NN;i++){const x=a.X[i]-B.p.x,z=a.Z[i]-B.p.z,u=(x*b.rx+z*b.rz)/b.ws,v=(x*b.fx+z*b.fz)/b.zs;if(Math.abs(u)>B.H.hw||v<B.H.z0||v>B.H.z1)continue;const r=hullPt(B,u,v,0,bu,bv);if(!r)continue;const ox=r.nx*sb,oz=r.nz,w=r.d+.003;n++;nx+=(b.rx*ox+b.fx*oz)*w;nz+=(b.rz*ox+b.fz*oz)*w;sw+=w;px+=a.X[i]*w;pz+=a.Z[i]*w;dm=Math.max(dm,r.d);dA[i]=Math.max(dA[i],r.d);wA[i]=1;list(r.i,r.l,r.d,dB,wB)}
  const au=-(rvx*a.rx+rvz*a.rz)*sa,av=-(rvx*a.fx+rvz*a.fz);for(let i=0;i<NN;i++){const x=b.X[i]-A.p.x,z=b.Z[i]-A.p.z,u=(x*a.rx+z*a.rz)/a.ws,v=(x*a.fx+z*a.fz)/a.zs;if(Math.abs(u)>A.H.hw||v<A.H.z0||v>A.H.z1)continue;const r=hullPt(A,u,v,0,au,av);if(!r)continue;const ox=r.nx*sa,oz=r.nz,w=r.d+.003;n++;nx-=(a.rx*ox+a.fx*oz)*w;nz-=(a.rz*ox+a.fz*oz)*w;sw+=w;px+=b.X[i]*w;pz+=b.Z[i]*w;dm=Math.max(dm,r.d);dB[i]=Math.max(dB[i],r.d);wB[i]=1;list(r.i,r.l,r.d,dA,wA)}
  if(!n)return 0;let l=hyp(nx,nz);if(l<1e-6){nx=-ex;nz=-ez;l=hyp(nx,nz)||1}nx/=l;nz/=l;px/=sw;pz/=sw;
  const py=(ya+yb)/2+(bh(A)+bh(B))/2-.07,rax=px-A.p.x,ray=cl(py-A.p.y,-.5,.5),raz=pz-A.p.z,rbx=px-B.p.x,rby=cl(py-B.p.y,-.5,.5),rbz=pz-B.p.z,r3=rot3(A),q3=rot3(B),vx=rvx+(r3?A.w.y*raz-A.w.z*ray:0)-(q3?B.w.y*rbz-B.w.z*rby:0),vz=rvz+(r3?A.w.x*ray-A.w.y*rax:0)-(q3?B.w.x*rby-B.w.y*rbx:0),vn=vx*nx+vz*nz;if(vn>-.25&&dm<.04)return 0;
  const aw=A.sleep||A.kin,bw=B.sleep||B.kin;if(-vn>.35||dm>.12){if(aw)A.wake();if(bw)B.wake()}const mt=A.M+B.M,pa=B.M/mt,pb=A.M/mt;
  const sep=()=>{A.p.x+=nx*dm*pa;A.p.z+=nz*dm*pa;B.p.x-=nx*dm*pb;B.p.z-=nz*dm*pb};if(vn>=0){sep();return 0}
  const dv=-vn,kn=kE(A,rax,ray,raz,nx,0,nz)+kE(B,rbx,rby,rbz,nx,0,nz);let j=dv*(1+(dv<2?.22:.12))/kn,cr=false,fa=1e9,fb=1e9;if(dv>2.2&&(A.soft||B.soft)){fa=A.soft?cap(A,dA,wA):1e9;fb=B.soft?cap(B,dB,wB):1e9;const J=Math.min(fa,fb)*h;if(j>J){j=J;cr=true}}
  const tx=-nz,tz=nx,vt=vx*tx+vz*tz,jt=cl(-vt/(kE(A,rax,ray,raz,tx,0,tz)+kE(B,rbx,rby,rbz,tx,0,tz)),-j*.33,j*.33),ix=nx*j+tx*jt,iz=nz*j+tz*jt,hd=bh(A)+ya-bh(B)-yb,jy=dv>4?cl(hd*2.2,-.3,.3)*j+(dv>8?j*.05:0):0;push(A,rax,ray,raz,ix,jy,iz);push(B,rbx,rby,rbz,-ix,-jy*.6,-iz);
  if(cr){const s=fa+fb,ka=A.soft?fb/s:0,kb=B.soft?fa/s:0,t=ka+kb||1;if(ka)press(A,nx,nz,dA,ka/t,tops(B)+yb-ya);if(kb)press(B,-nx,-nz,dB,kb/t,tops(A)+ya-yb)}else sep();
  note(A,dv*1.12/(kn*A.M),px,py,pz,'car',B);note(B,dv*1.12/(kn*B.M),px,py,pz,'car',A);if(A.bike)A.crashV=Math.max(A.crashV||0,dv*(.6+pa));if(B.bike)B.crashV=Math.max(B.crashV||0,dv*(.6+pb));if(dv>1.5&&chance(.35))emit('spark',{x:px,y:py,z:pz,n:Math.min(12,dv*1.1|0),v:A.v});return dv}
