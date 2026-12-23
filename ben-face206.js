// Restore Ben's original 2.03 portrait: actual inset eye/socket geometry,
// exact original stone/head proportions, and restrained physical acting.
// No broad painted masks, new eye shape or replacement face texture.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
const smooth=(a,b,v)=>{const s=clamp((v-a)/(b-a));return s*s*(3-2*s)};
const pulse=(t,start,stop,rise=.6)=>smooth(start,start+rise,t)*(1-smooth(stop-rise,stop,t));
export const BEN_FACE206_EXPRESSIONS=['smile','concern','browLift','focus','breath','speak','blink'];

export function makeBenFace206Morphs(T,geo){
 const p=geo.attributes.position,arrays=BEN_FACE206_EXPRESSIONS.map(()=>new Float32Array(p.count*3));
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),a=Math.abs(x),y=p.getY(i),z=p.getZ(i),front=smooth(.07,.16,z);
  // Base relief is unchanged at zero. All added motion is local to the
  // original planes and creases, so the recognizable stern face remains.
  const brow=front*bell(y,.039,.033)*bell(a,.125,.10),inner=brow*bell(a,.064,.055),outer=brow*bell(a,.171,.07);
  const upperLid=front*bell(a,.116,.058)*bell(y,.001,.022),lowerLid=front*bell(a,.116,.060)*bell(y,-.051,.019);
  const cheek=front*bell(a,.160,.065)*bell(y,-.106,.046);
  const mouth=front*bell(x,0,.14)*bell(y,-.184,.029);
  const corner=mouth*bell(a,.123,.060);
  const chin=front*bell(x,0,.134)*bell(y,-.213,.030);
  const put=(k,dx,dy,dz)=>{const o=i*3;arrays[k][o]=dx;arrays[k][o+1]=dy;arrays[k][o+2]=dz};
  put(0,Math.sign(x)*corner*.004,corner*.019+cheek*.006,cheek*.003-mouth*.001);
  put(1,-Math.sign(x)*corner*.003,-corner*.007+inner*.004,cheek*.003);
  put(2,0,brow*.008+outer*.003,-brow*.0017);
  put(3,-Math.sign(x)*inner*.003,-inner*.008-outer*.002,inner*.006+upperLid*.001);
  put(4,0,-chin*.002,chin*.0018);
  // Slight physical opening of the old carved lip seam and chin.
  // Both lip edges separate rather than stretching the whole head.
  const lipOpen=Math.tanh((y+.188)/.010)*mouth;
  put(5,0,lipOpen*.011-chin*.019,-mouth*.0055+chin*.002);
  // The lids are rock, not skin-colored billboards. Their existing ridges
  // advance together while the separate eye assembly compresses below.
  put(6,0,-upperLid*.014+lowerLid*.009,(upperLid+lowerLid)*.004);
 }
 if(!geo.attributes.normal)geo.computeVertexNormals();
 geo.morphAttributes.position=arrays.map((data,k)=>{const a=new T.BufferAttribute(data,3);a.name=BEN_FACE206_EXPRESSIONS[k];return a});
 const normal=geo.attributes.normal.array;
 geo.morphAttributes.normal=arrays.map((delta,k)=>{
  const shifted=new Float32Array(p.array.length);
  for(let j=0;j<shifted.length;j++)shifted[j]=p.array[j]+delta[j];
  const tmp=new T.BufferGeometry();
  tmp.setAttribute('position',new T.BufferAttribute(shifted,3));if(geo.index)tmp.setIndex(geo.index);tmp.computeVertexNormals();
  const out=new Float32Array(normal.length);for(let j=0;j<out.length;j++)out[j]=tmp.attributes.normal.array[j]-normal[j];
  const a=new T.BufferAttribute(out,3);a.name=BEN_FACE206_EXPRESSIONS[k];tmp.dispose();return a;
 });
 geo.morphTargetsRelative=true;
}

export function createBenFace206(T,{head,face,part,black,eyeWhite,eyeBlue,stone}){
 const geometry=face.geometry,p=geometry.attributes.position,ix=geometry.index.array;
 makeBenFace206Morphs(T,geometry);face.updateMorphTargets();
 // Deliberately use face.parent: the skull may have a different neck pivot
 // now, but both eye placement and old face coordinates remain skull-local.
 const skull=face.parent||head;
 const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1)),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3();
 function socketDepth(x,y){
  ray.origin.set(x,y,1);let z=-Infinity;
  for(let i=0;i<ix.length;i+=3){
   a.fromBufferAttribute(p,ix[i]);b.fromBufferAttribute(p,ix[i+1]);c.fromBufferAttribute(p,ix[i+2]);
   if(ray.intersectTriangle(a,b,c,false,hit))z=Math.max(z,hit.z);
  }
  return Number.isFinite(z)?z:.145;
 }
 const makePart=part||((geo,material,x,y,z,sx,sy,sz,parent)=>{let m=new T.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m});
 const eyes=[];
 for(const s of [-1,1]){
  const x=s*.12,y=-.025,z=socketDepth(x,y);
  // These four exact spheres, sizes, colors and rest elevations are the
  // classic 2.03 construction. They are intentionally not a painted eye.
  const socket=makePart(new T.SphereGeometry(1,16,10),black,x,y,z+.010,.058,.031,.018,skull);
  socket.name='Original recessed Ben eye socket';
  const layers=[{mesh:socket,sy:.031,x,y,z:z+.010,sx:.058,sz:.018,kind:'socket'}];
  for(const [material,d,sx,sy,sz,segments,rings,kind] of [[eyeWhite,.024,.041,.016,.009,16,10,'white'],[eyeBlue,.033,.014,.014,.005,12,8,'iris'],[black,.037,.006,.008,.0025,10,8,'pupil']]){
   const mesh=makePart(new T.SphereGeometry(1,segments,rings),material,x,y,z+d,sx,sy,sz,skull);
   mesh.name='Ben original '+kind;layers.push({mesh,x,y,z:z+d,sx,sy,sz,kind});
  }
  eyes.push({side:s,x,y,z,layers});
 }

 const weights=Array(7).fill(0),eyeState=[0,0],look=new T.Vector2();
 let time=0,blinkAt=3.2,blinkCount=0,blink=0,effortLevel=0,expression='relaxed';
 const blinkGaps=[3.6,2.9,4.15,3.25,3.9,2.7];
 // Keep neutral material identical (no skin-colored projection or replaced
 // texture). The actual cheek, lips and lids move through the old mesh.
 function update(dt,{active=true,effort=0,alert=0,headYaw=0,speaking=0}={}){
  dt=clamp(Number.isFinite(dt)?dt:0,0,.09);
  if(active)time+=dt;
  while(time>blinkAt+.18){blinkAt+=blinkGaps[blinkCount++%blinkGaps.length]}
  const blinkTime=time-blinkAt;
  // Ease closed quickly, reopen a little slower. Preserve a visible
  // stone crease and conceal sclera + iris when fully closed.
  blink=active?(blinkTime<0?smooth(-.12,-.025,blinkTime):1-smooth(.025,.155,blinkTime)):0;
  effortLevel=T.MathUtils.damp(effortLevel,active?clamp(effort*.65+alert*.3):0,8,dt);
  const phase=time%19.1,calm=1-effortLevel;
  const smile=active?.51*pulse(phase,3.7,6.1,.9)*calm:0;
  const concern=active?clamp(.34*pulse(phase,14.6,17.5,.8)+.46*alert):0;
  const raised=active?clamp(.53*pulse(phase,7.1,9.5,.7)+.2*alert):0;
  const focus=active?clamp(effortLevel*.75+.3*alert):0;
  const breath=active?(.13+.10*Math.sin(time*2.1))*smooth(0,.8,time):0;
  const mutter=active?.39*pulse(phase,11.0,12.8,.26)*(.6+.4*Math.sin(time*9.8)*Math.sin(time*4.3)):0;
  const say=active?clamp(Math.max(speaking,mutter)+effortLevel*.12):0;
  const targets=[smile,concern,raised,focus,breath,say,blink];
  for(let k=0;k<targets.length;k++){
   weights[k]=k===6?blink:T.MathUtils.damp(weights[k],targets[k],k===5?14:6.5,dt);
   face.morphTargetInfluences[k]=weights[k];
  }
  // The game's optional silhouette hull is created after us. Keep its
  // morph state synchronized so no static black outline ghosts the face.
  for(const child of face.children)if(child.morphTargetInfluences?.length===weights.length)for(let i=0;i<weights.length;i++)child.morphTargetInfluences[i]=weights[i];
  const fade=smooth(0,.7,time),glance=active?clamp(.44*Math.sin(time*.76)+.18*Math.sin(time*1.57)+.45*Math.sin(headYaw),-1,1)*fade:0;
  const elevation=active?clamp(.31*Math.sin(time*.65+.7)+.11*Math.sin(time*2.2),-1,1)*fade:0;
  look.x=T.MathUtils.damp(look.x,glance,7.5,dt);look.y=T.MathUtils.damp(look.y,elevation,7.5,dt);
  for(const e of eyes){
   const aperture=clamp(1-.23*effortLevel+.085*weights[2]-.98*blink,.022,1.05);
   const driftY=-.005*blink;
   for(const q of e.layers){
    const m=q.mesh,gaze=q.kind==='iris'||q.kind==='pupil';
    m.scale.set(q.sx,q.sy*aperture,q.sz);
    m.position.set(q.x+(gaze?look.x*.009:0),q.y+driftY+(gaze?look.y*.0045*aperture:0),q.z-(gaze?.0015*Math.abs(look.x):0)-.0048*blink);
    m.visible=q.kind==='socket'||blink<.91;
   }
  }
  eyeState[0]=effortLevel;eyeState[1]=blink;
  expression=blink>.64?'blink':weights[3]>.32?'focused':weights[5]>.22?'speaking':weights[0]>.26?'smiling':weights[2]>.28?'curious':weights[1]>.23?'concerned':'relaxed';
 }
 function metrics(){return {expression,time,weights:Object.fromEntries(BEN_FACE206_EXPRESSIONS.map((k,i)=>[k,weights[i]])),blink,mouthOpening:weights[5],look:look.toArray(),faceVertices:p.count,independent:true,originalEyeMeshes:eyes.reduce((n,e)=>n+e.layers.length,0),eyes:eyes.map(e=>e.layers.map(q=>({kind:q.kind,x:q.mesh.position.x,y:q.mesh.position.y,depth:q.mesh.position.z,width:q.mesh.scale.x,height:q.mesh.scale.y,visible:q.mesh.visible})))};}
 return {update,metrics,eyeState};
}
