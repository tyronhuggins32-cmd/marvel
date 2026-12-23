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
const ix=g.index.array,edges=new Map(),adj=Array.from({length:D.vertices},()=>[]);
for(let j=0;j<ix.length;j+=3)for(let k=0;k<3;k++){let a=ix[j+k],b=ix[j+(k+1)%3],key=a<b?a+':'+b:b+':'+a;edges.set(key,(edges.get(key)||0)+1);adj[a].push(b);adj[b].push(a)}
assert([...edges.values()].every(n=>n===2),'continuous manifold including digits and forearms');
const visited=new Set(),stack=[0];while(stack.length){const n=stack.pop();if(visited.has(n))continue;visited.add(n);stack.push(...adj[n]);}
assert.equal(visited.size,D.vertices,'all visible anatomy is literally one connected mesh');
const si=g.attributes.skinIndex,sw=g.attributes.skinWeight,counts=Array(44).fill(0),v=new T.Vector3();
const pos=g.attributes.position,base=[];
for(let i=0;i<si.count;i++){
 let ids=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)],ws=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)];
 assert(ids.every(n=>n<44));assert(Math.abs(ws.reduce((a,b)=>a+b,0)-1)<1e-5);
 for(let k=0;k<4;k++)if(ws[k]>.05)counts[ids[k]]++;
 base.push(new T.Vector3().fromBufferAttribute(pos,i));
}
console.log('influences',counts.slice(16));
assert(counts.slice(18).every(n=>n>4),'every palm and phalanx bone has surface vertices');
for(let i=0;i<2;i++){const s=i?1:-1;arms[i].rotation.z=s*D.armBind;legs[i].leg.rotation.z=s*D.hipBind}
world.updateMatrixWorld(true);rig.skeleton.update();let bindErr=0;
for(let i=0;i<pos.count;i++){rig.mesh.applyBoneTransform(i,v.copy(base[i]));bindErr=Math.max(bindErr,v.distanceTo(base[i]));}
assert(bindErr<1e-5,'bind rest maintains connected original geometry');
const tipIndices=[];for(let i=0;i<pos.count;i++){const ids=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)],ws=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)];if(ids.some((n,k)=>n>=20&&(n-20)%3===1&&ws[k]>.6))tipIndices.push(i)}
assert(tipIndices.length>80);
const snapshot=()=>{world.updateMatrixWorld(true);rig.skeleton.update();return tipIndices.map(i=>rig.mesh.applyBoneTransform(i,base[i].clone()));};
const relax=snapshot();for(let n=0;n<110;n++)hands.forEach(h=>h.update(1/60,{holding:true,grip:{name:'box',curl:.80,spread:.021}}));const grip=snapshot();
assert(hands.every(h=>h.metrics().gesture==='carry'&&h.metrics().curl>.78));
assert(Math.max(...relax.map((x,i)=>x.distanceTo(grip[i])))>.04,'fingers visibly close independently');
for(let n=0;n<110;n++)hands[0].update(1/60,{gesture:'pet'});const pet=snapshot();
assert.equal(hands[0].metrics().grip,'pet');assert(hands[0].metrics().curl<.10&&hands[1].metrics().curl>.78);
assert(Math.max(...grip.map((x,i)=>x.distanceTo(pet[i])))>.04,'petting opens the hand');
const edgePairs=[...edges.keys()].map(k=>k.split(':').map(Number));
let maxEdge=0,maxIncrease=0,handEdgeIncrease=0,finite=0;
for(const state of ['idle','reach','support']){
 for(let i=0;i<2;i++){let s=i?1:-1;arms[i].rotation.set(state==='idle'?-.12:state==='reach'?-1.2:-2.83,0,s*(state==='support'?.1:.15));elbows[i].rotation.x=state==='idle'?-.15:state==='reach'?-1.3:-.24;hands[i].update(.067,{gesture:state==='reach'?'pet':'relaxed',holding:state==='support'});}
 world.updateMatrixWorld(true);rig.skeleton.update();
 const deformed=base.map((v,i)=>rig.mesh.applyBoneTransform(i,v.clone()));
 for(const p of deformed){assert(p.toArray().every(Number.isFinite));finite++}
 for(const [a,b] of edgePairs){const d=deformed[a].distanceTo(deformed[b]),rest=base[a].distanceTo(base[b]);maxEdge=Math.max(d,maxEdge);maxIncrease=Math.max(maxIncrease,d-rest);if(Math.abs(base[a].x)>.7&&base[a].y<.92&&Math.abs(base[b].x)>.7&&base[b].y<.92)handEdgeIncrease=Math.max(handEdgeIncrease,d-rest);}
}
console.log('max edge',maxEdge,'increase',maxIncrease,'hand edge increase',handEdgeIncrease,'bind',bindErr,'sampled vertices',finite);
assert(maxIncrease<.20&&handEdgeIncrease<.06,'connected wrist and digits have bounded deformation under raised arm poses');
console.log('PASS integrated watertight anatomy, 26 independently animated hand/palm bones, relaxed, grip and pet gesture, lifted arms stay connected');
assert(H.bones[10].p[0]>.09&&H.bones[11].p[0]>.15,'thumb is on corrected radial side in bind pose');
for(const h of hands){for(let n=0;n<90;n++)h.update(.016,{gesture:'comic-fist'});assert(h.metrics().gesture==='comic-fist'&&h.metrics().curl>.94);for(let n=0;n<90;n++)h.update(.016,{gesture:'comic-sweep'});assert(h.metrics().gesture==='comic-sweep'&&h.metrics().curl<.10);}
console.log('PASS corrected thumb, independent closed and open cartoon hand poses');
