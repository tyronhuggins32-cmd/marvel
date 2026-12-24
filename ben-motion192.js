// Character presentation / virtual superhero movement. Render poses use only
// the game's existing physics state. No hit windows, aiming, or damage rules.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export const BEN_SPRINT_MULTIPLIER221=1.25*1.15;
export function benRunSpeed(momentum){return (6.2+3.1*clamp(momentum))*BEN_SPRINT_MULTIPLIER221;}
export const BEN_JUMP_GRAVITY=18.2;
export function benJumpSpeed(charge){return 7.2+16.1*clamp(charge);}
export function sampleBenLeap({vertical=0,launchSpeed=7.2,age=0,pound=false}={}){
 const v=clamp(vertical/Math.max(5,launchSpeed),-1,1),rise=Math.max(0,v),fall=Math.max(0,-v),mid=1-Math.max(rise,fall);
 const launch=1-ease(age/.28);
 if(pound)return {phase:'falling',lean:.23,head:-.10,shoulder:[-.57,-.73],elbow:[-.55,-.65],spread:[.18,.18],hips:[.05,-.05],knee:[.58,.60],depth:.52,offset:[-.06,.06],toe:.04};
 // Exaggerated comic aerial silhouettes: clear takeoff, tucked apex, confident
 // descent. Deliberately different from the old symmetrical raised-arm hold.
 return {phase:rise>.28?'launch':fall>.34?'descent':'apex',lean:.20*rise-.065*mid+.24*fall,head:-.07*rise+.12*fall,
  shoulder:[-.24-.78*rise-.34*mid-.48*fall,-.11-.32*rise-.52*mid-.35*fall],
  elbow:[-.38-.36*mid-.16*fall,-.21-.52*mid-.22*fall],
  spread:[.16+.10*mid,.12+.12*mid],
  depth:.71-.11*mid-.09*fall,
  offset:[.16+.17*mid+.08*launch,-.17-.10*mid+.06*fall],
  toe:.12*rise-.10*fall,
 };
}
export function supportedPelvis({hips=.85,sole=.105,L=.38,M=.36,targets=[]}={}){
 let top=Infinity;
 for(const f of targets){if(!f.contact)continue;const reach=Math.max(.002,(L+M-.004)**2-(f.z||0)**2-(f.x||0)**2);top=Math.min(top,Math.sqrt(reach)-(hips-sole)+(f.lift||0));}
 return Number.isFinite(top)?clamp(top,-.23,.05):.035;
}
export function contactCorrection(error){return clamp(Number.isFinite(error)?error:0,-.16,.16)*.86;}
// New graphic panel proportions, from broad low stance to an asymmetric
// self-contained superhuman flourish, then quiet reset. The keyed values
// affect only the visible presentation of an already existing ability.
export function sampleBenClobber(t){
 t=clamp(t);const dip=Math.sin(Math.PI*ease(Math.min(1,t/.37))),burst=ease((t-.29)/.27)*(1-ease((t-.65)/.35));
 return {drop:.16*dip+.05*burst,lean:.12*dip+.20*burst,
  shoulders:[-.23-.32*dip-1.15*burst,-.16-.44*dip-.56*burst],
  elbows:[-.48-.51*dip-.02*burst,-.35-.30*dip-.20*burst],
  spread:[.24+.16*dip,.21+.12*dip],phase:t<.28?'gather':t<.64?'panel':'settle'};
}
