import assert from 'node:assert/strict';
import {createCountyAmbient207,stepCountyAmbient207,countyStreetHeight207} from '../county-ambient207.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
assert.equal(countyStreetHeight207(7.4,-4),.12);assert.equal(countyStreetHeight207(-7.4,-20),.065);assert.equal(countyStreetHeight207(15,-30),0);
const scene=new T.Scene(),cat=createCountyAmbient207(T,scene,'cat',{x:0,z:0,phase:0,heading:0}),dog=createCountyAmbient207(T,scene,'dog',{x:3,z:0,phase:1,heading:0});
const player=new T.Vector3(20,0,20),maxStep=.05*1.4;
for(let i=0;i<1200;i++){
 for(const a of [cat,dog]){
  const old=a.g.position.clone();stepCountyAmbient207(a,.05,player,(x,z,r)=>z<1.6-r&&Math.abs(x-a.baseX)<2.7);assert(a.g.position.distanceTo(old)<=maxStep+1e-6,'motion is velocity integrated');assert(a.g.position.z<1.6-a.radius+1e-6,'solid boundary respected');assert(Math.hypot(a.g.position.x-a.baseX,a.g.position.z-a.baseZ)<2.8,'local wandering stays bounded');
 }
}
const before=cat.g.position.clone(),near=before.clone().add(new T.Vector3(.1,0,.1));
for(let i=0;i<60;i++)stepCountyAmbient207(cat,.05,near,()=>true);
assert(cat.g.position.distanceTo(before)<.25,'animal calmly slows when approached');assert(cat.actor.metrics().finite&&dog.actor.metrics().finite);console.log('PASS ambient cat and dog use bounded swept physics, obstacle and approach checks; no pathfinding');
