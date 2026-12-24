// Local scenery contact feedback. This state changes only the player's travel
// presentation and recovery, never damage, collision ownership or attacks.
export function makeScenicContact222(){return {role:null,remaining:0,duration:0,origin:null,count:0};}
export function tickScenicContact222(s,role,dt){
 if(s.role!==role){s.role=role;s.remaining=0;s.origin=null;}
 s.remaining=Math.max(0,s.remaining-Math.min(.25,Math.max(0,dt)));
}
export function releaseScenicContact222(s,x,z,input){
 if(s.remaining<=0&&s.origin&&(input<.15||Math.hypot(x-s.origin.x,z-s.origin.z)>.65))s.origin=null;
}
export function reportScenicContact222(s,{role,x,z,requestedX,requestedZ,actualX,actualZ,solid,speed}){
 if(!solid||s.role!==role||s.remaining>0||s.origin||speed<(role==='torch'?2.8:1.1))return false;
 const d2=requestedX**2+requestedZ**2;
 if(d2<1e-9||(actualX*requestedX+actualZ*requestedZ)/d2>.56)return false;
 s.duration=role==='torch'?1:.48;s.remaining=s.duration;s.origin={x,z,dx:requestedX/Math.sqrt(d2),dz:requestedZ/Math.sqrt(d2)};s.count++;
 return true;
}
export function scenicPose222(s){
 if(!s.remaining)return 0;
 const t=1-s.remaining/s.duration;
 const rise=Math.min(1,.35+t*8),release=Math.min(1,(1-t)*3);
 return rise*release;
}
