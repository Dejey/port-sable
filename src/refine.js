export function refine(o){
  const n=o.n,P=o.P,N=o.N,U=o.U,T=o.ix,nt=T.length/3,rep=new Int32Array(n),mp=new Map(),G=new Float32Array(n*3);
  for(let i=0;i<n;i++){const k=Math.round(P[i*3]*2e4)+'_'+Math.round(P[i*3+1]*2e4)+'_'+Math.round(P[i*3+2]*2e4),r=mp.get(k);if(r===undefined){mp.set(k,i);rep[i]=i}else rep[i]=r}
  for(let i=0;i<n;i++){const r=rep[i]*3;G[r]+=N[i*4];G[r+1]+=N[i*4+1];G[r+2]+=N[i*4+2]}
  for(let i=0;i<n;i++)if(rep[i]===i){const l=Math.hypot(G[i*3],G[i*3+1],G[i*3+2])||1;G[i*3]/=l;G[i*3+1]/=l;G[i*3+2]/=l}
  const E=new Map(),A=[],B=[],M=new Uint32Array(nt*3);
  for(let t=0;t<nt;t++)for(let c=0;c<3;c++){const a=T[t*3+c],b=T[t*3+(c+1)%3],k=a<b?a*65536+b:b*65536+a;let e=E.get(k);if(e===undefined){e=n+A.length;E.set(k,e);A.push(a);B.push(b)}M[t*3+c]=e}
  const m=n+A.length,P2=new Float32Array(m*3),N2=new Int8Array(m*4),U2=new Uint16Array(m*2),S2=new Uint8Array(m*4),W2=new Uint8Array(m*4),R2=new Uint8Array(m);P2.set(P);N2.set(N);U2.set(U);S2.set(o.SI);W2.set(o.SW);R2.set(o.R);
  const w=new Float32Array(64);
  for(let i=0;i<A.length;i++){const a=A[i],b=B[i],j=n+i,ga=rep[a]*3,gb=rep[b]*3;let da=0,db=0;for(let q=0;q<3;q++){const d=P[b*3+q]-P[a*3+q];da+=d*G[ga+q];db-=d*G[gb+q]}
    let l=0;for(let q=0;q<3;q++){P2[j*3+q]=(P[a*3+q]+P[b*3+q])*.5-(da*G[ga+q]+db*G[gb+q])*.125;const v=N[a*4+q]+N[b*4+q];l+=v*v}l=127/(Math.sqrt(l)||1);for(let q=0;q<3;q++)N2[j*4+q]=Math.round((N[a*4+q]+N[b*4+q])*l);
    U2[j*2]=(U[a*2]+U[b*2]+1)>>1;U2[j*2+1]=(U[a*2+1]+U[b*2+1]+1)>>1;R2[j]=o.R[a];
    w.fill(0);for(const v of[a,b])for(let q=0;q<4;q++)w[o.SI[v*4+q]]+=o.SW[v*4+q];let rs=255,s=0;const B4=[];for(let q=0;q<4;q++){let bi=-1,bw=0;for(let z=0;z<64;z++)if(w[z]>bw){bw=w[z];bi=z}if(bi<0)break;B4.push([bi,bw]);s+=bw;w[bi]=0}B4.forEach(([bi,bw],q)=>{S2[j*4+q]=bi;const y=q===B4.length-1?rs:Math.min(rs,Math.round(bw/s*255));W2[j*4+q]=y;rs-=y})}
  const I=m>65535?new Uint32Array(nt*12):new Uint16Array(nt*12);for(let t=0;t<nt;t++){const a=T[t*3],b=T[t*3+1],c=T[t*3+2],d=M[t*3],e=M[t*3+1],f=M[t*3+2];I.set([a,d,f,d,b,e,f,e,c,d,e,f],t*12)}
  const K=(o.K||[]).map(k=>{const q=new Int8Array(m*3);q.set(k);for(let i=0;i<A.length;i++)for(let c=0;c<3;c++)q[(n+i)*3+c]=Math.round((k[A[i]*3+c]+k[B[i]*3+c])*.5);return q});
  return{n:m,n0:n,P:P2,N:N2,U:U2,SI:S2,SW:W2,R:R2,ix:I,K,rep,A,B}}
export function part(J,B,k){const p=part0(J,B,k);return k==='b_tee'||k==='b_tee2'?neckBase(p):/^h_(m0|m1|p0|gard|wood)/.test(k)?neckDrop(p):p}
function part0(J,B,k){const e=J.parts[k],Q=new Uint16Array(B,e.p,e.nv*3),P=new Float32Array(e.nv*3);for(let i=0;i<e.nv*3;i++)P[i]=e.mn[i%3]+Q[i]/65535*(e.mx[i%3]-e.mn[i%3]);return{n:e.nv,P,N:new Int8Array(B,e.n,e.nv*4),U:new Uint16Array(B,e.u,e.nv*2),SI:new Uint8Array(B,e.si,e.nv*4),SW:new Uint8Array(B,e.sw,e.nv*4),R:new Uint8Array(B,e.r,e.nv),ix:new Uint16Array(B,e.i,e.ni),K:(e.k||[]).map(q=>new Int8Array(B,q[2],e.nv*3))}}
const wk=(P,i)=>Math.round(P[i*3]*5e3)+'_'+Math.round(P[i*3+1]*5e3)+'_'+Math.round(P[i*3+2]*5e3);
export function loops(p,rs){const id=new Int32Array(p.n),mp=new Map();for(let i=0;i<p.n;i++){const k=wk(p.P,i),r=mp.get(k);if(r===undefined){mp.set(k,i);id[i]=i}else id[i]=r}
  const E=new Map();for(let t=0;t<p.ix.length;t+=3){if(!rs.includes(p.R[p.ix[t]]))continue;for(let q=0;q<3;q++){const a=id[p.ix[t+q]],b=id[p.ix[t+(q+1)%3]],k=a<b?a+'_'+b:b+'_'+a,e=E.get(k);if(e)e.n++;else E.set(k,{a,b,n:1})}}
  const nx=new Map();for(const e of E.values())if(e.n===1){(nx.get(e.a)||nx.set(e.a,[]).get(e.a)).push(e.b);(nx.get(e.b)||nx.set(e.b,[]).get(e.b)).push(e.a)}
  const seen=new Set(),L=[];for(const s of nx.keys()){if(seen.has(s))continue;const l=[s];seen.add(s);let v=s;for(;;){const n=nx.get(v).find(x=>!seen.has(x));if(n===undefined)break;l.push(n);seen.add(n);v=n}L.push(l)}return{L,id}}
export function neckBase(p){
  const{L}=loops(p,[1]),l=L.filter(l=>l.length>14&&l.every(i=>p.P[i*3+1]>1.42&&Math.abs(p.P[i*3])<.1))[0];if(!l)return p;const n=l.length,RG=[[1.03,-.005,.55],[.93,.007,.72],[.78,.017,.9],[.62,.026,.97]],m=n*RG.length,N=p.n+m,G=(A,s)=>{const B=new A.constructor(N*s);B.set(A);return B};
  let sk=[];for(let i=0;i<p.n;i++)if(p.R[i]===0&&p.P[i*3]>.27&&p.P[i*3]<.36&&p.P[i*3+1]>1.18)sk.push(i);let u=0,v=0;for(const i of sk){u+=p.U[i*2]/sk.length;v+=p.U[i*2+1]/sk.length}
  const o={n:N,P:G(p.P,3),N:G(p.N,4),U:G(p.U,2),SI:G(p.SI,4),SW:G(p.SW,4),R:G(p.R,1),K:[]};
  RG.forEach(([s,dy,w],r)=>l.forEach((i,k)=>{const j=p.n+r*n+k,x=p.P[i*3],y=p.P[i*3+1],z=p.P[i*3+2],a=Math.atan2(x,z),h=Math.hypot(x,z)||1,up=1-w,q=Math.hypot(w,up);o.P[j*3]=x*s;o.P[j*3+1]=y+dy*(1-.25*Math.cos(a));o.P[j*3+2]=z*s;o.N[j*4]=x/h*w/q*127;o.N[j*4+1]=up/q*127;o.N[j*4+2]=z/h*w/q*127;o.U[j*2]=u+Math.sin(a)*(1.05-s*.6)*2300;o.U[j*2+1]=v+Math.cos(a)*(1.05-s*.6)*2300;for(let c=0;c<4;c++){o.SI[j*4+c]=p.SI[i*4+c];o.SW[j*4+c]=p.SW[i*4+c]}o.R[j]=0}));
  const T=[];for(let r=0;r<RG.length-1;r++)for(let k=0;k<n;k++){const a=p.n+r*n+k,b=p.n+r*n+(k+1)%n,c=a+n,d=b+n,ux=o.P[b*3]-o.P[a*3],uy=o.P[b*3+1]-o.P[a*3+1],uz=o.P[b*3+2]-o.P[a*3+2],vx=o.P[c*3]-o.P[a*3],vy=o.P[c*3+1]-o.P[a*3+1],vz=o.P[c*3+2]-o.P[a*3+2],f=(uy*vz-uz*vy)*o.N[a*4]+(uz*vx-ux*vz)*o.N[a*4+1]+(ux*vy-uy*vx)*o.N[a*4+2];if(f>0)T.push(a,b,c,b,d,c);else T.push(a,c,b,b,c,d)}
  o.ix=new Uint16Array(p.ix.length+T.length);o.ix.set(p.ix);o.ix.set(T,p.ix.length);return o}
export function neckDrop(p){const{L,id}=loops(p,[0]),l=L.filter(l=>l.length>8&&l.every(i=>p.P[i*3+1]<1.62&&Math.hypot(p.P[i*3],p.P[i*3+2])<.085)&&l.some(i=>p.P[i*3+2]<-.03)).sort((a,b)=>b.length-a.length)[0];if(!l)return p;const S=new Set(l),P=p.P.slice();for(let i=0;i<p.n;i++)if(S.has(id[i])){const y=P[i*3+1];P[i*3+1]=Math.min(y-.03,1.50);P[i*3]*=.93;P[i*3+2]*=.93}return{...p,P}}
