// Grounded capsule approximation for ambient and story NPCs. Desired motion
// still comes from the existing state machine; contacts add bounded, damped
// lateral impulses and terrain support. No waypoints/navmesh or teleportation.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const finite=(v,d=0)=>Number.isFinite(v)?v:d;
export const NPC_CONTACT268=Object.freeze({spring:27,damping:10,maxSpeed:1.35,skin:.08,radius:.34,height:1.76,gravity:9.81,groundSnap:.12,near:44});
export function actorVisible268(root){for(let x=root;x;x=x.parent)if(x.visible===false)return false;return !!root?.parent;}
export function initContact268(actor,opts={}){
 const root=actor.g||actor.root||actor.group||actor;
 if(!root?.position)return null;
 root.userData??={};let s=root.userData.contact268;
 if(!s)s=root.userData.contact268={vx:0,vz:0,vy:0,contacts:0,grounded:true,age:0,ground:null,travel:0,blocked:false};
 s.radius=clamp(finite(opts.radius??actor.radius,NPC_CONTACT268.radius),.14,.80);s.height=clamp(finite(opts.height,NPC_CONTACT268.height),.30,3.5);s.mass=clamp(finite(opts.mass,1),.3,4);
 return {root,s,mobile:opts.mobile!==false,canOccupy:opts.canOccupy,ground:opts.ground!==false};
}
function pairForce(a,b,fx,fz,i,j){
 let dx=a.root.position.x-b.root.position.x,dz=a.root.position.z-b.root.position.z,dist=Math.hypot(dx,dz);
 if(Math.abs(a.root.position.y-b.root.position.y)>Math.min(a.s.height,b.s.height)*.72)return;
 const gap=a.s.radius+b.s.radius+NPC_CONTACT268.skin-dist;if(gap<=0)return;
 if(dist<.0001){const t=(i+1)*2.399+(j+1)*.76;dx=Math.cos(t);dz=Math.sin(t);dist=1;}
 const ux=dx/dist,uz=dz/dist,F=NPC_CONTACT268.spring*gap;
 if(a.mobile){fx[i]+=ux*F/a.s.mass;fz[i]+=uz*F/a.s.mass;}a.s.contacts++;
 if(b.mobile){fx[j]-=ux*F/b.s.mass;fz[j]-=uz*F/b.s.mass;}b.s.contacts++;
}
export function stepCrowd268(entries,player,dt,{canOccupy=()=>true,heightAt=null,playerRadius=.45,playerHeight=1.8,ground=true,playerContact=true}={}){
 dt=clamp(finite(dt),0,.05);if(!dt)return {active:0,contacts:0,blocked:0};
 const people=[];for(const entry of entries){
  const a=entry.actor||entry,root=a.g||a.root||a.group||a;if(!actorVisible268(root))continue;
  if(player&&Math.hypot(root.position.x-player.x,root.position.z-player.z)>NPC_CONTACT268.near)continue;
  const item=initContact268(a,entry.actor?entry:{});if(item){item.s.contacts=0;item.s.blocked=false;item.s.age+=dt;people.push(item);}
 }
 let contacts=0,blocked=0;const steps=Math.ceil(dt/(1/60)),h=dt/steps;
 const fx=new Float64Array(people.length),fz=new Float64Array(people.length);
 for(let sub=0;sub<steps;sub++){
  fx.fill(0);fz.fill(0);
  for(let i=0;i<people.length;i++){
   const a=people[i],p=a.root.position,s=a.s;
   for(let j=i+1;j<people.length;j++)pairForce(a,people[j],fx,fz,i,j);
   if(playerContact&&player&&Math.abs(p.y-player.y)<Math.min(s.height,playerHeight)*.72){
    let x=p.x-player.x,z=p.z-player.z,d=Math.hypot(x,z),gap=s.radius+playerRadius+.12-d;
    if(gap>0){s.contacts++;if(d<.0001){x=Math.cos(i*2.399);z=Math.sin(i*2.399);d=1;}if(a.mobile){fx[i]+=NPC_CONTACT268.spring*gap*x/d/s.mass;fz[i]+=NPC_CONTACT268.spring*gap*z/d/s.mass;}}
   }
  }
  for(let i=0;i<people.length;i++){
   const a=people[i],s=a.s,p=a.root.position;
   const decay=Math.exp(-NPC_CONTACT268.damping*h);
   s.vx=(s.vx+fx[i]*h)*decay;s.vz=(s.vz+fz[i]*h)*decay;
   const v=Math.hypot(s.vx,s.vz);if(v>NPC_CONTACT268.maxSpeed){s.vx*=NPC_CONTACT268.maxSpeed/v;s.vz*=NPC_CONTACT268.maxSpeed/v;}
   if(a.mobile&&Math.hypot(s.vx,s.vz)>.002){const x=p.x+s.vx*h,z=p.z+s.vz*h,check=(x,z)=>canOccupy(a.root,x,z,s.radius,p.y)&&(!a.canOccupy||a.canOccupy(x,z,s.radius));
    if(check(x,p.z))p.x=x;else{s.vx=0;s.blocked=true;}
    if(check(p.x,z))p.z=z;else{s.vz=0;s.blocked=true;}
    s.travel+=Math.hypot(s.vx,s.vz)*h;
   }else{s.vx*=decay;s.vz*=decay;}
   if(ground&&a.ground&&heightAt&&a.mobile){
    const floor=finite(heightAt(p.x,p.z),p.y);
    if(p.y<=floor+NPC_CONTACT268.groundSnap&&s.vy<=0){p.y=floor;s.vy=0;s.grounded=true;}
    else{s.vy-=NPC_CONTACT268.gravity*h;p.y=Math.max(floor,p.y+s.vy*h);s.grounded=p.y<=floor+.001;if(s.grounded)s.vy=0;}
    s.ground=floor;
   }
  }
 }
 for(const a of people){contacts+=a.s.contacts;if(a.s.blocked)blocked++;}
 return {active:people.length,contacts,blocked,supported:people.filter(a=>a.s.grounded).length};
}
// Read-only diagnostic: state is stored on the actual actor, not the rendered
// mesh; the animation rig may consume pressure without changing its bones.
export function crowdState268(entries){return entries.map(a=>{const root=a.g||a.root||a.group||a,s=root?.userData?.contact268;return {name:root?.name||a.name||'',position:root?.position?.toArray?.()??null,active:actorVisible268(root),contact:s?{...s}:null};});}
// The player sweep shares the same capsule footprint. Once a story spawn
// already overlaps an actor, allow retreat rather than trapping the controls.
export function crowdAllows268(entries,from,x,z,{radius=.42,height=1.8}={}){
 for(const entry of entries){const a=entry.actor||entry,g=a.g||a.root||a.group||a;if(!actorVisible268(g))continue;
  const p=g.position,s=g.userData?.contact268,ar=entry.radius??a.radius??s?.radius??.34,ah=entry.height??s?.height??1.76;
  if(from.y>=p.y+ah-.10||from.y+height<=p.y+.10)continue;
  const limit=radius+ar,now=Math.hypot(from.x-p.x,from.z-p.z),next=Math.hypot(x-p.x,z-p.z);
  if(next<limit&&next<now-.0001)return false;
 }
 return true;
}
