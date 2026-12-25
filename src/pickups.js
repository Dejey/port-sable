import * as THREE from 'three';
import {ground} from './world.js';
import {drawItem} from './props.js';
import {cam} from './gfx.js';
import {WP} from './weapons.js';
import {g,on,emit,hyp,rnd,chance,pick} from './g.js';
export const picks=[];const mm=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),S=new THREE.Vector3(1,1,1),p=new THREE.Vector3();
export function drop(k,x,z,o={}){const it={k,x,z,y:o.y??ground(x,z,(o.y0??1e4)),n:o.n??0,t:0,T:o.T??90,cb:o.cb,r:o.r??1.15,tag:o.tag,perm:o.perm||0,ph:Math.random()*6};picks.push(it);return it}
export function clearPicks(tag){for(let i=picks.length-1;i>=0;i--)if(!tag||picks[i].tag===tag)picks.splice(i,1)}
export function initPickups(){on('drop',e=>{const y=e.y+.6;if(WP[e.k]&&!WP[e.k].mel)drop(e.k,e.x+rnd(-.5,.5),e.z+rnd(-.5,.5),{y0:y,n:WP[e.k].thr?1:Math.ceil((WP[e.k].mag||1)*rnd(.5,1.1))});if(chance(.7))drop('cash',e.x+rnd(-.7,.7),e.z+rnd(-.7,.7),{y0:y,n:e.h&&e.h.cop?rnd(20,60)|0:rnd(40,160)|0})});
  on('die',e=>{const h=e.h;if(!h.ped||h.car||!chance(.6))return;const a=h.a.pos;setTimeout(()=>{if(!h.gone)drop('cash',a.x+rnd(-.5,.5),a.z+rnd(-.5,.5),{y0:a.y+.6,n:rnd(6,78)|0})},900)});
  on('items',()=>{for(const i of picks){const d=hyp(i.x-cam.position.x,i.z-cam.position.z);if(d>60)continue;q.setFromAxisAngle(Y,i.ph+g.t*1.1);const w=WP[i.k];p.set(i.x,i.y+(w?.42:.34)+Math.sin(g.t*2.2+i.ph)*.04,i.z);S.setScalar(i.k==='cash'?1.5:1.12);mm.compose(p,q,S);drawItem(i.k==='armor'?'vest':i.k,mm,d)}})}
export function take(i){const P=g.pl,k=i.k;if(i.cb){if(i.cb(i)===false)return false;return true}if(k==='cash'){P.money+=i.n;emit('money',{n:i.n,why:'pick'})}else if(k==='medkit'){if(P.hp>=P.max)return false;P.hp=Math.min(P.max,P.hp+60);emit('heal',{})}else if(k==='vest'){if(P.arm>=100)return false;P.arm=100;emit('armor',{})}else if(WP[k]){const nw=!P.own[k];P.give(k,Math.max(1,i.n));if(nw&&P.w==='fist'&&!P.car)P.equip(k);emit('gotgun',{k,n:i.n,nw})}emit('pick',i);return true}
export function tickPickups(dt){const P=g.pl;for(let i=picks.length-1;i>=0;i--){const it=picks[i];it.t+=dt;if(!it.perm&&it.t>it.T){picks.splice(i,1);continue}if(P.dead||P.car||P.a.rag||it.t<.35)continue;if(Math.abs(P.y-it.y)<1.6&&hyp(P.a.pos.x-it.x,P.a.pos.z-it.z)<it.r&&take(it))picks.splice(picks.indexOf(it),1)}}
void pick;
