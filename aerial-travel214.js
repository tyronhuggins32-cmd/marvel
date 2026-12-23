// Ordinary fictional traversal only. The configured flight tiers remain intact.
// Use the active world boundary rather than the old King's Crossing footprint.
export function boundaryFlightScale(x,z,dx,dz,limit){
 const roomX=dx*x>0?Math.max(0,limit-.2-Math.abs(x)):Infinity;
 const roomZ=dz*z>0?Math.max(0,limit-.2-Math.abs(z)):Infinity;
 return Math.max(.12,Math.min(1,Math.min(roomX,roomZ)/12));
}
export function explorationFlightDt(rawDt,normalDt,quietTravel){
 if(!quietTravel)return normalDt;
 return Math.max(normalDt,Math.min(.10,Math.max(0,Number.isFinite(rawDt)?rawDt:normalDt)));
}
