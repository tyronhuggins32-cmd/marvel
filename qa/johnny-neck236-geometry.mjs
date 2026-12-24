import assert from 'node:assert/strict';
import {JOHNNY_ANATOMY229 as data} from '../johnny-anatomy229-data.js';
import {fitJohnnyNeck233} from '../johnny-neck233.js';
import {fitJohnnyNeck236,createJohnnyNeckFollow236} from '../johnny-neck236.js';
import {createJohnnyV150} from '../johnny-model-v150.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),raw=new Int16Array(bytes(data.face.p).buffer),g=new T.BufferGeometry();
g.setAttribute('position',new T.BufferAttribute(Float32Array.from(raw,x=>x/16000),3));g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(data.face.i).buffer),1));g.computeVertexNormals();
const old=g.clone(),updated=g.clone();fitJohnnyNeck233(T,old);const stats=fitJohnnyNeck236(T,updated);
let touched=0,peak=0;
for(let i=0;i<raw.length/3;i++){
 const a=old.attributes.position,b=updated.attributes.position,x=a.getX(i),y=a.getY(i),z=a.getZ(i),d=Math.hypot(b.getX(i)-x,b.getY(i)-y,b.getZ(i)-z);
 if(d>1e-7){touched++;assert(y<-.062);if(z>.035)assert(y<-.135);}
 if(y>=-.062||z>.035&&y>=-.135)assert(d<1e-7,'face, ears and front jaw must remain unchanged');
 assert(d<.029);peak=Math.max(peak,d);
}
assert(touched>500);assert(stats.neckChanged>500);
globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){}}),createElement:()=>({width:128,height:128,getContext(){return new Proxy({},{get:(o,k)=>o[k]||(()=>{})})}})};
const hero=new T.Group(),rig=createJohnnyV150(T,hero);
const neck=rig.jHuman.find(x=>x.name==='sculpted face and ears'),neckBase=rig.bones.find(b=>b.name==='neck base'),neckTop=rig.bones.find(b=>b.name==='neck upper'),base=neck.geometry.attributes.position.array.slice(),v=new T.Vector3(),q=new T.Vector3();
const follower=createJohnnyNeckFollow236(T,neck.geometry,rig.jHead,neckTop,neckBase);
hero.updateMatrixWorld(true);
const bind=neckBase.matrixWorld.clone().invert().multiply(rig.jHead.matrixWorld);
let anchorPeak=0;
for(const pitch of [-.26,0,.26])for(const yaw of [-.45,0,.45]){
 rig.jHead.rotation.set(pitch,yaw,0);hero.updateMatrixWorld(true);follower.sync();
 const p=neck.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  assert(Number.isFinite(p.getX(i))&&Number.isFinite(p.getY(i))&&Number.isFinite(p.getZ(i)));
  if(base[i*3+1]<-.203){v.fromBufferAttribute(p,i).applyMatrix4(rig.jHead.matrixWorld);q.fromArray(base,i*3).applyMatrix4(bind).applyMatrix4(neckBase.matrixWorld);anchorPeak=Math.max(anchorPeak,v.distanceTo(q));}
 }
}
assert(anchorPeak<.001);assert(rig.bones.length===66);assert(hero.userData.collar236.changed>100);assert(hero.userData.collar236.peak<=.029);
console.log('PASS unchanged face/front jaw, localized cervical sculpt, no disconnected anchored neck, 66 bones, bounded fitted collar', {touched,peak,anchorPeak,collar:hero.userData.collar236});
