import assert from 'node:assert/strict';
import {WALK_SOURCE217 as source} from '../walk-reference217.js';
import {createPerformance,stepPerformance,sampleFoot,plantedFoot} from '../motion-quality.js';
for(const clip of Object.values(source)){
 assert(clip.period>.9&&clip.period<1.2);
 assert.equal(clip.samples.length,2);
 for(const leg of clip.samples){assert.equal(leg.length,33);assert.deepEqual(leg[0],leg[32]);assert(leg.every(row=>row.length===6&&row.every(Number.isFinite)));}
}
function settle(role,lateral=0,running=false,speed=2.35){
 const s=createPerformance(role);let p;
 for(let i=0;i<90;i++)p=stepPerformance(s,1/60,speed,true,{running,lateral});
 return [s,p];
}
for(const role of ['Johnny','Sharon']){
 let [s,p]=settle(role);
 assert(p.g.walkRef217>.6);assert.equal(p.g.strafe217,0);
 const f=Array.from({length:128},(_,i)=>sampleFoot(i/128,p.g,1,0));
 assert(f.every(q=>Object.values(q).every(Number.isFinite)));
 assert(f.some(q=>q.lift>.03));assert(f.some(q=>q.arm>.12));assert(f.some(q=>q.arm<-.12));
 assert(f.filter(q=>q.contact).every(q=>q.lift===0));
 let [,left]=settle(role,-1),[,right]=settle(role,1);
 assert(left.g.strafe217>.6&&right.g.strafe217>.6);
 const phase=Array.from({length:32},(_,i)=>i/32).sort((a,b)=>Math.abs(sampleFoot(b,left.g,1,0).x)-Math.abs(sampleFoot(a,left.g,1,0).x))[0];const a=sampleFoot(phase,left.g,1,0),b=sampleFoot(phase,right.g,1,1);
 assert(Math.abs(a.x+b.x)<1e-6,'mirrored lateral step');
 assert(Math.abs(a.x)>.005);
 const anchor=plantedFoot(s,0,{...a,contact:1}, {x:0,z:0,yaw:0},-.1,1,false);
 assert.equal(anchor.x,a.x);
 const [,run]=settle(role,1,true,role==='Johnny'?9:6);
 assert(run.g.walkRef217<.02,'sprint reference preserved');
 assert(run.g.refWeight>.5);
 console.log(role,'walk, mirrored lateral references, planted contacts and sprint handoff PASS');
}
for(const role of ['Reed','Sue','Ben','Civilian']){
 const [,p]=settle(role,1);assert.equal(p.g.walkRef217,undefined);
}
