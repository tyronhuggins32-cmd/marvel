import assert from 'node:assert/strict';
import {benSurface208,createBenContact208,createBenFootfall208} from '../ben-contact208.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const scene=new T.Scene(),body=new T.Group();scene.add(body);const pelvis=new T.Bone();body.add(pelvis);const legs=[],feet=[];
for(const x of [-.19,.19]){const leg=new T.Bone(),knee=new T.Bone(),foot=new T.Bone();leg.position.set(x,.85,0);knee.position.y=-.38;foot.position.y=-.36;pelvis.add(leg);leg.add(knee);knee.add(foot);legs.push({leg,knee});feet.push(foot);}
const scale=1.075;body.scale.setScalar(scale);const rig=createBenContact208(T);
let y=benSurface208(7,-4,0,{streetHeight:()=>.12});assert.equal(y.y,.12);assert.equal(y.surface,'pavement');assert.equal(benSurface208(0,0,3,{streetHeight:()=>.12}).y,3);
const surfaceAt=(x,z)=>({y:.065+(x>.1?.04:0),surface:'pavement'});
for(let j=0;j<120;j++){const phase=j/120,poses=[{x:.02*Math.sin(phase*6),z:.10,lift:0,roll:0,contact:1},{x:0,z:-.10,lift:.06*Math.sin(phase*Math.PI),roll:0,contact:0}];body.position.set(0,-.05,0);body.rotation.y=.015*Math.sin(phase*6);rig.solve({body,legs,feet,poses,world:{x:0,z:0,yaw:0},scale,surfaceAt,enabled:true,dt:1/60});assert(legs.every(({leg,knee})=>leg.quaternion.toArray().every(Number.isFinite)&&knee.rotation.x>=0&&knee.rotation.x<=2.25));assert(rig.metrics().error.every(Number.isFinite));}
rig.clear();assert.equal(rig.metrics().enabled,false);const fx=createBenFootfall208(T,scene);for(let i=0;i<100;i++)fx.footfall({x:0,y:0,z:0,surface:'earth'},4,null,true);assert(fx.metrics().active<=8);fx.update(1);assert.equal(fx.metrics().active,0);console.log('PASS terrain sampling, bounded three-dimensional two-bone IK and pooled noncombat footstep art');
