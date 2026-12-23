// Peaceful team-space contact in exploration and the royal city.
// Existing collision sweep remains authoritative for buildings and terrain.
// A character already overlapping (e.g. after a switch) can move out, never deeper.
export const BODY_CONTACT_RADII=Object.freeze({ben:.68,reed:.34,sue:.34,torch:.34});
export function permitsFriendlyStep(id,from,to,bodies){
 const r=BODY_CONTACT_RADII[id]??.34;
 for(const q of bodies){
  if(q.id===id||q.visible===false)continue;
  if(Math.abs((to.y||0)-(q.y||0))>1.12)continue;
  const limit=r+(BODY_CONTACT_RADII[q.id]??.34);
  const newDistance=Math.hypot(to.x-q.x,to.z-q.z);
  if(newDistance>=limit-.001)continue;
  const oldDistance=Math.hypot(from.x-q.x,from.z-q.z);
  if(newDistance<oldDistance-1e-5)return false;
 }
 return true;
}
// Bounded positional contact correction for companions that were already
// intersecting. It never pushes the controlled player, and checks their actual
// static-world clearance before applying the correction.
export function separateFriendlyBodies(bodies,dt,canOccupy){
 const maxStep=Math.max(0,Math.min(.05,dt))*2.5;
 const result=bodies.map(x=>({...x}));let contacts=0;
 for(let i=0;i<result.length;i++)for(let j=i+1;j<result.length;j++){
  const a=result[i],b=result[j];if(a.visible===false||b.visible===false||Math.abs((a.y||0)-(b.y||0))>1.12)continue;
  const limit=(BODY_CONTACT_RADII[a.id]??.34)+(BODY_CONTACT_RADII[b.id]??.34);
  let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>=limit-.001)continue;contacts++;
  if(d<.0001){const angle=(i*2+j)*1.91;dx=Math.cos(angle);dz=Math.sin(angle);d=.0001;}
  const n=Math.hypot(dx,dz)||1,step=Math.min(maxStep,(limit-d)*(a.controlled||b.controlled?1:.5));
  for(const [q,sign] of [[a,-1],[b,1]])if(!q.controlled){
   const x=q.x+dx/n*sign*step,z=q.z+dz/n*sign*step;
   if(canOccupy(q,x,z)){q.x=x;q.z=z;}
  }
 }
 return {bodies:result,contacts};
}
