// Ambient period Midtown residents and an optional flight-only river circuit.
// The citizens have gentle velocity-driven locomotion; no attack AI.
import {createCountyPerson207} from './county-people207.js?v=268';
import {createPerformance,poseCivilian} from './motion-quality.js?v=250';
import {steerBody} from './movement-physics.js?v=156';
import {stepCrowd268} from './npc-contact268.js?v=268';
import {createAuraGestures266} from './living-county266.js?v=268';
const ROUTES=[
 {x:-13.6,z1:35.0,z2:54.5,kind:7},{x:13.6,z1:9.1,z2:27.7,kind:8},
 {x:-13.7,z1:-13.2,z2:3.0,kind:9},{x:13.6,z1:-33.8,z2:-20.0,kind:3},
 {x:-13.6,z1:-58.2,z2:-41.1,kind:10},{x:13.6,z1:65.0,z2:77.5,kind:11},
 {x:-13.6,z1:-77.0,z2:-65.0,kind:2},{x:65.7,z1:-32,z2:-21,kind:6},
 {x:65.7,z1:38,z2:57,kind:3},{x:-13.6,z1:66,z2:77,kind:0}
];
export const RIVER_CIRCUIT264=Object.freeze([
 {x:0,y:12,z:77,label:'Southern avenue'},
 {x:0,y:9,z:31,label:'Cross-town avenue'},
 {x:34.5,y:10,z:31,label:'East-side canyon'},
 {x:64,y:10,z:31,label:'Promenade entrance'},
 {x:88,y:11,z:31,label:'Bridge crossing'},
 {x:87,y:16,z:-16,label:'Open river'},
 {x:75,y:9,z:-49,label:'Ferry pier'},
 {x:64,y:15,z:-62,label:'North quay'},
 {x:0,y:18,z:-62,label:'North avenue'},
 {x:0,y:13,z:77,label:'Finish'}
]);
let clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function newRiverCircuit264(){return {active:false,index:0,time:0,best:null,previous:null,complete:0,finishedGate:false};}
export function stepRiverCircuit264(s,p,dt,{enabled=true,flying=false}={}){
 if(!enabled){s.previous=null;return s;}
 const previous=s.previous;s.previous={x:p.x,y:p.y,z:p.z};
 if(!flying){if(!s.active)s.previous=null;return s;}
 if(s.active)s.time+=Math.max(0,Math.min(.15,dt));
 const g=RIVER_CIRCUIT264[s.index];let near=Math.hypot(p.x-g.x,p.y-g.y,p.z-g.z)<2.65;
 if(s.finishedGate){if(!near)s.finishedGate=false;return s;}
 if(previous&&!near){
  const dx=p.x-previous.x,dy=p.y-previous.y,dz=p.z-previous.z,l2=dx*dx+dy*dy+dz*dz;
  // Only real continuous in-game motion can count as a pass, never a
  // teleport or chapter transition.
  if(l2>.00001&&l2<180){const t=clamp(((g.x-previous.x)*dx+(g.y-previous.y)*dy+(g.z-previous.z)*dz)/l2,0,1);near=Math.hypot(previous.x+dx*t-g.x,previous.y+dy*t-g.y,previous.z+dz*t-g.z)<2.65;}
 }
 if(near){
  if(!s.active){s.active=true;s.index=1;s.time=0;}
  else if(s.index===RIVER_CIRCUIT264.length-1){s.best=s.best===null?s.time:Math.min(s.best,s.time);s.complete++;s.active=false;s.index=0;s.previous=null;s.finishedGate=true;}
  else s.index++;
 }
 return s;
}
export function createManhattanLife264(T,root,colliders,{mobile=false}={}){
 const citizenRoot=new T.Group();citizenRoot.name='Midtown pedestrians';root.add(citizenRoot);
 const sites=mobile?ROUTES.slice(0,7):ROUTES,people=sites.map((r,i)=>{
  const group=new T.Group();group.name='Midtown pedestrian '+(i+1);citizenRoot.add(group);group.position.set(r.x,.05,r.z1+(r.z2-r.z1)*(.23+.11*(i%5)));
  const rig=createCountyPerson207(T,group,r.kind),motion=createPerformance('Civilian',i+23);
  group.rotation.y=i%2?Math.PI:0;return {group,g:group,rig,motion,route:r,forward:i%2===0,react:0,pace:.97+(i%4)*.12};
 });
 const course=new T.Group();course.name='Optional waterfront traversal circuit';root.add(course);
 const ringMat=new T.MeshBasicMaterial({color:0x81e4cc,transparent:true,opacity:.78,depthWrite:false});
 const innerMat=new T.MeshBasicMaterial({color:0xf0d882,transparent:true,opacity:.80,depthWrite:false});
 const ringGeo=new T.TorusGeometry(2.32,.065,8,40),innerGeo=new T.TorusGeometry(2.18,.028,6,40);
 const courseRings=RIVER_CIRCUIT264.map((p,i)=>{
  const g=new T.Group();g.position.set(p.x,p.y,p.z);
  const outer=new T.Mesh(ringGeo,ringMat),inner=new T.Mesh(innerGeo,innerMat);g.add(outer,inner);course.add(g);
  const next=RIVER_CIRCUIT264[Math.min(i+1,RIVER_CIRCUIT264.length-1)],prev=RIVER_CIRCUIT264[Math.max(0,i-1)];
  g.rotation.y=Math.atan2((next.x-prev.x)||.000001,(next.z-prev.z)||.000001);
  g.visible=i===0;return g;
 });
 const circuit=newRiverCircuit264(),gestures=createAuraGestures266(T);let age=0,reacting=0;
 const clear=(x,z)=>!colliders.some(o=>o.h>.28&&Math.abs(x-o.x)<o.w/2+.28&&Math.abs(z-o.z)<o.d/2+.28);
 function update(dt,{phase='',flying=false,playerPosition=null}={}){
  if(!playerPosition)return;
  age+=dt;const show=phase==='explore';course.visible=show;citizenRoot.visible=phase!=='interior';
  stepRiverCircuit264(circuit,playerPosition,dt,{enabled:show,flying});
  for(let i=0;i<courseRings.length;i++){const g=courseRings[i];g.visible=show&&i===circuit.index;if(g.visible)g.scale.setScalar(1+.025*Math.sin(age*3));}
  reacting=0;
  if(!citizenRoot.visible)return;
  for(const n of people){
   const r=n.route,g=n.group,dx=playerPosition.x-g.position.x,dz=playerPosition.z-g.position.z,dist=Math.hypot(dx,dz);
   const look=flying&&playerPosition.y>2.0&&playerPosition.y<18&&dist<9.5;
   n.react=T.MathUtils.damp(n.react,look?1:0,5,dt);
   if(n.react>.2)reacting++;
   const target=n.forward?r.z2:r.z1;if(Math.abs(g.position.z-target)<.35)n.forward=!n.forward;
   const goal=n.forward?r.z2:r.z1,move=steerBody(g,dt,r.x,goal,n.pace*(1-n.react*.70),.18,clear,{acceleration:3.2,braking:5.8,turnRate:5.7});
   g.visible=dist<(mobile?24:38)&&playerPosition.y<25;
   if(!g.visible)continue;
   poseCivilian(T,n.rig,n.motion,dt,move.speed);
   if(n.react>.01){
    const facing=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(facing-g.rotation.y),Math.cos(facing-g.rotation.y));
    n.rig.head.rotation.y=T.MathUtils.lerp(n.rig.head.rotation.y,clamp(delta,-.70,.70),n.react);
    n.rig.head.rotation.x=T.MathUtils.lerp(n.rig.head.rotation.x,-.58,n.react);
    n.rig.arms[1].arm.rotation.x=T.MathUtils.lerp(n.rig.arms[1].arm.rotation.x,-.65,n.react*.7);
    n.rig.arms[1].elbow.rotation.x=T.MathUtils.lerp(n.rig.arms[1].elbow.rotation.x,-.80,n.react*.7);
   }
   gestures.update(n,dt,playerPosition,look,people.indexOf(n),move.speed);n.rig.updateArt?.(dt);
  }
  stepCrowd268(people,playerPosition,dt,{canOccupy:(_,x,z)=>clear(x,z),heightAt:()=>.05,playerContact:!flying});
 }
 return {update,people,circuit,courseRings,metrics:()=>({people:people.length,visible:people.filter(n=>n.group.visible).length,reacting,gestures:gestures.metrics(),circuit:{active:circuit.active,index:circuit.index,time:circuit.time,best:circuit.best,complete:circuit.complete,next:RIVER_CIRCUIT264[circuit.index]?.label}})};
}
