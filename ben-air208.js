// Ben Grimm ordinary jump/landing presentation — output is a visual pose only.
// Player movement, jump height, input handling, ground tests and gameplay rules
// remain authoritative in the caller. All angles are in radians, lengths metres.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const finite=(n,d=0)=>Number.isFinite(n)?n:d;
const ease=n=>{const x=clamp(n);return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;
const damping=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
const r=(time,lean,head,leftShoulder,rightShoulder,leftElbow,rightElbow,leftSpread,rightSpread,depth,leftOffset,rightOffset,toe)=>[
 time,lean,head,leftShoulder,rightShoulder,leftElbow,rightElbow,leftSpread,rightSpread,depth,leftOffset,rightOffset,toe
];
// Six authored trajectories, not the same pose played at different rates.
// Every takeoff, apex and descent has a distinct silhouette and leg placement.
// The seventh trajectory is a passive tumble-free fall from a ledge.
export const BEN_ORDINARY_AIR_CLIPS=Object.freeze({
 standing:Object.freeze([
  r(0,-.05,.04,-.38,-.33,-.48,-.42,.14,.14,.66,.05,-.04,-.04),
  r(.14,.15,-.07,-1.03,-.68,-.30,-.45,.19,.20,.723,.095,-.10,.10),
  r(.34,.055,-.04,-.47,-.40,-.55,-.46,.19,.17,.67,.11,-.075,.06),
  r(.52,-.045,.03,-.47,-.34,-.86,-.72,.20,.19,.57,.18,-.12,-.04),
  r(.72,.08,.08,-.29,-.43,-.62,-.52,.18,.16,.645,.08,-.12,-.11),
  r(1,.15,.11,-.63,-.50,-.60,-.47,.20,.20,.715,.11,-.065,-.13)
 ]),
 forward:Object.freeze([
  r(0,.11,-.01,-.33,-.62,-.56,-.45,.11,.16,.665,.16,-.12,-.02),
  r(.13,.20,-.09,-.94,-.35,-.24,-.57,.16,.13,.716,-.13,.19,.11),
  r(.34,.12,-.06,-.73,-.19,-.62,-.73,.16,.14,.65,-.12,.23,.035),
  r(.50,.045,.01,-.38,-.22,-.84,-.66,.20,.17,.58,.10,-.12,-.06),
  r(.75,.19,.065,-.35,-.56,-.54,-.32,.17,.21,.655,.14,-.17,-.09),
  r(1,.225,.095,-.34,-.76,-.65,-.40,.17,.23,.709,.20,-.08,-.12)
 ]),
 running:Object.freeze([
  r(0,.17,-.05,-.24,-.75,-.49,-.40,.11,.14,.625,-.18,.23,-.035),
  r(.15,.25,-.10,-.42,-1.04,-.72,-.25,.18,.10,.712,.20,-.22,.13),
  r(.30,.18,-.08,-.21,-.79,-.87,-.53,.19,.12,.625,.24,-.22,.065),
  r(.51,.095,-.025,-.23,-.36,-.83,-.90,.14,.21,.575,.19,-.15,-.01),
  r(.69,.14,.045,-.54,-.30,-.48,-.73,.15,.18,.625,.10,-.17,-.07),
  r(1,.20,.08,-.86,-.26,-.41,-.79,.21,.16,.705,-.08,.23,-.13)
 ]),
 'short-charge':Object.freeze([
  r(0,-.12,.09,-.53,-.39,-.63,-.56,.20,.16,.60,.05,-.09,-.03),
  r(.16,.17,-.055,-1.02,-.72,-.22,-.31,.15,.18,.725,.08,-.05,.125),
  r(.35,.035,-.03,-.64,-.47,-.60,-.43,.16,.20,.66,.17,-.08,.055),
  r(.54,-.045,.06,-.31,-.32,-.77,-.69,.19,.18,.585,.15,-.12,-.04),
  r(.79,.115,.04,-.44,-.55,-.70,-.47,.20,.17,.655,-.05,.18,-.10),
  r(1,.14,.10,-.62,-.44,-.57,-.63,.21,.19,.705,.12,-.13,-.12)
 ]),
 'medium-charge':Object.freeze([
  r(0,-.18,.07,-.51,-.56,-.75,-.61,.22,.20,.58,-.08,.09,-.04),
  r(.12,.16,-.11,-1.28,-.69,-.17,-.35,.16,.21,.728,.13,-.10,.15),
  r(.29,.07,-.055,-.73,-.20,-.33,-.44,.19,.23,.685,.18,-.20,.065),
  r(.51,-.075,.015,-.54,0,-.46,-.32,.24,.18,.565,.18,-.18,-.05),
  r(.80,.12,.07,-.23,-.58,-.37,-.53,.19,.23,.655,.12,-.17,-.11),
  r(1,.22,.095,-.60,-.58,-.71,-.53,.23,.19,.709,.09,-.075,-.11)
 ]),
 'maximum-charge':Object.freeze([
  r(0,-.2,.12,-.49,-.57,-.83,-.79,.23,.21,.545,.035,-.04,-.03),
  r(.12,.24,-.14,-1.29,-1.19,-.19,-.29,.23,.20,.729,.10,-.095,.16),
  r(.27,.08,-.085,-.90,-.55,-.36,-.64,.21,.16,.693,.12,-.18,.11),
  r(.47,-.05,.01,-.72,-.25,-.83,-.76,.23,.21,.545,.19,-.19,-.025),
  r(.64,.015,.07,0,-.46,-.44,-.38,.23,.20,.585,.12,-.15,-.07),
  r(.83,.17,.06,-.54,-.64,-.60,-.63,.21,.22,.655,-.07,.12,-.10),
  r(1,.245,.12,-.76,-.53,-.69,-.65,.25,.23,.705,.13,-.1,-.15)
 ]),
 'ledge-fall':Object.freeze([
  r(0,.10,.04,-.21,-.35,-.45,-.40,.15,.19,.70,-.07,.08,-.02),
  r(.5,.04,.02,-.22,-.26,-.32,-.40,.18,.19,.69,.13,-.08,-.03),
  r(.72,.14,.09,-.56,-.27,-.63,-.44,.24,.21,.635,-.10,.12,-.08),
  r(1,.23,.14,-.74,-.65,-.70,-.64,.26,.24,.69,.14,-.11,-.14)
 ])
});
const LANDING={
 low:{duration:.44,frames:[[0,.025,.13,.06,-.46,-.34,-.44,-.38,.18,.15],[.20,.075,.17,.10,-.47,-.35,-.62,-.46,.17,.15],[.53,.04,.07,.06,-.21,-.19,-.38,-.33,.12,.13],[1,0,0,0,-.08,-.08,-.22,-.22,.10,.10]]},
 medium:{duration:.65,frames:[[0,.035,.17,.09,-.53,-.46,-.49,-.40,.19,.16],[.21,.145,.22,.12,-.57,-.50,-.78,-.67,.22,.19],[.47,.103,.14,.07,-.31,-.36,-.66,-.48,.18,.16],[.77,.028,.035,.02,-.17,-.12,-.37,-.29,.13,.12],[1,0,0,0,-.08,-.08,-.22,-.22,.10,.10]]},
 heavy:{duration:.92,frames:[[0,.055,.20,.11,-.63,-.56,-.56,-.52,.22,.20],[.17,.215,.30,.16,-.78,-.65,-.90,-.74,.25,.23],[.42,.173,.20,.11,-.55,-.40,-.73,-.65,.22,.20],[.73,.065,.08,.035,-.25,-.22,-.48,-.38,.16,.14],[1,0,0,0,-.08,-.08,-.22,-.22,.10,.10]]},
 moving:{duration:.58,frames:[[0,.035,.17,.07,-.77,-.30,-.48,-.65,.18,.13],[.25,.11,.21,.08,-.44,-.23,-.70,-.62,.19,.14],[.49,.065,.13,.04,-.29,-.42,-.41,-.53,.12,.18],[.76,.026,.08,.01,-.13,-.31,-.32,-.27,.13,.11],[1,0,0,0,-.08,-.08,-.22,-.22,.10,.10]]},
 emergency:{duration:1.04,frames:[[0,.06,.20,.12,-.55,-.48,-.51,-.58,.21,.22],[.17,.235,.31,.17,-.76,-.47,-.76,-.97,.28,.22],[.35,.18,.23,.13,-.66,-.32,-.89,-.65,.26,.20],[.58,.105,.10,.09,-.31,-.52,-.55,-.54,.18,.24],[.81,.035,.035,.03,-.12,-.25,-.29,-.40,.10,.17],[1,0,0,0,-.08,-.08,-.22,-.22,.10,.10]]}
};
export const BEN_LANDING_STYLES=Object.freeze(Object.keys(LANDING));
// Shape-preserving Hermite interpolation keeps moving limbs moving through
// adjacent keys instead of visibly pausing at each authored panel.
function sampleRows(rows,p){
 p=clamp(p);let i=1;while(i<rows.length-1&&p>rows[i][0])i++;
 const a=rows[i-1],b=rows[i],h=Math.max(.00001,b[0]-a[0]),t=clamp((p-a[0])/h),t2=t*t,t3=t2*t;
 const tangent=(k,j)=>{if(k<=0||k>=rows.length-1)return 0;
  const l=(rows[k][j]-rows[k-1][j])/(rows[k][0]-rows[k-1][0]),r=(rows[k+1][j]-rows[k][j])/(rows[k+1][0]-rows[k][0]);
  return l*r<=0?0:2*l*r/(l+r);
 };
 return a.slice(1).map((v,n)=>{const j=n+1,w=b[j];return clamp((2*t3-3*t2+1)*v+(t3-2*t2+t)*h*tangent(i-1,j)+(-2*t3+3*t2)*w+(t3-t2)*h*tangent(i,j),Math.min(v,w),Math.max(v,w));});
}
export function sampleBenOrdinaryAir208(name,p){
 const [lean,head,sl,sr,el,er,spL,spR,depth,l,r,toe]=sampleRows(BEN_ORDINARY_AIR_CLIPS[name]||BEN_ORDINARY_AIR_CLIPS.standing,p);
 return {lean,head,shoulder:[sl,sr],elbow:[el,er],spread:[spL,spR],depth,offset:[l,r],toe,drop:0};
}
export function sampleBenLanding208(name,p){
 const clip=LANDING[name]||LANDING.low,[drop,lean,head,sl,sr,el,er,spL,spR]=sampleRows(clip.frames,p);
 return {drop,lean,head,shoulder:[sl,sr],elbow:[el,er],spread:[spL,spR],depth:.71,offset:[0,0],toe:0,duration:clip.duration};
}
// Comic-style display panels for the already-existing air special. These
// only describe a silhouette and have no effect on actions, hit tests,
// timing windows, collider, movement, or game balance.
const POUND_AIR224=[
 r(0,.03,.02,-.33,-.38,-.67,-.63,.22,.23,.62,.13,-.11,0),
 r(.27,-.13,.05,-.97,-.66,-.95,-.86,.31,.27,.55,.13,-.15,.04),
 r(.61,.22,-.06,-.68,-.86,-.73,-.87,.28,.29,.55,.10,-.13,-.04),
 r(1,.35,-.12,-.49,-.59,-.44,-.55,.25,.27,.60,.08,-.12,-.07)
];
const POUND_RECOVERY224=[
 [0,.13,.35,-.10,-.49,-.59,-.44,-.55,.25,.27],
 [.15,.235,.46,-.17,-.56,-.73,-.78,-.70,.26,.25],
 [.35,.205,.30,-.09,-.34,-.54,-.72,-.66,.22,.23],
 [.58,.105,.17,-.045,-.28,-.36,-.49,-.39,.17,.16],
 [.80,.035,.06,0,-.14,-.19,-.34,-.29,.12,.14],
 [1,0,0,0,-.08,-.08,-.22,-.22,.10,.10]
];
export function sampleBenGroundArt224(progress,recovering=false){
 if(recovering){const [drop,lean,head,sl,sr,el,er,spL,spR]=sampleRows(POUND_RECOVERY224,progress);
  return {drop,lean,head,shoulder:[sl,sr],elbow:[el,er],spread:[spL,spR],depth:.71,offset:[.06,-.08],toe:0};
 }
 const [lean,head,sl,sr,el,er,spL,spR,depth,l,r,toe]=sampleRows(POUND_AIR224,progress);
 return {lean,head,shoulder:[sl,sr],elbow:[el,er],spread:[spL,spR],depth,offset:[l,r],toe,drop:0};
}
function neutral(){
 return {phase:'ground',variant:'standing',active:false,weight:0,drop:0,lean:0,head:0,shoulder:[-.08,-.08],elbow:[-.22,-.22],spread:[.10,.10],depth:.71,offset:[0,0],toe:0,contactPulse:0,impactKind:null};
}
export function createBenAir208(){
 return {grounded:true,phase:'ground',age:0,variant:'standing',chargePeak:0,holdAge:0,lastVertical:0,launchReference:7.2,airAge:0,landingStyle:null,landingAge:0,impactSpeed:0,poundAge:0,poundVisual:false,pose:neutral()};
}
function jumpStyle(charge,speed,vertical){
 if(vertical<-.1)return 'ledge-fall';
 if(charge>=.80)return 'maximum-charge';
 if(charge>=.42)return 'medium-charge';
 if(charge>=.16)return 'short-charge';
 if(speed>4.4)return 'running';
 if(speed>1.15)return 'forward';
 return 'standing';
}
function landingStyle(s,speed,velocity){
 if((s.variant==='ledge-fall'&&velocity>7.8)||velocity>=25.5)return 'emergency';
 if(velocity>=12.4)return 'heavy';
 if(speed>2.35)return 'moving';
 if(velocity>=6.1)return 'medium';
 return 'low';
}
function chargePose(c,holdAge){
 const q=ease(c),anticipation=ease(holdAge/.19);
 return {drop:anticipation*(.055+.18*q),lean:.055+.21*q,head:-.025-.105*q,shoulder:[-.11-.12*q,-.15-.29*q],elbow:[-.28-.48*q,-.31-.53*q],spread:[.13+.12*q,.14+.12*q],depth:.705,offset:[.04,-.04],toe:0};
}
function blendPose(out,target,dt,speed=18){
 for(const key of ['lean','head','drop','depth','toe'])out[key]=damping(out[key],target[key]??0,speed,dt);
 for(const key of ['shoulder','elbow','spread','offset'])for(let i=0;i<2;i++)out[key][i]=damping(out[key][i],target[key][i],speed,dt);
}
export function stepBenAir208(s,dt,input={}){
 dt=clamp(finite(dt),0,.075);
 const grounded=input.grounded!==false,enabled=input.active!==false,vertical=finite(input.vertical),horizontal=Math.max(0,finite(input.horizontal)),charge=clamp(finite(input.charge)),charging=!!input.charging||charge>.015;
 if(!enabled){
  // Clear prior visual history on character switch or an existing ability.
  if(s.pose.active)Object.assign(s,createBenAir208());
  return s.pose;
 }
 const out=s.pose;
 let target=neutral(),weight=0,phase='ground',pulse=0,impactKind=null,rate=18;
 const pounding=!!input.pound&&!grounded,recovering=grounded&&finite(input.poundRecovery)>0;
 if(pounding||recovering){
  if(!s.poundVisual)s.poundAge=0;
  s.poundVisual=true;s.poundAge+=dt;s.landingStyle=null;s.holdAge=0;s.chargePeak=0;
  if(pounding){phase='comic descent';target=sampleBenGroundArt224(clamp(s.poundAge/.20));weight=1;rate=25;s.lastVertical=vertical;}
  else {const t=clamp(1-finite(input.poundRecovery)/1.15);phase=t<.30?'comic landing':'comic recovery';target=sampleBenGroundArt224(t,true);weight=1-ease((t-.59)/.41);rate=28;pulse=Math.sin(Math.PI*clamp(t/.3));}
 }else if(!grounded){
  s.poundVisual=false;
  if(s.grounded){
   s.variant=jumpStyle(Math.max(charge,s.chargePeak),horizontal,vertical);
   s.airAge=0;
   s.launchReference=s.variant==='ledge-fall'?Math.max(5,Math.abs(vertical)):Math.max(5,finite(input.launchSpeed,7.2),vertical);
   s.landingStyle=null;s.holdAge=0;
  }
  s.airAge+=dt;
  s.launchReference=Math.max(s.launchReference,vertical);
  const norm=clamp(vertical/Math.max(5,s.launchReference),-1,1);
  // Directly follows physics velocity, so a changed jump height never desyncs
  // with pose phases. A short time window makes the initial extension flow.
  const u=norm>=0?.08+.42*(1-norm):.50+.50*(-norm);
  phase=s.airAge<.16&&vertical>.1?'takeoff':norm>.14?'ascent':norm>-.16?'apex':'descent';
  target=sampleBenOrdinaryAir208(s.variant,u);weight=1;rate=25;
  // Bounded direction adjustments express the actual airborne drift.
  const forward=clamp(finite(input.localZ),-1,1),side=clamp(finite(input.localX),-1,1);
  target.lean=clamp(target.lean+forward*.032,-.25,.31);
  target.offset[0]=clamp(target.offset[0]+side*.035,-.27,.27);
  target.offset[1]=clamp(target.offset[1]-side*.035,-.27,.27);
  s.lastVertical=vertical;
 }else{
  s.poundVisual=false;
  if(!s.grounded){
   s.impactSpeed=Math.max(Math.abs(Math.min(0,s.lastVertical)),Math.max(0,finite(input.landingSpeed)));
   s.landingStyle=landingStyle(s,horizontal,s.impactSpeed);
   s.landingAge=0;s.chargePeak=0;s.holdAge=0;
  }
  if(charging){
   s.holdAge+=dt;s.chargePeak=Math.max(charge,s.chargePeak);
   if(s.landingStyle)s.landingStyle=null;
   phase=s.holdAge<.18&&charge<.18?'anticipation':'charge';
   target=chargePose(charge,s.holdAge);weight=ease(s.holdAge/.16);rate=17;
  }else if(s.landingStyle){
   const duration=LANDING[s.landingStyle].duration;
   s.landingAge+=dt;
   const t=clamp(s.landingAge/duration);
   target=sampleBenLanding208(s.landingStyle,t);
   weight=1-ease((t-.43)/.57);
   phase=t<.38?'landing':'recovery';
   rate=30;
   impactKind=s.landingStyle;
   pulse=ease(t/.09)*(1-ease((t-.12)/.34));
   if(t>=1)s.landingStyle=null;
  }else{
   s.holdAge=0;s.chargePeak=0;s.lastVertical=0;
  }
 }
 s.grounded=grounded;
 s.age=phase===s.phase&&phase!=='ground'?s.age+dt:0;s.phase=phase;
 blendPose(out,target,dt,rate);
 out.weight=damping(out.weight,weight,phase==='ground'?20:26,dt);
 if(phase==='ground'&&out.weight<.001)out.weight=0;
 out.active=true;out.phase=phase;out.variant=s.variant;out.impactKind=impactKind;out.contactPulse=pulse;
 return out;
}
export function benAir208Metrics(s){
 return {phase:s.phase,variant:s.variant,landing:s.pose.impactKind,airAge:s.airAge,weight:s.pose.weight,drop:s.pose.drop,impactSpeed:s.impactSpeed};
}

// Use the actual skinned lower mesh (not just an ankle marker) when a
// stationary airborne-recovery pose is planted. The minimum signed
// distance ensures the silhouette itself does not disappear into the floor.
// This measures rendering only; the caller corrects a child art group.
const benSoleGauge224=new WeakMap();
export function measureBenLowerSkin224(T,mesh,surfaceAt){
 let data=benSoleGauge224.get(mesh);
 if(!data){
  const a=mesh.geometry.attributes.position,ids=[];
  for(let i=0;i<a.count;i++){const y=a.getY(i);if(y<.20||(y<.65&&i%4===0))ids.push(i);}
  data={ids,point:new T.Vector3()};benSoleGauge224.set(mesh,data);
 }
 mesh.updateMatrixWorld(true);let min=Infinity;const cellHeights=new Map();
 for(const i of data.ids){
  mesh.getVertexPosition(i,data.point);data.point.applyMatrix4(mesh.matrixWorld);
  const x=data.point.x,z=data.point.z,key=Math.floor(x*10)+':'+Math.floor(z*10);
  if(!cellHeights.has(key))cellHeights.set(key,surfaceAt(x,z).y);
  min=Math.min(min,data.point.y-cellHeights.get(key));
 }
 return min;
}
