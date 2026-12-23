// Optional, non-story hero side activities. Game markers, not pathfinding.
export const FLIGHT_GATES=Object.freeze([
 [0,12,24],[18,19,34],[37,23,16],[32,27,-14],
 [11,25,-42],[-22,24,-43],[-42,21,3],[-19,15,35]
].map(([x,y,z],i)=>Object.freeze({x,y,z,radius:2.65,index:i})));
export function findDeliveryYard(solids,candidates=[[-51,51],[51,51],[-50,42],[50,42],[-47,56],[47,56],[0,55]]){
 const clear=(x,z,r)=>!solids.some(o=>o.h>.15&&Math.abs(x-o.x)<(o.w||0)/2+r&&Math.abs(z-o.z)<(o.d||0)/2+r);
 return candidates.find(([x,z])=>Math.abs(x)<59&&Math.abs(z)<59&&[-3.15,-1.05,1.05,3.15].every(dz=>[-3.15,-1.5,0,1.5,3.15].every(dx=>clear(x+dx,z+dz,1.12))))||null;
}
// Four different loads on a color- and letter-coded cross-dock. The player
// chooses pickup order. Bay order deliberately differs from the pickup rack.
export const DELIVERY_LOADS=Object.freeze([
 {letter:'A',name:'Med kits',bay:'IMF FIRST AID',art:'delivery',color:0x6ac6dd,size:[1.12,.76,.86],variant:0,bayIndex:2},
 {letter:'B',name:'Water drum',bay:'WATER',art:'barrel',color:0xf1bd63,size:[.86,1.12,.86],variant:3,bayIndex:0},
 {letter:'C',name:'Supply crate',bay:'FOOD',art:'crate',color:0x8ad2a1,size:[1.20,.90,.96],variant:1,bayIndex:3},
 {letter:'D',name:'Field equipment',bay:'EQUIPMENT',art:'cargo',color:0xcfa4f0,size:[1.30,.82,.94],variant:1,bayIndex:1}
]);
const row=i=>i*2.1-3.15;
export function deliveryStations(x,z){return DELIVERY_LOADS.map((load,k)=>({...load,index:k,crate:{x:x-3.15,z:z+row(k),y:load.size[1]*.5+.07},pad:{x:x+3.15,z:z+row(load.bayIndex),y:.095},radius:1.2,delivered:false,picked:false,placements:0,points:0,accuracy:0}));}
export function createHeroChallenge(kind,spot=null){const nodes=kind==='torch'?FLIGHT_GATES.map(q=>({...q})):kind==='thing'&&spot?deliveryStations(...spot):[];if(!nodes.length)return null;return {kind,nodes,index:0,elapsed:0,started:false,complete:false,previous:null,delivered:0,score:0,clean:0,perfect:0,spot:spot?{x:spot[0],z:spot[1]}:null};}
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
export function markDeliveryPickup(c,i){if(c?.kind==='thing'&&!c.complete){c.started=true;if(c.nodes[i])c.nodes[i].picked=true;}}
export function nearestDeliveryLoad(c,p,positions=[]){
 if(!c||c.kind!=='thing')return null;
 return c.nodes.filter(s=>!s.delivered).sort((a,b)=>{let q=positions[a.index]||a.crate,r=positions[b.index]||b.crate;return Math.hypot(p.x-q.x,p.z-q.z)-Math.hypot(p.x-r.x,p.z-r.z);})[0]||null;
}
export function deliveryPlacement(c,i,p,speed=0){
 if(!c||c.kind!=='thing'||c.complete)return {ok:false,hint:'No active delivery'};
 const s=c.nodes[i];if(!s||s.delivered)return {ok:false,hint:'Load already stored'};
 const distance=Math.hypot(p.x-s.pad.x,p.z-s.pad.z);
 const wrong=c.nodes.find(b=>b.index!==i&&Math.hypot(p.x-b.pad.x,p.z-b.pad.z)<.86);
 if(distance>s.radius)return {ok:false,distance,hint:wrong?'Wrong bay '+wrong.letter+' · use '+s.letter:'Set down safely · find bay '+s.letter};
 const accuracy=1-Math.min(1,distance/s.radius),perfect=distance<=.42,steady=speed<=.9;
 return {ok:true,distance,accuracy,perfect,steady,points:100+(perfect?25:Math.round(accuracy*20))+(steady?15:0),hint:perfect&&steady?'Perfect placement':steady?'Clean delivery':'Delivered'};
}
export function deliverChallengeCrate(c,i,p,speed=0){
 const result=deliveryPlacement(c,i,p,speed);if(!result.ok)return false;
 const s=c.nodes[i];s.delivered=true;s.picked=true;s.placements++;s.points=result.points;s.accuracy=result.accuracy;
 c.started=true;c.delivered++;c.score+=result.points;if(result.steady)c.clean++;if(result.perfect)c.perfect++;
 if(c.delivered===c.nodes.length)c.complete=true;return true;
}
export function deliveryRank(c){return c.score>=535?'GOLD':c.score>=475?'SILVER':'BRONZE';}
export function challengeLabel(c){if(!c)return '';if(c.kind==='thing'){return c.complete?'DISPATCH COMPLETE · '+deliveryRank(c)+' · '+c.score+' PTS':'THING · TOWN DISPATCH  '+c.delivered+'/'+c.nodes.length+'  ·  '+c.score+' PTS';}const n=c.index;return c.complete?'CHALLENGE COMPLETE · '+c.elapsed.toFixed(1)+' s':'TORCH · SKYLINE COURSE  '+n+'/'+c.nodes.length+(c.started?'  ·  '+c.elapsed.toFixed(1)+' s':'');}
