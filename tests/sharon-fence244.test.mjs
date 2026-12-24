import assert from 'node:assert/strict';
import {sampleFence244,fenceCamera244,fenceAngle244,FENCE_DURATION244} from '../sharon-fence244.js';
assert.equal(FENCE_DURATION244,1.65);
const start=sampleFence244(0),end=sampleFence244(1);assert.equal(start.camera,0);assert.equal(end.camera,0);assert.equal(start.entry,0);assert.equal(end.entry,1);
const phases=new Set(),samples=[];
for(let i=0;i<=500;i++){
 const t=i/500,p=sampleFence244(t);phases.add(p.phase);samples.push(p);
 for(const n of [...p.body,...p.head,...p.arms.flat(),...p.legs.flat(),p.grip,p.camera,p.entry])assert(Number.isFinite(n));
 assert(p.body[0]>=-.49&&p.body[0]<=.001);
 assert(p.grip>=0&&p.grip<=1);assert(p.camera>=0&&p.camera<=1);
 for(const a of p.arms){assert(a[0]>=-2.1&&a[0]<.01);assert(a[1]>=0&&a[1]<=.8);assert(a[2]<.20&&a[2]>.05);}
 for(const l of p.legs)assert(l[0]>=.045&&l[0]<=.65);
}
assert.equal(phases.size,5);
assert(samples.some(p=>Math.abs(p.arms[0][0]-p.arms[1][0])>.4));
assert(samples.some(p=>Math.abs(p.legs[0][0]-p.legs[1][0])>.10));
for(let i=1;i<samples.length;i++){
 const a=samples[i-1],b=samples[i];
 for(const [u,v] of [[a.body,b.body],[a.head,b.head],[a.arms.flat(),b.arms.flat()],[a.legs.flat(),b.legs.flat()]])
  for(let j=0;j<u.length;j++)assert(Math.abs(u[j]-v[j])<.075,'adjacent keyframe samples must not snap');
}
assert(Math.abs(fenceAngle244(Math.PI-.02,-Math.PI+.02,.5)-Math.PI)<.0001);
for(const t of [0,.2,.5,.9,1]){
 const pos=[2,Math.sin(Math.PI*t)*2.35,3],c=fenceCamera244(t,pos,-.2);
 assert(c.eye.every(Number.isFinite)&&c.focus.every(Number.isFinite));
 assert(c.weight>=0&&c.weight<=1);assert.equal(c.focus[0],pos[0]);assert.equal(c.focus[2],pos[2]);
}
console.log('PASS five smooth fictional fence presentation phases, asymmetric connected pose targets, bounded camera blend and endpoint restoration.');
