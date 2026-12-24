// Rebuild the visible human neck profile and matching costume opening.
// Face, ears, jaw, hair, bone hierarchy, flame anatomy and garment patterns
// are retained. The yoke's skinned trim follows the new body shell.
import {fitJohnnyNeck233,createJohnnyNeckFollow233} from './johnny-neck233.js?v=233';
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2));
export function fitJohnnyNeck236(T,geo){
 const prior=fitJohnnyNeck233(T,geo),p=geo.attributes.position;
 let changed=0,peak=0;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  // Avoid the face and mandible. Begin posterior taper underneath the
  // occiput; the front throat starts below the preserved chin silhouette.
  const posterior=(1-smooth(-.022,.028,z))*(1-smooth(.083,.101,Math.abs(x))),front=1-posterior;
  const blend=smooth(-.062,-.112,y)*posterior+smooth(-.135,-.165,y)*front;
  if(blend<=0)continue;
  // A broad, gently flared cervical column instead of a narrow hourglass.
  // Reduce only the rear skull-to-neck block and the old lower-neck bulge.
  const nape=bell(y,-.120,.041),bulge=bell(y,-.182,.025);
  const nx=x*(1-.090*posterior*nape*blend-.125*bulge*smooth(-.146,-.177,y));
  const recess=posterior*(.018*nape+.005*bell(y,-.147,.032));
  const throat=front*.004*bell(y,-.156,.025);
  const nz=z+blend*(recess-throat);
  const d=Math.hypot(nx-x,nz-z);if(d>1e-7)changed++;peak=Math.max(peak,d);p.setXYZ(i,nx,y,nz);
 }
 p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 return {...prior,neckChanged:changed,neckPeak:peak};
}
export function refitJohnnyCollar236(T,geo){
 const p=geo.attributes.position,rest=geo.attributes.johnnyRestPosition;
 let changed=0,peak=0;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),sx=Math.abs(rest.getX(i)),ry=rest.getY(i);
  const w=smooth(1.465,1.570,ry)*(1-smooth(.076,.182,sx));
  if(w<=0)continue;
  // Lower the stiff upright collar at the throat by ~1.6 cm and round
  // the opening into the chest. The hidden cloth cap remains tucked.
  const dy=-.016*w;
  const tuck=smooth(1.573,1.625,ry)*(1-smooth(.070,.115,sx));
  const nx=x*(1-.18*tuck),nz=z*(1-.18*tuck),ny=y+dy;
  const d=Math.hypot(nx-x,dy,nz-z);if(d>1e-7)changed++;peak=Math.max(peak,d);p.setXYZ(i,nx,ny,nz);
 }
 p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 return {changed,peak};
}
export const createJohnnyNeckFollow236=createJohnnyNeckFollow233;
