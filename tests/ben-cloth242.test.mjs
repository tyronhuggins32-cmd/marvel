import assert from 'node:assert/strict';
import {createBenSkeleton208} from '../ben-skeleton208.js';
import {createBenHand211} from '../ben-hands211.js';
import {BEN_SKELETON211 as D} from '../ben-skeleton-data211.js';
import {BEN_HAND_211 as H} from '../ben-hand-data211.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const world=new T.Group(),body=new T.Group();body.scale.setScalar(1.075);body.position.set(2,0,-3);world.add(body);
const stone=new T.MeshStandardMaterial({color:0xff9928});
const arms=[],elbows=[],feet=[],legs=[],hands=[];
const bone=(parent,x,y,z=0)=>{const b=new T.Bone();parent.add(b);b.position.set(x,y,z);return b};
const head=bone(body,0,1.817,.022);
for(const s of [-1,1]){
 const arm=bone(body,s*.49,1.56),elbow=bone(arm,s*.10,-.38);arms.push(arm);elbows.push(elbow);
 hands.push(createBenHand211(T,elbow,s,{stone}));
 const leg=bone(body,s*.19,.85),knee=bone(leg,0,-.38),foot=bone(knee,0,-.36);legs.push({leg,knee});feet.push(foot);
}
const rig=createBenSkeleton208(T,{body,arms,elbows,legs,feet,head,stone,hands}),g=rig.mesh.geometry;
assert.equal(rig.metrics().boneCount,18);
assert.equal(rig.metrics().totalBoneCount,44);
assert.equal(rig.metrics().unifiedHands,true);
assert.equal(rig.skeleton.bones.length,44);
for(const h of hands){assert.equal(h.metrics().bones,13);assert.equal(h.metrics().segmentsPerDigit,3);assert(!h.mesh.visible&&h.integrated);assert.equal(h.boneList.filter(b=>b.parent===h.boneList[0]).length,4);}
assert(hands.every(h=>h.artVersion===211));

import {buildBenCloth242} from '../ben-cloth242.js';
const old=[new T.Mesh(),new T.Mesh(),new T.Mesh()];old[0].name='Tailored navy trunks';old[1].name='Left tailored leg panel';old[2].name='Separate raised ivory waistband';old.forEach(o=>body.add(o));
assert(g.userData.waist242.changed>500&&g.userData.waist242.peak>.025&&g.userData.waist242.peak<.065);
const provenance=[];const cloth=buildBenCloth242(T,body,rig,new T.MeshStandardMaterial({color:0x235198}),old,undefined,undefined,(i,v)=>{if(i%13===0)provenance.push({i,source:v.source,bary:v.bary.clone()});});assert(cloth.isSkinnedMesh&&cloth.skeleton===rig.skeleton);assert(cloth.geometry.attributes.position.count>1000);assert(!old[0].visible&&!old[1].visible&&!old[2].visible);
assert.equal(cloth.material.length,3);assert(cloth.geometry.boundingBox.min.y<.61&&cloth.geometry.boundingBox.max.y>1.02);
assert.deepEqual(cloth.geometry.groups.map(x=>x.materialIndex),[0,1,2]);
assert.equal(cloth.geometry.groups.reduce((n,x)=>n+x.count,0),cloth.geometry.attributes.position.count);
assert(cloth.geometry.groups.every(x=>x.count>0&&x.count%3===0));
const cp=cloth.geometry.attributes.position,cw=cloth.geometry.attributes.skinWeight;for(let j=0;j<cp.count;j++){assert([cp.getX(j),cp.getY(j),cp.getZ(j)].every(Number.isFinite));assert(Math.abs(cw.getX(j)+cw.getY(j)+cw.getZ(j)+cw.getW(j)-1)<1e-5);}
for(const pos of ['idle','kneel','stride']){legs[0].leg.rotation.x=pos==='idle'?0:pos==='kneel'?-.62:-.4;legs[1].leg.rotation.x=pos==='idle'?0:pos==='kneel'?-.62:.4;world.updateMatrixWorld(true);rig.skeleton.update();for(let j=0;j<cp.count;j+=7){const q=cloth.applyBoneTransform(j,new T.Vector3().fromBufferAttribute(cp,j));assert(q.toArray().every(Number.isFinite));}}
console.log('PASS separate fitted garment uses original body skeleton and normalized weights across poses',cp.count);

// The continuous textile has no floating original rigid panels. Measure
// fitted skin clearance against the source triangles, then pose the
// actual shared skeleton through a deep stride, crouch and tilted waist.
const sourcePos=g.attributes.position,samples=provenance;
for(const {i,source,bary} of samples){
 const q=new T.Vector3().fromBufferAttribute(cp,i),p=source.map(k=>new T.Vector3().fromBufferAttribute(sourcePos,k));
 const base=p[0].clone().multiplyScalar(bary.x).addScaledVector(p[1],bary.y).addScaledVector(p[2],bary.z);
 assert(q.distanceTo(base)<.039,'rest cloth must be fitted to original source surface');
}
for(const [label,l,r,pitch,side=0,twist=0] of [['neutral',0,0,0],['long-stride',-.85,.75,.20],['crouch',-.70,-.70,.30],['other-stride',.82,-.8,-.18],['deep-charged-jump',-1.08,-1.04,.25],['wide-lift',-.80,-.95,.32],['airborne-tuck',-1.20,-.70,-.12],['left-turn',-.45,.57,.10,.16,.25],['right-turn',.65,-.45,-.07,.16,-.25],['wide-stance',-.40,-.35,.18,.23,0],['cross-step',-.62,.28,0,-.10,.18],['deep-carry-squat',-1.12,-.96,.38,.15,-.12],['carry-turn',-.73,.49,.08,.20,.25],['recovery',-.26,.39,.02,.06,-.16]]){
 legs[0].leg.rotation.set(l,-twist*.45,-side);legs[1].leg.rotation.set(r,twist*.45,side);
 rig.skeleton.bones.find(b=>/abdomen/i.test(b.name)).rotation.set(pitch,twist,0);
 world.updateMatrixWorld(true);rig.skeleton.update();
 let inward=0,exposedInward=0,exposed=0,maxDistance=0,minGap=1;
 for(const {i,source,bary} of samples){
  const q=cloth.applyBoneTransform(i,new T.Vector3().fromBufferAttribute(cp,i));
  const t=new T.Triangle(...source.map(id=>rig.mesh.applyBoneTransform(id,new T.Vector3().fromBufferAttribute(sourcePos,id))));
  const base=t.a.clone().multiplyScalar(bary.x).addScaledVector(t.b,bary.y).addScaledVector(t.c,bary.z);
  const delta=q.clone().sub(base),gap=delta.dot(t.getNormal(new T.Vector3()));
  maxDistance=Math.max(maxDistance,delta.length());minGap=Math.min(minGap,gap);
  const rp=source.map(k=>new T.Vector3().fromBufferAttribute(sourcePos,k)),rest=rp[0].clone().multiplyScalar(bary.x).addScaledVector(rp[1],bary.y).addScaledVector(rp[2],bary.z);
  const sm=(a,b,x)=>{const v=Math.max(0,Math.min(1,(x-a)/(b-a)));return v*v*(3-2*v)};
  const hem=.585+.018*sm(.02,.20,Math.abs(rest.x))-.013*sm(-.10,.16,rest.z);
  const covered=Math.abs(rest.x)<.50&&rest.y>hem+.016&&rest.y<1.017;
  if(!covered)exposed++;
  if(gap<-.002){inward++;if(!covered)exposedInward++;}
 }
 console.log(label,'cloth-to-posed-source max',maxDistance.toFixed(4),'signed gap min',minGap.toFixed(4),'inward samples',inward,'/',samples.length);
 assert(maxDistance<.063,'cloth follows the same posed body');
 console.log('Exposed edge inward samples',exposedInward,'/',exposed);assert(exposedInward===0,'skin may not significantly penetrate visible textile edge');
}
