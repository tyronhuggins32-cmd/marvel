// Comic-game feedback and score presentation. This module has no authority
// over player/enemy health, attacks, movement, collisions or mission outcomes.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export const HERO_PALETTES=Object.freeze({
 ben:{name:'THE THING',main:0xffc46a,accent:0xe67e32,ink:0x72391b,word:'KRAK!'},
 torch:{name:'HUMAN TORCH',main:0xffdf72,accent:0xff5435,ink:0x8d2419,word:'FWOOSH!'},
 reed:{name:'MR. FANTASTIC',main:0xace5ff,accent:0x5998e2,ink:0x214b83,word:'STRETCH!'},
 sue:{name:'INVISIBLE WOMAN',main:0xe4d5ff,accent:0xb6a1f8,ink:0x594583,word:'SHIMMER!'}
});
export function createFlowState(best=0){return {chain:0,score:0,best:Math.max(0,Number(best)||0),remaining:0,rank:'READY',energy:0,flash:0,last:'',lastHero:'ben',variety:new Set(),encounters:0,eventId:0,active:false}}
// Queue the game's existing guard input across animation recovery. No new
// guard, health or enemy rules; this is input delivery only.
export function createGuardBuffer(){return {pending:0,carry:0,held:false}}
export function stepGuardBuffer(buffer,dt,held,eligible){
 dt=clamp(Number(dt)||0,0,.08);buffer.pending=Math.max(0,buffer.pending-dt);buffer.carry=Math.max(0,buffer.carry-dt);
 if(held&&!eligible)buffer.pending=.22;
 if(eligible&&buffer.pending>0){buffer.pending=0;buffer.carry=.12;}
 buffer.held=!!held;return !!(eligible&&(held||buffer.carry>0));
}
// Crossfades authored *render poses*, not game hit windows or collision.
export function createPoseMixer(){return {values:null,key:null,age:0}}
export function smoothPoseSample(mixer,values,key,dt){
 if(!Array.isArray(values)){mixer.values=null;mixer.key=null;mixer.age=0;return null;}
 if(!mixer.values||mixer.values.length!==values.length){mixer.values=values.slice();mixer.key=key;mixer.age=.25;return mixer.values.slice();}
 if(mixer.key!==key){mixer.key=key;mixer.age=0;}
 mixer.age+=clamp(dt,0,.08);const blend=1-Math.exp(-dt*(mixer.age<.12?20:36));
 for(let i=0;i<values.length;i++)mixer.values[i]+=(values[i]-mixer.values[i])*blend;
 return mixer.values.slice();
}
export function flowTier(score){return score>=1500?'LEGENDARY':score>=850?'FANTASTIC':score>=400?'HEROIC':score>=150?'RISING':'READY'}
export function flowEvent(state,type,hero='ben'){
 if(!['connection','shield','mobility','hero','rescue','objective','team'].includes(type))return false;
 if(type==='hero'){
  state.lastHero=hero;state.last='HERO TRANSITION';state.flash=Math.max(state.flash,.45);state.eventId++;return true;
 }
 const values={connection:90,shield:125,mobility:45,rescue:180,objective:100,team:65};
 const key=hero+':'+type,fresh=!state.variety.has(key);state.variety.add(key);
 state.chain++;state.active=true;state.remaining=3.2;state.score+=values[type]+(fresh?35:0)+Math.min(80,state.chain*7);
 state.energy=clamp(state.energy+(.09+(fresh?.12:0)),0,1);
 state.rank=flowTier(state.score);state.best=Math.max(state.best,state.score);
 state.last={connection:'POWER CONNECTION',shield:'PERFECT SHIELD',mobility:'FLUID MOVEMENT',rescue:'CIVILIAN SAFE',objective:'OBJECTIVE COMPLETE',team:'TEAM LINK'}[type];
 state.lastHero=hero;state.flash=state.energy>=1?1:.62;state.eventId++;return true;
}
// A purely fictional arcade resource: consume full style energy to refill
// the existing guard meter. No damage, health or opponent-rule modification.
export function redeemTeamShield(state,guarding,currentGuard){
 if(!guarding||state.energy<.999||currentGuard>=80)return false;
 state.energy=.25;state.flash=1;state.last='TEAM SHIELD';state.eventId++;return true;
}
export function stepFlow(state,dt,{active=true,healthLost=false}={}){
 dt=clamp(Number(dt)||0,0,.08);state.flash=Math.max(0,state.flash-dt*2.7);
 if(healthLost){state.chain=0;state.remaining=0;state.energy*=.55;state.variety.clear();state.last='REGROUP';state.eventId++;}
 if(state.remaining>0)state.remaining=Math.max(0,state.remaining-dt);
 if(!state.remaining&&state.chain){state.chain=0;state.variety.clear();}
 if(!state.remaining)state.energy=Math.max(0,state.energy-dt*.14);
 state.active=active||state.remaining>0||state.flash>0;
 return state;
}
export function resetFlow(state){const best=state.best;Object.assign(state,createFlowState(best));return state}
export function classifyFlowMessage(message){
 const s=String(message||'').toUpperCase();
 if(s==='PERFECT GUARD'||s==='FLAME ABSORPTION')return 'shield';
 if(s==='EVADE'||s==='FIRE BOOST'||s==='THERMAL UPDRAFT')return 'mobility';
 if(s==='CIVILIAN RESCUED')return 'rescue';
 if(s==='OBJECTIVE COMPLETE'||s==='INHIBITOR FIELD ACTIVE'||s==='RESTORATION CHECKPOINT')return 'objective';
 if(s.startsWith('PLAY AS '))return 'hero';
 return null;
}
function makeIconTexture(T,key){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const c=canvas.getContext('2d');c.clearRect(0,0,128,128);
 if(key==='warning'){
  c.strokeStyle='#162333';c.lineWidth=12;c.fillStyle='#f2da78';c.beginPath();c.moveTo(64,6);c.lineTo(119,64);c.lineTo(64,122);c.lineTo(9,64);c.closePath();c.fill();c.stroke();
  c.fillStyle='#293143';c.font='900 78px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('!',64,67);
 }else if(key==='shield'){
  c.strokeStyle='#15223b';c.lineWidth=14;c.fillStyle='#9de6f2';c.beginPath();c.moveTo(64,7);c.lineTo(111,26);c.lineTo(105,74);c.quadraticCurveTo(94,102,64,119);c.quadraticCurveTo(34,102,23,74);c.lineTo(17,26);c.closePath();c.fill();c.stroke();
  c.strokeStyle='#f0ffff';c.lineWidth=5;c.beginPath();c.arc(64,59,23,0,Math.PI*2);c.stroke();
 }else {
  c.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%2?34:60,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fillStyle='#fff2c2';c.fill();c.strokeStyle='#252139';c.lineWidth=7;c.stroke();
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex;
}
export function createFlowPresentation(T,scene,{reducedMotion=false}={}){
 const cues=new Map(),effects=[],root=new T.Group();root.name='Superhero comic-flow presentation only';scene.add(root);
 const icon=makeIconTexture(T,'warning'),shield=makeIconTexture(T,'shield'),burst=makeIconTexture(T,'burst');
 let mode='full',lastId=-1;
 const guardShell=new T.Group();guardShell.name='Comic protective field';
 const shellSurface=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:0x9adaed,transparent:true,opacity:.075,side:T.DoubleSide,depthWrite:false}));shellSurface.scale.set(1.02,1.16,1.02);guardShell.add(shellSurface);
 const shellBands=[];for(let i=0;i<3;i++){const band=new T.Mesh(new T.TorusGeometry(1-i*.10,.017,7,56),new T.MeshBasicMaterial({color:0x9adaed,transparent:true,opacity:.48-i*.13,depthWrite:false}));band.rotation.x=Math.PI/2;band.position.y=-.74+i*.64;guardShell.add(band);shellBands.push(band);}
 const outline=new T.Mesh(new T.TorusGeometry(1.02,.024,7,56),new T.MeshBasicMaterial({color:0xffe5ae,transparent:true,opacity:.53,depthWrite:false}));outline.scale.y=1.12;guardShell.add(outline);shellBands.push(outline);guardShell.visible=false;root.add(guardShell);
 function cueSprite(){const s=new T.Sprite(new T.SpriteMaterial({map:icon,transparent:true,depthWrite:false,depthTest:true,opacity:.96}));s.scale.setScalar(.66);root.add(s);return s;}
 function emit(position,state){
  if(mode!=='full'||reducedMotion||state.eventId===lastId)return;
  lastId=state.eventId;const pal=HERO_PALETTES[state.lastHero]||HERO_PALETTES.ben;
  const g=new T.Group();g.position.copy(position);g.position.y+=.04;root.add(g);
  const color=/SHIELD/.test(state.last)?0x92dfea:pal.main;
  const ring=new T.Mesh(new T.RingGeometry(.78,.92,48),new T.MeshBasicMaterial({color,transparent:true,opacity:.54,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;g.add(ring);
  const mark=new T.Sprite(new T.SpriteMaterial({map:/SHIELD/.test(state.last)?shield:burst,color:pal.main,transparent:true,opacity:.54,depthWrite:false}));mark.position.set(0,1.1,0);mark.scale.setScalar(.7);g.add(mark);
  effects.push({g,ring,mark,age:0});while(effects.length>5)disposeEffect(effects.shift());
 }
 function disposeEffect(q){q.g.removeFromParent();q.ring.geometry.dispose();q.ring.material.dispose();q.mark.material.dispose();}
 function draw(dt,{enemies=[],position,state,enabled=true,guarding=false,hero="ben"}){
  root.visible=enabled&&mode!=='off';
  if(!root.visible){guardShell.visible=false;for(const q of effects.splice(0))disposeEffect(q);for(const c of cues.values())c.visible=false;return;}
  guardShell.visible=!!(guarding&&position&&mode!=='off');if(guardShell.visible){guardShell.position.copy(position);guardShell.position.y+=.50;const pal=HERO_PALETTES[hero]||HERO_PALETTES.ben;shellSurface.material.color.setHex(pal.accent);for(const band of shellBands)band.material.color.setHex(pal.main);outline.rotation.y+=reducedMotion||mode!=='full'?0:Math.min(.08,dt*.55);}
  const present=new Set(enemies);
  for(const [e,c] of cues)if(!present.has(e)){c.removeFromParent();c.material.dispose();cues.delete(e);}
  for(const e of enemies){
   if(!e.g||e.hp<=0||!e.g.visible||e.cured||!e.pending){const c=cues.get(e);if(c)c.visible=false;continue;}
   let c=cues.get(e);if(!c){c=cueSprite();cues.set(e,c);}
   c.visible=true;c.position.copy(e.g.position);c.position.y+=2.65;
   c.scale.setScalar(mode==='low'?.48:.72);c.material.color.setHex(e.mutant?0xffffff:0xc9c8ff);c.material.opacity=.92;
  }
  if(position&&state?.active&&state.flash>.04&&state.last!=='POWER CONNECTION')emit(position,state);
  for(let i=effects.length-1;i>=0;i--){const q=effects[i];q.age+=dt;const t=clamp(q.age/.6,0,1);q.ring.scale.setScalar(1+t*1.05);q.ring.material.opacity=.48*(1-t);q.mark.position.y=1.1+.38*t;q.mark.scale.setScalar(.7+.38*t);q.mark.material.opacity=.42*(1-t);if(t>=1){disposeEffect(q);effects.splice(i,1);}}
 }
 return {draw,setMode(value){mode=['full','low','off'].includes(value)?value:'full'},get mode(){return mode},metrics(){return {visibleCues:[...cues.values()].filter(c=>c.visible&&root.visible).length,effects:effects.length,rootVisible:root.visible,guardShell:guardShell.visible}}};
}
