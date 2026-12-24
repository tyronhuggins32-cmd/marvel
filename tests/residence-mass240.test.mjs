import assert from 'node:assert/strict';
import {CORE_MASSES240,OUTER_MASSES240,roofSpec240,roofShell240,roofHeight240,normalizedOuterWall240} from '../residence-shape240.js';
import {makeTownRoofs224,roofPoint224,roofVertical224,roofSpan224} from '../roof-contact224.js';
const T=await import(process.env.THREE_MODULE_PATH||'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
const profiles=[...CORE_MASSES240,...OUTER_MASSES240];
const signatures=new Set();
for(const [i,p] of profiles.entries()){
 const spec=roofSpec240({x:i*20,z:0,w:p.w||7.18,d:p.d||6.06*p.zScale+.74,base:p.h||3.4*p.yScale,rise:p.rise,mode:p.mode,side:i%2?1:-1});
 const mesh=new T.Mesh(roofShell240(T,spec),new T.MeshBasicMaterial({side:T.DoubleSide}));mesh.position.set(spec.x,spec.base,spec.z);mesh.updateMatrixWorld(true);
 const [roof]=makeTownRoofs224({core:[{id:'h'+i,roofSpec240:spec}]});
 signatures.add(spec.heights.map(x=>x.toFixed(2)).join(','));
 const ray=new T.Raycaster();
 for(let j=1;j<15;j++)for(let k=1;k<15;k++){
  const x=(j/16-.5)*spec.w+.037,z=(k/16-.5)*spec.d-.027,top=roofPoint224(roof,spec.x+x,z).top;
  ray.set(new T.Vector3(spec.x+x,20,z),new T.Vector3(0,-1,0));const hits=ray.intersectObject(mesh);assert(hits.length);assert(Math.abs(hits[0].point.y-top)<1e-5,'Rendered roof and contact differ');
  assert(Math.abs(top-spec.base-roofHeight240(spec,x,z))<1e-8);
 }
 const r=roofPoint224(roof,spec.x,0),hit=roofVertical224([roof],{x:spec.x,z:0,y:r.top+1,nextY:r.top-1,vy:-10,height:1.72,radius:.25});assert.equal(hit.floor,r.top);
 const b=roofSpan224(roof,spec.x,0,.18).bottom-1.72;assert(roofVertical224([roof],{x:spec.x,z:0,y:b-.5,nextY:b+.5,vy:10,height:1.72,radius:.25}).hitCeiling);
}
assert.equal(signatures.size,9);
for(let i=0;i<4;i++)for(const face of ['left','right','side','back']){const g=normalizedOuterWall240(T,i,face);assert(g.attributes.position.count>36);assert(g.attributes.position.array.every(Number.isFinite));}
console.log('PASS 9 distinct actual roof surfaces; 1,764 raycast/physics matches, land/ceiling sweeps, 16 window aperture meshes');
