import assert from 'node:assert/strict';
import {performances,createPerformance,stepPerformance,sampleFoot,solveLeg,poseSecondary,plantedFoot} from '../motion-quality.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
import {buildReedV156,buildSueV155,updateAnnualGait} from '../annual-models.js';
globalThis.document={createElement:()=>({width:128,height:128,getContext(){return new Proxy({},{get:(o,k)=>o[k]||(()=>{})})}})};
for(const [name,clips] of Object.entries(performances)){
 assert.equal(clips.walks.length,5,name);assert.equal(clips.idles.length,5,name);assert.equal(clips.runs.length,5,name);assert.equal(new Set(clips.runs.map(q=>q.name)).size,5);
 assert.equal(new Set(clips.walks.map(q=>q.name)).size,5);assert.equal(new Set(clips.idles.map(q=>q.name)).size,5);
 const runSignatures=clips.runs.map(g=>JSON.stringify(Array.from({length:40},(_,j)=>sampleFoot(j/40,g))));assert.equal(new Set(runSignatures).size,5,name+' run curves differ');
 const signatures=clips.walks.map(g=>JSON.stringify(Array.from({length:40},(_,j)=>sampleFoot(j/40,g))));
 assert.equal(new Set(signatures).size,5,name+' walk curves differ');
 for(const g of [...clips.walks,...clips.runs]){
  const a=sampleFoot(0,g),b=sampleFoot(1,g);assert.deepEqual(a,b);assert(a.z*a.arm>0,name+' opposite arm and leg motion');
  for(const key of ['z','lift','arm','elbow']) assert(Math.abs(sampleFoot(g.stance-.00001,g)[key]-sampleFoot(g.stance+.00001,g)[key])<.002,name+' smooth toe-off');
  for(let i=0;i<100;i++){const f=sampleFoot(i/100,g);assert(Object.values(f).every(Number.isFinite));if(i/100<g.stance)assert.equal(f.lift,0);const q=solveLeg(f.z,.8-f.lift,.44,.38);assert(Number.isFinite(q.hip)&&Number.isFinite(q.knee));}
 }
 const s=createPerformance(name),seen=new Set();let step;
 for(let i=0;i<3600;i++){step=stepPerformance(s,1/60,2.3,true);seen.add(step.walkName);assert(Object.values(poseSecondary(step)).every(Number.isFinite))}
 if(name==='Ben'){assert.equal(seen.size,1,'Ben holds a consistent stride throughout continuous movement');for(let c=0;c<4;c++){for(let i=0;i<189;i++)stepPerformance(s,1/60,0,true);for(let i=0;i<70;i++)seen.add(stepPerformance(s,1/60,2.3,true).walkName);}}assert.equal(seen.size,5,name+' five available gait intentions');
 const runSeen=new Set();for(let i=0;i<1200;i++){let p=stepPerformance(s,1/60,6.8,true);if(p.run>.95)runSeen.add(p.runName);}if(name==='Ben'){assert.equal(runSeen.size,1,'Ben maintains one run during a continuous sprint');for(let c=0;c<4;c++){for(let i=0;i<189;i++)stepPerformance(s,1/60,0,true);for(let i=0;i<90;i++){const p=stepPerformance(s,1/60,6.8,true);if(p.run>.95)runSeen.add(p.runName);}}}assert.equal(runSeen.size,5,name+' five running profiles');
 const paused=s.phase;for(let i=0;i<120;i++)stepPerformance(s,1/60,0,true);assert.equal(s.phase,paused,name+' no foot creep when blocked');
 const idles=new Set(),values=new Set();for(let i=0;i<3600;i++){const p=stepPerformance(s,1/60,0,true);idles.add(p.idleName);if(s.idleTime>1&&s.idleTime<1.03)values.add(JSON.stringify(p.secondary))}
 assert.equal(idles.size,5);assert(values.size>=5);console.log(name,'five walk, five run, five idle gestures; counter-swing and stationary feet PASS');
}
const scene=new T.Scene();for(const actor of [buildReedV156(T,scene),buildSueV155(T,scene)]){const y=actor.walkRig.legs[0].position.y;for(let i=0;i<1800;i++){updateAnnualGait(T,actor,1/60,i<1200?2.1:0);scene.updateMatrixWorld(true);assert(Math.abs(actor.walkRig.legs[0].position.y-y)<.16);actor.g.traverse(o=>{assert(o.matrixWorld.elements.every(Number.isFinite));})}assert(actor.g.userData.walkAnimation&&actor.g.userData.idleAnimation);console.log(actor.name,'rig matrices finite, no pelvis drift PASS')}

// No actor translation: anchor the stance sample relative to the actual root.
const performance=createPerformance('Johnny');performance.motion=1;performance.run=0;performance.phase=.20;
const g=performance.clips.walks[0],first=sampleFoot(.20,g);const a=plantedFoot(performance,0,first,{x:0,z:0,yaw:0},-.103,1,true);
const moved=plantedFoot(performance,0,first,{x:0,z:.05,yaw:0},-.103,1,true);assert(Math.abs((moved.z+.05)-a.z)<.005);const turned=plantedFoot(performance,0,first,{x:0,z:.05,yaw:.1},-.103,1,true);assert(Math.abs(turned.x)<.17);
const released=plantedFoot(performance,0,first,{x:9,z:9,yaw:0},-.103,1,true);assert.equal(released.z,first.z);console.log('world planted contacts retain anchor and release after teleport PASS');

// Walk versus run follows explicit input but never plays in place when blocked.
for(const name of ['Ben','Johnny','Reed','Sue']){
 const s=createPerformance(name);let p;
 for(let i=0;i<120;i++)p=stepPerformance(s,1/60,3.2,true,{running:false});
 assert(p.motion>.99&&p.run<.001,name+' walk input remains walk');
 for(let i=0;i<120;i++)p=stepPerformance(s,1/60,3.2,true,{running:true});
 assert(p.run>.99,name+' run input selects running gait');
 const phase=p.phase;for(let i=0;i<120;i++)p=stepPerformance(s,1/60,0,true,{running:true});
 assert.equal(p.phase,phase);assert(p.motion<.001,name+' blocked actor stops moving');
 const signatures=performances[name].walks.concat(performances[name].runs).map(g=>JSON.stringify(Array.from({length:64},(_,i)=>sampleFoot(i/64,g))));
 assert.equal(new Set(signatures).size,10,name+' all ten performances have different joint traces');
}
console.log('Explicit input gait families, stationary phase, and forty independent traces PASS');
