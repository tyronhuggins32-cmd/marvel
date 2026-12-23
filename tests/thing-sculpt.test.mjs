import assert from 'node:assert/strict';
import {THING_SCULPT} from '../thing-sculpt-data.js';
import {createThing191} from '../thing-model.js';
import {createPerformance,poseCivilian} from '../motion-quality.js';
import {createHeroSecondaryPhysics} from '../character-secondary.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
for(const name of ['body','face']){
 const m=THING_SCULPT[name],p=new Int16Array(decode(m.p).buffer),ix=new Uint16Array(decode(m.i).buffer),links=Array.from({length:m.vertices},()=>new Set()),edges=new Map();
 for(let i=0;i<ix.length;i+=3)for(let k=0;k<3;k++){const a=ix[i+k],b=ix[i+(k+1)%3];links[a].add(b);links[b].add(a);const key=[a,b].sort((a,b)=>a-b).join(':');edges.set(key,(edges.get(key)||0)+1);}
 const connected=(seed,allow=()=>true)=>{let todo=[seed],seen=new Set();while(todo.length){let i=todo.pop();if(seen.has(i)||!allow(i))continue;seen.add(i);for(const n of links[i])if(!seen.has(n))todo.push(n);}return seen;};
 assert.equal(connected(0).size,m.vertices,name+' continuous component');assert([...edges.values()].every(n=>n===2),name+' manifold');
 if(name==='body'){
  // Guarantee the palm/thumb is not welded to hip/thigh. Only the actual
  // shoulder joins the arm to the torso; this checks full mesh topology.
  for(const side of [-1,1]){
   let hand=-1;for(let i=0;i<m.vertices;i++)if(p[i*3]*side>6200&&p[i*3+1]<7900&&p[i*3+1]>6400){hand=i;break;}
   assert(hand>=0);
   const arm=connected(hand,i=>p[i*3+1]<11400);
   assert(arm.size>800,'lower arm and hand connected');
   assert([...arm].every(i=>p[i*3]*side>4100),'lower arm separate from hip/legs at rest');
  }
 }
 console.log(name,m.vertices,m.triangles,'continuous manifold');
}
const scene=new T.Scene(),body=new T.Group(),other=new T.Group();scene.add(body,other);other.position.set(3,0,-1);
const blue=new T.MeshStandardMaterial({color:0x193d79}),a=createThing191(T,body,blue),b=createThing191(T,other,blue);
assert.notEqual(a.model.rock.skeleton,b.model.rock.skeleton,'independent controlled and companion actors');
assert.equal(a.model.rock.skeleton.bones.length,11);
const weights=a.model.rock.geometry.attributes.skinWeight;for(let i=0;i<weights.count;i++)assert(Math.abs(weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i)-1)<.00001);
for(const [i,side] of [-1,1].entries()){
 assert.equal(a.arms[i].position.x,side*.49);assert.equal(a.elbows[i].position.y,-.38);assert.equal(a.legs[i].leg.position.y,.85);assert.equal(a.legs[i].knee.position.y,-.38);assert.equal(a.feet[i].position.y,-.36);
}
const rig={root:body,head:a.head,arms:a.arms.map((arm,i)=>({arm,elbow:a.elbows[i]})),legs:a.legs.map(({leg,knee},i)=>({leg,knee,foot:a.feet[i]}))};
const gait=createPerformance('Ben',0),sec=createHeroSecondaryPhysics(T,{ben:body,benCompanion:other,benMaterial:blue}),v=new T.Vector3();
const data=a.model.rock.geometry.attributes.position;
for(let t=0;t<360;t++){
 const speed=t<120?2.8:t<240?6.5:0;body.position.z+=speed/60;poseCivilian(T,rig,gait,1/60,speed);scene.updateMatrixWorld(true);a.model.rock.skeleton.update();sec.step(1/60);
 for(let i=0;i<data.count;i+=157){a.model.rock.getVertexPosition(i,v);assert(v.toArray().every(Number.isFinite));assert(Math.abs(v.x)<1.8&&Math.abs(v.z)<2&&v.y>-.45&&v.y<3,'bounded deformed vertex');}
}
assert(sec.metrics().Ben.some(q=>q.kind==='cloth'));assert(sec.metrics().BenCompanion.some(q=>q.kind==='cloth'));
assert(b.model.rock.skeleton.bones.every(bone=>!a.model.rock.skeleton.bones.includes(bone)));
console.log('PASS original joints, 11 weighted bones, independent companion, gait and garment spring');
