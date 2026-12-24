// Flight toggle gesture, authored falling poses, and landing presentation.
// The controller integrates gravity and horizontal displacement; no teleport.
export const TORCH_FALL_POSES222=Object.freeze([
 {name:'Skydiving glide',body:1.27,head:-.37,hip:[-.12,-.30],knee:[.64,.49],arms:[-.28,-.36],elbows:[-.35,-.42],spread:[1.14,1.05]},
 {name:'Balanced descent',body:.16,head:.08,hip:[-.22,-.25],knee:[.36,.42],arms:[-.36,-.38],elbows:[-.49,-.46],spread:[.66,.64]},
 {name:'Forward drop',body:.58,head:-.12,hip:[-.40,-.12],knee:[.30,.56],arms:[-.83,-.22],elbows:[-.72,-.32],spread:[.40,.69]},
 {name:'Tucked fall',body:-.24,head:.25,hip:[-.70,-.53],knee:[1.03,.86],arms:[-.93,-.84],elbows:[-1.15,-.92],spread:[.29,.23]},
 {name:'Backwards balance',body:-.43,head:.26,hip:[-.36,-.51],knee:[.50,.61],arms:[-.26,-.70],elbows:[-.59,-.48],spread:[.83,.68]},
 {name:'Side recovery',body:.29,head:.02,hip:[-.10,-.48],knee:[.31,.67],arms:[-.60,-.18],elbows:[-.71,-.43],spread:[.93,.41]}
]);
export function makeTorchFall222(){return {gliding:false,lastTap:-10,held:false,clock:0,falling:false,pose:1,weight:0,landing:0,landStrength:0,landCount:0,dropCount:0};}
export function tickTorchGesture222(s,dt,{active,flying,flame,held,grounded}){
 s.clock+=Math.max(0,dt);let toggle=false;
 if(!active){s.gliding=false;s.falling=false;s.lastTap=-10;s.held=held;s.weight=0;s.landing=0;return false;}
 if(!flame||grounded)s.gliding=false;
 if(held&&!s.held&&flying&&flame){
  if(s.clock-s.lastTap<=.34){s.gliding=true;s.dropCount++;s.lastTap=-10;toggle=true;}
  else s.lastTap=s.clock;
 }else if(!flying&&!s.gliding)s.lastTap=-10;
 s.held=held;return toggle;
}
export function stepTorchFallPose222(s,dt,{active,grounded,flying,vertical,sequence=0}){
 const falling=active&&!grounded&&!flying&&(s.gliding||vertical<-.8);
 if(falling&&!s.falling)s.pose=s.gliding?0:1+Math.abs(sequence)%5;
 s.falling=falling;s.weight+=(Number(falling)-s.weight)*(1-Math.exp(-dt*14));
 if(!active)s.weight=0;
 s.landing=Math.max(0,s.landing-dt);
 const landT=1-s.landing/.82,landEnvelope=s.landing>0?Math.min(1,.40+landT*6)*Math.min(1,(1-landT)*2.5):0;
 return {pose:TORCH_FALL_POSES222[s.pose],weight:s.weight,landing:s.landing>0?landEnvelope*s.landStrength:0};
}
export function registerTorchLanding222(s,speed){
 if(speed<3)return;
 s.landStrength=Math.min(1,.38+speed/18);s.landing=.82;s.landCount++;s.gliding=false;s.falling=false;
}
