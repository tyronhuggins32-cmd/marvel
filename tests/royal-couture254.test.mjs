import assert from 'node:assert/strict';
import {createRoyalCouture254,ROYAL_COUTURE254} from '../royal-couture254.js';
const T=await import(process.env.THREE_MODULE_PATH||'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
for(const [id,c] of Object.entries(ROYAL_COUTURE254)){
 const root=new T.Group(),bone=(p,x,y,z=0)=>{const n=new T.Bone();n.position.set(x,y,z);p.add(n);return n;};
 const body=bone(root,0,.805),head=bone(body,0,.455),arms=[],legs=[];
 for(const s of [-1,1]){
  const shoulder=bone(body,s*.205*c.w,.315),elbow=bone(shoulder,0,-.256),hand=bone(elbow,0,-.205);
  const hip=bone(body,s*.094*c.w,-.086),knee=bone(hip,0,-.378),toe=bone(knee,0,-.273);
  arms.push({shoulder,elbow,hand});legs.push({hip,knee,toe});
 }
 const m=createRoyalCouture254(T,id,body,head,arms,legs);
 assert.equal(m.skeleton.bones.length,14);
 assert.equal(m.meshes.length,4);
 let count=0,handVerts=0,error=0,lowest=Infinity;
 for(const mesh of m.meshes){const g=mesh.geometry,w=g.attributes.skinWeight,j=g.attributes.skinIndex;assert.ok(g.attributes.position.count>300);for(let i=0;i<w.count;i++){const a=[w.getX(i),w.getY(i),w.getZ(i),w.getW(i)];error=Math.max(error,Math.abs(1-a.reduce((a,b)=>a+b,0)));assert.ok(a.every(v=>v>=0&&v<=1));if([j.getX(i),j.getY(i),j.getZ(i),j.getW(i)].some((b,k)=>b>=12&&a[k]>.4))handVerts++;}assert.ok(g.boundingBox.min.y>=-.806);}
 for(let k=0;k<36;k++){
  const t=k*Math.PI/18;body.rotation.z=.015*Math.sin(t);
  for(let i=0;i<2;i++){const arm=arms[i],leg=legs[i],s=i?1:-1;arm.shoulder.rotation.set(.32*s*Math.sin(t),0,s*.10);arm.elbow.rotation.x=-.18-.11*Math.sin(t)*s;arm.hand.rotation.x=.04*s*Math.cos(t);leg.hip.rotation.x=.28*Math.sin(t)*s;leg.knee.rotation.x=.22*Math.max(0,-Math.sin(t)*s);leg.toe.rotation.x=-.08*Math.cos(t);}
  root.updateMatrixWorld(true);m.skeleton.update();
  for(const mesh of m.meshes){for(let i=0;i<mesh.geometry.attributes.position.count;i+=17){const v=mesh.getVertexPosition(i,new T.Vector3());assert.ok(v.toArray().every(Number.isFinite));lowest=Math.min(lowest,mesh.localToWorld(v).y);count++;}}
 }
 assert.ok(handVerts>100);assert.ok(error<1e-6);assert.ok(lowest>-.08);
 console.log(id,{count,handVerts,error,lowest});
}
console.log('PASS all four fitted costumes, normalized skinning and bounded locomotion poses');
