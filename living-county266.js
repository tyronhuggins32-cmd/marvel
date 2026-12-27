// A bounded, optional community vignette director for free roam. Incidents
// are reported as comic captions, not simulated criminal techniques. Police
// resolve them without violence; neither citizens nor players take damage.
import {steerBody} from './movement-physics.js?v=156';
import {createPerformance,poseCivilian} from './motion-quality.js?v=250';
import {CRIMINAL_INCIDENTS269} from './county-crime-incidents269.js?v=269';
import {MUTANT_INCIDENTS269,createMutantIncidentActor269,stepMutantIncidentActor269,disposeMutantIncidentActor269} from './county-mutant-incidents269.js?v=269';
import {ACTIVITY269,newSupport269,stepSupport269,makeSupportPoints269} from './county-incident-support269.js?v=269';
import {createIncidentArt269} from './county-incident-art269.js?v=269';
export const INCIDENTS269=Object.freeze(CRIMINAL_INCIDENTS269.flatMap((crime,i)=>[crime,MUTANT_INCIDENTS269[(i%6)*5+Math.floor(i/6)]]));

export const INCIDENTS266=Object.freeze([
 {title:'Missing parcel',reported:'A resident reports a missing parcel.',resolved:'Parcel returned · police escort',model:12},
 {title:'Public disturbance',reported:'Residents have asked for help at the square.',resolved:'Disturbance resolved · police escort',model:13},
 {title:'Property complaint',reported:'An officer has received a property complaint.',resolved:'Complaint resolved · custody recorded',model:14}
]);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function newCivicState266(){return {phase:'waiting',age:0,waiting:0,index:0,completed:0,seen:[],serial:0,reported:0,witnessAge:0};}
export function stepCivicState266(s,dt,{enabled=true,site=false,officerPresent=false,escortDone=false,witnessRequired=false,witnessReady=false,incidentCount=INCIDENTS266.length,conversationDuration=5.5,escortTimeout=22}={}){
 if(!enabled)return s;dt=clamp(dt,0,.1);s.age+=dt;
 const next=phase=>{s.phase=phase;s.age=0;s.witnessAge=0;s.serial++};
 if(s.phase==='waiting'){s.waiting+=dt;if(s.waiting>12&&site){s.waiting=0;next(witnessRequired?'observed':'reported');if(!witnessRequired)s.reported++;}}
 else if(s.phase==='observed'){s.witnessAge=witnessReady?s.witnessAge+dt:0;if(s.witnessAge>1.15){s.reported++;next('reported');}else if(s.age>8){s.waiting=0;next('waiting');}}
 else if(s.phase==='reported'&&s.age>4)next('response');
 else if(s.phase==='response'&&s.age>1&&officerPresent)next('conversation');
 else if(s.phase==='response'&&s.age>22){s.waiting=0;next('waiting');}
 else if(s.phase==='conversation'&&s.age>conversationDuration)next('escort');
 else if(s.phase==='escort'&&escortDone){s.completed++;if(!s.seen.includes(s.index))s.seen.push(s.index);next('custody');}
 else if(s.phase==='escort'&&s.age>escortTimeout){s.waiting=0;next('waiting');}
 else if(s.phase==='custody'&&s.age>5){s.index=(s.index+1)%incidentCount;next('waiting');}
 return s;
}
// Different poses for onlookers responding to the Torch's bright superhero
// aura. These are friendly, non-injury gestures, not burning or hurt states.
const pose=(name,duration,frames)=>({name,duration,frames});
export const AURA_GESTURES266=Object.freeze([
 pose('Shade eyes',2.8,[[0,0,0,0,0],[.30,-.4,-1.18,-.20,-1.25],[.70,-.54,-1.14,-.19,-1.19],[1,0,0,0,0]]),
 pose('Look up',2.2,[[0,0,0,0,0],[.25,-.65,-.12,-.12,-.08],[.64,-.53,-.15,-.06,-.12],[1,0,0,0,0]]),
 pose('Wave hello',2.7,[[0,0,0,0,0],[.23,-.3,-1.45,.65,-.9],[.45,-.32,-1.2,.92,-.56],[.62,-.25,-1.42,.65,-.94],[.79,-.18,-1.17,.85,-.62],[1,0,0,0,0]]),
 pose('Point skyward',2.4,[[0,0,0,0,0],[.22,-.44,-1.22,.25,-.20],[.59,-.54,-1.62,.15,-.12],[1,0,0,0,0]]),
 pose('Nod acknowledgment',2,[[0,0,0,0,0],[.20,-.35,-.18,.03,-.20],[.48,.15,-.26,.08,-.30],[.69,-.18,-.08,.04,-.1],[1,0,0,0,0]]),
 pose('Hands together',2.5,[[0,0,0,0,0],[.25,-.24,-.70,-.35,-.72],[.50,-.38,-.62,-.42,-.95],[.78,-.22,-.52,-.31,-.73],[1,0,0,0,0]]),
 pose('Glance aside',2.1,[[0,0,0,0,0],[.28,-.20,-.07,.02,-.12],[.60,-.12,-.20,.12,-.15],[1,0,0,0,0]]),
 pose('Friendly approval',2.3,[[0,0,0,0,0],[.27,-.18,-.73,.14,-1.1],[.60,-.21,-.81,.19,-1.04],[1,0,0,0,0]]),
 pose('Delighted surprise',2.6,[[0,0,0,0,0],[.17,-.34,-.58,.53,-.48],[.48,-.42,-.42,.42,-.75],[.78,-.21,-.23,.14,-.24],[1,0,0,0,0]]),
 pose('Acknowledge flyby',2.2,[[0,0,0,0,0],[.24,-.51,-.78,.30,-.65],[.58,-.36,-.48,.43,-.42],[.78,-.22,-.24,.2,-.2],[1,0,0,0,0]])
]);
export function sampleGesture266(index,t){
 const f=AURA_GESTURES266[index%AURA_GESTURES266.length].frames;t=clamp(t,0,1);let i=1;while(i<f.length-1&&f[i][0]<t)i++;const a=f[i-1],b=f[i],q=(t-a[0])/(b[0]-a[0]),e=q*q*(3-2*q);
 return a.slice(1).map((v,j)=>v+(b[j+1]-v)*e);
}
export function createAuraGestures266(T){
 const states=new WeakMap(),used=new Set();let count=0;
 function update(actor,dt,p,lit,index,speed){
  const rig=actor.rig,g=actor.g;if(!rig?.head||!rig?.arms?.length||!g.visible)return;
  let s=states.get(actor);if(!s){s={age:0,cooldown:0,active:false,index:index%10};states.set(actor,s);}
  const near=lit&&Math.hypot(p.x-g.position.x,p.z-g.position.z)<8&&p.y<11;
  s.cooldown=Math.max(0,s.cooldown-dt);
  if(near&&!s.active&&!s.cooldown){s.active=true;s.age=0;s.index=count++%10;used.add(s.index);}
  if(!s.active)return;
  const clip=AURA_GESTURES266[s.index];s.age+=dt;const t=s.age/clip.duration;
  if(t>=1){s.active=false;s.cooldown=5+index%4;return;}
  let [pitch,arm,spread,elbow]=sampleGesture266(s.index,t);
  const weight=clamp(Math.min(t*9,(1-t)*6),0,1)*(speed>.7?.68:1);
  const head=rig.head,a=rig.arms[1],other=rig.arms[0],mix=(o,k,target,w=weight)=>{if(o)o.rotation[k]=T.MathUtils.lerp(o.rotation[k],target,w)};
  mix(head,'x',pitch);const yaw=Math.atan2(p.x-g.position.x,p.z-g.position.z)-g.rotation.y;
  mix(head,'y',clamp(Math.atan2(Math.sin(yaw),Math.cos(yaw)),-.65,.65),weight*.75);
  mix(a.arm,'x',arm);mix(a.arm,'z',spread);mix(a.elbow,'x',elbow);
  if(s.index===5||s.index===8){mix(other.arm,'x',arm*.85);mix(other.arm,'z',-spread);mix(other.elbow,'x',elbow*.9);}
 }
 return {update,metrics:()=>({count,used:[...used],library:AURA_GESTURES266.length})};
}
// A compact illustrated precinct holding alcove. This is an architectural
// display, not a model of restraint hardware or real custody procedures.
export function createHoldingAlcove266(T,scene){
 const root=new T.Group();root.name='Precinct holding alcove';root.position.set(-12.55,0,10.15);scene.add(root);
 const steel=new T.MeshStandardMaterial({color:0x51606b,roughness:.72}),wood=new T.MeshStandardMaterial({color:0x84624e,roughness:.83}),cream=new T.MeshStandardMaterial({color:0xb6b5a7,roughness:.84});
 const mesh=(w,h,d,x,y,z,mat)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);root.add(m);return m;};
 mesh(1.65,.13,1.65,0,.12,0,cream);mesh(1.65,.10,1.65,0,2.40,0,steel);
 for(const x of [-.80,.80])for(const z of [-.80,.80])mesh(.065,2.3,.065,x,1.28,z,steel);
 for(const z of [-.80,.80]){for(let k=1;k<5;k++)mesh(.045,2.22,.045,-.80+k*.32,1.28,z,steel);mesh(1.65,.075,.055,0,1.38,z,steel);}
 for(const x of [-.80,.80]){for(let k=1;k<5;k++)mesh(.045,2.22,.045,x,1.28,-.80+k*.32,steel);mesh(.055,.075,1.65,x,1.38,0,steel);}
 mesh(1.27,.12,.33,0,.54,.50,wood);for(const x of [-.52,.52])mesh(.08,.43,.20,x,.30,.50,steel);
 // Station signage rendered inside the scene to keep the visual language
 // consistent with the period comic-set architecture.
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;const c=canvas.getContext('2d');c.fillStyle='#2c3742';c.fillRect(0,0,256,64);c.fillStyle='#f3dfac';c.font='bold 24px serif';c.textAlign='center';c.fillText('HOLDING',128,41);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const sign=new T.Mesh(new T.PlaneGeometry(1.35,.34),new T.MeshBasicMaterial({map:tex}));sign.position.set(0,2.1,-.842);sign.rotation.y=Math.PI;root.add(sign);
 return {root,anchor:{x:root.position.x,z:root.position.z},record:{x:root.position.x,z:root.position.z,w:1.65,d:1.65,h:2.45,mesh:root,fixed:true,damage:0}};
}
export const TEAM268=Object.freeze(['Reed','Sue','Johnny','Ben']);
// Actual instantiated citizens may report an event; the world supplies the roster.
// LOS uses the same bounded virtual-world clearance predicate as pedestrian physics.
export function chooseWitness268(people,site,clear){
 return people.filter(n=>n?.g?.visible&&n.rig?.head&&n.g.position.y<2).map(n=>({n,d:length(n.g.position,site)})).filter(({n,d})=>{
  if(d<1||d>10)return false;const a=n.g.position;
  for(let t=.15;t<.95;t+=.15)if(!clear(a.x+(site.x-a.x)*t,a.z+(site.z-a.z)*t))return false;
  return true;
 }).sort((a,b)=>a.d-b.d)[0]?.n??null;
}
export function createCivicDirector266(T,scene,{model,officerModel,clear,heightAt=()=>0,holdingRoom=null,witnesses=null,incidents=INCIDENTS266,storage=null,document:doc=globalThis.document}){
 const s=newCivicState266(),root=new T.Group();root.name='King County community events';scene.add(root);root.visible=false;
 const expanded=incidents===INCIDENTS269||incidents.some(q=>q.id);
 const saveKey='ff.county.incidents269';
 let journal=[],assistanceCount=0;
 if(expanded&&storage)try{const saved=JSON.parse(storage.getItem(saveKey)||'{}');if(Number.isInteger(saved.next)&&saved.next>=0&&saved.next<incidents.length)s.index=saved.next;if(Number.isInteger(saved.completed)&&saved.completed>=0)s.completed=Math.min(100000,saved.completed);if(Array.isArray(saved.journal))journal=saved.journal.filter(x=>typeof x.id==='string'&&incidents.some(q=>q.id===x.id)).slice(-60);assistanceCount=Math.max(0,Math.min(s.completed,Number(saved.assisted)||0));s.seen=journal.map(x=>incidents.findIndex(q=>q.id===x.id)).filter(x=>x>=0);}catch{}
 const entry=()=>incidents[s.index];
 let subject=null,officer=null,held=null,site=null,lastPhase='waiting',lastNews='',paused=false,witness=null,relay=null,relayCount=0,art=null,support=null;
 const hud=doc.createElement('aside');hud.id='civicDispatch266';hud.hidden=true;
 hud.innerHTML='<span>COUNTY DISPATCH</span><b></b><small></small><div class="incidentActivity269" hidden><strong></strong><em></em><div class="activityProgress269"><i></i></div><footer></footer></div><div class="reedRelay268" hidden><strong>4 · TEAM COMMS</strong><div class="dispatchRadar268" aria-hidden="true"><i></i><em>◆</em></div><p></p><footer>REED · SUE · JOHNNY · BEN</footer></div>';doc.body.appendChild(hud);
 const hudTitle=hud.querySelector('b'),hudText=hud.querySelector('small'),relayPanel=hud.querySelector('.reedRelay268'),relayText=hud.querySelector('.reedRelay268 p'),radarDot=hud.querySelector('.dispatchRadar268 em'),modeLabel=hud.querySelector('span'),activityPanel=hud.querySelector('.incidentActivity269'),activityTitle=hud.querySelector('.incidentActivity269 strong'),activityHint=hud.querySelector('.incidentActivity269 em'),activityFill=hud.querySelector('.incidentActivity269 i'),activityCount=hud.querySelector('.incidentActivity269 footer');
 const badge=new T.Group();root.add(badge);const ring=new T.Mesh(new T.TorusGeometry(.36,.028,6,24),new T.MeshBasicMaterial({color:0x73d9e0}));ring.rotation.x=-Math.PI/2;badge.add(ring);
 const diamond=new T.Mesh(new T.OctahedronGeometry(.14),new T.MeshBasicMaterial({color:0xf3dca0}));diamond.position.y=2.23;badge.add(diamond);badge.visible=false;
 const sites=[[-5.35,-24],[5.35,-14],[-5.35,-5],[5.35,6],[-5.35,14]];
 const open=(x,z)=>clear(x,z);
 function findSite(p){const prefs=entry().sites||[];return sites.map(([x,z],i)=>({x,z,i,dist:Math.hypot(p.x-x,p.z-z),preference:prefs.includes(i)?prefs.indexOf(i):5})).filter(q=>q.dist<25&&q.dist>3.5&&[-3,-1,0,1,3].every(d=>open(q.x,q.z+d))).sort((a,b)=>expanded?a.preference-b.preference||a.dist-b.dist:a.dist-b.dist).find(q=>!witnesses||chooseWitness268(witnesses(),q,open))||null;}
 function removeActors(){if(subject?.entry?.category==='mutant')disposeMutantIncidentActor269(subject);else subject?.g.removeFromParent();officer?.g.removeFromParent();subject=null;officer=null;art?.dispose();art=null;support=null;badge.visible=false;site=null;witness=null;relay=null;}
 function addActor(id,position,make){const g=new T.Group();root.add(g);g.position.set(position.x,heightAt(position.x,position.z),position.z);const rig=make(g,id),motion=createPerformance('Civilian',id);return {g,rig,motion};}
 function start(q){
  if(!q)return;
  const e=entry();site=q;witness=witnesses?chooseWitness268(witnesses(),q,open):null;
  if(e.category==='mutant'){subject=createMutantIncidentActor269(T,root,e,{x:site.x,y:heightAt(site.x,site.z),z:site.z});subject.radius=.67;subject.health=subject.maxHealth=[100,135,110,95,125,150][e.kind];subject.g.userData.vitals={health:subject.health,maxHealth:subject.maxHealth};}
  else subject=addActor(e.model,site,model);
  officer=addActor(2,{x:site.x,z:site.z-3},officerModel);officer.g.visible=false;
  badge.position.set(site.x,heightAt(site.x,site.z),site.z);badge.visible=!witnesses;ring.material.color.setHex(e.category==='mutant'?0x85d8a6:0x73d9e0);diamond.material.color.setHex(e.category==='mutant'?0xb6ffdc:0xf3dca0);
  if(expanded){const points=makeSupportPoints269(site,e,open);support=newSupport269(e,points);art=createIncidentArt269(T,root,e,points,heightAt);}
 }
 function walk(a,goal,dt,pace=1.15,stop=.32){
  if(!a)return false;const v=steerBody(a.g,dt,goal.x,goal.z,pace,stop,open,{acceleration:3.6,braking:6,turnRate:5.5});a.g.position.y=heightAt(a.g.position.x,a.g.position.z);poseCivilian(T,a.rig,a.motion,dt,v.speed);a.rig.updateArt?.(dt);return length(a.g.position,goal)<stop+.22;
 }
 function face(a,b,dt){const target=Math.atan2(b.g.position.x-a.g.position.x,b.g.position.z-a.g.position.z);const d=Math.atan2(Math.sin(target-a.g.rotation.y),Math.cos(target-a.g.rotation.y));a.g.rotation.y+=clamp(d,-dt*4,dt*4);}
 function civilScene(dt,e){
  if(!subject)return;const f=Math.sin(s.age*(e.pattern==='pace'?2.2:1.6));
  if(e.pattern==='pace'){const q={x:site.x,z:site.z+.27*Math.sin(s.age*.6)};walk(subject,q,dt,.42,.08);}
  else walk(subject,site,dt,0);
  if(!e.pattern)return;
  const rig=subject.rig;const arms=rig.arms;
  if(e.pattern==='explain'){arms[0].arm.rotation.x=-.30-.14*f;arms[0].elbow.rotation.x=-.56;}
  if(e.pattern==='look')rig.head.rotation.y=.42*f;
  if(e.pattern==='notice'){arms[1].arm.rotation.x=-.44;arms[1].elbow.rotation.x=-.76;}
  if(e.pattern==='settle')rig.head.rotation.x=.07*f;
 }
 function recordResolution(e){
   if(!expanded)return;
   const note={id:e.id,category:e.category,title:e.title,resolved:e.resolved,assisted:!!support?.assisted,site:site?{x:site.x,z:site.z}:null};journal=journal.filter(q=>q.id!==e.id);journal.push(note);journal=journal.slice(-60);
   if(support?.assisted)assistanceCount++;
   if(storage)try{storage.setItem(saveKey,JSON.stringify({next:(s.index+1)%incidents.length,completed:s.completed,assisted:assistanceCount,journal}));}catch{}
 }
 function update(dt,p,enabled,activeHero='Ben',viewOptions={}){
  root.visible=!!enabled;hud.hidden=!enabled;if(!enabled){if(!paused&&s.phase!=='waiting'){// resolved entries resume at the next scenario even after exiting free roam.
   if(s.phase==='custody')s.index=(s.index+1)%incidents.length;
   removeActors();s.phase='waiting';lastPhase='waiting';s.age=0;s.waiting=6;}paused=true;return;}
  paused=false;const e=entry(),isMutant=e.category==='mutant';const q=s.phase==='waiting'&&s.waiting>=11.9?findSite(p):null;let officerPresent=false,escortDone=false,witnessReady=false;
  if(held&&held.g.visible&&length(held.g.position,p)<18){poseCivilian(T,held.rig,held.motion,dt,0);held.rig.updateArt?.(dt);}
  if(subject){
   let mutantMotion=null;if(isMutant)mutantMotion=stepMutantIncidentActor269(subject,dt,{phase:s.phase,site,clear:open,heightAt,player:p});
   if(s.phase==='observed'){
    if(!isMutant)civilScene(dt,e);witnessReady=!!witness&&chooseWitness268([witness],subject.g.position,open)===witness;
    if(!witnessReady){s.witnessAge=0;witness=chooseWitness268(witnesses?.()??[],subject.g.position,open);witnessReady=!!witness;}
    if(witnessReady){const w=witness.rig;const angle=Math.atan2(subject.g.position.x-witness.g.position.x,subject.g.position.z-witness.g.position.z)-witness.g.rotation.y;w.head.rotation.y=clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-.85,.85);w.arms[1].arm.rotation.x=-.52;w.arms[1].elbow.rotation.x=-.8;}
   }
   if(s.phase==='reported'&&!isMutant)civilScene(dt,e);
   if(s.phase==='response'){
    officer.g.visible=true;officerPresent=walk(officer,{x:site.x,z:site.z-(isMutant?1.65:1.1)},dt);
    if(!isMutant){civilScene(dt,e);face(subject,officer,dt);}face(officer,subject,dt);
   }
   if(s.phase==='conversation'){
    walk(officer,officer.g.position,dt,0);face(officer,subject,dt);
    if(!isMutant){walk(subject,subject.g.position,dt,0);face(subject,officer,dt);}
    const f=Math.sin(s.age*2)*.16;officer.rig.arms[1].arm.rotation.x=-.38+f;officer.rig.arms[1].elbow.rotation.x=-.60;
   }
   if(s.phase==='escort'){
    const end={x:site.x,z:site.z-3};const a=walk(officer,end,dt,1.1,.2),b=isMutant?!!mutantMotion?.done:walk(subject,{x:site.x,z:site.z-2},dt,.98,.2);escortDone=a&&b;
   }
   if(s.phase==='custody'){if(!isMutant)subject.g.visible=false;if(officer)officer.g.visible=false;badge.visible=false;}
   badge.position.x=subject.g.position.x;badge.position.z=subject.g.position.z;badge.position.y=heightAt(badge.position.x,badge.position.z);diamond.rotation.y+=dt*1.5;diamond.position.y=(isMutant?2.9:2.22)+Math.sin(s.age*2)*.09;
   if(support){let view=null;if(viewOptions.camera){view=new T.Vector3();viewOptions.camera.getWorldDirection(view);}stepSupport269(support,dt,{player:p,subject:subject.g.position,officer:officer?.g.position,witness:witness?.g.position,view,speed:viewOptions.speed??0,role:activeHero,phase:s.phase});art?.update(support,s.phase);}
  }
  stepCivicState266(s,dt,{site:!!q,officerPresent,escortDone,witnessRequired:!!witnesses,witnessReady,incidentCount:incidents.length,conversationDuration:expanded?Math.max(3.5,(e.seconds??e.duration??6.5)-(support?.assisted?2:0)):5.5,escortTimeout:isMutant?Math.max(22,(e.duration??8)+10):22});
  if(lastPhase!==s.phase){lastPhase=s.phase;if(s.phase==='observed'||(s.phase==='reported'&&!witnesses))start(q);
   if(s.phase==='reported'){badge.visible=true;lastNews='Witness report received by police';}
   if(s.phase==='response'&&site){relay={id:++relayCount,x:site.x,z:site.z,title:e.title,witness:witness?.name??'County pedestrian',recipients:[...TEAM268],...(expanded?{category:e.category,scenario:e.id}: {})};}
   if(s.phase==='custody'){relay=null;recordResolution(e);if(art)art.group.visible=false;}
   if(s.phase==='custody'&&holdingRoom&&subject&&!isMutant){
    held?.g.removeFromParent();held=subject;subject=null;held.g.position.set(holdingRoom.anchor.x,.19,holdingRoom.anchor.z);held.g.rotation.y=Math.PI;held.g.visible=true;officer?.g.removeFromParent();officer=null;badge.visible=false;
   }
   if(s.phase==='waiting')removeActors();lastNews=s.phase==='custody'?e.resolved:s.phase==='reported'?'Witness report received by police':s.phase==='response'?'Reed relayed incident to all four heroes':'';
  }
  const current=entry(),near=site&&length(site,p)<24;hud.hidden=!(near||relay||s.phase==='custody');if(hudTitle.textContent!==current.title)hudTitle.textContent=current.title;
  if(modeLabel)modeLabel.textContent='COUNTY DISPATCH'+(expanded?' · '+(current.category==='mutant'?'MUTATION':'CRIME'):'');
  const line=({waiting:'On patrol',observed:'A witness notices the incident',reported:'Witness → police · '+(current.report||'report received'),response:'Police responding · Reed notified',conversation:current.category==='mutant'?'Team assessing transformed resident':'Officer speaking with resident',escort:current.category==='mutant'?'Guiding resident to assistance':'Peaceful police escort',custody:current.resolved})[s.phase]+' · '+s.completed+' resolved';if(hudText.textContent!==line)hudText.textContent=line;
  if(activityPanel){activityPanel.hidden=!support||!['response','conversation','escort','custody'].includes(s.phase);if(support){if(activityTitle)activityTitle.textContent=support.assisted?'ASSISTANCE COMPLETE':'OPTIONAL HERO ASSIST';if(activityHint)activityHint.textContent=support.assisted?'Reed has logged your support.':ACTIVITY269[support.activity]||'';if(activityFill?.style)activityFill.style.width=(support.progress*100).toFixed(0)+'%';if(activityCount)activityCount.textContent='Casebook '+journal.length+'/'+incidents.length+' · '+assistanceCount+' assisted';}}
  if(relayPanel){relayPanel.hidden=!relay;if(relay){const dx=relay.x-p.x,dz=relay.z-p.z,dist=Math.hypot(dx,dz),range=Math.max(18,dist),bearing=Math.atan2(dx,-dz),cardinal=['N','NE','E','SE','S','SW','W','NW'][((Math.round(bearing/(Math.PI/4))%8)+8)%8];if(relayText)relayText.textContent='Reed: Location sent. '+activeHero+' · '+Math.round(dist)+' m '+cardinal+' · '+relay.x.toFixed(1)+', '+relay.z.toFixed(1);if(radarDot?.style){radarDot.style.left=(50+38*dx/range)+'%';radarDot.style.top=(50+38*dz/range)+'%';}}}
 }
 return {update,mutationActive269:()=>!!subject&&entry().category==='mutant'&&s.phase!=='waiting',actors268:()=>[subject,officer,held].filter(Boolean),journal269:()=>journal.map(x=>({...x})),metrics:()=>({...s,seen:[...s.seen],site,subject:subject?.g.position.toArray()??null,subjectModel:subject?.rig.index??null,holdingModel:held?.rig.index??null,holding:held?.g.position.toArray()??null,officer:officer?.g.position.toArray()??null,visible:root.visible,news:lastNews,witness:witness?.name??(witness?'County pedestrian':null),relay:relay?{...relay,recipients:[...relay.recipients]}:null,relayCount,category:entry().category||'criminal',scenario:entry().id??null,catalogSize:incidents.length,categoryCounts:{criminal:journal.filter(x=>x.category==='criminal').length,mutant:journal.filter(x=>x.category==='mutant').length},assistanceCount,support:support?{...support,points:support.points.map(x=>({...x}))}:null,subjectHealth:subject?.health??null}),root};
}
