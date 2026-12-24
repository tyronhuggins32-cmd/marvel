import assert from 'node:assert/strict';
import {createJohnnySkeletonAnimator} from '../johnny-skeleton-animator209.js';
function fixture(){
 const bone=name=>({name,rotation:{x:0,y:0,z:0}});
 const bones=['lumbar spine','upper thoracic spine','upper chest','neck base','neck upper','pelvis articulation'].map(bone);while(bones.length<66)bones.push(bone('test'+bones.length));
 const hands=[0,1].map(i=>({elbow:bone('elbow'+i),wrist:bone('wrist'+i),palm:bone('palm'+i),fingers:Array.from({length:5},(_,d)=>[0,1,2].map(j=>bone('finger'+i+d+j)))}));
 const jArms=hands.map((h,i)=>({a:bone('shoulder'+i),elbow:h.elbow}));
 const rig={bones,hands,jArms,clavicles:[bone('clavL'),bone('clavR')],feet:[bone('toeL'),bone('toeR')],hairBones:[],armArticulations:[0,1].map(i=>({cap:bone('cap'+i),upperRoll:bone('upper'+i),foreRoll:bone('fore'+i)}))};
 return {rig,anim:createJohnnySkeletonAnimator(rig)};
}
function pose(state,source){const {rig,anim}=fixture();for(let f=0;f<150;f++)anim.update(1/60,{phase:.23,time:f/60,motion:1,ordinary:true,grounded:true,...state,source233:source?{weight:1,hipYaw:0,hipRoll:0}:null});return rig.hands.map(h=>[h.wrist.rotation.y,h.elbow.rotation.y,h.fingers[2][1].rotation.x,h.fingers[0][0].rotation.z]);}
for(const s of [{run:0,motion:0},{run:0,motion:1},{run:1,flying:true},{run:1,aiming:true},{run:1,casting:true}])assert.deepEqual(pose(s,true),pose(s,false));
const old=pose({run:1,speed:12},false),next=pose({run:1,speed:12},true);
assert(Math.abs(next[0][0])-Math.abs(old[0][0])>.40);
assert(Math.abs(next[0][2])-Math.abs(old[0][2])>.12);
assert(Math.abs(next[0][2])<.50);
console.log('PASS source-run-only palm pronation and gentle curl; idle/walk/flight/aim/cast wrist poses unchanged.',old,next);
