import assert from 'node:assert/strict';
import {createCountyPerson207} from '../county-people207.js';
import {createCivilian249} from '../civilian-cast249.js';
import {createPerformance,poseCivilian} from '../motion-quality.js';
import {createAnnualEnemy,createAnnualSighting256,applyComicEnemyPose,enemyComicClips} from '../annual-enemies.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const scene=new T.Scene();
for(let i=0;i<15;i++){
 const a=createCountyPerson207(T,scene,i);
 assert.equal(a.skeleton.bones.length,14);
 assert(a.arms.every(a=>a.wrist.isBone&&a.wrist.parent===a.elbow));
 const meshes=[a.mesh,a.wardrobe,...a.garments];
 let weighted=0;
 for(const m of meshes){const f=m.geometry.attributes.skinIndex,w=m.geometry.attributes.skinWeight;
  for(let j=0;j<f.count;j++){let total=0;for(let k=0;k<4;k++){const ix=f.array[j*4+k],v=w.array[j*4+k];assert(ix<14);total+=v;if(ix>=12&&v>.01)weighted++;}assert(Math.abs(total-1)<1e-5);}
 }
 assert(weighted>20);
 const perf=createPerformance('Civilian',i);
 for(let j=0;j<50;j++){poseCivilian(T,a,perf,1/60,j<30?1.5:0);a.updateArt(1/60)}
 assert(a.arms.every(a=>Math.abs(a.wrist.rotation.x)<=.101));
}
for(let i=0;i<13;i++){
 const e=i<7?createAnnualEnemy(T,{mutant:i<4,kind:i<4?i:i-4}):createAnnualSighting256(T,i-7),r=e.visualRig||e.rig;
 scene.add(e.g);e.g.position.set(5,0,-3);
 assert(r.skeleton.bones.length>=11);
 assert(r.skeletal.metrics().bound>20);
 assert(r.skeletal.metrics().blended>20);
 if(e.visualRig)for(let j=0;j<30;j++)applyComicEnemyPose(T,e,enemyComicClips(e.mutant,e.kind)[0],.35,1/60);
 else r.forearms.forEach(a=>a.rotation.x=-.45);
 scene.updateMatrixWorld(true);r.skeleton.update();
 let count=0;
 r.body.traverse(m=>{if(m.isSkinnedMesh){const p=m.geometry.attributes.position,v=new T.Vector3();for(let j=0;j<p.count;j+=Math.max(1,Math.floor(p.count/12))){v.fromBufferAttribute(p,j);m.applyBoneTransform(j,v);assert(v.toArray().every(Number.isFinite));count++;}}});
 assert(count>100);
}
console.log('PASS 15 civilian variants, weighted wrist joints, bounded secondary springs; seven enemy and six sighting skeletons; actual skinned vertex deformation finite.');
