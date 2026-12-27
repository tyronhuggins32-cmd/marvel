import assert from 'node:assert/strict';
import {chooseWitness268, createCivicDirector266,TEAM268,newCivicState266,stepCivicState266} from '../living-county266.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const make=g=>{const root=new T.Group(),head=new T.Group();g.add(root);root.add(head);
 const arms=[-1,1].map(()=>{const arm=new T.Group(),elbow=new T.Group();root.add(arm);arm.add(elbow);return {arm,elbow}});
 const legs=[-1,1].map(()=>{const leg=new T.Group(),knee=new T.Group(),foot=new T.Group();root.add(leg);leg.add(knee);knee.add(foot);return {leg,knee,foot}});
 return {root,head,arms,legs,updateArt(){}};
};
let g=new T.Group();g.position.set(5.35,0,8.8);const witness={g,rig:make(g),name:'Martha'},s={x:5.35,z:6};assert.equal(chooseWitness268([witness],s,()=>true),witness);assert.equal(chooseWitness268([witness],s,()=>false),null);
g.visible=false;assert.equal(chooseWitness268([witness],s,()=>true),null);g.visible=true;
const elements=new Map(),hud={hidden:false,querySelector(k){if(!elements.has(k))elements.set(k,{textContent:'',style:{},hidden:false});return elements.get(k)}};
const director=createCivicDirector266(T,new T.Scene(),{model:make,officerModel:make,clear:()=>true,witnesses:()=>[witness],document:{body:{appendChild(){}},createElement:()=>hud}});
const p=new T.Vector3(0,0,0);
let t=0;while(t<19){director.update(1/60,p,true,'Ben');t+=1/60;}
let m=director.metrics();assert.equal(m.reported,1);assert.equal(m.relayCount,1);assert.equal(m.relay.witness,'Martha');assert.deepEqual(m.relay.recipients,TEAM268);const original=m.relay;
for(const hero of TEAM268){director.update(1/60,new T.Vector3(40,0,40),true,hero);assert.deepEqual(director.metrics().relay,original);assert.equal(hud.hidden,false);assert.match(elements.get('.reedRelay268 p').textContent,new RegExp(hero));}
for(let k=0;k<60*30&&director.metrics().completed===0;k++)director.update(1/60,p,true);
assert.equal(director.metrics().completed,1);assert.equal(director.metrics().relay,null);
let state=newCivicState266();for(let k=0;k<60*13;k++)stepCivicState266(state,1/60,{site:true,witnessRequired:true});assert.equal(state.phase,'observed');for(let k=0;k<60*10;k++)stepCivicState266(state,1/60,{witnessRequired:true,witnessReady:false});assert.equal(state.phase,'waiting');assert.equal(state.reported,0);
console.log('PASS eligible visible witness, line of sight, report once, location relay to all heroes, persistent shared state, custody clears, unobserved event expires.');
