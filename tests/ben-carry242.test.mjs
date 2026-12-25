import assert from 'node:assert/strict';
import {createCarry242,stepCarry242,sampleCarry242,poseCarry242} from '../ben-carry242.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
for(const kind of ['crate','barrel','cargo','car']){
 let last=null;for(let n=0;n<=100;n++){const p=sampleCarry242(kind,n/100,2.7,.35);for(const k of ['drop','head','lean','contact','grip'])assert(Number.isFinite(p[k]));assert(p.drop<=(kind==='car'?.69:.46));if(last)assert(Math.abs(last.drop-p.drop)<.06);last=p;}assert.equal(last.label,'carry');assert.equal(last.contact,1);assert.equal(last.grip,1);
}
const body=new T.Group(),arms=[],elbows=[],wrists=[];
for(const s of [-1,1]){const a=new T.Bone(),e=new T.Bone(),w=new T.Bone();a.position.set(s*.49,1.56,0);e.position.set(s*.10,-.38,0);w.position.set(0,-.326,0);body.add(a);a.add(e);e.add(w);arms.push(a);elbows.push(e);wrists.push(w);}
for(const kind of ['crate','barrel'])for(const rotation of [0,.8,1.6,2.4]){
 const root=new T.Mesh(kind==='crate'?new T.BoxGeometry(.75,.75,.75):new T.CylinderGeometry(.36,.36,.85));root.position.set(0,1.46,.53);root.rotation.y=rotation;
 const before=root.position.toArray(),q=root.quaternion.toArray();for(const b of [...arms,...elbows,...wrists])b.rotation.set(0,0,0);
 const result=poseCarry242(T,{body,arms,elbows,wrists,prop:{m:root},pose:sampleCarry242(kind,1)});assert.equal(result.length,2);assert(result.every(r=>Number.isFinite(r.error)&&r.error<.05),JSON.stringify(result));assert(result[0].contact[0]<result[1].contact[0],JSON.stringify(result));assert.deepEqual(root.position.toArray(),before);assert.deepEqual(root.quaternion.toArray(),q);
 for(const b of [...arms,...elbows,...wrists])assert(b.quaternion.toArray().every(Number.isFinite));
}
const state=createCarry242();const cargo={cargo:true};assert.equal(stepCarry242(state,.016,{prop:cargo,progress:1}).label,'carry');assert.equal(stepCarry242(state,.016,{}).label,'setdown-recovery');for(let i=0;i<20;i++)stepCarry242(state,.016,{});assert.equal(state.pose,null);
console.log('PASS object-specific lift curves, grip contact, stable transform and visual set-down recovery');
