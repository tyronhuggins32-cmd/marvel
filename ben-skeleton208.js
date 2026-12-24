// Ben 2.08: hierarchical torso and wrist articulation of the existing 2.06
// single-volume sculpt. The live shoulder/hip pose handles remain the same
// THREE.Bone instances; physics and controller logic stay outside this module.
import { BEN_SKELETON206 } from './ben-skeleton-data206.js?v=206';
import { BEN_SKELETON209 } from './ben-skeleton-data209.js?v=209';
import { BEN_SKELETON210 } from './ben-skeleton-data210.js?v=210';
import { BEN_SKELETON211 } from './ben-skeleton-data211.js?v=211';
import {benHandStone210} from './ben-hand-stone210.js?v=211';
import {refitBenWaist242} from './ben-waist242.js?v=242';

function bytes(encoded){return Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))}
function geometry(T,data){
 const raw=new Int16Array(bytes(data.p).buffer),pos=new Float32Array(raw.length);
 for(let i=0;i<raw.length;i++)pos[i]=raw[i]/16000;
 const skin=bytes(data.j),q=bytes(data.w),w=Float32Array.from(q,a=>a/255);
 const g=new T.BufferGeometry(),uv=new Float32Array(data.vertices*2);
 for(let i=0;i<data.vertices;i++){uv[i*2]=pos[i*3]*.50+.45;uv[i*2+1]=pos[i*3+1]*.48+.15}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));g.setAttribute('skinWeight',new T.BufferAttribute(w,4));
 g.setIndex(new T.Uint16BufferAttribute(new Uint16Array(bytes(data.i).buffer),1));
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g
}
function bodyStone(T,stone,handArt210=false,concealWaist242=false){
 const m=stone.clone();m.name='Ben209 | seamless mapped rock slabs';m.roughness=.91;m.bumpMap=null;
 // Project the inked slabs in the body's rest space so that the mapping
 // moves with deformation and does not restart or stretch at a knee.
 if(m.map){
  m.onBeforeCompile=shader=>{
   if(handArt210)shader.uniforms.benHandAtlas={value:benHandStone210(T)};
   shader.vertexShader='varying vec3 benRest; varying vec3 benRestN;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n benRest=position; benRestN=normal;');
   shader.fragmentShader=(handArt210?'uniform sampler2D benHandAtlas;\n':'')+'varying vec3 benRest; varying vec3 benRestN;\n'+shader.fragmentShader;
   if(concealWaist242)shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n'+benUnderShorts242('benRest'));
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
    vec3 w=pow(abs(normalize(benRestN)),vec3(9.0)); w/=max(.00001,w.x+w.y+w.z);
    // Dense facets along wrists, calves and feet; broad slabs over the chest.
    float armDetail=smoothstep(.57,.84,abs(benRest.x)),legDetail=1.-smoothstep(.22,.82,benRest.y);
    vec3 p=benRest*vec3(.79,.81,.85)+vec3(.39,.25,.07);
    // Smaller rock plates along distal hands; transition in rest-space so
    // pattern never restarts at the wrist seam.
    float handFine=smoothstep(.76,.91,abs(benRest.x))*(1.-smoothstep(.84,1.02,benRest.y));
    p+=benRest*handFine*.32;
    p.x+=sign(benRest.x)*.15*max(0.,abs(benRest.x)-.56);
    p.y+=.10*(benRest.y-1.35)*armDetail+.10*(benRest.y-.82)*legDetail;
    p.z*=1.+.09*max(armDetail,legDetail);
    vec4 rock=texture2D(map,p.zy)*w.x+texture2D(map,p.xz)*w.y+texture2D(map,p.xy)*w.z;
    ${handArt210?`
    float handSide=sign(benRest.x),ax=benRest.x-handSide*.49,ay=benRest.y-1.56;
    float handY=ay*.924909-ax*.380188*handSide+.38;
    float handX=(ax*.924909+ay*.380188*handSide)*handSide-.10;
    vec3 handP=vec3(handX,handY+.44,benRest.z)*2.18+vec3(.39,.48,.23);
    vec4 handRock=texture2D(benHandAtlas,handP.zy)*w.x+texture2D(benHandAtlas,handP.xz)*w.y+texture2D(benHandAtlas,handP.xy)*w.z;
    rock=mix(rock,handRock,smoothstep(.59,.72,abs(benRest.x))*(1.-smoothstep(-.38,-.31,handY)));
    `:' '}
    diffuseColor*=rock;
    #endif`);
  };
  m.customProgramCacheKey=()=> concealWaist242?'ben242-covered-surface':handArt210?'ben210-rest-space-hand-art':'ben209-rest-space-mapped-body'
 }
 return m
}
// Standard avatar clothing technique: suppress only the safely covered
// interior of the stone render surface and its ink outline. Preserve a
// narrow overlap at the hem and belt, avoiding transparent seams on bends.
function benUnderShorts242(p){return `
 float hem242=.585+.018*smoothstep(.02,.20,abs(${p}.x))-.013*smoothstep(-.10,.16,${p}.z);
 if(abs(${p}.x)<.50 && ${p}.y>hem242+.016 && ${p}.y<1.017) discard;
 `;}
function markMesh(m,name){
 m.name=name;m.userData.annualCharacter=true;m.userData.sculptedSurface=true;
 m.userData.skinnedAsset=true;m.frustumCulled=false;return m
}
export function createBenSkeleton208(T,{body,arms,elbows,legs,feet,head,stone,hands=null}){
 const unified=hands?.length===2&&hands.every(h=>h.boneList?.length===13);
 const handArt211=unified&&hands.every(h=>h.artVersion===211);
 const handArt210=unified&&hands.every(h=>h.artVersion===210||h.artVersion===211);
 const data=unified?(handArt211?BEN_SKELETON211:handArt210?BEN_SKELETON210:BEN_SKELETON209):BEN_SKELETON206;
 if([...arms,...elbows,...legs.flatMap(v=>[v.leg,v.knee]),...feet,head].some(b=>!b?.isBone))
  throw new Error('Ben208 requires real THREE.Bone pose handles');
 // Remove only the obsolete component surfaces. The garments, palms
 // and facial mesh remain attached to their existing pose handles.
 let removed=0;
 for(const parent of [body,...arms,...elbows,...legs.flatMap(v=>[v.leg,v.knee]),...feet]){
  for(const child of [...parent.children]){
   if(child.isMesh&&child.material===stone&&!child.userData.benGarment){
    parent.remove(child);child.geometry.dispose();removed++
   }
  }
 }
 // Preserve the world rest coordinates of all legacy handles while
 // constructing an actual pelvis -> abdomen -> thorax -> clavicle chain.
 const root=new T.Bone();root.name='Ben pelvis';body.add(root);root.add(...legs.map(v=>v.leg));
 const abdomen=new T.Bone();abdomen.name='Ben lower abdomen';abdomen.position.set(0,1.03,0);root.add(abdomen);
 const chest=new T.Bone();chest.name='Ben chest and upper spine';chest.position.set(0,.32,0);abdomen.add(chest);
 const neckRest=head.position.clone();chest.add(head);head.position.copy(neckRest).sub(abdomen.position).sub(chest.position);
 head.name='Ben neck';
 const clavicles=[],wrists=[];
 for(let i=0;i<2;i++){
  const side=i===0?'Left':'Right',s=i===0?-1:1;
  const clavicle=new T.Bone();clavicle.name=side+' clavicle';clavicle.position.set(s*.21,.195,0);chest.add(clavicle);clavicles.push(clavicle);
  const armPos=arms[i].position.clone();clavicle.add(arms[i]);
  arms[i].position.copy(armPos).sub(abdomen.position).sub(chest.position).sub(clavicle.position);
  arms[i].name=side+' shoulder';elbows[i].name=side+' elbow';
  legs[i].leg.name=side+' hip';legs[i].knee.name=side+' knee';feet[i].name=side+' ankle';
  const wrist=new T.Bone();wrist.name=side+' wrist';wrist.position.set(0,-.326,0);elbows[i].add(wrist);wrists.push(wrist);
  // Keep separately skinned finger rig bound in its original elbow-local
  // coordinates. Wrist motion is inherited by the palm without rebinding.
  const handRoot=hands?.[i]?.root||elbows[i].children.find(o=>o.isGroup&&o.name?.includes('bone-rigged stone hand'));
  if(handRoot){const p=handRoot.position.clone();wrist.add(handRoot);handRoot.position.copy(p).sub(wrist.position);}
 }
 const coreBones=[root,head,arms[0],elbows[0],arms[1],elbows[1],legs[0].leg,legs[0].knee,feet[0],legs[1].leg,legs[1].knee,feet[1],abdomen,chest,...clavicles,...wrists];
 const bones=unified?[...coreBones,...hands.flatMap(h=>h.boneList)]:coreBones;
 // The visible hand is welded into the main body skinned mesh. Legacy
 // preview meshes remain attached only for the standalone anatomy inspector;
 // rendering them would duplicate the palm and create an artificial seam.
 if(unified)for(const h of hands){for(const o of h.root.children)if(o.isMesh)o.visible=false;h.integrated=true;}
 // Bind using the sculpt's open-shoulder A pose, then restore the prior
 // live transforms; no duplicate per-frame skeleton, proxy or sync.
 const pose=bones.map(b=>({b,position:b.position.clone(),quaternion:b.quaternion.clone(),scale:b.scale.clone()}));
 for(let i=0;i<2;i++){
  const s=i===0?-1:1;
  arms[i].rotation.set(0,0,s*data.armBind);elbows[i].rotation.set(0,0,0);
  legs[i].leg.rotation.set(0,0,s*data.hipBind);legs[i].knee.rotation.set(0,0,0);
  feet[i].rotation.set(0,0,0);
 }
 head.rotation.set(0,0,0);body.updateWorldMatrix(true,true);
 const g=geometry(T,data);if(handArt211)refitBenWaist242(g);
 // Remap the original weights at bind-pose, rather than regenerating the
 // approved stone silhouette. Full weight is conserved; a maximum of four
 // normalized influences are retained per vertex, as in the original rig.
 const pos=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
 const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
 const invElbow=elbows.map(e=>new T.Matrix4().copy(e.matrixWorld).invert().multiply(body.matrixWorld));
 const local=new T.Vector3();let newWeighted=0,blendWeighted=0;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),ax=Math.abs(x),side=x<0?0:1;
  const j=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)],w=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)],weights=new Map();
  const add=(id,k)=>{if(k>1e-7)weights.set(id,(weights.get(id)||0)+k);};
  for(let n=0;n<4;n++){
   const id=j[n],k=w[n];if(k<=0)continue;
   if(id===0){
    const stomach=smooth(.98,1.21,y),rib=smooth(1.22,1.43,y);
    const clav=smooth(.23,.48,ax)*smooth(1.39,1.54,y)*.62;
    add(0,k*(1-stomach));
    add(12,k*stomach*(1-rib));
    add(13,k*stomach*rib*(1-clav));
    add(14+side,k*stomach*rib*clav);
   }else if(id===3||id===5){
    const s=id===3?0:1;
    local.set(x,y,z).applyMatrix4(invElbow[s]);
    const t=smooth(-.20,-.335,local.y);
    add(id,k*(1-t));add(16+s,k*t);
   }else if(id===2||id===4){
    // Blend the inner shoulder surface into the clavicle; leave the full
    // upper-arm and elbow articulation to the legacy shoulder handle.
    const s=id===2?0:1,t=.48*smooth(.57,.30,ax)*smooth(1.30,1.56,y);
    add(id,k*(1-t));add(14+s,k*t);
   }else add(id,k);
  }
  const sorted=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=sorted.reduce((a,b)=>a+b[1],0)||1;
  const ids=Array.from({length:4},(_,n)=>sorted[n]?.[0]||0),ws=Array.from({length:4},(_,n)=>(sorted[n]?.[1]||0)/sum);
  si.setXYZW(i,...ids);sw.setXYZW(i,...ws);
  if(ids.some((id,n)=>id>=12&&ws[n]>.05))newWeighted++;
  if(ws[1]>.05)blendWeighted++;
 }
 si.needsUpdate=sw.needsUpdate=true;
 const material=bodyStone(T,stone,handArt210,handArt211),skeleton=new T.Skeleton(bones);
 const mesh=markMesh(new T.SkinnedMesh(g,material),'Ben209 continuous articulated stone anatomy');
 mesh.castShadow=true;mesh.receiveShadow=true;body.add(mesh);body.updateWorldMatrix(true,true);mesh.bind(skeleton);mesh.normalizeSkinWeights();
 // The outline is also skinned, never cloned as a static shell. Every
 // ink contour follows the same shoulder, elbow and knee deformation.
 const ink=new T.MeshBasicMaterial({color:0x17121c,side:T.BackSide});
 ink.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed += normalize(normal) * 0.0038;');
  if(handArt211){
   shader.vertexShader='varying vec3 benClothRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n benClothRest=position;');
   shader.fragmentShader='varying vec3 benClothRest;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+benUnderShorts242('benClothRest'));
  }
 };
 ink.customProgramCacheKey=()=> handArt211?'ben242-covered-contour':'ben208-skinned-ink';
 const outline=markMesh(new T.SkinnedMesh(g,ink),'Ben209 articulated silhouette ink');
 body.add(outline);body.updateWorldMatrix(true,true);outline.bind(skeleton,mesh.bindMatrix);outline.castShadow=false;outline.receiveShadow=false;
 for(const {b,position,quaternion,scale} of pose){b.position.copy(position);b.quaternion.copy(quaternion);b.scale.copy(scale)}
 body.updateWorldMatrix(true,true);skeleton.update();
 // Additive, low-amplitude upper torso movement during ordinary travel.
 // Every input is finite-clamped and physical motion remains external.
 // Other animation layers lock the extra bones in neutral so established
 // object-space anchors do not move relative to their legacy handle.
 const extras=[abdomen,chest,...clavicles,...wrists];
 let visualAge=0,lastSpeed=0,filteredAccel=0;
 const finite=(x,d=0)=>Number.isFinite(x)?x:d;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function resetVisual(){for(const b of extras)b.rotation.set(0,0,0);for(const e of elbows)e.rotation.y=0;filteredAccel=0;lastSpeed=0;}
 function applyVisual(dt,{enabled=true,grounded=true,speed=0,run=0,phase=0,turn=0,acceleration=null,locked=false,guardPose=0}={}){
  dt=clamp(finite(dt),0,.067);speed=clamp(finite(speed),0,14);
  if(locked){
   const w=clamp(finite(guardPose),0,1);
   if(w>.001){
    // Entirely visual comic guard silhouette; no physics/contact or
    // game-state influence. Keep the stone mitts facing inward as they gather.
    for(const b of [abdomen,chest,...clavicles])b.rotation.set(0,0,0);
    for(let i=0;i<2;i++){const side=i===0?-1:1;elbows[i].rotation.y=-side*.23*w;wrists[i].rotation.set(0,-side*.78*w,0);}
    lastSpeed=speed;return;
   }
   resetVisual();lastSpeed=speed;return;
  }
  if(!dt)return;
  visualAge+=dt;run=clamp(finite(run),0,1);phase=finite(phase);turn=clamp(finite(turn),-6,6);
  const deriv=acceleration===null?(speed-lastSpeed)/Math.max(dt,.016):finite(acceleration);
  lastSpeed=speed;filteredAccel=T.MathUtils.damp(filteredAccel,clamp(deriv,-14,14),6,dt);
  const blend=enabled&&grounded?smooth(0,.65,speed):0,idle=enabled&&grounded?1-blend:0;
  const sway=Math.sin(phase*2*Math.PI),counter=Math.cos(phase*2*Math.PI);
  const damp=(bone,x,y,z,k=11)=>{bone.rotation.x=T.MathUtils.damp(bone.rotation.x,x,k,dt);bone.rotation.y=T.MathUtils.damp(bone.rotation.y,y,k,dt);bone.rotation.z=T.MathUtils.damp(bone.rotation.z,z,k,dt)};
  // Counter-rotate the rib cage while the pelvis retains its physical
  // trajectory. Asymmetry is deliberately restrained for the classic
  // massive proportions. The wrist bends only in ordinary locomotion.
  damp(abdomen,blend*clamp(filteredAccel*.002,-.025,.025)+idle*.006*Math.sin(visualAge*1.55),blend*.020*sway,blend*.009*counter);
  damp(chest,blend*(.018+.027*run)*counter+idle*.009*Math.sin(visualAge*1.55+.7),blend*(-.086-.043*run)*sway+blend*clamp(turn*.004,-.02,.02),blend*(-.017*counter));
  for(let i=0;i<2;i++){
   const s=i===0?-1:1,p=phase*2*Math.PI+i*Math.PI;
   damp(clavicles[i],blend*(.027+.017*run)*Math.sin(p+.4),blend*s*.027*Math.cos(p),blend*s*.013*Math.sin(p)+idle*s*.005*Math.sin(visualAge*1.3+i*.75));
   // Split the familiar palm-in orientation over a genuine forearm and
   // wrist roll; this avoids a visible corkscrew at the wrist seam. The
   // relaxed hand follows the swing with a tiny lag instead of jutting out.
   const restRoll=enabled&&grounded&&handArt210?(handArt211?1.21-.15*run:.67-.20*run):0;
   elbows[i].rotation.y=T.MathUtils.damp(elbows[i].rotation.y,-s*restRoll*.25,12,dt);
   damp(wrists[i],blend*(.018+.025*run)*Math.sin(p-.55),-s*restRoll*.75+blend*s*.035*Math.sin(p+.25),blend*s*.018*Math.cos(p));
  }
 }
 function metrics(){
  return {vertices:g.attributes.position.count,triangles:g.index.count/3,connected:true,realBones:skeleton.bones.every(b=>b.isBone),boneCount:coreBones.length,totalBoneCount:skeleton.bones.length,unifiedHands:unified,digitSegments:unified?3:2,
    bones:coreBones.map(b=>b.name),fingerBones:unified?skeleton.bones.slice(18).map(b=>b.name):[],removedPrimitiveMeshes:removed,finite:skeleton.boneMatrices.every(Number.isFinite),skinned:mesh.isSkinnedMesh,newWeighted,blendWeighted,visualAngles:extras.map(b=>[b.rotation.x,b.rotation.y,b.rotation.z])};
 }
 return {mesh,outline,skeleton,root,abdomen,chest,clavicles,wrists,applyVisual,resetVisual,metrics};
}
