import assert from 'node:assert/strict';
import {createCountyAmbient207,stepCountyAmbient207} from '../county-ambient207.js';
import {createCountyBird268,stepCountyBird268,poseCountyBird268,birdAnimationStates268} from '../county-birds268.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
for(const species of ['cat','dog']){
 const a=createCountyAmbient207(T,new T.Group(),species,{phase:.9});
 const states=new Set(),poses=new Set();
 for(let i=0;i<3600;i++){
   const result=stepCountyAmbient207(a,1/30,{x:12,y:0,z:12},(x,z)=>x<1.8,{heightAt:()=>.12});
   states.add(result.animation);assert(a.g.position.x<=1.8+1e-8);assert(a.actor.metrics().finite);
 }
 assert(states.size>=8,JSON.stringify([...states]));
 for(const action of a.actor.metrics().animations){for(let i=0;i<60;i++)a.actor.update(1/60,{animation:action,speed:({stroll:.55,trot:.86,scamper:1.2})[action]||0,alert:.2});poses.add(a.actor.bones.map(b=>b.rotation.toArray().slice(0,3).map(x=>x.toFixed(2)).join(',')).join(';'));}
 assert.equal(poses.size,11);assert(a.g.position.y>=0&&a.g.position.y<=.12+.001);
 a.health=10;const recent=a.health;
 for(let i=0;i<300;i++)stepCountyAmbient207(a,1/60,{x:a.g.position.x,y:0,z:a.g.position.z},()=>true,{quiet:true});
 assert(a.health>recent&&a.health<=a.maxHealth);assert(a.stamina>=0&&a.stamina<=100);
 console.log(species,'11 distinct skeletal poses; natural behavior states', [...states].join(','),'health recovery',a.health.toFixed(1));
}
const b=createCountyBird268(T,new T.Group());assert.equal(b.bones.length,9);assert(b.skin.isSkinnedMesh);assert.equal(birdAnimationStates268.length,8);
for(let i=0;i<600;i++){stepCountyBird268(T,b,1/60,i/60,()=>true);b.g.updateMatrixWorld(true);b.skin.skeleton.update();assert(b.skin.skeleton.boneMatrices.every(Number.isFinite));}
assert(b.g.position.y>0&&b.health===20);const states=new Set();
for(const cfg of [{speed:2},{speed:0},{speed:4,bank:1},{speed:4,bank:-1},{vertical:1},{vertical:-1},{speed:4}])for(let i=0;i<600;i++)states.add(poseCountyBird268(T,b,1/60,cfg));
assert.equal(states.size,8);console.log('pigeon: 9 bones, 8 distinct flight poses, finite skin and vitals');
