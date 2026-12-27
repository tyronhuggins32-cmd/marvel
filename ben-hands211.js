import {sampleBenHand273} from './ben-hand-motion273.js?v=273';
import {BEN_HAND_211 as D} from './ben-hand-data211.js?v=211';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
// Fused palm, three modeled fingers and thumb. Bones deform one continuous
// surface, instead of separate Dodecahedra/balls or detached knuckle meshes.
export function createBenHand211(T,elbow,side,{stone}){
 const root=new T.Group();root.name=(side<0?'Left':'Right')+' bone-rigged stone hand';elbow.add(root);
 const geo=new T.BufferGeometry(),raw=new Int16Array(bytes(D.p).buffer),pos=new Float32Array(raw.length);
 for(let i=0;i<raw.length;i++)pos[i]=raw[i]/16000*(i%3===0?side:1);
 const ix=new Uint16Array(bytes(D.i).buffer);if(side<0)for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setIndex(new T.BufferAttribute(ix,1));
 geo.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(bytes(D.j)),4));
 geo.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(bytes(D.w),q=>q/255),4));
 // The source skin's rock atlas is projected in rest space, eliminating
 // finger-end UV pinching while keeping texture glued to moving knuckles.
 const uv=new Float32Array(D.vertices*2);
 for(let i=0;i<D.vertices;i++){uv[i*2]=pos[i*3]*1.8+.5;uv[i*2+1]=pos[i*3+1]*1.8+1.5;}
 geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.computeVertexNormals();geo.computeBoundingSphere();
 const material=stone.clone();material.name='Anatomical open hand stone';
 if(stone.map){
  const map=stone.map.clone();map.repeat.set(1,1);map.needsUpdate=true;material.map=map;material.bumpMap=null;
  material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 benHandP; varying vec3 benHandN;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbenHandP=position;benHandN=normal;');
   shader.fragmentShader='varying vec3 benHandP; varying vec3 benHandN;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
    vec3 w=pow(abs(normalize(benHandN)),vec3(12.0));w/=max(.00001,w.x+w.y+w.z);
    vec3 p=benHandP*1.36+vec3(.28,1.31,.57);
    diffuseColor*=texture2D(map,p.zy)*w.x+texture2D(map,p.xz)*w.y+texture2D(map,p.xy)*w.z;
   #endif`);
  };material.customProgramCacheKey=()=> 'ben-hand-continuous211';
 }
 const boneList=D.bones.map(b=>{const o=new T.Bone();o.name=(side<0?"Left ":"Right ")+b.name;return o});
 for(let i=0;i<D.bones.length;i++){
  const d=D.bones[i],p=d.parent<0?[0,0,0]:D.bones[d.parent].p,b=boneList[i];
  b.position.set(side*(d.p[0]-p[0]),d.p[1]-p[1],d.p[2]-p[2]);
  (d.parent<0?root:boneList[d.parent]).add(b);
 }
 const mesh=new T.SkinnedMesh(geo,material);mesh.name='Continuous sculpt: four-digit Ben hand';mesh.userData.sculptedSurface=true;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh);
 root.updateMatrixWorld(true);const skeleton=new T.Skeleton(boneList);mesh.bind(skeleton);mesh.normalizeSkinWeights();
 const ink=new T.MeshBasicMaterial({color:0x19111a,side:T.BackSide});
 ink.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*0.0022;')};ink.customProgramCacheKey=()=> 'ben-hand-skinned-outline211';
 const outline=new T.SkinnedMesh(geo,ink);outline.name='Deforming hand contour';outline.userData.sculptedSurface=true;outline.frustumCulled=false;root.add(outline);outline.bind(skeleton,mesh.bindMatrix);
 // Neutral sculpt is softly bent, not a fist. Each digit has its own
 // three-segment bone chain; the thumb opposes across the broad palm.
 const bounds=(v,a,b)=>Math.max(a,Math.min(b,v));
 let time=0,curl=.17,gripName="relaxed",fingerSpread=.012,petMix=0;
 const pose=Array.from({length:4},()=>[0,0,0]);
 function update(dt,{active=true,moving=0,runningRest=0,guardRest=0,holding=false,relax=0,grip=null,gesture="relaxed",actionProgress=null,actionIndex=5,actionPrimary=true}={}){
  dt=bounds(Number.isFinite(dt)?dt:0,0,.067);if(active)time+=dt;
  const pet=gesture==="pet"&&!holding,comicFist=gesture==="comic-fist"&&!holding,comicSweep=gesture==="comic-sweep"&&!holding;
  const travelCurl=gesture==="relaxed"&&!holding?bounds(runningRest,0,1):0;
  // A relaxed stone hand does not flap open, nor clench into one fixed
  // pose as pace increases. The thumb settles toward the palm and each
  // digit takes a slightly different resting curl.
  const ordinary=gesture==="relaxed"&&!holding;
  const chassis=holding&&grip?.name==="chassis-support";
  let target=holding?bounds(Number.isFinite(grip?.curl)?grip.curl:.78,chassis?.12:.45,.88):comicFist?.98:comicSweep?.085:pet?.035:bounds(.13+.022*moving+.020*Math.sin(time*1.15+side*.65)+(Number.isFinite(relax)?relax*.16:0)+travelCurl*.155,.08,.24+.10*travelCurl);
  const guard=ordinary?bounds(guardRest,0,1):0;target=target+(0.99-target)*guard;
  gripName=holding?(grip?.name||'carry'):pet?'pet':comicFist?'comic-fist':comicSweep?'comic-sweep':'relaxed';
  if(active&&!holding&&!pet&&Number.isFinite(actionProgress)){
   const phase=sampleBenHand273(actionProgress,side,actionIndex,actionPrimary);
   curl=.15+.85*phase.squeeze;fingerSpread=phase.spread;
   for(let i=0;i<4;i++){
    const thumb=i===3,prox=boneList[i*3+1],middle=boneList[i*3+2],dist=boneList[i*3+3];
    const bones=[prox,middle,dist],angles=phase.flex[i];
    for(let j=0;j<3;j++){pose[i][j]=angles[j];bones[j].rotation.x=angles[j]}
    // Thumb closes across the radial face after the three big digits gather.
    // Fingers converge toward the central knuckle rather than forming claws.
    prox.rotation.z=-side*(thumb?lerp(.12,.85,phase.thumb):(i-1)*phase.spread-.020*phase.squeeze);
    middle.rotation.z=-side*(thumb?lerp(.08,.45,phase.thumb):(i-1)*.010*phase.squeeze);
    dist.rotation.z=-side*(thumb?.19*phase.thumb:0);
    prox.rotation.y=-side*(thumb?lerp(.08,.20,phase.thumb):(i-1)*.018);
   }
   gripName=actionPrimary?(actionIndex===3||actionIndex===4?'comic-sweep':'comic-fist'):'comic-support';
   return;
  }
  curl=T.MathUtils.damp(curl,active?target:.17,comicFist?18:guard>0?9+17*guard:9,dt);
  petMix=T.MathUtils.damp(petMix,active&&pet?1:0,7,dt);
  const spread=holding?bounds(Number.isFinite(grip?.spread)?grip.spread:.02,0,.10):comicFist?0:comicSweep?.025:pet?.035:.025;
  fingerSpread=T.MathUtils.damp(fingerSpread,spread,8,dt);
  for(let i=0;i<4;i++){
   const prox=boneList[i*3+1],middle=boneList[i*3+2],dist=boneList[i*3+3];
   const thumb=i===3,ripple=Math.sin(time*2.15+i*.61+side*.52);
   // Flex around each digit's natural knuckle axes. A broad support pose is
   // closer to open than a narrow grip, and petting stays gently spread.
   const bias=[.91,1.0,1.13,.82][i],bend=curl*bias,petMotion=petMix*.055*(.5+.5*ripple),ordinaryMotion=(!holding?1:0)*.010*ripple;
   const x=[-(thumb?(comicFist?.95:.60+.13*guard):comicFist?.98:.64+.25*guard)*bend-petMotion*.7+ordinaryMotion,-(thumb?(comicFist?.89:.56+.08*guard):comicFist?1.28:1.04+.12*guard)*bend-petMotion,-(thumb?(comicFist?.60:.34+.08*guard):comicFist?.94:.72+.16*guard)*bend-petMotion*.55];
   for(let j=0;j<3;j++){pose[i][j]=T.MathUtils.damp(pose[i][j],x[j],13,dt);[prox,middle,dist][j].rotation.x=pose[i][j]}
   prox.rotation.z=-side*(thumb?(ordinary?.12+.13*travelCurl+.04*guard:(comicFist?lerp(.17,.83,curl):lerp(pet?.025:.11,.29,curl))):((i-1)*fingerSpread-.020*bend));
   middle.rotation.z=-side*(thumb?(ordinary?.105+.13*bend:comicFist?.27*bend:.15*bend):(i-1)*.014*bend);
   dist.rotation.z=-side*(thumb?.05*bend:0);
   prox.rotation.y=-side*(thumb?(comicFist?.48*bend:.18*bend):(i-1)*.025);
  }
 }
 const lerp=(a,b,t)=>a+(b-a)*t;
 function metrics(){return {artVersion:211,digitCount:4,segmentsPerDigit:3,curl,grip:gripName,gesture:gripName==='pet'?'pet':holdingGesture(),vertices:D.vertices,bones:boneList.length,continuous:true,finite:boneList.every(b=>b.matrixWorld.elements.every(Number.isFinite)),names:D.bones.filter(b=>b.parent===0).map(b=>b.name),jointAngles:pose.map(p=>[...p])};}
 function holdingGesture(){return gripName==='relaxed'?'relaxed':gripName.startsWith('comic-')?gripName:'carry';}
 return {artVersion:211,root,mesh,skeleton,boneList,update,metrics};
}
