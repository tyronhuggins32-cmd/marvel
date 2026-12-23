// Original fantasy superhero animation presentation. No modification of
// projectiles, targeting, damage, world collision, or input authority.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const arrayKeys=['hip','knee','shoulder','elbow','spread','ankle'];
const scalarKeys=['bodyPitch','bodyRoll','chestPitch','chestTwist','chestRoll','headPitch','headYaw','headRoll','hoverBob'];
const pose=(hip,knee,shoulder,elbow,spread,ankle,bodyPitch,chestPitch,headPitch)=>({hip,knee,shoulder,elbow,spread,ankle,bodyPitch,chestPitch,headPitch});
const clip=(name,family,period,amplitude,body)=>Object.freeze({name,family,period,amplitude,...body});
// Thirty independently authored full-body silhouettes. Each is sampled as a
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
 clip('Brake open bloom','brake',3.1,.1,pose([-.45,-.27],[.61,.47],[-.71,-.62],[-.54,-.64],[.74,.69],[.09,.16],.28,.14,.07)),
 clip('Left banking arc','bankLeft',3.6,.065,pose([-.15,-.30],[.21,.43],[-1.26,.39],[-.43,-.58],[.55,.19],[.18,.12],.94,.10,-.28)),
 clip('Right banking arc','bankRight',3.65,.065,pose([-.29,-.14],[.42,.22],[.37,-1.24],[-.57,-.45],[.19,.55],[.12,.18],.96,.10,-.29)),
 clip('Nova comet','nova',2.45,.035,pose([.05,.015],[.06,.08],[.82,.92],[-.06,-.08],[.055,.06],[.28,.28],1.40,-.035,-.51))
]);
export function createAerialDirector(random=Math.random){return {random,selected:-1,family:'',pending:'',pendingAge:0,age:0,clock:0,nextAt:0,elapsed:0,pose:null,active:false,changes:0,override:null};}
function familyFor(mode){if(mode==='hover')return 'hover';if(['cruise','swift'].includes(mode))return 'travel';return mode;}
function sampleClip(c,clock,bank=0){
 const t=clock*Math.PI*2/c.period,beat=Math.sin(t),cross=Math.cos(t*.77),a=c.amplitude;
 const p={};for(const k of arrayKeys)p[k]=c[k].map((x,i)=>x+(i===0?1:-1)*a*Math.sin(t+(i?1.4:.2)+arrayKeys.indexOf(k)*.74));
 p.bodyPitch=c.bodyPitch+a*.5*Math.sin(t*.6);p.bodyRoll=clamp(bank,-1.12,1.12)+a*.48*beat;
 p.chestPitch=c.chestPitch+a*.30*cross;p.chestTwist=clamp(bank*.14,-.18,.18)+a*.52*beat;p.chestRoll=-bank*.12+a*.35*cross;
 p.headPitch=c.headPitch+a*.46*beat;p.headYaw=a*1.7*Math.sin(t*.45)+bank*.13;p.headRoll=-bank*.13+a*.48*cross;
 p.hoverBob=c.family==='hover'?.065*beat+.018*Math.sin(t*2):.018*beat;return p;
}
function pick(state,family){
 let ids=AERIAL_CLIPS.flatMap((c,i)=>c.family===family?[i]:[]);
 if(family==='nova')ids=ids.concat([12,13,16,21]); // compatible streamlined fantasy silhouettes
 if(!ids.length)return state.selected;
 const rest=ids.filter(i=>i!==state.selected);
 const candidates=rest.length?rest:ids;
 return candidates[Math.min(candidates.length-1,Math.floor(state.random()*candidates.length))];
}
function setSelection(s,id){
 if(!Number.isInteger(id)||id<0||id>=AERIAL_CLIPS.length)return;
 if(s.selected!==id){s.selected=id;s.changes++;}
 s.nextAt=60+clamp(s.random(),0,.999999)*60;s.elapsed=0;
}
export function selectAerialPreview(s,id){s.override=Number.isInteger(id)&&id>=0&&id<AERIAL_CLIPS.length?id:null;if(s.override!==null)setSelection(s,s.override);return s.override;}
export function advanceAerialDirector(s,dt,wallDt,base,{flying=false,bank=0,vertical=0,speed=0}={}){
 dt=clamp(dt,0,.06);wallDt=clamp(wallDt??dt,0,.25);
 if(!flying){s.active=false;s.pendingAge=0;s.pending='';s.pose=null;return {...base,clipIndex:-1,scheduledSeconds:s.nextAt};}
 const first=!s.active;s.active=true;s.clock+=dt;s.elapsed+=wallDt;
 let family=familyFor(base.mode);if(family==='launch')family='ascend';
 if(first){s.family=family;const id=s.override??pick(s,family);setSelection(s,id<0?0:id);}
 if(s.override!==null){if(s.selected!==s.override)setSelection(s,s.override);}
 else if(family!==s.family){
  if(s.pending!==family){s.pending=family;s.pendingAge=0;}s.pendingAge+=dt;
  if(s.pendingAge>.18){s.family=family;s.pending='';s.pendingAge=0;const id=pick(s,family);if(id>=0)setSelection(s,id);}
 }else{s.pending='';s.pendingAge=0;if(s.elapsed>=s.nextAt){const id=pick(s,s.family);if(id>=0)setSelection(s,id);}}
 const c=AERIAL_CLIPS[s.selected]??AERIAL_CLIPS[0],target=sampleClip(c,s.clock,bank);
 // Actual launch/landing remain responsive, distinct from the timed showcase.
 if(base.mode==='launch'){const w=.6;for(const k of arrayKeys)target[k]=target[k].map((v,i)=>lerp(v,base[k][i],w));target.bodyPitch=lerp(target.bodyPitch,base.bodyPitch,w);}
 if(!s.pose){s.pose={};for(const k of arrayKeys)s.pose[k]=base[k].slice();for(const k of scalarKeys)s.pose[k]=base[k]??0;}
 const p=s.pose,b=1-Math.exp(-dt*2.8),fast=1-Math.exp(-dt*5.2);
 for(const k of arrayKeys)for(let i=0;i<2;i++)p[k][i]=lerp(p[k][i],target[k][i],b);
 for(const k of scalarKeys)p[k]=lerp(p[k],target[k],k==='bodyRoll'?fast:b);
 return {...base,...Object.fromEntries(arrayKeys.map(k=>[k,p[k].slice()])),...Object.fromEntries(scalarKeys.map(k=>[k,p[k]])),label:c.name,clipIndex:s.selected,scheduledSeconds:Math.max(0,s.nextAt-s.elapsed)};
}
// Visual-only performance of Johnny conjuring imaginary comic fire. The existing
// game decides whether an effect was emitted; these keyframes never command it.
const FIREBALL_POSES=[
 {name:'Comet cast',shoulder:[-.44,-1.75],elbow:[-.75,-.48],spread:[.26,.14],twist:-.10},
 {name:'Radiant cast',shoulder:[-1.70,-.42],elbow:[-.50,-.76],spread:[.16,.24],twist:.10},
 {name:'Spark flourish',shoulder:[-.92,-1.58],elbow:[-.92,-.36],spread:[.28,.16],twist:-.05},
 {name:'Twin glow',shoulder:[-1.28,-1.36],elbow:[-.55,-.48],spread:[.22,.21],twist:0},
 {name:'Sunburst gesture',shoulder:[-.35,-1.92],elbow:[-.65,-.31],spread:[.32,.19],twist:-.12}
];
export const FIREBALL_CLIP_COUNT=FIREBALL_POSES.length;
export function createFireballPerformance(){return {age:1,index:-1,aim:0,weight:0,serial:0};}
export function flashFireballPose(s){s.index=(s.index+1)%FIREBALL_POSES.length;s.age=0;s.weight=Math.max(s.weight,.42);s.serial++;return s.index%2===0?1:0;}
export function sampleFireballPerformance(s,dt,{aiming=false,streaming=false,active=true}={}){
 s.age+=clamp(dt,0,.06);const targetAim=active&&(aiming||streaming)?1:0;s.aim=lerp(s.aim,targetAim,1-Math.exp(-dt*8));
 const t=clamp(s.age/.46),peak=active?Math.max(0,.62*(1-t)+.46*Math.sin(Math.PI*t)):0;s.weight=lerp(s.weight,peak,1-Math.exp(-dt*16));
 const c=FIREBALL_POSES[Math.max(0,s.index)],w=Math.max(s.aim,s.weight),a=s.aim;
 return {label:s.weight>.025?c.name:s.aim>.04?'Focused flame pose':'',weight:w,hand:s.index%2===0?1:0,glow:Math.max(peak,a*.42),
  shoulder:c.shoulder.map((v,i)=>lerp(v,i===1?-1.47:-.93,a)),elbow:c.elbow.map((v,i)=>lerp(v,i===1?-.18:-.95,a)),
  spread:c.spread.map(v=>lerp(v,.13,a)),twist:c.twist*s.weight};
}

// Decorative comic energy, not the game projectile's hit geometry. The game
// retains its existing world position and collision record.
export function createFantasyFireballVisual(T,gameRoot,elbow){
 const art=new T.Group(),hand=new T.Vector3(0,-.32,.04);if(elbow){elbow.updateWorldMatrix(true,false);elbow.localToWorld(hand);art.position.copy(hand).sub(gameRoot.position);if(art.position.length()>1.4)art.position.setLength(1.4);}
 gameRoot.add(art);gameRoot.material.visible=false;
 const outer=new T.Mesh(new T.IcosahedronGeometry(.28,2),new T.MeshBasicMaterial({color:0xff9c28}));art.add(outer);
 const core=new T.Mesh(new T.IcosahedronGeometry(.24,2),new T.MeshBasicMaterial({color:0xffe47a}));art.add(core);
 const pieces=[];for(let i=0;i<6;i++){const a=i*Math.PI/3;const p=new T.Mesh(new T.TetrahedronGeometry(.14),new T.MeshBasicMaterial({color:i%2?0xfff1ad:0xff6622,side:T.DoubleSide}));p.position.set(Math.cos(a)*.23,Math.sin(a)*.23,0);p.rotation.set(a*.7,a,Math.PI*.25);p.scale.set(.65,1.6,.75);art.add(p);pieces.push(p);}
 return {art,outer,core,pieces,age:0,offset:art.position.clone()};
}
export function updateFantasyFireballVisual(visual,dt){
 if(!visual)return;visual.age+=dt;const t=clamp(visual.age/.17),ease=t*t*(3-2*t);visual.art.position.copy(visual.offset).multiplyScalar(1-ease);
 visual.outer.rotation.y+=dt*4;visual.core.rotation.x+=dt*3.5;
 visual.pieces.forEach((p,i)=>{const a=i*Math.PI/3+visual.age*2.3;p.position.x=Math.cos(a)*(.22+.02*Math.sin(visual.age*12+i));p.position.y=Math.sin(a)*(.22+.02*Math.cos(visual.age*12+i));p.rotation.z=a;});
}
export function createCastingGlow(T,arms){
 const hands=arms.map(({elbow})=>{const g=new T.Group();g.position.set(0,-.31,.025);elbow.add(g);g.visible=false;
 const sphere=new T.Mesh(new T.IcosahedronGeometry(.15,2),new T.MeshBasicMaterial({color:0xffffae}));g.add(sphere);
 const r=new T.Mesh(new T.TorusGeometry(.18,.015,8,24),new T.MeshBasicMaterial({color:0xffac35}));r.rotation.x=Math.PI/2;g.add(r);return g;});
 return {update(p,enabled){hands.forEach((h,i)=>{h.visible=enabled&&i===p.hand&&p.glow>.05;h.scale.setScalar(.35+.65*p.glow);});}};
}
// Fictional game flight stick curve and capped momentum response; the existing
// movement integrator remains authoritative. These are not aircraft controls.
export function aerialStickResponse(magnitude){const t=clamp((clamp(magnitude)-.105)/.895);return .64*t+.36*t*t;}
export function aerialGameAcceleration(currentSpeed,desiredSpeed,alignment,tier){const v=Math.max(0,currentSpeed),d=Math.max(0,desiredSpeed),n=clamp(tier,0,4);if(d<.12)return Math.max(23,v*1.42);if(alignment<.25&&v>1.2)return Math.max(36,v*1.08);return [26,30,34,39,45][Math.round(n)];}
