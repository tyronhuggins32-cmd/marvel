// Visual-only locomotion adaptation of the user's validated Walking 2.fbx
// and Two Cycle Sprint.fbx. No root motion, physical velocity or input writes.
import {WALK_SOURCE217 as walkData} from './walk-reference217.js?v=217';
import {SPRINT_SOURCE215 as runData} from './sprint-reference215.js?v=215';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const wrap=x=>((x%1)+1)%1;
const bell=(x,m,w)=>Math.exp(-(((x-m)/w)**2));
const TAU=2*Math.PI;
function sample(rows,t,stance,sourceStance){
 t=wrap(t);stance=clamp(stance,.10,.85);
 const p=(t<stance?t/stance*sourceStance:sourceStance+(1-sourceStance)*(t-stance)/(1-stance))*32,i=Math.min(31,Math.floor(p)),f=p-i;
 // Periodic, bounded Hermite interpolant keeps the sampled mocap channel
 // transitions differentiable without introducing new extrema.
 const a=rows[(i+31)%32],b=rows[i],c=rows[i+1],d=rows[(i+2)%32];
 return b.map((v,k)=>{const d0=.5*(c[k]-a[k]),d1=.5*(d[k]-v),q=f*f,r=q*f;
  return clamp((2*r-3*q+1)*v+(r-2*q+f)*d0+(-2*r+3*q)*c[k]+(r-q)*d1,Math.min(v,c[k]),Math.max(v,c[k]));
 });
}
export function benReferenceTiming233(speed,run,sprint,scale=1,directional=0){
 speed=Math.max(0,speed);scale=clamp(scale,.2,6);
 const forward=1-clamp(directional),r=smooth(run),s=smooth(sprint)*forward;
 // The original file is a travelling athletic run (.533 s/cycle). Retain a
 // readable heavy cadence despite Ben's superhuman 13.37 m/s physics. This
 // is not simply slower playback: shorten support time as stride distance
 // grows and derive plant reach from physical distance travelled.
 const walkPeriod=mix(1.02,.64,smooth((speed-.40)/2.4));
 const jogPeriod=mix(.68,.54,smooth((speed-3.2)/4.5));
 const sprintPeriod=mix(runData.period*1.12,.51,smooth((speed-8.6)/4.77));
 const period=mix(mix(walkPeriod,jogPeriod,r),sprintPeriod,s);
 const reachLimit=mix(mix(.37,.425,smooth(speed/2.7)),.445,s);
 const stride=Math.max(.16,speed*period/(2*scale));
 const naturalStance=mix(mix(.70,.57,smooth(speed/2.7)),mix(.42,.29,smooth((speed-4)/3.2)),r);
 const stanceTarget=mix(naturalStance,mix(.205,.145,smooth((speed-8.6)/4.77)),s);
 const stance=clamp(Math.min(stanceTarget,reachLimit/stride),.105,.80);
 return {period,step:stride,stance,reachLimit};
}
export function applyBenReference233(g,speed,run,sprint,scale,directional=0){
 const r=smooth(run),s=smooth(sprint)*(1-clamp(directional));
 const t=benReferenceTiming233(speed,run,sprint,scale,directional);
 g.step=mix(g.step,t.step,1-directional*.45);g.stance=mix(g.stance,t.stance,1-directional*.36);
 const walk=smooth(speed/2.7),forward=1-clamp(directional);
 // Heavier figure than the source human: a planted heel, restrained torso
 // roll, asymmetric recovery of the hands, stronger running fore/aft drive.
 g.lift=mix(g.lift,mix(.076+.029*walk,mix(.151,.223,s),r),forward*.9);
 g.arm=mix(g.arm,mix(.19+.17*walk,mix(.63,.83,s),r),forward);
 g.elbow=mix(g.elbow,mix(.34,mix(.78,1.02,s),r),forward);
 g.lean=mix(g.lean,mix(.036+.028*walk,mix(.15,.31,s),r),forward);
 g.bob=mix(g.bob,mix(.025,mix(.043,.072,s),r),forward);
 g.twist=mix(g.twist,mix(.087+.025*walk,mix(.13,.18,s),r),forward*.85);
 g.roll=mix(g.roll,mix(.018,.012,r),forward*.8);
 g.refWeight=r*.84*forward;g.refRole='Ben';g.refSprint=s;
 return t;
}
export function benFootReference233(g,phase,motion,run,dx,dz,index,base){
 const t=wrap(phase),stance=clamp(g.stance,.10,.85),sw=clamp((t-stance)/(1-stance)),contact=t<stance,r=smooth(run),weight=(1-smooth((Math.abs(dx)-.30)/.54))*(1-smooth((-dz-.12)/.70));
 if(weight<.001)return base;
 const side=index?0:1;
 const w=sample(walkData.walk.samples[side],t,stance,walkData.walk.stance[side]);
 const a=sample(runData.samples,t,stance,runData.stance);
 const opposite=sample(runData.samples,wrap(t+.5),stance,runData.stance);
 const edge=smooth(Math.min(sw/.13,(1-sw)/.12,1));
 const reach=g.step*stance;
 // Align exact liftoff/landing endpoints with world-space stance locks. A
 // mocap curve only shapes swing; it never rewrites physical contact travel.
 if(!contact){
  const rz=mix(w[0],a[0],r),ref=mix(-1,clamp(rz,-1,1),smooth(sw/.11));const swing=mix(ref,1,smooth((sw-.88)/.12));
  base.z=mix(base.z,reach*swing*motion,weight*.87);
  base.lift=mix(base.lift,clamp(mix(w[1],a[1],r))*g.lift*motion*edge,weight*.87);
 }
 const support=clamp(t/stance),heel=-mix(.10,.17,r),toe=mix(.17,.245,r);
 const roll=contact?heel*(1-smooth(support/.21))+toe*smooth((support-.69)/.31):mix(toe,heel,smooth(sw))+.07*r*bell(sw,.42,.21);
 base.roll=mix(base.roll,roll*motion,weight);
 const analytic=Math.cos(TAU*(t+.025));
 const mocap=clamp((opposite[3]-a[3])*.62,-1,1);
 const walkArm=clamp(w[2]*.74,-.40,.40)*motion;
 const runArm=(.52*analytic+.48*mocap)*g.arm*motion;
 base.arm=mix(base.arm,mix(walkArm,runArm,r)-(.045+.075*r)*motion,weight);
 const front=clamp(-base.arm/Math.max(.14,g.arm),0,1);
 const walkBend=clamp(w[3]*.40,.20,.48);
 const runBend=clamp(.38+.37*clamp(a[4])+.36*front,.40,1.16);
 base.elbow=mix(base.elbow,-mix(.22,mix(walkBend,runBend,r),motion),weight);
 base.soleAdjust233=1;
 return base;
}
export function benBodyReference233(g,phase,motion,run,body){
 const t=wrap(phase),half=wrap(t*2)*.5,stance=g.stance,r=smooth(run),p=sample(runData.samples,t,stance,runData.stance);
 const transfer=(1-Math.cos(t*TAU*2))*.5,walkBob=g.bob*(transfer-.32);
 const suspension=stance<.5&&half>=stance?Math.sin(Math.PI*(half-stance)/Math.max(.02,.5-stance)):0;
 const contactCompression=half<stance?bell(half,stance*.27,Math.max(.03,stance*.31)):0;
 const runBob=g.bob*(.84*suspension+.16*p[5]-.32*contactCompression);
 body.bob=mix(walkBob,runBob,r)*motion;
 body.lean+=r*motion*(.022*p[6]-.010);
 body.twist=mix(Math.sin(t*TAU-.28)*g.twist,Math.sin(t*TAU-.30)*g.twist*.67+p[7]*g.twist*.33,r)*motion*.57;
 body.roll=(Math.sin(t*TAU-.18)*g.roll*(1-.25*r)+r*p[8]*g.roll*.15)*motion;
 return body;
}
