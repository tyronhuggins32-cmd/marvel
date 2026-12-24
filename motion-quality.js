// Distance-driven locomotion, separate from collision and game rules.
// Each performer has five authored walk, run and idle intentions.
import {HERO_GAITS,GAIT_SHAPE_KEYS,SHAPE_DEFAULTS} from './hero-gait-performances.js?v=192';
import {SPRINT_STYLES215,sprintWeight215,applySprintProfile215,retargetFoot215,retargetBody215} from './sprint-retarget215.js?v=215';
import {updateWalkReference217,applyWalkFoot217} from './walk-retarget217.js?v=217';
import {supportsNpcMotion250,poseConnectedNpc250} from './npc-motion250.js?v=250';
const tau=Math.PI*2, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t;
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const walk=(name,step,stance,lift,arm,elbow,lean,roll,twist)=>({name,step,stance,lift,arm,elbow,lean,roll,twist});
const idle=(name,duration,look,nod,shift,lean,left,right,elbow)=>({name,duration,look,nod,shift,lean,left,right,elbow});
export const performances={
 Johnny:{walks:[walk('Easy stride',.62,.61,.105,.32,.24,.025,.035,.10),walk('Confident',.72,.60,.12,.43,.20,-.025,.026,.125),walk('Casual swagger',.59,.64,.075,.24,.37,.035,.048,.13),walk('Alert',.52,.58,.145,.22,.42,.09,.018,.065),walk('Purposeful',.68,.58,.115,.39,.33,.075,.023,.10)],idles:[idle('Easy breathing',4,0,0,0,0,0,0,0),idle('Glance over shoulder',3.3,.58,-.04,.032,-.02,.03,-.07,.03),idle('Adjust glove',3.6,.07,.20,-.025,.05,-.78,-.75,.88),idle('Stretch shoulders',4,.11,-.10,.035,-.065,.47,.42,.35),idle('Hands on hips',4.6,-.15,.025,-.045,-.045,.10,.14,.72)]},
 Reed:{walks:[walk('Measured',.64,.65,.075,.22,.26,.055,.018,.09),walk('Thinking',.50,.69,.065,.13,.5,.09,.020,.06),walk('Laboratory brisk',.71,.58,.12,.34,.22,.055,.025,.095),walk('Careful step',.48,.66,.135,.12,.34,.055,.015,.05),walk('Leader stride',.69,.60,.085,.28,.26,.018,.017,.085)],idles:[idle('Quiet breathing',4.5,0,0,0,0,0,0,0),idle('Consider evidence',4.8,-.21,.22,.025,.04,-.10,-.52,.75),idle('Survey room',4,.62,.02,-.035,.02,.02,.05,.10),idle('Straighten sleeves',3.9,.05,.15,-.02,.05,-.48,-.54,.75),idle('Stand tall',4.5,.12,-.07,.035,-.05,.13,.12,.12)]},
 Sue:{walks:[walk('Graceful',.58,.62,.094,.25,.27,.02,.033,.08),walk('Relaxed',.54,.66,.08,.18,.31,.025,.049,.085),walk('Determined',.67,.58,.11,.31,.37,.065,.023,.10),walk('Cautious',.46,.67,.13,.13,.46,.065,.025,.06),walk('Heroine stride',.65,.59,.10,.34,.26,-.025,.030,.09)],idles:[idle('Quiet breathing',4.3,0,0,0,0,0,0,0),idle('Look around',3.7,-.58,.015,-.035,.015,.04,.025,.10),idle('Brush hair back',3.2,.14,-.07,.032,.025,-.04,-1.05,.85),idle('Fold hands',4.4,.09,.065,-.025,.05,-.55,-.55,.80),idle('Shift weight',4.2,-.22,.01,.055,-.01,.07,.02,.12)]},
 Ben:{walks:[walk('Heavy stride',.71,.68,.065,.22,.22,.08,.023,.072),walk('Easy lumber',.63,.71,.058,.19,.31,.04,.035,.08),walk('Steady march',.77,.65,.092,.31,.30,.07,.018,.085),walk('Careful step',.52,.70,.11,.16,.38,.08,.025,.055),walk('Heroic stride',.75,.63,.084,.34,.27,.035,.025,.09)],idles:[idle('Heavy breathing',4.6,0,0,0,0,0,0,0),idle('Scan horizon',4,-.46,.015,.035,.02,.04,.08,.1),idle('Roll shoulders',3.9,.08,-.07,-.04,-.035,.52,.42,.44),idle('Look down',3.8,.14,.24,.025,.05,-.14,-.10,.28),idle('Rest fists at sides',4.5,.12,-.02,-.045,-.04,.13,.12,.64)]},
 Sharon:{walks:[walk('Natural',.57,.64,.095,.25,.22,.03,.030,.08),walk('Relaxed stroll',.53,.67,.075,.17,.30,.015,.04,.08),walk('Curious',.49,.65,.12,.20,.35,.07,.025,.075),walk('Nervous steps',.44,.60,.13,.12,.48,.09,.018,.05),walk('Determined',.65,.58,.115,.32,.32,.085,.023,.095)],idles:[idle('Breathing',4.3,0,0,0,0,0,0,0),idle('Uneasy glance',3.5,.57,-.04,-.035,.045,.05,.07,.07),idle('Adjust glasses',3.4,.09,.07,.025,.04,-.05,-1.08,.95),idle('Clasp hands',4.2,-.14,.09,.04,.04,-.55,-.51,.74),idle('Listen',4.1,-.38,-.065,-.032,.035,.015,.05,.17)]},
 Civilian:{walks:[walk('Stroll',.53,.65,.08,.21,.24,.02,.025,.06),walk('Brisk',.63,.60,.095,.29,.32,.07,.025,.085),walk('Careful',.44,.68,.11,.11,.42,.04,.018,.05),walk('Relaxed',.57,.69,.065,.17,.21,.015,.033,.07),walk('Purposeful',.62,.62,.09,.25,.28,.035,.025,.06)],idles:[idle('Breathing',4.2,0,0,0,0,0,0,0),idle('Look left',3.5,.50,.02,.025,.03,.04,.06,.08),idle('Look right',3.8,-.55,-.025,-.025,-.015,.02,.05,.07),idle('Rest arms',4.5,.13,.12,.04,.03,-.27,-.33,.50),idle('Shift weight',4.1,-.16,.02,-.05,.02,.11,.035,.10)]}
};
// Running is independently authored per performer and per intention.
const running={
 Johnny:[walk('Athletic jog',.95,.45,.22,.54,.66,.14,.038,.15),walk('Long sprint',1.20,.37,.27,.70,.81,.22,.032,.20),walk('Loose run',.91,.46,.19,.50,.64,.12,.052,.13),walk('Quick-footed run',.84,.39,.24,.62,.88,.20,.024,.15),walk('Hero dash',1.10,.40,.25,.72,.72,.25,.032,.17)],
 Reed:[walk('Measured jog',.92,.47,.17,.44,.56,.14,.030,.10),walk('Long run',1.13,.41,.23,.60,.70,.18,.022,.16),walk('Urgent run',1.03,.39,.25,.65,.80,.22,.035,.17),walk('Careful jog',.80,.49,.20,.36,.62,.12,.026,.08),walk('Driven run',1.08,.42,.23,.58,.74,.20,.030,.15)],
 Sue:[walk('Light jog',.89,.45,.21,.51,.62,.13,.034,.13),walk('Easy run',.94,.46,.17,.42,.51,.12,.040,.10),walk('Focused sprint',1.08,.38,.26,.65,.81,.21,.025,.16),walk('Quick steps',.80,.42,.22,.40,.67,.15,.030,.12),walk('Graceful sprint',1.12,.39,.23,.60,.73,.18,.033,.15)],
 Ben:[walk('Heavy jog',.94,.52,.13,.42,.47,.15,.032,.12),walk('Boulder run',1.12,.49,.19,.55,.65,.25,.031,.15),walk('Steady power run',1.18,.45,.22,.64,.66,.22,.024,.13),walk('Braced run',.94,.52,.17,.39,.71,.18,.027,.10),walk('Hero momentum',1.22,.44,.20,.67,.68,.28,.026,.14)],
 Sharon:[walk('Natural jog',.88,.45,.18,.48,.53,.12,.034,.10),walk('Easy jog',.85,.48,.16,.39,.52,.10,.043,.10),walk('Urgent running',.97,.40,.22,.58,.72,.19,.030,.13),walk('Anxious sprint',.86,.39,.24,.42,.75,.22,.023,.11),walk('Determined sprint',1.04,.40,.25,.65,.78,.23,.030,.15)],
 Civilian:[walk('Jog',.80,.48,.16,.40,.51,.11,.030,.10),walk('Quick run',.92,.42,.22,.53,.63,.19,.028,.13),walk('Careful jog',.74,.50,.19,.37,.58,.12,.022,.08),walk('Easy run',.86,.47,.18,.43,.50,.09,.040,.10),walk('Brisk run',.98,.41,.22,.57,.69,.20,.027,.12)]
};
for(const [name,clips] of Object.entries(performances)){const hero=HERO_GAITS[name];if(hero)clips.walks=hero.walks;clips.runs=hero?hero.runs:running[name];}
export function createPerformance(name,offset=0){const clips=performances[name]||performances.Civilian;return {clips,name,sprint:0,hero:!!HERO_GAITS[name],stableGait:name==="Ben",feet:[null,null],maxRunReach:({Johnny:.47,Reed:.45,Sue:.45,Ben:.38,Sharon:.46,Civilian:.40})[name]||.40,maxReach:({Johnny:.34,Reed:.33,Sue:.33,Ben:.32,Sharon:.36,Civilian:.30})[name]||.30,index:Math.floor(offset)%5,previous:Math.floor(offset)%5,blend:1,phase:offset%1,distance:0,previousSpeed:0,accel:0,settle:0,wasGrounded:true,landing:0,idleTime:offset*.6,idleIndex:Math.floor(offset)%5,motion:0,run:0};}
export function stepPerformance(s,dt,speed,grounded=true,{running=null,lateral=0}={}){
 dt=clamp(dt,0,.10);speed=clamp(speed,0,12);
 const aTarget=clamp((speed-s.previousSpeed)/Math.max(dt,.001),-15,15);s.previousSpeed=speed;s.accel=mix(s.accel,aTarget,1-Math.exp(-7*dt));
 if(grounded&&!s.wasGrounded)s.landing=1;s.wasGrounded=grounded;s.landing*=Math.exp(-dt*7);
 let desired=grounded?clamp(speed/.75):0;
 s.motion=mix(s.motion,desired,1-Math.exp(-10*dt));const runWeight=running!==null&&s.hero?(running&&speed>.8?clamp((speed-.8)/1.8):0):clamp((speed-(s.hero?3.5:2.6))/(s.hero?2.0:3.8));s.run=mix(s.run,runWeight,1-Math.exp(-7*dt));s.sprint=mix(s.sprint??0,sprintWeight215(s.name,speed,grounded,running),1-Math.exp(-8*dt));
 if(grounded&&speed>.12){s.distance+=speed*dt;if(s.stableGait){if(s.idleTime>2.8){s.previous=s.index;s.index=(s.index+1)%5;s.blend=0;}s.distance=0;}else if(s.distance>=4.8){s.distance-=4.8;s.previous=s.index;s.index=(s.index+1)%5;s.blend=0;}s.idleTime=0;}
 else if(grounded){s.idleTime+=dt;const clip=s.clips.idles[s.idleIndex];if(s.idleTime>=clip.duration){s.idleTime-=clip.duration;s.idleIndex=(s.idleIndex+1)%5;}}
 s.blend=Math.min(1,s.blend+dt*2.3);let a=s.clips.walks[s.previous],b=s.clips.walks[s.index],g={name:b.name};const keys=['step','stance','lift','arm','elbow','lean','roll','twist',...GAIT_SHAPE_KEYS];for(const key of keys)g[key]=mix(a[key]??SHAPE_DEFAULTS[key],b[key]??SHAPE_DEFAULTS[key],ease(s.blend));
 const ar=s.clips.runs[s.previous],br=s.clips.runs[s.index];for(const key of keys)g[key]=mix(g[key],mix(ar[key]??SHAPE_DEFAULTS[key],br[key]??SHAPE_DEFAULTS[key],ease(s.blend)),s.run);
 applySprintProfile215(g,s.name,speed,s.run,s.sprint,grounded?1:0);
 updateWalkReference217(s,g,dt,speed,grounded,lateral);
 // The cycle distance is bounded by anatomical reach before advancing the phase.
 // This keeps stance-foot velocity matched to the actual ground speed.
 g.step=Math.min(g.step,mix(s.maxReach,s.maxRunReach,s.run)/g.stance);
 if(grounded)s.phase=(s.phase+(s.stableGait?Math.min(speed,5.9):speed)*dt/(2*g.step))%1;
 const clip=s.clips.idles[s.idleIndex],u=clamp(s.idleTime/clip.duration),w=ease(Math.min(u/.22,(1-u)/.22,1))*(1-s.motion),breath=Math.sin(s.idleTime*2.05)*(1-s.motion);
 // Lead with the eyes and chest; hands arrive later and release independently.
 const envelope=(start,end)=>ease(Math.min((u-start)/.19,(end-u)/.22,1))*(1-s.motion);
 const gaze=envelope(.02,.86),weight=envelope(.08,.97),gesture=envelope(.17,.94),rightW=envelope(.20,.91);
 const secondary={look:clip.look*gaze,nod:clip.nod*gaze,shift:clip.shift*weight,lean:clip.lean*weight,left:clip.left*gesture,right:clip.right*rightW,elbow:clip.elbow*Math.max(gesture,rightW),breath};
 return {g,secondary,walkName:b.name,runName:br.name,sprintName:s.sprint>.58?(SPRINT_STYLES215[s.name]?.sprint||br.name):null,idleName:clip.name,phase:s.phase,sprint:s.sprint,refWeight:g.refWeight,motion:s.motion,run:s.run,accel:s.accel,landing:s.landing};
}
export function sampleFoot(phase,g,amount=1,side=0){
 const t=((phase%1)+1)%1,stance=g.stance,reach=g.step*stance,sw=clamp((t-stance)/(1-stance));
 // Constant backward stance speed equals actual root speed; swing eases through toe-off.
 const sh=g.skew??0,warped=sw+sh*sw*(1-sw),apex=g.apex??.5;
 const peak=sw<apex?.5*sw/apex:.5+.5*(sw-apex)/(1-apex);
 const z=(t<stance?reach*(1-2*t/stance):reach*(2*ease(warped)-1))*amount;
 const lift=(t<stance?0:Math.pow(Math.sin(Math.PI*peak),1.6)*g.lift)*amount;
 const heel=g.heel??.13,toe=g.toe??.21;
 const roll=(t<stance?-heel*(1-ease(t/stance/.16))+toe*ease((t/stance-.78)/.22):mix(toe,-heel,ease(sw)))*amount;
 const arm=(Math.cos(t*tau+(g.armPhase??0))+(g.harmonic??0)*Math.sin(2*t*tau))*g.arm*amount+(g.bias??0)*amount;
 const elbow=-.13-g.elbow*(.45+.55*Math.max(0,-arm));
 return applyWalkFoot217(retargetFoot215(g,t,amount,{z,lift,roll,arm,elbow,contact:t<stance?1:0,cycle:t,stance}),g,t,amount,side);
}
export function solveLeg(z,down,L,M){const d=clamp(Math.hypot(z,down),.04,L+M-.003),knee=Math.acos(clamp((d*d-L*L-M*M)/(2*L*M),-1,1));return {hip:-Math.atan2(z,down)-Math.atan2(M*Math.sin(knee),L+M*Math.cos(knee)),knee};}
export function poseSecondary(p){let t=p.phase*tau,w=p.motion,q=p.secondary,g=p.g;const b=retargetBody215(g,p.phase,w,{bob:(g.bob??(.013+.029*p.run))*(1-Math.cos(t*2))*w,lean:g.lean*w,roll:Math.sin(t)*g.roll*w,twist:Math.sin(t)*g.twist*w});return {bob:b.bob+.004*q.breath-.035*p.landing,lean:b.lean+q.lean+clamp(p.accel*.006,-.055,.075)*w,roll:b.roll+q.shift,twist:b.twist,headYaw:-b.twist*.45+q.look,headPitch:-b.lean*.35+q.nod,headRoll:-b.roll*.65-q.shift*.45};}
// Lightweight shared adapter for the existing separate-part civilian models.
export function poseCivilian(T,rig,state,dt,speed){const p=stepPerformance(state,dt,speed),b=poseSecondary(p);if(supportsNpcMotion250(rig,state))return poseConnectedNpc250(T,rig,state,dt,speed,p,b,sampleFoot,solveLeg);const d=(o,k,v)=>{if(o)o.rotation[k]=T.MathUtils.damp(o.rotation[k],v,16,dt)};for(let i=0;i<2;i++){const l=rig.legs[i],a=rig.arms[i],f=sampleFoot(p.phase+i*.5,p.g,p.motion),L=state.hero?Math.abs(l.knee?.position.y??.39):.39,M=state.hero?Math.abs(l.foot?.position.y??.38):.38,down=state.hero?Math.min(L+M-.015-f.lift,Math.sqrt(Math.max(.04,(L+M-.006)**2-f.z*f.z))):.754-f.lift,h=solveLeg(f.z,down,L,M);d(l.leg,'x',h.hip);d(l.knee,'x',h.knee);d(l.foot,'x',-h.hip-h.knee+f.roll);d(a.arm,'x',f.arm+(i?p.secondary.right:p.secondary.left));d(a.elbow,'x',f.elbow-p.secondary.elbow);d(a.arm,'z',(i?1:-1)*((p.g.spread??.035)+.10*Math.abs(p.secondary.shift)));}rig.root.position.y=b.bob;d(rig.head,'y',b.headYaw);d(rig.head,'x',b.headPitch);d(rig.head,'z',b.headRoll);return p;}

export function plantedFoot(state,i,pose,world,hipX,forward=1,enabled=true){
 let anchor=state.feet[i],sin=Math.sin(world.yaw),cos=Math.cos(world.yaw),z=pose.z*forward;
 const baseX=pose.x??0,footX=hipX+baseX;const candidate={x:world.x+cos*footX+sin*z,z:world.z-sin*footX+cos*z};
 if(!enabled||!pose.contact||state.motion<.3){
  state.feet[i]=null;return {...pose,x:baseX,z:pose.z};
 }
 const limit=mix(state.maxReach,state.maxRunReach,state.run);
 if(!anchor){anchor={...candidate};state.feet[i]=anchor;}
 const dx=anchor.x-world.x,dz=anchor.z-world.z,localX=cos*dx-sin*dz-hipX,localZ=(sin*dx+cos*dz)*forward;
 // A sharp turn or teleport releases the contact rather than twisting a limb.
 if(Math.abs(localX)>.17||Math.abs(localZ)>limit+.085){
  state.feet[i]={...candidate};return {...pose,x:baseX,z:pose.z};
 }
 // Feather heel strike and toe-off for smooth clip transitions.
 const phase=pose.cycle/pose.stance;
 const weight=ease(Math.min(phase/.13,(1-phase)/.13,1))*.94;
 return {...pose,x:mix(baseX,localX,weight),z:mix(pose.z,localZ,weight)};
}
export function clearContacts(state){state.feet[0]=state.feet[1]=null}
