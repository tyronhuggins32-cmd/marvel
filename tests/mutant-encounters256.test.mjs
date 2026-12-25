import assert from 'node:assert/strict';
import {createSightingClock256,tickSightingClock256,createCountyMutantEncounters256} from '../mutant-encounters256.js';
import {ANNUAL17_SIGHTINGS256,createAnnualSighting256,annualEnemyKindCount} from '../annual-enemies.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const rng=()=>.95,c=createSightingClock256(rng);let hits=0;
for(let i=0;i<1800;i++){const p={x:i*.1,z:0};if(tickSightingClock256(c,.1,p,{random:rng}))hits++;}
assert(c.rolls>=3&&hits>0,'miss streak has bounded retries');
const still=createSightingClock256(()=>0);for(let i=0;i<800;i++)assert.equal(tickSightingClock256(still,.1,{x:2,z:3},{random:()=>0}),false);
const paused=createSightingClock256(()=>0);for(let i=0;i<200;i++)assert.equal(tickSightingClock256(paused,.1,{x:i,z:2},{enabled:false,random:()=>0}),false);
assert.equal(annualEnemyKindCount(true),4,'story enemy roster remains unchanged');
assert.equal(ANNUAL17_SIGHTINGS256.length,6);assert.equal(new Set(ANNUAL17_SIGHTINGS256.map(p=>p.id)).size,6);
const map=new Map(),store={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
const scene=new T.Scene(),enc=createCountyMutantEncounters256(T,scene,{canPlace:(x,z)=>Math.abs(x)<100&&Math.abs(z)<100,store,random:()=>.15});
for(let i=0;i<6;i++){
 assert(enc.forceForQA({x:0,z:0},i,{x:18,z:20}));assert.equal(enc.group.children.length,1);
 const a=enc.actor;assert(a.g.children.length===1&&a.rig.arms.length===2&&a.rig.legs.length===2);
 const p=new T.Vector3(18,0,14);
 for(let n=0;n<60;n++){enc.update(1/60,p,{active:true,look:new T.Vector3(0,0,1)});scene.updateMatrixWorld(true);}
 const s=enc.state(p);assert.equal(s.kind,ANNUAL17_SIGHTINGS256[i].id);assert(s.position.every(Number.isFinite));assert(s.logged);
 const boxes=new T.Box3().setFromObject(a.g);assert(boxes.max.y-boxes.min.y>1.7);
 let meshes=0;a.g.traverse(o=>{if(o.isMesh)meshes++;assert(o.matrixWorld.elements.every(Number.isFinite));});assert(meshes>20);
}
assert.equal(enc.journal().length,6);enc.update(.1,{x:0,z:0,y:0},{active:false});assert.equal(enc.group.children.length,0);
const again=createCountyMutantEncounters256(T,new T.Scene(),{store});assert.equal(again.journal().length,6);
console.log('PASS six original visual forms, one actor max, travel chance and bounded misses, no stationary/paused spawn, notebook persistence, unchanged story roster');
