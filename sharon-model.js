// Sharon Selleck: original skinned anatomical asset, Annual 17 pp.2–4,8,12–13.
// The story's existing physical movement and contact pose solve remain authoritative.
import {createSharonSecondaryPhysics} from './character-secondary.js?v=187';
import {sharonBodyPoint227,sharonFacePoint227,sharonHairPoint227} from './sharon-anatomy227.js?v=227';
import {SHARON_SCULPT} from './sharon-sculpt-data.js?v=216';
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
function sculptMaterial(T,uniforms,layer=0){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.86,metalness:0});
 const color=x=>{let c=new T.Color(x);return 'vec3('+[c.r,c.g,c.b].map(v=>v.toFixed(5)).join(',')+')';};
 m.onBeforeCompile=s=>{
  s.uniforms.outfit=uniforms.mode;s.uniforms.garmentLayer227={value:layer};
  s.vertexShader='attribute vec3 wardrobeRestPosition227; uniform float garmentLayer227; varying vec3 restSharon; varying float restArmWeight;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
restSharon=wardrobeRestPosition227;
float shellOffset=garmentLayer227<.5?0.:garmentLayer227<1.5?.007:garmentLayer227<2.5?.008:.019;
transformed+=normalize(normal)*shellOffset;
vec4 armBones=step(vec4(1.5),skinIndex)*(vec4(1.)-step(vec4(7.5),skinIndex));restArmWeight=dot(armBones,skinWeight);`);
  s.fragmentShader='varying vec3 restSharon; varying float restArmWeight; uniform float outfit; uniform float garmentLayer227;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=restSharon;float x=abs(p.x),y=p.y,z=p.z;
   vec3 skin=${color(0xe9b7a0)},denim=${color(0x78b4d8)},darkerDenim=${color(0x3e729b)},navy=${color(0x15365e)},red=${color(0xc43037)},cream=${color(0xf8eee1)},shoe=${color(0xb22432)};
   float front=1.-smoothstep(-.11,.02,z),side=smoothstep(.108,.205,x);
   float longJeans=step(1.5,outfit),coat=step(.5,outfit)*(1.-step(1.5,outfit))+step(2.5,outfit);
   float fade=.004;
   float arm=smoothstep(.12,.72,restArmWeight);
   float legBottom=mix(.805+.006*sin(x*73.)+.004*sin(z*71.),.077,longJeans);
   float jeans=smoothstep(legBottom-fade,legBottom+fade,y)*(1.-smoothstep(1.185,1.194,y))*(1.-arm);
   float clothGrain=(sin(p.x*330.+p.y*240.)*sin(p.z*290.-p.y*225.)*.016+sin(y*45.+z*63.)*.015);
   float denimSide=smoothstep(.105,.165,x)*(1.-front*.22);
   vec2 washDelta=vec2((x-.104)/.069,(y-.93)/.09);
   float fadeWash=exp(-dot(washDelta,washDelta))*front;
   vec3 jeanColor=mix(denim,darkerDenim,denimSide*.31+.11)+clothGrain+fadeWash*.058;
   float topBand=smoothstep(1.177,1.185,y)*(1.-smoothstep(1.193,1.201,y));
   float waist=smoothstep(1.150,1.157,y)*(1.-smoothstep(1.185,1.191,y));
   float seam=(1.-smoothstep(.003,.008,abs(x-.200)))*smoothstep(.79,1.02,y);
   float fly=(1.-smoothstep(.0025,.0065,x))*front*smoothstep(.954,1.01,y)*(1.-smoothstep(1.12,1.14,y));
   float pocket=(1.-smoothstep(.003,.008,abs(y-(1.085-(x-.13)*.38))))*smoothstep(.07,.10,x)*(1.-smoothstep(.15,.19,x))*front;
   float cuff=(1.-smoothstep(.003,.010,abs(y-legBottom-.010)))*(1.-longJeans);
   float stitch=(1.-smoothstep(.0015,.004,abs(x-.190)))*smoothstep(.79,1.02,y);
   float backPocket=(1.-front)*(1.-smoothstep(.002,.006,abs(abs(x-.10)-.041)))*smoothstep(.958,.977,y)*(1.-smoothstep(1.054,1.061,y));
   float pocketEdge=(1.-front)*(1.-smoothstep(.002,.005,abs(y-1.056)))*smoothstep(.05,.064,x)*(1.-smoothstep(.143,.15,x));
   float button=(1.-smoothstep(.008,.013,length(vec2(x,y-1.173))))*front;
   jeanColor=mix(jeanColor,darkerDenim,clamp(.52*waist+.59*seam+.68*fly+.70*pocket+.59*backPocket+.56*pocketEdge,0.,.75));
   jeanColor=mix(jeanColor,cream,.52*cuff+.18*stitch);
   jeanColor=mix(jeanColor,vec3(.50,.42,.26),button*.8);
   // Warm, understated skin tone variation along elbow, knee and shoulder
   // sculpt relief. It follows the rest body rather than a screen decal.
   float joints=exp(-pow((y-.53)/.10,2.))*(1.-arm)+exp(-pow((y-1.497)/.09,2.))*arm;
   float planes=.025*front+.018*sin(y*8.+x*10.)*front;
   skin*=vec3(1.+planes,1.+planes-.027*joints,1.+planes-.035*joints);
   vec3 col=mix(skin,jeanColor,max(jeans,topBand*.75*(1.-arm)));
   float bandeau=smoothstep(1.495,1.503,y)*(1.-smoothstep(1.723,1.731,y))*(1.-arm)*(1.-longJeans);
   float stripe=smoothstep(.46,.52,fract((y+z*.025+x*.015+.006*sin(p.x*15.))*20.));
   vec3 striped=mix(red,cream,stripe)*(.97+clothGrain);
   float bandEdge=max(1.-smoothstep(.002,.007,abs(y-1.503)),1.-smoothstep(.002,.007,abs(y-1.723)));
   col=mix(col,mix(striped,red,bandEdge*.65),bandeau);
   float tiedOpen=smoothstep(.012,.072,x)+1.-front;
   float tied=(smoothstep(1.510+.055*smoothstep(.02,.15,x),1.520+.055*smoothstep(.02,.15,x),y)*(1.-smoothstep(1.830,1.862,y))*clamp(tiedOpen,0.,1.)+arm*smoothstep(1.60,1.65,y))*longJeans;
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
   // The outer clothes are separate skinned surface geometry. Their edges
   // share these masks, so cuff and waistband stay coherent with body binding.
   if(garmentLayer227>.5&&garmentLayer227<1.5){
    if(max(jeans,topBand*(1.-arm))<.34)discard;
    col=jeanColor;
   }else if(garmentLayer227>=1.5&&garmentLayer227<2.5){
    if(max(bandeau,tied)<.34)discard;
    col=mix(mix(striped,red,bandEdge*.65),red*(.93+fold-.18*tiedKnot),longJeans);
   }else if(garmentLayer227>=2.5){
    if(jacket<.34)discard;
    col=navy*(.94+rippled+.32*lapel+.18*side-.12*jacketSeam-.15*sleeveCuff);
   }
   diffuseColor.rgb*=col;
  `);
 };
 m.customProgramCacheKey=()=>'sharon-sculpt-clothes-v227-'+layer;
 return m;
}
function garmentMorphs(T,geo){
 const p=geo.attributes.wardrobeRestPosition227||geo.attributes.position,n=geo.attributes.normal,b=geo.attributes.skinIndex,wgt=geo.attributes.skinWeight;
 let day=new Float32Array(p.count*3),coat=new Float32Array(p.count*3),night=new Float32Array(p.count*3),road=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){
  let aw=0;for(let j=0;j<4;j++)if(b.array[i*4+j]>=2&&b.array[i*4+j]<=7)aw+=wgt.array[i*4+j];
  const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i),arm=T.MathUtils.smoothstep(aw,.12,.72),f=1-T.MathUtils.smoothstep(z,-.11,.03),waist=(1-T.MathUtils.smoothstep(y,1.18,1.21));
  const jeans=T.MathUtils.smoothstep(y,.075,.12)*waist*(1-arm),top=T.MathUtils.smoothstep(y,1.49,1.53)*(1-T.MathUtils.smoothstep(y,1.83,1.88))*(1-arm)+arm*T.MathUtils.smoothstep(y,1.60,1.65);
  const coatMask=clamp(T.MathUtils.smoothstep(y,1.25,1.31)*(1-T.MathUtils.smoothstep(y,1.86,1.90))*(1-f*(1-T.MathUtils.smoothstep(x,.055,.11)))*(1-arm)+arm*T.MathUtils.smoothstep(y,1.21,1.25),0,1);
  const w=.012*jeans+.009*top+.003*jeans*Math.sin(y*71+x*39),c=.021*coatMask+(.0035*Math.sin(y*81+x*49))*coatMask;
  const shortMask=T.MathUtils.smoothstep(y,.797,.812)*waist*(1-arm),band=T.MathUtils.smoothstep(y,1.488,1.512)*(1-T.MathUtils.smoothstep(y,1.72,1.743))*(1-arm);
  const waistband=.007*bell(y,1.180,.016)*(1-arm),cuff=.008*bell(y,.815,.014)*(1-arm);
  const casual=.0065*shortMask+.006*band+waistband*.70+cuff*.65;
  for(let k=0;k<3;k++){const normal=n.array[i*3+k];day[i*3+k]=normal*w;coat[i*3+k]=normal*c;night[i*3+k]=normal*(w+c);road[i*3+k]=normal*casual;coat[i*3+k]+=normal*casual;}
 }
 geo.morphAttributes.position=[day,coat,night,road].map(a=>new T.BufferAttribute(a,3));geo.morphTargetsRelative=true;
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
 function refineFace(data){const g=geometry(T,data),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setXYZ(i,...sharonFacePoint227(p.getX(i),p.getY(i),p.getZ(i)));
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;}
 const facial=mesh(T,root,refineFace(SHARON_SCULPT.face),new T.MeshStandardMaterial({color:0xfffcf6,vertexColors:true,roughness:.80,emissive:0xd6a081,emissiveIntensity:.075}),'Sharon fuller comic face and natural cheeks');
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
  ha.setXYZ(i,...sharonHairPoint227(x,y,z));
  hc.setXYZ(i,Math.min(1,hc.getX(i)*1.075),Math.min(1,hc.getY(i)*.99),Math.min(1,hc.getZ(i)*1.12));
 }
 ha.needsUpdate=true;hc.needsUpdate=true;hairGeo.computeVertexNormals();hairGeo.computeBoundingSphere();
 // Flowing comic-inspired hair striations. Evaluate in local rest coordinates
 // so a turn or head animation does not slide the painted strands.
 const groomMat=new T.MeshStandardMaterial({color:0xffefc8,vertexColors:true,roughness:.78,emissive:0xb78e4b,emissiveIntensity:.035});
 groomMat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 secondaryRestPosition; varying vec3 groomRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngroomRest=secondaryRestPosition;');
  shader.fragmentShader='varying vec3 groomRest;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float theta=atan(groomRest.x,groomRest.z+.025);
    float crownFlow=smoothstep(.04,.19,groomRest.y);
    float flow=theta*49.+groomRest.y*(16.+6.*sin(theta*2.))+sin(groomRest.y*20.+theta*5.)*1.24+sin(groomRest.y*35.-theta*9.)*.45;
    float narrow=sin(flow)*.5+.5;
    float highlight=sin(flow*.36+groomRest.y*26.)*.5+.5;
    float flowLine=smoothstep(.055,.40,narrow);
    float fade=1.-smoothstep(1.5,4.0,fwidth(flow));
    float ink=(1.-flowLine)*(.08+.13*highlight)*fade;
    float warmShade=.94+.06*highlight-.055*(1.-crownFlow);
    diffuseColor.rgb*=vec3(warmShade-ink*.68,warmShade-ink*.89,warmShade-ink*1.10);
  `);
 };
 groomMat.customProgramCacheKey=()=>'sharon-groom-striations-v2';
 const hair=mesh(T,root,hairGeo,groomMat,'Sharon unified feathered blond groom');
 const hairSkeleton=createHairSkeleton(T,hair);
 const eyes=mesh(T,root,refineFace(SHARON_SCULPT.eyes),new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.57,emissive:0x778da3,emissiveIntensity:.045,side:T.DoubleSide}),'Anatomically surface-fitted eyes');eyes.castShadow=false;
 // Fitted eyelid, eyebrow and lip surfaces follow the actual face mesh.
// These are narrow anatomical patches, not floating geometric mouth parts.
 const probeMaterial=new T.MeshBasicMaterial({side:T.DoubleSide}),probe=new T.Mesh(facial.geometry,probeMaterial),ray=new T.Raycaster(),dir=new T.Vector3(0,0,-1);
 probe.updateMatrixWorld(true);
 function surfaceZ(x,y){ray.set(new T.Vector3(x,y,.5),dir);return ray.intersectObject(probe,false)[0]?.point.z??.070;}
 const browMat=new T.MeshStandardMaterial({color:0x957448,roughness:.94,side:T.DoubleSide});
 const lidMat=new T.MeshStandardMaterial({color:0xc18c78,roughness:.86,side:T.DoubleSide});
 const upperLipMat=new T.MeshStandardMaterial({color:0xc28b80,roughness:.82,side:T.DoubleSide});
 const lowerLipMat=new T.MeshStandardMaterial({color:0xd09b8e,roughness:.78,side:T.DoubleSide});
 const mouthMat=new T.MeshStandardMaterial({color:0xa36e61,roughness:.88,side:T.DoubleSide});
 function ribbon(name,mat,curve,depth=.0015){
  const pos=[],idx=[],N=28;
  for(let i=0;i<=N;i++){const t=i/N,[x,y,w]=curve(t);for(const k of [-1,1]){const yy=y+k*w;pos.push(x,yy,surfaceZ(x,yy)+depth);}}
  for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const o=mesh(T,root,g,mat,name);o.castShadow=false;return o;
 }
 const brows=[];
 for(const side of [-1,1]){
  brows.push(ribbon('Natural tapered blonde eyebrow',browMat,t=>[side*(.024+.062*t),.045+.009*Math.sin(t*Math.PI)-.004*t,.001+.0033*Math.sin(t*Math.PI)],.0022));
  ribbon('Upper eyelid crease',lidMat,t=>[side*(.027+.049*t),.026+.006*Math.sin(t*Math.PI),.0006+.0011*Math.sin(t*Math.PI)],.0017);
 }
 const upperLip=ribbon('Natural upper lip',upperLipMat,t=>[(t-.5)*.061,-.0795+.0020*Math.sin(t*Math.PI*2)**2,.0012+.0030*Math.sin(t*Math.PI)],.0025);
 const lowerLip=ribbon('Natural lower lip',lowerLipMat,t=>[(t-.5)*.059,-.0862-.0015*Math.sin(t*Math.PI),.001+.0034*Math.sin(t*Math.PI)],.0025);
 const mouthLine=ribbon('Subtle closed mouth seam',mouthMat,t=>[(t-.5)*.060,-.0823+.002*Math.cos((t-.5)*Math.PI),.00012+.0005*Math.sin(t*Math.PI)],.0030);
 probeMaterial.dispose();
 const metal=new T.MeshStandardMaterial({color:0xc6b395,metalness:.24,roughness:.42});
 const lens=new T.MeshPhysicalMaterial({color:0xddebf4,roughness:.16,metalness:0,transparent:true,opacity:.085,depthWrite:false,side:T.DoubleSide});
 function wire(points,r,name){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(T,root,new T.TubeGeometry(path,24,r,8,false),metal,name);}
 for(const s of [-1,1]){
  const rim=mesh(T,root,new T.TorusGeometry(.054,.0021,10,64),metal,'round gold spectacle frame');rim.position.set(s*.058,.022,.116);rim.scale.y=1.06;
  const l=mesh(T,root,new T.SphereGeometry(1,32,16),lens,'lightly smoked clear lens');l.position.copy(rim.position);l.scale.set(.052,.055,.003);
  l.castShadow=false;wire([[s*.111,.031,.115],[s*.124,.032,.050],[s*.119,.018,-.020]],.002,'spectacle temple');
 }
 wire([[-.006,.027,.118],[0,.036,.122],[.006,.027,.118]],.002,'spectacle nose bridge');
 const fp=facial.geometry.attributes.position,breath=new Float32Array(fp.count*3),concern=new Float32Array(fp.count*3);
 for(let i=0;i<fp.count;i++){const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i),front=T.MathUtils.smoothstep(z,.025,.10),mouth=bell(y,-.084,.022)*bell(x,0,.04)*front;breath[i*3+1]=-.0028*mouth;concern[i*3+1]=.004*bell(y,.043,.019)*bell(Math.abs(x),.036,.026)*front;}
 facial.geometry.morphAttributes.position=[new T.BufferAttribute(breath,3),new T.BufferAttribute(concern,3)];facial.geometry.morphTargetsRelative=true;facial.updateMorphTargets();
 const centerY=eyes.geometry.boundingBox.getCenter(new T.Vector3()).y;
 let clock=0,gazeAt=-1;
 const ep=eyes.geometry.attributes.position,ec=eyes.geometry.attributes.color;
 return {root,facial,hair,hairSkeleton,eyes,brows,upperLip,lowerLip,update(dt,state){
  hairSkeleton.step(dt,state);
  clock+=dt;const cycle=clock%4.3,blink=Math.max(0,1-Math.abs(cycle-3.91)/.11);eyes.scale.y=Math.max(.09,1-blink*.90);eyes.position.y=(1-eyes.scale.y)*centerY;
  const exertion=clamp(state.exertion||0,0,1);facial.morphTargetInfluences[0]=(.3+exertion*.7)*(.55+.45*Math.sin(clock*(2+exertion*2.8)));
  const concern=clamp(exertion*.22+(state.concern||0),0,1);
  facial.morphTargetInfluences[1]=concern;
  for(let i=0;i<brows.length;i++)brows[i].position.y=.0015*concern+.0006*Math.sin(clock*1.85+i*.38);
  const speechLike=(.00045+exertion*.0010)*(.5+.5*Math.sin(clock*(2.1+exertion*1.8)));
  lowerLip.position.y=-speechLike;mouthLine.position.y=-speechLike*.5;
  if(clock-gazeAt>.11){gazeAt=clock;const look=.0022*Math.sin(clock*.81)+.0008*Math.sin(clock*2.17);
   for(let i=0;i<ep.count;i++){const x=ep.getX(i),y=ep.getY(i),side=x<0?-1:1,cx=side*.050+look,r=Math.hypot((x-cx)/.0088,(y-.019)/.009);
    let c=r<.42?[.075,.092,.11]:r<.92?[.27,.41,.49]:r<1.09?[.15,.24,.29]:[.82,.82,.77];
    if((x-cx+.0024)**2+(y-.0215)**2<.00165**2)c=[1,1,1];
    ec.setXYZ(i,...c);}
   ec.needsUpdate=true;
  }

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
 const mode={value:0},geo=geometry(T,SHARON_SCULPT.body);
 const p=geo.attributes.position,weight=geo.attributes.skinWeight,index=geo.attributes.skinIndex;
 geo.setAttribute('wardrobeRestPosition227',new T.BufferAttribute(p.array.slice(),3));
 for(let i=0;i<p.count;i++){let arm=0,leg=0;for(let k=0;k<4;k++){const b=index.array[i*4+k],w=weight.array[i*4+k];if(b>=2&&b<=7)arm+=w;if(b>=8)leg+=w;}
  p.setXYZ(i,...sharonBodyPoint227(p.getX(i),p.getY(i),p.getZ(i),arm,leg));}
 p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();garmentMorphs(T,geo);
 const model=new T.SkinnedMesh(geo,sculptMaterial(T,{mode}));model.name='Sharon connected skinned anatomy, clothing and attached hands/feet';model.userData.skinnedAsset=true;model.castShadow=model.receiveShadow=true;model.frustumCulled=false;bean.add(model);
 // Independent bone poses are sampled from the existing ground-contact IK
 // and arm endpoint solve, avoiding a second animation system.
 const rest=[
  [0,0,0],[0,1.47,0],
  [-.206,1.80,0],[-.324,1.497,0],[-.336,1.217,0],
  [.206,1.80,0],[.324,1.497,0],[.336,1.217,0],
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
  mode.value=i;model.morphTargetInfluences[0]=i===2?1:0;model.morphTargetInfluences[1]=i===1?1:0;model.morphTargetInfluences[2]=i===3?1:0;model.morphTargetInfluences[3]=i===0?1:0;
 }
 const physics=createSharonSecondaryPhysics(T,{model,facial,bagGroup:handles.bagGroup,carriedJacket:handles.carriedJacket});
 // Distinct fitted garment shells using the anatomical object's same live
 // deformation and heat weights, rather than offsets on a legacy capsule.
 const garmentShells=[];
 function makeWardrobeShell(layer,name,allowedY){
  const source=model.geometry,layerGeo=new T.BufferGeometry();
  for(const [key,value] of Object.entries(source.attributes))layerGeo.setAttribute(key,value);
  layerGeo.morphAttributes=source.morphAttributes;layerGeo.morphTargetsRelative=source.morphTargetsRelative;
  const p=source.attributes.wardrobeRestPosition227,ix=source.index.array,list=[];
  for(let i=0;i<ix.length;i+=3)if(allowedY(p.getY(ix[i]))||allowedY(p.getY(ix[i+1]))||allowedY(p.getY(ix[i+2])))list.push(ix[i],ix[i+1],ix[i+2]);
  layerGeo.setIndex(new T.BufferAttribute(new Uint16Array(list),1));layerGeo.computeBoundingSphere();
  const shell=new T.SkinnedMesh(layerGeo,sculptMaterial(T,{mode},layer));shell.name=name;shell.userData.garment=true;shell.frustumCulled=false;shell.castShadow=false;shell.receiveShadow=true;
  shell.bind(model.skeleton,model.bindMatrix);bean.add(shell);garmentShells.push(shell);return shell;
 }
 makeWardrobeShell(1,'Separately bound denim shorts and jeans',y=>y>.045&&y<1.225);
 makeWardrobeShell(2,'Separately bound striped bandeau and red shirt',y=>y>1.485&&y<1.905);
 makeWardrobeShell(3,'Separately bound open navy jacket',y=>y>1.185&&y<1.93);

 function sync(value,dt=1/60,state={}){
  outfit(value);
  garmentShells[2].visible=value==='town'||value==='part3-night';
  for(const s of garmentShells)for(let i=0;i<model.morphTargetInfluences.length;i++)s.morphTargetInfluences[i]=model.morphTargetInfluences[i];
  for(const o of hidden)if(o)o.visible=false;
  bean.updateMatrixWorld(true);inverse.copy(bean.matrixWorld).invert();
  rootPose(0,hips);rootPose(1,body);
  for(const a of armRig){const i=a.side<0?2:5;drive(i,a.upper,i+1);drive(i+1,a.lower,i+2);bones[i+2].position.copy(end);bones[i+2].quaternion.copy(bones[i+1].quaternion);}
  for(const l of legRig){const i=l.side<0?8:11;drive(i,l.thigh,i+1);drive(i+1,l.calf,i+2);rootPose(i+2,l.foot);}
  facial.update(clamp(dt,0,.04),state);physics.step(clamp(dt,0,.04),value);model.updateMatrixWorld(true);
 }
 bean.userData.sharonSculpt='annual17-fuller-comic-anatomy-v227';
 return {mesh:model,bones,facial,hairBones:facial.hairSkeleton.bones,garmentShells,sync,setOutfit:outfit,hidden,physics};
}
