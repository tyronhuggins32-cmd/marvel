import assert from 'node:assert/strict';
import {BEN_GAIT_LIBRARY208,createBenGait208,stepBenGait208,plantBenFoot208,clearBenPlants208} from '../ben-gait208.js';
const counts={idle:10,walk:10,run:10,sprint:5,acceleration:4,deceleration:4,turn:8,backward:4,lateral:4,recovery:6};
for(const [kind,n] of Object.entries(counts)){
 const clips=BEN_GAIT_LIBRARY208[kind];assert.equal(clips.length,n);
 assert.equal(new Set(clips.map(g=>g.name)).size,n);
 assert.equal(new Set(clips.map(({name,...profile})=>JSON.stringify(profile))).size,n);
}
function repeat(s,dt,params,n){let r;for(let i=0;i<n;i++)r=stepBenGait208(s,dt,params);return r;}
let s=createBenGait208();let p=repeat(s,1/60,{speed:0},60);
assert.equal(p.mode,'idle');assert.equal(p.phase,0);
p=repeat(s,1/60,{speed:2.2},90);assert.equal(p.mode,'walking');assert(p.motion>.95);
p=repeat(s,1/60,{speed:5.2,running:true},90);assert.equal(p.mode,'running');assert(p.run>.95);
p=repeat(s,1/60,{speed:7.8,running:true},90);assert.equal(p.mode,'sprinting');assert(p.run>.95);
p=repeat(s,1/60,{speed:1.5,localZ:-1.5},90);assert.equal(p.mode,'backward');
p=repeat(s,1/60,{speed:1.5,localZ:0,localX:1.5},90);assert.equal(p.mode,'side-step');
p=repeat(s,1/60,{speed:1.5,localZ:1.5,turn:-4.5},90);assert.equal(p.mode,'turning');
s=createBenGait208();let last=repeat(s,1/60,{speed:2.2},60),jump=0;
for(let i=0;i<60;i++){const r=stepBenGait208(s,1/60,{speed:2.2+3*i/60,running:true});
 if(i>0)jump=Math.max(jump,Math.abs(r.kinetics.lean-last.kinetics.lean));last=r;
 for(const f of r.feet){assert(Object.values(f).every(Number.isFinite));assert(Math.hypot(f.x,f.z)<.43);if(f.contact)assert.equal(f.lift,0);}
}
assert(jump<.06,jump);
const a=createBenGait208(),b=createBenGait208();
repeat(a,1/60,{speed:1.2},300);repeat(b,1/60,{speed:1.2},300);
const ap=a.phase,bp=b.phase;
repeat(a,1/60,{speed:1.2},60);repeat(b,1/30,{speed:1.2},30);
const diff=Math.abs(((a.phase-ap)-(b.phase-bp))%1);assert(Math.min(diff,1-diff)<.01,diff);
const c=createBenGait208();
repeat(c,1/120,{speed:.8},240);let exact=0;
let world={x:0,z:0,yaw:0},scale=1.075;
for(let i=0;i<360;i++){world.z+=.8/120;const r=stepBenGait208(c,1/120,{speed:.8,scale});
 for(let j=0;j<2;j++){const hip=(j?1:-1)*.19,foot=plantBenFoot208(c,j,r.feet[j],world,hip,scale);
  if(foot.planted){const wx=world.x+(hip+foot.x)*scale,wz=world.z+foot.z*scale;assert(Math.hypot(wx-foot.anchor.x,wz-foot.anchor.z)<1e-7);exact++;}
 }
}
assert(exact>200,exact);
clearBenPlants208(c);assert(c.feet.every(v=>v===null));
let air=stepBenGait208(c,.016,{speed:4,grounded:false});assert.equal(air.mode,'airborne');assert(c.feet.every(v=>v===null));
let land=stepBenGait208(c,.016,{speed:.5,grounded:true});assert(land.landing>.8);
console.log('PASS Ben 208 authentic profile library, contextual state transitions, continuity, measured-distance phase, world-space stance anchors, airborne reset.');
// Stationary physics root turns slightly under one planted foot: the model
// local correction must undo the yaw exactly, not drift around the hip.
const lockState=createBenGait208();lockState.motion=1;let pose={x:.03,z:.12,contact:1,cycle:.12,stance:.65,lift:0,roll:0};
const fixed=plantBenFoot208(lockState,0,pose,{x:2,z:4,yaw:.3},-.19,1.075);
for(const yaw of [.34,.36,.39,.40]){let f=plantBenFoot208(lockState,0,pose,{x:2,z:4,yaw},-.19,1.075);assert(f.planted);let x=(f.x-.19)*1.075,z=f.z*1.075;
 assert(Math.hypot(2+Math.cos(yaw)*x+Math.sin(yaw)*z-fixed.anchor.x,4-Math.sin(yaw)*x+Math.cos(yaw)*z-fixed.anchor.z)<1e-8);
}
const free=plantBenFoot208(lockState,0,{...pose,contact:0},{x:2,z:4,yaw:.4},-.19,1.075);assert(!free.contact&&!free.planted&&!lockState.feet[0]);
console.log('PASS yaw-corrected terrain-space foot lock and swing release.');
