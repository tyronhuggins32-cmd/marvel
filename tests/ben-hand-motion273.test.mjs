import assert from 'node:assert/strict';
import {sampleBenHand273} from '../ben-hand-motion273.js';
import {createBenHand211} from '../ben-hands211.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
for(const side of [-1,1]){
 const g=new T.Group(),h=createBenHand211(T,g,side,{stone:new T.MeshStandardMaterial()});
 const capture=t=>{h.update(0.016,{gesture:'comic-fist',actionProgress:t,actionIndex:5});g.updateMatrixWorld(true);h.skeleton.update();return {curl:h.metrics().curl,angles:h.metrics().jointAngles,tip:h.boneList.slice(1).filter((_,i)=>i%3===2).map(b=>h.root.worldToLocal(b.getWorldPosition(new T.Vector3())))}};
 const open=capture(0),closed=capture(.43),recover=capture(1);assert(open.curl<.2);assert(closed.curl>.99);assert(recover.curl<.2);
 assert(closed.tip.slice(0,3).every((v,i)=>v.distanceTo(open.tip[i])>.10));assert(closed.tip.slice(0,3).every((v,i)=>v.y>open.tip[i].y+.10));assert(closed.tip.every((v,i)=>v.toArray().every(Number.isFinite)));
 assert(recover.tip.every((v,i)=>v.distanceTo(open.tip[i])<1e-6));
 for(let k=0;k<=100;k++){const t=k/100,f=sampleBenHand273(t,side,5);assert(f.flex.flat().every(Number.isFinite));if(k>=24&&k<=68)assert(f.squeeze>.99);}
 assert.equal(sampleBenHand273(.45,side,3).squeeze,0);assert(sampleBenHand273(.45,side,5,false).squeeze<.5);
 console.log(side,'tip travel',closed.tip.map((v,i)=>v.distanceTo(open.tip[i]).toFixed(3)));
}
console.log('PASS independent phalanx closure, thumb opposition, held impact fist, full release, mirrored hands, open sweep');
