// Visual-only scheduler for Johnny Storm's comic-book flame tongues.
// Anchors migrate on each emission, while the parent character rig stays
// authoritative for movement, collisions, damage and gameplay state.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const q=clamp((x-a)/(b-a||1));return q*q*(3-2*q)};
function hash(seed){const x=Math.sin(seed*127.1+78.233)*43758.5453123;return x-Math.floor(x);}
export function createFlameEmitterSchedule(count,anchorCount){
 if(!Number.isInteger(count)||count<1||!Number.isInteger(anchorCount)||anchorCount<2)
  throw new RangeError('Flame emitter count and anchor count must be valid');
 const slots=Array.from({length:count},(_,i)=>({
  anchor:(i*7+2)%anchorCount,previous:-1,cycle:0,
  age:-.06*i,duration:.80+hash(i+13)*.52,opacity:0,
  scale:.76+hash(i+71)*.50,drift:hash(i+33)*Math.PI*2
 }));
 let clock=0,changes=0;
 function reroll(q,i,flight){
  q.previous=q.anchor;q.cycle++;
  // Use the complete 19-point figure. No permanently assigned flame site.
  const jump=1+Math.floor(hash(q.cycle*47+i*13+4)*(anchorCount-1));
  q.anchor=(q.anchor+jump)%anchorCount;
  if(flight&&hash(q.cycle*17+i*5)>.55)q.anchor=(anchorCount-1-(i*3+q.cycle)%Math.min(5,anchorCount)+anchorCount)%anchorCount;
  if(q.anchor===q.previous)q.anchor=(q.anchor+1)%anchorCount;
  q.duration=.57+hash(q.cycle*13+i*23)*.83;
  q.scale=.72+hash(q.cycle*33+i*9)*.62;
  q.drift=hash(q.cycle*19+i*31)*Math.PI*2;
  q.age=0;q.opacity=0;changes++;
 }
 function update(dt,{active=true,flight=false,speed=0,ignition=0}={}){
  const step=clamp(Number.isFinite(dt)?dt:0,0,.05);
  clock+=step;
  for(let i=0;i<slots.length;i++){
   const q=slots[i];
   q.age+=step;
   if(q.age>=q.duration)reroll(q,i,flight);
   const t=q.age/q.duration;
   const intro=smooth(0,.17,t),outro=1-smooth(.72,1,t);
   const motion=1+.16*clamp((Number(speed)||0)/35);
   const reveal=active?1:0;
   q.opacity=reveal*intro*outro*(.72+.28*hash(i+q.cycle*3))*motion;
   q.opacity=clamp(q.opacity,0,1);
  }
  return slots;
 }
 return {slots,update,metrics:()=>({count:slots.length,anchorCount,changes,uniqueAnchors:new Set(slots.map(q=>q.anchor)).size,
    anchors:slots.map(q=>q.anchor),opacity:slots.map(q=>+q.opacity.toFixed(3)),clock:+clock.toFixed(3)})};
}
