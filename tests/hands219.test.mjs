import assert from 'node:assert/strict';
import {createJohnnyV150} from '../johnny-model-v150.js';
import {createJohnnySkeletonAnimator} from '../johnny-skeleton-animator209.js';
import {createBenSkeleton208} from '../ben-skeleton208.js';
import {createBenHand211} from '../ben-hands211.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
globalThis.document={createElement:()=>({width:128,height:128,getContext(){return new Proxy({},{get:(o,k)=>o[k]||(()=>{})})}})};
const world=new T.Group(),johnny=new T.Group();world.add(johnny);
const rig=createJohnnyV150(T,johnny),anim=createJohnnySkeletonAnimator(rig),{skinIndex:si,skinWeight:sw,position:pos}=rig.body.geometry.attributes;
const counts=Array(60).fill(0),orig=Array.from({length:si.count},(_,i)=>new T.Vector3().fromBufferAttribute(pos,i));
for(let i=0;i<si.count;i++){const ids=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)],w=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)];assert(Math.abs(w.reduce((a,b)=>a+b,0)-1)<1e-5);for(let k=0;k<4;k++)if(w[k]>.055)counts[ids[k]]++;}
for(const h of rig.hands){console.log('Johnny digit influence vertices',h.fingers.map(chain=>chain.map(b=>counts[rig.bones.indexOf(b)])));for(const chain of h.fingers)for(const b of chain)assert(counts[rig.bones.indexOf(b)]>2,'unweighted Johnny digit '+b.name);}
const handEdges=[];
const idx=rig.body.geometry.index.array;
for(let i=0;i<idx.length;i+=3)for(let k=0;k<3;k++){const a=idx[i+k],b=idx[i+(k+1)%3];if(Math.abs(orig[a].x)>.30&&orig[a].y<.87&&Math.abs(orig[b].x)>.30&&orig[b].y<.87)handEdges.push([a,b]);}
let bound=0,samples=0;
for(let i=0;i<180;i++){
 const phase=i/35,run=i<90?0:1;
 for(let n=0;n<2;n++){rig.jArms[n].a.rotation.x=Math.sin(phase*Math.PI*2+n*Math.PI)*(.35+.30*run);rig.jArms[n].elbow.rotation.x=-.25-.35*run;}
 anim.update(1/60,{grounded:true,motion:1,run,phase,speed:run?7:2.5,time:i/60});world.updateMatrixWorld(true);rig.body.skeleton.update();
 const local=orig.map((v,j)=>rig.body.applyBoneTransform(j,v.clone()));
 for(const [a,b] of handEdges){const gain=local[a].distanceTo(local[b])-orig[a].distanceTo(orig[b]);assert(Number.isFinite(gain));bound=Math.max(bound,gain);samples++;}
 assert(rig.hands.every((h,n)=>h.wrist.rotation.y*(n?1:-1)<0));assert(rig.hands.every(h=>h.fingers[2][0].rotation.x<0));
}
console.log('Johnny animated glove edge gain (m)',bound,'samples',samples);
assert(bound<.045,'finger movement stays coherent');
for(let i=0;i<90;i++)anim.update(1/60,{grounded:true,motion:0,casting:true});
assert(rig.hands.every(h=>Math.abs(h.wrist.rotation.y)<.001&&h.fingers[2][1].rotation.x>.55),'existing powered action input restores its hand layer');
const body=new T.Group();world.add(body);const stone=new T.MeshStandardMaterial({color:0xff9928});const arms=[],elbows=[],legs=[],feet=[],hands=[];
const bone=(parent,x,y,z=0)=>{const b=new T.Bone();parent.add(b);b.position.set(x,y,z);return b};
const head=bone(body,0,1.817,.022);
for(const s of [-1,1]){const arm=bone(body,s*.49,1.56),elbow=bone(arm,s*.10,-.38);arms.push(arm);elbows.push(elbow);hands.push(createBenHand211(T,elbow,s,{stone}));const leg=bone(body,s*.19,.85),knee=bone(leg,0,-.38),foot=bone(knee,0,-.36);legs.push({leg,knee});feet.push(foot);}
const ben=createBenSkeleton208(T,{body,arms,elbows,legs,feet,head,stone,hands});
for(let i=0;i<120;i++){ben.applyVisual(1/60,{enabled:true,grounded:true,run:0,speed:2.7,phase:i/40});hands.forEach(h=>h.update(1/60,{moving:0}));}
assert(hands.every(h=>h.metrics().curl>.18&&h.metrics().curl<.36));
assert(ben.wrists.every((b,n)=>b.rotation.y*(n?1:-1)<-.65));assert(elbows.every((b,n)=>b.rotation.y*(n?1:-1)<-.2),'forearm and wrist share rotation');
for(let i=0;i<60;i++)hands.forEach(h=>h.update(1/60,{guardRest:1}));
assert(hands.every(h=>h.metrics().curl>.88),'existing hold presentation closes the decorative hands');
ben.applyVisual(1/60,{locked:true});assert(ben.wrists.every(b=>b.rotation.y===0)&&elbows.every(b=>b.rotation.y===0),'ordinary roll releases during existing game interactions');
console.log('PASS 60-bone Johnny, individually weighted digits; Ben continuous wrist/forearm with neutral walk and decorative guard curl');
