// Evaluate the actual skinned visible foot surfaces after all pose layers.
// Landing height is solved from geometry, not accumulated per-frame crouch
// offsets. This adjusts render pose only, never the player's collider.
export function createJohnnySole224(T,meshes,root,actor){
 const samples=meshes.filter(m=>m?.isSkinnedMesh).map(m=>{
  const p=m.geometry.attributes.position,ids=[];for(let i=0;i<p.count;i++)if(p.getY(i)<.085)ids.push(i);
  return {m,ids};
 });
 const v=new T.Vector3();let last={bottom:null,correction:0,count:samples.reduce((n,s)=>n+s.ids.length,0)};
 function measure(){
  actor.updateMatrixWorld(true);let min=Infinity;
  for(const {m,ids} of samples){if(!m.visible)continue;m.skeleton.update();
   const p=m.geometry.attributes.position;
   for(const i of ids){v.fromBufferAttribute(p,i);m.applyBoneTransform(i,v);v.applyMatrix4(m.matrixWorld);min=Math.min(min,v.y);}
  }return min;
 }
 return {seat(floor,{landing=false}={}){
   const bottom=measure();if(!Number.isFinite(bottom))return last;
   // Do not lift an already planted ordinary stride. During a landing
   // maintain contact with the resolved plane through the entire crouch.
   const delta=floor+.009-bottom,correction=landing?Math.max(-.21,Math.min(.5,delta)):Math.max(0,Math.min(.24,delta));
   actor.position.y+=correction;actor.updateMatrixWorld(true);
   last={bottom:bottom+correction,correction,count:last.count};return last;
  },measure,metrics:()=>last};
}
