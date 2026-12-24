import {applySprintProfile215,retargetFoot215,retargetBody215} from './sprint-retarget215.js?v=215';
// Ben 208: a presentation-only locomotion director. The controller and
// physics own displacement; this module samples skeletal poses from measured
// displacement, never writing the actor position or simulation state.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,Number.isFinite(x)?x:a));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const damp=(a,b,dt,k)=>mix(a,b,1-Math.exp(-dt*k));
const wrap=x=>((x%1)+1)%1;
const signedAngle=x=>Math.atan2(Math.sin(x),Math.cos(x));
const TAU=2*Math.PI;
function keyed(points,t){t=clamp(t);let i=1;while(i<points.length-1&&t>points[i][0])i++;const a=points[i-1],b=points[i],u=smooth((t-a[0])/Math.max(.001,b[0]-a[0]));return mix(a[1],b[1],u);}
// Each profile has its own authored spatial shape, stance length, heel/toe
// contact shape, swing apex, asymmetry, torso waveform and forearm posture.
// The last two are phase offsets for the moving arm and its second harmonic.
// They are sampled/blended by observed speed, not a random animation shuffle.
const gait=(name,step,stance,lift,arm,elbow,lean,roll,twist,bob,apex,skew,heel,toe,asym,armLag,harmonic,spread,armBias=0)=>Object.freeze({name,step,stance,lift,arm,elbow,lean,roll,twist,bob,apex,skew,heel,toe,asym,armLag,harmonic,spread,armBias});
export const BEN_WALKS208=Object.freeze([
 gait('Careful weight transfer',.29,.77,.043,.12,.27,.018,.006,.050,.005,.40,-.22,.070,.14,.015,.07,.10,.099,-.08),
 gait('Quiet rock step',.35,.75,.054,.16,.25,.028,.009,.065,.007,.47,-.12,.095,.17,.008,-.03,.03,.101,-.05),
 gait('Measured pace',.40,.72,.063,.19,.30,.031,.010,.074,.009,.51,.08,.11,.19,.014,.04,.08,.104,-.04),
 gait('Wide deliberate stride',.46,.69,.070,.23,.32,.045,.010,.082,.010,.44,-.10,.16,.20,.022,.12,-.07,.112,-.035),
 gait('Easy patrol',.47,.68,.071,.25,.25,.022,.012,.092,.011,.57,.12,.11,.23,.006,-.08,.14,.113,-.07),
 gait('Purposeful crossing',.49,.66,.082,.27,.36,.068,.010,.103,.013,.46,-.15,.13,.26,.020,.05,.03,.108,-.035),
 gait('Long grounded march',.51,.65,.076,.33,.27,.054,.011,.115,.015,.53,.21,.15,.22,.012,-.04,-.10,.121,-.04),
 gait('Brisk street walk',.53,.63,.096,.35,.37,.078,.010,.098,.017,.42,-.26,.14,.30,.024,.15,.10,.118,-.055),
 gait('Confident heel-toe',.55,.61,.102,.38,.31,.084,.011,.121,.018,.50,.02,.185,.31,.011,.03,-.07,.110,-.04),
 gait('Fast grounded stride',.56,.60,.095,.42,.39,.105,.012,.128,.021,.57,.17,.16,.33,.027,-.10,.16,.122,-.065)
]);
export const BEN_RUNS208=Object.freeze([
 gait('Heavy first jog',.58,.58,.106,.43,.48,.091,.012,.115,.020,.49,-.12,.145,.28,.020,.08,.11,.120,-.08),
 gait('Compact rebound',.64,.55,.124,.47,.53,.116,.014,.128,.024,.40,-.22,.12,.32,.009,-.04,.02,.127,-.10),
 gait('Steady urban jog',.70,.52,.135,.51,.60,.132,.014,.143,.027,.58,.10,.16,.30,.024,.04,-.11,.130,-.075),
 gait('Low forward run',.76,.49,.147,.59,.64,.158,.013,.135,.026,.45,-.17,.13,.38,.032,.14,.04,.123,-.11),
 gait('Long springing run',.81,.46,.165,.65,.66,.175,.015,.164,.035,.53,.17,.18,.40,.014,-.12,.13,.139,-.065),
 gait('Powerful steady run',.84,.45,.152,.66,.71,.171,.016,.155,.033,.42,-.18,.16,.35,.025,.08,-.12,.136,-.10),
 gait('Quick-ground cadence',.87,.43,.177,.69,.77,.183,.013,.168,.032,.48,-.05,.13,.43,.010,-.01,.18,.126,-.15),
 gait('Full torso counterstride',.89,.42,.188,.72,.68,.195,.016,.180,.037,.57,.20,.15,.43,.027,.14,-.08,.143,-.09),
 gait('Heavy momentum run',.93,.41,.176,.75,.79,.201,.014,.169,.035,.39,-.27,.17,.42,.015,-.08,.17,.135,-.12),
 gait('Long athletic run',.96,.39,.194,.80,.74,.215,.015,.186,.041,.52,.08,.19,.46,.031,.10,.04,.147,-.08)
]);
export const BEN_SPRINTS208=Object.freeze([
 gait('Driving sprint',.98,.38,.194,.77,.77,.224,.014,.182,.039,.45,-.12,.175,.46,.024,.06,.08,.142,-.12),
 gait('Extended power stride',1.09,.35,.202,.82,.81,.237,.013,.199,.043,.56,.14,.16,.48,.016,-.11,-.09,.146,-.09),
 gait('Ground-skimming charge',1.16,.32,.184,.82,.84,.251,.012,.187,.038,.38,-.20,.13,.44,.033,.12,.16,.151,-.16),
 gait('Full-speed bound',1.24,.30,.224,.89,.87,.260,.015,.210,.047,.52,.19,.18,.49,.012,-.02,-.06,.156,-.11),
 gait('Long momentum dash',1.32,.285,.236,.94,.91,.273,.013,.217,.049,.45,-.15,.16,.52,.030,.10,.13,.158,-.12)
]);
export const BEN_BACKS208=Object.freeze([
 gait('Cautious reverse',.29,.78,.040,.12,.32,-.035,.008,.055,.006,.43,.08,.09,.13,.018,-.02,.09,.105,-.03),
 gait('Measured reverse',.39,.735,.059,.20,.34,-.045,.011,.068,.010,.55,-.17,.11,.18,.012,.09,-.08,.110,-.08),
 gait('Brisk reverse',.50,.68,.080,.27,.41,-.063,.012,.084,.016,.40,.16,.12,.23,.020,.15,.13,.122,-.06),
 gait('Reverse recovery steps',.61,.58,.118,.33,.51,-.082,.014,.111,.024,.50,-.19,.14,.29,.013,-.05,.10,.139,-.11)
]);
export const BEN_SIDES208=Object.freeze([
 gait('Lateral weight shift',.27,.78,.049,.09,.34,.022,.009,.042,.006,.48,-.11,.07,.13,.015,.05,-.04,.125,-.05),
 gait('Measured side-step',.38,.72,.068,.16,.36,.032,.013,.060,.010,.52,.16,.09,.20,.010,-.10,.08,.138,-.06),
 gait('Broad lateral cross-step',.47,.66,.095,.22,.42,.044,.015,.078,.015,.42,-.18,.12,.28,.026,.10,.13,.146,-.07),
 gait('Quick lateral adjustment',.57,.59,.120,.31,.50,.064,.013,.105,.023,.57,.23,.14,.32,.014,-.14,.02,.152,-.10)
]);
const GKEYS=Object.keys(BEN_WALKS208[0]).filter(k=>k!=='name');
function blendGait(a,b,w){const q={name:w<.5?a.name:b.name};for(const k of GKEYS)q[k]=mix(a[k],b[k],w);return q;}
function selectGait(list,t){const p=clamp(t)*(list.length-1),i=Math.floor(p);return blendGait(list[i],list[Math.min(i+1,list.length-1)],smooth(p-i));}
// Low-amplitude authored idle posture. Larger personality gestures have a
// dedicated separate layer, so they can coexist without fighting this layer.
const idle=(name,duration,look,nod,shift,lean,left,right,elbow,breath)=>Object.freeze({name,duration,look,nod,shift,lean,left,right,elbow,breath});
export const BEN_IDLES208=Object.freeze([
 idle('Stone-still breath',4.0,0,0,0,0,0,0,0,.85),
 idle('Left-foot settle',3.1,-.12,.025,-.018,.012,.03,-.04,.05,.68),
 idle('Look ahead',3.8,.16,-.03,.008,.008,-.02,.025,.03,.76),
 idle('Right-foot settle',4.4,.09,.015,.022,-.014,-.045,.02,.08,.61),
 idle('Ease shoulders',3.5,-.07,-.015,-.012,-.026,.05,.04,.11,.88),
 idle('Glance down',3.3,.035,.105,.003,.035,-.04,.055,.04,.72),
 idle('Listen quietly',4.1,-.21,-.035,.014,.007,.015,-.04,.05,.54),
 idle('Relaxed upright',4.2,.04,-.04,-.006,-.021,.027,-.03,.09,.92),
 idle('Chest reset',3.0,.08,.023,.004,.028,-.03,-.01,.14,.70),
 idle('A moment of thought',4.8,-.13,.065,-.014,.010,.04,.03,.06,.67)
]);
// Individual transient profiles describe a keyed rise and release, not ten
// different names for one clip. Values affect pose only.
const transition=(name,duration,lean,dip,reach,twist,roll,head,arms,knots)=>Object.freeze({name,duration,lean,dip,reach,twist,roll,head,arms,knots});
export const BEN_ACCELS208=Object.freeze([
 transition('Gather and step',.35,.035,.014,.020,.025,.005,-.018,.026,[[0,0],[.22,.45],[.55,1],[.78,.55],[1,0]]),
 transition('Deliberate push-off',.43,.057,.022,.032,.040,-.005,-.024,.040,[[0,0],[.16,.3],[.35,.95],[.55,1],[.81,.35],[1,0]]),
 transition('Lean into momentum',.51,.072,.032,.045,-.035,.009,-.035,.052,[[0,0],[.20,.8],[.37,1],[.60,.68],[.85,.24],[1,0]]),
 transition('Quick weight transfer',.42,.089,.039,.057,.050,.013,-.044,.068,[[0,0],[.11,.62],[.27,1],[.49,.88],[.74,.32],[1,0]])
]);
export const BEN_DECELS208=Object.freeze([
 transition('Soft heel settle',.42,-.026,.019,-.012,-.015,.004,.016,-.015,[[0,0],[.26,.48],[.52,1],[.76,.47],[1,0]]),
 transition('Settle the chest',.49,-.046,.035,-.028,.035,-.008,.026,-.035,[[0,0],[.15,.45],[.4,1],[.65,.72],[1,0]]),
 transition('Two-step braking',.57,-.068,.049,-.039,-.036,.014,.041,-.052,[[0,0],[.19,.85],[.35,.56],[.56,1],[.82,.29],[1,0]]),
 transition('Heavy stop recovery',.68,-.086,.070,-.058,.053,.015,.054,-.063,[[0,0],[.13,.7],[.28,1],[.48,.87],[.73,.40],[1,0]])
]);
const turn=(name,sign,severity,twist,roll,look,lean,lateral,apex)=>Object.freeze({name,sign,severity,twist,roll,look,lean,lateral,apex});
export const BEN_TURNS208=Object.freeze([
 turn('Scanning left arc',-1,.23,.035,.009,.075,.012,.014,.54),
 turn('Left planted turn',-1,.46,.060,.012,.10,.028,.022,.45),
 turn('Left wide curve',-1,.72,.078,.016,.13,.046,.031,.56),
 turn('Left quick pivot',-1,1,.090,.021,.16,.025,.046,.41),
 turn('Scanning right arc',1,.23,.032,.008,.078,.015,.012,.48),
 turn('Right planted turn',1,.46,.064,.011,.105,.024,.025,.56),
 turn('Right wide curve',1,.72,.081,.017,.138,.040,.035,.47),
 turn('Right quick pivot',1,1,.093,.020,.157,.021,.044,.54)
]);
export const BEN_RECOVERIES208=Object.freeze([
 transition('Short weight reset',.38,-.040,.021,-.015,.018,.008,.024,.026,[[0,0],[.20,.75],[.43,1],[.78,.2],[1,0]]),
 transition('Left balance correction',.52,-.038,.031,-.025,-.052,-.025,.023,.05,[[0,0],[.16,.85],[.35,1],[.61,.45],[.85,.2],[1,0]]),
 transition('Right balance correction',.48,-.032,.035,-.028,.049,.023,.027,.044,[[0,0],[.12,.60],[.28,1],[.48,.6],[.75,.28],[1,0]]),
 transition('Forward settle',.60,-.072,.053,-.038,.022,.009,.041,.055,[[0,0],[.13,.80],[.30,1],[.50,.82],[.74,.32],[1,0]]),
 transition('Backward settle',.57,.047,.043,-.032,-.037,-.010,-.032,.042,[[0,0],[.21,.7],[.38,1],[.62,.67],[.85,.1],[1,0]]),
 transition('Heavy footing recovery',.76,-.097,.079,-.048,.040,.012,.054,.071,[[0,0],[.11,.7],[.30,1],[.47,.74],[.65,.43],[.88,.12],[1,0]])
]);
export const BEN_GAIT_LIBRARY208=Object.freeze({idle:BEN_IDLES208,walk:BEN_WALKS208,run:BEN_RUNS208,sprint:BEN_SPRINTS208,acceleration:BEN_ACCELS208,deceleration:BEN_DECELS208,turn:BEN_TURNS208,backward:BEN_BACKS208,lateral:BEN_SIDES208,recovery:BEN_RECOVERIES208});
export function createBenGait208(offset=0){return {phase:wrap(offset),speed:0,previousSpeed:0,accel:0,motion:0,run:0,sprint:0,turn:0,side:0,back:0,dirX:0,dirZ:1,localHeading:0,g:{...BEN_WALKS208[0]},push:0,brake:0,idleTime:0,idleIndex:0,mode:'idle',recovery:null,transition:null,transitionKind:'none',wasGrounded:true,landing:0,feet:[null,null],lastPlantWorld:null,scale:1,transitionAge:0};}
export function clearBenPlants208(state){state.feet[0]=null;state.feet[1]=null;state.lastPlantWorld=null;}
function sampleFoot(g,phase,motion,run,dx,dz,index){
 const t=wrap(phase),stance=g.stance,contact=t<stance,q=clamp((t-stance)/(1-stance)),reach=g.step*stance,sign=index?1:-1;
 // Stance displacement is linear with measured cycle travel. The airborne
 // portion uses an independently authored swing trajectory and asymmetry.
 const skewed=clamp(q+g.skew*q*(1-q)),zLine=contact?reach*(1-2*t/stance):reach*(2*smooth(skewed)-1);
 const apex=clamp(g.apex+(index?1:-1)*g.asym*.4,.30,.66),arch=skewed<apex?.5*skewed/apex:.5+.5*(skewed-apex)/(1-apex);
 const arc=contact?0:Math.pow(Math.max(0,Math.sin(Math.PI*arch)),1.65);
 let z=zLine*motion*dz,x=zLine*motion*dx;
 // During swing, a small asymmetric track widens or closes the feet; the
 // actual contact phases are never assigned sideways rocking.
 x+=sign*arc*g.asym*motion;
 const roll=(contact?(-g.heel*(1-smooth(t/stance/.13))+g.toe*smooth((t/stance-.79)/.21)):mix(g.toe,-g.heel,smooth(q)))*motion;
 const a=t*TAU+g.armLag,arm=((Math.cos(a)+g.harmonic*Math.sin(a*2))*g.arm+g.armBias)*motion-.045;
 const elbow=-mix(.22,g.elbow*(.78+.22*Math.max(0,-Math.sin(a-.22))),motion);
 const ref=retargetFoot215(g,t,motion,{z:zLine*motion,lift:arc*g.lift*motion,roll,arm,elbow,contact:contact?1:0,cycle:t,stance,reach});
 const swingBlend=run*.37+(g.refSprint??0)*.48;
 ref.arm=mix(ref.arm,arm,swingBlend);ref.elbow=mix(ref.elbow,elbow,swingBlend);
 ref.x=x+(ref.z-zLine*motion)*dx;ref.z*=dz;return ref;
}
function chooseTransition(s,dt,kind,intensity){if(kind==='none'){return;}const list=kind==='acceleration'?BEN_ACCELS208:BEN_DECELS208,ix=Math.min(3,Math.floor(clamp(intensity)*4));if(!s.transition||s.transition.kind!==kind){s.transition={kind,clip:list[ix],age:0,power:intensity};}else if(s.transition.age>s.transition.clip.duration*.4&&ix!==list.indexOf(s.transition.clip)){s.transition.clip=list[ix];}s.transition.power=damp(s.transition.power,intensity,dt,6);}
function activeTransition(s,dt){
 const result={lean:0,dip:0,reach:0,twist:0,roll:0,head:0,arms:0,name:'none'};
 for(const key of ['transition','recovery']){
  const tr=s[key];if(!tr)continue;
  tr.age+=dt;const u=tr.age/tr.clip.duration;if(u>=1){s[key]=null;continue;}
  const w=keyed(tr.clip.knots,u)*tr.power;
  for(const k of Object.keys(result))if(k!=='name')result[k]+=tr.clip[k]*w;
  if(w>.08)result.name=tr.clip.name;
 }
 return result;
}
export function stepBenGait208(s,dt,{speed=0,localX=0,localZ=speed,turn=0,grounded=true,running=false,active=true,stumble=0,scale=1}={}){
 dt=clamp(dt,0,.10);scale=clamp(scale,.2,6);speed=active?clamp(speed,0,15):0;s.scale=scale;
 const wasSpeed=s.previousSpeed,raw=clamp((speed-wasSpeed)/Math.max(.002,dt),-45,45);s.previousSpeed=speed;
 s.speed=damp(s.speed,speed,dt,15);s.accel=damp(s.accel,clamp(raw,-18,18),dt,8);
 const directionLength=Math.hypot(localX,localZ);
 if(active&&speed>.12&&directionLength>.05){const a=Math.atan2(localX,localZ),delta=signedAngle(a-s.localHeading);s.localHeading+=delta*(1-Math.exp(-dt*20));}
 s.dirX=Math.sin(s.localHeading);s.dirZ=Math.cos(s.localHeading);
 const sideTarget=smooth((Math.abs(s.dirX)-.36)/.57),backTarget=smooth((-s.dirZ-.16)/.69)*(1-sideTarget);
 s.side=damp(s.side,grounded&&speed>.18?sideTarget:0,dt,10);s.back=damp(s.back,grounded&&speed>.18?backTarget:0,dt,10);
 s.turn=damp(s.turn,clamp(turn/6.5,-1,1),dt,11);
 s.motion=damp(s.motion,grounded?smooth(speed/.73):0,dt,14);
 const runTarget=grounded?smooth((speed-(running?1.45:2.7))/1.85):0;
 s.run=damp(s.run,runTarget,dt,10);
 const sprintTarget=grounded&&running?smooth((speed-5.95)/1.4):0;
 s.sprint=damp(s.sprint,sprintTarget,dt,9);
 const walk=selectGait(BEN_WALKS208,(speed-.14)/2.56),run=selectGait(BEN_RUNS208,(speed-2.65)/3.85),sprint=selectGait(BEN_SPRINTS208,(speed-6.0)/3.4);
 const base=blendGait(blendGait(walk,run,s.run),sprint,s.sprint),rev=selectGait(BEN_BACKS208,(speed-.16)/4.5),lat=selectGait(BEN_SIDES208,(speed-.16)/4.5);
 const target=blendGait(blendGait(base,rev,s.back),lat,s.side);
 applySprintProfile215(target,'Ben',speed,s.run,s.sprint,grounded&&active?(1-s.side)*(1-s.back):0);
 const fullStride=smooth((speed-8.6)/3.025)*s.sprint*(1-s.side)*(1-s.back);
 target.stance=mix(target.stance,.22,fullStride);
 target.lift=mix(target.lift,.238,fullStride*.80);
 target.lean=mix(target.lean,.285,fullStride*.65);
 const express=smooth((speed-11.625)/1.74375)*fullStride;
 target.step=mix(target.step,Math.max(target.step,1.90+express*.105),fullStride);
 const blend=1-Math.exp(-dt*11),weight=mix(s.g.refWeight??0,target.refWeight??0,blend);s.g=blendGait(s.g,target,blend);s.g.name=target.name;s.g.refWeight=weight;s.g.refRole='Ben';s.g.refPhase=target.refPhase;s.g.refSprint=s.sprint;
 // Stride reach remains feasible for the actual rig. During faster runs
 // stance is shorter (genuine suspension), not an arbitrary cap on speed.
 const maxReach=mix(.32,.38,s.run)+fullStride*.038+express*.023;s.g.step=Math.min(s.g.step,maxReach/Math.max(.22,s.g.stance));
 if(grounded&&active&&speed>.035){s.phase=wrap(s.phase+speed*dt/(2*Math.max(.15,s.g.step)*scale));}
 if(!grounded||!active){clearBenPlants208(s);s.recovery=null;s.transition=null;}
 if(grounded&&!s.wasGrounded)s.landing=1;s.wasGrounded=grounded;s.landing*=Math.exp(-dt*7);
 s.push=damp(s.push,grounded?clamp(s.accel/13):0,dt,10);s.brake=damp(s.brake,grounded?clamp(-s.accel/13):0,dt,9);
 const kind=s.push>.18?'acceleration':s.brake>.18?'deceleration':'none';
 if(active&&grounded)chooseTransition(s,dt,kind,kind==='acceleration'?s.push:s.brake);
 if(grounded&&active&&(stumble>.25||(raw<-27&&wasSpeed>4.3&&Math.abs(turn)>2.4))&&!s.recovery){
  const index=stumble>.8||wasSpeed>7?5:s.dirZ<-.6?4:s.dirX>.53?2:s.dirX<-.53?1:wasSpeed>3?3:0;
  s.recovery={clip:BEN_RECOVERIES208[index],age:0,power:clamp(Math.max(stumble,-raw/42),.28,1)};
 }
 const transient=activeTransition(s,dt);
 const turnSlice=s.turn>=0?BEN_TURNS208.slice(4):BEN_TURNS208.slice(0,4),turnClip=turnSlice[Math.min(3,Math.floor(Math.abs(s.turn)*4))],turnAmount=Math.abs(s.turn),turnSignal=turnClip.sign*turnAmount;
 const idle=BEN_IDLES208[s.idleIndex];let idleWeight=0;
 if(grounded&&active&&speed<.13){s.idleTime+=dt;if(s.idleTime>idle.duration){s.idleTime-=idle.duration;s.idleIndex=(s.idleIndex+1)%BEN_IDLES208.length;}idleWeight=1-s.motion;}else s.idleTime=0;
 const ic=BEN_IDLES208[s.idleIndex],eu=smooth(Math.min(s.idleTime/.7,(ic.duration-s.idleTime)/.65,1))*idleWeight;
 const secondary={look:ic.look*eu,nod:ic.nod*eu,shift:ic.shift*eu,lean:ic.lean*eu,left:ic.left*eu,right:ic.right*eu,elbow:ic.elbow*eu,breath:Math.sin(s.idleTime*2.05)*ic.breath*(1-s.motion)};
 const gaitPhase=s.phase*TAU,w=s.motion,body=retargetBody215(s.g,s.phase,w,{bob:s.g.bob*(1-Math.cos(gaitPhase*2))*.5*w,lean:s.g.lean*w,twist:Math.sin(gaitPhase-.24)*s.g.twist*w,roll:Math.sin(gaitPhase-.19)*s.g.roll*w},1),bodyBlend=s.run*.35+s.sprint*.49,bob=mix(body.bob,s.g.bob*(1-Math.cos(gaitPhase*2))*.5*w,bodyBlend);
 body.twist=mix(body.twist,Math.sin(gaitPhase-.24)*s.g.twist*w,bodyBlend);body.roll=mix(body.roll,Math.sin(gaitPhase-.19)*s.g.roll*w,bodyBlend);
 const feet=[0,1].map(i=>sampleFoot(s.g,s.phase+i*.5,w,s.run,s.dirX,s.dirZ,i));
 for(let i=0;i<2;i++){const f=feet[i],sign=i?1:-1,arc=f.contact?0:f.lift/Math.max(.001,s.g.lift);f.x+=sign*turnClip.lateral*turnAmount*arc*.25;f.arm+=transient.arms*(i?-.7:1)*w;}
 if(grounded&&speed<.13&&s.motion<.18)for(const f of feet){f.contact=1;f.lift=0;f.roll*=s.motion;}
 s.mode=!grounded?'airborne':s.recovery?'recovering':s.speed<.15?'idle':s.brake>.34?'decelerating':s.push>.34?'accelerating':Math.abs(s.turn)>.48?'turning':s.side>.55?'side-step':s.back>.55?'backward':s.sprint>.58?'sprinting':s.run>.56?'running':'walking';
 const kinetics={mode:s.mode,lean:body.lean+transient.lean+turnClip.lean*turnAmount*.6,bob:bob-transient.dip,twist:body.twist-turnClip.twist*turnSignal+transient.twist*.45,roll:body.roll+turnClip.roll*turnSignal+transient.roll,headYaw:turnClip.look*turnSignal-body.twist*.28,headPitch:-body.lean*.22+transient.head,push:s.push,brake:s.brake,turn:s.turn};
 const clipName=(s.recovery||s.transition)?.clip.name??(s.mode==='idle'?ic.name:s.mode==='turning'?turnClip.name:s.g.name);
 return {g:s.g,secondary,walkName:walk.name,runName:s.sprint>.5?sprint.name:run.name,idleName:ic.name,phase:s.phase,motion:s.motion,run:s.run,accel:s.accel,landing:s.landing,feet,kinetics,clipName,mode:s.mode,transition:transient.name};
}
// Art-only world-space stance lock. x, z and hipX are model-local (metres scaled
// by scale); world.x,z are measured physics coordinates, yaw is current root.
// The returned x,z are *model-local*; terrain height/IK remain the caller's job.
export function plantBenFoot208(s,i,pose,world,hipX,scale=1,enabled=true){
 scale=clamp(scale,.2,6);
 if(!enabled||!pose.contact||s.motion<.13||!Number.isFinite(world?.x)||!Number.isFinite(world?.z)){
  s.feet[i]=null;return {...pose,x:pose.x||0,planted:false,plantWeight:0};
 }
 const sin=Math.sin(world.yaw||0),cos=Math.cos(world.yaw||0),px=(hipX+(pose.x||0))*scale,pz=pose.z*scale;
 const candidate={x:world.x+cos*px+sin*pz,z:world.z-sin*px+cos*pz};
 let a=s.feet[i];if(!a){a={...candidate};s.feet[i]=a;}
 const dx=a.x-world.x,dz=a.z-world.z,localX=(cos*dx-sin*dz)/scale-hipX,localZ=(sin*dx+cos*dz)/scale;
 // Replant on teleport or extreme reversal rather than forcing a limb
 // beyond its reach. Normal weight-bearing frames hold exact world anchor.
 const lim=mix(.34,.385,s.run)+smooth((s.speed-8.6)/3.025)*s.sprint*.035+smooth((s.speed-11.625)/1.74375)*s.sprint*.023,len=Math.hypot(localX,localZ);
 if(len>lim+.062){s.feet[i]={...candidate};return {...pose,x:pose.x||0,planted:false,plantWeight:0,released:true};}
 const phase=clamp(pose.cycle/Math.max(.1,pose.stance)),weight=smooth((1-phase)/.10);
 return {...pose,x:mix(pose.x||0,localX,weight),z:mix(pose.z,localZ,weight),planted:weight>.98,plantWeight:weight,anchor:{...a}};
}
