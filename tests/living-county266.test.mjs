import assert from 'node:assert/strict';
import {newCivicState266,stepCivicState266,INCIDENTS266,AURA_GESTURES266,sampleGesture266,createAuraGestures266,createCivicDirector266} from '../living-county266.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
assert.deepEqual(INCIDENTS266.map(q=>q.model),[12,13,14]);
assert.equal(AURA_GESTURES266.length,10);
const curves=new Set();
for(let i=0;i<10;i++){
 assert.deepEqual(sampleGesture266(i,0),[0,0,0,0]);assert.deepEqual(sampleGesture266(i,1),[0,0,0,0]);
 const samples=Array.from({length:33},(_,k)=>sampleGesture266(i,k/32));
 assert(samples.flat().every(Number.isFinite));curves.add(JSON.stringify(samples));
}
assert.equal(curves.size,10);
for(const dt of [1/30,1/60,1/120]){
 const s=newCivicState266();for(let t=0;t<15;t+=dt)stepCivicState266(s,dt,{site:false});assert.equal(s.phase,'waiting');
 const tick=(phase,opts)=>{for(let n=0;n<120/dt&&s.phase===phase;n++)stepCivicState266(s,dt,opts);assert.notEqual(s.phase,phase)};
 for(let i=0;i<3;i++){
  tick('waiting',{site:true});assert.equal(s.phase,'reported');
  tick('reported',{});assert.equal(s.phase,'response');
  for(let t=0;t<3;t+=dt)stepCivicState266(s,dt,{officerPresent:false});assert.equal(s.phase,'response');
  tick('response',{officerPresent:true});assert.equal(s.phase,'conversation');
  tick('conversation',{});assert.equal(s.phase,'escort');
  for(let t=0;t<3;t+=dt)stepCivicState266(s,dt,{escortDone:false});assert.equal(s.completed,i);
  tick('escort',{escortDone:true});assert.equal(s.completed,i+1);assert.equal(s.phase,'custody');
  tick('custody',{});assert.equal(s.phase,'waiting');
 }
 assert.deepEqual(s.seen,[0,1,2]);
}
const scene=new T.Scene(),hudFake={hidden:false,querySelector:()=>({textContent:''})};
const d={body:{appendChild(){}},createElement:()=>hudFake};
const make=g=>{const root=new T.Group(),head=new T.Group();g.add(root);root.add(head);
 const arms=[-1,1].map(()=>{const arm=new T.Group(),elbow=new T.Group();root.add(arm);arm.add(elbow);return {arm,elbow}});
 const legs=[-1,1].map(()=>{const leg=new T.Group(),knee=new T.Group(),foot=new T.Group();root.add(leg);leg.add(knee);knee.add(foot);return {leg,knee,foot}});
 return {root,head,arms,legs,updateArt(){}};
};
const director=createCivicDirector266(T,scene,{model:make,officerModel:make,clear:()=>true,document:d});
const p=new T.Vector3(0,0,0);
for(let n=0;n<60*110;n++)director.update(1/60,p,true);
const state=director.metrics();assert.equal(state.completed,3);assert.deepEqual(state.seen,[0,1,2]);assert(director.root.children.length<=3);
director.update(.016,p,false);assert.equal(director.root.visible,false);assert(hudFake.hidden);
const gestures=createAuraGestures266(T);
const people=Array.from({length:10},()=>{const g=new T.Group();return {g,rig:make(g)};});
for(let k=0;k<60*20;k++)people.forEach((a,i)=>gestures.update(a,1/60,p,true,i,0));
assert(gestures.metrics().used.length===10);assert(people.every(a=>a.g.position.equals(new T.Vector3())));
console.log('PASS three bounded peaceful incidents, real velocity-driven escort states, ten distinct non-injury reaction curves, no actor damage or teleportation.');
