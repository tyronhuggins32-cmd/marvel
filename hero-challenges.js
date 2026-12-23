// Optional, non-story hero side activities. Game markers, not pathfinding.
export const FLIGHT_GATES=Object.freeze([
 [0,12,24],[18,19,34],[37,23,16],[32,27,-14],
 [11,25,-42],[-22,24,-43],[-42,21,3],[-19,15,35]
].map(([x,y,z],i)=>Object.freeze({x,y,z,radius:2.65,index:i})));
export function findDeliveryYard(solids,candidates=[[-51,51],[51,51],[-50,42],[50,42],[-47,56],[47,56],[0,55]]){
 const clear=(x,z,r)=>!solids.some(o=>o.h>.15&&Math.abs(x-o.x)<(o.w||0)/2+r&&Math.abs(z-o.z)<(o.d||0)/2+r);
 return candidates.find(([x,z])=>Math.abs(x)<59&&Math.abs(z)<59&&[-3.1,0,3.1].every(dz=>[-3,-1.5,0,1.5,3].every(dx=>clear(x+dx,z+dz,1.15))))||null;
}
export function deliveryStations(x,z){return [-1,0,1].map((i,k)=>({index:k,crate:{x:x-3,z:z+i*3.1,y:.62},pad:{x:x+3,z:z+i*3.1,y:.06},delivered:false}));}
export function createHeroChallenge(kind,spot=null){const nodes=kind==='torch'?FLIGHT_GATES.map(q=>({...q})):kind==='thing'&&spot?deliveryStations(...spot):[];if(!nodes.length)return null;return {kind,nodes,index:0,elapsed:0,started:false,complete:false,previous:null,delivered:0};}
export function distanceToGate(p,q){return Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);}
function segmentHitsGate(a,b,q){if(!a)return distanceToGate(b,q)<=q.radius;const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,len=dx*dx+dy*dy+dz*dz;const t=len?Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.y-a.y)*dy+(q.z-a.z)*dz)/len)):0;return distanceToGate({x:a.x+t*dx,y:a.y+t*dy,z:a.z+t*dz},q)<=q.radius;}
export function stepHeroFlight(c,p,dt,{flying=false,selected=true}={}){
 if(!c||c.kind!=='torch'||c.complete||!selected){if(c)c.previous=null;return false;}
 if(c.started)c.elapsed+=Math.max(0,Math.min(.2,dt));
 let hit=false;const q=c.nodes[c.index];
 // Very large discontinuities are chapter transitions rather than scored flight.
 const old=c.previous&&distanceToGate(c.previous,p)<12?c.previous:null;
 if(flying&&q&&segmentHitsGate(old,p,q)){c.started=true;c.index++;hit=true;if(c.index===c.nodes.length)c.complete=true;}
 c.previous={x:p.x,y:p.y,z:p.z};return hit;
}
export function stepDeliveryClock(c,dt,selected){if(c?.kind==='thing'&&c.started&&!c.complete&&selected)c.elapsed+=Math.max(0,Math.min(.2,dt));}
export function markDeliveryPickup(c){if(c?.kind==='thing'&&!c.complete)c.started=true;}
export function deliverChallengeCrate(c,i,p){if(!c||c.kind!=='thing'||c.complete)return false;const s=c.nodes[i];if(!s||s.delivered||Math.hypot(p.x-s.pad.x,p.z-s.pad.z)>2.0)return false;s.delivered=true;c.delivered++;if(c.delivered===c.nodes.length)c.complete=true;return true;}
export function challengeLabel(c){if(!c)return '';const n=c.kind==='torch'?c.index:c.delivered;return c.complete?'CHALLENGE COMPLETE · '+c.elapsed.toFixed(1)+' s':(c.kind==='torch'?'TORCH · SKYLINE COURSE':'THING · EQUIPMENT DELIVERY')+'  '+n+'/'+c.nodes.length+(c.started?'  ·  '+c.elapsed.toFixed(1)+' s':'');}
