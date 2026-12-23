import assert from 'node:assert/strict';
import {createThermalPlumes} from '../world-fire-physics213.js';
const flow=createThermalPlumes(11,14),calm=createThermalPlumes(11,14),smoke=createThermalPlumes(5,14,{smoke:true});
for(let k=0;k<360;k++){
 flow.advance(1/60,{windX:3,windZ:-1,sourceX:1,height:2.2,width:.8});
 calm.advance(1/60,{windX:0,windZ:0,height:2.2,width:.8});
 smoke.advance(1/60,{windX:3,windZ:-1,height:2.2,width:.8});
}
assert(flow.metrics().finite&&smoke.metrics().finite);
assert(flow.metrics().ticks>400);
const upper=flow.sample(0,14),lower=flow.sample(0,0),other=calm.sample(0,14);
assert.equal(lower.x,0,'burning source remains anchored');
assert(upper.y>lower.y,'buoyancy drives hot gases upward');
assert(upper.x>other.x+.08,'wind bends flame visibly');
assert(upper.x<5,'bounded displacement');
assert(Math.abs(upper.z)>Math.abs(other.z),'crosswind affects flame');
const fast=createThermalPlumes(2,14),slow=createThermalPlumes(2,14);
for(let k=0;k<120;k++)fast.advance(1/30,{windX:2,height:2,width:1});
for(let k=0;k<240;k++)slow.advance(1/60,{windX:2,height:2,width:1});
assert(Math.abs(fast.sample(0,14).x-slow.sample(0,14).x)<.05,'fixed-step frame independence');
const j=fast.metrics().ticks;fast.advance(60,{windX:2,height:2,width:1});
assert(fast.metrics().ticks-j<=4,'large frame gaps are bounded');
assert.throws(()=>createThermalPlumes(0,14),RangeError);
console.log('PASS: buoyancy, crosswind, anchored roots, source inertia, fixed timestep, mobile smoke and bounds');
