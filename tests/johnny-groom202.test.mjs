import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {JOHNNY_HEAD} from '../johnny-head-data.js';
import {createJohnnyV150,setJohnnyFlameForm} from '../johnny-model-v150.js';
import {createHeroSecondaryPhysics} from '../character-secondary.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
globalThis.document={createElement:()=>({width:128,height:128,getContext(){return new Proxy({},{get:(o,k)=>o[k]||(()=>{})})}})};
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
// The 205 face revision deliberately changes 201 facial anatomy; the 202
// authored groom itself is still exactly preserved.
assert.equal(hash(JOHNNY_HEAD.hair),'d3a127a4b99dde415a7db4b47b2a08facd1d8904556750a00267157f8d66cf7b');
const scene=new T.Scene(),johnny=new T.Group();scene.add(johnny);const model=createJohnnyV150(T,johnny),hair=johnny.getObjectByName('swept golden scalp sculpt');assert(hair.material.map?.isTexture);assert.equal(hair.geometry.attributes.position.count,JOHNNY_HEAD.hair.vertices);
assert.equal(hair.geometry.attributes.uv.count,hair.geometry.attributes.position.count);
const sec=createHeroSecondaryPhysics(T,{johnny});let max=0,changed=0;
for(let i=0;i<160;i++){johnny.position.x+=i<80?.05:-.056;johnny.rotation.y+=.045*Math.sin(i*.22);scene.updateMatrixWorld(true);sec.step(1/60);const metric=sec.metrics().Johnny.find(a=>a.kind==='hair');assert(metric);max=Math.max(max,metric.peak);changed=Math.max(changed,metric.changed);assert(metric.peak<=.02101&&metric.minDot>=-1e-6);assert(hair.geometry.attributes.position.array.every(Number.isFinite));}
assert(max>.0005&&changed>100);setJohnnyFlameForm(model,true,model.jFlame);assert.equal(hair.visible,false);assert(model.jBurningHead.visible);setJohnnyFlameForm(model,false,model.jFlame);assert(hair.visible);
console.log('PASS unchanged 202 groom; fitted printed texture, pinned hair spring, flame toggle, peak',max,'vertices moving',changed);
