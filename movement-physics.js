// Shared velocity-driven character locomotion. Input supplies desired speed only;
// position changes exclusively through acceleration, velocity and collision sweep.
// A hard stop/teleport is reserved for scene setup and scripted chapter transitions.
const motionByActor=new WeakMap();
export function clearMotion(actor){motionByActor.delete(actor);}
export function approachVelocity(current,target,limit){return current+Math.max(-limit,Math.min(limit,target-current));}
export function stepBody(actor,dt,desiredX,desiredZ,canOccupy,options={}){
 const position=actor.position,accel=options.acceleration??7.5,brake=options.braking??11.5,max=options.maxSpeed??6;
 const state=motionByActor.get(actor)||{vx:0,vz:0,vy:0};motionByActor.set(actor,state);
 dt=Math.max(0,Math.min(.05,Number.isFinite(dt)?dt:0));
 if(!dt)return {speed:0,vx:state.vx,vz:state.vz};
 desiredX=Number.isFinite(desiredX)?desiredX:0;desiredZ=Number.isFinite(desiredZ)?desiredZ:0;
 const want=Math.hypot(desiredX,desiredZ);if(want>max){desiredX=desiredX*max/want;desiredZ=desiredZ*max/want;}
 const dx=desiredX-state.vx,dz=desiredZ-state.vz,len=Math.hypot(dx,dz),limit=(want>.01?accel:brake)*dt;
 if(len>limit&&len>0){state.vx+=dx/len*limit;state.vz+=dz/len*limit;}else{state.vx=desiredX;state.vz=desiredZ;}
 const startX=position.x,startZ=position.z,steps=Math.max(1,Math.ceil(Math.hypot(state.vx,state.vz)*dt/.075)),h=dt/steps;
 for(let i=0;i<steps;i++){
  const nx=position.x+state.vx*h,nz=position.z+state.vz*h;
  if(!canOccupy||canOccupy(nx,position.z))position.x=nx;else state.vx=0;
  if(!canOccupy||canOccupy(position.x,nz))position.z=nz;else state.vz=0;
 }
 const actualX=(position.x-startX)/dt,actualZ=(position.z-startZ)/dt,speed=Math.hypot(actualX,actualZ);
 if(speed>.025&&actor.rotation){const angle=Math.atan2(actualX,actualZ)+(options.facingOffset??0),delta=Math.atan2(Math.sin(angle-actor.rotation.y),Math.cos(angle-actor.rotation.y));actor.rotation.y+=Math.max(-dt*(options.turnRate??7),Math.min(dt*(options.turnRate??7),delta));}
 return {speed,vx:state.vx,vz:state.vz};
}
export function steerBody(actor,dt,x,z,pace,stopDistance,canOccupy,options={}){
 const dx=x-actor.position.x,dz=z-actor.position.z,d=Math.hypot(dx,dz);
 const stoppingSpeed=Math.min(pace,Math.sqrt(2*(options.braking??11.5)*Math.max(0,d-stopDistance)));
 return stepBody(actor,dt,d>.001?dx/d*stoppingSpeed:0,d>.001?dz/d*stoppingSpeed:0,canOccupy,options);
}
export function stepHeight(actor,dt,targetHeight,acceleration=8,maxSpeed=5){
 dt=Math.max(0,Math.min(.05,dt));const state=motionByActor.get(actor)||{vx:0,vz:0,vy:0};motionByActor.set(actor,state);
 const delta=targetHeight-actor.position.y,desired=Math.sign(delta)*Math.min(maxSpeed,Math.sqrt(2*acceleration*Math.abs(delta)));
 state.vy=approachVelocity(state.vy,desired,acceleration*dt);
 const next=actor.position.y+state.vy*dt;if(Math.sign(targetHeight-next)!==Math.sign(delta)){actor.position.y=targetHeight;state.vy=0;}else actor.position.y=Math.max(0,next);
}
