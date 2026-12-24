// Draw-only comic-book performance variations for the existing Clobber event.
// This module reads the existing render progress and event identifier. It
// does not produce inputs, change movement, timing, collisions or damage.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const names=['Granite Crest','Stone Arch','Blue Ribbon','Double Crest','Sunburst','Offset Monument','Granite Fan','Twin Pillars','Inked Curve','Cornerstone'];
// Each frame is a separately authored graphic silhouette: torso pitch and
// roll, head tilt, paired shoulder / elbow arcs, and outward arm spacing.
// Shared bookends dissolve back into the ordinary relaxed character pose.
const rest=[.025,0,0,-.07,-.06,-.28,-.30,.19,.18,0];
const clips=[
 [[.20,.09,-.09,-.14,-.65,-.37,-.78,-.47,.30,.18,.11],[.48,.08,.10,-.06,-1.40,-.69,-.64,-.80,.33,.23,.10],[.73,.13,.055,.10,-.68,-.34,-.71,-.46,.24,.22,.06]],
 [[.24,.045,.05,-.11,-.53,-.56,-.67,-.64,.39,.34,.07],[.49,.10,0,-.13,-1.39,-1.42,-.47,-.57,.37,.37,.12],[.76,.08,-.02,.05,-.46,-.45,-.77,-.82,.25,.27,.05]],
 [[.19,.08,.11,.11,-.35,-.79,-.44,-.93,.22,.33,.08],[.44,.06,-.13,-.07,-.54,-1.58,-.82,-.59,.38,.28,.10],[.72,.11,-.055,-.04,-.28,-.69,-.52,-.66,.25,.30,.055]],
 [[.20,.14,0,.13,-.82,-.82,-.75,-.75,.22,.22,.14],[.50,-.045,0,-.13,-1.73,-1.73,-.88,-.88,.46,.46,.06],[.73,.095,0,.035,-.51,-.51,-.51,-.51,.28,.28,.10]],
 [[.19,.07,-.06,.08,-.24,-.74,-.47,-.82,.38,.18,.09],[.52,-.025,.07,-.16,-1.31,-1.12,-.38,-.67,.47,.42,.065],[.74,.12,.025,.07,-.74,-.28,-.72,-.49,.30,.26,.08]],
 [[.23,.10,.08,.04,-.37,-.72,-.68,-.57,.25,.45,.09],[.47,-.045,-.13,-.09,-1.44,-.49,-.92,-.51,.33,.39,.08],[.73,.10,.04,.06,-.73,-.44,-.69,-.46,.21,.36,.05]],
 [[.18,.08,-.10,-.03,-.63,-.34,-.85,-.51,.25,.34,.07],[.49,.08,.10,-.09,-.86,-1.16,-.47,-.71,.49,.43,.12],[.78,.08,.02,.045,-.26,-.59,-.53,-.58,.29,.22,.06]],
 [[.20,.13,.02,.13,-.65,-.77,-.94,-.75,.23,.22,.13],[.46,.10,-.02,-.15,-1.58,-1.24,-.47,-.42,.24,.24,.10],[.72,.17,.045,.05,-.59,-.44,-.58,-.62,.34,.33,.08]],
 [[.24,.03,.13,-.09,-.36,-.68,-.52,-.76,.36,.25,.08],[.50,.07,-.15,-.14,-1.00,-1.43,-.66,-.80,.44,.35,.10],[.76,.08,.01,.10,-.52,-.32,-.54,-.65,.27,.24,.07]],
 [[.19,.13,-.01,.065,-.82,-.39,-.82,-.47,.27,.32,.15],[.49,.15,.02,-.11,-1.35,-1.31,-.54,-.58,.30,.35,.15],[.74,.10,-.055,.06,-.43,-.62,-.75,-.49,.24,.28,.06]]
];
export const CLOBBER_PANEL_NAMES=Object.freeze([...names]);
export function sampleClobberPanel247(index,t){
 index=((Math.trunc(index)||0)%clips.length+clips.length)%clips.length;t=clamp(Number.isFinite(t)?t:0);
 const frames=[[0,...rest],...clips[index],[1,...rest]];
 let a=frames[0],b=frames[1];for(let k=1;k<frames.length;k++){if(t<=frames[k][0]){a=frames[k-1];b=frames[k];break;}}
 const u=smooth((t-a[0])/(b[0]-a[0])),v=a.slice(1).map((x,i)=>x+(b[i+1]-x)*u);
 return {name:names[index],index,lean:v[0],roll:v[1],head:v[2],shoulders:v.slice(3,5),elbows:v.slice(5,7),spread:v.slice(7,9),drop:v[9],phase:t<.25?'gather':t<.7?'panel':'return'};
}
export function createClobberPanel247(){
 let last=null,index=-1;
 return {sample(id,active,t){if(!active)return null;if(last!==id){last=id;index=(index+1)%clips.length;}return sampleClobberPanel247(index,t);}};
}
