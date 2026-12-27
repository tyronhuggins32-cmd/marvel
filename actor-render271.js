// Whole-actor frustum checks and distance-only cosmetic detail masks. The
// exact skeleton, collision, health, animation, and near-field artwork stay
// active. No changes survive the render call.
import {createMeshLod271} from "./mesh-lod271.js?v=271";
export function createActorRender271(T){
 const meshLod=createMeshLod271(T);
 const eye=new T.Vector3(),center=new T.Vector3(),sphere=new T.Sphere(),matrix=new T.Matrix4(),frustum=new T.Frustum(),hidden=[],masked=[];
 const cache=new WeakMap(),vehicleCache=new WeakMap(),vehicleSwap=[];
 const local=new T.Matrix4(),inv=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3(),n=new T.Vector3();let stats={actorsCulled:0,detailsCulled:0};
 function carProxy(root){
  if(vehicleCache.has(root))return vehicleCache.get(root);
  const pos=[],norm=[],colors=[],ix=[];inv.copy(root.matrixWorld).invert();
  root.traverse(o=>{if(!o.isMesh||!o.visible||Array.isArray(o.material)||o.material.transparent||o.material.map||!o.geometry.attributes.normal||o.geometry.attributes.position.count>25000)return;
   // Retain the exact silhouette of every visible opaque body and wheel.
   const a=o.geometry.attributes.position,b=o.geometry.attributes.normal,c=o.material.color;if(!c)return;local.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(local);
   const offset=pos.length/3;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(local);n.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();pos.push(v.x,v.y,v.z);norm.push(n.x,n.y,n.z);colors.push(c.r,c.g,c.b);}
   const index=o.geometry.index;for(let i=0;i<(index?.count??a.count);i++)ix.push(offset+(index?index.getX(i):i));
  });
  if(!pos.length){vehicleCache.set(root,null);return null;}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(ix);geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.12}));mesh.name='Distance vehicle silhouette';mesh.visible=false;mesh.receiveShadow=true;root.add(mesh);mesh.updateMatrixWorld(true);vehicleCache.set(root,mesh);return mesh;
 }
 function begin(camera,actors,{mobile=false,mode='balanced',pressure=0,skipMeshLod=false,illustrated=true}={}){
  if(!mobile&&mode!=='performance')return;
  camera.updateMatrixWorld();matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(matrix);camera.getWorldPosition(eye);
  stats={actorsCulled:0,detailsCulled:0,vehiclesLOD:0};meshLod.begin();
  for(const item of actors){const root=item.root;if(!root?.visible||!root.parent)continue;const radius=item.radius??1.6;center.setFromMatrixPosition(root.matrixWorld);center.y+=item.offset??.92;sphere.set(center,radius);const d=center.distanceTo(eye),far=item.vehicle?72:48;
   if(!frustum.intersectsSphere(sphere)||!item.hero&&d-radius>far){root.visible=false;hidden.push(root);stats.actorsCulled++;continue;}
   if(item.vehicle){if(d-radius>19&&item.allowLOD!==false){const proxy=carProxy(root);if(proxy){const children=root.children.filter(q=>q!==proxy&&q.visible);for(const q of children)q.visible=false;proxy.visible=true;vehicleSwap.push([proxy,children]);stats.vehiclesLOD++;}}continue;}
   if(d-radius<(item.hero?7:5.5))continue;
   // Distance detail uses the original vertex attributes and skinning;
   // behind-the-scenes index simplification never changes close character art.
   if(!skipMeshLod)root.traverseVisible(m=>{if(m.isMesh&&m.layers.mask)meshLod.use(m);});
   // The existing shaded skin and fitted separate clothes remain. Subpixel
   // eyelids and duplicate outline meshes are the only omitted surfaces.
   let meshes=cache.get(root);if(!meshes){meshes=[];root.traverse(o=>{if(o.isMesh&&(/comic ink|ink silhouette|hair contour|anatomical eye|inset eye|eyelash|eyelid|eyebrow/i.test(o.name)||illustrated&&o.material?.isMeshBasicMaterial&&o.material.side===T.BackSide&&/silhouette|contour|outline/i.test(o.name)))meshes.push(o)});cache.set(root,meshes);}
   for(const m of meshes)if(m.visible&&m.layers.mask&&(illustrated||!/silhouette|contour|outline/i.test(m.name))){masked.push([m,m.layers.mask]);m.layers.mask=0;stats.detailsCulled++;}
  }
 }
 function end(){meshLod.end();for(const [proxy,children] of vehicleSwap){proxy.visible=false;for(const q of children)q.visible=true;}vehicleSwap.length=0;for(const root of hidden)root.visible=true;hidden.length=0;for(const [m,mask] of masked)m.layers.mask=mask;masked.length=0;}
 return {begin,end,metrics:()=>({...stats,lod:meshLod.metrics()})};
}
