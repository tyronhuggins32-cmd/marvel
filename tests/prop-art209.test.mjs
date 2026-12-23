import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {enhanceLiftableProp209} from '../prop-art209.js';
const T=await import(process.env.THREE_MODULE_PATH?pathToFileURL(process.env.THREE_MODULE_PATH):'three');
const samples=[['barrel',()=>new T.CylinderGeometry(.36,.36,.85,12),4],['crate',()=>new T.BoxGeometry(.75,.75,.75),6],['delivery',()=>new T.BoxGeometry(1.18,1.18,1.18),3],['cargo',()=>new T.BoxGeometry(1.6,1.5,2.4),1]];
const scene=new T.Scene(),stats=[];
for(const [kind,geometry,amount] of samples)for(let i=0;i<amount;i++){
 const geo=geometry(),mat=new T.MeshStandardMaterial({color:0x879786}),root=new T.Mesh(geo,mat);
 root.position.set(1.48,3.72,-5.21);root.rotation.set(.31,.61,-.21);scene.add(root);
 const before=new T.Box3().setFromObject(root),p=root.position.clone(),r=root.quaternion.clone(),type=geo.type;
 const actual=enhanceLiftableProp209(T,root,{kind,variant:kind==='barrel'?i*3:i});
 assert.equal(root,actual);assert.equal(root.geometry,geo);assert.equal(root.geometry.type,type);assert.equal(root.parent,scene);
 assert.ok(root.position.equals(p));assert.ok(root.quaternion.equals(r));assert.ok(!root.material.visible&&mat.visible);
 assert.equal(root.children.length,1);assert.equal(root.userData.propArt209.kind,kind);
 assert.equal(enhanceLiftableProp209(T,root,{kind}),root);assert.equal(root.children.length,1);
 const bounds=new T.Box3().setFromObject(root);
 assert.ok(before.min.distanceTo(bounds.min)<1e-5&&before.max.distanceTo(bounds.max)<1e-5,kind+' world envelope changed');
 let tris=0;const art=root.children[0];
 assert.ok(art.children.length<=2);
 for(const m of art.children){const geo=m.geometry,vert=geo.attributes.position,norm=geo.attributes.normal,color=geo.attributes.color;
  assert.ok(vert.count>100&&vert.count===norm.count&&vert.count===color.count);
  assert.ok(vert.array.every(Number.isFinite)&&color.array.every(Number.isFinite)&&norm.array.every(Number.isFinite));
  for(let j=0;j<vert.count;j++)assert.ok(Math.max(Math.abs(vert.getX(j)),Math.abs(vert.getY(j)),Math.abs(vert.getZ(j)))<=.5);
  tris+=vert.count/3;
 }
 assert.ok(tris>100&&tris<9000,kind+' triangles '+tris);
 stats.push({kind,i,triangles:tris,draws:art.children.length});
}
console.log('PASS source mesh and dimensions preserved; finite batched prop artwork, no duplicate decoration',stats);
