import * as THREE from 'three';
import {initGfx,resize,setQ,frame,Q,U,V3,cam,R,DEF,size,pre,mover,TA} from './gfx.js';
import {initSky,setSky,env} from './sky.js';
import {loadPeople,actors,drawPeople,manPass} from './people.js';
import {loadCars,carG,drawCars,carPass} from './cargfx.js';
import {loadItems,beginItems,endItems} from './props.js';
import {buildWorld,worldTick,C,ground as groundAt,prePass} from './world.js';
import {g,emit,on,runTimers,hyp,cl} from './g.js';
import {initInput,poll,endFrame,M,K,inp} from './input.js';
import {Player,C_} from './player.js';
import {humans} from './human.js';
import {stepCars,Car,seat} from './cars.js';
import {stepRags} from './rag.js';
import {initFx,tickFx,setLights} from './fx.js';
import {tickWeapons} from './weapons.js';
import {initBlobs,tickBlobs} from './blob.js';
import {initTraffic,tickTraffic,fill,T} from './traffic.js';
import {initNpc,tickNpc,fillPeds,peds,N} from './npc.js';
import {tickClock,clk,weather,setTime} from './clock.js';
import {initRain,tickRain} from './rain.js';
import {Foe,foes,tickFoes,PO} from './foe.js';
import {Pilot} from './pilot.js';
import {H,initPolice,tickPolice,setHeat,clearHeat,resetPolice} from './police.js';
import {picks,drop,initPickups,tickPickups} from './pickups.js';
import {look} from './looks.js';
import {initAuto,begin,end,tickAuto,A} from './auto.js';
import {initUI,openMenu,onLock,tickUI,ui} from './ui.js';
import {initHud,tickHud,respawn} from './hud.js';
import {initDebris,tickDebris,deb,clearDebris,counts} from './debris.js';
import {initWreck,tickWreck,wrk,repair} from './wreck.js';
import {initReact,tickReact,leave,settle,drift} from './react.js';
import {initSmash,tickSmash,restoreAll,broken,busG,lamps} from './smash.js';
import {initRip,tickRip,rips,undo} from './rip.js';
import {initPanes,tickPanes,windows,smashWin,breach,at,rows} from './panes.js';
import {MP,openMap,blip,paint} from './map.js';
import {LD} from './load.js';
const cv=document.getElementById('c'),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(52,1,.1,4200);
const fr=new THREE.Frustum(),pm=new THREE.Matrix4(),sp=new THREE.Sphere();
export const mods=[];
export async function boot(prog=async()=>{}){
  await prog(.02,'Starting the engine');initGfx(cv,scene,camera);initAuto();addEventListener('resize',()=>resize(innerWidth,innerHeight));initSky();
  LD.on=b=>prog(.05+.6*Math.min(1,b/LD.tot),'Loading the city, '+Math.round(b/1e6)+' MB',1);await prog(.05,'Loading the city');await Promise.all([loadPeople(),loadCars(),loadItems()]);LD.on=null;await buildWorld(async(p,n)=>prog(.65+p*.2,n));initFx();initDebris();initWreck();initReact();initSmash();initRip();initPanes();initBlobs();initTraffic();pre.push(prePass,carPass,manPass);
  const y=C.spots.yardGate;g.pl=new Player(look.teo(),y.x-14,y.z+2.4,-Math.PI/2);g.night=0;env.h=16.6;cam.position.set(y.x,8,y.z);cam.updateMatrixWorld();initNpc();mods.push(tickSmash,tickRip,tickPanes,tickDebris,tickWreck,tickReact,tickClock,tickNpc,tickFoes,tickPolice,tickPickups,tickRain);initRain();initPolice();initPickups();fill();fillPeds(true);await prog(.86,'Waking the city');for(let i=0;i<3;i++)sim(1/60);await R.compileAsync(scene,cam);await prog(.95,'Almost there');draw(1/60);g.play=true}
let fc=0;
export function sim(dt){
  g.dt=dt;g.t+=dt;fc++;runTimers();const P=g.pl;P.control(dt);tickTraffic(dt);stepCars(dt);stepRags(dt);for(const h of[...humans])if(!h.gone&&h.tick)h.tick(dt);for(const m of mods)m(dt);P.camera(dt);
  const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);
  for(const c of g.cars){const G=c.g;G.dist=hyp(c.p.x-cx,c.p.y-cy,c.p.z-cz);sp.center.copy(c.p);sp.radius=c.r+1;G.vis=G.dist<24||G.dist<330&&fr.intersectsSphere(sp)}
  for(const h of humans){const a=h.a,p=a.pos;a.dist=h.pl?0:hyp(p.x-cx,p.y+1-cy,p.z-cz);if(!h.pl){sp.center.set(p.x,p.y+1,p.z);sp.radius=1.3;a.vis=a.dist<13||a.dist<190&&fr.intersectsSphere(sp)}}
  for(const c of g.cars){const G=c.g;for(let i=0;i<c.seat.length;i++){const a=c.seat[i];if(!a||a.h)continue;a.dist=G.dist;a.vis=G.vis&&G.dist<85;if(a.vis)seat(a,c,i,dt);else a.pos.copy(c.p)}}
  for(const a of actors)if(a.vis||a.h)a.update(dt)
  beginItems();tickWeapons(dt);emit('items');endItems();tickFx(dt);setLights()}
const yq=new THREE.Quaternion(),yr=new THREE.Quaternion(),UY=V3(0,1,0),dp=V3();
function doorMv(c){const w=c.dw||(c.dw=[{v:0},{v:0}]),h=c.m.hinge[0],hx=Math.abs(h[0]),H=c.m.H/2;for(let k=0;k<2;k++){const d=c.dt[k];if(d>.004||w[k].v>.004){const s=k?-1:1;c.loc(s*hx,0,h[2],dp);yr.setFromAxisAngle(UY,-s*d*1.12);yq.copy(c.q).multiply(yr);mover(w[k],dp,yq,0,H,-.56,.17,H+.05,.68,c.g.dist-6)}w[k].v=d}}
export function draw(dt){U.uTime.value=g.t;for(const h of humans){const a=h.a;if(!h.pl&&(!a.vis||a.dist>60))continue;const y=a.yaw/2;yq.set(0,Math.sin(y),0,Math.cos(y));mover(a,a.pos,yq,0,.99,0,.62,.96,.62,h.pl?-1:a.dist)}for(const c of carG){c.sync();if(c.vis&&c.dist<260){const m=c.m;mover(c,c.pos,c.quat,0,m.H/2+.06,0,m.W/2+.16,m.H/2+.02,m.L/2+.12,c.dist)}}for(const c of g.cars)if(!c.gone&&c.dt&&!c.bike&&c.g.dist<45&&c.m.hinge)doorMv(c);drawCars();tickBlobs();drawPeople();worldTick(g.t);setSky(dt);scene.updateMatrixWorld();frame(dt,env.exp)}
let last=0,rT=0,sT=0,mT=0;const HI=[];
export function loop(now){requestAnimationFrame(loop);const lazy=g.pause&&ui.open&&now-ui.mv>5000;if(lazy&&now-mT<125)return;mT=now;const iv=now-last;last=now;if(!g.play||g.hold)return;const raw=cl(iv/1000,.001,.08);HI.push(raw);if(HI.length>6)HI.shift();let dt=HI.reduce((a,b)=>a+b,0)/HI.length;rT+=raw;dt=cl(dt+cl((rT-sT-dt)*.1,-dt*.25,dt*.25),.001,.08);sT+=dt;
  const t=performance.now();poll();if(!g.pause){const n=dt>.037?2:1;for(let i=0;i<n;i++){sim(dt/n*g.slow);if(i<n-1)endFrame()}}begin();draw(dt);end();endFrame();if(!lazy)tickAuto(now,performance.now()-t,iv);tickUI(now);tickHud(raw)}
export const start=()=>{initUI();initHud(ui.root);initInput(cv,onLock);openMenu();requestAnimationFrame(loop)};
window.__ps={windows,smashWin,breach,wallAt:at,rows,rips,undo,restoreAll,broken,busG,lamps,leave,settle,drift,deb,clearDebris,counts,wrk,repair,tickHud,respawn,MP,openMap,blip,paint,Foe,foes,PO,Pilot,H,setHeat,clearHeat,resetPolice,picks,drop,clk,weather,setTime,peds,N,A,TA,g,Q,U,env,get C(){return C},C_,get cam(){return cam},get R(){return R},M,K,inp,humans,actors,carG,T,THREE,V3,Car,look,setQ:o=>setQ(o,innerWidth,innerHeight),sim,draw,DEF,size,on,emit,
  run(s,dt=1/60){for(let t=0;t<s;t+=dt){sim(dt);endFrame()}draw(dt);return g.t},
  bad:()=>R.info.programs.filter(p=>p.diagnostics&&!p.diagnostics.runnable).map(p=>(p.diagnostics.fragmentShader.log+p.diagnostics.vertexShader.log).slice(0,300)),
  low:()=>setQ({msaa:0,sh:1024,taps:4,ao:0,ssr:0,bloom:1,mblur:0,env:8,dist:.55,scale:1},innerWidth,innerHeight),full:()=>setQ({msaa:0,sh:2048,taps:8,ao:1,ssr:1,bloom:1,mblur:1,env:2,dist:1,scale:1},innerWidth,innerHeight),
  tp:(x,z,yaw=0)=>{const P=g.pl;if(P.car)P.out();P.a.pos.set(x,groundAt(x,z),z);P.a.yaw=yaw;P.gr=true;C_.yaw=yaw;C_.vy=null},cars:()=>g.cars.length};
