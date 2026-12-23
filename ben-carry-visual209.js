// Cosmetic-only grip alignment: the prop stays on its existing game transform.
// Solve the upper arm and forearm toward the current rendered surface; no
// changes to collisions, prop selection, attachment position, or release.
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
function orient(T,bone,rest,target,weight){
 if(target.lengthSq()<1e-8||rest.lengthSq()<1e-8)return;
 const q=bone.getWorldQuaternion(new T.Quaternion()),start=rest.clone().normalize().applyQuaternion(q);
 const world=new T.Quaternion().setFromUnitVectors(start,target.clone().normalize()).multiply(q);
 const local=bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world);
 bone.quaternion.slerp(local,clamp(weight));bone.updateWorldMatrix(true,true);
}
export function poseCarryVisual209(T,{body,arms,elbows,wrists,prop,progress=1}){
 if(!prop||prop.car||!prop.m?.geometry||progress<.18)return [];
 const root=prop.m,g=root.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;if(!bb)return [];
 body.updateWorldMatrix(true,true);root.updateWorldMatrix(true,false);
 const center=bb.getCenter(new T.Vector3()),half=bb.getSize(new T.Vector3()).multiplyScalar(.5);
 const weight=smooth((progress-.18)/.40),metrics=[];
 for(let i=0;i<2;i++){
  const a=arms[i],e=elbows[i],w=wrists[i],sign=i?1:-1;
  const shoulder=a.getWorldPosition(new T.Vector3()),elbow=e.getWorldPosition(new T.Vector3()),oldW=w.getWorldPosition(new T.Vector3()),l1=shoulder.distanceTo(elbow),l2=elbow.distanceTo(oldW);
  if(l1<.05||l2<.05)continue;
  // Use the visible near side of the item, not a synthetic floating target.
  const s=root.worldToLocal(shoulder.clone()),rel=s.clone().sub(center);
  const x=rel.x<0?-1:1;
  const local=new T.Vector3(center.x+x*half.x*.91,center.y-half.y*.23,center.z+clamp(rel.z,-half.z*.50,half.z*.50));
  const contact=root.localToWorld(local.clone()),normal=new T.Vector3(x,0,0).applyQuaternion(root.getWorldQuaternion(new T.Quaternion()));
  // Palm rests against the outside; fingers travel along the surface.
  const target=contact.clone().addScaledVector(normal,.085).add(new T.Vector3(0,.10,0));
  const axis=target.clone().sub(shoulder),distance=clamp(axis.length(),Math.abs(l1-l2)+.015,l1+l2-.014);
  if(axis.lengthSq()<1e-8)continue;axis.normalize();
  const plane=new T.Vector3(sign,-.28,0).applyQuaternion(body.getWorldQuaternion(new T.Quaternion()));
  plane.addScaledVector(axis,-plane.dot(axis));if(plane.lengthSq()<1e-6)plane.set(0,-1,0).addScaledVector(axis,axis.y);plane.normalize();
  const k=(l1*l1+distance*distance-l2*l2)/(2*distance),r=Math.sqrt(Math.max(0,l1*l1-k*k)),joint=shoulder.clone().addScaledVector(axis,k).addScaledVector(plane,r);
  orient(T,a,e.position,joint.sub(shoulder),weight);
  orient(T,e,w.position,target.clone().sub(e.getWorldPosition(new T.Vector3())),weight);
  const wrist=w.getWorldPosition(new T.Vector3());orient(T,w,new T.Vector3(0,-1,0),contact.clone().sub(wrist),weight*.85);
  metrics.push({side:i,error:wrist.distanceTo(target),contact:contact.toArray()});
 }
 return metrics;
}
