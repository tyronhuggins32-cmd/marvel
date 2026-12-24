// Fictional noncombat logistics activity. All movement comes from the player;
// no scripted driving/path following, changes to collisions, damage, or controls.
const JOBS=[
 {name:'Clinic supply',cargo:'First aid chest',from:'Dispatch yard',to:'Community center',art:'delivery',color:0x65cfd6,letter:'A',size:[1.08,.70,.82],anchor:[37,36],receiver:[25,56],kind:'care',brief:'Keep the medical chest level. Walking is smoother than sprinting.',hold:0.65},
 {name:'Park water',cargo:'Water drum',from:'Community center',to:'West garden',art:'barrel',color:0xf4c265,letter:'B',size:[.92,1.05,.92],anchor:[27,56],receiver:[-26,56],kind:'water',brief:'The barrel sloshes on fast turns. Slow down or stop to settle it.',hold:1.05},
 {name:'Restore the workshop',cargo:'Generator',from:'Garage forecourt',to:'Park workshop',art:'cargo',color:0xc1a5f1,letter:'C',size:[1.28,.83,1],anchor:[-8.5,42],receiver:[-25,32],kind:'install',brief:'Set the generator down only after lining it up and holding steady.',hold:1.65}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clear=(obs,x,z,r)=>!obs.some(o=>o.h>.20&&Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r);
const search=(anchor,obs,used,r)=>{
 const candidates=[];
 for(let i=-6;i<=6;i++)for(let k=-6;k<=6;k++)candidates.push({x:anchor[0]+i,z:anchor[1]+k,rank:i*i+k*k});
 candidates.sort((a,b)=>a.rank-b.rank);
 return candidates.find(p=>Math.abs(p.x)<65&&Math.abs(p.z)<65&&clear(obs,p.x,p.z,r)&&used.every(q=>dist(p,q)>4.4))??null;
};
/** Select clear service stations around existing world landmarks, not a new map. */
export function createCountyService219(obstacles=[]){
 const nodes=[],taken=[];
 for(let i=0;i<JOBS.length;i++){
  const j=JOBS[i],crate=search(j.anchor,obstacles,taken,1.65);
  if(!crate)return null;taken.push(crate);
  const pad=search(j.receiver,obstacles,taken,2.05);
  if(!pad)return null;taken.push(pad);
  const midway=[(crate.x+pad.x)/2,(crate.z+pad.z)/2];
  const rest=search(midway,obstacles,taken,1.25);if(rest)taken.push(rest);
  nodes.push({...j,index:i,crate:{x:crate.x,z:crate.z,y:j.size[1]/2+.09},pad:{x:pad.x,z:pad.z,y:.12},rest:rest?{x:rest.x,z:rest.z}:null, radius:1.75,delivered:false,picked:false,placements:0,points:0,accuracy:0,level:100,quality:100,distance:0,bonus:false,elapsed:0,settled:0,previous:null,previousSpeed:0,previousYaw:null,wobble:0,travelled:0});
 }
 return {kind:'thing',mode:'county-service',nodes,index:0,elapsed:0,started:false,complete:false,delivered:0,score:0,clean:0,perfect:0,spot:{x:nodes[0].crate.x,z:nodes[0].crate.z},status:''};
}
export function pickupService219(c,i){
 if(c?.mode!=='county-service'||!c.nodes[i]||c.nodes[i].delivered)return;
 const s=c.nodes[i];c.started=true;s.picked=true;s.previous=null;s.previousYaw=null;s.previousSpeed=0;s.settled=0;
}
export function nearestService219(c,p,positions=[]){
 return c?.nodes.filter(s=>!s.delivered).sort((a,b)=>dist(p,positions[a.index]||a.crate)-dist(p,positions[b.index]||b.crate))[0]??null;
}
export function stepCountyService219(c,{p,cargo=null,index=-1,speed=0,yaw=0,grounded=true,lift=0,dt=0,selected=true}={}){
 if(!c||c.mode!=='county-service'||!selected||c.complete)return null;
 const s=c.nodes[index];dt=clamp(Number(dt)||0,0,.12);
 if(c.started)c.elapsed+=dt;
 if(!s||s.delivered||!cargo)return null;
 s.elapsed+=dt;
 if(lift<1){s.previous=null;s.previousYaw=null;return s}
 const change=s.previous?dist(s.previous,p):0;
 if(s.previous&&change<Math.max(1.2,speed*dt*2.5))s.distance+=change;
 const turn=s.previousYaw===null?0:Math.abs(Math.atan2(Math.sin(yaw-s.previousYaw),Math.cos(yaw-s.previousYaw)))/Math.max(.02,dt);
 const accel=s.previous?Math.abs(speed-s.previousSpeed)/Math.max(.02,dt):0;
 const brisk=clamp((speed-3.5)/4,0,1);
 // Exaggerated arcade values are for playful UI, not a real cargo simulation.
 const agitation=clamp((s.kind==='water'?turn*.14:turn*.081)+(accel*.018)+(brisk*(s.kind==='install'?1.2:.72))+(!grounded?1:0),0,1.5);
 if(speed<.65&&grounded){s.level=clamp(s.level+dt*(s.kind==='water'?35:24),0,100)}
 else if(agitation>.23){const loss=(agitation-.23)*dt*(s.kind==='care'?20:s.kind==='water'?24:15);s.level=clamp(s.level-loss,0,100);s.quality=clamp(s.quality-loss*.20,35,100)}
 else{s.level=clamp(s.level+dt*6,0,100)}
 s.wobble=clamp(s.wobble+(agitation-s.wobble)*Math.min(1,dt*5),0,1);
 s.previous={x:p.x,z:p.z};s.previousSpeed=speed;s.previousYaw=yaw;
 if(s.rest&&!s.bonus&&dist(p,s.rest)<2&&speed<1.75){s.bonus=true;s.level=100;}
 const near=dist(cargo,s.pad)<=s.radius,settle=near&&speed<.7&&grounded&&s.level>=48;
 s.settled=clamp(s.settled+(settle?dt:-dt*2),0,s.hold);
 return s;
}
export function servicePlacement219(c,i,cargo,speed=0){
 const s=c?.nodes[i];if(!s||s.delivered||c.complete)return {ok:false,hint:'No active cargo'};
 const distance=dist(cargo,s.pad),wrong=c.nodes.some(k=>k!==s&&dist(cargo,k.pad)<1.6);
 if(distance>s.radius)return {ok:false,hint:wrong?'That is another service station.':'Load set down. Pick it up when ready.',distance};
 if(s.settled+1e-6<s.hold)return {ok:false,keep:true,hint:s.level<48?'Let the cargo settle first.':'Hold still until the install indicator is ready.',distance};
 const accuracy=clamp(1-distance/s.radius,0,1),perfect=accuracy>.70&&speed<.8,steady=s.quality>=80,points=100+Math.round(s.quality*.45)+(perfect?25:Math.round(accuracy*18))+(s.bonus?20:0);
 return {ok:true,distance,accuracy,perfect,steady,points,hint:perfect?'Centered placement':steady?'Smooth service delivery':'Service delivery completed'};
}
export function completeService219(c,i,result){
 if(!result.ok||c.nodes[i].delivered)return false;
 const s=c.nodes[i];s.delivered=true;s.placements++;s.points=result.points;s.accuracy=result.accuracy;s.picked=true;
 c.score+=result.points;c.delivered++;if(result.steady)c.clean++;if(result.perfect)c.perfect++;
 if(c.delivered===c.nodes.length)c.complete=true;
 return true;
}
export function serviceRank219(c){return c.score>=500?'GOLD':c.score>=425?'SILVER':'BRONZE'}
export function serviceTitle219(c){return c.complete?'COUNTY SERVICE · '+serviceRank219(c)+' · '+c.score+' PTS':'COUNTY SERVICE RUN · '+c.delivered+'/'+c.nodes.length+' · '+c.score+' PTS'}
export function serviceHint219(c,p,cargo,index,positions){
 if(c.complete)return 'All three services complete. Replay from Pause.';
 const s=index>=0?c.nodes[index]:nearestService219(c,p,positions);
 if(!s)return '';
 if(!cargo){const q=positions[s.index]||s.crate;return s.name+' — pick up '+s.cargo+' at '+s.from+' · '+dist(p,q).toFixed(0)+' m.'}
 if(dist(cargo,s.pad)<=s.radius){return s.settled>=s.hold?'READY · LIFT to deliver '+s.cargo:'Hold still · '+Math.round(100*s.settled/s.hold)+'% ready'}
 return s.to+' · '+dist(cargo,s.pad).toFixed(0)+' m · '+(s.level<55?'Slow down to settle':s.kind==='water'?'Smooth turns':s.kind==='care'?'Keep the chest level':'Carry the generator');
}
