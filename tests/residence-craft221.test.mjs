import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {refineResidence221} from '../residence-craft221.js';
import {countyChunkPlan} from '../county-stream213.js';
const T=await import(pathToFileURL(resolve(process.env.THREE_MODULE_PATH||'/tmp/browser221/vendor/three170.mjs')).href);
const style={trim:0xead4ac,roof:0x74604d,wall:0xd4c3a2,kind:'siding',door:0x5b4d43,accent:0xa08568};
for(let i=0;i<5;i++){
 const home={side:i%2?1:-1,roof:new T.Group(),decor:new T.Group(),indoor:new T.Group()};
 const architectureMat=c=>new T.MeshStandardMaterial({color:c});
 const architecturalBox=(w,h,d)=>new T.BoxGeometry(w,h,d);
 const detailMesh=(p,g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;};
 refineResidence221(T,home,style,i,{architectureMat,architecturalBox,detailMesh});
 const shell=home.roof.children.find(n=>n.name==='Continuous shingled roof shell');
 assert(shell?.geometry.attributes.normal.array.every(Number.isFinite));
 assert(shell.geometry.attributes.normal.count>12);
 assert(shell.geometry.attributes.uv.array.some(n=>n>3));
 for(let j=0;j<shell.geometry.attributes.normal.count;j++)assert(shell.geometry.attributes.normal.getY(j)>.6);
 shell.geometry.computeBoundingBox();let {min,max}=shell.geometry.boundingBox;
 assert(Math.abs(max.x-3.62)<1e-4&&Math.abs(min.x+3.62)<1e-4);
 assert(Math.abs(max.y-1.48)<1e-4&&Math.abs(min.z+3.44)<1e-4&&Math.abs(max.z-3.44)<1e-4);
 assert.equal(shell.material.side,T.DoubleSide);
 const caps=home.roof.children.filter(n=>n.name==='Clad roof endcap');assert.equal(caps.length,2);
 for(const cap of caps){cap.geometry.computeBoundingBox();assert(Math.abs(cap.geometry.boundingBox.max.y-max.y)<.01);}
 assert.equal(home.decor.userData.residentialCraft221,i+1);
 assert.equal(home.indoor.userData.residentialCraft221,i+1);
}
const plan=countyChunkPlan(),homes=plan.flatMap(c=>c.homes);
assert.equal(homes.length,37);
for(const c of plan)for(const h of c.homes){
 const sides=c.objects.filter(o=>o.surface==='glass'&&Math.abs(Math.abs(o.x-h.x)-(h.w/2+.082))<.001&&Math.abs(o.z-h.z)<h.d/2);
 assert.equal(sides.length,4);
 const door=c.solids.filter(o=>Math.abs(o.z-(h.z+h.d/2-.11))<.001&&Math.abs(o.x-h.x)<h.w/2);
 assert(door.every(o=>Math.abs(o.x-h.x)-o.w/2>=1.0249));
}
console.log('Craft 221 passed: pitched shells and finite UVs, five decor styles, all 37 exterior elevations, original 2.05-unit entrances unobstructed.');
