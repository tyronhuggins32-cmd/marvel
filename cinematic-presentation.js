// Camera-only presentation. Never changes input, velocity, player position,
// collision or game state. Rendered camera still uses the world's swept bounds.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const damp=(a,b,rate,dt)=>a+(b-a)*(1-Math.exp(-rate*dt));
export function createCinemaDirector(){return {motion:0,ground:0,journey:0,shot:0,frame:0,settle:0};}
export function stepCinemaDirector(s,dt,{speed=0,flight=false,active=false,transform=null,aiming=false,reduced=false,grounded=true}={}){
 dt=clamp(Number.isFinite(dt)?dt:0,0,.05);
 const cinematic=!reduced&&!aiming;
 const q=transform===null?0:clamp(transform);
 // Anticipation -> reveal -> held hero portrait -> return, with zero
 // camera offset at either endpoint. No abrupt camera cuts or camera lock.
 const envelope=cinematic&&active&&transform!==null?ease(q/.21)*ease((1-q)/.25):0;
 s.shot=damp(s.shot,envelope,13,dt);
 s.motion=damp(s.motion,cinematic?clamp(speed/9):0,4.0,dt);
 s.ground=damp(s.ground,cinematic&&grounded&&!flight?1:0,5,dt);
 s.journey=damp(s.journey,cinematic?1:0,4,dt);
 s.frame=damp(s.frame,s.shot*.92,10,dt);
 return {shot:aiming||reduced?0:s.shot,frame:aiming||reduced?0:s.frame,
  moving:s.motion,ground:s.ground,journey:reduced?0:s.journey,
  // max offset .30m. Small velocity lead places the moving hero in context.
  lead:cinematic?(flight?.035:.025)*s.motion:0,
  lens:cinematic?(flight?0:-4*s.ground+2*s.motion):0,
  proximity:cinematic?(flight?0:1.50*s.ground-.40*s.motion):0,
  orbit:active?(-.69+.40*ease(q)):0,
  lowAngle:active?.16+.30*ease(q):.35,
  reveal:envelope,
 };
}
