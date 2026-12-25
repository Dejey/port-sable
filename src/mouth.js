const rnd=(a,b)=>a+Math.random()*(b-a),yes=p=>Math.random()<p,ri=(a,b)=>Math.floor(rnd(a,b+1));
const pk=L=>{let s=0;for(const x of L)s+=x[1];let r=Math.random()*s;for(const x of L)if((r-=x[1])<=0)return x[0];return L[0][0]};
const CO=[[0,.17],[1,.08],[2,.08],[3,.36],[4,.11],[-1,.20]],VO=[[5,.25],[6,.25],[7,.20],[8,.18],[9,.12]],HAB=[['gum',.14],['sing',.24],['call',.29],['calm',.33]];
const CA=[1,.85,.42,.34,.5],VA=[0,0,0,0,0,.40,.54,.52,.60,.80];
const IDLE=[['press',.24],['lick',.10],['part',.16],['smirk',.12],['purse',.10],['bite',.08],['sigh',.08],['mutter',.24]];
const win=(t,a,b,r)=>{const x=t<a?1-(a-t)/r:t>b?1-(t-b)/r:1;return x<=0?0:x>=1?1:x*x*(3-2*x)};
export const NM=18;
export class Mouth{
  constructor(){this.z=new Float32Array(NM);this.q=new Float32Array(NM);this.E=[];this.t=0;this.end=0;this.gap=rnd(.1,2);this.hab=pk(HAB);this.br=rnd(0,6.28);this.nod=0;this.nk=0;this.gt=rnd(0,4);this.gp=rnd(0,6);this.tk=null;this.brow=0}
  phrase(n,rate,am,jaw=0){let t=0,st=yes(.5);const E=[];for(let i=0;i<n;i++){const last=i===n-1,s=st||last&&yes(.6);st=!s&&yes(.78);const d=(s?1.26:.78)/rate*(last?1.45:1)*rnd(.85,1.2),c=pk(CO),v=pk(VO);let u=t;if(c>=0){const k=Math.min(.09,d*.4);E.push([c,t,t+k*(c?.8:1),CA[c]*Math.min(1,.55+am*.45),.05]);u=t+k*.8}const e=Math.min(.085,d*.42);E.push([v,u,t+d-e*.5,VA[v]*am*(s?1:.62),e]);if(jaw)E.push([16,u,t+d-e*.5,jaw*(s?1:.5)*(v===5||v===8?1:.5),e]);if(s)E.push([-2,u,u+.05,.5+.5*am,.14]);if(yes(.2))E.push([pk(CO.slice(0,5)),t+d*.85,t+d,.5,.05]);t+=d}if(yes(.3))E.push([11,t*.1,t*rnd(.3,.8),rnd(.15,.4),.25]);this.E=E;this.t=0;this.end=t+.08}
  ev(k){const E=[],p=(...a)=>E.push(a);let T=1;if(k==='press'){T=rnd(.35,.9);p(0,.1,T,rnd(.6,1),.18)}else if(k==='lick'){T=.55;p(2,.1,.4,.5,.12);p(5,.1,.35,.16,.12);p(0,.62,.8,.7,.1);T=.85}else if(k==='part'){T=rnd(1,2.6);p(5,.3,T-.2,rnd(.10,.2),.4)}else if(k==='smirk'){T=rnd(1.1,2.6);p(13,.3,T,rnd(.25,.55),.4);p(15,.3,T,.3,.4)}else if(k==='purse'){T=rnd(.6,1.3);p(9,.15,T,rnd(.4,.7),.22);p(12,.15,T,.2,.22)}else if(k==='bite'){T=rnd(.6,1.5);p(1,.15,T,rnd(.6,.9),.2)}else if(k==='sigh'){T=1.1;p(5,.12,.4,.22,.2);p(9,.5,.95,.6,.25);p(8,.5,.8,.3,.25);p(11,.1,.5,.25,.25)}else if(k==='hm'){T=.5;p(0,.05,.4,.9,.1);p(-2,.1,.25,1.6,.14)}else if(k==='mutter'){this.phrase(ri(2,6),rnd(4,5.4),rnd(.45,.65));return}this.E=E;this.t=0;this.end=T+.3}
  tick(dt,a){
    const z=this.z,q=this.q,tk=a.talk,ex=a.ex||0,mv=a.speed||0;q.fill(0);let nd=0;
    if(tk!==this.tk){if(!!tk!==!!this.tk||tk&&tk.k!==this.tk?.k){this.end=0;this.gap=tk?rnd(0,.12):rnd(.3,1.2);this.E=[]}this.tk=tk}
    if(tk&&tk.mouth){const m=tk.mouth();if(m[0]>0)q[m[0]-1]=m[1];this.E=[];this.end=0}
    else{this.t+=dt;if(this.t>=this.end){this.E=[];if((this.gap-=dt)<=0)this.next(tk,a,ex,mv)}
      for(const e of this.E){const w=win(this.t,e[1],e[2],e[4])*e[3];if(e[0]===-2)nd+=w;else if(w>q[e[0]])q[e[0]]=w}}
    this.br+=dt*(1.5+ex*5.6);const b=.5+.5*Math.sin(this.br),qt=1-Math.min(1,(q[0]+q[1]+q[5]+q[6]+q[7]+q[8]+q[9])*1.6);
    if(!a.shut&&qt>0){const o=(ex>.12?.05+.5*ex*(.35+.65*b):.035*b)*qt;q[5]=Math.max(q[5],o);if(ex>.35)q[16]=Math.max(q[16],(ex-.35)*.5*b*qt)}
    if(this.hab==='gum'&&!tk&&ex<.35&&!a.shut){this.gt-=dt;if(this.gt<-1.4){this.gt=rnd(4,11);this.gs=rnd(6.4,8.6)}if(this.gt>0){this.gp+=dt*(this.gs||7.5);const c=Math.sin(this.gp),k=Math.min(1,this.gt*2);q[16]=Math.max(q[16],(.04+.19*Math.max(0,c))*k);q[0]=Math.max(q[0],(.35+.35*Math.max(0,-c))*k);q[13]=Math.max(q[13],.12*(1+Math.sin(this.gp*.5))*k)}}
    const k=1-Math.exp(-dt*30),k2=1-Math.exp(-dt*9);for(let i=0;i<NM;i++)z[i]+=(q[i]-z[i])*(i<10||i===16?k:k2);this.nod+=(nd-this.nod)*(1-Math.exp(-dt*11))}
  next(tk,a,ex,mv){const md=a.mood||0;
    if(tk){const K=tk.k||'';if(K==='scream'){const T=rnd(.7,1.4);this.E=[[5,.05,T,.95,.09],[16,.05,T,.75,.1],[11,.05,T,.9,.12],[17,.1,T,.3,.15]];this.t=0;this.end=T+.12;this.gap=rnd(.1,.3)}else if(K==='gasp'){this.E=[[5,.04,.5,.55,.08],[8,.1,.5,.4,.1],[11,.03,.9,.8,.12]];this.t=0;this.end=1;this.gap=.1}
      else{const hot=K==='rant'||K==='fightme'||md>.55,sm=K==='excuse'||K==='hi'||K==='watch',pl=K==='plead'||md<-.7;this.phrase(sm?ri(2,4):hot?ri(3,9):ri(3,13),hot?rnd(5.2,6.6):pl?rnd(5,6.4):rnd(4.2,5.8),hot?1.22:pl?1.05:rnd(.8,1.02),hot?.32:0);if(hot)this.E.push([12,.05,this.end,.8,.2]);if(pl)this.E.push([11,.05,this.end,.9,.2]);this.gap=hot?rnd(.05,.3):yes(.74)?rnd(.10,.42):rnd(.5,1.2)}return}
    if(ex>.4||a.shut){this.gap=rnd(.5,1.5);return}const w=mv>.4,h=this.hab;
    if(w&&h==='call'){if(yes(.62)){this.phrase(ri(3,13),rnd(4.2,5.8),rnd(.75,1));this.gap=yes(.7)?rnd(.12,.5):rnd(1.4,3.8)}else{this.ev(yes(.55)?'hm':pk(IDLE));this.gap=rnd(.5,1.8)}return}
    if(w&&h==='sing'){this.phrase(ri(4,10),rnd(2.7,3.7),rnd(.6,.9));this.gap=yes(.7)?rnd(.25,.9):rnd(1.5,4);return}
    this.ev(pk(IDLE));this.gap=w?rnd(.8,3):rnd(2,7)}}
