import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {JOHNNY_HEAD} from '../johnny-head-data.js';
import {createJohnnyV150,setJohnnyFlameForm} from '../johnny-model-v150.js';
import {createHeroSecondaryPhysics} from '../character-secondary.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
globalThis.document={createElement:()=>({width:128,height:128,getContext(){return new Proxy({},{get:(o,k)=>o[k]||(()=>{})})}})};
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
// Existing 2.01 facial data is preserved exactly.
assert.equal(hash(JOHNNY_HEAD.face),'d07a7eb929f6e7f2bcd1e2490b2dea35a8eb7b66d332fe3de5b0c0d23a6b1062');
assert.equal(hash(JOHNNY_HEAD.eyes),'5037a2da07e4beb0a4ffc7d2d1bd6a2ce2b668becd83874b6be8890b9e6a0598');
const scene=new T.Scene(),johnny=new T.Group();scene.add(johnny);const model=createJohnnyV150(T,johnny),hair=johnny.getObjectByName('swept golden scalp sculpt');assert(hair.material.map?.isTexture);assert.equal(hair.geometry.attributes.position.count,JOHNNY_HEAD.hair.vertices);
assert.equal(hair.geometry.attributes.uv.count,hair.geometry.attributes.position.count);
const sec=createHeroSecondaryPhysics(T,{johnny});let max=0,changed=0;
for(let i=0;i<160;i++){johnny.position.x+=i<80?.05:-.056;johnny.rotation.y+=.045*Math.sin(i*.22);scene.updateMatrixWorld(true);sec.step(1/60);const metric=sec.metrics().Johnny.find(a=>a.kind==='hair');assert(metric);max=Math.max(max,metric.peak);changed=Math.max(changed,metric.changed);assert(metric.peak<=.02101&&metric.minDot>=-1e-6);assert(hair.geometry.attributes.position.array.every(Number.isFinite));}
assert(max>.0005&&changed>100);setJohnnyFlameForm(model,true,model.jFlame);assert.equal(hair.visible,false);assert(model.jBurningHead.visible);setJohnnyFlameForm(model,false,model.jFlame);assert(hair.visible);
console.log('PASS unchanged face and eyes; fitted printed texture, pinned hair spring, flame toggle, peak',max,'vertices moving',changed);
