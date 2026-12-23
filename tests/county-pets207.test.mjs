import assert from 'node:assert/strict';
import {COUNTY_PET_DATA_207 as D} from '../county-pet-data207.js';
import {createCountyPet207} from '../county-pets207.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
for(const species of ['dog','cat']){
 const d=D[species],ix=new Uint16Array(bytes(d.i).buffer),adj=Array.from({length:d.vertices},()=>[]),edges=new Map();
 for(let i=0;i<ix.length;i+=3)for(let n=0;n<3;n++){const a=ix[i+n],b=ix[i+(n+1)%3],key=a<b?a+':'+b:b+':'+a;edges.set(key,(edges.get(key)||0)+1);adj[a].push(b);adj[b].push(a);}
 assert([...edges.values()].every(n=>n===2),species+' watertight');
 const seen=new Set([0]),pending=[0];while(pending.length){for(const a of adj[pending.pop()])if(!seen.has(a)){seen.add(a);pending.push(a)}}assert.equal(seen.size,d.vertices,species+' continuous');
 const group=new T.Group(),pet=createCountyPet207(T,species);group.add(pet.root);
 const w=pet.mesh.geometry.attributes.skinWeight;
 for(let i=0;i<w.count;i++)assert(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-5);
 assert(pet.mesh.isSkinnedMesh&&pet.skeleton.bones.length===21);
 const initial=pet.metrics();let pose=0,maxGround=0,minGround=1,changed=0;const p=new T.Vector3(),before=new T.Vector3(),after=new T.Vector3();
 const base=pet.mesh.geometry.attributes.position;const samples=[];
 for(let k=0;k<base.count;k+=17){p.fromBufferAttribute(base,k);pet.mesh.applyBoneTransform(k,before.copy(p));samples.push([k,before.clone()]);}
 for(let i=0;i<480;i++){
  const speed=i<80?0:i<380?(species==='dog'?.84:.60):0;
  pet.update(1/60,{speed,alert:.3+.3*Math.sin(i/40),look:.25*Math.sin(i/70)});
  group.updateMatrixWorld(true);const m=pet.metrics();assert(m.finite);pose=Math.max(pose,...m.legPose.map(x=>Math.abs(x[0])+Math.abs(x[1])));
  // For actual body vertices below 3cm at rest, at least one stance paw remains close to ground.
  let sole=1;
  for(const [k,b] of samples){p.fromBufferAttribute(base,k);if(p.y<.046){pet.mesh.applyBoneTransform(k,after.copy(p));sole=Math.min(sole,after.y);if(b.distanceTo(after)>.005)changed++;}}
  if(sole<1){minGround=Math.min(minGround,sole);maxGround=Math.max(maxGround,sole);}
 }
 assert(pose>.08&&changed>100&&minGround>-.045&&maxGround<.09);
 assert.notDeepEqual(initial.legPose,pet.metrics().legPose);
 console.log('PASS',species,'continuous weighted art',d.vertices,'vertices,',d.bones.length,'bones, movement',changed,'and stance sole',minGround,maxGround);
}
