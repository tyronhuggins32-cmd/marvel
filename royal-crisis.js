// Original arcade adaptation of Annual 18's interrupted wedding.
// Simulation state is separate from the rendering and uses the player's actual movement.
export const SKY_SIGNALS=Object.freeze([
 {x:-9,y:7,z:19,name:'West arch'},{x:9,y:12,z:25,name:'East spire'},
 {x:-8,y:10,z:44,name:'North balcony'},{x:8,y:8,z:49,name:'Royal overlook'}
]);
export const CIRCUIT_PADS=Object.freeze([
 {x:-8,z:19,id:'moon',glyph:'☾',color:0x9cddff},
 {x:0,z:23,id:'sun',glyph:'☀',color:0xffcc74},
 {x:8,z:19,id:'star',glyph:'✦',color:0xd9a5ff}
]);
export const CIRCUIT_ORDERS=Object.freeze([['moon','star','sun'],['sun','moon','star']]);
export function createRoyalCrisis({requireSue=false}={}){return {requireSue,sueDone:!requireSue,phase:'welcome',elapsed:0,festivalTime:0,sky:new Set(),skyChain:0,bestSkyChain:0,circuit:0,step:0,occupied:null,charge:0,errors:0,previous:null,notice:'',rescued:0,integrity:100,finalTime:null};}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-(b.y||0),a.z-b.z);
function crossed(old,p,q,r){
 if(!old||dist(old,p)>12)return dist(p,q)<=r;
 const dx=p.x-old.x,dy=p.y-old.y,dz=p.z-old.z,den=dx*dx+dy*dy+dz*dz;
 const k=den?clamp(((q.x-old.x)*dx+(q.y-old.y)*dy+(q.z-old.z)*dz)/den,0,1):0;
 return dist({x:old.x+dx*k,y:old.y+dy*k,z:old.z+dz*k},q)<=r;
}
export function updateRoyalCrisis(s,dt,{position:p,role='ben',flying=false,grounded=true,speed=0,rescued=0,sueComplete=false,support=0}={}){
 dt=clamp(dt,0,.1);const events=[];
 if(s.phase==='welcome'){s.festivalTime+=dt;if(s.festivalTime>=1.5){s.phase='crisis';events.push('crisis');}return events;}
 if(s.phase!=='crisis')return events;
 s.elapsed+=dt;s.rescued=clamp(rescued,0,3);if(sueComplete&&!s.sueDone){s.sueDone=true;events.push('sue');}
 if(role==='torch'&&flying){
  for(const [i,q] of SKY_SIGNALS.entries())if(!s.sky.has(i)&&crossed(s.previous,p,q,2.25)){s.sky.add(i);s.skyChain++;s.bestSkyChain=Math.max(s.bestSkyChain,s.skyChain);events.push('sky:'+q.name);}
  s.previous={x:p.x,y:p.y,z:p.z};
 }else{s.previous=null;s.skyChain=0;}
 if(role==='reed'&&grounded&&s.circuit<2){
  const pad=CIRCUIT_PADS.find(q=>dist(p,q)<1.1);
  if(!pad){s.occupied=null;s.charge=0;}
  else if(s.occupied!==pad.id){
   if(speed<1.9)s.charge+=dt;else s.charge=0;
   if(s.charge>=.65){
    s.occupied=pad.id;s.charge=0;
    if(pad.id===CIRCUIT_ORDERS[s.circuit][s.step]){
     s.step++;events.push('note:'+pad.id);
     if(s.step===3){s.circuit++;s.step=0;events.push('circuit');}
    }else{s.errors++;s.step=0;events.push('mistake');}
   }
  }
 }else{s.occupied=null;s.charge=0;}
 // Optional performance rating, never a hard countdown or mandatory restart.
 s.integrity=clamp(Math.round(100-s.elapsed*.064-s.errors*3+s.sky.size*3+s.circuit*6+s.rescued*4+Math.min(4,support)*2),25,100);
 if(s.sky.size===4&&s.circuit===2&&s.rescued===3&&s.sueDone){s.phase='celebration';s.finalTime=s.elapsed;events.push('complete');}
 return events;
}
export function crisisRank(s){return s.integrity>=90?'GOLD':s.integrity>=65?'SILVER':'BRONZE';}
