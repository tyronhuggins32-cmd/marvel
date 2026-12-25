// Comic vehicle pickup performance. Ownership, collision and release stay with the caller.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const ramp=(t,a,b)=>ease((t-a)/(b-a));
const mix=(a,b,t)=>a+(b-a)*t;
function sample(t,keys){for(let i=1;i<keys.length;i++){if(t<=keys[i][0]){const a=keys[i-1],b=keys[i],w=ramp(t,a[0],b[0]);return a.slice(1).map((v,j)=>mix(v,b[j+1],w))}}return keys.at(-1).slice(1)}
function signedAngle(T,a,b){return Math.atan2(new T.Vector3().crossVectors(a,b).y,a.dot(b))}
export function beginCarLift255(T,s,car,player){
 car.updateWorldMatrix(true,true);player.updateWorldMatrix(true,false);
 s.car=car;s.origin=car.getWorldPosition(new T.Vector3());s.startQ=car.getWorldQuaternion(new T.Quaternion());
 s.w=Number(car.userData.width)||1.8;s.l=Number(car.userData.length)||4.2;s.y=Number.isFinite(car.userData.chassisSole)?car.userData.chassisSole:.236;
 const a=car.worldToLocal(player.getWorldPosition(new T.Vector3())),side=Math.abs(a.x/s.w)>Math.abs(a.z/s.l);
 s.localCenter=side?new T.Vector3(Math.sign(a.x||1)*s.w*.40,s.y,clamp(a.z,-s.l*.18,s.l*.18)):new T.Vector3(clamp(a.x,-s.w*.12,s.w*.12),s.y,Math.sign(a.z||1)*s.l*.44);
 s.localAxis=side?new T.Vector3(0,0,1):new T.Vector3(1,0,0);
 const right=new T.Vector3(1,0,0).applyQuaternion(player.getWorldQuaternion(new T.Quaternion()));if(s.localAxis.clone().applyQuaternion(s.startQ).dot(right)<0)s.localAxis.negate();
 s.startAxis=s.localAxis.clone().applyQuaternion(s.startQ);s.startAxis.y=0;s.startAxis.normalize();
 s.startContact=s.localCenter.clone().applyQuaternion(s.startQ).add(s.origin);
 s.toward=s.startContact.clone().sub(player.getWorldPosition(new T.Vector3())).setY(0).normalize();if(s.toward.lengthSq()<.001)s.toward.set(0,0,1).applyQuaternion(player.getWorldQuaternion(new T.Quaternion()));
}
function orient(T,bone,rest,target,weight){if(target.lengthSq()<1e-8||rest.lengthSq()<1e-8)return;const q=bone.getWorldQuaternion(new T.Quaternion()),from=rest.clone().normalize().applyQuaternion(q),wanted=new T.Quaternion().setFromUnitVectors(from,target.clone().normalize()).multiply(q);bone.quaternion.slerp(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(wanted),clamp(weight));bone.updateWorldMatrix(true,true)}
function palm(T,finger,inward){const y=finger.clone().negate().normalize(),z=inward.clone().addScaledVector(y,-inward.dot(y)).normalize(),x=y.clone().cross(z).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}
export function poseCarLift255(T,s,{body,arms,elbows,wrists,car,t}){
 if(!car||!body?.parent)return [];
 if(s.car!==car||!s.origin)beginCarLift255(T,s,car,body.parent);
 t=clamp(Number.isFinite(t)?t:0);body.updateWorldMatrix(true,true);car.updateWorldMatrix(true,true);
 const up=new T.Vector3(0,1,0),playerQ=body.parent.getWorldQuaternion(new T.Quaternion()),forward=new T.Vector3(0,0,1).applyQuaternion(playerQ).setY(0).normalize(),right=new T.Vector3(1,0,0).applyQuaternion(playerQ).setY(0).normalize();
 const turn=signedAngle(T,forward,s.toward)*ramp(t,0,.18)*(1-ramp(t,.38,.92));body.rotation.y=turn;body.updateWorldMatrix(true,true);
 const center=arms[0].getWorldPosition(new T.Vector3()).add(arms[1].getWorldPosition(new T.Vector3())).multiplyScalar(.5);
 const [reach,dy]=sample(t,[[0,.62,-.53],[.30,.61,-.50],[.46,.61,-.25],[.62,.58,.11],[.78,.52,.55],[.86,.44,.70],[.94,.09,.74],[1,.07,.76]]);
 const ahead=s.toward.clone().applyAxisAngle(up,signedAngle(T,s.toward,forward)*ramp(t,.36,.90));
 const wanted=center.clone().addScaledVector(ahead,reach).addScaledVector(up,dy),move=ramp(t,.285,.51),localSlide=ramp(t,.83,.98);
 const midpoint=s.startContact.clone().lerp(wanted,move),local=s.localCenter.clone().lerp(new T.Vector3(0,s.y,0),localSlide);
 const yaw=Math.atan2(forward.x,forward.z)+Math.PI/2,q=s.startQ.clone().slerp(new T.Quaternion().setFromAxisAngle(up,yaw),ramp(t,.84,.99));
 const rock=.037*Math.sin(Math.PI*ramp(t,.47,.90));q.premultiply(new T.Quaternion().setFromAxisAngle(right,rock));
 const origin=midpoint.clone().sub(local.clone().applyQuaternion(q));origin.y=Math.max(s.origin.y,origin.y);
 if(car.parent){car.position.copy(car.parent.worldToLocal(origin));car.quaternion.copy(car.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));}else{car.position.copy(origin);car.quaternion.copy(q)}
 car.updateWorldMatrix(true,true);
 const pair=s.startAxis.clone().applyAxisAngle(up,signedAngle(T,s.startAxis,right)*ramp(t,.84,.99)),pairLocal=pair.applyQuaternion(q.clone().invert());pairLocal.y=0;pairLocal.normalize();
 const normal=up.clone().applyQuaternion(q).normalize(),finger=ahead.clone().addScaledVector(normal,-ahead.dot(normal)).normalize(),basis=palm(T,finger,normal),weight=ramp(t,.035,.255),metrics=[];
 for(let i=0;i<2;i++){
  const a=arms[i],e=elbows[i],w=wrists[i],sign=i?1:-1;const sh=a.getWorldPosition(new T.Vector3()),oldE=e.getWorldPosition(new T.Vector3()),oldW=w.getWorldPosition(new T.Vector3()),l1=sh.distanceTo(oldE),l2=oldE.distanceTo(oldW);if(l1<.05||l2<.05)continue;
  const localP=local.clone().addScaledVector(pairLocal,sign*.47);localP.x=clamp(localP.x,-s.w*.42,s.w*.42);localP.z=clamp(localP.z,-s.l*.45,s.l*.45);localP.y=s.y;
  const contact=car.localToWorld(localP),ws=w.getWorldScale(new T.Vector3()),palmOffset=new T.Vector3(0,-.105*ws.y,.072*ws.z).applyQuaternion(basis),wish=contact.clone().sub(palmOffset);
  const axis=wish.clone().sub(sh),d=clamp(axis.length(),Math.abs(l1-l2)+.006,l1+l2-.008);if(axis.lengthSq()<1e-8)continue;axis.normalize();
  const plane=new T.Vector3(sign*.60,-.24,.68).applyQuaternion(playerQ);plane.addScaledVector(axis,-plane.dot(axis));if(plane.lengthSq()<1e-7)plane.copy(right).multiplyScalar(sign).addScaledVector(axis,-right.dot(axis)*sign);if(plane.lengthSq()<1e-7)continue;plane.normalize();
  const k=(l1*l1+d*d-l2*l2)/(2*d),r=Math.sqrt(Math.max(0,l1*l1-k*k)),joint=sh.clone().addScaledVector(axis,k).addScaledVector(plane,r);
  orient(T,a,e.position,joint.clone().sub(sh),weight);orient(T,e,w.position,sh.clone().addScaledVector(axis,d).sub(e.getWorldPosition(new T.Vector3())),weight);
  w.quaternion.slerp(w.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(basis),weight);w.updateWorldMatrix(true,true);
  const wrist=w.getWorldPosition(new T.Vector3()),actual=w.localToWorld(new T.Vector3(0,-.105,.072));metrics.push({side:i,kind:'chassis',contact:contact.toArray(),wrist:wrist.toArray(),error:actual.distanceTo(contact),weight});
 }
 return metrics;
}
