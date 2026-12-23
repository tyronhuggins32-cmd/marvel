// A gentle, optional noncombat greeting. Physics remains authoritative;
// the state contributes only a transient crouch and a hand-to-pet pose.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export function createBenPet209(){return {dog:null,age:0,weight:0,side:1,requested:false,held:false,error:null,available:false};}
export function nearbyDog209(p,pets){
 return pets.filter(q=>q.species==='dog'&&q.g.visible&&Math.abs(q.g.position.y-p.y)<.65)
  .map(q=>[q,Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)]).filter(q=>q[1]>=.48&&q[1]<=1.30).sort((a,b)=>a[1]-b[1])[0]?.[0]||null;
}
export function stepBenPet209(state,dt,{eligible=false,near=null,request=false,cancel=false,player=null}={}){
 dt=clamp(Number.isFinite(dt)?dt:0,0,.065);state.available=eligible&&!!near;
 if(!state.dog&&state.available&&request&&!cancel&&player){state.dog=near;state.age=0;state.error=null;const dx=near.g.position.x-player.position.x,dz=near.g.position.z-player.position.z,y=player.rotation.y;state.side=(Math.cos(y)*dx-Math.sin(y)*dz)>=0?1:0;}
 if(state.dog){state.age+=dt;if(!eligible||cancel||!state.dog.g.visible||Math.hypot(state.dog.g.position.x-player.position.x,state.dog.g.position.z-player.position.z)>1.55)state.age=Math.max(state.age,2.18);}
 const desired=state.dog?smooth(state.age/.45)*(1-smooth((state.age-2.1)/.55)):0;
 state.weight+= (desired-state.weight)*(1-Math.exp(-dt*17));
 if(state.dog&&state.age>2.75&&state.weight<.015){state.dog=null;state.weight=0;state.error=null;}
 return state;
}
function worldOrient(T,bone,rest,dir,weight){
 if(rest.lengthSq()<1e-9||dir.lengthSq()<1e-9)return;
 let current=bone.getWorldQuaternion(new T.Quaternion()),from=rest.clone().normalize().applyQuaternion(current),delta=new T.Quaternion().setFromUnitVectors(from,dir.clone().normalize()),world=delta.multiply(current),local=bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world);
 bone.quaternion.slerp(local,clamp(weight));bone.updateWorldMatrix(true,true);
}
export function poseBenPet209(T,state,{body,arms,elbows,wrists}){
 if(!state.dog||state.weight<.01)return null;
 const i=state.side,arm=arms[i],elbow=elbows[i],wrist=wrists[i];
 const head=state.dog.actor.bones.find(b=>b.name==='dog head');if(!head)return null;
 body.updateWorldMatrix(true,true);head.updateWorldMatrix(true,false);
 const stroke=Math.sin((state.age-.42)*Math.PI*3)*.048*state.weight;
 const palm=head.localToWorld(new T.Vector3(0,.115,.025+stroke));
 // Wrist above the pet's coat, rather than inside the muzzle.
 const bendTarget=palm.clone().add(new T.Vector3(0,.13,0)),a=arm.getWorldPosition(new T.Vector3()),b=elbow.getWorldPosition(new T.Vector3()),c=wrist.getWorldPosition(new T.Vector3()),l1=a.distanceTo(b),l2=b.distanceTo(c);
 if(l1<.05||l2<.05)return null;
 const axis=bendTarget.clone().sub(a),dist=clamp(axis.length(),Math.abs(l1-l2)+.015,l1+l2-.012);if(axis.lengthSq()<1e-6)return null;axis.normalize();
 const outward=new T.Vector3(i?1:-1,0,-.15).applyQuaternion(body.getWorldQuaternion(new T.Quaternion()));outward.addScaledVector(axis,-outward.dot(axis));if(outward.lengthSq()<.001)outward.set(0,0,-1).addScaledVector(axis,axis.z);outward.normalize();
 const along=(l1*l1+dist*dist-l2*l2)/(2*dist),side=Math.sqrt(Math.max(0,l1*l1-along*along)),joint=a.clone().addScaledVector(axis,along).addScaledVector(outward,side);
 worldOrient(T,arm,elbow.position,joint.sub(a),state.weight);const e=elbow.getWorldPosition(new T.Vector3());
 worldOrient(T,elbow,wrist.position,bendTarget.clone().sub(e),state.weight);
 const w=wrist.getWorldPosition(new T.Vector3());worldOrient(T,wrist,new T.Vector3(0,-1,0),palm.clone().sub(w),state.weight);
 state.error=w.distanceTo(bendTarget);return {target:palm.toArray(),wrist:w.toArray(),error:state.error,side:i};
}
