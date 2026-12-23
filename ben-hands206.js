import {BEN_HAND_206 as D} from './ben-hand-data206.js?v=206';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
// Fused palm, three modeled fingers and thumb. Bones deform one continuous
// surface, instead of separate Dodecahedra/balls or detached knuckle meshes.
export function createBenHand206(T,elbow,side,{stone}){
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
 const material=stone.clone();material.name='Continuous sculpted hand stone';
 if(stone.map){
  const map=stone.map.clone();map.repeat.set(1,1);map.needsUpdate=true;material.map=map;material.bumpMap=null;
  material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 benHandP; varying vec3 benHandN;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbenHandP=position;benHandN=normal;');
   shader.fragmentShader='varying vec3 benHandP; varying vec3 benHandN;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
    vec3 w=pow(abs(normalize(benHandN)),vec3(12.0));w/=max(.00001,w.x+w.y+w.z);
    vec3 p=benHandP*1.36+vec3(.28,1.31,.57);
    diffuseColor*=texture2D(map,p.zy)*w.x+texture2D(map,p.xz)*w.y+texture2D(map,p.xy)*w.z;
   #endif`);
  };material.customProgramCacheKey=()=> 'ben-hand-continuous206';
 }
 const boneList=D.bones.map(b=>{const o=new T.Bone();o.name=b.name;return o});
 for(let i=0;i<D.bones.length;i++){
  const d=D.bones[i],p=d.parent<0?[0,0,0]:D.bones[d.parent].p,b=boneList[i];
  b.position.set(side*(d.p[0]-p[0]),d.p[1]-p[1],d.p[2]-p[2]);
  (d.parent<0?root:boneList[d.parent]).add(b);
 }
 const mesh=new T.SkinnedMesh(geo,material);mesh.name='Continuous sculpt: four-digit Ben hand';mesh.userData.sculptedSurface=true;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh);
 root.updateMatrixWorld(true);const skeleton=new T.Skeleton(boneList);mesh.bind(skeleton);mesh.normalizeSkinWeights();
 const ink=new T.MeshBasicMaterial({color:0x19111a,side:T.BackSide});
 ink.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*0.0022;')};ink.customProgramCacheKey=()=> 'ben-hand-skinned-outline206';
 const outline=new T.SkinnedMesh(geo,ink);outline.name='Deforming hand contour';outline.userData.sculptedSurface=true;outline.frustumCulled=false;root.add(outline);outline.bind(skeleton,mesh.bindMatrix);
 let time=0,curl=.48,gripName="relaxed",fingerSpread=0;
 function update(dt,{active=true,moving=0,holding=false,relax=0,grip=null}={}){
  dt=Math.max(0,Math.min(.067,Number.isFinite(dt)?dt:0));if(active)time+=dt;
  gripName=holding?(grip?.name||'carry'):'relaxed';fingerSpread=T.MathUtils.damp(fingerSpread,holding?Math.max(0,Math.min(.038,Number.isFinite(grip?.spread)?grip.spread:0)):0,8,dt);
  const target=holding?Math.max(.64,Math.min(.91,Number.isFinite(grip?.curl)?grip.curl:.86)):.44+.09*Math.sin(time*1.6+side*.65)+.07*Math.max(0,Math.min(1,moving))+Math.max(-.15,Math.min(.15,Number.isFinite(relax)?relax:0));
  curl=T.MathUtils.damp(curl,active?target:.44,8,dt);
  for(let i=0;i<4;i++){
   const weight=curl-.46,wiggle=Math.sin(time*1.9+i*.62+side*.5)*.025;
   const prox=boneList[i*2+1],dist=boneList[i*2+2];
   prox.rotation.x=weight*.27+wiggle;
   dist.rotation.x=weight*.39+wiggle*.6;
   prox.rotation.z=(i===3?-.030:((i-1)*.012))*side*weight+(i===3?-1:(i-1))*side*fingerSpread;
  }
 }
 function metrics(){return {digitCount:4,curl,grip:gripName,vertices:D.vertices,bones:boneList.length,continuous:true,finite:boneList.every(b=>b.matrixWorld.elements.every(Number.isFinite)),names:D.bones.filter(b=>b.parent===0).map(b=>b.name)};}
 return {root,mesh,skeleton,boneList,update,metrics};
}
