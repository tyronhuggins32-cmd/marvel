// Camera readability only. Tree meshes remain registered and do not become
// physical obstacles; a blocking canopy is hidden only during this view.
export function createFoliageClearance(T,roots,scene){
 const records=[];
 for(const root of roots){root.traverse(g=>{if(g.userData?.foliage?.isMesh){const mesh=g.userData.foliage;mesh.geometry.computeBoundingSphere();records.push({root,mesh,hidden:false,visible:mesh.visible});}});}
 const ray=new T.Raycaster(),d=new T.Vector3(),sphere=new T.Sphere(),hits=[];
 function update(cameraPos,focus,enabled=true){
  d.subVectors(focus,cameraPos);const len=d.length();if(len>.001)d.divideScalar(len);
  let blockers=0;
  for(const rec of records){
   if(rec.hidden&&rec.root.parent!==scene){rec.mesh.visible=rec.visible;rec.hidden=false;}
   if(!enabled||rec.root.parent!==scene||!rec.root.visible||len<.1){if(rec.hidden){rec.mesh.visible=rec.visible;rec.hidden=false;}continue;}
   if(rec.hidden)rec.mesh.visible=rec.visible;rec.mesh.updateWorldMatrix(true,false);sphere.copy(rec.mesh.geometry.boundingSphere).applyMatrix4(rec.mesh.matrixWorld);
   ray.set(cameraPos,d);ray.near=0;ray.far=Math.max(.001,len-.28);
   let blocked=false;
   if(ray.ray.intersectsSphere(sphere)){
    hits.length=0;ray.intersectObject(rec.mesh,false,hits);blocked=hits.some(h=>h.distance<ray.far)||sphere.containsPoint(cameraPos);
   }
   if(blocked){if(!rec.hidden)rec.visible=rec.mesh.visible;rec.mesh.visible=false;rec.hidden=true;blockers++;}
   else if(rec.hidden){rec.mesh.visible=rec.visible;rec.hidden=false;}
  }
  return blockers;
 }
 return {update,count:()=>records.length,hidden:()=>records.filter(r=>r.hidden).length};
}
