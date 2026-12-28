import {bindGpuSecondary275} from './gpu-secondary275.js?v=275';
// Cosmetic secondary motion. Existing skeleton and gameplay colliders remain authoritative.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sat=x=>clamp(x,0,1);
const smooth=(a,b,x)=>{const t=sat((x-a)/(b-a||1));return t*t*(3-2*t)};
const vec=(x=0,y=0,z=0)=>[x,y,z],mag=a=>Math.hypot(...a);
export function makeSecondarySpring({stiffness=115,damping=16,max=.025}={}){return {x:vec(),v:vec(),stiffness,damping,max};}
export function stepSecondarySpring(s,dt,target){
 const total=clamp(Number.isFinite(dt)?dt:0,0,.10),n=Math.max(1,Math.ceil(total*120)),h=total/n;
 for(let j=0;j<n;j++){
  for(let i=0;i<3;i++){const goal=clamp(Number.isFinite(target[i])?target[i]:0,-s.max,s.max);s.v[i]+=(goal-s.x[i])*s.stiffness*h;s.v[i]*=Math.exp(-s.damping*h);s.x[i]+=s.v[i]*h}
  const length=mag(s.x);if(length>s.max){const k=s.max/length;for(let i=0;i<3;i++){s.x[i]*=k;s.v[i]*=.25}}
 }return s.x;
}
// Implicit unilateral rest-surface collider: reject displacement into the
// body envelope. Tangential slip and bounded outward billow remain free.
export function constrainDisplacement(dx,dy,dz,nx,ny,nz,max){
 const dot=dx*nx+dy*ny+dz*nz;if(dot<0){dx-=dot*nx;dy-=dot*ny;dz-=dot*nz;}
 const len=Math.hypot(dx,dy,dz);if(len>max){const f=max/len;dx*=f;dy*=f;dz*=f}
 return [dx,dy,dz];
}
export function createMotionTracker(T,root){
 let ready=false,orientation=new T.Quaternion(),position=new T.Vector3(),previous=new T.Vector3(),velocity=new T.Vector3(),lastVelocity=new T.Vector3(),acceleration=new T.Vector3(),oldRotation=new T.Quaternion(),relative=new T.Quaternion(),angular=new T.Vector3(),localVel=new T.Vector3(),localAcc=new T.Vector3(),worldScale=new T.Vector3();
 return {sample(dt){
  root.updateWorldMatrix(true,false);root.matrixWorld.decompose(position,orientation,worldScale);const elapsed=clamp(dt||1/60,.008,.10);
  if(!ready||position.distanceTo(previous)>2.5){ready=true;previous.copy(position);oldRotation.copy(orientation);lastVelocity.set(0,0,0);velocity.set(0,0,0);angular.set(0,0,0);acceleration.set(0,0,0);}
  else{
   velocity.copy(position).sub(previous).multiplyScalar(1/elapsed);if(velocity.length()>40)velocity.setLength(40);
   acceleration.copy(velocity).sub(lastVelocity).multiplyScalar(1/elapsed);if(acceleration.length()>60)acceleration.setLength(60);
   relative.copy(oldRotation).invert().multiply(orientation);if(relative.w<0){relative.x=-relative.x;relative.y=-relative.y;relative.z=-relative.z;relative.w=-relative.w;}
   const angle=2*Math.acos(clamp(relative.w,-1,1)),sin=Math.sqrt(Math.max(0,1-relative.w*relative.w));angular.set(relative.x,relative.y,relative.z).multiplyScalar(sin>.0001?angle/sin/elapsed:0);if(angular.length()>12)angular.setLength(12);
   previous.copy(position);oldRotation.copy(orientation);lastVelocity.copy(velocity);
  }
  localVel.copy(velocity).applyQuaternion(relative.copy(orientation).invert());localAcc.copy(acceleration).applyQuaternion(relative);
  return {velocity:[localVel.x,localVel.y,localVel.z],acceleration:[localAcc.x,localAcc.y,localAcc.z],angular:[angular.x,angular.y,angular.z],speed:velocity.length()};
 }};
}
const defaults={hair:{stiffness:100,damping:13,max:.032},cloth:{stiffness:145,damping:20,max:.013}};
function prepareGeometry(T,mesh,options){
 mesh.geometry=mesh.geometry.clone();const geo=mesh.geometry,p=geo.attributes.position,n=geo.attributes.normal;if(!p||!n)return null;
 const rest=p.array.slice();if(options.restAttribute)geo.setAttribute(options.restAttribute,new T.BufferAttribute(rest.slice(),3));const normal=new Float32Array(p.count*3),weights=new Float32Array(p.count),pattern=new Float32Array(p.count),zone=new Uint8Array(p.count),zoneNext=options.groom?new Uint8Array(p.count):null,zoneBlend=options.groom?new Float32Array(p.count):null;
 const skin=geo.attributes.skinWeight,indices=geo.attributes.skinIndex;geo.computeBoundingBox();const b=geo.boundingBox,span=Math.max(.001,b.max.y-b.min.y),cx=options.center?.[0]??0,cy=options.center?.[1]??0,cz=options.center?.[2]??-.025;
 const context=i=>{const j=i*3,x=rest[j],y=rest[j+1],z=rest[j+2],t=sat((y-b.min.y)/span);return {x,y,z,t,i,skin,indices};};
 for(let i=0;i<p.count;i++){
  const j=i*3,{x,y,z,t}=context(i);const collisionNormal=options.collisionGeometry?.attributes.normal?.count===p.count?options.collisionGeometry.attributes.normal.array:n.array;let nx=collisionNormal[j],ny=collisionNormal[j+1],nz=collisionNormal[j+2];if(options.kind==='hair'){nx=x-cx;ny=y-cy;nz=z-cz;}
  const l=Math.hypot(nx,ny,nz)||1;normal[j]=nx/l;normal[j+1]=ny/l;normal[j+2]=nz/l;
  weights[i]=options.mask?sat(options.mask(context(i))):options.kind==='hair'?smooth(.18,.82,t)**1.25:Math.sin(Math.PI*t)**2;
  if(options.groom){const a=(Math.atan2(x-cx,z-cz)+Math.PI*2)%(Math.PI*2),sector=a/(Math.PI*2)*8;zone[i]=Math.floor(sector)%8;zoneNext[i]=(zone[i]+1)%8;zoneBlend[i]=smooth(0,1,sector-Math.floor(sector));}
  else zone[i]=(x<cx?0:1)+(t>.55?2:0);pattern[i]=Math.sin(y*59+x*33+z*16)*.55+.45*Math.cos(y*87-x*13+z*21);
 }
 const variants=options.variants?Object.fromEntries(Object.entries(options.variants).map(([name,mask])=>[name,Float32Array.from({length:p.count},(_,i)=>sat(mask(context(i))))])):null;
 return {mesh,geo,p,rest,normal,weights,pattern,zone,zoneNext,zoneBlend,variants};
}
export function bindSecondarySurface(T,mesh,{kind='cloth',max,...config}={}){
 const settings={...defaults[kind],...config,max:max??defaults[kind].max},options={kind,...settings};const variation=[...mesh.name].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,1)%101/100;settings.stiffness*=.93+.14*variation;settings.damping*=.96+.08*variation;
 const main=prepareGeometry(T,mesh,options);if(!main)return null;
 const outlines=mesh.children.filter(c=>c.isMesh&&c.name==='comic ink').map(c=>prepareGeometry(T,c,options)).filter(Boolean);
 const tracker=createMotionTracker(T,mesh.parent||mesh),num=settings.groom?8:4,springs=Array.from({length:num},(_,i)=>makeSecondarySpring({...settings,stiffness:settings.stiffness*(settings.groom?(.82+.29*Math.abs(Math.sin(i*Math.PI/4))):1+(i-1.5)*.075),damping:settings.damping*(1+(i%2)*.055)}));
 const gpuMain=settings.gpu?bindGpuSecondary275(T,main,{kind,groom:settings.groom,neckGuard:settings.neckGuard,max:settings.max,springs}):null;
 const gpuOutlines=gpuMain?outlines.map(o=>bindGpuSecondary275(T,o,{kind,groom:settings.groom,neckGuard:settings.neckGuard,max:settings.max,springs})):[]; let peak=0,minDot=0,changed=0,energy=0,lastMode=null,lastEnabled=null,age=0,deformAge=0;const last=Array.from({length:num},()=>[Infinity,Infinity,Infinity]);
 function deform(g,mode){
  const {p,rest,normal,weights,zone,zoneNext,zoneBlend,pattern,variants}=g,mask=variants?.[mode]||weights,a=p.array;
  for(let i=0;i<p.count;i++){
   const j=i*3,nx=normal[j],ny=normal[j+1],nz=normal[j+2],q=springs[zone[i]].x,w=mask[i];
   let dx=q[0]*w,dy=q[1]*w,dz=q[2]*w;
   if(settings.groom){const q2=springs[zoneNext[i]].x,b=zoneBlend[i];dx=(q[0]*(1-b)+q2[0]*b)*w;dy=(q[1]*(1-b)+q2[1]*b)*w;dz=(q[2]*(1-b)+q2[2]*b)*w;}
   if(kind==='cloth'){const amplitude=(Math.abs(dx)+Math.abs(dy)+Math.abs(dz))*.42*(.40+.60*Math.abs(pattern[i]));dx+=nx*amplitude;dy+=ny*amplitude;dz+=nz*amplitude;}
   else dy-=w*Math.min(.003,Math.abs(dx)*.16+Math.abs(dz)*.12);
   // The lower nape has a second, directional contact limit at the collar.
   // It deliberately resists downward burying in a shoulder/collar during a
   // hard turn while continuing to permit left/right swing.
   const collar=kind==='hair'&&settings.neckGuard!==undefined&&rest[j+1]<settings.neckGuard;
   if(collar)dy=Math.max(dy,-.003);
   let dot=dx*nx+dy*ny+dz*nz;if(dot<0){if(collar){const lateral=nx*nx+nz*nz;if(lateral>1e-6){dx-=dot*nx/lateral;dz-=dot*nz/lateral;}else{dx=dy=dz=0;}}else{dx-=dot*nx;dy-=dot*ny;dz-=dot*nz;}dot=0;}
   const len=Math.hypot(dx,dy,dz);if(len>settings.max){const k=settings.max/len;dx*=k;dy*=k;dz*=k;dot*=k;}
   a[j]=rest[j]+dx;a[j+1]=rest[j+1]+dy;a[j+2]=rest[j+2]+dz;
   if(g===main){peak=Math.max(peak,Math.hypot(dx,dy,dz));minDot=Math.min(minDot,dot);if(len>1e-5)changed++;}
  }p.needsUpdate=true;
  if(settings.groom)g.geo.computeVertexNormals();
 }
 return {mesh,kind,step(dt,{enabled=true,mode=null,renderInterval=0}={}){
  deformAge+=Math.max(0,dt||0);
  const m=tracker.sample(dt),vel=m.velocity,acc=m.acceleration,ang=m.angular;age+=clamp(dt||0,0,.1);energy=0;let modified=mode!==lastMode||enabled!==lastEnabled;
  for(let i=0;i<num;i++){
   const s=springs[i],region=i%2?-1:1,top=i>=2?1:.72,A=settings.max;
   const sx=(-acc[0]*.006-vel[0]*.11-ang[1]*.09+ang[2]*.03)*A*top;
   const sy=(-acc[1]*.006-vel[1]*.04+(kind==='hair'?-.07:0)-Math.abs(ang[0])*.025)*A;
   const sz=(-acc[2]*.006-vel[2]*.09-ang[0]*.08+ang[1]*region*.027)*A*top;
   if(settings.groom){
    const a=i*Math.PI/4,front=.55+.45*Math.cos(a),side=Math.sin(a),sway=.055*Math.sin(age*3.8+i*.42)+.025*Math.sin(age*5.9+i*.63);
    const gx=(-acc[0]*.011-vel[0]*.18-ang[1]*.14+ang[2]*.07+sway)*A*(.78+.28*front);
    const gy=(-acc[1]*.010-vel[1]*.075-.09+Math.cos(age*3.3+i*.56)*.035)*A;
    const gz=(-acc[2]*.013-vel[2]*.15-ang[0]*.13+ang[1]*side*.10+sway*.60)*A*(.78+.28*front);
    stepSecondarySpring(s,dt,enabled?[gx,gy,gz]:[0,0,0]);
   }else stepSecondarySpring(s,dt,enabled?[sx,sy,sz]:[0,0,0]);energy+=mag(s.x)+mag(s.v)*.04;
   if(s.x.some((n,k)=>Math.abs(n-last[i][k])>2e-5))modified=true;
  }
  if(modified&&(deformAge>=renderInterval||mode!==lastMode||enabled!==lastEnabled)){deformAge=0;peak=0;minDot=0;changed=0;if(gpuMain){gpuMain.update(mode);const gm=gpuMain.metrics();peak=gm.peak;changed=gm.changed;for(let i=0;i<outlines.length;i++){if(gpuOutlines[i])gpuOutlines[i].update(mode);else deform(outlines[i],mode);}}else{deform(main,mode);for(const o of outlines)deform(o,mode);}springs.forEach((s,i)=>last[i]=s.x.slice());lastMode=mode;lastEnabled=enabled;}
 },metrics(){return {name:mesh.name,kind,vertices:main.p.count,peak:+peak.toFixed(6),changed,minDot:+minDot.toFixed(7),energy:+energy.toFixed(6),max:settings.max,backend:gpuMain?'gpu':'cpu'}}};
}
function shown(o){for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;}
function descendants(root,predicate){const list=[];root?.traverse(o=>{if(o.isMesh&&o.name!=='comic ink'&&predicate(o))list.push(o)});return list;}
export function createHeroSecondaryPhysics(T,{ben,benCompanion,johnny,reed,sue,benMaterial,gpu=false}){
 const sets={Ben:[],BenCompanion:[],Johnny:[],Reed:[],Sue:[]};
 function attach(name,mesh,opts){const surface=bindSecondarySurface(T,mesh,{...opts,gpu});if(surface)sets[name].push(surface);}
 for(const [name,root] of [['Ben',ben],['BenCompanion',benCompanion]])for(const o of descendants(root,o=>o.material===benMaterial))attach(name,o,{kind:'cloth',max:.018,stiffness:125,mask:({t})=>Math.sin(Math.PI*t)**2});
 const johnnyBody=descendants(johnny,o=>o.name==='Johnny continuous skinned costume mesh')[0];
 for(const o of descendants(johnny,o=>o.userData.garment))attach('Johnny',o,{kind:'cloth',max:.016,stiffness:118,damping:18,collisionGeometry:johnnyBody?.geometry,mask:({x,y,z})=>{
  const sx=Math.abs(x),arm=smooth(.20,.24,sx),belt=Math.exp(-Math.pow((y-.907)/.041,2))*(1-arm),yoke=smooth(1.33,1.57,y)*(1-arm),cuff=Math.exp(-Math.pow((y-1.022)/.018,2))*arm,boot=smooth(.035,.33,y),glove=arm*(1-smooth(.76,1.02,y));
  return smooth(.085,.26,y)*(1-smooth(1.47,1.57,y))*(1-.72*belt)*(1-.90*yoke)*(1-.80*cuff)*(1-.78*glove)*(.30+.70*boot);
 }});
 for(const o of descendants(johnny,o=>/swept golden scalp sculpt/i.test(o.name)))attach('Johnny',o,{kind:'hair',groom:true,max:.021,stiffness:76,damping:11,center:[0,.023,-.010],neckGuard:-.032,mask:({x,y,z})=>{
  // Inner scalp is pinned; the visible swept forelock and outer layers
  // have distinct spring response. Short nape stays close to the head.
  const r=Math.hypot(x,(y-.023)*.68,z+.010),outer=smooth(.079,.118,r),front=smooth(.005,.087,z),crest=smooth(.035,.115,y),tip=smooth(.020,.073,y);
  return outer*(.26+.52*front+.22*crest)*(.40+.60*tip);
 }});
 for(const [name,root] of [['Reed',reed],['Sue',sue]]){
   for(const o of descendants(root,m=>name==='Reed'?/Reed brushed-back|Reed individual crown waves|Reed white swept|Reed temple strand/.test(m.name):/Sue broad blonde|Sue highlighted curl|Sue separated underlayers/.test(m.name)))attach(name,o,{kind:'hair',max:name==='Sue'?.036:.016,stiffness:name==='Sue'?88:145,damping:name==='Sue'?12:18,neckGuard:name==='Sue'?-.09:undefined,mask:({y})=>name==='Sue'?(1-smooth(-.09,.15,y))*.80+smooth(.12,.19,y)*.12:smooth(.06,.20,y)**1.2});
   if(name==='Reed'){
    const collision=descendants(root,m=>m.name==='Reed connected anatomical collision envelope')[0];
    for(const o of descendants(root,m=>m.name==='Reed continuous fitted suit and collar'))attach(name,o,{kind:'cloth',max:.010,collisionGeometry:collision?.geometry,mask:({x,y,z})=>smooth(.13,.31,y)*(1-smooth(1.57,1.63,y))*(1-smooth(.07,.13,z)*(1-smooth(.07,.115,Math.abs(x)))*Math.exp(-Math.pow((y-1.344)/.12,2)))});
    continue;
   }
   for(const o of descendants(root,m=>/continuous fitted suit and collar|sculpted shoulder and upper arm|forearm and seamless gloves|sculpted upper thigh and knee|shaped calf with white boot/.test(m.name)))attach(name,o,{kind:'cloth',max:name==='Sue'?.010:.009,mask:({x,y,z,t})=>{
     const badge=/continuous fitted suit/.test(o.name)?smooth(.06,.12,z)*(1-smooth(.08,.14,Math.abs(x)))*Math.exp(-Math.pow((y-(name==='Reed'?1.352:1.303))/.12,2)):0;return Math.sin(Math.PI*t)**2*(1-badge);
   }});
 }
 return {step(dt,{flame=false,renderInterval=0}={}){for(const [name,list] of Object.entries(sets))for(const s of list)s.step(dt,{enabled:shown(s.mesh)&&(name!=='Johnny'||!flame),renderInterval});},metrics(){return Object.fromEntries(Object.entries(sets).map(([name,list])=>[name,list.map(s=>s.metrics())]));}};
}
function sharonMasks(){
 function armWeight({skin,indices,i}){if(!skin||!indices)return 0;let n=0;for(let k=0;k<4;k++){const bone=indices.array[i*4+k];if(bone>=2&&bone<=7)n+=skin.array[i*4+k];}return smooth(.14,.72,n);}
 const bandeau=q=>{const {y}=q,a=armWeight(q);return smooth(1.542,1.554,y)*(1-smooth(1.711,1.724,y))*(1-a);};
 const tied=q=>{const {x,y,z}=q,a=armWeight(q),front=1-smooth(-.11,.02,z),opening=sat(smooth(.012,.072,Math.abs(x))+1-front),waist=1.555+.055*smooth(.02,.15,Math.abs(x));return smooth(waist,waist+.012,y)*(1-smooth(1.830,1.853,y))*opening*(1-a)+a*smooth(1.60,1.65,y);};
 const shorts=q=>{const {y}=q,a=armWeight(q);return smooth(.805,.835,y)*(1-smooth(1.138,1.151,y))*(1-a)};
 const jeans=q=>{const {y}=q,a=armWeight(q);return smooth(.077,.105,y)*(1-smooth(1.138,1.151,y))*(1-a)};
 const coat=q=>{const {y,x,z}=q,a=armWeight(q),front=(1-smooth(-.11,.02,z))*(1-smooth(.045,.12,Math.abs(x)));return smooth(1.25,1.32,y)*(1-smooth(1.84,1.90,y))*(1-a)*(1-front)+a*smooth(1.18,1.30,y);};
 return {roadside:q=>sat(bandeau(q)+shorts(q)),town:q=>sat(bandeau(q)+shorts(q)+coat(q)),'part3-day':q=>sat(tied(q)+jeans(q)),'part3-night':q=>sat(tied(q)+jeans(q)+coat(q))};
}
// A suspended accessory uses a shared angular pendulum but separately
// constrained vertices. The shoulder end of the strap remains pinned, and
// the bag/flap/strap move as one object with a soft body-facing envelope.
export function bindAccessoryPendulum(T,group,{name='Suspended accessory',pivot=[0,0,0],max=.065,angle=.11,mask=({y})=>sat((1.72-y)/.55),center=[0,0,0]}={}){
 if(!group)return null;const tracker=createMotionTracker(T,group),spring=makeSecondarySpring({stiffness:78,damping:10,max:angle}),pieces=descendants(group,()=>true).map(m=>prepareGeometry(T,m,{kind:'cloth',mask})).filter(Boolean);
 let peak=0,changed=0,minDot=0,energy=0,last=null,lastEnabled=null;
 return {mesh:group,kind:'accessory',step(dt,{enabled=true}={}){
 const q=tracker.sample(dt),a=q.acceleration,v=q.velocity,w=q.angular;
 stepSecondarySpring(spring,dt,enabled?[(a[2]*.004+v[2]*.028+w[0]*.025),-w[1]*.035,(-a[0]*.004-v[0]*.028-w[2]*.025)]:[0,0,0]);energy=mag(spring.x)+mag(spring.v)*.04;
 if(last&&lastEnabled===enabled&&spring.x.every((n,i)=>Math.abs(n-last[i])<1e-4))return;
 last=spring.x.slice();lastEnabled=enabled;peak=0;changed=0;minDot=0;
 const rot=new T.Quaternion().setFromEuler(new T.Euler(...spring.x,'XYZ')),R=new T.Vector3(),P=new T.Vector3(...pivot);
 for(const g of pieces){const {rest,p,weights}=g;for(let i=0;i<p.count;i++){
  const j=i*3,x=rest[j],y=rest[j+1],z=rest[j+2],f=weights[i];R.set(x,y,z).sub(P).applyQuaternion(rot).add(P);
  let dx=(R.x-x)*f,dy=(R.y-y)*f,dz=(R.z-z)*f,nx=x-center[0],nz=z-center[2],r=Math.hypot(nx,nz)||1;nx/=r;nz/=r;
  let inward=dx*nx+dz*nz;if(inward<0){dx-=inward*nx;dz-=inward*nz;inward=0;}
  const len=Math.hypot(dx,dy,dz);if(len>max){const k=max/len;dx*=k;dy*=k;dz*=k;}p.setXYZ(i,x+dx,y+dy,z+dz);peak=Math.max(peak,Math.hypot(dx,dy,dz));minDot=Math.min(minDot,inward);if(len>1e-5)changed++;
 }p.needsUpdate=true;}
 },metrics(){return {name,kind:'accessory',vertices:pieces.reduce((n,g)=>n+g.p.count,0),peak:+peak.toFixed(6),changed,minDot:+minDot.toFixed(7),energy:+energy.toFixed(6),max};}};
}
export function createSharonSecondaryPhysics(T,{model,facial,bagGroup,carriedJacket,gpu=false}){
 const surfaces=[];function add(mesh,opts){const s=bindSecondarySurface(T,mesh,{...opts,gpu});if(s)surfaces.push(s);}
 const variants=sharonMasks();add(model,{kind:'cloth',max:.015,stiffness:112,damping:16,variants,mask:variants.roadside,restAttribute:'secondaryRestPosition'});
 // Sharon's articulated hair skeleton owns groom deformation. Preserve rest coordinates for the strand shader.
 const groom=facial.hair.geometry;groom.setAttribute('secondaryRestPosition',new T.BufferAttribute(groom.attributes.position.array.slice(),3));
 if(bagGroup){const q=bindAccessoryPendulum(T,bagGroup,{name:'Shoulder strap and satchel pendulum',pivot:[-.18,1.79,-.111],max:.055,angle:.10,mask:({y})=>1-smooth(1.20,1.67,y)});if(q)surfaces.push(q);}
 if(carriedJacket){const q=bindAccessoryPendulum(T,carriedJacket,{name:'Carried jacket folds and sleeve',pivot:[0,.10,.07],max:.035,angle:.15,mask:({y})=>1-smooth(-.32,.06,y)});if(q)surfaces.push(q);}
 return {step(dt,mode){for(const s of surfaces)s.step(dt,{mode,enabled:shown(s.mesh)});},metrics(){return surfaces.map(s=>s.metrics());}};
}
