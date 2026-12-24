import assert from 'node:assert/strict';
import {createBenGait208,stepBenGait208,plantBenFoot208} from '../ben-gait208.js';
import {benReferenceTiming233} from '../ben-reference233.js';
const dt=1/120,scale=1.075;
for(const speed of [.8,1.7,2.7,6.0,9,13.36875]){
 const s=createBenGait208(),running=speed>4,input={speed,localZ:speed,running,scale},samples=[],world={x:0,z:0,yaw:.0};
 for(let i=0;i<240;i++)stepBenGait208(s,dt,input);
 let last=s.phase,cycles=0,nContact=0,plantExact=0,released=0;
 for(let i=0;i<480;i++){
  world.z+=speed*dt;const p=stepBenGait208(s,dt,input);
  if(p.phase<last)cycles++;last=p.phase;assert(p.g.step*p.g.stance<=s.reachLimit+1e-5);assert(p.feet.every(f=>Number.isFinite(f.arm)&&Number.isFinite(f.elbow)&&f.lift>=0&&(!f.contact||f.lift===0)&&Math.hypot(f.x,f.z)<.47));
  nContact+=p.feet.some(f=>f.contact)?1:0;
  for(let j=0;j<2;j++){const hip=(j?1:-1)*.19,f=plantBenFoot208(s,j,{...p.feet[j],x:p.feet[j].x+(j?1:-1)*.044},world,hip,scale);
   if(f.released)released++;
   if(f.planted){assert(Math.hypot(world.x+scale*(hip+f.x)-f.anchor.x,world.z+scale*f.z-f.anchor.z)<1e-6);plantExact++;}
  }
  samples.push(p.feet[0].arm);
 }
 const cadence=s.cadence,spread=Math.max(...samples)-Math.min(...samples);
 assert(cadence>.6&&cadence<2.2);assert(plantExact>10);assert(released<12);assert(spread>.20);
 if(speed===2.7)assert(nContact===480,'walking must retain continuous ground support');
 if(speed===13.36875)assert(cadence>1.9&&cadence<2.1&&nContact<200,'readable suspended sprint');
 console.log({speed,cadence:+cadence.toFixed(3),stance:+s.g.stance.toFixed(3),plantExact,released,armSwing:+spread.toFixed(3),groundedDrawFrames:nContact});
}
console.log('PASS distance-consistent actual stance lengths; source walk/run, bounded arms, stable support; no root motion');
