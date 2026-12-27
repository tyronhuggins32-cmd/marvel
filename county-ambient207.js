import {refineNpcSurfaces267,applyNpcMaterial267} from './npc-fidelity267.js?v=267';
// Local civilian animal motion. Desired walking speed is integrated by the
// same collision-swept velocity system as other town residents. No routes,
// scripted teleports, pursuit or interaction damage are added.
import {stepBody,clearMotion,stepHeight} from './movement-physics.js?v=156';
import {createCountyPet207} from './county-pets207.js?v=268';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// King County's shared art has six-centimetre road slabs and raised
// sidewalks. A model's ground joint rests on the actual top, not y=0.
export function countyStreetHeight207(x,z){
 const a=Math.abs(x);
 if((a>=5.10&&a<=7.50&&z>=-19.5&&z<=64)||(a>=4.20&&a<=6.20&&z>=-66&&z<=-48))return .12;
 if((a<=5&&z>=-21&&z<=64)||(a<=4&&z>=-66&&z<=-48)||(a<=38&&((z>=-21.5&&z<=-14.5)||(z>=12&&z<=18))))return .065;
 return 0;
}
export function createCountyAmbient207(T,parent,species,{x=0,z=0,phase=0,radius=species==='cat'?.19:.32,heading=phase}={}){
 const actor=createCountyPet207(T,species,{phase});const g=actor.root;refineNpcSurfaces267(g,'surface');parent.add(g);g.position.set(x,0,z);g.rotation.y=heading;
 g.name=species==='cat'?'King County tabby cat':'King County farm dog';g.userData.countyAmbientSpecies=species;
 const record={g,actor,species,baseX:x,baseZ:z,radius,heading,phase,wait:.5+phase%2,time:0,blocked:0,speed:0,visible:true,health:species==='cat'?35:60,maxHealth:species==='cat'?35:60,stamina:100,animation:'stand',lastContact:0};
 return record;
}
export function stepCountyAmbient207(record,dt,p,canOccupy=()=>true,{quiet=false,heightAt=null}={}){
 dt=Math.max(0,Math.min(.05,Number.isFinite(dt)?dt:0));
 const {g,actor,radius,species}=record,pos=g.position;
 record.time+=dt;
 const dx=p.x-pos.x,dz=p.z-pos.z,d=Math.hypot(dx,dz),near=d<2.4&&Math.abs((p.y||0)-pos.y)<1.6;
 record.wait=Math.max(0,record.wait-dt);
 const atEdge=Math.hypot(pos.x-record.baseX,pos.z-record.baseZ)>2.25;
 if(atEdge)record.heading=Math.atan2(record.baseX-pos.x,record.baseZ-pos.z);
 else if(Math.floor(record.time/4)!==Math.floor((record.time-dt)/4)){
   record.heading+=.8*Math.sin(record.phase+record.time*.81);if(Math.sin(record.phase+record.time)>.3)record.wait=1.1;
 }
 // Animals alternate peaceful exploratory behavior and rest according to
 // energy, surroundings, and deterministic activity windows.
 const cycle=Math.floor((record.time+record.phase*3)/4)%12;
 const actions=['stroll','sniff','trot','watch','stretch','stroll','groom','scamper','sit','shake','paw','stand'];
 let animation=near?'watch':quiet||record.stamina<18||record.health<record.maxHealth*.5?'sit':actions[cycle];
 let pace=({stroll:species==='cat'?.54:.65,trot:.85,scamper:1.22})[animation]||0;
 if(record.wait>0){pace=0;if(['stroll','trot','scamper'].includes(animation))animation='watch';}
 if(atEdge&&!near&&!quiet&&record.stamina>=18){pace=.52;animation='stroll';}
 const previousSpeed=record.speed;
 const test=(x,z)=>canOccupy(x,z,radius)&&!(Math.abs((p.y||0)-pos.y)<1.6&&Math.hypot(x-p.x,z-p.z)<radius+.34);
 const v=stepBody(g,dt,Math.sin(record.heading)*pace,Math.cos(record.heading)*pace,test,{acceleration:2.7,braking:5,maxSpeed:1.4,turnRate:3.7});
 record.speed=v.speed;if(heightAt){const y=heightAt(pos.x,pos.z);if(Number.isFinite(y))stepHeight(g,dt,y,8,1.5);}
 record.stamina=Math.max(0,Math.min(100,record.stamina+dt*(v.speed>.16?-v.speed*2:5.5)));
 record.health=Math.max(0,Math.min(record.maxHealth,Number.isFinite(record.health)?record.health:record.maxHealth));
 if(v.speed<.04) record.health=Math.min(record.maxHealth,record.health+dt*.24);
 record.lastContact=Math.max(0,record.lastContact-dt);
 if(previousSpeed>.25&&v.speed<.04&&pace>.15)record.lastContact=.35;
 if(record.lastContact>0)animation='watch';
 if(v.speed>.15)animation=v.speed>.99?'scamper':v.speed>.72?'trot':'stroll';
 record.animation=animation;g.userData.vitals={health:record.health,maxHealth:record.maxHealth,stamina:record.stamina};
 
 if(pace>.1&&v.speed<.04)record.blocked+=dt;else record.blocked=0;
 if(record.blocked>.6){record.heading+=Math.PI*.53+Math.sin(record.time)*.32;record.wait=.6;record.blocked=0;clearMotion(g);}
 const look=near?wrap(Math.atan2(dx,dz)-g.rotation.y):.18*Math.sin(record.phase+record.time*.7);
 actor.update(dt,{speed:v.speed,alert:near?.78:quiet?.38:.12,look,animation});
 return {speed:v.speed,near,animation,health:record.health,maxHealth:record.maxHealth,stamina:record.stamina};
}
