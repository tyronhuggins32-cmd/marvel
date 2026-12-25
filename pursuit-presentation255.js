// Visual presentation for Annual 17 pp. 15–17. The existing story actors
// retain their movement and collision code. No new attacks or harm.
import {createCivilian249} from './civilian-cast249.js?v=253';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const styles=[
 {style:0,shirt:0x7e9bb2,pants:0x405d74,skin:0xb9afaa,hair:0x4f4b53,w:.95,h:1.03},
 {style:1,shirt:0x929eae,pants:0x4b5367,skin:0xd0c4a7,hair:0x605e54,w:.91,h:.99},
 {style:2,shirt:0x7695a4,pants:0x48576b,skin:0xbbc0a9,hair:0x585b62,w:.97,h:.94},
 {style:3,shirt:0x788a86,pants:0x515c66,skin:0xc8bca9,hair:0x6d7174,w:.91,h:1.01},
 {style:4,shirt:0x929aa2,pants:0x465e75,skin:0xc1c6b3,hair:0x7b766b,w:.91,h:.98}
];
// Pale blue/gray residents and expressionless faces follow the late-night
// crowd in the source comic. Dream echoes use a different ink palette.
export function createPursuitResident255(T,parent,index=0,{echo=false}={}){
 const n=index%styles.length,s=styles[n],d=echo?{...s,shirt:0x243952,pants:0x1c2c44,skin:0x809797,hair:0x29415c,w:s.w*.94,h:s.h*1.08}:s;
 const rig=createCivilian249(T,parent,d,false);
 rig.root.name=echo?'Nightmare afterimage: '+n:'Silent town resident: '+n;
 if(echo){
  // Preserve detailed texture and anatomical lighting; only a restrained
  // cool emissive lift makes the silhouette visible in the authored night.
  rig.root.traverse(o=>{if(!o.isMesh||!o.material?.isMeshStandardMaterial)return;const m=o.material.clone();m.onBeforeCompile=o.material.onBeforeCompile;m.customProgramCacheKey=o.material.customProgramCacheKey;m.emissive.setHex(0x183345);m.emissiveIntensity=.26;o.material=m;});
 }
 return rig;
}
export function createPursuitReadout255(){return {visible:0,warning:false,pressure:0,age:0,text:'',pose:'quiet'};}
export function stepPursuitReadout255(s,dt,{active=false,visible=0,existingPressure=0,paused=false}={}){
 // Suppress the already-existing abstract pressure if its source cannot
 // be displayed. An explicit warning must precede its existing effect;
 // never add or amplify damage. The static dream echoes are not sources.
 dt=clamp(Number.isFinite(dt)?dt:0,0,.25);
 const allowed=active&&!paused,shown=allowed?Math.max(0,visible|0):0;
 s.visible=shown;
 const near=shown>0&&existingPressure>.10;
 s.age=allowed&&near?Math.min(2,s.age+dt):0;
 s.warning=allowed&&near;
 s.pressure=s.warning&&s.age>=.60?clamp(existingPressure):0;
 s.text=!allowed?'':s.warning?'SILENT RESIDENTS · UNEASE RISING':shown?'SILENT RESIDENTS IN VIEW':'SILENT RESIDENTS · LOOK BACK';
 s.pose=!allowed?'quiet':s.warning?'uneasy':shown?'watchful':'glance';
 return s;
}
// Additive theatrical body poses only. The pose is driven by display time,
// never fed back into velocities, collisions or interaction decisions.
export function residentPose255(time,index,speed=0,echo=false){
 const a=time*.85+index*1.731,slow=Math.sin(a),breath=Math.cos(a*.66),
  pose=(Math.floor(index)%4+4)%4,motion=clamp(speed/2);
 return {headYaw:[.04,-.10,.08,-.03][pose]+slow*(echo?.16:.034),
   headPitch:[-.045,.085,-.07,.025][pose]+breath*.025,
   headRoll:[.07,-.11,.05,-.035][pose]*(echo?1.4:1),
   torsoPitch:(echo?.035:.018)+motion*.025,torsoRoll:slow*(echo?.027:.015),
   armSway:echo?.09:.04,bodyLift:echo?.015*(1+slow):0,
   pose:['still gaze','tilted recognition','slow breath','hushed glance'][pose]};
}
export function poseSharonPursuit255(t,{active=false,looking=false,pressure=0,speed=0}={}){
 if(!active)return {yaw:0,pitch:0,roll:0,lean:0,arm:0,pose:'ordinary'};
 const glance=looking?.62:Math.sin(t*.91)*.12,stress=clamp(pressure+.22),
 gait=clamp(speed/5.5);
 return {yaw:glance,pitch:-.025*stress,roll:.03*Math.sin(t*1.4)*stress,
 lean:.035*gait,arm:.05*stress*(1-gait),pose:looking?'look back':gait>.55?'anxious run':stress>.4?'uneasy breath':'watchful walk'};
}
