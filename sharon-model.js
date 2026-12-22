// Sharon Selleck: original skinned anatomical asset, Annual 17 pp.2–4,8,12–13.
// The story's existing physical movement and contact pose solve remain authoritative.
import {SHARON_SCULPT} from './sharon-sculpt-data.js?v=163';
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
  s.vertexShader='varying vec3 restSharon; varying float restArmWeight;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
restSharon=position;
vec4 armBones=step(vec4(1.5),skinIndex)*(vec4(1.)-step(vec4(7.5),skinIndex));restArmWeight=dot(armBones,skinWeight);`);
  s.fragmentShader='varying vec3 restSharon; varying float restArmWeight; uniform float outfit;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=restSharon;float x=abs(p.x),y=p.y,z=p.z;
   vec3 skin=${color(0xe9b48e)},denim=${color(0x69a7ca)},darkerDenim=${color(0x376991)},navy=${color(0x193b62)},red=${color(0xb92232)},cream=${color(0xf8eee1)},shoe=${color(0xb22432)};
   float front=1.-smoothstep(-.11,.02,z),side=smoothstep(.108,.205,x);
   float longJeans=step(1.5,outfit),coat=step(.5,outfit)*(1.-step(1.5,outfit))+step(2.5,outfit);
   float fade=.004;
   float arm=smoothstep(.12,.72,restArmWeight);
   float legBottom=mix(.805+.006*sin(x*73.)+.004*sin(z*71.),.077,longJeans);
   float jeans=smoothstep(legBottom-fade,legBottom+fade,y)*(1.-smoothstep(1.151,1.158,y))*(1.-arm);
   float clothGrain=sin(p.x*760.+p.y*530.)*sin(p.z*640.-p.y*490.)*.027;
   float denimSide=smoothstep(.105,.165,x)*(1.-front*.22);
   vec3 jeanColor=mix(denim,darkerDenim,denimSide*.37+.14)+clothGrain;
   float topBand=smoothstep(1.144,1.151,y)*(1.-smoothstep(1.16,1.166,y));
   float waist=smoothstep(1.112,1.117,y)*(1.-smoothstep(1.151,1.156,y));
   float seam=(1.-smoothstep(.003,.008,abs(x-.200)))*smoothstep(.79,1.02,y);
   float fly=(1.-smoothstep(.0025,.0065,x))*front*smoothstep(.954,1.01,y)*(1.-smoothstep(1.12,1.14,y));
   float pocket=(1.-smoothstep(.003,.008,abs(y-(1.085-(x-.13)*.38))))*smoothstep(.07,.10,x)*(1.-smoothstep(.15,.19,x))*front;
   float cuff=(1.-smoothstep(.004,.010,abs(y-legBottom-.012)))*(1.-longJeans);
   jeanColor=mix(jeanColor,darkerDenim,clamp(.52*waist+.59*seam+.68*fly+.70*pocket,0.,.75));
   jeanColor=mix(jeanColor,cream,.52*cuff);
   vec3 col=mix(skin,jeanColor,max(jeans,topBand*.75*(1.-arm)));
   float bandeau=smoothstep(1.534,1.540,y)*(1.-smoothstep(1.723,1.731,y))*(1.-arm)*(1.-longJeans);
   float stripe=smoothstep(.46,.52,fract((y+z*.035+x*.025)*22.));
   vec3 striped=mix(red,cream,stripe);
   float bandEdge=max(1.-smoothstep(.002,.007,abs(y-1.542)),1.-smoothstep(.002,.007,abs(y-1.723)));
   col=mix(col,mix(striped,red,bandEdge*.65),bandeau);
   float tiedOpen=smoothstep(.012,.072,x)+1.-front;
   float tied=(smoothstep(1.545+.055*smoothstep(.02,.15,x),1.555+.055*smoothstep(.02,.15,x),y)*(1.-smoothstep(1.830,1.862,y))*clamp(tiedOpen,0.,1.)+arm*smoothstep(1.60,1.65,y))*longJeans;
   float fold=sin(y*79.+x*45.+z*38.)*.04+clothGrain;
   col=mix(col,red*(.93+fold),clamp(tied,0.,1.));
   float collarOpening=mix(.082,.025,smoothstep(1.37,1.49,y))+.08*smoothstep(1.68,1.85,y);
   float openFront=1.-front*(1.-smoothstep(collarOpening-.007,collarOpening+.007,x));
   float jacket=(smoothstep(1.255,1.29,y)*(1.-smoothstep(1.86,1.887,y))*openFront*(1.-arm)+arm*smoothstep(1.213,1.242,y))*coat;
   float lapel=(1.-smoothstep(.004,.018,abs(x-collarOpening-.009)))*front;
   float rippled=sin(y*55.+x*32.)*.025+clothGrain;
   col=mix(col,navy*(.91+rippled+.34*lapel+.20*side),clamp(jacket,0.,1.));
   float flatMask=(1.-smoothstep(.060,.110+z*.12,y));
   col=mix(col,shoe,flatMask);
   col=mix(col,${color(0x472329)},1.-smoothstep(.020,.027,y));
   diffuseColor.rgb*=col;
  `);
 };
 m.customProgramCacheKey=()=>'sharon-sculpt-clothes-v1';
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
function createFace(T,parent){
 const root=new T.Group();root.rotation.y=Math.PI;root.position.y=-.040;root.scale.setScalar(1.055);parent.add(root);
 const facial=mesh(T,root,geometry(T,SHARON_SCULPT.face),new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.78}),'Sharon original sculpted face');
 const hairGeo=geometry(T,SHARON_SCULPT.hair),ha=hairGeo.attributes.position,hc=hairGeo.attributes.color;
 // Shape the layered '80s silhouette to the reference: lifted, asymmetrical
 // fringe (rather than a blunt helmet), feathered side tips and wavy nape.
 for(let i=0;i<ha.count;i++){
  let x=ha.getX(i),y=ha.getY(i),z=ha.getZ(i);
  const crown=T.MathUtils.smoothstep(y,.10,.215),front=T.MathUtils.smoothstep(z,.035,.11),lower=1-T.MathUtils.smoothstep(y,-.235,-.025),side=T.MathUtils.smoothstep(Math.abs(x),.075,.15);
  const fringe=front*(1-T.MathUtils.smoothstep(y,.12,.17))*T.MathUtils.smoothstep(y,.015,.065);
  const shag=Math.sin(x*73+y*29+z*45),wave=Math.sin(x*35+z*27);
  x*=1-.12*crown;x+=fringe*(.018+.012*wave)+lower*side*Math.sign(x)*(.009+.013*Math.sin(y*43+z*30));
  y+=crown*(.013*Math.sin(x*39+z*48)+.009*Math.sin(x*78-z*28)) + fringe*(.018+.018*shag) + lower*(.016+.023*Math.sin(x*65+z*37));
  z+=lower*.008*Math.sin(y*47+x*53)+fringe*.005*wave;
  ha.setXYZ(i,x,y,z);
  const groove=.92+.08*Math.sin(x*220+y*54+z*89);
  hc.setXYZ(i,Math.min(1,hc.getX(i)*1.07*groove),Math.min(1,hc.getY(i)*.98*groove),hc.getZ(i)*.70*groove);
 }
 ha.needsUpdate=true;hc.needsUpdate=true;hairGeo.computeVertexNormals();hairGeo.computeBoundingSphere();
 const hair=mesh(T,root,hairGeo,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.76}),'Sharon unified feathered blond groom');
 const eyes=mesh(T,root,geometry(T,SHARON_SCULPT.eyes),new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.49,side:T.DoubleSide}),'Anatomically surface-fitted eyes');eyes.castShadow=false;
 const metal=new T.MeshStandardMaterial({color:0xa99370,metalness:.70,roughness:.31});
 const lens=new T.MeshPhysicalMaterial({color:0x9f9b98,roughness:.19,metalness:0,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide});
 function wire(points,r,name){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(T,root,new T.TubeGeometry(path,24,r,8,false),metal,name);}
 for(const s of [-1,1]){
  const rim=mesh(T,root,new T.TorusGeometry(.051,.0023,10,48),metal,'round gold spectacle frame');rim.position.set(s*.055,.021,.113);rim.scale.y=1.04;
  const l=mesh(T,root,new T.SphereGeometry(1,32,16),lens,'lightly smoked clear lens');l.position.copy(rim.position);l.scale.set(.0485,.051,.003);
  l.castShadow=false;wire([[s*.106,.031,.112],[s*.126,.032,.050],[s*.110,.018,-.020]],.0026,'spectacle temple');
 }
 wire([[-.006,.026,.115],[0,.035,.119],[.006,.026,.115]],.0025,'spectacle nose bridge');
 const fp=facial.geometry.attributes.position,breath=new Float32Array(fp.count*3),concern=new Float32Array(fp.count*3);
 for(let i=0;i<fp.count;i++){const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i),front=T.MathUtils.smoothstep(z,.025,.10),mouth=bell(y,-.084,.022)*bell(x,0,.04)*front;breath[i*3+1]=-.0028*mouth;concern[i*3+1]=.004*bell(y,.043,.019)*bell(Math.abs(x),.036,.026)*front;}
 facial.geometry.morphAttributes.position=[new T.BufferAttribute(breath,3),new T.BufferAttribute(concern,3)];facial.geometry.morphTargetsRelative=true;facial.updateMorphTargets();
 const hp=hair.geometry.attributes.position,hairRest=hp.array.slice();const centerY=eyes.geometry.boundingBox.getCenter(new T.Vector3()).y;
 let clock=0;
 return {root,facial,hair,eyes,update(dt,state){
  clock+=dt;const cycle=clock%4.3,blink=Math.max(0,1-Math.abs(cycle-3.91)/.11);eyes.scale.y=Math.max(.09,1-blink*.90);eyes.position.y=(1-eyes.scale.y)*centerY;
  const exertion=clamp(state.exertion||0,0,1);facial.morphTargetInfluences[0]=(.3+exertion*.7)*(.55+.45*Math.sin(clock*(2+exertion*2.8)));
  facial.morphTargetInfluences[1]=clamp(exertion*.22+(state.concern||0),0,1);
  const hx=clamp((state.hairVelX||0)*.19,-.025,.025),hz=clamp((state.hairVelZ||0)*.24,-.035,.035),turn=clamp((state.hairTurn||0)*.12,-.018,.018);
  for(let i=0;i<hp.count;i++){const x=hairRest[i*3],y=hairRest[i*3+1],z=hairRest[i*3+2],fall=1-T.MathUtils.smoothstep(y,-.26,.07),weight=fall*fall;hp.setXYZ(i,x+weight*(hz+turn*Math.sign(x)),y+.0025*weight*Math.sin(clock*4+x*40),z+weight*hx);}
  hp.needsUpdate=true;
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
 function sync(value,dt=1/60,state={}){
  outfit(value);for(const o of hidden)if(o)o.visible=false;
  bean.updateMatrixWorld(true);inverse.copy(bean.matrixWorld).invert();
  rootPose(0,hips);rootPose(1,body);
  for(const a of armRig){const i=a.side<0?2:5;drive(i,a.upper,i+1);drive(i+1,a.lower,i+2);bones[i+2].position.copy(end);bones[i+2].quaternion.copy(bones[i+1].quaternion);}
  for(const l of legRig){const i=l.side<0?8:11;drive(i,l.thigh,i+1);drive(i+1,l.calf,i+2);rootPose(i+2,l.foot);}
  facial.update(clamp(dt,0,.04),state);model.updateMatrixWorld(true);
 }
 bean.userData.sharonSculpt='annual17-continuous-v1';
 return {mesh:model,bones,facial,sync,setOutfit:outfit,hidden};
}
