// First-person, world-space field notebook. Dwell only when a nearby physical
// detail is in the direction of the player's view; no automatic waypoint award.
export const FIELD_DETAILS262=Object.freeze({
 crown:[-26.0,1.82,-43.3],ground:[-28.0,.10,-45.4],repetition:[-22.75,1.62,-46.17],
 inlet:[-27.87,.83,-48.8],valve:[-30.55,.76,-50.5],liquid:[-29.87,.31,-50.5]
});
export function fieldAim262(q,x,y,z,yaw,pitch){
 const point=FIELD_DETAILS262[q?.id];if(!point)return {focused:false,score:0};
 const dx=point[0]-x,dy=point[1]-y,dz=point[2]-z,len=Math.hypot(dx,dy,dz)||1;
 const score=(-Math.sin(yaw)*Math.cos(pitch)*dx-Math.sin(pitch)*dy-Math.cos(yaw)*Math.cos(pitch)*dz)/len;
 return {focused:score>.89,score,point};
}
export function fieldPose262(T,{position,yaw,pitch,speed,phase}){
 const bob=Math.sin(phase*2)*Math.min(.025,speed*.008);
 const eye=position.clone().add(new T.Vector3(0,1.59+bob,0));
 const look=eye.clone().add(new T.Vector3(-Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(4));
 return {eye,look};
}
