// Conservative per-source visibility for large render batches. Original
// geometry and mission ownership are never changed. A padded camera frustum
// avoids corner popping; shadow casters remain whenever a shadow pass runs.
export function createRenderClip274(T){
 const frustum=new T.Frustum(),projection=new T.Matrix4(),eye=new T.Vector3();
 let enabled=false,shadowPass=false,casters=null;
 function prepare(camera,shadow=false,shadowFrusta=null){enabled=!!camera;shadowPass=shadow;casters=shadowFrusta;if(!camera)return;camera.updateMatrixWorld();projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(projection);eye.setFromMatrixPosition(camera.matrixWorld);}
 function bounds(mesh){const g=mesh.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const s=g.boundingSphere?.clone();if(!s||!Number.isFinite(s.radius))return null;s.applyMatrix4(mesh.matrixWorld);s.radius+=.35+s.radius*.12;return s;}
 function visible(record){return !enabled||!record.sphere||record.o.castShadow&&shadowPass&&(!casters||casters.some(f=>f.intersectsSphere(record.sphere)))||record.sphere.center.distanceToSquared(eye)<(record.sphere.radius+2)**2||frustum.intersectsSphere(record.sphere);}
 return {prepare,bounds,visible};
}
