import assert from 'node:assert/strict';
import {createCountyPerson207} from '../county-people207.js';
import {COUNTY_PEOPLE_DATA} from '../county-people-data207.js';
import {createPerformance,poseCivilian} from '../motion-quality.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
for(let i=0;i<COUNTY_PEOPLE_DATA.length;i++){
 const scene=new T.Scene(),p=createCountyPerson207(T,scene,i),clone=createCountyPerson207(T,scene,i);
 const g=p.wardrobe.geometry,body=p.mesh.geometry;
 assert(p.wardrobe.isSkinnedMesh,'raised fabric relief is skinned');
 assert.equal(p.wardrobe.skeleton,p.skeleton);
 assert.equal(clone.wardrobe.geometry,g,'garments shared by design');
 assert.notEqual(clone.wardrobe.skeleton,p.skeleton,'independent posed garment');
 assert(p.mesh.frustumCulled&&p.mesh.boundingSphere.radius>=1.3,'safe character culling bound');
 assert(g.attributes.position.count>450&&g.index.count>900);
 assert(g.boundingBox.min.y>.35&&g.boundingBox.max.y<1.48,'no unplaced garment');
 for(let j=0;j<g.attributes.skinWeight.count;j++){
  const q=g.attributes.skinWeight;
  assert(Math.abs(q.getX(j)+q.getY(j)+q.getZ(j)+q.getW(j)-1)<.00001);
 }
 for(const q of [body,p.face.geometry])assert(q.index.count/3<10000,'performance-target lower triangle count');
 const src=body.attributes.position,shape=COUNTY_PEOPLE_DATA[i].shape;
 let reach=0;
 for(let j=0;j<src.count;j++){
  const s=Math.sign(src.getX(j)),x=src.getX(j)-s*shape.shoulder,y=src.getY(j)-1.36,z=src.getZ(j);
  const localY=y*Math.cos(.49)-x*s*Math.sin(.49);
  const localX=x*Math.cos(.49)+y*s*Math.sin(.49);
  if(Math.abs(localX)<.065&&Math.abs(z)<.065&&src.getY(j)>.70)reach=Math.min(reach,localY);
 }
 assert(reach<-.58,'distinct sculpted fingertip extension');
 const perf=createPerformance('Civilian',i),v=new T.Vector3();let max=0;
 for(let frame=0;frame<90;frame++){
  poseCivilian(T,p,perf,1/60,1.4);
  p.updateArt(1/60);
  scene.updateMatrixWorld(true);p.skeleton.update();
  for(let j=0;j<g.attributes.position.count;j+=20){v.fromBufferAttribute(g.attributes.position,j);p.wardrobe.applyBoneTransform(j,v);assert([v.x,v.y,v.z].every(Number.isFinite));max=Math.max(max,v.length())}
 }
 assert(max<2.2,'robe detail follows walking rig without instability');
 console.log(i,p.role,'body triangles',body.index.count/3,'head',p.face.geometry.index.count/3,'relief triangles',g.index.count/3,'finger reach',reach.toFixed(3));
}
console.log('PASS scaled cached six character sculpts, garment skinning and animation, fingertip reach, bounded frustum culling');
