// Optional, runtime-only support tasks in the existing incident scene.
// Different activities use different contact regions, direction and motion
// tests. Police and science responders can finish an event without a player.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const ACTIVITY269=Object.freeze({
 recover:'Locate the item, then return to the officer.',
 verify:'Face and inspect both marked details.',
 reassure:'Stay nearby and still while the witness settles.',
 guide:'Accompany the responder at a comfortable distance.',
 clear:'Walk through both signed areas to confirm the route.',
 observe:'Keep the creature in view from a comfortable distance.',
 scan:'Face the creature for a visual science reading. Reed is faster.'
});
export function newSupport269(entry,points){return {activity:entry.activity,points,stage:0,progress:0,assisted:false,age:0,visited:[],duration:entry.seconds||7};}
export function stepSupport269(s,dt,{player,subject,officer,witness,view,speed=0,role='',phase=''}={}){
 if(!player||s.assisted||!['response','conversation','escort'].includes(phase))return s;
 dt=clamp(dt,0,.1);s.age+=dt;
 const ground=player.y<1.7;
 const look=q=>{if(!q)return false;const vx=q.x-player.x,vz=q.z-player.z,len=Math.hypot(vx,vz);return len<.1||!view||((vx*view.x+vz*view.z)/Math.max(.001,len*Math.hypot(view.x,view.z)))>.72};
 const step=(condition,seconds,mult=1)=>{s.progress=clamp(s.progress+(condition?dt*mult/seconds:-dt*.05),0,1);return s.progress>=1};
 const target=s.points[s.stage]||s.points[0],reader=officer||subject;
 if(s.activity==='recover'){
   if(s.stage===0&&target&&ground&&dist(player,target)<1.15){if(step(speed<2,1.05)){s.stage=1;s.progress=0;s.visited.push(0);}}
   else if(s.stage===1&&reader&&ground&&dist(player,reader)>1.05&&dist(player,reader)<2.7&&step(speed<1.5,.7)){s.assisted=true;}
 }else if(s.activity==='verify'){
   if(target&&ground&&dist(player,target)>1.15&&dist(player,target)<3.8&&step(look(target)&&speed<1.0,1.2)){s.visited.push(s.stage);s.stage++;s.progress=0;if(s.stage>=s.points.length)s.assisted=true;}
 }else if(s.activity==='clear'){
   if(target&&ground&&dist(player,target)<1.15){s.visited.push(s.stage);s.stage++;s.progress=s.stage/s.points.length;if(s.stage>=s.points.length)s.assisted=true;}
 }else if(s.activity==='reassure'){
   const q=witness||officer||subject;if(q&&ground&&dist(player,q)>1.1&&dist(player,q)<3.2&&step(speed<.65&&look(q),2.5))s.assisted=true;
 }else if(s.activity==='guide'){
   const q=subject||officer;const d=q?dist(player,q):Infinity;if(ground&&d>1.4&&d<3.9&&step(speed<4.0&&phase==='escort',2.4))s.assisted=true;
 }else if(s.activity==='observe'||s.activity==='scan'){
   const d=subject?dist(player,subject):Infinity;if(ground&&d>2.0&&d<7.0&&step(speed<1.4&&look(subject),s.activity==='scan'?2.3:1.7,role==='Reed'&&s.activity==='scan'?1.7:1))s.assisted=true;
 }
 if(s.assisted)s.progress=1;return s;
}
export function makeSupportPoints269(site,entry,clear){
 const directions=[[-1,1],[1,-1],[0,1],[0,-1],[-1,-1],[1,1]];
 let points=[];
 for(let i=0;i<directions.length;i++){const [dx,dz]=directions[(i+(entry.model??entry.kind??0))%directions.length],q={x:site.x+dx*1.25,z:site.z+dz*1.55};if(clear(q.x,q.z)&&points.every(p=>dist(p,q)>1.15))points.push(q);if(points.length===2)break;}
 if(points.length<2)for(const dz of [-2,2]){let q={x:site.x,z:site.z+dz};if(clear(q.x,q.z)&&points.every(p=>dist(p,q)>1.15))points.push(q);}
 return points.length?points.slice(0,2):[{x:site.x,z:site.z+1}];
}
