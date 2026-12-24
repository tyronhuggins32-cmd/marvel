// 2.31 continuous textured human neck: no second exposed flat-colored ring.
// Only neck vertices below the jaw are reshaped; the approved face and its
// UVs/expressions are retained. Neck-base anchoring is presentation-only.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export function fitJohnnyNeck231(T,geo){
 const p=geo.attributes.position;
 let changed=0,max=0;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(y>=-.138)continue;
  // Fit the actual anatomy into the uniform opening. The old taper was
  // too narrow and far behind the collar, requiring a visibly different
  // orange body ring. Blend continuously from the underjaw to an oval base.
  const blend=smooth(-.138,-.161,y),base=smooth(-.161,-.205,y);
  // Scale the actual neck cross section continuously instead of projecting
  // all of its points onto a new ellipse (which creates pinched normals).
  const nx=x*(1+.145*blend+.24*base);
  const nz=(z+.014)*(1+.40*blend+.18*base)-.014+.015*blend+.003*base;
  max=Math.max(max,Math.hypot(nx-x,nz-z));if(Math.abs(nx-x)+Math.abs(nz-z)>1e-7)changed++;
  p.setXYZ(i,nx,y,nz);
 }
 p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 return {changed,maxDisplacement:max};
}
export function createJohnnyNeckFollow231(T,geo,head,neckTop,neckBase){
 head.updateWorldMatrix(true,false);
 const rest=geo.attributes.position.array.slice(),restN=geo.attributes.normal.array.slice(),ids=[];
 const a0=new T.Matrix4().copy(neckBase.matrixWorld).invert().multiply(head.matrixWorld);
 const a1=new T.Matrix4().copy(neckTop.matrixWorld).invert().multiply(head.matrixWorld);
 for(let i=0;i<rest.length/3;i++){
  const y=rest[3*i+1],wb=smooth(-.140,-.167,y),wt=(1-wb)*smooth(-.125,-.150,y);
  if(wb+wt>1e-5)ids.push({i,wb,wt,wh:1-wb-wt});
 }
 const inv=new T.Matrix4(),mb=new T.Matrix4(),mt=new T.Matrix4(),nb=new T.Matrix3(),nt=new T.Matrix3(),q0=new T.Vector3(),q1=new T.Vector3(),q2=new T.Vector3(),q3=new T.Vector3();
 function sync(){
  head.updateWorldMatrix(true,false);
  inv.copy(head.matrixWorld).invert();
  mb.copy(inv).multiply(neckBase.matrixWorld).multiply(a0);
  mt.copy(inv).multiply(neckTop.matrixWorld).multiply(a1);
  nb.getNormalMatrix(mb);nt.getNormalMatrix(mt);
  const p=geo.attributes.position,n=geo.attributes.normal;
  for(const {i,wb,wt,wh} of ids){
   q0.fromArray(rest,i*3);
   q1.copy(q0).applyMatrix4(mb).multiplyScalar(wb);
   q2.copy(q0).applyMatrix4(mt).multiplyScalar(wt);q3.copy(q0).multiplyScalar(wh).add(q1).add(q2);
   p.setXYZ(i,q3.x,q3.y,q3.z);
   q0.fromArray(restN,i*3);q1.copy(q0).applyMatrix3(nb).multiplyScalar(wb);q2.copy(q0).applyMatrix3(nt).multiplyScalar(wt);
   q3.copy(q0).multiplyScalar(wh).add(q1).add(q2).normalize();n.setXYZ(i,q3.x,q3.y,q3.z);
  }
  p.needsUpdate=n.needsUpdate=true;
 }
 return {sync,vertexCount:ids.length};
}
