import assert from 'node:assert/strict';
import {beginCarLift255,poseCarLift255} from '../ben-lift255.js';
import {sampleCarry242} from '../ben-carry242.js';
import {buildTrafficVehicle} from '../vehicle-models.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
let samples=0,maxError=0;
for(let i=0;i<6;i++)for(const yaw of [0,.8,2.2])for(const approach of ['side','rear']){
 const world=new T.Group(),player=new T.Group(),body=new T.Group(),car=buildTrafficVehicle(T,i);world.add(player,car);player.add(body);body.scale.setScalar(1.075);car.rotation.y=yaw;
 const dir=new T.Vector3(approach==='side'?1:0,0,approach==='rear'?-1:0).applyAxisAngle(new T.Vector3(0,1,0),yaw);
 player.position.copy(dir.clone().multiplyScalar((approach==='side'?car.userData.width:car.userData.length)/2+.37));player.rotation.y=Math.atan2(-dir.x,-dir.z);
 const arms=[],elbows=[],wrists=[];const b=(p,x,y,z=0)=>{const n=new T.Bone();n.position.set(x,y,z);p.add(n);return n;};
 for(const s of [-1,1]){const a=b(body,s*.49,1.56),e=b(a,s*.10,-.38),w=b(e,0,-.326);arms.push(a);elbows.push(e);wrists.push(w);}
 const lift={};beginCarLift255(T,lift,car,player);
 for(let j=0;j<=100;j++){
  const t=j/100,pose=sampleCarry242('car',t);body.position.y=-pose.drop;body.rotation.set(pose.lean,0,0);
  for(const o of [...arms,...elbows,...wrists])o.rotation.set(0,0,0);
  world.updateMatrixWorld(true);
  const results=poseCarLift255(T,lift,{body,arms,elbows,wrists,car,t});assert.equal(results.length,2);
  assert(results.every(r=>Number.isFinite(r.error)&&r.contact.every(Number.isFinite)));assert(car.position.toArray().every(Number.isFinite));
  if(t<.25)assert(Math.abs(car.position.y)<.001);
  if(t>=.45){for(const r of results)maxError=Math.max(maxError,r.error);assert(results.every(r=>r.error<.08));}
  samples++;
 }
 const old=car.position.clone();player.position.x+=.30;world.updateMatrixWorld(true);poseCarLift255(T,lift,{body,arms,elbows,wrists,car,t:1});assert(Math.abs(car.position.x-old.x-.30)<.015);
}
console.log('PASS',samples,'production vehicle pose samples; mid/overhead palm error',maxError);
