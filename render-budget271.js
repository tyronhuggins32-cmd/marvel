// Render-only distance/detail budget. World state, physics, visibility logic
// and mission ownership remain untouched. Every temporary mask is restored.
export function createRenderBudget271(T,{mobile=false}={}){
 const staticRoots=new Set(),protectedRoots=new Set(),entries=[],seen=new WeakSet();
 const center=new T.Vector3(),sphere=new T.Sphere(),frustum=new T.Frustum(),pv=new T.Matrix4();
 const muted=[],candidate=[];let stats={culled:0,kept:0,eligible:0},enabled=mobile,low=true;
 function register(roots){for(const root of roots)if(root)staticRoots.add(root);}
 function protect(roots){for(const root of roots)if(root)protectedRoots.add(root);}
 function scan(root){
  if(!root||seen.has(root)||protectedRoots.has(root))return;
  seen.add(root);
  // Streaming batches, wind, actors, moving vehicles, transparent effects,
  // and skinned/morphed geometry have their own visibility/lifetime rules.
  if(root.isInstancedMesh||root.isSkinnedMesh||root.userData?.foliage||root.userData?.virtualObjects255)return;
  if(root.isMesh&&root.geometry?.attributes?.position&&!root.morphTargetInfluences&&(Array.isArray(root.material)||root.material.type!=='ShaderMaterial')){
   if(!root.geometry.boundingSphere)root.geometry.computeBoundingSphere();
   if(root.geometry.boundingSphere?.radius>0)entries.push(root);
  }
  if(!root.isMesh||root.children.length)for(const child of root.children)scan(child);
 }
 function mute(o){if(o.layers.mask!==0){muted.push([o,o.layers.mask]);o.layers.mask=0;}}
 function active(o,scene){for(let q=o;q;q=q.parent){if(!q.visible||protectedRoots.has(q))return false;if(q===scene)return true;}return false;}
 function prepare(){for(const r of staticRoots)scan(r);}
 function begin(scene,camera,{mode='balanced',pressure=0,viewportHeight=390}={}){
  if(!(mobile||mode==='performance')||mode==='ultra4k'&&pressure<.035)return;
  // Static architecture registry survives zone detach/reattach: active()
  // checks exact ancestors so demolished or hidden meshes are never drawn.
  prepare();
  camera.updateMatrixWorld();pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(pv);
  candidate.length=0;let culled=0,keep=0;
  const scale=Math.max(220,Math.min(650,viewportHeight))*.5/Math.tan(camera.fov*Math.PI/360);
  const hard=mode==='performance'||pressure>.034;
  const near=hard?7:9,far=hard?46:63,small=hard?8:5,limit=hard?340:600;
  for(const m of entries){
   if(m.layers.mask===0||!active(m,scene))continue;
   // matrixWorld was refreshed by the game on the previous render. Static
   // meshes do not move, but rotating door/ownership transforms remain valid.
   sphere.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld);
   const d=center.copy(sphere.center).distanceTo(camera.position),r=sphere.radius;
   if(!frustum.intersectsSphere(sphere))continue;
   const depth=Math.max(.2,d-r),pixels=r*scale/depth;
   // Always retain close detail and large silhouettes; distant fine trim,
   // furniture and facade ornaments are the first to leave the draw queue.
   if(depth>far&&r<2.6||depth>near&&pixels<small){mute(m);culled++;continue;}
   if(depth<=near||r>=2.6){keep++;continue;}
   candidate.push({m,rank:pixels+25/depth});
  }
  // Bound the middle-distance queue, preserving the largest projected
  // geometry. This is deterministic and independent of frame timing.
  candidate.sort((a,b)=>b.rank-a.rank);
  for(let i=Math.max(0,limit-keep);i<candidate.length;i++){mute(candidate[i].m);culled++;}
  stats={culled,kept:keep+Math.min(candidate.length,Math.max(0,limit-keep)),eligible:entries.length};
 }
 function end(){for(const [o,mask] of muted)o.layers.mask=mask;muted.length=0;}
 return {register,protect,prepare,begin,end,metrics:()=>({...stats}),get entries(){return entries},get eligible(){return entries.length}};
}
