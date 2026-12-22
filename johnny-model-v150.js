// Johnny Storm, Annual 17 (pp.19–21) / Annual 18 & 19.
// A fresh original Blender sculpt, remeshed into one continuous body surface,
// with weighted shoulders, elbows, hips and knees. The existing controls and
// animation poses animate real bones; no disconnected limb primitives.
import { JOHNNY_BODY } from './johnny-sculpt-data.js?v=157';
import { JOHNNY_HEAD } from './johnny-head-data.js?v=157';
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
function makeBadge(T,johnny){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.clearRect(0,0,256,256);x.fillStyle='#fffff0';x.beginPath();x.arc(128,128,120,0,Math.PI*2);x.fill();x.fillStyle='#101e31';x.textAlign='center';x.textBaseline='middle';x.font='900 186px Arial';x.fillText('4',128,134);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const geo=new T.PlaneGeometry(.161,.161,24,24),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),wy=b+1.29;const rad=.138+.009*Math.exp(-Math.pow((wy-1.34)/.11,2));let z=rad*Math.sqrt(Math.max(.4,1-Math.pow(a/.198,2)))+.018*Math.exp(-Math.pow((Math.abs(a)-.107)/.081,2))*Math.exp(-Math.pow((wy-1.34)/.102,2))+.010;p.setXYZ(i,a,wy,z);}
 geo.computeVertexNormals();const badge=attachedMesh(T,johnny,geo,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),'curved period Fantastic Four chest badge');badge.castShadow=false;return badge;
}
export function createJohnnyV150(T,johnny,mat,part,loft){
 const jSuit=new T.MeshStandardMaterial({color:0xffffff,vertexColors:false,roughness:.68,metalness:.02});
 // Skin-space costume painting, evaluated per fragment rather than averaging
 // vertex colors across decimated triangles. This yields clean curved seams
 // even when the elbow, shoulders and hips deform under animation.
 jSuit.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vJohnnyRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvJohnnyRest=position;');
  shader.fragmentShader='varying vec3 vJohnnyRest;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 rest=vJohnnyRest; float y=rest.y, sx=abs(rest.x);
   float frontal=smoothstep(-.025,.12,rest.z);
   vec3 navy=vec3(.006,.016,.036),blue=vec3(.013,.104,.256),cream=vec3(.87,.89,.83),skin=vec3(.83,.47,.32);
   float light=.18+.59*smoothstep(.04,.23,sx)+.13*smoothstep(.05,.15,rest.z);
   vec3 cloth=mix(navy,blue,clamp(light,0.,1.));
   float collarEdge=1.450-.082*frontal+.020*smoothstep(.15,.235,sx);
   float collar=smoothstep(collarEdge-.002,collarEdge+.002,y)*(1.-smoothstep(.222,.251,sx));
   float belt=smoothstep(.870,.874,y)*(1.-smoothstep(.942,.946,y))*(1.-smoothstep(.185,.211,sx));
   float glove=smoothstep(.207,.24,sx)*(1.-smoothstep(1.020,1.024,y))*smoothstep(.67,.71,y);
   float boot=(1.-smoothstep(.330,.334,y));
   cloth=mix(cloth,cream,clamp(max(max(collar,belt),max(glove,boot)),0.,1.));
   cloth=mix(cloth,skin,smoothstep(1.612,1.616,y));
   diffuseColor.rgb*=cloth;
   `);
 };
 jSuit.customProgramCacheKey=()=>'johnny-continuous-costume-v157';
 const jWhite=new T.MeshStandardMaterial({color:0xf6f1e5,roughness:.71});
 const jSkin=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.78});
 const jHair=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.77,side:T.DoubleSide});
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
 const garmentGeo=bodyGeo.clone(),gp=garmentGeo.attributes.position,gn=garmentGeo.attributes.normal;
 for(let i=0;i<gp.count;i++){const y=gp.getY(i),gap=.009*(1-T.MathUtils.smoothstep(y,1.57,1.615));gp.setXYZ(i,gp.getX(i)+gn.getX(i)*gap,y+gn.getY(i)*gap,gp.getZ(i)+gn.getZ(i)*gap);}
 gp.needsUpdate=true;garmentGeo.computeVertexNormals();garmentGeo.computeBoundingSphere();
 const garment=new T.SkinnedMesh(garmentGeo,jSuit);garment.name='Independent fitted uniform shell';garment.userData.annualCharacter=true;garment.userData.sculptedSurface=true;garment.userData.skinnedAsset=true;garment.userData.garment=true;garment.frustumCulled=false;garment.castShadow=garment.receiveShadow=true;johnny.add(garment);johnny.updateMatrixWorld(true);garment.bind(body.skeleton,body.bindMatrix);garment.normalizeSkinWeights();
 body.material=new T.MeshStandardMaterial({color:0xb97c60,roughness:.8});body.visible=false;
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
 // Annual 19 p11 shows a flatter, combed-back nape and a broad blond
 // wave, not separate spiky tubes. Soften the sculpt's darkest groove colors
 // and trim only the very top of the crest while keeping the original scalp.
 const hp=hairGeo.attributes.position,hc=hairGeo.attributes.color,softColors=new Float32Array(hp.count*3);
 for(let i=0;i<hp.count;i++){const y=hp.getY(i),top=T.MathUtils.smoothstep(y,.06,.18),weight=.28;const gold=[.76+.17*top,.44+.19*top,.082+.078*top];softColors[i*3]=T.MathUtils.lerp(hc.getX(i),gold[0],weight);softColors[i*3+1]=T.MathUtils.lerp(hc.getY(i),gold[1],weight);softColors[i*3+2]=T.MathUtils.lerp(hc.getZ(i),gold[2],weight);hp.setY(i,y-.004*T.MathUtils.smoothstep(y,.155,.195));}
 hairGeo.setAttribute('color',new T.BufferAttribute(softColors,3));hp.needsUpdate=true;hairGeo.computeVertexNormals();hairGeo.computeBoundingSphere();
 const humanFace=attachedMesh(T,jHead,faceGeo,jSkin,'sculpted face and ears');const hair=attachedMesh(T,jHead,hairGeo,jHair,'swept golden scalp sculpt');const eye=attachedMesh(T,jHead,eyesGeo,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.48,side:T.DoubleSide}),'surface-fitted blue irises and eyes');eye.castShadow=false;
 const badge=makeBadge(T,johnny);johnny.updateMatrixWorld(true);spine.attach(badge);jHuman.push(humanFace,hair,eye,badge);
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
 johnny.userData.modelVersion='1.61 articulated comic sculpt with facial and groom motion';johnny.userData.comicReference='Annual 17 pages 19–21; Annual 19 pages 11 and 22';
 return {jSuit,jWhite,jSkin,jHair,jFlame,jParts,jHuman,jArms,jLegs,jHairRig,jHead,jBurningHead,updateBurningHead,updateHairMotion,updateExpression,root,spine,body};
}
export function setJohnnyFlameForm(model,on,flameMaterial){
 for(const o of model.jParts)o.mesh.material=on?flameMaterial:o.m;
 for(const o of model.jHuman)o.visible=!on;
 model.jBurningHead.visible=!!on;
}
