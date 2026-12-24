// Noncombat, render-only civilian locomotion. Actor velocity, collision, and
// navigation are authoritative in the simulation; this adapter only poses the
// connected character rig. Tune these rates without changing physics.
export const NPC_MOTION250=Object.freeze({
  maxFrame:.10, startRate:12, stopRate:15, rootRate:9, headRate:10,
  armRate:12, kneeRate:24, plantRate:32, contactBlend:.85,
  maxPitch:.052, maxBob:.018, maxAnchorError:.16, maxAnchorReach:.34,
  stopEpsilon:.08, minMotion:.18, strideTrim:.94,
});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const exp=(rate,dt)=>1-Math.exp(-rate*dt);
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export function supportsNpcMotion250(rig,state){
  return state.name==='Civilian' && !!rig.root?.parent && !!rig.skeleton &&
    rig.legs?.length===2 && rig.arms?.length===2 &&
    rig.legs.every(l=>l.leg?.rotation&&l.knee?.rotation&&l.foot?.rotation) &&
    rig.arms.every(a=>a.arm?.rotation&&a.elbow?.rotation);
}
// Keep the planted ankle in its owner's parent plane, not in camera space.
// Changes in heading, rapid stops and teleports release the plant instead of
// forcing an anatomical joint past its reach. Sideways motion is left to the
// existing gait rather than creating large lateral twists.
function sagittalPlant(s,i,f,owner,root,hip,speed,motion){
  const {position:{x,z},rotation:{y:yaw}}=owner;
  const cx=Math.cos(yaw),sx=Math.sin(yaw);
  const hipX=hip.position.x*root.scale.x;
  const sampleZ=f.z*NPC_MOTION250.strideTrim;
  if(!f.contact||speed<NPC_MOTION250.stopEpsilon||motion<NPC_MOTION250.minMotion){
    s.anchors[i]=null;return sampleZ;
  }
  const wx=x+cx*hipX+sx*sampleZ*root.scale.z,wz=z-sx*hipX+cx*sampleZ*root.scale.z;
  let a=s.anchors[i];
  if(!a)a=s.anchors[i]={x:wx,z:wz};
  const dx=a.x-x,dz=a.z-z,localX=cx*dx-sx*dz-hipX,localZ=(sx*dx+cx*dz)/root.scale.z;
  if(Math.abs(localX)>NPC_MOTION250.maxAnchorError||Math.abs(localZ)>NPC_MOTION250.maxAnchorReach){
    s.anchors[i]={x:wx,z:wz};return sampleZ;
  }
  const phase=f.cycle/Math.max(.01,f.stance);
  const weight=NPC_MOTION250.contactBlend*ease(Math.min(phase/.16,(1-phase)/.16));
  return mix(sampleZ,localZ,weight);
}
export function poseConnectedNpc250(T,rig,state,dt,speed,p,b,sampleFoot,solveLeg){
  const config=NPC_MOTION250;
  dt=clamp(Number.isFinite(dt)?dt:0,0,config.maxFrame);
  speed=clamp(Number.isFinite(speed)?speed:0,0,12);
  const s=state.npcVisual250??={motion:p.motion,anchors:[null,null],bob:0,pitch:0,previousOwner:null};
  const root=rig.root,owner=root.parent;
  // Blend the art envelope only. The gait phase still comes from the actual
  // distance integral of stepPerformance, never an invented render speed.
  s.motion=mix(s.motion,p.motion,exp(speed>config.stopEpsilon?config.startRate:config.stopRate,dt));
  const targetPitch=clamp(b.lean*.52,-config.maxPitch,config.maxPitch)*s.motion;
  s.pitch=mix(s.pitch,targetPitch,exp(config.rootRate,dt));
  const targetBob=clamp(b.bob,-.008,config.maxBob)*(.45+.55*s.motion);
  s.bob=mix(s.bob,targetBob,exp(config.rootRate,dt));
  root.position.y=s.bob;
  root.rotation.x=s.pitch; // art root (not steerBody's owner)
  const cp=Math.cos(s.pitch),sp=Math.sin(s.pitch);
  if(s.previousOwner&&Math.hypot(owner.position.x-s.previousOwner.x,owner.position.z-s.previousOwner.z)>Math.max(.4,speed*dt*2+.12))s.anchors=[null,null];
  s.previousOwner={x:owner.position.x,z:owner.position.z};
  const damp=(o,k,v,rate)=>{if(o&&Number.isFinite(v))o.rotation[k]=mix(o.rotation[k],v,exp(rate,dt));};
  for(let i=0;i<2;i++){
    const l=rig.legs[i],a=rig.arms[i],f=sampleFoot(p.phase+i*.5,p.g,s.motion,i);
    const L=Math.abs(l.knee.position.y),M=Math.abs(l.foot.position.y);
    // Rest ankle height is derived from the actual rig rather than a hard
    // coded character height. Keep a small rest bend and limit extension.
    const hipY=l.leg.position.y,rest=Math.max(.04,hipY-L-M+.016);
    const z=sagittalPlant(s,i,f,owner,root,l.leg,speed,s.motion);
    const py=(rest+f.lift)*root.scale.y-s.bob,pz=z*root.scale.z;
    const localY=(cp*py+sp*pz)/root.scale.y,localZ=(-sp*py+cp*pz)/root.scale.z;
    const reach=L+M-.006,limitedZ=clamp(localZ,-Math.min(.35,reach*.49),Math.min(.35,reach*.49));
    const down=clamp(hipY-localY,.16,Math.sqrt(Math.max(.025,reach*reach-limitedZ*limitedZ)));
    const h=solveLeg(limitedZ,down,L,M),rate=f.contact?config.plantRate:config.kneeRate;
    damp(l.leg,'x',h.hip,rate);damp(l.knee,'x',h.knee,rate);
    damp(l.foot,'x',-l.leg.rotation.x-l.knee.rotation.x-s.pitch+f.roll,rate);
    const gesture=i?p.secondary.right:p.secondary.left;
    damp(a.arm,'x',clamp(f.arm+gesture,-1,1),config.armRate);
    damp(a.elbow,'x',clamp(f.elbow-p.secondary.elbow,-1.30,-.06),config.armRate);
    damp(a.arm,'z',(i?1:-1)*clamp(.065+(p.g.spread??.035)*.5+.10*Math.abs(p.secondary.shift),.065,.18),config.armRate);
  }
  // A restrained head response follows upper-body acceleration and counter-
  // rotation. Idle look/weight-shift authored curves remain in the source.
  damp(rig.head,'y',b.headYaw,config.headRate);
  damp(rig.head,'x',clamp(b.headPitch-s.pitch*.65,-.22,.22),config.headRate);
  damp(rig.head,'z',b.headRoll,config.headRate);
  return p;
}
