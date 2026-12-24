// Coordinated secondary posing of Johnny's expanded 66-bone skeleton.
// Existing locomotion and cinematic animation remain authoritative for the
// major shoulder/elbow/hip/knee handles. This layer only animates added joints.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=(a,b,t)=>{const x=clamp((t-a)/(b-a),0,1);return x*x*(3-2*x)};
const approach=(current,target,dt,rate=12)=>current+(target-current)*(1-Math.exp(-rate*dt));
function rotate(b,axis,target,dt,rate){
 if(b)b.rotation[axis]=approach(b.rotation[axis],target,dt,rate);
}
function requireBones(rig){
 if(!rig||rig.bones?.length!==66||rig.hands?.length!==2||rig.clavicles?.length!==2||rig.feet?.length!==2||rig.armArticulations?.length!==2){
  throw new Error('Johnny pose layer requires the complete 66-bone rig');
 }
}
export function createJohnnySkeletonAnimator(rig){
 requireBones(rig);
 let flightBlend=0,landWeight=0,lastFlight=false,phase=0,poseName='idle',lastSpeed=0;
 const {bones,hands,feet,clavicles,hairBones,armArticulations}=rig;
 // Damped gravity-like follow-through, in radians and radians/s. An exact
 // critically-damped step is frame-rate independent and never oscillates
 // uncontrollably after abrupt direction changes.
 const armState=Array.from({length:2},()=>({pitch:{x:0,v:0},flex:{x:-.2,v:0},spread:{x:0,v:0},valid:false}));
 const spring=(q,target,dt,frequency)=>{const diff=q.x-target,j=q.v+frequency*diff,e=Math.exp(-frequency*dt);q.x=target+(diff+j*dt)*e;q.v=(q.v-frequency*j*dt)*e;return q.x;};
 const byName=new Map(bones.map(b=>[b.name,b]));
 const lumbar=byName.get('lumbar spine'),thorax=byName.get('upper thoracic spine');
 const upperChest=byName.get('upper chest'),neckBase=byName.get('neck base');
 const neckUpper=byName.get('neck upper'),pelvis=byName.get('pelvis articulation');
 const parts=[pelvis,lumbar,thorax,upperChest,neckBase,neckUpper];
 if(parts.some(x=>!x))throw new Error('Johnny spine hierarchy is incomplete');
 return {
  armTargets(i,dt,state){
   const q=armState[i],{shoulder,bend,spread,ordinary,motion=0,run=0,accel=0,source233=false}=state;
   if(!ordinary){q.valid=false;return [shoulder,bend,spread];}
   const pitch=shoulder+.045*(1-motion)-clamp(accel,-15,15)*.0045*motion;
   const flex=Math.min(-.065,bend*(1-.22*motion*(1-run))+.105*(1-motion)-(.012+.025*run)*motion);
   // The sculpt binds the upper arm ~20 degrees outward and the glove
   // another 15 cm off the shoulder. Angle targets are offsets from that
   // abducted bind, NOT angles from vertical. Cancel most of the bind
   // abduction for a relaxed hang; keep a small dynamic stride clearance.
   const base=-.190+.012*run-.008*motion*(1-run);
   const open=clamp(base+(spread-.055)*.26,-.235,-.125);
   if(!q.valid){q.pitch.x=rig.jArms[i].a.rotation.x;q.flex.x=rig.jArms[i].elbow.rotation.x;q.spread.x=rig.jArms[i].a.rotation.z*(i?1:-1);q.pitch.v=q.flex.v=q.spread.v=0;q.valid=true;}
   const step=clamp(dt,0,.05);
   return [spring(q.pitch,pitch,step,source233?33+13*run:22+13*run),spring(q.flex,flex,step,source233?29+12*run:19+10*run),spring(q.spread,open,step,source233?23+9*run:16+8*run)];
  },
  update(dt,state={}){
   dt=clamp(Number.isFinite(dt)?dt:0,0,.05);
   if(!dt)return;
   const speed=clamp(Number(state.speed)||0,0,50);
   const motion=clamp(Number(state.motion)||0,0,1);
   const run=clamp(Number(state.run)||0,0,1);
   const airborne=!!state.flying;
   const jump=!!state.jumping&&!airborne;
   const aiming=!!state.aiming,casting=!!state.casting;
   const grounded=state.grounded!==false&&!airborne&&!jump;
   const ordinaryTravel=grounded&&!aiming&&!casting&&state.ordinary!==false;
   const phaseNow=Number.isFinite(state.phase)?state.phase:phase;
   phase=phaseNow;
   if(lastFlight&&!airborne)landWeight=1;
   lastFlight=airborne;
   if(!grounded)landWeight=Math.min(landWeight,.18);
   else landWeight*=Math.exp(-dt*7.3);
   flightBlend=approach(flightBlend,airborne?1:0,dt,airborne?7:8);
   const stride=Math.sin(phase*Math.PI*2);
   const baseLocomotion=motion*(1-.7*flightBlend)*(1-.45*(aiming||casting?1:0));
   const breathing=Math.sin((Number(state.time)||0)*2.3)*.010;
   const flightPower=clamp(speed/26,0,1)*flightBlend;
   const turn=clamp(Number(state.turn)||0,-1,1);
   const bank=clamp(Number(state.bank)||0,-1,1);
   const landCrouch=landWeight*.12;

   rotate(pelvis,'x',-landCrouch+stride*.017*baseLocomotion,dt,10);
   const sourceBody=ordinaryTravel?state.source233:null;
   rotate(pelvis,'y',sourceBody?sourceBody.hipYaw*sourceBody.weight:0,dt,15);
   rotate(pelvis,'z',sourceBody?sourceBody.hipRoll*sourceBody.weight:0,dt,14);
   rotate(lumbar,'x',flightBlend*(-.075-.035*flightPower)+breathing*.55+landCrouch*.6,dt,10);
   rotate(thorax,'x',flightBlend*(-.09-.04*flightPower)+breathing*.7+landCrouch*.32,dt,11);
   rotate(upperChest,'x',flightBlend*(-.055-.026*flightPower)+breathing*.4,dt,12);
   rotate(upperChest,'z',clamp(-bank*.10,-.14,.14)*flightBlend+turn*.017*baseLocomotion,dt,12);
   rotate(neckBase,'x',flightBlend*.095+landCrouch*.25,dt,10);
   rotate(neckUpper,'x',flightBlend*.07+landCrouch*.18,dt,11);
   for(let i=0;i<2;i++){
    const side=i?1:-1,arm=hands[i],clavicle=clavicles[i],foot=feet[i];
    // Scapular counter-rotation is small. Original arm aim/throw angles
    // live on the legacy shoulder bones and must not be overwritten.
    const swing=Math.sin(phase*Math.PI*2+i*Math.PI)*baseLocomotion;
    rotate(clavicle,'z',side*(ordinaryTravel?-.018+.015*run:.018+.034*flightBlend+.020*flightPower)+swing*(ordinaryTravel?.018:.022),dt,11);
    rotate(clavicle,'x',flightBlend*(-.085-.055*flightPower)+swing*.014,dt,11);
    rotate(clavicle,'y',side*(-.026*flightBlend+turn*.012),dt,11);
    // Ordinary travel uses a palm-in, thumb-forward position. Distribute
    // pronation across forearm and wrist so the glove cuff stays smooth.
    // Existing flight and powered action poses retain their own layer.
    const ordinary=ordinaryTravel&&flightBlend<.16;
    const articulation=armArticulations[i],major=rig.jArms[i];
    // These weighted deformers shape the shoulder sleeve and allow the
    // upper and lower arm to lag unobtrusively behind the major joints.
    // Action/flight clip anchors are untouched by immediately releasing
    // the ordinary-travel deformers when a dedicated pose takes control.
    const cap=ordinary?clamp(-major.a.rotation.x*.20,-.12,.12):0;
    const upper=ordinary?side*(.035-.04*run)+swing*.035:0;
    const fore=ordinary?(-.018-.045*run+.055*swing):0;
    for(const [bone,axis,angle] of [[articulation.cap,'x',cap],[articulation.cap,'z',ordinary?-side*.012:0],[articulation.upperRoll,'y',upper],[articulation.foreRoll,'x',fore],[articulation.foreRoll,'z',ordinary?side*.018*swing:0]]){
      if(ordinary)rotate(bone,axis,angle,dt,16);else bone.rotation[axis]=0;
    }
    // Human source-run only: palms rotate toward each other instead of
    // facing upward like trays, and the hands close loosely with effort.
    // Idle, walking, aiming, casting, flight and other pose layers remain.
    const sourceRun=ordinary&&sourceBody?clamp((sourceBody.weight??0)*run,0,1):0;
    const roll=ordinary?(1.12+.30*motion*(1-run)-.21*run+.60*sourceRun):0;
    rotate(arm.elbow,'y',-side*roll*.22,dt,12);
    rotate(arm.wrist,'y',-side*roll*.78+(ordinary?side*swing*.045:0),dt,14);
    rotate(arm.wrist,'x',flightBlend*(-.10-.085*flightPower)+landWeight*.13+(ordinary?-.025-swing*.028:0),dt,14);
    rotate(arm.wrist,'z',side*(aiming?.028:casting?.045:flightBlend*.032)+(ordinary?side*.027+swing*.016:0),dt,14);
    rotate(arm.palm,'x',flightBlend*(-.07-.04*flightPower)+(ordinary?-.020+stride*.014*baseLocomotion:stride*.02*baseLocomotion),dt,14);
    const fist=casting?.80:aiming?.49:clamp(.07+flightBlend*(.28+.19*flightPower)+run*(grounded?.34:.10)+(jump?.20:0),.07,.87);
    for(let d=0;d<arm.fingers.length;d++){
     const chain=arm.fingers[d],thumb=d===0;
     const rest=ordinary?(.075+.080*motion+.115*run+.22*sourceRun)*[.72,.86,.98,1.06,1.15][d]+.013*swing*Math.sin(d*1.1):null;
     const curl=ordinary?clamp(rest,.04,.31+.23*sourceRun):clamp(fist*(thumb?.69:1)+(d%2)*.045,0,1);
     for(let j=0;j<chain.length;j++){
      const factor=j===0?.62:j===1?.88:.72;
      rotate(chain[j],'x',(ordinary?-1:1)*curl*factor,dt,13);
      rotate(chain[j],'z',ordinary?(thumb?-side*(j===0?.23:j===1?.095:.04)*(1+.16*run+.18*sourceRun):(d-2)*.006*(1-curl)):thumb?side*.26*curl:(d-2)*.016*(1-curl),dt,12);
     }
    }
    rotate(foot,'x',flightBlend*(-.15-.10*flightPower)+landWeight*.18+(grounded?stride*.05*motion:0),dt,15);
    rotate(foot,'z',side*.018*flightBlend,dt,12);
   }
   if(hairBones)hairBones.forEach((b,i)=>{
     rotate(b,'x',flightBlend*(-.04-.035*i*flightPower)+Math.sin((Number(state.time)||0)*3.3+i)*.007,dt,7);
     rotate(b,'z',bank*.019*flightBlend,dt,8);
   });
   lastSpeed=speed;
   poseName=airborne?(speed>19?'fast-flight':'flight'):jump?'jump':landWeight>.2?'landing':aiming?'aim':casting?'cast':run>.4?'run':motion>.08?'walk':'idle';
  },
  metrics(){return {bones:bones.length,pose:poseName,flightBlend:+flightBlend.toFixed(3),landing:+landWeight.toFixed(3),speed:lastSpeed};}
 };
}
