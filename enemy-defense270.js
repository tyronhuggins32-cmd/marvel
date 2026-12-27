// Fictional enemy-game state controller. Enemies observe already-rendered
// hero animation states, never raw or future controller inputs. Timers and
// acceleration are integrated locally; no pathfinding or teleports.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const DEFENSE270=Object.freeze({prepare:.14,dodge:.42,roll:.69,read:.42,settle:.35,range:2.7,maxConcurrent:2});
const wrap=(s)=>s>>>0;
function rand(s){s.seed=wrap(Math.imul(s.seed,1664525)+1013904223);return s.seed/4294967296;}
export function createEnemyDefense270(kind=0,mutant=true,ordinal=0){
 const agility=mutant?[.72,.43,.86,.80][kind%4]:[.78,.50,.92][kind%3];
 return {seed:wrap(123456789+ordinal*104729+(kind+1)*33331+(mutant?0:7777)),agility,kind:'none',phase:'idle',age:0,duration:1,progress:0,side:1,cooldown:0,readCooldown:0,lastStrike:-1,lastVisibleDodge:false,vx:0,vz:0,invulnerable:false,blockAttack:false,cancelAttack:false,startX:0,startZ:0,travel:0,dodges:0,rolls:0,reads:0,missed:0,history:0,lastResult:'',chosen:'dodge',stepping:false};
}
function transition(s,phase,kind,duration){s.phase=phase;s.kind=kind;s.age=0;s.duration=duration;s.progress=0;}
export function interruptEnemyDefense270(s){if(!s)return;s.phase='idle';s.kind='none';s.age=0;s.progress=0;s.vx=s.vz=0;s.invulnerable=false;s.blockAttack=false;s.cancelAttack=false;s.stepping=false;s.cooldown=Math.max(s.cooldown,1.1);}
function directionOptions270(dx,dz){
 const n=Math.hypot(dx,dz),x=n>.001?dx/n:0,z=n>.001?dz/n:1;
 // Game-plane sidesteps and backward drift are only desired character
 // velocity vectors; the game's scenery/contact sweep is authoritative.
 return [{x:z,z:-x,side:1},{x:-z,z:x,side:-1},{x:-x,z:-z,side:1}];
}
export function stepEnemyDefense270(s,dt,c={}){
 dt=clamp(Number(dt)||0,0,.067);s.cooldown=Math.max(0,s.cooldown-dt);s.readCooldown=Math.max(0,s.readCooldown-dt);
 s.cancelAttack=false;s.blockAttack=false;s.invulnerable=false;s.stepping=false;
 const {distance=Infinity,x=0,z=0,dx=0,dz=0,alive=true,stunned=false,attacking=false,pending=false,playerStrikeId=-1,playerStrikeProgress=null,playerDodging=false,activeDefenders=0,canMove=()=>true,allow=true}=c;
 if(!alive||stunned||!allow){interruptEnemyDefense270(s);s.lastVisibleDodge=!!playerDodging;return s;}
 const newVisibleDodge=!!playerDodging&&!s.lastVisibleDodge;s.lastVisibleDodge=!!playerDodging;
 if(newVisibleDodge&&distance<4.5)s.history=clamp(s.history+.26,0,1);else s.history=Math.max(0,s.history-dt*.045);
 const visibleWindup=Number.isFinite(playerStrikeProgress)&&playerStrikeProgress>=.04&&playerStrikeProgress<=.44;
 if(s.phase==='idle'){
  s.vx=s.vz=0;
  // A visible dodge invites a brief readable hesitation, not an instant
  // attack on the recovery. A limited subset of enemy windups can feint.
  if(newVisibleDodge&&distance<3.8&&s.readCooldown<=0&&!stunned&&(!attacking||pending)&&rand(s)<.64){
   transition(s,'reading','anticipate',DEFENSE270.read+.12*(1-s.agility));s.readCooldown=2.8;s.reads++;s.lastResult='read dodge';s.cancelAttack=attacking&&pending;s.blockAttack=true;return s;
  }
  if(visibleWindup&&playerStrikeId!==s.lastStrike){
   s.lastStrike=playerStrikeId;
   if(distance<DEFENSE270.range&&distance>.42&&s.cooldown<=0&&!attacking&&activeDefenders<DEFENSE270.maxConcurrent&&rand(s)<.43+.20*s.agility+.12*s.history){
    const opts=directionOptions270(dx,dz),first=rand(s)<.5?0:1,ordered=[opts[first],opts[1-first],opts[2]];
    const candidate=ordered.find(v=>canMove(x+v.x*.57,z+v.z*.57));
    if(candidate){
     s.side=candidate.side;s.dirX=candidate.x;s.dirZ=candidate.z;s.chosen=candidate!==opts[2]&&rand(s)<.34+.18*s.agility&&distance<2.55?'roll':'dodge';
     transition(s,'preparing','anticipate',DEFENSE270.prepare+.08*(1-s.agility));s.startX=x;s.startZ=z;s.travel=0;s.blockAttack=true;
     s.lastResult='telegraph noticed';return s;
    }
    s.cooldown=.6;s.lastResult='space blocked';
   }
  }
  return s;
 }
 s.age+=dt;s.progress=clamp(s.age/s.duration,0,1);s.blockAttack=true;
 if(s.phase==='reading'){
  s.vx=s.vz=0;
  if(s.progress>=1&&!playerDodging){transition(s,'settling','recover',.20);s.lastResult='read complete';}
  return s;
 }
 if(s.phase==='preparing'){
  s.vx=s.vz=0;
  if(s.progress>=1){const roll=s.chosen==='roll';transition(s,'moving',s.chosen,roll?DEFENSE270.roll:DEFENSE270.dodge);if(roll)s.rolls++;else s.dodges++;s.lastResult=s.chosen;}
  return s;
 }
 if(s.phase==='moving'){
  // Eased velocity moves only a bounded virtual distance; contact can reduce
  // or cancel it. A short game invulnerability window requires actual travel.
  const p=s.progress,curve=Math.sin(Math.PI*p)**.8,top=s.kind==='roll'?4.1+1.0*s.agility:3.4+.6*s.agility;
  const vx=s.dirX*curve*top,vz=s.dirZ*curve*top;
  s.travel=Math.hypot(x-s.startX,z-s.startZ);s.stepping=true;
  if(canMove(x+vx*dt,z+vz*dt)){s.vx=vx;s.vz=vz;s.invulnerable=p>.18&&p<.67&&s.travel>.085;}
  else{s.vx=s.vz=0;s.invulnerable=false;s.lastResult='contact blocked';}
  if(p>=1){transition(s,'settling','recover',DEFENSE270.settle+.15*(1-s.agility));s.vx=s.vz=0;s.cooldown=1.9+rand(s)*1.55+(.9*(1-s.agility));}
  return s;
 }
 if(s.phase==='settling'){s.vx=s.vz=0;if(s.progress>=1){transition(s,'idle','none',1);s.blockAttack=false;}return s;}
 return s;
}
