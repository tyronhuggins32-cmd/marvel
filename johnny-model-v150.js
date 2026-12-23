import {makeJohnnyGroomInk} from './johnny-groom202.js?v=202';
// Johnny Storm, Annual 17 (pp.19–21) / Annual 18 & 19.
// A fresh original Blender sculpt, remeshed into one continuous body surface,
// with weighted shoulders, elbows, hips and knees. The existing controls and
// animation poses animate real bones; no disconnected limb primitives.
import { JOHNNY_BODY } from './johnny-sculpt-data.js?v=157';
import { JOHNNY_HEAD } from './johnny-head-data.js?v=202';
import {shapeJohnnyWardrobe,createJohnnyTailoring} from './johnny-wardrobe198.js?v=198';
function bytes(s){const b=atob(s);const out=new Uint8Array(b.length);for(let i=0;i<b.length;i++)out[i]=b.charCodeAt(i);return out;}
function geometry(T,data){
 const geo=new T.BufferGeometry(),pos=bytes(data.p),raw=new Int16Array(pos.buffer),p=new Float32Array(raw.length);
 for(let i=0;i<p.length;i++)p[i]=raw[i]/16000;
 geo.setAttribute('position',new T.BufferAttribute(p,3));
 const ix=bytes(data.i);geo.setIndex(new T.BufferAttribute(new Uint16Array(ix.buffer),1));
 geo.setAttribute('color',new T.BufferAttribute(bytes(data.c),3,true));
 const uvRaw=bytes(data.uv),uv16=new Uint16Array(uvRaw.buffer),uv=new Float32Array(uv16.length);for(let i=0;i<uv.length;i++)uv[i]=uv16[i]/65535;geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 if(data.j){const j=bytes(data.j),w=bytes(data.w),jj=new Uint16Array(data.vertices*4),ww=new Float32Array(data.vertices*4);for(let i=0;i<data.vertices;i++){for(let k=0;k<4;k++){jj[i*4+k]=j[i*4+k];ww[i*4+k]=w[i*4+k]/255;}}geo.setAttribute('skinIndex',new T.BufferAttribute(jj,4));geo.setAttribute('skinWeight',new T.BufferAttribute(ww,4));}
 geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();return geo;
}
function attachedMesh(T,parent,geo,mat,name){const m=new T.Mesh(geo,mat);m.name=name;m.userData.annualCharacter=true;m.userData.sculptedSurface=true;m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
function makeFireMap(T){
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#fff5d3';x.fillRect(0,0,128,128);
 // Fine dark red engraved contour hatching, like Byrne's drawn Torch.
 x.strokeStyle='#872f1b';x.lineWidth=2.5;for(let i=-12;i<150;i+=12){x.beginPath();x.moveTo(i,0);x.quadraticCurveTo(i+9,64,i+4,128);x.stroke();}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2.2,1);return tex;
}
export function createJohnnyV150(T,johnny,mat,part,loft){
 const jSuit=new T.MeshStandardMaterial({color:0xffffff,vertexColors:false,roughness:.86,metalness:0});
 // Skin-space costume painting, evaluated per fragment rather than averaging
 // vertex colors across decimated triangles. This yields clean curved seams
 // even when the elbow, shoulders and hips deform under animation.
 jSuit.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 johnnyRestPosition; varying vec3 vJohnnyRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvJohnnyRest=johnnyRestPosition;');
  shader.fragmentShader='varying vec3 vJohnnyRest;\nfloat johnnySeg(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));}\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 rest=vJohnnyRest; float y=rest.y, sx=abs(rest.x);
   if(y>1.573)discard;
   float frontal=smoothstep(-.018,.125,rest.z);
   vec3 ink=vec3(.0020,.007,.020),navy=vec3(.005,.027,.083),blue=vec3(.012,.105,.225),cream=vec3(.91,.94,.90);
   float side=smoothstep(.045,.235,sx),highlight=.15+.69*side+.14*smoothstep(.035,.15,rest.z);
   vec3 cloth=mix(ink,navy,smoothstep(.03,.57,highlight));
   cloth=mix(cloth,blue,smoothstep(.30,.96,highlight)*.82);
   float collarEdge=1.462-.134*frontal+.042*smoothstep(.06,.238,sx)+.025*smoothstep(.165,.211,sx);
   float collar=smoothstep(collarEdge-.002,collarEdge+.002,y)*(1.-smoothstep(.188,.205,sx));
   float belt=smoothstep(.879,.882,y)*(1.-smoothstep(.934,.937,y))*(1.-smoothstep(.185,.205,sx));
   float glove=smoothstep(.205,.241,sx)*(1.-smoothstep(1.020,1.024,y))*smoothstep(.67,.705,y);
   float boot=1.-smoothstep(.330,.334,y);
   float trim=max(max(collar,belt),max(glove,boot));
   vec3 white=mix(vec3(.75,.80,.79),cream,.85+.15*smoothstep(.02,.15,rest.z));
   cloth=mix(cloth,white,clamp(trim,0.,1.));
   // Curved embroidered chest roundel lives on the actual cloth, so it
   // bends with the torso and cannot float or separate during movement.
   vec2 p=vec2(rest.x,y-1.238)/.077;
   float disc=(1.-smoothstep(.88,.93,length(p)))*smoothstep(.095,.116,rest.z);
   float four=min(johnnySeg(p,vec2(.16,.70),vec2(-.46,-.12)),min(johnnySeg(p,vec2(-.46,-.12),vec2(.53,-.12)),johnnySeg(p,vec2(.16,.70),vec2(.16,-.69))));
   vec3 crest=mix(cream,ink,1.-smoothstep(.12,.147,four));
   cloth=mix(cloth,crest,disc);
   // Narrow dark seam on the tailored collar and glove/boot edge; broad
   // blue highlights remain visible like the original inked costume.
   float piping=max(exp(-pow((y-collarEdge)/.0037,2.))*(1.-smoothstep(.192,.211,sx)),max(exp(-pow((y-1.023)/.003,2.))*smoothstep(.21,.24,sx),exp(-pow((y-.333)/.003,2.))));
   cloth*=1.-.14*piping*(1.-disc);
   // Tailor rather than paint: separate sleeve and side panels, sewn
   // seams, restrained woven surface and compression folds. The visible
   // trim pieces also have actual geometric sidewalls.
   float sides=smoothstep(.115,.205,sx)*smoothstep(.96,1.10,y)*(1.-smoothstep(1.43,1.51,y));
   float torsoSeam=exp(-pow((sx-(.157+.027*smoothstep(1.1,1.42,y)))/.0055,2.))*smoothstep(.95,1.07,y)*(1.-smoothstep(1.40,1.48,y));
   float upperSleeve=smoothstep(.205,.24,sx)*smoothstep(1.06,1.18,y);
   float armSeam=exp(-pow((rest.z+.045)/.0065,2.))*upperSleeve*(1.-smoothstep(1.36,1.46,y));
   float trouserSeam=exp(-pow((rest.z+.004)/.005,2.))*smoothstep(.15,.195,sx)*smoothstep(.34,.44,y)*(1.-smoothstep(.84,.92,y));
   float seam=max(torsoSeam,max(armSeam,trouserSeam))*(1.-trim)*(1.-disc);
   cloth=mix(cloth,cloth*vec3(.89,.95,1.03),sides*.80*(1.-trim));
   cloth*=1.-.27*seam;
   float weave=.5+.5*sin(y*810.+rest.x*73.)*sin(rest.x*820.+rest.z*820.);
   float weaveFade=1.-smoothstep(1.3,3.0,fwidth(y*810.)+fwidth((rest.x+rest.z)*820.));
   cloth*=1.-.06*(1.-weave)*weaveFade*(1.-disc);
   float folds=.5+.5*sin(y*89.+rest.z*27.+sx*16.);
   float compression=.12*exp(-pow((y-.98)/.095,2.))*(1.-smoothstep(.19,.24,sx))+.10*exp(-pow((y-1.11)/.10,2.))*smoothstep(.20,.245,sx)+.09*exp(-pow((y-.46)/.10,2.));
   cloth*=1.-compression*(1.-folds)*(1.-disc);
   diffuseColor.rgb*=cloth;
   `);
 };
 jSuit.customProgramCacheKey=()=>'johnny-tailored-textile-uniform-198';
 const jWhite=new T.MeshStandardMaterial({color:0xf6f1e5,roughness:.71});
 const jSkin=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.78});
 jSkin.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 johnnyFaceRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njohnnyFaceRest=position;');
  s.fragmentShader='varying vec3 johnnyFaceRest;\nfloat jfBell(float x,float mu,float w){float t=(x-mu)/w;return exp(-t*t);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 q=johnnyFaceRest;float x=abs(q.x),f=smoothstep(.031,.079,q.z);
   // Original panel-style ink: shaped eyebrows, clean eyelids, restrained
   // nostril and lip lines follow the new sculpt rather than floating shapes.
   float u=clamp((x-.018)/.057,0.,1.);
   float browY=.041+.017*sin(u*2.38)-.002*u+.002*sign(q.x);
   float browWidth=mix(.0055,.0014,u);
   float brow=(1.-smoothstep(browWidth*.55,browWidth*1.10,abs(q.y-browY)))*smoothstep(.014,.020,x)*(1.-smoothstep(.068,.078,x))*f;
   float mouthY=-.078+.003*pow(clamp(x/.039,0.,1.),1.5)+.0013*clamp(q.x/.039,-1.,1.);
   float lip=jfBell(q.y,mouthY,.007)*jfBell(q.x,0.,.036)*f;
   float seam=jfBell(q.y,mouthY,.00165)*(1.-smoothstep(.031,.039,x))*f;
   float corner=jfBell(x,.036,.0037)*jfBell(q.y,mouthY,.0045)*f;
   float nostril=jfBell(x,.0165,.004)*jfBell(q.y,-.044,.0026)*f;
   float lowerLip=jfBell(q.y,-.090,.0019)*jfBell(q.x,0.,.026)*f;
   float underEye=jfBell(q.y,.006+.002*sign(q.x),.002)*jfBell(x,.048,.014)*f;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.16,.095),lip*.11);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.054,.017),brow*.95);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.10,.061),max(lowerLip*.23,underEye*.16));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.065,.022,.016),max(seam*.79,max(nostril*.53,corner*.57)));
   `);
 };jSkin.customProgramCacheKey=()=>'johnny-panel-portrait-201';
 const jHair=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.91,side:T.DoubleSide,map:makeJohnnyGroomInk(T)});
 jHair.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 johnnyGroomRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njohnnyGroomRest=position;');
  s.fragmentShader='varying vec3 johnnyGroomRest;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 q=johnnyGroomRest;float az=atan(q.x,q.z+.010),theta=acos(clamp((q.y-.023)/.160,-1.,1.)),u=az*14.+theta*13.+4.5*sin(theta*2.35+az*.85);
   float strand=.5+.5*cos(u),fine=.5+.5*sin(u*3.0+sin(az*7.)*1.3);
   float groove=smoothstep(.83,.98,1.-strand)*(.60+.40*fine);
   diffuseColor.rgb*=1.-.11*groove;
   `);
 };jHair.customProgramCacheKey=()=>'johnny-hand-inked-wave-groom-202';
 const jFlame=new T.MeshStandardMaterial({color:0xcf2815,emissive:0xa12909,emissiveIntensity:.58,roughness:.78,map:makeFireMap(T)});
 // This is the skin skeleton, matching the game's existing pose handles.
 const root=new T.Bone();root.name='Johnny pelvis/spine';johnny.add(root);
 const jArms=[],jLegs=[],bones=[root];
 for(const s of [-1,1]){
  const a=new T.Bone();a.name=s<0?'left shoulder':'right shoulder';a.position.set(s*.222,1.414,0);root.add(a);bones.push(a);
  const elbow=new T.Bone();elbow.name=s<0?'left elbow':'right elbow';elbow.position.set(s*.031,-.304,0);a.add(elbow);bones.push(elbow);jArms.push({a,elbow});
 }
 for(const s of [-1,1]){
  const l=new T.Bone();l.name=s<0?'left hip':'right hip';l.position.set(s*.103,.885,0);root.add(l);bones.push(l);
  const k=new T.Bone();k.name=s<0?'left knee':'right knee';k.position.set(0,-.440,0);l.add(k);bones.push(k);jLegs.push({l,k});
 }
 // Additional spine and ankle joints preserve the sculpt while allowing
 // counter-rotation, breathing, heel strike and toe-off.
 const spine=new T.Bone();spine.name='Johnny chest';spine.position.set(0,.985,0);root.add(spine);bones.push(spine);
 for(const {a} of jArms){root.remove(a);spine.add(a);a.position.y-=spine.position.y;}
 for(let i=0;i<2;i++){const {k}=jLegs[i],f=new T.Bone();f.name=i?'right ankle':'left ankle';f.position.set(0,-.380,0);k.add(f);bones.push(f);jLegs[i].f=f;}
 const bodyGeo=geometry(T,JOHNNY_BODY);
 const pos=bodyGeo.attributes.position,ji=bodyGeo.attributes.skinIndex,ww=bodyGeo.attributes.skinWeight;
 function transfer(i,from,to,amount){const ids=[],weights=[];for(let j=0;j<4;j++){ids.push(ji.array[i*4+j]);weights.push(ww.array[i*4+j]);}let source=ids.indexOf(from);if(source<0||amount<=0)return;let moved=weights[source]*amount;if(moved<.001)return;weights[source]-=moved;ids.push(to);weights.push(moved);const pairs=ids.map((id,k)=>[id,weights[k]]).sort((a,b)=>b[1]-a[1]).slice(0,4),sum=pairs.reduce((a,b)=>a+b[1],0);for(let j=0;j<4;j++){ji.array[i*4+j]=pairs[j][0];ww.array[i*4+j]=pairs[j][1]/sum;}}
 for(let i=0;i<pos.count;i++){const y=pos.getY(i),x=pos.getX(i);transfer(i,0,9,T.MathUtils.smoothstep(y,1.00,1.36));if(y<.19)transfer(i,x<0?6:8,x<0?10:11,1-T.MathUtils.smoothstep(y,.055,.18));}

 const body=new T.SkinnedMesh(bodyGeo,jSuit);body.name='Johnny continuous skinned costume mesh';body.userData.annualCharacter=true;body.userData.sculptedSurface=true;body.userData.skinnedAsset=true;body.castShadow=body.receiveShadow=true;body.frustumCulled=false;johnny.add(body);
 johnny.updateMatrixWorld(true);body.bind(new T.Skeleton(bones));body.normalizeSkinWeights();
 // Separate fitted garment shell shares the anatomical skeleton, not its vertices.
 const garmentGeo=bodyGeo.clone();
 shapeJohnnyWardrobe(T,garmentGeo);
 const garment=new T.SkinnedMesh(garmentGeo,jSuit);garment.name='Johnny independently tailored uniform shell';garment.userData.annualCharacter=true;garment.userData.sculptedSurface=true;garment.userData.skinnedAsset=true;garment.userData.garment=true;garment.frustumCulled=false;garment.castShadow=garment.receiveShadow=true;johnny.add(garment);johnny.updateMatrixWorld(true);garment.bind(body.skeleton,body.bindMatrix);garment.normalizeSkinWeights();
 // Only the actual anatomical neck is exposed in the human form. The
 // hidden body underneath remains authoritative for garment collision.
 const neck=new T.MeshStandardMaterial({color:0xeebf9d,roughness:.79});
 neck.onBeforeCompile=s=>{
  s.vertexShader='varying float johnnyNeckY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njohnnyNeckY=position.y;');
  s.fragmentShader='varying float johnnyNeckY;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(johnnyNeckY<1.569)discard;');
 };neck.customProgramCacheKey=()=>'johnny-neck-only-197';
 body.material=neck;body.visible=true;body.castShadow=false;
 const tailoring=createJohnnyTailoring(T,garment);
 const jParts=[{mesh:garment,m:jSuit}],jHuman=[],jHairRig=[];
 const jHead=new T.Group();jHead.name='Johnny head joint';jHead.position.set(0,1.727-spine.position.y,.004);spine.add(jHead);
 const faceGeo=geometry(T,JOHNNY_HEAD.face),hairGeo=geometry(T,JOHNNY_HEAD.hair),eyesGeo=geometry(T,JOHNNY_HEAD.eyes);
 // Small anatomical expression morphs are evaluated in the vertex shader.
 // The original sculpt and paint stay intact; no replacement floating eyes.
 const fp=faceGeo.attributes.position,smile=new Float32Array(fp.count*3),focus=new Float32Array(fp.count*3),breath=new Float32Array(fp.count*3);
 const bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2));
 for(let i=0;i<fp.count;i++){const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i),front=T.MathUtils.smoothstep(z,.02,.105);
  const mouth=bell(y,-.075,.025)*bell(x,0,.049)*front,corner=bell(Math.abs(x),.032,.019)*mouth;
  smile[i*3]=Math.sign(x)*corner*.0038;smile[i*3+1]=corner*.0055;smile[i*3+2]=mouth*.0015;
  focus[i*3+1]=-.0045*bell(y,.043,.018)*bell(Math.abs(x),.030,.027)*front;focus[i*3+2]=.002*bell(y,.035,.019)*bell(Math.abs(x),.04,.04)*front;
  breath[i*3+1]=-.004*bell(y,-.096,.033)*bell(x,0,.045)*front;breath[i*3+2]=mouth*.0018;
 }
 faceGeo.morphAttributes.position=[new T.BufferAttribute(smile,3),new T.BufferAttribute(focus,3),new T.BufferAttribute(breath,3)];faceGeo.morphTargetsRelative=true;
 const humanFace=attachedMesh(T,jHead,faceGeo,jSkin,'sculpted face and ears');const hair=attachedMesh(T,jHead,hairGeo,jHair,'swept golden scalp sculpt');const eye=attachedMesh(T,jHead,eyesGeo,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.48,side:T.DoubleSide}),'surface-fitted blue irises and eyes');eye.castShadow=false;
 jHuman.push(humanFace,hair,eye,body,...tailoring.pieces);
 const eyeCenter=eyesGeo.boundingBox.getCenter(new T.Vector3()).y;let blinkClock=0,blinkAt=2.9,smileAmount=0,focusAmount=0,breathAmount=0;
 function updateExpression(dt,active=true,state={}){
  blinkClock+=dt;while(blinkClock>blinkAt+.13){blinkClock-=blinkAt+.13;blinkAt=2.9+1.6*(.5+.5*Math.sin(blinkAt*12.9+8));}
  const blink=active?Math.max(0,1-Math.abs(blinkClock-blinkAt)/.12):0;
  const exertion=Math.max(0,Math.min(1,state.exertion||0)),interest=Math.max(0,Math.min(1,state.interest||0));
  smileAmount=T.MathUtils.damp(smileAmount,active&&!exertion?.23+.23*interest:.035,4,dt);
  focusAmount=T.MathUtils.damp(focusAmount,active?exertion*.7+interest*.23:0,5,dt);
  breathAmount=T.MathUtils.damp(breathAmount,active?(.15+exertion*.75)*(.55+.45*Math.sin((state.time||0)*4.4)):0,8,dt);
  if(humanFace.morphTargetInfluences){humanFace.morphTargetInfluences[0]=smileAmount;humanFace.morphTargetInfluences[1]=focusAmount;humanFace.morphTargetInfluences[2]=breathAmount;}
  eye.scale.y=Math.max(.12,1-blink*.88-focusAmount*.10);eye.position.y=(1-eye.scale.y)*eyeCenter;
 }
 // The fire form uses the *same sculpt* for a consistent identity and silhouette.
 // Do not hide the head joint or depend on billboard particles to replace it.
 const jBurningHead=new T.Group();jBurningHead.name='Johnny sculpted flame head';jBurningHead.visible=false;jHead.add(jBurningHead);
 const faceFlame=new T.MeshStandardMaterial({color:0xc92c1b,emissive:0x9d200b,emissiveIntensity:.55,roughness:.65,map:jFlame.map});
 const burningFace=attachedMesh(T,jBurningHead,faceGeo,faceFlame,'same sculpt, flame material');burningFace.userData.flameVisual=true;
 const burningEyes=attachedMesh(T,jBurningHead,eyesGeo,new T.MeshBasicMaterial({color:0xffe85b,side:T.DoubleSide}),'gold flame eyes');burningEyes.userData.flameVisual=true;burningEyes.castShadow=false;
 const tongues=[],orange=new T.MeshBasicMaterial({color:0xff8f15,side:T.DoubleSide}),yellow=new T.MeshBasicMaterial({color:0xffe85b,side:T.DoubleSide});
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,w=.074+.014*Math.sin(i),height=.15+.047*(i%3);
  const g=new T.Group();g.position.set(Math.sin(a)*.067,.078,Math.cos(a)*.069);g.rotation.y=a;jBurningHead.add(g);
  for(const [size,m,d] of [[1,orange,0],[.68,yellow,.002]]){
   const shape=new T.Shape();shape.moveTo(-w*size,0);shape.bezierCurveTo(-w*.84*size,height*.31,-w*.32*size,height*.38,-w*.30*size,height*.65);shape.bezierCurveTo(w*.03*size,height*.86,w*.40*size,height*.78,w*.20*size,height);shape.bezierCurveTo(w*.76*size,height*.75,w*.84*size,height*.46,w*.38*size,height*.22);shape.quadraticCurveTo(w*.82*size,height*.07,w*.5*size,0);shape.closePath();const mesh=attachedMesh(T,g,new T.ShapeGeometry(shape,12),m,'gold flame lick');mesh.position.z=d;mesh.userData.flameVisual=true;mesh.castShadow=false;
  }
  tongues.push({g,a,phase:i*1.5});
 }
 const hairRest=hairGeo.attributes.position.array.slice();let lagX=0,lagZ=0,vx=0,vz=0,previousYaw=johnny.rotation.y,previousPitch=johnny.rotation.x,previousPos=johnny.position.clone(),previousSpeed=0;
 function updateHairMotion(dt,on,flight=false){
  dt=Math.min(.04,Math.max(.001,dt));const delta=Math.atan2(Math.sin(johnny.rotation.y-previousYaw),Math.cos(johnny.rotation.y-previousYaw))/dt,pitchSpeed=(johnny.rotation.x-previousPitch)/dt,speed=johnny.position.distanceTo(previousPos)/dt;
  previousYaw=johnny.rotation.y;previousPitch=johnny.rotation.x;previousPos.copy(johnny.position);
  const accel=Math.max(-25,Math.min(25,(speed-previousSpeed)/dt));previousSpeed=speed;
  const tx=on?0:T.MathUtils.clamp(-delta*.0028,-.013,.013),tz=on?0:T.MathUtils.clamp(-pitchSpeed*.0024-accel*.00016-(flight?.006:0),-.014,.012);
  vx+=(tx-lagX)*dt*90;vz+=(tz-lagZ)*dt*85;vx*=Math.exp(-dt*10);vz*=Math.exp(-dt*10);lagX+=vx*dt;lagZ+=vz*dt;
  const attr=hairGeo.attributes.position;for(let i=0;i<attr.count;i++){const x=hairRest[i*3],y=hairRest[i*3+1],z=hairRest[i*3+2],pin=T.MathUtils.smoothstep(y,.035,.18)**1.45;attr.setXYZ(i,x+pin*lagX,y+pin*Math.abs(lagZ)*.08,z+pin*lagZ);}attr.needsUpdate=true;
 }
 function updateBurningHead(time,flight=false){for(const q of tongues){const t=time*8+q.phase;q.g.rotation.x=(flight?-.4:-.12)+.13*Math.sin(t);q.g.rotation.z=.09*Math.cos(t*.83);q.g.scale.y=1+.12*Math.sin(t);}}
 johnny.userData.modelVersion='2.02 hand-inked era-correct golden hair, 2.01 portrait, tailored uniform';johnny.userData.comicReference='Annual 17 pages 19, 21, 22, 27, 37; Annual 19 page 11 rear hairstyle; Annual 18 classic uniform';
 return {jSuit,jWhite,jSkin,jHair,jFlame,jParts,jHuman,jArms,jLegs,jHairRig,jHead,jBurningHead,updateBurningHead,updateHairMotion,updateExpression,root,spine,body,tailoring};
}
export function setJohnnyFlameForm(model,on,flameMaterial){
 for(const o of model.jParts)o.mesh.material=on?flameMaterial:o.m;
 for(const o of model.jHuman)o.visible=!on;
 model.jBurningHead.visible=!!on;
}
