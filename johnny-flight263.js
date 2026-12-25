// Original fictional superhero traversal: authored 2-key phrases, not
// copies of external game animations. Angles are offsets of the in-game rig.
// [hip L,R; knee L,R; shoulder L,R; elbow L,R; spread L,R;
// ankle L,R; root pitch; chest pitch; head pitch]
// Each phrase has its own breakdown. Loops return to their first key;
// launch, touchdown and stunt phrases make a one-way arc and settle.
const P=(v)=>({hip:v.slice(0,2),knee:v.slice(2,4),shoulder:v.slice(4,6),elbow:v.slice(6,8),spread:v.slice(8,10),ankle:v.slice(10,12),bodyPitch:v[12],chestPitch:v[13],headPitch:v[14]});
const row=(name,family,period,a,b,accent=0)=>Object.freeze({name,family,period,amplitude:.025,...P(a),keys:[P(a),P(b)],accent});
export const FLIGHT_PHRASES263=Object.freeze([
 row('Ignition lunge','accel',.82,[-.28,-.12,.45,.2,-.48,-.7,-.9,-.65,.25,.23,.07,.1,.42,.19,-.14],[-.03,.06,.12,.08,.79,.81,-.1,-.09,.09,.07,.26,.27,1.31,-.09,-.47]),
 row('Left shoulder launch','accel',.95,[-.34,-.11,.54,.2,-1.3,.32,-.68,-.48,.20,.3,.1,.16,.6,.08,-.25],[.02,-.08,.05,.13,-2.35,.83,-.17,-.13,.09,.14,.28,.22,1.25,-.08,-.42]),
 row('Right shoulder launch','accel',.91,[-.11,-.38,.21,.58,.4,-1.4,-.47,-.7,.3,.21,.16,.11,.58,.07,-.21],[-.09,.02,.15,.05,.76,-2.42,-.11,-.14,.13,.09,.24,.27,1.26,-.08,-.45]),
 row('Arms sweep back','accel',.78,[-.18,-.27,.38,.48,-1.12,-.98,-.56,-.62,.37,.32,.12,.14,.62,.12,-.21],[.08,.04,.07,.1,.95,.87,-.14,-.09,.10,.12,.27,.29,1.38,-.13,-.5]),
 row('Dual reach burst','accel',1.04,[-.24,-.18,.42,.35,-.65,-.77,-1.05,-.95,.25,.28,.13,.13,.35,.14,-.11],[-.05,-.06,.12,.14,-2.4,-2.32,-.12,-.19,.17,.12,.27,.25,1.24,.04,-.41]),
 row('Compact comet push','accel',.79,[-.49,-.33,.7,.54,.04,.12,-.98,-.79,.19,.17,.08,.09,.47,.21,-.16],[.05,-.05,.07,.11,.85,.75,-.09,-.12,.055,.10,.3,.26,1.41,-.14,-.49]),
 row('Left wing carve','bankLeft',1.75,[-.12,-.24,.19,.38,-.35,.52,-.22,-.48,.83,.15,.21,.12,1.05,.02,-.33],[-.25,-.1,.41,.17,-1.26,.73,-.45,-.23,.64,.09,.13,.24,.83,.17,-.2],-.36),
 row('Left tucked carve','bankLeft',1.58,[-.27,-.4,.48,.65,-1.4,-.29,-.82,-.71,.28,.28,.13,.1,.93,.13,-.24],[-.1,-.07,.16,.13,-2.1,.64,-.22,-.12,.16,.1,.23,.24,1.22,-.05,-.37],-.21),
 row('Left over shoulder','bankLeft',2.05,[-.04,-.2,.12,.34,-1.85,.23,-.45,-.67,.28,.39,.25,.18,.99,.11,-.29],[-.22,-.31,.36,.55,-.75,.9,-.56,-.22,.95,.16,.13,.12,.84,.08,-.21],-.29),
 row('Left scissors sweep','bankLeft',1.82,[-.38,.02,.62,.09,-.16,.49,-.53,-.47,.7,.14,.08,.26,1.03,.14,-.22],[.02,-.36,.09,.6,-1.5,.31,-.35,-.88,.47,.25,.25,.08,.91,.1,-.3],-.19),
 row('Right wing carve','bankRight',1.78,[-.24,-.12,.38,.19,.52,-.35,-.48,-.22,.15,.83,.12,.21,1.05,.02,-.33],[-.1,-.25,.17,.41,.73,-1.26,-.23,-.45,.09,.64,.24,.13,.83,.17,-.2],.36),
 row('Right tucked carve','bankRight',1.61,[-.4,-.27,.65,.48,-.29,-1.4,-.71,-.82,.28,.28,.1,.13,.93,.13,-.24],[-.07,-.1,.13,.16,.64,-2.1,-.12,-.22,.1,.16,.24,.23,1.22,-.05,-.37],.21),
 row('Right over shoulder','bankRight',2.08,[-.2,-.04,.34,.12,.23,-1.85,-.67,-.45,.39,.28,.18,.25,.99,.11,-.29],[-.31,-.22,.55,.36,.9,-.75,-.22,-.56,.16,.95,.12,.13,.84,.08,-.21],.29),
 row('Right scissors sweep','bankRight',1.86,[.02,-.38,.09,.62,.49,-.16,-.47,-.53,.14,.7,.26,.08,1.03,.14,-.22],[-.36,.02,.6,.09,.31,-1.5,-.88,-.35,.25,.47,.08,.25,.91,.1,-.3],.19),
 row('Falling arrow','dive',1.45,[-.08,-.12,.15,.21,-2.1,-2.29,-.16,-.1,.12,.15,.28,.25,1.19,.04,-.43],[.04,.02,.06,.08,-2.51,-2.4,-.05,-.09,.055,.06,.31,.29,1.49,-.11,-.56]),
 row('Meteor tuck','dive',1.52,[-.45,-.42,.74,.69,-.57,-.63,-1.25,-1.28,.23,.19,.14,.11,1.15,.17,-.35],[-.04,.05,.12,.09,.63,.82,-.1,-.11,.08,.07,.3,.31,1.48,-.1,-.53]),
 row('Falcon fall','dive',1.8,[-.22,-.18,.37,.31,-.39,-.48,-.4,-.35,.91,.79,.2,.25,1.12,.05,-.38],[-.06,.02,.13,.08,.52,.71,-.14,-.14,.25,.18,.29,.3,1.41,-.08,-.47]),
 row('Asymmetric plunge','dive',1.66,[-.27,-.07,.43,.11,-1.6,.63,-.47,-.25,.21,.15,.12,.24,1.18,.03,-.35],[-.02,-.09,.08,.17,.75,-2.24,-.14,-.16,.09,.14,.28,.23,1.42,-.07,-.5]),
 row('Two hand rise','ascend',1.65,[-.2,-.25,.35,.39,-1.85,-1.92,-.54,-.4,.22,.21,.14,.13,-.34,.05,-.14],[-.04,-.08,.12,.15,-2.4,-2.37,-.16,-.19,.12,.12,.24,.23,-.49,-.08,-.22]),
 row('Spiral rise left','ascend',2.1,[-.37,-.03,.6,.1,-1.93,.32,-.31,-.58,.22,.43,.10,.24,-.37,.12,-.15],[-.13,-.22,.28,.35,-.66,-1.75,-.67,-.38,.39,.20,.18,.13,-.18,-.03,-.11],-.18),
 row('Spiral rise right','ascend',2.13,[-.03,-.37,.1,.6,.32,-1.93,-.58,-.31,.43,.22,.24,.1,-.37,.12,-.15],[-.22,-.13,.35,.28,-1.75,-.66,-.38,-.67,.20,.39,.13,.18,-.18,-.03,-.11],.18),
 row('Vertical flame silhouette','ascend',1.42,[-.18,-.1,.34,.18,.55,.66,-.49,-.43,.14,.11,.15,.19,-.22,.08,-.09],[.03,.03,.06,.07,.78,.81,-.07,-.09,.065,.06,.28,.29,-.39,-.08,-.18]),
 row('Controlled parachute','descent',2.15,[-.36,-.29,.57,.48,-.8,-.79,-.39,-.4,.94,.93,.1,.10,.27,.16,.07],[-.16,-.18,.28,.31,-.36,-.45,-.58,-.6,.67,.71,.18,.17,.09,.05,.03]),
 row('Feet-first split','descent',1.83,[-.49,-.08,.66,.12,-.51,-.94,-.68,-.46,.30,.71,.04,.19,.18,.13,.12],[-.19,-.42,.30,.59,-.83,-.32,-.39,-.63,.75,.28,.16,.07,.32,.03,.08]),
 row('Survey descent','descent',2.44,[-.07,-.12,.15,.25,-.23,-.75,-.52,-.9,.63,.25,.19,.13,-.12,.04,.14],[-.27,-.24,.45,.4,-.61,-.36,-.42,-.66,.4,.65,.13,.14,.12,.10,.18]),
 row('Wide reverse flare','brake',1.10,[-.04,.01,.10,.07,.57,.61,-.18,-.21,.14,.15,.25,.24,1.17,-.04,-.31],[-.36,-.41,.56,.68,-1.28,-1.4,-.22,-.19,1.01,.94,.12,.10,.10,.23,.04]),
 row('Knee-up brake','brake',1.0,[-.12,-.16,.27,.31,.48,.36,-.22,-.47,.3,.17,.22,.22,.98,.04,-.27],[-.65,-.11,.93,.23,-.78,-1.5,-.82,-.33,.38,.73,.07,.17,.12,.31,.02]),
 row('Twin palm brake','brake',1.18,[-.05,-.09,.14,.18,.65,.52,-.23,-.34,.17,.21,.27,.22,1.15,-.08,-.37],[-.30,-.28,.51,.47,-1.43,-1.51,-.38,-.40,.67,.68,.13,.11,-.19,.18,.15]),
 row('Side flare halt','brake',1.24,[-.07,-.17,.16,.29,-.45,.61,-.63,-.32,.26,.19,.23,.19,.89,.07,-.20],[-.37,-.23,.58,.35,-.84,-1.2,-.64,-.21,.87,.42,.08,.14,.23,.24,.08],.23),
 row('Low spring departure','launch',.77,[-.62,-.51,1.12,.96,.45,.34,-.44,-.55,.16,.18,-.42,-.38,.14,.19,-.08],[-.09,-.18,.19,.32,-1.9,-.77,-.22,-.36,.19,.21,.2,.16,-.27,.03,-.13]),
 row('Twin flame liftoff','launch',.8,[-.52,-.48,.92,.88,-.41,-.38,-.64,-.6,.23,.24,-.38,-.34,.12,.22,-.09],[-.04,-.06,.13,.15,-2.03,-2.15,-.3,-.28,.21,.18,.24,.22,-.29,-.07,-.17]),
 row('Running step liftoff','launch',.72,[-.42,-.09,.75,.15,-.9,.5,-.76,-.56,.21,.19,-.24,.1,.28,.08,-.08],[-.12,-.28,.22,.43,-2.18,.7,-.16,-.25,.15,.24,.21,.13,-.10,.05,-.13]),
 row('Open sky liftoff','launch',.87,[-.39,-.37,.75,.67,.29,.33,-.37,-.44,.36,.35,-.34,-.32,.08,.17,-.06],[-.15,-.18,.26,.33,-.65,-.75,-.35,-.37,.77,.76,.22,.18,-.38,.10,-.20]),
 row('Three point touch','landing',.82,[-.21,-.2,.38,.32,-.45,-.35,-.52,-.49,.29,.30,.1,.09,.10,.12,.07],[-.65,-.48,1.12,.84,-.82,.27,-.17,-.56,.25,.21,-.41,-.34,.03,.44,-.22]),
 row('Two foot compression','landing',.85,[-.16,-.15,.30,.29,-.25,-.32,-.38,-.37,.29,.31,.08,.10,.04,.04,.1],[-.53,-.54,.96,.98,-.67,-.72,-.55,-.57,.29,.29,-.40,-.39,.0,.38,-.2]),
 row('Offset running landing','landing',.73,[-.31,-.08,.48,.16,-.83,.42,-.59,-.63,.21,.17,.02,.14,.14,.10,-.06],[-.51,-.26,.87,.52,-.36,-.9,-.64,-.31,.29,.27,-.33,-.21,.06,.3,-.09]),
 row('Open arm landing','landing',.89,[-.31,-.30,.48,.47,-.52,-.61,-.42,-.38,.63,.66,.06,.08,-.08,.06,.16],[-.58,-.49,1.02,.93,-.32,-.36,-.45,-.36,.74,.72,-.43,-.38,.01,.24,-.13]),
 row('Left barrel roll','trick',1.18,[-.07,-.12,.17,.21,.47,.41,-.22,-.24,.21,.24,.25,.24,1.10,.04,-.32],[-.31,-.03,.54,.12,-.75,.62,-.77,-.2,.22,.08,.08,.26,.97,.14,-.21],-1),
 row('Right barrel roll','trick',1.18,[-.12,-.07,.21,.17,.41,.47,-.24,-.22,.24,.21,.24,.25,1.10,.04,-.32],[-.03,-.31,.12,.54,.62,-.75,-.2,-.77,.08,.22,.26,.08,.97,.14,-.21],1),
 row('Left corkscrew','trick',1.42,[-.14,-.27,.27,.41,-2.10,.42,-.17,-.51,.18,.27,.22,.15,1.15,.06,-.34],[-.45,-.36,.7,.61,-.81,-1.26,-.82,-.63,.46,.24,.11,.13,.81,.23,-.16],-2),
 row('Right corkscrew','trick',1.42,[-.27,-.14,.41,.27,.42,-2.10,-.51,-.17,.27,.18,.15,.22,1.15,.06,-.34],[-.36,-.45,.61,.7,-1.26,-.81,-.63,-.82,.24,.46,.13,.11,.81,.23,-.16],2),
 row('Forward somersault','trick',1.37,[-.12,-.17,.23,.31,-.44,-.53,-.52,-.46,.22,.25,.16,.13,1.04,.05,-.26],[-.84,-.76,1.32,1.25,-1.17,-1.29,-1.24,-1.33,.18,.2,.04,.06,.88,.26,-.12],3),
 row('Reverse somersault','trick',1.43,[-.2,-.15,.37,.29,-.86,-.71,-.65,-.7,.3,.27,.12,.19,.91,.12,-.13],[-.79,-.87,1.19,1.34,-1.58,-1.39,-.94,-1.04,.21,.17,.05,.04,.73,.3,-.22],-3),
 row('Starburst flourish','trick',1.52,[-.14,-.11,.26,.23,-.44,-.48,-.63,-.66,.25,.25,.16,.18,.78,.07,-.16],[-.31,-.32,.49,.5,-1.75,-1.73,-.16,-.18,1.14,1.14,.13,.13,.24,.16,-.06],0)
]);
export const ease263=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function phraseProgress263(c,age){
 const t=Math.max(0,age/c.period);
 if(['accel','launch'].includes(c.family))return ease263(t);
 if(['landing','trick','brake'].includes(c.family))return ease263(t<.45?t/.45:(1-t)/.55);
 return ease263(1-Math.abs((t%1)*2-1));
}
export function samplePhrase263(c,age){
 const w=phraseProgress263(c,age),[a,b]=c.keys,q={};
 for(const k of Object.keys(a))q[k]=Array.isArray(a[k])?a[k].map((v,i)=>v+(b[k][i]-v)*w):a[k]+(b[k]-a[k])*w;
 return q;
}
export function stuntSpin263(c,age){
 if(c?.family!=='trick')return {roll:0,pitch:0};
 const t=ease263(age/c.period),a=c.accent;
 // The spin is visual only, with endpoints equivalent to the neutral rotation.
 return {roll:Math.abs(a)<=2&&a!==0?Math.sign(a)*Math.PI*2*t:0,pitch:Math.abs(a)===3?Math.sign(a)*Math.PI*2*t:0};
}

// Tuning values in fictional game units. The existing collision integrator
// remains the sole authority for world displacement.
export const TRAVERSAL263=Object.freeze({doubleTap:.32,diveFloor:5,diveMax:36,carryMax:24,carryDecay:9,bankLimit:.61,brakeRate:8});
export function createTraversal263(){return {age:0,descendHeld:false,lastTap:-10,dive:false,carry:0,brake:false,vertical:0,bank:0,roll:0,trickHeld:false};}
export function tickTraversal263(s,dt,{active=false,descend=false,ascend=false,brake=false,altitude=0,vertical=0,speed=0}={}){
 dt=Math.max(0,Math.min(.066,dt));s.age+=dt;
 if(!active){Object.assign(s,{descendHeld:descend,lastTap:-10,dive:false,carry:0,brake:false,vertical:0});return s;}
 if(descend&&!s.descendHeld){
  if(s.age-s.lastTap<=TRAVERSAL263.doubleTap&&altitude>TRAVERSAL263.diveFloor){s.dive=true;s.lastTap=-10;}
  else s.lastTap=s.age;
 }
 s.descendHeld=descend;s.brake=brake;
 if(ascend||brake||altitude<=TRAVERSAL263.diveFloor||!descend)s.dive=false;
 if(s.dive)s.carry=Math.min(TRAVERSAL263.carryMax,s.carry+dt*Math.max(0,-vertical)*.8);
 else s.carry=Math.max(0,s.carry-dt*TRAVERSAL263.carryDecay);
 if(brake)s.carry*=Math.exp(-dt*9);
 s.vertical=s.dive?-TRAVERSAL263.diveMax:0;
 return s;
}
export function traversalAcceleration263(v,w,alignment,tier,brake=false){
 v=Math.max(0,v);w=Math.max(0,w);
 if(brake)return Math.max(45,v*4.5);
 if(w<.12)return Math.max(13,v*.72);
 if(alignment<.45&&v>3)return Math.max(22,v*.92);
 return [25,38,57,82,116][Math.max(0,Math.min(4,Math.round(tier)))];
}
export function flightCamera263(s,dt,{active=false,bank=0,speed=0,reduced=false,brake=false,trick=0}={}){
 const target=active&&!reduced?Math.max(-TRAVERSAL263.bankLimit,Math.min(TRAVERSAL263.bankLimit,bank*.55+Math.sin(trick)*.16))*Math.min(1,speed/12):0;
 s.roll+=(target-s.roll)*(1-Math.exp(-dt*6));
 return {roll:s.roll,distance:active?3.3+Math.min(3.1,speed*.025)+(brake?.55:0):6.6,
  fov:active?Math.min(90,60+speed*.22):58};
}

// Optional free-flight challenge, no damage or progression authority.
// Reward completed maneuvers and continued motion; a collision breaks streak.
export function createSkyFlow263(){return {score:0,best:0,chain:0,window:0,stunt:false,dive:false,bankTime:0,bankAwarded:false,distance:0,notice:'',noticeAge:0};}
export function stepSkyFlow263(s,dt,{active=false,speed=0,bank=0,stunt=false,dive=false,brake=false,blocked=false,positionDelta=0,allow=true}={}){
 dt=Math.max(0,Math.min(.066,dt));s.window=Math.max(0,s.window-dt);s.noticeAge=Math.max(0,s.noticeAge-dt);
 if(!s.window)s.chain=0;
 if(!active||!allow||blocked){s.stunt=false;s.dive=false;s.bankTime=0;s.bankAwarded=false;if(blocked||!active){s.chain=0;s.window=0;}return s;}
 const award=(name,points)=>{s.chain=Math.min(8,s.chain+1);s.window=7;s.score+=Math.round(points*(1+(s.chain-1)*.2));s.best=Math.max(s.best,s.score);s.notice=name;s.noticeAge=2.2;};
 if(s.stunt&&!stunt&&!brake)award('AERIAL FLOURISH',120);
 if(s.dive&&!dive&&!brake&&speed>8)award('MOMENTUM RELEASE',90);
 if(Math.abs(bank)>.26&&speed>8&&!stunt&&!brake){s.bankTime+=dt;if(s.bankTime>.48&&!s.bankAwarded){s.bankAwarded=true;award('FLAME CARVE',55);}}
 else{s.bankTime=0;s.bankAwarded=false;}
 s.distance+=Math.max(0,positionDelta);
 if(s.distance>=75){s.distance%=75;award('SKYLINE FLOW',25);}
 s.stunt=stunt;s.dive=dive;return s;
}
