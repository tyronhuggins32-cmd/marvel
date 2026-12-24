import assert from 'node:assert/strict';
import {createJohnnyV150} from '../johnny-model-v150.js';
import {createJohnnySkeletonAnimator} from '../johnny-skeleton-animator209.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){}}),createElement:()=>({width:128,height:128,getContext(){return new Proxy({},{get:(o,k)=>o[k]||(()=>{})})}})};
const world=new T.Group(),hero=new T.Group();world.add(hero);
const rig=createJohnnyV150(T,hero),anim=createJohnnySkeletonAnimator(rig);
const geo=rig.body.geometry,{skinIndex:si,skinWeight:sw,position:pos}=geo.attributes;
const counts=Array(66).fill(0),mass=Array(66).fill(0);
for(let i=0;i<si.count;i++)for(let k=0;k<4;k++){const id=si.array[i*4+k],w=sw.array[i*4+k];if(w>.05)counts[id]++;mass[id]+=w;}
for(const group of rig.armArticulations)for(const bone of Object.values(group)){const i=rig.bones.indexOf(bone);assert(counts[i]>50,'unweighted new joint '+bone.name);assert(mass[i]>12);console.log(bone.name,'weighted vertices:',counts[i]);}
const expected=rig.hands.map((h,i)=>{const sign=i?1:-1;return new T.Vector3(sign*.373,.85,.005)});
world.updateMatrixWorld(true);
for(let i=0;i<2;i++)assert(rig.hands[i].wrist.getWorldPosition(new T.Vector3()).distanceTo(expected[i])<1e-6,'legacy wrist rest position');
function cycle(dt){
 const h=new T.Group();world.add(h);const r=createJohnnyV150(T,h),a=createJohnnySkeletonAnimator(r),samples=[];
 for(let t=0;t<3-.00001;t+=dt){
  for(let i=0;i<2;i++){
   const d=t<1.5?0:1,shoulder=Math.cos(t*8+i*Math.PI)*(.35+d*.30);
   const [x,e,z]=a.armTargets(i,dt,{shoulder,bend:-.22-d*.35,spread:.045+d*.07,ordinary:true,motion:1,run:d,accel:t<.1?10:0});
   r.jArms[i].a.rotation.set(x,0,(i?1:-1)*z);r.jArms[i].elbow.rotation.x=e;
   assert(Number.isFinite(x)&&Number.isFinite(e)&&Number.isFinite(z));assert(Math.abs(x)<1&&Math.abs(z)<.3);
  }
  a.update(dt,{grounded:true,motion:1,phase:t*.9,run:t<1.5?0:1,speed:t<1.5?2.5:7,time:t});
 }
 const target={shoulder:-1.5,bend:-.05,spread:.09,ordinary:false};
 for(let i=0;i<2;i++)assert.deepEqual(a.armTargets(i,dt,target),[-1.5,-.05,.09]);
 a.update(dt,{grounded:false,flying:true,speed:30,ordinary:false});
 for(const group of r.armArticulations)for(const bone of Object.values(group))assert(bone.rotation.toArray().slice(0,3).every(x=>x===0));
 return r.jArms[0].a.rotation.x;
}
const a=cycle(1/60),b=cycle(1/30);
assert(Math.abs(a-b)<.13,'30/60 fps spring parity');
console.log('PASS: six newly weighted anatomical joints, unchanged wrist bind, finite gravity response, 30/60 fps parity, existing non-travel poses bypass travel spring.');
