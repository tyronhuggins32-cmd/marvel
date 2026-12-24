import assert from 'node:assert/strict';
import {createJohnnyV150,setJohnnyFlameForm} from '../johnny-model-v150.js';
import {createJohnnySole224} from '../johnny-sole224.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
globalThis.document={createElement:()=>({width:128,height:128,getContext(){return new Proxy({},{get:(o,k)=>o[k]||(()=>{})})}})};
const scene=new T.Group(),hero=new T.Group();scene.add(hero);const rig=createJohnnyV150(T,hero);
const sole=createJohnnySole224(T,[rig.jParts[0].mesh,...rig.tailoring.pieces.filter(p=>p.name.includes('boot sole'))],rig.root,hero);
for(const flame of [false,true]){
 setJohnnyFlameForm(rig,flame,rig.jFlame);
 for(const floor of [0,4.88,9.4])for(const bend of [0,.4,.8,1]){
  hero.position.set(0,floor,0);hero.rotation.set(.11*bend,0,0);rig.root.position.y=-.18*bend;rig.jLegs.forEach((o,i)=>{o.l.rotation.x=-.54*bend;o.k.rotation.x=.99*bend;o.f.rotation.x=-.39*bend;});
  const data=sole.seat(floor,{landing:true});const actual=sole.measure();
  assert(actual>=floor-.002,'visible sole below floor');assert(Math.abs(actual-(floor+.009))<.005,'contact correction mismatch');assert.equal(data.count,sole.metrics().count);
 }
}
console.log('PASS actual weighted flame and normal uniform sole contact through crouch poses and roof heights',sole.metrics());
