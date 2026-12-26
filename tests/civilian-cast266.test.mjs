import assert from 'node:assert/strict';
import {CIVILIAN_DESIGNS266,COMIC_TROUBLEMAKER_DESIGNS266,extraCivilianDesign266} from '../civilian-designs266.js';
import {createCountyPerson207,COUNTY_PEOPLE207_ROLES} from '../county-people207.js';
import {createCivilian249} from '../civilian-cast249.js?v=267';
import {createPerformance,poseCivilian} from '../motion-quality.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
assert(CIVILIAN_DESIGNS266.length>=10);
assert.equal(COUNTY_PEOPLE207_ROLES.length,15);
assert.deepEqual(COMIC_TROUBLEMAKER_DESIGNS266.map(d=>d.style),[12,13,14]);
const scene=new T.Scene(),geometries=new Set(),faces=new Set(),wardrobes=new Set(),roles=new Set();
for(let style=6;style<=14;style++){
 const d=extraCivilianDesign266(style),p=new T.Group(),q=new T.Group();scene.add(p,q);
 const one=createCountyPerson207(T,p,style),two=createCivilian249(T,q,d,false),m=one.metrics();
 assert.equal(one.index,style);assert.equal(one.role,d.label);assert.equal(m.style,style);
 assert.equal(one.root.userData.countyDesign,style);assert.equal(m.wardrobe266,d.wardrobe);
 assert.deepEqual(m.palette,[d.shirt,d.pants,d.hair,d.skin]);assert.equal(m.bones,12);
 assert(one.skeleton!==two.skeleton&&one.mesh.geometry===two.mesh.geometry&&one.face.geometry===two.face.geometry,'templates shared, rigs independent');
 assert(one.wardrobe.geometry===two.wardrobe.geometry);
 assert(m.wardrobeVertices>300&&m.bodyVertices>4000&&m.faceVertices>2000);
 for(const mesh of [one.mesh,one.wardrobe,...one.garments]){
  const a=mesh.geometry.attributes.skinWeight;
  for(let j=0;j<a.count;j++){let sum=a.getX(j)+a.getY(j)+a.getZ(j)+a.getW(j);assert(Math.abs(sum-1)<.00003);}
 }
 const perf=createPerformance('Civilian',style),v=new T.Vector3();
 for(let frame=0;frame<48;frame++){poseCivilian(T,one,perf,1/60,frame<16?0:frame<32?1.2:0);one.updateArt(1/60);scene.updateMatrixWorld(true);one.skeleton.update();assert(one.metrics().finite);}
 for(let i=0;i<one.wardrobe.geometry.attributes.position.count;i+=19){one.wardrobe.applyBoneTransform(i,v.fromBufferAttribute(one.wardrobe.geometry.attributes.position,i));assert(v.toArray().every(Number.isFinite)&&v.length()<2.4);}
 roles.add(one.role);faces.add(one.face.geometry);wardrobes.add(one.wardrobe.geometry);geometries.add(one.mesh.geometry);console.log(style,m.role,m.wardrobeVertices,m.faceVertices,m.portraitAccessories);
}
assert.equal(roles.size,9);assert.equal(faces.size,9);assert.equal(wardrobes.size,9);assert(geometries.size>=3);
console.log('PASS 15 County IDs, 11 generic designs and 3 distinct comic cast models, independent animated rigs/templates shared, proper weights');
