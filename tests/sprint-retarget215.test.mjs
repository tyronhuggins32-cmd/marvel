import assert from 'node:assert/strict';
import {SPRINT_SOURCE215 as src} from '../sprint-reference215.js';
import {SPRINT_STYLES215,applySprintProfile215,referencePhase215} from '../sprint-retarget215.js';
import {createPerformance,stepPerformance,sampleFoot,poseSecondary,plantedFoot,solveLeg} from '../motion-quality.js';
import {createBenGait208,stepBenGait208,plantBenFoot208} from '../ben-gait208.js';
assert.equal(src.fps,60);assert(src.strides>=4&&src.period>.45&&src.period<.65&&src.stance>.24&&src.stance<.32);assert.equal(src.samples.length,33);assert.deepEqual(src.samples[0],src.samples[32]);
const signatures=[];
for(const role of Object.keys(SPRINT_STYLES215)){
 const state=createPerformance(role);
 let p;
 for(let i=0;i<180;i++)p=stepPerformance(state,1/60,2.2,true,{running:false});
 assert(p.g.refWeight<.05,role+' ordinary walking retains original profile');
 for(let i=0;i<180;i++)p=stepPerformance(state,1/60,role==='Sharon'?5.7:8.8,true,{running:true});
 assert(p.g.refWeight>.7,role+' strong reference contribution');assert(p.sprint>.8,role+' sprint envelope');
 assert.equal(sampleFoot(0,p.g).z,sampleFoot(1,p.g).z);
 for(let i=0;i<160;i++){
  const phase=i/160,f=sampleFoot(phase,p.g);
  assert(Object.values(f).every(Number.isFinite));
  if(phase<p.g.stance){assert.equal(f.lift,0);assert.equal(f.contact,1);}
  else assert(f.lift>=0);
  assert(Math.abs(f.z)<=p.g.step*p.g.stance+.001);
  const ik=solveLeg(f.z,.81-f.lift,.44,.38);assert(Number.isFinite(ik.hip)&&Number.isFinite(ik.knee));
 }
 for(const key of ['z','lift','arm','elbow','roll'])assert(Math.abs(sampleFoot(p.g.stance-.00001,p.g)[key]-sampleFoot(p.g.stance+.00001,p.g)[key])<.004,role+' swing transition '+key);
 signatures.push(JSON.stringify(Array.from({length:32},(_,i)=>sampleFoot(i/32,p.g))));
 const pose=poseSecondary(p);assert(Object.values(pose).every(Number.isFinite));
 for(let i=0;i<120;i++)p=stepPerformance(state,1/60,0,true,{running:true});assert(p.g.refWeight<.02);
 const phase=p.phase;for(let i=0;i<30;i++)p=stepPerformance(state,1/60,0,true,{running:true});assert.equal(p.phase,phase);
 console.log(role,'sprint reference, finite motion, distinct style and transitions PASS');
}
assert.equal(new Set(signatures).size,6);
const ben=createBenGait208();let v;for(let i=0;i<180;i++)v=stepBenGait208(ben,1/60,{speed:7.5,localZ:7.5,running:true,grounded:true,scale:1.5});assert(v.g.refWeight>.7&&ben.sprint>.9);
assert(v.feet.every(f=>Object.values(f).every(Number.isFinite)));
for(let i=0;i<180;i++)v=stepBenGait208(ben,1/60,{speed:3,localX:3,localZ:0,running:true});assert(v.g.refWeight<.05,'side movement retains prior pose');
for(let i=0;i<60;i++)v=stepBenGait208(ben,1/60,{speed:4,grounded:false,running:true});assert(v.g.refWeight<.01,'airborne unaffected');
console.log('Four source strides sampled, six style signatures, planted contact and Ben forward-only blend PASS');
