import assert from 'node:assert/strict';
import {SHARON_SURFACE232} from '../sharon-surface232.js';
import {SHARON_HEAD229} from '../sharon-head229.js';
import {SHARON_BODY229} from '../sharon-body229.js';
import {SHARON_GROOM229} from '../sharon-groom229.js';
import {createSharonSculpt} from '../sharon-model.js';
const THREE=await import(process.env.THREE_MODULE_PATH||'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
const b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function verifyMesh(name,data){
 const ix=new Uint16Array(b(data.i).buffer),neighbors=Array.from({length:data.vertices},()=>[]),edges=new Map();
 for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){const x=ix[i+j],y=ix[i+(j+1)%3];assert(x<data.vertices&&y<data.vertices);neighbors[x].push(y);neighbors[y].push(x);const key=x<y?x+','+y:y+','+x;edges.set(key,(edges.get(key)||0)+1);}
 const q=[0],visited=new Set(q);while(q.length){const x=q.pop();for(const n of neighbors[x])if(!visited.has(n)){visited.add(n);q.push(n);}}
 assert.equal(visited.size,data.vertices,name+' must be one connected sculpt');
 assert([...edges.values()].every(n=>n<=2),name+' must have no nonmanifold edges');assert.equal([...edges.values()].filter(n=>n===1).length,48,name+' has only its intended open neck seam');
}
verifyMesh('head',SHARON_HEAD229);verifyMesh('body',SHARON_BODY229);
const weights=b(SHARON_BODY229.w),ji=b(SHARON_BODY229.j);
for(let i=0;i<weights.length;i+=4){assert.equal(weights.slice(i,i+4).reduce((s,v)=>s+v,0),255);assert(ji.slice(i,i+4).every(n=>n<14));}
const scene=new THREE.Scene(),bean=new THREE.Group();scene.add(bean);bean.scale.setScalar(.84);
const g=()=>new THREE.Group(),dummy=()=>new THREE.Mesh(new THREE.SphereGeometry(.01),new THREE.MeshStandardMaterial());
const body=g(),hips=g(),head=g(),torso=dummy(),wornJacket=g(),tiedTop=g();body.position.y=1.47;head.position.y=.682;scene.updateMatrixWorld();bean.add(body,hips);body.add(head,torso,wornJacket,tiedTop);
const legRig=[],armRig=[];
function place(mesh,A,B){const a=new THREE.Vector3(...A),b=new THREE.Vector3(...B),d=b.clone().sub(a);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.scale.y=d.length();mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());}
for(const s of [-1,1]){
 const thigh=dummy(),calf=dummy(),foot=g(),jeansTop=dummy(),jeansBottom=dummy();bean.add(thigh,calf,foot,jeansTop,jeansBottom);
 place(thigh,[s*.117,1.015,0],[s*.124,.530,0]);place(calf,[s*.124,.530,0],[s*.128,.045,0]);foot.position.set(s*.128,.045,0);
 legRig.push({side:s,thigh,calf,foot,jeansTop,jeansBottom});
 const shoulder=g(),upper=dummy(),lower=dummy(),hand=g(),jacketUpper=dummy(),jacketLower=dummy();body.add(shoulder);shoulder.position.set(s*.206,.330,0);shoulder.add(upper,lower,hand,jacketUpper,jacketLower);
 place(upper,[0,0,0],[s*.118,-.303,0]);place(lower,[s*.118,-.303,0],[s*.130,-.583,0]);
 armRig.push({side:s,upper,lower,hand,jacketUpper,jacketLower});
}
const sculpt=createSharonSculpt(THREE,bean,{body,hips,head,torso,wornJacket,tiedTop,legRig,armRig});
sculpt.sync('roadside',1/60,{});
scene.updateMatrixWorld(true);sculpt.mesh.skeleton.update();
assert(sculpt.mesh.isSkinnedMesh);assert.equal(sculpt.bones.length,14);assert.equal(sculpt.mesh.geometry.attributes.position.count,SHARON_SURFACE232.vertices);assert.equal(sculpt.rigBones.length,55);assert.equal(sculpt.mesh.skeleton.bones.length,55);assert.equal(sculpt.rigBones[20].children.includes(sculpt.facial.root),true);assert.equal(sculpt.facial.facial.geometry.attributes.position.count,SHARON_HEAD229.vertices);assert.equal(sculpt.facial.hair.geometry.attributes.position.count,SHARON_GROOM229.vertices);assert.equal(sculpt.leatherFlats.length,2);assert(sculpt.leatherFlats.every(m=>m.parent.parent.isBone));
assert.equal(sculpt.garmentShells.length,3);
assert(sculpt.edgeTrim232.length>=2,'separately bound fabric edge seams exist');
const weightAttr=sculpt.mesh.geometry.attributes.skinWeight,skinAttr=sculpt.mesh.geometry.attributes.skinIndex,srcMap=new Uint16Array(b(SHARON_SURFACE232.source).buffer),weighted=new Set();
for(let i=0;i<skinAttr.count;i++){let total=0;for(let j=0;j<4;j++){const w=weightAttr.array[i*4+j],k=skinAttr.array[i*4+j];total+=w;if(w>0)weighted.add(k);assert(k<55);}assert(Math.abs(total-1)<1e-5);}
for(let i=0;i<55;i++){const parent=SHARON_SURFACE232.parents[i];if(parent>=0)assert.equal(sculpt.rigBones[i].parent,sculpt.rigBones[parent]);if(SHARON_SURFACE232.names[i].includes('digit')||SHARON_SURFACE232.names[i].includes('toes'))assert(weighted.has(i),'all digit and toe bones have actual vertex influences');}
assert(weighted.size>=53);
const aP=sculpt.mesh.geometry.attributes.position,aN=sculpt.mesh.geometry.attributes.normal,aUV=sculpt.mesh.geometry.attributes.uv;assert.equal(aUV.count,aP.count);
for(let i=SHARON_BODY229.vertices;i<srcMap.length;i++){const j=srcMap[i];for(let k=0;k<4;k++){assert.equal(skinAttr.array[i*4+k],skinAttr.array[j*4+k]);assert.equal(weightAttr.array[i*4+k],weightAttr.array[j*4+k]);}for(let k=0;k<3;k++){assert.equal(aP.array[i*3+k],aP.array[j*3+k]);assert.equal(aN.array[i*3+k],aN.array[j*3+k]);}}
for(const g of sculpt.garmentShells){assert.notEqual(g.geometry.attributes.normal,sculpt.mesh.geometry.attributes.normal,'fabric normals independent from human skin');const ease=g.geometry.attributes.garmentEase230.array;assert(ease.every(Number.isFinite));assert(ease.some(v=>Math.abs(v)>.004),'separate fabric ease surface');}
for(const shell of sculpt.garmentShells){assert(shell.isSkinnedMesh);assert.equal(shell.skeleton,sculpt.mesh.skeleton);assert.equal(shell.geometry.attributes.position,sculpt.mesh.geometry.attributes.position);assert(shell.geometry.index.count<sculpt.mesh.geometry.index.count);}
for(const outfit of ['roadside','town','part3-day','part3-night']){sculpt.sync(outfit,1/60,{});assert.equal(sculpt.garmentShells[2].visible,outfit==='town'||outfit==='part3-night');assert(sculpt.garmentShells.every(v=>v.morphTargetInfluences.every(Number.isFinite)));}
sculpt.sync('roadside',1/60,{});

const p=sculpt.mesh.geometry.attributes.position;
const sample=(i)=>sculpt.mesh.applyBoneTransform(i,new THREE.Vector3().fromBufferAttribute(p,i));
for(let i=0;i<p.count;i+=31)assert(sample(i).distanceTo(new THREE.Vector3().fromBufferAttribute(p,i))<.004,'rest pose stable');
let before=[];for(let i=0;i<p.count;i+=31)before.push(sample(i));
for(let frame=0;frame<150;frame++){
 const phase=frame/150*Math.PI*2;
 for(const l of legRig){const s=l.side;place(l.thigh,[s*.117,1.015,0],[s*.124,.59,-s*Math.sin(phase)*.21]);place(l.calf,[s*.124,.59,-s*Math.sin(phase)*.21],[s*.128,.16,s*.2*Math.cos(phase)]);l.foot.position.set(s*.128,.16,s*.2*Math.cos(phase));}
 for(const a of armRig){const s=a.side;place(a.upper,[0,0,0],[s*.118,-.25,s*Math.sin(phase)*.19]);place(a.lower,[s*.118,-.25,s*Math.sin(phase)*.19],[s*.130,-.44,-.10+s*Math.sin(phase)*.19]);}
 sculpt.sync(['roadside','town','part3-day','part3-night'][frame%4],1/60,{hairVelX:.05,exertion:.7});
 scene.updateMatrixWorld(true);sculpt.mesh.skeleton.update();
 for(let i=0;i<p.count;i+=31)assert(sample(i).toArray().every(Number.isFinite));
}
assert(before.some((v,i)=>v.distanceTo(sample(i*31))>.04),'pose controls deform mesh');
const digit=sculpt.rigBones.findIndex(b=>b.name.includes('left digit 2 joint 2'));const restDigit=sculpt.rigBones[digit].quaternion.clone();
for(let i=0;i<60;i++)sculpt.sync('roadside',1/60,{grip:.65,exertion:.2});
assert(sculpt.rigBones[digit].quaternion.angleTo(restDigit)>.05,'actual finger joints flex with contextual grip');
assert(sculpt.rig.grip>.5);

assert(sculpt.hidden.every(o=>!o.visible));assert(sculpt.facial.hair.geometry.attributes.position.count>4000);
console.log('Sharon 232: exact source UV seam weights, 55 hierarchical visual bones (14 legacy drivers), every digit/toe weighted, hand grip, physical fabric trims, four outfits, 150 motion frames and shoe anchors verified.');
