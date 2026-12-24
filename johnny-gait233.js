// Johnny-only visual retarget using measured user FBX joint channels.
// Actual displacement advances the phase: no authored root translation,
// collision, controller, speed or ability changes.
import {JOHNNY_GAIT_SOURCE233 as source} from './johnny-gait233-data.js?v=233';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const mix=(a,b,w)=>a+(b-a)*w,wrap=x=>((x%1)+1)%1;
const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
const cat=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
function sample(clip,i,phase,stance){
 // The source left arm/foot is mirrored in the game coordinate frame.
 const side=i?0:1,t=wrap(phase),s=clip.stance[side];
 const u=t<stance?t*s/stance:s+(t-stance)*(1-s)/(1-stance);
 const f=clamp(u)*64,k=Math.floor(f)%64,a=f-Math.floor(f),rows=clip.samples[side];
 return rows[k].map((_,j)=>cat(rows[(k+63)%64][j],rows[k][j],rows[(k+1)%64][j],rows[(k+2)%64][j],a));
}
function blended(i,phase,stance,run){
 const w=sample(source.walk,i,phase,stance),r=sample(source.run,i,phase,stance);
 return w.map((v,j)=>mix(v,r[j],run));
}
export function createJohnnyGait233(){return {active:false,phase:0,step:.56,stance:.61,weight:0,previousDistance:0};}
export function applyJohnnyGait233(state,m,performance,dt,{enabled=false,grounded=false,distance=0,speed=0,lateral=0}={}){
 const active=enabled&&grounded;
 // Keep the entire old flight/aim/cast and nonhuman pose paths isolated.
 if(!active){state.active=false;state.weight=0;performance.maxReach=.34;performance.maxRunReach=.47;return m;}
 if(!state.active){state.phase=m.phase;state.step=m.g.step;state.stance=m.g.stance;state.active=true;}
 const run=clamp(m.run),sprint=clamp(m.sprint??0);
 const forwardness=1-ease((Math.abs(lateral)-.25)/.7)*.85;
 state.weight=mix(state.weight,forwardness,1-Math.exp(-dt*12));
 const g=m.g,stance=mix(.615,mix(.385,.285,sprint),run),period=mix(source.walk.period,source.run.period,run);
 const reach=mix(.365,mix(.46,.515,sprint),run);
 const targetStep=clamp(Math.max(.40,speed*period*.5),.40,reach/stance);
 state.step=mix(state.step,mix(g.step,targetStep,state.weight),1-Math.exp(-dt*10));
 state.stance=mix(state.stance,mix(g.stance,stance,state.weight),1-Math.exp(-dt*12));
 state.phase=wrap(state.phase+clamp(distance,0,.85)/(2*Math.max(.28,state.step)));
 g.stance=state.stance;g.step=state.step;
 performance.phase=state.phase;performance.maxReach=.365;performance.maxRunReach=.515;
 const p=state.phase,a=blended(0,p,g.stance,run),b=blended(1,p+.5,g.stance,run);
 const avg=k=>(a[k]+b[k])*.5;
 // Use relative source pelvis height, actual chest inclination and opposite
 // hip/chest rotation. Bound the exaggerated sprint clip to Johnny's rig.
 const body={weight:state.weight*ease(m.motion/.35),motion:m.motion,run,
  bob:clamp(avg(7)*mix(.57,.70,run),-.038,.035)*m.motion,
  lean:mix(.023+(avg(8)+.069)*.36,clamp(avg(8)*.72,.32,.44),run)*m.motion,
  hipYaw:clamp(avg(9)*.65,-.12,.12)*m.motion,
  hipRoll:clamp(avg(10)*.52,-.075,.075)*m.motion,
  chestYaw:clamp(avg(11)*mix(.58,.60,run),-.22,.22)*m.motion,
  chestRoll:clamp(avg(12)*mix(.32,.28,run),-.078,.078)*m.motion
 };
 return {...m,phase:state.phase,source233:body,walkName:'Reference-led natural walk',runName:'Reference-led athletic run'};
}
export function johnnyFoot233(base,m,i){
 const b=m.source233;if(!b||b.weight<.001)return base;
 const g=m.g,run=b.run,t=wrap(m.phase+i*.5),stance=g.stance,sw=clamp((t-stance)/(1-stance)),a=sample(source.walk,i,t,stance),r=sample(source.run,i,t,stance),ref=a.map((v,k)=>mix(v,r[k],run)),w=b.weight,amount=m.motion,reach=g.step*stance;
 if(t>=stance){
  // Preserve real toe-off and touchdown locations, using a continuous
  // source swing curve rather than the old synthetic sine trajectory.
  let z=clamp(ref[0],-1,1);z=mix(-1,z,ease(sw/.09));z=mix(z,1,ease((sw-.91)/.09));
  const edge=ease(Math.min(sw/.08,(1-sw)/.09,1));
  base.z=mix(base.z,z*reach*amount,w*.93);
  const lift=clamp(mix(a[1]*.90,r[1]*.77,run),0,mix(.16,.39,run))*edge*amount;
  base.lift=mix(base.lift,lift,w*.91);
  const roll=clamp(ref[2]-mix(.79,1.01,run),-.38,.52)*edge*amount;
  base.roll=mix(base.roll,roll,w*.64);
  base.kneeHint=clamp(ref[3],.20,2.28);
  base.kneeWeight=w*edge*.25;
 }
 // Source arm angles are centered (Walking 2 has a rearward bind bias).
 // Actual opposite swinging and source elbow flex now drive both shoulders.
 const arm=mix(clamp(a[4],-.49,.49),clamp(r[4]*.73,-1.02,1.02),run)*amount;
 const flex=mix(clamp(a[5]*.73,.20,.74),clamp(r[5]*.77,.88,1.56),run);
 base.arm=mix(base.arm,arm,w*.95);
 base.elbow=mix(base.elbow,-mix(.18,flex,amount),w*.95);
 const open=mix(clamp((a[6]-.25)*.34,.015,.09),clamp(.08+(r[6]-.60)*.11,.05,.15),run);
 base.spread233=mix(g.spread??.045,open*amount+.03,w*.9);
 return base;
}
export function johnnyBody233(m,base){
 const b=m.source233;if(!b)return base;const w=b.weight;
 return {...base,lean:mix(base.lean,b.lean,w),twist:mix(base.twist,b.chestYaw,w),roll:mix(base.roll,b.chestRoll,w),
 headPitch:mix(base.headPitch,-b.lean*.45,w*.8),
 headYaw:mix(base.headYaw,-b.chestYaw*.28,w*.73),
 headRoll:mix(base.headRoll,-b.chestRoll*.52,w*.8)};
}
// Exact planted reach support: airborne foot height does not drag the pelvis
// down. A small source pelvis bob and knee compression remain on contact.
export function johnnyRoot233(m,feet,legacy){
 const b=m.source233;if(!b)return legacy;
 let support=Infinity,contacts=0;
 for(const f of feet)if(f.contact&&m.motion>.1){const reach=Math.hypot(f.z,f.x||0);support=Math.min(support,Math.sqrt(Math.max(.25,.817*.817-reach*reach))-.803);contacts++;}
 const bob=b.bob,desired=contacts?Math.min(support,bob-.014*m.motion-.015*b.run*m.motion):bob+.016*b.run*m.motion;
 return mix(legacy,clamp(desired,-.19,.048),b.weight);
}
