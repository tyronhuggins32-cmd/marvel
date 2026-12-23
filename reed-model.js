// Original Annual 17 Reed Richards reference reconstruction (pp.21,22,35,38).
// Remeshed Blender anatomy with bone-heat weights, a continuous fitted skin,
// layered sculpted face and swept short curls with silver temples. No original
// comic art is shipped. This model conforms to the game's existing pose API.
import {REED_SCULPT} from './reed-sculpt-data.js?v=188';
function bytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
function geometry(T,data){
 const geo=new T.BufferGeometry(),raw=new Int16Array(bytes(data.p).buffer),p=Float32Array.from(raw,n=>n/10000);
 geo.setAttribute('position',new T.BufferAttribute(p,3));
 geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(data.i).buffer),1));
 if(data.c)geo.setAttribute('color',new T.BufferAttribute(bytes(data.c),3,true));
 if(data.j){const ids=Uint16Array.from(bytes(data.j)),weights=Float32Array.from(bytes(data.w),n=>n/255);geo.setAttribute('skinIndex',new T.BufferAttribute(ids,4));geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4));}
 geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();return geo;
}
function tag(o,name){o.name=name;o.userData.annualCharacter=true;o.userData.sculptedSurface=true;o.castShadow=true;o.receiveShadow=true;return o;}
function mat(T,color,roughness=.78,vertexColors=false){return new T.MeshStandardMaterial({color,roughness,vertexColors});}
function costume(T){
 const m=mat(T,0xffffff,.72);
 // Paint the black/navy ink shadows, white shoulder yoke, white wrist cuffs,
 // boots and belt directly in rest-space. The numeral follows the curved chest
 // when it stretches rather than becoming a floating projected decal.
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 reedRestPosition; varying vec3 reedRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nreedRest=reedRestPosition;');
  s.fragmentShader='varying vec3 reedRest;\nfloat reedSegment(vec2 p,vec2 a,vec2 b){vec2 v=b-a;vec2 p0=p-a;return length(p0-v*clamp(dot(p0,v)/dot(v,v),0.,1.));}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 q=reedRest;float y=q.y,sx=abs(q.x),front=smoothstep(-.025,.130,q.z);
   vec3 ink=vec3(.0025,.011,.026),navy=vec3(.0045,.034,.105),blue=vec3(.009,.125,.29),white=vec3(.90,.93,.90),skin=vec3(.86,.48,.34);
   float rim=smoothstep(.06,.225,sx)*.84+.15*smoothstep(.05,.15,q.z);
   float highlight=.12+.70*smoothstep(.05,.92,rim)+.18*smoothstep(.03,.12,q.z);
   vec3 cloth=mix(ink,navy,smoothstep(0.,.6,highlight));
   cloth=mix(cloth,blue,smoothstep(.38,.96,highlight)*.67);
   float yokeEdge=1.526-.094*front+.055*smoothstep(.13,.255,sx);
   float collar=smoothstep(yokeEdge-.002,yokeEdge+.002,y)*(1.-smoothstep(.235,.255,sx));
   float belt=smoothstep(.978,.982,y)*(1.-smoothstep(1.052,1.056,y))*(1.-smoothstep(.182,.217,sx));
   float glove=smoothstep(.210,.240,sx)*(1.-smoothstep(1.040,1.044,y))*smoothstep(.715,.74,y);
   float boot=1.-smoothstep(.293,.297,y);
   cloth=mix(cloth,white,max(max(collar,belt),max(glove,boot)));
   cloth=mix(cloth,skin,smoothstep(1.626,1.630,y));
   vec2 p=vec2(q.x,y-1.343)/.078;
   float disc=(1.-smoothstep(.95,1.0,length(p)))*smoothstep(.095,.115,q.z);
   float four=min(reedSegment(p,vec2(.15,.70),vec2(-.47,-.12)),min(reedSegment(p,vec2(-.47,-.12),vec2(.55,-.12)),reedSegment(p,vec2(.15,.70),vec2(.15,-.69))));
   vec3 crest=mix(white,vec3(.003,.009,.021),1.-smoothstep(.12,.145,four));
   cloth=mix(cloth,crest,disc);
   diffuseColor.rgb*=cloth;
   `);
 };
 m.customProgramCacheKey=()=>'reed-reference-costume-annual17-188';
 return m;
}
function faceInk(T){
 const m=mat(T,0xffffff,.78,true);
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 reedFaceRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nreedFaceRest=position;');
  s.fragmentShader='varying vec3 reedFaceRest;\nfloat rb(float x,float mu,float w){float t=(x-mu)/w;return exp(-t*t);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 q=reedFaceRest;float x=abs(q.x),f=smoothstep(.034,.083,q.z);
   float browY=.052+.010*rb(x,.044,.022)-.010*rb(x,.074,.012);
   float brow=rb(q.y,browY,.0052)*smoothstep(.016,.024,x)*(1.-smoothstep(.065,.081,x))*f;
   float seam=rb(q.y,-.086-.0025*rb(q.x,0.,.020),.0019)*rb(q.x,0.,.036)*f;
   float endCrease=rb(x,.035,.0036)*rb(q.y,-.084,.006)*f;
   float nostril=rb(x,.017,.0052)*rb(q.y,-.043,.0034)*f;
   float jaw=rb(x,.073,.003)*rb(q.y,-.056,.028)*f*.20;
   vec3 ink=vec3(.035,.013,.008),mouthInk=vec3(.095,.030,.020);
   diffuseColor.rgb=mix(diffuseColor.rgb,ink,clamp(max(brow*.95,max(nostril*.84,jaw)),0.,1.));
   diffuseColor.rgb=mix(diffuseColor.rgb,mouthInk,clamp(max(seam*.84,endCrease*.58),0.,1.));
   `);
 };m.customProgramCacheKey=()=>'reed-angular-face-ink-188';return m;
}
export function createReed188(T,scene){
 const g=new T.Group();g.position.set(-2,0,5);scene.add(g);
 const body=new T.Bone();body.name='Reed spine / pelvis pose';g.add(body);
 const arms=[],legs=[],boneList=[body];
 for(const side of [-1,1]){
  const arm=new T.Bone();arm.name=side<0?'left shoulder':'right shoulder';arm.position.set(side*.237,1.476,0);body.add(arm);arms.push(arm);
  const elbow=new T.Bone();elbow.name=side<0?'left elbow':'right elbow';elbow.position.set(side*.038,-.341,0);arm.add(elbow);arm.userData.elbow=elbow;
  boneList.push(arm,elbow);
 }
 for(const side of [-1,1]){
  const leg=new T.Bone();leg.name=side<0?'left hip':'right hip';leg.position.set(side*.106,.918,0);g.add(leg);legs.push(leg);
  const knee=new T.Bone();knee.name=side<0?'left knee':'right knee';knee.position.y=-.437;leg.add(knee);leg.userData.knee=knee;
  const foot=new T.Bone();foot.name=side<0?'left ankle':'right ankle';foot.position.y=-.433;knee.add(foot);leg.userData.foot=foot;
  boneList.push(leg,knee,foot);
 }
 const baseGeo=geometry(T,REED_SCULPT.body);
 // Stretch the sleeve in its own rest region, rather than scaling a
 // shoulder bone shared with the chest. A relative morph offsets only
 // independently weighted arm vertices; the wrist and hand translate
 // together, while the shoulder and torso retain their original shape.
 const probeMorph=new Float32Array(baseGeo.attributes.position.count*3);
 const bp=baseGeo.attributes.position,bj=baseGeo.attributes.skinIndex,bw=baseGeo.attributes.skinWeight;
 for(let i=0;i<bp.count;i++){
  let influence=0;for(let k=0;k<4;k++){const id=bj.array[i*4+k];if(id===3||id===4)influence+=bw.array[i*4+k];}
  const sleeve=(1-T.MathUtils.smoothstep(bp.getY(i),1.14,1.32))*T.MathUtils.smoothstep(influence,.97,.999)*T.MathUtils.smoothstep(bp.getX(i),.18,.21);
  probeMorph[i*3+1]=-sleeve;
 }
 baseGeo.morphTargetsRelative=true;baseGeo.morphAttributes.position=[new T.BufferAttribute(probeMorph,3)];
 
 const anatomy=tag(new T.SkinnedMesh(baseGeo,mat(T,0xd8a682)),'Reed connected anatomical collision envelope');
 anatomy.userData.skinnedAsset=true;anatomy.frustumCulled=false;g.add(anatomy);
 g.updateMatrixWorld(true);anatomy.bind(new T.Skeleton(boneList));anatomy.normalizeSkinWeights();
 const clothGeo=baseGeo.clone(),cp=clothGeo.attributes.position,cn=clothGeo.attributes.normal;
 clothGeo.setAttribute('reedRestPosition',new T.BufferAttribute(cp.array.slice(),3));
 for(let i=0;i<cp.count;i++){
  const y=cp.getY(i),gap=.0055*(1-T.MathUtils.smoothstep(y,1.62,1.68));
  cp.setXYZ(i,cp.getX(i)+cn.getX(i)*gap,y+cn.getY(i)*gap,cp.getZ(i)+cn.getZ(i)*gap);
 }
 clothGeo.computeVertexNormals();clothGeo.computeBoundingSphere();
 const uniform=tag(new T.SkinnedMesh(clothGeo,costume(T)),'Reed continuous fitted suit and collar');
 uniform.userData.skinnedAsset=true;uniform.userData.garment=true;uniform.frustumCulled=false;g.add(uniform);
 g.updateMatrixWorld(true);uniform.bind(anatomy.skeleton,anatomy.bindMatrix);uniform.normalizeSkinWeights();anatomy.visible=false;
 const head=new T.Group();head.name='Reed articulated head';head.position.set(0,1.824,.003);body.add(head);
 // Mildly smaller adult head restores the long-legged Byrne silhouette.
 head.scale.setScalar(.94);
 const faceGeo=geometry(T,REED_SCULPT.face),hairGeo=geometry(T,REED_SCULPT.hair),eyeGeo=geometry(T,REED_SCULPT.eyes);
 const face=tag(new T.Mesh(faceGeo,faceInk(T)),'Reed unified mature face and ears');head.add(face);
 const hair=tag(new T.Mesh(hairGeo,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.86,side:T.DoubleSide})),'Reed brushed-back fused chestnut curls and white temples');head.add(hair);
 const eyes=tag(new T.Mesh(eyeGeo,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.54,side:T.DoubleSide})),'Reed surface-fitted grey blue eyes');head.add(eyes);eyes.castShadow=false;
 // Quiet eye blinking is based on actual facial pose, not an extra cartoon layer.
 const eyeCenter=eyeGeo.boundingBox.getCenter(new T.Vector3()).y;let blinkClock=0;
 let probe=null;
 function applyProbe(){
  if(!probe)return;
  const {target,weight}=probe,w=T.MathUtils.clamp(weight,0,1),arm=arms[1],elbow=arm.userData.elbow;
  if(w<=.0001){uniform.morphTargetInfluences[0]=anatomy.morphTargetInfluences[0]=0;return;}
  body.updateWorldMatrix(true,false);const delta=body.worldToLocal(target.clone()).sub(arm.position),dist=delta.length();if(dist<.001)return;
  const axis=new T.Vector3(0,-1,0),turn=new T.Quaternion().setFromUnitVectors(axis,delta.normalize());
  const extension=T.MathUtils.clamp(dist-.75,0,6.3);
  arm.quaternion.slerp(turn,w);elbow.quaternion.slerp(new T.Quaternion(),w);
  uniform.morphTargetInfluences[0]=anatomy.morphTargetInfluences[0]=extension*w;
 }
 const actor={g,name:'REED',b:uniform,elastic:[],phase:0,stretch:0,stretchV:0,walkRig:{arms,legs,body,head,phase:0,last:null},reedModel:{anatomy,uniform,face,hair,eyes,boneList},
  updateModel(dt){blinkClock=(blinkClock+dt)%4.6;const blink=Math.max(0,1-Math.abs(blinkClock-3.9)/.11);eyes.scale.y=Math.max(.10,1-blink*.88);eyes.position.y=(1-eyes.scale.y)*eyeCenter;applyProbe();},
  setProbeTarget(target,weight=1){probe={target:target.clone(),weight};applyProbe();},
  clearProbeTarget(){probe=null;uniform.morphTargetInfluences[0]=anatomy.morphTargetInfluences[0]=0;},
 };
 g.userData.modelVersion='1.88 connected reference-led Reed Richards sculpt';
 g.userData.comicReference='Fantastic Four Annual 17 pages 21, 22, 35, 38';
 return actor;
}
