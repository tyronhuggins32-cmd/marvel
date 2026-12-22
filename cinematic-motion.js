// Presentation only. No movement, collision, input, ability or damage commands.
// Johnny's flight silhouettes are inspired by Annual 17 pp19–20 and Annual 19 p11.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
const pose=(hip,knee,shoulder,elbow,spread,ankle,chest,head,bodyPitch)=>({hip,knee,shoulder,elbow,spread,ankle,chest,head,bodyPitch});
export const flightSilhouettes={
 hover:pose([-.18,-.25],[.32,.43],[-.20,-.28],[-.48,-.60],[.25,.30],[.14,.18],.005,-.035,0),
 launch:pose([-.32,-.10],[.55,.25],[-1.25,-2.12],[-.58,-.22],[.24,.20],[.20,.16],.12,-.14,-.18),
 ascend:pose([-.12,-.23],[.25,.36],[-.72,-1.12],[-.42,-.30],[.14,.20],[.16,.18],.08,-.17,-.30),
 cruise:pose([-.08,-.13],[.11,.20],[.34,.48],[-.24,-.34],[.095,.12],[.18,.20],-.035,-.18,1.14),
 swift:pose([-.03,-.08],[.06,.10],[.30,.63],[-.20,-.26],[.16,.095],[.23,.25],-.025,-.20,1.27),
 nova:pose([.02,-.03],[.05,.08],[.69,.77],[-.07,-.12],[.055,.075],[.26,.28],-.03,-.22,1.31),
 bankLeft:pose([-.12,-.22],[.15,.35],[.12,-.65],[-.37,-.57],[.20,.43],[.16,.12],.025,-.13,.92),
 bankRight:pose([-.22,-.12],[.35,.15],[-.65,.12],[-.57,-.37],[.43,.20],[.12,.16],.025,-.13,.92),
 dive:pose([-.05,-.12],[.08,.16],[.45,.66],[-.15,-.24],[.12,.24],[.24,.24],-.02,-.21,1.33),
 descent:pose([-.37,-.26],[.52,.42],[-.48,-.55],[-.65,-.71],[.40,.44],[.10,.12],.09,.12,.20),
 brake:pose([-.38,-.25],[.54,.39],[-.52,-.74],[-.72,-.56],[.48,.38],[.08,.12],.06,.06,.20),
 settle:pose([-.24,-.20],[.41,.37],[-.17,-.22],[-.42,-.48],[.16,.20],[.03,.07],.13,.10,0)
};
export const flightLabels={hover:'Hover · balanced',launch:'Lift-off · unfolding',ascend:'Climbing · reach',cruise:'Cruise · streamlined',swift:'High-speed glide',nova:'Nova · extended silhouette',bankLeft:'Left bank · asymmetrical',bankRight:'Right bank · asymmetrical',dive:'Dive · folded profile',descent:'Descent · open balance',brake:'Air brake · spread',settle:'Touchdown · settle'};
const keys=['hip','knee','shoulder','elbow','spread','ankle'],clone=p=>Object.fromEntries(Object.entries(p).map(([k,v])=>[k,Array.isArray(v)?v.slice():v]));
export function createFlightPresentation(){return {pose:clone(flightSilhouettes.hover),mode:'hover',airAge:0,land:0,wasFlying:false,awaitLand:false,speed:0,accel:0,brake:0,clock:0,bank:0,pitch:0,vertical:0};}
export function advanceFlight(state,dt,{flying=false,speed=0,vertical=0,bank=0,pitch=0,nova=false,altitude=0,grounded=true}={}){
 dt=clamp(dt,0,.06);speed=clamp(speed,0,90);vertical=clamp(vertical,-30,30);bank=clamp(bank,-1.2,1.2);pitch=clamp(pitch,-.8,1.5);
 state.clock+=dt;speed=damp(state.speed,speed,8,dt);const aTarget=clamp((speed-state.speed)/Math.max(dt,.001),-65,65);state.accel=damp(state.accel,aTarget,10,dt);state.brake=flying?Math.max(0,state.brake-dt*2.4,clamp((-aTarget-12)/44)):0;if(aTarget>12)state.brake*=Math.exp(-dt*12);state.speed=speed;
 state.bank=damp(state.bank,bank,7,dt);state.pitch=damp(state.pitch,pitch,7,dt);state.vertical=damp(state.vertical,vertical,6,dt);
 if(flying){state.airAge=state.wasFlying?state.airAge+dt:0;state.land=0;state.awaitLand=true;}else{if(state.awaitLand&&grounded){state.land=1;state.awaitLand=false;}state.land*=Math.exp(-dt*6);state.airAge=0;}
 state.wasFlying=flying;
 let mode='hover';
 if(!flying)mode=state.land>.03?'settle':'hover';
 else if(state.airAge<.45&&altitude<4.5&&vertical>0)mode='launch';
 else if(vertical<-3.5&&speed>11)mode='dive';
 else if(vertical<-3.0)mode='descent';
 else if(state.brake>.22&&speed>4&&!nova)mode='brake';
 else if(vertical>3.5)mode='ascend';
 else if(Math.abs(state.bank)>.21&&speed>3)mode=state.bank<0?'bankLeft':'bankRight';
 else if(nova&&speed>8)mode='nova';
 else if(speed>23)mode='swift';
 else if(speed>3)mode='cruise';
 state.mode=mode;const target=flightSilhouettes[mode],p=state.pose;
 // Each limb carries different inertia, thus a pose change never teleports joints.
 for(const k of keys)for(let i=0;i<2;i++)p[k][i]=damp(p[k][i],target[k][i],k==='hip'||k==='knee'?13:k==='ankle'?11:10,dt);
 for(const k of ['chest','head','bodyPitch'])p[k]=damp(p[k],target[k],8,dt);
 const w=clamp(speed/40),flutter=flying?(.021+.028*(1-w))*Math.sin(state.clock*(2.3+3*w)):0,side=clamp(state.bank,-1,1);
 const landing=state.land,settle=Math.sin(Math.PI*clamp(state.airAge/.45));
 return {mode,label:flightLabels[mode],flying,landing,hip:p.hip.map((v,i)=>v+(i?1:-1)*side*.10+flutter*(i?-.6:1)),knee:p.knee.map((v,i)=>v+Math.abs(side)*(.04+.04*i)),shoulder:p.shoulder.map((v,i)=>v+(i?1:-1)*side*.15+flutter*.65),elbow:p.elbow.map((v,i)=>v-Math.abs(side)*.07*(i?1:.5)),spread:p.spread.map((v,i)=>Math.max(.025,v+(i?1:-1)*side*.09)),ankle:p.ankle.slice(),chestPitch:p.chest,chestTwist:side*.12,chestRoll:-side*.13,headPitch:p.head-pitch*.12,headRoll:-side*.22,headYaw:side*.18,bodyPitch:mix(state.pitch,p.bodyPitch,.28),bodyRoll:state.bank,hoverBob:(1-w)*flutter*.65,launchStretch:mode==='launch'?settle:.0};
}
// Contextual civilian gestures. Keyframed pose weights are sampled independently
// of the story state and never cause an interaction to succeed.
const gesture=(duration,keys)=>({duration,keys});
export const contextualClips={
 inspect:gesture(2.3,[[0,0,0,0,0,0,0,0],[.22,.16,.15,-.26,-.62,.35,.04,.04],[.55,.23,.24,-.37,-.95,.45,.08,.10],[.82,.16,.10,-.22,-.52,.25,.04,.04],[1,0,0,0,0,0,0,0]]),
 converse:gesture(3.4,[[0,0,0,0,0,0,0,0],[.18,.025,.07,-.06,-.44,.50,-.07,.02],[.42,-.025,-.04,-.16,-.65,.48,.07,.01],[.69,.025,.055,-.05,-.32,.28,-.04,.01],[1,0,0,0,0,0,0,0]]),
 listen:gesture(2.8,[[0,0,0,0,0,0,0,0],[.25,.025,-.03,-.025,-.09,.10,.18,.025],[.54,.04,.085,-.06,-.12,.12,.14,.04],[.76,.015,-.055,-.03,-.06,.07,.05,.00],[1,0,0,0,0,0,0,0]]),
 telephone:gesture(3.7,[[0,0,0,0,0,0,0,0],[.14,.05,.05,-.15,-.88,.85,.08,.04],[.32,.035,-.055,-.12,-1.55,1.18,.12,.06],[.67,.07,.075,-.10,-1.53,1.22,.04,.04],[.88,.03,.025,-.06,-.82,.70,.06,.02],[1,0,0,0,0,0,0,0]]),
 discover:gesture(2.5,[[0,0,0,0,0,0,0,0],[.22,.14,.20,-.34,-.30,.34,.06,.07],[.50,.20,.26,-.62,-.55,.50,-.05,.11],[.76,.09,.12,-.26,-.20,.25,.03,.03],[1,0,0,0,0,0,0,0]])
};
export function createContextPresentation(){return {name:'',age:0,weight:0,values:[0,0,0,0,0,0,0]};}
export function startContext(state,name){if(!contextualClips[name])return;state.name=name;state.age=0;}
export function stepContext(state,dt,enabled=true){dt=clamp(dt,0,.06);const c=contextualClips[state.name];let target=[0,0,0,0,0,0,0];if(c&&enabled){state.age+=dt;const t=clamp(state.age/c.duration);let i=1;while(i<c.keys.length-1&&t>c.keys[i][0])i++;const a=c.keys[i-1],b=c.keys[i],v=clamp((t-a[0])/(b[0]-a[0])),u=v*v*(3-2*v);target=a.slice(1).map((q,j)=>mix(q,b[j+1],u));if(t>=1)state.name='';}else if(!enabled){state.name='';}
 state.values=state.values.map((v,i)=>damp(v,target[i],15,dt));const [lean,nod,left,right,elbow,look,dip]=state.values;return {name:state.name,lean,nod,left,right,elbow,look,dip};
}
