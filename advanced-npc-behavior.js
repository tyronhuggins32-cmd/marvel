// Physics-steered, event-driven civilian AI. No navigation mesh or teleporting.
import {steerBody} from './movement-physics.js?v=156';

export const NPC_STATES=Object.freeze({
  IDLE:'idle',PATROL:'patrol',INVESTIGATE:'investigate',
  SUSPICIOUS:'suspicious',FLEE:'flee',FOLLOW:'follow'
});
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function createAdvancedNPCBehavior({actors,player,canOccupy=()=>true,onSignal,onStateChange}){
  // Named quest characters remain at their dialogue locations. Story-driven crowds
  // are controlled by the chapter sequence, not the ambient civilian scheduler.
  const agents=actors.map((actor,index)=>({
    actor,index,state:NPC_STATES.IDLE,goal:null,
    home:{x:actor.baseX,z:actor.baseZ},memory:[],suspicion:0,
    phase:index*.83,think:index*.045,signalCooldown:0,stuck:0,
    lastX:actor.root.position.x,lastZ:actor.root.position.z,
    speed:.9+(index%3)*.13,patrolAngle:index*2.17,
    ambient:actor.name==='Resident',
    active:actor.name!=='Silent resident'&&actor.name!=='Watching child'
  }));
  function transition(a,next){
    if(a.state===next)return;
    const old=a.state;a.state=next;
    onStateChange?.(a.actor,old,next);
  }
  function remember(a,type,x,z,weight=.3){
    const existing=a.memory.find(m=>m.type===type);
    if(existing){existing.x=x;existing.z=z;existing.ttl=8+weight*6;}
    else {a.memory.unshift({type,x,z,ttl:8+weight*6});a.memory.length=Math.min(5,a.memory.length);}
    a.suspicion=clamp(a.suspicion+weight*.12,0,1);
  }
  function emit(source,type,x,z){
    if(source.signalCooldown>0)return;
    source.signalCooldown=3;
    for(const a of agents){
      if(a===source||!a.active||!a.actor.root.visible)continue;
      if(distance(a.actor.root.position,{x,z})<10)remember(a,type,x,z,.25);
    }
    onSignal?.(type,x,z,source.actor);
  }
  // Gameplay can call hear() for crashes, screams, breaking glass and other events.
  function hear(type,x,z,radius=12,strength=.6){
    for(const a of agents){
      if(!a.active||!a.actor.root.visible)continue;
      const d=distance(a.actor.root.position,{x,z});
      if(d<=radius)remember(a,type,x,z,clamp(strength*(1-d/Math.max(radius,1)),.05,1));
    }
  }
  function update(dt){
    if(!Number.isFinite(dt)||dt<=0)return;
    dt=Math.min(dt,.05);
    for(const a of agents){
      const root=a.actor.root;
      if(!a.active||!root.visible)continue;
      a.think-=dt;a.signalCooldown=Math.max(0,a.signalCooldown-dt);
      a.memory.forEach(m=>m.ttl-=dt);
      a.memory=a.memory.filter(m=>m.ttl>0);
      a.suspicion=Math.max(0,a.suspicion-dt*.045);
      const dx=player.position.x-root.position.x,dz=player.position.z-root.position.z;
      const dist=Math.hypot(dx,dz);
      if(a.think<=0){
        a.think=.23+(a.index%4)*.065;
        // Close-range awareness is not an automatic threat. Quest NPCs stay put.
        const aware=dist<7&&canOccupy(player.position.x,player.position.z,.2)!==false;
        if(aware&&a.ambient&&a.suspicion>.48){
          remember(a,'player-spotted',player.position.x,player.position.z,.12);
          emit(a,'player-spotted',player.position.x,player.position.z);
        }
        if(!a.ambient){transition(a,NPC_STATES.IDLE);a.goal=null;}
        else if(dist<1.3&&a.suspicion>.65){
          transition(a,NPC_STATES.FLEE);
          const inv=1/Math.max(.001,dist);
          a.goal={x:root.position.x-dx*inv*4,z:root.position.z-dz*inv*4};
        }else if(a.memory.length){
          transition(a,a.suspicion>.5?NPC_STATES.SUSPICIOUS:NPC_STATES.INVESTIGATE);
          a.goal={x:a.memory[0].x,z:a.memory[0].z};
        }else{
          transition(a,NPC_STATES.PATROL);
          if(!a.goal||distance(root.position,a.goal)<.8){
            a.patrolAngle+=1.05;
            const radius=1.6+(a.index%3)*.55;
            a.goal={x:a.home.x+Math.cos(a.patrolAngle)*radius,z:a.home.z+Math.sin(a.patrolAngle)*radius};
          }
        }
      }
      if(!a.goal)continue;
      const pace=a.state===NPC_STATES.FLEE?2.4:a.state===NPC_STATES.INVESTIGATE?1.2:a.speed;
      const motion=steerBody(root,dt,a.goal.x,a.goal.z,pace,.55,canOccupy,{acceleration:4.8,braking:7});
      a.phase+=motion.speed*dt*6.5;
      const weight=clamp(motion.speed/Math.max(.1,pace),0,1);
      for(let j=0;j<2;j++){
        const swing=Math.sin(a.phase+j*Math.PI)*weight;
        if(a.actor.legs?.[j])a.actor.legs[j].rotation.x=swing*.34;
        if(a.actor.arms?.[j])a.actor.arms[j].rotation.x=-swing*.21;
      }
      const moved=distance(root.position,{x:a.lastX,z:a.lastZ});
      a.stuck=moved<.003&&distance(root.position,a.goal)>1?a.stuck+dt:0;
      a.lastX=root.position.x;a.lastZ=root.position.z;
      if(a.stuck>1.3){a.goal=null;a.stuck=0;a.patrolAngle+=1.6;}
      else if(distance(root.position,a.goal)<.75){
        if(a.memory.length)a.memory.shift();
        a.goal=null;
      }
    }
  }
  function reset(){
    for(const a of agents){
      a.memory=[];a.suspicion=0;a.goal=null;a.stuck=0;
      a.lastX=a.actor.root.position.x;a.lastZ=a.actor.root.position.z;
      transition(a,NPC_STATES.IDLE);
    }
  }
  return {agents,update,hear,reset};
}
