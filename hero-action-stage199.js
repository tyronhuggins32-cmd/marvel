// Original read-only action presentation adapter for Fantastic Four: Legacy.
// Inspired by the modular animation/state separation in
// https://github.com/georgehuan1994/Unreal-Melee-Combat-System and the
// controller-aware display/settings concepts in https://github.com/SightlessDog/Fighting.
// This module has no authority over input, hit detection, damage, actual
// action windows, collision, AI, moves, stamina, or world simulation.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
const finite=n=>Number.isFinite(n)?n:0;
const roles=Object.freeze({
 ben:{accent:'#ffc475',ready:'The Thing'},torch:{accent:'#ffb45d',ready:'Human Torch'},reed:{accent:'#a9dcff',ready:'Mr. Fantastic'},sue:{accent:'#e6cffa',ready:'Invisible Woman'}
});
const phaseNames={locomotion:'Playing',anticipation:'Preparing pose','comic-panel':'Comic frame','follow-through':'Finishing pose',recovery:'Settling',gather:'Gather',bloom:'Flourish',extension:'Extended pose',settle:'Settling'};
const nice=s=>String(s||'').replace(/[\u0000-\u001f]/g,'').slice(0,75);
export function createActionStage(){
 return {role:'',state:'ready',phase:'ready',label:'',key:'',age:0,serial:0,queue:0,flash:0,visibility:0,healthTrail:100,guardTrail:100,lastHP:100,lastGuard:100,events:[]};
}
function resolve(snapshot){
 if(snapshot.switching)return {state:'transition',phase:'Hero transition',label:roles[snapshot.role]?.ready||'Hero'};
 if(snapshot.guard)return {state:'guard',phase:'Holding',label:snapshot.guardLabel||'Defensive stance'};
 if(snapshot.takeoff&&snapshot.takeoff!=='idle')return {state:'travel',phase:snapshot.takeoff,label:'Takeoff'};
 if(snapshot.cast&&snapshot.castPhase!=='idle')return {state:'cast',phase:snapshot.castPhase,label:snapshot.cast};
 if(snapshot.carry)return {state:'interaction',phase:'Handling',label:'Carry'};
 if(snapshot.action)return {state:'action',phase:snapshot.actionPhase||'Performing',label:snapshot.action};
 if(snapshot.sceneAction)return {state:'interaction',phase:'Active',label:snapshot.sceneAction};
 if(snapshot.airborne)return {state:'travel',phase:'Airborne',label:'Air movement'};
 if(snapshot.moving)return {state:'travel',phase:'Moving',label:'Locomotion'};
 return {state:'ready',phase:'Ready',label:'Ready'};
}
export function stepActionStage(s,dt,snapshot={}){
 dt=clamp(finite(dt),0,.08);
 if(snapshot.suspended){s.visibility=0;s.flash=0;s.events=[];return viewActionStage(s);}
 const role=roles[snapshot.role]?snapshot.role:'ben',heroChanged=role!==s.role,next=resolve(snapshot);
 const key=[role,next.state,next.label].join('|'),changed=s.key!==key;
 if(changed){s.events=[{type:'leave',role:s.role,state:s.state,label:s.label},{type:'enter',role,state:next.state,label:next.label}];s.key=key;s.role=role;s.state=next.state;s.age=0;s.serial++;s.label=nice(next.label);s.flash=next.state==='action'||next.state==='cast'||next.state==='transition'?.68:next.state==='guard'?.32:0;}
 else{s.events=[];s.age+=dt;}
 s.phase=nice(phaseNames[next.phase]||next.phase);s.queue=clamp(Math.floor(finite(snapshot.queued)),0,3);s.flash=Math.max(0,s.flash-dt*3.7);
 // Transient UI acknowledgement observes inputs already queued by the game;
 // it does not accept, schedule, expire, or replay input itself.
 const show=(s.state!=='ready'&&s.state!=='travel')||s.queue>0||(s.state==='ready'&&s.age<.60&&s.serial>2);
 s.visibility=mix(s.visibility,show?1:0,1-Math.exp(-dt*(show?18:5)));
 const hp=clamp(finite(snapshot.hp??100),0,100),guard=clamp(finite(snapshot.guardValue??100),0,100);
 if(heroChanged||hp>s.healthTrail)s.healthTrail=hp;
 if(heroChanged||guard>s.guardTrail)s.guardTrail=guard;
 // Delayed *display* only: actual existing meter values are not changed.
 s.healthTrail=Math.max(hp,mix(s.healthTrail,hp,1-Math.exp(-dt*3.4)));
 s.guardTrail=Math.max(guard,mix(s.guardTrail,guard,1-Math.exp(-dt*4.0)));
 s.lastHP=hp;s.lastGuard=guard;
 return viewActionStage(s);
}
export function viewActionStage(s){return {role:s.role,state:s.state,phase:s.phase,label:s.label,serial:s.serial,queue:s.queue,visibility:s.visibility,flash:s.flash,healthTrail:s.healthTrail,guardTrail:s.guardTrail,accent:roles[s.role]?.accent||roles.ben.accent,events:s.events.slice()};}

// Snapshot and mix only the visible rig's Euler pose across presentation
// state boundaries. No timeline event, state trigger, or gameplay effect.
export function createMontageBridge(){return {key:null,previous:null,from:null,age:0,duration:0,mix:1};}
function angularMix(a,b,t){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;}
export function stepMontageBridge(s,dt,values,key,{enabled=true,release=false,reduced=false}={}){
 if(!Array.isArray(values)||!values.every(Number.isFinite)){s.key=null;s.previous=null;s.from=null;s.mix=1;return values;}
 dt=clamp(finite(dt),0,.08);
 if(!enabled||reduced||!s.previous||s.previous.length!==values.length){s.key=key;s.previous=values.slice();s.from=null;s.age=0;s.mix=1;return values.slice();}
 if(key!==s.key){
  s.key=key;s.from=s.previous.slice();s.age=0;
  // Blend duration controls render crossfades only; it never changes the
  // existing input availability or the duration of any simulated action.
  s.duration=release?.16:.085;
 }
 let out=values.slice();
 if(s.from){s.age+=dt;s.mix=ease(s.age/s.duration);out=values.map((v,i)=>angularMix(s.from[i],v,s.mix));if(s.mix>=1)s.from=null;}
 else s.mix=1;
 s.previous=out.slice();return out;
}
export function bridgeRig(s,dt,joints,key,options={}){
 const nodes=joints.filter(Boolean);
 if(!nodes.length)return;
 const values=nodes.flatMap(n=>[n.rotation.x,n.rotation.y,n.rotation.z]);
 const changed=key!==s.key,quats=nodes.every(n=>n.quaternion?.clone);
 if(!quats){const out=stepMontageBridge(s,dt,values,key,options);for(let i=0;i<nodes.length;i++){nodes[i].rotation.x=out[i*3];nodes[i].rotation.y=out[i*3+1];nodes[i].rotation.z=out[i*3+2];}return;}
 if(!s.display228||s.display228.length!==nodes.length){
  s.display228=nodes.map(n=>n.quaternion.clone());s.target228=nodes.map(n=>n.quaternion.clone());s.from228=nodes.map(n=>n.quaternion.clone());
 }
 nodes.forEach((n,i)=>s.target228[i].copy(n.quaternion));
 if(changed)s.from228.forEach((q,i)=>q.copy(s.display228[i]));
 // Keep the original transition controller and its existing display timing.
 // Mix orientations as full quaternions, instead of mixing Euler components
 // independently. This reduces visible multi-axis flips between poses.
 stepMontageBridge(s,dt,values,key,options);
 nodes.forEach((n,i)=>{if(s.mix<1&&options.enabled!==false&&!options.reduced)n.quaternion.copy(s.from228[i]).slerp(s.target228[i],s.mix).normalize();else n.quaternion.copy(s.target228[i]);s.display228[i].copy(n.quaternion);});
}
export function createActionHUD(doc){
 const parent=doc.getElementById('statusPanel'),root=doc.createElement('div');
 root.id='actionStage199';root.hidden=true;root.setAttribute('aria-hidden','true');
 root.innerHTML='<div class="actionTag"><span class="actionMark">◆</span><b id="actionLabel199"></b><span id="actionPhase199"></span></div><div class="actionInput199" hidden><span>INPUT REGISTERED</span><span id="actionPips199"></span></div>';
 parent.append(root);
 const title=root.querySelector('#actionLabel199'),phase=root.querySelector('#actionPhase199'),queue=root.querySelector('.actionInput199'),pips=root.querySelector('#actionPips199');
 const rim=doc.createElement('div');rim.id='actionRim199';rim.setAttribute('aria-hidden','true');doc.body.append(rim);
 const addTrail=id=>{const meter=doc.getElementById(id)?.parentElement;if(!meter)return null;const e=doc.createElement('span');e.className='actionMeterTrail199';meter.insertBefore(e,meter.firstChild);return e;};
 const hpTrail=addTrail('hpFill'),guardTrail=addTrail('guardFill');
 let old='',wasVisible=false;
 return {root,update(view,{reduced=false,menu=false}={}){
  const visible=!menu&&view.visibility>.035;
  root.hidden=!visible;doc.body.dataset.actionRibbon=visible?'true':'false';root.style.opacity=String(view.visibility);root.style.setProperty('--action-color',view.accent);rim.style.setProperty('--action-color',view.accent);
  if(visible){const k=[view.label,view.phase,view.queue].join('|');if(k!==old||!wasVisible){old=k;title.textContent=view.label;phase.textContent=view.phase;queue.hidden=!view.queue;pips.textContent='◆'.repeat(view.queue);const bottom=Math.ceil(root.getBoundingClientRect().bottom)+7;doc.body.style.setProperty('--action-mission-top',bottom+'px');}}wasVisible=visible;
  if(hpTrail)hpTrail.style.width=view.healthTrail.toFixed(1)+'%';if(guardTrail)guardTrail.style.width=view.guardTrail.toFixed(1)+'%';
  rim.style.opacity=menu||reduced?'0':String(view.flash*.27);
 }};
}
