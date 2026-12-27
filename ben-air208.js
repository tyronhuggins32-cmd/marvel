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
  r(0,.12,-.07,.25,.18,-.53,-.48,.17,.16,.60,.04,-.08,-.03),
  r(.13,-.12,-.07,-1.16,-.92,-.17,-.24,.18,.20,.728,-.05,-.10,.15),
  r(.29,-.04,-.02,-.78,-.47,-.46,-.52,.20,.23,.65,.17,-.08,.055),
  r(.52,.08,.055,-.37,-.22,-.91,-.68,.22,.20,.55,.21,-.14,-.06),
  r(.76,.16,.04,-.14,-.64,-.63,-.48,.21,.25,.65,-.05,.18,-.10),
  r(1,.22,.10,-.62,-.44,-.70,-.64,.23,.23,.705,.12,-.13,-.12)
 ]),
 'medium-charge':Object.freeze([
  r(0,.22,-.12,.28,.22,-.57,-.64,.22,.20,.58,-.08,.09,-.04),
  r(.15,-.15,-.12,-1.52,-1.20,-.14,-.19,.22,.24,.729,.13,-.11,.16),
  r(.32,-.03,-.04,-.93,-.40,-.43,-.68,.21,.25,.67,.20,-.20,.075),
  r(.51,.10,.03,-.54,-.16,-.86,-.74,.24,.25,.535,.22,-.20,-.05),
  r(.72,.19,.06,-.18,-.44,-.46,-.78,.22,.25,.61,.12,-.17,-.11),
  r(1,.265,.115,-.60,-.58,-.81,-.68,.25,.23,.709,.09,-.075,-.11)
 ]),
 'maximum-charge':Object.freeze([
  r(0,.24,-.14,.32,.26,-.68,-.73,.22,.21,.545,.035,-.04,-.03),
  r(.14,-.17,-.14,-1.67,-1.52,-.16,-.19,.24,.22,.729,-.04,-.10,.17),
  r(.30,-.045,-.085,-1.22,-.69,-.34,-.58,.23,.20,.685,.15,-.19,.11),
  r(.49,.11,.015,-.62,-.28,-.89,-.82,.25,.23,.515,.23,-.22,-.035),
  r(.64,.055,.07,-.20,-.48,-.81,-.58,.25,.24,.55,.19,-.16,-.07),
  r(.83,.21,.085,-.43,-.66,-.65,-.74,.23,.24,.645,-.07,.16,-.10),
  r(1,.29,.12,-.82,-.62,-.81,-.74,.26,.25,.705,.13,-.10,-.15)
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
 r(0,.025,.01,-.42,-.51,-.72,-.65,.22,.23,.62,.13,-.11,0),
 r(.23,-.13,-.08,-1.42,-1.18,-.58,-.69,.28,.26,.525,.17,-.19,.04),
 r(.54,.11,.025,-1.02,-.81,-.86,-.79,.29,.29,.53,.16,-.17,-.06),
 r(.79,.27,.08,-.73,-.57,-.83,-.70,.25,.28,.57,.10,-.13,-.08),
 r(1,.32,.12,-.51,-.62,-.68,-.59,.25,.26,.65,.08,-.12,-.10)
];
const POUND_RECOVERY224=[
 [0,.105,.33,.08,-.51,-.62,-.68,-.59,.25,.26],
 [.13,.245,.44,.15,-.73,-.64,-.97,-.88,.29,.26],
 [.30,.23,.34,.10,-.63,-.49,-.84,-.81,.28,.24],
 [.49,.15,.22,.07,-.36,-.32,-.70,-.54,.21,.19],
 [.68,.07,.09,.02,-.19,-.23,-.48,-.36,.17,.15],
 [.87,.018,.025,0,-.08,-.10,-.29,-.23,.12,.12],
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
 return {phase:'ground',variant:'standing',active:false,weight:0,drop:0,lean:0,head:0,shoulder:[-.08,-.08],elbow:[-.22,-.22],spread:[.10,.10],depth:.71,offset:[0,0],toe:0,contactPulse:0,impactKind:null,secondary:{abdomen:0,chest:0,twist:0,clavicle:0,wrist:0}};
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
 const load=ease((c-.18)/.82);
 return {drop:anticipation*(.055+.19*q),lean:.07+.26*q,head:-.025-.115*q,shoulder:[-.14+.46*load,-.16+.41*load],elbow:[-.31-.40*q,-.34-.44*q],spread:[.145+.13*q,.15+.12*q],depth:.705,offset:[.05,-.06],toe:0};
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
  if(pounding){phase='comic descent';const drawn=clamp(.68*ease(s.poundAge/.35)+.32*ease(Math.max(0,-vertical)/32));target=sampleBenGroundArt224(drawn);weight=1;rate=18;s.lastVertical=vertical;}
  else {const t=clamp(1-finite(input.poundRecovery)/1.15);phase=t<.30?'comic landing':'comic recovery';target=sampleBenGroundArt224(t,true);weight=1-ease((t-.66)/.34);rate=22;pulse=Math.sin(Math.PI*clamp(t/.3));}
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
  const flightU=norm>=0?.14+.36*(1-norm):.50+.50*(-norm);
  const u=s.airAge<.18&&norm>0?mix(.06,flightU,ease(s.airAge/.18)):flightU;
  phase=s.airAge<.18&&vertical>.1?'takeoff':norm>.14?'ascent':norm>-.16?'apex':'descent';
  target=sampleBenOrdinaryAir208(s.variant,u);weight=1;rate=25;
  // Bounded direction adjustments express the actual airborne drift.
  const forward=clamp(finite(input.localZ),-1,1),side=clamp(finite(input.localX),-1,1);
  target.lean=clamp(target.lean+forward*.032,-.25,.34);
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
 // Exaggerated, non-colliding comic silhouettes on the actual upper-body
 // rig. These channels extend the existing authored pelvis/limb tracks.
 const asym=out.shoulder[0]-out.shoulder[1],lift=clamp(-(.5*(out.shoulder[0]+out.shoulder[1]))/1.65);
 out.secondary={abdomen:clamp(-out.lean*.15,-.055,.055),chest:clamp(-out.lean*.22-lift*.025,-.09,.06),twist:clamp(asym*.16,-.095,.095),clavicle:clamp(lift*.07+out.drop*.09,0,.075),wrist:clamp((out.toe*.30)-out.drop*.12,-.07,.07)};
 return out;
}
export function applyBenAirArt255(rig,pose){
 const a=pose?.secondary,w=pose?.active?clamp(pose.weight):0;if(!a||w<.001)return;
 rig.abdomen.rotation.x=mix(rig.abdomen.rotation.x,a.abdomen,w);
 rig.chest.rotation.x=mix(rig.chest.rotation.x,a.chest,w);
 rig.chest.rotation.y=mix(rig.chest.rotation.y,a.twist,w);
 for(let i=0;i<2;i++){
  const side=i?1:-1;
  rig.clavicles[i].rotation.x=mix(rig.clavicles[i].rotation.x,-a.clavicle,w);
  rig.clavicles[i].rotation.z=mix(rig.clavicles[i].rotation.z,side*a.clavicle*.34,w);
  rig.wrists[i].rotation.x=mix(rig.wrists[i].rotation.x,a.wrist,w);
 }
}
export function benAir208Metrics(s){
 return {phase:s.phase,variant:s.variant,landing:s.pose.impactKind,airAge:s.airAge,weight:s.pose.weight,drop:s.pose.drop,impactSpeed:s.impactSpeed};
}

// Small fixed-pool comic panel marks. These are decorative overlays only;
// they cannot participate in physics, collision, or any gameplay decision.
export function createBenLeapArt255(T,scene){
 const root=new T.Group();root.name='Ben leap presentation marks';scene.add(root);
 const palette=[0xffe9a9,0xf4b661,0x4b3023];
 const rings=palette.map((color,i)=>{
  const geometry=new T.RingGeometry(.92-i*.022,1+i*.018,48,1);
  const material=new T.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
  const mesh=new T.Mesh(geometry,material);mesh.rotation.x=-Math.PI/2;mesh.renderOrder=4+i;mesh.visible=false;root.add(mesh);return mesh;
 });
 const streaks=[];
 for(let i=0;i<6;i++){
  const mesh=new T.Mesh(new T.PlaneGeometry(.027,.49),new T.MeshBasicMaterial({color:i%2?0xf7b65f:0xffecd7,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));
  mesh.visible=false;mesh.renderOrder=6;root.add(mesh);streaks.push(mesh);
 }
 let phase='ground',ringAge=2,ringKind='takeoff',ringScale=1,where=new T.Vector3(),lastGround=new T.Vector3(),hasGround=false;
 function clear(){for(const m of [...rings,...streaks])m.visible=false;phase='ground';ringAge=2;hasGround=false;}
 function update(dt,{active=false,position=null,pose=null,reduced=false}={}){
  if(!active||!position||!pose?.active||reduced){clear();return;}
  dt=clamp(finite(dt),0,.075);ringAge+=dt;
  const next=pose.phase,landing=next==='landing'||next==='comic landing',wasLand=phase==='landing'||phase==='comic landing';
  const onGround=['ground','charge','anticipation','landing','recovery','comic landing','comic recovery'].includes(next);
  if(onGround){lastGround.copy(position);hasGround=true;}
  if((next==='takeoff'&&phase!=='takeoff')||(landing&&!wasLand)){
   ringAge=0;ringKind=next==='takeoff'?'takeoff':next==='comic landing'?'comic':'land';
   where.copy(next==='takeoff'&&hasGround?lastGround:position);
   ringScale=ringKind==='comic'?1.34:ringKind==='land'?1.04:1.0;
  }
  phase=next;
  for(let i=0;i<rings.length;i++){
   const m=rings[i],u=clamp((ringAge-.07*i)/(.45+.05*i));
   m.visible=ringAge>=.07*i&&u<1;
   if(m.visible){const growth=(.4+2.15*ease(u))*ringScale*(1+i*.13);m.position.set(where.x,where.y+.035+.012*i,where.z);m.scale.setScalar(growth);m.material.opacity=.50*(1-ease(u))*(i===2?.55:1);}
  }
  const streak=next==='takeoff'||next==='ascent'||next==='comic descent';
  const amount=next==='comic descent'?.40:next==='takeoff'?.45:.17;
  for(let i=0;i<streaks.length;i++){
   const m=streaks[i],a=i*Math.PI/3+.28;
   m.visible=streak&&pose.weight>.28;
   if(m.visible){
    const wide=1.02+.12*(i%2);
    m.position.set(position.x+Math.cos(a)*wide,position.y+(next==='comic descent'?1.45:1.05)+.34*(i%3),position.z+Math.sin(a)*wide);
    m.rotation.set(0,a+Math.PI*.5,Math.sin(a)*.17);
    m.scale.y=1+.75*(i%3);m.material.opacity=amount*pose.weight;
   }
  }
 }
 return {update,clear,metrics:()=>({rings:rings.filter(m=>m.visible).length,streaks:streaks.filter(m=>m.visible).length,phase,kind:ringKind})};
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
 // Calculate the exact affine skin palette once, rather than multiplying
 // the same bone-world and inverse matrices for every sampled sole vertex.
 const g=mesh.geometry,skin=g.attributes.skinIndex,weights=g.attributes.skinWeight,position=g.attributes.position;
 const fast=mesh.isSkinnedMesh&&skin&&weights&&!skin.normalized&&!weights.normalized&&!skin.isInterleavedBufferAttribute&&!weights.isInterleavedBufferAttribute&&!(g.morphAttributes.position?.length);
 if(fast){
  const bones=mesh.skeleton.bones;data.palette??=bones.map(()=>new T.Matrix4());
  data.base??=new T.Vector3();data.scratch??=new T.Vector3();data.tail??=new T.Matrix4();
  data.tail.multiplyMatrices(mesh.matrixWorld,mesh.bindMatrixInverse);
  for(let j=0;j<bones.length;j++)data.palette[j].multiplyMatrices(bones[j].matrixWorld,mesh.skeleton.boneInverses[j]).multiply(mesh.bindMatrix);
 }
 for(const i of data.ids){
  if(fast){
   data.base.fromBufferAttribute(position,i);data.point.set(0,0,0);
   for(let j=0;j<4;j++){const w=weights.array[i*weights.itemSize+j];if(w)data.point.addScaledVector(data.scratch.copy(data.base).applyMatrix4(data.palette[skin.array[i*skin.itemSize+j]]),w);}
   data.point.applyMatrix4(data.tail);
  }else{mesh.getVertexPosition(i,data.point);data.point.applyMatrix4(mesh.matrixWorld);}
  const x=data.point.x,z=data.point.z,key=Math.floor(x*10)+':'+Math.floor(z*10);
  if(!cellHeights.has(key))cellHeights.set(key,surfaceAt(x,z).y);
  min=Math.min(min,data.point.y-cellHeights.get(key));
 }
 return min;
}
