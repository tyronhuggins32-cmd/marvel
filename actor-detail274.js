// Resolve authored head LOD before render-only packing, not halfway through
// WebGL's object traversal. Detail is measured in projected screen pixels.
// Full facial geometry stays for close conversations/cinematics.
export function createActorDetail274(T){
 const sphere=new T.Sphere(),eye=new T.Vector3(),states=[],masks=[],cache=new WeakMap(),outlineCache=new WeakMap();
 let count=0,saved=0,outlines=0,outlineTriangles=0;
 function begin(roots,camera,height,illustrated=true){
  count=0;saved=0;outlines=0;outlineTriangles=0;camera.updateMatrixWorld();camera.getWorldPosition(eye);
  const focal=height*.5/Math.tan(camera.fov*Math.PI/360);
  for(const r of roots){if(!r?.visible||!r.parent)continue;let lods=cache.get(r);if(!lods){lods=[];r.traverse(o=>{if(o.isLOD&&o.userData.npcHeadDetail252&&o.levels.length===2)lods.push(o)});cache.set(r,lods);}
   if(illustrated){let list=outlineCache.get(r);if(!list){list=[];r.traverse(o=>{if(o.isMesh&&o.material?.isMeshBasicMaterial&&o.material.side===T.BackSide&&/silhouette|contour|outline|comic ink/i.test(o.name)&&o.geometry?.attributes.position)list.push(o)});outlineCache.set(r,list);}
    for(const o of list){if(!o.visible||o.layers.mask===0)continue;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingSphere)continue;sphere.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);const d=Math.max(.1,sphere.center.distanceTo(eye)-sphere.radius),pixels=2*sphere.radius*focal/d;
     // Screen-space depth contours preserve the silhouette; retain the
     // original 3D ink shell for close-ups and cinematic camera approaches.
     if(d>2.5&&pixels<175){masks.push([o,o.layers.mask]);o.layers.mask=0;outlines++;outlineTriangles+=(g.index?.count??g.attributes.position.count)/3;}}
   }
   for(const lod of lods){const full=lod.levels[0].object,far=lod.levels[1].object,g=full.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingSphere)continue;sphere.copy(g.boundingSphere).applyMatrix4(full.matrixWorld);const d=Math.max(.1,sphere.center.distanceTo(eye)-sphere.radius),pixels=2*sphere.radius*focal/d;
    const low=pixels<(far.visible?88:72);states.push([lod,lod.autoUpdate,full.visible,far.visible]);lod.autoUpdate=false;full.visible=!low;far.visible=low;if(low){count++;saved+=(g.index.count-far.geometry.index.count)/3;}
   }
  }
 }
 function end(){for(const [o,mask] of masks)o.layers.mask=mask;masks.length=0;for(const [lod,auto,near,far] of states){lod.autoUpdate=auto;lod.levels[0].object.visible=near;lod.levels[1].object.visible=far;}states.length=0;}
 return {begin,end,metrics:()=>({faces:count,savedTriangles:saved,outlines,outlineTriangles})};
}
