// Batches carry many original casters. Keep exactly the camera-visible
// sources plus any source that can contribute to a directional shadow map.
// If another shadow type is present, conservatively keep every caster.
export function directionalShadowFrusta276(T,scene,renderer){
 if(!renderer.shadowMap.enabled||!(renderer.shadowMap.autoUpdate||renderer.shadowMap.needsUpdate))return null;
 const frusta=[];let unknown=false;
 scene.traverseVisible(o=>{
  if(!o.isLight||!o.castShadow)return;
  if(!o.isDirectionalLight||typeof o.shadow?.updateMatrices!=='function'){unknown=true;return;}
  o.shadow.updateMatrices(o);
  const cam=o.shadow.camera,projection=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  frusta.push(new T.Frustum().setFromProjectionMatrix(projection));
 });
 return unknown||!frusta.length?null:frusta;
}
