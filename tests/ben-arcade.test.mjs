import assert from 'node:assert/strict';
import {createBulldozeInput,stepBulldozeInput,benSprintSpeed,BEN_COMIC_REELS,sampleBenComicPose,createBenCrackArt,createBenAnimationDirector,stepBenAnimationDirector} from '../ben-arcade.js';
const q=createBulldozeInput();
assert.deepEqual(stepBulldozeInput(q,{ben:true,l3:true}),{request:false,consumeR1:false});
assert.equal(stepBulldozeInput(q,{ben:true,r1:true}).request,false);
assert.deepEqual(stepBulldozeInput(q,{ben:true,r1:true,l3:true}),{request:true,consumeR1:true});
assert.equal(stepBulldozeInput(q,{ben:true,r1:true,l3:true}).request,false);
assert.equal(stepBulldozeInput(q,{ben:true}).request,false);
assert.equal(stepBulldozeInput(q,{ben:false,r1:true,l3:true}).request,false);
stepBulldozeInput(q,{ben:true});assert.equal(stepBulldozeInput(q,{ben:true,key:true}).request,true);
stepBulldozeInput(q,{ben:true});assert.equal(stepBulldozeInput(q,{ben:true,touch:true}).request,true);
assert(benSprintSpeed(1)<18.6&&benSprintSpeed(1)>benSprintSpeed(0));
const poses=new Set(BEN_COMIC_REELS.map((_,i)=>JSON.stringify(sampleBenComicPose(i,.48))));assert.equal(poses.size,BEN_COMIC_REELS.length);
for(let c=0;c<BEN_COMIC_REELS.length;c++){for(let i=0;i<=100;i++)assert(sampleBenComicPose(c,i/100).every(Number.isFinite));assert.deepEqual(sampleBenComicPose(c,0),sampleBenComicPose(c,1));}
const director=createBenAnimationDirector();let maxWeight=0,seen=new Set();
for(let i=0;i<=36;i++){const r=stepBenAnimationDirector(director,.016,{active:true,index:3,progress:i/36});if(r.weight>0)assert(r.pose.every(Number.isFinite));maxWeight=Math.max(maxWeight,r.weight);seen.add(r.phase);}
assert(maxWeight>.82&&seen.has('comic-panel')&&seen.has('follow-through'));
let prev=director.weight;for(let i=0;i<50;i++){const r=stepBenAnimationDirector(director,.016,{active:false});assert(r.weight<=prev);prev=r.weight;}
assert.equal(director.weight,0);const blocked=stepBenAnimationDirector(director,.016,{eligible:false,active:true,progress:.5});assert.equal(blocked.pose,null);
const T=await import(process.env.THREE_MODULE_PATH||'three');const scene=new T.Scene(),mesh=new T.Mesh(new T.BoxGeometry(1,3,2));scene.add(mesh);
const o={x:1,z:0,w:1,d:2,h:3,mesh},before={x:o.x,z:o.z,w:o.w,d:o.d,h:o.h};
const art=createBenCrackArt(T,scene);assert.equal(art.stamp(o,{x:0,z:0,y:0}),true);assert.equal(art.stamp(o,{x:0,z:0,y:0}),false);assert.equal(art.count(),1);assert.deepEqual({x:o.x,z:o.z,w:o.w,d:o.d,h:o.h},before);assert(scene.children.includes(mesh));
art.update([o]);assert.equal(art.count(),1);art.update([]);assert.equal(art.count(),0);assert(scene.children.includes(mesh));
console.log('PASS controller combination; separate keyboard/touch activation; coherent expressive visual reels; surface scuffs leave gameplay geometry unchanged.');
