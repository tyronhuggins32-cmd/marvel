// Virtual map occupancy only. Place game props and actors on clear ground.
export function isOpenMapPoint(x,z,solids,{radius=.7,y=0,bound=66,occupied=[]}={}){
 if(Math.abs(x)+radius>bound||Math.abs(z)+radius>bound)return false;
 if(solids.some(o=>o.h>y+.12&&Math.abs(x-o.x)<o.w/2+radius&&Math.abs(z-o.z)<o.d/2+radius))return false;
 return !occupied.some(q=>Math.hypot(x-q.x,z-q.z)<radius+(q.radius??.6));
}
export function findOpenMapPoint(x,z,solids,opts={}){
 if(isOpenMapPoint(x,z,solids,opts))return {x,z};
 for(const r of [1.25,2.5,3.75,5,6.25,7.5,10,12]){
  for(let i=0;i<16;i++){const a=Math.PI*2*i/16,nx=x+Math.cos(a)*r,nz=z+Math.sin(a)*r;if(isOpenMapPoint(nx,nz,solids,opts))return {x:nx,z:nz};}
 }
 return null;
}
