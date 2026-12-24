import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createResidenceArt237,rebuildCoreResidence237} from '../residence-art237.js';
import {countyChunkPlan} from '../county-stream213.js';
const T=await import(pathToFileURL(resolve(process.env.THREE_MODULE_PATH||'/tmp/vendor235/three170.mjs')).href);
const art=createResidenceArt237(T),style={trim:0xead4ac,roof:0x74604d,wall:0xd4c3a2,kind:'siding',door:0x5b4d43,accent:0xa08568};
for(let i=0;i<5;i++){
 const home={side:i%2?1:-1,roof:new T.Group,decor:new T.Group,indoor:new T.Group,door:new T.Group,walls:Array.from({length:5},()=>({mesh:new T.Mesh(new T.BoxGeometry(.2,3.4,3))}))};
 const root=home.roof,decor=home.decor,indoor=home.indoor,door=home.door,wallRefs=home.walls.map(q=>q.mesh),beforeGeos=wallRefs.map(m=>m.geometry);
 const helpers={residenceArt:art,architectureMat:c=>new T.MeshStandardMaterial({color:c}),architecturalBox:(w,h,d)=>new T.BoxGeometry(w,h,d),detailMesh:(p,g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}};
 rebuildCoreResidence237(T,home,style,i,helpers);
 assert.equal(home.roof,root);assert.equal(home.decor,decor);assert.equal(home.indoor,indoor);assert.equal(home.door,door);assert.deepEqual(home.walls.map(q=>q.mesh),wallRefs);assert.deepEqual(home.walls.map(q=>q.mesh.geometry),beforeGeos);
 const shell=root.children.find(n=>n.name==='Continuous shingled roof shell');assert(shell);
 shell.geometry.computeBoundingBox();assert(Math.abs(shell.geometry.boundingBox.max.y-1.48)<.0001);assert(Math.abs(shell.geometry.boundingBox.max.x-3.62)<.0001);assert(Math.abs(shell.geometry.boundingBox.min.z+3.44)<.0001);
 for(let j=0;j<shell.geometry.attributes.normal.count;j++)assert(shell.geometry.attributes.normal.getY(j)>.6);
 assert.equal(home.decor.userData.residenceArt237,i+1);assert.equal(root.children.filter(o=>o.name==='Clad roof endcap').length,2);
 assert(decor.children.length>35);
 // Entry below the lintel and inside the central walking aisle is open.
 for(const mesh of decoMeshes(decor)){
  const b=new T.Box3().setFromObject(mesh);
  if(b.min.y<2.12&&b.max.y>.24&&mesh.position.x*home.side>3.09&&mesh.position.x*home.side<5.4)assert(b.min.z>.65||b.max.z<-.65,'porch keeps central entry clear ('+i+' '+mesh.name+' '+mesh.position.toArray()+' '+JSON.stringify([b.min,b.max])+')');
 }
}
function decoMeshes(group){const list=[];group.updateMatrixWorld(true);group.traverse(m=>{if(m.isMesh)list.push(m)});return list;}
const plan=countyChunkPlan();assert.equal(plan.flatMap(c=>c.homes).length,37);
for(const c of plan)for(const h of c.homes){const front=c.objects.filter(o=>o.frontHome===h.id),roof=c.objects.filter(o=>o.roofHome===h.id),inside=c.objects.filter(o=>o.insideHome===h.id);assert(front.length>=20&&roof.length>=12&&inside.length>=15);const blockers=c.solids.filter(o=>Math.abs(o.z-(h.z+h.d/2-.11))<.001&&Math.abs(o.x-h.x)<h.w/2);assert(blockers.every(o=>Math.abs(o.x-h.x)-o.w/2>=1.0249));}
console.log('PASS 5 original core architecture styles; identical structural shell, wall/door/root objects & clear walking aisle; all 37 streamed roof/front/inside ownership classes and original entrances.');
