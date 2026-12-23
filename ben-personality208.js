// Original non-combat performance tracks for the classic 206 Ben face and rig.
// A deliberately additive idle layer: no input, position, speed, scene or game
// rule is changed. Each sequence is built from independently authored poses;
// all start/end at a neutral offset so walking can interrupt naturally.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
const blend=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const damp=(a,b,k,dt)=>blend(a,b,1-Math.exp(-k*dt));
const KEYS=['hp','hy','hr','tp','tt','tr','sl','sr','el','er','zl','zr','yl','yr','wl','wr','fl','fr','smile','concern','browLift','focus','breath','speak'];
const MORPHS=['smile','concern','browLift','focus','breath','speak'];
const caps={
 hp:[-.18,.24],hy:[-.54,.54],hr:[-.15,.15],
 tp:[-.10,.18],tt:[-.19,.19],tr:[-.075,.075],
 sl:[-.90,.30],sr:[-.90,.30],el:[-.95,.20],er:[-.95,.20],
 zl:[-.22,.18],zr:[-.18,.22],yl:[-.24,.27],yr:[-.27,.24],
 wl:[-.20,.20],wr:[-.20,.20],fl:[-.24,.12],fr:[-.24,.12],
 smile:[0,.57],concern:[0,.5],browLift:[0,.63],focus:[0,.68],breath:[0,.25],speak:[0,.53]
};
const N=Object.freeze({});
// Offset conventions: forward shoulder raises and elbow bends use -X,
// spread is signed in the model's own side direction; positive wrist is
// gentle flex, not a change to the object's grip or collision pose.
const clips={
 'quiet-breath':{name:'Quiet breathing',seconds:5.3,keys:[
  [0,N],[.14,{tp:-.02,hp:.012,sl:.045,sr:.03,breath:.22}],
  [.38,{tp:-.035,tt:.012,tr:.009,sl:.065,sr:.048,zl:-.016,zr:.014,breath:.25}],
  [.63,{tp:.018,hp:.024,fl:-.07,fr:-.06,breath:.06}],
  [.82,{tp:-.012,hp:-.006,sl:.04,sr:.045,breath:.14}],[1,N]]},
 'street-scan':{name:'Scanning the horizon',seconds:4.9,keys:[
  [0,N],[.12,{hy:-.18,hr:-.012,browLift:.15,focus:.08}],
  [.30,{hy:-.46,hp:-.035,tt:-.105,tr:-.012,sl:.025,sr:-.06,focus:.22,browLift:.22}],
  [.46,{hy:-.38,hp:.025,tt:-.08,concern:.07}],
  [.63,{hy:.27,tt:.12,tr:.018,hp:-.02,browLift:.24}],
  [.81,{hy:.14,tt:.055,smile:.1}],[1,N]]},
 'listening':{name:'Listening carefully',seconds:4.4,keys:[
  [0,N],[.17,{hy:.14,hp:-.05,hr:.06,browLift:.24}],
  [.33,{hy:.24,hp:.035,hr:.12,tt:.04,sl:.04,el:.08,concern:.15,focus:.18}],
  [.55,{hy:.18,hp:.06,hr:.085,tp:.055,concern:.27,focus:.28}],
  [.74,{hy:.09,hp:.105,hr:.025,tp:.035,browLift:.12}],
  [.88,{hp:-.04,hy:.02,smile:.12}],[1,N]]},
 'shoulder-release':{name:'Loosening his shoulders',seconds:4.2,keys:[
  [0,N],[.14,{sl:-.11,sr:-.06,el:-.1,er:-.06,tt:-.04,hp:.018}],
  [.30,{tp:-.075,sl:-.18,sr:-.15,zl:-.10,zr:.085,el:-.15,er:-.12,breath:.25}],
  [.46,{tp:-.03,sl:.21,sr:-.05,tt:.06,tr:.04,hp:-.025,el:.10}],
  [.60,{tp:.065,sr:.22,sl:.08,zr:.10,tt:-.04,tr:-.03,er:.12,breath:.09}],
  [.78,{sl:-.045,sr:-.035,el:-.04,er:-.04,hp:.035,smile:.08}],[1,N]]},
 'weight-shift':{name:'Settling into his stance',seconds:4.8,keys:[
  [0,N],[.19,{tr:.026,tt:.03,hr:-.026,sl:.07,sr:-.035}],
  [.39,{tr:.066,tt:.055,hr:-.056,tp:.035,hy:-.075,zl:-.03,zr:.06,smile:.08}],
  [.61,{tr:.052,tt:-.015,hy:.12,hr:-.045,sl:.05,breath:.16}],
  [.79,{tr:-.032,tt:-.04,hr:.04,hp:-.018,zl:-.055,zr:.02}],
  [.92,{tr:-.009,hr:.008}],[1,N]]},
 'wrist-relax':{name:'Relaxing his stone hands',seconds:3.9,keys:[
  [0,N],[.12,{hp:.11,hy:-.09,sl:-.12,el:-.24,yl:.08}],
  [.31,{hp:.18,hy:-.12,sl:-.26,el:-.49,yl:.15,fl:-.22,wl:.15,browLift:.23}],
  [.51,{hp:.13,hy:.11,sr:-.20,er:-.44,yr:-.12,fr:-.23,wr:-.13,fl:-.10,wl:-.10,smile:.11}],
  [.69,{sr:-.13,er:-.26,wr:.16,fr:-.14,sl:.025,hy:.03,hp:.08}],
  [.85,{sr:-.04,er:-.08,fr:-.06,hp:.02}],[1,N]]},
 'dust-brush':{name:'Brushing dust from his arm',seconds:4.7,keys:[
  [0,N],[.14,{hp:.095,hy:-.16,tt:-.045,sl:-.18,el:-.17,zl:-.04}],
  [.30,{hp:.16,hy:-.22,tt:-.07,sl:-.27,el:-.30,sr:-.36,er:-.52,zr:-.13,yr:-.16,fr:-.09}],
  [.42,{hp:.19,hy:-.23,tp:.045,sl:-.34,el:-.37,sr:-.54,er:-.66,zr:-.16,yr:-.20,fr:-.18,focus:.17}],
  [.56,{hp:.14,hy:-.17,sl:-.21,el:-.25,sr:-.34,er:-.42,zr:-.12,yr:-.12,wr:.11,fr:-.16}],
  [.70,{hp:.09,hy:-.11,sl:-.09,el:-.08,sr:-.16,er:-.17,zr:-.05,yr:-.06,fr:-.09}],
  [.86,{hp:.015,hy:-.03,hr:-.02,smile:.1}],[1,N]]},
 'curious-pause':{name:'Pensive curiosity',seconds:5.5,keys:[
  [0,N],[.16,{hy:-.12,hp:-.045,browLift:.33}],
  [.34,{hy:-.18,hp:.11,hr:-.05,tp:.045,sl:.02,sr:-.075,er:-.12,browLift:.46,concern:.12}],
  [.52,{hy:.07,hp:.19,hr:-.075,tp:.06,tt:.04,zr:.045,er:-.19,concern:.26,focus:.35}],
  [.73,{hy:.12,hp:.08,hr:.03,tt:.03,browLift:.27,focus:.26}],
  [.88,{hp:-.015,smile:.19,browLift:.07}],[1,N]]},
 'friendly-ack':{name:'Friendly teammate acknowledgement',seconds:3.7,keys:[
  [0,N],[.12,{hp:-.035,hy:.09,tt:.025,browLift:.27,smile:.19}],
  [.29,{hp:.055,hy:.14,sr:-.30,er:-.52,zr:.11,yr:.04,fr:-.17,wr:.12,smile:.46}],
  [.46,{hp:-.026,hy:.11,sr:-.34,er:-.42,zr:.13,yr:.05,wr:-.07,fr:-.19,smile:.53}],
  [.65,{hp:.036,hy:.06,sr:-.14,er:-.16,zr:.05,fr:-.09,smile:.4}],
  [.84,{hp:-.01,hy:.02,smile:.18}],[1,N]]},
 'pleasant-surprise':{name:'Surprised, then amused',seconds:4.3,keys:[
  [0,N],[.09,{hp:-.075,tr:.015,sl:-.07,sr:-.11,zl:-.035,zr:.045,browLift:.53,speak:.13}],
  [.24,{hp:-.12,hy:.14,tp:-.06,sl:-.13,sr:-.18,el:-.22,er:-.28,zl:-.075,zr:.08,browLift:.63,concern:.20,speak:.25}],
  [.39,{hp:.027,hy:.18,tt:.045,sl:-.05,sr:-.075,fr:-.1,smile:.35,browLift:.27}],
  [.57,{hp:.09,hr:-.045,tp:.06,smile:.52,breath:.18}],
  [.73,{hp:.012,hr:-.02,hy:.05,smile:.38,breath:.20}],
  [.88,{hp:-.018,smile:.16}],[1,N]]}
};
export const BEN_IDLE_208=Object.freeze(Object.entries(clips).map(([id,c])=>Object.freeze({id,name:c.name,duration:c.seconds})));
const order=BEN_IDLE_208.map(c=>c.id);
const base=()=>Object.fromEntries(KEYS.map(k=>[k,0]));
function sample(id,u){
 const c=clips[id]||clips['quiet-breath'];u=clamp(u);
 let k=1;while(k<c.keys.length-1&&u>c.keys[k][0])k++;
 const [a,p]=c.keys[k-1],[b,q]=c.keys[k],w=ease((u-a)/(b-a));
 const o={};for(const key of KEYS)o[key]=clamp(blend(p[key]||0,q[key]||0,w),...caps[key]);
 return o;
}
export function sampleBenIdle208(id,u){return {clip:id,...sample(id,u)}}
export function createBenPersonality208(){
 return {time:0,idleAge:0,weight:0,index:0,clip:'quiet-breath',elapsed:0,from:base(),current:base(),blendAge:1,voice:0,gaze:0,lastCue:'',nearLast:false,pending:'',metrics:null};
}
const cueMap={
 curious:'curious-pause',curiosity:'curious-pause',concern:'listening',listen:'listening',surprise:'pleasant-surprise',
 greet:'friendly-ack',teammate:'friendly-ack',relax:'shoulder-release',dust:'dust-brush',inspect:'wrist-relax',
 focus:'street-scan',determined:'street-scan',thinking:'curious-pause'
};
function choose(s,id){
 if(!clips[id])return;
 s.from={...s.current};s.clip=id;s.elapsed=0;s.blendAge=0;
}
function cleanInput(x){return typeof x==='number'&&Number.isFinite(x)?x:0;}
export function stepBenPersonality208(s,dt,input={}){
 dt=clamp(dt,0,.075);s.time+=dt;
 const active=input.active!==false,grounded=input.grounded!==false,eligible=input.eligible!==false;
 const speed=Math.max(0,cleanInput(input.speed));
 // Gestures release immediately when locomotion or existing action takes
 // priority; no pose can trap the player or hold a button.
 const stillWeight=active&&grounded&&eligible?1-ease((speed-.08)/.35):0;
 if(stillWeight>.72)s.idleAge+=dt;else s.idleAge=Math.max(0,s.idleAge-dt*4);
 const target=s.idleAge>.22?stillWeight:0;
 s.weight=damp(s.weight,target,target>s.weight?5.7:18.0,dt);
 if(s.weight<.0007&&target===0)s.weight=0;

 const near=!!input.teammateNearby,cue=typeof input.cue==='string'?input.cue:'';
 const cueEvent=cue&&cue!==s.lastCue&&cueMap[cue];
 const greetEvent=near&&!s.nearLast;
 if(cueEvent||greetEvent)s.pending=cueEvent?cueMap[cue]:'friendly-ack';
 if(!cue&&!near&&s.pending==='friendly-ack')s.pending='';
 if(target>.6&&s.pending){choose(s,s.pending);s.pending='';}
 if(target>.32||s.weight>.02)s.elapsed+=dt;
 if(s.elapsed>=clips[s.clip].seconds){
  // Natural cyclic selection, not random speed variants. Context changes
  // can interrupt the schedule; the default sequence is evenly varied.
  s.index=(s.index+1)%order.length;choose(s,order[s.index]);
 }
 if(target<.01&&s.weight===0&&s.idleAge===0){
  // When locomotion is resumed, next idle starts at a neutral frame.
  s.elapsed=0;s.from=base();s.current=base();s.blendAge=1;
 }
 s.blendAge=Math.min(1,s.blendAge+dt);
 const pose=sample(s.clip,s.elapsed/clips[s.clip].seconds),mixWeight=ease(s.blendAge/.32);
 for(const k of KEYS)s.current[k]=clamp(blend(s.from[k],pose[k],mixWeight),...caps[k]);
 const desiredYaw=target>.2&&near?clamp(cleanInput(input.teammateYaw),-.40,.40):0;
 s.gaze=damp(s.gaze,desiredYaw,7.5,dt);
 s.lastCue=cue;s.nearLast=near;
 // Audio envelope may only be taken from an approved existing dialogue
 // recording. No text-to-speech or fabricated voice is used.
 s.voice=damp(s.voice,active?clamp(cleanInput(input.voiceLevel))*0.53:0,12,dt);
 const w=s.weight,p=s.current;
 const face={};for(const k of MORPHS)face[k]=clamp(p[k],...caps[k]);
 face.speak=Math.max(face.speak,s.voice);
 const out={
  clip:s.clip,name:clips[s.clip].name,progress:clamp(s.elapsed/clips[s.clip].seconds),weight:w,
  headPitch:p.hp*w,headYaw:clamp(p.hy*w+s.gaze*w,-.56,.56),headRoll:p.hr*w,
  torsoPitch:p.tp*w,torsoTwist:p.tt*w,torsoRoll:p.tr*w,
  shoulder:[p.sl*w,p.sr*w],elbow:[p.el*w,p.er*w],spread:[p.zl*w,p.zr*w],armYaw:[p.yl*w,p.yr*w],
  wrist:[p.wl*w,p.wr*w],fingerRelax:[p.fl*w,p.fr*w],
  face,speaking:Math.max(p.speak*w,s.voice),lookYaw:clamp(p.hy*w+s.gaze*w,-.56,.56)
 };
 s.metrics={clip:out.clip,name:out.name,progress:out.progress,weight:w,idleAge:s.idleAge,lookYaw:out.lookYaw,face:{...face},speaking:out.speaking};
 return out;
}
// Call immediately after createBenFace206's updateExpression. Leave its real
// eye geometry, blink, original stone sculpt and pupil tracking in charge.
// Context morphs are mixed into the existing same seven morph targets;
// zero weight preserves the pre-existing actor exactly.
export function applyBenPersonalityFace208(model,frame){
 const mesh=model?.face||model;
 const weights=mesh?.morphTargetInfluences;
 if(!weights||weights.length<7||!frame)return false;
 const w=clamp(frame.weight);
 for(let k=0;k<6;k++){
  const key=MORPHS[k],target=clamp(frame.face?.[key],...caps[key]);
  // Keep organic underlying breath and no fake speaking when a gesture is
  // interrupted. Voice amplitude is consumed only by the face, not audio.
  const b=key==='breath'?w*.72:w*.86;
  let value=blend(clamp(weights[k]),target,b);
  if(key==='speak')value=Math.max(value,clamp(frame.speaking,0,.53));
  weights[k]=clamp(value);
 }
 // Mirror the final pose to the silhouette hull exactly, avoiding ghosting.
 for(const child of mesh.children||[])if(child.morphTargetInfluences?.length===weights.length){
  for(let k=0;k<7;k++)child.morphTargetInfluences[k]=weights[k];
 }
 return true;
}
