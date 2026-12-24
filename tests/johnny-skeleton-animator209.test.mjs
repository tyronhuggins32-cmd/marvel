import assert from 'node:assert/strict';
import {createJohnnySkeletonAnimator} from '../johnny-skeleton-animator209.js';
class Joint {
 constructor(name){this.name=name;this.rotation={x:0,y:0,z:0};}
}
const bones=Array.from({length:66},(_,i)=>new Joint('joint '+i));
for(const [name,i] of [['pelvis articulation',12],['lumbar spine',13],['upper thoracic spine',14],['upper chest',15],['neck base',16],['neck upper',17]])bones[i].name=name;
const hands=[0,1].map(i=>({
 wrist:bones[18+i],palm:bones[20+i],fingers:Array.from({length:5},(_,d)=>Array.from({length:3},(_,k)=>bones[22+i*15+d*3+k]))
}));
const rig={bones,hands,feet:[bones[53],bones[54]],clavicles:[bones[55],bones[56]],hairBones:[bones[57],bones[58],bones[59]],jArms:[{a:bones[1],elbow:bones[2]},{a:bones[3],elbow:bones[4]}],armArticulations:[{cap:bones[60],upperRoll:bones[61],foreRoll:bones[62]},{cap:bones[63],upperRoll:bones[64],foreRoll:bones[65]}]};
const animator=createJohnnySkeletonAnimator(rig);
assert.equal(animator.metrics().bones,66);
const run=(state,n=60)=>{for(let i=0;i<n;i++)animator.update(1/60,{...state,time:i/60,phase:i/40});};
run({motion:.85,run:.75,speed:6,grounded:true});
assert.equal(animator.metrics().pose,'run');
assert(Math.abs(rig.clavicles[0].rotation.z)>0.001,'shoulders respond during locomotion');
run({flying:true,speed:35,bank:.45},90);
assert.equal(animator.metrics().pose,'fast-flight');
assert(animator.metrics().flightBlend>.99);
assert(rig.hands[0].fingers[2][1].rotation.x>.1,'hand fingers pose during flight');
assert(rig.feet[0].rotation.x<-.12,'toes extend in fast flight');
run({flying:false,grounded:true,motion:0,speed:0},2);
assert.equal(animator.metrics().pose,'landing');
run({grounded:true,motion:0,speed:0},90);
assert.equal(animator.metrics().pose,'idle');
assert(Math.abs(rig.hands[0].fingers[2][1].rotation.x)<.1,'fingers reopen when idle');
run({grounded:true,casting:true,speed:0},60);
assert.equal(animator.metrics().pose,'cast');
assert(rig.hands[0].fingers[2][1].rotation.x>.55,'casting creates a deliberate grip');
for(const b of bones)for(const axis of ['x','y','z'])assert(Number.isFinite(b.rotation[axis]),'all bone angles finite');
assert.throws(()=>createJohnnySkeletonAnimator({...rig,bones:bones.slice(0,65)}),/66-bone/);
console.log('PASS Johnny skeleton pose layers: running, fast flight, landing, recovery and casting');
