import assert from 'node:assert/strict';
import {sampleVisualCurve212,createBenPresentation212,sampleStoneAccents212} from '../ben-presentation212.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const keys=[[0,[0,-1]],[.3,[.3,-.7]],[.6,[.6,.2]],[1,[0,1]]];
for(const [t,v] of keys)assert.deepEqual(sampleVisualCurve212(keys,t),v);
const a=sampleVisualCurve212(keys,.299),b=sampleVisualCurve212(keys,.301);
assert(b[0]-a[0]>.001,'same-direction curve does not stop at every visual key');
for(let i=0;i<=100;i++){const s=sampleVisualCurve212(keys,i/100);assert(s.every(Number.isFinite));assert(s[0]>=0&&s[0]<=.6);}
const g=new T.Group(),body=new T.Group();g.add(body);
const bone=()=>{const b=new T.Bone();body.add(b);return b;};
const rig={abdomen:bone(),chest:bone(),clavicles:[bone(),bone()],wrists:[bone(),bone()]},arms=[bone(),bone()],elbows=[bone(),bone()],head=bone();
const q=createBenPresentation212(T,{rig,arms,elbows,head});g.position.set(1,0,2);body.position.set(0,.1,0);
assert.equal(q.render(.016,{mode:'locomotion'}).renderJoints,11);
q.begin();arms[0].rotation.x=.45;let r=q.render(.016,{mode:'panel:2',progress:.35,weight:.8,reel:2});
assert(r.blend<1&&r.finite);assert(Math.abs(arms[0].rotation.x-.45)>.05,'crossfade from last rendered pose');
for(let n=0;n<10;n++){q.begin();arms[0].rotation.x=.45;q.render(.016,{mode:'panel:2',progress:.36+n*.04,weight:.8,reel:2});}
assert(q.metrics().blend===1);
q.begin();assert(Math.abs(arms[0].rotation.x-.45)<1e-8);assert(rig.chest.quaternion.angleTo(new T.Quaternion())<1e-7,'visual offsets never feed back into base');
let release=q.render(.016,{mode:'locomotion'});assert.equal(release.state,'settling');
for(let n=0;n<16;n++){q.begin();arms[0].rotation.x=0;q.render(.016,{mode:'locomotion'});}
q.begin();assert(Math.abs(arms[0].rotation.x)<1e-8);
assert.deepEqual(g.position.toArray(),[1,0,2]);assert.deepEqual(body.position.toArray(),[0,.1,0]);
assert(sampleStoneAccents212({reel:0,phase:0,weight:1}).chest.every(v=>v===0));
assert(sampleStoneAccents212({reel:0,phase:.5,weight:1}).chest.some(v=>v!==0));
console.log('PASS monotone pose sampling, separate spine/clavicle accents, quaternion transition/release, exact base restoration, unchanged root translations');
q.begin();q.render(.066,{mode:'panel:coarse',progress:.8,weight:1});q.begin();arms[0].rotation.x=2.5;
const coarse=q.render(.066,{mode:'panel:coarse',progress:.9,weight:1});assert(coarse.maxJump<=Math.max(.035,.066*11.5)+1e-5,'coarse frame visual quaternion discontinuity bounded');
q.begin();assert(Math.abs(arms[0].rotation.x-2.5)<1e-7,'underlying pose restored, not slowed');
