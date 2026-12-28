// A render-only GPU part palette for rigid rig attachments: exact original
// vertices, material properties and bone/parent matrices. Actual skinned or
// morphing meshes and shader-specialized surfaces keep their existing path.
export function createRigidBatches272(T,renderer){
 const supported=!!renderer.capabilities?.isWebGL2,cache=new WeakMap(),masks=[],shown=[];
 const frustum275=new T.Frustum(),pv275=new T.Matrix4(),sphere275=new T.Sphere();const inverse=new T.Matrix4(),local=new T.Matrix4(),normal=new T.Matrix3(),worldPos=new T.Vector3();
 const stats={supported,batches:0,parts:0,submitted:0,trianglesSaved:0};
 function key(m){
  if(!m||Array.isArray(m)||!(m.isMeshStandardMaterial||m.isMeshBasicMaterial||m.isMeshToonMaterial)||m.isMeshPhysicalMaterial||m.transparent||m.opacity!==1||m.alphaHash||m.alphaTest||(m.onBeforeCompile!==T.Material.prototype.onBeforeCompile&&!m.userData.fastLight275Plain)||m.wireframe||m.flatShading||!m.depthWrite||!m.depthTest||!m.colorWrite||m.displacementMap||m.normalMap||m.bumpMap||m.roughnessMap||m.metalnessMap||m.alphaMap||m.lightMap||m.aoMap||m.emissiveMap||m.envMap||m.emissive?.getHex()||m.polygonOffset)return null;
  return [m.type,m.side,m.map?.uuid||'',m.gradientMap?.uuid||'',m.roughness,m.metalness,m.toneMapped,m.fog,m.vertexColors,m.blending].join('/');
 }
 function allowed(o){
  const g=o.geometry;
  return o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.morphTargetInfluences&&o.layers.mask===1&&g?.attributes.position&&g.attributes.normal&&g.attributes.position.count<25000&&g.drawRange.start===0&&g.drawRange.count===Infinity&&o.matrixWorld.determinant()>0&&Object.keys(g.attributes).every(k=>['position','normal','uv','color'].includes(k))&&(!g.attributes.color||g.attributes.color.itemSize===3)&&!!key(o.material);
 }
 function descendantVisible(o,root){for(let p=o;p;p=p.parent){if(!p.visible)return false;if(p===root)return true;}return false;}
 function setup(root){
  const bins=new Map();root.traverse(o=>{if(!allowed(o))return;const k=key(o.material)+'/'+o.castShadow+'/'+o.receiveShadow+'/'+o.renderOrder;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o);});
  const batches=[];
  for(const list of bins.values()){
   if(list.length<4)continue;
   const n=list.reduce((a,o)=>a+o.geometry.attributes.position.count,0),ni=list.reduce((a,o)=>a+(o.geometry.index?.count??o.geometry.attributes.position.count),0);if(n>250000||list.length>1024)continue;
   const pp=new Float32Array(n*3),nn=new Float32Array(n*3),cc=new Float32Array(n*3),uv=new Float32Array(n*2),part=new Float32Array(n),Index=n>65535?Uint32Array:Uint16Array,ix=new Index(ni),records=[];let off=0,io=0;
   for(let j=0;j<list.length;j++){const o=list[j],g=o.geometry,m=o.material,a=g.attributes.position,b=g.attributes.normal,c=g.attributes.color,u=g.attributes.uv,start=off,begin=io;
    for(let i=0;i<a.count;i++,off++){const k=off*3;pp[k]=a.getX(i);pp[k+1]=a.getY(i);pp[k+2]=a.getZ(i);nn[k]=b.getX(i);nn[k+1]=b.getY(i);nn[k+2]=b.getZ(i);
     cc[k]=m.color.r*(m.vertexColors&&c?c.getX(i):1);cc[k+1]=m.color.g*(m.vertexColors&&c?c.getY(i):1);cc[k+2]=m.color.b*(m.vertexColors&&c?c.getZ(i):1);
     if(u){uv[off*2]=u.getX(i);uv[off*2+1]=u.getY(i);}part[off]=j;}
    for(let i=0;i<(g.index?.count??a.count);i++)ix[io++]=start+(g.index?g.index.getX(i):i);
    records.push({o,g,m,r:m.color.r,gc:m.color.g,b:m.color.b,version:a.version,normalVersion:b.version,vertexBase:start,begin,end:io,state:false,lod:null});
   }
   const transforms=new Float32Array(list.length*28),tex=new T.DataTexture(transforms,7,list.length,T.RGBAFormat,T.FloatType);tex.minFilter=tex.magFilter=T.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
   const mat=list[0].material.clone();mat.color.set(0xffffff);mat.vertexColors=true;
   mat.onBeforeCompile=s=>{s.uniforms.parts272={value:tex};s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform highp sampler2D parts272; attribute float part272;
mat4 partTransform272(){int row=int(part272+.5);return mat4(texelFetch(parts272,ivec2(0,row),0),texelFetch(parts272,ivec2(1,row),0),texelFetch(parts272,ivec2(2,row),0),texelFetch(parts272,ivec2(3,row),0));}
mat3 partNormal272(){int row=int(part272+.5);return mat3(texelFetch(parts272,ivec2(4,row),0).xyz,texelFetch(parts272,ivec2(5,row),0).xyz,texelFetch(parts272,ivec2(6,row),0).xyz);}
`);
    s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=partNormal272()*objectNormal;');
    s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(partTransform272()*vec4(transformed,1.0)).xyz;');
   };mat.customProgramCacheKey=()=> 'rigid-palette272-'+mat.type;
   const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
   depth.onBeforeCompile=s=>{s.uniforms.parts272={value:tex};s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform highp sampler2D parts272; attribute float part272;
mat4 shadowPart274(){int row=int(part272+.5);return mat4(texelFetch(parts272,ivec2(0,row),0),texelFetch(parts272,ivec2(1,row),0),texelFetch(parts272,ivec2(2,row),0),texelFetch(parts272,ivec2(3,row),0));}
`).replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(shadowPart274()*vec4(transformed,1.0)).xyz;');};
   depth.customProgramCacheKey=()=> 'rigid-palette274-depth';
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pp,3));geo.setAttribute('normal',new T.BufferAttribute(nn,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setAttribute('color',new T.BufferAttribute(cc,3));geo.setAttribute('part272',new T.BufferAttribute(part,1));geo.setIndex(new T.BufferAttribute(new Index(ni),1).setUsage(T.DynamicDrawUsage));geo.setDrawRange(0,0);
   const mesh=new T.Mesh(geo,mat);mesh.name='Render-only rig palette';mesh.visible=false;mesh.frustumCulled=false;mesh.castShadow=list[0].castShadow;mesh.customDepthMaterial=depth;mesh.receiveShadow=list[0].receiveShadow;mesh.renderOrder=list[0].renderOrder;mesh.userData.palette272=true;root.add(mesh);mesh.updateMatrixWorld(true);batches.push({mesh,transforms,tex,records,ix,count:0});stats.parts+=list.length;
  }
  stats.batches+=batches.length;cache.set(root,batches);return batches;
 }
 function begin(roots,camera,lodPolicy=null){stats.submitted=0;stats.trianglesSaved=0;if(!supported)return;camera.updateMatrixWorld();pv275.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum275.setFromProjectionMatrix(pv275);const shadowPass275=renderer.shadowMap.enabled&&(renderer.shadowMap.autoUpdate||renderer.shadowMap.needsUpdate);
  for(const root of roots){if(!root?.visible||!root.parent||worldPos.setFromMatrixPosition(root.matrixWorld).distanceTo(camera.position)>26)continue;
   // The custom depth shader uses the same exact transform palette.
   const bins=cache.get(root)??setup(root);inverse.copy(root.matrixWorld).invert();
   for(const batch of bins){let count=0,changed=false;const a=batch.transforms;for(let j=0;j<batch.records.length;j++){const r=batch.records[j],o=r.o,k=j*28,m=o.material;
     const ok=o.layers.mask===1&&o.geometry===r.g&&m===r.m&&m.color.r===r.r&&m.color.g===r.gc&&m.color.b===r.b&&r.g.attributes.position.version===r.version&&r.g.attributes.normal.version===r.normalVersion&&descendantVisible(o,root)&&o.matrixWorld.determinant()>0;
     let visible=ok;if(ok&&!shadowPass275){if(!r.g.boundingSphere)r.g.computeBoundingSphere();if(r.g.boundingSphere){sphere275.copy(r.g.boundingSphere).applyMatrix4(o.matrixWorld);sphere275.radius+=.15;sphere275.radius*=1.12;visible=frustum275.intersectsSphere(sphere275);}}const lod=visible&&lodPolicy?lodPolicy(o):null;if(lod!==r.lod){r.lod=lod;changed=true;}if(lod)stats.trianglesSaved+=(r.end-r.begin-lod.index.count)/3;
     if(ok){masks.push(o);o.layers.mask=0;}if(visible){local.multiplyMatrices(inverse,o.matrixWorld);normal.getNormalMatrix(local);a.set(local.elements,k);const e=normal.elements;for(let q=0;q<3;q++){a[k+16+q*4]=e[q*3];a[k+17+q*4]=e[q*3+1];a[k+18+q*4]=e[q*3+2];a[k+19+q*4]=0;}count++;}
     else{a.fill(0,k,k+28);a[k+12]=10000;a[k+13]=10000;a[k+14]=10000;a[k+15]=1;}if(visible!==r.state){r.state=visible;changed=true;}
    }
    if(changed){const g=batch.mesh.geometry;let offset=0;for(const r of batch.records)if(r.state){if(r.lod){const idx=r.lod.index.array;for(let i=0;i<idx.length;i++)g.index.array[offset++]=r.vertexBase+idx[i];}else{const part=batch.ix.subarray(r.begin,r.end);g.index.array.set(part,offset);offset+=part.length;}}g.setDrawRange(0,offset);g.index.clearUpdateRanges?.();g.index.addUpdateRange?.(0,offset);g.index.needsUpdate=offset>0;batch.count=offset;}
    if(count){batch.tex.needsUpdate=true;batch.mesh.visible=true;batch.mesh.updateMatrixWorld(true);shown.push(batch.mesh);stats.submitted+=count;}
   }
  }
 }
 function end(){for(const o of masks)o.layers.mask=1;masks.length=0;for(const m of shown)m.visible=false;shown.length=0;}
 return {begin,end,metrics:()=>({...stats})};
}
