import assert from 'node:assert/strict';
import {sampleBenStride,createBenStrideDirector,stepBenStrideDirector,createBenBraceDirector,stepBenBraceDirector} from '../ben-locomotion193.js';
import {BEN_SIZE} from '../ben-classic192.js';
assert(BEN_SIZE>1&&BEN_SIZE<1.12);
const g={step:.73};
const walks=[],runs=[];
for(let i=0;i<100;i++){
 let w=sampleBenStride(i/100,g,1,0),r=sampleBenStride(i/100,g,1,1);assert(Object.values(w).every(Number.isFinite)&&Object.values(r).every(Number.isFinite));if(w.contact)assert.equal(w.lift,0);if(r.contact)assert.equal(r.lift,0);walks.push(w);runs.push(r);
}
assert.notDeepEqual(walks,runs);assert(Math.max(...runs.map(f=>f.lift))>Math.max(...walks.map(f=>f.lift)));
for(const r of [0,1]){assert.deepEqual(sampleBenStride(0,g,1,r),sampleBenStride(1,g,1,r));let stance=r?.48:.67;let a=sampleBenStride(stance-1e-6,g,1,r),b=sampleBenStride(stance+1e-6,g,1,r);assert(Math.abs(a.z-b.z)<.002&&Math.abs(a.lift-b.lift)<.002&&Math.abs(a.roll-b.roll)<.002);}
const d=createBenStrideDirector();let modes=new Set();
for(let i=0;i<45;i++)modes.add(stepBenStrideDirector(d,.025,{speed:i*.18,run:1,motion:1,phase:i/15}).mode);
assert(modes.has('accelerating')&&modes.has('power run'));
for(let i=0;i<45;i++)modes.add(stepBenStrideDirector(d,.025,{speed:Math.max(0,8-i*.35),run:1,motion:1,phase:i/15}).mode);
assert(modes.has('settling')&&modes.has('idle'));
const brace=createBenBraceDirector();let prev=0,phases=new Set();
for(let i=0;i<35;i++){const b=stepBenBraceDirector(brace,.025,{held:true,time:i*.025});assert(b.weight>=prev);prev=b.weight;phases.add(b.phase);}
assert(phases.has('gather')&&phases.has('stone brace')&&prev>.98);
for(let i=0;i<50;i++){const b=stepBenBraceDirector(brace,.025,{held:false});assert(b.weight<=prev);prev=b.weight;phases.add(b.phase);}assert.equal(prev,0);assert(phases.has('release'));
console.log('PASS visual stride profiles, continuous foot contact curves, acceleration/settle layers, brace entry/hold/release, and modest scale.');
// The carrying and lift animation disables the brace. Downstream rendering
// consumes head, lean and width unconditionally, even at a zero blend.
for(const active of [false,true,false,true]){
 const b=stepBenBraceDirector(brace,.025,{active,held:false});
 for(const field of ['weight','drop','lean','head','width','entry'])assert(Number.isFinite(b[field]),field);
 for(const field of ['shoulders','elbows','spreads','yaw'])assert(b[field].every(Number.isFinite),field);
}
console.log('PASS inactive brace returns complete finite neutral pose');
