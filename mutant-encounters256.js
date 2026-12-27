// Occasional fictional creature observations in free roam. No entries in
// the mission enemy roster, damage, pursuit or attack logic. Travel-time
// chance, one visible actor, bounded ambient motion, and a field notebook.
import {ANNUAL17_SIGHTINGS256,createAnnualSighting256} from './annual-enemies.js?v=270';
export const MUTANT_NOTE_KEY256='ff.county.mutationNotes256';
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const safeRand=r=>clamp(Number(r())||0,0,.999999);
export function createSightingClock256(random=Math.random){
 return {active:false,elapsed:0,distance:0,delay:16+safeRand(random)*10,misses:0,last:null,rolls:0};
}
export function tickSightingClock256(c,dt,p,{enabled=true,random=Math.random}={}){
 dt=clamp(Number(dt)||0,0,.15);
 if(!enabled){c.active=false;c.last=null;return false;}
 if(!c.active){c.active=true;c.last={x:p.x,z:p.z};}
 const distance=c.last?Math.hypot(p.x-c.last.x,p.z-c.last.z):0;
 // Do not count teleports or opening a menu as exploration.
 c.distance+=Math.min(distance,5);c.last={x:p.x,z:p.z};c.elapsed+=dt;
 if(c.elapsed<c.delay||c.distance<14)return false;
 c.elapsed=0;c.distance=0;c.delay=22+safeRand(random)*15;c.rolls++;
 const hit=c.misses>=2||safeRand(random)<.42;c.misses=hit?0:c.misses+1;return hit;
}
function readNotes(store){
 try{return new Set(JSON.parse(store?.getItem(MUTANT_NOTE_KEY256)||'[]').filter(id=>ANNUAL17_SIGHTINGS256.some(q=>q.id===id)));}catch{return new Set();}
}
function disposeActor(o){
 const geos=new Set(),mats=new Set();o.traverse(q=>{if(q.geometry)geos.add(q.geometry);for(const m of Array.isArray(q.material)?q.material:[q.material])if(m)mats.add(m);});for(const g of geos)g.dispose();for(const m of mats)m.dispose();o.removeFromParent();
}
export function createCountyMutantEncounters256(T,scene,{canPlace=()=>true,groundAt=()=>0,random=Math.random,store=globalThis.localStorage}={}){
 const group=new T.Group();group.name='King County · strange resident sightings';scene.add(group);
 const clock=createSightingClock256(random),seen=readNotes(store);
 let actor=null,lastKind=-1,spawns=0,enabled=false,lingering=0;
 function remove(){if(actor){actor.rig.skeleton?.dispose();disposeActor(actor.g);actor=null;}lingering=0;}
 function reset(){remove();clock.active=false;clock.elapsed=0;clock.distance=0;clock.last=null;clock.delay=16+safeRand(random)*10;clock.misses=0;enabled=false;}
 function choosePoint(p){
  // Ordinary virtual clearings. Bounded sampling uses the same scene
  // collision availability, not any path or NPC-following algorithm.
  for(let i=0;i<18;i++){
   const a=safeRand(random)*Math.PI*2,r=20+safeRand(random)*13,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;
   if(canPlace(x,z,1.65))return {x,z};
  }
  return null;
 }
 function spawn(p,kind=null,point=null){
  if(actor)return false;
  const site=point||choosePoint(p);if(!site||!canPlace(site.x,site.z,1.65))return false;
  if(kind===null){const options=ANNUAL17_SIGHTINGS256.map((_,i)=>i).filter(i=>i!==lastKind);kind=options[Math.floor(safeRand(random)*options.length)];}
  const q=createAnnualSighting256(T,kind);q.g.position.set(site.x,groundAt(site.x,site.z),site.z);q.g.rotation.y=safeRand(random)*Math.PI*2;group.add(q.g);
  actor={...q,age:0,phase:safeRand(random)*Math.PI*2,anchor:{x:site.x,z:site.z},vx:0,vz:0,logged:false,near:false};
  lastKind=q.kind;spawns++;lingering=0;return true;
 }
 function animate(a,dt){
  const q=a.rig,t=a.age,kind=a.kind;
  const wishX=a.anchor.x+Math.sin(t*.16+a.phase)*1.5,wishZ=a.anchor.z+Math.cos(t*.12+a.phase)*1.2;
  const dx=wishX-a.g.position.x,dz=wishZ-a.g.position.z,len=Math.hypot(dx,dz),speed=Math.min(kind===1||kind===5?.28:.48,len*.72);
  const k=1-Math.exp(-dt*4);a.vx+=(len>.02?dx/len*speed-a.vx:-a.vx)*k;a.vz+=(len>.02?dz/len*speed-a.vz:-a.vz)*k;
  const x=a.g.position.x+a.vx*dt,z=a.g.position.z+a.vz*dt;
  if(canPlace(x,z,1.35)){a.g.position.set(x,groundAt(x,z),z);}else{a.vx*=Math.exp(-dt*8);a.vz*=Math.exp(-dt*8);}
  const pace=Math.hypot(a.vx,a.vz),w=clamp(pace/.5),damp=(o,key,v)=>{o.rotation[key]+=(v-o.rotation[key])*(1-Math.exp(-dt*7));};
  if(pace>.06){const want=Math.atan2(a.vx,a.vz),delta=Math.atan2(Math.sin(want-a.g.rotation.y),Math.cos(want-a.g.rotation.y));a.g.rotation.y+=delta*(1-Math.exp(-dt*2.5));}
  q.clock+=dt;q.skeletal?.update(dt,q.clock);const breath=Math.sin(q.clock*1.4+a.phase),gait=q.clock*3.4;
  const hunch=[.055,.20,.13,.02,.10,.15][kind];
  damp(q.body,'x',hunch+.025*breath);damp(q.body,'z',.024*Math.sin(gait)*w);q.body.position.y=kind===3?.025+.025*Math.sin(t*2):.013*breath + .012*Math.abs(Math.sin(gait))*w;
  damp(q.head,'x',-.055*breath);damp(q.head,'y',.13*Math.sin(t*.43+a.phase));damp(q.head,'z',.035*Math.sin(t*.74));
  for(let i=0;i<2;i++){
   const side=i?1:-1,s=Math.sin(gait+i*Math.PI);
   damp(q.arms[i],'x',.08+.15*s*w-(kind===1?.18:.05));damp(q.arms[i],'z',side*(.14+.018*breath));
   damp(q.forearms[i],'x',-.30-.065*breath-(kind===1?.12:0));
   damp(q.legs[i],'x',-.12*s*w);damp(q.knees[i],'x',.12*Math.max(0,s*w));
  }
  if(q.tail)damp(q.tail,'y',.17*Math.sin(t*1.48+a.phase));
  q.wings?.forEach((o,i)=>{const s=i?1:-1;damp(o,'y',s*(.68+.14*Math.sin(t*1.25)));damp(o,'z',-s*(.29+.065*breath));});
  if(kind===1&&q.features[0])q.features[0].scale.setScalar(.98+.025*breath);
 }
 function update(dt,p,{active=false,look=null}={}){
  dt=clamp(Number(dt)||0,0,.15);
  if(!active){if(enabled)reset();return state(p);}
  enabled=true;
  if(!actor&&tickSightingClock256(clock,dt,p,{enabled:p.y<12,random}))spawn(p);
  if(actor){
   actor.age+=dt;animate(actor,dt);const d=Math.hypot(p.x-actor.g.position.x,p.z-actor.g.position.z);
   let facing=true;if(look&&d>.1){const lx=actor.g.position.x-p.x,lz=actor.g.position.z-p.z,flat=Math.hypot(look.x,look.z);if(flat>.1)facing=(look.x*lx+look.z*lz)/(d*flat)>.28;}
   actor.near=d<40&&p.y<15;
   if(!actor.logged&&d<11&&p.y<5&&facing){
    actor.logged=true;seen.add(actor.profile.id);try{store?.setItem(MUTANT_NOTE_KEY256,JSON.stringify([...seen]));}catch{}
   }
   // Scene lifetime only. Keep a sighting around while observed, and
   // remove it after leaving the immediate district; no object pile-up.
   lingering=d>58?lingering+dt:0;
   if((lingering>6&&actor.age>12)||(actor.age>125&&d>35)){remove();clock.active=false;clock.elapsed=0;clock.distance=0;clock.delay=25+safeRand(random)*15;}
  }
  return state(p);
 }
 function state(p){
  const d=actor&&p?Math.hypot(p.x-actor.g.position.x,p.z-actor.g.position.z):null;
  return {spawned:spawns,rolls:clock.rolls,seen:[...seen],active:!!actor,kind:actor?.profile.id||null,name:actor?.profile.name||null,pages:actor?.profile.pages||null,position:actor?.g.position.toArray()||null,distance:d,logged:!!actor?.logged,near:!!actor?.near};
 }
 function journal(){return ANNUAL17_SIGHTINGS256.filter(q=>seen.has(q.id)).map(q=>({id:'mutant:'+q.id,type:'mutant',title:q.name+' · sighting',description:q.note+' Annual #17 pp. '+q.pages+'.'}))}
 return {group,update,reset,state,journal,forceForQA:(p,kind,point)=>{remove();return spawn(p,kind,point);},get actor(){return actor;}};
}
