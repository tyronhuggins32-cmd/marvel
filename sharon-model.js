// Sharon Selleck: original skinned anatomical asset, Annual 17 pp.2–4,8,12–13.
// The story's existing physical movement and contact pose solve remain authoritative.
import {createSharonSecondaryPhysics} from './character-secondary.js?v=187';
import {SHARON_SCULPT} from './sharon-sculpt-data.js?v=167';
function bytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
function geometry(T,data){
 const geo=new T.BufferGeometry(),raw=new Int16Array(bytes(data.p).buffer);
 const p=Float32Array.from(raw,n=>n/10000);
 geo.setAttribute('position',new T.BufferAttribute(p,3));
 geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(data.i).buffer),1));
 if(data.c)geo.setAttribute('color',new T.BufferAttribute(bytes(data.c),3,true));
 if(data.j){geo.setAttribute('skinIndex',new T.BufferAttribute(Uint16Array.from(bytes(data.j)),4));geo.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(bytes(data.w),x=>x/255),4));}
 geo.computeVertexNormals();geo.computeBoundingSphere();geo.computeBoundingBox();return geo;
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const bell=(v,m,w)=>Math.exp(-(((v-m)/w)**2));
function mesh(T,parent,geo,mat,name){const o=new T.Mesh(geo,mat);o.name=name;o.castShadow=o.receiveShadow=true;o.userData.sculptedAsset=true;parent.add(o);return o;}
function sculptMaterial(T,uniforms){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.86,metalness:0});
 const color=x=>{let c=new T.Color(x);return 'vec3('+[c.r,c.g,c.b].map(v=>v.toFixed(5)).join(',')+')';};
 m.onBeforeCompile=s=>{
  s.uniforms.outfit=uniforms.mode;
  s.vertexShader='attribute vec3 secondaryRestPosition; varying vec3 restSharon; varying float restArmWeight;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
restSharon=secondaryRestPosition;
vec4 armBones=step(vec4(1.5),skinIndex)*(vec4(1.)-step(vec4(7.5),skinIndex));restArmWeight=dot(armBones,skinWeight);`);
  s.fragmentShader='varying vec3 restSharon; varying float restArmWeight; uniform float outfit;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=restSharon;float x=abs(p.x),y=p.y,z=p.z;
   vec3 skin=${color(0xe9b7a0)},denim=${color(0x78b4d8)},darkerDenim=${color(0x3e729b)},navy=${color(0x15365e)},red=${color(0xc43037)},cream=${color(0xf8eee1)},shoe=${color(0xb22432)};
   float front=1.-smoothstep(-.11,.02,z),side=smoothstep(.108,.205,x);
   float longJeans=step(1.5,outfit),coat=step(.5,outfit)*(1.-step(1.5,outfit))+step(2.5,outfit);
   float fade=.004;
   float arm=smoothstep(.12,.72,restArmWeight);
   float legBottom=mix(.805+.006*sin(x*73.)+.004*sin(z*71.),.077,longJeans);
   float jeans=smoothstep(legBottom-fade,legBottom+fade,y)*(1.-smoothstep(1.151,1.158,y))*(1.-arm);
   float clothGrain=(sin(p.x*330.+p.y*240.)*sin(p.z*290.-p.y*225.)*.016+sin(y*45.+z*63.)*.015);
   float denimSide=smoothstep(.105,.165,x)*(1.-front*.22);
   vec2 washDelta=vec2((x-.104)/.069,(y-.93)/.09);
   float fadeWash=exp(-dot(washDelta,washDelta))*front;
   vec3 jeanColor=mix(denim,darkerDenim,denimSide*.31+.11)+clothGrain+fadeWash*.058;
   float topBand=smoothstep(1.144,1.151,y)*(1.-smoothstep(1.16,1.166,y));
   float waist=smoothstep(1.112,1.117,y)*(1.-smoothstep(1.151,1.156,y));
   float seam=(1.-smoothstep(.003,.008,abs(x-.200)))*smoothstep(.79,1.02,y);
   float fly=(1.-smoothstep(.0025,.0065,x))*front*smoothstep(.954,1.01,y)*(1.-smoothstep(1.12,1.14,y));
   float pocket=(1.-smoothstep(.003,.008,abs(y-(1.085-(x-.13)*.38))))*smoothstep(.07,.10,x)*(1.-smoothstep(.15,.19,x))*front;
   float cuff=(1.-smoothstep(.003,.010,abs(y-legBottom-.010)))*(1.-longJeans);
   float stitch=(1.-smoothstep(.0015,.004,abs(x-.190)))*smoothstep(.79,1.02,y);
   float backPocket=(1.-front)*(1.-smoothstep(.002,.006,abs(abs(x-.10)-.041)))*smoothstep(.958,.977,y)*(1.-smoothstep(1.054,1.061,y));
   float pocketEdge=(1.-front)*(1.-smoothstep(.002,.005,abs(y-1.056)))*smoothstep(.05,.064,x)*(1.-smoothstep(.143,.15,x));
   float button=(1.-smoothstep(.008,.013,length(vec2(x,y-1.139))))*front;
   jeanColor=mix(jeanColor,darkerDenim,clamp(.52*waist+.59*seam+.68*fly+.70*pocket+.59*backPocket+.56*pocketEdge,0.,.75));
   jeanColor=mix(jeanColor,cream,.52*cuff+.18*stitch);
   jeanColor=mix(jeanColor,vec3(.50,.42,.26),button*.8);
   vec3 col=mix(skin,jeanColor,max(jeans,topBand*.75*(1.-arm)));
   float bandeau=smoothstep(1.534,1.540,y)*(1.-smoothstep(1.723,1.731,y))*(1.-arm)*(1.-longJeans);
   float stripe=smoothstep(.46,.52,fract((y+z*.025+x*.015+.006*sin(p.x*15.))*20.));
   vec3 striped=mix(red,cream,stripe)*(.97+clothGrain);
   float bandEdge=max(1.-smoothstep(.002,.007,abs(y-1.542)),1.-smoothstep(.002,.007,abs(y-1.723)));
   col=mix(col,mix(striped,red,bandEdge*.65),bandeau);
   float tiedOpen=smoothstep(.012,.072,x)+1.-front;
   float tied=(smoothstep(1.545+.055*smoothstep(.02,.15,x),1.555+.055*smoothstep(.02,.15,x),y)*(1.-smoothstep(1.830,1.862,y))*clamp(tiedOpen,0.,1.)+arm*smoothstep(1.60,1.65,y))*longJeans;
   float fold=sin(y*53.+x*45.+z*38.)*.045+clothGrain;
   float tiedKnot=(1.-smoothstep(.010,.030,length(vec2(x-.008,y-1.555))))*front;
   col=mix(col,red*(.93+fold-.18*tiedKnot),clamp(tied,0.,1.));
   float collarOpening=mix(.082,.025,smoothstep(1.37,1.49,y))+.08*smoothstep(1.68,1.85,y);
   float openFront=1.-front*(1.-smoothstep(collarOpening-.007,collarOpening+.007,x));
   float jacket=(smoothstep(1.255,1.29,y)*(1.-smoothstep(1.86,1.887,y))*openFront*(1.-arm)+arm*smoothstep(1.213,1.242,y))*coat;
   float lapel=(1.-smoothstep(.003,.014,abs(x-collarOpening-.012)))*front;
   float jacketSeam=(1.-smoothstep(.003,.008,abs(y-1.29)))*(1.-arm);
   float sleeveCuff=arm*(1.-smoothstep(.003,.010,abs(y-1.24)));
   float rippled=sin(y*55.+x*32.)*.025+clothGrain;
   col=mix(col,navy*(.94+rippled+.32*lapel+.18*side-.12*jacketSeam-.15*sleeveCuff),clamp(jacket,0.,1.));
   float flatMask=(1.-smoothstep(.060,.110+z*.12,y));
   col=mix(col,shoe,flatMask);
   col=mix(col,${color(0x472329)},1.-smoothstep(.020,.027,y));
   diffuseColor.rgb*=col;
  `);
 };
 m.customProgramCacheKey=()=>'sharon-sculpt-clothes-v2';
 return m;
}
function garmentMorphs(T,geo){
 const p=geo.attributes.position,n=geo.attributes.normal,b=geo.attributes.skinIndex,wgt=geo.attributes.skinWeight;
 let day=new Float32Array(p.count*3),coat=new Float32Array(p.count*3),night=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){
  let aw=0;for(let j=0;j<4;j++)if(b.array[i*4+j]>=2&&b.array[i*4+j]<=7)aw+=wgt.array[i*4+j];
  const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i),arm=T.MathUtils.smoothstep(aw,.12,.72),f=1-T.MathUtils.smoothstep(z,-.11,.03),waist=(1-T.MathUtils.smoothstep(y,1.14,1.18));
  const jeans=T.MathUtils.smoothstep(y,.075,.12)*waist*(1-arm),top=T.MathUtils.smoothstep(y,1.53,1.57)*(1-T.MathUtils.smoothstep(y,1.83,1.88))*(1-arm)+arm*T.MathUtils.smoothstep(y,1.60,1.65);
  const coatMask=clamp(T.MathUtils.smoothstep(y,1.25,1.31)*(1-T.MathUtils.smoothstep(y,1.86,1.90))*(1-f*(1-T.MathUtils.smoothstep(x,.055,.11)))*(1-arm)+arm*T.MathUtils.smoothstep(y,1.21,1.25),0,1);
  const w=.007*jeans+.005*top+.002*jeans*Math.sin(y*71+x*39),c=.013*coatMask+(.0035*Math.sin(y*81+x*49))*coatMask;
  for(let k=0;k<3;k++){const normal=n.array[i*3+k];day[i*3+k]=normal*w;coat[i*3+k]=normal*c;night[i*3+k]=normal*(w+c);}
 }
 geo.morphAttributes.position=[day,coat,night].map(a=>new T.BufferAttribute(a,3));geo.morphTargetsRelative=true;
}

function createHairSkeleton(T,hair){
 // Eight articulated groom sections, each with pinned root and two flexible links.
 const geo=hair.geometry,p=geo.attributes.position,rest=p.array.slice(),segments=8;
 const chains=Array.from({length:segments},(_,i)=>({
  name:'Sharon hair chain '+(i+1),root:new T.Bone(),mid:new T.Bone(),tip:new T.Bone(),
  angle:i*Math.PI*2/segments,velocity:new T.Vector2(),offset:new T.Vector2()
 }));
 for(const chain of chains){chain.root.name=chain.name+' root';chain.mid.name=chain.name+' middle';chain.tip.name=chain.name+' tip';chain.root.add(chain.mid);chain.mid.add(chain.tip);hair.parent.add(chain.root);}
 const weights=new Float32Array(p.count),sector=new Uint8Array(p.count),next=new Uint8Array(p.count),blend=new Float32Array(p.count);
 for(let i=0;i<p.count;i++){const j=i*3,x=rest[j],y=rest[j+1],z=rest[j+2],angle=(Math.atan2(x,z)+Math.PI*2)%(Math.PI*2),v=angle/(Math.PI*2)*segments;
  sector[i]=Math.floor(v)%segments;next[i]=(sector[i]+1)%segments;blend[i]=v-Math.floor(v);
  // Skull and part remain anchored; only the lower feathered lengths bend.
  weights[i]=Math.pow(T.MathUtils.smoothstep(-y,-.045,.245),1.7);
 }
 const previous=new T.Vector3(),current=new T.Vector3(),velocity=new T.Vector3(),oldVelocity=new T.Vector3(),acceleration=new T.Vector3(),worldQ=new T.Quaternion(),oldQ=new T.Quaternion();
 let ready=false,clock=0;
 return {bones:chains.flatMap(c=>[c.root,c.mid,c.tip]),step(dt,state={}){
  const h=Math.min(Math.max(dt||0,0),.04);if(!h)return;clock+=h;
  hair.parent.updateWorldMatrix(true,false);hair.parent.getWorldPosition(current);hair.parent.getWorldQuaternion(worldQ);
  if(!ready||current.distanceTo(previous)>2){ready=true;previous.copy(current);oldQ.copy(worldQ);velocity.set(0,0,0);oldVelocity.set(0,0,0);}
  velocity.copy(current).sub(previous).divideScalar(h);acceleration.copy(velocity).sub(oldVelocity).divideScalar(h);
  const turn=new T.Quaternion().copy(oldQ).invert().multiply(worldQ),yaw=2*Math.atan2(turn.y,Math.max(.0001,turn.w))/h;
  previous.copy(current);oldVelocity.copy(velocity);oldQ.copy(worldQ);
  const inverse=worldQ.clone().invert();acceleration.applyQuaternion(inverse);
  const running=Math.min(1,Math.max(0,state.exertion||0));
  for(const c of chains){
   const side=Math.sin(c.angle),back=Math.cos(c.angle);
   const tx=T.MathUtils.clamp(-acceleration.x*.00055-yaw*.0025*back+Math.sin(clock*4+c.angle)*.0015*running,-.048,.048);
   const tz=T.MathUtils.clamp(-acceleration.z*.00055+yaw*.0025*side+Math.cos(clock*3.4+c.angle)*.0012*running,-.048,.048);
   const steps=Math.max(1,Math.ceil(h/(1/120))),step=h/steps;
   for(let k=0;k<steps;k++){c.velocity.x+=(tx-c.offset.x)*95*step;c.velocity.y+=(tz-c.offset.y)*95*step;c.velocity.multiplyScalar(Math.exp(-15*step));c.offset.addScaledVector(c.velocity,step);}
   c.mid.rotation.set(c.offset.y*1.6,0,-c.offset.x*1.6);c.tip.rotation.set(c.offset.y*2.3,0,-c.offset.x*2.3);
  }
  // Deform original contiguous groom, rather than rendering disconnected strands.
  const a=p.array;
  for(let i=0;i<p.count;i++){const j=i*3,w=weights[i],c=chains[sector[i]],d=chains[next[i]],mix=blend[i];
   const dx=T.MathUtils.lerp(c.offset.x,d.offset.x,mix)*w,dz=T.MathUtils.lerp(c.offset.y,d.offset.y,mix)*w;
   const x=rest[j],z=rest[j+2],rad=Math.hypot(x,z+.025)||1;
   // Reject inward penetration and keep collar clearance at the nape.
   const outward=Math.max(0,(dx*x+dz*(z+.025))/rad);
   a[j]=x+dx+outward*x/rad*.35;a[j+1]=rest[j+1]+Math.min(.004,Math.hypot(dx,dz)*.12);a[j+2]=z+dz+outward*(z+.025)/rad*.35;
  }
  p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
 },metrics(){return {chains:chains.length,bones:chains.length*3,vertices:p.count}}};
}

function createFace(T,parent){
 const root=new T.Group();root.rotation.y=Math.PI;root.position.y=-.040;root.scale.setScalar(1.055);parent.add(root);
 const facial=mesh(T,root,geometry(T,SHARON_SCULPT.face),new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.78}),'Sharon original sculpted face');
 const hairGeo=geometry(T,SHARON_SCULPT.hair),ha=hairGeo.attributes.position,hc=hairGeo.attributes.color;
 // The new pale-blonde feather sculpt provides the rounded crown,
 // off-centre part and layered shoulder-length nape in the baked surface.
 // Runtime correction is deliberately subtle so the tips don't become spikes.
 for(let i=0;i<ha.count;i++){
  let x=ha.getX(i),y=ha.getY(i),z=ha.getZ(i);
  const crown=T.MathUtils.smoothstep(y,.10,.215),front=T.MathUtils.smoothstep(z,.035,.11),lower=1-T.MathUtils.smoothstep(y,-.235,-.025);
  const fringe=front*(1-T.MathUtils.smoothstep(y,.12,.17))*T.MathUtils.smoothstep(y,.015,.065);
  const cheekSide=T.MathUtils.smoothstep(Math.abs(x),.077,.125),earY=T.MathUtils.smoothstep(y,-.073,-.026)*(1-T.MathUtils.smoothstep(y,.038,.095));
  x+=fringe*.005+crown*.003+Math.sign(x)*lower*cheekSide*(.011+.004*Math.sin(y*26+z*22));
  y+=crown*.003*Math.sin(x*34+z*26)+lower*.007*Math.sin(x*37+z*25);
  z+=lower*.004*Math.sin(y*32+x*23)-.025*cheekSide*earY*T.MathUtils.smoothstep(z,-.063,-.012);
  ha.setXYZ(i,x,y,z);
  hc.setXYZ(i,Math.min(1,hc.getX(i)*1.005),Math.min(1,hc.getY(i)*.995),hc.getZ(i)*.96);
 }
 ha.needsUpdate=true;hc.needsUpdate=true;hairGeo.computeVertexNormals();hairGeo.computeBoundingSphere();
 // Flowing comic-inspired hair striations. Evaluate in local rest coordinates
 // so a turn or head animation does not slide the painted strands.
 const groomMat=new T.MeshStandardMaterial({color:0xfff6dd,vertexColors:true,roughness:.79});
 groomMat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 secondaryRestPosition; varying vec3 groomRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngroomRest=secondaryRestPosition;');
  shader.fragmentShader='varying vec3 groomRest;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float theta=atan(groomRest.x,groomRest.z+.025);
    float crownFlow=smoothstep(.04,.19,groomRest.y);
    float flow=theta*57.+sin(groomRest.y*22.+theta*6.)*1.32+sin(groomRest.y*41.-theta*11.)*.48;
    float narrow=sin(flow)*.5+.5;
    float highlight=sin(flow*.36+groomRest.y*26.)*.5+.5;
    float flowLine=smoothstep(.055,.40,narrow);
    float fade=1.-smoothstep(1.5,4.0,fwidth(flow));
    float ink=(1.-flowLine)*(.16+.19*highlight)*fade;
    float warmShade=.94+.06*highlight-.055*(1.-crownFlow);
    diffuseColor.rgb*=vec3(warmShade-ink*.68,warmShade-ink*.89,warmShade-ink*1.10);
  `);
 };
 groomMat.customProgramCacheKey=()=>'sharon-groom-striations-v2';
 const hair=mesh(T,root,hairGeo,groomMat,'Sharon unified feathered blond groom');
 const hairSkeleton=createHairSkeleton(T,hair);
 const eyes=mesh(T,root,geometry(T,SHARON_SCULPT.eyes),new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.49,side:T.DoubleSide}),'Anatomically surface-fitted eyes');eyes.castShadow=false;
 const metal=new T.MeshStandardMaterial({color:0xb9b9ad,metalness:.62,roughness:.27});
 const lens=new T.MeshPhysicalMaterial({color:0xb1c0c1,roughness:.19,metalness:0,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide});
 function wire(points,r,name){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(T,root,new T.TubeGeometry(path,24,r,8,false),metal,name);}
 for(const s of [-1,1]){
  const rim=mesh(T,root,new T.TorusGeometry(.052,.0018,10,64),metal,'round gold spectacle frame');rim.position.set(s*.055,.022,.115);rim.scale.y=1.06;
  const l=mesh(T,root,new T.SphereGeometry(1,32,16),lens,'lightly smoked clear lens');l.position.copy(rim.position);l.scale.set(.0504,.053,.003);
  l.castShadow=false;wire([[s*.106,.031,.114],[s*.119,.032,.050],[s*.110,.018,-.020]],.0019,'spectacle temple');
 }
 wire([[-.005,.027,.117],[0,.036,.121],[.005,.027,.117]],.0019,'spectacle nose bridge');
 const fp=facial.geometry.attributes.position,breath=new Float32Array(fp.count*3),concern=new Float32Array(fp.count*3);
 for(let i=0;i<fp.count;i++){const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i),front=T.MathUtils.smoothstep(z,.025,.10),mouth=bell(y,-.084,.022)*bell(x,0,.04)*front;breath[i*3+1]=-.0028*mouth;concern[i*3+1]=.004*bell(y,.043,.019)*bell(Math.abs(x),.036,.026)*front;}
 facial.geometry.morphAttributes.position=[new T.BufferAttribute(breath,3),new T.BufferAttribute(concern,3)];facial.geometry.morphTargetsRelative=true;facial.updateMorphTargets();
 const centerY=eyes.geometry.boundingBox.getCenter(new T.Vector3()).y;
 let clock=0;
 return {root,facial,hair,hairSkeleton,eyes,update(dt,state){
  hairSkeleton.step(dt,state);
  clock+=dt;const cycle=clock%4.3,blink=Math.max(0,1-Math.abs(cycle-3.91)/.11);eyes.scale.y=Math.max(.09,1-blink*.90);eyes.position.y=(1-eyes.scale.y)*centerY;
  const exertion=clamp(state.exertion||0,0,1);facial.morphTargetInfluences[0]=(.3+exertion*.7)*(.55+.45*Math.sin(clock*(2+exertion*2.8)));
  facial.morphTargetInfluences[1]=clamp(exertion*.22+(state.concern||0),0,1);

 }};
}
export function createSharonSculpt(T,bean,handles){
 const {body,hips,head,torso,legRig,armRig,wornJacket,tiedTop}=handles;
 // Keep original nodes only as pose drivers; preserve carried jacket, satchel
 // and story interactions. No duplicated visual skin, neck, shoes or sleeves.
 const hidden=[torso,wornJacket,tiedTop,...hips.children,...head.children];
 for(const o of body.children)if(o.isMesh&&o!==torso)hidden.push(o);
 for(const l of legRig)hidden.push(l.thigh,l.calf,l.foot,l.jeansTop,l.jeansBottom);
 for(const a of armRig)hidden.push(a.upper,a.lower,a.hand,a.jacketUpper,a.jacketLower);
 const mode={value:0},geo=geometry(T,SHARON_SCULPT.body);garmentMorphs(T,geo);
 const model=new T.SkinnedMesh(geo,sculptMaterial(T,{mode}));model.name='Sharon connected skinned anatomy, clothing and attached hands/feet';model.userData.skinnedAsset=true;model.castShadow=model.receiveShadow=true;model.frustumCulled=false;bean.add(model);
 // Independent bone poses are sampled from the existing ground-contact IK
 // and arm endpoint solve, avoiding a second animation system.
 const rest=[
  [0,0,0],[0,1.47,0],
  [-.206,1.80,0],[-.239,1.497,0],[-.251,1.217,0],
  [.206,1.80,0],[.239,1.497,0],[.251,1.217,0],
  [-.117,1.015,0],[-.124,.530,0],[-.128,.045,0],
  [.117,1.015,0],[.124,.530,0],[.128,.045,0]
 ].map(p=>new T.Vector3(...p));
 const names=['pelvis','chest','left shoulder','left elbow','left hand','right shoulder','right elbow','right hand','left hip','left knee','left foot','right hip','right knee','right foot'];
 const bones=rest.map((p,i)=>{const b=new T.Bone();b.name=names[i];b.position.copy(p);bean.add(b);return b;});
 bean.updateMatrixWorld(true);model.bind(new T.Skeleton(bones));model.normalizeSkinWeights();
 const facial=createFace(T,head),inverse=new T.Matrix4(),q=new T.Quaternion(),start=new T.Vector3(),end=new T.Vector3(),direction=new T.Vector3(),restDirection=new T.Vector3();
 const axis=new T.Vector3(0,1,0),rot=new T.Quaternion();
 function positionOf(object,target){object.getWorldPosition(target);return target.applyMatrix4(inverse);}
 function endpoints(o){
  // Legacy segment has +Y toward distal endpoint, vertices around center.
  start.set(0,-.5,0).applyMatrix4(o.matrixWorld).applyMatrix4(inverse);
  end.set(0,.5,0).applyMatrix4(o.matrixWorld).applyMatrix4(inverse);
 }
 function drive(i,o,j){
  endpoints(o);const b=bones[i];b.position.copy(start);direction.subVectors(end,start);
  restDirection.subVectors(rest[j],rest[i]).normalize();if(direction.lengthSq()<1e-6)direction.copy(restDirection);direction.normalize();
  b.quaternion.setFromUnitVectors(restDirection,direction);b.scale.setScalar(1);
 }
 function rootPose(i,o){
  positionOf(o,bones[i].position);
  o.getWorldQuaternion(q);bean.getWorldQuaternion(rot);bones[i].quaternion.copy(rot.invert().multiply(q));bones[i].scale.copy(o.scale);
 }
 function outfit(value){
  const i=value==='town'?1:value==='part3-day'?2:value==='part3-night'?3:0;
  mode.value=i;model.morphTargetInfluences[0]=i===2?1:0;model.morphTargetInfluences[1]=i===1?1:0;model.morphTargetInfluences[2]=i===3?1:0;
 }
 const physics=createSharonSecondaryPhysics(T,{model,facial,bagGroup:handles.bagGroup,carriedJacket:handles.carriedJacket});
 function sync(value,dt=1/60,state={}){
  outfit(value);for(const o of hidden)if(o)o.visible=false;
  bean.updateMatrixWorld(true);inverse.copy(bean.matrixWorld).invert();
  rootPose(0,hips);rootPose(1,body);
  for(const a of armRig){const i=a.side<0?2:5;drive(i,a.upper,i+1);drive(i+1,a.lower,i+2);bones[i+2].position.copy(end);bones[i+2].quaternion.copy(bones[i+1].quaternion);}
  for(const l of legRig){const i=l.side<0?8:11;drive(i,l.thigh,i+1);drive(i+1,l.calf,i+2);rootPose(i+2,l.foot);}
  facial.update(clamp(dt,0,.04),state);physics.step(clamp(dt,0,.04),value);model.updateMatrixWorld(true);
 }
 bean.userData.sharonSculpt='annual17-continuous-v3-hair-skeleton';
 return {mesh:model,bones,facial,hairBones:facial.hairSkeleton.bones,sync,setOutfit:outfit,hidden,physics};
}
