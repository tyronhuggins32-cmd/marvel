import assert from 'node:assert/strict';
import {INCIDENTS269,createCivicDirector266,newCivicState266,stepCivicState266,TEAM268} from '../living-county266.js';
import {CRIMINAL_INCIDENTS269 as crimes} from '../county-crime-incidents269.js';
import {MUTANT_INCIDENTS269 as mutants} from '../county-mutant-incidents269.js';
import {newSupport269,stepSupport269,makeSupportPoints269,ACTIVITY269} from '../county-incident-support269.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
assert.equal(crimes.length,30);assert.equal(mutants.length,30);assert.equal(INCIDENTS269.length,60);
for(const key of ['id','title','report','resolved'])assert.equal(new Set(INCIDENTS269.map(q=>q[key])).size,60,key);
assert.equal(new Set(crimes.map(q=>q.model)).size,3);
assert.equal(new Set(crimes.map(q=>q.prop)).size>=12,true);
for(let kind=0;kind<6;kind++)assert.equal(mutants.filter(q=>q.kind===kind).length,5);
assert(INCIDENTS269.every((q,i)=>q.category===(i%2?'mutant':'criminal')&&q.sites.every(s=>[0,1,2,3,4].includes(s))&&ACTIVITY269[q.activity]));
assert.equal(new Set(INCIDENTS269.slice(1,12).filter(q=>q.category==='mutant').map(q=>q.kind)).size,6);
const state=newCivicState266();
for(let i=0;i<60;i++){
 const tick=(phase,opts)=>{for(let t=0;t<1200&&state.phase===phase;t++)stepCivicState266(state,.05,{incidentCount:60,witnessRequired:true,...opts});assert.notEqual(state.phase,phase);};
 assert.equal(state.index,i);tick('waiting',{site:true});tick('observed',{witnessReady:true});tick('reported',{});tick('response',{officerPresent:true});tick('conversation',{});tick('escort',{escortDone:true});tick('custody',{});
}
assert.equal(state.index,0);assert.equal(state.completed,60);assert.equal(state.reported,60);assert.equal(state.seen.length,60);
const site={x:5.35,z:0},points=makeSupportPoints269(site,crimes[0],()=>true);
const steps=(s,opt,seconds=3)=>{for(let t=0;t<seconds;t+=.05)stepSupport269(s,.05,{phase:'conversation',...opt});};
let a=newSupport269({activity:'recover'},points);
steps(a,{player:{...points[0],y:0},speed:0,officer:site});assert.equal(a.stage,1);
steps(a,{player:{x:site.x+1.7,z:site.z,y:0},speed:0,officer:site});assert(a.assisted);
a=newSupport269({activity:'verify'},points);for(const q of points){const player={x:q.x+2,z:q.z,y:0};steps(a,{player,view:{x:1,z:0},speed:0},2);assert(!a.assisted);steps(a,{player,view:{x:-1,z:0},speed:0},1.6);}assert(a.assisted);
a=newSupport269({activity:'clear'},points);for(const q of points)steps(a,{player:{...q,y:0},speed:0},.1);assert(a.assisted);
a=newSupport269({activity:'guide'},points);steps(a,{phase:'response',player:{x:3,z:0,y:0},subject:{x:5,z:0},speed:1});assert(!a.assisted);steps(a,{phase:'escort',player:{x:3,z:0,y:0},subject:{x:5,z:0},speed:1});assert(a.assisted);
a=newSupport269({activity:'reassure'},points);steps(a,{player:{x:3,z:0,y:0},witness:{x:5,z:0},speed:0,view:{x:1,z:0}},3);assert(a.assisted);
for(const activity of ['scan','observe']){a=newSupport269({activity},points);steps(a,{player:{x:0,z:0,y:0},subject:{x:4,z:0},speed:0,view:{x:1,z:0},role:'Reed'},3);assert(a.assisted);}
console.log('PASS 60 unique authored scenes and state cycles; seven optional assistance mechanics.');
// Whole director simulation with actual creature geometry and mock human skeletons.
const make=(g,id=0)=>{const root=new T.Group(),head=new T.Group();g.add(root);root.add(head);const arms=[-1,1].map(()=>{const arm=new T.Group(),elbow=new T.Group();root.add(arm);arm.add(elbow);return {arm,elbow}});const legs=[-1,1].map(()=>{const leg=new T.Group(),knee=new T.Group(),foot=new T.Group();root.add(leg);leg.add(knee);knee.add(foot);return {leg,knee,foot}});return {root,head,arms,legs,index:id,updateArt(){}};};
const fake=()=>({hidden:true,textContent:'',style:{}}),els=new Map(),hud={hidden:false,querySelector(k){if(!els.has(k))els.set(k,fake());return els.get(k)}};
const document={body:{appendChild(){}},createElement:()=>hud},memory=new Map(),storage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
const scene=new T.Scene(),witnesses=[[-5.35,-21],[5.35,-11],[-5.35,-2],[5.35,9],[-5.35,17]].map(([x,z],i)=>{const g=new T.Group();scene.add(g);g.position.set(x,0,z);return {g,rig:make(g),name:'Witness '+i};});
const opts={model:(g,id)=>make(g,id),officerModel:(g,id)=>make(g,id),clear:()=>true,witnesses:()=>witnesses,document,incidents:INCIDENTS269,storage};
const d=createCivicDirector266(T,scene,opts),player=new T.Vector3(0,0,0);
let previous=0;const visited=new Set();
for(let frame=0;frame<125000&&previous<60;frame++){
 d.update(.05,player,true,TEAM268[Math.floor(frame/50)%4]);
 const m=d.metrics();if(m.relay)assert.deepEqual(m.relay.recipients,TEAM268);
 if(m.completed>previous){previous=m.completed;assert(m.scenario);assert(!visited.has(m.scenario));visited.add(m.scenario);assert.equal(m.relay,null);if(previous%10===0)console.log('Director resolved',previous,m.categoryCounts);}
}
assert.equal(previous,60);assert.deepEqual(d.metrics().categoryCounts,{criminal:30,mutant:30});assert.equal(d.journal269().length,60);assert(d.root.children.length<6);
const reload=createCivicDirector266(T,new T.Scene(),opts);assert.equal(reload.metrics().completed,60);assert.equal(reload.metrics().index,0);assert.equal(reload.journal269().length,60);
console.log('PASS all 60 actual Three.js director scenarios with witnesses, police, team relay, cleanup, and persistent casebook.');
