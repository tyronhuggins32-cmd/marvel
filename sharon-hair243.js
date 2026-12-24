// Sharon's original feathered groom, with independently lagged side/back
// sections. Movement and angular motion are sampled from the actual head.
// All offsets are cosmetic: the pinned scalp, existing head/face model,
// story motion, body skeleton and artwork remain unchanged.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const x=clamp((v-a)/(b-a));return x*x*(3-2*x);};
const PI2=Math.PI*2;
const MID_LIMIT=.018,TIP_LIMIT=.038,MAX_OFFSET=.038;
const N=8,INV_120=1/120;
const finite=v=>Number.isFinite(v)?v:0;
const unitAngle=a=>(a%PI2+PI2)%PI2;
function advanceSpring(position,velocity,target,stiffness,damping,h,limit){
 const k=stiffness*h;velocity.x+=(target.x-position.x)*k;velocity.y+=(target.y-position.y)*k;velocity.z+=(target.z-position.z)*k;
 velocity.multiplyScalar(Math.exp(-damping*h));
 position.addScaledVector(velocity,h);
 if(position.length()>limit){
  position.setLength(limit);
  const outward=velocity.dot(position)/(limit*limit);
  if(outward>0)velocity.addScaledVector(position,-outward);
 }
}

// A small radial cross-section of the actual rest face geometry. Only
// calculated at bind time, not every frame. Used to preserve the original
// local clearance as the outer hair layers slide past cheeks/ears.
const envelopeCache=new WeakMap();
function faceEnvelope(T,geometry){
 if(!geometry)return ()=>0;
 if(envelopeCache.has(geometry))return envelopeCache.get(geometry);
 const CY=-.025,rows=30,cols=40,y0=-.148,dy=.012;
 const table=new Float32Array(rows*cols),p=geometry.attributes.position,ix=geometry.index?.array,tri=ix?.length||p.count;
 const rays=Array.from({length:cols},(_,i)=>[Math.sin(i*PI2/cols),Math.cos(i*PI2/cols)]);
 // Slice the actual face triangles at each horizontal sample; then intersect
 // the section segments with radial rays. Equivalent to a local mesh-ray
 // probe at each bin, but avoids thousands of full Raycaster traversals.
 for(let j=0;j<rows;j++){
  const y=y0+j*dy;
  for(let k=0;k<tri;k+=3){
   const a=ix?ix[k]:k,b=ix?ix[k+1]:k+1,c=ix?ix[k+2]:k+2,ya=p.getY(a),yb=p.getY(b),yc=p.getY(c);
   if(y<Math.min(ya,yb,yc)||y>Math.max(ya,yb,yc))continue;
   const ids=[a,b,c],ys=[ya,yb,yc],points=[];
   for(let m=0;m<3;m++){
    const n=(m+1)%3,lo=ys[m],hi=ys[n];
    if((lo>y)===(hi>y)||Math.abs(hi-lo)<1e-10)continue;
    const f=(y-lo)/(hi-lo),u=ids[m],v=ids[n];
    points.push([p.getX(u)*(1-f)+p.getX(v)*f,p.getZ(u)*(1-f)+p.getZ(v)*f-CY]);
   }
   if(points.length!==2)continue;
   const [ax,az]=points[0],ex=points[1][0]-ax,ez=points[1][1]-az,cross=ax*ez-az*ex;
   for(let i=0;i<cols;i++){
    const [rx,rz]=rays[i],det=rx*ez-rz*ex;if(Math.abs(det)<1e-10)continue;
    const t=(ax*rz-az*rx)/det,d=cross/det;
    if(t>=-1e-5&&t<=1.00001&&d>=0&&d<.30)table[j*cols+i]=Math.max(d,table[j*cols+i]);
   }
  }
 }
 const query=(y,angle)=>{
  const row=(y-y0)/dy;if(row<0||row>=rows-1)return 0;
  const a=unitAngle(angle)*cols/PI2,x=Math.floor(a)%cols,k=(x+1)%cols,r=Math.floor(row),t=row-r,f=a-Math.floor(a);
  const v0=table[r*cols+x]*(1-f)+table[r*cols+k]*f,v1=table[(r+1)*cols+x]*(1-f)+table[(r+1)*cols+k]*f;
  return v0*(1-t)+v1*t;
 };
 envelopeCache.set(geometry,query);return query;
}

export function createSharonHair243(T,hair,faceGeometry=null){
 const geo=hair.geometry,p=geo.attributes.position,rest=p.array.slice(),cy=-.025;
 const faceRadius=faceEnvelope(T,faceGeometry);
 // Keep a real persistent rest attribute for the existing strand shader.
 geo.setAttribute('secondaryRestPosition',new T.BufferAttribute(rest.slice(),3));
 const chains=Array.from({length:N},(_,i)=>{
  const angle=i*PI2/N,root=new T.Bone(),mid=new T.Bone(),tip=new T.Bone();
  root.name='Sharon hair chain '+(i+1)+' root';mid.name='Sharon hair chain '+(i+1)+' middle';tip.name='Sharon hair chain '+(i+1)+' tip';
  root.position.set(Math.sin(angle)*.115,.055,cy+Math.cos(angle)*.115);
  mid.position.set(Math.sin(angle)*.021,-.130,Math.cos(angle)*.021);
  tip.position.set(Math.sin(angle)*.015,-.135,Math.cos(angle)*.015);
  root.add(mid);mid.add(tip);hair.parent.add(root);
  return {angle,root,mid,tip,midOffset:new T.Vector3(),tipOffset:new T.Vector3(),midVelocity:new T.Vector3(),tipVelocity:new T.Vector3()};
 });
 const count=p.count,midWeight=new Float32Array(count),tipWeight=new Float32Array(count),sector=new Uint8Array(count),blend=new Float32Array(count),radial=new Float32Array(count*2),radii=new Float32Array(count),collisionRadius=new Float32Array(count),nearFace=new Float32Array(count);
 let pinned=0,flexible=0;
 for(let i=0;i<count;i++){
  const j=i*3,x=rest[j],y=rest[j+1],z=rest[j+2]-cy,r=Math.hypot(x,z);
  const a=unitAngle(Math.atan2(x,z)),v=a*N/PI2,k=Math.floor(v);
  sector[i]=k%N;blend[i]=smooth(0,1,v-k);radii[i]=r;
  radial[i*2]=r>1e-6?x/r:0;radial[i*2+1]=r>1e-6?z/r:1;
  // Crown, scalp and front fringe must stay precisely attached. Lower
  // feathered lengths bend progressively. Soft blended sectors retain the
  // continuous silhouette and keep overlapping feather layers coherent.
  const length=smooth(.035,.26,-y),rootPin=(1-smooth(.035,.075,y)),frontPin=1-smooth(.033,.075,rest[j+2])*smooth(-.075,.01,y);
  const mask=length*rootPin*frontPin;
  midWeight[i]=mask*(1-.43*length);
  tipWeight[i]=mask*smooth(.15,.97,length);
  if(mask<1e-7)pinned++;else flexible++;
  const base=faceRadius(y,a);
  collisionRadius[i]=base;
  nearFace[i]=1-smooth(.015,.055,r-base);
 }
 const previous=new T.Vector3(),current=new T.Vector3(),rawV=new T.Vector3(),smoothV=new T.Vector3(),lastV=new T.Vector3(),accelW=new T.Vector3(),accel=new T.Vector3(),velLocal=new T.Vector3(),q=new T.Quaternion(),oldQ=new T.Quaternion(),changeQ=new T.Quaternion(),inverse=new T.Quaternion(),omega=new T.Vector3(),rawOmega=new T.Vector3(),targetM=new T.Vector3(),targetT=new T.Vector3(),arm=new T.Vector3(),turnForce=new T.Vector3();
 let ready=false,clock=0,lastPeak=0,peak=0,midPeak=0,tipPeak=0,energy=0,maxPinned=0,minRadial=0,minCollar=0,changed=0,resetCount=0,collisionCorrections=0,finiteState=true;
 // The groom never leaves this conservative radius. Avoid an O(vertices)
 // bounding sphere recompute at each pose; normals remain live.
 geo.computeBoundingSphere();geo.boundingSphere.radius+=MAX_OFFSET;
 function reset(){
  for(const c of chains){c.midOffset.set(0,0,0);c.tipOffset.set(0,0,0);c.midVelocity.set(0,0,0);c.tipVelocity.set(0,0,0);c.mid.rotation.set(0,0,0);c.tip.rotation.set(0,0,0);}
  smoothV.set(0,0,0);lastV.set(0,0,0);omega.set(0,0,0);accelW.set(0,0,0);peak=0;energy=0;midPeak=0;tipPeak=0;changed=0;maxPinned=0;minRadial=0;minCollar=0;collisionCorrections=0;
  if(lastPeak>0){p.array.set(rest);p.needsUpdate=true;geo.computeVertexNormals();}
  lastPeak=0;resetCount++;
 }
 const solve={
  bones:chains.flatMap(c=>[c.root,c.mid,c.tip]),
  step(dt,state={}){
   const h=clamp(finite(dt),0,.05);if(!h)return;clock+=h;
   hair.parent.updateWorldMatrix(true,false);hair.parent.getWorldPosition(current);hair.parent.getWorldQuaternion(q).normalize();
   if(!ready||current.distanceTo(previous)>.75||Math.abs(q.dot(oldQ))<.65){
    reset();ready=true;previous.copy(current);oldQ.copy(q);return;
   }
   rawV.copy(current).sub(previous).divideScalar(h);if(rawV.length()>9)rawV.setLength(9);
   const filter=1-Math.exp(-h*18);lastV.copy(smoothV);smoothV.lerp(rawV,filter);
   accelW.copy(smoothV).sub(lastV).divideScalar(h);if(accelW.length()>36)accelW.setLength(36);
   inverse.copy(q).invert();velLocal.copy(smoothV).applyQuaternion(inverse);accel.copy(accelW).applyQuaternion(inverse);
   changeQ.copy(oldQ).invert().multiply(q).normalize();
   if(changeQ.w<0){changeQ.x*=-1;changeQ.y*=-1;changeQ.z*=-1;changeQ.w*=-1;}
   const v=Math.hypot(changeQ.x,changeQ.y,changeQ.z),angle=2*Math.atan2(v,Math.max(0,changeQ.w));
   rawOmega.set(changeQ.x,changeQ.y,changeQ.z).multiplyScalar(v>1e-7?angle/v/h:0);
   if(rawOmega.length()>10)rawOmega.setLength(10);
   // Quaternion delta is in the previous head frame. Re-express it in
   // the current head-local frame, keeping rapid turns stable.
   rawOmega.applyQuaternion(changeQ.invert());omega.lerp(rawOmega,filter);
   previous.copy(current);oldQ.copy(q);
   const run=clamp(finite(state.exertion)),speed=Math.min(5,Math.hypot(velLocal.x,velLocal.z)),moving=Math.max(run*.85,speed/5);
   const sub=Math.max(1,Math.ceil(h/INV_120)),step=h/sub;
   peak=0;midPeak=0;tipPeak=0;energy=0;maxPinned=0;minRadial=0;minCollar=0;changed=0;collisionCorrections=0;finiteState=true;
   for(const c of chains){
    const side=Math.sin(c.angle),back=Math.cos(c.angle),drag=.82+.13*Math.abs(side)+.07*Math.max(0,-back);
    // Full-vector inertial lag from acceleration, head turn, air drag
    // and restrained gait flutter. Mid-lengths are stiffer; ends trail
    // them with more spring travel and a softer response.
    arm.set(side*.14,-.16,back*.14);
    turnForce.crossVectors(omega,arm);
    targetM.set(-accel.x*.00032-velLocal.x*.0022-turnForce.x*.007,-accel.y*.00014-velLocal.y*.0009-turnForce.y*.002,-accel.z*.00032-velLocal.z*.0022-turnForce.z*.007);
    targetM.multiplyScalar(drag);
    targetM.y+=.0010*moving;
    targetM.addScaledVector(arm,.0005*Math.sin(clock*5.0+c.angle)*moving);
    if(targetM.length()>MID_LIMIT)targetM.setLength(MID_LIMIT);
    for(let k=0;k<sub;k++){
     advanceSpring(c.midOffset,c.midVelocity,targetM,116,17,step,MID_LIMIT);
     targetT.copy(c.midOffset).multiplyScalar(1.32).addScaledVector(velLocal,-.0015*drag).addScaledVector(accel,-.00024).addScaledVector(turnForce,-.0045);
     targetT.y+=.0030*moving;
     targetT.x+=Math.sin(clock*7.1+c.angle*1.9)*.0024*moving;
     targetT.z+=Math.cos(clock*6.6+c.angle*1.6)*.0018*moving;
     if(targetT.length()>TIP_LIMIT)targetT.setLength(TIP_LIMIT);
     advanceSpring(c.tipOffset,c.tipVelocity,targetT,70,11.5,step,TIP_LIMIT);
    }
    // Named articulated section links mirror the simulated lengths for
    // inspector compatibility. Surface offsets are blended across seams.
    c.mid.rotation.set(c.midOffset.z*5,0,-c.midOffset.x*5);
    c.tip.rotation.set((c.tipOffset.z-c.midOffset.z)*6,0,-(c.tipOffset.x-c.midOffset.x)*6);
    midPeak=Math.max(midPeak,c.midOffset.length());tipPeak=Math.max(tipPeak,c.tipOffset.length());
    energy+=c.midOffset.length()+c.tipOffset.length()+.035*(c.midVelocity.length()+c.tipVelocity.length());
   }
   const a=p.array,cap=MAX_OFFSET;
   for(let i=0;i<count;i++){
    const j=i*3,m=midWeight[i],t=tipWeight[i];
    if(m+t<1e-7){a[j]=rest[j];a[j+1]=rest[j+1];a[j+2]=rest[j+2];continue;}
    const c=chains[sector[i]],d=chains[(sector[i]+1)%N],b=blend[i],f=1-b;
    let dx=m*(c.midOffset.x*f+d.midOffset.x*b)+t*(c.tipOffset.x*f+d.tipOffset.x*b);
    let dy=m*(c.midOffset.y*f+d.midOffset.y*b)+t*(c.tipOffset.y*f+d.tipOffset.y*b);
    let dz=m*(c.midOffset.z*f+d.midOffset.z*b)+t*(c.tipOffset.z*f+d.tipOffset.z*b);
    // Preserve the exact rest silhouette as a unilateral constraint:
    // remove the inward component *before* applying any offsets. This
    // is not simply adding an outward bulge. Tangential slide survives.
    const nx=radial[i*2],nz=radial[i*2+1],dot=dx*nx+dz*nz;
    if(dot<0){dx-=dot*nx;dz-=dot*nz;collisionCorrections++;}
    const collar=smooth(.16,.245,-rest[j+1]);
    dy=Math.max(-.004*(1-collar),dy);
    dy=Math.max(dy,collar*Math.hypot(dx,dz)*.13);
    dy=clamp(dy,-.004,.009);
    // If a strand rises/swings into a wider part of the real face, retain
    // the initial radial clearance. Existing rest contact is not altered.
    if(nearFace[i]>.001){
     const x=rest[j]+dx,z=rest[j+2]-cy+dz,newR=Math.hypot(x,z),az=Math.atan2(x,z);
     const required=radii[i]+Math.max(0,faceRadius(rest[j+1]+dy,az)-collisionRadius[i])*nearFace[i];
     if(newR<required&&newR>1e-6){const push=required-newR;dx+=push*x/newR;dz+=push*z/newR;collisionCorrections++;}
    }
    // Keep all physical offsets bounded; projection of the constrained
    // displacement toward its rest point cannot introduce radial shrink.
    const length=Math.hypot(dx,dy,dz);
    if(length>cap){const k=cap/length;dx*=k;dy*=k;dz*=k;}
    a[j]=rest[j]+dx;a[j+1]=rest[j+1]+dy;a[j+2]=rest[j+2]+dz;
    const moved=Math.hypot(dx,dy,dz);peak=Math.max(peak,moved);if(moved>1e-5)changed++;
    minRadial=Math.min(minRadial,dx*nx+dz*nz);
    if(collar>.999)minCollar=Math.min(minCollar,dy);
    if(!Number.isFinite(moved))finiteState=false;
   }
   if(peak>1e-7||lastPeak>1e-7){p.needsUpdate=true;geo.computeVertexNormals();}
   lastPeak=peak;
  },
  metrics(){return {name:'Sharon pinned layered groom',kind:'hair',chains:N,bones:N*3,vertices:count,pinned,flexible,changed,peak,midPeak,tipPeak,energy,maxPinned,minRadial,minCollar,collisionCorrections,finite:finiteState,resetCount,max:MAX_OFFSET}},
 };
 return solve;
}
