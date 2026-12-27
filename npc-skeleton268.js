// Preserve the authored bind silhouette while giving overlapping creature
// elbow/knee seams a shared, continuous weighted hinge. Mesh-local bind
// coordinates remain intact for the existing procedural ink materials.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
export function bindCreatureSkeleton268(T,body,rig){
 body.updateWorldMatrix(true,true);
 const bones=[];body.traverse(o=>{if(o.isBone)bones.push(o)});
 const skeleton=new T.Skeleton(bones);
 const map=new Map(bones.map((b,i)=>[b,i])),hinges=new Map();
 for(const [hi,lo] of [[rig.arms,rig.forearms],[rig.legs,rig.knees]])for(let i=0;i<hi.length;i++){
  const a=hi[i],b=lo[i],width=Math.abs(b.position.y)*.20;
  hinges.set(a,{a,b,width});hinges.set(b,{a,b,width});
 }
 // The rigid face, digits, and details retain their authored attachment;
 // each deforming seam (including its ink contour) uses the same hinge.
 const meshes=[];body.traverse(m=>{if(m.isMesh&&!m.isSkinnedMesh)meshes.push(m)});
 const p=new T.Vector3(),mat=new T.Matrix4();let bound=0,blended=0;
 for(const m of meshes){
  let owner=m.parent;while(owner&&!owner.isBone)owner=owner.parent;
  if(!owner||!map.has(owner))continue;
  const h=hinges.get(owner),geo=m.geometry.clone(),n=geo.attributes.position.count,indices=new Uint16Array(n*4),weights=new Float32Array(n*4);
  if(h)mat.copy(h.a.matrixWorld).invert().multiply(m.matrixWorld);
  for(let i=0;i<n;i++){
   let f=0;
   if(h){p.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(mat);f=smooth((h.b.position.y-p.y+h.width)/(2*h.width));}
   indices[i*4]=map.get(h?h.a:owner);weights[i*4]=1-f;
   indices[i*4+1]=map.get(h?h.b:owner);weights[i*4+1]=f;
   if(f>.001&&f<.999)blended++;
  }
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const skin=new T.SkinnedMesh(geo,m.material);skin.name=m.name;skin.position.copy(m.position);skin.quaternion.copy(m.quaternion);skin.scale.copy(m.scale);skin.castShadow=m.castShadow;skin.receiveShadow=m.receiveShadow;skin.visible=m.visible;skin.userData={...m.userData};skin.frustumCulled=false;
  const parent=m.parent;parent.add(skin);while(m.children.length)skin.add(m.children[0]);parent.remove(m);skin.updateWorldMatrix(true,false);skin.bind(skeleton);bound++;
 }
 const secondary=bones.filter(b=>b!==body&&b.parent?.isBone&&!hinges.has(b)&&!hinges.has(b.parent)&&b!==rig.head&&!rig.wings?.includes(b)&&b!==rig.tail).map((b,i)=>({b,base:b.rotation.z,offset:0,v:0,phase:i*2.17}));
 body.userData.skeletal268={bones:bones.length,bound,blended};
 function update(dt,age=0,amount=1){
  dt=clamp(dt,0,.05);
  // Damped constrained accessory micro-motion, not an action or locomotion.
  for(const s of secondary){const wanted=.015*Math.sin(age*2.2+s.phase)*amount;s.v+=(wanted-s.offset)*48*dt;s.v*=Math.exp(-10*dt);s.offset=clamp(s.offset+s.v*dt,-.035,.035);s.b.rotation.z=s.base+s.offset;}
 }
 return {skeleton,update,metrics:()=>({...body.userData.skeletal268})};
}

// Existing civilian assets use 12 weighted bones. Append real wrist bones,
// retaining all prior indices for gait, wardrobe, and reference tailoring.
const handCache=new WeakMap();
export function appendCivilianWrists268(T,arms,bones){
 return arms.map((arm,i)=>{const wrist=new T.Bone();wrist.name=(i?'Right':'Left')+' wrist / palm';wrist.position.y=-.254;arm.elbow.add(wrist);arm.wrist=wrist;bones.push(wrist);return wrist});
}
export function fitCivilianWrists268(T,meshes,skeleton,arms){
 for(const mesh of meshes){
  if(!mesh?.isSkinnedMesh)continue;
  const src=mesh.geometry,existing=handCache.get(src);
  if(existing){mesh.geometry=existing;continue;}
  const geo=src.clone(),pos=geo.attributes.position,oldI=src.attributes.skinIndex,oldW=src.attributes.skinWeight;
  const inds=new Uint16Array(pos.count*4),weights=new Float32Array(pos.count*4),point=new T.Vector3();
  const mats=arms.map(a=>skeleton.boneInverses[skeleton.bones.indexOf(a.elbow)].clone().multiply(mesh.bindMatrix));
  for(let i=0;i<pos.count;i++){
   const bins=new Map();
   for(let j=0;j<4;j++){let id=oldI.array[i*4+j],w=oldW.array[i*4+j];if(w<=0)continue;
    const side=id===3?0:id===5?1:-1;
    if(side>=0){point.fromBufferAttribute(pos,i).applyMatrix4(mats[side]);const f=smooth((-point.y-.22)/.073);
      const wid=skeleton.bones.indexOf(arms[side].wrist);bins.set(wid,(bins.get(wid)||0)+w*f);w*=1-f;}
    bins.set(id,(bins.get(id)||0)+w);
   }
   const valid=[...bins].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=valid.reduce((a,b)=>a+b[1],0)||1;
   valid.forEach(([id,w],j)=>{inds[i*4+j]=id;weights[i*4+j]=w/sum});
  }
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(inds,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  geo.userData.wrists268=true;handCache.set(src,geo);mesh.geometry=geo;
 }
}
export function createCivilianWristSpring268(arms,root){
 const states=arms.map(a=>({a,last:0,offset:0,v:0,roll:0,rv:0}));
 return (dt=0)=>{
  dt=clamp(dt,0,.05);if(dt<=0)return;
  for(const s of states){
   const velocity=clamp((s.a.elbow.rotation.x-s.last)/dt,-5,5);s.last=s.a.elbow.rotation.x;
   const contact=root?.parent?.userData?.contact268,braced=contact?.blocked||contact?.contacts>0;
   const desired=clamp(-velocity*.019+(braced?.018:0),-.085,.085),r=clamp(-s.a.arm.rotation.z*.08+(braced?(s===states[0]?-.015:.015):0),-.055,.055);
   s.v+=(desired-s.offset)*65*dt;s.v*=Math.exp(-10*dt);s.offset=clamp(s.offset+s.v*dt,-.10,.10);
   s.rv+=(r-s.roll)*58*dt;s.rv*=Math.exp(-10*dt);s.roll=clamp(s.roll+s.rv*dt,-.075,.075);
   s.a.wrist.rotation.x=s.offset;s.a.wrist.rotation.z=s.roll;
  }
 };
}
