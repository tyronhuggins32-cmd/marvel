// Sharon Selleck: original skinned anatomical asset, Annual 17 pp.2–4,8,12–13.
// The story's existing physical movement and contact pose solve remain authoritative.
import {createSharonSecondaryPhysics} from './character-secondary.js?v=187';
import {SHARON_GROOM229} from './sharon-groom229.js?v=229';
import {SHARON_REST230,SHARON_ARM230,SHARON_LEG230,sharonBodyPoint230} from './sharon-anatomy230.js?v=230';
import {SHARON_SURFACE232} from './sharon-surface232.js?v=232';
import {createSharonRig232} from './sharon-rig232.js?v=232';
import {SHARON_BODY229} from './sharon-body229.js?v=229';
import {SHARON_HEAD229} from './sharon-head229.js?v=229';
function bytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
function geometry(T,data){
 const geo=new T.BufferGeometry(),raw=new Int16Array(bytes(data.p).buffer);
 const p=Float32Array.from(raw,n=>n/10000);
 geo.setAttribute('position',new T.BufferAttribute(p,3));
 geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(data.i).buffer),1));
 if(data.uv)geo.setAttribute('uv',new T.BufferAttribute(Float32Array.from(new Uint16Array(bytes(data.uv).buffer),x=>x/65535),2));
 if(data.c)geo.setAttribute('color',new T.BufferAttribute(bytes(data.c),3,true));
 if(data.j){geo.setAttribute('skinIndex',new T.BufferAttribute(Uint16Array.from(bytes(data.j)),4));geo.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(bytes(data.w),x=>x/255),4));}
 geo.computeVertexNormals();geo.computeBoundingSphere();geo.computeBoundingBox();return geo;
}
function bodyGeometry232(T){
 const base=geometry(T,SHARON_BODY229),p=base.attributes.position,j=base.attributes.skinIndex,w=base.attributes.skinWeight,restP=p.array.slice(),arm=new Float32Array(p.count);
 for(let i=0;i<p.count;i++){const k=i*4,x=p.getX(i),y=p.getY(i),z=p.getZ(i);for(let t=0;t<4;t++)if(j.array[k+t]>=2&&j.array[k+t]<=7)arm[i]+=w.array[k+t];const a=sharonBodyPoint230(x,y,z,j.array.subarray(k,k+4),w.array.subarray(k,k+4));
 // Subtle collarbone and upper sternum relief in the existing human surface,
 // not a separate shoulder sphere. Preserve the fitted head silhouette.
 const front=T.MathUtils.smoothstep(-z,.025,.10),absX=Math.abs(x),collar=Math.exp(-(((y-(1.792+.075*absX))/.026)**2))-0.35*Math.exp(-(((y-1.825)/.028)**2));
 a[2]-=.0045*collar*Math.exp(-(((absX-.115)/.082)**2))*front*(1-arm[i]);p.setXYZ(i,...a);}
 p.needsUpdate=true;base.computeVertexNormals();
 const data=SHARON_SURFACE232,src=new Uint16Array(bytes(data.source).buffer),skinJ=bytes(data.j),skinW=bytes(data.w),pos=new Float32Array(src.length*3),orig=new Float32Array(src.length*3),normal=new Float32Array(src.length*3),arms=new Float32Array(src.length),indices=new Uint16Array(src.length*4),weights=new Float32Array(src.length*4);
 for(let i=0;i<src.length;i++){const n=src[i];pos.set(p.array.subarray(n*3,n*3+3),i*3);orig.set(restP.subarray(n*3,n*3+3),i*3);normal.set(base.attributes.normal.array.subarray(n*3,n*3+3),i*3);arms[i]=arm[n];for(let k=0;k<4;k++){indices[i*4+k]=skinJ[n*4+k];weights[i*4+k]=skinW[n*4+k]/255;}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(normal,3));g.setAttribute('wardrobeRestPosition227',new T.BufferAttribute(orig,3));g.setAttribute('armWeight232',new T.BufferAttribute(arms,1));g.setAttribute('garmentEase230',new T.BufferAttribute(new Float32Array(pos.length),3));g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(new Uint16Array(bytes(data.uv).buffer),v=>v/65535),2));g.setAttribute('skinIndex',new T.BufferAttribute(indices,4));g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(data.i).buffer),1));g.computeBoundingBox();g.computeBoundingSphere();base.dispose();return g;
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const bell=(v,m,w)=>Math.exp(-(((v-m)/w)**2));
function mesh(T,parent,geo,mat,name){const o=new T.Mesh(geo,mat);o.name=name;o.castShadow=o.receiveShadow=true;o.userData.sculptedAsset=true;parent.add(o);return o;}
function sculptMaterial(T,uniforms,layer=0){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:layer===0?.78:.81,metalness:0});
 const color=x=>{let c=new T.Color(x);return 'vec3('+[c.r,c.g,c.b].map(v=>v.toFixed(5)).join(',')+')';};
 const bodySkin=layer===0&&uniforms.skin;if(bodySkin&&uniforms.bump){m.bumpMap=uniforms.bump;m.bumpScale=.00030;}
 const bodySkinCode=bodySkin?('vec4 visibleSkin=texture2D(sharonVisibleSkin232,sharonUV232);skin*=mix(vec3(1.),clamp(visibleSkin.rgb/'+color(0xd6ab8e)+',vec3(.83),vec3(1.18)),visibleSkin.a*.90*(1.-.97*exp(-pow((y-.535)/.125,2.))));'):'';

 m.onBeforeCompile=s=>{
  s.uniforms.outfit=uniforms.mode;s.uniforms.garmentLayer227={value:layer};if(bodySkin)s.uniforms.sharonVisibleSkin232={value:uniforms.skin};
  s.vertexShader='attribute vec3 wardrobeRestPosition227; attribute vec3 garmentEase230; attribute float armWeight232; uniform float garmentLayer227; varying vec3 restSharon; varying float restArmWeight; varying vec2 sharonUV232;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
restSharon=wardrobeRestPosition227;sharonUV232=uv;
float shellOffset=garmentLayer227<.5?0.:garmentLayer227<1.5?.006:garmentLayer227<2.5?.006:.011;
transformed+=normalize(normal)*shellOffset+garmentEase230;
if(garmentLayer227>.5&&garmentLayer227<1.5){float yy=wardrobeRestPosition227.y,xx=abs(wardrobeRestPosition227.x),zz=wardrobeRestPosition227.z;float crotch=exp(-pow((yy-.997)/.092,2.)-pow(xx/.081,2.))*smoothstep(.025,.105,-zz);transformed.z-=.009*crotch; }
restArmWeight=armWeight232;`);
  s.fragmentShader='varying vec3 restSharon; varying float restArmWeight; varying vec2 sharonUV232; uniform float outfit; uniform float garmentLayer227;\n'+(bodySkin?'uniform sampler2D sharonVisibleSkin232;\n':'')+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=restSharon;float x=abs(p.x),y=p.y,z=p.z;
   vec3 skin=${color(0xd9ae94)},denim=${color(0x79a9ca)},darkerDenim=${color(0x456d91)},navy=${color(0x15365e)},red=${color(0xc43037)},cream=${color(0xf8eee1)},shoe=${color(0xb22432)};
   float front=1.-smoothstep(-.11,.02,z),side=smoothstep(.108,.205,x);
   float longJeans=step(1.5,outfit),coat=step(.5,outfit)*(1.-step(1.5,outfit))+step(2.5,outfit);
   float fade=.004;
   float arm=smoothstep(.12,.72,restArmWeight);
   float legBottom=mix(.895+.0015*sin(x*35.)+.0011*sin(z*41.)+.019*exp(-pow(x/.030,2.)),.077,longJeans);
   float jeans=smoothstep(legBottom-fade,legBottom+fade,y)*(1.-smoothstep(1.185,1.194,y))*(1.-arm);
   float weave=(sin(p.x*540.+p.y*172.)*sin(p.z*510.-p.y*230.));
   float clothGrain=weave*.023*(1.-smoothstep(.3,2.5,fwidth(y*440.)))+sin(y*45.+z*63.)*.018;
   float denimSide=smoothstep(.105,.165,x)*(1.-front*.22);
   vec2 washDelta=vec2((x-.104)/.069,(y-.93)/.09);
   float fadeWash=exp(-dot(washDelta,washDelta))*front;
   vec3 jeanColor=mix(denim,darkerDenim,denimSide*.28+.10)+clothGrain+fadeWash*.065;
   float topBand=smoothstep(1.177,1.185,y)*(1.-smoothstep(1.193,1.201,y));
   float waist=smoothstep(1.150,1.157,y)*(1.-smoothstep(1.185,1.191,y));
   float seam=(1.-smoothstep(.003,.008,abs(x-.200)))*smoothstep(.88,1.02,y);
   float fly=(1.-smoothstep(.0025,.0065,x))*front*smoothstep(.954,1.01,y)*(1.-smoothstep(1.12,1.14,y));
   float pocket=(1.-smoothstep(.002,.006,abs(y-(1.085-(x-.13)*.38))))*smoothstep(.07,.10,x)*(1.-smoothstep(.15,.19,x))*front;
   float cuff=(1.-smoothstep(.002,.006,abs(y-legBottom-.008)))*(1.-longJeans);
   float stitch=(1.-smoothstep(.0015,.004,abs(x-.190)))*smoothstep(.88,1.02,y);
   float backPocket=(1.-front)*(1.-smoothstep(.002,.006,abs(abs(x-.10)-.041)))*smoothstep(.958,.977,y)*(1.-smoothstep(1.054,1.061,y));
   float pocketEdge=(1.-front)*(1.-smoothstep(.002,.005,abs(y-1.056)))*smoothstep(.05,.064,x)*(1.-smoothstep(.143,.15,x));
   float button=(1.-smoothstep(.008,.013,length(vec2(x,y-1.173))))*front;
   jeanColor=mix(jeanColor,darkerDenim,clamp(.52*waist+.45*seam+.34*fly+.50*pocket+.43*backPocket+.38*pocketEdge,0.,.75));
   jeanColor=mix(jeanColor,cream,.26*cuff+.13*stitch);
   jeanColor=mix(jeanColor,vec3(.50,.42,.26),button*.8);
   // Warm, understated skin tone variation along elbow, knee and shoulder
   // sculpt relief. It follows the rest body rather than a screen decal.
   ${bodySkinCode}
   float joints=exp(-pow((y-.53)/.10,2.))*(1.-arm)+exp(-pow((y-1.497)/.09,2.))*arm;
   float planes=.035*front+.018*sin(y*8.+x*10.)*front;
   float elbow=exp(-pow((y-1.49)/.115,2.))*arm;float knuckles=exp(-pow((y-1.135)/.075,2.))*arm;float knee=exp(-pow((y-.53)/.095,2.))*(1.-arm);float collar=exp(-pow((y-1.79)/.06,2.)-pow((x-.12)/.078,2.))*(1.-arm)*front;
   skin*=vec3(1.+collar*.025+.042*knee+.018*knuckles,1.-elbow*.035+.042*knee-.027*knuckles,1.-elbow*.045+.042*knee-.027*knuckles);
   float warmShoulders=exp(-pow((y-1.78)/.13,2.))*front;float subtleTan=(.025*warmShoulders+.018*arm*front);skin*=vec3(1.+subtleTan,1.-subtleTan*.54,1.-subtleTan*.76);
   skin*=vec3(1.+planes,1.+planes-.027*joints*arm,1.+planes-.035*joints*arm);
   vec3 col=mix(skin,jeanColor,max(jeans,topBand*.75*(1.-arm)));
   float bandeau=smoothstep(1.495,1.503,y)*(1.-smoothstep(1.723,1.731,y))*(1.-arm)*(1.-longJeans);
   float stripe=smoothstep(.46,.52,fract((y+z*.025+x*.015+.006*sin(p.x*15.))*20.));
   vec3 striped=mix(red,vec3(.035,.038,.048),stripe)*(.97+clothGrain);
   float bandEdge=max(1.-smoothstep(.002,.007,abs(y-1.503)),1.-smoothstep(.002,.007,abs(y-1.723)));
   col=mix(col,mix(striped,red,bandEdge*.65),bandeau);
   float tiedOpen=smoothstep(.012,.072,x)+1.-front;
   float tied=(smoothstep(1.510+.055*smoothstep(.02,.15,x),1.520+.055*smoothstep(.02,.15,x),y)*(1.-smoothstep(1.830,1.862,y))*clamp(tiedOpen,0.,1.)+arm*smoothstep(1.60,1.65,y))*longJeans;
   float fold=sin(y*53.+x*45.+z*38.)*.030+clothGrain;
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
   float flatMask=0.;
   col=mix(col,shoe,flatMask);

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
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  float micro=(sin(restSharon.x*1397.+restSharon.y*1831.)*sin(restSharon.z*1747.-restSharon.y*1291.))*(1.-smoothstep(.35,2.5,fwidth(restSharon.y*1600.)));
  roughnessFactor=clamp(roughnessFactor+.025*micro,0.4,1.);
  `);
 };
 m.customProgramCacheKey=()=>'sharon-sculpt-clothes-v232-'+layer;
 return m;
}
function garmentMorphs(T,geo){
 const p=geo.attributes.wardrobeRestPosition227||geo.attributes.position,n=geo.attributes.normal,b=geo.attributes.skinIndex,wgt=geo.attributes.skinWeight;
 let day=new Float32Array(p.count*3),coat=new Float32Array(p.count*3),night=new Float32Array(p.count*3),road=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){
  const aw=geo.attributes.armWeight232.getX(i);
  const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i),arm=T.MathUtils.smoothstep(aw,.12,.72),f=1-T.MathUtils.smoothstep(z,-.11,.03),waist=(1-T.MathUtils.smoothstep(y,1.18,1.21));
  const jeans=T.MathUtils.smoothstep(y,.075,.12)*waist*(1-arm),top=T.MathUtils.smoothstep(y,1.49,1.53)*(1-T.MathUtils.smoothstep(y,1.83,1.88))*(1-arm)+arm*T.MathUtils.smoothstep(y,1.60,1.65);
  const coatMask=clamp(T.MathUtils.smoothstep(y,1.25,1.31)*(1-T.MathUtils.smoothstep(y,1.86,1.90))*(1-f*(1-T.MathUtils.smoothstep(x,.055,.11)))*(1-arm)+arm*T.MathUtils.smoothstep(y,1.21,1.25),0,1);
  const w=.006*jeans+.006*top+.003*jeans*Math.sin(y*71+x*39),c=.014*coatMask+(.0035*Math.sin(y*81+x*49))*coatMask;
  const shortMask=T.MathUtils.smoothstep(y,.892,.908)*waist*(1-arm),band=T.MathUtils.smoothstep(y,1.488,1.512)*(1-T.MathUtils.smoothstep(y,1.72,1.743))*(1-arm);
  const waistband=.007*bell(y,1.180,.016)*(1-arm),cuff=.008*bell(y,.912,.014)*(1-arm);
  const casual=.0035*shortMask+.0035*band+waistband*.70+cuff*.65;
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
 const root=new T.Group();root.rotation.y=Math.PI;root.position.y=-.040;root.scale.setScalar(1.073);parent.add(root);
 const skinMat=new T.MeshPhysicalMaterial({color:0xfff4e8,roughness:.69,clearcoat:.035,clearcoatRoughness:.62});
 if(typeof document!=='undefined'){const loader=new T.TextureLoader();skinMat.map=loader.load('assets/sharon-face229.webp',t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;skinMat.needsUpdate=true;});skinMat.bumpMap=loader.load('assets/sharon-face229-bump.webp');skinMat.bumpScale=.00045;}
 skinMat.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 sharonFaceRest;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsharonFaceRest=position;');
  sh.fragmentShader='varying vec3 sharonFaceRest;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 p=sharonFaceRest; float x=abs(p.x), y=p.y, z=p.z;
  float front=smoothstep(.058,.091,z);
  float cheeks=exp(-pow((x-.066)/.034,2.)-pow((y+.015)/.042,2.))*front;
  float lips=exp(-pow(x/.029,4.)-pow((y+.0625)/.0084,4.))*smoothstep(.101,.111,z);
  float mouth=exp(-pow(x/.028,4.)-pow((y+.062)/.0017,2.))*smoothstep(.098,.111,z);
  float lid=exp(-pow((x-.041)/.021,2.)-pow((y-.031)/.014,2.))*front;
  float nose=exp(-pow(x/.017,2.)-pow((y+.019)/.023,2.))*front;
  float ear=exp(-pow((x-.109)/.02,2.)-pow((y+.005)/.045,2.));
  float skinNoise=(sin(dot(p,vec3(1343.,2731.,1179.)))*sin(dot(p,vec3(2821.,1537.,2339.))))*.032;
  float detail=1.-smoothstep(.3,2.,fwidth(y*1600.));
  diffuseColor.rgb*=vec3(1.0+skinNoise*detail+.06*cheeks,1.0+skinNoise*detail-.09*cheeks-.07*nose-.075*ear,1.0+skinNoise*detail-.07*cheeks-.09*nose-.10*ear);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.27,.23),.13*lips);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.105,.087),.16*mouth);
  float mouthInterior=exp(-pow(x/.024,4.)-pow((y+.063)/.0042,2.))*(1.-smoothstep(.105,.116,z))*smoothstep(.076,.095,z);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.019,.015),.73*mouthInterior);
  diffuseColor.rgb*=vec3(1.12,1.10,1.10)*(1.-.075*lid);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.435,.31),1.-smoothstep(-.139,-.117,y));
  `);
 };skinMat.customProgramCacheKey=()=>'sharon209-cc0-face';
 const fg=geometry(T,SHARON_HEAD229),fv=fg.attributes.position;for(let i=0;i<fv.count;i++){const x=fv.getX(i),y=fv.getY(i),z=fv.getZ(i);const w=bell(x,0,.032)*bell(y,-.063,.015)*T.MathUtils.smoothstep(z,.078,.113);const neck=(1-T.MathUtils.smoothstep(y,-.139,-.116));fv.setXYZ(i,x*(1-.18*neck),y-(y+.063)*.25*w,-.011+(z+.011)*(1-.30*neck));}fv.needsUpdate=true;fg.computeVertexNormals();
 const facial=mesh(T,root,fg,skinMat,'Sharon reference-shaped human facial topology with natural eye sockets and jaw');
 const hairGeo=geometry(T,SHARON_GROOM229),groomP=hairGeo.attributes.position;
 for(let i=0;i<groomP.count;i++){let x=groomP.getX(i),y=groomP.getY(i),z=groomP.getZ(i);const front=T.MathUtils.smoothstep(z,.045,.106),bang=front*T.MathUtils.smoothstep(y,.012,.062)*(1-T.MathUtils.smoothstep(y,.105,.16))*Math.exp(-((x/.103)**2));y+=.020*bang;z-=.007*bang;
  if(i>=7002){const radial=Math.hypot(x,z+.025)||1;x-=x/radial*.0009;z-=(z+.025)/radial*.0009;}
  groomP.setXYZ(i,x,y,z);
 }groomP.needsUpdate=true;
 const groomIndices=hairGeo.index.array,trimmed=[];
 for(let k=0;k<groomIndices.length;k+=3){const a=groomIndices[k],b=groomIndices[k+1],c=groomIndices[k+2];if(a>=7002){
  const ab=Math.hypot(groomP.getX(a)-groomP.getX(b),groomP.getY(a)-groomP.getY(b),groomP.getZ(a)-groomP.getZ(b));
  const bc=Math.hypot(groomP.getX(b)-groomP.getX(c),groomP.getY(b)-groomP.getY(c),groomP.getZ(b)-groomP.getZ(c));
  const ca=Math.hypot(groomP.getX(c)-groomP.getX(a),groomP.getY(c)-groomP.getY(a),groomP.getZ(c)-groomP.getZ(a));const frontEdge=[a,b,c].some(i=>groomP.getZ(i)>.077&&groomP.getY(i)<.093);
  if(Math.max(ab,bc,ca)>.024||frontEdge)continue;
 }trimmed.push(a,b,c);}hairGeo.setIndex(trimmed);hairGeo.computeVertexNormals();hairGeo.computeBoundingSphere();
 // Flowing comic-inspired hair striations. Evaluate in local rest coordinates
 // so a turn or head animation does not slide the painted strands.
 const groomMat=new T.MeshStandardMaterial({color:0xfff4d8,vertexColors:true,roughness:.67,emissive:0xb78e4b,emissiveIntensity:.018,side:T.DoubleSide});
 groomMat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 secondaryRestPosition; varying vec3 groomRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngroomRest=secondaryRestPosition;');
  shader.fragmentShader='varying vec3 groomRest;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float theta=atan(groomRest.x,groomRest.z+.025);
    float crownFlow=smoothstep(.04,.19,groomRest.y);
    float flow=theta*49.+groomRest.y*(16.+6.*sin(theta*2.))+sin(groomRest.y*20.+theta*5.)*1.24+sin(groomRest.y*35.-theta*9.)*.45;
    float narrow=sin(flow)*.5+.5;
    float highlight=sin(flow*.36+groomRest.y*26.)*.5+.5;
    float flowLine=smoothstep(.055,.40,narrow);
    float fine=sin(flow*3.21+sin(groomRest.y*47.+theta*11.)*.51)*.5+.5;
    float fineFade=1.-smoothstep(.7,3.,fwidth(flow*3.21));
    float fade=1.-smoothstep(1.5,4.0,fwidth(flow));
    float ink=(1.-flowLine)*(.045+.075*highlight)*fade+(1.-smoothstep(.10,.48,fine))*.10*fineFade;
    float warmShade=.91+.12*highlight-.065*(1.-crownFlow);
    diffuseColor.rgb*=vec3(warmShade-ink*.68,warmShade-ink*.89,warmShade-ink*1.10);
  `);
 };
 groomMat.customProgramCacheKey=()=>'sharon-groom-striations-v2';
 const hair=mesh(T,root,hairGeo,groomMat,'Sharon unified feathered blond groom');
 const hairSkeleton=createHairSkeleton(T,hair);
 const eyePositions=[],eyeTriangles=[],eyeColors=[],eyeUV=[];
 for(const side of [-1,1]){const sphere=new T.SphereGeometry(1,40,24),p=sphere.attributes.position,base=eyePositions.length/3;
  for(let i=0;i<p.count;i++){eyePositions.push(side*.0414+p.getX(i)*.0209,.022+p.getY(i)*.0202,.0748+p.getZ(i)*.020);eyeColors.push(.80,.81,.77);eyeUV.push(.704+p.getX(i)*.244,.704+p.getY(i)*.244);}
  for(const i of sphere.index.array)eyeTriangles.push(base+i);sphere.dispose();}
 const eyeGeometry=new T.BufferGeometry();eyeGeometry.setAttribute('position',new T.Float32BufferAttribute(eyePositions,3));eyeGeometry.setAttribute('color',new T.Float32BufferAttribute(eyeColors,3));eyeGeometry.setAttribute('uv',new T.Float32BufferAttribute(eyeUV,2));eyeGeometry.setIndex(eyeTriangles);eyeGeometry.computeVertexNormals();eyeGeometry.computeBoundingBox();
 const eyes=mesh(T,root,eyeGeometry,new T.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:.23,clearcoat:.55,clearcoatRoughness:.12}),'Human eyeballs inside anatomical eyelids');eyes.castShadow=false;
 if(typeof document!=='undefined'){eyes.material.vertexColors=false;eyes.material.map=new T.TextureLoader().load('assets/sharon-iris229.webp',t=>{t.colorSpace=T.SRGBColorSpace;eyes.material.needsUpdate=true;});}
 // Fitted eyelid, eyebrow and lip surfaces follow the actual face mesh.
// These are narrow anatomical patches, not floating geometric mouth parts.
 const probeMaterial=new T.MeshBasicMaterial({side:T.DoubleSide}),probe=new T.Mesh(facial.geometry,probeMaterial),ray=new T.Raycaster(),dir=new T.Vector3(0,0,-1);
 probe.updateMatrixWorld(true);
 function surfaceZ(x,y){ray.set(new T.Vector3(x,y,.5),dir);return ray.intersectObject(probe,false)[0]?.point.z??.070;}
 const browMat=new T.MeshStandardMaterial({color:0x987f54,roughness:.94,side:T.DoubleSide});
 function ribbon(name,mat,curve,depth=.0015){
  const pos=[],idx=[],N=28;
  for(let i=0;i<=N;i++){const t=i/N,[x,y,w]=curve(t);for(const k of [-1,1]){const yy=y+k*w;pos.push(x,yy,surfaceZ(x,yy)+depth);}}
  for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const o=mesh(T,root,g,mat,name);o.castShadow=false;return o;
 }
 const brows=[];
 for(const side of [-1,1]){
  brows.push(ribbon('Natural tapered blonde eyebrow',browMat,t=>[side*(.020+.054*t),.049+.007*Math.sin(t*Math.PI)-.004*t,.00045+.00155*Math.sin(t*Math.PI)],.0022));

 }
 const upperLip=new T.Group(),lowerLip=new T.Group(),mouthLine=new T.Group();
 probeMaterial.dispose();
 const metal=new T.MeshStandardMaterial({color:0xc6b395,metalness:.24,roughness:.42});
 const lens=new T.MeshPhysicalMaterial({color:0xddebf4,roughness:.16,metalness:0,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide});
 function wire(points,r,name){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(T,root,new T.TubeGeometry(path,24,r,8,false),metal,name);}
 for(const s of [-1,1]){
  const rim=mesh(T,root,new T.TorusGeometry(.054,.0021,10,64),metal,'round gold spectacle frame');rim.position.set(s*.058,.022,.116);rim.scale.y=1.06;
  const l=mesh(T,root,new T.SphereGeometry(1,32,16),lens,'lightly smoked clear lens');l.position.copy(rim.position);l.scale.set(.052,.055,.003);
  l.castShadow=false;wire([[s*.111,.031,.115],[s*.124,.032,.050],[s*.119,.018,-.020]],.002,'spectacle temple');
 }
 wire([[-.006,.027,.118],[0,.036,.122],[.006,.027,.118]],.002,'spectacle nose bridge');
 const fp=facial.geometry.attributes.position,breath=new Float32Array(fp.count*3),concern=new Float32Array(fp.count*3);
 for(let i=0;i<fp.count;i++){const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i),front=T.MathUtils.smoothstep(z,.025,.10),mouth=bell(y,-.061,.015)*bell(x,0,.04)*front;breath[i*3+1]=-.0028*mouth;concern[i*3+1]=.004*bell(y,.043,.019)*bell(Math.abs(x),.036,.026)*front;}
 facial.geometry.morphAttributes.position=[new T.BufferAttribute(breath,3),new T.BufferAttribute(concern,3)];facial.geometry.morphTargetsRelative=true;facial.updateMorphTargets();
 const centerY=eyes.geometry.boundingBox.getCenter(new T.Vector3()).y;
 let clock=0,gazeAt=-1;
 const ep=eyes.geometry.attributes.position,ec=eyes.geometry.attributes.color,eu=eyes.geometry.attributes.uv;
 return {root,facial,hair,hairSkeleton,eyes,brows,upperLip,lowerLip,update(dt,state){
  hairSkeleton.step(dt,state);
  clock+=dt;const cycle=clock%4.3,blink=Math.max(0,1-Math.abs(cycle-3.91)/.11);eyes.scale.y=Math.max(.10,1-blink*.85);eyes.position.y=(1-eyes.scale.y)*centerY;
  const exertion=clamp(state.exertion||0,0,1);facial.morphTargetInfluences[0]=(.3+exertion*.7)*(.55+.45*Math.sin(clock*(2+exertion*2.8)));
  const concern=clamp(exertion*.22+(state.concern||0),0,1);
  facial.morphTargetInfluences[1]=concern;
  for(let i=0;i<brows.length;i++)brows[i].position.y=.0015*concern+.0006*Math.sin(clock*1.85+i*.38);
  const speechLike=(.00045+exertion*.0010)*(.5+.5*Math.sin(clock*(2.1+exertion*1.8)));
  lowerLip.position.y=-speechLike;mouthLine.position.y=-speechLike*.5;
  if(clock-gazeAt>.11){gazeAt=clock;const look=.0022*Math.sin(clock*.81)+.0008*Math.sin(clock*2.17);
   for(let i=0;i<ep.count;i++){const x=ep.getX(i),y=ep.getY(i),side=x<0?-1:1,cx=side*.0414+look,r=Math.hypot((x-cx)/.0070,(y-.022)/.0072);
    let c=r<.42?[.075,.092,.11]:r<.92?[.27,.41,.49]:r<1.09?[.15,.24,.29]:[.82,.82,.77];
    if((x-cx+.0022)**2+(y-.0245)**2<.0012**2)c=[1,1,1];
    ec.setXYZ(i,...c);eu.setX(i,eyeUV[i*2]-look*11.5);}
   ec.needsUpdate=true;eu.needsUpdate=true;
  }

 }};
}
export function createSharonSculpt(T,bean,handles){
 const {body,hips,head,torso,legRig,armRig,wornJacket,tiedTop}=handles;
 // Keep original nodes only as pose drivers; preserve carried jacket, satchel
 // and story interactions. No duplicated visual skin, neck, shoes or sleeves.
 const hidden=[torso,wornJacket,tiedTop,...hips.children,...head.children];
 for(const o of body.children)if(o.isMesh&&o!==torso)hidden.push(o);
 for(const l of legRig)hidden.push(l.thigh,l.calf,l.foot,l.jeansTop,l.jeansBottom,...(l.denimCuff?[l.denimCuff]:[]));
 for(const a of armRig)hidden.push(a.upper,a.lower,a.hand,a.jacketUpper,a.jacketLower,...(a.redSleeve?[a.redSleeve]:[]));
 const mode={value:0},geo=bodyGeometry232(T);garmentMorphs(T,geo);
 const uniforms={mode};if(typeof document!=='undefined'){const loader=new T.TextureLoader();uniforms.skin=loader.load('assets/sharon-visible-skin232.webp',t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;});uniforms.bump=loader.load('assets/sharon-visible-skin232-bump.webp');}
 const model=new T.SkinnedMesh(geo,sculptMaterial(T,uniforms));model.name='Sharon textured anatomy, weighted hierarchy and separate wardrobe';model.userData.skinnedAsset=true;model.castShadow=model.receiveShadow=true;model.frustumCulled=false;bean.add(model);
 // Retain fourteen ordered pose drivers for legacy movement and QA endpoints.
 // Actual visual bones are independently articulated in a real hierarchy.
 const rest=SHARON_REST230.map(p=>new T.Vector3(...p));
 const names=['pelvis','chest','left shoulder','left elbow','left hand','right shoulder','right elbow','right hand','left hip','left knee','left foot','right hip','right knee','right foot'];
 const bones=rest.map((p,i)=>{const b=new T.Object3D();b.name='Sharon pose '+names[i];b.position.copy(p);bean.add(b);return b;});
 const rig=createSharonRig232(T,bean,bones,head);bean.updateMatrixWorld(true);model.bind(rig.skeleton);model.normalizeSkinWeights();

 // Separately modeled rounded-toe period flats. The toe box, heel counter,
 // opening and outsole are actual surfaces, not colored foot/toe geometry.
 function shoeAsset(side,bone){
  const g=new T.Group();g.name='Sharon separate leather flat '+side;bone.add(g);const n=64,positions=[],index=[];
  const footX=side*.128,originY=.045,originZ=0;
  const outline=[];for(let i=0;i<n;i++){const t=2*Math.PI*i/n,s=Math.sin(t),c=Math.cos(t),z=-.073+c*.123,width=(.055+.008*(1-c)*.5),x=footX+side*.012*(1-c)*.5+s*width;outline.push([x,z,c,s]);}
  function ring(f){for(const [x,z,c,s] of outline){const q=f(x,z,c,s);positions.push(q[0]-footX,q[1]-originY,q[2]-originZ);}}
  ring((x,z,c,s)=>[x,.006,z]);ring((x,z,c,s)=>[x+(.003*s),.015,z]);ring((x,z,c,s)=>[x,.024,z]);ring((x,z,c,s)=>[x,.052+.018*Math.max(c,0),z]);
  ring((x,z,c,s)=>[footX+s*.040,.051+.022*Math.max(c,0),-.032+c*.077]);
  ring((x,z,c,s)=>[footX+s*.037,.042+.022*Math.max(c,0),-.030+c*.073]);
  for(let j=0;j<5;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=(j+1)*n+i,d=(j+1)*n+(i+1)%n;index.push(a,b,c,b,d,c);}
  // Close the underside; the top remains a real opening.
  const center=positions.length/3;positions.push(0,.006-originY,-.073);
  for(let i=0;i<n;i++)index.push(center,(i+1)%n,i);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(index);geo.computeVertexNormals();
  const leather=new T.MeshStandardMaterial({color:0xad2534,roughness:.67,side:T.DoubleSide});
  const sole=new T.MeshStandardMaterial({color:0x442929,roughness:.91,side:T.DoubleSide});geo.addGroup(0,n*12,1);geo.addGroup(n*12,n*18,0);geo.addGroup(n*30,n*3,1);
  const shoe=new T.Mesh(geo,[leather,sole]);shoe.castShadow=shoe.receiveShadow=true;g.add(shoe);
  return shoe;
 }
 const leatherFlats=[shoeAsset(-1,rig.bones[10]),shoeAsset(1,rig.bones[13])];

 const facial=createFace(T,rig.bones[20]),inverse=new T.Matrix4(),q=new T.Quaternion(),start=new T.Vector3(),end=new T.Vector3(),direction=new T.Vector3(),restDirection=new T.Vector3();
 const axis=new T.Vector3(0,1,0),rot=new T.Quaternion();
 function positionOf(object,target){object.getWorldPosition(target);return target.applyMatrix4(inverse);}
 function endpoints(o){
  // Legacy segment has +Y toward distal endpoint, vertices around center.
  start.set(0,-.5,0).applyMatrix4(o.matrixWorld).applyMatrix4(inverse);
  end.set(0,.5,0).applyMatrix4(o.matrixWorld).applyMatrix4(inverse);
 }

 const aStart=new T.Vector3(),aEnd=new T.Vector3(),bStart=new T.Vector3(),bEnd=new T.Vector3(),poseOffset=new T.Vector3(),bodyQ=new T.Quaternion(),beanQ=new T.Quaternion();
 function setPose(i,j,a,b){const bone=bones[i];bone.position.copy(a);direction.subVectors(b,a);restDirection.subVectors(rest[j],rest[i]).normalize();if(direction.lengthSq()<1e-6)direction.copy(restDirection);direction.normalize();bone.quaternion.setFromUnitVectors(restDirection,direction);bone.scale.setScalar(1);}
 function visualArm(i,arm){
  endpoints(arm.upper);aStart.copy(start);aEnd.copy(end).sub(start);
  body.getWorldQuaternion(bodyQ);bean.getWorldQuaternion(beanQ);bodyQ.premultiply(beanQ.invert());
  poseOffset.set(arm.side*SHARON_ARM230.shoulderX,SHARON_ARM230.shoulderY,0).applyQuaternion(bodyQ);
  aStart.add(poseOffset);aEnd.multiplyScalar(SHARON_ARM230.upper).add(aStart);
  endpoints(arm.lower);bStart.copy(aEnd);bEnd.copy(end).sub(start).multiplyScalar(SHARON_ARM230.lower).add(bStart);
  setPose(i,i+1,aStart,aEnd);setPose(i+1,i+2,bStart,bEnd);bones[i+2].position.copy(bEnd);bones[i+2].quaternion.copy(bones[i+1].quaternion);
 }
 function visualLeg(i,leg){
  endpoints(leg.thigh);aStart.copy(start);aStart.y+=SHARON_LEG230.hipY;
  aEnd.copy(end);aEnd.y+=SHARON_LEG230.kneeY;
  endpoints(leg.calf);bStart.copy(aEnd);bEnd.copy(end);
  setPose(i,i+1,aStart,aEnd);setPose(i+1,i+2,bStart,bEnd);rootPose(i+2,leg.foot);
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
  const ease=new Float32Array(source.attributes.position.count*3),normal=source.attributes.normal,orig=source.attributes.wardrobeRestPosition227;
  for(let j=0;j<orig.count;j++){
   const x=Math.abs(orig.getX(j)),y=orig.getY(j),z=orig.getZ(j);const aw=source.attributes.armWeight232.getX(j);
   const arm=T.MathUtils.smoothstep(aw,.1,.7),front=T.MathUtils.smoothstep(-z,.04,.12),wave=Math.sin(y*39+x*33+z*11),waist=bell(y,1.173,.027);
   let amount=0;
   if(layer===1){const cuff=bell(y,.907,.014),seat=bell(y,1.04,.14),drape=bell(y,.96,.105);amount=(.006+.007*waist+.004*cuff+.005*seat+.003*drape*wave)*(1-arm);
    // Denim spans the pelvis naturally instead of tracing sharp anatomical
    // recesses. Shape front and back panels before recomputing shell normals.
    const oldZ=source.attributes.position.getZ(j),center=bell(x,0,.060)*T.MathUtils.smoothstep(y,.890,.935)*(1-T.MathUtils.smoothstep(y,1.025,1.087));
    const frontPanel=T.MathUtils.smoothstep(-z,.008,.043),backPanel=T.MathUtils.smoothstep(z,.012,.051);
    ease[j*3+2]-=center*frontPanel*Math.min(.068,Math.max(0,oldZ+.143));
    ease[j*3+2]+=center*backPanel*Math.min(.045,Math.max(0,.121-oldZ));
   }
   if(layer===2){const rim=Math.max(bell(y,1.503,.014),bell(y,1.727,.014));amount=(.005+.008*rim+.004*wave*bell(y,1.61,.12))*(1-arm)+arm*.005;}
   if(layer===3){const cuff=bell(y,1.24,.046)*arm,hem=bell(y,1.285,.036)*(1-arm),bodyDrape=bell(y,1.44,.22)*(1-arm);amount=.009+.012*cuff+.010*hem+.009*bodyDrape+.005*wave;}
   for(let k=0;k<3;k++)ease[j*3+k]+=normal.array[j*3+k]*amount;
  }layerGeo.setAttribute('garmentEase230',new T.BufferAttribute(ease,3));

  layerGeo.morphAttributes=source.morphAttributes;layerGeo.morphTargetsRelative=source.morphTargetsRelative;
  const p=source.attributes.wardrobeRestPosition227,ix=source.index.array,list=[];
  for(let i=0;i<ix.length;i+=3)if(allowedY(p.getY(ix[i]))||allowedY(p.getY(ix[i+1]))||allowedY(p.getY(ix[i+2])))list.push(ix[i],ix[i+1],ix[i+2]);
  layerGeo.setIndex(new T.BufferAttribute(new Uint16Array(list),1));
  // Own garment normals are computed from the actual tailored rest shell.
  // Preserve shared live base positions so hair/accessory/body physics still
  // propagate; each garment maintains its own fabrication normals and ease.
  const basePos=source.attributes.position,baseNormal=source.attributes.normal,normalOffset=layer===3?.011:.006,tailored=new Float32Array(basePos.array.length);
  for(let j=0;j<tailored.length;j++)tailored[j]=basePos.array[j]+ease[j]+baseNormal.array[j]*normalOffset;
  layerGeo.setAttribute('position',new T.BufferAttribute(tailored,3));layerGeo.setAttribute('normal',new T.BufferAttribute(new Float32Array(tailored.length),3));layerGeo.computeVertexNormals();
  if(layer===1){const nn=layerGeo.attributes.normal,vec=new T.Vector3();for(let j=0;j<orig.count;j++){const x=orig.getX(j),y=orig.getY(j),z=orig.getZ(j),f=T.MathUtils.smoothstep(-z,.008,.060),back=T.MathUtils.smoothstep(z,.012,.065);const center=bell(x,0,.086)*T.MathUtils.smoothstep(y,.895,.947)*(1-T.MathUtils.smoothstep(y,1.10,1.17));const a=center*(f*.76+back*.63);if(a>.001){vec.fromBufferAttribute(nn,j);vec.x*=1-a;vec.y*=1-a;vec.z=vec.z*(1-a)+(f>back?-1:1)*a;vec.normalize();nn.setXYZ(j,vec.x,vec.y,vec.z);}}nn.needsUpdate=true;}
  layerGeo.setAttribute('position',basePos);layerGeo.computeBoundingSphere();
  const shell=new T.SkinnedMesh(layerGeo,sculptMaterial(T,uniforms,layer));shell.name=name;shell.userData.garment=true;shell.frustumCulled=false;shell.castShadow=false;shell.receiveShadow=true;
  shell.bind(model.skeleton,model.bindMatrix);bean.add(shell);garmentShells.push(shell);return shell;
 }
 makeWardrobeShell(1,'Separately bound denim shorts and jeans',y=>y>.045&&y<1.225);
 makeWardrobeShell(2,'Separately bound striped bandeau and red shirt',y=>y>1.485&&y<1.905);
 makeWardrobeShell(3,'Separately bound open navy jacket',y=>y>1.185&&y<1.93);
 // Contour-cut folded fabric edges. Intersect the actual rest surface at a
 // garment pattern line, interpolate its anatomical weights, and create a
 // separately bound rounded seam strip. This covers jagged fragment-mask hems
 // without inflating or painting the skin underneath.
 const edgeTrim232=[];
 function seamLine232(y,name,material,width=.008,outer=.022){
  const src=model.geometry,old=src.attributes.wardrobeRestPosition227,pos=src.attributes.position,n=src.attributes.normal,si=src.attributes.skinIndex,sw=src.attributes.skinWeight,arm=src.attributes.armWeight232,ix=src.index.array,points=new Map();
  for(let k=0;k<ix.length;k+=3)for(let edge=0;edge<3;edge++){
   const a=ix[k+edge],b=ix[k+(edge+1)%3],ya=old.getY(a),yb=old.getY(b);if((ya-y)*(yb-y)>0||Math.abs(ya-yb)<1e-7||Math.max(arm.getX(a),arm.getX(b))>.35)continue;
   const t=(y-ya)/(yb-ya);if(t<0||t>1)continue;
   const q=new T.Vector3().fromBufferAttribute(pos,a).lerp(new T.Vector3().fromBufferAttribute(pos,b),t),normal=new T.Vector3().fromBufferAttribute(n,a).lerp(new T.Vector3().fromBufferAttribute(n,b),t).normalize();
   const key=q.toArray().map(v=>Math.round(v*10000)).join(',');if(points.has(key))continue;
   const ww=new Map();for(let j=0;j<4;j++){const ba=si.array[a*4+j],bb=si.array[b*4+j];ww.set(ba,(ww.get(ba)||0)+sw.array[a*4+j]*(1-t));ww.set(bb,(ww.get(bb)||0)+sw.array[b*4+j]*t);}
   const best=[...ww].sort((a,b)=>b[1]-a[1]).slice(0,4);while(best.length<4)best.push([0,0]);const sum=best.reduce((v,p)=>v+p[1],0)||1;
   points.set(key,{q,normal,j:best.map(p=>p[0]),w:best.map(p=>p[1]/sum)});
  }
  const ring=[...points.values()].sort((a,b)=>Math.atan2(a.q.x,a.q.z)-Math.atan2(b.q.x,b.q.z));if(ring.length<12)return null;
  const vertices=[],indices=[],weights=[],faces=[],count=ring.length;
  for(let r=0;r<4;r++)for(const o of ring){const h=(r-1.5)*width*.56,amount=outer+(r===1||r===2?.002:0);const v=o.q.clone().addScaledVector(o.normal,amount);v.y+=h;vertices.push(...v.toArray());indices.push(...o.j);weights.push(...o.w);}
  for(let r=0;r<3;r++)for(let k=0;k<count;k++){const a=r*count+k,b=r*count+(k+1)%count,c=(r+1)*count+k,d=(r+1)*count+(k+1)%count;faces.push(a,b,c,b,d,c);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));geo.setIndex(faces);geo.computeVertexNormals();geo.computeBoundingSphere();
  const mesh=new T.SkinnedMesh(geo,material);mesh.name=name;mesh.userData.garment=true;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=true;mesh.bind(model.skeleton,model.bindMatrix);bean.add(mesh);edgeTrim232.push(mesh);return mesh;
 }
 const bandHem=new T.MeshStandardMaterial({color:0x9e202b,roughness:.86,side:T.DoubleSide});
 const denimHem=new T.MeshStandardMaterial({color:0x426e91,roughness:.88,side:T.DoubleSide});
 const upperBandeau=seamLine232(1.724,'Sharon folded bandeau upper edge',bandHem,.006,.018),
 lowerBandeau=seamLine232(1.504,'Sharon folded bandeau lower edge',bandHem,.006,.018),
 denimWaist=seamLine232(1.181,'Sharon independently stitched denim waistband',denimHem,.007,.021);


 function sync(value,dt=1/60,state={}){
  outfit(value);
  garmentShells[2].visible=value==='town'||value==='part3-night';for(const trim of [upperBandeau,lowerBandeau])if(trim)trim.visible=value==='roadside'||value==='town';
  for(const s of garmentShells)for(let i=0;i<model.morphTargetInfluences.length;i++)s.morphTargetInfluences[i]=model.morphTargetInfluences[i];
  for(const o of hidden)if(o)o.visible=false;
  bean.updateMatrixWorld(true);inverse.copy(bean.matrixWorld).invert();
  rootPose(0,hips);rootPose(1,body);bones[1].position.y+=.020;
  for(const a of armRig)visualArm(a.side<0?2:5,a);
  for(const l of legRig)visualLeg(l.side<0?8:11,l);
  rig.sync(clamp(dt,0,.04),state);facial.update(clamp(dt,0,.04),state);physics.step(clamp(dt,0,.04),value);model.updateMatrixWorld(true);
 }
 bean.userData.sharonSculpt='annual17-textured-articulated-v232';
 return {mesh:model,bones,rigBones:rig.bones,rig,facial,hairBones:facial.hairSkeleton.bones,garmentShells,edgeTrim232,leatherFlats,sync,setOutfit:outfit,hidden,physics};
}
