// Fictional superhero game traversal. All values are tuned for this game's
// compressed map; the existing swept collision solver owns displacement.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const angle=(v)=>Math.atan2(Math.sin(v),Math.cos(v));
const approach=(a,b,rate,dt)=>a+(b-a)*(1-Math.exp(-rate*dt));
export function createFreeflow264(){return {active:false,boost:0,cooldown:0,held:false,reverse:false,turnRate:0,airYaw:0,wall:null,skim:false,ascent:false,rebound:false,reboundTime:0,reboundX:0,reboundZ:0,dropTap:-10,dropClock:0,dropHeld:false,landingDrop:false,mode:'hover',roll:0,distance:3.3,fov:60,flare:0,landing:0,landingSpeed:0,drag:0,velocity:{x:0,z:0},steps:0};}

// Query only registered gameplay solids. Roof/ground height is the highest
// surface below the virtual player's feet; facade normals stay outside solids.
export function virtualSurface264(p,solids,floor=0){
 let wall=null,ground=floor;
 for(const o of solids){
  if(!Number.isFinite(o.h)||o.h<.12||!Number.isFinite(o.x+o.z+o.w+o.d))continue;
  const a=p.x-o.x,b=p.z-o.z,ex=Math.max(0,Math.abs(a)-o.w/2),ez=Math.max(0,Math.abs(b)-o.d/2),dist=Math.hypot(ex,ez);
  if(dist<.33&&o.h<=p.y+.1)ground=Math.max(ground,o.h);
  if(o.h<p.y+1.05||dist<=.001||dist>1.55)continue;
  const nx=Math.sign(a)*ex/dist,nz=Math.sign(b)*ez/dist;
  if(!wall||dist<wall.dist)wall={nx,nz,dist};
 }
 return {ground,wall};
}
export function stepFreeflowInput264(s,dt,{active=false,boostHeld=false,inputX=0,inputZ=0,screenZ=0,speed=0,bodyYaw=0,altitude=0,ground=0,wall=null,ascend=false,descend=false,dive=false,brake=false,blocked=false,takeoff=false}={}){
 dt=clamp(dt,0,.066);s.cooldown=Math.max(0,s.cooldown-dt);s.boost=Math.max(0,s.boost-dt);s.landing=Math.max(0,s.landing-dt);s.reboundTime=Math.max(0,s.reboundTime-dt);s.dropClock+=dt;
 if(!active){
  s.active=false;s.held=boostHeld;s.boost=0;s.reverse=false;s.wall=null;s.ascent=s.skim=s.rebound=false;s.reboundTime=0;s.dropTap=-10;s.dropHeld=false;s.landingDrop=false;s.turnRate=0;s.flare=approach(s.flare,0,10,dt);s.mode='ground';return s;
 }
 if(!s.active){s.airYaw=bodyYaw;s.reverse=false;s.turnRate=0;s.active=true;}
 const press=boostHeld&&!s.held;s.held=boostHeld;s.wall=wall;s.ascent=!!(wall&&ascend&&!brake&&!blocked);s.rebound=false;
 if(brake||blocked||dive){s.boost=0;s.reboundTime=0;}
 else if(press&&s.cooldown<=0){s.boost=.66;s.cooldown=1.08;}
 const magnitude=Math.min(1,Math.hypot(inputX,inputZ));
 const forwardDot=magnitude>.01?(Math.sin(s.airYaw)*inputX+Math.cos(s.airYaw)*inputZ)/magnitude:0;
 // Stick-back selects reverse only when the camera-relative input is actually
 // behind the current body. The travel vector and facing are separate.
 if(s.reverse){if(screenZ<.2||Math.abs(forwardDot)<.33||brake||dive)s.reverse=false;}
 else if(screenZ>.60&&forwardDot<-.63&&magnitude>.25&&!ascend&&!dive&&!brake)s.reverse=true;
 let tx=inputX,tz=inputZ;
 if(s.ascent){const inward=Math.min(0,tx*wall.nx+tz*wall.nz);tx-=inward*wall.nx;tz-=inward*wall.nz;}
 if(wall&&press&&s.boost>0&&(tx*wall.nx+tz*wall.nz>.28||magnitude<.1)){
  s.reboundX=wall.nx;s.reboundZ=wall.nz;s.reboundTime=.33;
 }
 if(s.reboundTime>0&&!ascend){s.rebound=true;tx=s.reboundX;tz=s.reboundZ;}
 if(s.boost>0&&magnitude<.1&&!s.ascent&&!s.rebound){tx=Math.sin(s.airYaw);tz=Math.cos(s.airYaw);}
 const requestedHeading=Math.hypot(tx,tz)>.06?Math.atan2(tx,tz):s.airYaw;
 const facing=s.reverse?s.airYaw:requestedHeading,err=angle(facing-s.airYaw);
 const goalRate=clamp(err*9,-8,8);s.turnRate=approach(s.turnRate,goalRate,13,dt);
 s.airYaw+=clamp(s.turnRate*dt,-Math.abs(err),Math.abs(err));
 // Holding descend near a support while moving engages a low glide instead
 // of repeatedly hitting a floor. Release descend to settle when slow.
 const clearance=altitude-ground;
 if(descend&&!s.dropHeld){if(clearance<2.3&&s.dropClock-s.dropTap<.45)s.landingDrop=true;else s.dropTap=s.dropClock;}
 s.dropHeld=descend;if(ascend||brake||blocked||clearance>2.8||!descend)s.landingDrop=false;
 s.skim=!s.landingDrop&&!dive&&!ascend&&!brake&&!blocked&&descend&&speed>5.0&&clearance>.28&&clearance<2.25;
 s.flare=approach(s.flare,brake?.8:s.boost>0?1:dive?.12:s.ascent?.86:magnitude*.45,8,dt);
 s.mode=blocked?'contact':brake?'brake':dive?'dive':s.rebound?'rebound':s.ascent?'wall-ascent':s.boost>0?'flash-boost':s.skim?'skim':s.reverse?'reverse':speed>4&&Math.abs(err)>.3?'drift':speed>4?'cruise':'hover';
 s.inputX=tx;s.inputZ=tz;s.bank=clamp(-s.turnRate*.21,-1.10,1.10)*clamp(speed/12,0,1);
 if(takeoff){s.mode='launch';s.flare=Math.max(.85,s.flare);}
 return s;
}

// Fixed 60 Hz game step. Speed and travel direction blend independently,
// retaining lateral travel through a turn rather than replacing its vector.
export function stepFreeflowVelocity264(s,dt,vx,vz,targetX,targetZ,{tier=1,brake=false,blocked=false,dive=false}={}){
 dt=clamp(dt,0,.066);let speed=Math.hypot(vx,vz),target=Math.hypot(targetX,targetZ);
 if(blocked){s.velocity.x=s.velocity.z=0;return s.velocity;}
 if(brake){const next=Math.max(0,speed-Math.max(40,speed*4.5)*dt),m=next/Math.max(.001,speed);s.drag=1;s.velocity.x=vx*m;s.velocity.z=vz*m;return s.velocity;}
 if(target<.02){const next=Math.max(0,speed-(speed*.82+4.2)*dt),m=next/Math.max(.001,speed);s.velocity.x=vx*m;s.velocity.z=vz*m;return s.velocity;}
 const acceleration=[26,40,58,85,115][clamp(Math.round(tier),0,4)]*(s.boost>0?2.05:1);
 const currentHeading=speed>.15?Math.atan2(vx,vz):Math.atan2(targetX,targetZ),goal=Math.atan2(targetX,targetZ);
 const diff=angle(goal-currentHeading);
 if(s.reverse&&Math.abs(diff)>1.9&&speed>.15){
  const next=Math.max(0,speed-(acceleration+speed*1.6)*dt),m=next/speed;
  s.velocity.x=vx*m;s.velocity.z=vz*m;return s.velocity;
 }
 const turnLimit=(2.65+1.75*clamp(1-speed/36,0,1)+(s.boost>0?.65:0))*dt;
 const heading=currentHeading+clamp(diff,-turnLimit,turnLimit);
 const rate=target>speed?acceleration:Math.max(15,speed*.95);
 const next=speed+clamp(target-speed,-rate*dt,rate*dt);
 s.steps++;s.velocity.x=Math.sin(heading)*next;s.velocity.z=Math.cos(heading)*next;
 return s.velocity;
}
export function virtualVertical264(s,ordinary,p,ground){
 if(s.ascent)return Math.max(ordinary,23);
 if(s.landingDrop)return -5.6;
 if(s.skim)return clamp((ground+.72-p.y)*5.5,-6.5,4);
 return ordinary;
}
export function freeflowLanding264(s,speed,vertical,magnitude){
 if(speed<7||vertical>9||magnitude<.35)return false;
 s.landing=.42;s.landingSpeed=Math.min(speed,10.5);return true;
}
export function freeflowCamera264(s,dt,{active=false,reduced=false,speed=0,vertical=0,bank=0,stunt=0,safe=1}={}){
 const flare=s.boost>0?1:0;
 const distance=3.2+Math.min(3,speed*.026)+flare*.48+(s.skim?.50:0);
 s.distance=approach(s.distance,active?distance:6.6,active?5:10,dt);
 s.fov=approach(s.fov,active?60+Math.min(28,speed*.24)+flare*2:58,7,dt);
 const wanted=active&&!reduced?clamp(bank*.57+Math.sin(stunt)*.13,-.61,.61)*clamp(speed/9,0,1):0;
 s.roll=approach(s.roll,wanted,7,dt);
 return {roll:s.roll,distance:s.distance,fov:s.fov,pitch:active&&!reduced?clamp(-vertical*.007,-.18,.18):0,pulse:active&&!reduced?flare*.012:0};
}
