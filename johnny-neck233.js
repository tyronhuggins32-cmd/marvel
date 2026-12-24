// Posterior-only contour correction and longer pose-following blend. Front
// jaw/neck, source skin UVs and the existing collar attachment remain intact.
import {fitJohnnyNeck231} from './johnny-neck231.js?v=231';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const posterior=(z)=>1-smooth(-.018,.028,z);
export function fitJohnnyNeck233(T,geo){
 const previous=fitJohnnyNeck231(T,geo),p=geo.attributes.position;
 let changed=0,peak=0;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(y>=-.055||z>=.028||Math.abs(x)>.094)continue;
  const back=posterior(z)*(1-smooth(.082,.094,Math.abs(x))),zone=smooth(-.055,-.101,y);
  // Narrow the side walls of the posterior cervical silhouette and let
  // the lower end naturally flare back into the unchanged shoulder yoke.
  const middle=zone*(1-smooth(-.152,-.190,y));
  const base=smooth(-.162,-.199,y);
  const nx=x*(1-back*(.159*middle+.038*base));
  // The old fit drew the lower nape forward. Restore a gentle posterior
  // trapezius ramp that remains buried beneath the white collar.
  const center=smooth(-.065,-.099,y)*(1-smooth(-.153,-.195,y));
  const spine=Math.exp(-((x/.024)*(x/.024)))*center;
  const nz=z+back*(.0018*center-.0030*spine-.0072*base);
  const d=Math.hypot(nx-x,nz-z);if(d>1e-7)changed++;
  peak=Math.max(peak,d);p.setXYZ(i,nx,y,nz);
 }
 p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 return {...previous,posteriorChanged:changed,posteriorPeak:peak};
}
export function createJohnnyNeckFollow233(T,geo,head,neckTop,neckBase){
 head.updateWorldMatrix(true,false);
 const rest=geo.attributes.position.array.slice(),restN=geo.attributes.normal.array.slice(),ids=[];
 const a0=new T.Matrix4().copy(neckBase.matrixWorld).invert().multiply(head.matrixWorld);
 const a1=new T.Matrix4().copy(neckTop.matrixWorld).invert().multiply(head.matrixWorld);
 for(let i=0;i<rest.length/3;i++){
  const y=rest[3*i+1],z=rest[3*i+2],back=posterior(z)*smooth(-.120,-.145,y);
  const oldB=smooth(-.140,-.167,y),oldT=(1-oldB)*smooth(-.125,-.150,y);
  const nextB=smooth(-.132,-.191,y),nextT=(1-nextB)*smooth(-.118,-.158,y);
  const wb=oldB+(nextB-oldB)*back,wt=oldT+(nextT-oldT)*back;
  if(wb+wt>1e-5)ids.push({i,wb,wt,wh:1-wb-wt});
 }
 const inv=new T.Matrix4(),mb=new T.Matrix4(),mt=new T.Matrix4(),nb=new T.Matrix3(),nt=new T.Matrix3(),q0=new T.Vector3(),q1=new T.Vector3(),q2=new T.Vector3(),q3=new T.Vector3();
 function sync(){
  head.updateWorldMatrix(true,false);inv.copy(head.matrixWorld).invert();
  mb.copy(inv).multiply(neckBase.matrixWorld).multiply(a0);mt.copy(inv).multiply(neckTop.matrixWorld).multiply(a1);
  nb.getNormalMatrix(mb);nt.getNormalMatrix(mt);
  const p=geo.attributes.position,n=geo.attributes.normal;
  for(const {i,wb,wt,wh} of ids){
   q0.fromArray(rest,i*3);q1.copy(q0).applyMatrix4(mb).multiplyScalar(wb);q2.copy(q0).applyMatrix4(mt).multiplyScalar(wt);
   q3.copy(q0).multiplyScalar(wh).add(q1).add(q2);p.setXYZ(i,q3.x,q3.y,q3.z);
   q0.fromArray(restN,i*3);q1.copy(q0).applyMatrix3(nb).multiplyScalar(wb);q2.copy(q0).applyMatrix3(nt).multiplyScalar(wt);
   q3.copy(q0).multiplyScalar(wh).add(q1).add(q2).normalize();n.setXYZ(i,q3.x,q3.y,q3.z);
  }
  p.needsUpdate=n.needsUpdate=true;
 }
 return {sync,vertexCount:ids.length};
}
