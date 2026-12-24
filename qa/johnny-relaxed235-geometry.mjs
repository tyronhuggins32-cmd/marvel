import assert from 'node:assert/strict';
import {createJohnnyV150} from '../johnny-model-v150.js';
import {createJohnnySkeletonAnimator} from '../johnny-skeleton-animator209.js';
import {createPerformance,stepPerformance,sampleFoot} from '../motion-quality.js';
import {createJohnnyGait233,applyJohnnyGait233,johnnyFoot233,johnnyBody233} from '../johnny-gait233.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){}}),createElement:()=>({width:128,height:128,getContext(){return new Proxy({},{get:(o,k)=>o[k]||(()=>{})})}})};
const hero=new T.Group(),rig=createJohnnyV150(T,hero),anim=createJohnnySkeletonAnimator(rig),p=createPerformance('Johnny'),g=createJohnnyGait233();
const local=b=>hero.worldToLocal(b.getWorldPosition(new T.Vector3()));
const positions=rig.garment.geometry.attributes.position;
let neutral=[],motion=[],maxPenetration=0,worst=null;
for(let frame=0;frame<600;frame++){
 const speed=frame<90?0:frame<240?2.35:frame<480?12:0,dt=1/60,raw=stepPerformance(p,dt,speed,true,{running:speed>6});
 const m=applyJohnnyGait233(g,raw,p,dt,{enabled:true,grounded:true,distance:speed*dt,speed}),run=m.run;
 for(let i=0;i<2;i++){
 const side=i?1:-1,f=johnnyFoot233(sampleFoot(m.phase+i*.5,m.g,m.motion,i),m,i);
 const [pitch,bend,spread]=anim.armTargets(i,dt,{shoulder:f.arm*m.motion-.06,bend:f.elbow,spread:f.spread233??.035,ordinary:true,motion:m.motion,run,accel:m.accel,source233:true});
 rig.jArms[i].a.rotation.set(pitch,0,side*spread);rig.jArms[i].elbow.rotation.x=bend;
 }
 anim.update(dt,{grounded:true,ordinary:true,motion:m.motion,run,phase:m.phase,time:frame*dt,source233:m.source233,speed});
 hero.updateMatrixWorld(true);
 if(frame%12===0&&frame>48){
 const arms=rig.hands.map((h,i)=>({palm:local(h.palm).toArray(),elbow:local(h.elbow).toArray(),spread:rig.jArms[i].a.rotation.z*(i?1:-1)}));
 assert(arms.every(a=>a.palm.every(Number.isFinite)&&a.spread<-.12&&a.spread>-.28));
 if(speed===0&&frame>=540){neutral.push(arms);for(const a of arms)assert(Math.abs(a.palm[0])>.19&&Math.abs(a.palm[0])<.285,'settled hands should lie at hips');}
 else if(speed>0)motion.push({speed,arms});
 // Check rendered garment contour separation below the shoulder. Compare
 // lateral x of inward-facing arm vertices against torso envelope in
 // nearby y/z cells. Skip rib/shoulder seam where continuous skin joins.
 const torso=new Map(),arm=[],v=new T.Vector3();
 const cell=(y,z)=>[Math.round(y/.025),Math.round(z/.025)];
 for(let j=0;j<positions.count;j++){
  let x=positions.getX(j),y=positions.getY(j);if(y<.76||y>1.28)continue;
  const isArm=Math.abs(x)>.30,isTorso=Math.abs(x)<.225;if(!isArm&&!isTorso)continue;
  v.fromBufferAttribute(positions,j);rig.garment.applyBoneTransform(j,v);
  if(v.y<.74||v.y>1.24)continue;
  const [a,b]=cell(v.y,v.z),side=v.x>0?1:-1,key=side+','+a+','+b;
  if(isTorso)torso.set(key,Math.max(torso.get(key)||0,Math.abs(v.x)));
  else arm.push([side,a,b,Math.abs(v.x)]);
 }
 for(const [s,y,z,x] of arm){const t=torso.get(s+','+y+','+z);if(t!==undefined&&t-x>maxPenetration){maxPenetration=t-x;worst={frame,speed,side:s,y:y*.025,z:z*.025,arm:x,torso:t}};}
 }
}
assert(neutral.length>2&&motion.length>10);assert(maxPenetration<.003,"no sampled overlap below deltoid");console.log('PASS grounded arm targets, wrist/hip alignment, natural release and both locomotion modes',neutral.at(-1), 'approx garment overlap (mm)',maxPenetration*1000,worst);
const bypass={shoulder:-1.2,bend:-.4,spread:.2,ordinary:false};assert.deepEqual(anim.armTargets(0,1/60,bypass),[-1.2,-.4,.2]);
