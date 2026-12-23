// Original cinematic flight-entry presentation for a fictional superhero.
// This director can request the existing flight transition; the game keeps
// its own physics, vertical acceleration, collision and remapped controls.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
const pose=(hip,knee,ankle,shoulder,elbow,spread,body,chest,head,dip)=>({hip,knee,ankle,shoulder,elbow,spread,body,chest,head,dip});
const settle=pose([-.07,-.09],[.10,.12],[.03,.03],[-.12,-.12],[-.28,-.28],[.13,.13],0,0,0,0);
const gather=pose([-.67,-.51],[1.12,.96],[-.45,-.45],[.51,.36],[-.44,-.48],[.21,.23],.10,.17,-.09,.16);
const release=pose([-.20,-.27],[.30,.49],[.16,.10],[-1.85,-1.40],[-.27,-.46],[.18,.32],-.24,.04,-.17,0);
const soar=pose([-.12,-.21],[.20,.35],[.20,.18],[-2.13,.31],[-.19,-.53],[.14,.23],-.12,.03,-.11,0);
const keys=['hip','knee','ankle','shoulder','elbow','spread','body','chest','head','dip'];
function blend(a,b,t){const p={};for(const k of keys)p[k]=Array.isArray(a[k])?a[k].map((v,i)=>mix(v,b[k][i],t)):mix(a[k],b[k],t);return p;}
export const TAKEOFF_HOLD=.42;
export function createTorchTakeoff(){return {phase:'idle',age:0,weight:0,held:false,count:0,charge:0,pose:settle};}
export function stepTorchTakeoff(s,dt,{enabled=false,held=false,released=false,grounded=false,flying=false}={}){
 dt=clamp(Number.isFinite(dt)?dt:0,0,.066);
 let launch=false;
 if(!enabled){Object.assign(s,{phase:'idle',age:0,weight:0,held:false,charge:0,pose:settle});return {...s,launch};}
 const newHold=held&&!s.held;s.held=held;
 if(s.phase==='idle'&&newHold&&!flying&&grounded){s.phase='gather';s.age=0;s.charge=0;}
 if(s.phase==='gather'){
  if(flying){s.phase='lift';s.age=0;s.charge=1;}
  else if(!grounded){s.phase='idle';s.age=0;s.charge=0;}
  else{
   s.age+=dt;s.charge=clamp(s.age/TAKEOFF_HOLD);
   // A brief tap keeps the previous quick-lift behavior. Holding supplies a
   // clear grounded anticipation and then starts the same flight movement.
   if(s.charge>=1||released){launch=true;s.count++;s.phase='lift';s.age=0;}
   else if(!held){s.phase='idle';s.age=0;s.charge=0;}
  }
 }else if(s.phase==='idle'&&released&&!flying&&grounded){launch=true;s.phase='lift';s.age=0;s.charge=.23;s.count++;}
 else if(s.phase==='lift'){s.age+=dt;if(s.age>=.31){s.phase='soar';s.age=0;}}
 else if(s.phase==='soar'){s.age+=dt;if(s.age>=.46){s.phase='settle';s.age=0;}}
 else if(s.phase==='settle'){s.age+=dt;if(s.age>=.34){s.phase='idle';s.age=0;s.charge=0;}}
 // Preserve the old ascending hold once airborne. Animation has finite exit;
 // still holding X never loops the grounded takeoff.
 if(s.phase==='gather'){s.pose=blend(settle,gather,ease(s.charge));s.weight=ease(s.charge/.28);}
 else if(s.phase==='lift'){s.pose=blend(blend(settle,gather,ease(s.charge)),release,ease(s.age/.31));s.weight=1;}
 else if(s.phase==='soar'){s.pose=blend(release,soar,ease(s.age/.46));s.weight=1;}
 else if(s.phase==='settle'){s.pose=soar;s.weight=1-ease(s.age/.34);}
 else{s.pose=settle;s.weight=0;}
 return {...s,launch};
}
