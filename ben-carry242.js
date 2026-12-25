// Ben's ordinary prop animation layer. The simulation owns pickup, prop
// transforms, routing, collision, release and timing. This module only draws
// anticipation, readable object-specific support, and carry recovery.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=(t)=>{t=clamp(t);return t*t*(3-2*t)};
const curves={
 crate:[[0,0,0,0],[.18,.31,.23,.25],[.36,.35,.30,.30],[.70,.13,.10,.12],[1,.018,.015,.015]],
 barrel:[[0,0,0,0],[.22,.33,.28,.27],[.39,.37,.29,.32],[.76,.10,.05,.08],[1,.026,.01,.025]],
 car:[[0,0,0,0],[.17,.40,.10,.16],[.28,.68,.15,.27],[.43,.55,.14,.19],[.59,.38,.12,.07],[.74,.29,.055,-.04],[.90,.07,-.025,-.12],[1,.018,-.025,-.045]],
 cargo:[[0,0,0,0],[.22,.37,.22,.23],[.40,.41,.27,.29],[.77,.10,.06,.06],[1,.025,.02,.027]]
};
export const carryKind242=prop=>prop?.car?'car':prop?.challengeCrate||prop?.cargo?'cargo':prop?.m?.geometry?.type==='CylinderGeometry'?'barrel':'crate';
export function sampleCarry242(kind,progress,speed=0,phase=0){
 const t=clamp(progress),key=curves[kind]||curves.crate;let q=key[0];for(let i=1;i<key.length;i++){const a=key[i-1],b=key[i];if(t<=b[0]){const w=smooth((t-a[0])/(b[0]-a[0]));q=a.map((v,n)=>mix(v,b[n],w));break}}
 const contact=kind==='car'?smooth((t-.035)/.22):smooth((t-.045)/.40),support=smooth((t-.16)/.64),settle=smooth((t-.78)/.22),stride=clamp(speed/4),wave=Math.sin(phase*2*Math.PI);
 return {kind,t,drop:q[1],lean:q[2],head:q[3],contact,support,grip:kind==='car'?smooth((t-.12)/.19):smooth((t-.15)/.42),shoulderFollow:.035*stride*settle*wave,breath:.008*settle*Math.cos(phase*2*Math.PI),label:kind==='car'?(t<.17?'reach':t<.31?'chassis-contact':t<.54?'raise':t<.77?'duck-under':t<.94?'overhead-extension':'carry'):t<.2?'anticipation':t<.46?'contact':t<.84?'raise':'carry'};
}
export const createCarry242=()=>({prop:null,kind:'crate',release:0,last:null,pose:null});
export function stepCarry242(state,dt,{prop=null,progress=1,eligible=true,speed=0,phase=0}={}){
 dt=clamp(Number.isFinite(dt)?dt:0,0,.067);
 if(!eligible){state.prop=null;state.release=0;state.last=null;state.pose=null;return null}
 if(prop){state.prop=prop;state.kind=carryKind242(prop);state.release=0;state.last=sampleCarry242(state.kind,progress,speed,phase);return state.pose=state.last}
 if(state.prop){state.release=state.kind==='cargo'?.28:0;state.prop=null;}
 if(state.release>0){state.release=Math.max(0,state.release-dt);const t=1-state.release/.28,w=Math.sin(Math.PI*t);return state.pose={kind:'cargo',label:'setdown-recovery',t,drop:.09*w,lean:.10*w,head:.09*w,contact:0,support:0,grip:0,shoulderFollow:0,breath:0};}
 return state.pose=null;
}
function orient(T,bone,rest,target,weight){
 if(target.lengthSq()<1e-8||rest.lengthSq()<1e-8)return;
 const q=bone.getWorldQuaternion(new T.Quaternion()),from=rest.clone().normalize().applyQuaternion(q);
 const wanted=new T.Quaternion().setFromUnitVectors(from,target.clone().normalize()).multiply(q);
 bone.quaternion.slerp(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(wanted),clamp(weight));bone.updateWorldMatrix(true,true);
}
function handBasis(T,w,finger,inward,weight){
 const y=finger.clone().negate().normalize(),z=inward.clone().addScaledVector(y,-inward.dot(y));if(z.lengthSq()<.001)return;z.normalize();const x=y.clone().cross(z).normalize();
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));w.quaternion.slerp(w.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q),clamp(weight));w.updateWorldMatrix(true,true);
}
// Determine hand targets directly from each visible prop surface. Cylinder
// contacts follow the curved silhouette, rectangular items use opposing
// faces. The target is the wrist, not the middle of the visible object.
function targets(T,root,body,shoulder,i,kind){
 const g=root.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;if(!bb)return [];
 const c=bb.getCenter(new T.Vector3()),h=bb.getSize(new T.Vector3()).multiplyScalar(.5),q=root.getWorldQuaternion(new T.Quaternion());
 const sign=i?1:-1,bodyQ=body.getWorldQuaternion(new T.Quaternion()),side=new T.Vector3(sign,0,0).applyQuaternion(bodyQ).applyQuaternion(q.clone().invert());
 const pos=root.worldToLocal(shoulder.clone()).sub(c), candidates=[];
 const add=(v,normal,finger)=>{const surface=root.localToWorld(v.add(c)),n=normal.applyQuaternion(q).normalize(),f=finger.applyQuaternion(q).normalize();const wrist=surface.clone().addScaledVector(n,.074).addScaledVector(f,-.135);candidates.push({surface,wrist,f,n})};
 if(kind==='barrel'){
  const radial=new T.Vector3(side.x,0,side.z).normalize(),toward=new T.Vector3(pos.x,0,pos.z).normalize();
  for(const a of [.15,.38,.58]){const r=radial.clone().lerp(toward,a).normalize();if(r.lengthSq()<.01)continue;add(new T.Vector3(r.x*h.x*.98,-h.y*.20,r.z*h.z*.98),r.clone(),new T.Vector3(0,1,0));}
 }else{
  for(const axis of ['x','z']){
   const other=axis==='x'?'z':'x',s=Math.sign(side[axis])||sign;if(Math.abs(side[axis])<.20)continue;
   for(const y of [-.38,-.05,.35]){
    const v=new T.Vector3();v[axis]=h[axis]*s*.99;v[other]=clamp(pos[other],-h[other]*.7,h[other]*.7);v.y=h.y*y;const n=new T.Vector3();n[axis]=s;const f=new T.Vector3(0,1,0);add(v,n,f);
   }
  }
  // Wide cargo and high-held boxes can be cradled from below; the surface
  // still belongs to the existing mesh and the object is never repositioned.
  const v=new T.Vector3(side.x*h.x*.62,-h.y,side.z*h.z*.62),f=new T.Vector3(-side.x,0,-side.z).normalize();if(f.lengthSq()>.01)add(v,new T.Vector3(0,-1,0),f);
 }
 return candidates;
}
export function poseCarry242(T,{body,arms,elbows,wrists,clavicles,prop,pose}){
 if(!prop||!pose)return [];
 const weight=pose.contact,metrics=[];body.updateWorldMatrix(true,true);
 if(prop.car){
  // Preserve the existing two-knuckle attachment of the car, so its
  // underside stays on the exact same animated world anchor. Set broad
  // upward-facing palms independently, not a closed-fist silhouette.
  const up=new T.Vector3(0,1,0),forward=new T.Vector3(0,0,1).applyQuaternion(body.getWorldQuaternion(new T.Quaternion()));
  for(let i=0;i<2;i++){const w=wrists[i],anchor=elbows[i].localToWorld(new T.Vector3(0,-.51,.07)),s=pose.support;handBasis(T,w,forward.clone().addScaledVector(up,.20).normalize(),up.clone(),s*.86);metrics.push({side:i,contact:anchor.toArray(),weight:s,kind:'chassis'});}
  return metrics;
 }
 if(!prop.m?.geometry||weight<=.001)return [];
 const root=prop.m;root.updateWorldMatrix(true,false);
 for(let i=0;i<2;i++){
  const a=arms[i],e=elbows[i],w=wrists[i],sign=i?1:-1;
  const shoulder=a.getWorldPosition(new T.Vector3()),elbow=e.getWorldPosition(new T.Vector3()),oldW=w.getWorldPosition(new T.Vector3()),l1=shoulder.distanceTo(elbow),l2=elbow.distanceTo(oldW);if(l1<.05||l2<.05)continue;
  const choices=targets(T,root,body,shoulder,i,root.geometry.type==='CylinderGeometry'?'barrel':'crate');if(!choices.length)continue;
  // Pick a reachable contact closest to the midline, avoiding overextension.
  const reach=l1+l2-.012;choices.sort((u,v)=>{const score=c=>Math.max(0,shoulder.distanceTo(c.wrist)-reach)*6+oldW.distanceTo(c.wrist)*.28;return score(u)-score(v)});const c=choices[0];
  const axis=c.wrist.clone().sub(shoulder),distance=clamp(axis.length(),Math.abs(l1-l2)+.012,reach);if(axis.lengthSq()<1e-8)continue;axis.normalize();
  const plane=new T.Vector3(sign,-.55,.08).applyQuaternion(body.getWorldQuaternion(new T.Quaternion()));plane.addScaledVector(axis,-plane.dot(axis));if(plane.lengthSq()<1e-6)plane.set(0,-1,0).addScaledVector(axis,axis.y);if(plane.lengthSq()<1e-6)continue;plane.normalize();
  const k=(l1*l1+distance*distance-l2*l2)/(2*distance),r=Math.sqrt(Math.max(0,l1*l1-k*k)),joint=shoulder.clone().addScaledVector(axis,k).addScaledVector(plane,r);
  orient(T,a,e.position,joint.sub(shoulder),weight);orient(T,e,w.position,c.wrist.clone().sub(e.getWorldPosition(new T.Vector3())),weight);
  handBasis(T,w,c.f,c.n.clone().negate(),weight*.88);
  const wrist=w.getWorldPosition(new T.Vector3());metrics.push({side:i,error:wrist.distanceTo(c.wrist),contact:c.surface.toArray(),wrist:wrist.toArray(),weight,kind:pose.kind});
 }
 return metrics;
}
