import {env} from './sky.js';
import {U} from './gfx.js';
import {g,emit,rnd,pick,cl} from './g.js';
const W={clear:{cloud:.28,rain:0,fog:0},fair:{cloud:.46,rain:0,fog:.01},haze:{cloud:.38,rain:0,fog:.07},over:{cloud:.80,rain:0,fog:.03},drizzle:{cloud:.90,rain:.35,fog:.06},rain:{cloud:.98,rain:.95,fog:.07},storm:{cloud:1,rain:1,fog:.09}};
const NX={clear:['fair','fair','clear','haze'],fair:['clear','over','haze','clear'],haze:['clear','fair'],over:['drizzle','rain','fair','fair'],drizzle:['over','rain','fair'],rain:['drizzle','over','storm'],storm:['rain','over']};
export const clk={on:true,rate:1/120,day:1,w:'fair',next:300,T:W.fair,lock:0,bolt:0,bT:9};
export function weather(k,now){clk.w=k;clk.T=W[k];clk.next=rnd(220,520);if(now){env.cloud=clk.T.cloud;env.fog=clk.T.fog;env.rain=clk.T.rain;env.wet=clk.T.rain?1:0}}
export function setTime(h){env.h=(h%24+24)%24}
export const hm=()=>{const h=env.h|0,m=((env.h-h)*60)|0;return[h,m]};
export const clockText=()=>{const[h,m]=hm();return((h+11)%12+1)+':'+(m<10?'0':'')+m+(h<12?' AM':' PM')};
export function tickClock(dt){
  if(clk.on&&!clk.lock){env.h+=dt*clk.rate;if(env.h>=24){env.h-=24;clk.day++;emit('day',clk.day)}clk.next-=dt;if(clk.next<0)weather(pick(NX[clk.w]))}
  const T=clk.T,k=1-Math.exp(-dt/14);env.cloud+=(T.cloud-env.cloud)*k;env.fog+=(T.fog-env.fog)*k;const r=env.cloud>.72?T.rain*cl((env.cloud-.72)*8,0,1):0;env.rain+=(r-env.rain)*(1-Math.exp(-dt/7));if(env.rain<.012&&!r)env.rain=0;
  env.wet=cl(env.wet+(env.rain>.08?dt*.03*env.rain:-dt*.0055),0,1);
  g.rain=env.rain;g.wet=env.wet;g.night=U.uNight.value>.5;
  if(clk.w==='storm'&&env.rain>.7){clk.bT-=dt;if(clk.bT<0){clk.bT=rnd(7,24);clk.bolt=1;emit('thunder',{d:rnd(.6,4)})}}if(clk.bolt>0){clk.bolt-=dt*3.2;if(clk.bolt<0)clk.bolt=0}
  U.uBolt.value=clk.bolt>0?(clk.bolt>.82||clk.bolt<.6&&clk.bolt>.42?1:.25)*clk.bolt:0}
