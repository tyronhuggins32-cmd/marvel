import assert from 'node:assert/strict';
import {createEnvironmentalFireVFX244,FIRE_ART244,artAnchor244} from '../environment-fire-vfx244.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
for(const mobile of [false,true]){
 const scene=new T.Scene(),vfx=createEnvironmentalFireVFX244(T,scene,{mobile});
 const target=Object.keys(FIRE_ART244).map((kind,i)=>{const m=new T.Mesh(new T.BoxGeometry(1+i*.4,.6+i*.4,1+i*.25),new T.MeshStandardMaterial());m.position.set(i*4,2,0);scene.add(m);return {kind,m,lit:true};});
 for(let i=0;i<160;i++){for(const t of target)t.m.position.z+=.002;vfx.update(1/60,target);}
 assert.equal(vfx.metrics().presentation,'folded-ink-sheets-and-sculpted-smoke');assert.equal(vfx.metrics().burning,6);assert.equal(new Set(vfx.metrics().profiles).size,6);
 for(const t of target){
  const a=t.fireArt;assert(a.flames.geometry.attributes.position.count>30);assert(a.smoke.geometry.type==='SphereGeometry');assert(a.flames.material.vertexShader.includes('projectionMatrix*modelViewMatrix*instanceMatrix'));assert(!a.flames.material.vertexShader.includes('center+vec4'));const axes=[];for(let i=0;i<a.flames.count;i++){let mat=new T.Matrix4();a.flames.getMatrixAt(i,mat);axes.push(Math.atan2(mat.elements[8],mat.elements[10]));}assert(new Set(axes.map(x=>x.toFixed(2))).size>3);assert.equal(a.profile,FIRE_ART244[t.kind]);assert(Math.abs(a.root.position.x-t.m.position.x)<1e-6);
  for(const m of [a.flames,a.smoke,a.embers,a.halo]){
   assert(m.isInstancedMesh);assert(m.instanceMatrix.array.every(Number.isFinite));assert(m.geometry.attributes.effectData.array.every(Number.isFinite));
   const data=m.geometry.attributes.effectData;for(let j=0;j<data.count;j++){assert(data.getY(j)>=0&&data.getY(j)<1);assert(data.getW(j)>=0&&data.getW(j)<=1);}
  }
 }
 const seen=new Set(target.map(t=>t.fireArt.root));assert(seen.size===6);
 vfx.update(1/60,target.slice(0,4));assert.equal(vfx.metrics().burning,4);assert.equal(vfx.metrics().pooled,2);
 for(const t of target.slice(4))assert.equal(t.fx,null);
 vfx.update(1/60,target);assert.equal(vfx.metrics().allocations,6);
 const capacity=6*(mobile?46:76);assert(vfx.metrics().activeParticles<capacity);assert.equal(vfx.metrics().activeParticles,target.reduce((n,t)=>n+['flames','smoke','embers','halo'].reduce((sum,k)=>sum+t.fireArt[k].count,0),0));
 vfx.clear();assert.equal(vfx.metrics().activeParticles,0);assert.equal(vfx.metrics().pooled,6);
 const samples=Object.values(FIRE_ART244).map(p=>JSON.stringify(Array.from({length:5},(_,i)=>artAnchor244(p.layout,i,{x:3,y:2,z:4}))));
 assert(new Set(samples).size>=5);
 console.log('PASS',mobile?'mobile':'desktop','six art profiles, finite animated dimensional layers, exact attachment, bounded allocation and cleanup');
}
