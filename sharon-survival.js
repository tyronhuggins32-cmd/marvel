// Fictional survival-horror health and checkpoint rules. No real-world injury model.
// All values are abstract game balance; pressure comes from visible story effects.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const MAX_HEALTH=100;
export function createSurvival(){return {health:MAX_HEALTH,phase:'alive',fade:0,grace:0,pressure:0,hit:0,deaths:0,reason:'',contactHeld:false};}
export function stepSurvival(s,dt,{pressure=0,contact=false,reason='The strange presence overwhelmed Sharon.',paused=false,pressureActive=true}={}){
 const delta=clamp(Number.isFinite(dt)?dt:0,0,.25);
 if(paused)return {recover:false,failed:false};
 s.hit=Math.max(0,s.hit-delta*1.7);s.grace=Math.max(0,s.grace-delta);
 if(s.phase==='blackout'){
  s.fade=Math.min(1,s.fade+delta/1.45);
  if(s.fade>=1){s.phase='recover';return {recover:true,failed:false};}
  return {recover:false,failed:false};
 }
 if(s.phase==='recover')return {recover:false,failed:false};
 if(!pressureActive)s.pressure=0;else s.pressure+= (clamp(pressure)-s.pressure)*(1-Math.exp(-delta*4));
 const contactEdge=contact&&!s.contactHeld;s.contactHeld=contact;
 if(s.grace<=0){
  const before=s.health;
  if(contactEdge){s.health=0;s.reason=reason;}
  else if(s.pressure>.1){s.health=Math.max(0,s.health-delta*(s.pressure-.1)*19);s.reason=reason;}
  if(s.health<before)s.hit=Math.min(.85,Math.max(s.hit,contactEdge?.85:.12+s.pressure*.3));
 }
 if(s.health<=0){s.phase='blackout';s.fade=0;s.deaths++;return {recover:false,failed:true};}
 return {recover:false,failed:false};
}
export function recoverSurvival(s){if(s.phase!=='recover')return false;s.health=MAX_HEALTH;s.phase='alive';s.grace=5;s.fade=0;s.hit=0;s.pressure=0;s.contactHeld=false;return true;}
export function auraPressure(x,z,areas=[]){
 let max=0,source='';
 for(const q of areas){if(!q.active)continue;const d=Math.hypot(x-q.x,z-q.z),p=clamp(1-d/q.radius)*clamp(q.strength??1);if(p>max){max=p;source=q.reason;}}
 return {pressure:max,reason:source||'The field feels wrong.'};
}
