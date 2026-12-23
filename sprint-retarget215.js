// Reference-led movement presentation. Body sizes, style and approach to
// acceleration differ by performer; no root-motion, speed or input changes.
import {SPRINT_SOURCE215 as source} from './sprint-reference215.js?v=215';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const wrap=v=>((v%1)+1)%1;
export const SPRINT_STYLES215=Object.freeze({
 Johnny:{run:'Loose athletic stride',sprint:'Torch · track sprint',threshold:5.4,full:8.6,stance:[.42,.284],lift:[.24,.375],arm:[.62,.88],elbow:[.83,1.08],lean:[.16,.29],bob:[.043,.064],roll:[.022,.019],twist:[.14,.21],period:1.02,spread:[.045,.058],phase:-.02,weight:[.68,.95]},
 Reed:{run:'Measured long run',sprint:'Reed · efficient long stride',threshold:4.8,full:8.1,stance:[.47,.335],lift:[.19,.285],arm:[.43,.61],elbow:[.68,.85],lean:[.115,.205],bob:[.027,.043],roll:[.014,.012],twist:[.085,.13],period:1.10,spread:[.035,.040],phase:.012,weight:[.59,.85]},
 Sue:{run:'Balanced light-foot run',sprint:'Sue · quick poised sprint',threshold:4.65,full:7.85,stance:[.425,.305],lift:[.218,.307],arm:[.48,.64],elbow:[.74,.94],lean:[.125,.202],bob:[.034,.052],roll:[.023,.02],twist:[.106,.145],period:.93,spread:[.028,.032],phase:-.04,weight:[.64,.9]},
 Ben:{run:'Grounded heavy jog',sprint:'Thing · heavy driving stride',threshold:5.95,full:7.35,stance:[.52,.36],lift:[.135,.224],arm:[.52,.79],elbow:[.66,.91],lean:[.14,.25],bob:[.025,.041],roll:[.011,.010],twist:[.085,.146],period:1.16,spread:[.12,.15],phase:.037,weight:[.62,.89]},
 Sharon:{run:'Human cautious jog',sprint:'Sharon · urgent human sprint',threshold:3.6,full:5.45,stance:[.47,.34],lift:[.183,.278],arm:[.39,.565],elbow:[.76,.97],lean:[.13,.235],bob:[.031,.046],roll:[.022,.019],twist:[.09,.132],period:.96,spread:[.047,.061],phase:.043,weight:[.56,.88]},
 Civilian:{run:'Ordinary hurried jog',sprint:'Resident · compact run',threshold:3.9,full:6.2,stance:[.49,.36],lift:[.17,.236],arm:[.38,.53],elbow:[.61,.83],lean:[.105,.177],bob:[.024,.037],roll:[.022,.022],twist:[.075,.11],period:1.01,spread:[.045,.055],phase:.024,weight:[.54,.81]}
});
export function sprintWeight215(name,speed,grounded=true,running=null){
 const p=SPRINT_STYLES215[name]||SPRINT_STYLES215.Civilian;
 return grounded&&running!==false?ease((speed-p.threshold)/(p.full-p.threshold)):0;
}
export function applySprintProfile215(g,name,speed,run,sprint,eligibility=1){
 const p=SPRINT_STYLES215[name]||SPRINT_STYLES215.Civilian,r=clamp(run),s=clamp(sprint);const weight=clamp(r*mix(p.weight[0],p.weight[1],s)*eligibility);
 g.refRole=name;g.refWeight=weight;g.refSprint=s;g.refPhase=p.phase;
 if(weight<=.0001)return g;
 const blend=weight*.78;
 for(const key of ['stance','lift','arm','elbow','lean','bob','roll','twist','spread']){
  const intended=mix(p[key][0],p[key][1],s);
  g[key]=mix(g[key]??intended,intended,blend);
 }
 // Infer an anatomical cycle length from the FBX period and observed speed.
 // On high-speed steps the existing reach limit still takes precedence.
 const cadenceStep=Math.max(.44,speed*source.period*.5*p.period);
 g.step=mix(g.step,Math.max(g.step*.78,cadenceStep),weight*.76);
 g.stance=clamp(g.stance,.28,.73);
 return g;
}
function lookup(phase){
 const p=wrap(phase)*32,i=Math.floor(p),t=p-i,a=source.samples[i],b=source.samples[i+1];
 // Smooth but nonzero velocity between adjacent motion samples.
 return a.map((v,k)=>mix(v,b[k],t));
}
export function referencePhase215(t,stance){
 t=wrap(t);stance=clamp(stance,.22,.85);
 return t<stance?t/stance*source.stance:source.stance+(1-source.stance)*(t-stance)/(1-stance);
}
export function retargetFoot215(g,phase,amount,legacy){
 const weight=clamp(g.refWeight??0);if(weight<=.0001)return legacy;
 const t=wrap(phase),stance=clamp(g.stance,.22,.85),contact=t<stance,q=clamp((t-stance)/(1-stance)),ref=lookup(referencePhase215(t,stance));
 const armT=wrap(t+(g.refPhase??0)+(g.armPhase??g.armLag??0)*.065),armRef=lookup(referencePhase215(armT,stance)),oppositeArm=lookup(referencePhase215(wrap(armT+.5),stance));
 const reach=g.step*stance;
 if(!contact){
  let z=mix(-1,ref[0],ease(q/.07));z=mix(z,1,ease((q-.94)/.06));
  legacy.z=mix(legacy.z,z*reach*amount,weight);
  legacy.lift=mix(legacy.lift,ref[1]*g.lift*amount*ease(Math.min(q/.08,(1-q)/.08,1)),weight);
  // The FBX has a sharply tucked rear ankle. Retain the existing heel-toe
  // transition at floor contact while adapting the airborne ankle to it.
  const sway=ease(Math.min(q/.11,(1-q)/.11,1));
  legacy.roll=mix(legacy.roll,clamp(ref[2]/1.5,-1,1)*g.toe*amount,weight*sway);
 }
 // Preserve the source waveform while forcing the opposite shoulder to
 // counter-swing even after adapting the stance ratio to a different body.
 const oppositeSwing=(armRef[3]-oppositeArm[3])*.58;
 const newArm=(clamp(oppositeSwing,-1,1)*g.arm+(g.bias??g.armBias??0))*amount;
 const elbowBase=g.refRole==="Ben"?.28:.48,backRelease=1-clamp(newArm/.62)*(g.refRole==="Ben"?.36:.19);
 const newElbow=-mix(.18,clamp((elbowBase+g.elbow*(.52+.49*armRef[4]))*backRelease,.40,1.62),amount);
 legacy.arm=mix(legacy.arm,newArm,weight);
 legacy.elbow=mix(legacy.elbow,newElbow,weight);
 return legacy;
}
export function retargetBody215(g,phase,motion,body,bobScale=2){
 const weight=clamp(g.refWeight??0);if(weight<=.0001)return body;
 const ref=lookup(referencePhase215(phase,g.stance)),w=clamp(motion);
 body.bob=mix(body.bob,ref[5]*g.bob*bobScale*w,weight*.72);
 body.lean+=((ref[6]-.5)*.065)*w*weight;
 body.twist=mix(body.twist,ref[7]*g.twist*w,weight*.72);
 body.roll=mix(body.roll,ref[8]*g.roll*w,weight*.62);
 return body;
}
