import assert from 'node:assert/strict';
import {createCivilian249} from '../civilian-cast249.js';
import {createCountyPerson207} from '../county-people207.js';
import {createPerformance,poseCivilian} from '../motion-quality.js';
import {supportsNpcMotion250,NPC_MOTION250} from '../npc-motion250.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const design={shirt:0xb99765,pants:0x514c43,hair:0x242321,skin:0xd6a17d,w:1.15,h:1.05,style:0};
const values=r=>[r.root.position.y,r.root.rotation.x,r.head.rotation.x,r.head.rotation.y,r.head.rotation.z,...r.legs.flatMap(l=>[l.leg.rotation.x,l.knee.rotation.x,l.foot.rotation.x]),...r.arms.flatMap(a=>[a.arm.rotation.x,a.arm.rotation.z,a.elbow.rotation.x])];
function run(hz,county){
 const world=new T.Group(),owner=new T.Group();world.add(owner);const r=county?createCountyPerson207(T,owner,0):createCivilian249(T,owner,design,true),s=createPerformance('Civilian',0);
 assert(supportsNpcMotion250(r,s));assert(!supportsNpcMotion250(r,createPerformance('Ben')));assert(!supportsNpcMotion250({root:{parent:{}}},s));
 const dt=1/hz,v=new T.Vector3(),g=r.mesh.geometry.attributes.position,sole=[];for(let i=0;i<g.count;i++)if(g.getY(i)<.10)sole.push(i);
 let prev=values(r),highest=0,lowest=Infinity,maxDelta=0,planted=0;
 const points=[];
 for(let j=0;j<6*hz;j++){
   const t=j*dt,speed=t<1?0:t<2.5?1.6:t<3?0:t<4?2.1:t<4.5?.1:0;
   const yaw=t<3.5?0:t<4?.6:0;
   owner.rotation.y=yaw;owner.position.z+=speed*dt*Math.cos(yaw);owner.position.x+=speed*dt*Math.sin(yaw);
   const old=owner.position.clone();poseCivilian(T,r,s,dt,speed);assert.deepEqual(owner.position.toArray(),old.toArray());assert.equal(owner.rotation.y,yaw);
   world.updateMatrixWorld(true);r.skeleton.update();
   const cur=values(r);assert(cur.every(Number.isFinite));maxDelta=Math.max(maxDelta,...cur.map((x,i)=>Math.abs(x-prev[i])));prev=cur;
   for(const k of sole){v.fromBufferAttribute(g,k);r.mesh.applyBoneTransform(k,v);r.mesh.localToWorld(v);lowest=Math.min(lowest,v.y);highest=Math.max(highest,v.y);}
   planted+=s.npcVisual250.anchors.filter(Boolean).length;
   if((j+1)%hz===0)points.push(cur);
 }
 assert(planted>10);assert(maxDelta<.70,`pose jump ${maxDelta}`);assert(Math.abs(r.root.rotation.x)<.006,'stopped pose settles');assert(Math.abs(r.legs[0].leg.rotation.x)<.30,'settled knee stance');
 console.log(hz,county?'County':'Attilan',{lowest,highest,maxDelta,planted,stopPitch:r.root.rotation.x});return {points,lowest,maxDelta};
}
for(const county of [false,true]){
 const a=run(30,county),b=run(60,county);const d=Math.max(...a.points.flatMap((p,i)=>p.map((n,j)=>Math.abs(n-b.points[i][j]))));console.log('max 30/60Hz pose difference at shared time',d);assert(d<.25);
 assert(a.lowest>-.075&&b.lowest>-.075,'shoe floor envelope');
}
assert(NPC_MOTION250.maxFrame<=.10);console.log('PASS connected NPC rapid start/stop/turn, bounded leg poses and floor envelope, 30/60Hz, untouched actor and heroes');
