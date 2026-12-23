// Reference-driven visual locomotion; no root-motion or gameplay control changes.
import {WALK_SOURCE217 as src} from './walk-reference217.js?v=217';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0)),mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const wrap=x=>((x%1)+1)%1;
const styles={Johnny:{weight:.72,arm:1.03,elbow:.9,step:1.04,spread:.95,lateral:.18},Sharon:{weight:.68,arm:.78,elbow:1.02,step:.93,spread:.87,lateral:.145}};
export function updateWalkReference217(state,g,dt,speed,grounded,lateral=0){
 const p=styles[state.name];if(!p)return g;
 const valid=grounded&&speed>.12;
 // Lateral travel is computed from actual movement relative to the rig heading.
 // A sideways transition is visual only and naturally disappears when the body turns.
 const desired=valid?clamp(lateral,-1,1):0;
 state.side217=mix(state.side217??0,desired,1-Math.exp(-dt*17));
 g.walkRef217=p.weight*ease(speed/.6)*(1-ease(state.run))*Number(grounded);
 g.side217=state.side217;g.strafe217=ease((Math.abs(g.side217)-.15)/.70)*g.walkRef217;
 g.walkRole217=state.name;
 if(g.walkRef217>0){
  const refStep=clamp(speed*src.walk.period*.5*p.step,.35,.83);
  g.step=mix(g.step,refStep,g.walkRef217*.48);
 }
 return g;
}
function sample(clip,foot,t,stance){
 const t0=wrap(t),s=clip.stance[foot];
 const mapped=t0<stance?t0*s/stance:s+(t0-stance)*(1-s)/(1-stance);
 const x=clamp(mapped)*32,i=Math.min(31,Math.floor(x)),f=x-i;
 return clip.samples[foot][i].map((v,k)=>mix(v,clip.samples[foot][i+1][k],f))
}
export function applyWalkFoot217(pose,g,t,amount,side=0){
 const w=g.walkRef217??0,style=styles[g.walkRole217];
 if(!style||w<.001)return pose;
 const phase=wrap(t),stance=clamp(g.stance,.25,.8),swing=phase>=stance,sw=clamp((phase-stance)/(1-stance)),reach=g.step*stance;
 // The original source left leg is positive X; choose the corresponding
 // opposite side source for the negative-X model limb.
 const a=sample(src.walk,side?0:1,phase,stance);
 if(swing){
  const edge=ease(Math.min(sw/.12,(1-sw)/.12,1));
  const z=clamp(a[0],-1,1)*reach*amount;
  pose.z=mix(pose.z,z,w*edge*.82);
  pose.lift=mix(pose.lift,a[1]*g.lift*amount,w*edge);
  pose.roll=mix(pose.roll,clamp(a[4],-.45,.65)*amount,w*edge*.46);
 }
 pose.arm=mix(pose.arm,clamp(a[2]*style.arm,-.75,.75)*amount,w*.78);
 pose.elbow=mix(pose.elbow,-clamp(a[3]*style.elbow,.12,1.15),w*.73);
 pose.spread217=clamp(a[5]*style.spread,.03,.33)*w;
 const sideW=g.strafe217??0;
 if(sideW>.001){
  const sign=g.side217>0?1:-1,leading=(sign>0?side===1:side===0),b=sample(src.strafe,leading?0:1,phase,stance);
  // The leading and trailing leg retain distinct contact/swing shapes.
  // Mirror the validated left strafe for the opposite direction. Bound
  // each foot's local offset to avoid crossing the two legs.
  const lim=style.lateral,base=clamp(sign*b[0]*lim,-lim,lim);
  const inner=(side?Math.max(-.075,base):Math.min(.075,base));
  pose.x=inner*sideW*amount;
  pose.z*=1-sideW*.78;
  if(swing)pose.lift=mix(pose.lift,b[1]*g.lift*amount,sideW*.9);
  pose.arm=mix(pose.arm,clamp(b[2]*style.arm,-.55,.55)*amount,sideW*.8);
  pose.elbow=mix(pose.elbow,-clamp(b[3]*style.elbow,.12,.9),sideW*.75);
 }
 return pose;
}
