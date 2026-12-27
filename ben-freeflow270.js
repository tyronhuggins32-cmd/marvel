// Virtual superhero targeting and velocity-request layer. Selection uses
// actual stick direction, visible game actors and scenery clearance. The
// normal game physics never teleports Ben to a selected character.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const norm=(x,z)=>{const l=Math.hypot(x,z);return l>.001?{x:x/l,z:z/l,length:l}:{x:0,z:0,length:0};};
export function selectBenTarget270(actors,p,heading,input={x:0,z:0},clear=()=>true){
 const stick=norm(input.x||0,input.z||0),directional=stick.length>.16,face=directional?stick:{x:Math.sin(heading),z:Math.cos(heading)},max=directional?4.05:2.6;
 const candidates=[];
 for(const e of actors){if(!e?.g?.visible||e.hp<=0||e.cured||Math.abs(e.g.position.y-p.y)>1)continue;
  const q=e.g.position,d=norm(q.x-p.x,q.z-p.z);if(d.length<.12||d.length>max)continue;
  const alignment=d.x*face.x+d.z*face.z;if(alignment<(directional?.34:-.15))continue;
  if(!clear(p,q,d.length))continue;
  const score=d.length-(directional?2.5:1.0)*alignment+(e.combatDefense270?.phase==='moving'?.22:0);
  candidates.push({target:e,distance:d.length,alignment,score,directional});
 }
 return candidates.sort((a,b)=>a.score-b.score)[0]||null;
}
export function benFlowVelocity270(p,target,progress,range=1.7,dt=.016){
 if(!target||progress>=.67)return {vx:0,vz:0,yaw:null};
 const d=norm(target.x-p.x,target.z-p.z),stop=Math.max(1.08,range*.70),gap=Math.max(0,d.length-stop);
 const ramp=Math.min(1,progress/.12),fade=clamp((.67-progress)/.20,0,1);
 const pace=Math.min(6.6,Math.sqrt(2*24*gap))*ramp*fade;
 return {vx:d.x*pace,vz:d.z*pace,yaw:Math.atan2(d.x,d.z)};
}
export function benFlowTurn270(yaw,target,dt){if(!Number.isFinite(target))return yaw;const diff=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw));return yaw+clamp(diff,-23*dt,23*dt);}
export function combatCameraSpread270(actors,p){const count=actors.filter(e=>e.hp>0&&e.g?.visible&&Math.abs(e.g.position.y-p.y)<2&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<5.5).length;return clamp((count-1)*.38,0,1.45);}
// A readable virtual windup enables the existing heavy-action button to
// become a contextual counter; outside that window it retains its normal
// gameplay mapping. The counter selects one already-visible attacker.
export function selectCounter270(actors,p,{grounded=true,cooldown=0,guardEnergy=100}={}){
 if(!grounded||cooldown>0||guardEnergy<8)return null;
 const eligible=actors.filter(e=>e.hp>0&&e.g?.visible&&e.pending&&e.clip&&e.stun<=0&&Math.abs(e.g.position.y-p.y)<.9).map(e=>{
  const d=Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z),w=1-Math.max(0,e.attack-e.clip.recover)/Math.max(.001,e.clip.wind);return {target:e,d,w};
 }).filter(o=>o.d<2.55&&o.w>.15&&o.w<.91);
 return eligible.sort((a,b)=>b.w-a.w||a.d-b.d)[0]?.target??null;
}
