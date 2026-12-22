// Advanced, physics-driven civilian AI for King’s Crossing.
// NPCs use perception, memory, intent and group signaling instead of scripted pathfinding.
import {steerBody} from './movement-physics.js?v=156';

export const NPC_STATES=Object.freeze({IDLE:'idle',PATROL:'patrol',INVESTIGATE:'investigate',SUSPICIOUS:'suspicious',FLEE:'flee',FOLLOW:'follow'});

export function createAdvancedNPCBehavior({actors,player,canOccupy,onSignal,onStateChange}){
  const agents=actors.map((actor,index)=>({
    actor,index,state:NPC_STATES.IDLE,goal:null,home:{x:actor.baseX,z:actor.baseZ},
    suspicion:0,memory:[],phase:index*.91,think:0,signalCooldown:0,
    speed:1.05+(index%3)*.12,patrolAngle:index*2.1
  }));
  const remember=(a,type,x,z,weight=1)=>{a.memory.unshift({type,x,z,ttl:10+weight*5});a.memory.length=6;a.suspicion=Math.min(1,a.suspicion+weight*.16)};
  const signal=(source,type,x,z)=>{if(source.signalCooldown>0)return;source.signalCooldown=2.5;for(const a of agents){if(a===source)continue;const d=Math.hypot(a.actor.root.position.x-x,a.actor.root.position.z-z);if(d<14){remember(a,type,x,z,.45);if(a.state===NPC_STATES.IDLE)a.state=NPC_STATES.INVESTIGATE;}}onSignal?.(type,x,z,source.actor);};
  function transition(a,next){if(a.state!==next){const prev=a.state;a.state=next;onStateChange?.(a.actor,prev,next);}}
  function update(dt,time){
    for(const a of agents){
      const r=a.actor.root, dx=player.position.x-r.position.x,dz=player.position.z-r.position.z,dist=Math.hypot(dx,dz);
      a.think-=dt;a.signalCooldown=Math.max(0,a.signalCooldown-dt);
      for(const m of a.memory)m.ttl-=dt;a.memory=a.memory.filter(m=>m.ttl>0);
      if(a.think<=0){
        a.think=.18+(a.index%4)*.06;
        const visible=dist<11 && canOccupy?.(player.position.x,player.position.z)!==false;
        if(visible){remember(a,'player-spotted',player.position.x,player.position.z,.35);signal(a,'player-spotted',player.position.x,player.position.z);}
        if(dist<3.2){transition(a,NPC_STATES.FLEE);a.goal={x:r.position.x-dx/Math.max(dist,1)*5,z:r.position.z-dz/Math.max(dist,1)*5};}
        else if(a.suspicion>.72){transition(a,NPC_STATES.SUSPICIOUS);a.goal={x:player.position.x,z:player.position.z};}
        else if(a.memory[0]&&a.memory[0].type==='player-spotted'){transition(a,NPC_STATES.INVESTIGATE);a.goal=a.memory[0];}
        else if(a.memory.length){transition(a,NPC_STATES.SUSPICIOUS);a.goal=a.memory[0];}
        else {transition(a,NPC_STATES.PATROL);a.patrolAngle+=.55;const radius=2.2+(a.index%3);a.goal={x:a.home.x+Math.cos(a.patrolAngle)*radius,z:a.home.z+Math.sin(a.patrolAngle)*radius};}
      }
      if(!a.goal)continue;
      const pace=a.state===NPC_STATES.FLEE?2.8:a.state===NPC_STATES.INVESTIGATE?1.65:a.state===NPC_STATES.SUSPICIOUS?1.25:a.speed;
      const motion=steerBody(r,dt,a.goal.x,a.goal.z,pace,.55,canOccupy,{acceleration:6,braking:8});
      a.phase+=motion.speed*dt*7;
      for(let j=0;j<2;j++){const swing=Math.sin(a.phase+j*Math.PI);a.actor.legs[j].rotation.x=swing*.30*Math.min(1,motion.speed/pace);a.actor.arms[j].rotation.x=-swing*.18*Math.min(1,motion.speed/pace);}
      if(Math.hypot(a.goal.x-r.position.x,a.goal.z-r.position.z)<.8){if(a.state===NPC_STATES.INVESTIGATE){a.suspicion=Math.max(0,a.suspicion-.12);a.memory.shift();}if(a.state===NPC_STATES.FLEE)a.suspicion=Math.max(0,a.suspicion-.05);a.goal=null;}
      a.suspicion=Math.max(0,a.suspicion-dt*.012);
    }
  }
  return {agents,update,reset(){agents.forEach(a=>{a.memory=[];a.suspicion=0;transition(a,NPC_STATES.IDLE);});}};
}