// One connected original body sculpt, skinned by the actual classic pose
// handles. The rigid body, avatar controller and animation logic remain
// entirely outside this art module.
import { BEN_SKELETON206 } from './ben-skeleton-data206.js?v=206';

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
function bodyStone(T,stone){
 const m=stone.clone();m.name='Ben206 | seamless mapped rock slabs';m.roughness=.91;m.bumpMap=null;
 // Project the inked slabs in the body's rest space so that the mapping
 // moves with deformation and does not restart or stretch at a knee.
 if(m.map){
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 benRest; varying vec3 benRestN;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n benRest=position; benRestN=normal;');
   shader.fragmentShader='varying vec3 benRest; varying vec3 benRestN;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
    vec3 w=pow(abs(normalize(benRestN)),vec3(9.0)); w/=max(.00001,w.x+w.y+w.z);
    // Dense facets along wrists, calves and feet; broad slabs over the chest.
    float armDetail=smoothstep(.57,.84,abs(benRest.x)),legDetail=1.-smoothstep(.22,.82,benRest.y);
    vec3 p=benRest*vec3(.79,.81,.85)+vec3(.39,.25,.07);
    p.x+=sign(benRest.x)*.15*max(0.,abs(benRest.x)-.56);
    p.y+=.10*(benRest.y-1.35)*armDetail+.10*(benRest.y-.82)*legDetail;
    p.z*=1.+.09*max(armDetail,legDetail);
    vec4 rock=texture2D(map,p.zy)*w.x+texture2D(map,p.xz)*w.y+texture2D(map,p.xy)*w.z;
    diffuseColor*=rock;
    #endif`);
  };
  m.customProgramCacheKey=()=> 'ben206-rest-space-mapped-body'
 }
 return m
}
function markMesh(m,name){
 m.name=name;m.userData.annualCharacter=true;m.userData.sculptedSurface=true;
 m.userData.skinnedAsset=true;m.frustumCulled=false;return m
}
export function createBenSkeleton206(T,{body,arms,elbows,legs,feet,head,stone}){
 if([...arms,...elbows,...legs.flatMap(v=>[v.leg,v.knee]),...feet,head].some(b=>!b?.isBone))
  throw new Error('Ben206 requires real THREE.Bone pose handles');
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
 const root=new T.Bone();root.name='Ben pelvis and torso';body.add(root);root.add(head,...arms,...legs.map(v=>v.leg));
 head.name='Ben neck';for(let i=0;i<2;i++){
  const side=i===0?'Left':'Right';arms[i].name=side+' shoulder';elbows[i].name=side+' elbow';
  legs[i].leg.name=side+' hip';legs[i].knee.name=side+' knee';feet[i].name=side+' ankle';
 }
 const bones=[root,head,arms[0],elbows[0],arms[1],elbows[1],legs[0].leg,legs[0].knee,feet[0],legs[1].leg,legs[1].knee,feet[1]];
 // Bind using the sculpt's open-shoulder A pose, then restore the prior
 // live transforms; no duplicate per-frame skeleton, proxy or sync.
 const pose=bones.map(b=>({b,position:b.position.clone(),quaternion:b.quaternion.clone(),scale:b.scale.clone()}));
 for(let i=0;i<2;i++){
  const s=i===0?-1:1;
  arms[i].rotation.set(0,0,s*BEN_SKELETON206.armBind);elbows[i].rotation.set(0,0,0);
  legs[i].leg.rotation.set(0,0,s*BEN_SKELETON206.hipBind);legs[i].knee.rotation.set(0,0,0);
  feet[i].rotation.set(0,0,0);
 }
 head.rotation.set(0,0,0);body.updateWorldMatrix(true,true);
 const g=geometry(T,BEN_SKELETON206),material=bodyStone(T,stone),skeleton=new T.Skeleton(bones);
 const mesh=markMesh(new T.SkinnedMesh(g,material),'Ben206 connected sculpted stone anatomy');
 mesh.castShadow=true;mesh.receiveShadow=true;body.add(mesh);body.updateWorldMatrix(true,true);mesh.bind(skeleton);mesh.normalizeSkinWeights();
 // The outline is also skinned, never cloned as a static shell. Every
 // ink contour follows the same shoulder, elbow and knee deformation.
 const ink=new T.MeshBasicMaterial({color:0x17121c,side:T.BackSide});
 ink.onBeforeCompile=shader=>shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\n transformed += normalize(normal) * 0.0038;');
 ink.customProgramCacheKey=()=> 'ben206-skinned-ink';
 const outline=markMesh(new T.SkinnedMesh(g,ink),'Ben206 articulated silhouette ink');
 body.add(outline);body.updateWorldMatrix(true,true);outline.bind(skeleton,mesh.bindMatrix);outline.castShadow=false;outline.receiveShadow=false;
 for(const {b,position,quaternion,scale} of pose){b.position.copy(position);b.quaternion.copy(quaternion);b.scale.copy(scale)}
 body.updateWorldMatrix(true,true);skeleton.update();
 function metrics(){
  return {vertices:g.attributes.position.count,triangles:g.index.count/3,connected:true,realBones:skeleton.bones.every(b=>b.isBone),boneCount:skeleton.bones.length,
    bones:skeleton.bones.map(b=>b.name),removedPrimitiveMeshes:removed,finite:skeleton.boneMatrices.every(Number.isFinite),skinned:mesh.isSkinnedMesh};
 }
 return {mesh,outline,skeleton,root,metrics};
}
