// Surface-aware, soft contact shadows in one instanced draw. Non-physical
// presentation only: respects actor position, floor support, and altitude.
export function createGrounding272(T,scene,texture,capacity=64){
 const g=new T.PlaneGeometry(1,1),fade=new T.InstancedBufferAttribute(new Float32Array(capacity),1);g.setAttribute('contactFade272',fade);
 const m=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,opacity:1,polygonOffset:true,polygonOffsetFactor:-1});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float contactFade272; varying float vContactFade272;').replace('#include <begin_vertex>','#include <begin_vertex>\nvContactFade272=contactFade272;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vContactFade272;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=vContactFade272;');};m.customProgramCacheKey=()=> 'soft-surface-contact272';
 const mesh=new T.InstancedMesh(g,m,capacity);mesh.name='Soft actor and vehicle contact shading';mesh.count=0;mesh.frustumCulled=false;mesh.renderOrder=1;scene.add(mesh);const pos=new T.Vector3(),temp=new T.Object3D(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
 function update(items,camera,floorAt,{dynamicShadow=false}={}){
  let i=0;for(const item of items){if(i>=capacity)break;const root=item.root;if(!root?.visible||!root.parent)continue;pos.setFromMatrixPosition(root.matrixWorld);if(pos.distanceTo(camera.position)>50)continue;
   const floor=floorAt(pos,item),height=Math.max(0,pos.y-floor);if(!Number.isFinite(floor)||height>2.8)continue;
   temp.position.set(pos.x,floor+.017,pos.z);temp.quaternion.copy(q.setFromAxisAngle(up,root.rotation.y)).multiply(flat);const stretch=1+height*.24;temp.scale.set((item.w??1.12)*stretch,(item.d??.82)*stretch,1);temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);fade.setX(i,(dynamicShadow?.35:.78)*Math.max(0,1-height/2.8));i++;
  }mesh.count=i;mesh.instanceMatrix.needsUpdate=true;fade.needsUpdate=true;mesh.updateMatrixWorld(true);
 }
 return {mesh,update};
}
