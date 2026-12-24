// Fresh civilian decision system. Deterministic, physics-steered, and independent of rendering.
import {steerBody, stepBody, clearMotion} from './movement-physics.js?v=156';

export const NPC_STATES=Object.freeze({
  IDLE:'idle', WORK:'work', SOCIALIZE:'socialize', PATROL:'patrol',
  INVESTIGATE:'investigate', SUSPICIOUS:'suspicious', FLEE:'flee', RECOVER:'recover'
});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const finite=(v,fallback=0)=>Number.isFinite(v)?v:fallback;
const hash=s=>{let h=2166136261;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),16777619)}return h>>>0};
const ratio=(seed,n)=>((Math.imul(seed^(n*104729),1664525)+1013904223)>>>0)/4294967296;
const emotionalImpact={
  crash:{fear:.70,curiosity:.22},fire:{fear:.84,curiosity:.18},
  scream:{fear:.72,curiosity:.25},'skrull-reveal':{fear:1,curiosity:.12},
  'player-spotted':{fear:.12,curiosity:.32},
  hero:{fear:-.12,curiosity:.68,trust:.18},
  rescue:{fear:-.46,curiosity:.40,trust:.55},
  conversation:{fear:-.08,curiosity:.18,trust:.11},
  anomaly:{fear:.32,curiosity:.70},
  explosion:{fear:.95,curiosity:.12}
};
const point=v=>({x:finite(v?.x),z:finite(v?.z)});
export function createAdvancedNPCBehavior({
  actors=[],player={position:{x:0,z:0}},canOccupy=()=>true,
  canSee=()=>true,onSignal,onStateChange,seed=207
}={}){
  const agents=actors.map((actor,index)=>{
    const root=actor.root||actor.g;
    if(!root?.position)throw new TypeError('NPC requires root.position');
    const id=String(actor.id??actor.name??'civilian')+':'+index;
    const h=hash(id+':'+seed),base=point(root.position);
    const street=actor.kind==='walker'||actor.role==='pedestrian';
    return {
      id,actor,root,index,seed:h,home:point(actor.home??base),
      work:point(actor.work??base),roamRadius:finite(actor.roamRadius,street?14:2.4),
      street,storyLocked:!!actor.storyLocked,
      profile:Object.freeze({
        courage:ratio(h,1),curiosity:ratio(h,2),aggression:ratio(h,3),
        sociability:ratio(h,4),trust:.25+ratio(h,5)*.5,
        awareness:.3+ratio(h,6)*.7,composure:ratio(h,7)
      }),
      emotion:{fear:0,curiosity:.2,anger:0,trust:.4,composure:ratio(h,7)},
      memory:[],state:NPC_STATES.IDLE,goal:null,speed:0,
      think:index*.039,stuck:0,last:base,age:0,
      socialCooldown:0,stimulusCooldown:0,activity:'rest',goalSerial:0
    };
  });
  let hour=12,horrorPhase=0;
  const find=id=>agents.find(a=>a.id===id);
  function transition(a,next){
    if(a.state===next)return;
    const prev=a.state;a.state=next;
    onStateChange?.(a.actor,prev,next);
  }
  function record(a,type,x,z,strength=1,ttl=24){
    const p={x:finite(x),z:finite(z)},value=clamp(strength);
    const old=a.memory.find(m=>m.type===type&&distance(m,p)<4);
    if(old){old.x=p.x;old.z=p.z;old.strength=Math.max(old.strength,value);old.ttl=Math.max(old.ttl,ttl);}
    else{a.memory.unshift({type,...p,strength:value,ttl});a.memory.length=Math.min(a.memory.length,12);}
    const effect=emotionalImpact[type]??{fear:.09,curiosity:.28};
    a.emotion.fear=clamp(a.emotion.fear+(effect.fear??0)*value*(1-a.profile.courage*.45));
    a.emotion.curiosity=clamp(a.emotion.curiosity+(effect.curiosity??0)*value*a.profile.curiosity);
    a.emotion.trust=clamp(a.emotion.trust+(effect.trust??0)*value);
    a.think=Math.min(a.think,.025);
  }
  function hear(type,x,z,radius=12,strength=.6){
    if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(radius)||radius<=0)return 0;
    let count=0;
    for(const a of agents){
      if(a.root.visible===false)continue;
      const d=distance(a.root.position,{x,z});
      if(d>radius)continue;
      record(a,type,x,z,clamp(strength)*(1-d/radius),18+clamp(strength)*35);
      count++;
    }
    onSignal?.(type,x,z,null);
    return count;
  }
  function observe(type,x,z,radius=15,strength=.7){
    if(!Number.isFinite(x)||!Number.isFinite(z)||radius<=0)return 0;
    let count=0;
    for(const a of agents){
      if(a.root.visible===false)continue;
      const d=distance(a.root.position,{x,z});
      if(d>radius)continue;
      const f=a.root.rotation?.y??0;
      const forward=Math.sin(f)*(x-a.root.position.x)+Math.cos(f)*(z-a.root.position.z);
      if(d>2.1&&forward/d<-.25)continue;
      if(!canSee(a.root.position,{x,z},a))continue;
      record(a,type,x,z,clamp(strength)*(1-d/(radius*1.4)),28);
      count++;
    }
    return count;
  }
  function setTime(next){if(Number.isFinite(next))hour=((next%24)+24)%24;}
  function setHorrorPhase(next){horrorPhase=clamp(Math.floor(finite(next)),0,3);}
  function safe(a,g){
    return canOccupy(g.x,g.z,.36,a)!==false;
  }
  function chooseGoal(a,base,radius){
    const n=++a.goalSerial;
    for(let k=0;k<10;k++){
      const angle=ratio(a.seed,n*11+k)*Math.PI*2;
      const dist=radius*(.25+.68*ratio(a.seed,n*13+k));
      const g={x:base.x+Math.cos(angle)*(a.street?.18:1)*dist,
        z:base.z+Math.sin(angle)*dist};
      if(safe(a,g))return g;
    }
    return null;
  }
  function fleeGoal(a,source){
    const at=a.root.position,dx=at.x-source.x,dz=at.z-source.z;
    const len=Math.max(.001,Math.hypot(dx,dz));
    for(const shift of [0,.6,-.6,1.2,-1.2,Math.PI]){
      const ang=Math.atan2(dz,dx)+shift;
      const g={x:at.x+Math.cos(ang)*Math.min(6,a.roamRadius+4),
        z:at.z+Math.sin(ang)*Math.min(6,a.roamRadius+4)};
      if(safe(a,g))return g;
    }
    return null;
  }
  function schedule(a){
    if(hour<6||hour>=22)return 'rest';
    if(hour<8)return 'home';
    if(hour<12)return 'work';
    if(hour<14)return a.profile.sociability>.5?'socialize':'rest';
    if(hour<18)return 'work';
    return a.profile.sociability>.45?'socialize':'home';
  }
  function decide(a,playerPoint){
    const pos=a.root.position,important=a.memory.find(m=>m.strength>.10);
    const playerD=distance(pos,playerPoint);
    if(a.storyLocked&&playerD<3.6){
      a.goal=null;a.activity='available';transition(a,NPC_STATES.IDLE);return;
    }
    if(a.emotion.fear>(a.storyLocked?.88:.55+a.profile.courage*.2)){
      const source=important??playerPoint;
      a.goal=fleeGoal(a,source);a.activity='escape';
      transition(a,a.goal?NPC_STATES.FLEE:NPC_STATES.RECOVER);return;
    }
    if(important&&(a.emotion.curiosity>.40||horrorPhase>=2)){
      a.activity='inspect';a.goal=a.storyLocked?null:chooseGoal(a,important,Math.min(2.6,a.roamRadius));
      transition(a,a.emotion.fear>.24?NPC_STATES.SUSPICIOUS:NPC_STATES.INVESTIGATE);
      return;
    }
    a.activity=schedule(a);
    if(a.storyLocked){a.goal=chooseGoal(a,a.home,Math.min(1.9,a.roamRadius));}
    else if(a.activity==='rest'){a.goal=null;}
    else if(a.activity==='work'){a.goal=chooseGoal(a,a.work,Math.min(a.roamRadius,8));}
    else a.goal=chooseGoal(a,a.home,a.roamRadius);
    transition(a,a.activity==='work'?NPC_STATES.WORK:a.activity==='socialize'?NPC_STATES.SOCIALIZE:a.goal?NPC_STATES.PATROL:NPC_STATES.IDLE);
  }
  function update(dt,context={}){
    if(!Number.isFinite(dt)||dt<=0)return;
    dt=Math.min(dt,.05);
    const playerPoint=point(context.playerPosition??player.position??player);
    if(Number.isFinite(context.hour))setTime(context.hour);
    for(const a of agents){
      if(a.root.visible===false)continue;
      a.age+=dt;a.think-=dt;a.socialCooldown=Math.max(0,a.socialCooldown-dt);
      a.stimulusCooldown=Math.max(0,a.stimulusCooldown-dt);
      a.memory.forEach(m=>m.ttl-=dt);
      a.memory=a.memory.filter(m=>m.ttl>0);
      a.emotion.fear=clamp(a.emotion.fear-dt*(.006+a.profile.composure*.012));
      a.emotion.curiosity=clamp(a.emotion.curiosity-dt*.012);
      const d=distance(a.root.position,playerPoint);
      // Far civilians retain their identities and memories, without expensive movement.
      if(d>240){a.speed=0;continue;}
      if(a.think<=0){
        a.think=(d<30?.22:d<100?.55:1.1)+(a.index%5)*.038;
        if(d<6&&a.stimulusCooldown===0&&horrorPhase>=2&&a.emotion.fear<.5){
          record(a,'anomaly',playerPoint.x,playerPoint.z,.14,10);
          a.stimulusCooldown=8;
        }
        if(!a.goal||distance(a.root.position,a.goal)<.65||a.state===NPC_STATES.FLEE)decide(a,playerPoint);
      }
      if(a.goal&&a.state!==NPC_STATES.FLEE&&distance(a.root.position,a.goal)<.6)a.goal=null;
      let goal=a.goal;
      let pace=a.state===NPC_STATES.FLEE?2.35:a.state===NPC_STATES.INVESTIGATE?1.08:.68+a.profile.awareness*.38;
      if(a.storyLocked&&goal&&distance(goal,a.home)>2.7)goal=a.goal=null;
      // Neighbor separation uses only local velocity and collision sweeps; never teleports.
      if(goal){
        let avoidX=0,avoidZ=0;
        for(const other of agents){
          if(other===a||other.root.visible===false)continue;
          const dx=a.root.position.x-other.root.position.x,dz=a.root.position.z-other.root.position.z;
          const d2=dx*dx+dz*dz;
          if(d2>.001&&d2<1.5){avoidX+=dx/d2*.35;avoidZ+=dz/d2*.35;}
        }
        goal={x:goal.x+clamp(avoidX,-.75,.75),z:goal.z+clamp(avoidZ,-.75,.75)};
      }
      const free=(x,z)=>canOccupy(x,z,.36,a)!==false;
      const v=goal?steerBody(a.root,dt,goal.x,goal.z,pace,.48,free,{acceleration:3.8,braking:6.5,maxSpeed:2.9,turnRate:5}):
        stepBody(a.root,dt,0,0,free,{acceleration:3.8,braking:6.5,maxSpeed:2.9});
      a.speed=v.speed;
      const moved=distance(a.root.position,a.last);
      a.stuck=goal&&moved<.002&&distance(a.root.position,goal)>.85?a.stuck+dt:0;
      a.last=point(a.root.position);
      if(a.stuck>1.25){a.goal=null;a.stuck=0;a.think=0;clearMotion(a.root);}
    }
  }
  function snapshot(){
    return {version:1,hour,horrorPhase,agents:agents.map(a=>({
      id:a.id,memory:a.memory.map(m=>({...m})),
      emotion:{...a.emotion},activity:a.activity
    }))};
  }
  function restore(data){
    if(!data||data.version!==1||!Array.isArray(data.agents))return false;
    setTime(data.hour);setHorrorPhase(data.horrorPhase);
    for(const raw of data.agents){
      const a=find(raw?.id);if(!a)continue;
      a.memory=(Array.isArray(raw.memory)?raw.memory:[]).slice(0,12)
        .filter(m=>m&&typeof m.type==='string'&&Number.isFinite(m.x)&&Number.isFinite(m.z)&&m.ttl>0)
        .map(m=>({type:m.type,x:m.x,z:m.z,ttl:clamp(m.ttl,0,120),strength:clamp(finite(m.strength))}));
      for(const key of ['fear','curiosity','anger','trust','composure'])
        a.emotion[key]=clamp(finite(raw.emotion?.[key],a.emotion[key]));
      a.goal=null;a.think=0;clearMotion(a.root);
    }
    return true;
  }
  function reset(){
    for(const a of agents){
      a.memory=[];a.goal=null;a.think=0;a.stuck=0;a.speed=0;
      a.emotion.fear=0;a.emotion.curiosity=.2;a.emotion.anger=0;
      a.last=point(a.root.position);clearMotion(a.root);transition(a,NPC_STATES.IDLE);
    }
  }
  return {agents,update,hear,observe,reset,snapshot,restore,setTime,setHorrorPhase};
}
