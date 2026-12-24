// Rendering-only two-bone foot placement and gentle walking feedback.
// Inputs come from physics-resolved character position; never write to
// the controller, collision body, jump speed, world damage or commands.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function benSurface208(x,z,base,{zone='town',streetHeight=()=>0,obstacles=[]}={}){
 let y=base,surface='stone';
 if(zone==='town'&&base<.18){const h=streetHeight(x,z);if(h>.01){y=Math.max(base,h);surface='pavement';}else surface='earth';}
 for(const o of obstacles){
  if(!Number.isFinite(o.h)||o.h>base+.14||o.h<base-.03)continue;
  if(Math.abs(x-o.x)<o.w/2&&Math.abs(z-o.z)<o.d/2){y=Math.max(y,o.h);surface='stone';}
 }
 return {y,surface};
}
export function createBenContact208(T){
 const point=new T.Vector3(),hip=new T.Vector3(),d=new T.Vector3(),bend=new T.Vector3(),upper=new T.Vector3(),lower=new T.Vector3(),basisX=new T.Vector3(),basisY=new T.Vector3(),basisZ=new T.Vector3();
 const mat=new T.Matrix4(),q=new T.Quaternion(),ankleQ=new T.Quaternion(),parentQ=new T.Quaternion(),yawQ=new T.Quaternion(),rollQ=new T.Quaternion(),axisX=new T.Vector3(1,0,0),axisY=new T.Vector3(0,1,0);
 const last=[null,null],contact=[false,false];let lastEnabled=false,errors=[0,0],events=0;
 function clear(){last.fill(null);contact.fill(false);lastEnabled=false;errors=[0,0];}
 function solve({body,legs,feet,poses,world,scale=1,surfaceAt,enabled=true,dt=0}){
  if(!enabled){clear();return [];}
  body.updateWorldMatrix(true,false);let out=[];
  for(let i=0;i<2;i++){
   const f=poses[i],{leg,knee}=legs[i],foot=feet[i],parent=leg.parent;
   const hx=(i?1:-1)*.19,fx=hx+(f.x||0),fz=f.z||0;
   const sin=Math.sin(world.yaw),cos=Math.cos(world.yaw),x=world.x+scale*(cos*fx+sin*fz),z=world.z+scale*(-sin*fx+cos*fz);
   const sample=surfaceAt(x,z),level=sample.y;
   const L=Math.max(.05,Math.abs(knee.position.y)),M=Math.max(.05,Math.abs(foot.position.y));
   // Step height follows the same virtual surface; only the sole and bones
   // move, never the collision capsule. Swing feet keep the authored lift.
   const ar=clamp(f.roll||0,-.25,.30),ankleSupport=f.soleAdjust233?.105*Math.cos(ar)+.05*Math.sin(ar):.105;
   point.set(x,level+scale*(ankleSupport+Math.max(0,f.lift||0)),z);parent.worldToLocal(point);
   hip.copy(leg.position);d.copy(point).sub(hip);
   const dist=clamp(d.length(),.10,L+M-.003);if(d.lengthSq()<1e-8)d.set(0,-1,0);d.normalize();
   // Natural knee plane projects the character's forward axis perpendicular
   // to the hip-ankle vector. This handles lateral moves without bending
   // knees sideways or twisting the joint around its axis.
   bend.set(0,0,1).addScaledVector(d,-d.z);if(bend.lengthSq()<1e-6)bend.set(1,0,0).addScaledVector(d,-d.x);bend.normalize();
   const along=(L*L+dist*dist-M*M)/(2*dist),height=Math.sqrt(Math.max(0,L*L-along*along));
   upper.copy(d).multiplyScalar(along).addScaledVector(bend,height).normalize();
   lower.copy(d).multiplyScalar(dist).addScaledVector(upper,-L).normalize();
   basisY.copy(upper).negate();basisZ.copy(bend).addScaledVector(basisY,-bend.dot(basisY)).normalize();basisX.crossVectors(basisY,basisZ).normalize();basisZ.crossVectors(basisX,basisY).normalize();
   mat.makeBasis(basisX,basisY,basisZ);q.setFromRotationMatrix(mat);
   const weight=f.contact?.97:.86;
   leg.quaternion.slerp(q,weight);
   const flex=clamp(Math.acos(clamp(upper.dot(lower),-1,1)),0,2.25);
   knee.rotation.set(knee.rotation.x+(flex-knee.rotation.x)*weight,0,0);
   body.updateWorldMatrix(true,false);knee.getWorldQuaternion(parentQ);yawQ.setFromAxisAngle(axisY,world.yaw);rollQ.setFromAxisAngle(axisX,clamp(f.roll||0,-.25,.30));ankleQ.copy(parentQ).invert().multiply(yawQ).multiply(rollQ);
   foot.quaternion.slerp(ankleQ,f.contact?.96:.80);
   body.updateWorldMatrix(true,false);const sole=foot.localToWorld(point.set(0,-.105,.05));errors[i]=sole.y-level-Math.max(0,f.lift||0)*scale;
   last[i]={x,z,y:level,surface:sample.surface,contact:!!f.contact};
   if(lastEnabled&&f.contact&&!contact[i]){out.push({x,z,y:level,surface:sample.surface,foot:i});events++;}
   contact[i]=!!f.contact;
  }
  lastEnabled=true;return out;
 }
 function metrics(){return {enabled:lastEnabled,feet:last.map(f=>f?{...f}:null),error:errors.slice(),events};}
 return {solve,metrics,clear};
}
export function createBenFootfall208(T,scene){
 const pool=[],geometry=new T.SphereGeometry(1,6,4);
 for(let i=0;i<8;i++){const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0xb9a88d,transparent:true,opacity:0,depthWrite:false}));mesh.name='Gentle ordinary footstep dust';mesh.visible=false;scene.add(mesh);pool.push({mesh,age:1,dx:0,dz:0});}
 let cursor=0,lastSound=-1e9,count=0;
 function footfall(foot,speed,ac=null,enabled=true){
  if(!enabled||speed<.35)return;count++;
  if(foot.surface==='earth'&&speed>1.0){
   for(let i=0;i<2;i++){const q=pool[cursor++%pool.length],a=cursor*2.399;q.age=0;q.dx=Math.cos(a)*.32;q.dz=Math.sin(a)*.32;q.mesh.position.set(foot.x+q.dx*.2,foot.y+.035,foot.z+q.dz*.2);q.mesh.scale.setScalar(.07+clamp(speed/12)*.04);q.mesh.material.opacity=.24;q.mesh.visible=true;}
  }
  // Small game footstep foley. No speech synthesis or unapproved voice.
  if(!ac||ac.state!=='running'||ac.currentTime-lastSound<.11)return;
  try{lastSound=ac.currentTime;const t=lastSound,o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(foot.surface==='earth'?63:87,t);o.frequency.exponentialRampToValueAtTime(42,t+.085);g.gain.setValueAtTime(.014+clamp(speed/12)*.013,t);g.gain.exponentialRampToValueAtTime(.0001,t+.095);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.11);}catch{}
 }
 function update(dt){for(const q of pool){if(!q.mesh.visible)continue;q.age+=dt;if(q.age>.42){q.mesh.visible=false;continue;}q.mesh.position.x+=q.dx*dt;q.mesh.position.y+=.11*dt;q.mesh.position.z+=q.dz*dt;q.mesh.scale.setScalar(.07+q.age*.16);q.mesh.material.opacity=.23*(1-q.age/.42);}}
 return {footfall,update,metrics:()=>({events:count,active:pool.filter(p=>p.mesh.visible).length,pool:pool.length})};
}
