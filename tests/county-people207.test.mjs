import assert from 'node:assert/strict';
import {createCountyPerson207,COUNTY_PEOPLE207_ROLES} from '../county-people207.js';
import {COUNTY_PEOPLE_DATA} from '../county-people-data207.js';
import {createPerformance,poseCivilian} from '../motion-quality.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const scene=new T.Scene(),results=[];
for(let i=0;i<6;i++){
 const d=COUNTY_PEOPLE_DATA[i];
 for(const data of [d.body,d.head]){
  const idx=new Uint16Array(bytes(data.i).buffer),edges=new Map(),adj=Array.from({length:data.vertices},()=>[]);
  for(let j=0;j<idx.length;j+=3)for(let k=0;k<3;k++){const a=idx[j+k],b=idx[j+(k+1)%3],key=a<b?a+':'+b:b+':'+a;edges.set(key,(edges.get(key)||0)+1);adj[a].push(b);adj[b].push(a)}
  assert([...edges.values()].every(v=>v===2),'closed model surface');
  const seen=new Set([0]),q=[0];while(q.length)for(const n of adj[q.pop()])if(!seen.has(n)){seen.add(n);q.push(n)}
  assert.equal(seen.size,data.vertices,'continuous sculpt');
 }
 const a=new T.Group();scene.add(a);const person=createCountyPerson207(T,a,i);
 const b=new T.Group(),other=createCountyPerson207(T,b,i);scene.add(b);
 assert.equal(person.mesh.geometry,other.mesh.geometry,'cached template');
 assert.notEqual(person.skeleton,other.skeleton,'independent movement rig');
 assert(person.mesh.isSkinnedMesh&&person.skeleton.bones.length===12);
 const w=person.mesh.geometry.attributes.skinWeight;
 let mixed=0;for(let j=0;j<w.count;j++){assert(Math.abs(w.getX(j)+w.getY(j)+w.getZ(j)+w.getW(j)-1)<.00002);if(w.getY(j)>.01)mixed++}
 assert(mixed>400);
 const pose=createPerformance('Civilian',i);for(let j=0;j<90;j++){poseCivilian(T,person,pose,1/60,1.2);person.updateArt(1/60);scene.updateMatrixWorld(true);person.skeleton.update();}
 assert(person.skeleton.boneMatrices.every(Number.isFinite));
 const probe=new T.Vector3();let far=0;const pos=person.mesh.geometry.attributes.position;
 for(let j=0;j<pos.count;j+=27){probe.fromBufferAttribute(pos,j);person.mesh.applyBoneTransform(j,probe);assert([probe.x,probe.y,probe.z].every(Number.isFinite));far=Math.max(far,probe.length())}
 assert(far<2.2,'no blown-out limbs');
 results.push({name:COUNTY_PEOPLE207_ROLES[i],body:person.metrics().bodyVertices,face:person.metrics().faceVertices,mixed});
}
console.log('PASS six distinct closed character body and face meshes, cached assets, independent real moving bone rigs',results);
