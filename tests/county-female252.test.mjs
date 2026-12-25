import assert from 'node:assert/strict';
import {createCountyPerson207} from '../county-people207.js';
import {createCountyFemale252} from '../county-female252.js';
import {createPerformance,poseCivilian} from '../motion-quality.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const scene=new T.Scene(),owner=new T.Group();scene.add(owner);
const model=createCountyPerson207(T,owner,5),state=createPerformance('Civilian',5);
assert.equal(model.skeleton.bones.length,12);assert.equal(model.garments.length,4);assert.equal(model.metrics().bodyVertices,9201);
const style=['county',0xe5b597,0x594034,0x4d7d70,0x776a83,0x533c36,0x5f7878,[.97,.963,.98]];
const art=createCountyFemale252(T,style);assert.equal(art.pieces.length,4);assert.equal(art.sourceCount,9201);assert.equal(art.pieces.find(p=>p.kind==='shoes').geometry.userData.shoeThroatRings,10);
for(const part of model.garments){const {position,normal,skinWeight,skinIndex}=part.geometry.attributes;assert(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite));for(let i=0;i<skinWeight.count;i++){const q=skinWeight.getX(i)+skinWeight.getY(i)+skinWeight.getZ(i)+skinWeight.getW(i);assert(Math.abs(q-1)<.0001);assert([skinIndex.getX(i),skinIndex.getY(i),skinIndex.getZ(i),skinIndex.getW(i)].every(v=>v>=0&&v<12));}}
let count=0;const probe=new T.Vector3();
for(const speed of [0,.6,1.6,2,0])for(let n=0;n<36;n++){poseCivilian(T,model,state,1/60,speed);model.updateArt(1/60);scene.updateMatrixWorld(true);model.skeleton.update();for(const part of model.garments){const a=part.geometry.attributes.position;for(let i=0;i<a.count;i+=17){probe.fromBufferAttribute(a,i);part.applyBoneTransform(i,probe);assert(probe.toArray().every(Number.isFinite)&&probe.length()<2.5);count++;}}}
const skin=art.pieces.find(p=>p.kind==='skin').geometry,p=skin.attributes.position,m=skin.attributes.countyFemaleMask252;
for(let i=0;i<p.count;i++)if(m.getX(i)>.22){const y=p.getY(i),x=Math.abs(p.getX(i));assert(y>1.35||x>.21,'only exposed neck, forearm, and hands');}
console.log('PASS exact 12-bone County female skin weights, four separate fitted garments, boot throat geometry and',count,'finite transformed pose samples');
