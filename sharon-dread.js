// Authored supernatural staging. Figures use connected civilian anatomy;
// they remain nonphysical afterimages and can never affect health.
import {createPursuitResident255,residentPose255} from './pursuit-presentation255.js?v=255';
export function dreadState({mood,beat=0,elapsed=0,nearest=Infinity,grace=0,talking=false}){
 const dream=mood==='dream',pursuit=mood==='pursuit',call=mood==='call',night=mood==='night';
 const exposure=pursuit?Math.max(0,Math.min(1,1-nearest/12)):0;
 return {dream,pursuit,call,night,veil:dream?.64:call?.63:pursuit?Math.max(.24,.48*exposure):night?.36:0,
  pressure:0,heartbeat:pursuit||dream?1:0,echo:beat>=9&&beat<=13};
}
export function createSharonDread(T,root,{mobile=false}={}){
 const group=new T.Group();group.name='Annual 17 nightmare afterimages';root.add(group);
 const rim=new T.PointLight(0x749fc1,0,9,1.5);rim.position.set(19.5,2.35,7.5);group.add(rim);
 const landmarks=[[16.1,5.9,1.02],[19.2,6.7,1.06],[17.5,9.3,1.13]];
 for(let i=0;i<(mobile?11:17);i++)landmarks.push([(i%2?1:-1)*(3.8+(i%3)*1.12),-9-i*2.64,.97+(i%4)*.04]);
 for(let i=0;i<7;i++)landmarks.push([-6+i*2.3,-49.2-(i%2)*1.5,1.03]);
 // Small fixed visual pool avoids adding dozens of animated meshes.
 const capacity=mobile?3:5,figures=[];function ensure(q){while(figures.length<Math.min(capacity,q)){const i=figures.length,f=new T.Group();group.add(f);f.visible=false;const rig=createPursuitResident255(T,f,i+2,{echo:true});figures.push({f,rig,slot:-1});}}
 const plant=new T.Group();group.add(plant);plant.position.set(7.7,0,-61.5);plant.visible=false;
 const vineMat=new T.MeshStandardMaterial({color:0x142f27,emissive:0x084a35,emissiveIntensity:.2,roughness:.78});
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const points=[0,1,2,3,4].map(k=>new T.Vector3(Math.sin(a+k*.67)*(.8-k*.08),k*.65,Math.cos(a+k*.8)*(.8-k*.08)));const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),18,.045,6,false),vineMat);plant.add(m);}
 let atmosphere={veil:0,pressure:0},age=0,lastMood='day';
 function update(dt,t,{mood,beat,p,grace=0,talking=false,roomApparitions=true}){
  if(mood!==lastMood){age=0;lastMood=mood;}age+=dt;rim.intensity=mood==='dream'?3.6:mood==='night'&&beat>=9?1.4:0;
  const visible=landmarks.map(([x,z,scale],i)=>({x,z,scale,i,dist:Math.hypot(p.x-x,p.z-z)})).filter(q=>mood==='dream'&&roomApparitions&&q.i<3&&q.i===Math.min(2,Math.floor(age/3.4))||mood==='pursuit'&&q.i>=3&&q.dist<32||mood==='night'&&beat>=9&&roomApparitions&&q.i===1&&q.dist<8&&Math.floor(age/4)%3===1).sort((a,b)=>a.dist-b.dist).slice(0,capacity);ensure(visible.length);
  // Preserve a pool slot on the same landmark across frames.
  const assigned=new Set();for(const q of figures){q.f.visible=false;if(visible.some(v=>v.i===q.slot)){q.f.visible=true;assigned.add(q.slot);}}
  for(const v of visible){if(assigned.has(v.i))continue;const q=figures.find(f=>!f.f.visible);if(!q)break;q.slot=v.i;q.f.visible=true;assigned.add(v.i);}
  for(const q of figures){if(!q.f.visible){q.slot=-1;continue;}const v=visible.find(x=>x.i===q.slot),r=q.rig,a=residentPose255(t*.001,v.i,0,true);q.f.position.set(v.x,0,v.z);q.f.scale.setScalar(v.scale);q.f.rotation.y=Math.atan2(p.x-v.x,p.z-v.z);
    const damp=(b,k,x)=>b.rotation[k]=T.MathUtils.damp(b.rotation[k],x,5,dt);damp(r.head,'x',a.headPitch);damp(r.head,'y',a.headYaw);damp(r.head,'z',a.headRoll);damp(r.root,'x',a.torsoPitch);damp(r.root,'z',a.torsoRoll);
    for(let j=0;j<2;j++){damp(r.arms[j].arm,'x',Math.sin(t*.0014+v.i+j*Math.PI)*a.armSway);damp(r.arms[j].elbow,'x',-.14);}r.updateArt(dt);
  }
  plant.visible=mood==='call';plant.scale.setScalar(Math.max(.02,Math.min(1.4,age*.35)));plant.rotation.y=Math.sin(t*.001)*.08;
  atmosphere=dreadState({mood,beat,elapsed:age,nearest:visible[0]?.dist??Infinity,grace,talking});return atmosphere;
 }
 return {update,group,get state(){return atmosphere},get visibleFigures(){return figures.filter(q=>q.f.visible).length},get age(){return age}};
}
