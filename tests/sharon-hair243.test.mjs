import assert from 'node:assert/strict';
import {SHARON_GROOM229} from '../sharon-groom229.js';
import {SHARON_HEAD229} from '../sharon-head229.js';
import {createSharonHair243} from '../sharon-hair243.js';
const T=await import(process.env.THREE_MODULE_PATH||'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function geo(data){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(new Int16Array(bytes(data.p).buffer),n=>n/10000),3));
 g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(data.i).buffer),1));g.computeVertexNormals();return g;
}
function fixture(){
 const scene=new T.Scene(),head=new T.Group(),hair=new T.Mesh(geo(SHARON_GROOM229),new T.MeshBasicMaterial());
 scene.add(head);head.add(hair);const rest=hair.geometry.attributes.position.array.slice(),face=geo(SHARON_HEAD229),solver=createSharonHair243(T,hair,face);
 return {scene,head,hair,rest,solver,face,step(dt,state={},motion={}){head.position.set(motion.x||0,motion.y||0,motion.z||0);head.rotation.set(motion.rx||0,motion.ry||0,motion.rz||0);solver.step(dt,state);return solver.metrics();}};
}
function verify(f){
 const p=f.hair.geometry.attributes.position.array,m=f.solver.metrics();
 assert.equal(p.length,f.rest.length);assert(p.every(Number.isFinite));assert(m.finite);
 assert(m.peak<=.03801);assert(m.midPeak<=.01801);assert(m.tipPeak<=.03801);
 assert(m.minRadial>-.000005);assert(m.minCollar>-.000005);
 const pinned=f.rest;let deep=0,active=0,maxMovement=0,minimumRadius=0;
 for(let i=0;i<p.length;i+=3){
  const dx=p[i]-pinned[i],dy=p[i+1]-pinned[i+1],dz=p[i+2]-pinned[i+2],d=Math.hypot(dx,dy,dz);
  if(pinned[i+1]>=.075)assert.equal(d,0,'crown never drifts');
  if(pinned[i+1]>=-.015&&pinned[i+2]>.075)assert(d<.0001,'front fringe protected');
  if(pinned[i+1]<-.246){assert(dy>=-.00001,'nape cannot fall through collar');deep=Math.max(deep,d);}
  if(d>1e-5)active++;maxMovement=Math.max(maxMovement,d);
  const r0=Math.hypot(pinned[i],pinned[i+2]+.025),r1=Math.hypot(p[i],p[i+2]+.025);
  minimumRadius=Math.min(minimumRadius,r1-r0);
 }
 assert(minimumRadius>-.000005,'actual displaced vertex must not move inward');
 assert(Math.abs(maxMovement-m.peak)<.000002);return {deep,active,maxMovement};
}
const f=fixture(),dt=1/60;
assert.equal(f.solver.bones.length,24);assert.equal(f.solver.metrics().vertices,SHARON_GROOM229.vertices);
assert(f.solver.metrics().pinned>3500&&f.solver.metrics().flexible>4000);
f.step(dt);assert.equal(verify(f).maxMovement,0);
// Standing -> actual walking translation, acceleration, treadmill-like
// head bob, pivot, sprint stop, and rest. No arbitrary time-only movement.
let x=0,z=0,angle=0,speed=0,seen=0,collisions=0,deep=0,mid=0,tip=0;
for(let i=0;i<300;i++){
 const t=i*dt,target=i<65?2.25:i<165?4.8:i<215?3.1:0;
 speed+=(target-speed)*(1-Math.exp(-dt*7));
 if(i>90&&i<132)angle+=dt*3.2;
 if(i>170&&i<205)angle-=dt*3.7;
 x+=Math.sin(angle)*speed*dt;z+=Math.cos(angle)*speed*dt;
 const motion={x,y:1.74+Math.sin(t*15)*.008*Math.min(1,speed/2),z,ry:angle,rx:.02*Math.sin(t*11)*Math.min(1,speed/2),rz:.025*Math.cos(t*9)*Math.min(1,speed/2)};
 const m=f.step(dt,{exertion:speed/5},motion);
 const v=verify(f);seen=Math.max(seen,v.maxMovement);deep=Math.max(deep,v.deep);collisions+=m.collisionCorrections;mid=Math.max(mid,m.midPeak);tip=Math.max(tip,m.tipPeak);
}
assert(seen>.012&&seen<.039,'visible yet restrained motion');
assert(deep>.009,'feathered ends actually move');
assert(collisions>0,'inward collision constraint actually exercised');
assert(tip>mid*.93,'outer lengths move independently');
for(let i=0;i<180;i++)f.step(dt,{},{x,y:1.74,z,ry:angle});
assert(verify(f).maxMovement<.0002,'hair settles at rest');
f.step(dt,{},{x:x+10,y:1.74,z,ry:angle});
assert.equal(verify(f).maxMovement,0,'teleport resets without a whip');
console.log('PASS pinned scalp, face/fringe, radial and collar collision, layered spring movement, motion/stop and teleport',{peak:seen,deep,mid,tip,collisions,metrics:f.solver.metrics()});

// Stability at lower frame cadence, abrupt turn and extreme displacement
// with an actual finite pose. No reliance on synthesizing a movement path.
for(const h of [1/30,1/90,.05]){
 const g=fixture();g.step(h);let peak=0;
 for(let i=1;i<90;i++){
  const t=i*h;const m=g.step(h,{exertion:.93},{x:Math.min(t*4,4),z:.13*Math.sin(t*10),y:1.7+.05*Math.sin(t*16),ry:Math.sin(t*3)*1.15});
  peak=Math.max(peak,verify(g).maxMovement);
 }
 assert(peak>.010&&peak<=.03801);
}
console.log('PASS bounded integration at 20/30/90 Hz.');
