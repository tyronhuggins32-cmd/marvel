import assert from 'node:assert/strict';
import {createJohnnyV150,setJohnnyFlameForm} from '../johnny-model-v150.js';
import {createHeroSecondaryPhysics} from '../character-secondary.js';
import {JOHNNY_EXPRESSIONS} from '../johnny-performance203.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
globalThis.document={createElement:()=>({width:128,height:128,getContext(){return new Proxy({},{get:(o,k)=>o[k]||(()=>{})})}})};
const s=new T.Scene(),johnny=new T.Group();s.add(johnny);const model=createJohnnyV150(T,johnny),face=model.jHuman[0],hair=model.jHuman[1],eye=model.jHuman[2];
assert.equal(face.morphTargetInfluences.length,7);assert.equal(face.geometry.morphAttributes.position.length,7);
const sec=createHeroSecondaryPhysics(T,{johnny}),seen=new Set(),max={};let blink=0,movement=0,look=0,energy=0,peak=0;
for(let i=0;i<900;i++){
 const t=i/60,effort=t>7&&t<10?.85:0;
 johnny.position.x+=Math.sin(t*2.0)*.042;johnny.rotation.y=.42*Math.sin(t*2.7);model.jHead.rotation.y=.18*Math.sin(t*1.1);model.updateExpression(1/60,true,{exertion:effort,interest:.3+.25*Math.sin(t),headYaw:model.jHead.rotation.y,time:t});s.updateMatrixWorld(true);sec.step(1/60);
 const m=model.facePerformance.metrics(),h=sec.metrics().Johnny.find(o=>o.kind==='hair');seen.add(m.expression);blink=Math.max(blink,m.blink);look=Math.max(look,Math.abs(m.look[0]));peak=Math.max(peak,h.peak);movement=Math.max(movement,h.changed);energy=Math.max(energy,h.energy);
 for(const [n,v] of Object.entries(m.weights)){assert(Number.isFinite(v)&&v>=0&&v<=1);max[n]=Math.max(max[n]||0,v);}
 assert(h.peak<=.02101&&h.minDot>=-1e-6);assert(hair.geometry.attributes.position.array.every(Number.isFinite));
}
assert(blink>.85&&look>.15);assert(seen.has('smiling')&&seen.has('focused')&&seen.has('alert')&&seen.has('blink'));assert(JOHNNY_EXPRESSIONS.every(n=>max[n]>.10));assert(peak>.002&&movement>100&&energy>0);
setJohnnyFlameForm(model,true,model.jFlame);model.updateExpression(.04,false);assert(!hair.visible&&!face.visible&&!eye.visible&&model.jBurningHead.visible);setJohnnyFlameForm(model,false,model.jFlame);assert(hair.visible&&face.visible&&eye.visible);
console.log('PASS seven expression shapes, blink, gaze,',Array.from(seen),max,'hair peak',peak,'moving vertices',movement);
