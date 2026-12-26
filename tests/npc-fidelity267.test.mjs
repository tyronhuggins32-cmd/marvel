import assert from 'node:assert/strict';
import {refineNpcGeometry267,npcShoulderFit267,garmentRelief267,applyNpcMaterial267,surfaceKind267} from '../npc-fidelity267.js';
import {createCountyPerson207} from '../county-people207.js?v=267';
import {createPerformance,poseCivilian} from '../motion-quality.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const scene=new T.Scene();
for(let i=0;i<15;i++){
 const a=createCountyPerson207(T,scene,i),q=createCountyPerson207(T,scene,i);assert.equal(a.mesh.geometry,q.mesh.geometry);
 assert(a.root.userData.npcFidelity267.renderSurfaces>0);
 assert(a.root.userData.fittedShoulder267>=0&&a.root.userData.fittedShoulder267<=.038);
 for(const g of [a.mesh,a.wardrobe,...a.garments].map(m=>m.geometry)){
  assert(g.userData.npcFidelity267);
  const s=g.attributes.skinWeight;for(let k=0;k<s.count;k++){const total=s.getX(k)+s.getY(k)+s.getZ(k)+s.getW(k);assert(Math.abs(total-1)<.00003);}
 }
 const perf=createPerformance('Civilian',i);for(let t=0;t<100;t++){poseCivilian(T,a,perf,1/60,t<24?0:t<75?1.5:0);a.updateArt(1/60);}
 a.root.updateMatrixWorld(true);a.skeleton.update();assert(a.skeleton.boneMatrices.every(Number.isFinite));
}
assert(npcShoulderFit267(.25,false)===.038);
for(let k=0;k<500;k++){const y=k/500*1.6;for(const a of [0,.4,1])for(const kind of ['shirt','pants']){const d=garmentRelief267(.14,y,.1,kind,a);assert(d>=0&&d<=.007);}}
const g=new T.BoxGeometry(.2,.3,.2),count=g.attributes.position.count;
g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(count*4),4));const w=new Float32Array(count*4);for(let k=0;k<count;k++)w[k*4]=1;g.setAttribute('skinWeight',new T.BufferAttribute(w,4));
const old=g.attributes.position.array.slice(),newG=refineNpcGeometry267(T,g,{kind:'shirt',fit:.01,shoulder:.21});
assert.notEqual(g,newG);assert.deepEqual(g.attributes.position.array,old);assert.equal(newG.index.count,g.index.count);assert.deepEqual(newG.attributes.skinWeight.array,w);
assert.equal(refineNpcGeometry267(T,g,{kind:'shirt',fit:.01,shoulder:.21}),newG);
const m=new T.MeshStandardMaterial({color:0x7799aa});let called=0;m.onBeforeCompile=()=>{called++};
applyNpcMaterial267(m,'cloth');applyNpcMaterial267(m,'skin');const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <roughnessmap_fragment>\n#include <normal_fragment_maps>'};m.onBeforeCompile(shader);assert.equal(called,1);assert(shader.fragmentShader.includes('ffTwill267'));assert(shader.fragmentShader.includes('ffNorm267'));assert.equal((shader.vertexShader.match(/varying vec3 ffRest267/g)||[]).length,1);
console.log('PASS whole County roster, matching cached rig geometry, bounded cloth relief, untouched skin weights and material wrapper.');
