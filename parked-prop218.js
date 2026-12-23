// Lightweight cartoon scenery slide. Only empty, pre-placed vehicle props
// are eligible. Moving traffic and characters remain untouched. No damage,
// impact force or physical-car simulation changes.
export function parkedSlide218(prop,from,step,obstacles,occupants=[]){
 if(!prop||!Number.isFinite(prop.x)||!Number.isFinite(prop.z))return null;
 const length=Math.hypot(step.x,step.z);if(length<1e-5)return null;
 const vx=step.x/length,vz=step.z/length;
 const amount=Math.min(length*.72,.06),centerX=prop.x-from.x,centerZ=prop.z-from.z;
 const side=centerX*(-vz)+centerZ*vx>=0?1:-1;
 // A gently yielding scenery object moves sideways into free space rather
 // than launching forward along the player's movement.
 const tries=[[-vz*side,vx*side], [vz*side,-vx*side], [vx,vz]];
 const halfW=prop.w/2,halfD=prop.d/2;
 for(const [ux,uz] of tries){
  const x=prop.x+ux*amount,z=prop.z+uz*amount;
  if(Math.abs(x)>8||Math.abs(z)>23)continue;
  if(obstacles.some(q=>q!==prop&&q.h>.24&&Math.abs(x-q.x)<halfW+q.w/2+.05&&Math.abs(z-q.z)<halfD+q.d/2+.05))continue;
  if(occupants.some(q=>q&&q.y<2.2&&Math.abs(x-q.x)<halfW+.7&&Math.abs(z-q.z)<halfD+.7))continue;
  if(Math.hypot(Math.max(Math.abs(x-from.x)-halfW,0),Math.max(Math.abs(z-from.z)-halfD,0))<.75)continue;
  return {x,z};
 }
 return null;
}
