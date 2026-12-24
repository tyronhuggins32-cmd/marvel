// Original animation tracks for a fictional heavyweight rock hero. All
// values are rendered pose controls; no collision, damage or defense rules.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
function sample(keys,t){
 t=clamp(t);let i=1;while(i<keys.length-1&&t>keys[i][0])i++;
 const [a,x]=keys[i-1],[b,y]=keys[i],w=ease((t-a)/(b-a));return lerp(x,y,w);
}
// Separate contact, toe release, airborne arc, heel touchdown panels;
 // upper-body tracks are authored independently instead of a single sine.
const SWING_X_W=[[0,-1],[.15,-.91],[.38,-.36],[.65,.54],[.88,.94],[1,1]];
const SWING_X_R=[[0,-1],[.13,-.98],[.33,-.48],[.58,.38],[.82,.90],[1,1]];
const SWING_Y_W=[[0,0],[.16,.22],[.39,.92],[.58,1],[.81,.40],[1,0]];
const SWING_Y_R=[[0,0],[.14,.39],[.33,.94],[.54,1],[.79,.38],[1,0]];
const ARM_W=[[0,1],[.12,.89],[.31,.29],[.48,-.91],[.62,-1],[.80,-.35],[1,1]];
const ARM_R=[[0,1],[.11,.76],[.29,.12],[.45,-.88],[.56,-1],[.76,-.48],[1,1]];
const ELB_W=[[0,.30],[.25,.43],[.50,.60],[.70,.50],[1,.30]];
const ELB_R=[[0,.67],[.20,.83],[.46,.92],[.65,.74],[1,.67]];
const HEEL_W=[[0,-.18],[.16,0],[.65,0],[.88,.11],[1,.26]];
const HEEL_R=[[0,-.18],[.13,0],[.56,0],[.83,.22],[1,.38]];
export function sampleBenStride(phase,g,motion,run){
 const t=((phase%1)+1)%1,w=clamp(motion),r=clamp(run);
 const stance=lerp(.67,.48,r),reach=Math.min(lerp(.32,.38,r),g.step*stance),q=clamp((t-stance)/(1-stance));
 const contact=t<stance;
 const z=(contact?reach*(1-2*t/stance):reach*lerp(sample(SWING_X_W,q),sample(SWING_X_R,q),r))*w;
 const lift=(contact?0:lerp(sample(SWING_Y_W,q)*.089,sample(SWING_Y_R,q)*.174,r))*w;
 const roll=(contact?lerp(sample(HEEL_W,t/stance),sample(HEEL_R,t/stance),r):lerp(lerp(.26,.38,r),-.18,ease(q)))*w;
 const arm=lerp(sample(ARM_W,t)*.39,sample(ARM_R,t)*.76,r)*w-.06-.10*r*w;
 const elbow=-lerp(.26,lerp(sample(ELB_W,t),sample(ELB_R,t),r),w);
 return {z,lift,roll,arm,elbow,contact:contact?1:0,cycle:t,stance};
}
export function createBenStrideDirector(){return {speed:0,push:0,brake:0,turn:0,mode:'idle'};}
export function stepBenStrideDirector(s,dt,{speed=0,run=0,motion=0,phase=0,turn=0}={}){
 dt=clamp(Number.isFinite(dt)?dt:0,0,.066);
 const previous=s.speed;s.speed=lerp(s.speed,Math.max(0,speed),1-Math.exp(-dt*13));const a=clamp((s.speed-previous)/Math.max(.002,dt),-12,12);
 s.push=lerp(s.push,clamp(a/9),1-Math.exp(-dt*9));s.brake=lerp(s.brake,clamp(-a/10),1-Math.exp(-dt*8));s.turn=lerp(s.turn,clamp(turn/7,-1,1),1-Math.exp(-dt*10));
 const r=clamp(run),m=clamp(motion),t=phase*Math.PI*2;
 s.mode=s.speed<.12?'idle':s.brake>.32?'settling':s.push>.35?'accelerating':r>.60?'power run':'deliberate march';
 // Broad, distinct comic silhouette carrying the movement through ribcage,
 // head and shoulders. Foot contacts are still controlled by the world rig.
 const land=(1-Math.cos(t*2))*.5;
 return {mode:s.mode,lean:lerp(.045,.23,r)*m+.055*s.push-.060*s.brake,
  bob:lerp(.012,.032,r)*land*m,twist:Math.sin(t-.28)*lerp(.085,.15,r)*m-.08*s.turn,
  roll:Math.sin(t-.19)*lerp(.021,.038,r)*m+.030*s.turn,
  headYaw:.09*s.turn-Math.sin(t-.24)*.045*m,headPitch:-.04*r*m-.028*s.push+.04*s.brake,
  push:s.push,brake:s.brake,turn:s.turn};
}
export function createBenBraceDirector(){return {weight:0,phase:'idle',age:0,held:false,variant:1};}
export function stepBenBraceDirector(s,dt,{held=false,active=true,recoil=0,time=0}={}){
 dt=clamp(Number.isFinite(dt)?dt:0,0,.066);
 if(!active){s.weight=0;s.age=0;s.phase='idle';s.held=false;return {weight:0,phase:s.phase,drop:0,lean:0,head:0,width:0,entry:0,shoulders:[0,0],elbows:[0,0],spreads:[0,0],yaw:[0,0]};}
 if(held&&!s.held&&s.weight<.05){s.variant=1-(s.variant??1);s.age=0;}
 s.held=held;s.age=held?s.age+dt:s.age;s.weight=lerp(s.weight,held?1:0,1-Math.exp(-dt*(held?15:12)));
 if(s.weight<.006&&!held){s.weight=0;s.age=0;}
 const w=clamp(s.weight),entry=ease(s.age/.30),pulse=Math.sin(Math.PI*entry);
 s.phase=!w?'idle':!held?'release':entry<1?'gather':'stone brace';
 // Two stylized graphic-panel silhouettes, alternating on a new presentation.
 // Retained during release so the quaternion blend never jumps to a new pose.
 const variant=s.variant??0,breath=.015*Math.sin(time*2.3),high=variant?1:0;
 const shoulders=[0,1].map(i=>(i===high?-1.05:-.88)+.14*(1-entry)+breath*(i?1:-1));
 const elbows=[0,1].map(i=>(i===high?-1.64:-1.62)+.20*(1-entry)-breath);
 return {weight:w,phase:s.phase,drop:(.070+.031*pulse)*w,
  lean:(.095+.020*pulse-.035*clamp(recoil))*w,
  shoulders,elbows,spreads:[-.13,-.13],yaw:[.19,-.19],head:-.07*w,
  width:.035*w,entry:held?pulse:0};
}
export function createBenBraceArt(T,scene){
 const ring=new T.Mesh(new T.RingGeometry(.79,.83,48,1),new T.MeshBasicMaterial({color:0xffd69c,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));
 ring.name='Ben comic brace indicator (render only)';ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
 function update(p,brace,reduce=false){
  ring.visible=!reduce&&brace.weight>.07&&brace.entry>.035;
  if(!ring.visible)return;ring.position.set(p.x,p.y+.035,p.z);ring.material.opacity=brace.entry*.30;ring.scale.setScalar(1+(.15*brace.entry));
 }
 return {update,visible:()=>ring.visible,dispose(){ring.removeFromParent();ring.geometry.dispose();ring.material.dispose();}};
}
