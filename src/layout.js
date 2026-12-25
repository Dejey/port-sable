export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot;
const hs=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,s=f*f*(3-2*f),t=g*g*(3-2*g);return(hs(a,b)*(1-s)+hs(a+1,b)*s)*(1-t)+(hs(a,b+1)*(1-s)+hs(a+1,b+1)*s)*t};
export const coastW=z=>-705+36*Math.sin(z*.0042+.5)+14*Math.sin(z*.0107+2);
export const QZ=494,ISL={x:-112,z:872,r:120};
export function T0(x,z){
  let h=3.3+10.5*Math.exp(-((x+350)**2/190**2+(z+205)**2/150**2))+8*sm(-140,-410,z)*(1-sm(-520,-620,-x)*.0)*sm(-640,-480,x)+3.2*Math.exp(-((x-330)**2/160**2+(z+300)**2/120**2));
  const n=sm(-425,-930,z);if(n>0){const r=vn(x*.0042+3,z*.0042),q=vn(x*.0095+9,z*.0095+4),k=vn(x*.026,z*.026+7);h+=n**1.15*(62+58*r)+sm(-440,-640,z)*((q-.5)*30+(k-.5)*7)}
  const e=sm(905,1160,x);if(e>0)h+=e*(26+44*vn(x*.006+20,z*.006))+sm(905,1000,x)*(vn(x*.021,z*.021)-.5)*9;
  const d=x-coastW(z);const cf=sm(-425,-520,z),d1=100+cf*(80+70*vn(z*.018,3.7)),d0=74-cf*34;if(d<d1){const b=d>d0?lerp(3.0,h,Math.pow(sm(d0,d1,d),1-.25*cf)*(1-cf*.18*Math.sin(d*.21+vn(x*.05,z*.05)*7)*sm(d1,d1-30,d))):d>0?3.0*Math.pow(d/74,1.15)*(1+cf*.6)+.35*sm(30,60,d)*sm(74,60,d)*(vn(x*.05,z*.05)-.3):Math.max(-13,d*.055-.004*d*d*.12);h=Math.min(h,b)}
  if(z>QZ-14){const s=sm(QZ-14,QZ+16,z);if(x<460||z>735||x>905)h=lerp(h,-8,s)}if(z>735)h=Math.min(h,-8+0*x);
  const i0=hyp(x-ISL.x,z-ISL.z),i=i0>ISL.r+62?i0:i0+7*vn(x*.03,z*.03);if(i<ISL.r+60)h=Math.max(h,-8+(ISL.r+60-i)*.19+(i<ISL.r*.8?(vn(x*.02,z*.02)-.3)*3.4:0));return h}
export const CLS={st:{hw:5.8,sw:3.4,ln:[1.8],pk:4.6},av:{hw:8.9,sw:4.4,ln:[1.8,5.1],pk:7.75},bl:{hw:11.2,sw:5.2,ln:[4.1,7.3],pk:9.95,md:2.2},hl:{hw:4.3,sw:0,ln:[2.0],pk:0},id:{hw:6.6,sw:2.8,ln:[2.0],pk:5.4},br:{hw:5.4,sw:0,ln:[2.0],pk:0}};
export const GX=[-604,-508,-410,-310,-208,-104,8,118,228,338,448,566,690],GZ=[-392,-300,-208,-118,-24,72,168,262,356,442];
export function makeLayout(){
  const NX=GX.length,NZ=GZ.length,nodes=[],edges=[],id=(i,j)=>j*NX+i;
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){let x=GX[i],z=GZ[j];const e=Math.min(i,NX-1-i)>0?1:.25,f=j<NZ-1&&j>0?1:.3;x+=(15*Math.sin(z*.0083+1.3)+7*Math.sin(z*.021+x*.006))*e*(j===NZ-1?.35:1);z+=(13*Math.sin(x*.0068+.4)+7*Math.sin(x*.019+2))*f*(j===NZ-1?0:1);if(i===0)x=coastW(z)+99;nodes.push({x,z,i,j,e:[]})}
  const link=(a,b,c,pts,o={})=>{const A=nodes[a],B=nodes[b];let P=pts||[[A.x,A.z],[B.x,B.z]];const e={id:edges.length,a,b,c,C:CLS[c],...o};
    const D=[];for(let i=1;i<P.length;i++){const n=Math.max(1,Math.ceil(hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])/1.5));for(let k=0;k<n;k++)D.push([lerp(P[i-1][0],P[i][0],k/n),lerp(P[i-1][1],P[i][1],k/n)])}D.push(P[P.length-1]);
    const S=[0];for(let i=1;i<D.length;i++)S.push(S[i-1]+hyp(D[i][0]-D[i-1][0],D[i][1]-D[i-1][1]));const L=S[S.length-1],n=Math.max(4,Math.ceil(L/4)),X=[],Z=[];let j=0;for(let i=0;i<=n;i++){const s=L*i/n;while(j<S.length-2&&S[j+1]<s)j++;const t=cl((s-S[j])/(S[j+1]-S[j]||1),0,1);X.push(lerp(D[j][0],D[j+1][0],t));Z.push(lerp(D[j][1],D[j+1][1],t))}
    e.X=X;e.Z=Z;e.n=n;e.L=L;e.h=[{e,d:0},{e,d:1}];e.h[0].tw=e.h[1];e.h[1].tw=e.h[0];edges.push(e);A.e.push(e.h[0]);B.e.push(e.h[1]);return e};
  const cr=(P,m=10)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<m;k++){const t=k/m,u=t*t,v=u*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*u+(3*b[q]-a[q]-3*c[q]+d[q])*v)))}}o.push(P[P.length-1]);return o};
  const avx={0:'bl',3:'av',6:'bl',9:'av',12:'id'},avz={4:'av',7:'av',9:'av'},skip=new Set(['v5,5','h10,1','h11,2','h10,3','h11,4','h10,6','h11,6','h10,8','h11,8','v11,7','v11,8','v7,3']);
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){if(i<NX-1&&!skip.has('h'+i+','+j))link(id(i,j),id(i+1,j),i>9&&j<NZ-1?'id':avz[j]||'st');if(j<NZ-1&&!skip.has('v'+i+','+j)){let P;if(i===0){const A=nodes[id(0,j)],B=nodes[id(0,j+1)];P=[];for(let k=0;k<=12;k++){const z=lerp(A.z,B.z,k/12);P.push([coastW(z)+99,z])}}link(id(i,j),id(i,j+1),i>10?'id':avx[i]||'st',P)}}
  const nd=(x,z)=>{nodes.push({x,z,i:-1,j:-1,e:[]});return nodes.length-1},p=k=>[nodes[k].x,nodes[k].z];
  const a=id(5,0),b=id(3,0),c=id(9,0),M=nd(62,-706);
  link(a,M,'hl',cr([p(a),[p(a)[0]-4,-440],[-128,-492],[-86,-545],[8,-552],[78,-588],[96,-650],p(M)]),{nm:'Hollow Crest Rd'});link(M,b,'hl',cr([p(M),[4,-742],[-88,-748],[-168,-706],[-252,-694],[-338,-652],[-352,-572],[-316,-500],[p(b)[0]-2,-440],p(b)]),{nm:'Hollow Crest Rd'});link(M,c,'hl',cr([p(M),[126,-742],[214,-734],[282,-676],[290,-600],[352,-536],[p(c)[0]+16,-460],[p(c)[0]+1,-425],p(c)]),{nm:'Quarry Pass'});
  const br=id(5,9),I0=nd(-104,792),I1=nd(-182,866),I2=nd(-46,876);link(br,I0,'br',null,{nm:'Lantern Bridge'});link(I0,I1,'hl',cr([p(I0),[-140,806],[-172,834],p(I1)]));link(I1,I2,'hl',cr([p(I1),[-176,912],[-120,934],[-66,918],p(I2)]));link(I2,I0,'hl',cr([p(I2),[-44,836],[-68,806],p(I0)]));
  for(const n of nodes)n.e.sort((p,q)=>dirA(p)-dirA(q));
  function dirA(h){const t=tan(h,0);return Math.atan2(t[1],t[0])}
  function tan(h,s){const o=at(h,s);return[o.dx,o.dz]}
  const faces=[];for(const e of edges)for(const h of e.h){const L=h.d?nodes[e.a]:nodes[e.b],k=L.e.indexOf(h.tw);h.nx=L.e[(k-1+L.e.length)%L.e.length];h.to=L}
  for(const e of edges)for(const h of e.h)if(!h.f){const f={h:[],id:faces.length};let q=h;while(!q.f){q.f=f;f.h.push(q);q=q.nx}let A=0;for(const q of f.h){const E=q.e;for(let i=0;i<E.n;i++){const k=q.d?E.n-i:i,m=q.d?k-1:k+1;A+=E.X[k]*E.Z[m]-E.X[m]*E.Z[k]}}f.A=A/2;f.outer=f.A<0;f.wild=f.h.some(q=>q.e.C.sw===0);faces.push(f)}
  if(faces.filter(f=>f.outer).length!==1){for(const f of faces)f.outer=!f.outer}
  const west=x=>x<-520;
  for(const f of faces)for(const h of f.h){h.sw=h.e.C.sw;if(f.outer&&h.sw){const m=at(h,h.e.L/2);h.sw=west(m.x)?8:m.z>420?5:3.2}}
  for(const f of faces)for(const h of f.h){const g=h.nx,n=h.to,o1=at(h,h.e.L),o2=at(g,0),d1=[o1.dx,o1.dz],d2=[o2.dx,o2.dz],r1=[-d1[1],d1[0]],r2=[-d2[1],d2[0]],w1=h.e.C.hw,w2=g.e.C.hw,cs=d1[0]*d2[0]+d1[1]*d2[1],sn=d1[0]*d2[1]-d1[1]*d2[0],ph=Math.atan2(sn,cs);
    const X=(a,b)=>{const p1=[n.x+r1[0]*a,n.z+r1[1]*a],p2=[n.x+r2[0]*b,n.z+r2[1]*b],t=((p2[0]-p1[0])*d2[1]-(p2[1]-p1[1])*d2[0])/sn;return[p1[0]+d1[0]*t,p1[1]+d1[1]*t]};
    const c=h.c={ph};let A,B,arc=[],inn=[];
    if(Math.abs(ph)<.14){const k=Math.abs(w1-w2)>.3?3.5:.4;A=[n.x+r1[0]*w1-d1[0]*k,n.z+r1[1]*w1-d1[1]*k];B=[n.x+r2[0]*w2+d2[0]*k,n.z+r2[1]*w2+d2[1]*k];arc=[A,B];inn=[[A[0]+r1[0]*h.sw,A[1]+r1[1]*h.sw],[B[0]+r2[0]*g.sw,B[1]+r2[1]*g.sw]];c.ta=c.tb=k;c.ea=c.eb=0}
    else{const x=X(w1,w2),rt=ph>0,big=h.e.C.sw===0||g.e.C.sw===0;const r=rt?(big?9:Math.min(8.5,6+Math.max(w1,w2)*.12)):13,t=r*Math.tan(Math.abs(ph)/2);A=[x[0]-d1[0]*t,x[1]-d1[1]*t];B=[x[0]+d2[0]*t,x[1]+d2[1]*t];const s=rt?1:-1,cx=A[0]+r1[0]*r*s,cz=A[1]+r1[1]*r*s,a0=Math.atan2(A[1]-cz,A[0]-cx),N=Math.max(3,Math.ceil(Math.abs(ph)/.2));
      for(let i=0;i<=N;i++){const q=a0+ph*i/N;arc.push([cx+Math.cos(q)*r,cz+Math.sin(q)*r])}
      const y=X(w1+h.sw,w2+g.sw),da=(x[0]-y[0])*d1[0]+(x[1]-y[1])*d1[1],db=(y[0]-x[0])*d2[0]+(y[1]-x[1])*d2[1];c.ta=w1*0+((n.x-A[0])*d1[0]+(n.z-A[1])*d1[1]);c.tb=(B[0]-n.x)*d2[0]+(B[1]-n.z)*d2[1];
      if(rt){c.ea=Math.max(0,da-t);c.eb=Math.max(0,db-t);inn=arc.map(()=>y)}else{c.ea=c.eb=0;inn=arc.map((p,i)=>{const q=a0+ph*i/N,w=lerp(h.sw,g.sw,i/N);return[cx+Math.cos(q)*(r+w),cz+Math.sin(q)*(r+w)]})}}
    c.arc=arc;c.inn=inn;h.t1=c.ta;g.t0=c.tb;h.e1=c.ea;g.e0=c.eb}
  for(const e of edges){const h=e.h[0],k=e.h[1];e.m0=Math.max(h.t0,k.t1)+.05;e.m1=Math.max(h.t1,k.t0)+.05}
  for(const n of nodes){n.sig=n.e.length>=3&&n.e.filter(h=>h.e.c==='av'||h.e.c==='bl').length>=2&&!n.e.some(h=>h.e.C.sw===0);n.city=n.e.every(h=>h.e.C.sw>0)}
  return{nodes,edges,faces,NX,NZ,id}}
export function at(h,s,o={}){const e=h.e||h,d=h.e?h.d:0,q=cl((d?e.L-s:s)/e.L,0,1)*e.n,i=Math.min(e.n-1,q|0),f=q-i,X=e.X,Z=e.Z;const x=X[i]+(X[i+1]-X[i])*f,z=Z[i]+(Z[i+1]-Z[i])*f;const T=k=>{const a=Math.max(0,k-1),b=Math.min(e.n,k+1),u=X[b]-X[a],v=Z[b]-Z[a],l=hyp(u,v);return[u/l,v/l]},t0=T(i),t1=T(i+1);let dx=t0[0]+(t1[0]-t0[0])*f,dz=t0[1]+(t1[1]-t0[1])*f;const l=hyp(dx,dz);dx/=l;dz/=l;if(d){dx=-dx;dz=-dz}o.x=x;o.z=z;o.dx=dx;o.dz=dz;return o}
export const HR=4,HO=-1300,HN=651;
export function makeHeights(L,sites=[]){
  const H=new Float32Array(HN*HN),rd=new Float32Array(HN*HN).fill(1e9),ry=new Float32Array(HN*HN);
  for(let j=0;j<HN;j++)for(let i=0;i<HN;i++)H[j*HN+i]=T0(HO+i*HR,HO+j*HR);
  for(const e of L.edges){if(e.c!=='hl')continue;const n=Math.ceil(e.L/3),y=[];for(let i=0;i<=n;i++){const p=at(e,e.L*i/n);y.push(T0(p.x,p.z))}const fix=[0,n].map(i=>y[i]);let a=y.slice();for(let k=0;k<60;k++){const b=a.slice();for(let i=1;i<n;i++)b[i]=(a[i-1]+a[i]*2+a[i+1])/4;b[0]=fix[0];b[n]=fix[1];a=b}for(let k=0;k<40;k++){for(let i=1;i<=n;i++)a[i]=cl(a[i],a[i-1]-.36,a[i-1]+.36);a[n]=fix[1];for(let i=n-1;i>=0;i--)a[i]=cl(a[i],a[i+1]-.36,a[i+1]+.36);a[0]=fix[0]}
    e.Y=a;for(let i=0;i<=n;i++){const p=at(e,e.L*i/n),r=8,ci=Math.round((p.x-HO)/HR),cj=Math.round((p.z-HO)/HR);for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){const I=ci+u,J=cj+v;if(I<0||J<0||I>=HN||J>=HN)continue;const d=hyp(HO+I*HR-p.x,HO+J*HR-p.z),k=J*HN+I;if(d<rd[k]){rd[k]=d;ry[k]=a[i]}}}}
  for(let k=0;k<HN*HN;k++)if(rd[k]<34)H[k]=lerp(ry[k],H[k],sm(9.5,32,rd[k]));
  for(const s of sites){const y=s.e.Y[Math.round(s.s/s.e.L*(s.e.Y.length-1))]+.25,ci=Math.round((s.x-HO)/HR),cj=Math.round((s.z-HO)/HR);for(let v=-13;v<=13;v++)for(let u=-13;u<=13;u++){const k=(cj+v)*HN+ci+u,d=hyp(HO+(ci+u)*HR-s.x,HO+(cj+v)*HR-s.z);if(rd[k]<9.5)continue;const w=1-sm(20,44,d);H[k]=lerp(H[k],y,w*sm(9.5,16,rd[k]))}}
  const g=(x,z)=>{const u=(x-HO)/HR,v=(z-HO)/HR;let i=Math.round(u),j=Math.round(v);if(i<1||j<1||i>HN-2||j>HN-2){i=cl(i,1,HN-2);j=cl(j,1,HN-2)}const a=cl(u-i,-.5,.5),b=cl(v-j,-.5,.5),x0=.5*(.5-a)**2,x1=.75-a*a,x2=.5*(.5+a)**2,y0=.5*(.5-b)**2,y1=.75-b*b,y2=.5*(.5+b)**2,k=j*HN+i;return y0*(x0*H[k-HN-1]+x1*H[k-HN]+x2*H[k-HN+1])+y1*(x0*H[k-1]+x1*H[k]+x2*H[k+1])+y2*(x0*H[k+HN-1]+x1*H[k+HN]+x2*H[k+HN+1])};
  return{H,rd,g}}
export const area=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
export const inPoly=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
export const clip=(P,px,pz,nx,nz)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=(a[0]-px)*nx+(a[1]-pz)*nz,db=(b[0]-px)*nx+(b[1]-pz)*nz;if(da>=0)o.push(a);if(da*db<0){const t=da/(da-db),q=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];if(a.k!==undefined)q.k=da>=0?undefined:a.k;o.push(q)}}return o};
export const clean=(P,e=.05)=>{let o=P.filter((p,i)=>{const q=P[(i+P.length-1)%P.length];return hyp(p[0]-q[0],p[1]-q[1])>e});for(let k=0;k<3;k++)o=o.filter((p,i)=>{const a=o[(i+o.length-1)%o.length],b=o[(i+1)%o.length],l=hyp(b[0]-a[0],b[1]-a[1])||1;return Math.abs((p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]))/l>.12});return o};
