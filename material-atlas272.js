// Indexed spatial megabatches. Original meshes remain authoritative for
// collision, destruction, interactions, and visibility. Texture-array layers
// preserve the source diffuse texture, UV transform, roughness, metalness,
// bump detail and per-vertex tint without separate material submissions.
export function createMaterialAtlas272(T,scene,renderer,{cell=24}={}){
 const supported=!!renderer.capabilities?.isWebGL2&&typeof T.DataArrayTexture==='function'&&typeof document!=='undefined';
 const root=new T.Group();root.name='Surface atlas · render cells';root.visible=false;scene.add(root);
 const groups=[],masks=[],textureLayers=new Map(),mapSize=512,maxLayers=48;
 const vec=new T.Vector3(),normal=new T.Vector3(),normalMatrix=new T.Matrix3(),uvv=new T.Vector2(),cellPos=new T.Vector3();
 let built=false,atlas=null,stats={supported,batches:0,sources:0,submitted:0,layers:0};
 function active(o){for(let p=o;p;p=p.parent){if(!p.visible)return false;if(p===scene)return true;}return false;}
 function eligible(o){
  const g=o.geometry,m=o.material;
  if(!g||!m||Array.isArray(m)||!m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.onBeforeCompile!==T.Material.prototype.onBeforeCompile||m.transparent||m.opacity!==1||m.alphaTest||m.alphaHash||m.vertexColors&&g.attributes.color?.itemSize!==3||!m.depthWrite||!m.depthTest||m.wireframe||m.flatShading||m.displacementMap||m.normalMap||m.roughnessMap||m.metalnessMap||m.emissiveMap||m.alphaMap||m.aoMap||m.lightMap||m.envMap||m.emissive?.getHex()!==0||m.bumpMap&&m.bumpMap!==m.map||m.polygonOffset||!m.fog||!m.toneMapped||!m.colorWrite||o.isSkinnedMesh||o.isInstancedMesh||o.morphTargetInfluences||o.layers.mask!==1||!g.attributes.position||!g.attributes.normal||g.attributes.position.count>18000||g.drawRange.start!==0||g.drawRange.count!==Infinity||o.matrixWorld.determinant()<=0)return false;
  if(Object.keys(g.attributes).some(k=>!['position','normal','uv','color'].includes(k)))return false;
  if(m.map&&(!m.map.image||!g.attributes.uv||m.map.colorSpace!==T.SRGBColorSpace||m.map.channel!==0))return false;
  return true;
 }
 function wrapFlag(w){return w===T.RepeatWrapping?1:w===T.MirroredRepeatWrapping?2:0;}
 function readMap(map){
  if(!map)return 0;
  if(textureLayers.has(map))return textureLayers.get(map)?.layer??-1;
  if(textureLayers.size>=maxLayers-1){textureLayers.set(map,null);return -1;}
  try{
   const c=document.createElement('canvas');c.width=c.height=mapSize;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(map.image,0,0,mapSize,mapSize);
   const raw=ctx.getImageData(0,0,mapSize,mapSize).data,bytes=new Uint8Array(raw.length),stride=mapSize*4;
   for(let y=0;y<mapSize;y++){const src=map.flipY?mapSize-1-y:y;bytes.set(raw.subarray(src*stride,(src+1)*stride),y*stride);}
   const layer=1+[...textureLayers.values()].filter(Boolean).length;textureLayers.set(map,{layer,bytes});return layer;
  }catch{textureLayers.set(map,null);return -1;}
 }
 function makeTexture(){
  const items=[...textureLayers.values()].filter(Boolean),layers=items.length+1,bytes=new Uint8Array(mapSize*mapSize*4*layers);bytes.fill(255,0,mapSize*mapSize*4);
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
  for(const o of entries){if(!eligible(o)||!active(o))continue;const layer=readMap(o.material.map);if(layer<0)continue;const p=cellPos.setFromMatrixPosition(o.matrixWorld);
   const key=Math.floor(p.x/cell)+'/'+Math.floor(p.z/cell)+'/'+o.material.side+'/'+o.castShadow+'/'+o.receiveShadow+'/'+o.renderOrder;
   if(!bins.has(key))bins.set(key,[]);bins.get(key).push({o,layer});
  }
  if(!bins.size)return;makeTexture();
  const mats=new Map();
  for(const list of bins.values()){
   if(list.length<3)continue;
   const n=list.reduce((s,{o})=>s+o.geometry.attributes.position.count,0),ni=list.reduce((s,{o})=>s+(o.geometry.index?.count??o.geometry.attributes.position.count),0);if(n>250000)continue;
   const pp=new Float32Array(n*3),nn=new Float32Array(n*3),cc=new Float32Array(n*3),uv=new Float32Array(n*2),wrap=new Float32Array(n*2),props=new Float32Array(n*4),Index=n>65535?Uint32Array:Uint16Array,ix=new Index(ni),records=[];let cursor=0,ic=0;
   for(const {o,layer} of list){const g=o.geometry,m=o.material,a=g.attributes.position,b=g.attributes.normal,c=g.attributes.color,u=g.attributes.uv,base=cursor,begin=ic;
    normalMatrix.getNormalMatrix(o.matrixWorld);m.map?.updateMatrix();
    const wx=wrapFlag(m.map?.wrapS),wy=wrapFlag(m.map?.wrapT),bump=m.bumpMap?m.bumpScale:0;
    for(let i=0;i<a.count;i++,cursor++){
     vec.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);normal.fromBufferAttribute(b,i).applyMatrix3(normalMatrix).normalize();
     let k=cursor*3;pp[k]=vec.x;pp[k+1]=vec.y;pp[k+2]=vec.z;nn[k]=normal.x;nn[k+1]=normal.y;nn[k+2]=normal.z;
     cc[k]=m.color.r*(m.vertexColors&&c?c.getX(i):1);cc[k+1]=m.color.g*(m.vertexColors&&c?c.getY(i):1);cc[k+2]=m.color.b*(m.vertexColors&&c?c.getZ(i):1);
     if(u&&m.map){uvv.fromBufferAttribute(u,i).applyMatrix3(m.map.matrix);uv[cursor*2]=uvv.x;uv[cursor*2+1]=uvv.y;}
     wrap[cursor*2]=wx;wrap[cursor*2+1]=wy;props[cursor*4]=m.roughness;props[cursor*4+1]=m.metalness;props[cursor*4+2]=layer;props[cursor*4+3]=bump;
    }
    for(let j=0;j<(g.index?.count??a.count);j++)ix[ic++]=base+(g.index?g.index.getX(j):j);
    records.push({o,g,m,world:o.matrixWorld.clone(),r:m.color.r,gc:m.color.g,b:m.color.b,map:m.map,rough:m.roughness,metal:m.metalness,bump:m.bumpScale,begin,end:ic,state:false});
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pp,3));g.setAttribute('normal',new T.BufferAttribute(nn,3));g.setAttribute('color',new T.BufferAttribute(cc,3));g.setAttribute('surfaceUV272',new T.BufferAttribute(uv,2));g.setAttribute('surfaceWrap272',new T.BufferAttribute(wrap,2));g.setAttribute('surfaceProps272',new T.BufferAttribute(props,4));g.setIndex(new T.BufferAttribute(new Index(ni),1).setUsage(T.DynamicDrawUsage));g.setDrawRange(0,0);g.computeBoundingSphere();
   const first=list[0].o,side=first.material.side;if(!mats.has(side))mats.set(side,material(side));const mesh=new T.Mesh(g,mats.get(side));mesh.name='Atlas building cell';mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;mesh.renderOrder=first.renderOrder;mesh.visible=false;root.add(mesh);groups.push({mesh,records,ix,count:0});stats.sources+=list.length;
  }
  stats.batches=groups.length;
 }
 function begin(entries){if(!supported)return;build(entries);root.visible=true;stats.submitted=0;
  for(const batch of groups){let changed=false;for(const r of batch.records){const o=r.o,m=o.material,ok=o.layers.mask===1&&o.geometry===r.g&&m===r.m&&m.map===r.map&&m.color.r===r.r&&m.color.g===r.gc&&m.color.b===r.b&&m.roughness===r.rough&&m.metalness===r.metal&&m.bumpScale===r.bump&&o.matrixWorld.equals(r.world)&&active(o);
   if(ok){masks.push(o);o.layers.mask=0;stats.submitted++;}if(ok!==r.state){r.state=ok;changed=true;}}
   if(changed){let count=0;const g=batch.mesh.geometry;for(const r of batch.records)if(r.state){const part=batch.ix.subarray(r.begin,r.end);g.index.array.set(part,count);count+=part.length;}g.setDrawRange(0,count);g.index.needsUpdate=true;batch.count=count;}batch.mesh.visible=batch.count>0;
  }
 }
 function end(){for(const o of masks)o.layers.mask=1;masks.length=0;root.visible=false;}
 return {begin,end,metrics:()=>({...stats})};
}
