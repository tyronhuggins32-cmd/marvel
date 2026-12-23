import assert from 'node:assert/strict';
import {makeSecondarySpring,stepSecondarySpring,constrainDisplacement,bindSecondarySurface,createMotionTracker} from '../character-secondary.js';
const T=await import(process.env.THREE_MODULE_PATH||'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
for(const dt of [1/120,1/60,1/30,.085]){
 const s=makeSecondarySpring({max:.035,stiffness:92,damping:13});
 for(let i=0;i<240;i++){stepSecondarySpring(s,dt,[.3*Math.sin(i*.2),-.2,.1]);assert(Math.hypot(...s.x)<=s.max+1e-10);assert(s.x.every(Number.isFinite))}
 for(let i=0;i<Math.ceil(3/dt);i++)stepSecondarySpring(s,dt,[0,0,0]);
 assert(Math.hypot(...s.x)<.00001,'spring must settle');
}
for(let i=0;i<360;i++){
 const theta=i*Math.PI/180,n=[Math.cos(theta),0,Math.sin(theta)],d=constrainDisplacement(.075,-.05,-.11,...n,.03);
 assert(d[0]*n[0]+d[2]*n[2]>-1e-9,'inward displacement rejected');assert(Math.hypot(...d)<=.030001);
}
const root=new T.Group(),mesh=new T.Mesh(new T.SphereGeometry(.13,24,18),new T.MeshStandardMaterial());root.add(mesh);
const rest=mesh.geometry.attributes.position.array.slice(),nor=mesh.geometry.attributes.normal.array.slice(),p=bindSecondarySurface(T,mesh,{kind:'cloth',max:.018});
for(let i=0;i<80;i++){root.position.x=i*.045;root.rotation.y=.21*Math.sin(i*.06);p.step(1/60);}
let m=p.metrics();assert(m.peak>.001&&m.peak<=.018001);assert(m.changed>100);assert(m.minDot>=-1e-6);
const verts=mesh.geometry.attributes.position.array;for(let i=0;i<verts.length;i+=3){const d=[verts[i]-rest[i],verts[i+1]-rest[i+1],verts[i+2]-rest[i+2]],dot=d[0]*nor[i]+d[1]*nor[i+1]+d[2]*nor[i+2];assert(dot>=-.000001);assert(Math.hypot(...d)<=.018001)}
for(let i=0;i<220;i++)p.step(1/60);assert(p.metrics().peak<.0001);
const tracker=createMotionTracker(T,root);tracker.sample(1/60);root.position.x+=100;const tele=tracker.sample(1/60);assert.equal(tele.speed,0);assert.equal(Math.hypot(...tele.acceleration),0);
const hair=new T.Mesh(new T.SphereGeometry(.13,20,20),new T.MeshStandardMaterial());root.add(hair);const h=bindSecondarySurface(T,hair,{kind:'hair',center:[0,0,0],max:.04,mask:()=>1});
const base=hair.geometry.attributes.position.array.slice();for(let i=0;i<80;i++){root.position.z=i*.06;root.rotation.y=.5*Math.sin(i*.08);h.step(1/60)}
assert(h.metrics().peak>.002);assert(h.metrics().peak<=.040001);
const now=hair.geometry.attributes.position.array;for(let i=0;i<now.length;i+=3){assert(Math.hypot(now[i],now[i+1],now[i+2])>=Math.hypot(base[i],base[i+1],base[i+2])-1e-6,'hair motion must not move inside radial scalp envelope');}
console.log('PASS: timestep stability, capped springs, rest settling, teleport rejection, outward clothing and radial hair constraints, actual mesh vertices.');
const {bindAccessoryPendulum}=await import('../character-secondary.js');
const shoulder=new T.Group(),satchel=new T.Group();shoulder.add(satchel);const strapGeo=new T.BufferGeometry();
strapGeo.setAttribute('position',new T.Float32BufferAttribute([-.18,1.79,-.11,.34,.92,.12,.45,1.02,.13],3));strapGeo.setIndex([0,1,2]);strapGeo.computeVertexNormals();
const strap=new T.Mesh(strapGeo,new T.MeshStandardMaterial());satchel.add(strap);const cp=bindAccessoryPendulum(T,satchel,{pivot:[-.18,1.79,-.11],mask:({y})=>Math.max(0,Math.min(1,(1.67-y)/.47)),max:.055});const before=strap.geometry.attributes.position.array.slice();
for(let i=0;i<60;i++){shoulder.position.x=i*.06;cp.step(1/60);}
assert(cp.metrics().peak>.005);assert(cp.metrics().peak<=.055001);assert.equal(strap.geometry.attributes.position.getX(0),before[0]);assert.equal(strap.geometry.attributes.position.getY(0),before[1]);assert.equal(strap.geometry.attributes.position.getZ(0),before[2]);assert(cp.metrics().changed>=1);
console.log('PASS accessory root movement, pinned shoulder endpoint, bounded free satchel motion.');
