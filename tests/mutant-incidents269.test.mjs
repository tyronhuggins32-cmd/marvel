import assert from 'node:assert/strict';
import {MUTANT_INCIDENTS269,stepMutantIncidentActor269,createMutantIncidentActor269,disposeMutantIncidentActor269} from '../county-mutant-incidents269.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
assert.equal(MUTANT_INCIDENTS269.length,30);
for (const key of ['id','title','report','resolved']) assert.equal(new Set(MUTANT_INCIDENTS269.map(q=>q[key])).size,30);
for (const activity of ['observe','reassure','scan','guide','clear']) assert.equal(MUTANT_INCIDENTS269.filter(q=>q.activity===activity).length,6);
for (let kind=0;kind<6;kind++) assert.equal(MUTANT_INCIDENTS269.filter(q=>q.kind===kind).length,5);
const root=new T.Group();
for (const entry of MUTANT_INCIDENTS269) {
 const actor=createMutantIncidentActor269(T,root,entry,{x:0,y:0,z:0});
 assert(actor.rig.skeleton?.bones?.length>3);
 for(let i=0;i<30;i++)stepMutantIncidentActor269(actor,.05,{phase:'observed'});
 assert(!actor.marker.visible);
 let done=false;
 for(let i=0;i<300;i++){
  const result=stepMutantIncidentActor269(actor,.05,{phase:'escort'});
  if(result.done){done=true;break;}
 }
 assert(done,entry.id);
 assert(actor.marker.visible);
 assert(actor.g.position.toArray().every(Number.isFinite));
 assert(actor.g.position.length()<3);
 assert(actor.rig.skeleton.boneMatrices.every(Number.isFinite));
 disposeMutantIncidentActor269(actor);
}
assert.equal(root.children.length,0);
const entry=MUTANT_INCIDENTS269[0],actor=createMutantIncidentActor269(T,root,entry,{x:0,y:0,z:0});
for(let i=0;i<300;i++)stepMutantIncidentActor269(actor,.05,{phase:'escort',clear:(x,z)=>z>-.5});
assert(actor.g.position.z>-.5);
disposeMutantIncidentActor269(actor);
console.log('30 distinct authored mutant incidents, 6 creature skeletons, 5 activity families, bounded motion and cleanup verified.');