import {createRenderClip274} from './render-clip274.js?v=276';
// Exact indexed scenery batching with per-source ownership. Meshes retain
// their original geometry, material, collision record and parent. Only the
// render submission is replaced. A moved, replaced, or detached source
// immediately falls back or disappears; no baked destruction ghosts.
export function createStaticBatches271(T,scene){
 const root=new T.Group();root.name='Frameflow static render batches';root.visible=false;scene.add(root);
 const clip=createRenderClip274(T);const groups=[],muted=[],keys=new WeakMap(),vec=new T.Vector3(),normal=new T.Vector3(),normalMat=new T.Matrix3();
 let built=false,stats={batches:0,sources:0,submitted:0,offscreen:0,skippedTriangles:0};
 function materialKey(m){
  if(keys.has(m))return keys.get(m);
  // No custom shaders, transparency, lightmap/displacement or special UV
  // channels: these keep their original draw path.
  if(!m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.transparent||(m.onBeforeCompile!==T.Material.prototype.onBeforeCompile&&!m.userData.fastLight275Plain)||m.alphaHash||m.alphaTest||m.displacementMap||m.lightMap||m.aoMap||m.wireframe)return null;
  const props=['type','roughness','metalness','side','depthTest','depthWrite','depthFunc','colorWrite','opacity','polygonOffset','polygonOffsetFactor','polygonOffsetUnits','toneMapped','fog','flatShading','blending','premultipliedAlpha','dithering','emissiveIntensity','envMapIntensity','normalMapType','bumpScale','vertexColors'];
  const maps=['map','normalMap','bumpMap','roughnessMap','metalnessMap','emissiveMap','alphaMap','envMap'];
  const k=JSON.stringify([props.map(p=>m[p]),maps.map(p=>m[p]?.uuid||''),m.emissive?.getHex(),m.normalScale?.toArray()]);keys.set(m,k);return k;
 }
 function valid(o){const g=o.geometry,m=o.material;if(!g||!m||!g.attributes.position||!g.attributes.normal||g.morphAttributes.position||o.isSkinnedMesh||o.isInstancedMesh||o.geometry.groups.length>1&&Array.isArray(m)||o.material.visible===false||o.layers.mask!==1||o.matrixWorld.determinant()<=0||g.drawRange.start!==0||g.drawRange.count!==Infinity)return false;
  if(Object.keys(g.attributes).some(k=>!['position','normal','uv','color'].includes(k)))return false;
  if(g.attributes.color?.itemSize!==3&&g.attributes.color)return false;
  return !!materialKey(m)&&g.attributes.position.count<14000;
 }
 function attached(o){for(let p=o;p;p=p.parent){if(!p.visible)return false;if(p===scene)return true;}return false;}
 function build(entries){
  if(built)return;built=true;
  const bins=new Map();
  for(const o of entries){if(!valid(o)||!attached(o))continue;const g=o.geometry;
   const cell=vec.setFromMatrixPosition(o.matrixWorld),key=materialKey(o.material)+'/'+Math.floor(cell.x/16)+'/'+Math.floor(cell.z/16)+'/'+o.castShadow+'/'+o.receiveShadow+'/'+o.renderOrder;
   if(!bins.has(key))bins.set(key,[]);bins.get(key).push(o);
  }
  for(const list of bins.values()){
   if(list.length<4)continue;
   const n=list.reduce((s,o)=>s+o.geometry.attributes.position.count,0),ni=list.reduce((s,o)=>s+(o.geometry.index?.count??o.geometry.attributes.position.count),0);
   if(n>180000)continue;
   const pp=new Float32Array(n*3),nn=new Float32Array(n*3),uv=new Float32Array(n*2),cc=new Float32Array(n*3);
   const Index=n>65535?Uint32Array:Uint16Array,ix=new Index(ni),records=[];let cursor=0,ic=0;
   for(const o of list){
    const g=o.geometry,a=g.attributes.position,b=g.attributes.normal,u=g.attributes.uv,c=g.attributes.color,m=o.material,base=cursor,begin=ic;
    normalMat.getNormalMatrix(o.matrixWorld);
    for(let i=0;i<a.count;i++,cursor++){
     vec.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);normal.fromBufferAttribute(b,i).applyMatrix3(normalMat).normalize();
     const k=cursor*3;pp[k]=vec.x;pp[k+1]=vec.y;pp[k+2]=vec.z;nn[k]=normal.x;nn[k+1]=normal.y;nn[k+2]=normal.z;
     if(u){uv[cursor*2]=u.getX(i);uv[cursor*2+1]=u.getY(i);}
     cc[k]=m.color.r*(c&&m.vertexColors?c.getX(i):1);cc[k+1]=m.color.g*(c&&m.vertexColors?c.getY(i):1);cc[k+2]=m.color.b*(c&&m.vertexColors?c.getZ(i):1);
    }
    for(let i=0;i<(g.index?.count??a.count);i++)ix[ic++]=base+(g.index?g.index.getX(i):i);
    records.push({o,g,m,world:o.matrixWorld.clone(),sphere:clip.bounds(o),rgb:[m.color.r,m.color.g,m.color.b],begin,end:ic,state:false});
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pp,3));geo.setAttribute('normal',new T.BufferAttribute(nn,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setAttribute('color',new T.BufferAttribute(cc,3));geo.setIndex(new T.BufferAttribute(new Index(ni),1).setUsage(T.DynamicDrawUsage));geo.setDrawRange(0,0);geo.computeBoundingSphere();
   const mat=list[0].material.clone();mat.color.set(0xffffff);mat.vertexColors=true;
   const mesh=new T.Mesh(geo,mat);mesh.name='Static geometry cell';mesh.castShadow=list[0].castShadow;mesh.receiveShadow=list[0].receiveShadow;mesh.renderOrder=list[0].renderOrder;root.add(mesh);
   mesh.visible=false;groups.push({mesh,records,ix,lastCount:0});stats.sources+=list.length;
  }
  stats.batches=groups.length;
 }
 function begin(entries,camera=null,shadowPass=false,shadowFrusta=null){
  build(entries);root.visible=true;stats.submitted=stats.offscreen=stats.skippedTriangles=0;clip.prepare(camera,shadowPass,shadowFrusta);
  for(const batch of groups){let changed=false;
   for(const r of batch.records){
    const {o}=r,ok=o.layers.mask===1&&o.geometry===r.g&&o.material===r.m&&o.material.color.r===r.rgb[0]&&o.material.color.g===r.rgb[1]&&o.material.color.b===r.rgb[2]&&o.matrixWorld.equals(r.world)&&attached(o);
    const draw=ok&&clip.visible(r);if(ok){muted.push([o,o.layers.mask]);o.layers.mask=0;stats.submitted++;if(!draw){stats.offscreen++;stats.skippedTriangles+=(r.end-r.begin)/3;}}
    if(draw!==r.state){r.state=draw;changed=true;}
   }
   if(changed){const geo=batch.mesh.geometry,arr=geo.index.array;let offset=0;for(const r of batch.records)if(r.state){const part=batch.ix.subarray(r.begin,r.end);arr.set(part,offset);offset+=part.length;}geo.setDrawRange(0,offset);geo.index.clearUpdateRanges?.();geo.index.addUpdateRange?.(0,offset);geo.index.needsUpdate=offset>0;batch.lastCount=offset;}
   batch.mesh.visible=batch.lastCount>0;
  }
 }
 function end(){for(const [o,mask] of muted)o.layers.mask=mask;muted.length=0;root.visible=false;}
 return {begin,end,metrics:()=>({...stats})};
}
