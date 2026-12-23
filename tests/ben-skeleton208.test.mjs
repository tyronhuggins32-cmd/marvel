import assert from 'node:assert/strict';
import {createBenSkeleton208} from '../ben-skeleton208.js';
import {BEN_SKELETON206} from '../ben-skeleton-data206.js';
import {createBenHand206} from '../ben-hands206.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const body=new T.Group(),world=new T.Group();world.add(body);body.scale.setScalar(1.075);body.position.set(2,0,-3);
const stone=new T.MeshStandardMaterial({color:0xf79c37}),cloth=new T.MeshStandardMaterial({color:0x234198});
const arms=[],elbows=[],feet=[],legs=[];
function bone(parent,x,y,z=0){const b=new T.Bone();b.position.set(x,y,z);parent.add(b);return b}
function piece(parent,mat){const m=new T.Mesh(new T.SphereGeometry(.15,8,8),mat);parent.add(m);return m}
const head=bone(body,0,1.817,.022),skull=new T.Group();skull.position.set(0,.168,.043);head.add(skull);const face=piece(skull,stone);
piece(body,stone);
let garments=[],handPieces=[],hands=[];
for(const s of [-1,1]){
 const arm=bone(body,s*.49,1.56),elbow=bone(arm,s*.10,-.38);arms.push(arm);elbows.push(elbow);
 piece(arm,stone);piece(elbow,stone);piece(elbow,stone);
 const hand=createBenHand206(T,elbow,s,{stone});hands.push(hand);handPieces.push(hand.mesh);
 const leg=bone(body,s*.19,.85),knee=bone(leg,0,-.38),foot=bone(knee,0,-.36);legs.push({leg,knee});feet.push(foot);
 piece(leg,stone);piece(knee,stone);piece(knee,stone);piece(foot,stone);
 garments.push(piece(leg,cloth));
}
world.updateMatrixWorld(true);
function handPoint(h,k){h.root.updateMatrixWorld(true);h.skeleton.update();const v=new T.Vector3().fromBufferAttribute(h.mesh.geometry.attributes.position,k);h.mesh.applyBoneTransform(k,v);return v.applyMatrix4(h.mesh.matrixWorld);}
const anchors=[head,...arms,...elbows,...feet,...hands.map(h=>h.root)].map(o=>({o,before:o.getWorldPosition(new T.Vector3())}));
const originalHandSamples=hands.map(h=>[0,30,82,140,260,340].map(k=>handPoint(h,k)));
const rig=createBenSkeleton208(T,{body,arms,elbows,legs,feet,head,stone,hands}),g=rig.mesh.geometry,idx=g.index.array;
assert.equal(rig.metrics().removedPrimitiveMeshes,15);assert.equal(rig.metrics().realBones,true);assert.equal(rig.metrics().skinned,true);assert.equal(rig.metrics().boneCount,18);
assert(rig.outline.isSkinnedMesh);assert.equal(rig.outline.skeleton,rig.skeleton);assert.equal(rig.outline.geometry,g);
assert(face.parent===skull&&handPieces.every(m=>m.parent)&&garments.every(m=>m.parent));
for(const a of anchors)assert(a.before.distanceTo(a.o.getWorldPosition(new T.Vector3()))<1e-6,'preserves original world rest joints');
assert.equal(rig.abdomen.parent,rig.root);assert.equal(rig.chest.parent,rig.abdomen);
assert.equal(head.parent,rig.chest);assert(arms.every((a,i)=>a.parent===rig.clavicles[i]));
assert(hands.every((h,i)=>h.root.parent===rig.wrists[i]));
for(let i=0;i<2;i++)for(const [j,k] of [0,30,82,140,260,340].entries())assert(handPoint(hands[i],k).distanceTo(originalHandSamples[i][j])<1e-5,'preserves separate palm skin at neutral');
const h0=handPoint(hands[0],140);rig.wrists[0].rotation.x=.05;world.updateMatrixWorld(true);
const hw=handPoint(hands[0],140);assert(h0.distanceTo(hw)>.001,'independent wrist articulation carries palm');
rig.resetVisual();world.updateMatrixWorld(true);assert(h0.distanceTo(handPoint(hands[0],140))<1e-7);


const adjacency=Array.from({length:g.attributes.position.count},()=>[]),edges=new Map();
for(let j=0;j<idx.length;j+=3)for(let k=0;k<3;k++){
 const a=idx[j+k],b=idx[j+(k+1)%3];const key=a<b?a+':'+b:b+':'+a;
 edges.set(key,(edges.get(key)||0)+1);adjacency[a].push(b);adjacency[b].push(a)
}
assert([...edges.values()].every(n=>n===2),'closed manifold');
const visited=new Set(),todo=[0];while(todo.length){const n=todo.pop();if(visited.has(n))continue;visited.add(n);todo.push(...adjacency[n])}
assert.equal(visited.size,BEN_SKELETON206.vertices,'single closed connected body');
const skinW=g.attributes.skinWeight,skinI=g.attributes.skinIndex;
let blends=0,influenceCounts=Array(18).fill(0);
for(let i=0;i<skinW.count;i++){
 const w=[skinW.getX(i),skinW.getY(i),skinW.getZ(i),skinW.getW(i)],j=[skinI.getX(i),skinI.getY(i),skinI.getZ(i),skinI.getW(i)];
 for(let n=0;n<4;n++)if(w[n]>.05)influenceCounts[j[n]]++;assert(Math.abs(w.reduce((a,b)=>a+b,0)-1)<1e-5);assert(j.every(k=>k>=0&&k<18));if(w[1]>.05)blends++;
}
assert(blends>1400,'smooth shoulder, neck, elbow, hip, knee and ankle weights');assert(influenceCounts.slice(12).every(n=>n>80),'every new bone has appreciable mesh weights');
const src=g.attributes.position,v=new T.Vector3(),out=new T.Vector3();
let maxBindError=0;
for(let i=0;i<2;i++){
 const sign=i?1:-1;arms[i].rotation.z=sign*BEN_SKELETON206.armBind;legs[i].leg.rotation.z=sign*BEN_SKELETON206.hipBind;
}
world.updateMatrixWorld(true);rig.skeleton.update();
for(let i=0;i<src.count;i++){v.fromBufferAttribute(src,i);out.copy(v);rig.mesh.applyBoneTransform(i,out);maxBindError=Math.max(maxBindError,out.distanceTo(v))}
assert(maxBindError<1e-5,'skin bind must reproduce sculpt under scaled parent');
let moved=0,maxDisplacement=0;
for(let frame=0;frame<80;frame++){
 const phase=frame*.09;
 for(let i=0;i<2;i++){
  const s=i?1:-1;
  arms[i].rotation.set(Math.sin(phase+i*Math.PI)*.53,0,s*.12);
  elbows[i].rotation.x=-.26-.23*Math.max(0,Math.sin(phase+i));
  legs[i].leg.rotation.set(Math.sin(phase+i*Math.PI)*.42,0,s*.04);legs[i].knee.rotation.x=.42+.28*Math.max(0,Math.sin(phase+i*Math.PI));
  feet[i].rotation.x=-legs[i].leg.rotation.x-legs[i].knee.rotation.x;
 }
 head.rotation.y=.12*Math.sin(phase);
 rig.applyVisual(1/60,{speed:2.8+Math.sin(phase),run:.4,phase,turn:Math.cos(phase)*2});
 body.position.x=2+frame*.008;body.rotation.y=phase*.1;
 world.updateMatrixWorld(true);rig.skeleton.update();
 for(let i=0;i<src.count;i+=11){out.fromBufferAttribute(src,i);v.copy(out);rig.mesh.applyBoneTransform(i,out);assert(out.toArray().every(Number.isFinite));const d=v.distanceTo(out);if(d>.04)moved++;maxDisplacement=Math.max(maxDisplacement,d)}
 assert(rig.metrics().finite)
}
assert(moved>1000&&maxDisplacement>.1&&maxDisplacement<2);
assert(rig.metrics().visualAngles.flat().some(a=>Math.abs(a)>.001));
for(const a of rig.metrics().visualAngles.flat())assert(Math.abs(a)<.08,'bounded secondary motion');
const handAnchorBefore=hands[0].root.getWorldPosition(new T.Vector3());rig.applyVisual(1/60,{locked:true});
world.updateMatrixWorld(true);rig.skeleton.update();
assert(rig.metrics().visualAngles.flat().every(a=>Math.abs(a)<1e-6));
assert(hands[0].root.parent===rig.wrists[0]&&rig.metrics().finite);
console.log('PASS one connected skinned surface, real independent bones,',blends,'blended vertices; bind error',maxBindError,'; moving samples',moved,'; retained clothes, hands and head',influenceCounts.slice(12));
