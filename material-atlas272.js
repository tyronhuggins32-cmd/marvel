import {createRenderClip274} from './render-clip274.js?v=276';
// Indexed spatial megabatches. Original meshes remain authoritative for
// collision, destruction, interactions, and visibility. Texture-array layers
// preserve the source diffuse texture, UV transform, roughness, metalness,
// bump detail and per-vertex tint without separate material submissions.
export function createMaterialAtlas272(T,scene,renderer,{cell=24}={}){
 const supported=!!renderer.capabilities?.isWebGL2&&typeof T.DataArrayTexture==='function'&&typeof document!=='undefined';
 const root=new T.Group();root.name='Surface atlas · render cells';root.visible=false;scene.add(root);
 const groups=[],masks=[],textureLayers=new Map(),images=new WeakMap(),layerImages=[],mapSize=512,maxLayers=48;const clip=createRenderClip274(T);
 const vec=new T.Vector3(),normal=new T.Vector3(),normalMatrix=new T.Matrix3(),uvv=new T.Vector2(),cellPos=new T.Vector3();
 let built=false,atlas=null,stats={supported,batches:0,sources:0,submitted:0,layers:0,offscreen:0,skippedTriangles:0,multi:0};
 function active(o){for(let p=o;p;p=p.parent){if(!p.visible)return false;if(p===scene)return true;}return false;}
 function eligible(o,m=o.material){
  const g=o.geometry;
  if(!g||!m||Array.isArray(m)||!m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||(m.onBeforeCompile!==T.Material.prototype.onBeforeCompile&&!m.userData.fastLight275Plain)||m.transparent||m.opacity!==1||m.alphaTest||m.alphaHash||m.vertexColors&&g.attributes.color?.itemSize!==3||!m.depthWrite||!m.depthTest||m.wireframe||m.flatShading||m.displacementMap||m.normalMap||m.roughnessMap||m.metalnessMap||m.emissiveMap||m.alphaMap||m.aoMap||m.lightMap||m.envMap||m.emissive?.getHex()!==0||m.bumpMap&&m.bumpMap!==m.map||m.polygonOffset||!m.fog||!m.toneMapped||!m.colorWrite||o.isSkinnedMesh||o.isInstancedMesh||o.morphTargetInfluences||o.layers.mask!==1||!g.attributes.position||!g.attributes.normal||g.attributes.position.count>18000||g.drawRange.start!==0||g.drawRange.count!==Infinity||o.matrixWorld.determinant()<=0)return false;
  if(Object.keys(g.attributes).some(k=>!['position','normal','uv','color'].includes(k)))return false;
  if(m.map&&(!m.map.image||!g.attributes.uv||m.map.colorSpace!==T.SRGBColorSpace||m.map.channel!==0))return false;
  return true;
 }
 // A face-material box can be consolidated exactly when every triangle
 // is covered once and no vertex spans two different face materials.
 function parts(o){const g=o.geometry;if(!Array.isArray(o.material))return eligible(o)?{mats:[o.material],vertexMats:null}:null;
  const mats=o.material;if(!g?.index||!g.groups.length||!mats.length||mats.some(m=>!eligible(o,m)||m.side!==mats[0].side))return null;
  const choices=new Int16Array(g.attributes.position.count).fill(-1),used=new Uint8Array(g.index.count);
  for(const q of g.groups){if(q.materialIndex>=mats.length||q.start<0||q.start+q.count>used.length)return null;
   for(let i=q.start;i<q.start+q.count;i++){if(used[i])return null;used[i]=1;const v=g.index.getX(i);if(choices[v]>=0&&mats[choices[v]]!==mats[q.materialIndex])return null;choices[v]=q.materialIndex;}}
  if(used.some(x=>!x))return null;return {mats,vertexMats:choices};
 }
 function wrapFlag(w){return w===T.RepeatWrapping?1:w===T.MirroredRepeatWrapping?2:0;}
 function readMap(map){
  if(!map)return 0;
  if(textureLayers.has(map))return textureLayers.get(map)?.layer??-1;
  const image=map.image,flip=map.flipY?1:0;let byFlip=images.get(image);if(byFlip?.has(flip)){const same=byFlip.get(flip);textureLayers.set(map,same);return same?.layer??-1;}
  if(layerImages.length>=maxLayers-1){textureLayers.set(map,null);return -1;}
  try{
   const c=document.createElement('canvas');c.width=c.height=mapSize;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(map.image,0,0,mapSize,mapSize);
   const raw=ctx.getImageData(0,0,mapSize,mapSize).data,bytes=new Uint8Array(raw.length),stride=mapSize*4;
   for(let y=0;y<mapSize;y++){const src=map.flipY?mapSize-1-y:y;bytes.set(raw.subarray(src*stride,(src+1)*stride),y*stride);}
   const layer=1+layerImages.length,item={layer,bytes};layerImages.push(item);if(!byFlip){byFlip=new Map();images.set(image,byFlip);}byFlip.set(flip,item);textureLayers.set(map,item);return layer;
  }catch{textureLayers.set(map,null);return -1;}
 }
 function makeTexture(){
  const items=layerImages,layers=items.length+1,bytes=new Uint8Array(mapSize*mapSize*4*layers);bytes.fill(255,0,mapSize*mapSize*4);
  for(const item of items)bytes.set(item.bytes,item.layer*mapSize*mapSize*4);
  atlas=new T.DataArrayTexture(bytes,mapSize,mapSize,layers);atlas.colorSpace=T.SRGBColorSpace;atlas.wrapS=atlas.wrapT=T.RepeatWrapping;atlas.magFilter=T.LinearFilter;atlas.minFilter=T.LinearMipmapLinearFilter;atlas.generateMipmaps=true;atlas.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy?.()||1);atlas.needsUpdate=true;stats.layers=layers;
 }
 function material(side){
  const m=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,metalness:1,side});
  m.name='Indexed surface atlas';m.onBeforeCompile=s=>{
   s.uniforms.surfaceAtlas272={value:atlas};
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 surfaceProps272; attribute vec2 surfaceWrap272; attribute vec2 surfaceUV272; varying vec4 vSurface272; varying vec2 vSurfaceWrap272; varying vec2 vSurfaceUV272;');
   s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSurface272=surfaceProps272; vSurfaceWrap272=surfaceWrap272; vSurfaceUV272=surfaceUV272;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform highp sampler2DArray surfaceAtlas272;
varying vec4 vSurface272; varying vec2 vSurfaceWrap272; varying vec2 vSurfaceUV272;
float wrapSurface272(float q,float mode){return mode>1.5?1.0-abs(mod(q,2.0)-1.0):mode>.5?q:clamp(q,.000977,.999023);}
`);
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec2 atlasUv272=vec2(wrapSurface272(vSurfaceUV272.x,vSurfaceWrap272.x),wrapSurface272(vSurfaceUV272.y,vSurfaceWrap272.y));
vec4 texel272=texture(surfaceAtlas272,vec3(atlasUv272,floor(vSurface272.z+.5)));
diffuseColor*=texel272;`);
   s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=vSurface272.x;');
   s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=vSurface272.y;');
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(vSurface272.w>.0001){
 float h272=dot(texel272.rgb,vec3(.299,.587,.114));
 vec3 dx272=dFdx(-vViewPosition),dy272=dFdy(-vViewPosition);
 vec3 a272=cross(dy272,normal),b272=cross(normal,dx272);
 float det272=dot(dx272,a272)*faceDirection;
 normal=normalize(abs(det272)*normal-sign(det272)*(dFdx(h272)*a272+dFdy(h272)*b272)*vSurface272.w+normal*1e-7);
}`);
  };m.customProgramCacheKey=()=> 'surface-atlas272-pbr';return m;
 }
 function build(entries){
  if(built||!supported)return;built=true;const bins=new Map();
  for(const o of entries){if(!active(o))continue;const partsInfo=parts(o);if(!partsInfo)continue;const {mats,vertexMats}=partsInfo,layers=mats.map(m=>readMap(m.map));if(layers.some(l=>l<0))continue;const p=cellPos.setFromMatrixPosition(o.matrixWorld);
   const key=Math.floor(p.x/cell)+'/'+Math.floor(p.z/cell)+'/'+mats[0].side+'/'+o.castShadow+'/'+o.receiveShadow+'/'+o.renderOrder;
   if(!bins.has(key))bins.set(key,[]);bins.get(key).push({o,mats,vertexMats,layers});
  }
  if(!bins.size)return;makeTexture();
  const mats=new Map();
  for(const list of bins.values()){
   if(list.length<3)continue;
   const n=list.reduce((s,{o})=>s+o.geometry.attributes.position.count,0),ni=list.reduce((s,{o})=>s+(o.geometry.index?.count??o.geometry.attributes.position.count),0);if(n>250000)continue;
   const pp=new Float32Array(n*3),nn=new Float32Array(n*3),cc=new Float32Array(n*3),uv=new Float32Array(n*2),wrap=new Float32Array(n*2),props=new Float32Array(n*4),Index=n>65535?Uint32Array:Uint16Array,ix=new Index(ni),records=[];let cursor=0,ic=0;
   for(const {o,mats,vertexMats,layers} of list){const g=o.geometry,a=g.attributes.position,b=g.attributes.normal,c=g.attributes.color,u=g.attributes.uv,base=cursor,begin=ic;
    normalMatrix.getNormalMatrix(o.matrixWorld);const wm=o.matrixWorld.elements,nm=normalMatrix.elements;
    const propsBy=mats.map((m,j)=>{m.map?.updateMatrix();return {m,layer:layers[j],wx:wrapFlag(m.map?.wrapS),wy:wrapFlag(m.map?.wrapT),bump:m.bumpMap?m.bumpScale:0,uv:m.map?.matrix.elements};});
    // Tight array arithmetic replaces millions of temporary Vector calls.
    for(let i=0;i<a.count;i++,cursor++){
     const q=propsBy[vertexMats?Math.max(0,vertexMats[i]):0],m=q.m,ax=a.getX(i),ay=a.getY(i),az=a.getZ(i),bx=b.getX(i),by=b.getY(i),bz=b.getZ(i),k=cursor*3;
     pp[k]=wm[0]*ax+wm[4]*ay+wm[8]*az+wm[12];pp[k+1]=wm[1]*ax+wm[5]*ay+wm[9]*az+wm[13];pp[k+2]=wm[2]*ax+wm[6]*ay+wm[10]*az+wm[14];
     const nx=nm[0]*bx+nm[3]*by+nm[6]*bz,ny=nm[1]*bx+nm[4]*by+nm[7]*bz,nz=nm[2]*bx+nm[5]*by+nm[8]*bz,len=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);nn[k]=nx*len;nn[k+1]=ny*len;nn[k+2]=nz*len;
     cc[k]=m.color.r*(m.vertexColors&&c?c.getX(i):1);cc[k+1]=m.color.g*(m.vertexColors&&c?c.getY(i):1);cc[k+2]=m.color.b*(m.vertexColors&&c?c.getZ(i):1);
     if(u&&q.uv){const x=u.getX(i),y=u.getY(i),e=q.uv;uv[cursor*2]=e[0]*x+e[3]*y+e[6];uv[cursor*2+1]=e[1]*x+e[4]*y+e[7];}
     wrap[cursor*2]=q.wx;wrap[cursor*2+1]=q.wy;props[cursor*4]=m.roughness;props[cursor*4+1]=m.metalness;props[cursor*4+2]=q.layer;props[cursor*4+3]=q.bump;
    }
    for(let j=0;j<(g.index?.count??a.count);j++)ix[ic++]=base+(g.index?g.index.getX(j):j);
    records.push({o,g,material:o.material,mats:mats.map(m=>({m,r:m.color.r,gc:m.color.g,b:m.color.b,map:m.map,rough:m.roughness,metal:m.metalness,bump:m.bumpScale})),world:o.matrixWorld.clone(),sphere:clip.bounds(o),begin,end:ic,state:false});if(vertexMats)stats.multi++;
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pp,3));g.setAttribute('normal',new T.BufferAttribute(nn,3));g.setAttribute('color',new T.BufferAttribute(cc,3));g.setAttribute('surfaceUV272',new T.BufferAttribute(uv,2));g.setAttribute('surfaceWrap272',new T.BufferAttribute(wrap,2));g.setAttribute('surfaceProps272',new T.BufferAttribute(props,4));g.setIndex(new T.BufferAttribute(new Index(ni),1).setUsage(T.DynamicDrawUsage));g.setDrawRange(0,0);g.computeBoundingSphere();
   const first=list[0].o,side=list[0].mats[0].side;if(!mats.has(side))mats.set(side,material(side));const mesh=new T.Mesh(g,mats.get(side));mesh.name='Atlas building cell';mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;mesh.renderOrder=first.renderOrder;mesh.visible=false;root.add(mesh);groups.push({mesh,records,ix,count:0});stats.sources+=list.length;
  }
  stats.batches=groups.length;
 }
 function begin(entries,camera=null,shadowFrusta=null){if(!supported)return;build(entries);root.visible=true;stats.submitted=stats.offscreen=stats.skippedTriangles=0;clip.prepare(camera,renderer.shadowMap.enabled&&(renderer.shadowMap.autoUpdate||renderer.shadowMap.needsUpdate),shadowFrusta);
  for(const batch of groups){let changed=false;for(const r of batch.records){const o=r.o,ok=o.layers.mask===1&&o.geometry===r.g&&o.material===r.material&&r.mats.every((q,i)=>{const m=Array.isArray(o.material)?o.material[i]:o.material;return m===q.m&&m.map===q.map&&m.color.r===q.r&&m.color.g===q.gc&&m.color.b===q.b&&m.roughness===q.rough&&m.metalness===q.metal&&m.bumpScale===q.bump})&&o.matrixWorld.equals(r.world)&&active(o);
   const draw=ok&&clip.visible(r);if(ok){masks.push(o);o.layers.mask=0;stats.submitted++;if(!draw){stats.offscreen++;stats.skippedTriangles+=(r.end-r.begin)/3;}}if(draw!==r.state){r.state=draw;changed=true;}}
   if(changed){let count=0;const g=batch.mesh.geometry;for(const r of batch.records)if(r.state){const part=batch.ix.subarray(r.begin,r.end);g.index.array.set(part,count);count+=part.length;}g.setDrawRange(0,count);g.index.clearUpdateRanges?.();g.index.addUpdateRange?.(0,count);g.index.needsUpdate=count>0;batch.count=count;}batch.mesh.visible=batch.count>0;
  }
 }
 function end(){for(const o of masks)o.layers.mask=1;masks.length=0;root.visible=false;}
 return {begin,end,metrics:()=>({...stats})};
}
