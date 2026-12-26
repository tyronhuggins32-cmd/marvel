import {FLIGHT_PHRASES263,samplePhrase263,stuntSpin263} from './johnny-flight263.js?v=263';
import {COMIC_CASTS,sampleComicCast,blendComicPanel} from './johnny-cast197.js?v=197';
// Original fantasy superhero animation presentation. No modification of
// projectiles, targeting, damage, world collision, or input authority.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const arrayKeys=['hip','knee','shoulder','elbow','spread','ankle'];
const scalarKeys=['bodyPitch','bodyRoll','chestPitch','chestTwist','chestRoll','headPitch','headYaw','headRoll','hoverBob'];
const pose=(hip,knee,shoulder,elbow,spread,ankle,bodyPitch,chestPitch,headPitch)=>({hip,knee,shoulder,elbow,spread,ankle,bodyPitch,chestPitch,headPitch});
const clip=(name,family,period,amplitude,body)=>Object.freeze({name,family,period,amplitude,...body});
// Original 36 full-body silhouettes, plus 44 authored phrases. Each original is sampled as a
// continuous loop: limbs, face orientation, torso and balance all move.
export const AERIAL_CLIPS=Object.freeze([
 clip('Balanced sentinel','hover',3.8,.050,pose([-.16,-.14],[.30,.29],[-.22,-.22],[-.54,-.54],[.22,.22],[.12,.12],.02,.025,-.035)),
 clip('Left knee float','hover',4.2,.085,pose([-.42,-.05],[.70,.14],[-.30,-.10],[-.76,-.31],[.17,.32],[.07,.19],.04,.08,-.06)),
 clip('Right knee float','hover',4.5,.08,pose([-.05,-.43],[.15,.72],[-.12,-.31],[-.32,-.75],[.34,.17],[.20,.07],.03,.07,-.04)),
 clip('Open palms hover','hover',3.35,.11,pose([-.18,-.28],[.36,.49],[-.62,-.55],[-.28,-.34],[.56,.52],[.18,.14],-.04,.09,.035)),
 clip('Arms at ease','hover',5.1,.04,pose([-.06,-.12],[.14,.24],[.07,-.04],[-.17,-.27],[.13,.14],[.08,.12],.05,-.04,.02)),
 clip('Weightless lean','hover',4.8,.09,pose([-.35,-.23],[.56,.44],[-.16,-.39],[-.62,-.82],[.18,.29],[.15,.17],-.16,.12,-.12)),
 clip('Watchful drift','hover',5.4,.08,pose([-.22,-.09],[.37,.19],[-.65,-.08],[-.90,-.34],[.23,.27],[.15,.09],.08,.02,-.06)),
 clip('Upright hero','hover',3.9,.055,pose([-.09,-.09],[.19,.20],[-.34,-.38],[-.95,-.95],[.30,.30],[.13,.13],-.06,.14,-.03)),
 clip('Quiet survey','hover',6.0,.09,pose([-.29,-.17],[.45,.26],[-.12,-.50],[-.43,-.79],[.27,.21],[.10,.18],.13,-.07,.025)),
 clip('Soft vertical glide','hover',4.65,.11,pose([-.26,-.30],[.51,.46],[-.37,-.40],[-.42,-.49],[.38,.41],[.22,.19],-.18,.06,-.13)),
 clip('Forward left silhouette','travel',2.9,.05,pose([-.07,-.12],[.10,.25],[-2.50,.43],[-.26,-.25],[.12,.16],[.20,.21],1.22,-.025,-.42)),
 clip('Forward right silhouette','travel',3.1,.055,pose([-.12,-.05],[.22,.09],[.40,-2.48],[-.24,-.29],[.17,.13],[.21,.20],1.21,-.025,-.42)),
 clip('Parallel extension','travel',3.7,.04,pose([-.03,-.03],[.08,.09],[-2.42,-2.38],[-.15,-.16],[.13,.13],[.24,.24],1.29,.035,-.48)),
 clip('Low swept arms','travel',3.5,.08,pose([.05,-.07],[.11,.18],[.70,.62],[-.20,-.26],[.15,.14],[.25,.22],1.32,-.06,-.46)),
 clip('Wide wing glide','travel',3.8,.075,pose([-.13,-.10],[.20,.16],[-.53,-.42],[-.18,-.23],[.90,.87],[.19,.21],1.03,.04,-.32)),
 clip('Relaxed asymmetry','travel',4.8,.09,pose([-.23,.04],[.35,.12],[-.83,.54],[-.85,-.34],[.24,.17],[.13,.23],1.11,.07,-.33)),
 clip('Silver arrow','travel',2.7,.042,pose([.08,.05],[.08,.08],[.88,.83],[-.06,-.10],[.06,.08],[.30,.28],1.37,-.05,-.50)),
 clip('Hero crest','travel',3.6,.06,pose([-.03,-.25],[.12,.32],[-2.05,-.58],[-.58,-.41],[.14,.32],[.22,.16],1.17,.06,-.39)),
 clip('Long graceful glide','travel',5.25,.07,pose([-.12,-.11],[.16,.17],[.25,.33],[-.56,-.49],[.48,.42],[.25,.22],.96,.12,-.30)),
 clip('Diagonal ribbon','travel',3.25,.085,pose([.03,-.16],[.13,.27],[-1.67,.61],[-.32,-.56],[.25,.37],[.23,.17],1.28,-.09,-.48)),
 clip('Balanced sky swim','travel',4.2,.13,pose([-.18,-.13],[.29,.24],[-1.02,-.99],[-.67,-.64],[.28,.29],[.12,.14],1.10,.03,-.32)),
 clip('High arc stride','travel',3.55,.08,pose([-.26,-.05],[.48,.10],[-2.30,-.33],[-.20,-.73],[.12,.36],[.15,.29],1.18,.06,-.40)),
 clip('Ascending left reach','ascend',3.3,.07,pose([-.28,-.07],[.54,.18],[-2.17,-.66],[-.35,-.52],[.17,.35],[.14,.12],-.20,.10,-.12)),
 clip('Ascending right reach','ascend',3.5,.07,pose([-.06,-.29],[.18,.56],[-.67,-2.18],[-.53,-.35],[.36,.19],[.13,.13],-.22,.09,-.14)),
 clip('Descent open balance','descent',3.35,.09,pose([-.31,-.24],[.56,.40],[-.66,-.46],[-.58,-.68],[.62,.55],[.12,.13],.29,.13,.07)),
 clip('Dive tapered form','dive',2.65,.04,pose([.01,-.04],[.10,.13],[.67,.73],[-.14,-.17],[.11,.13],[.26,.29],1.39,-.045,-.48)),
 clip('Brace-open bloom','brake',3.25,.075,pose([-.28,-.20],[.48,.40],[-1.28,-1.14],[-.20,-.28],[.92,.86],[.16,.19],.34,.18,.06)),
 clip('Left banking arc','bankLeft',3.6,.065,pose([-.15,-.30],[.21,.43],[-1.26,.39],[-.43,-.58],[.55,.19],[.18,.12],.94,.10,-.28)),
 clip('Right banking arc','bankRight',3.65,.065,pose([-.29,-.14],[.42,.22],[.37,-1.24],[-.57,-.45],[.19,.55],[.12,.18],.96,.10,-.29)),
 clip('Nova comet','nova',2.45,.035,pose([.05,.015],[.06,.08],[.82,.92],[-.06,-.08],[.055,.06],[.28,.28],1.40,-.035,-.51)),
 clip('Velocity spear','swift',2.25,.032,pose([.02,.01],[.07,.06],[-2.32,.83],[-.18,-.10],[.07,.06],[.28,.28],1.39,-.10,-.47)),
 clip('Fast comet dive','swift',2.40,.044,pose([-.01,.06],[.07,.10],[.84,.80],[-.10,-.11],[.08,.07],[.31,.30],1.42,-.12,-.51)),
 clip('Supersonic punch','swift',2.65,.055,pose([-.09,.04],[.15,.08],[-2.54,.64],[-.17,-.21],[.12,.13],[.28,.22],1.34,-.06,-.45)),
 clip('Arrowhead bank','swift',2.70,.035,pose([-.08,-.02],[.07,.14],[-2.28,-2.16],[-.14,-.13],[.12,.12],[.31,.29],1.37,-.07,-.46)),
 clip('Rocket streamline','nova',2.35,.030,pose([-.015,-.02],[.055,.065],[.72,.86],[-.04,-.05],[.052,.052],[.32,.31],1.43,-.14,-.56)),
 clip('Nova overdrive','nova',2.22,.036,pose([.0,-.04],[.06,.07],[-2.33,.87],[-.08,-.09],[.07,.08],[.32,.30],1.42,-.11,-.51))
,
 ...FLIGHT_PHRASES263
]);
export function createAerialDirector(random=Math.random){return {random,selected:-1,family:'',pending:'',pendingAge:0,age:0,clock:0,nextAt:0,elapsed:0,pose:null,active:false,changes:0,override:null,transition:0,clipAge:0,deck:Object.create(null),lastSpeed:0,accel:0,stunt:null,stuntAge:0,stuntCursor:[0,0,0],completedStunts:0,completedStunt:null};}
function familyFor(mode){if(mode==='hover')return 'hover';if(mode==='cruise')return 'travel';if(mode==='swift')return 'swift';return mode;}
function sampleClip(c,clock,bank=0){
 const t=clock*Math.PI*2/c.period,beat=Math.sin(t),cross=Math.cos(t*.77);
 const id=AERIAL_CLIPS.indexOf(c),hover=c.family==='hover',fast=['nova','swift','dive'].includes(c.family);
 const a=c.amplitude*(hover?2.35:fast?1.85:2.6),phase=id*.73;
 const phrase=c.keys?samplePhrase263(c,clock):c;
 const p={};
 for(const k of arrayKeys){
  const j=arrayKeys.indexOf(k);
  p[k]=phrase[k].map((x,i)=>{
   const side=i?1:-1,lag=t+phase+i*(1.15+(id%3)*.38)+j*.68;
   const wave=.72*Math.sin(lag)+.28*Math.sin(lag*2+.8);
   const accent=Math.pow(.5+.5*Math.sin(t+phase),3);
   const gain=k==='knee'?1.3:k==='shoulder'?1.5:k==='elbow'?1.2:k==='ankle'?.7:1;
   let v=x+a*gain*(wave+side*.28*accent);
   if(k==='knee')v=clamp(v,0,1.35);
   if(k==='spread')v=clamp(v,.025,1.35);
   if(k==='elbow')v=clamp(v,-1.8,.05);
   return v;
  });
 }
 p.bodyPitch=phrase.bodyPitch+a*.65*Math.sin(t+phase);
 p.bodyRoll=clamp(bank,-1.12,1.12)+a*.75*Math.sin(t+phase);
 p.chestPitch=phrase.chestPitch+a*.55*cross;
 p.chestTwist=clamp(bank*.18,-.23,.23)+a*.8*Math.sin(t+phase+.5);
 p.chestRoll=-bank*.16+a*.55*Math.cos(t+phase);
 p.headPitch=phrase.headPitch+a*.65*Math.sin(t+.8);
 p.headYaw=a*1.25*Math.sin(t*.5+phase)+bank*.20;
 p.headRoll=-bank*.18+a*.6*cross;
 p.hoverBob=hover?.095*beat+.028*Math.sin(t*2+phase):.025*beat;
 return p;
}
function refineBraceOpenBloom(target,clock,speed,bank,vertical){
 const phase=.5+.5*Math.sin(clock*2.45),micro=Math.sin(clock*5.1)*.035;
 const brake=1-clamp(speed/46),roll=clamp(bank,-1,1),lift=clamp(vertical/24,-1,1);
 const open=clamp(.78+brake*.18+phase*.07,.72,1);
 target.hip=[lerp(-.18,-.40,phase),lerp(-.12,-.31,phase)];
 target.knee=[lerp(.34,.58,phase),lerp(.28,.49,phase)];
 target.ankle=[.15+.025*phase,.17+.02*(1-phase)];
 target.shoulder=[lerp(-1.18,-1.58,open),lerp(-1.06,-1.43,open)];
 target.elbow=[lerp(-.26,-.055,open),lerp(-.34,-.10,open)];
 target.spread=[lerp(.72,1.10,open),lerp(.68,1.04,open)];
 target.bodyPitch=lerp(.30,.48,brake)+lift*.08+micro;
 target.bodyRoll=roll*.72+Math.sin(clock*2.1)*.035;
 target.chestPitch=lerp(.12,.24,brake);
 target.chestTwist=roll*.16+Math.sin(clock*1.7)*.045;
 target.chestRoll=-roll*.12;
 target.headPitch=lerp(.05,.12,brake);
 target.headYaw=roll*.18+Math.sin(clock*1.35)*.08;
 target.headRoll=-roll*.12;
 target.hoverBob=.018*Math.sin(clock*2.2);
 return target;
}
const familyIds=Object.fromEntries([...new Set(AERIAL_CLIPS.map(c=>c.family))].map(f=>[f,AERIAL_CLIPS.flatMap((c,i)=>c.family===f?[i]:[])]));
function pick(state,family){
 const ids=familyIds[family]||[];
 if(!ids.length)return state.selected;
 // Round-robin per context. Repeated turns and acceleration entries use
 // different authored motion; persistent hover/travel can still rotate.
 const next=(state.deck[family]??Math.floor(state.random()*ids.length))%ids.length;
 state.deck[family]=(next+1)%ids.length;
 return ids[next]===state.selected&&ids.length>1?ids[(next+1)%ids.length]:ids[next];
}
export function transitionFlightPose263(family,ordinal,age){
 const ids=familyIds[family],index=ids[Math.abs(ordinal)%ids.length],clip=AERIAL_CLIPS[index];
 return {index,label:clip.name,...samplePhrase263(clip,age)};
}
export function requestFlightTrick263(state,lateral,forward){
 if(state.stunt!==null)return false;
 const ids=familyIds.trick;let i;
 if(Math.abs(lateral)>.25){
  const side=lateral<0?0:1; i=side+(state.stuntCursor[side]++%2)*2;
 }else if(Math.abs(forward)>.25)i=forward<0?4:5;
 else i=6;
 state.stunt=ids[i];state.stuntAge=0;return true;
}
function setSelection(s,id){
 if(!Number.isInteger(id)||id<0||id>=AERIAL_CLIPS.length)return;
 if(s.selected!==id){s.selected=id;s.changes++;s.clipAge=0;}
 s.nextAt=60+clamp(s.random(),0,.999999)*60;s.elapsed=0;
}
export function selectAerialPreview(s,id){s.override=Number.isInteger(id)&&id>=0&&id<AERIAL_CLIPS.length?id:null;if(s.override!==null)setSelection(s,s.override);else{s.active=false;s.selected=-1;s.pose=null;}return s.override;}
export function advanceAerialDirector(s,dt,wallDt,base,{flying=false,bank=0,vertical=0,speed=0,braking=false,allowTrick=true}={}){
 dt=clamp(dt,0,.06);wallDt=clamp(wallDt??dt,0,.25);
 if(!flying){s.active=false;s.pendingAge=0;s.pending='';s.pose=null;s.stunt=null;s.stuntAge=0;s.lastSpeed=0;s.accel=0;return {...base,clipIndex:-1,scheduledSeconds:s.nextAt};}
 const first=!s.active;s.active=true;s.clock+=dt;s.elapsed+=wallDt;s.clipAge+=dt;
 s.accel=lerp(s.accel,clamp((speed-s.lastSpeed)/Math.max(dt,.001),-100,100),1-Math.exp(-dt*8));s.lastSpeed=speed;
 let family=familyFor(base.mode);
 if(braking)family='brake';
 else if(['travel','swift','nova','hover'].includes(family)&&s.accel>12&&speed>2)family='accel';
 if(!allowTrick){s.stunt=null;s.stuntAge=0;}
 if(s.stunt!==null){const trick=AERIAL_CLIPS[s.stunt];s.stuntAge+=dt;if(s.stuntAge>=trick.period){s.completedStunts++;s.completedStunt=trick.name;s.stunt=null;s.stuntAge=0;}else family='trick';}

 if(first){s.transition=.52;s.family=family;const id=s.override??pick(s,family);setSelection(s,id<0?0:id);}
 if(s.override!==null){if(s.selected!==s.override)setSelection(s,s.override);}
 else if(s.stunt!==null){s.family='trick';if(s.selected!==s.stunt)setSelection(s,s.stunt);}
 else if(family!==s.family){
  if(s.pending!==family){s.pending=family;s.pendingAge=0;}s.pendingAge+=dt;
  if(s.pendingAge>.085){s.transition=.48;s.family=family;s.pending='';s.pendingAge=0;const id=pick(s,family);if(id>=0)setSelection(s,id);}
 }else{s.pending='';s.pendingAge=0;if(s.elapsed>=s.nextAt){const id=pick(s,s.family);if(id>=0)setSelection(s,id);}}
 const c=AERIAL_CLIPS[s.selected]??AERIAL_CLIPS[0],target=sampleClip(c,c.keys?(s.stunt===s.selected?s.stuntAge:s.clipAge):s.clock,bank);
 if(c.name==='Brace-open bloom')refineBraceOpenBloom(target,s.clock,speed,bank,vertical);
 const spin=stuntSpin263(c,s.stunt===s.selected?s.stuntAge:0);
 // The timed pose remains recognizable, but steering, ascent and braking
 // have priority in the render layer. No physical position is commanded.
 const contextual=['launch','ascend','descent','dive','bankLeft','bankRight','brake'].includes(base.mode);
 const cue=contextual?.28:.12;
 for(const k of arrayKeys)target[k]=target[k].map((v,i)=>lerp(v,base[k][i],cue));
 target.bodyPitch=lerp(target.bodyPitch,base.bodyPitch,contextual?.36:.16);
 target.chestRoll+=clamp(bank,-1,1)*.055;
 target.headYaw+=clamp(bank,-1,1)*.085;
 target.headRoll-=clamp(bank,-1,1)*.08;
 target.hoverBob*=1-clamp(speed/22)*.75;
 // Actual launch/landing remain responsive, distinct from the timed showcase.
 if(base.mode==='launch'){const w=.6;for(const k of arrayKeys)target[k]=target[k].map((v,i)=>lerp(v,base[k][i],w));target.bodyPitch=lerp(target.bodyPitch,base.bodyPitch,w);}
 if(!s.pose){s.pose={};for(const k of arrayKeys)s.pose[k]=base[k].slice();for(const k of scalarKeys)s.pose[k]=base[k]??0;}
 s.transition=Math.max(0,s.transition-dt);const p=s.pose,b=1-Math.exp(-dt*(s.transition>0?7.0:6.0)),fast=1-Math.exp(-dt*8.0);
 for(const k of arrayKeys)for(let i=0;i<2;i++)p[k][i]=lerp(p[k][i],target[k][i],b);
 for(const k of scalarKeys)p[k]=lerp(p[k],target[k],k==='bodyRoll'?fast:b);
 return {...base,...Object.fromEntries(arrayKeys.map(k=>[k,p[k].slice()])),...Object.fromEntries(scalarKeys.map(k=>[k,p[k]])),label:c.name,clipIndex:s.selected,stuntRoll:spin.roll,stuntPitch:spin.pitch,scheduledSeconds:Math.max(0,s.nextAt-s.elapsed)};
}
// Visual-only performance of Johnny conjuring imaginary comic fire. The existing
// game decides whether an effect was emitted; these keyframes never command it.
// Original exaggerated visual panels. Each is an animated full-body comic
// gesture: gathering, bloom, extension and settling. No ability rules/timing.
const FIREBALL_POSES=COMIC_CASTS;
export const FIREBALL_CLIP_COUNT=FIREBALL_POSES.length;
export function createFireballPerformance(){return {age:1,index:-1,aim:0,weight:0,serial:0,novaAge:1,beam:0,phase:'idle',lastPose:null,fromPose:null};}
export function flashFireballPose(s){s.fromPose=s.lastPose;s.index=(s.index+1)%FIREBALL_POSES.length;s.age=0;s.weight=Math.max(s.weight,.38);s.serial++;return FIREBALL_POSES[s.index].hand;}
export function flashNovaPose(s){s.novaAge=0;}
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
export function sampleFireballPerformance(s,dt,{aiming=false,streaming=false,active=true}={}){
 dt=clamp(dt,0,.066);s.age+=dt;s.novaAge+=dt;
 const aim=active&&(aiming||streaming)?1:0;s.aim=lerp(s.aim,aim,1-Math.exp(-dt*11));
 s.beam=lerp(s.beam,active&&streaming?1:0,1-Math.exp(-dt*16));
 const t=clamp(s.age/.36),peak=active?(1-ease((t-.64)/.36))*ease((t+.07)/.23):0;
 s.weight=lerp(s.weight,peak,1-Math.exp(-dt*22));
 const c=FIREBALL_POSES[Math.max(0,s.index)];let p=sampleComicCast(Math.max(0,s.index),t);if(s.fromPose&&s.age<.07)p=blendComicPanel(s.fromPose,p,ease(s.age/.07));s.lastPose=structuredClone(p);const a=s.aim,b=s.beam,n=active?Math.sin(Math.PI*clamp(s.novaAge/.67)):0;
 const blend=(key,targets,w)=>p[key]=p[key].map((v,i)=>lerp(v,targets[i],w));
 blend('shoulder',[-.94,-1.49],a);blend('elbow',[-.89,-.22],a);blend('spread',[.23,.18],a);blend('yaw',[.12,-.04],a);
 // Beam performance is a broad iconic silhouette, with a clear wrist and
 // natural visual overlap between the arms, chest and head.
 blend('shoulder',[-1.08,-1.70],b);blend('elbow',[-.74,-.13],b);blend('spread',[.33,.17],b);blend('yaw',[.18,-.02],b);
 p.twist=lerp(p.twist,-.12,a);p.chest=lerp(p.chest,-.095,b);p.head=lerp(p.head,-.06,b);
 if(n>0){blend('shoulder',[-1.10,-1.10],n);blend('elbow',[-.42,-.42],n);blend('spread',[.94,.94],n);blend('yaw',[.20,-.20],n);p.twist*=1-n;p.chest-=n*.11;}
 const w=active?Math.max(s.aim,s.weight,n):0;
 s.phase=n>.035?'nova':b>.10?'beam':s.weight>.035?(t<.27?'gather':t<.56?'bloom':t<.78?'extension':'settle'):a>.035?'aim':'idle';
 return {...p,label:s.phase==='nova'?'Solar bloom':s.phase==='beam'?'Solar ribbon':s.weight>.025?c.name:a>.04?'Focused flame pose':'',phase:s.phase,weight:w,hand:streaming?1:c.hand,glow:active?Math.max(p.glow*s.weight,b*.44,n*.65):0};
}

// Decorative comic energy, not the game projectile's hit geometry. The game
// retains its existing world position and collision record.
export function createFantasyFireballVisual(T,gameRoot,elbow){
 const art=new T.Group(),hand=new T.Vector3(0,-.32,.04);
 if(elbow){elbow.updateWorldMatrix(true,false);elbow.localToWorld(hand);art.position.copy(hand).sub(gameRoot.position);if(art.position.length()>1.4)art.position.setLength(1.4);}
 gameRoot.add(art);gameRoot.material.visible=false;
 // Sculpted graphic comet, not a floating ball: a tapered golden core and
 // three thin curling orange shapes extending rearward.
 const core=new T.Mesh(new T.IcosahedronGeometry(.25,2),new T.MeshBasicMaterial({color:0xffeb94,toneMapped:false}));core.scale.set(.75,.75,1.44);art.add(core);
 const outer=new T.Mesh(new T.ConeGeometry(.24,.84,12,1),new T.MeshBasicMaterial({color:0xff8c21,toneMapped:false}));outer.rotation.x=-Math.PI/2;outer.position.z=-.24;art.add(outer);
 const pieces=[];for(let i=0;i<5;i++){const a=i*Math.PI*2/5,p=new T.Mesh(new T.ConeGeometry(.06,.43,5),new T.MeshBasicMaterial({color:i%2?0xffd64c:0xf65a16,toneMapped:false}));p.rotation.x=-Math.PI/2;p.position.set(Math.cos(a)*.16,Math.sin(a)*.16,-.33);art.add(p);pieces.push(p);}
 return {art,outer,core,pieces,age:0,offset:art.position.clone(),axis:new T.Vector3(0,0,1),elbow,root:gameRoot};
}
export function updateFantasyFireballVisual(visual,dt,velocity){
 if(!visual)return;visual.age+=dt;const t=ease(visual.age/.20);visual.art.position.copy(visual.offset).multiplyScalar(1-t);visual.art.visible=visual.age>.045;visual.art.scale.setScalar(.28+.72*ease((visual.age-.045)/.13));
 if(velocity?.lengthSq()>1e-6)visual.art.quaternion.setFromUnitVectors(visual.axis,velocity.clone().normalize());
 visual.core.scale.set(.75+.05*Math.sin(visual.age*22),.75,1.44+.13*Math.sin(visual.age*20));
 visual.pieces.forEach((p,i)=>{const a=i*Math.PI*2/5+visual.age*4;p.position.x=Math.cos(a)*.16;p.position.y=Math.sin(a)*.16;p.position.z=-.33-.045*Math.sin(i+visual.age*15);});
}
export function alignFantasyFireballVisual(T,visual){
 if(!visual?.elbow||!visual.root||visual.age>=.20)return;
 visual.elbow.updateWorldMatrix(true,false);visual.root.updateWorldMatrix(true,false);
 const wrist=visual.elbow.localToWorld(new T.Vector3(0,-.32,.04));visual.root.worldToLocal(wrist);
 visual.art.position.copy(wrist).multiplyScalar(1-ease((visual.age-.025)/.175));
}
export function createCastingGlow(T,arms){
 const hands=arms.map(({elbow})=>{const g=new T.Group();g.position.set(0,-.31,.025);elbow.add(g);g.visible=false;
 // Small wrist-attached hot ink accents, not a ring or premade orb hiding
 // the hand. Angular comic flicker grows and vanishes with the pose.
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const p=new T.Mesh(new T.ConeGeometry(.021,.13,7),new T.MeshBasicMaterial({color:i%2?0xffd84a:0xff8225,toneMapped:false,transparent:true,opacity:.82,depthWrite:false}));p.position.set(Math.cos(a)*.095,-.025,Math.sin(a)*.095);p.rotation.z=Math.sin(a)*.40;p.rotation.x=Math.cos(a)*.40;g.add(p);}
 return g;});
 let clock=0;return {update(p,enabled){clock+=.05;hands.forEach((h,i)=>{h.visible=enabled&&(i===p.hand||p.phase==='nova')&&p.glow>.05;h.scale.setScalar(.55+.58*p.glow);h.rotation.y+=.05;h.children.forEach((q,j)=>{q.scale.y=.72+.27*Math.sin(clock+j*1.9)+p.glow*.25;q.material.opacity=p.glow*.83;});});}};
}
// Fictional game flight stick curve and capped momentum response; the existing
// movement integrator remains authoritative. These are not aircraft controls.
export function aerialStickResponse(magnitude){const t=clamp((clamp(magnitude)-.085)/.915);const smooth=t*t*(3-2*t);return .18*t+.82*smooth;}
export function aerialGameAcceleration(currentSpeed,desiredSpeed,alignment,tier){const v=Math.max(0,currentSpeed),d=Math.max(0,desiredSpeed),n=clamp(tier,0,4);if(d<.12)return Math.max(42,v*1.86);if(alignment<.16&&v>1.2)return Math.max(68,v*1.32);return [38,54,76,112,150][Math.round(n)];}
