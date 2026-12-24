import assert from 'node:assert/strict';
import {makeTorchFall222,tickTorchGesture222,stepTorchFallPose222,registerTorchLanding222,TORCH_FALL_POSES222} from '../torch-fall222.js';
const s=makeTorchFall222(),input={active:true,flying:true,flame:true,grounded:false};
assert(!tickTorchGesture222(s,.016,{...input,held:true}));
assert(!tickTorchGesture222(s,.08,{...input,held:false}));
assert(tickTorchGesture222(s,.08,{...input,held:true}));assert(s.gliding);
let p=stepTorchFallPose222(s,.1,{active:true,grounded:false,flying:false,vertical:-1});assert.equal(p.pose.name,'Skydiving glide');assert(p.weight>.5);
registerTorchLanding222(s,11);assert.equal(s.landCount,1);assert(!s.gliding);
p=stepTorchFallPose222(s,.2,{active:true,grounded:true,flying:false,vertical:0});assert(p.landing>.3);
assert.equal(TORCH_FALL_POSES222.length,6);assert.equal(new Set(TORCH_FALL_POSES222.map(p=>JSON.stringify(p))).size,6);
for(let i=0;i<5;i++){const q=makeTorchFall222();p=stepTorchFallPose222(q,.1,{active:true,grounded:false,flying:false,vertical:-3,sequence:i});assert.equal(p.pose,TORCH_FALL_POSES222[i+1]);}
const q=makeTorchFall222();tickTorchGesture222(q,.016,{...input,held:true});tickTorchGesture222(q,.4,{...input,held:false});assert(!tickTorchGesture222(q,.016,{...input,held:true}));
console.log('PASS six poses, X gesture timing, glide pose, landing recovery and separated taps');
